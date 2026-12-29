const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const { Transform } = require('node:stream');
const { pipeline } = require('node:stream/promises');
const { spawn, spawnSync } = require('node:child_process');

const EOCD_SIGNATURE = 0x06054b50;
const ZIP64_EOCD_LOCATOR_SIGNATURE = 0x07064b50;
const ZIP64_EOCD_SIGNATURE = 0x06064b50;
const CD_HEADER_SIGNATURE = 0x02014b50;
const LOCAL_HEADER_SIGNATURE = 0x04034b50;

const CRC32_TABLE = new Uint32Array(256);
for (let i = 0; i < 256; i += 1) {
  let c = i;
  for (let j = 0; j < 8; j += 1) {
    c = (c & 1) !== 0 ? (0xedb88320 ^ (c >>> 1)) >>> 0 : (c >>> 1) >>> 0;
  }
  CRC32_TABLE[i] = c >>> 0;
}

function createZipCryptoState(password) {
  let key0 = 0x12345678;
  let key1 = 0x23456789;
  let key2 = 0x34567890;

  function updateKeys(b) {
    key0 = ((key0 >>> 8) ^ CRC32_TABLE[(key0 ^ b) & 0xff]) >>> 0;
    key1 = (Math.imul((key1 + (key0 & 0xff)) >>> 0, 134775813) + 1) >>> 0;
    key2 = ((key2 >>> 8) ^ CRC32_TABLE[(key2 ^ (key1 >>> 24)) & 0xff]) >>> 0;
  }

  function decryptByte(c) {
    const temp = (key2 | 2) & 0xffff;
    const k = ((temp * (temp ^ 1)) >>> 8) & 0xff;
    const plain = (c ^ k) & 0xff;
    updateKeys(plain);
    return plain;
  }

  const pwdBuf = Buffer.from(String(password), 'utf8');
  for (let i = 0; i < pwdBuf.length; i += 1) {
    updateKeys(pwdBuf[i]);
  }

  return {
    decryptBufferInPlace(buf) {
      for (let i = 0; i < buf.length; i += 1) {
        buf[i] = decryptByte(buf[i]);
      }
    },
    createTransform() {
      return new Transform({
        transform(chunk, _encoding, callback) {
          for (let i = 0; i < chunk.length; i += 1) {
            chunk[i] = decryptByte(chunk[i]);
          }
          callback(null, chunk);
        },
      });
    },
  };
}

function readExact(fd, buffer, position) {
  let totalRead = 0;
  while (totalRead < buffer.length) {
    const n = fs.readSync(fd, buffer, totalRead, buffer.length - totalRead, position + totalRead);
    if (n === 0) {
      throw new Error('Archive ZIP tronquée ou invalide.');
    }
    totalRead += n;
  }
}

function listFilesRecursive(dir) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      results.push(...listFilesRecursive(full));
    } else if (ent.isFile()) {
      results.push(full);
    }
  }
  return results;
}

function findSevenZipExecutable() {
  const candidates = [
    process.env.SEVEN_ZIP_PATH,
    'C:\\Program Files\\7-Zip\\7z.exe',
    'C:\\Program Files (x86)\\7-Zip\\7z.exe',
    path.join(__dirname, '..', 'node_modules', 'electron-winstaller', 'vendor', '7z-x64.exe'),
    path.join(__dirname, '..', 'node_modules', 'electron-winstaller', 'vendor', '7z.exe'),
  ].filter(Boolean);

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }

  try {
    const whereRes = spawnSync('where', ['7z'], { encoding: 'utf8', windowsHide: true });
    if (whereRes.status === 0 && whereRes.stdout) {
      const first = whereRes.stdout.split(/\r?\n/).map((s) => s.trim()).find(Boolean);
      if (first && fs.existsSync(first)) return first;
    }
  } catch {}

  return null;
}

async function extractWithSevenZip(zipPath, destDir, password = '') {
  const sevenZip = findSevenZipExecutable();
  if (!sevenZip) {
    throw new Error('Archive ZIP chiffrée en AES : 7-Zip est introuvable pour l\'extraction.');
  }

  fs.mkdirSync(destDir, { recursive: true });
  const args = ['x', '-y', `-o${destDir}`];
  if (password) args.push(`-p${password}`);
  args.push(zipPath);

  await new Promise((resolve, reject) => {
    const proc = spawn(sevenZip, args, { windowsHide: true, shell: false });
    let stderr = '';
    proc.stderr?.on('data', (d) => {
      stderr += d.toString();
    });
    proc.on('error', reject);
    proc.on('close', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(stderr.trim() || `Extraction 7-Zip échouée (code ${code}).`));
      }
    });
  });

  return { files: listFilesRecursive(destDir) };
}

function readCentralDirectoryInfo(fd, fileSize) {
  const maxScan = Math.min(fileSize, 65557);
  const scanStart = fileSize - maxScan;
  const tail = Buffer.allocUnsafe(maxScan);
  readExact(fd, tail, scanStart);

  let eocdPosInTail = -1;
  for (let i = maxScan - 22; i >= 0; i -= 1) {
    if (tail.readUInt32LE(i) === EOCD_SIGNATURE) {
      eocdPosInTail = i;
      break;
    }
  }
  if (eocdPosInTail === -1) {
    throw new Error('Archive ZIP invalide (EOCD introuvable).');
  }

  let cdEntries = tail.readUInt16LE(eocdPosInTail + 10);
  let cdSize = tail.readUInt32LE(eocdPosInTail + 12);
  let cdOffset = tail.readUInt32LE(eocdPosInTail + 16);

  const needsZip64 = cdEntries === 0xffff || cdSize === 0xffffffff || cdOffset === 0xffffffff;
  if (needsZip64) {
    const locatorAbsPos = scanStart + eocdPosInTail - 20;
    if (locatorAbsPos < 0) {
      throw new Error('Archive ZIP64 invalide (locator introuvable).');
    }
    const locator = Buffer.allocUnsafe(20);
    readExact(fd, locator, locatorAbsPos);
    if (locator.readUInt32LE(0) !== ZIP64_EOCD_LOCATOR_SIGNATURE) {
      throw new Error('Archive ZIP64 invalide (signature locator).');
    }
    const zip64EocdOffset = Number(locator.readBigUInt64LE(8));
    const zip64Eocd = Buffer.allocUnsafe(56);
    readExact(fd, zip64Eocd, zip64EocdOffset);
    if (zip64Eocd.readUInt32LE(0) !== ZIP64_EOCD_SIGNATURE) {
      throw new Error('Archive ZIP64 invalide (signature EOCD).');
    }
    cdEntries = Number(zip64Eocd.readBigUInt64LE(32));
    cdSize = Number(zip64Eocd.readBigUInt64LE(40));
    cdOffset = Number(zip64Eocd.readBigUInt64LE(48));
  }

  if (cdOffset < 0 || cdSize < 0 || cdOffset + cdSize > fileSize) {
    throw new Error('Archive ZIP invalide (central directory hors limites).');
  }

  return { cdEntries, cdSize, cdOffset };
}

function parseZip64ExtraField(extra, entry) {
  let offset = 0;
  while (offset + 4 <= extra.length) {
    const headerId = extra.readUInt16LE(offset);
    const dataSize = extra.readUInt16LE(offset + 2);
    offset += 4;
    if (offset + dataSize > extra.length) break;

    if (headerId === 0x0001) {
      let fieldPos = offset;
      const fieldEnd = offset + dataSize;
      if (entry.uncompressedSize === 0xffffffff && fieldPos + 8 <= fieldEnd) {
        entry.uncompressedSize = Number(extra.readBigUInt64LE(fieldPos));
        fieldPos += 8;
      }
      if (entry.compressedSize === 0xffffffff && fieldPos + 8 <= fieldEnd) {
        entry.compressedSize = Number(extra.readBigUInt64LE(fieldPos));
        fieldPos += 8;
      }
      if (entry.localHeaderOffset === 0xffffffff && fieldPos + 8 <= fieldEnd) {
        entry.localHeaderOffset = Number(extra.readBigUInt64LE(fieldPos));
        fieldPos += 8;
      }
      break;
    }
    offset += dataSize;
  }
}

function parseCentralDirectoryEntries(cdBuf, cdEntries) {
  const entries = [];
  let offset = 0;
  for (let i = 0; i < cdEntries; i += 1) {
    if (offset + 46 > cdBuf.length) {
      throw new Error('Archive ZIP invalide (central directory tronqué).');
    }
    if (cdBuf.readUInt32LE(offset) !== CD_HEADER_SIGNATURE) {
      throw new Error('Archive ZIP invalide (signature d\'entrée CD).');
    }
    const flags = cdBuf.readUInt16LE(offset + 8);
    const compressionMethod = cdBuf.readUInt16LE(offset + 10);
    const modTime = cdBuf.readUInt16LE(offset + 12);
    const crc32 = cdBuf.readUInt32LE(offset + 16);
    const compressedSize = cdBuf.readUInt32LE(offset + 20);
    const uncompressedSize = cdBuf.readUInt32LE(offset + 24);
    const fileNameLength = cdBuf.readUInt16LE(offset + 28);
    const extraFieldLength = cdBuf.readUInt16LE(offset + 30);
    const fileCommentLength = cdBuf.readUInt16LE(offset + 32);
    const localHeaderOffset = cdBuf.readUInt32LE(offset + 42);

    const nameStart = offset + 46;
    const extraStart = nameStart + fileNameLength;
    const nextOffset = extraStart + extraFieldLength + fileCommentLength;
    if (nextOffset > cdBuf.length) {
      throw new Error('Archive ZIP invalide (métadonnées tronquées).');
    }

    const fileName = cdBuf.subarray(nameStart, extraStart).toString('utf8');
    const extra = cdBuf.subarray(extraStart, extraStart + extraFieldLength);

    const entry = {
      flags,
      compressionMethod,
      modTime,
      crc32,
      compressedSize,
      uncompressedSize,
      fileName,
      localHeaderOffset,
    };

    if (
      entry.compressedSize === 0xffffffff ||
      entry.uncompressedSize === 0xffffffff ||
      entry.localHeaderOffset === 0xffffffff
    ) {
      parseZip64ExtraField(extra, entry);
    }

    entries.push(entry);
    offset = nextOffset;
  }
  return entries;
}

async function extractZipArchive(zipPath, destDir, password = '') {
  const resolvedDest = path.resolve(destDir);
  fs.mkdirSync(resolvedDest, { recursive: true });

  const stats = fs.statSync(zipPath);
  const fd = fs.openSync(zipPath, 'r');
  let entries;
  try {
    const { cdEntries, cdSize, cdOffset } = readCentralDirectoryInfo(fd, stats.size);
    const cdBuf = Buffer.allocUnsafe(cdSize);
    readExact(fd, cdBuf, cdOffset);
    entries = parseCentralDirectoryEntries(cdBuf, cdEntries);

    const hasAesEncrypted = entries.some(
      (entry) => (entry.flags & 0x01) !== 0 && entry.compressionMethod === 99,
    );
    if (hasAesEncrypted) {
      fs.closeSync(fd);
      return extractWithSevenZip(zipPath, resolvedDest, password);
    }

    const extractedFiles = [];
    const localHeader = Buffer.allocUnsafe(30);
    const encHeader = Buffer.allocUnsafe(12);

    for (const entry of entries) {
      const normalizedName = entry.fileName.replace(/\\/g, '/');
      if (normalizedName.endsWith('/')) {
        const dirPath = path.resolve(resolvedDest, normalizedName);
        if (dirPath !== resolvedDest && !dirPath.startsWith(resolvedDest + path.sep)) {
          throw new Error(`Chemin ZIP non sécurisé : ${entry.fileName}`);
        }
        fs.mkdirSync(dirPath, { recursive: true });
        continue;
      }

      const outPath = path.resolve(resolvedDest, normalizedName);
      if (!outPath.startsWith(resolvedDest + path.sep)) {
        throw new Error(`Chemin ZIP non sécurisé : ${entry.fileName}`);
      }
      fs.mkdirSync(path.dirname(outPath), { recursive: true });

      readExact(fd, localHeader, entry.localHeaderOffset);
      if (localHeader.readUInt32LE(0) !== LOCAL_HEADER_SIGNATURE) {
        throw new Error('Archive ZIP invalide (en-tête local).');
      }
      const localNameLen = localHeader.readUInt16LE(26);
      const localExtraLen = localHeader.readUInt16LE(28);
      const dataStart = entry.localHeaderOffset + 30 + localNameLen + localExtraLen;

      const isEncrypted = (entry.flags & 0x01) !== 0;
      let cryptoState = null;
      let payloadStart = dataStart;
      let payloadLen = entry.compressedSize;

      if (isEncrypted) {
        if (!password) {
          throw new Error('Mot de passe ZIP requis.');
        }
        if (entry.compressedSize < 12) {
          throw new Error('Archive ZIP chiffrée invalide (en-tête manquant).');
        }
        readExact(fd, encHeader, dataStart);
        cryptoState = createZipCryptoState(password);
        cryptoState.decryptBufferInPlace(encHeader);

        const expected =
          (entry.flags & 0x08) !== 0
            ? (entry.modTime >>> 8) & 0xff
            : (entry.crc32 >>> 24) & 0xff;
        if (encHeader[11] !== expected) {
          throw new Error('Mot de passe ZIP incorrect.');
        }

        payloadStart = dataStart + 12;
        payloadLen = entry.compressedSize - 12;
      }

      if (payloadLen === 0) {
        fs.writeFileSync(outPath, Buffer.alloc(0));
        if ((entry.crc32 >>> 0) !== 0) {
          try { fs.unlinkSync(outPath); } catch {}
          throw new Error('Archive ZIP corrompue ou mot de passe invalide (CRC32).');
        }
        extractedFiles.push(outPath);
        continue;
      }

      if (entry.compressionMethod !== 0 && entry.compressionMethod !== 8) {
        throw new Error(`Méthode de compression ZIP non supportée (${entry.compressionMethod}).`);
      }

      let crc = 0xffffffff;
      const crcTransform = new Transform({
        transform(chunk, _encoding, callback) {
          let c = crc;
          for (let i = 0; i < chunk.length; i += 1) {
            c = ((c >>> 8) ^ CRC32_TABLE[(c ^ chunk[i]) & 0xff]) >>> 0;
          }
          crc = c;
          callback(null, chunk);
        },
      });

      const streams = [
        fs.createReadStream(zipPath, { start: payloadStart, end: payloadStart + payloadLen - 1 }),
      ];
      if (cryptoState) {
        streams.push(cryptoState.createTransform());
      }
      if (entry.compressionMethod === 8) {
        streams.push(zlib.createInflateRaw());
      }
      streams.push(crcTransform, fs.createWriteStream(outPath));

      try {
        await pipeline(...streams);
      } catch (err) {
        try { fs.unlinkSync(outPath); } catch {}
        if (isEncrypted) {
          throw new Error('Archive ZIP corrompue ou mot de passe invalide.');
        }
        throw err;
      }

      const computedCrc = (crc ^ 0xffffffff) >>> 0;
      if (computedCrc !== (entry.crc32 >>> 0)) {
        try { fs.unlinkSync(outPath); } catch {}
        throw new Error('Archive ZIP corrompue ou mot de passe invalide (CRC32).');
      }

      extractedFiles.push(outPath);
    }

    return { files: extractedFiles };
  } finally {
    try { fs.closeSync(fd); } catch {}
  }
}

module.exports = { extractZipArchive };
