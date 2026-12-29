import {
  IconStar,
  IconShoppingBag,
  IconTable,
  IconSave,
  IconSearch,
  IconCross,
  IconChevronLeft,
  IconChevronRight,
  IconPlay,
  IconTrash,
  IconDirectionDownRight,
  IconDirectionUpRight,
  IconLoader,
  IconPlus,
  IconCheck,
  IconWarning,
  IconFile,
  IconDotCircle,
  IconEtcVertical,
  IconPicture,
  IconBrackets,
  IconCopy,
  IconShare,
  IconRefresh,
  IconUsers,
  IconDice,
  IconNetwork,
  IconMessage,
  IconSettingsTabler,
  IconUserTabler,
  IconShieldTabler,
  IconMinus,
  IconSquare,
  IconChevronDown,
} from './tabler-icons.mjs';

const SITE_API_BASE = 'https://sroff-crack-renew.vercel.app';
const ADMIN_EMAIL = 'sroff2371222@gmail.com';
const AUTH_STORAGE_KEY = 'sroff_firebase_user';
const FIRESTORE_BASE = 'https://firestore.googleapis.com/v1/projects/sroff-crack-b295b/databases/(default)/documents';

let currentUser = (() => {
  try {
    return JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY) || 'null');
  } catch {
    return null;
  }
})();

function isAdminUser() {
  return String(currentUser?.email || '').trim().toLowerCase() === ADMIN_EMAIL;
}

async function fetchProfileFromFirestore(user) {
  let result = null;
  if (user?.uid) {
    try {
      const headers = user.idToken ? { Authorization: `Bearer ${user.idToken}` } : {};
      const res = await fetch(`${FIRESTORE_BASE}/users/${encodeURIComponent(user.uid)}`, { headers });
      if (res.ok) {
        const doc = await res.json();
        const fields = doc?.fields || {};
        let appearancePrefs = null;
        if (fields.appearancePrefs?.stringValue) {
          try { appearancePrefs = JSON.parse(fields.appearancePrefs.stringValue); } catch {}
        }
        let syncedCustomThemes = null;
        if (fields.customThemes?.stringValue) {
          try { syncedCustomThemes = JSON.parse(fields.customThemes.stringValue); } catch {}
        }
        let playtimeData = null;
        if (fields.playtimeData?.stringValue) {
          try { playtimeData = JSON.parse(fields.playtimeData.stringValue); } catch {}
        }
        result = {
          avatarDataUrl: fields.avatarDataUrl?.stringValue || null,
          username: fields.username?.stringValue || null,
          appearancePrefs,
          customThemes: syncedCustomThemes,
          playtimeData,
        };
      }
    } catch {}
  }

  // Fallback / complément depuis l'API profil du site (toujours à jour avec le bot Discord)
  if (user?.email) {
    try {
      const siteRes = await fetch(
        `${SITE_API_BASE}/api/profile-stats?query=${encodeURIComponent(user.email)}&t=${Date.now()}`,
      );
      if (siteRes.ok) {
        const siteData = await siteRes.json();
        const p = siteData?.profile;
        if (p) {
          const mergedPrefs = (result?.appearancePrefs || p.appearancePrefs)
            ? {
                ...(p.appearancePrefs || {}),
                ...(result?.appearancePrefs || {}),
                bgUrl: result?.appearancePrefs?.bgUrl || p.appearancePrefs?.bgUrl || '',
                logoUrl: result?.appearancePrefs?.logoUrl || p.appearancePrefs?.logoUrl || '',
              }
            : null;
          result = {
            avatarDataUrl: result?.avatarDataUrl || p.avatarDataUrl || null,
            username: result?.username || p.username || null,
            discordId: p.discordId || null,
            discordUsername: p.discordUsername || null,
            appearancePrefs: mergedPrefs,
            customThemes: result?.customThemes || p.customThemes || null,
            playtimeData: result?.playtimeData || p.playtimeData || null,
          };
        }
      }
    } catch {}
  }

  return result;
}

async function saveProfileFieldsToFirestore(user, fieldsObj) {
  if (!user?.uid) throw new Error('Utilisateur non connecté.');
  const headers = { 'Content-Type': 'application/json' };
  if (user.idToken) headers.Authorization = `Bearer ${user.idToken}`;
  const allFields = {
    email: { stringValue: String(user.email || '') },
    updatedAt: { stringValue: new Date().toISOString() },
    ...fieldsObj,
  };
  const maskParams = Object.keys(allFields)
    .map((k) => `updateMask.fieldPaths=${encodeURIComponent(k)}`)
    .join('&');
  const res = await fetch(`${FIRESTORE_BASE}/users/${encodeURIComponent(user.uid)}?${maskParams}`, {
    method: 'PATCH',
    headers,
    body: JSON.stringify({ fields: allFields }),
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Erreur Firestore (${res.status}) ${errText.slice(0, 80)}`);
  }
}

async function saveUniqueUsername(rawName) {
  if (!currentUser?.email) throw new Error('Connectez-vous d\'abord avec Google.');
  const username = String(rawName || '').trim();
  const res = await fetch(`${SITE_API_BASE}/api/set-username`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: currentUser.email, username }),
  });
  const data = await res.json();
  if (!res.ok || !data?.ok) {
    throw new Error(data?.error || 'Impossible d\'enregistrer ce pseudo.');
  }
  currentUser.username = data.username;
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(currentUser));
  saveProfileFieldsToFirestore(currentUser, {
    username: { stringValue: data.username },
  }).catch(() => {});
  syncProfileSnapshotToSite({ username: data.username });
  updateAuthUI();
  return data.username;
}

function promptUsernameSetupIfNeeded() {
  const modal = document.getElementById('username-modal');
  if (!modal || !currentUser?.email || currentUser.username) return;
  const errEl = document.getElementById('setup-username-error');
  const inputEl = document.getElementById('setup-username-input');
  if (errEl) errEl.classList.add('hidden');
  if (inputEl) inputEl.value = '';
  modal.classList.remove('hidden');
  inputEl?.focus();
}

document.getElementById('setup-username-btn')?.addEventListener('click', async () => {
  const btn = document.getElementById('setup-username-btn');
  const inputEl = document.getElementById('setup-username-input');
  const errEl = document.getElementById('setup-username-error');
  const val = inputEl?.value.trim() || '';
  if (errEl) errEl.classList.add('hidden');
  btn.disabled = true;
  btn.textContent = 'Vérification...';
  try {
    const saved = await saveUniqueUsername(val);
    document.getElementById('username-modal')?.classList.add('hidden');
    showToast(`Pseudo « ${saved} » enregistré !`, 'success');
  } catch (err) {
    if (errEl) {
      errEl.textContent = err.message;
      errEl.classList.remove('hidden');
    }
  } finally {
    btn.disabled = false;
    btn.textContent = 'Valider mon pseudo';
  }
});

document.getElementById('settings-username-btn')?.addEventListener('click', async () => {
  const btn = document.getElementById('settings-username-btn');
  const inputEl = document.getElementById('settings-username-input');
  const val = inputEl?.value.trim() || '';
  if (!val) {
    showToast('Entrez un pseudo.', 'error');
    return;
  }
  btn.disabled = true;
  btn.textContent = '...';
  try {
    const saved = await saveUniqueUsername(val);
    showToast(`Pseudo mis à jour : @${saved}`, 'success');
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Enregistrer';
  }
});

function refreshDiscordLinkUI() {
  const statusEl = document.getElementById('settings-discord-link-status');
  const linkBtn = document.getElementById('settings-discord-link-btn');
  const unlinkBtn = document.getElementById('settings-discord-unlink-btn');
  const codeBox = document.getElementById('settings-discord-code-box');
  if (!statusEl || !linkBtn || !unlinkBtn) return;

  if (!currentUser?.email) {
    statusEl.innerHTML = 'Connectez-vous avec Google pour lier votre compte Discord.';
    linkBtn.disabled = true;
    unlinkBtn.classList.add('hidden');
    codeBox?.classList.add('hidden');
    return;
  }

  linkBtn.disabled = false;
  if (currentUser.discordId) {
    const label = currentUser.discordUsername ? `@${currentUser.discordUsername}` : currentUser.discordId;
    statusEl.innerHTML = `<span class="inline-ico">${IconCheck}</span> Lié à <strong>${escapeHtml(label)}</strong> — utilisez <code>/stats</code> ou <code>/compare @vous</code>`;
    linkBtn.textContent = 'Mettre à jour Discord';
    unlinkBtn.classList.remove('hidden');
    codeBox?.classList.add('hidden');
  } else {
    statusEl.innerHTML = 'Non lié — permet d\'utiliser <code>/stats</code> et <code>/compare @vous</code> directement sur Discord';
    linkBtn.textContent = 'Lier Discord';
    unlinkBtn.classList.add('hidden');
  }
}

document.getElementById('settings-discord-link-btn')?.addEventListener('click', async () => {
  if (!currentUser?.email) {
    showToast('Connectez-vous avec Google d\'abord.', 'error');
    return;
  }
  const btn = document.getElementById('settings-discord-link-btn');
  const codeBox = document.getElementById('settings-discord-code-box');
  const prevText = btn.textContent;
  btn.disabled = true;
  btn.innerHTML = `${IconLoader} Connexion...`;

  try {
    // 1. Tenter la liaison directe via Discord Desktop (RPC)
    const rpcRes = await window.discordToggleAPI?.getUser?.();
    if (rpcRes?.ok && rpcRes.user?.id) {
      const linkRes = await fetch(`${SITE_API_BASE}/api/discord-link`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: currentUser.email,
          discordId: rpcRes.user.id,
          discordUsername: rpcRes.user.username || rpcRes.user.globalName || '',
        }),
      });
      const linkData = await linkRes.json();
      if (!linkRes.ok || !linkData?.ok) throw new Error(linkData?.error || 'Erreur lors de la liaison.');
      currentUser.discordId = linkData.discordId;
      currentUser.discordUsername = linkData.discordUsername || rpcRes.user.username || '';
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(currentUser));
      refreshDiscordLinkUI();
      showToast(`Compte Discord @${currentUser.discordUsername || currentUser.discordId} lié !`, 'success');
      return;
    }

    // 2. Fallback si Discord Desktop n'est pas ouvert : générer un code /link
    const codeRes = await fetch(`${SITE_API_BASE}/api/discord-link-code`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: currentUser.email }),
    });
    const codeData = await codeRes.json();
    if (!codeRes.ok || !codeData?.ok || !codeData.code) {
      throw new Error(codeData?.error || 'Impossible de générer le code de liaison.');
    }
    if (codeBox) {
      codeBox.innerHTML = `Discord Desktop non détecté : tapez <code>/link ${escapeHtml(codeData.code)}</code> sur Discord (valable 15 min), puis cliquez sur <strong>Synchroniser mes stats</strong>.`;
      codeBox.classList.remove('hidden');
    }
    showToast(`Code généré : /link ${codeData.code}`, 'info');
  } catch (err) {
    showToast(err?.message || 'Impossible de lier Discord.', 'error');
  } finally {
    btn.disabled = false;
    if (!currentUser?.discordId) btn.textContent = prevText;
    else refreshDiscordLinkUI();
  }
});

document.getElementById('settings-discord-unlink-btn')?.addEventListener('click', async () => {
  if (!currentUser?.email) return;
  const btn = document.getElementById('settings-discord-unlink-btn');
  btn.disabled = true;
  try {
    const res = await fetch(`${SITE_API_BASE}/api/discord-link`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: currentUser.email, unlink: true }),
    });
    const data = await res.json();
    if (!res.ok || !data?.ok) throw new Error(data?.error || 'Erreur lors du déliage.');
    currentUser.discordId = null;
    currentUser.discordUsername = null;
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(currentUser));
    refreshDiscordLinkUI();
    showToast('Compte Discord délié.', 'info');
  } catch (err) {
    showToast(err?.message || 'Erreur lors du déliage.', 'error');
  } finally {
    btn.disabled = false;
  }
});

async function syncProfileSnapshotToSite(extra = {}) {
  if (!currentUser?.email) return;
  try {
    const syncablePrefs = await getSyncablePrefs();
    await fetch(`${SITE_API_BASE}/api/profile-sync`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: currentUser.email,
        username: currentUser.username || undefined,
        avatarDataUrl: currentUser.customAvatar || null,
        appearancePrefs: syncablePrefs,
        customThemes: customThemes || [],
        playtimeData: buildCloudPlaytimePayload(playtimeCache),
        ...extra,
      }),
    });
  } catch {}
}

async function saveAvatarToFirestore(user, avatarDataUrl) {
  syncProfileSnapshotToSite({ avatarDataUrl: String(avatarDataUrl || '') });
  return saveProfileFieldsToFirestore(user, {
    avatarDataUrl: { stringValue: String(avatarDataUrl || '') },
  });
}

function compressDataUrl(dataUrl, maxSize = 160, mimeType = 'image/jpeg', quality = 0.85) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onerror = () => reject(new Error('Image invalide.'));
    img.onload = () => {
      const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);
      resolve(canvas.toDataURL(mimeType, quality));
    };
    img.src = String(dataUrl);
  });
}

function resizeImageFileToDataUrl(file, maxSize = 160, mimeType = 'image/jpeg', quality = 0.85) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Lecture du fichier impossible.'));
    reader.onload = () => {
      const raw = String(reader.result);
      const isGif = file?.type === 'image/gif' || /\.gif$/i.test(file?.name || '') || raw.startsWith('data:image/gif');
      if (isGif) {
        resolve(raw);
        return;
      }
      if (file?.type === 'image/svg+xml' && raw.length <= 350000) {
        resolve(raw);
        return;
      }
      compressDataUrl(raw, maxSize, mimeType, quality).then(resolve, reject);
    };
    reader.readAsDataURL(file);
  });
}

const OWNER_EMAIL = 'sroff2371222@gmail.com';
const OWNER_AUTHOR_ID = 'c3JvZmYyMzcxMjIyQGdtYWlsLmNvbQ';
const LOYAL_EMAILS = new Set(['arken.infinity8@gmail.com']);
const LOYAL_AUTHOR_IDS = new Set(['YXJrZW4uaW5maW5pdHk4QGdtYWlsLmNvbQ']);
const BETA_EMAILS = new Set(['arken.infinity8@gmail.com']);
const BETA_AUTHOR_IDS = new Set(['YXJrZW4uaW5maW5pdHk4QGdtYWlsLmNvbQ']);
const SROFF_BADGES = {
  owner: {
    id: 'owner',
    label: 'Owner',
    title: 'Owner • Fondateur de sroff-crack',
    cls: 'discord-badge-owner',
    icon: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5 16L3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5zm14 3c0 .6-.4 1-1 1H6c-.6 0-1-.4-1-1v-1h14v1z"/></svg>',
  },
  beta: {
    id: 'beta',
    label: 'Beta Tester',
    title: 'Beta Tester • Accès anticipé sroff-crack',
    cls: 'discord-badge-beta',
    icon: IconBrackets,
  },
  loyal: {
    id: 'loyal',
    label: 'Client Fidèle',
    title: 'Client Fidèle • Vétéran de sroff-crack',
    cls: 'discord-badge-loyal',
    icon: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l1.6 3.3 3.6.5-2.6 2.5.6 3.6L12 10.2l-3.2 1.7.6-3.6L6.8 5.8l3.6-.5L12 2zm0 9.6l8 4.2v2.7l-8-4.2-8 4.2v-2.7l8-4.2zm0 4.5l8 4.2V23l-8-4.2L4 23v-2.7l8-4.2z"/></svg>',
  },
};

const PLAYTIME_BADGE_TIERS = [
  { hours: 10000, id: 'pt-10000', label: '10 000h+', cls: 'discord-badge-pt-10000' },
  { hours: 5000, id: 'pt-5000', label: '5 000h+', cls: 'discord-badge-pt-5000' },
  { hours: 2500, id: 'pt-2500', label: '2 500h+', cls: 'discord-badge-pt-2500' },
  { hours: 1000, id: 'pt-1000', label: '1 000h+', cls: 'discord-badge-pt-1000' },
  { hours: 500, id: 'pt-500', label: '500h+', cls: 'discord-badge-pt-500' },
  { hours: 100, id: 'pt-100', label: '100h+', cls: 'discord-badge-pt-100' },
  { hours: 50, id: 'pt-50', label: '50h+', cls: 'discord-badge-pt-50' },
  { hours: 10, id: 'pt-10', label: '10h+', cls: 'discord-badge-pt-10' },
  { hours: 0, id: 'pt-0', label: '0h+', cls: 'discord-badge-pt-0' },
];
const CLOCK_BADGE_SVG = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm1 11h-4a1 1 0 0 1 0-2h3V7a1 1 0 0 1 2 0v5a1 1 0 0 1-1 1z"/></svg>';
for (const tier of PLAYTIME_BADGE_TIERS) {
  SROFF_BADGES[tier.id] = {
    id: tier.id,
    label: tier.label,
    title: `Temps de jeu : ${tier.label}`,
    cls: tier.cls,
    icon: CLOCK_BADGE_SVG,
  };
}

function getLocalTotalPlaytimeSeconds() {
  return Object.values(playtimeCache || {}).reduce((acc, v) => acc + (Number(v?.seconds) || 0), 0);
}

let remoteCustomBadges = null;

function encodeAuthorIdFromEmail(email) {
  const norm = String(email || '').trim().toLowerCase();
  if (!norm) return '';
  try {
    return btoa(unescape(encodeURIComponent(norm))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  } catch {
    return '';
  }
}

async function loadRemoteCustomBadges() {
  try {
    const res = await fetch(`https://sroff-crack-renew.vercel.app/api/badges?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return;
    const data = await res.json();
    if (!Array.isArray(data?.badges)) return;
    remoteCustomBadges = data.badges;

    let styleEl = document.getElementById('dynamic-badges-style');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'dynamic-badges-style';
      document.head.appendChild(styleEl);
    }

    const cssRules = [];
    for (const b of remoteCustomBadges) {
      if (!b?.id) continue;
      const safeId = String(b.id).replace(/[^a-zA-Z0-9_-]/g, '');
      const cls = `discord-badge-dyn-${safeId}`;
      SROFF_BADGES[b.id] = {
        id: b.id,
        label: b.label || b.id,
        title: b.title || b.label || b.id,
        cls,
        icon: b.imageUrl
          ? `<img class="discord-badge-img" src="${escapeHtml(b.imageUrl)}" alt="" />`
          : (b.svg || IconStar),
      };
      const color = String(b.color || '#38bdf8').replace(/[;<>{}]/g, '');
      const bg = String(b.bg || 'transparent').replace(/[;<>{}]/g, '');
      const border = String(b.borderColor || 'transparent').replace(/[;<>{}]/g, '');
      const glow = String(b.glow || '').replace(/[;<>{}]/g, '');
      const hasBox = bg !== 'transparent' || border !== 'transparent';
      cssRules.push(`.${cls} { color: ${color}; background: ${bg}; border: 1px solid ${border}; ${hasBox ? 'padding: 2px 7px; border-radius: 5px;' : ''} ${glow ? `filter: drop-shadow(0 0 6px ${glow});` : ''} }`);
    }
    styleEl.textContent = cssRules.join('\n');
    if (typeof updateAuthUI === 'function') updateAuthUI();
    if (typeof renderLivePresenceUI === 'function') renderLivePresenceUI();
  } catch {}
}

setTimeout(() => { loadRemoteCustomBadges(); }, 600);
setInterval(() => { loadRemoteCustomBadges(); }, 120000);

function getBadgesForAccount(email, authorId = '', totalSeconds = null) {
  const normEmail = String(email || '').trim().toLowerCase();
  const resolvedAuthorId = authorId || encodeAuthorIdFromEmail(normEmail);
  const badges = [];
  if (Array.isArray(remoteCustomBadges)) {
    for (const b of remoteCustomBadges) {
      if (b?.id && Array.isArray(b.authorIds) && resolvedAuthorId && b.authorIds.includes(resolvedAuthorId)) {
        badges.push(b.id);
      }
    }
    const coIdx = badges.findIndex((id) => String(id).toLowerCase() === 'cofondateur');
    if (coIdx > 0) {
      badges.unshift(badges.splice(coIdx, 1)[0]);
    }
  } else {
    const isOwner = normEmail === OWNER_EMAIL || (authorId && authorId === OWNER_AUTHOR_ID);
    const isBeta = BETA_EMAILS.has(normEmail) || (authorId && BETA_AUTHOR_IDS.has(authorId));
    const isLoyal = LOYAL_EMAILS.has(normEmail) || (authorId && LOYAL_AUTHOR_IDS.has(authorId));
    if (isOwner) badges.push('owner');
    if (isBeta) badges.push('beta');
    if (isLoyal) badges.push('loyal');
  }
  const sec = typeof totalSeconds === 'number' ? totalSeconds : getLocalTotalPlaytimeSeconds();
  const hours = sec / 3600;
  const wholeHours = Math.floor(hours);
  const tier = PLAYTIME_BADGE_TIERS.find((t) => hours >= t.hours) || PLAYTIME_BADGE_TIERS[PLAYTIME_BADGE_TIERS.length - 1];
  if (tier) {
    const ptFormatted = sec > 0 ? formatPlaytime(sec) : '0h';
    badges.push({
      id: tier.id,
      label: `${wholeHours}h`,
      title: `Temps de jeu total : ${ptFormatted}`,
    });
  }
  return badges;
}

function renderDiscordBadgesHtml(badgeIds, { showLabel = false, compact = false } = {}) {
  const list = (Array.isArray(badgeIds) ? badgeIds : [])
    .map((entry) => {
      const id = typeof entry === 'string' ? entry : entry?.id;
      const base = SROFF_BADGES[id];
      if (!base) return null;
      if (typeof entry === 'object') {
        return {
          ...base,
          ...(entry.label ? { label: entry.label } : {}),
          ...(entry.title ? { title: entry.title } : {}),
        };
      }
      return base;
    })
    .filter(Boolean);
  if (list.length === 0) return '';
  const items = list
    .map(
      (b) =>
        `<span class="discord-badge ${b.cls}" data-tooltip="${escapeHtml(b.title)}">${b.icon}${showLabel ? `<span>${escapeHtml(b.label)}</span>` : ''}</span>`,
    )
    .join('');
  return `<span class="discord-badges-bar${compact ? ' compact' : ''}">${items}</span>`;
}

let lastPresenceAuthEmail = String(currentUser?.email || '').trim().toLowerCase();

function updateAuthUI() {
  const nextEmail = String(currentUser?.email || '').trim().toLowerCase();
  if (nextEmail !== lastPresenceAuthEmail) {
    const prevEmail = lastPresenceAuthEmail;
    lastPresenceAuthEmail = nextEmail;
    if (typeof knownIncomingRequestIds !== 'undefined') knownIncomingRequestIds = new Set();
    if (typeof knownFriendGameMap !== 'undefined') knownFriendGameMap.clear();
    if (typeof notifiedFriendSessions !== 'undefined') notifiedFriendSessions.clear();
    if (typeof friendOnlineGraceMap !== 'undefined') friendOnlineGraceMap.clear();
    if (typeof hasLoadedFriendsOnce !== 'undefined') hasLoadedFriendsOnce = false;
    Promise.resolve()
      .then(() => (prevEmail && typeof sendPresenceHeartbeat === 'function' ? sendPresenceHeartbeat(true, prevEmail) : null))
      .then(() => (typeof sendPresenceHeartbeat === 'function' ? sendPresenceHeartbeat() : null))
      .then(() => (typeof fetchLivePresence === 'function' ? fetchLivePresence() : null));
  }
  const authBtn = document.getElementById('auth-btn');
  const userWrap = document.getElementById('auth-user-wrap');
  const avatarBtn = document.getElementById('avatar-btn');
  const popEmail = document.getElementById('auth-pop-email');
  if (!authBtn || !userWrap || !avatarBtn) return;

  if (currentUser?.email) {
    authBtn.classList.add('hidden');
    userWrap.classList.remove('hidden');
    const firstLetter = String(currentUser.email).trim().charAt(0).toUpperCase() || '?';
    if (currentUser.customAvatar) {
      avatarBtn.innerHTML = `<img src="${escapeHtml(currentUser.customAvatar)}" alt="" />`;
    } else {
      avatarBtn.textContent = firstLetter;
    }
    if (popEmail) {
      const unamePart = currentUser.username ? `@${currentUser.username} • ` : '';
      popEmail.textContent = isAdminUser() ? `${unamePart}${currentUser.email} (Admin)` : `${unamePart}${currentUser.email}`;
    }
    const settingsUnameInput = document.getElementById('settings-username-input');
    if (settingsUnameInput && currentUser.username && document.activeElement !== settingsUnameInput) {
      settingsUnameInput.value = currentUser.username;
    }
    refreshDiscordLinkUI();
  } else {
    authBtn.classList.remove('hidden');
    userWrap.classList.add('hidden');
    authBtn.textContent = 'Connexion';
    authBtn.title = 'Se connecter avec Google';
    refreshDiscordLinkUI();
  }
  const isLoggedIn = Boolean(currentUser?.email);
  document.getElementById('add-auth-gate')?.classList.toggle('hidden', isLoggedIn);
  document.getElementById('bug-auth-gate')?.classList.toggle('hidden', isLoggedIn);
  document.getElementById('req-auth-gate')?.classList.toggle('hidden', isLoggedIn);
  document.getElementById('reviews-auth-gate')?.classList.toggle('hidden', isLoggedIn);
  document.getElementById('game-review-form')?.classList.toggle('hidden', !isLoggedIn);
  ['steam-search-input', 'steam-search-btn', 'bug-category-select', 'bug-title-input', 'bug-desc-input', 'send-bug-report-btn', 'req-category-select', 'req-title-input', 'req-desc-input', 'send-feature-request-btn'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.disabled = !isLoggedIn;
  });
  if (currentPageGame) renderGameDlButtons(currentPageGame);
}

document.querySelectorAll('.gate-login-btn').forEach((btn) =>
  btn.addEventListener('click', () => document.getElementById('auth-btn')?.click()),
);

document.getElementById('auth-btn')?.addEventListener('click', async () => {
  const authBtn = document.getElementById('auth-btn');
  authBtn.disabled = true;
  authBtn.textContent = 'Connexion...';
  try {
    const res = await window.authAPI?.signInWithGoogle();
    if (res?.ok && res.user?.email) {
      currentUser = res.user;
      await window.playtimeAPI?.setAccount?.(currentUser.email);
      const profile = await fetchProfileFromFirestore(currentUser);
      if (profile?.avatarDataUrl) currentUser.customAvatar = profile.avatarDataUrl;
      if (profile?.username) currentUser.username = profile.username;
      if (profile?.appearancePrefs) applyRemotePrefs(profile.appearancePrefs, profile.customThemes);
      await syncPlaytimeWithProfile(profile?.playtimeData);
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(currentUser));
      promptUsernameSetupIfNeeded();
      showToast(
        isAdminUser() ? `Connecté en Admin (${currentUser.email})` : `Connecté : ${currentUser.email}`,
        'success',
      );
    } else {
      showToast(res?.error || 'Connexion annulée.', 'error');
    }
  } catch {
    showToast('Erreur lors de la connexion Google.', 'error');
  } finally {
    authBtn.disabled = false;
    updateAuthUI();
  }
});

document.getElementById('logout-btn')?.addEventListener('click', async () => {
  if (currentUser?.email && currentLanRoom) {
    await postLanRoomAction({ action: 'leave' }).catch(() => {});
  }
  teardownLanTunnel();
  closeLanRoomModal();
  applyLanRoomLiveState(null, []);
  currentUser = null;
  localStorage.removeItem(AUTH_STORAGE_KEY);
  await window.playtimeAPI?.setAccount?.('guest');
  playtimeCache = {};
  try {
    const guestRaw = localStorage.getItem(GUEST_PREFS_KEY);
    prefs = guestRaw ? { ...DEFAULT_PREFS, ...JSON.parse(guestRaw) } : { ...DEFAULT_PREFS };
  } catch {
    prefs = { ...DEFAULT_PREFS };
  }
  try {
    const guestThemesRaw = localStorage.getItem(GUEST_CUSTOM_THEMES_KEY);
    customThemes = guestThemesRaw ? JSON.parse(guestThemesRaw) : [];
    if (!Array.isArray(customThemes)) customThemes = [];
  } catch {
    customThemes = [];
  }
  localStorage.setItem(CUSTOM_THEMES_KEY, JSON.stringify(customThemes));
  applyPrefs(prefs, { sync: false });
  renderCustomThemesList();
  updateAuthUI();
  if (document.getElementById('view-library')?.classList.contains('active')) refreshLocalLibrary();
  showToast('Déconnecté.', 'info');
});

async function manualSyncAllStats(btnEl) {
  if (!currentUser?.email) {
    showToast('Connectez-vous avec Google pour synchroniser vos stats.', 'error');
    return;
  }
  const prevHtml = btnEl ? btnEl.innerHTML : '';
  if (btnEl) {
    btnEl.disabled = true;
    btnEl.innerHTML = `${IconLoader} Synchronisation...`;
  }
  try {
    const ptRes = await window.playtimeAPI?.getAll?.();
    if (ptRes?.ok && ptRes.data) playtimeCache = ptRes.data;
    const payload = buildCloudPlaytimePayload(playtimeCache);
    const [firestorePrefs, sitePrefs] = await Promise.all([
      getSyncablePrefs({ forFirestore: true }),
      getSyncablePrefs({ forFirestore: false }),
    ]);

    await Promise.allSettled([
      saveProfileFieldsToFirestore(currentUser, {
        appearancePrefs: { stringValue: JSON.stringify(firestorePrefs) },
        customThemes: { stringValue: JSON.stringify(customThemes || []) },
        playtimeData: { stringValue: JSON.stringify(payload) },
      }),
      syncProfileSnapshotToSite({ appearancePrefs: sitePrefs, playtimeData: payload }),
    ]);
    showToast('Stats et préférences synchronisées !', 'success');
  } catch {
    showToast('Erreur lors de la synchronisation.', 'error');
  } finally {
    if (btnEl) {
      btnEl.disabled = false;
      btnEl.innerHTML = prevHtml;
    }
  }
}

document.getElementById('sync-stats-btn')?.addEventListener('click', (e) => manualSyncAllStats(e.currentTarget));
document.getElementById('settings-sync-stats-btn')?.addEventListener('click', (e) => manualSyncAllStats(e.currentTarget));

// ==================== BUG REPORT WEBHOOK ====================
const BUG_REPORT_WEBHOOK_URL =
  'https://discord.com/api/webhooks/1585694275880882307/8aScXbKE8ZzWUaJvGTr7cdHlzhwN4AlVbux00nFelM936X8h498JOn6wDIZGyNmIr1nY';

async function sendFeedbackToDiscord({ btnId, catId, titleId, descId, isFeatureRequest }) {
  if (!currentUser?.email) {
    showToast('Vous devez être connecté avec Google pour envoyer un message.', 'error');
    return;
  }
  const btn = document.getElementById(btnId);
  const catEl = document.getElementById(catId);
  const titleEl = document.getElementById(titleId);
  const descEl = document.getElementById(descId);

  const category = catEl?.value || 'Autre';
  const title = titleEl?.value.trim() || '';
  const desc = descEl?.value.trim() || '';

  if (title.length < 2 || desc.length < 2) {
    showToast('Veuillez entrer un titre et une description (2 caractères min).', 'error');
    return;
  }

  const defaultBtnText = btn.textContent;
  btn.disabled = true;
  btn.textContent = 'Envoi en cours...';
  try {
    let appVer = 'Inconnue';
    try {
      const vRes = await window.updaterAPI?.getVersion?.();
      if (vRes?.ok && vRes.version) appVer = `v${vRes.version}`;
    } catch {}

    const reporter = currentUser?.username
      ? `@${currentUser.username} (${currentUser.email})`
      : currentUser?.email || 'Utilisateur non connecté';

    const res = await fetch(BUG_REPORT_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: isFeatureRequest ? 'sroff-crack Suggestions' : 'sroff-crack Bug Reporter',
        embeds: [
          {
            title: isFeatureRequest ? `✨ ${title}` : `🐛 ${title}`,
            description: desc,
            color: isFeatureRequest ? 0x8b5cf6 : 0xe11d48,
            fields: [
              { name: isFeatureRequest ? 'Type' : 'Catégorie', value: category, inline: true },
              { name: 'Version', value: appVer, inline: true },
              { name: 'Joueur', value: reporter, inline: false },
            ],
            timestamp: new Date().toISOString(),
          },
        ],
      }),
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    if (titleEl) titleEl.value = '';
    if (descEl) descEl.value = '';
    showToast(
      isFeatureRequest ? 'Demande d\'ajout envoyée sur Discord ! Merci.' : 'Rapport de bug envoyé sur Discord ! Merci.',
      'success',
    );
  } catch {
    showToast('Impossible d\'envoyer le message pour le moment.', 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = defaultBtnText;
  }
}

document.getElementById('send-bug-report-btn')?.addEventListener('click', () =>
  sendFeedbackToDiscord({
    btnId: 'send-bug-report-btn',
    catId: 'bug-category-select',
    titleId: 'bug-title-input',
    descId: 'bug-desc-input',
    isFeatureRequest: false,
  }),
);

document.getElementById('send-feature-request-btn')?.addEventListener('click', () =>
  sendFeedbackToDiscord({
    btnId: 'send-feature-request-btn',
    catId: 'req-category-select',
    titleId: 'req-title-input',
    descId: 'req-desc-input',
    isFeatureRequest: true,
  }),
);

function openAvatarCropper(file) {
  return new Promise((resolve) => {
    const modal = document.getElementById('pdp-crop-modal');
    const canvas = document.getElementById('pdp-crop-canvas');
    const zoomInput = document.getElementById('pdp-crop-zoom');
    const zoomVal = document.getElementById('pdp-crop-zoom-val');
    const resetBtn = document.getElementById('pdp-crop-reset');
    const cancelBtn = document.getElementById('pdp-crop-cancel');
    const applyBtn = document.getElementById('pdp-crop-apply');
    const backdrop = document.getElementById('pdp-crop-backdrop');
    if (!modal || !canvas || !zoomInput || !applyBtn || !cancelBtn) {
      resolve(null);
      return;
    }

    const ctx = canvas.getContext('2d');
    const img = new Image();
    const objUrl = URL.createObjectURL(file);
    let zoom = 1;
    let offsetX = 0;
    let offsetY = 0;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    const getDrawMetrics = () => {
      const size = canvas.width;
      const baseScale = Math.max(size / img.naturalWidth, size / img.naturalHeight);
      const scale = baseScale * zoom;
      const drawW = img.naturalWidth * scale;
      const drawH = img.naturalHeight * scale;
      const maxOffX = Math.max(0, (drawW - size) / 2);
      const maxOffY = Math.max(0, (drawH - size) / 2);
      offsetX = Math.max(-maxOffX, Math.min(maxOffX, offsetX));
      offsetY = Math.max(-maxOffY, Math.min(maxOffY, offsetY));
      const dx = (size - drawW) / 2 + offsetX;
      const dy = (size - drawH) / 2 + offsetY;
      return { size, drawW, drawH, dx, dy };
    };

    const redraw = () => {
      if (!img.naturalWidth) return;
      const { size, drawW, drawH, dx, dy } = getDrawMetrics();
      ctx.clearRect(0, 0, size, size);
      ctx.drawImage(img, dx, dy, drawW, drawH);

      // Darken outside the circular Discord avatar preview
      ctx.save();
      ctx.fillStyle = 'rgba(8, 10, 16, 0.58)';
      ctx.beginPath();
      ctx.rect(0, 0, size, size);
      ctx.arc(size / 2, size / 2, size / 2 - 10, 0, Math.PI * 2, true);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, size / 2 - 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    };

    const updateZoom = (nextZoom) => {
      zoom = Math.max(1, Math.min(3, Number(nextZoom) || 1));
      zoomInput.value = String(zoom);
      if (zoomVal) zoomVal.textContent = `${zoom.toFixed(1)}×`;
      redraw();
    };

    const onDown = (ev) => {
      dragging = true;
      lastX = ev.clientX;
      lastY = ev.clientY;
      canvas.setPointerCapture?.(ev.pointerId);
    };
    const onMove = (ev) => {
      if (!dragging) return;
      offsetX += ev.clientX - lastX;
      offsetY += ev.clientY - lastY;
      lastX = ev.clientX;
      lastY = ev.clientY;
      redraw();
    };
    const onUp = () => { dragging = false; };
    const onWheel = (ev) => {
      ev.preventDefault();
      updateZoom(zoom + (ev.deltaY < 0 ? 0.1 : -0.1));
    };
    const onZoomInput = () => updateZoom(zoomInput.value);
    const onReset = () => {
      offsetX = 0;
      offsetY = 0;
      updateZoom(1);
    };

    const cleanup = () => {
      modal.classList.add('hidden');
      URL.revokeObjectURL(objUrl);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
      canvas.removeEventListener('wheel', onWheel);
      zoomInput.removeEventListener('input', onZoomInput);
      resetBtn?.removeEventListener('click', onReset);
      cancelBtn.removeEventListener('click', onCancel);
      applyBtn.removeEventListener('click', onApply);
      backdrop?.removeEventListener('click', onCancel);
    };

    const onCancel = () => {
      cleanup();
      resolve(null);
    };
    const onApply = () => {
      const outSize = 256;
      const outCanvas = document.createElement('canvas');
      outCanvas.width = outSize;
      outCanvas.height = outSize;
      const octx = outCanvas.getContext('2d');
      const { size, drawW, drawH, dx, dy } = getDrawMetrics();
      const ratio = outSize / size;
      octx.drawImage(img, dx * ratio, dy * ratio, drawW * ratio, drawH * ratio);
      let dataUrl = outCanvas.toDataURL('image/webp', 0.9);
      if (!dataUrl.startsWith('data:image/webp')) {
        dataUrl = outCanvas.toDataURL('image/png');
      }
      cleanup();
      resolve(dataUrl);
    };

    img.onload = () => {
      onReset();
      modal.classList.remove('hidden');
    };
    img.onerror = () => {
      cleanup();
      resolve(null);
    };
    img.src = objUrl;

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    zoomInput.addEventListener('input', onZoomInput);
    resetBtn?.addEventListener('click', onReset);
    cancelBtn.addEventListener('click', onCancel);
    applyBtn.addEventListener('click', onApply);
    backdrop?.addEventListener('click', onCancel);
  });
}

document.getElementById('pdp-file-input')?.addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  e.target.value = '';
  if (!file || !currentUser?.uid) return;
  try {
    const dataUrl = await openAvatarCropper(file);
    if (!dataUrl) return;
    await saveAvatarToFirestore(currentUser, dataUrl);
    currentUser.customAvatar = dataUrl;
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(currentUser));
    updateAuthUI();
    if (document.getElementById('view-profile')?.classList.contains('active')) {
      refreshProfileStatsView();
    }
    showToast('Photo de profil enregistrée !', 'success');
  } catch (err) {
    showToast(err.message || 'Impossible de sauvegarder la photo.', 'error');
  }
});

if (currentUser?.uid) {
  (async () => {
    await window.playtimeAPI?.setAccount?.(currentUser.email || 'guest');
    const profile = await fetchProfileFromFirestore(currentUser);
    if (!profile) {
      promptUsernameSetupIfNeeded();
      return;
    }
    if (profile.avatarDataUrl && profile.avatarDataUrl !== currentUser.customAvatar) {
      currentUser.customAvatar = profile.avatarDataUrl;
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(currentUser));
      updateAuthUI();
    }
    if (profile.username && profile.username !== currentUser.username) {
      currentUser.username = profile.username;
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(currentUser));
      updateAuthUI();
    }
    if ((profile.discordId || null) !== (currentUser.discordId || null) || (profile.discordUsername || null) !== (currentUser.discordUsername || null)) {
      currentUser.discordId = profile.discordId || null;
      currentUser.discordUsername = profile.discordUsername || null;
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(currentUser));
      updateAuthUI();
    }
    if (profile.appearancePrefs) {
      applyRemotePrefs(profile.appearancePrefs, profile.customThemes);
    }
    await syncPlaytimeWithProfile(profile.playtimeData);
    promptUsernameSetupIfNeeded();
  })();
} else {
  window.playtimeAPI?.setAccount?.('guest');
}

// ==================== ICONS ====================
const IconSettings = IconSettingsTabler;
const IconUser = IconUserTabler;
const IconShield = IconShieldTabler;
const NAV_ICONS = { star: IconStar, 'shopping-bag': IconShoppingBag, library: IconTable, download: IconSave, plus: IconPlus, profile: IconUser, color: IconSettings, settings: IconSettings };
document.querySelectorAll('.nav-icon[data-icon]').forEach((el) => {
  el.innerHTML = NAV_ICONS[el.dataset.icon] || '';
});
const TB_ICONS = {
  users: IconUsers,
  network: IconNetwork,
  dice: IconDice,
  refresh: IconRefresh,
  close: IconCross,
  chevLeft: IconChevronLeft,
  chevDown: IconChevronDown,
  shield: IconShield,
};
document.querySelectorAll('.tb-icon[data-tb]').forEach((el) => {
  el.innerHTML = TB_ICONS[el.dataset.tb] || '';
});
document.getElementById('icon-search').innerHTML = IconSearch;
document.getElementById('win-min').innerHTML = IconMinus;
document.getElementById('win-max').innerHTML = IconSquare;
document.getElementById('win-close').innerHTML = IconCross;
document.getElementById('game-back-btn').innerHTML = `${IconChevronLeft} Retour au catalogue`;
document.getElementById('prev-page').innerHTML = `${IconChevronLeft} Précédent`;
document.getElementById('next-page').innerHTML = `Suivant ${IconChevronRight}`;

// ==================== WINDOW CONTROLS ====================
document.getElementById('win-min').addEventListener('click', () => window.electronWindow?.minimize());
document.getElementById('win-max').addEventListener('click', async () => {
  const st = await window.electronWindow?.isMaximized();
  if (st?.isMaximized) window.electronWindow?.unmaximize();
  else window.electronWindow?.maximize();
});
document.getElementById('win-close').addEventListener('click', () => window.electronWindow?.closeApp());

// ==================== RANDOM GAME DICE ====================
let diceRolling = false;
document.getElementById('random-game-btn').addEventListener('click', async () => {
  if (diceRolling) return;
  if (!Array.isArray(allGames) || allGames.length === 0) {
    showToast('Le catalogue est en cours de chargement...', 'info');
    return;
  }

  diceRolling = true;
  const diceBtn = document.getElementById('random-game-btn');
  const overlay = document.getElementById('dice-overlay');
  const card = document.getElementById('dice-card');
  const strip = document.getElementById('dice-strip');
  const titleEl = document.getElementById('dice-title');

  const TOTAL_CARDS = 34;
  const WIN_INDEX = 28;
  const chosen = allGames[Math.floor(Math.random() * allGames.length)];
  const items = Array.from({ length: TOTAL_CARDS }, (_, idx) =>
    idx === WIN_INDEX ? chosen : allGames[Math.floor(Math.random() * allGames.length)],
  );

  strip.style.transition = 'none';
  strip.style.transform = 'translateX(0px)';
  strip.innerHTML = items
    .map(
      (g, idx) => `
      <div class="roulette-item" data-ridx="${idx}">
        <img src="${escapeHtml(g.image)}" alt="" />
        <div class="roulette-item-name">${escapeHtml(g.title)}</div>
      </div>`,
    )
    .join('');

  diceBtn.classList.add('rolling');
  card.classList.remove('landed');
  titleEl.textContent = 'Tirage en cours...';
  overlay.classList.remove('hidden');

  // Measure viewport & card step so the needle lands dead-center on WIN_INDEX (with slight natural offset)
  const viewportWidth = strip.parentElement.clientWidth;
  const step = 190; // 180px card + 10px gap
  const jitter = (Math.random() - 0.5) * 60;
  const targetX = -(WIN_INDEX * step + 90 - viewportWidth / 2 + jitter);

  void strip.offsetWidth; // Force reflow before starting GPU transition
  strip.style.transition = 'transform 3.1s cubic-bezier(0.08, 0.85, 0.14, 1)';
  strip.style.transform = `translateX(${targetX}px)`;

  await new Promise((r) => setTimeout(r, 3150));

  const winCard = strip.querySelector(`[data-ridx="${WIN_INDEX}"]`);
  winCard?.classList.add('winner');
  card.classList.add('landed');
  titleEl.textContent = chosen.title;
  diceBtn.classList.remove('rolling');

  await new Promise((r) => setTimeout(r, 650));
  overlay.classList.add('hidden');
  card.classList.remove('landed');
  diceRolling = false;
  openGamePage(chosen);
});

// ==================== THEME & PREFS ====================
const PREFS_KEY = 'sroff_v4_prefs';
const GUEST_PREFS_KEY = 'sroff_v4_guest_prefs';
const GUEST_CUSTOM_THEMES_KEY = 'sroff_v4_guest_custom_themes';
const CUSTOM_THEMES_KEY = 'sroff_custom_themes';
const DEFAULT_LOGO_SRC = '../assets/frostapp.png';
const DEFAULT_PREFS = {
  theme: 'slate',
  customTheme: null,
  accent: '',
  radius: 10,
  density: 'normal',
  showHero: true,
  showTags: true,
  compactBar: false,
  animations: true,
  discordRpc: true,
  bgUrl: '',
  bgOpacity: 22,
  bgBlur: 0,
  logoUrl: '',
  logoSize: 24,
};

let isApplyingRemotePrefs = false;
let prefsSyncTimer = null;

async function getSyncablePrefs({ forFirestore = false } = {}) {
  const syncable = { ...prefs };
  const maxGifLen = forFirestore ? 750000 : 1400000;

  if (syncable.bgUrl?.startsWith('data:')) {
    if (syncable.bgUrl.startsWith('data:image/gif')) {
      if (syncable.bgUrl.length > maxGifLen) syncable.bgUrl = '';
    } else if (syncable.bgUrl.length > 350000) {
      try {
        syncable.bgUrl = await compressDataUrl(syncable.bgUrl, 1600, 'image/webp', 0.78);
        if (syncable.bgUrl.length > 450000) {
          syncable.bgUrl = await compressDataUrl(syncable.bgUrl, 1280, 'image/jpeg', 0.72);
        }
      } catch {}
      if (syncable.bgUrl.length > 450000) syncable.bgUrl = '';
    }
  }

  if (syncable.logoUrl?.startsWith('data:')) {
    if (syncable.logoUrl.startsWith('data:image/gif')) {
      if (syncable.logoUrl.length > maxGifLen) syncable.logoUrl = '';
    } else if (syncable.logoUrl.length > 350000) {
      try {
        syncable.logoUrl = await compressDataUrl(syncable.logoUrl, 256, 'image/webp', 0.88);
      } catch {}
      if (syncable.logoUrl.length > 450000) syncable.logoUrl = '';
    }
  }
  return syncable;
}

function scheduleSyncPrefsToFirebase() {
  if (isApplyingRemotePrefs || (!currentUser?.uid && !currentUser?.email)) return;
  clearTimeout(prefsSyncTimer);
  prefsSyncTimer = setTimeout(async () => {
    const [firestorePrefs, sitePrefs] = await Promise.all([
      getSyncablePrefs({ forFirestore: true }),
      getSyncablePrefs({ forFirestore: false }),
    ]);
    if (currentUser?.uid) {
      saveProfileFieldsToFirestore(currentUser, {
        appearancePrefs: { stringValue: JSON.stringify(firestorePrefs) },
        customThemes: { stringValue: JSON.stringify(customThemes || []) },
      }).catch(() => {});
    }
    syncProfileSnapshotToSite({ appearancePrefs: sitePrefs });
  }, 350);
}

function applyRemotePrefs(remotePrefs, remoteThemes) {
  if (!localStorage.getItem(GUEST_PREFS_KEY)) {
    try { localStorage.setItem(GUEST_PREFS_KEY, JSON.stringify(prefs)); } catch {}
  }
  if (!localStorage.getItem(GUEST_CUSTOM_THEMES_KEY)) {
    try { localStorage.setItem(GUEST_CUSTOM_THEMES_KEY, JSON.stringify(customThemes)); } catch {}
  }
  isApplyingRemotePrefs = true;
  try {
    if (Array.isArray(remoteThemes)) {
      customThemes = remoteThemes;
      localStorage.setItem(CUSTOM_THEMES_KEY, JSON.stringify(customThemes));
      renderCustomThemesList();
    }
    if (remotePrefs && typeof remotePrefs === 'object') {
      prefs = { ...DEFAULT_PREFS, ...remotePrefs };
      applyPrefs(prefs);
    }
  } finally {
    isApplyingRemotePrefs = false;
  }
}

function loadPrefs() {
  try {
    return { ...DEFAULT_PREFS, ...JSON.parse(localStorage.getItem(PREFS_KEY) || '{}') };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

function loadCustomThemes() {
  try {
    const arr = JSON.parse(localStorage.getItem(CUSTOM_THEMES_KEY) || '[]');
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function getContrastTextForHex(hex) {
  const m = String(hex || '').trim().match(/^#([0-9a-f]{6})$/i);
  if (!m) return null;
  const n = parseInt(m[1], 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.58 ? '#000000' : '#ffffff';
}

function applyPrefs(prefs, { sync = true } = {}) {
  const root = document.documentElement;
  root.setAttribute('data-theme', prefs.theme || 'slate');
  for (const prop of ['--bg', '--surface', '--surface-2', '--border', '--text', '--accent', '--accent-fg']) {
    root.style.removeProperty(prop);
  }
  if (prefs.customTheme) {
    const ct = prefs.customTheme;
    if (ct.bg) root.style.setProperty('--bg', ct.bg);
    if (ct.surface) root.style.setProperty('--surface', ct.surface);
    if (ct.surface2) root.style.setProperty('--surface-2', ct.surface2);
    if (ct.border) root.style.setProperty('--border', ct.border);
    if (ct.text) root.style.setProperty('--text', ct.text);
    if (ct.accent) root.style.setProperty('--accent', ct.accent);
  }
  root.style.setProperty('--radius', `${prefs.radius ?? 10}px`);
  const densityMap = { compact: '200px', normal: '240px', large: '305px' };
  root.style.setProperty('--card-min', densityMap[prefs.density] || '240px');
  const activeAccent = prefs.accent || prefs.customTheme?.accent || '';
  if (prefs.accent) {
    root.style.setProperty('--accent', prefs.accent);
  }
  if (activeAccent) {
    const fg = getContrastTextForHex(activeAccent);
    if (fg) root.style.setProperty('--accent-fg', fg);
  }

  const bgLayer = document.getElementById('bg-layer');
  const bgOpacity = Math.min(85, Math.max(5, Number(prefs.bgOpacity ?? 22))) / 100;
  const bgBlur = Math.min(20, Math.max(0, Number(prefs.bgBlur ?? 0)));
  bgLayer.style.backgroundImage = prefs.bgUrl ? `url("${prefs.bgUrl}")` : '';
  bgLayer.style.opacity = prefs.bgUrl ? String(bgOpacity) : '0';
  bgLayer.style.filter = bgBlur > 0 ? `blur(${bgBlur}px)` : '';

  const logoSize = Math.min(44, Math.max(16, Number(prefs.logoSize ?? 24)));
  root.style.setProperty('--logo-size', `${logoSize}px`);
  const logoSizeInput = document.getElementById('pref-logo-size');
  const logoSizeVal = document.getElementById('pref-logo-size-val');
  if (logoSizeInput) logoSizeInput.value = String(logoSize);
  if (logoSizeVal) logoSizeVal.textContent = String(logoSize);
  const activeLogo = prefs.logoUrl || DEFAULT_LOGO_SRC;
  const brandLogo = document.querySelector('.brand-icon');
  const previewLogo = document.getElementById('pref-logo-preview');
  if (brandLogo) {
    brandLogo.style.display = '';
    brandLogo.src = activeLogo;
  }
  if (previewLogo) previewLogo.src = activeLogo;
  const logoUrlInput = document.getElementById('pref-logo-url');
  if (logoUrlInput) logoUrlInput.value = prefs.logoUrl && !prefs.logoUrl.startsWith('data:') ? prefs.logoUrl : '';

  try {
    const cs = getComputedStyle(root);
    window.updaterAPI?.saveSplashTheme?.({
      bg: cs.getPropertyValue('--bg').trim() || '#0f1219',
      surface: cs.getPropertyValue('--surface').trim() || '#171b24',
      border: cs.getPropertyValue('--border').trim() || '#272e3f',
      text: cs.getPropertyValue('--text').trim() || '#eef2f7',
      accent: cs.getPropertyValue('--accent').trim() || '#8b5cf6',
      logoDataUrl: prefs.logoUrl?.startsWith('data:image/') ? prefs.logoUrl : '',
    });
  } catch {}

  document.body.classList.toggle('compact-topbar', Boolean(prefs.compactBar));
  document.body.classList.toggle('no-card-tags', !prefs.showTags);
  document.body.classList.toggle('no-animations', !prefs.animations);
  document.getElementById('hero-banner')?.classList.toggle('hidden', !prefs.showHero);

  document.getElementById('pref-radius').value = String(prefs.radius ?? 10);
  document.getElementById('pref-radius-val').textContent = String(prefs.radius ?? 10);
  document.getElementById('pref-density').value = prefs.density || 'normal';
  document.getElementById('pref-show-hero').checked = prefs.showHero !== false;
  document.getElementById('pref-show-tags').checked = prefs.showTags !== false;
  document.getElementById('pref-compact-bar').checked = Boolean(prefs.compactBar);
  document.getElementById('pref-animations').checked = prefs.animations !== false;
  const rpcToggle = document.getElementById('pref-discord-rpc');
  if (rpcToggle) rpcToggle.checked = prefs.discordRpc !== false;
  window.discordToggleAPI?.setEnabled?.(prefs.discordRpc !== false);
  document.getElementById('pref-bg').value = prefs.bgUrl && !prefs.bgUrl.startsWith('data:') ? prefs.bgUrl : '';
  document.getElementById('pref-bg-opacity').value = String(prefs.bgOpacity ?? 22);
  document.getElementById('pref-bg-opacity-val').textContent = String(prefs.bgOpacity ?? 22);
  document.getElementById('pref-bg-blur').value = String(prefs.bgBlur ?? 0);
  document.getElementById('pref-bg-blur-val').textContent = String(prefs.bgBlur ?? 0);
  if (prefs.accent) document.getElementById('pref-accent').value = prefs.accent;
  localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  if (!currentUser?.email) {
    try { localStorage.setItem(GUEST_PREFS_KEY, JSON.stringify(prefs)); } catch {}
  }
  if (sync) scheduleSyncPrefsToFirebase();
}

function showToast(message, type = 'info', options = {}) {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  const span = document.createElement('span');
  span.textContent = message;
  el.appendChild(span);
  if (options?.actionLabel && typeof options.onAction === 'function') {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'toast-action-btn';
    btn.textContent = options.actionLabel;
    btn.addEventListener('click', () => {
      options.onAction();
      el.remove();
    });
    el.appendChild(btn);
  }
  container.appendChild(el);
  setTimeout(() => el.remove(), options?.duration || 4200);
}

let prefs = loadPrefs();
let customThemes = loadCustomThemes();
applyPrefs(prefs, { sync: false });

function renderCustomThemesList() {
  const container = document.getElementById('custom-themes-list');
  if (!container) return;
  container.innerHTML = customThemes
    .map(
      (ct, idx) => `
      <div class="inline-row" style="align-items:center">
        <button class="preset-btn custom-theme-apply" data-cidx="${idx}" style="flex:1">
          <span class="swatch" style="background:${escapeHtml(ct.accent)}"></span>${escapeHtml(ct.name)}
        </button>
        <button class="btn btn-danger custom-theme-del" data-cidx="${idx}" style="padding:6px 8px">✕</button>
      </div>`,
    )
    .join('');
}

function readCustomThemeInputs() {
  return {
    name: document.getElementById('custom-theme-name').value.trim() || `Thème ${customThemes.length + 1}`,
    bg: document.getElementById('custom-bg').value,
    surface: document.getElementById('custom-surface').value,
    surface2: document.getElementById('custom-surface2').value,
    border: document.getElementById('custom-border').value,
    text: document.getElementById('custom-text').value,
    accent: document.getElementById('custom-accent').value,
  };
}

renderCustomThemesList();

document.querySelectorAll('.preset-btn[data-theme]').forEach((btn) =>
  btn.addEventListener('click', () => {
    prefs = { ...prefs, theme: btn.dataset.theme, customTheme: null, accent: '' };
    applyPrefs(prefs);
  }),
);
document.getElementById('preview-custom-theme-btn')?.addEventListener('click', () => {
  const ct = readCustomThemeInputs();
  prefs = { ...prefs, customTheme: ct, accent: '' };
  applyPrefs(prefs);
});
document.getElementById('save-custom-theme-btn')?.addEventListener('click', () => {
  const ct = readCustomThemeInputs();
  customThemes.push(ct);
  localStorage.setItem(CUSTOM_THEMES_KEY, JSON.stringify(customThemes));
  prefs = { ...prefs, customTheme: ct, accent: '' };
  applyPrefs(prefs);
  renderCustomThemesList();
  showToast(`Thème « ${ct.name} » sauvegardé !`, 'success');
});
document.getElementById('custom-themes-list')?.addEventListener('click', (e) => {
  const applyBtn = e.target.closest('.custom-theme-apply');
  if (applyBtn) {
    const ct = customThemes[Number(applyBtn.dataset.cidx)];
    if (ct) {
      prefs = { ...prefs, customTheme: ct, accent: '' };
      applyPrefs(prefs);
    }
    return;
  }
  const delBtn = e.target.closest('.custom-theme-del');
  if (delBtn) {
    customThemes.splice(Number(delBtn.dataset.cidx), 1);
    localStorage.setItem(CUSTOM_THEMES_KEY, JSON.stringify(customThemes));
    renderCustomThemesList();
    scheduleSyncPrefsToFirebase();
  }
});

document.getElementById('pref-logo-file')?.addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const dataUrl = await resizeImageFileToDataUrl(file, 256, 'image/webp', 0.88);
    prefs = { ...prefs, logoUrl: dataUrl };
    applyPrefs(prefs);
    showToast('Logo personnalisé appliqué !', 'success');
  } catch (err) {
    showToast(err?.message || 'Impossible d\'importer ce logo.', 'error');
  }
});
document.getElementById('apply-logo-btn')?.addEventListener('click', () => {
  const val = document.getElementById('pref-logo-url').value.trim();
  prefs = { ...prefs, logoUrl: val };
  applyPrefs(prefs);
  showToast('Logo mis à jour !', 'success');
});
document.getElementById('reset-logo-btn')?.addEventListener('click', () => {
  prefs = { ...prefs, logoUrl: '', logoSize: 24 };
  applyPrefs(prefs);
  showToast('Logo par défaut restauré.', 'info');
});
document.getElementById('pref-logo-size')?.addEventListener('input', (e) => {
  prefs = { ...prefs, logoSize: Number(e.target.value) };
  applyPrefs(prefs);
});
document.querySelectorAll('.accent-swatch').forEach((btn) =>
  btn.addEventListener('click', () => {
    prefs = { ...prefs, accent: btn.dataset.color };
    applyPrefs(prefs);
  }),
);
document.getElementById('pref-accent').addEventListener('input', (e) => {
  prefs = { ...prefs, accent: e.target.value };
  applyPrefs(prefs);
});
document.getElementById('pref-density').addEventListener('change', (e) => {
  prefs = { ...prefs, density: e.target.value };
  applyPrefs(prefs);
});
document.getElementById('pref-radius').addEventListener('input', (e) => {
  prefs = { ...prefs, radius: Number(e.target.value) };
  applyPrefs(prefs);
});
document.getElementById('pref-show-hero').addEventListener('change', (e) => {
  prefs = { ...prefs, showHero: e.target.checked };
  applyPrefs(prefs);
});
document.getElementById('pref-show-tags').addEventListener('change', (e) => {
  prefs = { ...prefs, showTags: e.target.checked };
  applyPrefs(prefs);
});
document.getElementById('pref-compact-bar').addEventListener('change', (e) => {
  prefs = { ...prefs, compactBar: e.target.checked };
  applyPrefs(prefs);
});
document.getElementById('pref-animations').addEventListener('change', (e) => {
  prefs = { ...prefs, animations: e.target.checked };
  applyPrefs(prefs);
});
document.getElementById('pref-discord-rpc')?.addEventListener('change', (e) => {
  prefs = { ...prefs, discordRpc: e.target.checked };
  applyPrefs(prefs);
});

(function initOverlaySettings() {
  const toggleEl = document.getElementById('pref-overlay-enabled');
  const keyBtn = document.getElementById('overlay-shortcut-btn');
  const resetBtn = document.getElementById('overlay-shortcut-reset');
  if (!toggleEl || !keyBtn) return;

  const formatAccel = (a) => String(a || 'Control+Tab').replace(/CommandOrControl/gi, 'Ctrl').replace(/Control/gi, 'Ctrl');
  let recording = false;

  window.overlayAPI?.getConfig?.().then((cfg) => {
    if (!cfg) return;
    toggleEl.checked = cfg.enabled !== false;
    keyBtn.textContent = formatAccel(cfg.shortcut || 'Control+Tab');
  }).catch(() => {});

  toggleEl.addEventListener('change', async (e) => {
    const enabled = Boolean(e.target.checked);
    await window.overlayAPI?.setConfig?.({ enabled });
    showToast(enabled ? 'Overlay en jeu activé.' : 'Overlay en jeu désactivé.', 'info');
  });

  resetBtn?.addEventListener('click', async () => {
    recording = false;
    await window.overlayAPI?.setConfig?.({ shortcut: 'Control+Tab' });
    keyBtn.textContent = 'Ctrl+Tab';
    showToast('Raccourci overlay réinitialisé sur Ctrl+Tab.', 'success');
  });

  keyBtn.addEventListener('click', () => {
    recording = !recording;
    if (recording) {
      keyBtn.textContent = 'Appuie sur une touche...';
    } else {
      window.overlayAPI?.getConfig?.().then((cfg) => {
        keyBtn.textContent = formatAccel(cfg?.shortcut || 'Control+Tab');
      }).catch(() => { keyBtn.textContent = 'Ctrl+Tab'; });
    }
  });

  keyBtn.addEventListener('keydown', async (e) => {
    if (!recording) return;
    e.preventDefault();
    e.stopPropagation();
    if (['Control', 'Shift', 'Alt', 'Meta'].includes(e.key)) return;
    if (e.key === 'Escape') {
      recording = false;
      const cfg = await window.overlayAPI?.getConfig?.();
      keyBtn.textContent = formatAccel(cfg?.shortcut || 'Control+Tab');
      return;
    }

    const parts = [];
    if (e.ctrlKey) parts.push('Control');
    if (e.altKey) parts.push('Alt');
    if (e.shiftKey) parts.push('Shift');
    if (e.metaKey) parts.push('Super');

    let mainKey = e.key;
    if (mainKey === ' ') mainKey = 'Space';
    else if (mainKey.length === 1) mainKey = mainKey.toUpperCase();
    else if (mainKey === 'ArrowUp') mainKey = 'Up';
    else if (mainKey === 'ArrowDown') mainKey = 'Down';
    else if (mainKey === 'ArrowLeft') mainKey = 'Left';
    else if (mainKey === 'ArrowRight') mainKey = 'Right';

    parts.push(mainKey);
    const accel = parts.join('+');
    recording = false;
    await window.overlayAPI?.setConfig?.({ shortcut: accel });
    keyBtn.textContent = formatAccel(accel);
    showToast(`Raccourci overlay défini sur ${formatAccel(accel)}`, 'success');
  });
})();

(function initOrphanCleaner() {
  let lastScannedItems = [];

  const formatBytes = (bytes) => {
    const b = Number(bytes || 0);
    if (b >= 1073741824) return `${(b / 1073741824).toFixed(2)} Go`;
    if (b >= 1048576) return `${(b / 1048576).toFixed(1)} Mo`;
    if (b >= 1024) return `${Math.round(b / 1024)} Ko`;
    return `${b} o`;
  };

  async function runScan(openBox = true) {
    const box = document.getElementById('dl-cleaner-box');
    const summary = document.getElementById('dl-cleaner-summary');
    const list = document.getElementById('dl-cleaner-list');
    const confirmBtn = document.getElementById('dl-clean-confirm-btn');
    const setStatus = document.getElementById('settings-clean-status');
    const setRunBtn = document.getElementById('settings-clean-run-btn');

    if (openBox && box) box.classList.remove('hidden');
    if (summary) summary.textContent = 'Scan des dossiers de jeux en cours...';

    const res = await window.cleanupAPI?.scan?.();
    lastScannedItems = Array.isArray(res?.items) ? res.items : [];
    const totalBytes = Number(res?.totalBytes || 0);
    const totalLabel = formatBytes(totalBytes);

    if (lastScannedItems.length === 0) {
      if (summary) summary.textContent = 'Aucune archive orpheline ni fichier temporaire détecté.';
      if (list) list.innerHTML = '';
      confirmBtn?.classList.add('hidden');
      if (setStatus) setStatus.textContent = 'Tout est propre — 0 octet récupérable.';
      setRunBtn?.classList.add('hidden');
      return;
    }

    const msg = `${lastScannedItems.length} élément(s) orphelin(s) — ${totalLabel} récupérables`;
    if (summary) summary.textContent = msg;
    if (setStatus) setStatus.textContent = msg;

    if (confirmBtn) {
      confirmBtn.textContent = `Nettoyer tout (${totalLabel})`;
      confirmBtn.classList.remove('hidden');
    }
    if (setRunBtn) {
      setRunBtn.textContent = `Libérer ${totalLabel}`;
      setRunBtn.classList.remove('hidden');
    }

    if (list) {
      list.innerHTML = lastScannedItems.map((it) => `
        <div class="inline-row" style="justify-content:space-between;padding:5px 8px;border-radius:8px;background:rgba(255,255,255,0.04);font-size:0.82rem">
          <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escapeHtml(it.name)}</span>
          <span class="muted" style="flex-shrink:0">${it.kind === 'empty-dir' ? 'Dossier vide' : formatBytes(it.sizeBytes)}</span>
        </div>`).join('');
    }
  }

  async function runClean() {
    if (lastScannedItems.length === 0) return;
    const res = await window.cleanupAPI?.clean?.(lastScannedItems.map((i) => i.path));
    if (res?.ok) {
      showToast(`${res.deletedCount} élément(s) supprimé(s) — ${formatBytes(res.freedBytes)} libérés !`, 'success');
      refreshDisks().catch(() => {});
    } else {
      showToast('Erreur pendant le nettoyage.', 'error');
    }
    await runScan(false);
  }

  document.getElementById('dl-clean-scan-btn')?.addEventListener('click', () => runScan(true));
  document.getElementById('dl-clean-confirm-btn')?.addEventListener('click', runClean);
  document.getElementById('dl-clean-close-btn')?.addEventListener('click', () => {
    document.getElementById('dl-cleaner-box')?.classList.add('hidden');
  });
  document.getElementById('settings-clean-scan-btn')?.addEventListener('click', () => runScan(false));
  document.getElementById('settings-clean-run-btn')?.addEventListener('click', runClean);
})();
document.getElementById('apply-bg-btn').addEventListener('click', () => {
  prefs = { ...prefs, bgUrl: document.getElementById('pref-bg').value.trim() };
  applyPrefs(prefs);
});
document.getElementById('clear-bg-btn').addEventListener('click', () => {
  prefs = { ...prefs, bgUrl: '' };
  applyPrefs(prefs);
});
document.getElementById('pref-bg-file').addEventListener('change', async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const dataUrl = await resizeImageFileToDataUrl(file, 1600, 'image/webp', 0.80);
    prefs = { ...prefs, bgUrl: dataUrl };
    applyPrefs(prefs);
    showToast('Fond d\'écran importé !', 'success');
  } catch (err) {
    showToast(err?.message || 'Impossible d\'importer cette image.', 'error');
  }
});
document.getElementById('pref-bg-opacity').addEventListener('input', (e) => {
  prefs = { ...prefs, bgOpacity: Number(e.target.value) };
  applyPrefs(prefs);
});
document.getElementById('pref-bg-blur').addEventListener('input', (e) => {
  prefs = { ...prefs, bgBlur: Number(e.target.value) };
  applyPrefs(prefs);
});
document.getElementById('reset-prefs-btn').addEventListener('click', () => {
  prefs = { ...DEFAULT_PREFS };
  applyPrefs(prefs);
  showToast('Apparence réinitialisée.', 'info');
});

// ==================== NAVIGATION ====================
function switchView(viewName) {
  if (viewName !== 'manual-dl' && inlineDownloadId) {
    closeInlineManualDl(true);
  }
  document.querySelectorAll('.nav-tab').forEach((b) => {
    const target = viewName === 'game' ? 'discover' : viewName;
    b.classList.toggle('active', b.dataset.view === target);
  });
  document.querySelectorAll('.view').forEach((v) => v.classList.toggle('active', v.id === `view-${viewName}`));
  document.querySelector('.main-body').scrollTop = 0;
  if (typeof updateScrollTopBtnVisibility === 'function') updateScrollTopBtnVisibility();
  if (viewName === 'discover' && Array.isArray(filteredGames) && filteredGames.length > 0) renderPage();
  if (viewName === 'library') refreshLocalLibrary();
  if (viewName === 'downloads') refreshDisks();
  if (viewName === 'profile') refreshProfileStatsView();
}

document.querySelectorAll('.nav-tab').forEach((btn) =>
  btn.addEventListener('click', () => switchView(btn.dataset.view)),
);
document.querySelectorAll('.settings-nav-btn').forEach((btn) =>
  btn.addEventListener('click', () => {
    const target = btn.dataset.settingsTab;
    document.querySelectorAll('.settings-nav-btn').forEach((b) => b.classList.toggle('active', b === btn));
    document.querySelectorAll('.settings-panel').forEach((p) => p.classList.toggle('active', p.dataset.settingsPanel === target));
  }),
);
let lastGameBackView = 'discover';
document.getElementById('game-back-btn').addEventListener('click', () => switchView(lastGameBackView));

// ==================== STATE & CLEANING ====================
const PAGE_SIZE = 48;
let allGames = [];
let filteredGames = [];
let featuredGames = [];
let heroIdx = 0;
let currentPage = 1;
let activeFilter = 'all';
let activeCategory = '';
let activeSizeFilter = '';
let reviewSummaryMap = {};
let currentPageGame = null;
const activeDownloads = new Map();
const pendingDownloadGames = new Set();

function getActiveDownloadForGame(title) {
  const target = normalizeFolderMatch(title);
  if (!target) return null;
  if (pendingDownloadGames.has(target)) {
    return { status: 'preparing', progress: 0 };
  }
  for (const d of activeDownloads.values()) {
    if (!d || ['completed', 'cancelled', 'error'].includes(d.status)) continue;
    const dlKey = normalizeFolderMatch(d.game?.title || d.gameName || '');
    if (dlKey && (dlKey === target || dlKey.includes(target) || target.includes(dlKey))) {
      return d;
    }
  }
  return null;
}
const installedGamesMap = new Map();
const GAME_VERSION_STORAGE_KEY = 'sroff_installed_versions';
let playtimeCache = {};
let runningGamesSet = new Set();
const runningSessionStarts = new Map();
let liveSessionTimerId = null;
const folderSizeCache = new Map();
const libUpdatesAvailable = new Map();

function formatDiskSize(bytes) {
  const b = Number(bytes) || 0;
  if (b <= 0) return '';
  const gb = b / (1024 * 1024 * 1024);
  if (gb >= 1) return `${gb.toFixed(1)} Go`;
  const mb = b / (1024 * 1024);
  return `${Math.max(1, Math.round(mb))} Mo`;
}

function isGameRunning(title) {
  const key = normalizeFolderMatch(title);
  return Boolean(key && runningGamesSet.has(key));
}

function formatSessionDuration(ms) {
  const totalSec = Math.max(0, Math.floor((Number(ms) || 0) / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  if (hrs > 0) return `${hrs}h ${String(mins).padStart(2, '0')}min`;
  if (mins > 0) return `${mins}m ${String(secs).padStart(2, '0')}s`;
  return `${secs}s`;
}

function getSessionLabelForKey(key) {
  const startedAt = runningSessionStarts.get(key);
  if (!startedAt) return 'En jeu';
  return `En jeu • ${formatSessionDuration(Date.now() - startedAt)}`;
}

function updateLiveSessionUI() {
  const pill = document.getElementById('live-session-pill');
  const textEl = document.getElementById('live-session-text');
  if (runningGamesSet.size === 0) {
    if (pill) pill.classList.add('hidden');
    if (liveSessionTimerId) {
      clearInterval(liveSessionTimerId);
      liveSessionTimerId = null;
    }
    return;
  }

  document.querySelectorAll('.lib-running-badge[data-running-key]').forEach((el) => {
    el.textContent = getSessionLabelForKey(el.dataset.runningKey);
  });

  const firstKey = Array.from(runningGamesSet)[0];
  const pt = playtimeCache[firstKey];
  const inst = installedGamesMap.get(firstKey);
  const title = inst?.title || pt?.title || firstKey;
  const startedAt = runningSessionStarts.get(firstKey);
  const dur = startedAt ? ` • ${formatSessionDuration(Date.now() - startedAt)}` : '';
  if (textEl) textEl.textContent = `En jeu : ${title}${dur}`;
  if (pill) pill.classList.remove('hidden');

  if (!liveSessionTimerId) {
    liveSessionTimerId = setInterval(updateLiveSessionUI, 1000);
  }
}

function syncRunningSessionStarts(list, sessions = null) {
  const nextSet = new Set(Array.isArray(list) ? list : []);
  runningGamesSet = nextSet;
  for (const k of Array.from(runningSessionStarts.keys())) {
    if (!nextSet.has(k)) runningSessionStarts.delete(k);
  }
  if (Array.isArray(sessions)) {
    for (const s of sessions) {
      if (s?.key && nextSet.has(s.key) && s.startedAt) {
        runningSessionStarts.set(s.key, s.startedAt);
      }
    }
  }
  for (const k of nextSet) {
    if (!runningSessionStarts.has(k)) runningSessionStarts.set(k, Date.now());
  }
  updateLiveSessionUI();
  if (typeof sendPresenceHeartbeat === 'function') sendPresenceHeartbeat();
}

function formatPlaytime(seconds) {
  const sec = Math.max(0, Number(seconds) || 0);
  if (sec < 60) return sec > 0 ? `${sec}s` : 'Jamais joué';
  const mins = Math.floor(sec / 60);
  if (mins < 60) return `${mins} min`;
  const hrs = Math.floor(mins / 60);
  const remMin = mins % 60;
  return remMin > 0 ? `${hrs}h ${remMin}min` : `${hrs}h`;
}

function formatLastPlayed(iso) {
  if (!iso) return '—';
  const ts = Date.parse(iso);
  if (Number.isNaN(ts)) return '—';
  const diffDays = Math.floor((Date.now() - ts) / 86400000);
  if (diffDays <= 0) return "Aujourd'hui";
  if (diffDays === 1) return 'Hier';
  if (diffDays < 30) return `Il y a ${diffDays} j`;
  return new Date(ts).toLocaleDateString('fr-FR');
}

function getPlaytimeForTitle(title) {
  const key = normalizeFolderMatch(title);
  return (key && playtimeCache[key]) || null;
}

let playtimeSyncTimer = null;
let isMergingPlaytime = false;

function buildCloudPlaytimePayload(map) {
  const out = {};
  for (const [k, v] of Object.entries(map || {})) {
    if (!v || typeof v !== 'object') continue;
    const cat = findCatalogMatchForLocal(v.title || k);
    const img = v.image || (cat?.image && /^https?:/i.test(cat.image) ? cat.image : '');
    out[k] = {
      title: v.title || k,
      seconds: Number(v.seconds) || 0,
      lastPlayedAt: v.lastPlayedAt || null,
      ...(img ? { image: img } : {}),
    };
  }
  return out;
}

function scheduleSyncPlaytimeToFirebase() {
  if (isMergingPlaytime || !currentUser?.uid) return;
  clearTimeout(playtimeSyncTimer);
  playtimeSyncTimer = setTimeout(() => {
    const payload = buildCloudPlaytimePayload(playtimeCache);
    saveProfileFieldsToFirestore(currentUser, {
      playtimeData: { stringValue: JSON.stringify(payload) },
    }).catch(() => {});
    syncProfileSnapshotToSite({ playtimeData: payload });
  }, 1500);
}

async function syncPlaytimeWithProfile(remotePlaytime) {
  if (!window.playtimeAPI?.mergeRemote) return;
  isMergingPlaytime = true;
  try {
    const res = await window.playtimeAPI.mergeRemote(remotePlaytime || {});
    if (res?.ok && res.data) playtimeCache = res.data;
  } finally {
    isMergingPlaytime = false;
  }
  if (document.getElementById('view-library')?.classList.contains('active')) {
    refreshLocalLibrary();
  }
  if (currentPageGame) renderGameDlButtons(currentPageGame);
  scheduleSyncPlaytimeToFirebase();
}

window.playtimeAPI?.getAll?.().then((res) => {
  if (res?.ok && res.data) playtimeCache = res.data;
});
window.playtimeAPI?.getRunning?.().then((res) => {
  if (res?.ok && Array.isArray(res.running)) {
    syncRunningSessionStarts(res.running, res.sessions);
  }
});
window.playtimeAPI?.onUpdate?.((data) => {
  if (data && typeof data === 'object') {
    playtimeCache = data;
    scheduleSyncPlaytimeToFirebase();
    if (document.getElementById('view-library')?.classList.contains('active')) {
      updateLibraryCardsState();
    }
    if (currentPageGame) renderGameDlButtons(currentPageGame);
  }
});
window.playtimeAPI?.onRunningChange?.((list) => {
  syncRunningSessionStarts(list);
  if (document.getElementById('view-library')?.classList.contains('active')) {
    updateLibraryCardsState();
  }
  if (currentPageGame) renderGameDlButtons(currentPageGame);
});
document.getElementById('live-session-pill')?.addEventListener('click', () => switchView('library'));

function readStoredGameVersions() {
  try {
    return JSON.parse(localStorage.getItem(GAME_VERSION_STORAGE_KEY) || '{}') || {};
  } catch {
    return {};
  }
}

function normalizeVersionToken(v) {
  return String(v || '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/^v(?=\d)/, '')
    .trim();
}

function extractInlineGameVersion(game) {
  if (game?.version) return String(game.version).trim();
  const desc = String(game?.description || '');
  const m = desc.match(/\((Build\s+[^)]+|v\.?\s*\d+[^)]*)\)/i);
  return m ? m[1].trim() : '';
}

async function getInstalledGameVersion(game, installedPath) {
  if (installedPath && window.gameVersionAPI?.read) {
    try {
      const res = await window.gameVersionAPI.read(installedPath);
      if (res?.ok && res.data?.version) return res.data.version;
    } catch {}
  }
  const key = normalizeFolderMatch(game?.title);
  const stored = readStoredGameVersions();
  return (key && stored[key]?.version) || '';
}

async function saveInstalledGameVersion(gameTitle, gamePath, version, steamripUrl = '') {
  const key = normalizeFolderMatch(gameTitle);
  if (key && version) {
    const stored = readStoredGameVersions();
    stored[key] = { version: String(version).trim(), steamripUrl, updatedAt: new Date().toISOString() };
    localStorage.setItem(GAME_VERSION_STORAGE_KEY, JSON.stringify(stored));
  }
  if (gamePath && version && window.gameVersionAPI?.save) {
    try {
      await window.gameVersionAPI.save(gamePath, { version, steamripUrl });
    } catch {}
  }
}

function clearInstalledGameVersion(gameTitle) {
  const key = normalizeFolderMatch(gameTitle);
  if (!key) return;
  const stored = readStoredGameVersions();
  if (stored[key]) {
    delete stored[key];
    localStorage.setItem(GAME_VERSION_STORAGE_KEY, JSON.stringify(stored));
  }
}

function getInstalledGame(game) {
  if (!game?.title) return null;
  const key = normalizeFolderMatch(game.title);
  return key ? installedGamesMap.get(key) || null : null;
}

function isGameInstalling(title) {
  const target = normalizeFolderMatch(title);
  if (!target) return false;
  for (const d of activeDownloads.values()) {
    if (!d || ['completed', 'cancelled'].includes(d.status)) continue;
    const dlKey = normalizeFolderMatch(d.game?.title || d.gameName || '');
    if (dlKey && (dlKey === target || dlKey.includes(target) || target.includes(dlKey))) {
      return true;
    }
  }
  return false;
}

async function syncInstalledGames() {
  try {
    const res = await window.electronAPI?.scanFrostLibrary();
    const list = (Array.isArray(res?.games) ? res.games : []).filter((g) => !isGameInstalling(g.title));
    installedGamesMap.clear();
    for (const g of list) {
      const key = normalizeFolderMatch(g.title);
      if (key) installedGamesMap.set(key, g);
    }
    const badge = document.getElementById('badge-local');
    if (badge) {
      badge.textContent = String(list.length);
      badge.classList.toggle('hidden', list.length === 0);
    }
    if (currentPageGame) renderGameDlButtons(currentPageGame);
    if (document.getElementById('view-discover')?.classList.contains('active') && filteredGames.length > 0) {
      renderPage();
    }
  } catch {}
}

const ONLINE_CAT_RE = /(multi|co-?op|online|en ligne|jce|jcj|pvp|mmo|lan)/i;
const ONLINE_TITLE_RE = /\b(co-?op|multiplayer|online|mmo|pvp)\b/i;
const ONLINE_DESC_RE =
  /\b(co-?op|coop[eé]rat\w*|co-operative|multiplayer|multi-player|multijoueur|online|en ligne|pvp|jcj|lan|split[- ]?screen|mmo|up to \d+ players|with friends|avec (?:vos |des |tes )?amis|jusqu['’][aà] \d+ joueurs)\b/i;

function isGameOnline(game) {
  if (!game) return false;
  if (game.online === true) return true;
  if (Array.isArray(game.categories) && game.categories.some((c) => ONLINE_CAT_RE.test(String(c || '')))) {
    return true;
  }
  if (ONLINE_TITLE_RE.test(String(game.title || ''))) return true;
  if (ONLINE_DESC_RE.test(String(game.description || ''))) return true;
  return false;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function cleanDescriptionText(game) {
  const raw = String(game.description || '').trim();
  if (!raw) return 'Aucune description disponible.';
  return raw.replace(/\s*\(Build\s+([^)]+)\)\s*\(Build\s+\1\)/gi, ' (Build $1)');
}

const FR_MONTHS = {
  janv: 0, jan: 0, janvier: 0,
  fevr: 1, fev: 1, fevrier: 1,
  mars: 2, mar: 2,
  avr: 3, avril: 3, apr: 3,
  mai: 4, may: 4,
  juin: 5, jun: 5,
  juil: 6, juillet: 6, jul: 6,
  aout: 7, aug: 7,
  sept: 8, sep: 8, septembre: 8,
  oct: 9, octobre: 9,
  nov: 10, novembre: 10,
  dec: 11, decembre: 11,
};

function parseGameDate(str) {
  if (!str) return 0;
  const iso = Date.parse(str);
  if (!Number.isNaN(iso)) return iso;
  const clean = String(str)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\./g, '')
    .trim();
  const m = clean.match(/(\d{1,2})\s+([a-z]+)\s+(\d{4})/);
  if (m) {
    const day = Number(m[1]);
    const month = FR_MONTHS[m[2]];
    const year = Number(m[3]);
    if (month !== undefined) return Date.UTC(year, month, day);
  }
  const y = clean.match(/\b(19|20)\d{2}\b/);
  return y ? Date.UTC(Number(y[0]), 0, 1) : 0;
}

function getGamesByNewest(list) {
  return [...list].sort((a, b) => {
    const ta = Date.parse(a.addedAt || a.lastUpdatedAt || '') || 0;
    const tb = Date.parse(b.addedAt || b.lastUpdatedAt || '') || 0;
    if (tb !== ta) return tb - ta;
    const da = parseGameDate(a.release_date);
    const db = parseGameDate(b.release_date);
    if (db !== da) return db - da;
    return (a._orderIdx ?? 0) - (b._orderIdx ?? 0);
  });
}

// ==================== HERO SPOTLIGHT ====================
function renderHero() {
  if (featuredGames.length === 0) return;
  const g = featuredGames[heroIdx % featuredGames.length];
  document.getElementById('hero-count').textContent = String(allGames.length);
  document.getElementById('hero-title').textContent = g.title;
  document.getElementById('hero-desc').textContent = cleanDescriptionText(g);
  document.getElementById('hero-img').src = g.image;
  document.getElementById('hero-bg').style.backgroundImage = `url("${g.image}")`;
}

document.getElementById('hero-open-btn').addEventListener('click', () => {
  if (featuredGames.length > 0) openGamePage(featuredGames[heroIdx % featuredGames.length]);
});
document.getElementById('hero-next-btn').addEventListener('click', () => {
  heroIdx = (heroIdx + 1) % Math.max(1, featuredGames.length);
  renderHero();
});
document.getElementById('hero-view-all-btn')?.addEventListener('click', () => {
  searchInput.value = '';
  categorySelect.value = '';
  activeCategory = '';
  activeFilter = 'recent';
  document.querySelectorAll('.filter-tab').forEach((b) => {
    b.classList.toggle('active', b.dataset.filter === 'recent');
  });
  applyFilters();
  document.querySelector('.catalog-bar')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
});

// ==================== CATALOG ====================
const gamesGrid = document.getElementById('games-grid');
const searchInput = document.getElementById('search-input');
const categorySelect = document.getElementById('category-select');
const paginationEl = document.getElementById('pagination');
const pageIndicator = document.getElementById('page-indicator');

function buildCategoryDropdown() {
  const counts = new Map();
  for (const g of allGames) {
    for (const c of g.categories || []) counts.set(c, (counts.get(c) || 0) + 1);
  }
  const top = Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 35);
  categorySelect.innerHTML =
    '<option value="">Toutes les catégories</option>' +
    top.map(([c, n]) => `<option value="${escapeHtml(c)}">${escapeHtml(c)} (${n})</option>`).join('');
}

document.querySelectorAll('.filter-tab').forEach((btn) =>
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-tab').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    activeFilter = btn.dataset.filter;
    applyFilters();
  }),
);
categorySelect.addEventListener('change', () => {
  activeCategory = categorySelect.value;
  applyFilters();
});
searchInput.addEventListener('input', () => {
  if (!document.getElementById('view-discover')?.classList.contains('active')) {
    switchView('discover');
  }
  applyFilters();
});

document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    searchInput.focus();
    searchInput.select();
  } else if (e.key === 'Escape' && document.activeElement === searchInput) {
    if (searchInput.value) {
      searchInput.value = '';
      applyFilters();
    } else {
      searchInput.blur();
    }
  } else if (
    e.key === 'Escape' &&
    document.getElementById('view-game')?.classList.contains('active') &&
    !document.querySelector('.modal:not(.hidden)')
  ) {
    document.getElementById('game-back-btn')?.click();
  } else if (e.key === 'F5' || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'r')) {
    e.preventDefault();
    const activeViewId = document.querySelector('.view.active')?.id || '';
    if (activeViewId === 'view-discover') {
      showToast('Actualisation du catalogue...', 'info');
      boot({ forceCatalogToast: true });
      loadReviewSummaries();
    } else if (activeViewId === 'view-library') {
      showToast('Actualisation de la bibliothèque...', 'info');
      boot({ keepView: true }).then(() => refreshLocalLibrary({ force: true }));
    } else if (activeViewId === 'view-profile') {
      refreshProfileStatsView();
    } else if (activeViewId === 'view-game' && currentPageGame) {
      boot({ keepView: true }).then(() => {
        const updated = allGames.find((g) => g.title === currentPageGame?.title) || currentPageGame;
        openGamePage(updated, lastGameBackView);
      });
    }
  }
});

const mainBodyScrollEl = document.querySelector('.main-body');
const scrollTopBtn = document.getElementById('scroll-top-btn');
function updateScrollTopBtnVisibility() {
  if (!scrollTopBtn || !mainBodyScrollEl) return;
  const inCatalog = document.getElementById('view-discover')?.classList.contains('active');
  scrollTopBtn.classList.toggle('hidden', !inCatalog || mainBodyScrollEl.scrollTop < 420);
}
mainBodyScrollEl?.addEventListener('scroll', updateScrollTopBtnVisibility);
scrollTopBtn?.addEventListener('click', () => {
  mainBodyScrollEl?.scrollTo({ top: 0, behavior: 'smooth' });
});

function parseGameSizeGb(rawSize) {
  const s = String(rawSize || '').trim().replace(',', '.');
  const m = s.match(/(\d+(?:\.\d+)?)\s*(to|tb|go|gb|mo|mb)/i);
  if (!m) return null;
  const val = parseFloat(m[1]);
  const unit = m[2].toLowerCase();
  if (unit === 'to' || unit === 'tb') return val * 1024;
  if (unit === 'mo' || unit === 'mb') return val / 1024;
  return val;
}

function getReviewKeyForTitle(title) {
  return String(title || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[™®©]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 80);
}

async function loadReviewSummaries() {
  try {
    const res = await fetch(`${SITE_API_BASE}/api/game-reviews-summary?t=${Date.now()}`);
    const data = await res.json();
    if (res.ok && data?.ok && data.summary) {
      reviewSummaryMap = data.summary;
      renderPage();
    }
  } catch {}
}

loadReviewSummaries();

document.getElementById('size-select')?.addEventListener('change', (e) => {
  activeSizeFilter = e.target.value || '';
  applyFilters();
});

function applyFilters() {
  const q = searchInput.value.trim().toLowerCase();
  const base = activeFilter === 'recent' ? getGamesByNewest(allGames) : allGames;
  filteredGames = base.filter((g) => {
    if (activeFilter === 'online' && !g.online) return false;
    if (activeCategory && !(g.categories || []).includes(activeCategory)) return false;
    if (activeSizeFilter) {
      const gb = parseGameSizeGb(g.size);
      if (gb == null) return false;
      if (activeSizeFilter === 'small' && gb >= 2) return false;
      if (activeSizeFilter === 'medium' && (gb < 2 || gb > 15)) return false;
      if (activeSizeFilter === 'large' && gb <= 15) return false;
    }
    if (q && !(g.title || '').toLowerCase().includes(q)) return false;
    return true;
  });
  if (activeFilter === 'all') {
    filteredGames.sort((a, b) => (a.title || '').localeCompare(b.title || '', 'fr', { sensitivity: 'base' }));
  }
  currentPage = 1;
  renderPage();
}

function renderPage() {
  const totalPages = Math.max(1, Math.ceil(filteredGames.length / PAGE_SIZE));
  currentPage = Math.min(currentPage, totalPages);
  const start = (currentPage - 1) * PAGE_SIZE;
  const slice = filteredGames.slice(start, start + PAGE_SIZE);

  if (slice.length === 0) {
    const q = searchInput.value.trim();
    gamesGrid.innerHTML = q
      ? `<div class="empty-box">
          <span>Aucun jeu trouvé pour « ${escapeHtml(q)} » dans le catalogue.</span>
          <button id="jump-steam-search-btn" class="btn btn-primary">${IconPlus} Rechercher « ${escapeHtml(q)} » sur Steam</button>
        </div>`
      : '<div class="empty-box">Aucun jeu trouvé.</div>';
    paginationEl.classList.add('hidden');
    return;
  }

  gamesGrid.innerHTML = slice
    .map((g, i) => {
      const rev = reviewSummaryMap[getReviewKeyForTitle(g.title)];
      const ratingBadge =
        rev && Number(rev.count) > 0
          ? `<span class="card-rating-badge" title="${rev.count} avis">★ ${Number(rev.average).toFixed(1)}</span>`
          : '';
      const installedBadge = getInstalledGame(g)
        ? '<span class="card-installed-badge">Installé</span>'
        : '';
      return `
      <article class="game-card" data-idx="${start + i}">
        <div class="game-cover-wrap">
          <img src="${escapeHtml(g.image)}" alt="${escapeHtml(g.title)}" loading="lazy" />
          ${ratingBadge}
          ${installedBadge}
          ${g.online ? '<span class="online-badge">En ligne</span>' : '<span class="online-badge solo-badge">Solo</span>'}
        </div>
        <div class="game-card-body">
          <div class="game-card-title" title="${escapeHtml(g.title)}">${escapeHtml(g.title)}</div>
          <div class="game-card-sub">${escapeHtml((g.categories || []).slice(0, 2).join(' • ') || g.release_date || 'Jeu PC')}</div>
        </div>
      </article>`;
    })
    .join('');

  paginationEl.classList.toggle('hidden', totalPages <= 1);
  pageIndicator.textContent = `${currentPage} / ${totalPages}`;
  document.getElementById('prev-page').disabled = currentPage <= 1;
  document.getElementById('next-page').disabled = currentPage >= totalPages;
  document.querySelector('.main-body').scrollTop = 0;
  if (typeof updateScrollTopBtnVisibility === 'function') updateScrollTopBtnVisibility();
}

gamesGrid.addEventListener('click', (e) => {
  const jumpBtn = e.target.closest('#jump-steam-search-btn');
  if (jumpBtn) {
    const q = searchInput.value.trim();
    switchView('add');
    if (q) {
      document.getElementById('steam-search-input').value = q;
      searchSteamGames(q);
    }
    return;
  }
  const card = e.target.closest('.game-card');
  if (!card) return;
  const game = filteredGames[Number(card.dataset.idx)];
  if (game) openGamePage(game);
});

// ==================== STEAM SEARCH & ADD TO SITE JSON ====================
const steamSearchForm = document.getElementById('steam-search-form');
const steamSearchInput = document.getElementById('steam-search-input');
const steamResultsGrid = document.getElementById('steam-results-grid');
const steamAddStatus = document.getElementById('steam-add-status');

function setSteamStatus(text, kind = 'info') {
  if (!text) {
    steamAddStatus.classList.add('hidden');
    return;
  }
  steamAddStatus.textContent = text;
  steamAddStatus.className = `status-banner ${kind}`;
}

async function searchSteamGames(query) {
  if (!currentUser?.email) {
    setSteamStatus('Connectez-vous avec Google pour rechercher et ajouter des jeux.', 'error');
    showToast('Connexion Google requise pour ajouter un jeu.', 'error');
    return;
  }
  const q = String(query || '').trim();
  if (q.length < 2) {
    setSteamStatus('Entrez au moins 2 caractères.', 'error');
    return;
  }
  setSteamStatus(`Recherche de « ${q} » sur Steam...`, 'info');
  steamResultsGrid.innerHTML = '<div class="empty-box">Recherche sur Steam en cours...</div>';
  try {
    const res = await fetch(`${SITE_API_BASE}/api/steam-search?q=${encodeURIComponent(q)}`);
    const data = await res.json();
    if (!res.ok || !data.ok) throw new Error(data.error || 'Erreur recherche Steam');
    const items = data.results || [];
    if (items.length === 0) {
      setSteamStatus('Aucun jeu trouvé sur Steam pour cette recherche.', 'error');
      steamResultsGrid.innerHTML = '<div class="empty-box">Aucun résultat Steam.</div>';
      return;
    }
    setSteamStatus(`${items.length} jeu(x) Steam trouvé(s). Cliquez sur un jeu pour vérifier sa disponibilité sur SteamRIP et l'ajouter.`, 'info');
    const noImgPlaceholder = `<div class="no-image-box">${IconPicture}<span>No image</span></div>`;
    steamResultsGrid.innerHTML = items
      .map(
        (item) => `
        <article class="game-card steam-result-card" data-appid="${item.appid}" data-name="${escapeHtml(item.name)}">
          <div class="game-cover-wrap">
            ${
              item.image
                ? `<img src="${escapeHtml(item.image)}" data-fallback="${escapeHtml(item.tiny_image || '')}" alt="${escapeHtml(item.name)}" loading="lazy" />${noImgPlaceholder}`
                : noImgPlaceholder
            }
          </div>
          <div class="game-card-body">
            <div class="game-card-title">${escapeHtml(item.name)}</div>
            <div class="game-card-sub">AppID ${item.appid} • Cliquer pour ajouter</div>
          </div>
        </article>`,
      )
      .join('');
    steamResultsGrid.querySelectorAll('.game-cover-wrap img').forEach((img) => {
      const placeholder = img.nextElementSibling;
      if (placeholder) placeholder.classList.add('hidden');
      img.addEventListener('error', () => {
        const fb = img.dataset.fallback;
        if (fb && img.src !== fb) {
          img.dataset.fallback = '';
          img.src = fb;
          return;
        }
        img.remove();
        if (placeholder) placeholder.classList.remove('hidden');
      });
    });
  } catch (err) {
    setSteamStatus(err.message || 'Erreur réseau lors de la recherche Steam.', 'error');
    steamResultsGrid.innerHTML = '<div class="empty-box">Impossible de contacter Steam.</div>';
  }
}

steamSearchForm.addEventListener('submit', (e) => {
  e.preventDefault();
  searchSteamGames(steamSearchInput.value);
});

steamResultsGrid.addEventListener('click', async (e) => {
  if (!currentUser?.email) {
    showToast('Connexion Google requise pour ajouter un jeu.', 'error');
    return;
  }
  const card = e.target.closest('.steam-result-card');
  if (!card) return;
  const appid = Number(card.dataset.appid);
  const name = card.dataset.name;
  if (!appid || !name) return;

  setSteamStatus(`Vérification de « ${name} » sur SteamRIP et ajout au catalogue...`, 'info');
  card.style.opacity = '0.6';
  card.style.pointerEvents = 'none';

  try {
    const res = await fetch(`${SITE_API_BASE}/api/add-game`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ appid, name }),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      const msg = data.error || `Impossible d'ajouter « ${name} » (indisponible sur le site).`;
      setSteamStatus(msg, 'error');
      showToast(msg, 'error');
      card.style.opacity = '1';
      card.style.pointerEvents = '';
      return;
    }

    const added = data.game;
    if (added && !allGames.some((g) => g.title.toLowerCase() === added.title.toLowerCase())) {
      added.addedAt = added.addedAt || new Date().toISOString();
      added.online = isGameOnline(added);
      allGames.unshift(added);
      allGames.forEach((g, idx) => { g._orderIdx = idx; });
      featuredGames = getGamesByNewest(allGames).slice(0, 12);
    const pendingTitle = await window.protocolAPI?.consumePendingGame?.();
    if (pendingTitle) openGameByProtocolTitle(pendingTitle);
      heroIdx = 0;
      renderHero();
      buildCategoryDropdown();
      applyFilters();
      document.getElementById('hero-count').textContent = String(allGames.length);
    }

    const okMsg = data.alreadyExists
      ? `« ${added.title} » est déjà dans le catalogue !`
      : `« ${added.title} » ajouté au JSON du site !`;
    setSteamStatus(okMsg, 'success');
    showToast(okMsg, 'success');
    openGamePage(added);
  } catch {
    const msg = 'Erreur réseau lors de la vérification sur SteamRIP.';
    setSteamStatus(msg, 'error');
    showToast(msg, 'error');
  } finally {
    card.style.opacity = '1';
    card.style.pointerEvents = '';
  }
});

document.getElementById('prev-page').addEventListener('click', () => {
  if (currentPage > 1) {
    currentPage -= 1;
    renderPage();
  }
});
document.getElementById('next-page').addEventListener('click', () => {
  const totalPages = Math.max(1, Math.ceil(filteredGames.length / PAGE_SIZE));
  if (currentPage < totalPages) {
    currentPage += 1;
    renderPage();
  }
});

// ==================== DEDICATED GAME PAGE ====================
const pageReqMin = document.getElementById('page-req-min');
const pageReqRec = document.getElementById('page-req-rec');
const pageDlActions = document.getElementById('page-dl-actions');

document.querySelectorAll('.req-tab').forEach((tab) =>
  tab.addEventListener('click', () => {
    document.querySelectorAll('.req-tab').forEach((t) => t.classList.remove('active'));
    tab.classList.add('active');
    pageReqMin.classList.toggle('hidden', tab.dataset.req !== 'min');
    pageReqRec.classList.toggle('hidden', tab.dataset.req !== 'rec');
  }),
);

function renderReqHtml(obj, loading = false) {
  if (!obj || typeof obj !== 'object' || Object.keys(obj).length === 0) {
    return loading ? 'Chargement de la configuration...' : 'Non spécifiées.';
  }
  return `<ul>${Object.entries(obj)
    .map(([k, v]) => `<li><strong>${escapeHtml(k)}:</strong> ${escapeHtml(v)}</li>`)
    .join('')}</ul>`;
}

function parseSteamReqHtml(htmlBlock) {
  if (!htmlBlock || typeof htmlBlock !== 'string') return null;
  const tmp = document.createElement('div');
  tmp.innerHTML = htmlBlock.replace(/<br\s*\/?>/gi, '\n');
  const text = (tmp.textContent || '').trim();
  const pick = (labels) => {
    for (const l of labels) {
      const m = text.match(new RegExp(`${l}\\s*:\\s*([^\\n]+)`, 'i'));
      if (m) return m[1].trim();
    }
    return null;
  };
  const out = {};
  const os = pick(["Système d'exploitation", 'OS']);
  const cpu = pick(['Processeur', 'Processor']);
  const ram = pick(['Mémoire vive', 'Memoire', 'Memory']);
  const gpu = pick(['Graphiques', 'Graphics']);
  const storage = pick(['Espace disque', 'Storage']);
  const dx = pick(['DirectX']);
  if (os) out.OS = os;
  if (cpu) out.Processeur = cpu;
  if (ram) out.Memoire = ram;
  if (gpu) out.Graphics = gpu;
  if (storage) out.Storage = storage;
  if (dx) out.DirectX = dx;
  return Object.keys(out).length > 0 ? out : null;
}

function getServiceLabel(url, linkType = '') {
  const lower = String(url || '').toLowerCase();
  if (lower.includes('gofile.io') || lower.includes('gofile.to') || lower.includes('gf.1drv.eu.org')) return 'GoFile';
  if (lower.includes('pixeldrain')) return 'PixelDrain';
  if (lower.includes('buzzheavier')) return 'BuzzHeavier';
  if (lower.includes('bzzhr.')) return 'BuzzHeavier (bzzhr)';
  if (lower.includes('fileditch')) return 'FileDitch';
  if (lower.includes('megadb.net')) return 'MegaDB';
  if (lower.includes('datanodes.to')) return 'DataNodes';
  if (lower.includes('vikingfile.com')) return 'VikingFile';
  if (lower.includes('qiwi.gg')) return 'Qiwi';
  if (lower.includes('filecrypt.cc')) return 'FileCrypt';
  if (lower.includes('uploadhaven.com')) return 'UploadHaven';
  if (lower.includes('fuckingfast.co')) return 'FuckingFast';
  if (lower.includes('krakenfiles.com')) return 'KrakenFiles';
  if (lower.includes('ranoz.gg')) return 'Ranoz';
  if (lower.includes('1fichier.com')) return '1Fichier';
  if (lower.includes('mediafire.com')) return 'MediaFire';
  if (lower.includes('mega.nz')) return 'MEGA';
  if (lower.includes('send.cm')) return 'SendCM';
  if (lower.includes('modsfire.com')) return 'ModsFire';
  if (lower.includes('akirabox.com')) return 'AkiraBox';
  if (lower.includes('steamrip.com')) return 'SteamRIP';
  if (linkType === 'gofile') return 'GoFile';
  if (linkType === 'pixeldrain') return 'PixelDrain';
  if (linkType === 'buzzheavier') return 'BuzzHeavier';
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return 'Autre';
  }
}

function renderGameDlButtons(game) {
  const installed = getInstalledGame(game);
  const verWrap = document.getElementById('page-version-wrap');
  const verEl = document.getElementById('page-version');
  let dlHtml = '';
  if (installed) {
    const key = normalizeFolderMatch(game.title);
    const localVer = installed._version || readStoredGameVersions()[key]?.version || '';
    if (verWrap && verEl) {
      verEl.textContent = localVer ? localVer.replace(/\s*\|\s*Full Version/i, '').trim() : 'Oui';
      verWrap.classList.remove('hidden');
    }
    const upd = game._updateState;

    const running = isGameRunning(game.title);
    const playOrStopHtml = running
      ? `<button id="page-stop-btn" class="btn btn-danger" data-title="${escapeHtml(game.title)}">${IconCross} Stop</button>`
      : `<button id="page-play-btn" class="btn btn-primary" data-path="${escapeHtml(installed.path)}">${IconPlay} Jouer</button>`;

    dlHtml = playOrStopHtml;

    if (upd?.hasUpdate && upd.latestVersion) {
      dlHtml += `<button id="page-update-game-btn" class="btn btn-update-avail" data-path="${escapeHtml(installed.path)}">${IconDirectionDownRight} Mettre à jour (${escapeHtml(upd.latestVersion)})</button>`;
    } else if (upd?.needsBaseline && upd.latestVersion) {
      dlHtml += `<button id="page-update-game-btn" class="btn btn-update-avail" data-path="${escapeHtml(installed.path)}">${IconSave} Télécharger (${escapeHtml(upd.latestVersion)})</button>`;
      dlHtml += `<button id="page-mark-updated-btn" class="btn btn-subtle" data-path="${escapeHtml(installed.path)}">${IconCheck} Marquer ${escapeHtml(upd.latestVersion)}</button>`;
    }

    dlHtml +=
      `<button id="page-check-game-update-btn" class="btn btn-subtle btn-icon" data-path="${escapeHtml(installed.path)}" title="Vérifier les mises à jour">${IconRefresh}</button>` +
      `<button id="page-open-folder-btn" class="btn btn-subtle btn-icon" data-path="${escapeHtml(installed.path)}" title="Ouvrir le dossier">${IconDirectionUpRight}</button>` +
      `<button id="page-uninstall-btn" class="btn btn-danger btn-icon" data-path="${escapeHtml(installed.path)}" title="Désinstaller">${IconTrash}</button>`;
  } else {
    if (verWrap) verWrap.classList.add('hidden');
    const activeDl = getActiveDownloadForGame(game.title);
    if (activeDl) {
      const pct = Math.max(0, Math.min(100, Math.round(Number(activeDl.progress) || 0)));
      let lbl = 'Préparation...';
      if (activeDl.status === 'paused') lbl = `En pause (${pct}%)`;
      else if (activeDl.status === 'extracting' || /extraction/i.test(activeDl.message || '')) lbl = 'Extraction en cours...';
      else if (activeDl.status === 'downloading') lbl = `Téléchargement... (${pct}%)`;
      else if (activeDl.status === 'starting') lbl = 'Démarrage...';
      dlHtml =
        `<button class="btn btn-subtle" disabled>${IconLoader} ${escapeHtml(lbl)}</button>` +
        `<button id="page-goto-dl-btn" class="btn btn-subtle">Voir</button>`;
    } else {
      const dlLinks = Array.isArray(game.dl) ? game.dl.filter(Boolean) : [];
      const bestUrl = dlLinks.find((u) => /pixeldrain/i.test(u)) || dlLinks[0] || '';
      dlHtml = bestUrl
        ? `<button class="btn btn-primary page-dl-btn" data-url="${escapeHtml(bestUrl)}">${IconSave} Télécharger</button>`
        : `<button class="btn btn-subtle" disabled>${IconCross} Indisponible</button>`;
    }
  }
  const brokenGameBtn = `<button id="page-broken-game-btn" class="btn btn-warning btn-icon" data-path="${escapeHtml(installed?.path || '')}" data-title="${escapeHtml(game.title)}" title="Signaler un jeu qui ne fonctionne pas${installed ? ' et le retirer' : ''}">${IconWarning}</button>`;
  const shareBtn = `<button id="page-share-btn" class="btn btn-subtle btn-icon" title="Copier le lien de partage du jeu">${IconShare}</button>`;
  const adminBtn = isAdminUser()
    ? `<button id="page-refetch-btn" class="btn btn-subtle btn-icon" title="Actualiser les liens de téléchargement">${IconRefresh} Liens</button>`
    : '';
  pageDlActions.innerHTML = dlHtml + brokenGameBtn + shareBtn + adminBtn;
}

async function refreshGameLinksFromSite(game, brokenUrl, force = false) {
  const res = await fetch(`${SITE_API_BASE}/api/refresh-game`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: game.title, brokenUrl, force }),
  });
  const data = await res.json();
  if (!res.ok || !data.ok || !Array.isArray(data.dl) || data.dl.length === 0) {
    throw new Error(data.error || 'Aucun lien à jour trouvé sur SteamRIP.');
  }
  game.dl = data.dl;
  if (data.game?.size) game.size = data.game.size;
  if (currentPageGame === game) {
    renderGameDlButtons(game);
    if (game.size) document.getElementById('page-size').textContent = game.size;
  }
  return data.dl;
}

const SIMILAR_STOPWORDS = new Set([
  'dans', 'avec', 'pour', 'votre', 'vous', 'nous', 'leur', 'cette', 'sont', 'être', 'avoir', 'faire',
  'plus', 'tout', 'tous', 'sans', 'comme', 'entre', 'vers', 'aussi', 'elle', 'mais', 'donc', 'mais',
  'that', 'with', 'this', 'from', 'your', 'have', 'will', 'into', 'they', 'them', 'game', 'play', 'jeux',
  'monde', 'aventure', 'edition', 'deluxe', 'complete', 'steam', 'online', 'solo', 'coop',
]);

function extractKeywords(text, minLen = 5) {
  const words = String(text || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]+/g, ' ')
    .split(/\s+/);
  const out = new Set();
  for (const w of words) {
    if (w.length >= minLen && !SIMILAR_STOPWORDS.has(w)) out.add(w);
  }
  return out;
}

function renderSimilarGames(game) {
  const box = document.getElementById('similar-games-box');
  const grid = document.getElementById('similar-games-grid');
  if (!box || !grid) return;
  const targetCats = new Set((game?.categories || []).map((c) => String(c).toLowerCase()));
  if (!Array.isArray(allGames) || allGames.length < 2 || targetCats.size === 0) {
    box.classList.add('hidden');
    grid.innerHTML = '';
    return;
  }

  // Compute category frequency across catalog so rare genres weigh much more than generic Action/Indie
  const catFreq = new Map();
  for (const g of allGames) {
    for (const c of g?.categories || []) {
      const k = String(c).toLowerCase();
      catFreq.set(k, (catFreq.get(k) || 0) + 1);
    }
  }
  const titleWords = extractKeywords(game.title, 4);
  const descWords = extractKeywords(cleanDescriptionText(game), 5);

  const scored = [];
  for (const cand of allGames) {
    if (!cand || cand === game || cand.title === game.title) continue;
    const candCats = (cand.categories || []).map((c) => String(c).toLowerCase());
    let catScore = 0;
    let sharedCats = 0;
    for (const c of candCats) {
      if (targetCats.has(c)) {
        sharedCats += 1;
        const freq = catFreq.get(c) || 100;
        catScore += 12 / Math.log2(freq + 2);
      }
    }
    if (sharedCats === 0) continue;

    // Jaccard bonus so exact genre combinations beat 6-tag games
    const unionSize = new Set([...targetCats, ...candCats]).size || 1;
    let score = catScore * (0.6 + 0.8 * (sharedCats / unionSize));

    // Franchise / title match
    const candTitleWords = extractKeywords(cand.title, 4);
    for (const w of titleWords) {
      if (candTitleWords.has(w)) score += 18;
    }

    // Description thematic keyword match
    if (descWords.size > 0) {
      const candDescWords = extractKeywords(cleanDescriptionText(cand), 5);
      let descMatches = 0;
      for (const w of descWords) {
        if (candDescWords.has(w)) descMatches += 1;
      }
      score += Math.min(14, descMatches * 2.5);
    }

    if (Boolean(cand.online) === Boolean(game.online)) score += 1.5;
    scored.push({ game: cand, score });
  }

  scored.sort((a, b) => b.score - a.score);
  const top = scored.slice(0, 4).map((s) => s.game);
  if (top.length === 0) {
    box.classList.add('hidden');
    grid.innerHTML = '';
    return;
  }
  box.classList.remove('hidden');
  grid.innerHTML = top
    .map(
      (g, idx) => `
      <div class="similar-card" data-sim-idx="${idx}">
        <img src="${escapeHtml(g.image || '')}" alt="${escapeHtml(g.title)}" loading="lazy" />
        <div class="similar-card-body">
          <div class="similar-card-title" title="${escapeHtml(g.title)}">${escapeHtml(g.title)}</div>
          <div class="similar-card-sub">${escapeHtml((g.categories || []).slice(0, 2).join(' • ') || (g.online ? 'En ligne' : 'Solo'))}</div>
        </div>
      </div>`,
    )
    .join('');
  grid.querySelectorAll('.similar-card').forEach((card) => {
    card.addEventListener('click', () => {
      const picked = top[Number(card.dataset.simIdx)];
      if (picked) openGamePage(picked, lastGameBackView);
    });
  });
}

async function openGamePage(game, backView = 'discover') {
  lastGameBackView = backView || 'discover';
  currentPageGame = game;
  syncInstalledGames().then(async () => {
    const inst = getInstalledGame(game);
    if (inst) {
      const ver = await getInstalledGameVersion(game, inst.path);
      if (ver) inst._version = ver;
      if (currentPageGame === game) renderGameDlButtons(game);
    }
  });
  document.getElementById('game-breadcrumb').textContent = game.title || '';
  document.getElementById('page-hero-bg').style.backgroundImage = `url("${game.image}")`;
  document.getElementById('page-cover').src = game.image || '';
  document.getElementById('page-title').textContent = game.title || '';
  document.getElementById('page-desc').textContent = cleanDescriptionText(game);
  document.getElementById('page-date').textContent = game.release_date || '—';
  document.getElementById('page-size').textContent = game.size || '—';
  document.getElementById('page-online').textContent = game.online ? 'En ligne / Co-op' : 'Solo';
  document.getElementById('page-tags').innerHTML = (game.categories || [])
    .slice(0, 5)
    .map((c) => `<span class="tag-chip">${escapeHtml(c)}</span>`)
    .join('');

  const vids = Array.isArray(game.videos) ? game.videos.filter(Boolean).slice(0, 3) : [];
  const shots = Array.isArray(game.screenshots) ? game.screenshots.filter(Boolean).slice(0, 8) : [];
  currentMediaList = [
    ...vids.map((src) => ({ type: 'video', src })),
    ...shots.map((src) => ({ type: 'image', src })),
  ];
  const shotsEl = document.getElementById('page-screenshots');
  shotsEl.innerHTML = currentMediaList
    .map((m, idx) =>
      m.type === 'video'
        ? `<video src="${escapeHtml(m.src)}" data-midx="${idx}" muted preload="metadata"></video>`
        : `<img src="${escapeHtml(m.src)}" data-midx="${idx}" alt="" loading="lazy" />`,
    )
    .join('');
  shotsEl.classList.toggle('hidden', currentMediaList.length === 0);

  renderGameDlButtons(game);
  loadGameReviews(game);
  renderSimilarGames(game);

  const needsReq =
    (!game.min_requirements || Object.keys(game.min_requirements).length === 0) &&
    (!game.recommended_requirements || Object.keys(game.recommended_requirements).length === 0);

  pageReqMin.innerHTML = renderReqHtml(game.min_requirements, needsReq);
  pageReqRec.innerHTML = renderReqHtml(game.recommended_requirements, needsReq);

  const lengthWrap = document.getElementById('page-length-wrap');
  const lengthEl = document.getElementById('page-length');
  const formatLengthText = (d) => {
    const parts = [];
    if (d.mainStory) parts.push(`Histoire : ~${d.mainStory}`);
    if (d.completionist) parts.push(`100% : ~${d.completionist}`);
    else if (d.mainExtras) parts.push(`Extras : ~${d.mainExtras}`);
    return parts.join(' • ');
  };
  if (lengthWrap && lengthEl) {
    if (game._lengthState?.found) {
      lengthEl.textContent = formatLengthText(game._lengthState);
      lengthWrap.classList.remove('hidden');
    } else {
      lengthWrap.classList.add('hidden');
      if (game.title && !game._lengthState) {
        fetch(`${SITE_API_BASE}/api/game-length?title=${encodeURIComponent(game.title)}`)
          .then((r) => (r.ok ? r.json() : null))
          .then((d) => {
            if (!d?.ok) return;
            game._lengthState = d;
            if (currentPageGame === game && d.found) {
              const txt = formatLengthText(d);
              if (txt) {
                lengthEl.textContent = txt;
                lengthWrap.classList.remove('hidden');
              }
            }
          })
          .catch(() => {});
      }
    }
  }

  switchView('game');

  if (needsReq && game.title) {
    try {
      const sRes = await fetch(`https://store.steampowered.com/api/storesearch/?term=${encodeURIComponent(game.title)}&l=french&cc=FR`);
      const sData = await sRes.json();
      const first = sData?.items?.[0];
      if (!first?.id) throw new Error('Not found');
      const dRes = await fetch(`https://store.steampowered.com/api/appdetails?appids=${first.id}&l=french&cc=FR`);
      const dData = await dRes.json();
      const app = dData?.[String(first.id)]?.data;
      game.min_requirements = parseSteamReqHtml(app?.pc_requirements?.minimum) || {};
      game.recommended_requirements = parseSteamReqHtml(app?.pc_requirements?.recommended) || {};
      if (app?.short_description) game.description = app.short_description;
      if (currentPageGame === game) {
        pageReqMin.innerHTML = renderReqHtml(game.min_requirements);
        pageReqRec.innerHTML = renderReqHtml(game.recommended_requirements);
        if (app?.short_description) document.getElementById('page-desc').textContent = app.short_description;
      }
    } catch {
      if (currentPageGame === game) {
        pageReqMin.innerHTML = renderReqHtml(null);
        pageReqRec.innerHTML = renderReqHtml(null);
      }
    }
  }
}

// ==================== MEDIA LIGHTBOX ====================
const mediaModal = document.getElementById('media-modal');
const mediaStage = document.getElementById('media-stage');
const mediaCounter = document.getElementById('media-counter');
let currentMediaList = [];
let currentMediaIdx = 0;

const VIDEO_AUDIO_KEY = 'sroff_video_audio';

function loadVideoAudioPrefs() {
  try {
    const raw = JSON.parse(localStorage.getItem(VIDEO_AUDIO_KEY) || '{}');
    return {
      volume: typeof raw.volume === 'number' ? Math.min(1, Math.max(0, raw.volume)) : 0.6,
      muted: Boolean(raw.muted),
    };
  } catch {
    return { volume: 0.6, muted: false };
  }
}

function renderMediaModal() {
  if (currentMediaList.length === 0) return;
  const item = currentMediaList[currentMediaIdx];
  if (item.type === 'video') {
    mediaStage.innerHTML = `<video src="${escapeHtml(item.src)}" controls autoplay></video>`;
    const vid = mediaStage.querySelector('video');
    if (vid) {
      const audioPrefs = loadVideoAudioPrefs();
      vid.volume = audioPrefs.volume;
      vid.muted = audioPrefs.muted;
      vid.addEventListener('volumechange', () => {
        localStorage.setItem(
          VIDEO_AUDIO_KEY,
          JSON.stringify({ volume: vid.volume, muted: vid.muted }),
        );
      });
    }
  } else {
    mediaStage.innerHTML = `<img src="${escapeHtml(item.src)}" alt="" />`;
  }
  mediaCounter.textContent = `${currentMediaIdx + 1} / ${currentMediaList.length}`;
}

function openMediaModal(idx) {
  if (currentMediaList.length === 0) return;
  currentMediaIdx = (idx + currentMediaList.length) % currentMediaList.length;
  renderMediaModal();
  mediaModal.classList.remove('hidden');
}

function closeMediaModal() {
  mediaModal.classList.add('hidden');
  mediaStage.innerHTML = '';
}

function stepMediaModal(delta) {
  if (currentMediaList.length === 0) return;
  currentMediaIdx = (currentMediaIdx + delta + currentMediaList.length) % currentMediaList.length;
  renderMediaModal();
}

document.getElementById('page-screenshots')?.addEventListener('click', (e) => {
  const target = e.target.closest('[data-midx]');
  if (!target) return;
  openMediaModal(Number(target.dataset.midx));
});
document.getElementById('media-prev')?.addEventListener('click', () => stepMediaModal(-1));
document.getElementById('media-next')?.addEventListener('click', () => stepMediaModal(1));
document.getElementById('media-close')?.addEventListener('click', closeMediaModal);
document.getElementById('media-backdrop')?.addEventListener('click', closeMediaModal);
document.addEventListener('keydown', (e) => {
  if (mediaModal.classList.contains('hidden')) return;
  if (e.key === 'Escape') closeMediaModal();
  if (e.key === 'ArrowLeft') stepMediaModal(-1);
  if (e.key === 'ArrowRight') stepMediaModal(1);
});

// ==================== PRE-DOWNLOAD TUTORIAL ====================
const tutoModal = document.getElementById('tuto-modal');
let pendingTutoResolve = null;

function closeTutoModal(accepted) {
  tutoModal.classList.add('hidden');
  const r = pendingTutoResolve;
  pendingTutoResolve = null;
  r?.(accepted);
}

document.getElementById('tuto-cancel-btn').addEventListener('click', () => closeTutoModal(false));
document.getElementById('tuto-backdrop').addEventListener('click', () => closeTutoModal(false));
document.getElementById('tuto-continue-btn').addEventListener('click', () => closeTutoModal(true));

function showDownloadTutorial(serviceLabel) {
  return new Promise((resolve) => {
    pendingTutoResolve = resolve;
    const isBuzz = /buzzheavier|bzzhr/i.test(serviceLabel);
    document.getElementById('tuto-modal-title').textContent = isBuzz
      ? 'Tutoriel : Télécharger avec BuzzHeavier / BZZHR'
      : `Tutoriel : Télécharger via ${serviceLabel}`;

    const step1 = `
      <div class="tuto-step">
        <div>
          <strong>1. Sur la page SteamRIP</strong><br/>
          Descendez jusqu'à voir le bouton violet <strong>« DOWNLOAD HERE »</strong> puis cliquez dessus.
        </div>
        <div class="tuto-preview-purple">DOWNLOAD HERE</div>
      </div>`;

    const step2Buzz = `
      <div class="tuto-step warn" style="flex-direction:column;align-items:stretch">
        <div>
          <strong>2. <span class="inline-ico">${IconWarning}</span> Attention aux pages publicitaires</strong><br/>
          Si le clic vous mène ailleurs que sur cette page <strong>BZZHR / BuzzHeavier</strong>, cliquez sur le bouton <strong>« ← Retour SteamRIP »</strong> en haut à gauche de la fenêtre pour revenir sur le jeu.<br/>
          Cela peut arriver plusieurs fois : <strong>soyez patient</strong>.
        </div>
        <img src="../assets/tuto_bzzhr.png" class="tuto-screenshot" alt="Page BZZHR attendue" />
      </div>
      <div class="tuto-step">
        <div>
          <strong>3. Une fois sur cette page BZZHR / BuzzHeavier</strong><br/>
          Cliquez sur le bouton bleu <strong>« Download File »</strong> pour lancer le téléchargement.
        </div>
      </div>`;

    const step2Other = `
      <div class="tuto-step">
        <div>
          <strong>2. Sur la page de l'hébergeur (${escapeHtml(serviceLabel)})</strong><br/>
          Si une publicité s'ouvre à la place du fichier, cliquez sur <strong>« ← Retour SteamRIP »</strong> en haut à gauche et réessayez.
        </div>
      </div>`;

    document.getElementById('tuto-modal-body').innerHTML = step1 + (isBuzz ? step2Buzz : step2Other);
    tutoModal.classList.remove('hidden');
  });
}

// ==================== DOWNLOAD FLOW ====================
const diskModal = document.getElementById('disk-modal');
let pendingDiskResolve = null;

document.getElementById('disk-cancel').addEventListener('click', () => {
  diskModal.classList.add('hidden');
  pendingDiskResolve?.(null);
  pendingDiskResolve = null;
});
document.getElementById('disk-backdrop').addEventListener('click', () => {
  diskModal.classList.add('hidden');
  pendingDiskResolve?.(null);
  pendingDiskResolve = null;
});

function pickDrive(drives, gameTitle) {
  return new Promise((resolve) => {
    pendingDiskResolve = resolve;
    document.getElementById('disk-game-label').textContent = gameTitle;
    const choices = document.getElementById('disk-choices');
    choices.innerHTML = drives
      .map(
        (d) =>
          `<button class="btn btn-subtle disk-choice" data-drive="${escapeHtml(d.drive)}">${IconSave} ${escapeHtml(d.drive)} — ${d.free_gb} GB libres</button>`,
      )
      .join('');
    choices.querySelectorAll('.disk-choice').forEach((btn) =>
      btn.addEventListener('click', () => {
        diskModal.classList.add('hidden');
        const r = pendingDiskResolve;
        pendingDiskResolve = null;
        r?.(btn.dataset.drive);
      }),
    );
    diskModal.classList.remove('hidden');
  });
}

const launchOptsModal = document.getElementById('launch-opts-modal');
let activeLaunchOptsGamePath = '';

async function openLaunchOptionsModal(title, gamePath) {
  if (!launchOptsModal || !gamePath) return;
  activeLaunchOptsGamePath = gamePath;
  const label = document.getElementById('launch-opts-game-label');
  const argsInput = document.getElementById('launch-opts-args');
  const adminCheck = document.getElementById('launch-opts-admin');
  if (label) label.textContent = title || '';
  if (argsInput) argsInput.value = '';
  if (adminCheck) adminCheck.checked = false;
  launchOptsModal.classList.remove('hidden');

  const res = await window.launchOptionsAPI?.get?.(gamePath);
  if (res?.ok) {
    if (argsInput) argsInput.value = res.args || '';
    if (adminCheck) adminCheck.checked = Boolean(res.runAsAdmin);
  }
  setTimeout(() => argsInput?.focus(), 40);
}

function closeLaunchOptionsModal() {
  launchOptsModal?.classList.add('hidden');
  activeLaunchOptsGamePath = '';
}

document.getElementById('launch-opts-cancel')?.addEventListener('click', closeLaunchOptionsModal);
document.getElementById('launch-opts-backdrop')?.addEventListener('click', closeLaunchOptionsModal);
document.querySelectorAll('.launch-chip[data-arg]').forEach((chip) => {
  chip.addEventListener('click', () => {
    const inp = document.getElementById('launch-opts-args');
    if (!inp) return;
    const arg = chip.dataset.arg || '';
    const tokens = inp.value.trim().split(/\s+/).filter(Boolean);
    if (!tokens.includes(arg)) tokens.push(arg);
    inp.value = tokens.join(' ');
    inp.focus();
  });
});
document.getElementById('launch-opts-save')?.addEventListener('click', async () => {
  if (!activeLaunchOptsGamePath) return;
  const args = document.getElementById('launch-opts-args')?.value || '';
  const runAsAdmin = Boolean(document.getElementById('launch-opts-admin')?.checked);
  const res = await window.launchOptionsAPI?.save?.(activeLaunchOptsGamePath, { args, runAsAdmin });
  if (res?.ok) {
    showToast('Options de lancement enregistrées.', 'success');
    closeLaunchOptionsModal();
  } else {
    showToast(res?.error || 'Impossible d\'enregistrer les options.', 'error');
  }
});

function confirmUninstallModal(gameTitle, customOpts = null) {
  return new Promise((resolve) => {
    const modal = document.getElementById('confirm-uninstall-modal');
    const headingEl = modal?.querySelector('h3');
    const msgEl = modal?.querySelector('p');
    const titleEl = document.getElementById('confirm-uninstall-title');
    const okBtn = document.getElementById('confirm-uninstall-ok');
    const cancelBtn = document.getElementById('confirm-uninstall-cancel');
    const backdrop = document.getElementById('confirm-uninstall-backdrop');
    if (!modal || !okBtn || !cancelBtn) {
      resolve(true);
      return;
    }
    const prevHeading = headingEl ? headingEl.textContent : '';
    const prevMsgHtml = msgEl ? msgEl.innerHTML : '';
    const prevOkText = okBtn.textContent;
    if (customOpts?.title && headingEl) headingEl.textContent = customOpts.title;
    if (customOpts?.message && msgEl) msgEl.textContent = customOpts.message;
    else if (titleEl) titleEl.textContent = gameTitle || 'ce jeu';
    if (customOpts?.okText) okBtn.textContent = customOpts.okText;
    modal.classList.remove('hidden');
    const finish = (val) => {
      modal.classList.add('hidden');
      if (headingEl && customOpts?.title) headingEl.textContent = prevHeading;
      if (msgEl && customOpts?.message) msgEl.innerHTML = prevMsgHtml;
      okBtn.textContent = prevOkText;
      okBtn.removeEventListener('click', onOk);
      cancelBtn.removeEventListener('click', onCancel);
      backdrop?.removeEventListener('click', onCancel);
      resolve(val);
    };
    const onOk = () => finish(true);
    const onCancel = () => finish(false);
    okBtn.addEventListener('click', onOk);
    cancelBtn.addEventListener('click', onCancel);
    backdrop?.addEventListener('click', onCancel);
  });
}

async function uninstallGameWithKillPrompt(gameTitle, gamePath) {
  const procRes = await window.gameProcessAPI?.listInFolder?.(gamePath);
  const procs = Array.isArray(procRes?.processes) ? procRes.processes : [];
  if (procs.length > 0) {
    const names = Array.from(new Set(procs.map((p) => p.name).filter(Boolean))).slice(0, 3).join(', ');
    const killConfirmed = await confirmUninstallModal(gameTitle, {
      title: 'Processus actif détecté',
      message: `« ${names || gameTitle} » tourne encore dans le dossier du jeu. Voulez-vous le fermer (kill) pour continuer la désinstallation ?`,
      okText: 'Fermer et désinstaller',
    });
    if (!killConfirmed) return { ok: false, cancelled: true };
    await window.gameProcessAPI?.killInFolder?.(gamePath);
  }
  let res = await window.electronAPI.uninstallLocalGame(gamePath);
  if (res && res.ok === false) {
    const retryProcsRes = await window.gameProcessAPI?.listInFolder?.(gamePath);
    const retryProcs = Array.isArray(retryProcsRes?.processes) ? retryProcsRes.processes : [];
    if (retryProcs.length > 0) {
      const names = Array.from(new Set(retryProcs.map((p) => p.name).filter(Boolean))).slice(0, 3).join(', ');
      const killConfirmed = await confirmUninstallModal(gameTitle, {
        title: 'Impossible de désinstaller',
        message: `Un processus bloque la suppression (${names}). Voulez-vous le fermer (kill) et réessayer ?`,
        okText: 'Fermer et réessayer',
      });
      if (!killConfirmed) return { ok: false, cancelled: true };
      await window.gameProcessAPI?.killInFolder?.(gamePath);
      res = await window.electronAPI.uninstallLocalGame(gamePath);
    }
  }
  return res || { ok: true };
}

async function reportBrokenGameAndRemove(gameTitle, gamePath, cardEl = null) {
  const hasLocalInstall = Boolean(String(gamePath || '').trim());
  const confirmed = await confirmUninstallModal(gameTitle, {
    title: 'Signaler un jeu non fonctionnel',
    message: hasLocalInstall
      ? `Oui, je veux signaler « ${gameTitle} » comme non fonctionnel, envoyer directement le rapport et le retirer de ma bibliothèque.`
      : `Oui, je veux signaler « ${gameTitle} » comme non fonctionnel / indisponible et envoyer directement le rapport.`,
    okText: hasLocalInstall ? 'Oui, signaler et retirer' : 'Oui, envoyer le rapport',
  });
  if (!confirmed) return false;

  if (cardEl) {
    cardEl.classList.add('is-uninstalling');
    if (!cardEl.querySelector('.lib-uninstall-overlay')) {
      cardEl.insertAdjacentHTML('beforeend', `<div class="lib-uninstall-overlay">${IconLoader}<span>Signalement & suppression...</span></div>`);
    }
  }

  let reportSent = false;
  try {
    let appVer = 'Inconnue';
    try {
      const vRes = await window.updaterAPI?.getVersion?.();
      if (vRes?.ok && vRes.version) appVer = `v${vRes.version}`;
    } catch {}
    const reporter = currentUser?.username
      ? `@${currentUser.username} (${currentUser.email})`
      : currentUser?.email || 'Utilisateur non connecté';
    const res = await fetch(BUG_REPORT_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: 'sroff-crack Bug Reporter',
        embeds: [
          {
            title: `🚫 Jeu non fonctionnel : ${gameTitle}`,
            description: 'Signalement direct envoyé depuis le bouton « Jeu non fonctionnel ».',
            color: 0xf59e0b,
            fields: [
              { name: 'Catégorie', value: 'Jeu non fonctionnel', inline: true },
              { name: 'Version', value: appVer, inline: true },
              { name: 'Joueur', value: reporter, inline: false },
            ],
            timestamp: new Date().toISOString(),
          },
        ],
      }),
    });
    reportSent = res.ok;
  } catch {}

  if (!hasLocalInstall) {
    showToast(
      reportSent
        ? `Rapport envoyé pour « ${gameTitle} » ! Merci.`
        : `Impossible d'envoyer le rapport sur Discord pour le moment.`,
      reportSent ? 'success' : 'error',
    );
    return reportSent;
  }

  const delRes = await uninstallGameWithKillPrompt(gameTitle, gamePath);
  if (delRes?.cancelled || delRes?.ok === false) {
    if (cardEl) {
      cardEl.classList.remove('is-uninstalling');
      cardEl.querySelector('.lib-uninstall-overlay')?.remove();
    }
    if (delRes?.ok === false && delRes?.error) showToast(`Erreur : ${delRes.error}`, 'error');
    else if (reportSent) showToast(`Rapport envoyé, mais suppression annulée pour « ${gameTitle} ».`, 'info');
    return false;
  }

  await syncInstalledGames();
  await refreshLocalLibrary();
  if (currentPageGame && normalizeFolderMatch(currentPageGame.title) === normalizeFolderMatch(gameTitle)) {
    renderGameDlButtons(currentPageGame);
  }
  showToast(
    reportSent
      ? `Rapport envoyé et « ${gameTitle} » retiré de la bibliothèque.`
      : `« ${gameTitle} » retiré de la bibliothèque (envoi Discord indisponible).`,
    reportSent ? 'success' : 'info',
  );
  return true;
}

pageDlActions.addEventListener('click', async (e) => {
  const shareBtn = e.target.closest('#page-share-btn');
  if (shareBtn && currentPageGame) {
    const shareUrl = `https://crack.sroff.dev/game?t=${encodeURIComponent(currentPageGame.title)}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast('Lien cliquable du jeu copié !', 'success');
    } catch {
      showToast(shareUrl, 'info');
    }
    return;
  }

  const refetchBtn = e.target.closest('#page-refetch-btn');
  if (refetchBtn && currentPageGame && isAdminUser()) {
    const game = currentPageGame;
    refetchBtn.disabled = true;
    refetchBtn.innerHTML = `${IconLoader} Mise à jour...`;
    try {
      await refreshGameLinksFromSite(game, '', true);
      showToast(`Liens mis à jour pour « ${game.title} » !`, 'success');
    } catch (err) {
      showToast(err.message || 'Impossible de mettre à jour les liens pour le moment.', 'error');
      refetchBtn.disabled = false;
      refetchBtn.innerHTML = `${IconRefresh} Liens`;
    }
    return;
  }

  const stopPageBtn = e.target.closest('#page-stop-btn');
  if (stopPageBtn && currentPageGame) {
    await window.playtimeAPI?.stopGame?.(stopPageBtn.dataset.title || currentPageGame.title);
    return;
  }

  const playBtn = e.target.closest('#page-play-btn');
  if (playBtn && currentPageGame) {
    const gamePath = playBtn.dataset.path;
    const res = await window.playtimeAPI?.launchGame?.({ gamePath, gameTitle: currentPageGame.title });
    if (!res?.ok) {
      const found = await window.electronAPI.findExecutables(gamePath);
      if (found?.executables?.[0]) await window.electronAPI.launchExecutable(found.executables[0]);
      else showToast('Aucun exécutable trouvé dans le dossier du jeu.', 'error');
    }
    return;
  }

  const openFolderBtn = e.target.closest('#page-open-folder-btn');
  if (openFolderBtn) {
    await window.electronAPI.openFolder(openFolderBtn.dataset.path);
    return;
  }

  const brokenBtn = e.target.closest('#page-broken-game-btn');
  if (brokenBtn && currentPageGame) {
    brokenBtn.disabled = true;
    const done = await reportBrokenGameAndRemove(brokenBtn.dataset.title || currentPageGame.title, brokenBtn.dataset.path);
    if (!done) brokenBtn.disabled = false;
    return;
  }

  const uninstallBtn = e.target.closest('#page-uninstall-btn');
  if (uninstallBtn && currentPageGame) {
    const confirmed = await confirmUninstallModal(currentPageGame.title);
    if (!confirmed) return;
    uninstallBtn.disabled = true;
    uninstallBtn.classList.remove('btn-icon');
    uninstallBtn.classList.add('is-uninstalling');
    uninstallBtn.innerHTML = `${IconLoader} Désinstallation...`;
    const delRes = await uninstallGameWithKillPrompt(currentPageGame.title, uninstallBtn.dataset.path);
    if (delRes?.cancelled || delRes?.ok === false) {
      uninstallBtn.disabled = false;
      uninstallBtn.classList.remove('is-uninstalling');
      uninstallBtn.classList.add('btn-icon');
      uninstallBtn.innerHTML = IconTrash;
      if (delRes?.error) showToast(delRes.error, 'error');
      return;
    }
    clearInstalledGameVersion(currentPageGame.title);
    delete currentPageGame._updateState;
    await syncInstalledGames();
    showToast(`« ${currentPageGame.title} » désinstallé.`, 'info');
    return;
  }

  const checkUpdBtn = e.target.closest('#page-check-game-update-btn');
  if (checkUpdBtn && currentPageGame) {
    const game = currentPageGame;
    const inst = getInstalledGame(game);
    checkUpdBtn.disabled = true;
    checkUpdBtn.innerHTML = `${IconLoader} Vérification SteamRIP...`;
    try {
      const res = await fetch(`${SITE_API_BASE}/api/check-game-update?title=${encodeURIComponent(game.title)}`);
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        throw new Error(data?.error || 'Impossible de vérifier sur SteamRIP.');
      }
      if (data.steamripUrl) game.steamripUrl = data.steamripUrl;
      if (Array.isArray(data.dl) && data.dl.length > 0) game.dl = data.dl;
      if (data.size) {
        game.size = data.size;
        document.getElementById('page-size').textContent = data.size;
      }

      const latest = String(data.latestVersion || '').trim();
      const localVer = await getInstalledGameVersion(game, inst?.path);
      if (inst && localVer) inst._version = localVer;

      if (!latest) {
        game._updateState = { checked: true };
        showToast(`Page SteamRIP trouvée, mais aucun numéro de version détecté (${data.rawTitle || game.title}).`, 'info');
      } else if (!localVer) {
        game._updateState = { needsBaseline: true, latestVersion: latest, dl: data.dl, steamripUrl: data.steamripUrl };
        showToast(`Version SteamRIP : ${latest}. Aucune version locale enregistrée.`, 'info');
      } else if (normalizeVersionToken(latest) !== normalizeVersionToken(localVer)) {
        game._updateState = { hasUpdate: true, latestVersion: latest, dl: data.dl, steamripUrl: data.steamripUrl };
        showToast(`Mise à jour disponible sur SteamRIP : ${localVer} → ${latest} !`, 'success');
      } else {
        game._updateState = { upToDate: true, latestVersion: latest };
        showToast(`« ${game.title} » est à jour (${latest}) !`, 'success');
      }
      if (currentPageGame === game) renderGameDlButtons(game);
    } catch (err) {
      showToast(err.message || 'Erreur lors de la vérification sur SteamRIP.', 'error');
      checkUpdBtn.disabled = false;
      checkUpdBtn.innerHTML = IconRefresh;
    }
    return;
  }

  const markUpdBtn = e.target.closest('#page-mark-updated-btn');
  if (markUpdBtn && currentPageGame) {
    const game = currentPageGame;
    const inst = getInstalledGame(game);
    const latest = game._updateState?.latestVersion;
    if (latest) {
      await saveInstalledGameVersion(game.title, inst?.path || markUpdBtn.dataset.path, latest, game.steamripUrl || '');
      if (inst) inst._version = latest;
      game._updateState = { upToDate: true, latestVersion: latest };
      renderGameDlButtons(game);
      showToast(`Version locale enregistrée : ${latest}`, 'success');
    }
    return;
  }

  const gotoDlBtn = e.target.closest('#page-goto-dl-btn');
  if (gotoDlBtn) {
    switchView('downloads');
    return;
  }

  const updateGameBtn = e.target.closest('#page-update-game-btn');
  const btn = e.target.closest('.page-dl-btn') || updateGameBtn;
  if (!btn || !currentPageGame) return;

  const isGameUpdate = Boolean(updateGameBtn);
  const game = currentPageGame;
  if (!isGameUpdate && getInstalledGame(game)) {
    showToast('Ce jeu est déjà installé.', 'info');
    renderGameDlButtons(game);
    return;
  }
  if (getActiveDownloadForGame(game.title)) {
    showToast('Ce jeu est déjà en cours de téléchargement.', 'info');
    renderGameDlButtons(game);
    return;
  }
  const dlList = Array.isArray(game.dl) ? game.dl.filter(Boolean) : [];
  let url = btn.dataset.url || dlList.find((u) => /pixeldrain/i.test(u)) || dlList[0] || '';
  if (!url) {
    showToast('Aucun lien de téléchargement disponible.', 'error');
    return;
  }
  const pendingKey = normalizeFolderMatch(game.title);
  if (pendingKey) pendingDownloadGames.add(pendingKey);
  btn.disabled = true;
  btn.innerHTML = `${IconLoader} Vérification...`;

  try {
    const isPixelDrain = /pixeldrain/i.test(url);
    let det = null;
    let forceManualFallback = false;

    if (isPixelDrain) {
      det = await window.electronAPI.detectLinkType(url);
      if (!det?.ok || det.type === 'unknown' || det.valid === false) {
        btn.innerHTML = `${IconLoader} Recherche lien SteamRIP...`;
        try {
          const freshLinks = await refreshGameLinksFromSite(game, url);
          const freshPd = freshLinks.find((u) => /pixeldrain/i.test(u));
          if (freshPd) {
            const pdDet = await window.electronAPI.detectLinkType(freshPd);
            if (pdDet?.ok && pdDet.type !== 'unknown' && pdDet.valid !== false) {
              url = pdDet.url || freshPd;
              det = pdDet;
              showToast('Lien PixelDrain mis à jour depuis SteamRIP !', 'success');
            } else {
              url = freshLinks[0] || url;
              forceManualFallback = true;
            }
          } else {
            url = freshLinks[0] || url;
            forceManualFallback = true;
          }
        } catch {
          forceManualFallback = true;
        }
      } else if (det?.url) {
        url = det.url;
      }
    }

    const useManualWindow = (forceManualFallback || !/pixeldrain/i.test(url)) && Boolean(window.manualDownloadAPI?.openAndCapture);
    let manualTargetUrl = url;
    if (useManualWindow) {
      if (!/steamrip\.com\//i.test(url)) {
        if (game.steamripUrl) {
          manualTargetUrl = game.steamripUrl;
        } else {
          btn.disabled = true;
          btn.innerHTML = `${IconLoader} Recherche page SteamRIP...`;
          try {
            const srRes = await fetch(`${SITE_API_BASE}/api/steamrip-page?title=${encodeURIComponent(game.title)}`);
            const srData = await srRes.json();
            if (srRes.ok && srData?.ok && srData.url) {
              game.steamripUrl = srData.url;
              manualTargetUrl = srData.url;
            }
          } catch {}
        }
        if (!/steamrip\.com\//i.test(manualTargetUrl)) {
          manualTargetUrl = `https://steamrip.com/?s=${encodeURIComponent(game.title)}`;
        }
      }
    }

    const disks = await window.electronAPI.getDisks();
    if (!disks?.ok || !disks.drives?.length) {
      btn.disabled = false;
      btn.innerHTML = `${IconSave} Télécharger`;
      return;
    }

    const drive = await pickDrive(disks.drives, game.title);
    if (!drive) {
      btn.disabled = false;
      btn.innerHTML = `${IconSave} Télécharger`;
      return;
    }

    const safeTitle = (game.title || 'Game').replace(/[<>:"/\\|?*]/g, '-');
    const isLinux = Boolean(window.platformAPI?.isLinux || /linux/i.test(navigator.platform || '') || /linux/i.test(navigator.userAgent || ''));
    const destination = isLinux
      ? `${drive.replace(/\/+$/, '')}/sroff-crack-game/${safeTitle}`
      : `${drive}sroff-crack-game\\${safeTitle}`;
    const downloadId = `dl_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const expectedVersion = game._updateState?.latestVersion || extractInlineGameVersion(game);
    if (!expectedVersion) {
      fetch(`${SITE_API_BASE}/api/check-game-update?title=${encodeURIComponent(game.title)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d?.ok && d.latestVersion) {
            const dlEntry = activeDownloads.get(downloadId);
            if (dlEntry) dlEntry.expectedVersion = d.latestVersion;
          }
        })
        .catch(() => {});
    }

    activeDownloads.set(downloadId, {
      downloadId,
      game,
      url: useManualWindow ? manualTargetUrl : url,
      isManual: Boolean(useManualWindow),
      service: useManualWindow ? 'SteamRIP' : getServiceLabel(url, det?.type),
      refreshed: Boolean(useManualWindow),
      gameName: game.title,
      expectedVersion,
      startedAt: Date.now(),
      progress: 0,
      speed: '',
      eta: '',
      status: 'starting',
      message: useManualWindow
        ? 'Cliquez sur Download dans la fenêtre ouverte...'
        : 'Démarrage...',
      destination,
    });
    renderDownloads();

    btn.disabled = false;
    btn.innerHTML = `${IconSave} Télécharger`;
    if (pendingKey) pendingDownloadGames.delete(pendingKey);
    if (currentPageGame === game) renderGameDlButtons(game);

    if (useManualWindow) {
      await window.manualDownloadAPI.openAndCapture(manualTargetUrl, destination, downloadId, game.title);
      openInlineManualDl(manualTargetUrl, game.title, downloadId);
      return;
    }

    switchView('downloads');

    await window.electronAPI.startDownload({
      id: downloadId,
      url,
      destination,
      downloadId,
      gameName: game.title,
      gameImage: game.image,
      linkType: det.type,
    });
  } catch {
    btn.innerHTML = `${IconCross} Indisponible`;
  } finally {
    if (pendingKey) pendingDownloadGames.delete(pendingKey);
    if (currentPageGame === game) renderGameDlButtons(game);
  }
});

// ==================== DOWNLOADS VIEW ====================
const DL_EMOJI_ICON_MAP = [
  [/⏸️?/g, IconDotCircle],
  [/⬇️?/g, IconSave],
  [/📥/g, IconSave],
  [/🗑️?/g, IconTrash],
  [/📦|📄|📁/g, IconFile],
  [/✅/g, IconCheck],
  [/❌/g, IconCross],
  [/⚠️?|🛡️?/g, IconWarning],
  [/🔍/g, IconSearch],
  [/🧹|🔄|⏳/g, IconLoader],
];

function getDownloadStatusIcon(status) {
  if (status === 'completed') return IconCheck;
  if (status === 'error') return IconCross;
  if (status === 'cancelled') return IconTrash;
  if (status === 'paused') return IconDotCircle;
  if (status === 'starting') return IconLoader;
  return IconSave;
}

function formatDownloadMessage(rawMessage, status) {
  let text = String(rawMessage || status || '');
  let matchedIcon = null;
  for (const [regex, icon] of DL_EMOJI_ICON_MAP) {
    if (regex.test(text)) {
      if (!matchedIcon) matchedIcon = icon;
      text = text.replace(regex, '');
    }
  }
  const cleanText = text.replace(/\s+/g, ' ').trim();
  const icon = matchedIcon || getDownloadStatusIcon(status);
  return `<span class="dl-msg-ico">${icon}</span><span>${escapeHtml(cleanText)}</span>`;
}

let hadActiveDownloads = false;
let powerActionPending = false;

function renderDownloads() {
  const list = Array.from(activeDownloads.values());
  const runningCount = list.filter((d) => !['completed', 'cancelled', 'error'].includes(d.status)).length;
  const dlBadge = document.getElementById('badge-dl');
  dlBadge.textContent = String(runningCount);
  dlBadge.classList.toggle('hidden', runningCount === 0);

  const wasActive = hadActiveDownloads;
  hadActiveDownloads = runningCount > 0;
  if (wasActive && !hadActiveDownloads && !powerActionPending) {
    const afterSelect = document.getElementById('dl-after-action');
    const action = afterSelect?.value || 'none';
    if (action === 'sleep' || action === 'shutdown') {
      const hasCompleted = list.some((d) => d.status === 'completed');
      if (hasCompleted) {
        powerActionPending = true;
        if (afterSelect) afterSelect.value = 'none';
        const label = action === 'shutdown'
          ? 'Tous les téléchargements sont terminés : extinction du PC dans 10s...'
          : 'Tous les téléchargements sont terminés : mise en veille...';
        showToast(label, 'info');
        setTimeout(() => {
          powerActionPending = false;
          const stillRunning = Array.from(activeDownloads.values()).some((d) => !['completed', 'cancelled', 'error'].includes(d.status));
          if (!stillRunning) window.powerAPI?.execute?.(action);
        }, 3000);
      }
    }
  }

  const container = document.getElementById('downloads-list');
  if (list.length === 0) {
    container.innerHTML = '<div class="empty-box">Aucun téléchargement en cours.</div>';
    return;
  }

  container.innerHTML = list
    .map((d) => {
      const pct = Math.min(100, Math.max(0, Math.round(d.progress || 0)));
      const done = ['completed', 'cancelled', 'error'].includes(d.status);
      const service = d.service || getServiceLabel(d.url);
      return `
        <div class="dl-card">
          <div class="dl-head">
            <div>
              <div class="inline-row" style="align-items:center;flex-wrap:wrap">
                <strong>${escapeHtml(d.gameName || d.downloadId)}</strong>
                <span class="tag-chip">${escapeHtml(service)}</span>
              </div>
              <div class="muted dl-msg-row">${formatDownloadMessage(d.message || d.status, d.status)}</div>
            </div>
            <div class="inline-row">
              ${!done ? `<button class="btn btn-subtle dl-ctrl" data-act="${d.status === 'paused' ? 'resume' : 'pause'}" data-id="${escapeHtml(d.downloadId)}">${d.status === 'paused' ? `${IconPlay} Reprendre` : `${IconDotCircle} Pause`}</button>` : ''}
              ${!done ? `<button class="btn btn-danger dl-ctrl" data-act="stop" data-id="${escapeHtml(d.downloadId)}">${IconTrash} Stop</button>` : ''}
              ${d.status === 'error' && d.game ? `<button class="btn btn-primary dl-retry-steamrip" type="button" data-id="${escapeHtml(d.downloadId)}">${IconDirectionUpRight} Autre lien (SteamRIP)</button>` : ''}
            </div>
          </div>
          <div class="dl-bar"><div class="dl-fill" style="width:${pct}%"></div></div>
          <div class="dl-meta">
            <span>${pct}%</span>
            ${d.speed ? `<span>${escapeHtml(d.speed)}</span>` : ''}
            ${d.eta ? `<span>ETA: ${escapeHtml(d.eta)}</span>` : ''}
          </div>
        </div>`;
    })
    .join('');
}

document.getElementById('downloads-list').addEventListener('click', async (e) => {
  const retrySrBtn = e.target.closest('.dl-retry-steamrip');
  if (retrySrBtn) {
    const item = activeDownloads.get(retrySrBtn.dataset.id);
    if (!item?.game) return;
    retrySrBtn.disabled = true;
    const srUrl = item.game.steamripUrl || `https://steamrip.com/?s=${encodeURIComponent(item.game.title)}`;
    item.isManual = true;
    item.status = 'starting';
    item.url = srUrl;
    item.service = 'SteamRIP';
    item.message = 'Cliquez sur Download dans la fenêtre ouverte...';
    renderDownloads();
    await window.manualDownloadAPI?.openAndCapture?.(srUrl, item.destination, item.downloadId, item.game.title);
    openInlineManualDl(srUrl, item.game.title, item.downloadId);
    return;
  }
  const btn = e.target.closest('.dl-ctrl');
  if (!btn) return;
  const { act, id } = btn.dataset;
  const item = activeDownloads.get(id);
  if (act === 'pause') {
    if (item?.isManual) await window.manualDownloadAPI?.pause(id);
    else await window.electronAPI.pauseDownload(id);
    if (item) {
      item.status = 'paused';
      item.message = 'En pause';
      renderDownloads();
    }
  } else if (act === 'resume') {
    if (item?.isManual) await window.manualDownloadAPI?.resume(id);
    else await window.electronAPI.resumeDownload(id);
    if (item) {
      item.status = 'downloading';
      item.message = 'Reprise du téléchargement...';
      renderDownloads();
    }
  } else if (act === 'stop') {
    if (btn.disabled) return;
    btn.disabled = true;
    btn.textContent = 'Annulation...';
    if (item?.isManual) await window.manualDownloadAPI?.stop(id);
    else await window.electronAPI.stopDownload(id);
    if (item) {
      item.status = 'cancelled';
      item.message = 'Téléchargement annulé';
      if (!item._historyRecorded) {
        item._historyRecorded = true;
        recordDownloadHistory(item, 'cancelled').catch(() => {});
      }
      renderDownloads();
      scheduleDownloadCardRemoval(id, 'cancelled');
      if (currentPageGame && normalizeFolderMatch(currentPageGame.title) === normalizeFolderMatch(item.game?.title || item.gameName || '')) {
        renderGameDlButtons(currentPageGame);
      }
    }
  }
});

// ==================== HISTORIQUE DES TÉLÉCHARGEMENTS ====================
const DL_HISTORY_KEY = 'sroff_dl_history_v1';
let dlHistoryOpen = false;

function loadDownloadHistory() {
  try {
    const raw = localStorage.getItem(DL_HISTORY_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveDownloadHistory(items) {
  try {
    localStorage.setItem(DL_HISTORY_KEY, JSON.stringify((items || []).slice(0, 30)));
  } catch {}
}

function formatDownloadHistoryDuration(ms) {
  const totalSec = Math.max(1, Math.round((Number(ms) || 0) / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  if (h > 0) return `${h}h ${m}min`;
  if (m > 0) return `${m}min ${s}s`;
  return `${s}s`;
}

async function recordDownloadHistory(entry, statusOverride = '') {
  if (!entry) return;
  const title = String(entry.game?.title || entry.gameName || '').trim();
  if (!title) return;
  const finalStatus = statusOverride || entry.status || 'completed';
  let sizeLabel = String(entry.game?.size || '').trim();
  if (finalStatus !== 'cancelled' && entry.destination) {
    try {
      const sz = await window.folderSizeAPI?.get?.(entry.destination);
      if (sz?.ok && sz.bytes > 0) sizeLabel = formatDiskSize(sz.bytes);
    } catch {}
  }
  const durationMs = entry.startedAt ? Math.max(1000, Date.now() - entry.startedAt) : 0;
  const list = loadDownloadHistory();
  const item = {
    id: entry.downloadId || `${Date.now()}`,
    title,
    status: finalStatus,
    service: entry.service || getServiceLabel(entry.url || ''),
    size: sizeLabel || '—',
    durationMs,
    destination: finalStatus === 'cancelled' ? '' : (entry.destination || ''),
    url: entry.url || '',
    finishedAt: Date.now(),
  };
  const next = [item, ...list.filter((x) => x.id !== item.id)].slice(0, 30);
  saveDownloadHistory(next);
  renderDownloadHistory();
}

function renderDownloadHistory() {
  const listEl = document.getElementById('dl-history-list');
  const countEl = document.getElementById('dl-history-count');
  const bodyEl = document.getElementById('dl-history-body');
  if (!listEl) return;
  const items = loadDownloadHistory();
  if (countEl) countEl.textContent = String(items.length);
  if (bodyEl) bodyEl.classList.toggle('hidden', !dlHistoryOpen);
  if (items.length === 0) {
    listEl.innerHTML = '<div class="empty-box">Aucun téléchargement terminé récemment.</div>';
    return;
  }
  listEl.innerHTML = items
    .map((h) => {
      const dateStr = new Date(h.finishedAt || Date.now()).toLocaleString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
      const durStr = h.durationMs > 0 ? formatDownloadHistoryDuration(h.durationMs) : '—';
      return `
        <div class="dl-history-item">
          <div class="dl-history-info">
            <div class="inline-row" style="align-items:center;gap:8px;flex-wrap:wrap">
              <strong>${escapeHtml(h.title)}</strong>
              ${h.service ? `<span class="tag-chip">${escapeHtml(h.service)}</span>` : ''}
              ${h.status === 'cancelled' ? '<span class="tag-chip" style="border-color:rgba(244,63,94,0.45);color:#fb7185">Annulé</span>' : ''}
            </div>
            <div class="muted dl-history-meta">${escapeHtml(dateStr)} • ${escapeHtml(h.size || '—')} • Durée : ${escapeHtml(durStr)}</div>
          </div>
          <div class="inline-row" style="gap:6px;flex-wrap:wrap">
            ${h.destination ? `<button class="btn btn-subtle btn-xs dl-hist-open" type="button" data-path="${escapeHtml(h.destination)}">${IconDirectionUpRight} Ouvrir</button>` : ''}
            <button class="btn btn-primary btn-xs dl-hist-relaunch" type="button" data-title="${escapeHtml(h.title)}">${IconSave} Relancer</button>
          </div>
        </div>`;
    })
    .join('');
}

document.getElementById('dl-history-toggle-btn')?.addEventListener('click', (e) => {
  e.stopPropagation();
  dlHistoryOpen = !dlHistoryOpen;
  renderDownloadHistory();
});

document.addEventListener('click', (e) => {
  if (dlHistoryOpen && !e.target.closest('#dl-history-drawer')) {
    dlHistoryOpen = false;
    renderDownloadHistory();
  }
});

document.getElementById('dl-history-clear-btn')?.addEventListener('click', (e) => {
  e.stopPropagation();
  saveDownloadHistory([]);
  renderDownloadHistory();
  showToast('Historique des téléchargements vidé.', 'info');
});

document.getElementById('dl-history-list')?.addEventListener('click', async (e) => {
  const openBtn = e.target.closest('.dl-hist-open');
  if (openBtn) {
    const res = await window.electronAPI?.openFolder?.(openBtn.dataset.path);
    if (res && res.ok === false) showToast('Dossier introuvable sur le disque.', 'error');
    return;
  }
  const relaunchBtn = e.target.closest('.dl-hist-relaunch');
  if (relaunchBtn) {
    const title = relaunchBtn.dataset.title || '';
    const game = allGames.find((g) => normalizeFolderMatch(g.title) === normalizeFolderMatch(title));
    if (!game) {
      showToast(`Jeu « ${title} » introuvable dans le catalogue.`, 'error');
      return;
    }
    openGamePage(game);
    const installed = getInstalledGame(game);
    if (installed) {
      showToast(`« ${game.title} » est déjà installé. Désinstalle-le d'abord si tu veux le retélécharger.`, 'info');
      return;
    }
    setTimeout(() => {
      document.querySelector('#page-dl-actions .page-dl-btn')?.click();
    }, 60);
  }
});

renderDownloadHistory();

// ==================== INTEGRATED STEAMRIP WEBVIEW ====================
const inlineWebview = document.getElementById('inline-dl-webview');
const manualUrlPill = document.getElementById('manual-url-pill');
const manualTutoBar = document.getElementById('manual-tuto-bar');
const manualTutoText = document.getElementById('manual-tuto-text');
const manualTutoVisual = document.getElementById('manual-tuto-visual');
const manualBtnSteamrip = document.getElementById('manual-btn-steamrip');

let inlineSteamripUrl = '';
let inlineGameTitle = '';
let inlineDownloadId = null;

function updateInlineManualTutorial(currentUrl) {
  manualUrlPill.textContent = currentUrl || '';
  let host = '';
  try {
    host = new URL(currentUrl).hostname.toLowerCase();
  } catch {}

  manualTutoBar.classList.remove('is-ok', 'is-warning');
  manualBtnSteamrip.classList.remove('btn-warn-pulse');

  const OTHER_TRUSTED_HOSTERS = [
    'gofile.io',
    'gofile.to',
    'pixeldrain.com',
    'pixeldrain.eu.cc',
    'megadb.net',
    'fileditch.com',
    'fileditchfiles.me',
    '1fichier.com',
    'datanodes.to',
    'vikingfile.com',
    'qiwi.gg',
    'uploadhaven.com',
    'fuckingfast.co',
    'krakenfiles.com',
    'ranoz.gg',
    'mediafire.com',
    'mega.nz',
    'send.cm',
    'modsfire.com',
    'akirabox.com',
    'filecrypt.co',
    'filecrypt.cc',
    'filecrypt.rip',
    'challenges.cloudflare.com',
  ];
  const isOtherTrustedHoster = OTHER_TRUSTED_HOSTERS.some((h) => host === h || host.endsWith(`.${h}`));

  if (host.endsWith('steamrip.com')) {
    manualTutoText.innerHTML =
      `<span class="tuto-badge">ÉTAPE 1 • STEAMRIP</span>` +
      `Descendez sur la page de <strong>${escapeHtml(inlineGameTitle || 'ce jeu')}</strong> jusqu'au bouton violet <strong>« DOWNLOAD HERE »</strong> et cliquez dessus.`;
    manualTutoVisual.innerHTML = `<div class="tuto-preview-purple">DOWNLOAD HERE</div>`;
  } else if (host.endsWith('buzzheavier.com') || host.endsWith('buzzheavier.io') || host.endsWith('bzzhr.to') || host.endsWith('bzzhr.co') || host.endsWith('bzzhr.net')) {
    manualTutoBar.classList.add('is-ok');
    manualTutoText.innerHTML =
      `<span class="tuto-badge">ÉTAPE 2 • BUZZHEAVIER / BZZHR</span>` +
      `Vous êtes au bon endroit ! Cliquez sur le bouton bleu <strong>« Download File »</strong>. (Si une pub s'ouvre, cliquez sur <strong>« ← Retour SteamRIP »</strong>).`;
    manualTutoVisual.innerHTML = `<div class="tuto-preview-blue">Download File</div>`;
  } else if (isOtherTrustedHoster) {
    const label = getServiceLabel(currentUrl);
    manualTutoBar.classList.add('is-ok');
    manualTutoText.innerHTML =
      `<span class="tuto-badge">ÉTAPE 2 • ${escapeHtml(label.toUpperCase())}</span>` +
      `Vous êtes sur <strong>${escapeHtml(label)}</strong> ! Cliquez sur le bouton <strong>Download</strong> de la page pour lancer le téléchargement.`;
    manualTutoVisual.innerHTML = '';
  } else if (currentUrl && currentUrl !== 'about:blank') {
    manualTutoBar.classList.add('is-warning');
    manualBtnSteamrip.classList.add('btn-warn-pulse');
    manualTutoText.innerHTML =
      `<span class="tuto-badge"><span class="inline-ico">${IconWarning}</span> PUB / MAUVAISE PAGE</span>` +
      `Cette page n'est <strong>PAS</strong> BuzzHeavier / BZZHR ! Cliquez sur <strong>« ← Retour SteamRIP »</strong> en haut à gauche et réessayez (soyez patient).`;
    manualTutoVisual.innerHTML = '';
  }
}

let manualShouldClearHistory = false;

function updateManualBackButtonState() {
  const backBtn = document.getElementById('manual-btn-back');
  if (!backBtn) return;
  let canBack = false;
  try { canBack = Boolean(inlineWebview?.canGoBack?.()); } catch {}
  backBtn.disabled = !canBack;
}

function openInlineManualDl(targetUrl, gameTitle, downloadId) {
  inlineSteamripUrl = targetUrl;
  inlineGameTitle = gameTitle;
  inlineDownloadId = downloadId;
  manualShouldClearHistory = true;
  const dtBtn = document.getElementById('manual-btn-devtools');
  if (dtBtn) dtBtn.classList.toggle('hidden', !isAdminUser());
  updateInlineManualTutorial(targetUrl);
  inlineWebview.src = targetUrl;
  updateManualBackButtonState();
  switchView('manual-dl');
}

async function closeInlineManualDl(cancelDownload = false) {
  const prevId = inlineDownloadId;
  inlineDownloadId = null;
  manualShouldClearHistory = false;
  if (inlineWebview) {
    try { inlineWebview.clearHistory?.(); } catch {}
    inlineWebview.src = 'about:blank';
  }
  if (cancelDownload && prevId) {
    await window.manualDownloadAPI?.detach?.(prevId);
    const entry = activeDownloads.get(prevId);
    if (entry && entry.status === 'starting') {
      if (!entry._historyRecorded) {
        entry._historyRecorded = true;
        recordDownloadHistory(entry, 'cancelled').catch(() => {});
      }
      activeDownloads.delete(prevId);
      renderDownloads();
    }
  }
}

inlineWebview?.addEventListener('did-finish-load', () => {
  try {
    const cur = inlineWebview.getURL?.() || '';
    if (manualShouldClearHistory && cur && cur !== 'about:blank') {
      manualShouldClearHistory = false;
      inlineWebview.clearHistory?.();
    }
  } catch {}
  updateManualBackButtonState();
});
inlineWebview?.addEventListener('did-navigate', (e) => {
  updateInlineManualTutorial(e.url);
  updateManualBackButtonState();
});
inlineWebview?.addEventListener('did-navigate-in-page', (e) => {
  updateInlineManualTutorial(e.url);
  updateManualBackButtonState();
});

manualBtnSteamrip?.addEventListener('click', () => {
  if (inlineSteamripUrl) inlineWebview.loadURL(inlineSteamripUrl);
});
document.getElementById('manual-btn-back')?.addEventListener('click', () => {
  if (inlineWebview?.canGoBack()) inlineWebview.goBack();
});
document.getElementById('manual-btn-reload')?.addEventListener('click', () => inlineWebview?.reload());
document.getElementById('manual-btn-devtools')?.addEventListener('click', () => {
  if (!isAdminUser() || !inlineWebview) return;
  try {
    if (inlineWebview.isDevToolsOpened?.()) inlineWebview.closeDevTools();
    else inlineWebview.openDevTools();
  } catch {}
});
document.getElementById('manual-btn-cancel')?.addEventListener('click', async (e) => {
  const btn = e.currentTarget;
  if (btn.disabled) return;
  btn.disabled = true;
  btn.textContent = 'Annulation...';
  try {
    await closeInlineManualDl(true);
    switchView(currentPageGame ? 'game' : 'discover');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Annuler';
  }
});

const dlCleanupTimers = new Map();

function scheduleDownloadCardRemoval(dlId, status) {
  if (!dlId) return;
  const prevTimer = dlCleanupTimers.get(dlId);
  if (prevTimer) {
    clearTimeout(prevTimer);
    dlCleanupTimers.delete(dlId);
  }
  if (status !== 'completed' && status !== 'cancelled' && status !== 'error') return;
  const timer = setTimeout(() => {
    dlCleanupTimers.delete(dlId);
    const cur = activeDownloads.get(dlId);
    if (cur && (cur.status === 'completed' || cur.status === 'cancelled' || cur.status === 'error')) {
      activeDownloads.delete(dlId);
      renderDownloads();
      if (currentPageGame && normalizeFolderMatch(currentPageGame.title) === normalizeFolderMatch(cur.game?.title || cur.gameName || '')) {
        renderGameDlButtons(currentPageGame);
      }
    }
  }, 3000);
  dlCleanupTimers.set(dlId, timer);
}

window.electronAPI?.onDownloadStatus(async (st) => {
  const dlId = st?.downloadId || st?.id;
  if (!dlId) return;
  if (st.blockedAdFile) {
    const cleanMsg = String(st.message || 'Pub / fichier suspect bloqué !').replace(/🛡️?\s*/g, '').trim();
    showToast(cleanMsg, 'error');
    return;
  }
  if (st.started && inlineDownloadId === dlId) {
    closeInlineManualDl(false);
    switchView('downloads');
  }
  const prev = activeDownloads.get(dlId) || { downloadId: dlId };
  let inferredStatus = st.status;
  if (!inferredStatus) {
    if (st.error) inferredStatus = 'error';
    else if (st.cancelled) inferredStatus = 'cancelled';
    else if (typeof st.progress === 'number' && st.progress >= 100) inferredStatus = 'completed';
    else inferredStatus = 'downloading';
  }
  const next = { ...prev, ...st, downloadId: dlId, status: inferredStatus };
  activeDownloads.set(dlId, next);
  renderDownloads();
  scheduleDownloadCardRemoval(dlId, inferredStatus);
  if (currentPageGame && normalizeFolderMatch(currentPageGame.title) === normalizeFolderMatch(next.game?.title || next.gameName || '')) {
    renderGameDlButtons(currentPageGame);
  }
  if (inferredStatus === 'cancelled') {
    if (!next._historyRecorded) {
      next._historyRecorded = true;
      recordDownloadHistory(next, 'cancelled').catch(() => {});
    }
    syncInstalledGames().then(() => {
      if (document.getElementById('view-library')?.classList.contains('active')) {
        refreshLocalLibrary();
      }
    });
  }
  if (inferredStatus === 'completed') {
    if (!next._historyRecorded) {
      next._historyRecorded = true;
      recordDownloadHistory(next).catch(() => {});
    }
    (async () => {
      let ver = next.expectedVersion || extractInlineGameVersion(next.game);
      if (!ver && next.game?.title) {
        try {
          const r = await fetch(`${SITE_API_BASE}/api/check-game-update?title=${encodeURIComponent(next.game.title)}`);
          const d = await r.json();
          if (r.ok && d?.ok && d.latestVersion) ver = d.latestVersion;
        } catch {}
      }
      if (ver && next.game?.title) {
        await saveInstalledGameVersion(next.game.title, next.destination, ver, next.game?.steamripUrl || '');
      }
      if (next.game?.title && next.destination) {
        window.shortcutAPI?.createGameShortcuts?.({
          gameTitle: next.game.title,
          gamePath: next.destination,
        }).catch(() => {});
      }
      if (next.game) delete next.game._updateState;
      const completedTitle = next.game?.title || next.gameName || '';
      if (completedTitle) {
        const normDone = normalizeFolderMatch(completedTitle);
        for (const k of Array.from(libUpdatesAvailable.keys())) {
          if (normalizeFolderMatch(k) === normDone) libUpdatesAvailable.delete(k);
        }
        updateLibUpdatesBadge();
        const catGame = allGames.find((g) => normalizeFolderMatch(g.title) === normDone);
        if (catGame) delete catGame._updateState;
      }
      await syncInstalledGames();
      await refreshLocalLibrary({ force: true });
      if (currentPageGame && normalizeFolderMatch(currentPageGame.title) === normalizeFolderMatch(completedTitle)) {
        renderGameDlButtons(currentPageGame);
      }
      if (next.game?.title && next.destination) {
        showToast(`« ${next.game.title} » est prêt à jouer !`, 'success', {
          actionLabel: 'Jouer',
          duration: 7000,
          onAction: async () => {
            const res = await window.playtimeAPI?.launchGame?.({
              gameTitle: next.game.title,
              gamePath: next.destination,
            });
            if (!res?.ok) showToast(res?.error || 'Impossible de lancer ce jeu.', 'error');
          },
        });
      }
    })();
  }

  if (inferredStatus === 'error' && !prev.refreshed && prev.game) {
    next.refreshed = true;
    next.status = 'starting';
    next.message = 'Lien non fonctionnel — recherche d\'un lien à jour sur SteamRIP...';
    activeDownloads.set(dlId, next);
    renderDownloads();

    try {
      const freshLinks = await refreshGameLinksFromSite(prev.game, prev.url).catch(() => []);
      const freshPd = freshLinks.find((u) => /pixeldrain/i.test(u));
      if (freshPd) {
        const det = await window.electronAPI.detectLinkType(freshPd);
        if (det?.ok && det.type === 'pixeldrain' && det.valid) {
          const targetUrl = det.url || freshPd;
          next.url = targetUrl;
          next.service = getServiceLabel(targetUrl, det.type);
          next.message = `Nouveau lien trouvé (${next.service}) — relance du téléchargement...`;
          activeDownloads.set(dlId, next);
          renderDownloads();
          showToast(`Lien mis à jour pour « ${prev.game.title} » !`, 'success');

          await window.electronAPI.startDownload({
            id: dlId,
            url: targetUrl,
            destination: prev.destination,
            downloadId: dlId,
            gameName: prev.game.title,
            gameImage: prev.game.image,
            linkType: det.type,
          });
          return;
        }
      }

      // Sinon : basculer automatiquement sur la page SteamRIP dans le navigateur intégré
      let steamripTarget = prev.game.steamripUrl || '';
      if (!steamripTarget) {
        try {
          const srRes = await fetch(`${SITE_API_BASE}/api/steamrip-page?title=${encodeURIComponent(prev.game.title)}`);
          const srData = await srRes.json();
          if (srRes.ok && srData?.ok && srData.url) {
            prev.game.steamripUrl = srData.url;
            steamripTarget = srData.url;
          }
        } catch {}
      }
      const fallbackUrl = steamripTarget || freshLinks[0] || `https://steamrip.com/?s=${encodeURIComponent(prev.game.title)}`;
      if (fallbackUrl && window.manualDownloadAPI?.openAndCapture) {
        next.isManual = true;
        next.url = fallbackUrl;
        next.service = 'SteamRIP';
        next.status = 'starting';
        next.message = 'Lien PixelDrain indisponible — ouverture de la page SteamRIP...';
        activeDownloads.set(dlId, next);
        renderDownloads();
        showToast(`Lien PixelDrain indisponible, ouverture de la page SteamRIP pour « ${prev.game.title} »...`, 'info');
        await window.manualDownloadAPI.openAndCapture(fallbackUrl, prev.destination, dlId, prev.game.title);
        openInlineManualDl(fallbackUrl, prev.game.title, dlId);
        return;
      }
      throw new Error('Aucun lien fonctionnel trouvé sur SteamRIP.');
    } catch (err) {
      next.status = 'error';
      next.message = err.message || 'Aucun lien à jour trouvé sur SteamRIP.';
      activeDownloads.set(dlId, next);
      renderDownloads();
      scheduleDownloadCardRemoval(dlId, 'error');
      showToast(next.message, 'error');
    }
  }
});

async function refreshDisks() {
  const res = await window.electronAPI?.getDisks();
  document.getElementById('disks-bar').innerHTML = (res?.drives || [])
    .map((d) => `<span class="disk-pill">${IconSave} ${escapeHtml(d.drive)} (${d.free_gb} GB)</span>`)
    .join('');
}

// ==================== LIBRARY ====================
function normalizeFolderMatch(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[<>:"/\\|?*]+/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function findCatalogMatchForLocal(localTitle) {
  const norm = normalizeFolderMatch(localTitle);
  if (!norm) return null;
  return allGames.find((c) => normalizeFolderMatch(c.title) === norm) || null;
}

const LIB_IMAGE_CACHE_KEY = 'sroff_lib_image_cache_v1';
const libImageCache = (() => {
  try {
    const raw = JSON.parse(localStorage.getItem(LIB_IMAGE_CACHE_KEY) || '{}');
    return new Map(Object.entries(raw || {}));
  } catch {
    return new Map();
  }
})();
let lastRenderedLibrarySig = '';

function saveLibImageCache(key, url) {
  if (!key || !url) return;
  if (libImageCache.get(key) === url) return;
  libImageCache.set(key, url);
  try {
    localStorage.setItem(LIB_IMAGE_CACHE_KEY, JSON.stringify(Object.fromEntries(libImageCache)));
  } catch {}
}

function updateLibraryCardsState() {
  const grid = document.getElementById('library-grid');
  if (!grid) return;
  const cards = grid.querySelectorAll('.lib-card');
  if (cards.length === 0) {
    refreshLocalLibrary();
    return;
  }
  for (const card of cards) {
    const title = card.dataset.libTitle || '';
    if (!title) continue;
    const normKey = normalizeFolderMatch(title);
    const running = isGameRunning(title);
    const gamePath = installedGamesMap.get(normKey)?.path || card.querySelector('.lib-open')?.dataset?.path || '';

    const coverWrap = card.querySelector('.game-cover-wrap');
    if (coverWrap) {
      let badgeEl = coverWrap.querySelector('.lib-running-badge');
      if (running) {
        if (!badgeEl) {
          badgeEl = document.createElement('span');
          badgeEl.className = 'lib-running-badge';
          badgeEl.dataset.runningKey = normKey;
          coverWrap.appendChild(badgeEl);
        }
        badgeEl.textContent = getSessionLabelForKey(normKey);
      } else if (badgeEl) {
        badgeEl.remove();
      }
    }

    const row = card.querySelector('.inline-row');
    if (row) {
      const existingAction = row.querySelector('.lib-play, .lib-stop');
      if (running && existingAction?.classList.contains('lib-play')) {
        const stopBtn = document.createElement('button');
        stopBtn.className = 'btn btn-danger lib-stop';
        stopBtn.dataset.title = title;
        stopBtn.innerHTML = `${IconCross} Stop`;
        existingAction.replaceWith(stopBtn);
      } else if (!running && existingAction?.classList.contains('lib-stop')) {
        const playBtn = document.createElement('button');
        playBtn.className = 'btn btn-primary lib-play';
        playBtn.dataset.title = title;
        playBtn.dataset.path = gamePath;
        playBtn.innerHTML = `${IconPlay} Jouer`;
        existingAction.replaceWith(playBtn);
      }
    }

    const subEl = card.querySelector('.game-card-sub');
    if (subEl) {
      const pt = getPlaytimeForTitle(title);
      const ptText = pt?.seconds ? formatPlaytime(pt.seconds) : 'Jamais joué';
      const lastText = pt?.lastPlayedAt ? ` • ${formatLastPlayed(pt.lastPlayedAt)}` : '';
      const cachedBytes = gamePath ? folderSizeCache.get(gamePath) : 0;
      const sizeText = cachedBytes ? ` • ${formatDiskSize(cachedBytes)}` : '';
      subEl.textContent = ptText + lastText + sizeText;
    }
  }
}

let librarySortMode = localStorage.getItem('sroff_lib_sort') || 'az';
const libSortSelect = document.getElementById('library-sort-select');
if (libSortSelect) {
  libSortSelect.value = librarySortMode;
  libSortSelect.addEventListener('change', (e) => {
    librarySortMode = e.target.value || 'az';
    localStorage.setItem('sroff_lib_sort', librarySortMode);
    refreshLocalLibrary({ force: true });
  });
}

async function refreshLocalLibrary(options = {}) {
  const forceRender = Boolean(options && options.force === true);
  const grid = document.getElementById('library-grid');
  if (!grid.querySelector('.lib-card')) {
    grid.innerHTML = '<div class="empty-box">Scan des disques en cours...</div>';
  }
  const [res, ptRes] = await Promise.all([
    window.electronAPI?.scanFrostLibrary(),
    window.playtimeAPI?.getAll?.(),
  ]);
  if (ptRes?.ok && ptRes.data) playtimeCache = ptRes.data;
  const rawGames = (res?.games || []).filter((g) => !isGameInstalling(g.title));
  installedGamesMap.clear();
  for (const g of rawGames) {
    const key = normalizeFolderMatch(g.title);
    if (key) installedGamesMap.set(key, g);
  }
  if (currentPageGame) renderGameDlButtons(currentPageGame);
  const games = rawGames.map((g) => {
    const match = findCatalogMatchForLocal(g.title);
    const title = match?.title || g.title;
    const normKey = normalizeFolderMatch(title);
    const cachedImg = normKey ? libImageCache.get(normKey) : '';
    const image = g.image || match?.image || cachedImg || '';
    if (normKey && image) saveLibImageCache(normKey, image);
    return {
      ...g,
      title,
      image,
    };
  });

  const badge = document.getElementById('badge-local');
  badge.textContent = String(games.length);
  badge.classList.toggle('hidden', games.length === 0);

  if (games.length === 0) {
    lastRenderedLibrarySig = '';
    grid.innerHTML = '<div class="empty-box">Aucun jeu installé détecté.</div>';
    return;
  }

  if (librarySortMode === 'most-played') {
    games.sort((a, b) => (getPlaytimeForTitle(b.title)?.seconds || 0) - (getPlaytimeForTitle(a.title)?.seconds || 0));
  } else if (librarySortMode === 'recent') {
    games.sort((a, b) => {
      const ta = Date.parse(getPlaytimeForTitle(a.title)?.lastPlayedAt || '') || 0;
      const tb = Date.parse(getPlaytimeForTitle(b.title)?.lastPlayedAt || '') || 0;
      return tb - ta;
    });
  } else if (librarySortMode === 'size') {
    games.sort((a, b) => (folderSizeCache.get(b.path) || 0) - (folderSizeCache.get(a.path) || 0));
  } else {
    games.sort((a, b) => (a.title || '').localeCompare(b.title || '', 'fr', { sensitivity: 'base' }));
  }

  const nextSig = `${librarySortMode}::` + games
    .map((g) => {
      const k = normalizeFolderMatch(g.title);
      return `${g.path}|${g.title}|${g.image}|${libUpdatesAvailable.get(k) || ''}`;
    })
    .join('||');

  if (!forceRender && grid.querySelector('.lib-card') && nextSig === lastRenderedLibrarySig) {
    updateLibraryCardsState();
    return;
  }
  lastRenderedLibrarySig = nextSig;

  grid.innerHTML = games
    .map((g, idx) => {
      const pt = getPlaytimeForTitle(g.title);
      const ptText = pt?.seconds ? formatPlaytime(pt.seconds) : 'Jamais joué';
      const lastText = pt?.lastPlayedAt ? ` • ${formatLastPlayed(pt.lastPlayedAt)}` : '';
      const cachedBytes = folderSizeCache.get(g.path);
      const sizeText = cachedBytes ? ` • ${formatDiskSize(cachedBytes)}` : '';
      const updVer = libUpdatesAvailable.get(normalizeFolderMatch(g.title));
      const running = isGameRunning(g.title);
      const normKey = normalizeFolderMatch(g.title);
      const runningBadge = running
        ? `<span class="lib-running-badge" data-running-key="${escapeHtml(normKey)}">${escapeHtml(getSessionLabelForKey(normKey))}</span>`
        : '';
      const actionBtn = running
        ? `<button class="btn btn-danger lib-stop" data-title="${escapeHtml(g.title)}">${IconCross} Stop</button>`
        : `<button class="btn btn-primary lib-play" data-title="${escapeHtml(g.title)}" data-path="${escapeHtml(g.path)}">${IconPlay} Jouer</button>`;
      return `
    <article class="game-card lib-card" data-lib-idx="${idx}" data-lib-title="${escapeHtml(g.title)}">
        <div class="game-cover-wrap">
          ${g.image ? `<img src="${escapeHtml(g.image)}" alt="${escapeHtml(g.title)}" />` : ''}
          ${runningBadge}
          ${updVer ? `<span class="lib-update-badge" title="Nouvelle version : ${escapeHtml(updVer)}">MAJ dispo</span>` : ''}
          <div class="lib-card-menu-wrap">
            <button class="lib-menu-btn" type="button" title="Options">${IconEtcVertical}</button>
            <div class="lib-card-dropdown hidden">
              <button class="lib-menu-item lib-update" type="button" data-title="${escapeHtml(g.title)}" data-path="${escapeHtml(g.path)}">${IconDirectionDownRight} Mettre à jour</button>
              <button class="lib-menu-item lib-pick-exe" type="button" data-title="${escapeHtml(g.title)}" data-path="${escapeHtml(g.path)}">${IconPlay} Choisir l'exe</button>
              <button class="lib-menu-item lib-launch-opts" type="button" data-title="${escapeHtml(g.title)}" data-path="${escapeHtml(g.path)}">${IconSettings} Options de lancement</button>
              <button class="lib-menu-item lib-redist" type="button" data-title="${escapeHtml(g.title)}" data-path="${escapeHtml(g.path)}">${IconSave} Prérequis (_Redist)</button>
              <button class="lib-menu-item lib-shortcut" type="button" data-title="${escapeHtml(g.title)}" data-path="${escapeHtml(g.path)}">${IconPlus} Raccourci Bureau</button>
              <button class="lib-menu-item lib-menu-danger lib-del" type="button" data-title="${escapeHtml(g.title)}" data-path="${escapeHtml(g.path)}">${IconTrash} Désinstaller</button>
            </div>
          </div>
        </div>
        <div class="game-card-body">
          <div class="game-card-title">${escapeHtml(g.title)}</div>
          <div class="game-card-sub" data-lib-sub="${idx}">${escapeHtml(ptText + lastText + sizeText)}</div>
          <div class="inline-row">
            ${actionBtn}
            <button class="btn btn-subtle lib-open" data-path="${escapeHtml(g.path)}" title="Ouvrir le dossier">${IconDirectionUpRight}</button>
          </div>
        </div>
      </article>`;
    })
    .join('');

  // Calcul asynchrone de la taille réelle sur disque pour chaque jeu installé
  const updateLibraryTotalSize = () => {
    const totalEl = document.getElementById('library-total-size');
    if (!totalEl) return;
    let totalBytes = 0;
    for (const g of games) {
      if (g.path && folderSizeCache.has(g.path)) totalBytes += folderSizeCache.get(g.path);
    }
    totalEl.textContent = totalBytes > 0 ? `• Espace utilisé : ${formatDiskSize(totalBytes)}` : '';
  };
  updateLibraryTotalSize();

  for (let i = 0; i < games.length; i += 1) {
    const g = games[i];
    if (!g.path || folderSizeCache.has(g.path)) continue;
    window.folderSizeAPI?.getSize?.(g.path).then((szRes) => {
      if (!szRes?.ok || !szRes.bytes) return;
      folderSizeCache.set(g.path, szRes.bytes);
      const subEl = grid.querySelector(`[data-lib-sub="${i}"]`);
      if (subEl && !subEl.textContent.includes('Go') && !subEl.textContent.includes('Mo')) {
        subEl.textContent = `${subEl.textContent} • ${formatDiskSize(szRes.bytes)}`;
      }
      updateLibraryTotalSize();
    }).catch(() => {});
  }

  // Fallback Steam lookup for any installed game not matched in catalog
  for (let i = 0; i < games.length; i += 1) {
    const g = games[i];
    if (g.image || !g.title) continue;
    fetch(`https://store.steampowered.com/api/storesearch/?term=${encodeURIComponent(g.title)}&l=french&cc=FR`)
      .then((r) => (r.ok ? r.json() : null))
      .then(async (data) => {
        const item = data?.items?.[0];
        if (!item?.id) return;
        let imgUrl = item.tiny_image || `https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/${item.id}/header.jpg`;
        try {
          const detRes = await fetch(`https://store.steampowered.com/api/appdetails?appids=${item.id}&l=french`);
          if (detRes.ok) {
            const detData = await detRes.json();
            const hdr = detData?.[String(item.id)]?.data?.header_image;
            if (hdr) imgUrl = hdr;
          }
        } catch {}
        if (imgUrl === item.tiny_image || imgUrl.endsWith(`/${item.id}/header.jpg`)) {
          try {
            const sdbRes = await fetch(`https://api.steamcmd.net/v1/info/${item.id}`);
            if (sdbRes.ok) {
              const sdbData = await sdbRes.json();
              const h = sdbData?.data?.[String(item.id)]?.common?.header_image;
              const rel = h?.french || h?.english || (h && typeof h === 'object' ? Object.values(h)[0] : '');
              if (typeof rel === 'string' && rel.trim()) {
                imgUrl = `https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/${item.id}/${rel.trim()}`;
              }
            }
          } catch {}
        }
        const normKey = normalizeFolderMatch(g.title);
        if (normKey && imgUrl) saveLibImageCache(normKey, imgUrl);
        const wrap = grid.querySelector(`[data-lib-idx="${i}"] .game-cover-wrap`);
        if (wrap && !wrap.querySelector('img')) {
          wrap.insertAdjacentHTML('afterbegin', `<img src="${escapeHtml(imgUrl)}" alt="${escapeHtml(g.title)}" />`);
        }
      })
      .catch(() => {});
  }
}

let selectedReviewRating = 0;

function setReviewStarUI(rating) {
  selectedReviewRating = Math.max(0, Math.min(5, Number(rating) || 0));
  document.querySelectorAll('#review-stars-input .review-star-btn').forEach((btn) => {
    const val = Number(btn.dataset.star || 0);
    btn.classList.toggle('active', val <= selectedReviewRating);
  });
}

function getCurrentAuthorId() {
  const email = String(currentUser?.email || '').trim().toLowerCase();
  if (!email) return '';
  try {
    return btoa(unescape(encodeURIComponent(email))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  } catch {
    return '';
  }
}

function renderGameReviews(data) {
  const summaryEl = document.getElementById('game-reviews-summary');
  const listEl = document.getElementById('game-reviews-list');
  const delBtn = document.getElementById('game-review-delete-btn');
  const inputEl = document.getElementById('game-review-input');
  const reviews = Array.isArray(data?.reviews) ? data.reviews : [];
  const count = Number(data?.count || reviews.length || 0);
  const avg = Number(data?.average || 0);

  if (summaryEl) {
    summaryEl.textContent = count > 0 ? `★ ${avg.toFixed(1)} / 5 • ${count} avis` : 'Aucun avis';
  }

  const myId = getCurrentAuthorId();
  const mine = myId ? reviews.find((r) => r && r.authorId === myId) : null;
  if (delBtn) delBtn.classList.toggle('hidden', !mine);
  if (mine) {
    setReviewStarUI(mine.rating);
    if (inputEl) inputEl.value = mine.comment || '';
  }

  if (!listEl) return;

  if (!forceListRender && document.querySelector('#activity-list .friend-menu-wrap.open')) {
    return;
  }
  const nextRenderKey = buildFriendsListRenderKey();
  if (!forceListRender && nextRenderKey === lastFriendsListRenderKey) {
    return;
  }
  lastFriendsListRenderKey = nextRenderKey;
  if (reviews.length === 0) {
    listEl.innerHTML = '<div class="muted" style="font-size:0.84rem">Aucun avis pour le moment. Soyez le premier à noter ce jeu !</div>';
    return;
  }

  listEl.innerHTML = reviews
    .map((r) => {
      const stars = '★'.repeat(Math.max(1, Math.min(5, Number(r.rating) || 1))) + '☆'.repeat(Math.max(0, 5 - (Number(r.rating) || 1)));
      const name = escapeHtml(r.username || 'Joueur');
      const initial = escapeHtml((r.username || 'J').trim().charAt(0).toUpperCase());
      const avatarHtml = r.avatarDataUrl
        ? `<img class="review-avatar" src="${escapeHtml(r.avatarDataUrl)}" alt="" />`
        : `<span class="review-avatar">${initial}</span>`;
      const dateStr = r.updatedAt ? new Date(r.updatedAt).toLocaleDateString('fr-FR') : '';
      const isMine = myId && r.authorId === myId;
      const authorBadges = getBadgesForAccount('', r.authorId);
      const badgesHtml = authorBadges.length
        ? renderDiscordBadgesHtml(authorBadges, { showLabel: true, compact: true })
        : '';
      return `
        <div class="review-item${isMine ? ' is-mine' : ''}">
          <div class="review-item-head">
            <div class="review-author">
              ${avatarHtml}
              <span class="review-author-name">${name}${isMine ? ' (Vous)' : ''}</span>
              ${badgesHtml}
            </div>
            <span class="review-stars-static" title="${Number(r.rating) || 0}/5">${stars}</span>
          </div>
          ${r.comment ? `<p class="review-comment">${escapeHtml(r.comment)}</p>` : ''}
          ${dateStr ? `<span class="review-date">${escapeHtml(dateStr)}</span>` : ''}
        </div>`;
    })
    .join('');
}

async function loadGameReviews(game) {
  const summaryEl = document.getElementById('game-reviews-summary');
  const listEl = document.getElementById('game-reviews-list');
  const inputEl = document.getElementById('game-review-input');
  const delBtn = document.getElementById('game-review-delete-btn');
  setReviewStarUI(0);
  if (inputEl) inputEl.value = '';
  if (delBtn) delBtn.classList.add('hidden');
  if (summaryEl) summaryEl.textContent = 'Chargement...';
  if (listEl) listEl.innerHTML = '';
  if (!game?.title) return;

  try {
    const res = await fetch(`${SITE_API_BASE}/api/game-reviews?game=${encodeURIComponent(game.title)}&t=${Date.now()}`);
    const data = await res.json();
    if (currentPageGame !== game) return;
    if (res.ok && data?.ok) {
      if (data?.gameKey) {
      if (Number(data.count) > 0) reviewSummaryMap[data.gameKey] = { average: data.average, count: data.count };
      else delete reviewSummaryMap[data.gameKey];
      renderPage();
    }
    renderGameReviews(data);
    } else {
      renderGameReviews({ average: 0, count: 0, reviews: [] });
    }
  } catch {
    if (currentPageGame === game) renderGameReviews({ average: 0, count: 0, reviews: [] });
  }
}

document.getElementById('review-stars-input')?.addEventListener('click', (e) => {
  const btn = e.target.closest('.review-star-btn');
  if (!btn) return;
  setReviewStarUI(Number(btn.dataset.star || 0));
});

document.getElementById('game-review-submit-btn')?.addEventListener('click', async () => {
  if (!currentPageGame) return;
  if (!currentUser?.email) {
    showToast('Connectez-vous avec Google pour publier un avis.', 'info');
    return;
  }
  if (selectedReviewRating < 1 || selectedReviewRating > 5) {
    showToast('Choisissez une note entre 1 et 5 étoiles.', 'error');
    return;
  }
  const btn = document.getElementById('game-review-submit-btn');
  const comment = (document.getElementById('game-review-input')?.value || '').trim();
  if (btn) btn.disabled = true;
  try {
    const res = await fetch(`${SITE_API_BASE}/api/game-reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        gameTitle: currentPageGame.title,
        email: currentUser.email,
        username: currentUser.username || currentUser.displayName || currentUser.email.split('@')[0],
        avatarDataUrl: currentUser.customAvatar || currentUser.avatarDataUrl || currentUser.photoURL || '',
        rating: selectedReviewRating,
        comment,
      }),
    });
    const data = await res.json();
    if (!res.ok || !data?.ok) throw new Error(data?.error || 'Erreur lors de la publication.');
    if (data?.gameKey) {
      if (Number(data.count) > 0) reviewSummaryMap[data.gameKey] = { average: data.average, count: data.count };
      else delete reviewSummaryMap[data.gameKey];
      renderPage();
    }
    renderGameReviews(data);
    showToast('Avis publié !', 'success');
  } catch (err) {
    showToast(err.message || 'Impossible de publier l\'avis.', 'error');
  } finally {
    if (btn) btn.disabled = false;
  }
});

document.getElementById('game-review-delete-btn')?.addEventListener('click', async () => {
  if (!currentPageGame || !currentUser?.email) return;
  const btn = document.getElementById('game-review-delete-btn');
  if (btn) btn.disabled = true;
  try {
    const res = await fetch(`${SITE_API_BASE}/api/game-reviews`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        gameTitle: currentPageGame.title,
        email: currentUser.email,
      }),
    });
    const data = await res.json();
    if (!res.ok || !data?.ok) throw new Error(data?.error || 'Erreur lors de la suppression.');
    setReviewStarUI(0);
    const inputEl = document.getElementById('game-review-input');
    if (inputEl) inputEl.value = '';
    if (data?.gameKey) {
      if (Number(data.count) > 0) reviewSummaryMap[data.gameKey] = { average: data.average, count: data.count };
      else delete reviewSummaryMap[data.gameKey];
      renderPage();
    }
    renderGameReviews(data);
    showToast('Avis supprimé.', 'info');
  } catch (err) {
    showToast(err.message || 'Impossible de supprimer l\'avis.', 'error');
  } finally {
    if (btn) btn.disabled = false;
  }
});

function updateLibUpdatesBadge() {
  const badge = document.getElementById('badge-lib-updates');
  if (!badge) return;
  const count = libUpdatesAvailable.size;
  badge.textContent = `${count} MAJ`;
  badge.classList.toggle('hidden', count === 0);
}

let isCheckingInstalledUpdates = false;
async function checkAllInstalledUpdates({ silent = true, btn = null } = {}) {
  if (isCheckingInstalledUpdates) return 0;
  const list = Array.from(installedGamesMap.values());
  if (list.length === 0) {
    if (!silent) showToast('Aucun jeu installé à vérifier.', 'info');
    return 0;
  }
  isCheckingInstalledUpdates = true;
  if (btn) btn.disabled = true;
  let foundUpdates = 0;
  try {
    for (let i = 0; i < list.length; i += 3) {
      const batch = list.slice(i, i + 3);
      if (btn) btn.textContent = `Vérification (${Math.min(i + 3, list.length)}/${list.length})...`;
      await Promise.all(
        batch.map(async (g) => {
          const match = findCatalogMatchForLocal(g.title);
          const title = match?.title || g.title;
          try {
            const [localVer, res] = await Promise.all([
              getInstalledGameVersion({ title }, g.path),
              fetch(`${SITE_API_BASE}/api/check-game-update?title=${encodeURIComponent(title)}`),
            ]);
            if (!res.ok) return;
            const data = await res.json();
            const latest = String(data?.latestVersion || '').trim();
            const key = normalizeFolderMatch(title);
            if (latest && localVer && normalizeVersionToken(latest) !== normalizeVersionToken(localVer)) {
              libUpdatesAvailable.set(key, latest);
              foundUpdates += 1;
            } else {
              libUpdatesAvailable.delete(key);
            }
          } catch {}
        }),
      );
    }
    updateLibUpdatesBadge();
    if (document.getElementById('view-library')?.classList.contains('active')) {
      await refreshLocalLibrary();
    }
    if (!silent) {
      showToast(
        foundUpdates > 0
          ? `${foundUpdates} mise(s) à jour disponible(s) !`
          : 'Tous vos jeux suivis sont à jour !',
        foundUpdates > 0 ? 'success' : 'info',
      );
    } else if (foundUpdates > 0) {
      showToast(`${foundUpdates} mise(s) à jour de jeu disponible(s) dans la Bibliothèque !`, 'info');
    }
    return foundUpdates;
  } finally {
    isCheckingInstalledUpdates = false;
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = `${IconRefresh} Vérifier toutes les MAJ`;
    }
  }
}

document.getElementById('rescan-lib-btn').addEventListener('click', () => refreshLocalLibrary({ force: true }));
document.getElementById('check-all-updates-btn')?.addEventListener('click', (e) => {
  checkAllInstalledUpdates({ silent: false, btn: e.currentTarget });
});
document.addEventListener('click', (e) => {
  if (!e.target.closest('.lib-card-menu-wrap')) {
    document.querySelectorAll('.lib-card-dropdown').forEach((m) => m.classList.add('hidden'));
  }
});

document.getElementById('library-grid').addEventListener('click', async (e) => {
  const menuBtn = e.target.closest('.lib-menu-btn');
  if (menuBtn) {
    e.stopPropagation();
    const wrap = menuBtn.closest('.lib-card-menu-wrap');
    const dropdown = wrap?.querySelector('.lib-card-dropdown');
    const willOpen = dropdown?.classList.contains('hidden');
    document.querySelectorAll('.lib-card-dropdown').forEach((m) => m.classList.add('hidden'));
    if (dropdown && willOpen) dropdown.classList.remove('hidden');
    return;
  }

  const updateBtn = e.target.closest('.lib-update');
  if (updateBtn) {
    e.stopPropagation();
    document.querySelectorAll('.lib-card-dropdown').forEach((m) => m.classList.add('hidden'));
    const title = updateBtn.dataset.title || '';
    const gamePath = updateBtn.dataset.path || '';
    const game = findCatalogMatchForLocal(title) || { title, image: '', dl: [] };
    showToast(`Vérification des mises à jour sur SteamRIP pour « ${title} »...`, 'info');
    try {
      const res = await fetch(`${SITE_API_BASE}/api/check-game-update?title=${encodeURIComponent(game.title)}`);
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        throw new Error(data?.error || 'Impossible de vérifier sur SteamRIP.');
      }
      if (data.steamripUrl) game.steamripUrl = data.steamripUrl;
      if (Array.isArray(data.dl) && data.dl.length > 0) game.dl = data.dl;
      if (data.size) game.size = data.size;

      const latest = String(data.latestVersion || '').trim();
      const localVer = await getInstalledGameVersion(game, gamePath);
      const inst = getInstalledGame(game);
      if (inst && localVer) inst._version = localVer;

      if (!latest) {
        game._updateState = { checked: true };
        showToast(`Aucun numéro de version détecté sur SteamRIP pour « ${game.title} ».`, 'info');
      } else if (!localVer) {
        game._updateState = { needsBaseline: true, latestVersion: latest, dl: data.dl, steamripUrl: data.steamripUrl };
        showToast(`Version SteamRIP : ${latest} (aucune version locale enregistrée).`, 'info');
      } else if (normalizeVersionToken(latest) !== normalizeVersionToken(localVer)) {
        game._updateState = { hasUpdate: true, latestVersion: latest, dl: data.dl, steamripUrl: data.steamripUrl };
        showToast(`Mise à jour disponible : ${localVer} → ${latest} !`, 'success');
      } else {
        game._updateState = { upToDate: true, latestVersion: latest };
        showToast(`« ${game.title} » est déjà à jour (${latest}) !`, 'success');
      }
      openGamePage(game);
    } catch (err) {
      showToast(err.message || 'Erreur lors de la vérification sur SteamRIP.', 'error');
    }
    return;
  }

  const redistBtn = e.target.closest('.lib-redist');
  if (redistBtn) {
    document.querySelectorAll('.lib-card-dropdown').forEach((m) => m.classList.add('hidden'));
    const gamePath = redistBtn.dataset.path;
    const gameTitle = redistBtn.dataset.title || '';
    const res = await window.redistAPI?.find?.(gamePath);
    const list = res?.installers || [];
    if (list.length === 0) {
      showToast('Aucun dossier _CommonRedist / _Redist trouvé pour ce jeu.', 'info');
      return;
    }
    if (list.length === 1) {
      const r = await window.redistAPI?.run?.(list[0].path);
      if (r?.ok) showToast(`Lancement de ${list[0].name}...`, 'success');
      else showToast(r?.error || 'Impossible de lancer l\'installateur.', 'error');
      return;
    }
    const modal = document.getElementById('redist-modal');
    const lbl = document.getElementById('redist-game-label');
    const choices = document.getElementById('redist-choices');
    if (modal && choices) {
      if (lbl) lbl.textContent = gameTitle;
      choices.innerHTML = list
        .map((item, idx) => `<button type="button" class="disk-choice-btn" data-redist-idx="${idx}"><span>${escapeHtml(item.name)}</span></button>`)
        .join('');
      choices.querySelectorAll('.disk-choice-btn').forEach((b) => {
        b.addEventListener('click', async () => {
          const picked = list[Number(b.dataset.redistIdx)];
          if (!picked) return;
          const r = await window.redistAPI?.run?.(picked.path);
          if (r?.ok) showToast(`Lancement de ${picked.name}...`, 'success');
          else showToast(r?.error || 'Erreur lors du lancement.', 'error');
        });
      });
      modal.classList.remove('hidden');
    }
    return;
  }

  const launchOptsBtn = e.target.closest('.lib-launch-opts');
  if (launchOptsBtn) {
    e.stopPropagation();
    document.querySelectorAll('.lib-card-dropdown').forEach((m) => m.classList.add('hidden'));
    openLaunchOptionsModal(launchOptsBtn.dataset.title, launchOptsBtn.dataset.path);
    return;
  }

  const pickExeBtn = e.target.closest('.lib-pick-exe');
  if (pickExeBtn) {
    e.stopPropagation();
    document.querySelectorAll('.lib-card-dropdown').forEach((m) => m.classList.add('hidden'));
    const gamePath = pickExeBtn.dataset.path;
    const picked = await window.electronAPI?.pickExecutable?.(gamePath);
    if (picked?.ok && picked.path) {
      await window.electronAPI?.saveExeMapping?.(gamePath, picked.path);
      showToast(`Exécutable enregistré : ${picked.path.split(/[\\/]/).pop()}`, 'success');
    }
    return;
  }

  const shortcutBtn = e.target.closest('.lib-shortcut');
  if (shortcutBtn) {
    e.stopPropagation();
    document.querySelectorAll('.lib-card-dropdown').forEach((m) => m.classList.add('hidden'));
    const res = await window.shortcutAPI?.createGameShortcuts?.({
      gameTitle: shortcutBtn.dataset.title,
      gamePath: shortcutBtn.dataset.path,
    });
    if (res?.ok) {
      showToast('Raccourcis créés sur le Bureau et dans le menu Démarrer !', 'success');
    } else {
      showToast('Impossible de créer le raccourci.', 'error');
    }
    return;
  }

  const stopBtn = e.target.closest('.lib-stop');
  if (stopBtn) {
    await window.playtimeAPI?.stopGame?.(stopBtn.dataset.title || '');
    return;
  }

  const playBtn = e.target.closest('.lib-play');
  if (playBtn) {
    const gamePath = playBtn.dataset.path;
    const gameTitle = playBtn.dataset.title || '';
    const res = await window.playtimeAPI?.launchGame?.({ gamePath, gameTitle });
    if (!res?.ok) {
      const found = await window.electronAPI.findExecutables(gamePath);
      if (found?.executables?.[0]) await window.electronAPI.launchExecutable(found.executables[0]);
      else showToast('Aucun exécutable trouvé dans le dossier du jeu.', 'error');
    }
    return;
  }
  const openBtn = e.target.closest('.lib-open');
  if (openBtn) {
    await window.electronAPI.openFolder(openBtn.dataset.path);
    return;
  }
  const brokenLibBtn = e.target.closest('.lib-broken');
  if (brokenLibBtn) {
    document.querySelectorAll('.lib-card-dropdown').forEach((m) => m.classList.add('hidden'));
    const libCard = brokenLibBtn.closest('.lib-card');
    const gameTitle = brokenLibBtn.dataset.title || libCard?.dataset.libTitle || '';
    await reportBrokenGameAndRemove(gameTitle, brokenLibBtn.dataset.path, libCard);
    return;
  }
  const delBtn = e.target.closest('.lib-del');
  if (delBtn) {
    document.querySelectorAll('.lib-card-dropdown').forEach((m) => m.classList.add('hidden'));
    const libCard = delBtn.closest('.lib-card');
    const gameTitle = delBtn.dataset.title || libCard?.dataset.libTitle || '';
    const confirmed = await confirmUninstallModal(gameTitle);
    if (!confirmed) return;
    if (libCard) {
      libCard.classList.add('is-uninstalling');
      if (!libCard.querySelector('.lib-uninstall-overlay')) {
        libCard.insertAdjacentHTML('beforeend', `<div class="lib-uninstall-overlay">${IconLoader}<span>Désinstallation...</span></div>`);
      }
    }
    const delRes = await uninstallGameWithKillPrompt(gameTitle, delBtn.dataset.path);
    if (delRes?.cancelled || delRes?.ok === false) {
      if (libCard) {
        libCard.classList.remove('is-uninstalling');
        libCard.querySelector('.lib-uninstall-overlay')?.remove();
      }
      if (delRes?.error) showToast(delRes.error, 'error');
      return;
    }
    if (gameTitle) clearInstalledGameVersion(gameTitle);
    if (libCard) {
      libCard.classList.add('is-removing');
      await new Promise((r) => setTimeout(r, 280));
    }
    await syncInstalledGames();
    refreshLocalLibrary();
    if (gameTitle) showToast(`« ${gameTitle} » désinstallé.`, 'info');
    return;
  }

  const card = e.target.closest('.lib-card');
  if (card && !e.target.closest('button, .lib-card-menu-wrap')) {
    const title = card.dataset.libTitle || card.querySelector('.game-card-title')?.textContent?.trim() || '';
    if (!title) return;
    const imgEl = card.querySelector('.game-cover-wrap img');
    const game = findCatalogMatchForLocal(title) || { title, image: imgEl?.src || '', dl: [] };
    openGamePage(game, 'library');
  }
});

// ==================== BOOT ====================
let lastAutoCatalogSyncAt = 0;
let lastCatalogSignalVersion = null;
let isCatalogBootRunning = false;

async function boot(options = {}) {
  if (isCatalogBootRunning) return;
  isCatalogBootRunning = true;
  try {
    const res = await window.githubAPI.getPrivateGamesJSON();
    allGames = (Array.isArray(res?.data) ? res.data : []).map((g, idx) => ({
      ...g,
      online: isGameOnline(g),
      _orderIdx: idx,
    }));
    lastAutoCatalogSyncAt = Date.now();
    featuredGames = getGamesByNewest(allGames).slice(0, 12);
    const pendingTitle = await window.protocolAPI?.consumePendingGame?.();
    if (pendingTitle) openGameByProtocolTitle(pendingTitle);
    renderHero();
    buildCategoryDropdown();
    applyFilters();
    await syncInstalledGames();
    if (options?.forceCatalogToast) {
      showToast(`Catalogue actualisé (${allGames.length} jeux).`, 'success');
    }
    setTimeout(() => checkAllInstalledUpdates({ silent: true }), options?.forceCatalogToast ? 200 : 3500);
  } catch {
    if (!allGames.length) {
      gamesGrid.innerHTML = '<div class="empty-box">Impossible de charger le catalogue.</div>';
    }
  } finally {
    isCatalogBootRunning = false;
  }
}

async function checkRemoteCatalogRefresh() {
  try {
    const res = await fetch(`https://sroff-crack-renew.vercel.app/api/catalog-version?t=${Date.now()}`, {
      cache: 'no-store',
    });
    if (!res.ok) return;
    const data = await res.json();
    const version = Number(data?.version || 0) || 0;
    if (lastCatalogSignalVersion === null) {
      lastCatalogSignalVersion = version;
      return;
    }
    if (version > lastCatalogSignalVersion) {
      lastCatalogSignalVersion = version;
      await boot({ keepView: true, forceCatalogToast: true });
      loadReviewSummaries();
    }
  } catch {}
}

setTimeout(() => { checkRemoteCatalogRefresh(); }, 2000);
setInterval(() => { checkRemoteCatalogRefresh(); }, 30000);

// ================= FRIENDS & LIVE ACTIVITY (DISCORD-STYLE) =================
const PRESENCE_CLIENT_ID_KEY = 'sroff_presence_client_id';
let liveFriendsList = [];
let incomingFriendRequests = [];
let outgoingFriendRequests = [];
let activeFriendsTab = 'online';
let lastFriendMutationAt = 0;
let activityElapsedTimerId = null;

function getPresenceClientId() {
  let id = localStorage.getItem(PRESENCE_CLIENT_ID_KEY);
  if (!id) {
    id = 'u_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
    localStorage.setItem(PRESENCE_CLIENT_ID_KEY, id);
  }
  return id;
}

function getCurrentPlayingPayload() {
  if (runningGamesSet.size === 0) return { gameTitle: '', gameCover: '', startedAt: 0, playingGames: [] };
  const playingGames = Array.from(runningGamesSet).map((key) => {
    const pt = playtimeCache[key];
    const inst = installedGamesMap.get(key);
    const title = inst?.title || pt?.title || key;
    const catalogMatch = allGames.find((g) => normalizeFolderMatch(g.title) === key || g.title === title);
    return {
      title: catalogMatch?.title || title,
      cover: catalogMatch?.cover || catalogMatch?.image || inst?.cover || '',
      startedAt: runningSessionStarts.get(key) || Date.now(),
    };
  });
  const first = playingGames[0] || { title: '', cover: '', startedAt: 0 };
  return {
    gameTitle: first.title,
    gameCover: first.cover,
    startedAt: first.startedAt,
    playingGames,
  };
}

async function sendPresenceHeartbeat(forceOffline = false, overrideEmail = '') {
  try {
    const targetEmail = overrideEmail || currentUser?.email || '';
    const playing = forceOffline ? { gameTitle: '', gameCover: '', startedAt: 0, playingGames: [] } : getCurrentPlayingPayload();
    const payload = {
      clientId: getPresenceClientId(),
      email: targetEmail,
      username: currentUser?.username || (targetEmail ? targetEmail.split('@')[0] : 'Joueur'),
      avatarDataUrl: forceOffline ? '' : (currentUser?.customAvatar || currentUser?.avatarDataUrl || currentUser?.photoURL || ''),
      totalPlaytimeSeconds: forceOffline ? 0 : getLocalTotalPlaytimeSeconds(),
      gameTitle: playing.gameTitle,
      gameCover: playing.gameCover,
      startedAt: playing.startedAt,
      playingGames: playing.playingGames,
      status: forceOffline ? 'offline' : 'online',
    };
    await fetch('https://sroff-crack-renew.vercel.app/api/presence', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      keepalive: forceOffline,
    });
  } catch {}
}

const MUTED_FRIENDS_KEY = 'sroff_muted_friends';
let mutedFriendIds = (() => {
  try {
    const arr = JSON.parse(localStorage.getItem(MUTED_FRIENDS_KEY) || '[]');
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
})();

function toggleMuteFriend(authorId) {
  if (!authorId) return false;
  let muted = false;
  if (mutedFriendIds.has(authorId)) {
    mutedFriendIds.delete(authorId);
    muted = false;
  } else {
    mutedFriendIds.add(authorId);
    muted = true;
  }
  try {
    localStorage.setItem(MUTED_FRIENDS_KEY, JSON.stringify(Array.from(mutedFriendIds)));
  } catch {}
  return muted;
}

function closeAllFriendMenus() {
  document.querySelectorAll('.friend-menu-wrap.open').forEach((w) => {
    w.classList.remove('open');
    w.querySelector('.friend-menu-popover')?.classList.add('hidden');
  });
}

const unreadChatCounts = new Map();
const notifiedChatMsgIds = new Set();
const CHAT_SEEN_TS_KEY = 'sroff_chat_last_seen_ts';

function getChatSeenTsMap() {
  try {
    return JSON.parse(localStorage.getItem(CHAT_SEEN_TS_KEY) || '{}') || {};
  } catch {
    return {};
  }
}

function markFriendChatSeen(authorId, msgTs = 0) {
  if (!authorId) return;
  unreadChatCounts.delete(authorId);
  const ts = Number(msgTs) || Date.now();
  try {
    const m = getChatSeenTsMap();
    if (!m[authorId] || ts > Number(m[authorId])) {
      m[authorId] = ts;
      localStorage.setItem(CHAT_SEEN_TS_KEY, JSON.stringify(m));
    }
  } catch {}
}

function getTotalUnreadChatCount() {
  let sum = 0;
  for (const c of unreadChatCounts.values()) sum += Number(c) || 0;
  return sum;
}

let lastFriendsListRenderKey = '';

function buildFriendsListRenderKey() {
  if (!currentUser?.email) return `guest:${activeFriendsTab}`;
  if (activeFriendsTab === 'add') return `add:${activeFriendsTab}`;
  const fPart = liveFriendsList.map((u) => {
    const games = u.online && Array.isArray(u.playingGames)
      ? u.playingGames.map((g) => g.title).join(',')
      : (u.online ? (u.gameTitle || '') : '');
    const unread = unreadChatCounts.get(u.authorId || '') || 0;
    const muted = mutedFriendIds.has(u.authorId || '') ? 1 : 0;
    const hrs = Math.floor((Number(u.totalPlaytimeSeconds) || 0) / 3600);
    return `${u.authorId}:${u.username}:${u.online ? 1 : 0}:${games}:${unread}:${muted}:${hrs}:${(u.avatarDataUrl || '').length}`;
  }).join('|');
  const inPart = incomingFriendRequests.map((r) => r.authorId).join(',');
  const outPart = outgoingFriendRequests.map((r) => r.authorId).join(',');
  return `${activeFriendsTab}::${fPart}::${inPart}::${outPart}`;
}

function renderLivePresenceUI(forceListRender = false) {
  const btn = document.getElementById('activity-btn');
  const countBadge = document.getElementById('activity-count');
  const headerCount = document.getElementById('activity-header-count');
  const listEl = document.getElementById('activity-list');

  if (activeChatFriend?.authorId) {
    const freshPeer = liveFriendsList.find((x) => x.authorId === activeChatFriend.authorId);
    if (freshPeer) {
      activeChatFriend = freshPeer;
      const dotEl = document.getElementById('friend-chat-dot');
      if (dotEl) dotEl.classList.toggle('offline', !freshPeer.online);
    }
  }

  const onlineFriends = liveFriendsList.filter((u) => u.online);
  const playingFriends = onlineFriends.filter((u) => u.gameTitle);
  const pendingTotal = incomingFriendRequests.length + outgoingFriendRequests.length;
  const unreadTotal = getTotalUnreadChatCount();
  const badgeCount = onlineFriends.length + incomingFriendRequests.length + unreadTotal;

  const pendingBadge = document.getElementById('friends-pending-badge');
  if (pendingBadge) {
    pendingBadge.textContent = String(incomingFriendRequests.length);
    pendingBadge.classList.toggle('hidden', incomingFriendRequests.length === 0);
  }
  document.querySelectorAll('.friends-tab[data-friends-tab]').forEach((t) => {
    t.classList.toggle('active', t.dataset.friendsTab === activeFriendsTab);
  });
  const addPanel = document.getElementById('friends-add-panel');
  if (addPanel) addPanel.classList.toggle('hidden', activeFriendsTab !== 'add');

  if (btn) {
    btn.classList.toggle('has-playing', playingFriends.length > 0 && unreadTotal === 0);
    btn.classList.toggle('has-unread', unreadTotal > 0);
  }
  if (countBadge) {
    countBadge.textContent = unreadTotal > 0 ? `${unreadTotal} msg` : String(badgeCount);
    countBadge.classList.toggle('hidden', badgeCount === 0);
  }
  if (headerCount) headerCount.textContent = `${onlineFriends.length}/${liveFriendsList.length}`;
  if (!listEl) return;

  if (!forceListRender && document.querySelector('#activity-list .friend-menu-wrap.open')) {
    return;
  }
  const nextRenderKey = buildFriendsListRenderKey();
  if (!forceListRender && nextRenderKey === lastFriendsListRenderKey) {
    return;
  }
  lastFriendsListRenderKey = nextRenderKey;

  if (!currentUser?.email) {
    listEl.innerHTML = '<div class="activity-empty">Connecte-toi avec Google pour ajouter des amis et voir leur statut en ligne.</div>';
    return;
  }

  if (activeFriendsTab === 'add') {
    listEl.innerHTML = '';
    return;
  }

  const renderFriendCard = (u) => {
    const safeName = escapeHtml(u.username || 'Joueur');
    const initial = escapeHtml((u.username || 'J').trim().charAt(0).toUpperCase() || 'J');
    const avatarHtml = u.avatarDataUrl
      ? `<img class="activity-avatar" src="${escapeHtml(u.avatarDataUrl)}" alt="" />`
      : `<div class="activity-avatar">${initial}</div>`;
    const badgesHtml = typeof renderUserBadgesHtml === 'function'
      ? renderUserBadgesHtml(null, u.authorId || '', Number(u.totalPlaytimeSeconds || 0))
      : '';

    const friendGames = u.online
      ? (Array.isArray(u.playingGames) && u.playingGames.length > 0
          ? u.playingGames
          : (u.gameTitle ? [{ title: u.gameTitle, cover: u.gameCover || '', startedAt: Number(u.startedAt || 0) }] : []))
      : [];
    let gameHtml = '';
    if (friendGames.length > 0) {
      gameHtml = friendGames.map((fg) => {
        const elapsed = fg.startedAt ? formatSessionDuration(Date.now() - Number(fg.startedAt)) : '';
        const cover = fg.cover ? `<img class="activity-game-cover" src="${escapeHtml(fg.cover)}" alt="" />` : '';
        return `
          <button class="activity-game-box" type="button" data-activity-game="${escapeHtml(fg.title)}" title="Ouvrir la fiche de ${escapeHtml(fg.title)}">
            ${cover}
            <div class="activity-game-info">
              <div class="activity-game-title">${escapeHtml(fg.title)}</div>
              <div class="activity-game-elapsed" data-started-at="${Number(fg.startedAt) || 0}">En jeu${elapsed ? ` • ${elapsed}` : ''}</div>
            </div>
          </button>
        `;
      }).join('');
    }

    const isMuted = mutedFriendIds.has(u.authorId || '');
    const statusText = u.online
      ? (u.gameTitle ? 'Joue sur sroff-crack' : 'En ligne')
      : 'Hors ligne';
    const muteLabel = isMuted ? 'Réactiver les notifs jeu' : 'Couper les notifs jeu';
    const viewGameOpt = u.online && u.gameTitle
      ? `<button class="friend-menu-item" type="button" data-friend-menu-game="${escapeHtml(u.gameTitle)}">Voir « ${escapeHtml(u.gameTitle)} »</button>`
      : '';
    return `
      <div class="activity-card ${u.online ? '' : 'is-offline'}">
        <div class="activity-user-row" data-activity-user-id="${escapeHtml(u.id || '')}" data-activity-author-id="${escapeHtml(u.authorId || '')}" title="Voir le profil de ${safeName}">
          <div class="activity-avatar-wrap">
            ${avatarHtml}
            <span class="activity-status-dot ${u.online ? '' : 'offline'}"></span>
          </div>
          <div class="activity-user-meta">
            <div class="activity-username-line">
              <span class="activity-username">${safeName}</span>
              ${badgesHtml}
            </div>
            <div class="activity-substatus">${statusText}${isMuted ? ' • Notifs coupées' : ''}</div>
          </div>
          <div class="friend-menu-wrap">
            <button class="friend-chat-open-btn ${(unreadChatCounts.get(u.authorId || '') || 0) > 0 ? 'has-unread' : ''}" type="button" data-friend-chat="${escapeHtml(u.authorId || '')}" title="Envoyer un message">
              ${IconMessage}
              ${(unreadChatCounts.get(u.authorId || '') || 0) > 0 ? `<span class="friend-chat-unread-dot">${unreadChatCounts.get(u.authorId || '')}</span>` : ''}
            </button>
            <button class="friend-more-btn" type="button" title="Options">⋯</button>
            <div class="friend-menu-popover hidden">
              <button class="friend-menu-item" type="button" data-friend-chat="${escapeHtml(u.authorId || '')}">Envoyer un message</button>
              <button class="friend-menu-item" type="button" data-friend-invite-room="${escapeHtml(u.authorId || '')}">Inviter en Room LAN</button>
              <button class="friend-menu-item" type="button" data-friend-menu-profile="${escapeHtml(u.authorId || '')}">Voir le profil</button>
              ${viewGameOpt}
              <button class="friend-menu-item" type="button" data-friend-menu-copy="${safeName}">Copier le pseudo</button>
              <button class="friend-menu-item" type="button" data-friend-menu-mute="${escapeHtml(u.authorId || '')}">${muteLabel}</button>
              <div class="friend-menu-sep"></div>
              <button class="friend-menu-item danger" type="button" data-friend-remove="${escapeHtml(u.authorId || '')}" data-friend-name="${safeName}">Retirer des amis</button>
            </div>
          </div>
        </div>
        ${gameHtml}
      </div>
    `;
  };

  let html = '';
  if (activeFriendsTab === 'online') {
    if (onlineFriends.length === 0) {
      listEl.innerHTML = '<div class="activity-empty">Aucun ami en ligne pour le moment.</div>';
      return;
    }
    html += `<div class="activity-section-title">En ligne — ${onlineFriends.length}</div>`;
    html += onlineFriends.map(renderFriendCard).join('');
  } else if (activeFriendsTab === 'all') {
    if (liveFriendsList.length === 0) {
      listEl.innerHTML = '<div class="activity-empty">Tu n\'as pas encore d\'amis.<br/>Clique sur <strong>Ajouter</strong> pour en ajouter !</div>';
      return;
    }
    html += `<div class="activity-section-title">Tous les amis — ${liveFriendsList.length}</div>`;
    html += liveFriendsList.map(renderFriendCard).join('');
  } else if (activeFriendsTab === 'pending') {
    if (pendingTotal === 0) {
      listEl.innerHTML = '<div class="activity-empty">Aucune demande d\'ami en attente.</div>';
      return;
    }
    if (incomingFriendRequests.length > 0) {
      html += `<div class="activity-section-title">Reçues — ${incomingFriendRequests.length}</div>`;
      html += incomingFriendRequests.map((req) => {
        const safeName = escapeHtml(req.username || 'Joueur');
        const initial = escapeHtml((req.username || 'J').trim().charAt(0).toUpperCase() || 'J');
        const av = req.avatarDataUrl
          ? `<img class="activity-avatar" src="${escapeHtml(req.avatarDataUrl)}" alt="" />`
          : `<div class="activity-avatar">${initial}</div>`;
        return `
          <div class="activity-card">
            <div class="activity-user-row" data-activity-author-id="${escapeHtml(req.authorId || '')}">
              <div class="activity-avatar-wrap">${av}</div>
              <div class="activity-user-meta">
                <div class="activity-username">${safeName}</div>
                <div class="activity-substatus">Demande d'ami reçue</div>
              </div>
              <div class="friend-req-actions">
                <button class="friend-action-btn accept" type="button" data-friend-accept="${escapeHtml(req.authorId || '')}" title="Accepter">✓</button>
                <button class="friend-action-btn decline" type="button" data-friend-decline="${escapeHtml(req.authorId || '')}" title="Refuser">✕</button>
              </div>
            </div>
          </div>
        `;
      }).join('');
    }
    if (outgoingFriendRequests.length > 0) {
      html += `<div class="activity-section-title">Envoyées — ${outgoingFriendRequests.length}</div>`;
      html += outgoingFriendRequests.map((req) => {
        const safeName = escapeHtml(req.username || 'Joueur');
        const initial = escapeHtml((req.username || 'J').trim().charAt(0).toUpperCase() || 'J');
        const av = req.avatarDataUrl
          ? `<img class="activity-avatar" src="${escapeHtml(req.avatarDataUrl)}" alt="" />`
          : `<div class="activity-avatar">${initial}</div>`;
        return `
          <div class="activity-card is-offline">
            <div class="activity-user-row" data-activity-author-id="${escapeHtml(req.authorId || '')}">
              <div class="activity-avatar-wrap">${av}</div>
              <div class="activity-user-meta">
                <div class="activity-username">${safeName}</div>
                <div class="activity-substatus">Demande d'ami envoyée</div>
              </div>
              <div class="friend-req-actions">
                <button class="friend-cancel-text-btn" type="button" data-friend-cancel="${escapeHtml(req.authorId || '')}" title="Annuler la demande">Annuler</button>
              </div>
            </div>
          </div>
        `;
      }).join('');
    }
  }

  listEl.innerHTML = html;

  const runCardBtnAction = async (btn, action, payload) => {
    if (btn.disabled) return;
    const card = btn.closest('.activity-card');
    card?.querySelectorAll('.friend-action-btn, .friend-cancel-text-btn').forEach((el) => {
      el.disabled = true;
    });
    btn.classList.add('is-loading');
    btn.textContent = '...';
    const ok = await handleFriendAction(action, payload);
    if (!ok) renderLivePresenceUI();
  };

  listEl.querySelectorAll('[data-friend-accept]').forEach((b) => {
    b.addEventListener('click', (ev) => {
      ev.stopPropagation();
      runCardBtnAction(b, 'accept', { targetAuthorId: b.dataset.friendAccept });
    });
  });
  listEl.querySelectorAll('[data-friend-decline]').forEach((b) => {
    b.addEventListener('click', (ev) => {
      ev.stopPropagation();
      runCardBtnAction(b, 'decline', { targetAuthorId: b.dataset.friendDecline });
    });
  });
  listEl.querySelectorAll('[data-friend-cancel]').forEach((b) => {
    b.addEventListener('click', (ev) => {
      ev.stopPropagation();
      runCardBtnAction(b, 'cancel', { targetAuthorId: b.dataset.friendCancel });
    });
  });
  listEl.querySelectorAll('.friend-more-btn').forEach((btnMore) => {
    btnMore.addEventListener('click', (ev) => {
      ev.stopPropagation();
      const wrap = btnMore.closest('.friend-menu-wrap');
      const pop = wrap?.querySelector('.friend-menu-popover');
      const wasOpen = wrap?.classList.contains('open');
      closeAllFriendMenus();
      if (!wasOpen && wrap && pop) {
        wrap.classList.add('open');
        pop.classList.remove('hidden');
      }
    });
  });

  listEl.querySelectorAll('[data-friend-chat]').forEach((b) => {
    b.addEventListener('click', (ev) => {
      ev.stopPropagation();
      closeAllFriendMenus();
      const aid = b.dataset.friendChat || '';
      const friendObj = liveFriendsList.find((x) => aid && x.authorId === aid);
      if (friendObj) openFriendChat(friendObj);
    });
  });

  listEl.querySelectorAll('[data-friend-invite-room]').forEach((b) => {
    b.addEventListener('click', async (ev) => {
      ev.stopPropagation();
      closeAllFriendMenus();
      const aid = b.dataset.friendInviteRoom || '';
      if (!aid) return;
      try {
        if (!currentLanRoom) {
          const tunRes = await window.lanAPI?.startTun?.({ myIp: '10.66.0.1', peers: [] });
          if (!tunRes?.ok) {
            const isLin = Boolean(window.platformAPI?.isLinux || /linux/i.test(navigator.platform || '') || /linux/i.test(navigator.userAgent || ''));
            const msg = isLin
              ? (tunRes?.error || 'Valide la fenêtre d\'autorisation root (pkexec) pour activer le mode multijoueur.')
              : 'Clique sur « Oui » dans la fenêtre Windows pour activer le mode multijoueur.';
            showToast(msg, 'error');
            return;
          }
          lanTunActive = true;
          await postLanRoomAction({ action: 'create', name: '', gameTitle: '', port: 25565 });
        }
        await postLanRoomAction({ action: 'invite', friendAuthorId: aid });
        showToast('Invitation en Room LAN envoyée !', 'success');
      } catch (err) {
        showToast(err.message || 'Impossible d\'inviter cet ami.', 'error');
      }
    });
  });

  listEl.querySelectorAll('[data-friend-menu-profile]').forEach((b) => {
    b.addEventListener('click', (ev) => {
      ev.stopPropagation();
      closeAllFriendMenus();
      const aid = b.dataset.friendMenuProfile || '';
      const userObj = liveFriendsList.find((x) => aid && x.authorId === aid);
      if (userObj) {
        closeActivityDrawer();
        openPublicUserProfile(userObj);
      }
    });
  });

  listEl.querySelectorAll('[data-friend-menu-game]').forEach((b) => {
    b.addEventListener('click', (ev) => {
      ev.stopPropagation();
      closeAllFriendMenus();
      const targetTitle = b.dataset.friendMenuGame || '';
      const norm = normalizeFolderMatch(targetTitle);
      const found = allGames.find((g) => g.title === targetTitle || normalizeFolderMatch(g.title) === norm);
      if (found) {
        closeActivityDrawer();
        openGamePage(found);
      } else {
        showToast(`Jeu introuvable dans le catalogue : ${targetTitle}`, 'info');
      }
    });
  });

  listEl.querySelectorAll('[data-friend-menu-copy]').forEach((b) => {
    b.addEventListener('click', async (ev) => {
      ev.stopPropagation();
      closeAllFriendMenus();
      const name = b.dataset.friendMenuCopy || '';
      if (!name) return;
      try {
        await navigator.clipboard.writeText(name);
        showToast(`Pseudo « ${name} » copié !`, 'success');
      } catch {
        showToast('Impossible de copier le pseudo.', 'error');
      }
    });
  });

  listEl.querySelectorAll('[data-friend-menu-mute]').forEach((b) => {
    b.addEventListener('click', (ev) => {
      ev.stopPropagation();
      const aid = b.dataset.friendMenuMute || '';
      const muted = toggleMuteFriend(aid);
      closeAllFriendMenus();
      showToast(muted ? 'Notifications de jeu coupées pour cet ami.' : 'Notifications de jeu réactivées.', 'info');
      renderLivePresenceUI(true);
    });
  });

  listEl.querySelectorAll('[data-friend-remove]').forEach((b) => {
    b.addEventListener('click', (ev) => {
      ev.stopPropagation();
      closeAllFriendMenus();
      runCardBtnAction(b, 'remove', { targetAuthorId: b.dataset.friendRemove });
    });
  });

  listEl.querySelectorAll('.activity-user-row').forEach((rowEl) => {
    rowEl.addEventListener('click', () => {
      const aid = rowEl.dataset.activityAuthorId || '';
      const userObj = liveFriendsList.find((x) => aid && x.authorId === aid)
        || incomingFriendRequests.find((x) => aid && x.authorId === aid)
        || outgoingFriendRequests.find((x) => aid && x.authorId === aid);
      if (userObj) {
        closeActivityDrawer();
        openPublicUserProfile(userObj);
      }
    });
  });

  listEl.querySelectorAll('.activity-game-box[data-activity-game]').forEach((cardBtn) => {
    cardBtn.addEventListener('click', () => {
      const targetTitle = cardBtn.dataset.activityGame || '';
      const norm = normalizeFolderMatch(targetTitle);
      const found = allGames.find((g) => g.title === targetTitle || normalizeFolderMatch(g.title) === norm);
      if (found) {
        closeActivityDrawer();
        openGamePage(found);
      } else {
        showToast(`Jeu introuvable dans le catalogue : ${targetTitle}`, 'info');
      }
    });
  });
}

async function handleFriendAction(action, extra = {}) {
  if (!currentUser?.email) {
    showToast('Connecte-toi avec Google d\'abord.', 'error');
    return false;
  }
  try {
    const res = await fetch('https://sroff-crack-renew.vercel.app/api/friends', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: currentUser.email,
        myUsername: currentUser.username || currentUser.email.split('@')[0],
        action,
        ...extra,
      }),
    });
    const data = await res.json();
    if (!res.ok || !data?.ok) {
      const errMsg = data?.error || 'Erreur lors de l\'action ami.';
      showToast(errMsg, 'error');
      if (action === 'request') showFriendFeedback(errMsg, 'err');
      return false;
    }
    if (action === 'request') {
      const msg = data.status === 'accepted'
        ? `${data.username} est maintenant ton ami !`
        : `Demande d'ami envoyée à ${data.username} !`;
      showToast(msg, 'success');
      showFriendFeedback(msg, 'ok');
    } else if (action === 'accept') {
      const acceptedReq = incomingFriendRequests.find((r) => r.authorId === extra.targetAuthorId);
      incomingFriendRequests = incomingFriendRequests.filter((r) => r.authorId !== extra.targetAuthorId);
      if (acceptedReq && !liveFriendsList.some((f) => f.authorId === acceptedReq.authorId)) {
        liveFriendsList.push({
          id: acceptedReq.authorId,
          authorId: acceptedReq.authorId,
          username: acceptedReq.username || 'Joueur',
          avatarDataUrl: acceptedReq.avatarDataUrl || '',
          totalPlaytimeSeconds: 0,
          online: false,
          gameTitle: '',
          gameCover: '',
          startedAt: 0,
        });
      }
      showToast('Ami ajouté !', 'success');
    } else if (action === 'cancel') {
      outgoingFriendRequests = outgoingFriendRequests.filter((r) => r.authorId !== extra.targetAuthorId);
      showToast('Demande d\'ami annulée.', 'info');
    } else if (action === 'decline') {
      incomingFriendRequests = incomingFriendRequests.filter((r) => r.authorId !== extra.targetAuthorId);
      showToast('Demande d\'ami refusée.', 'info');
    } else if (action === 'remove') {
      liveFriendsList = liveFriendsList.filter((f) => f.authorId !== extra.targetAuthorId);
      showToast('Ami retiré.', 'info');
    }
    lastFriendMutationAt = Date.now();
    renderLivePresenceUI();
    setTimeout(() => { fetchLivePresence(true); }, 1500);
    return true;
  } catch {
    showToast('Impossible de contacter le serveur.', 'error');
    return false;
  }
}

let knownIncomingRequestIds = new Set();
let knownFriendGameMap = new Map();
let notifiedFriendSessions = new Set();
let friendOnlineGraceMap = new Map();
let hasLoadedFriendsOnce = false;
let friendFeedbackTimerId = null;

function showFriendGameToast(friend) {
  if (!friend?.gameTitle) return;
  if (window.friendToastAPI?.show) {
    const cs = getComputedStyle(document.documentElement);
    window.friendToastAPI.show({
      username: friend.username || 'Joueur',
      gameTitle: friend.gameTitle,
      avatarDataUrl: friend.avatarDataUrl || '',
      theme: {
        surface: cs.getPropertyValue('--surface').trim(),
        surface2: cs.getPropertyValue('--surface-2').trim(),
        border: cs.getPropertyValue('--border').trim(),
        text: cs.getPropertyValue('--text').trim(),
        muted: cs.getPropertyValue('--muted').trim(),
        radius: cs.getPropertyValue('--radius').trim(),
      },
    });
    return;
  }

  const container = document.getElementById('toast-container');
  if (!container) return;
  const el = document.createElement('div');
  el.className = 'steam-friend-toast';
  const name = escapeHtml(friend.username || 'Joueur');
  const game = escapeHtml(friend.gameTitle);
  const initial = escapeHtml((friend.username || 'J').trim().charAt(0).toUpperCase() || 'J');
  const avatarHtml = friend.avatarDataUrl
    ? `<img class="steam-friend-toast-avatar" src="${escapeHtml(friend.avatarDataUrl)}" alt="" />`
    : `<div class="steam-friend-toast-avatar">${initial}</div>`;

  el.innerHTML = `
    ${avatarHtml}
    <div class="steam-friend-toast-body">
      <div class="steam-friend-toast-name">${name}</div>
      <div class="steam-friend-toast-sub">joue à</div>
      <div class="steam-friend-toast-game">${game}</div>
    </div>
  `;

  let timerId = null;
  const dismiss = () => {
    if (el.classList.contains('leaving')) return;
    el.classList.add('leaving');
    setTimeout(() => el.remove(), 220);
  };
  const startTimer = () => {
    if (timerId) clearTimeout(timerId);
    timerId = setTimeout(dismiss, 5200);
  };
  el.addEventListener('mouseenter', () => {
    if (timerId) clearTimeout(timerId);
  });
  el.addEventListener('mouseleave', startTimer);
  el.addEventListener('click', () => {
    dismiss();
    const norm = normalizeFolderMatch(friend.gameTitle);
    const found = allGames.find((g) => g.title === friend.gameTitle || normalizeFolderMatch(g.title) === norm);
    if (found) openGamePage(found);
  });

  container.appendChild(el);
  startTimer();
}

function showFriendFeedback(text, kind = 'ok') {
  const el = document.getElementById('friend-add-feedback');
  if (!el) return;
  el.textContent = text;
  el.className = `friend-add-feedback ${kind}`;
  if (friendFeedbackTimerId) clearTimeout(friendFeedbackTimerId);
  friendFeedbackTimerId = setTimeout(() => {
    el.classList.add('hidden');
  }, 4500);
}

async function fetchLivePresence(force = false) {
  if (!force && Date.now() - lastFriendMutationAt < 4000) return;
  if (!currentUser?.email) {
    liveFriendsList = [];
    incomingFriendRequests = [];
    outgoingFriendRequests = [];
    knownIncomingRequestIds = new Set();
    knownFriendGameMap.clear();
    notifiedFriendSessions.clear();
    friendOnlineGraceMap.clear();
    hasLoadedFriendsOnce = false;
    renderLivePresenceUI();
    return;
  }
  try {
    const res = await fetch(`https://sroff-crack-renew.vercel.app/api/friends?email=${encodeURIComponent(currentUser.email)}&t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return;
    const data = await res.json();
    if (data?.ok) {
      const rawFriends = Array.isArray(data.friends) ? data.friends : [];
      liveFriendsList = rawFriends.map((f) => {
        if (!f?.authorId) return f;
        if (f.online) {
          friendOnlineGraceMap.set(f.authorId, { snapshot: f, misses: 0 });
          return f;
        }
        const prev = friendOnlineGraceMap.get(f.authorId);
        if (prev && prev.misses < 1) {
          prev.misses += 1;
          return { ...prev.snapshot };
        }
        friendOnlineGraceMap.delete(f.authorId);
        return f;
      });
      incomingFriendRequests = Array.isArray(data.incoming) ? data.incoming : [];
      outgoingFriendRequests = Array.isArray(data.outgoing) ? data.outgoing : [];
      const nowMs = Date.now();
      for (const f of liveFriendsList) {
        const gObjs = f?.online
          ? (Array.isArray(f.playingGames) && f.playingGames.length > 0
              ? f.playingGames
              : (f.gameTitle ? [{ title: f.gameTitle, startedAt: f.startedAt }] : []))
          : [];
        for (const gObj of gObjs) {
          if (!gObj?.title) continue;
          const sessionKey = `${f.authorId}::${gObj.title}::${Number(gObj.startedAt || 0)}`;
          if (!hasLoadedFriendsOnce) {
            notifiedFriendSessions.add(sessionKey);
            continue;
          }
          if (mutedFriendIds.has(f.authorId)) {
            notifiedFriendSessions.add(sessionKey);
            continue;
          }
          const prevGames = knownFriendGameMap.get(f.authorId) || new Set();
          const isRecentLaunch = !gObj.startedAt || (nowMs - Number(gObj.startedAt) < 180000);
          if (!prevGames.has(gObj.title) && !notifiedFriendSessions.has(sessionKey) && isRecentLaunch) {
            notifiedFriendSessions.add(sessionKey);
            showFriendGameToast({ ...f, gameTitle: gObj.title });
          } else {
            notifiedFriendSessions.add(sessionKey);
          }
        }
      }
      const myIdForChat = encodeAuthorIdFromEmail(currentUser.email);
      const seenTsMap = getChatSeenTsMap();
      for (const f of liveFriendsList) {
        const incoming = Array.isArray(f?.recentIncomingMessages) && f.recentIncomingMessages.length > 0
          ? f.recentIncomingMessages
          : (f?.lastMessage && f.lastMessage.from !== myIdForChat ? [f.lastMessage] : []);
        const latestMsg = incoming[incoming.length - 1];
        if (!latestMsg) continue;
        const isCurrentlyOpen = activeChatFriend?.authorId === f.authorId && !isChatMinimized;
        if (isCurrentlyOpen) {
          markFriendChatSeen(f.authorId, latestMsg.ts || Date.now());
          continue;
        }
        const lastSeenTs = Number(seenTsMap[f.authorId] || 0);
        const unseenMsgs = incoming.filter((m) => Number(m?.ts || 0) > lastSeenTs);
        if (unseenMsgs.length > 0) {
          unreadChatCounts.set(f.authorId, unseenMsgs.length);
          const freshForNotif = unseenMsgs.filter((m) => m?.id && !notifiedChatMsgIds.has(m.id));
          for (const m of freshForNotif) notifiedChatMsgIds.add(m.id);
          if (hasLoadedFriendsOnce && freshForNotif.length > 0) {
            const newest = freshForNotif[freshForNotif.length - 1];
            for (const m of freshForNotif) {
              pushOverlayChatMessage({
                id: m.id,
                friendAuthorId: f.authorId,
                senderName: f.username || m.senderName || 'Ami',
                text: m.text || '',
                ts: m.ts || Date.now(),
                isMe: false,
              });
            }
            const notifBody = freshForNotif.length > 1
              ? `(${freshForNotif.length} nouveaux messages) ${newest.text || ''}`
              : (newest.text || '');
            window.chatNotifAPI?.notify?.({
              friendAuthorId: f.authorId,
              senderName: f.username || newest.senderName || 'Ami',
              text: notifBody,
            });
          }
        } else {
          unreadChatCounts.delete(f.authorId);
        }
      }
      if (hasLoadedFriendsOnce) {
        syncOverlaySocialState();
        for (const req of incomingFriendRequests) {
          if (req?.authorId && !knownIncomingRequestIds.has(req.authorId)) {
            showToast(`Nouvelle demande d'ami de ${req.username || 'Joueur'} !`, 'info');
          }
        }
      }
      knownIncomingRequestIds = new Set(incomingFriendRequests.map((r) => r?.authorId).filter(Boolean));
      knownFriendGameMap = new Map(
        liveFriendsList.map((f) => {
          const titles = f?.online
            ? (Array.isArray(f.playingGames) && f.playingGames.length > 0
                ? f.playingGames.map((g) => g.title).filter(Boolean)
                : (f.gameTitle ? [f.gameTitle] : []))
            : [];
          return [f.authorId, new Set(titles)];
        }),
      );
      hasLoadedFriendsOnce = true;
      renderLivePresenceUI();
    }
  } catch {}
}

function openActivityDrawer() {
  const drawer = document.getElementById('activity-drawer');
  if (!drawer) return;
  drawer.classList.remove('hidden');
  drawer.setAttribute('aria-hidden', 'false');
  document.body.classList.add('activity-drawer-open');
  fetchLivePresence();
  if (!activityElapsedTimerId) {
    activityElapsedTimerId = setInterval(() => {
      document.querySelectorAll('.activity-game-elapsed[data-started-at]').forEach((el) => {
        const st = Number(el.dataset.startedAt || 0);
        if (st > 0) el.textContent = `En jeu • ${formatSessionDuration(Date.now() - st)}`;
      });
    }, 1000);
  }
}

function closeActivityDrawer() {
  const drawer = document.getElementById('activity-drawer');
  if (!drawer) return;
  drawer.classList.add('hidden');
  drawer.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('activity-drawer-open');
  if (activityElapsedTimerId) {
    clearInterval(activityElapsedTimerId);
    activityElapsedTimerId = null;
  }
}

// ================= VALORANT-STYLE FRIEND CHAT =================
let activeChatFriend = null;
let chatPollTimerId = null;
let chatMessagesCache = [];
let isChatMinimized = false;
let chatUnreadCount = 0;

function updateChatUnreadUI() {
  const badge = document.getElementById('friend-chat-unread');
  if (!badge) return;
  badge.textContent = String(chatUnreadCount);
  badge.classList.toggle('hidden', !isChatMinimized || chatUnreadCount === 0);
}

function setChatMinimized(minimized) {
  isChatMinimized = Boolean(minimized);
  const box = document.getElementById('friend-chat-box');
  const toggleBtn = document.getElementById('friend-chat-toggle');
  box?.classList.toggle('minimized', isChatMinimized);
  if (toggleBtn) toggleBtn.textContent = isChatMinimized ? '▴' : '▾';
  if (!isChatMinimized) {
    chatUnreadCount = 0;
    if (activeChatFriend?.authorId) {
      const lastTs = chatMessagesCache[chatMessagesCache.length - 1]?.ts || activeChatFriend?.lastMessage?.ts || Date.now();
      markFriendChatSeen(activeChatFriend.authorId, lastTs);
      renderLivePresenceUI();
    }
    updateChatUnreadUI();
    const wrap = document.getElementById('friend-chat-messages');
    if (wrap) wrap.scrollTop = wrap.scrollHeight;
    setTimeout(() => document.getElementById('friend-chat-input')?.focus(), 40);
  } else {
    updateChatUnreadUI();
  }
}

function renderFriendChatMessages(myAuthorId) {
  const wrap = document.getElementById('friend-chat-messages');
  if (!wrap) return;
  if (chatMessagesCache.length === 0) {
    wrap.innerHTML = '<div class="friend-chat-empty">Aucun message.<br/>Dis bonjour !</div>';
    return;
  }
  const wasAtBottom = wrap.scrollHeight - wrap.scrollTop - wrap.clientHeight < 40;
  wrap.innerHTML = chatMessagesCache.map((m) => {
    const mine = m.from === myAuthorId;
    const t = m.ts ? new Date(m.ts).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '';
    const timeHtml = t ? `<span class="friend-chat-time">${t}</span>` : '';
    const bubbleHtml = `<div class="friend-chat-msg">${escapeHtml(m.text || '')}</div>`;
    return `
      <div class="friend-chat-row ${mine ? 'mine' : 'theirs'}">
        ${mine ? `${timeHtml}${bubbleHtml}` : `${bubbleHtml}${timeHtml}`}
      </div>
    `;
  }).join('');
  if (wasAtBottom || chatMessagesCache.length <= 15) {
    wrap.scrollTop = wrap.scrollHeight;
  }
}

async function fetchFriendChatMessages() {
  if (!activeChatFriend?.authorId || !currentUser?.email) return;
  try {
    const res = await fetch(
      `https://sroff-crack-renew.vercel.app/api/chat?email=${encodeURIComponent(currentUser.email)}&friendAuthorId=${encodeURIComponent(activeChatFriend.authorId)}&t=${Date.now()}`,
      { cache: 'no-store' },
    );
    if (!res.ok) return;
    const data = await res.json();
    if (data?.ok && Array.isArray(data.messages)) {
      const serverMsgs = data.messages;
      const nowMs = Date.now();
      const pendingTmps = chatMessagesCache.filter((tmp) => {
        if (!String(tmp?.id || '').startsWith('tmp_')) return false;
        if (nowMs - Number(tmp.ts || 0) > 12000) return false;
        const alreadySaved = serverMsgs.some(
          (sm) => sm.from === tmp.from && sm.text === tmp.text && Math.abs(Number(sm.ts || 0) - Number(tmp.ts || 0)) < 15000,
        );
        return !alreadySaved;
      });
      const mergedMsgs = [...serverMsgs, ...pendingTmps];
      const lastMsg = serverMsgs[serverMsgs.length - 1];
      if (!isChatMinimized && activeChatFriend?.authorId && lastMsg?.ts) {
        markFriendChatSeen(activeChatFriend.authorId, lastMsg.ts);
      }
      if (isChatMinimized && chatMessagesCache.length > 0 && serverMsgs.length > chatMessagesCache.length) {
        const addedMsgs = serverMsgs.slice(chatMessagesCache.length).filter((m) => m.from !== data.myAuthorId);
        if (addedMsgs.length > 0) {
          chatUnreadCount += addedMsgs.length;
          updateChatUnreadUI();
          const newest = addedMsgs[addedMsgs.length - 1];
          if (newest?.id && !notifiedChatMsgIds.has(newest.id)) {
            notifiedChatMsgIds.add(newest.id);
            window.chatNotifAPI?.notify?.({
              friendAuthorId: activeChatFriend.authorId,
              senderName: activeChatFriend.username || newest.senderName || 'Ami',
              text: newest.text || '',
            });
          }
        }
      }
      chatMessagesCache = mergedMsgs;
      renderFriendChatMessages(data.myAuthorId);
    }
  } catch {}
}

function openFriendChat(friendObj) {
  if (!friendObj?.authorId || !currentUser?.email) return;
  activeChatFriend = friendObj;
  const box = document.getElementById('friend-chat-box');
  const nameEl = document.getElementById('friend-chat-name');
  const dotEl = document.getElementById('friend-chat-dot');
  if (nameEl) nameEl.textContent = friendObj.username || 'Chat';
  if (dotEl) dotEl.classList.toggle('offline', !friendObj.online);
  chatMessagesCache = [];
  chatUnreadCount = 0;
  markFriendChatSeen(friendObj.authorId, friendObj.lastMessage?.ts || Date.now());
  renderLivePresenceUI();
  const wrap = document.getElementById('friend-chat-messages');
  if (wrap) wrap.innerHTML = '<div class="friend-chat-empty">Chargement...</div>';
  box?.classList.remove('hidden');
  setChatMinimized(false);
  fetchFriendChatMessages();
  setTimeout(() => document.getElementById('friend-chat-input')?.focus(), 50);
}

function closeFriendChat() {
  activeChatFriend = null;
  isChatMinimized = false;
  chatUnreadCount = 0;
  document.getElementById('friend-chat-box')?.classList.add('hidden');
  document.getElementById('friend-chat-box')?.classList.remove('minimized');
  if (chatPollTimerId) {
    clearInterval(chatPollTimerId);
    chatPollTimerId = null;
  }
}

document.getElementById('friend-chat-header')?.addEventListener('click', (e) => {
  if (e.target.closest('#friend-chat-close')) return;
  setChatMinimized(!isChatMinimized);
});
document.getElementById('friend-chat-close')?.addEventListener('click', closeFriendChat);
document.getElementById('friend-chat-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!activeChatFriend?.authorId || !currentUser?.email) return;
  const inp = document.getElementById('friend-chat-input');
  const text = (inp?.value || '').trim();
  if (!text) return;
  const myId = encodeAuthorIdFromEmail(currentUser.email);
  const targetFriendId = activeChatFriend.authorId;
  const optimisticMsg = {
    id: 'tmp_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
    from: myId,
    senderName: currentUser.username || currentUser.email.split('@')[0],
    text,
    ts: Date.now(),
  };
  chatMessagesCache = [...chatMessagesCache, optimisticMsg];
  renderFriendChatMessages(myId);
  if (inp) {
    inp.value = '';
    inp.focus();
  }
  try {
    const res = await fetch('https://sroff-crack-renew.vercel.app/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: currentUser.email,
        friendAuthorId: targetFriendId,
        senderName: optimisticMsg.senderName,
        text,
      }),
    });
    const data = await res.json();
    if (res.ok && data?.ok && Array.isArray(data.messages) && activeChatFriend?.authorId === targetFriendId) {
      const remainingTmps = chatMessagesCache.filter(
        (tmp) => tmp.id !== optimisticMsg.id && String(tmp?.id || '').startsWith('tmp_') && !data.messages.some((sm) => sm.from === tmp.from && sm.text === tmp.text && Math.abs(Number(sm.ts || 0) - Number(tmp.ts || 0)) < 15000),
      );
      chatMessagesCache = [...data.messages, ...remainingTmps];
      renderFriendChatMessages(myId);
    }
  } catch {}
});

document.getElementById('activity-btn')?.addEventListener('click', openActivityDrawer);
document.getElementById('activity-close-btn')?.addEventListener('click', closeActivityDrawer);
document.getElementById('activity-backdrop')?.addEventListener('click', closeActivityDrawer);
document.addEventListener('click', (e) => {
  if (!e.target.closest?.('.friend-menu-wrap')) closeAllFriendMenus();
});
document.querySelectorAll('.friends-tab[data-friends-tab]').forEach((tabBtn) => {
  tabBtn.addEventListener('click', () => {
    activeFriendsTab = tabBtn.dataset.friendsTab || 'online';
    renderLivePresenceUI(true);
    if (activeFriendsTab === 'add') {
      setTimeout(() => document.getElementById('friend-add-input')?.focus(), 50);
    }
  });
});
document.getElementById('activity-refresh-btn')?.addEventListener('click', () => {
  sendPresenceHeartbeat().then(fetchLivePresence);
});
document.getElementById('friend-add-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const inp = document.getElementById('friend-add-input');
  const btn = document.getElementById('friend-add-btn');
  const q = (inp?.value || '').trim();
  if (!q || btn?.disabled) return;
  if (inp) inp.disabled = true;
  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Envoi...';
  }
  try {
    const ok = await handleFriendAction('request', { targetQuery: q });
    if (ok && inp) inp.value = '';
  } finally {
    if (inp) inp.disabled = false;
    if (btn) {
      btn.disabled = false;
      btn.textContent = 'Ajouter';
    }
  }
});
window.addEventListener('beforeunload', () => { sendPresenceHeartbeat(true); });
window.friendToastAPI?.onOpenGame?.((gameTitle) => {
  if (!gameTitle) return;
  const norm = normalizeFolderMatch(gameTitle);
  const found = allGames.find((g) => g.title === gameTitle || normalizeFolderMatch(g.title) === norm);
  if (found) openGamePage(found);
});
window.chatNotifAPI?.onOpenChat?.((friendAuthorId) => {
  if (!friendAuthorId) return;
  const friendObj = liveFriendsList.find((x) => x.authorId === friendAuthorId);
  if (friendObj) openFriendChat(friendObj);
});

let isLiveSyncInFlight = false;

function applyChatMessagesUpdate(serverMsgs, myAuthorId) {
  const nowMs = Date.now();
  const pendingTmps = chatMessagesCache.filter((tmp) => {
    if (!String(tmp?.id || '').startsWith('tmp_')) return false;
    if (nowMs - Number(tmp.ts || 0) > 12000) return false;
    return !serverMsgs.some(
      (sm) => sm.from === tmp.from && sm.text === tmp.text && Math.abs(Number(sm.ts || 0) - Number(tmp.ts || 0)) < 15000,
    );
  });
  const mergedMsgs = [...serverMsgs, ...pendingTmps];
  const lastMsg = serverMsgs[serverMsgs.length - 1];
  if (!isChatMinimized && activeChatFriend?.authorId && lastMsg?.ts) {
    markFriendChatSeen(activeChatFriend.authorId, lastMsg.ts);
  }
  if (isChatMinimized && chatMessagesCache.length > 0 && serverMsgs.length > chatMessagesCache.length) {
    const addedMsgs = serverMsgs.slice(chatMessagesCache.length).filter((m) => m.from !== myAuthorId);
    if (addedMsgs.length > 0) {
      chatUnreadCount += addedMsgs.length;
      updateChatUnreadUI();
      const newest = addedMsgs[addedMsgs.length - 1];
      if (newest?.id && !notifiedChatMsgIds.has(newest.id)) {
        notifiedChatMsgIds.add(newest.id);
        window.chatNotifAPI?.notify?.({
          friendAuthorId: activeChatFriend.authorId,
          senderName: activeChatFriend.username || newest.senderName || 'Ami',
          text: newest.text || '',
        });
      }
    }
  }
  chatMessagesCache = mergedMsgs;
  renderFriendChatMessages(myAuthorId);
}

async function runLiveSyncTick() {
  if (isLiveSyncInFlight || !currentUser?.email || liveFriendsList.length === 0) return;
  if (Date.now() - lastFriendMutationAt < 2500) return;
  isLiveSyncInFlight = true;
  try {
    const friendIds = liveFriendsList.map((f) => f.authorId).filter(Boolean).join(',');
    const activeId = activeChatFriend?.authorId || '';
    const url = `https://sroff-crack-renew.vercel.app/api/live-sync?email=${encodeURIComponent(currentUser.email)}&friendIds=${encodeURIComponent(friendIds)}&activeChatFriendId=${encodeURIComponent(activeId)}&t=${Date.now()}`;
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) return;
    const data = await res.json();
    if (!data?.ok) return;

    const statusMap = data.statusMap || {};
    const recentMap = data.recentIncomingByFriend || {};
    const myIdForChat = data.myAuthorId || encodeAuthorIdFromEmail(currentUser.email);
    const seenTsMap = getChatSeenTsMap();
    const nowMs = Date.now();

    liveFriendsList = liveFriendsList.map((f) => {
      const st = statusMap[f.authorId];
      const incoming = Array.isArray(recentMap[f.authorId]) ? recentMap[f.authorId] : f.recentIncomingMessages || [];
      let nextFriend = {
        ...f,
        recentIncomingMessages: incoming,
        lastMessage: incoming[incoming.length - 1] || f.lastMessage || null,
      };
      if (st) {
        if (st.online) {
          nextFriend = { ...nextFriend, ...st };
          friendOnlineGraceMap.set(f.authorId, { snapshot: nextFriend, misses: 0 });
        } else {
          const prev = friendOnlineGraceMap.get(f.authorId);
          if (prev && prev.misses < 1) {
            prev.misses += 1;
            nextFriend = { ...prev.snapshot, recentIncomingMessages: incoming, lastMessage: nextFriend.lastMessage };
          } else {
            friendOnlineGraceMap.delete(f.authorId);
            nextFriend = { ...nextFriend, online: false, gameTitle: '', gameCover: '', startedAt: 0, playingGames: [] };
          }
        }
      }
      return nextFriend;
    });

    for (const f of liveFriendsList) {
      const incoming = Array.isArray(f.recentIncomingMessages) ? f.recentIncomingMessages : [];
      const latestMsg = incoming[incoming.length - 1];
      if (latestMsg) {
        const isCurrentlyOpen = activeChatFriend?.authorId === f.authorId && !isChatMinimized;
        if (isCurrentlyOpen) {
          markFriendChatSeen(f.authorId, latestMsg.ts || nowMs);
        } else {
          const lastSeenTs = Number(seenTsMap[f.authorId] || 0);
          const unseenMsgs = incoming.filter((m) => Number(m?.ts || 0) > lastSeenTs);
          if (unseenMsgs.length > 0) {
            unreadChatCounts.set(f.authorId, unseenMsgs.length);
            const freshForNotif = unseenMsgs.filter((m) => m?.id && !notifiedChatMsgIds.has(m.id));
            for (const m of freshForNotif) notifiedChatMsgIds.add(m.id);
            if (hasLoadedFriendsOnce && freshForNotif.length > 0) {
              const newest = freshForNotif[freshForNotif.length - 1];
              const notifBody = freshForNotif.length > 1
                ? `(${freshForNotif.length} nouveaux messages) ${newest.text || ''}`
                : (newest.text || '');
              window.chatNotifAPI?.notify?.({
                friendAuthorId: f.authorId,
                senderName: f.username || newest.senderName || 'Ami',
                text: notifBody,
              });
            }
          } else {
            unreadChatCounts.delete(f.authorId);
          }
        }
      }

      if (hasLoadedFriendsOnce && !mutedFriendIds.has(f.authorId)) {
        const gObjs = f.online && Array.isArray(f.playingGames) ? f.playingGames : [];
        const prevGames = knownFriendGameMap.get(f.authorId) || new Set();
        for (const gObj of gObjs) {
          if (!gObj?.title) continue;
          const sessionKey = `${f.authorId}::${gObj.title}::${Number(gObj.startedAt || 0)}`;
          const isRecentLaunch = !gObj.startedAt || (nowMs - Number(gObj.startedAt) < 180000);
          if (!prevGames.has(gObj.title) && !notifiedFriendSessions.has(sessionKey) && isRecentLaunch) {
            notifiedFriendSessions.add(sessionKey);
            showFriendGameToast({ ...f, gameTitle: gObj.title });
          } else {
            notifiedFriendSessions.add(sessionKey);
          }
        }
      }
    }

    knownFriendGameMap = new Map(
      liveFriendsList.map((f) => [
        f.authorId,
        new Set(f.online && Array.isArray(f.playingGames) ? f.playingGames.map((g) => g.title).filter(Boolean) : []),
      ]),
    );

    if (activeId && Array.isArray(data.activeChatMessages)) {
      applyChatMessagesUpdate(data.activeChatMessages, myIdForChat);
    }
    applyLanRoomLiveState(data.lanRoom || null, Array.isArray(data.lanInvites) ? data.lanInvites : []);
    renderLivePresenceUI();
  } catch {} finally {
    isLiveSyncInFlight = false;
  }
}

// ==================== SYSTÈME DE ROOM LAN P2P INTÉGRÉ ====================
let currentLanRoom = null;
let currentLanInvites = [];
const notifiedLanInviteKeys = new Set();
const lanPeers = new Map(); // peerAuthorId -> { pc, dc, state }
const processedLanSignalIds = new Set();
let activeBridgeKey = '';
let lanBridgeListenersBound = false;
let lanTunActive = false;
let lanTunError = '';
let lastLanRenderKey = '';

function bindLanBridgeListeners() {
  if (lanBridgeListenersBound || !window.lanAPI) return;
  lanBridgeListenersBound = true;

  window.lanAPI.onPacket?.(({ peerId, packet }) => {
    if (!packet) return;
    if (peerId === '*') {
      for (const peer of lanPeers.values()) {
        if (peer?.dc?.readyState === 'open') {
          try { peer.dc.send(packet); } catch {}
        }
      }
      return;
    }
    const peer = lanPeers.get(peerId || '');
    if (peer?.dc?.readyState === 'open') {
      try { peer.dc.send(packet); } catch {}
    }
  });

  window.lanAPI.onStatus?.(({ active, error }) => {
    lanTunActive = Boolean(active);
    if (error) lanTunError = String(error);
    renderLanNetworkStatus();
  });
}

function teardownLanTunnel() {
  for (const entry of lanPeers.values()) {
    if (entry.retryTimer) clearTimeout(entry.retryTimer);
    try { entry.dc?.close(); } catch {}
    try { entry.pc?.close(); } catch {}
  }
  lanPeers.clear();
  lanTunActive = false;
  lanTunError = '';
  if (activeBridgeKey) {
    activeBridgeKey = '';
    window.lanAPI?.stop?.();
  }
}

async function sendLanSignal(to, type, payload) {
  if (!currentUser?.email || !to) return;
  try {
    await fetch(`${SITE_API_BASE}/api/rooms`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: currentUser.email,
        action: 'signal',
        to,
        type,
        payload,
      }),
    });
  } catch {}
}

function setupLanDataChannel(peerId, dc) {
  const entry = lanPeers.get(peerId);
  if (entry) entry.dc = dc;
  dc.binaryType = 'arraybuffer';
  dc.onopen = () => {
    if (entry) {
      if (entry.retryTimer) { clearTimeout(entry.retryTimer); entry.retryTimer = null; }
      entry.state = 'connected';
    }
    renderLanNetworkStatus();
    syncOverlayPartyState();
    if (!document.getElementById('lan-room-modal')?.classList.contains('hidden')) renderLanRoomModal();
  };
  dc.onclose = () => {
    if (entry) entry.state = 'closed';
    renderLanNetworkStatus();
    syncOverlayPartyState();
  };
  dc.onmessage = (ev) => {
    if (ev.data instanceof ArrayBuffer) {
      window.lanAPI?.sendPacket?.(new Uint8Array(ev.data));
    } else if (ev.data instanceof Blob) {
      ev.data.arrayBuffer().then((buf) => window.lanAPI?.sendPacket?.(new Uint8Array(buf))).catch(() => {});
    }
  };
}

function waitForIceGathering(pc, timeoutMs = 1500) {
  if (!pc || pc.iceGatheringState === 'complete') return Promise.resolve();
  return new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      pc.removeEventListener('icegatheringstatechange', onState);
      resolve();
    };
    const onState = () => {
      if (pc.iceGatheringState === 'complete') finish();
    };
    pc.addEventListener('icegatheringstatechange', onState);
    setTimeout(finish, timeoutMs);
  });
}

function createLanPeerConnection(peerId, isInitiator) {
  const prev = lanPeers.get(peerId);
  if (prev) {
    if (prev.retryTimer) clearTimeout(prev.retryTimer);
    try { prev.dc?.close(); } catch {}
    try { prev.pc?.close(); } catch {}
  }
  const pc = new RTCPeerConnection({
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' },
      { urls: 'stun:stun.relay.metered.ca:80' },
      {
        urls: 'turn:standard.relay.metered.ca:80',
        username: 'e8dd65b92f62185c5424234a',
        credential: 'uWdWNmkhvyqTWx0O',
      },
      {
        urls: 'turn:standard.relay.metered.ca:443?transport=tcp',
        username: 'e8dd65b92f62185c5424234a',
        credential: 'uWdWNmkhvyqTWx0O',
      },
    ],
  });
  const entry = { pc, dc: null, state: 'connecting', retryTimer: null };
  lanPeers.set(peerId, entry);

  pc.onconnectionstatechange = () => {
    if (pc.connectionState === 'failed' || pc.connectionState === 'disconnected') {
      entry.state = pc.connectionState;
      renderLanNetworkStatus();
      if (isInitiator && pc.connectionState === 'failed' && currentLanRoom) {
        setTimeout(() => {
          if (currentLanRoom && lanPeers.get(peerId) === entry) {
            createLanPeerConnection(peerId, true);
          }
        }, 1200);
      }
    }
  };

  if (isInitiator) {
    const dc = pc.createDataChannel('sroff-lan', { ordered: false, maxRetransmits: 0 });
    setupLanDataChannel(peerId, dc);
    pc.createOffer()
      .then((offer) => pc.setLocalDescription(offer))
      .then(() => waitForIceGathering(pc, 1600))
      .then(() => sendLanSignal(peerId, 'offer', pc.localDescription))
      .catch(() => {});
    entry.retryTimer = setTimeout(() => {
      if (currentLanRoom && lanPeers.get(peerId) === entry && entry.dc?.readyState !== 'open') {
        createLanPeerConnection(peerId, true);
      }
    }, 15000);
  } else {
    pc.ondatachannel = (ev) => {
      if (ev.channel) setupLanDataChannel(peerId, ev.channel);
    };
  }
  return entry;
}

async function syncLanTunnelWithRoom(room) {
  bindLanBridgeListeners();
  if (!room || !currentUser?.email) {
    teardownLanTunnel();
    return;
  }
  const myId = encodeAuthorIdFromEmail(currentUser.email);
  const members = Array.isArray(room.members) ? room.members : [];
  const me = members.find((m) => m.authorId === myId);
  const myIp = me?.virtualIp || '10.66.0.1';
  const otherPeers = members
    .filter((m) => m.authorId && m.authorId !== myId && m.virtualIp)
    .map((m) => ({ id: m.authorId, ip: m.virtualIp }));
  const tunKey = `${room.id}:${myIp}`;
  const peersKey = otherPeers.map((p) => `${p.id}=${p.ip}`).sort().join(',');

  if (activeBridgeKey !== tunKey) {
    activeBridgeKey = tunKey;
    lanTunError = '';
    const res = await window.lanAPI?.startTun?.({ myIp, peers: otherPeers });
    if (res?.ok) {
      lanTunActive = true;
    } else {
      lanTunActive = false;
      lanTunError = res?.error || 'Carte virtuelle non démarrée.';
      showToast(lanTunError, 'error');
    }
    renderLanNetworkStatus();
  } else if (lanTunActive) {
    window.lanAPI?.updatePeers?.(otherPeers);
  }
  void peersKey;

  const activeIds = new Set(members.map((m) => m.authorId));
  for (const [pId, pEntry] of lanPeers.entries()) {
    if (!activeIds.has(pId)) {
      try { pEntry.dc?.close(); } catch {}
      try { pEntry.pc?.close(); } catch {}
      lanPeers.delete(pId);
    }
  }

  // Full-mesh : le pair avec le plus petit authorId initie la connexion WebRTC
  for (const m of members) {
    if (m.authorId && m.authorId !== myId && myId < m.authorId && !lanPeers.has(m.authorId)) {
      createLanPeerConnection(m.authorId, true);
    }
  }

  const signals = Array.isArray(room.signals) ? room.signals : [];
  for (const sig of signals) {
    if (!sig?.id || sig.to !== myId || processedLanSignalIds.has(sig.id)) continue;
    processedLanSignalIds.add(sig.id);
    if (sig.type === 'offer') {
      const entry = createLanPeerConnection(sig.from, false);
      try {
        await entry.pc.setRemoteDescription(new RTCSessionDescription(sig.payload));
        const answer = await entry.pc.createAnswer();
        await entry.pc.setLocalDescription(answer);
        await waitForIceGathering(entry.pc, 1600);
        sendLanSignal(sig.from, 'answer', entry.pc.localDescription);
      } catch {}
    } else if (sig.type === 'answer') {
      const entry = lanPeers.get(sig.from);
      if (entry?.pc && entry.pc.signalingState === 'have-local-offer') {
        try { await entry.pc.setRemoteDescription(new RTCSessionDescription(sig.payload)); } catch {}
      }
    } else if (sig.type === 'ice') {
      const entry = lanPeers.get(sig.from);
      if (entry?.pc) {
        try { await entry.pc.addIceCandidate(new RTCIceCandidate(sig.payload)); } catch {}
      }
    }
  }
}

function renderLanNetworkStatus() {
  const pill = document.getElementById('lan-net-status');
  if (!pill) return;
  if (!currentLanRoom) {
    pill.textContent = 'Prêt à jouer';
    pill.classList.remove('is-live');
    return;
  }
  if (lanTunError && !lanTunActive) {
    pill.textContent = 'Autorisation requise';
    pill.classList.remove('is-live');
    return;
  }
  const connectedCount = Array.from(lanPeers.values()).filter((p) => p.dc?.readyState === 'open').length;
  const totalOthers = Math.max(0, (currentLanRoom.members || []).length - 1);
  if (lanTunActive && connectedCount > 0) {
    pill.textContent = `Connecté · ${connectedCount}/${totalOthers}`;
    pill.classList.add('is-live');
  } else if (lanTunActive) {
    pill.textContent = totalOthers === 0 ? 'Réseau prêt' : 'Connexion avec tes amis...';
    pill.classList.add('is-live');
  } else {
    pill.textContent = 'Démarrage du réseau...';
    pill.classList.remove('is-live');
  }
}

const overlayRecentChats = [];
function pushOverlayChatMessage(msg) {
  if (!msg || !msg.text) return;
  if (msg.id && overlayRecentChats.some((c) => c.id === msg.id)) return;
  overlayRecentChats.push({
    id: msg.id || `${Date.now()}_${Math.random()}`,
    friendAuthorId: msg.friendAuthorId || '',
    senderName: msg.senderName || 'Ami',
    text: String(msg.text).slice(0, 220),
    ts: Number(msg.ts || Date.now()),
    isMe: Boolean(msg.isMe),
  });
  if (overlayRecentChats.length > 15) {
    overlayRecentChats.splice(0, overlayRecentChats.length - 15);
  }
}

function syncOverlaySocialState() {
  if (!window.overlayAPI?.setSocial) return;
  const myId = currentUser?.email ? encodeAuthorIdFromEmail(currentUser.email) : '';
  const allFriends = (Array.isArray(liveFriendsList) ? liveFriendsList : [])
    .filter((f) => f && f.authorId)
    .map((f) => ({
      authorId: f.authorId || '',
      username: f.username || 'Ami',
      avatarDataUrl: f.avatarDataUrl || '',
      online: Boolean(f.online),
      gameTitle: f.online ? (f.gameTitle || (Array.isArray(f.playingGames) && f.playingGames[0]?.title) || '') : '',
    }))
    .sort((a, b) => {
      const rank = (x) => (x.gameTitle ? 2 : (x.online ? 1 : 0));
      return rank(b) - rank(a) || a.username.localeCompare(b.username);
    });
  const me = currentLanRoom?.members?.find((m) => m.authorId === (currentUser?.uid || myId));
  const connectedCount = Array.from(lanPeers.values()).filter((p) => p.dc?.readyState === 'open').length;
  window.overlayAPI.setSocial({
    friends: allFriends,
    chats: overlayRecentChats,
    activeChatFriendId: activeChatFriend?.authorId || allFriends[0]?.authorId || '',
    lanConnected: Boolean(currentLanRoom),
    lanIp: me?.virtualIp || '',
    lanPeersCount: connectedCount,
  }).catch(() => {});
}

window.overlayAPI?.onSendChat?.(async (payload) => {
  const friendAuthorId = String(payload?.friendAuthorId || '');
  const text = String(payload?.text || '').trim();
  if (!friendAuthorId || !text || !currentUser?.email) return;
  const myId = encodeAuthorIdFromEmail(currentUser.email);
  pushOverlayChatMessage({
    id: `ov_${Date.now()}`,
    friendAuthorId,
    senderName: currentUser.username || currentUser.email.split('@')[0],
    text,
    ts: Date.now(),
    isMe: true,
  });
  syncOverlaySocialState();
  try {
    await fetch('https://sroff-crack-renew.vercel.app/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'send',
        from: myId,
        to: friendAuthorId,
        senderName: currentUser.username || currentUser.email.split('@')[0],
        text,
      }),
    });
  } catch {}
});

function syncOverlayPartyState() {
  if (!window.overlayAPI?.setParty) return;
  if (!currentLanRoom) {
    window.overlayAPI.setParty({ roomName: '', roomCode: '', myAuthorId: '', members: [] }).catch(() => {});
    syncOverlaySocialState();
    return;
  }
  const myId = currentUser?.uid || '';
  const members = (Array.isArray(currentLanRoom.members) ? currentLanRoom.members : []).map((m) => {
    const peer = lanPeers.get(m.authorId);
    const connected = m.authorId === myId || peer?.dc?.readyState === 'open';
    const avatarDataUrl = m.avatarDataUrl
      || (m.authorId === myId
        ? (currentUser?.customAvatar || currentUser?.avatarDataUrl || currentUser?.photoURL || '')
        : (liveFriendsList.find((f) => f.authorId === m.authorId)?.avatarDataUrl || ''));
    return {
      authorId: m.authorId || '',
      username: m.username || 'Joueur',
      virtualIp: m.virtualIp || '10.66.0.1',
      connected,
      avatarDataUrl,
    };
  });
  window.overlayAPI.setParty({
    roomName: currentLanRoom.name || '',
    roomCode: currentLanRoom.code || '',
    myAuthorId: myId,
    members,
  }).catch(() => {});
  syncOverlaySocialState();
}

function applyLanRoomLiveState(room, invites) {
  currentLanRoom = room || null;
  currentLanInvites = Array.isArray(invites) ? invites : [];
  syncLanTunnelWithRoom(currentLanRoom).catch(() => {});
  syncOverlayPartyState();

  const badges = [document.getElementById('lan-room-badge'), document.getElementById('topbar-room-badge')].filter(Boolean);
  for (const badge of badges) {
    if (currentLanRoom) {
      badge.textContent = String((currentLanRoom.members || []).length);
      badge.classList.remove('hidden', 'has-invite');
    } else if (currentLanInvites.length > 0) {
      badge.textContent = String(currentLanInvites.length);
      badge.classList.remove('hidden');
      badge.classList.add('has-invite');
    } else {
      badge.classList.add('hidden');
      badge.classList.remove('has-invite');
    }
  }

  for (const inv of currentLanInvites) {
    const key = `${inv.roomId}::${inv.invitedAt}`;
    if (!notifiedLanInviteKeys.has(key)) {
      notifiedLanInviteKeys.add(key);
      if (hasLoadedFriendsOnce) {
        showToast(`${inv.fromName || 'Un ami'} t'invite dans sa Room LAN${inv.gameTitle ? ` (${inv.gameTitle})` : ''} !`, 'info', {
          actionLabel: 'Rejoindre',
          duration: 8000,
          onAction: () => joinLanRoom({ roomId: inv.roomId }),
        });
      }
    }
  }

  renderLanNetworkStatus();
  const modal = document.getElementById('lan-room-modal');
  if (modal && !modal.classList.contains('hidden')) {
    const activeEl = document.activeElement;
    const isTypingInModal = activeEl && modal.contains(activeEl) && ['INPUT', 'SELECT', 'TEXTAREA', 'DETAILS'].includes(activeEl.tagName);
    if (!isTypingInModal) {
      const peerStates = Array.from(lanPeers.entries()).map(([k, v]) => `${k}:${v.dc?.readyState || v.state}`).sort().join(',');
      const renderKey = JSON.stringify({
        roomId: currentLanRoom?.id || '',
        updatedAt: currentLanRoom?.updatedAt || 0,
        members: (currentLanRoom?.members || []).map((m) => `${m.authorId}:${m.ready}`),
        invites: currentLanInvites.map((i) => `${i.roomId}:${i.invitedAt}`),
        peerStates,
      });
      if (renderKey !== lastLanRenderKey) {
        lastLanRenderKey = renderKey;
        renderLanRoomModal();
      }
    }
  }
}

async function openLanRoomModal() {
  if (!currentUser?.email) {
    showToast('Connecte-toi d\'abord pour utiliser les Rooms LAN.', 'info');
    return;
  }
  const modal = document.getElementById('lan-room-modal');
  if (!modal) return;
  modal.classList.remove('hidden');
  modal.setAttribute('aria-hidden', 'false');
  renderLanNetworkStatus();
  renderLanRoomModal();
  try {
    const res = await fetch(`${SITE_API_BASE}/api/rooms?email=${encodeURIComponent(currentUser.email)}&t=${Date.now()}`, { cache: 'no-store' });
    const data = await res.json();
    if (res.ok && data?.ok) {
      applyLanRoomLiveState(data.room || null, Array.isArray(data.invites) ? data.invites : []);
    }
  } catch {}
  renderLanRoomModal();
}

function closeLanRoomModal() {
  const modal = document.getElementById('lan-room-modal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.setAttribute('aria-hidden', 'true');
}

function renderLanRoomModal() {
  const body = document.getElementById('lan-room-body');
  if (!body) return;
  const myId = encodeAuthorIdFromEmail(currentUser?.email || '');

  if (!currentLanRoom) {
    const invitesHtml = currentLanInvites.length > 0
      ? `
        <div class="lan-box">
          <strong>Invitations reçues (${currentLanInvites.length})</strong>
          ${currentLanInvites.map((inv) => `
            <div class="lan-invite-row">
              <div>
                <strong>${escapeHtml(inv.name || 'Room LAN')}</strong>
                <div class="muted" style="font-size:0.8rem">De ${escapeHtml(inv.fromName || 'Ami')}${inv.gameTitle ? ` • ${escapeHtml(inv.gameTitle)}` : ''}</div>
              </div>
              <div class="inline-row" style="gap:6px">
                <button class="btn btn-primary btn-xs lan-accept-inv" type="button" data-room-id="${escapeHtml(inv.roomId)}">Rejoindre</button>
                <button class="btn btn-subtle btn-xs lan-decline-inv" type="button" data-room-id="${escapeHtml(inv.roomId)}">Refuser</button>
              </div>
            </div>`).join('')}
        </div>`
      : '';

    body.innerHTML = `
      ${invitesHtml}
      <form id="lan-create-form" class="lan-box">
        <strong>Créer une Room LAN</strong>
        <div class="inline-row" style="gap:8px">
          <input id="lan-create-name" class="lan-input" type="text" maxlength="50" placeholder="Nom de la room (optionnel)" />
          <button id="lan-create-submit" class="btn btn-primary" type="submit" style="white-space:nowrap">Créer la Room</button>
        </div>
      </form>
      <form id="lan-join-form" class="lan-box">
        <strong>Rejoindre avec un code</strong>
        <div class="inline-row" style="gap:8px">
          <input id="lan-join-code" class="lan-input" type="text" maxlength="16" placeholder="Ex: SROFF-A7K2" />
          <button id="lan-join-submit" class="btn btn-subtle" type="submit">Rejoindre</button>
        </div>
      </form>`;
    return;
  }

  const room = currentLanRoom;
  const members = Array.isArray(room.members) ? room.members : [];
  const me = members.find((m) => m.authorId === myId);
  const isHost = room.hostAuthorId === myId;
  const memberIds = new Set(members.map((m) => m.authorId));
  const invitableFriends = liveFriendsList.filter((f) => f.authorId && !memberIds.has(f.authorId));
  const installedMatch = room.gameTitle
    ? Array.from(installedGamesMap.values()).find((g) => normalizeFolderMatch(g.title) === normalizeFolderMatch(room.gameTitle))
    : null;
  const port = Number(room.port || 25565);

  const copySvg = IconCopy;

  body.innerHTML = `
    <div class="lan-hero-card">
      <div>
        <div class="inline-row" style="align-items:center;gap:8px;flex-wrap:wrap">
          <strong style="font-size:1.05rem">${escapeHtml(room.name)}</strong>
          <button class="lan-ip-pill" type="button" data-copy-ip="${escapeHtml(room.code)}" title="Copier le code">${escapeHtml(room.code)} ${copySvg}</button>
          ${room.gameTitle ? `<span class="tag-chip">${escapeHtml(room.gameTitle)}</span>` : ''}
        </div>
        <div class="muted" style="font-size:0.78rem;margin-top:4px">
          Copie l'adresse d'un ami et colle-la dans <strong>Connexion directe / Rejoindre par IP</strong> dans ton jeu.
        </div>
      </div>
      <div class="inline-row" style="gap:6px">
        ${installedMatch ? `<button id="lan-launch-game-btn" class="btn btn-primary btn-xs" type="button" data-path="${escapeHtml(installedMatch.path)}" data-title="${escapeHtml(installedMatch.title)}">${IconPlay} Lancer</button>` : ''}
        <button id="lan-leave-btn" class="btn btn-danger btn-xs" type="button">Quitter</button>
      </div>
    </div>

    <div class="lan-two-cols">
      <div class="lan-box">
        <div class="lan-box-title">Joueurs (${members.length})</div>
        ${members.map((m) => {
          const peer = lanPeers.get(m.authorId);
          const p2pOk = m.authorId === myId || peer?.dc?.readyState === 'open';
          const vIp = m.virtualIp || '10.66.0.1';
          const mAvatar = m.avatarDataUrl
            || (m.authorId === myId
              ? (currentUser?.customAvatar || currentUser?.avatarDataUrl || currentUser?.photoURL || '')
              : (liveFriendsList.find((f) => f.authorId === m.authorId)?.avatarDataUrl || ''));
          return `
          <div class="lan-member-row">
            <div class="lan-member-left">
              ${mAvatar ? `<img class="lan-member-av" src="${escapeHtml(mAvatar)}" alt="" />` : '<div class="lan-member-av"></div>'}
              <div style="min-width:0">
                <div class="inline-row" style="align-items:center;gap:5px">
                  <strong style="font-size:0.86rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escapeHtml(m.username || 'Joueur')}</strong>
                  ${m.authorId === room.hostAuthorId ? '<span class="tag-chip" style="font-size:0.68rem;padding:1px 5px">Hôte</span>' : ''}
                </div>
                <div class="muted" style="font-size:0.73rem">${m.authorId === myId ? 'Toi' : (p2pOk ? 'Connecté' : 'Connexion...')}</div>
              </div>
            </div>
            <button class="lan-ip-pill" type="button" data-copy-ip="${escapeHtml(vIp)}" title="Copier l'IP">${escapeHtml(vIp)} ${copySvg}</button>
          </div>`;
        }).join('')}
      </div>

      <div class="lan-box">
        <div class="lan-box-title">Inviter des amis</div>
        ${invitableFriends.length === 0
          ? '<div class="muted" style="font-size:0.8rem">Aucun autre ami à inviter.</div>'
          : invitableFriends.slice(0, 10).map((f) => `
            <div class="lan-invite-row">
              <div class="lan-member-left">
                ${f.avatarDataUrl ? `<img class="lan-member-av" src="${escapeHtml(f.avatarDataUrl)}" alt="" />` : '<div class="lan-member-av"></div>'}
                <div style="min-width:0">
                  <strong style="font-size:0.85rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escapeHtml(f.username || 'Ami')}</strong>
                  <div class="muted" style="font-size:0.73rem">${f.online ? (f.gameTitle ? escapeHtml(f.gameTitle) : 'En ligne') : 'Hors ligne'}</div>
                </div>
              </div>
              <button class="btn btn-primary btn-xs lan-invite-friend" type="button" data-friend-id="${escapeHtml(f.authorId)}">Inviter</button>
            </div>`).join('')}
      </div>
    </div>`;
}

async function postLanRoomAction(payload) {
  if (!currentUser?.email) return null;
  const res = await fetch(`${SITE_API_BASE}/api/rooms`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: currentUser.email,
      username: currentUser.username || currentUser.displayName || currentUser.email.split('@')[0],
      avatarDataUrl: currentUser.customAvatar || currentUser.avatarDataUrl || currentUser.photoURL || '',
      ...payload,
    }),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data?.ok) {
    throw new Error(data?.error || 'Erreur Room LAN.');
  }
  if ('room' in data) applyLanRoomLiveState(data.room, currentLanInvites);
  renderLanRoomModal();
  return data;
}

async function joinLanRoom({ roomId = '', code = '' }) {
  try {
    await postLanRoomAction({ action: 'join', roomId, code });
    currentLanInvites = currentLanInvites.filter((i) => i.roomId !== roomId);
    openLanRoomModal();
    showToast('Room rejointe ! Connexion avec tes amis en cours...', 'success');
  } catch (err) {
    showToast(err.message || 'Impossible de rejoindre la room.', 'error');
  }
}

document.getElementById('lan-room-open-btn')?.addEventListener('click', () => openLanRoomModal());
window.addEventListener('beforeunload', () => {
  if (currentUser?.email && currentLanRoom) {
    try {
      fetch(`${SITE_API_BASE}/api/rooms`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        keepalive: true,
        body: JSON.stringify({ email: currentUser.email, action: 'leave' }),
      });
    } catch {}
  }
  teardownLanTunnel();
});

document.getElementById('topbar-room-btn')?.addEventListener('click', () => openLanRoomModal());
document.getElementById('lan-room-close')?.addEventListener('click', () => closeLanRoomModal());
document.getElementById('lan-room-backdrop')?.addEventListener('click', () => closeLanRoomModal());

document.getElementById('lan-room-modal')?.addEventListener('click', async (e) => {
  const copyBtn = e.target.closest('[data-copy-ip]');
  if (copyBtn) {
    const val = copyBtn.dataset.copyIp || '';
    try {
      await navigator.clipboard.writeText(val);
      showToast(`Copié : ${val}`, 'success');
    } catch {}
    return;
  }
  const accBtn = e.target.closest('.lan-accept-inv');
  if (accBtn) {
    accBtn.disabled = true;
    await joinLanRoom({ roomId: accBtn.dataset.roomId });
    return;
  }
  const decBtn = e.target.closest('.lan-decline-inv');
  if (decBtn) {
    const rId = decBtn.dataset.roomId;
    await postLanRoomAction({ action: 'decline', roomId: rId }).catch(() => {});
    currentLanInvites = currentLanInvites.filter((i) => i.roomId !== rId);
    applyLanRoomLiveState(currentLanRoom, currentLanInvites);
    renderLanRoomModal();
    return;
  }
  const invFriendBtn = e.target.closest('.lan-invite-friend');
  if (invFriendBtn) {
    invFriendBtn.disabled = true;
    invFriendBtn.textContent = 'Envoyé ✓';
    try {
      await postLanRoomAction({ action: 'invite', friendAuthorId: invFriendBtn.dataset.friendId });
      showToast('Invitation LAN envoyée !', 'success');
    } catch (err) {
      invFriendBtn.disabled = false;
      invFriendBtn.textContent = 'Inviter';
      showToast(err.message || 'Erreur lors de l\'invitation.', 'error');
    }
    return;
  }
  const leaveBtn = e.target.closest('#lan-leave-btn');
  if (leaveBtn) {
    if (leaveBtn.disabled) return;
    leaveBtn.disabled = true;
    leaveBtn.textContent = 'Fermeture...';
    try {
      await postLanRoomAction({ action: 'leave' }).catch((err) => showToast(err.message, 'error'));
      teardownLanTunnel();
      showToast('Tu as quitté la Room LAN.', 'info');
    } finally {
      leaveBtn.disabled = false;
      leaveBtn.textContent = 'Quitter';
    }
    return;
  }
  const launchGameBtn = e.target.closest('#lan-launch-game-btn');
  if (launchGameBtn) {
    const res = await window.playtimeAPI?.launchGame?.({
      gamePath: launchGameBtn.dataset.path,
      gameTitle: launchGameBtn.dataset.title,
    });
    if (!res?.ok) showToast(res?.error || 'Impossible de lancer le jeu.', 'error');
  }
});

document.getElementById('lan-room-body')?.addEventListener('submit', async (e) => {
  if (e.target.id === 'lan-create-form') {
    e.preventDefault();
    const btn = document.getElementById('lan-create-submit');
    const nameVal = document.getElementById('lan-create-name')?.value || '';
    const isLin = Boolean(window.platformAPI?.isLinux || /linux/i.test(navigator.platform || '') || /linux/i.test(navigator.userAgent || ''));
    if (btn) {
      btn.disabled = true;
      btn.textContent = isLin ? 'Autorisation système...' : 'Autorisation Windows...';
    }
    try {
      const tunRes = await window.lanAPI?.startTun?.({ myIp: '10.66.0.1', peers: [] });
      if (!tunRes?.ok) {
        const msg = isLin
          ? (tunRes?.error || 'Valide la fenêtre d\'autorisation root (pkexec) pour activer le mode multijoueur.')
          : 'Clique sur « Oui » dans la fenêtre Windows pour activer le mode multijoueur.';
        showToast(msg, 'error');
        return;
      }
      lanTunActive = true;
      if (btn) btn.textContent = 'Création...';
      await postLanRoomAction({
        action: 'create',
        name: nameVal,
        gameTitle: '',
        port: 25565,
      });
      showToast('Room LAN créée ! Invite tes amis.', 'success');
    } catch (err) {
      showToast(err.message || 'Impossible de créer la room.', 'error');
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = 'Créer la Room';
      }
    }
  } else if (e.target.id === 'lan-join-form') {
    e.preventDefault();
    const code = document.getElementById('lan-join-code')?.value?.trim() || '';
    if (!code) return;
    await joinLanRoom({ code });
  }
});

setTimeout(() => {
  sendPresenceHeartbeat().then(fetchLivePresence);
}, 1200);
setInterval(() => { sendPresenceHeartbeat(); }, 15000);
setInterval(() => { fetchLivePresence(); }, 30000);
setInterval(() => { runLiveSyncTick(); }, 1000);

// ==================== KONAMI CODE EASTER EGG ====================
const KONAMI_SEQ = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a'];
const KONAMI_SOUNDS = ['../sound/1.mp3', '../sound/2.mp3', '../sound/3.mp3', '../sound/4.mp3', '../sound/5.mp3'];
let konamiPos = 0;
let nudgeTimer = null;

function nudgePage(key) {
  const frame = document.querySelector('.app-frame');
  if (!frame) return;
  let tx = 0;
  let ty = 0;
  let sc = 1;
  if (key === 'arrowup') ty = -9;
  else if (key === 'arrowdown') ty = 9;
  else if (key === 'arrowleft') tx = -11;
  else if (key === 'arrowright') tx = 11;
  else if (key === 'b' || key === 'a') sc = 1.012;
  else return;

  clearTimeout(nudgeTimer);
  frame.style.transform = `translate(${tx}px, ${ty}px) scale(${sc})`;
  nudgeTimer = setTimeout(() => {
    frame.style.transform = '';
  }, 115);
}

// Pré-rendu des sprites hors-écran pour 60 FPS constants sans lag
let explosionSpritesCache = null;
function getExplosionSprites() {
  if (explosionSpritesCache) return explosionSpritesCache;
  const fireColors = ['#ffffff', '#fff3a1', '#ffbe0b', '#ff6d00', '#ff2a00', '#ff0055'];
  const fire = fireColors.map((color) => {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const g = c.getContext('2d');
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.35, color);
    grad.addColorStop(1, 'rgba(255,60,0,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    return c;
  });

  const smoke = document.createElement('canvas');
  smoke.width = 64;
  smoke.height = 64;
  const sg = smoke.getContext('2d');
  const sGrad = sg.createRadialGradient(32, 32, 4, 32, 32, 32);
  sGrad.addColorStop(0, 'rgba(30,30,40,0.85)');
  sGrad.addColorStop(0.6, 'rgba(30,30,40,0.4)');
  sGrad.addColorStop(1, 'rgba(30,30,40,0)');
  sg.fillStyle = sGrad;
  sg.fillRect(0, 0, 64, 64);

  const emojiList = ['💥', '🔥', '⚡', '💯', '💀', '🤯'];
  const emojis = emojiList.map((ch) => {
    const c = document.createElement('canvas');
    c.width = 48;
    c.height = 48;
    const eg = c.getContext('2d');
    eg.font = '34px "Segoe UI Emoji", sans-serif';
    eg.textAlign = 'center';
    eg.textBaseline = 'middle';
    eg.fillText(ch, 24, 26);
    return c;
  });

  explosionSpritesCache = { fire, smoke, emojis, fireColors };
  return explosionSpritesCache;
}

function triggerGlitterExplosion() {
  const soundPath = KONAMI_SOUNDS[Math.floor(Math.random() * KONAMI_SOUNDS.length)];
  try {
    const audio = new Audio(soundPath);
    audio.volume = 1;
    audio.play().catch(() => {});
  } catch {}

  // Transition 2016 pure GPU (transform uniquement, zéro CSS filter sur le DOM)
  const frame = document.querySelector('.app-frame');
  if (frame) {
    frame.style.transformOrigin = 'center center';
    frame.style.willChange = 'transform';
    const anim = frame.animate(
      [
        { transform: 'translate3d(0,0,0) scale(1) rotate(0deg)', offset: 0 },
        { transform: 'translate3d(0,0,0) scale(0.32) rotate(360deg)', offset: 0.2 },
        { transform: 'translate3d(0,0,0) scale(1.38) rotate(720deg)', offset: 0.34 },
        { transform: 'translate3d(-18px,14px,0) scale(1.22) rotate(725deg)', offset: 0.4 },
        { transform: 'translate3d(16px,-14px,0) scale(1.16) rotate(715deg)', offset: 0.46 },
        { transform: 'translate3d(-12px,-10px,0) scale(0.55) rotate(900deg)', offset: 0.56 },
        { transform: 'translate3d(14px,12px,0) scale(1.24) rotate(1080deg)', offset: 0.68 },
        { transform: 'translate3d(-10px,8px,0) scale(1.06) rotate(1083deg)', offset: 0.77 },
        { transform: 'translate3d(6px,-6px,0) scale(0.96) rotate(1078deg)', offset: 0.87 },
        { transform: 'translate3d(0,0,0) scale(1) rotate(1080deg)', offset: 1 },
      ],
      { duration: 1750, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    );
    anim.onfinish = () => {
      frame.style.willChange = '';
    };
  }

  // Flash GPU léger (opacity uniquement, pas de mix-blend-mode)
  const flash = document.createElement('div');
  flash.style.cssText =
    'position:fixed;inset:0;z-index:9998;pointer-events:none;opacity:0;will-change:opacity;' +
    'background:radial-gradient(circle, rgba(255,255,255,0.92) 0%, rgba(255,140,0,0.55) 55%, rgba(255,0,60,0) 85%);';
  document.body.appendChild(flash);

  function pulseFlash(duration = 280) {
    flash.animate([{ opacity: 0.85 }, { opacity: 0 }], { duration, easing: 'ease-out', fill: 'forwards' });
  }

  // Texte Impact 2016 pure GPU (1/10 Transition Cochon, 9/10 Mega Explosion)
  const banner = document.createElement('div');
  banner.textContent = Math.random() < 0.1 ? '🐷 TRANSITION COCHON 🐷' : '💥 MEGA EXPLOSION 💥';
  banner.style.cssText =
    'position:fixed;top:50%;left:50%;z-index:10000;pointer-events:none;will-change:transform,opacity;' +
    'font-family:Impact,"Arial Black",sans-serif;font-weight:900;font-size:clamp(2.2rem,5.5vw,4.2rem);' +
    'letter-spacing:0.06em;white-space:nowrap;color:#fff;text-transform:uppercase;' +
    '-webkit-text-stroke:3px #000;text-shadow:5px 5px 0 #000;';
  document.body.appendChild(banner);
  banner.animate(
    [
      { transform: 'translate3d(-50%,-50%,0) scale(0.08) rotate(-540deg)', opacity: 0, offset: 0 },
      { transform: 'translate3d(-50%,-50%,0) scale(1.4) rotate(10deg)', opacity: 1, offset: 0.25 },
      { transform: 'translate3d(-47%,-53%,0) scale(1.15) rotate(-8deg)', opacity: 1, offset: 0.36 },
      { transform: 'translate3d(-53%,-48%,0) scale(1.26) rotate(7deg)', opacity: 1, offset: 0.46 },
      { transform: 'translate3d(-50%,-50%,0) scale(0.62) rotate(-360deg)', opacity: 1, offset: 0.62 },
      { transform: 'translate3d(-50%,-50%,0) scale(1.3) rotate(0deg)', opacity: 1, offset: 0.76 },
      { transform: 'translate3d(-50%,-50%,0) scale(2.4) rotate(20deg)', opacity: 0, offset: 1 },
    ],
    { duration: 1800, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'forwards' },
  );
  setTimeout(() => {
    banner.remove();
    flash.remove();
  }, 1900);

  // Canvas demi-résolution upscalé par le GPU pour des explosions fluides à 60 FPS
  const scale = 0.6;
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(320, Math.round(window.innerWidth * scale));
  canvas.height = Math.max(200, Math.round(window.innerHeight * scale));
  canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;z-index:9999;pointer-events:none;';
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d', { alpha: true });
  const sprites = getExplosionSprites();
  const smokeList = [];
  const fireList = [];
  const sparkList = [];
  const emojiList = [];
  const shockwaves = [];

  function spawnExplosion(cx, cy, power = 1) {
    pulseFlash(260);
    const sx = cx * scale;
    const sy = cy * scale;
    const sp = power * scale;

    shockwaves.push(
      { x: sx, y: sy, r: 8, vr: 26 * sp, lw: 12 * sp, color: '#ffffff', alpha: 1 },
      { x: sx, y: sy, r: 4, vr: 18 * sp, lw: 18 * sp, color: '#ff7b00', alpha: 0.9 },
    );

    const smokeCount = Math.round(10 * power);
    for (let i = 0; i < smokeCount; i += 1) {
      const a = Math.random() * Math.PI * 2;
      const v = (1.5 + Math.random() * 6.5) * sp;
      smokeList.push({
        x: sx,
        y: sy,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - 0.8 * scale,
        size: (36 + Math.random() * 44) * sp,
        grow: 1.6 * sp,
        alpha: 0.6,
        decay: 0.016 + Math.random() * 0.01,
      });
    }

    const fireCount = Math.round(18 * power);
    for (let i = 0; i < fireCount; i += 1) {
      const a = Math.random() * Math.PI * 2;
      const v = (2 + Math.random() * 11) * sp;
      fireList.push({
        x: sx,
        y: sy,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        size: (38 + Math.random() * 54) * sp,
        grow: 2.2 * sp,
        sprite: sprites.fire[(Math.random() * sprites.fire.length) | 0],
        alpha: 1,
        decay: 0.032 + Math.random() * 0.02,
      });
    }

    const sparkCount = Math.round(38 * power);
    for (let i = 0; i < sparkCount; i += 1) {
      const a = Math.random() * Math.PI * 2;
      const v = (8 + Math.random() * 22) * sp;
      sparkList.push({
        x: sx,
        y: sy,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        lw: (2.2 + Math.random() * 2.5) * scale,
        color: sprites.fireColors[(Math.random() * sprites.fireColors.length) | 0],
        alpha: 1,
        decay: 0.022 + Math.random() * 0.018,
      });
    }

    const emojiCount = Math.round(8 * power);
    for (let i = 0; i < emojiCount; i += 1) {
      const a = Math.random() * Math.PI * 2;
      const v = (5 + Math.random() * 15) * sp;
      emojiList.push({
        x: sx,
        y: sy,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - 3 * scale,
        size: (28 + Math.random() * 22) * scale,
        sprite: sprites.emojis[(Math.random() * sprites.emojis.length) | 0],
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.45,
        alpha: 1,
        decay: 0.016 + Math.random() * 0.01,
      });
    }
  }

  const w = window.innerWidth;
  const h = window.innerHeight;
  setTimeout(() => spawnExplosion(w * 0.5, h * 0.5, 1.3), 320);
  setTimeout(() => spawnExplosion(w * 0.24, h * 0.34, 0.85), 700);
  setTimeout(() => spawnExplosion(w * 0.76, h * 0.66, 0.85), 950);
  setTimeout(() => spawnExplosion(w * 0.5, h * 0.5, 1.1), 1150);

  let frameCount = 0;
  function tick() {
    frameCount += 1;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 1. Fumée (source-over)
    ctx.globalCompositeOperation = 'source-over';
    for (let i = smokeList.length - 1; i >= 0; i -= 1) {
      const p = smokeList[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.92;
      p.vy *= 0.92;
      p.size += p.grow;
      p.alpha -= p.decay;
      if (p.alpha <= 0) {
        smokeList[i] = smokeList[smokeList.length - 1];
        smokeList.pop();
        continue;
      }
      ctx.globalAlpha = p.alpha;
      const half = p.size * 0.5;
      ctx.drawImage(sprites.smoke, p.x - half, p.y - half, p.size, p.size);
    }

    // 2. Feu + Ondes de choc + Étincelles (un seul switch vers 'lighter', zéro shadowBlur)
    ctx.globalCompositeOperation = 'lighter';
    for (let i = fireList.length - 1; i >= 0; i -= 1) {
      const p = fireList[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.91;
      p.vy *= 0.91;
      p.size += p.grow;
      p.alpha -= p.decay;
      if (p.alpha <= 0) {
        fireList[i] = fireList[fireList.length - 1];
        fireList.pop();
        continue;
      }
      ctx.globalAlpha = p.alpha;
      const half = p.size * 0.5;
      ctx.drawImage(p.sprite, p.x - half, p.y - half, p.size, p.size);
    }

    for (let i = shockwaves.length - 1; i >= 0; i -= 1) {
      const s = shockwaves[i];
      s.r += s.vr;
      s.vr *= 0.93;
      s.lw *= 0.93;
      s.alpha -= 0.05;
      if (s.alpha <= 0) {
        shockwaves[i] = shockwaves[shockwaves.length - 1];
        shockwaves.pop();
        continue;
      }
      ctx.globalAlpha = s.alpha;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.lw > 1 ? s.lw : 1;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.lineCap = 'round';
    for (let i = sparkList.length - 1; i >= 0; i -= 1) {
      const p = sparkList[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.94;
      p.vy = p.vy * 0.94 + 0.25 * scale;
      p.alpha -= p.decay;
      if (p.alpha <= 0) {
        sparkList[i] = sparkList[sparkList.length - 1];
        sparkList.pop();
        continue;
      }
      ctx.globalAlpha = p.alpha;
      ctx.strokeStyle = p.color;
      ctx.lineWidth = p.lw;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - p.vx * 2, p.y - p.vy * 2);
      ctx.stroke();
    }

    // 3. Emojis pré-rendus (source-over)
    ctx.globalCompositeOperation = 'source-over';
    for (let i = emojiList.length - 1; i >= 0; i -= 1) {
      const p = emojiList[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.97;
      p.vy += 0.24 * scale;
      p.rot += p.vrot;
      p.alpha -= p.decay;
      if (p.alpha <= 0) {
        emojiList[i] = emojiList[emojiList.length - 1];
        emojiList.pop();
        continue;
      }
      ctx.globalAlpha = p.alpha;
      const cos = Math.cos(p.rot);
      const sin = Math.sin(p.rot);
      ctx.setTransform(cos, sin, -sin, cos, p.x, p.y);
      const half = p.size * 0.5;
      ctx.drawImage(p.sprite, -half, -half, p.size, p.size);
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;

    const hasAlive =
      frameCount < 85 ||
      smokeList.length > 0 ||
      fireList.length > 0 ||
      sparkList.length > 0 ||
      emojiList.length > 0 ||
      shockwaves.length > 0;

    if (hasAlive && frameCount < 200) {
      requestAnimationFrame(tick);
    } else {
      canvas.remove();
    }
  }
  requestAnimationFrame(tick);
}

document.addEventListener('keydown', (e) => {
  if (mediaModal && !mediaModal.classList.contains('hidden')) return;
  const tag = (e.target?.tagName || '').toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
  const key = String(e.key || '').toLowerCase();
  nudgePage(key);
  if (key === KONAMI_SEQ[konamiPos]) {
    konamiPos += 1;
    if (konamiPos === KONAMI_SEQ.length) {
      konamiPos = 0;
      triggerGlitterExplosion();
    }
  } else {
    konamiPos = key === KONAMI_SEQ[0] ? 1 : 0;
  }
});

// ==================== AUTO-UPDATER UI ====================
const updateModal = document.getElementById('update-modal');
const updateBackdrop = document.getElementById('update-backdrop');
const updateLaterBtn = document.getElementById('update-later-btn');
const updateInstallBtn = document.getElementById('update-install-btn');
const updateProgressWrap = document.getElementById('update-progress-wrap');
const updateProgressFill = document.getElementById('update-progress-fill');
const updateProgressText = document.getElementById('update-progress-text');
const checkUpdateBtn = document.getElementById('check-update-btn');
const appVersionLabel = document.getElementById('app-version-label');
const appUpdateStatus = document.getElementById('app-update-status');

let pendingUpdateInfo = null;
let isInstallingUpdate = false;

function closeUpdateModal() {
  if (isInstallingUpdate || pendingUpdateInfo?.mandatory) return;
  updateModal?.classList.add('hidden');
}

updateBackdrop?.addEventListener('click', closeUpdateModal);
updateLaterBtn?.addEventListener('click', closeUpdateModal);

window.updaterAPI?.onProgress?.((p) => {
  if (!updateProgressWrap) return;
  updateProgressWrap.classList.remove('hidden');
  const pct = Math.min(100, Math.max(0, Number(p?.percent || 0)));
  if (updateProgressFill) updateProgressFill.style.width = `${pct}%`;
  if (updateProgressText) updateProgressText.textContent = p?.status || `${pct}%`;
});

async function getRunningSessionWarningText() {
  try {
    const r = await window.playtimeAPI?.getRunning?.();
    const sessions = Array.isArray(r?.sessions) ? r.sessions : [];
    if (sessions.length > 0) {
      const names = sessions.map((s) => s.title || s.key).filter(Boolean).join(', ');
      return `⚠️ Jeu en cours (${names}) : installer la mise à jour va fermer l'application. Pensez à bien sauvegarder et quitter votre jeu avant !`;
    }
  } catch {}
  if (runningGamesSet.size > 0) {
    return '⚠️ Une session de jeu est en cours : installer la mise à jour va fermer l\'application. Pensez à bien sauvegarder et quitter votre jeu avant !';
  }
  return '';
}

async function openUpdateModal(info) {
  pendingUpdateInfo = info;
  if (!updateModal) return;
  document.getElementById('update-modal-title').textContent = `sroff-crack v${info.latestVersion}`;
  document.getElementById('update-version-badge').textContent = `v${info.currentVersion} → v${info.latestVersion}`;
  document.getElementById('update-release-notes').textContent =
    info.releaseNotes || 'Améliorations générales et corrections de bugs.';
  const warnEl = document.getElementById('update-running-warning');
  if (warnEl) {
    const warnMsg = await getRunningSessionWarningText();
    warnEl.textContent = warnMsg;
    warnEl.classList.toggle('hidden', !warnMsg);
  }
  updateProgressWrap?.classList.add('hidden');
  if (updateProgressFill) updateProgressFill.style.width = '0%';
  if (updateLaterBtn) updateLaterBtn.classList.toggle('hidden', Boolean(info.mandatory));
  if (updateInstallBtn) {
    updateInstallBtn.disabled = false;
    updateInstallBtn.textContent = info.downloadUrl ? 'Installer et redémarrer' : 'Téléchargement non configuré';
    updateInstallBtn.disabled = !info.downloadUrl;
  }
  updateModal.classList.remove('hidden');
}

async function checkAppUpdates(silent = true) {
  if (!window.updaterAPI?.checkForUpdates) return;
  const settingsWarnEl = document.getElementById('settings-update-running-warn');
  if (!silent) {
    const warnMsg = await getRunningSessionWarningText();
    if (settingsWarnEl) {
      settingsWarnEl.textContent = warnMsg;
      settingsWarnEl.classList.toggle('hidden', !warnMsg);
    }
    if (warnMsg) showToast(warnMsg, 'error', { duration: 7000 });
  } else if (settingsWarnEl) {
    settingsWarnEl.classList.add('hidden');
  }
  if (checkUpdateBtn) {
    checkUpdateBtn.disabled = true;
    checkUpdateBtn.textContent = 'Vérification...';
  }
  try {
    const res = await window.updaterAPI.checkForUpdates();
    if (res?.currentVersion && appVersionLabel) {
      appVersionLabel.textContent = `v${res.currentVersion}`;
    }
    if (!res?.ok) {
      if (!silent) showToast(res?.error || 'Impossible de vérifier les mises à jour.', 'error');
      return;
    }
    if (res.updateAvailable) {
      if (appUpdateStatus) {
        appUpdateStatus.innerHTML = `Version installée : <strong>v${escapeHtml(res.currentVersion)}</strong> — Nouvelle version <strong>v${escapeHtml(res.latestVersion)}</strong> disponible !`;
      }
      openUpdateModal(res);
    } else if (!silent) {
      if (appUpdateStatus) {
        appUpdateStatus.innerHTML = `Version installée : <strong>v${escapeHtml(res.currentVersion)}</strong> — Vous êtes à jour.`;
      }
      showToast(`Vous utilisez déjà la dernière version (v${res.currentVersion}).`, 'success');
    }
  } catch {
    if (!silent) showToast('Erreur réseau lors de la vérification des mises à jour.', 'error');
  } finally {
    if (checkUpdateBtn) {
      checkUpdateBtn.disabled = false;
      checkUpdateBtn.textContent = 'Vérifier les mises à jour';
    }
  }
}

updateInstallBtn?.addEventListener('click', async () => {
  if (!pendingUpdateInfo?.downloadUrl || isInstallingUpdate) return;
  isInstallingUpdate = true;
  updateInstallBtn.disabled = true;
  updateInstallBtn.textContent = 'Téléchargement...';
  if (updateLaterBtn) updateLaterBtn.disabled = true;
  updateProgressWrap?.classList.remove('hidden');

  try {
    const res = await window.updaterAPI.downloadAndInstall(pendingUpdateInfo.downloadUrl);
    if (!res?.ok) {
      isInstallingUpdate = false;
      updateInstallBtn.disabled = false;
      updateInstallBtn.textContent = 'Réessayer';
      if (updateLaterBtn) updateLaterBtn.disabled = false;
      showToast(res?.error || 'Échec de la mise à jour.', 'error');
    } else if (res.openedExternal) {
      isInstallingUpdate = false;
      updateInstallBtn.disabled = false;
      updateInstallBtn.textContent = 'Installer et redémarrer';
      if (updateLaterBtn) updateLaterBtn.disabled = false;
      showToast('Page de mise à jour ouverte dans le navigateur.', 'info');
    }
  } catch {
    isInstallingUpdate = false;
    updateInstallBtn.disabled = false;
    updateInstallBtn.textContent = 'Réessayer';
    if (updateLaterBtn) updateLaterBtn.disabled = false;
    showToast('Erreur pendant l\'installation de la mise à jour.', 'error');
  }
});

checkUpdateBtn?.addEventListener('click', () => checkAppUpdates(false));

window.updaterAPI?.getVersion?.().then((res) => {
  if (res?.ok && appVersionLabel) appVersionLabel.textContent = `v${res.version}`;
});

// ==================== WINDOWS DEFENDER EXCLUSION ====================
const defenderExclusionBtn = document.getElementById('settings-defender-exclusion-btn');
const defenderExclusionStatus = document.getElementById('defender-exclusion-status');

function refreshDefenderExclusionUI(statusData) {
  const configured = Boolean(statusData?.configured);
  const paths = Array.isArray(statusData?.paths) ? statusData.paths.filter(Boolean) : [];
  if (defenderExclusionStatus) {
    if (statusData?.supported === false) {
      defenderExclusionStatus.textContent = 'Disponible uniquement sous Windows.';
    } else if (configured) {
      const label = paths.length > 0 ? paths.join(', ') : 'sroff-crack-game';
      defenderExclusionStatus.innerHTML = `<span class="inline-ico">${IconCheck}</span> Exclusion configurée : ${escapeHtml(label)}`;
    } else {
      defenderExclusionStatus.textContent = 'Non configurée — recommandé pour éviter les blocages antivirus';
    }
  }
  if (defenderExclusionBtn) {
    if (statusData?.supported === false) {
      defenderExclusionBtn.disabled = true;
    } else {
      defenderExclusionBtn.innerHTML = configured
        ? `${IconShield} Mettre à jour l'exclusion`
        : `${IconShield} Ajouter l'exclusion`;
    }
  }
}

window.defenderAPI?.getStatus?.().then((res) => {
  if (res?.ok) refreshDefenderExclusionUI(res);
});

defenderExclusionBtn?.addEventListener('click', async () => {
  if (!window.defenderAPI?.addExclusion) return;
  const prevHtml = defenderExclusionBtn.innerHTML;
  defenderExclusionBtn.disabled = true;
  defenderExclusionBtn.innerHTML = `${IconLoader} Configuration...`;
  let didConfigure = false;
  try {
    const res = await window.defenderAPI.addExclusion();
    if (res?.ok) {
      didConfigure = true;
      refreshDefenderExclusionUI({ supported: true, configured: true, paths: res.paths || [] });
      const pathsLabel = Array.isArray(res.paths) && res.paths.length > 0
        ? res.paths.join(', ')
        : 'sroff-crack-game';
      showToast(`Exclusion Windows Defender ajoutée : ${pathsLabel}`, 'success');
    } else if (res?.cancelled) {
      showToast('Autorisation administrateur annulée.', 'info');
    } else {
      showToast(res?.error || 'Impossible d\'ajouter l\'exclusion Windows Defender.', 'error');
    }
  } catch {
    showToast('Erreur lors de la configuration de Windows Defender.', 'error');
  } finally {
    defenderExclusionBtn.disabled = false;
    if (!didConfigure) defenderExclusionBtn.innerHTML = prevHtml;
  }
});

updateAuthUI();
boot();
setTimeout(() => checkAppUpdates(true), 2500);

// ==================== PROFILE & STATS ====================
function getSortedPlaytimeEntries() {
  return Object.entries(playtimeCache || {})
    .map(([key, v]) => {
      if (!v || typeof v !== 'object') return null;
      const cat = findCatalogMatchForLocal(v.title || key) || findCatalogMatchForLocal(key);
      const inst = installedGamesMap.get(key) || null;
      return {
        key,
        title: cat?.title || v.title || key,
        seconds: Math.max(0, Number(v.seconds) || 0),
        lastPlayedAt: v.lastPlayedAt || null,
        image: v.image || cat?.image || inst?.image || '',
        installedPath: inst?.path || '',
      };
    })
    .filter((x) => x && (x.seconds > 0 || x.lastPlayedAt));
}

async function resolveProfileGameImage(entry) {
  if (!entry?.title) return '';
  try {
    const sRes = await fetch(`https://store.steampowered.com/api/storesearch/?term=${encodeURIComponent(entry.title)}&l=french&cc=FR`);
    if (!sRes.ok) return '';
    const sData = await sRes.json();
    const item = sData?.items?.[0];
    if (!item?.id) return '';
    let imgUrl = item.tiny_image || '';
    try {
      const sdbRes = await fetch(`https://api.steamcmd.net/v1/info/${item.id}`);
      if (sdbRes.ok) {
        const sdbData = await sdbRes.json();
        const h = sdbData?.data?.[String(item.id)]?.common?.header_image;
        const rel = h?.french || h?.english || (h && typeof h === 'object' ? Object.values(h)[0] : '');
        if (typeof rel === 'string' && rel.trim()) {
          imgUrl = `https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/${item.id}/${rel.trim()}`;
        }
      }
    } catch {}
    if (!imgUrl) {
      imgUrl = `https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/${item.id}/header.jpg`;
    }
    if (imgUrl && playtimeCache[entry.key]) {
      playtimeCache[entry.key].image = imgUrl;
    }
    return imgUrl;
  } catch {
    return '';
  }
}

let viewingPublicProfile = null;

async function openPublicUserProfile(userObj) {
  if (!userObj) return;
  const myId = getPresenceClientId();
  const isMe = (userObj.id && userObj.id === myId) ||
    (currentUser?.email && userObj.authorId && btoa(unescape(encodeURIComponent(currentUser.email.trim().toLowerCase()))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') === userObj.authorId);
  if (isMe) {
    viewingPublicProfile = null;
    switchView('profile');
    return;
  }
  viewingPublicProfile = userObj;
  switchView('profile');
}

function renderProfileEntries(displayName, avatarSrc, subText, authorId, email, entries, installedCount) {
  const avatarEl = document.getElementById('profile-avatar');
  const nameEl = document.getElementById('profile-name');
  const subEl = document.getElementById('profile-sub');
  if (avatarEl) {
    avatarEl.innerHTML = avatarSrc
      ? `<img src="${escapeHtml(avatarSrc)}" alt="" />`
      : escapeHtml((displayName || 'J').slice(0, 2).toUpperCase());
  }
  const totalSec = entries.reduce((acc, e) => acc + (Number(e.seconds) || 0), 0);
  if (nameEl) nameEl.textContent = displayName;
  const profileBadgesEl = document.getElementById('profile-badges');
  if (profileBadgesEl) {
    const badges = getBadgesForAccount(email, authorId, totalSec);
    if (badges.length > 0) {
      profileBadgesEl.innerHTML = renderDiscordBadgesHtml(badges, { showLabel: true });
      profileBadgesEl.classList.remove('hidden');
    } else {
      profileBadgesEl.innerHTML = '';
      profileBadgesEl.classList.add('hidden');
    }
  }
  if (subEl) subEl.textContent = subText;

  const byTime = [...entries].sort((a, b) => (Number(b.seconds) || 0) - (Number(a.seconds) || 0));
  const byRecent = [...entries]
    .filter((e) => e.lastPlayedAt)
    .sort((a, b) => (Date.parse(b.lastPlayedAt) || 0) - (Date.parse(a.lastPlayedAt) || 0));

  document.getElementById('stat-total-time').textContent = totalSec > 0 ? formatPlaytime(totalSec) : '0h';
  document.getElementById('stat-games-played').textContent = String(byTime.filter((e) => (Number(e.seconds) || 0) > 0).length);
  document.getElementById('stat-games-installed').textContent = String(installedCount);
  document.getElementById('stat-top-game').textContent = byTime[0] ? byTime[0].title : '—';
  document.getElementById('profile-top-count').textContent = `${byTime.length}`;
  document.getElementById('profile-recent-count').textContent = `${byRecent.length}`;

  const topList = document.getElementById('profile-top-games');
  if (byTime.length === 0) {
    topList.innerHTML = '<div class="empty-box">Aucune session enregistrée.</div>';
  } else {
    const maxSec = Math.max(1, Number(byTime[0].seconds) || 1);
    topList.innerHTML = byTime
      .slice(0, 10)
      .map((g, idx) => {
        const pct = Math.max(4, Math.round(((Number(g.seconds) || 0) / maxSec) * 100));
        const playBtn = !viewingPublicProfile && g.installedPath
          ? `<button class="btn btn-subtle btn-sm profile-play-btn" data-title="${escapeHtml(g.title)}" data-path="${escapeHtml(g.installedPath)}">${IconPlay}</button>`
          : '';
        return `
          <div class="profile-game-row" data-pt-key="${escapeHtml(g.key || g.title)}">
            <span class="profile-rank">#${idx + 1}</span>
            ${g.image ? `<img class="profile-game-thumb" src="${escapeHtml(g.image)}" alt="" loading="lazy" />` : '<div class="profile-game-thumb"></div>'}
            <div class="profile-game-info">
              <div class="profile-game-top">
                <span class="profile-game-title">${escapeHtml(g.title)}</span>
                <span class="profile-game-time">${escapeHtml(formatPlaytime(g.seconds))}</span>
              </div>
              <div class="profile-bar-track"><div class="profile-bar-fill" style="width:${pct}%"></div></div>
            </div>
            ${playBtn}
          </div>`;
      })
      .join('');
  }

  const recentList = document.getElementById('profile-recent-sessions');
  if (byRecent.length === 0) {
    recentList.innerHTML = '<div class="empty-box">Aucune session récente.</div>';
  } else {
    recentList.innerHTML = byRecent
      .slice(0, 10)
      .map((g) => `
        <div class="profile-game-row" data-pt-key="${escapeHtml(g.key || g.title)}">
          ${g.image ? `<img class="profile-game-thumb" src="${escapeHtml(g.image)}" alt="" loading="lazy" />` : '<div class="profile-game-thumb"></div>'}
          <div class="profile-game-info">
            <div class="profile-game-top">
              <span class="profile-game-title">${escapeHtml(g.title)}</span>
              <span class="profile-game-time">${escapeHtml(formatLastPlayed(g.lastPlayedAt))}</span>
            </div>
            <div class="muted" style="font-size:11.5px;">Total : ${escapeHtml(formatPlaytime(g.seconds))}</div>
          </div>
          ${!viewingPublicProfile && g.installedPath ? `<button class="btn btn-subtle btn-sm profile-play-btn" data-title="${escapeHtml(g.title)}" data-path="${escapeHtml(g.installedPath)}">${IconPlay}</button>` : ''}
        </div>`)
      .join('');
  }
}

async function refreshProfileStatsView() {
  if (viewingPublicProfile) {
    const u = viewingPublicProfile;
    const baseName = u.username || 'Joueur';
    const activeGameNames = u.online
      ? (Array.isArray(u.playingGames) && u.playingGames.length > 0
          ? u.playingGames.map((g) => g.title).filter(Boolean)
          : (u.gameTitle ? [u.gameTitle] : []))
      : [];
    const playingLabel = activeGameNames.length > 0
      ? `Profil public • En jeu sur ${activeGameNames.join(', ')}`
      : (u.online ? 'Profil public • En ligne' : 'Profil public • Hors ligne');
    renderProfileEntries(
      baseName,
      u.avatarDataUrl || '',
      playingLabel,
      u.authorId || '',
      '',
      [],
      0,
    );
    const queryParam = u.authorId
      ? `authorId=${encodeURIComponent(u.authorId)}`
      : `username=${encodeURIComponent(baseName)}`;
    try {
      const res = await fetch(`https://sroff-crack-renew.vercel.app/api/profile-stats?${queryParam}&t=${Date.now()}`, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        const p = data?.profile;
        if (p) {
          const playtimeObj = (p.playtimeData && typeof p.playtimeData === 'object')
            ? p.playtimeData
            : (p.playtime && typeof p.playtime === 'object' ? p.playtime : {});
          const entries = Object.entries(playtimeObj).map(([k, v]) => {
            const cat = findCatalogMatchForLocal(v?.title || k) || findCatalogMatchForLocal(k);
            return {
              key: k,
              title: cat?.title || v?.title || k,
              seconds: Number(v?.seconds || 0),
              lastPlayedAt: v?.lastPlayedAt || null,
              image: v?.image || cat?.image || cat?.cover || '',
            };
          }).filter((x) => x.seconds > 0 || x.lastPlayedAt);
          renderProfileEntries(
            p.username || baseName,
            p.avatarDataUrl || u.avatarDataUrl || '',
            activeGameNames.length > 0 ? `Profil public • En jeu sur ${activeGameNames.join(', ')}` : 'Profil public • Synchronisé',
            u.authorId || '',
            '',
            entries,
            Number(p.installedCount || 0),
          );
          return;
        }
      }
    } catch {}
    return;
  }

  const ptRes = await window.playtimeAPI?.getAll?.();
  if (ptRes?.ok && ptRes.data) playtimeCache = ptRes.data;

  const displayName = currentUser?.username || currentUser?.displayName || currentUser?.email?.split('@')[0] || 'Joueur';
  const avatarSrc = currentUser?.customAvatar || currentUser?.avatarDataUrl || currentUser?.photoURL || '';
  const entries = getSortedPlaytimeEntries();
  const subText = currentUser?.email
    ? `${currentUser.email} • Synchronisé`
    : 'Profil local (connectez-vous pour synchroniser)';

  renderProfileEntries(displayName, avatarSrc, subText, '', currentUser?.email, entries, installedGamesMap.size);

  const byTime = [...entries].sort((a, b) => b.seconds - a.seconds);
  const byRecent = [...entries]
    .filter((e) => e.lastPlayedAt)
    .sort((a, b) => (Date.parse(b.lastPlayedAt) || 0) - (Date.parse(a.lastPlayedAt) || 0));

  const missingImages = [...byTime.slice(0, 10), ...byRecent.slice(0, 10)].filter(
    (g, idx, arr) => !g.image && arr.findIndex((x) => x.key === g.key) === idx,
  );
  for (const entry of missingImages) {
    resolveProfileGameImage(entry).then((imgUrl) => {
      if (!imgUrl) return;
      document.querySelectorAll(`#view-profile .profile-game-row[data-pt-key="${CSS.escape(entry.key)}"] .profile-game-thumb`).forEach((el) => {
        if (el.tagName === 'IMG') return;
        const img = document.createElement('img');
        img.className = 'profile-game-thumb';
        img.src = imgUrl;
        img.alt = '';
        img.loading = 'lazy';
        el.replaceWith(img);
      });
    });
  }
}

async function shareProfileStatsCard() {
  const entries = getSortedPlaytimeEntries().sort((a, b) => b.seconds - a.seconds);
  const totalSec = entries.reduce((acc, e) => acc + e.seconds, 0);
  const displayName = currentUser?.username || currentUser?.displayName || currentUser?.email?.split('@')[0] || 'Joueur';

  const canvas = document.createElement('canvas');
  canvas.width = 800;
  canvas.height = 420;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#0d1017';
  ctx.fillRect(0, 0, 800, 420);
  ctx.strokeStyle = '#262d3d';
  ctx.lineWidth = 2;
  ctx.strokeRect(16, 16, 768, 388);

  ctx.fillStyle = '#f1f5f9';
  ctx.font = 'bold 26px "Segoe UI", sans-serif';
  ctx.fillText(displayName, 40, 64);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '15px "Segoe UI", sans-serif';
  ctx.fillText('sroff-crack • Carte de statistiques', 40, 90);

  const kpis = [
    ['Temps total', totalSec > 0 ? formatPlaytime(totalSec) : '0h'],
    ['Jeux lancés', String(entries.filter((e) => e.seconds > 0).length)],
    ['Installés', String(installedGamesMap.size)],
  ];
  kpis.forEach(([label, val], i) => {
    const x = 40 + i * 246;
    ctx.fillStyle = '#151a24';
    ctx.fillRect(x, 114, 228, 76);
    ctx.strokeStyle = '#262d3d';
    ctx.strokeRect(x, 114, 228, 76);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '13px "Segoe UI", sans-serif';
    ctx.fillText(label, x + 16, 140);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px "Segoe UI", sans-serif';
    ctx.fillText(val, x + 16, 172);
  });

  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'bold 15px "Segoe UI", sans-serif';
  ctx.fillText('TOP JEUX', 40, 224);

  const top3 = entries.slice(0, 3);
  const maxSec = Math.max(1, top3[0]?.seconds || 1);
  if (top3.length === 0) {
    ctx.fillStyle = '#64748b';
    ctx.font = '14px "Segoe UI", sans-serif';
    ctx.fillText('Aucune session enregistrée pour le moment.', 40, 262);
  } else {
    top3.forEach((g, i) => {
      const y = 246 + i * 48;
      ctx.fillStyle = '#f8fafc';
      ctx.font = '600 15px "Segoe UI", sans-serif';
      ctx.fillText(`#${i + 1}  ${g.title.slice(0, 42)}`, 40, y);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '14px "Segoe UI", sans-serif';
      const t = formatPlaytime(g.seconds);
      ctx.fillText(t, 760 - ctx.measureText(t).width, y);
      ctx.fillStyle = '#1e2533';
      ctx.fillRect(40, y + 10, 720, 8);
      ctx.fillStyle = '#3b82f6';
      ctx.fillRect(40, y + 10, Math.max(20, Math.round((g.seconds / maxSec) * 720)), 8);
    });
  }

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) return;
  try {
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    showToast('Carte copiée — colle-la dans Discord (Ctrl+V) !', 'success');
  } catch {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'sroff-stats.png';
    a.click();
    showToast('Carte téléchargée (sroff-stats.png)', 'info');
  }
}

document.getElementById('open-profile-btn')?.addEventListener('click', () => {
  viewingPublicProfile = null;
  document.activeElement?.blur?.();
  switchView('profile');
});
document.getElementById('profile-refresh-btn')?.addEventListener('click', () => refreshProfileStatsView());
document.getElementById('profile-share-btn')?.addEventListener('click', () => shareProfileStatsCard());
document.getElementById('view-profile')?.addEventListener('click', async (e) => {
  const playBtn = e.target.closest('.profile-play-btn');
  if (!playBtn) return;
  const title = playBtn.dataset.title;
  const gamePath = playBtn.dataset.path;
  if (!gamePath) return;
  const res = await window.playtimeAPI?.launchGame?.({ gameTitle: title, gamePath });
  if (!res?.ok) showToast(res?.error || 'Impossible de lancer ce jeu.', 'error');
});

function openGameByProtocolTitle(rawTitle) {
  const target = normalizeFolderMatch(rawTitle);
  if (!target || !Array.isArray(allGames) || allGames.length === 0) return;
  const exact =
    allGames.find((g) => normalizeFolderMatch(g.title) === target) ||
    allGames.find((g) => normalizeFolderMatch(g.title).includes(target));
  if (exact) {
    openGamePage(exact, 'discover');
  } else {
    showToast(`Jeu introuvable : « ${rawTitle} »`, 'info');
  }
}

document.getElementById('redist-cancel')?.addEventListener('click', () => {
  document.getElementById('redist-modal')?.classList.add('hidden');
});
document.getElementById('redist-backdrop')?.addEventListener('click', () => {
  document.getElementById('redist-modal')?.classList.add('hidden');
});

window.protocolAPI?.onOpenGame?.((title) => {
  openGameByProtocolTitle(title);
});