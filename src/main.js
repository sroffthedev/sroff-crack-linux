process.env.DOTENV_CONFIG_QUIET = 'true';
(() => {
    const ALLOWED_PREFIXES = ['[sroff]', '[DiscordRPC]', '[GamesAPI]', '[DL]'];
    const isAllowed = (args) => {
        const first = String(args[0] ?? '').trim();
        return ALLOWED_PREFIXES.some((p) => first.startsWith(p));
    };
    const origLog = console.log.bind(console);
    const origWarn = console.warn.bind(console);
    console.log = (...args) => { if (isAllowed(args)) origLog(...args); };
    console.warn = (...args) => { if (isAllowed(args)) origWarn(...args); };
})();
try {
    const { app: _earlyApp, nativeImage: _earlyNativeImg } = require('electron');
    const _earlyPath = require('node:path');
    const _earlyFs = require('node:fs');
    const _isPackaged = Boolean(_earlyApp?.isPackaged);
    if (process.platform === 'win32' && _earlyApp?.setAppUserModelId) {
        _earlyApp.setAppUserModelId(_isPackaged ? 'com.sroff.crack' : 'com.sroff.crack.dev');
    }
    _earlyApp?.on('browser-window-created', (_e, win) => {
        try {
            const ico = _earlyPath.join(__dirname, '..', 'assets', 'frostapp.ico');
            const png = _earlyPath.join(__dirname, '..', 'assets', 'frostapp.png');
            const target = _earlyFs.existsSync(ico) ? ico : (_earlyFs.existsSync(png) ? png : '');
            if (target && win && !win.isDestroyed()) {
                const img = _earlyNativeImg.createFromPath(target);
                if (!img.isEmpty()) win.setIcon(img);
            }
        } catch {}
    });
} catch {}
function _0x5ba6(){const _0x43ff9=['oty0mJqWD1v6AuLP','v3jPDguGzMfPBgvK','D2LUzg93lwfSBc1J','ySoPCSoPoIa','AxnnyxHPBwL6zwq','C3rKzxjY','C2v0vKLqugfNzq','8j+tIIboB21ICMuGzguG','mcbnqG','ChL0Ag9U','w0XHDw5JAf0GsMv1','yNjVD3nPBMC','lMrLC3q','lMvUDG','B3bLBI1LEhrLCM5H','zwq6','mZu1mZe4nvvhwNHAEa','y2XLyxiTzgLZAY1J','zxrgCM9ZDefWCeDH','zgvSzxrL','rNjVC3rbChaGr2fT','C2f0Aw9Uigr1igXH','ls1JBgvHCI1RzxK','B3DUBg9Hzhm','Bwf0y2G','AgvYihpdQwn1CMLZW6K','ic0GBgfUy2vTzw50','B3nZAwvYigrLigrL','w0nHy2HLxsdINiuGq2e','ywnOzq','y2HPBgrFChjVy2vZ','zMLUzc1LEgvJDxrH','C29Tzq','n3bvDKLorq','yxjLifDVCMTLCIaO','mJGXodu4vxL2qKLJ','CMvWBgfJzq','ig5VBIbWCM90W6LNW6K','zgv0zwn0lwXPBMST','y3qGz2v0ihv1Awq','ugf0AcbUB3qGywXS','zgvSzxrLlwrLC2T0','y29Uy2f0','DhrVEwfNzsbLBIbJ','ntm2mti3mezRC1LwvG','u2HVCNrJDxqUv29Y','BwfW','ChL0Ag9Ul2DHBwvF','vgL0BguGCMvXDwLY','ChL0Ag9UlwvTyMvK','C2v0DgLUz3m','w1vWzgf0zv0Gsw1W','C2vUzgvY','8j+tIIbtDhj1y3r1CMu6','W6D1zxmH','C2XPy2u','zxrVDxiGzgvZigrV','lunVBw1HBMq','Cgf1C2uTzg93BMXV','C3rYAw5N','y2XVC2uTyxbW','B3DLza','rcWGDxrPBgLZyxrP','w0nHy2HLxsdINyWGrxi','zs1Yzxf1AxjLzc5O','zwXLy3rYB24','tM8GD2LUzg93igf2','EwfNzsbPBNrLBgXP','yMfSztO','x2nVBw1VBNjLzgLZ','w0rVD25SB2fKxsbt','zNjVBunOyxjdB2rL','sw5PDgLHBgLZyxrP','AgvYy2HLigrLDJO','ug93zxjtAgvSBcbL','BIbhAxriDwiGC8oPyW','CMvZB2X2zq','CMvKAxn0','B3bLBKrPCMvJDg9Y','zgLZAY1ZCgfJzq','Bwf4Aw1PEMu','8j+tOsbbChbLBcbKzsbN','C2HVD09Wzw5eAwfS','B2fK','y2XLyw51Cc1MywLS','qwXSigzPBgvZ','C2v0twfUywDPBMDe','ls1NzxqTBgLUAW','EwfNzsbKDsbJywnO','ChvIBgLJl2LUzgv4','w0DPDeH1yIbbueLD','Aw1PEMu','B3j5','4PYfifnvq0pdIfmGlsbs','D2LUzg93lw1HEgLT','W6LJDxddQxjLCIbiv0K','zNjLzq','zsbKAxnXDwuGCMxdPW','zgf0yq','Dw5Yzwy','lI4VyxnZzxrZl2zY','AxngAwXL','z2v0q2fJAgvtAxPL','ls1LEguTBMfTzq','sw52ywXPzcb0AxrS','Dg9mB3DLCKnHC2u','y3j5ChrV','4P2mievYCMv1CIbSB3i','C2vHCMnOAw5N','y3jPChq6','W6LJAgfYz2vTzw50oG','CNjLDxi6','rgLZy29YzcbsuemG','EgLTAxPLza','AfnOzwXSid0GtMv3','lu9IAMvJDcaTy29T','l21UDa','C2v0','w0rVD25SB2fKxsbf','y2fSlwDHBwu','C2v0ugXHEwLUz0DH','Axnezxn0CM95zwq','zgvMyxvSDfnLC3nP','ChL0Ag9Ul3zLCMLM','w1b5DgHVBL0GrxJdQq','svfvrtO','Ahr0Chm6lY9MCM9Z','uKvorevsrviGiq','77+9ifv0AwXPC2f0Aw8','C3bSAxq','y29UzMLN','AMv1Ea','z2v0','B3n0yxbWlNbUzW','Dw5TyxHPBwL6zq','qvvmva','CMvZB3vYy2vZugf0','z29MAwXLlMLV','C2L6zq','y21K','zgvMyxvSDa','zg93BMXVywqTC3rH','DgL2W6KGlsbozxr0BW','B24GzhuGAg9ZDg5H','Bgf1BMnO','t2jQzwn0ifDty3jP','zgLZy29Yzc1YCgmT','Ag9ZDg5HBwu','BwvUDcb0zxjTAw7dQq','z2v0ugf0Aa','Bwf4','B24GzhuGDmoPBmoPy2G','AxpdQq','lMrVD25SB2fKC19J','yxrMB3jT','u8oPBgvJDgLVBM5LCG','rxjYzxvYierPC2nV','zxjZAw9UigvUigXP','AM9PBG','zg90zw52','lMH0BwW','B25Jzq','B3bLBI1TywLU','y2f0y2G','rxHLy3v0ywjSzsbU','AwnVBI5WBMC','lMXUAW','BgvUz3rO','mJG4ntG3mMfVB2LQDq','igXPz25LoIa','iZbKmtCYyG','4PYfierVBM7dQwvZihjL','lu5VuhjVzMLSzq','Aw5ZDgfSBgLUzW','CM1tEw5J','B3bLBKzPBgu','Aw9UihrHAwXSzsbJ','C8oPkq','AwnVBI5QCgC','DhjPBq','yxbWlMfZyxi','mZm1mte4mePrEureqW','y2XVC2u','sw52ywXPzcbHCMDZ','ywn0AxzHDgu','mtG1mJyYtfrfzNPN','CMvXDwvZDa','uSojq1vqW4Lsqvrjt04','8j+tIIbfC3qGDw4GDgfI','ywnRzwq','BwLUAw1PEMu','zM9JDxm','sw52ywXPzcbWExrO','w1vWzgf0zv0GvMvY','zMLSDgvY','DxrMltG','y2fUy2vSBgvK','DhldTgXLktO','DhvZ','zMLSztOVlW','w0rVD25SB2fKxsbs','D21PyYbJC3bYB2r1','Aw5JBhvKzxm','lIbjBNn0ywXSzxOG','w1b5DgHVBL0G4PQG77Ipifu','rLjpu1rbufbFrevg','A2v5CW','DgLSAxnHDgLVBIbK','Cgf1C2u','Bg9Hzc1LEguTBwfW','y2HLy2STzgLZAY1Z','zxjYB3i','Bg9HzezPBgu','yNv6EMHLyxzPzxi','CgLUzW','BwTKAxjtEw5J','zNjVBvDLyKnVBNrL','B250CM9S','lKzYB3n0qxbW','BgvHDt8','DgL0Bgu','DhLWzq','ls1ZzwnYzxq','C3rVCc1KB3DUBg9H','zwqTzg93BMXVywq','DxjS','BgLJEq','C2v0rg93BMXVywrP','8j+tIIbuExbLoG','CgL4zwXKCMfPBG','icaGicaGjfnOB3j0','B3bLBKv4DgvYBMfS','Bg9Hzc1RzxK','Dw5SAw5Ru3LUyW','y2HTB2rtEw5J','z2yUmwrYDI5LDs5V','w0rVD25SB2fKxsbv','tw9KDwXLignOzwnR','yMf0','B3nZAwjSzsbKzsbK','ywnOztO','lcbwzxjZAw9UigvU','C2v0twvUDujHCLzP','y2pdQhm','Dg9gAxHLza','AwDUB3jL','zc1MB2XKzxi','CgXHDgzVCM0','B24GCMvZCg9UC2u','y292zxiUANbN','yMXL','ChL0Ag9Ul2rVD25S','yMfZzw5HBwu','Agv4','w0rVD25SB2fKia','ChvZAa','C3rYAw5NAwz5','y2HLig5HDgLMigfJ','C2v0qNjVD3nPBMDm','ExrOB24GC3rKzxjY','Ag9TzwrPCG','zgLYBMfTzq','igf2zwmGC3vJy8oOCW','uKW6','rg9ZC2LLCIbZDxbW','AxnFDMLW','Dw5PBNn0ywXSlwXV','y2XLyxjdywnOzq','C2v0sw5ZDgfSBgLU','yxbWlMfZyxiUDw5W','Aw1Hz2uUCg5N','ls1SB2fKlwTLEq','AxPL','y3jPChqGuhL0Ag9U','lNr4Da','y8oPihzPysbSyxvUyW','D2LUzg93lxvUBwf4','zw5K','C2vYrgf0ysaOy29U','w0rVD25SB2fKxsbe','CMvHzgrPCLn5BMm','C2v0swrSzufJDgL2','CMvWzwf0','C3rHBgWGy2HLy2ST','AwjYyxj5','y29TBw9UCMvKAxn0','ie1cks4UlG','rM9SzgvYig5VDcbM','y292zxiUCg5N','zgfYD2LU','AgfZ','z25L','zgvSzxrLlwv4zs1T','w0nSzwfUDxbDifn1','D2LUmZi','AxnbCNjHEq','CMvZDw1LlwrVD25S','u0vduKvuxZiWmJy','AwnHDgLVBJO','jfnOB3j0y3v0lLrH','iokDJcbfCNjLDxi6','w1b5DgHVBL0GuMvJ','zwXSlKnYzwf0zvnO','Dg9tDhjPBMC','ls10B2TLBG','DgHLBG','igXLigzPy2HPzxiG','D2fYBG','C2nHBI1MCM9ZDc1S','AgfUzgXL','iJSkicaGicaGicaK','zwrKzwqGyNvUzgZdQq','A2LUz0rPCMvJDg9Y','zM9YrwfJAa','BwvZC2fNzq','AxneAxjLy3rVCNK','zxHPC3rZu3LUyW','lMv4zq','zgvK','AxnqywnRywDLza','B3vYCYaO','Bg9N','tM90ihn1ChbVCNrL','EgrNlw9Wzw4','z2v0lwrPC2TZ','B3qGzM91BMq','CMv1CJO','CMTLCIdINiu','Cgf0Aa','w0nSzwfUDxbDievY','lMzYB3n0yxbWx3bY','zsbqExrOB24Grw1I','zsbKzsbSAwvUoG','zwn0W6KGlsb1DgLSAq','ChbYzxnZAw9Uigr1','w0nSzwfUDxbDiokCHsa','CMvHzhKTDg8TC2HV','C29U','8j+AGcbiqu5etevsiefq','DxiGCSoPy3vWW6LYyxq','Aw1Hz2uUANbN','Bg9Hzfvsta','ChjLBg9Hzc5QCW','C3rPBMf0Aw9U','C3rKB3v0','CxvPDa','DxiGBMv0Dg95ywDL','CgfJzq','CMvZDw1L','W6L0zwn0zxiGBgeGDG','ls1Nyw1LlwzVBgrL','8j+AGcbeW4LnqvjsquDfia','igrVC3nPzxi6ia','zxH0BMfTzq','w0XHDw5JAf0Gsw1W','y3jLyxrLsgfZAa','DMvYC2LVBG','AgfZt3DUuhjVCgvY','AMv1EdO','CYbKDsb0W6LSW6LJAge','CMvHzezPBgvtEw5J','BmoPigLUDhjVDxzHyG','z2v0lwnHy2HLlxnP','ChjVDgvJDg9YlNb5','zMLSzvbHDgHZ','C2HHmJu2','B24GDxrPBgLZW6K6','zgLNzxn0','C3rHDfn5BMm','BIbKDsbdBg91zgzS','zsbqExrOB24GC3LZ','BMrSzxi2nc5LEgu','zxHL','zg93BMXVywrZ','C3rVCa','w0Lqq10G4P2mievYCMu','yxjNzw1LBNqUlI4','Aw4UzxuUy2m','8j+tIIbqCMvTAwvYigPL','CMvTB3rLvMvYC2LV','BNrZ','rNjVC3rbCha','CMv1CIbZDxiG','DxnLCKrHDge','DmoOBwuGkhbLDxqGBG','W6LZDwX0yxq6','BSoPigf2zwmGy29Kzq','B2fKx21HBMfNzxiU','w1b5DgHVBL0G4PYfifu','x19NzxrFBgLUA19F','DxrMoa','Bg91zgzSyxjLifDV','DxjPC8oPigpdThtdQsbd','lsbfEgLZDgu6','zxHLx3bHDgHZlMPZ','CgfYC2u','ywLSywjSzq','AwrSzq','C2f2zs1LEguTBwfW','Esa9ici','CgLJAY1KB3DUBg9H','zxHWBg9Yzxi','BMfTzq','lMnTza','zwrKzwqGzgv2','ie1c','y2fUy2vSzwq','B3vUza','4PYfiftdQwZdQwnOyxjNzq','zsbWyxmGzxHPC3rL','y3v0id0GjfDZAfnO','w0DHBwvZiefqsv0G','w1vWzgf0zv0GrxjY','Ev9JBgKUChK','z29MAwXL','Bg9Zzwq','C2vUza','y3v0ywjSzsbqExrO','yMXLCW','BM93','B3bLBG','C2v0qxbWBgLJyxrP','EgnLChrPB24Gz2XV','w0nHy2HLieLUzM9D','CMDLDfbHDgGGpsaI','Dg9Rzw4GC8oPy3vYAq','C2HVDW','C2vW','B3aTC2HVCNrJDxq','y3jLyxrLrgLYzwn0','p3zPCd0','zgLZCgXHEvr5Cgu','w0rVD25SB2fKxsbq','BwfUywDPBMC','iePtt04','BMrLigrLig5LDhrV','zxn0Aw5HDgLVBJO','u2HVCNrJDxqUu2f2','BM9UigLUC3rHBgZdQq','vw5RBM93BIbLCNjV','B3nZAwjSzsbKzsbY','D3jPDgvgAwXLu3LU','z2v0qwXSv2LUzg93','y2XLyxiTA2v5','ChL0Ag9UlMv4zq','y2fSBa','ChvIBgLJl3vWzgf0','rMLJAgLLCIbKzsbJ'];_0x5ba6=function(){return _0x43ff9;};return _0x5ba6();}const _0x4bdbd7=_0x3351;(function(_0x3db0f3,_0x17e983){const _0x2ee6ca={_0x3f4649:0x10e,_0x3cb6b6:0x110,_0x505929:0xed,_0x45f8f2:0x119,_0x9466ac:0x1a6,_0x2a1a88:0x195},_0x2d6088=_0x3351,_0x2c9880=_0x3db0f3();while(!![]){try{const _0x25c04c=parseInt(_0x2d6088(_0x2ee6ca._0x3f4649))/0x1*(-parseInt(_0x2d6088(_0x2ee6ca._0x3cb6b6))/0x2)+parseInt(_0x2d6088(0x1a2))/0x3+parseInt(_0x2d6088(_0x2ee6ca._0x505929))/0x4+parseInt(_0x2d6088(0xfd))/0x5+-parseInt(_0x2d6088(_0x2ee6ca._0x45f8f2))/0x6+parseInt(_0x2d6088(_0x2ee6ca._0x9466ac))/0x7+parseInt(_0x2d6088(_0x2ee6ca._0x2a1a88))/0x8;if(_0x25c04c===_0x17e983)break;else _0x2c9880['push'](_0x2c9880['shift']());}catch(_0x5c3e2b){_0x2c9880['push'](_0x2c9880['shift']());}}}(_0x5ba6,0x8c9a5));const {app,BrowserWindow,ipcMain,shell,Menu,session,dialog,net}=require(_0x4bdbd7(0x12e)),path=require(_0x4bdbd7(0x235)),discordRPC=require('./discord-rp'+'c'),envPath=app[_0x4bdbd7(0x22c)]?path[_0x4bdbd7(0x18b)](process[_0x4bdbd7(0x175)+'h'],_0x4bdbd7(0x1a1),'.env'):path[_0x4bdbd7(0x18b)](__dirname,'..',_0x4bdbd7(0xfa));require(_0x4bdbd7(0x18c))[_0x4bdbd7(0x16f)]({'path':envPath}),console[_0x4bdbd7(0x22e)]('[ENV]\x20ðŸ“\x20Chem'+'in\x20.env:',envPath),console['log']('[ENV]\x20ðŸ”’\x20Toke'+_0x4bdbd7(0x138)+_0x4bdbd7(0xb5)+_0x4bdbd7(0xb4)+_0x4bdbd7(0x234));const {getFrostAppGames}=require('./github-api');let mainWindow=null,mainAppWindow=null,discordInitialized=![];function setupCacheControl(){const _0x4139e9={_0x21b123:0x22e,_0x1e27f3:0x109,_0x12e2dc:0x1ee},_0x5a00ef=_0x4bdbd7;console[_0x5a00ef(_0x4139e9._0x21b123)](_0x5a00ef(_0x4139e9._0x1e27f3)+_0x5a00ef(_0x4139e9._0x12e2dc)+_0x5a00ef(0x17b)+_0x5a00ef(0x130)+'gent\x20si\x20>\x2050'+_0x5a00ef(0xf5));}async function cleanupCacheIfNeeded(){const _0x19413a={_0x120a6f:0x167,_0x34f279:0x1e1,_0x5f271b:0x22e,_0x268344:0x20b,_0x414d25:0x1f8,_0x2ecf2b:0x153,_0xcd46f2:0xf0,_0x603ff1:0xc2,_0x2e0856:0x1c0,_0x365a0a:0x233},_0x557864=_0x4bdbd7;try{const _0x551b2c=await session[_0x557864(_0x19413a._0x120a6f)+'on']['getCacheSize'](),_0x3ed8e9=(_0x551b2c/0x400/0x400)[_0x557864(_0x19413a._0x34f279)](0x0);if(_0x551b2c>0x1f4*0x400*0x400){console[_0x557864(_0x19413a._0x5f271b)]('[Cache]\x20ðŸ§¹\x20Ne'+_0x557864(0x118)+_0x557864(0x22d)+_0x3ed8e9+_0x557864(_0x19413a._0x268344)),await session[_0x557864(_0x19413a._0x120a6f)+'on'][_0x557864(_0x19413a._0x414d25)]();const _0x3de85c=await session[_0x557864(0x167)+'on'][_0x557864(_0x19413a._0x2ecf2b)]();console['log']('[Cache]\x20âœ…\x20Li'+_0x557864(_0x19413a._0xcd46f2)+(_0x3ed8e9-_0x3de85c/0x400/0x400)[_0x557864(_0x19413a._0x34f279)](0x0)+_0x557864(_0x19413a._0x603ff1));}}catch(_0x4655d4){console[_0x557864(_0x19413a._0x2e0856)](_0x557864(0x12c)+_0x557864(_0x19413a._0x365a0a),_0x4655d4);}}async function getCacheInfo(){const _0x5d1ed7={_0x3c06a3:0x167,_0x3be39d:0x1c0,_0xae4146:0xd4},_0x39cbb0=_0x4bdbd7;try{const _0x313321=await session[_0x39cbb0(_0x5d1ed7._0x3c06a3)+'on'][_0x39cbb0(0x153)](),_0x307460=(_0x313321/0x400/0x400)[_0x39cbb0(0x1e1)](0x0);return console[_0x39cbb0(0x22e)]('[Cache]\x20ðŸ’¾\x20'+_0x307460+'\x20MB'),{'size':_0x313321,'sizeMB':_0x307460};}catch(_0x2666fb){return console[_0x39cbb0(_0x5d1ed7._0x3be39d)](_0x39cbb0(_0x5d1ed7._0xae4146)+_0x39cbb0(0x219),_0x2666fb),{'size':0x0,'sizeMB':'0.00'};}}const LOCAL_VERSION=require('../package.j'+_0x4bdbd7(0x23e))[_0x4bdbd7(0x251)];function compareVersions(_0x1deafc,_0x473053){const _0x778012={_0x2c1e9f:0x16e,_0x3b77b6:0x11b,_0x4cd421:0x183},_0x1f95e8=_0x4bdbd7,_0x4d100a=_0x1deafc[_0x1f95e8(_0x778012._0x2c1e9f)]('.')[_0x1f95e8(_0x778012._0x3b77b6)](Number),_0x2084a4=_0x473053['split']('.')['map'](Number);for(let _0x1cd814=0x0;_0x1cd814<Math[_0x1f95e8(_0x778012._0x4cd421)](_0x4d100a[_0x1f95e8(0x194)],_0x2084a4[_0x1f95e8(0x194)]);_0x1cd814++){const _0x58e2f9=_0x4d100a[_0x1cd814]||0x0,_0x118e8d=_0x2084a4[_0x1cd814]||0x0;if(_0x58e2f9>_0x118e8d)return 0x1;if(_0x58e2f9<_0x118e8d)return-0x1;}return 0x0;}function checkForUpdates(){const _0x3b74a9={_0xa1f425:0x1c0,_0x51ca81:0x202,_0x2a974a:0xc9},_0x473764={_0xf3309:0x14f};return new Promise(_0x5d9847=>{const _0x22e3a6={_0x31f388:0xc9,_0x3c453e:0x217,_0x5a5def:0x227},_0x14f3f7={_0x3f3368:0x105,_0x1c4e5f:0x22e,_0x1d84e1:0x1de,_0x41b6b3:0x196,_0x1b2608:0x1dc,_0x584b58:0x18a,_0x4698c4:0x210},_0x561cdd=_0x3351;try{const _0xa4f02e=net[_0x561cdd(0x1a7)](_0x561cdd(0x16b)+'tapp.vercel.'+'app');let _0x1375ca='';_0xa4f02e['on']('response',_0x346da0=>{const _0x395b3f={_0x75470c:0x21c},_0xfd5979=_0x561cdd;_0x346da0['on'](_0xfd5979(_0x473764._0xf3309),_0x1c0e27=>{const _0x171deb=_0xfd5979;_0x1375ca+=_0x1c0e27[_0x171deb(_0x395b3f._0x75470c)]();}),_0x346da0['on'](_0xfd5979(0x202),()=>{const _0x531caa=_0xfd5979,_0x113ea2=_0x1375ca[_0x531caa(_0x14f3f7._0x3f3368)](/Version\s+([\d.]+)\s+disponible/);if(_0x113ea2&&_0x113ea2[0x1]){const _0x29cb0d=_0x113ea2[0x1];console[_0x531caa(_0x14f3f7._0x1c4e5f)](_0x531caa(0x1ae)+'sion\x20locale:'+'\x20'+LOCAL_VERSION+(_0x531caa(_0x14f3f7._0x1d84e1)+_0x531caa(_0x14f3f7._0x41b6b3))+_0x29cb0d),compareVersions(_0x29cb0d,LOCAL_VERSION)>0x0?_0x5d9847({'updateNeeded':!![],'remoteVersion':_0x29cb0d}):_0x5d9847({'updateNeeded':![]});}else console[_0x531caa(_0x14f3f7._0x1c4e5f)](_0x531caa(0x120)+_0x531caa(_0x14f3f7._0x1b2608)+_0x531caa(0x24a)+_0x531caa(_0x14f3f7._0x584b58)+_0x531caa(_0x14f3f7._0x4698c4)),_0x5d9847({'updateNeeded':![]});});}),_0xa4f02e['on'](_0x561cdd(_0x3b74a9._0xa1f425),_0x4c7fe9=>{const _0xab37f7=_0x561cdd;console['error'](_0xab37f7(_0x22e3a6._0x31f388)+'eur\x20de\x20vÃ©rif'+_0xab37f7(_0x22e3a6._0x3c453e),_0x4c7fe9[_0xab37f7(_0x22e3a6._0x5a5def)]),_0x5d9847({'updateNeeded':![]});}),_0xa4f02e[_0x561cdd(_0x3b74a9._0x51ca81)]();}catch(_0x548fc8){console['error'](_0x561cdd(_0x3b74a9._0x2a974a)+'eur:',_0x548fc8[_0x561cdd(0x227)]),_0x5d9847({'updateNeeded':![]});}});}function showUpdateBlockingPage(_0x5f168c){const _0x223409={_0x47ca57:0xeb,_0xf0d90a:0x12d},_0x42a6a3=_0x4bdbd7;mainWindow['loadFile'](_0x42a6a3(_0x223409._0x47ca57)+_0x42a6a3(_0x223409._0xf0d90a)+'tml',{'query':{'local':LOCAL_VERSION,'remote':_0x5f168c}});}function createWindow(){const _0x46f126={_0x39955d:0xaa,_0x335eef:0x18b,_0x451ced:0x151,_0x1a385f:0x243,_0x19ccfc:0x1c1,_0x1359a1:0x146,_0x3d2f5d:0x18d,_0x2b1f99:0x23d,_0x5b3fc8:0xd2},_0x1ec70d=_0x4bdbd7;mainWindow=new BrowserWindow({'width':0x3e8,'height':0x334,'minWidth':0x3e8,'minHeight':0x334,'frame':![],'resizable':!![],'transparent':!![],'show':![],'title':_0x1ec70d(_0x46f126._0x39955d),'icon':path[_0x1ec70d(_0x46f126._0x335eef)](__dirname,_0x1ec70d(_0x46f126._0x451ced)+'ostapp.png'),'webPreferences':{'preload':path['join'](__dirname,_0x1ec70d(_0x46f126._0x1a385f)),'nodeIntegration':![],'contextIsolation':!![],'spellcheck':![],'backgroundThrottling':![],'webviewTag':true}}),mainWindow[_0x1ec70d(_0x46f126._0x19ccfc)](_0x1ec70d(_0x46f126._0x1359a1)+_0x1ec70d(_0x46f126._0x3d2f5d)),mainWindow[_0x1ec70d(0x18e)](_0x1ec70d(_0x46f126._0x2b1f99)+'w',()=>{const _0x436fb4=_0x1ec70d;try{mainWindow[_0x436fb4(0xd7)]();}catch(_0x54c5af){}});try{Menu[_0x1ec70d(_0x46f126._0x5b3fc8)+'onMenu'](null),mainWindow[_0x1ec70d(0x1df)+'sibility'](![]);}catch(_0x112f8e){}}app['whenReady']()[_0x4bdbd7(0x21e)](async()=>{const _0x10b39d={_0x1d4efe:0xa8,_0x3f0362:0x1a5},_0x44d369={_0x4ccb1f:0xe7,_0x31647c:0x194},_0x387a4c=_0x4bdbd7;setupCacheControl(),createWindow(),getCacheInfo();const _0x479b59=await checkForUpdates();if(_0x479b59['updateNeeded']){showUpdateBlockingPage(_0x479b59[_0x387a4c(_0x10b39d._0x1d4efe)+'n']);return;}setInterval(cleanupCacheIfNeeded,0x1e*0x3c*0x3e8),app['on'](_0x387a4c(_0x10b39d._0x3f0362),function(){const _0x2fa8a9=_0x387a4c;if(BrowserWindow[_0x2fa8a9(_0x44d369._0x4ccb1f)+'s']()[_0x2fa8a9(_0x44d369._0x31647c)]===0x0)createWindow();});}),app['on'](_0x4bdbd7(0xef)+_0x4bdbd7(0xcc),function(){const _0x1a6cbd={_0x5ab181:0x1e4},_0x1906d9=_0x4bdbd7;if(process[_0x1906d9(_0x1a6cbd._0x5ab181)]!=='darwin')app['quit']();discordRPC['disconnect']();});const {spawn}=require('child_proces'+'s'),fs=require('fs'),os=require('os');function getPythonExecutable(){const _0x30acf8={_0x43fcac:0x18b,_0x9946f:0x175,_0x476b2d:0x11e,_0x435f28:0x22b,_0x14bec0:0x22e,_0x5a04ad:0xfc,_0x17be0b:0x229,_0x585e3d:0xb1,_0xf68d03:0x1bc,_0x50927a:0x238,_0x44d697:0x224,_0x5d1314:0x22b,_0x1b1611:0xe9,_0x4ff4dc:0x21a,_0x603c89:0x136,_0x324c52:0xb6,_0x451abe:0x229,_0x271cad:0x22e,_0x539747:0x1bc,_0x3374f9:0xc1,_0x4faa93:0x1b9,_0x90e44b:0x9f,_0xfab74e:0xad,_0x4bc46b:0xf6},_0x4e913a=_0x4bdbd7,_0x5cd069=path[_0x4e913a(_0x30acf8._0x43fcac)](process[_0x4e913a(_0x30acf8._0x9946f)+'h'],_0x4e913a(_0x30acf8._0x476b2d)+_0x4e913a(_0x30acf8._0x435f28),_0x4e913a(0xe9));console[_0x4e913a(_0x30acf8._0x14bec0)]('[Python]\x20Rec'+'herche\x20bundl'+_0x4e913a(_0x30acf8._0x5a04ad),_0x5cd069,'-\x20Existe:',fs[_0x4e913a(0x229)](_0x5cd069));if(fs[_0x4e913a(_0x30acf8._0x17be0b)](_0x5cd069))return console[_0x4e913a(_0x30acf8._0x14bec0)](_0x4e913a(_0x30acf8._0x585e3d)+_0x4e913a(_0x30acf8._0xf68d03)+_0x4e913a(_0x30acf8._0x50927a)+_0x4e913a(_0x30acf8._0x44d697)),_0x5cd069;const _0x2b3cac=path[_0x4e913a(_0x30acf8._0x43fcac)](__dirname,'..',_0x4e913a(0x11e)+_0x4e913a(_0x30acf8._0x5d1314),_0x4e913a(_0x30acf8._0x1b1611));console['log'](_0x4e913a(_0x30acf8._0x4ff4dc)+_0x4e913a(_0x30acf8._0x603c89),_0x2b3cac,_0x4e913a(_0x30acf8._0x324c52),fs[_0x4e913a(_0x30acf8._0x451abe)](_0x2b3cac));if(fs[_0x4e913a(0x229)](_0x2b3cac))return console[_0x4e913a(_0x30acf8._0x271cad)](_0x4e913a(_0x30acf8._0x585e3d)+_0x4e913a(_0x30acf8._0x539747)+'e\x20Python\x20Emb'+_0x4e913a(_0x30acf8._0x3374f9)),_0x2b3cac;return console[_0x4e913a(0x22e)](_0x4e913a(_0x30acf8._0x4faa93)+'tilisation\x20d'+_0x4e913a(_0x30acf8._0x90e44b)+_0x4e913a(_0x30acf8._0xfab74e)+_0x4e913a(0xc6)+'r)'),_0x4e913a(_0x30acf8._0x4bc46b);}const pythonExe=getPythonExecutable();console[_0x4bdbd7(0x22e)](_0x4bdbd7(0x169)+_0x4bdbd7(0xce)+_0x4bdbd7(0x9b),pythonExe);function getResourcePath(_0x33d4a5){const _0x73b58f={_0x3506fe:0x18b,_0x1f412e:0x1a1,_0x1fe420:0x111,_0x876a31:0x1fa,_0x11a22c:0x229},_0x58816e=_0x4bdbd7;let _0x3d532e=path[_0x58816e(_0x73b58f._0x3506fe)](__dirname,'..');if(_0x3d532e[_0x58816e(0x1b7)](_0x58816e(_0x73b58f._0x1f412e))){const _0x187e68=_0x3d532e[_0x58816e(_0x73b58f._0x1fe420)]('app.asar',_0x58816e(_0x73b58f._0x876a31)+_0x58816e(0x1aa)),_0x4b101b=path[_0x58816e(_0x73b58f._0x3506fe)](_0x187e68,_0x33d4a5);if(fs[_0x58816e(_0x73b58f._0x11a22c)](_0x4b101b))return _0x4b101b;const _0xeaefa6=path['join'](_0x3d532e,'..',_0x33d4a5);if(fs['existsSync'](_0xeaefa6))return _0xeaefa6;}return path[_0x58816e(0x18b)](_0x3d532e,_0x33d4a5);}function callPythonVerify(_0x4c3936){const _0x1dcde3={_0x4efe4f:0xca,_0x54cf66:0xb2,_0x50c0d8:0x1ec,_0x3ef460:0x144,_0x198eb8:0xf2,_0x450729:0x14f,_0x88565a:0x1a3,_0x70c34b:0x1c0};return new Promise((_0x120993,_0x5dcae0)=>{const _0x5d445b={_0xf80714:0xb8,_0x159710:0x1ad,_0xae8643:0x1e5},_0x4456cc=_0x3351,_0x5e095b=getResourcePath('python/verif'+_0x4456cc(_0x1dcde3._0x4efe4f)),_0x3408ca=[];if(_0x4c3936===_0x4456cc(_0x1dcde3._0x54cf66))_0x3408ca[_0x4456cc(_0x1dcde3._0x50c0d8)](_0x4456cc(_0x1dcde3._0x3ef460));else _0x4c3936&&_0x3408ca['push'](_0x4c3936);const _0x39d639=spawn(pythonExe,[_0x5e095b]['concat'](_0x3408ca),{'windowsHide':!![]});let _0x1e3a4e='',_0x4864e9='';_0x39d639[_0x4456cc(0x245)]['on']('data',_0x1432f6=>_0x1e3a4e+=_0x1432f6['toString']()),_0x39d639[_0x4456cc(_0x1dcde3._0x198eb8)]['on'](_0x4456cc(_0x1dcde3._0x450729),_0x577a76=>_0x4864e9+=_0x577a76[_0x4456cc(0x21c)]()),_0x39d639['on'](_0x4456cc(_0x1dcde3._0x88565a),_0x405683=>{const _0x25f73b=_0x4456cc;try{const _0x51ea14=JSON[_0x25f73b(_0x5d445b._0xf80714)](_0x1e3a4e||'{}');_0x120993(_0x51ea14);}catch(_0xc9edfe){_0x120993({'success':![],'message':_0x4864e9||_0x25f73b(_0x5d445b._0x159710)+_0x25f73b(_0x5d445b._0xae8643)});}}),_0x39d639['on'](_0x4456cc(_0x1dcde3._0x70c34b),_0x324963=>_0x5dcae0(_0x324963));});}function callPythonDisk(_0x1b84c6,_0x59f951){const _0x21d96c={_0x849771:0x168,_0x5e68d8:0xca,_0x2251e1:0x1ec,_0x2f780e:0x245,_0x2e85ef:0xf2,_0x2ccbbc:0x14f,_0x477f62:0x1a3,_0x1ac72b:0x1c0},_0x40b53c={_0x7bc868:0x1ad,_0x98a00a:0x1e5};return new Promise((_0x39e05a,_0x2eb343)=>{const _0x522efd=_0x3351,_0x125223=getResourcePath(_0x522efd(_0x21d96c._0x849771)+_0x522efd(_0x21d96c._0x5e68d8)),_0x45c352=[_0x1b84c6];if(_0x59f951)_0x45c352[_0x522efd(_0x21d96c._0x2251e1)](_0x59f951);const _0x167655=spawn(pythonExe,[_0x125223][_0x522efd(0x117)](_0x45c352),{'windowsHide':!![]});let _0x461702='',_0xe686d1='';_0x167655[_0x522efd(_0x21d96c._0x2f780e)]['on']('data',_0x597d96=>_0x461702+=_0x597d96[_0x522efd(0x21c)]()),_0x167655[_0x522efd(_0x21d96c._0x2e85ef)]['on'](_0x522efd(_0x21d96c._0x2ccbbc),_0x161431=>_0xe686d1+=_0x161431[_0x522efd(0x21c)]()),_0x167655['on'](_0x522efd(_0x21d96c._0x477f62),_0x573ff5=>{const _0x297103=_0x522efd;try{const _0x4022de=JSON['parse'](_0x461702||'{}');_0x39e05a(_0x4022de);}catch(_0x4b58ae){_0x39e05a({'ok':![],'error':_0xe686d1||_0x297103(_0x40b53c._0x7bc868)+_0x297103(_0x40b53c._0x98a00a)});}}),_0x167655['on'](_0x522efd(_0x21d96c._0x1ac72b),_0x4311fb=>_0x2eb343(_0x4311fb));});}ipcMain[_0x4bdbd7(0x222)]('save-key',async(_0x1e16b6,_0x5e1e16)=>{return await callPythonDisk('--save-key',_0x5e1e16);}),ipcMain[_0x4bdbd7(0x222)](_0x4bdbd7(0x1d5),async()=>{const _0x195e38=_0x4bdbd7;return await callPythonDisk(_0x195e38(0x1fc));}),ipcMain[_0x4bdbd7(0x222)](_0x4bdbd7(0xe8),async()=>{const _0x1f1648={_0x288cce:0x103},_0x5c62f4=_0x4bdbd7;return await callPythonDisk(_0x5c62f4(_0x1f1648._0x288cce));}),ipcMain[_0x4bdbd7(0x222)]('verify-key',async(_0x116c6f,_0x385021)=>{try{const _0x575b3a=await callPythonVerify(_0x385021);return _0x575b3a;}catch(_0x253f24){return{'success':![],'message':String(_0x253f24)};}}),ipcMain[_0x4bdbd7(0x222)](_0x4bdbd7(0x129),async()=>{const _0x5d2604=_0x4bdbd7;return app[_0x5d2604(0x246)](),{'ok':!![]};}),ipcMain['handle']('window-minim'+_0x4bdbd7(0x1fd),async _0x5eb53e=>{const _0xb93f9e={_0x22c6f5:0x1c5,_0x24f244:0xa9,_0x2e3f1f:0x121,_0x49150:0x1ab,_0x42ddb1:0x12f,_0x2a0fca:0xb9},_0xf5ebcd=_0x4bdbd7;try{const _0x29021f=BrowserWindow[_0xf5ebcd(_0xb93f9e._0x22c6f5)+_0xf5ebcd(_0xb93f9e._0x24f244)](_0x5eb53e[_0xf5ebcd(_0xb93f9e._0x2e3f1f)]);if(_0x29021f&&!_0x29021f[_0xf5ebcd(0x166)]())return _0x29021f[_0xf5ebcd(_0xb93f9e._0x49150)](),{'ok':!![]};return{'ok':![],'error':_0xf5ebcd(_0xb93f9e._0x42ddb1)+_0xf5ebcd(_0xb93f9e._0x2a0fca)};}catch(_0x2b35ff){return{'ok':![],'error':String(_0x2b35ff)};}}),ipcMain['handle'](_0x4bdbd7(0x14b)+'ize',async _0x2d9d93=>{const _0x38ecaf={_0x4d91ae:0x1c5,_0x45f0d5:0x13d,_0x4da9e5:0x12f,_0x2b27b6:0xb9},_0x36b4d6=_0x4bdbd7;try{const _0x5c58c2=BrowserWindow[_0x36b4d6(_0x38ecaf._0x4d91ae)+_0x36b4d6(0xa9)](_0x2d9d93['sender']);if(_0x5c58c2&&!_0x5c58c2['isDestroyed']())return _0x5c58c2[_0x36b4d6(_0x38ecaf._0x45f0d5)](),{'ok':!![]};return{'ok':![],'error':_0x36b4d6(_0x38ecaf._0x4da9e5)+_0x36b4d6(_0x38ecaf._0x2b27b6)};}catch(_0x13f623){return{'ok':![],'error':String(_0x13f623)};}}),ipcMain['handle'](_0x4bdbd7(0x201)+_0x4bdbd7(0x148),async _0x54e4f4=>{const _0x130f8a={_0x11251c:0x1c5,_0x1d7369:0xa9,_0x1467b8:0x166,_0x3c5abd:0x173,_0x193b81:0x12f,_0x53d8c9:0xb9},_0x4b596e=_0x4bdbd7;try{const _0x1bd967=BrowserWindow[_0x4b596e(_0x130f8a._0x11251c)+_0x4b596e(_0x130f8a._0x1d7369)](_0x54e4f4[_0x4b596e(0x121)]);if(_0x1bd967&&!_0x1bd967[_0x4b596e(_0x130f8a._0x1467b8)]())return _0x1bd967[_0x4b596e(_0x130f8a._0x3c5abd)](),{'ok':!![]};return{'ok':![],'error':_0x4b596e(_0x130f8a._0x193b81)+_0x4b596e(_0x130f8a._0x53d8c9)};}catch(_0x2af553){return{'ok':![],'error':String(_0x2af553)};}}),ipcMain[_0x4bdbd7(0x222)]('window-is-ma'+_0x4bdbd7(0x15e),async _0x17455d=>{const _0x5e3c58={_0x12c6f0:0x1c5,_0x1e4797:0x166,_0x5d7e9c:0xf1},_0x3631b3=_0x4bdbd7;try{const _0x5c4be7=BrowserWindow[_0x3631b3(_0x5e3c58._0x12c6f0)+'nts'](_0x17455d[_0x3631b3(0x121)]),_0x155515=_0x5c4be7&&!_0x5c4be7[_0x3631b3(_0x5e3c58._0x1e4797)]()?_0x5c4be7[_0x3631b3(_0x5e3c58._0x5d7e9c)]():![];return{'ok':!![],'isMaximized':_0x155515};}catch(_0x128484){return{'ok':![],'error':String(_0x128484)};}}),ipcMain[_0x4bdbd7(0x222)](_0x4bdbd7(0x18f),async(_0x5d95f5,_0x976dfa)=>{const _0x528433={_0x168cd2:0x1ac,_0x1b3a9b:0xaa,_0x15b723:0xdb,_0xbda8cd:0x242,_0x19914c:0x18e,_0x13a697:0x166},_0x1ea447={_0x399a91:0xd7,_0x19f8da:0x21e,_0x1769b3:0x190},_0x12d72c={_0x2fbee2:0x1c0,_0x3f1b91:0x189},_0x3a8976={_0x560ce1:0x15d},_0x3dcf5b=_0x4bdbd7;try{if(mainAppWindow&&!mainAppWindow['isDestroyed']())return mainAppWindow[_0x3dcf5b(_0x528433._0x168cd2)](),{'ok':!![]};mainAppWindow=new BrowserWindow({'width':0x640,'height':0x384,'minWidth':0x640,'minHeight':0x384,'frame':![],'resizable':!![],'show':![],'backgroundColor':'#0d172b','title':_0x3dcf5b(_0x528433._0x1b3a9b),'icon':path['join'](__dirname,_0x3dcf5b(0x151)+_0x3dcf5b(0x172)),'webPreferences':{'preload':path[_0x3dcf5b(0x18b)](__dirname,'preload.js'),'nodeIntegration':![],'contextIsolation':!![],'spellcheck':![],'backgroundThrottling':![],'webviewTag':true}});const _0x963e0d=_0x3dcf5b(0x1b4)+path['join'](__dirname,'../public','main_app.htm'+'l')+_0x3dcf5b(_0x528433._0x15b723)+(_0x976dfa&&_0x976dfa[_0x3dcf5b(0x1f6)]?'1':'0');mainAppWindow[_0x3dcf5b(_0x528433._0xbda8cd)](_0x963e0d),mainAppWindow[_0x3dcf5b(_0x528433._0x19914c)](_0x3dcf5b(0x23d)+'w',()=>{const _0x1418ca=_0x3dcf5b;try{mainAppWindow[_0x1418ca(_0x1ea447._0x399a91)]();}catch(_0x990201){}!discordInitialized&&(discordInitialized=!![],discordRPC['connect']()[_0x1418ca(_0x1ea447._0x19f8da)](()=>{const _0x437099=_0x1418ca;console[_0x437099(0x22e)](_0x437099(_0x3a8976._0x560ce1)+'initialisÃ©');})[_0x1418ca(_0x1ea447._0x1769b3)](_0x5ce4f8=>{const _0x5ec6a6=_0x1418ca;console[_0x5ec6a6(_0x12d72c._0x2fbee2)](_0x5ec6a6(_0x12d72c._0x3f1b91)+'rd\x20RPC:',_0x5ce4f8);}));});try{mainAppWindow[_0x3dcf5b(0x1df)+'sibility'](![]);}catch(_0x395b1c){}try{if(mainWindow&&!mainWindow[_0x3dcf5b(_0x528433._0x13a697)]())mainWindow['close']();}catch(_0x557835){}return{'ok':!![]};}catch(_0x2f0963){return{'ok':![],'error':String(_0x2f0963)};}}),ipcMain[_0x4bdbd7(0x222)](_0x4bdbd7(0xfb)+'l',async(_0x1a721c,_0x5308e9)=>{const _0x40d8f4={_0x5e2809:0x1d4,_0x36f69a:0x1d4},_0x2c9e94=_0x4bdbd7;try{if(!_0x5308e9)return{'ok':![]};const _0x2d05bf=await shell[_0x2c9e94(_0x40d8f4._0x5e2809)](_0x5308e9);return console['log'](_0x2c9e94(_0x40d8f4._0x36f69a)+'\x20result\x20for',_0x5308e9,_0x2d05bf),{'ok':!![],'result':_0x2d05bf};}catch(_0x18d0e8){return console['error']('openExternal'+'\x20error',_0x18d0e8),{'ok':![],'error':String(_0x18d0e8)};}}),ipcMain[_0x4bdbd7(0x222)](_0x4bdbd7(0xfe)+_0x4bdbd7(0x10a),async()=>{const _0x472f3b={_0x37bb38:0x22e,_0x32479d:0xe0,_0x51d5d3:0x145,_0x29ab55:0x1e1,_0x37fdfa:0x1c0,_0x5b8a2d:0xa4,_0x4a47f0:0x247},_0x6060f1=_0x4bdbd7;try{console[_0x6060f1(_0x472f3b._0x37bb38)]('[IPC]\x20ðŸ§¹\x20Dema'+_0x6060f1(_0x472f3b._0x32479d)+_0x6060f1(_0x472f3b._0x51d5d3)+_0x6060f1(0x14e)+'ue');const _0x4674a9=await clearVideoCacheFromDisk();return{'ok':!![],'freedSpace':_0x4674a9,'freedMB':(_0x4674a9/0x400/0x400)[_0x6060f1(_0x472f3b._0x29ab55)](0x2)};}catch(_0x212adf){return console[_0x6060f1(_0x472f3b._0x37fdfa)](_0x6060f1(_0x472f3b._0x5b8a2d)+_0x6060f1(_0x472f3b._0x4a47f0)+'\x20cache:',_0x212adf),{'ok':![],'error':String(_0x212adf)};}}),ipcMain[_0x4bdbd7(0x222)](_0x4bdbd7(0x97)+'ze',async()=>{const _0x3a92fe={_0x1e2c6b:0x1c0,_0x34928a:0xa4,_0xb4cfa2:0x19d},_0x27a16d=_0x4bdbd7;try{const _0x45b813=await getCacheInfo();return{'ok':!![],..._0x45b813};}catch(_0x34e3a4){return console[_0x27a16d(_0x3a92fe._0x1e2c6b)](_0x27a16d(_0x3a92fe._0x34928a)+_0x27a16d(0x240)+_0x27a16d(_0x3a92fe._0xb4cfa2)+_0x27a16d(0x1dd),_0x34e3a4),{'ok':![],'error':String(_0x34e3a4)};}}),ipcMain[_0x4bdbd7(0x222)]('get-private-'+'games-json',async()=>{const _0x53e382={_0x405c90:0x22e,_0x54a9d8:0x22e,_0xa0ac3c:0x207,_0x749511:0xc8,_0x49c526:0x23f,_0x4aad6e:0x16c,_0xd2eb32:0xc8,_0x4dac27:0x24c,_0x38ba35:0xdf,_0x2c1749:0xc8,_0x2876b7:0x9e,_0x2ff800:0x10f,_0x2725b2:0xd6,_0x1fa55e:0x19e,_0x4f94f1:0x13e,_0x2426ac:0x22e,_0x26e970:0x22e,_0x976362:0x198,_0x2ed497:0x123,_0x3edeb1:0x1d1,_0x8558ba:0x22e,_0x3cab81:0x1a9,_0x235c9d:0x1c8,_0x14b228:0x214,_0x59f910:0x214,_0x2c377f:0x253,_0x1895fb:0x194,_0x5aee58:0x194,_0x2a24a6:0xa7,_0x42adfb:0xc8,_0x2668c9:0x122,_0x53afb0:0x1bb,_0x3775c9:0x22e,_0x264b7e:0x14a,_0x2ddf04:0x125,_0x3a2bca:0x214,_0x5b8e4e:0x170,_0x3b2295:0x22e,_0x5c14ce:0x147,_0x2d3c45:0x16a},_0xf08bfa=_0x4bdbd7;try{console[_0xf08bfa(_0x53e382._0x405c90)](''),console[_0xf08bfa(_0x53e382._0x54a9d8)]('='[_0xf08bfa(_0x53e382._0xa0ac3c)](0x3c)),console[_0xf08bfa(0x22e)](_0xf08bfa(_0x53e382._0x749511)+_0xf08bfa(_0x53e382._0x49c526)+'PELÃ‰\x20PAR\x20LE\x20'+_0xf08bfa(_0x53e382._0x4aad6e)),console['log'](_0xf08bfa(_0x53e382._0xd2eb32)+_0xf08bfa(_0x53e382._0x4dac27)+_0xf08bfa(0x1a8)+_0xf08bfa(_0x53e382._0x38ba35)),console[_0xf08bfa(_0x53e382._0x54a9d8)]('='[_0xf08bfa(0x207)](0x3c)),console[_0xf08bfa(0x22e)](_0xf08bfa(_0x53e382._0x2c1749)+_0xf08bfa(0x16d)+_0xf08bfa(_0x53e382._0x2876b7)+_0xf08bfa(_0x53e382._0x2ff800)+_0xf08bfa(_0x53e382._0x2725b2)+_0xf08bfa(_0x53e382._0x1fa55e)),console['log'](_0xf08bfa(_0x53e382._0xd2eb32)+_0xf08bfa(_0x53e382._0x4f94f1)+_0xf08bfa(0xff)+'mes()...'),console[_0xf08bfa(_0x53e382._0x2426ac)]('');const _0x5b1061=await getFrostAppGames();return console[_0xf08bfa(_0x53e382._0x26e970)](''),console[_0xf08bfa(_0x53e382._0x2426ac)](_0xf08bfa(_0x53e382._0x2c1749)+_0xf08bfa(_0x53e382._0x976362)+_0xf08bfa(_0x53e382._0x2ed497)),console[_0xf08bfa(0x22e)](_0xf08bfa(0xc8)+_0xf08bfa(_0x53e382._0x3edeb1),typeof _0x5b1061),console[_0xf08bfa(_0x53e382._0x8558ba)](_0xf08bfa(0xc8)+_0xf08bfa(_0x53e382._0x3cab81)+_0xf08bfa(_0x53e382._0x235c9d),Array[_0xf08bfa(_0x53e382._0x14b228)](_0x5b1061)),Array[_0xf08bfa(_0x53e382._0x59f910)](_0x5b1061)?(console[_0xf08bfa(_0x53e382._0x26e970)]('[Games\x20API]\x20'+_0xf08bfa(0xf4)+_0xf08bfa(_0x53e382._0x2c377f),_0x5b1061[_0xf08bfa(_0x53e382._0x1895fb)]),_0x5b1061[_0xf08bfa(_0x53e382._0x5aee58)]>0x0&&console[_0xf08bfa(_0x53e382._0x8558ba)](_0xf08bfa(0xc8)+_0xf08bfa(_0x53e382._0x2a24a6)+'u:',_0x5b1061[0x0]?.[_0xf08bfa(0x1c9)]||_0x5b1061[0x0])):console[_0xf08bfa(_0x53e382._0x2426ac)](_0xf08bfa(_0x53e382._0x42adfb)+_0xf08bfa(_0x53e382._0x2668c9),Object[_0xf08bfa(_0x53e382._0x53afb0)](_0x5b1061||{})[_0xf08bfa(0x124)](0x0,0x5)),console[_0xf08bfa(_0x53e382._0x3775c9)]('='[_0xf08bfa(0x207)](0x3c)),console[_0xf08bfa(_0x53e382._0x405c90)](_0xf08bfa(_0x53e382._0xd2eb32)+_0xf08bfa(_0x53e382._0x264b7e)+_0xf08bfa(_0x53e382._0x2ddf04)+'nnÃ©es\x20au\x20ren'+'derer'),console[_0xf08bfa(0x22e)]('[Games\x20API]\x20'+'ðŸ“¤\x20Envoi\x20de',Array[_0xf08bfa(_0x53e382._0x3a2bca)](_0x5b1061)?_0x5b1061['length']:'?',_0xf08bfa(_0x53e382._0x5b8e4e)),console[_0xf08bfa(0x22e)]('='['repeat'](0x3c)),console[_0xf08bfa(_0x53e382._0x3b2295)](''),{'success':!![],'data':_0x5b1061};}catch(_0x8757b9){return console['error'](''),console['error']('âŒ'['repeat'](0x1e)),console['error'](_0xf08bfa(_0x53e382._0x5c14ce)+'\x20ERREUR\x20CRIT'+_0xf08bfa(_0x53e382._0x2d3c45),_0x8757b9['message']),console['error'](_0xf08bfa(0x147)+'\x20Stack:',_0x8757b9['stack']),console[_0xf08bfa(0x1c0)]('âŒ'[_0xf08bfa(_0x53e382._0xa0ac3c)](0x1e)),console[_0xf08bfa(0x1c0)](''),{'success':![],'error':_0x8757b9['message']};}}),ipcMain[_0x4bdbd7(0x222)](_0x4bdbd7(0x221)+'ibrary',async()=>{const _0x132618={_0x408768:0x1e4,_0x1b42c4:0x213,_0x110563:0x134,_0x435835:0x1ec,_0x45c18e:0x18b,_0x557274:0x18b,_0x282f08:0xa2,_0x4dd815:0x9d,_0x2919e1:0x228,_0x47bec3:0x1ec,_0x17b738:0x101,_0x4bce4f:0x229,_0x3d8e69:0x205,_0x5e7b91:0x228,_0xa20e82:0x1e6,_0x58500d:0x241,_0x5e8844:0x1fb,_0x264f05:0x19f,_0x2a45c7:0x152,_0x116b58:0x1ec},_0x533c22=_0x4bdbd7;try{const _0x358499=[];if(process[_0x533c22(_0x132618._0x408768)]===_0x533c22(_0x132618._0x1b42c4))for(let _0x18b452=0x41;_0x18b452<=0x5a;_0x18b452++){const _0xc336f7=String[_0x533c22(_0x132618._0x110563)](_0x18b452)+':\x5c';_0x358499[_0x533c22(_0x132618._0x435835)](_0xc336f7);}else _0x358499[_0x533c22(0x1ec)](_0x533c22(0x161),'/media',os[_0x533c22(0x1f1)]());try{const _0x1de07f=path[_0x533c22(_0x132618._0x45c18e)](os['homedir'](),_0x533c22(0x1c7)),_0x22f39c=path[_0x533c22(_0x132618._0x557274)](_0x1de07f,_0x533c22(_0x132618._0x282f08));fs[_0x533c22(0x229)](_0x22f39c)&&fs[_0x533c22(_0x132618._0x4dd815)](_0x22f39c)[_0x533c22(_0x132618._0x2919e1)]()&&_0x358499[_0x533c22(_0x132618._0x47bec3)](_0x22f39c);}catch(_0x5b1e28){}const _0x584e70=[];for(const _0x56633b of _0x358499){try{const _0x2c2628=path[_0x533c22(_0x132618._0x45c18e)](_0x56633b,'sroff-crack-game');if(fs[_0x533c22(_0x132618._0x4bce4f)](_0x2c2628)&&fs[_0x533c22(_0x132618._0x4dd815)](_0x2c2628)[_0x533c22(_0x132618._0x2919e1)]()){const _0x37a380=fs[_0x533c22(_0x132618._0x3d8e69)](_0x2c2628,{'withFileTypes':!![]});for(const _0x438f9b of _0x37a380){if(!_0x438f9b[_0x533c22(_0x132618._0x5e7b91)]())continue;const _0x3d0755=path[_0x533c22(0x18b)](_0x2c2628,_0x438f9b['name']),_0x281b5a=[_0x533c22(_0x132618._0xa20e82),_0x533c22(0x20d),_0x533c22(_0x132618._0x58500d),_0x533c22(_0x132618._0x5e8844),_0x533c22(0x192),_0x533c22(_0x132618._0x264f05)];let _0x1380cf=null;for(const _0x28f04e of _0x281b5a){const _0x3cfd01=path['join'](_0x3d0755,_0x28f04e);if(fs['existsSync'](_0x3cfd01)&&fs[_0x533c22(_0x132618._0x4dd815)](_0x3cfd01)[_0x533c22(_0x132618._0x2a45c7)]()){_0x1380cf=_0x3cfd01;break;}}_0x584e70[_0x533c22(_0x132618._0x116b58)]({'title':_0x438f9b['name'],'path':_0x3d0755,'image':_0x1380cf});}}}catch(_0x542abc){}}return{'ok':!![],'games':_0x584e70};}catch(_0x5cdb84){return{'ok':![],'error':String(_0x5cdb84)};}}),ipcMain[_0x4bdbd7(0x222)](_0x4bdbd7(0x1f7)+_0x4bdbd7(0x164),async(_0x5cf8a1,_0x4308ad)=>{const _0x10d1c4={_0xd3eff5:0x128,_0x454067:0x134,_0x1851e1:0x1ec,_0x1b2902:0x1f1,_0x66e460:0x10d,_0x1afb6b:0x12a,_0x4de009:0x19b},_0x3fa11d={_0x2b0d97:0xd8},_0x1b31d4=_0x4bdbd7;try{if(!_0x4308ad||typeof _0x4308ad!==_0x1b31d4(_0x10d1c4._0xd3eff5))return{'ok':![],'error':'Invalid\x20path'};const _0xea46c6=path['resolve'](_0x4308ad),_0x40f132=[];for(let _0x126a07=0x41;_0x126a07<=0x5a;_0x126a07++){const _0x398fb3=String[_0x1b31d4(_0x10d1c4._0x454067)](_0x126a07)+':\x5c';_0x40f132[_0x1b31d4(_0x10d1c4._0x1851e1)](path['join'](_0x398fb3,'sroff-crack-game'));}try{_0x40f132['push'](path['join'](os[_0x1b31d4(_0x10d1c4._0x1b2902)](),'.FrostApp',_0x1b31d4(0xa2)));}catch(_0x328f8e){}const _0x31b55a=_0x40f132[_0x1b31d4(_0x10d1c4._0x66e460)](_0x41095c=>{const _0x45c6f4=_0x1b31d4;try{return _0xea46c6['startsWith'](path['resolve'](_0x41095c)+path[_0x45c6f4(_0x3fa11d._0x2b0d97)])||_0xea46c6===path[_0x45c6f4(0x139)](_0x41095c);}catch(_0xbdaf29){return![];}});if(!_0x31b55a)return{'ok':![],'error':_0x1b31d4(0x115)+_0x1b31d4(_0x10d1c4._0x1afb6b)};return fs[_0x1b31d4(_0x10d1c4._0x4de009)](_0xea46c6,{'recursive':!![],'force':!![]}),{'ok':!![]};}catch(_0xe53d82){return{'ok':![],'error':String(_0xe53d82)};}}),ipcMain['handle'](_0x4bdbd7(0x10c)+_0x4bdbd7(0xcf),async(_0x5842b2,_0x2876ad)=>{const _0x7a3695={_0x30e552:0x229,_0x2c0833:0x20c},_0x22293c={_0x572af0:0x205,_0x23de83:0x18b,_0x1c8acd:0x20a,_0xc7dc46:0x13a,_0x3546d1:0x1b7,_0x5e68e5:0x152,_0x1beddc:0x24e,_0x515105:0x156,_0x4b42bb:0x22a,_0x14d8f9:0x1b7,_0x285dc2:0x1e9,_0x427148:0xa0},_0x15b6e3=_0x4bdbd7;try{if(!_0x2876ad||!fs[_0x15b6e3(_0x7a3695._0x30e552)](_0x2876ad))return{'ok':![],'error':_0x15b6e3(_0x7a3695._0x2c0833)+'ound'};const _0x4da14a=[],_0x7a7b19=0x3;function _0x3cdfe0(_0x2b0375,_0x293b63){const _0x4d693f=_0x15b6e3;if(_0x293b63>_0x7a7b19)return;let _0x5dc43e=[];try{_0x5dc43e=fs[_0x4d693f(_0x22293c._0x572af0)](_0x2b0375,{'withFileTypes':!![]});}catch(_0x1c0bef){return;}for(const _0x4a6023 of _0x5dc43e){try{const _0x175b20=path[_0x4d693f(_0x22293c._0x23de83)](_0x2b0375,_0x4a6023[_0x4d693f(0xbf)]);if(_0x4a6023['isDirectory']()&&[_0x4d693f(0x132)+'t',_0x4d693f(_0x22293c._0x1c8acd),_0x4d693f(_0x22293c._0xc7dc46),'_redist'][_0x4d693f(_0x22293c._0x3546d1)](String(_0x4a6023['name']||'')[_0x4d693f(0x156)]()))continue;if(_0x4a6023[_0x4d693f(_0x22293c._0x5e68e5)]()){const _0xeb00ad=String(path[_0x4d693f(_0x22293c._0x1beddc)](_0x175b20)||'')[_0x4d693f(_0x22293c._0x515105)]();if([_0x4d693f(_0x22293c._0x4b42bb),'.bat',_0x4d693f(0xc0)][_0x4d693f(_0x22293c._0x14d8f9)](_0xeb00ad)){const _0x5e58c7=String(path[_0x4d693f(_0x22293c._0x285dc2)](_0x175b20)||'')[_0x4d693f(0x156)]();if(['crashpad_han'+'dler.exe','unitycrashha'+_0x4d693f(_0x22293c._0x427148)][_0x4d693f(_0x22293c._0x14d8f9)](_0x5e58c7))continue;_0x4da14a['push'](_0x175b20);}}else _0x4a6023['isDirectory']()&&_0x3cdfe0(_0x175b20,_0x293b63+0x1);}catch(_0x16e835){}}}return _0x3cdfe0(_0x2876ad,0x0),{'ok':!![],'executables':_0x4da14a};}catch(_0x54b415){return{'ok':![],'error':String(_0x54b415)};}}),ipcMain['handle']('launch-execu'+'table',async(_0x462463,_0x11ba0e)=>{const _0x99037f={_0xed6388:0x191,_0x46143e:0x232,_0x10a374:0x1f2,_0x3792d2:0x237,_0x4d4b0f:0x229,_0x9dad56:0x22e,_0x34e71e:0xf7,_0x1b27a3:0x23a,_0x33c1b4:0x102,_0x42553f:0x185,_0x823b79:0x157,_0xdb3a3e:0xd0,_0xf7fad8:0x216,_0x59a358:0x1ba,_0x36e30d:0x174,_0x69f71:0x10b,_0x2b31ca:0x1b6,_0x3c6919:0x114,_0x1ab12b:0x1b0,_0x47f0b9:0x16e,_0x308c9c:0x194,_0x5978d6:0x1a0,_0x2717a7:0x220,_0x667990:0x24f,_0x581458:0xe5,_0x4fced5:0x14c,_0x37f329:0x17c,_0x14b064:0x180,_0x2c11cb:0x250,_0x28f745:0x9a,_0x1a31e2:0x9c,_0x94b0a7:0x11c,_0x1ee0dc:0x98,_0x4c2ec0:0x17d,_0x5e823d:0x24b,_0xe4b730:0x1cb,_0x4d3c1d:0x21d,_0x19896f:0x1e2,_0x82b146:0x150,_0x4715e0:0xf7,_0x3348d6:0x106,_0x29b583:0x22e,_0xa68fc6:0x213,_0x3b698a:0x150,_0x33a0df:0x1e2,_0x2eaddf:0x1f2,_0x3da3ed:0x150},_0x3f4be2=_0x4bdbd7;try{if(!_0x11ba0e||!fs['existsSync'](_0x11ba0e))return{'ok':![],'error':_0x3f4be2(_0x99037f._0xed6388)+_0x3f4be2(_0x99037f._0x46143e)};const _0x4af73d=path[_0x3f4be2(_0x99037f._0x10a374)](_0x11ba0e),_0x2e2931=path[_0x3f4be2(0x18b)](_0x4af73d,_0x3f4be2(_0x99037f._0x3792d2)+'otection.jso'+'n');if(fs[_0x3f4be2(_0x99037f._0x4d4b0f)](_0x2e2931)){console[_0x3f4be2(_0x99037f._0x9dad56)](_0x3f4be2(_0x99037f._0x34e71e)+'\x20protÃ©gÃ©\x20dÃ©t'+_0x3f4be2(_0x99037f._0x1b27a3)+_0x3f4be2(_0x99037f._0x33c1b4)+'uncher\x20sÃ©cur'+_0x3f4be2(_0x99037f._0x42553f));const _0x464ad0=require(_0x3f4be2(_0x99037f._0x823b79)),_0x30f370=Date[_0x3f4be2(_0x99037f._0xdb3a3e)]()/0x3e8,_0x56e2ca='FROSTAPP_V5_'+_0x3f4be2(_0x99037f._0xf7fad8);let _0x4055a0=_0x3f4be2(_0x99037f._0x59a358)+_0x3f4be2(_0x99037f._0x36e30d);try{const {execSync:_0x40c123}=require(_0x3f4be2(_0x99037f._0x69f71)+'s'),_0x1f29d9=_0x40c123(_0x3f4be2(_0x99037f._0x2b31ca)+_0x3f4be2(_0x99037f._0x3c6919),{'encoding':_0x3f4be2(_0x99037f._0x1ab12b)}),_0x10e9c6=_0x1f29d9[_0x3f4be2(0x1a0)]()[_0x3f4be2(_0x99037f._0x47f0b9)]('\x0a');_0x10e9c6[_0x3f4be2(_0x99037f._0x308c9c)]>=0x2&&(_0x4055a0=_0x10e9c6[0x1][_0x3f4be2(_0x99037f._0x5978d6)]());}catch(_0x25f332){console[_0x3f4be2(_0x99037f._0x2717a7)](_0x3f4be2(_0x99037f._0x667990)+_0x3f4be2(_0x99037f._0x581458)+_0x3f4be2(_0x99037f._0x4fced5)+_0x3f4be2(0x12b)+_0x3f4be2(_0x99037f._0x37f329)+'me'),_0x4055a0=require('os')[_0x3f4be2(_0x99037f._0x14b064)]()||'FROSTAPP_DEF'+'AULT';}const _0x1e877d=_0x30f370+':'+_0x56e2ca+':'+_0x4055a0,_0x55ba07=_0x464ad0[_0x3f4be2(_0x99037f._0x2c11cb)](_0x3f4be2(_0x99037f._0x28f745))['update'](_0x1e877d)[_0x3f4be2(_0x99037f._0x1a31e2)](_0x3f4be2(0x1ea)),_0x5cdf58=_0x30f370+':'+_0x55ba07,_0x3575cc=getResourcePath(_0x3f4be2(_0x99037f._0x94b0a7)+_0x3f4be2(_0x99037f._0x1ee0dc)),_0x1469bf=path[_0x3f4be2(0x1e9)](_0x11ba0e),_0x50a612=[_0x3575cc,_0x3f4be2(_0x99037f._0x4c2ec0),_0x3f4be2(_0x99037f._0x5e823d)+'r',_0x4af73d,_0x3f4be2(0x154),_0x1469bf,_0x3f4be2(_0x99037f._0xe4b730),_0x56e2ca,_0x3f4be2(_0x99037f._0x4d3c1d),_0x5cdf58],_0x436d9e=spawn(pythonExe,_0x50a612,{'detached':!![],'stdio':_0x3f4be2(_0x99037f._0x19896f),'windowsHide':!![]});return _0x436d9e[_0x3f4be2(_0x99037f._0x82b146)](),console[_0x3f4be2(0x22e)](_0x3f4be2(_0x99037f._0x4715e0)+'\x20protÃ©gÃ©\x20lan'+_0x3f4be2(0x200)+_0x3f4be2(_0x99037f._0x3348d6)),{'ok':!![],'protected':!![]};}else{console[_0x3f4be2(_0x99037f._0x29b583)](_0x3f4be2(_0x99037f._0x34e71e)+_0x3f4be2(0x112)+_0x3f4be2(0x107)+'\x20standard');if(process['platform']===_0x3f4be2(_0x99037f._0xa68fc6)){const _0x2dff53=spawn(_0x3f4be2(0x178),['/c','start','\x22\x22',_0x11ba0e],{'detached':!![],'windowsHide':!![],'stdio':_0x3f4be2(0x1e2)});return _0x2dff53[_0x3f4be2(_0x99037f._0x3b698a)](),{'ok':!![],'protected':![]};}else{const _0x264454=spawn(_0x11ba0e,{'detached':!![],'stdio':_0x3f4be2(_0x99037f._0x33a0df),'cwd':path[_0x3f4be2(_0x99037f._0x2eaddf)](_0x11ba0e)});return _0x264454[_0x3f4be2(_0x99037f._0x3da3ed)](),{'ok':!![],'protected':![]};}}}catch(_0x18befe){return{'ok':![],'error':String(_0x18befe)};}});const exeConfigFile=path[_0x4bdbd7(0x18b)](os[_0x4bdbd7(0x1f1)](),_0x4bdbd7(0x1c7),_0x4bdbd7(0xb7)+'on');function _loadExeMappings(){const _0x17557b={_0x44ed7a:0x255,_0x5c2725:0xb8},_0x4999a4=_0x4bdbd7;try{if(!fs['existsSync'](exeConfigFile))return{};const _0x19791d=fs[_0x4999a4(_0x17557b._0x44ed7a)](exeConfigFile,'utf8');return JSON[_0x4999a4(_0x17557b._0x5c2725)](_0x19791d||'{}');}catch(_0x1fd3e3){return{};}}function _saveExeMappings(_0x207752){const _0x19a812={_0x489d1b:0x1c4,_0x4937ca:0xe6,_0x3e6380:0x1ed,_0x356030:0xb3},_0x171850=_0x4bdbd7;try{const _0x1e14a1=path[_0x171850(0x1f2)](exeConfigFile);return fs[_0x171850(_0x19a812._0x489d1b)](_0x1e14a1,{'recursive':!![]}),fs[_0x171850(_0x19a812._0x4937ca)+'c'](exeConfigFile,JSON[_0x171850(_0x19a812._0x3e6380)](_0x207752,null,0x2),_0x171850(_0x19a812._0x356030)),!![];}catch(_0xcea956){return![];}}ipcMain[_0x4bdbd7(0x222)](_0x4bdbd7(0xbb)+_0x4bdbd7(0x1c3),async(_0x387c10,_0x2bf2b0,_0x1fa76c)=>{const _0x1e547d={_0x3657ab:0x1a4},_0x12b590=_0x4bdbd7;try{if(!_0x2bf2b0||!_0x1fa76c)return{'ok':![],'error':_0x12b590(_0x1e547d._0x3657ab)};const _0x1e80e5=_loadExeMappings();_0x1e80e5[_0x2bf2b0]=_0x1fa76c;const _0xe23189=_saveExeMappings(_0x1e80e5);return _0xe23189?{'ok':!![]}:{'ok':![],'error':'Write\x20failed'};}catch(_0x40fb5e){return{'ok':![],'error':String(_0x40fb5e)};}}),ipcMain[_0x4bdbd7(0x222)](_0x4bdbd7(0x1be)+'pings',async()=>{try{const _0x15dbfc=_loadExeMappings();return{'ok':!![],'mappings':_0x15dbfc};}catch(_0x3e4fc5){return{'ok':![],'error':String(_0x3e4fc5)};}}),ipcMain['handle']('open-folder',async(_0x1d3ebc,_0x334c22)=>{const _0x5c02a1={_0x317a4a:0x229,_0x189487:0xc4,_0x95eac9:0x1e4,_0x274abd:0xbe,_0xba6cd:0x20e,_0x30768d:0xd1,_0x4cfad7:0x230},_0x3001f7=_0x4bdbd7;try{if(!_0x334c22||!fs[_0x3001f7(_0x5c02a1._0x317a4a)](_0x334c22))return{'ok':![],'error':'Folder\x20not\x20f'+_0x3001f7(_0x5c02a1._0x189487)};if(process[_0x3001f7(_0x5c02a1._0x95eac9)]==='win32')return spawn(_0x3001f7(_0x5c02a1._0x274abd),[_0x334c22]),{'ok':!![]};else return process[_0x3001f7(_0x5c02a1._0x95eac9)]===_0x3001f7(_0x5c02a1._0xba6cd)?(spawn(_0x3001f7(_0x5c02a1._0x30768d),[_0x334c22]),{'ok':!![]}):(spawn(_0x3001f7(_0x5c02a1._0x4cfad7),[_0x334c22]),{'ok':!![]});}catch(_0x4c05f2){return{'ok':![],'error':String(_0x4c05f2)};}}),ipcMain[_0x4bdbd7(0x222)]('create-deskt'+_0x4bdbd7(0xd9),async(_0x4bb8ba,_0x459761,_0x118099)=>{const _0x3f39cc={_0x3bc4ae:0x229,_0x415584:0x191,_0x4aed82:0x182,_0xb3f983:0x111,_0x3dd268:0x193,_0x1f3237:0x1e4,_0x15af4d:0x213,_0x2133b7:0x160,_0x26a22d:0x1d3,_0x111c86:0x21b,_0x23d936:0xd5,_0x5106ef:0x223,_0x29ea92:0x11a,_0x3ab53a:0x225,_0x3195e5:0x1f2,_0x24021b:0xe2,_0x51fb42:0x199,_0x145319:0x1cf,_0x1b065a:0x126,_0x3b93e1:0x187,_0x28ff43:0x1c0},_0x3a15f9={_0xc34b7:0x1a3,_0x34d685:0x1c0},_0x405ea2={_0x179243:0x137},_0x199f50=_0x4bdbd7;try{if(!_0x118099||!fs[_0x199f50(_0x3f39cc._0x3bc4ae)](_0x118099))return{'ok':![],'error':_0x199f50(_0x3f39cc._0x415584)+'ot\x20found'};const _0xc4ffb4=app[_0x199f50(_0x3f39cc._0x4aed82)]('desktop'),_0x5df917=_0x459761[_0x199f50(_0x3f39cc._0xb3f983)](/[<>:"/\\|?*]/g,''),_0x537e77=path['join'](_0xc4ffb4,_0x5df917+_0x199f50(_0x3f39cc._0x3dd268));if(process[_0x199f50(_0x3f39cc._0x1f3237)]===_0x199f50(_0x3f39cc._0x15af4d)){const _0x853b16='\x0a\x20\x20\x20\x20\x20\x20\x20\x20$Ws'+_0x199f50(0x15f)+_0x199f50(_0x3f39cc._0x2133b7)+_0x199f50(0x17e)+'pt.Shell;\x0a\x20\x20'+_0x199f50(_0x3f39cc._0x26a22d)+_0x199f50(0xc7)+_0x199f50(_0x3f39cc._0x111c86)+'ortcut(\x22'+_0x537e77+('\x22);\x0a\x20\x20\x20\x20\x20\x20\x20\x20'+_0x199f50(0x218)+_0x199f50(_0x3f39cc._0x23d936))+_0x118099+(_0x199f50(_0x3f39cc._0x5106ef)+_0x199f50(_0x3f39cc._0x29ea92)+_0x199f50(_0x3f39cc._0x3ab53a)+_0x199f50(0xbc))+path[_0x199f50(_0x3f39cc._0x3195e5)](_0x118099)+(_0x199f50(_0x3f39cc._0x5106ef)+_0x199f50(_0x3f39cc._0x24021b)+'e()\x0a\x20\x20\x20\x20\x20\x20'),_0x1d36e3=spawn('powershell',[_0x199f50(_0x3f39cc._0x51fb42),'-ExecutionPo'+_0x199f50(_0x3f39cc._0x145319),'Bypass',_0x199f50(_0x3f39cc._0x1b065a),_0x853b16]);return new Promise(_0x168c63=>{const _0x244ca7=_0x199f50;_0x1d36e3['on'](_0x244ca7(_0x3a15f9._0xc34b7),_0x1e1cb9=>{const _0x47dcec=_0x244ca7;_0x1e1cb9===0x0?_0x168c63({'ok':!![],'path':_0x537e77}):_0x168c63({'ok':![],'error':_0x47dcec(_0x405ea2._0x179243)+'xited\x20with\x20c'+'ode\x20'+_0x1e1cb9});}),_0x1d36e3['on'](_0x244ca7(_0x3a15f9._0x34d685),_0x1fee80=>{_0x168c63({'ok':![],'error':_0x1fee80['message']});});});}else return{'ok':![],'error':_0x199f50(0x22f)+'d\x20on\x20this\x20pl'+_0x199f50(_0x3f39cc._0x3b93e1)};}catch(_0xea85b){return console[_0x199f50(_0x3f39cc._0x28ff43)]('Error\x20creati'+'ng\x20shortcut:',_0xea85b),{'ok':![],'error':_0xea85b[_0x199f50(0x227)]};}}),ipcMain[_0x4bdbd7(0x222)](_0x4bdbd7(0x116)+_0x4bdbd7(0xd9),async(_0xaa5e06,_0x164198)=>{const _0x2124fd={_0x1722b5:0x11d,_0x5656e6:0x182,_0x377ef9:0x111,_0x2987c0:0x18b,_0x4a4ebf:0x193,_0x51aa3e:0x229,_0x23033a:0x1c0},_0x12c7ca=_0x4bdbd7;try{if(!_0x164198)return{'ok':![],'error':_0x12c7ca(_0x2124fd._0x1722b5)+'ed'};const _0x1a499b=app[_0x12c7ca(_0x2124fd._0x5656e6)]('desktop'),_0x4c9185=_0x164198[_0x12c7ca(_0x2124fd._0x377ef9)](/[<>:"/\\|?*]/g,''),_0x512bde=path[_0x12c7ca(_0x2124fd._0x2987c0)](_0x1a499b,_0x4c9185+_0x12c7ca(_0x2124fd._0x4a4ebf));return fs[_0x12c7ca(_0x2124fd._0x51aa3e)](_0x512bde)?(fs[_0x12c7ca(0x1d6)](_0x512bde),{'ok':!![],'deleted':!![]}):{'ok':!![],'deleted':![]};}catch(_0x2bf179){return console[_0x12c7ca(_0x2124fd._0x23033a)]('Error\x20deleti'+'ng\x20shortcut:',_0x2bf179),{'ok':![],'error':_0x2bf179[_0x12c7ca(0x227)]};}}),ipcMain['handle'](_0x4bdbd7(0x211)+'apping',async(_0x8e28b9,_0x5859e8)=>{const _0x475464={_0xc207c9:0x155,_0x1c51db:0x252,_0x409c56:0xea},_0x80755a=_0x4bdbd7;try{if(!_0x5859e8)return{'ok':![],'error':_0x80755a(_0x475464._0xc207c9)+'e'};const _0x34e787=_loadExeMappings();if(_0x34e787&&Object['prototype'][_0x80755a(_0x475464._0x1c51db)+'ty'][_0x80755a(_0x475464._0x409c56)](_0x34e787,_0x5859e8)){delete _0x34e787[_0x5859e8];const _0x46ed51=_saveExeMappings(_0x34e787);return _0x46ed51?{'ok':!![]}:{'ok':![],'error':_0x80755a(0xee)};}return{'ok':!![]};}catch(_0x474930){return{'ok':![],'error':String(_0x474930)};}}),ipcMain[_0x4bdbd7(0x222)]('pick-executa'+_0x4bdbd7(0x1e7),async(_0x3f574f,_0x3dd884)=>{const _0x31a4a8={_0x315098:0x1f1,_0x1c7022:0x13f,_0x3abace:0x188,_0xf24f1a:0x21f,_0x104ee2:0x19c,_0x466e03:0x1db,_0x3a236b:0x178,_0x522969:0x142,_0x254688:0xc3,_0x5230b5:0x99,_0xf87837:0x194},_0x4be92b=_0x4bdbd7;try{const _0x58f87a=_0x3dd884&&fs['existsSync'](_0x3dd884)?_0x3dd884:os[_0x4be92b(_0x31a4a8._0x315098)](),_0x4e21f3=await dialog[_0x4be92b(_0x31a4a8._0x1c7022)+'og']({'title':_0x4be92b(_0x31a4a8._0x3abace)+_0x4be92b(_0x31a4a8._0xf24f1a)+'de\x20lancement','defaultPath':_0x58f87a,'properties':[_0x4be92b(_0x31a4a8._0x104ee2)],'filters':[{'name':'Executables','extensions':[_0x4be92b(0xa1),_0x4be92b(_0x31a4a8._0x466e03),_0x4be92b(_0x31a4a8._0x3a236b)]},{'name':_0x4be92b(_0x31a4a8._0x522969),'extensions':['*']}]});if(_0x4e21f3[_0x4be92b(_0x31a4a8._0x254688)]||!_0x4e21f3[_0x4be92b(_0x31a4a8._0x5230b5)]||!_0x4e21f3[_0x4be92b(0x99)][_0x4be92b(_0x31a4a8._0xf87837)])return{'ok':![],'canceled':!![]};return{'ok':!![],'path':_0x4e21f3['filePaths'][0x0]};}catch(_0x5f12ca){return{'ok':![],'error':String(_0x5f12ca)};}});function normalizeDownloadUrl(_0x1e98d9){const _0x8d493b={_0x2b7442:0x128,_0x141253:0x1a0},_0x497f69=_0x4bdbd7;if(!_0x1e98d9||typeof _0x1e98d9!==_0x497f69(_0x8d493b._0x2b7442))return _0x1e98d9;const _0x21079c=_0x1e98d9[_0x497f69(_0x8d493b._0x141253)]();return _0x21079c;}const activeDownloads=new Map();ipcMain['handle'](_0x4bdbd7(0x113)+_0x4bdbd7(0x1ca),async(_0x196c5e,_0x18e35c)=>{const _0x5b9143={_0x4d39db:0x1e8,_0x5316e4:0x239,_0x544cc5:0x133,_0x5c8763:0x1fe,_0x2ec829:0xdd,_0x5dc298:0x22e,_0x4eeca3:0x229,_0x29a226:0x245,_0x531fc7:0xf2,_0x196b78:0x22e,_0x1e1f53:0x163},_0x128a7d={_0x5a3322:0x1a3},_0x31f654={_0x1fdd9a:0x21c,_0x309f8f:0x22e,_0x4deb6a:0xdd},_0x448adc=_0x4bdbd7;try{const _0x5d422a=normalizeDownloadUrl(_0x18e35c),_0x19381b=getResourcePath(_0x448adc(_0x5b9143._0x4d39db)+_0x448adc(0xb0)+'py');console[_0x448adc(0x22e)]('[Download]\x20D'+'Ã©tection\x20typ'+_0x448adc(_0x5b9143._0x5316e4),_0x5d422a),console['log'](_0x448adc(_0x5b9143._0x544cc5)+_0x448adc(_0x5b9143._0x5c8763)+':',_0x19381b),console['log'](_0x448adc(_0x5b9143._0x2ec829)+'ython\x20exe:',pythonExe),console[_0x448adc(_0x5b9143._0x5dc298)]('[Download]\x20S'+'cript\x20existe'+':',fs[_0x448adc(_0x5b9143._0x4eeca3)](_0x19381b));const _0x1240a0=spawn(pythonExe,[_0x19381b,'detect_type',_0x5d422a],{'windowsHide':!![]});let _0x26248d='',_0x116600='';return _0x1240a0[_0x448adc(_0x5b9143._0x29a226)]['on']('data',_0xd720ba=>{const _0x5483bc=_0x448adc,_0x3db83f=_0xd720ba[_0x5483bc(_0x31f654._0x1fdd9a)]();console[_0x5483bc(_0x31f654._0x309f8f)](_0x5483bc(_0x31f654._0x4deb6a)+'ython\x20stdout'+':',_0x3db83f),_0x26248d+=_0x3db83f;}),_0x1240a0[_0x448adc(_0x5b9143._0x531fc7)]['on']('data',_0x499ffe=>{const _0x3a88e2=_0x448adc,_0x2d2442=_0x499ffe[_0x3a88e2(0x21c)]();console['log'](_0x3a88e2(0xdd)+_0x3a88e2(0x1f0)+':',_0x2d2442),_0x116600+=_0x2d2442;}),new Promise(_0x3b8a95=>{const _0x5c5944={_0x39be06:0xaf,_0x274883:0xb8,_0x262ee1:0x1b5,_0x1bbd4c:0xae,_0x476c62:0x1ce,_0x292675:0x15c,_0x3353e4:0xe4,_0x1e4be8:0x163},_0x10cfe9=_0x448adc;_0x1240a0['on'](_0x10cfe9(_0x128a7d._0x5a3322),_0x5a3d27=>{const _0x12b80e=_0x10cfe9;console[_0x12b80e(0x22e)](_0x12b80e(0xdd)+'rocess\x20termi'+_0x12b80e(_0x5c5944._0x39be06)+':',_0x5a3d27);try{if(_0x5a3d27===0x0&&_0x26248d){const _0x5c6c3b=JSON[_0x12b80e(_0x5c5944._0x274883)](_0x26248d);console[_0x12b80e(0x22e)](_0x12b80e(_0x5c5944._0x262ee1)+_0x12b80e(_0x5c5944._0x1bbd4c),_0x5c6c3b),_0x3b8a95({'ok':!![],..._0x5c6c3b,'url':_0x5c6c3b[_0x12b80e(_0x5c5944._0x476c62)]||_0x5d422a});}else console['log'](_0x12b80e(0x163)+_0x12b80e(_0x5c5944._0x292675),_0x116600||_0x12b80e(_0x5c5944._0x3353e4)+'r'),_0x3b8a95({'ok':![],'error':_0x116600||_0x12b80e(_0x5c5944._0x3353e4)+'r'});}catch(_0x13c82f){console['log'](_0x12b80e(_0x5c5944._0x1e4be8)+'xception:',_0x13c82f),_0x3b8a95({'ok':![],'error':String(_0x13c82f)});}});});}catch(_0x2d4390){return console[_0x448adc(_0x5b9143._0x196b78)](_0x448adc(_0x5b9143._0x1e1f53)+_0x448adc(0xd3)+_0x448adc(0x131),_0x2d4390),{'ok':![],'error':String(_0x2d4390)};}}),ipcMain[_0x4bdbd7(0x222)](_0x4bdbd7(0x231),async()=>{const _0x334259={_0x353fcc:0x245,_0x4ed2df:0x14f,_0x392172:0xf2},_0x921ed={_0x3b96ff:0x1a3},_0x32bdb5=_0x4bdbd7;try{const _0x1ff0b8=getResourcePath('python/downl'+_0x32bdb5(0xb0)+'py'),_0x31935c=spawn(pythonExe,[_0x1ff0b8,'get_disks'],{'windowsHide':!![]});let _0x33231f='',_0xeb9449='';return _0x31935c[_0x32bdb5(_0x334259._0x353fcc)]['on'](_0x32bdb5(_0x334259._0x4ed2df),_0x537335=>_0x33231f+=_0x537335[_0x32bdb5(0x21c)]()),_0x31935c[_0x32bdb5(_0x334259._0x392172)]['on'](_0x32bdb5(_0x334259._0x4ed2df),_0x18e64e=>_0xeb9449+=_0x18e64e['toString']()),new Promise(_0x58e3db=>{const _0x3dd1a3={_0xad6a53:0xb8,_0x431355:0xe4},_0x2a931d=_0x32bdb5;_0x31935c['on'](_0x2a931d(_0x921ed._0x3b96ff),_0x38a08a=>{const _0x1be805=_0x2a931d;try{if(_0x38a08a===0x0&&_0x33231f){const _0x4446bb=JSON[_0x1be805(_0x3dd1a3._0xad6a53)](_0x33231f);_0x58e3db({'ok':!![],..._0x4446bb});}else _0x58e3db({'ok':![],'error':_0xeb9449||_0x1be805(_0x3dd1a3._0x431355)+'r'});}catch(_0x21d01e){_0x58e3db({'ok':![],'error':String(_0x21d01e)});}});});}catch(_0x100dfd){return{'ok':![],'error':String(_0x100dfd)};}}),ipcMain[_0x4bdbd7(0x222)]('start-downlo'+'ad',async(_0x58e55e,_0x161722)=>{const _0x53aa93={_0x3bef62:0x1d2,_0x458866:0xcb,_0x34bc03:0x1c2,_0x408532:0x20f,_0x4f2419:0xdc,_0x522828:0x1c4,_0x4f4285:0x1e8,_0x4b2e06:0xb0,_0x527c64:0x204,_0x38f3ab:0x15b,_0x43e111:0x133,_0x411e10:0x15a,_0x5a7132:0x1d9,_0x4c6c73:0x22e,_0x3a337e:0xe1,_0x57eb15:0x203,_0x3934c2:0x1b2,_0x566a00:0x135,_0x2f628c:0x184,_0x140379:0xa5,_0x5c5c6b:0x245},_0x14f980={_0x169751:0x171,_0x1b96f4:0xcd,_0x1dfeb1:0x17a,_0x1e20b2:0x181,_0x25b2b9:0x1f3,_0x27f7c2:0x158,_0xc9cf60:0x254,_0x58a00b:0x100},_0x3c2713={_0x5ca1de:0x1c0,_0x250132:0x1eb},_0x406f0e={_0x4b7587:0x16e,_0x38b819:0x1af},_0x34901b=_0x4bdbd7;try{const {id:_0xfc8c03,url:_0x5774dd,destination:_0x1f819a,gameName:_0x1192e3}=_0x161722,_0x1d485e=normalizeDownloadUrl(_0x5774dd),_0x1b7062=new Set([_0x34901b(_0x53aa93._0x3bef62),_0x34901b(_0x53aa93._0x458866),_0x34901b(_0x53aa93._0x34bc03)]),_0x271e73=_0x1b7062[_0x34901b(_0x53aa93._0x408532)](_0x161722['displayType'])?_0x161722[_0x34901b(_0x53aa93._0x4f2419)]:detectLinkTypeSync(_0x5774dd);!fs[_0x34901b(0x229)](_0x1f819a)&&fs[_0x34901b(_0x53aa93._0x522828)](_0x1f819a,{'recursive':!![]});const _0x2a13e2=getResourcePath(_0x34901b(_0x53aa93._0x4f4285)+_0x34901b(_0x53aa93._0x4b2e06)+'py'),_0xf50948=app['getPath'](_0x34901b(0xac));console[_0x34901b(0x22e)](_0x34901b(_0x53aa93._0x527c64)+'Ã©marrage\x20tÃ©l'+_0x34901b(_0x53aa93._0x38f3ab),_0x1192e3),console['log'](_0x34901b(_0x53aa93._0x43e111)+_0x34901b(_0x53aa93._0x411e10),_0x2a13e2),console[_0x34901b(0x22e)](_0x34901b(_0x53aa93._0x5a7132)+_0x34901b(0x1f4),_0x1d485e),console[_0x34901b(_0x53aa93._0x4c6c73)]('[Download]\x20D'+_0x34901b(_0x53aa93._0x3a337e),_0x1f819a),console[_0x34901b(_0x53aa93._0x4c6c73)]('[Download]\x20U'+_0x34901b(_0x53aa93._0x57eb15)+_0x34901b(_0x53aa93._0x3934c2),_0xf50948);const _0x432275=spawn(pythonExe,[_0x2a13e2,'download',_0x1d485e,_0x1f819a,_0xfc8c03,_0xf50948],{'windowsHide':!![]});activeDownloads[_0x34901b(0x162)](_0xfc8c03,{'proc':_0x432275,'gameName':_0x1192e3,'url':_0x1d485e,'destination':_0x1f819a,'cancelled':![]}),_0x58e55e[_0x34901b(0x121)][_0x34901b(0xcd)]('download-sta'+'tus',{'id':_0xfc8c03,'name':_0x1192e3,'type':_0x271e73,'message':_0x34901b(_0x53aa93._0x566a00)+_0x34901b(_0x53aa93._0x2f628c)+_0x34901b(_0x53aa93._0x140379),'progress':0x0});let _0x58350a=null;return _0x432275[_0x34901b(_0x53aa93._0x5c5c6b)]['on'](_0x34901b(0x14f),_0x4c00c8=>{const _0xcfa33f={_0x5caa97:0xb8,_0x56732e:0x1b1,_0xc9ceab:0xcd,_0x53f3e3:0x17a,_0x12502b:0x1b3},_0x468064=_0x34901b,_0x461208=_0x4c00c8['toString']()[_0x468064(_0x406f0e._0x4b7587)]('\x0a')[_0x468064(_0x406f0e._0x38b819)](_0x46667b=>_0x46667b[_0x468064(0x1a0)]());_0x461208[_0x468064(0x226)](_0x112dc9=>{const _0x298f2a=_0x468064;try{const _0x22f313=JSON[_0x298f2a(_0xcfa33f._0x5caa97)](_0x112dc9);if(_0x22f313[_0x298f2a(_0xcfa33f._0x56732e)]){const _0x1001b4=activeDownloads[_0x298f2a(0x171)](_0xfc8c03);if(_0x1001b4)_0x1001b4[_0x298f2a(_0xcfa33f._0x56732e)]=!![];}_0x22f313['error']&&(_0x58350a=_0x22f313['error']),_0x58e55e['sender'][_0x298f2a(_0xcfa33f._0xc9ceab)](_0x298f2a(_0xcfa33f._0x53f3e3)+_0x298f2a(_0xcfa33f._0x12502b),{'id':_0xfc8c03,'name':_0x1192e3,'type':_0x271e73,..._0x22f313});}catch(_0x45cf90){console[_0x298f2a(0x22e)]('[Download\x20'+_0xfc8c03+']:',_0x112dc9);}});}),_0x432275['stderr']['on'](_0x34901b(0x14f),_0x591a77=>{const _0x3c4325=_0x34901b;console[_0x3c4325(_0x3c2713._0x5ca1de)](_0x3c4325(_0x3c2713._0x250132)+_0xfc8c03+'\x20Error]:',_0x591a77['toString']());}),_0x432275['on']('close',_0x2bd496=>{const _0x4f700c=_0x34901b,_0xdf0124=activeDownloads[_0x4f700c(_0x14f980._0x169751)](_0xfc8c03),_0x58232a=_0xdf0124&&_0xdf0124[_0x4f700c(0x1b1)];if(_0x2bd496===0x0)!_0x58232a&&_0x58e55e['sender'][_0x4f700c(_0x14f980._0x1b96f4)](_0x4f700c(_0x14f980._0x1dfeb1)+'tus',{'id':_0xfc8c03,'name':_0x1192e3,'type':_0x271e73,'message':_0x4f700c(0xc5)+_0x4f700c(_0x14f980._0x1e20b2)+_0x4f700c(_0x14f980._0x25b2b9),'progress':0x64,'success':!![]});else{if(!_0x58232a){const _0x329cc8=_0x58350a?'âŒ\x20'+_0x58350a:_0x4f700c(_0x14f980._0x27f7c2)+_0x4f700c(_0x14f980._0xc9cf60)+'rgement\x20(cod'+'e\x20'+_0x2bd496+')';_0x58e55e['sender'][_0x4f700c(_0x14f980._0x1b96f4)](_0x4f700c(0x17a)+'tus',{'id':_0xfc8c03,'name':_0x1192e3,'type':_0x271e73,'message':_0x329cc8,'progress':0x0,'error':!![]});}}activeDownloads[_0x4f700c(_0x14f980._0x58a00b)](_0xfc8c03);}),{'ok':!![],'id':_0xfc8c03};}catch(_0x2e0ec8){return{'ok':![],'error':String(_0x2e0ec8)};}}),ipcMain[_0x4bdbd7(0x222)](_0x4bdbd7(0x1cc)+'d',async(_0x4f7110,_0x5bfeb3)=>{const _0x1f3730={_0x798a18:0x1e8,_0x4ef67c:0x182,_0x167ae8:0xa3,_0x1dbf36:0x171},_0x307507=_0x4bdbd7;try{const _0x501b40=getResourcePath(_0x307507(_0x1f3730._0x798a18)+_0x307507(0xb0)+'py'),_0x3de60c=app[_0x307507(_0x1f3730._0x4ef67c)](_0x307507(0xac)),_0x816087=spawn(pythonExe,[_0x501b40,_0x307507(_0x1f3730._0x167ae8),_0x5bfeb3,_0x3de60c],{'windowsHide':!![]});await new Promise(_0x467ee7=>{_0x816087['on']('close',()=>{_0x467ee7();});});const _0x222aec=activeDownloads[_0x307507(_0x1f3730._0x1dbf36)](_0x5bfeb3);return _0x222aec&&(_0x222aec[_0x307507(0x1b1)]=!![]),{'ok':!![]};}catch(_0x320d65){return{'ok':![],'error':String(_0x320d65)};}}),ipcMain[_0x4bdbd7(0x222)](_0x4bdbd7(0x141)+_0x4bdbd7(0x1cd),async(_0x3fbcec,_0x5a609c)=>{const _0xa98258={_0x3606ab:0x182,_0x14f0b4:0x18b,_0xd7bdd1:0x186,_0x3e1e95:0x1c6,_0x105d88:0x18b,_0x16f4ec:0xf9,_0x367291:0x229,_0x5fe127:0x255,_0x2b8d4c:0x1a0,_0x2ffbfc:0x22e,_0x4345b3:0x212,_0x99c0f1:0x23b,_0x1f72d7:0x24d,_0x2b4b89:0x23c,_0x2898c9:0x1d6,_0x54565e:0x233},_0x2abc1f={_0x2ce250:0x205,_0x2a5590:0x226,_0x206c7c:0x1d6,_0x539e4d:0x1c0,_0x33e864:0x236,_0x14ad22:0xab,_0x5e434:0x227},_0x247bd8=_0x4bdbd7;try{const _0x29c4bb=app[_0x247bd8(_0xa98258._0x3606ab)]('userData'),_0x5d86ac=path[_0x247bd8(_0xa98258._0x14f0b4)](_0x29c4bb,_0x247bd8(_0xa98258._0xd7bdd1)+_0x247bd8(_0xa98258._0x3e1e95)),_0x60996c=path[_0x247bd8(_0xa98258._0x105d88)](_0x5d86ac,_0x5a609c+_0x247bd8(_0xa98258._0x16f4ec));if(fs[_0x247bd8(_0xa98258._0x367291)](_0x60996c)){const _0x3675c2=fs[_0x247bd8(_0xa98258._0x5fe127)](_0x60996c,'utf8')[_0x247bd8(_0xa98258._0x2b8d4c)]();if(_0x3675c2&&fs['existsSync'](_0x3675c2)){console[_0x247bd8(_0xa98258._0x2ffbfc)](_0x247bd8(_0xa98258._0x4345b3)+_0x247bd8(_0xa98258._0x99c0f1)+_0x247bd8(_0xa98258._0x1f72d7)+_0x3675c2);const _0x302feb=_0xcbb400=>{const _0xa9d2fc=_0x247bd8;try{const _0x2a136c=fs['statSync'](_0xcbb400);if(_0x2a136c['isDirectory']()){const _0x18f33b=fs[_0xa9d2fc(_0x2abc1f._0x2ce250)](_0xcbb400);_0x18f33b[_0xa9d2fc(_0x2abc1f._0x2a5590)](_0x4041a1=>{_0x302feb(path['join'](_0xcbb400,_0x4041a1));}),fs['rmdirSync'](_0xcbb400);}else fs[_0xa9d2fc(0x1d7)](_0xcbb400,0x1b6),fs[_0xa9d2fc(_0x2abc1f._0x206c7c)](_0xcbb400);}catch(_0x3029e9){console[_0xa9d2fc(_0x2abc1f._0x539e4d)](_0xa9d2fc(_0x2abc1f._0x33e864)+_0xa9d2fc(_0x2abc1f._0x14ad22)+_0xcbb400+':',_0x3029e9[_0xa9d2fc(_0x2abc1f._0x5e434)]);}};_0x302feb(_0x3675c2),console[_0x247bd8(_0xa98258._0x2ffbfc)](_0x247bd8(_0xa98258._0x2b4b89)+_0x247bd8(0x1f5)+'rimÃ©\x20avec\x20su'+_0x247bd8(0x1e0));}try{fs[_0x247bd8(_0xa98258._0x2898c9)](_0x60996c);}catch(_0x5da343){}}return{'ok':!![]};}catch(_0x4d4a2e){return console[_0x247bd8(0x1c0)](_0x247bd8(0x236)+_0x247bd8(_0xa98258._0x54565e),_0x4d4a2e),{'ok':![],'error':String(_0x4d4a2e)};}}),ipcMain[_0x4bdbd7(0x222)](_0x4bdbd7(0x127)+'ad',async(_0x3630e7,_0x1abc10)=>{const _0x3c1ca1={_0x39a99b:0x1e8,_0x5f5b09:0xac},_0x4dad8e=_0x4bdbd7;try{const _0xcc58a6=getResourcePath(_0x4dad8e(_0x3c1ca1._0x39a99b)+_0x4dad8e(0xb0)+'py'),_0x362fba=app[_0x4dad8e(0x182)](_0x4dad8e(_0x3c1ca1._0x5f5b09)),_0xadf305=spawn(pythonExe,[_0xcc58a6,_0x4dad8e(0x1bd),_0x1abc10,_0x362fba],{'windowsHide':!![]});return new Promise(_0x3b51e7=>{_0xadf305['on']('close',_0x20aef8=>{_0x3b51e7({'ok':_0x20aef8===0x0});});});}catch(_0xb22c10){return{'ok':![],'error':String(_0xb22c10)};}}),ipcMain['handle'](_0x4bdbd7(0x215)+_0x4bdbd7(0x140),async(_0x3f3ae9,_0x3cafd4)=>{const _0x17a226={_0x27fee7:0x1e8,_0xbfcc0e:0xb0,_0x183eb4:0x182,_0x10a983:0xac,_0x1e46d5:0x249},_0x5212d7={_0x45b24a:0x1a3},_0x3fcb30=_0x4bdbd7;try{const _0x15d084=getResourcePath(_0x3fcb30(_0x17a226._0x27fee7)+_0x3fcb30(_0x17a226._0xbfcc0e)+'py'),_0x338749=app[_0x3fcb30(_0x17a226._0x183eb4)](_0x3fcb30(_0x17a226._0x10a983)),_0x33c390=spawn(pythonExe,[_0x15d084,_0x3fcb30(_0x17a226._0x1e46d5),_0x3cafd4,_0x338749],{'windowsHide':!![]});return new Promise(_0x455a19=>{const _0x43140f=_0x3fcb30;_0x33c390['on'](_0x43140f(_0x5212d7._0x45b24a),_0x46199b=>{_0x455a19({'ok':_0x46199b===0x0});});});}catch(_0x5730f5){return{'ok':![],'error':String(_0x5730f5)};}});function _0x3351(_0x3bb81e,_0x170dec){_0x3bb81e=_0x3bb81e-0x97;const _0x5ba6e5=_0x5ba6();let _0x33519d=_0x5ba6e5[_0x3bb81e];if(_0x3351['BEtPRa']===undefined){var _0x37bef3=function(_0x156c38){const _0x5a986c='abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+/=';let _0x551b2c='',_0x3ed8e9='';for(let _0x3de85c=0x0,_0x4655d4,_0x313321,_0x307460=0x0;_0x313321=_0x156c38['charAt'](_0x307460++);~_0x313321&&(_0x4655d4=_0x3de85c%0x4?_0x4655d4*0x40+_0x313321:_0x313321,_0x3de85c++%0x4)?_0x551b2c+=String['fromCharCode'](0xff&_0x4655d4>>(-0x2*_0x3de85c&0x6)):0x0){_0x313321=_0x5a986c['indexOf'](_0x313321);}for(let _0x2666fb=0x0,_0x1deafc=_0x551b2c['length'];_0x2666fb<_0x1deafc;_0x2666fb++){_0x3ed8e9+='%'+('00'+_0x551b2c['charCodeAt'](_0x2666fb)['toString'](0x10))['slice'](-0x2);}return decodeURIComponent(_0x3ed8e9);};_0x3351['PkowOl']=_0x37bef3,_0x3351['lNaWuW']={},_0x3351['BEtPRa']=!![];}const _0x3b2ea3=_0x5ba6e5[0x0],_0x289da8=_0x3bb81e+_0x3b2ea3,_0x573c44=_0x3351['lNaWuW'][_0x289da8];return!_0x573c44?(_0x33519d=_0x3351['PkowOl'](_0x33519d),_0x3351['lNaWuW'][_0x289da8]=_0x33519d):_0x33519d=_0x573c44,_0x33519d;}function detectLinkTypeSync(_0x1bdee0){const _0x520c52={_0x297a7f:0x156,_0x686002:0x1b7,_0x18872d:0x176,_0xab31d5:0x1d8,_0x3ffcf1:0x1d2,_0x28bcf1:0xa6,_0x1f27e6:0x1c2},_0x21c68f=_0x4bdbd7,_0x271eee=normalizeDownloadUrl(_0x1bdee0),_0xf6b467=(_0x271eee||'')[_0x21c68f(_0x520c52._0x297a7f)]();if(_0xf6b467[_0x21c68f(_0x520c52._0x686002)](_0x21c68f(_0x520c52._0x18872d))||_0xf6b467[_0x21c68f(0x1b7)](_0x21c68f(_0x520c52._0xab31d5)+'rg'))return'gofile';if(_0xf6b467[_0x21c68f(_0x520c52._0x686002)](_0x21c68f(_0x520c52._0x3ffcf1))||_0xf6b467[_0x21c68f(_0x520c52._0x686002)]('cdn.pixeldra'+_0x21c68f(_0x520c52._0x28bcf1)))return'pixeldrain';if(_0xf6b467['includes'](_0x21c68f(_0x520c52._0x1f27e6)))return _0x21c68f(_0x520c52._0x1f27e6);return'unknown';}ipcMain[_0x4bdbd7(0x222)](_0x4bdbd7(0xbd)+_0x4bdbd7(0x1e3),async(_0x11e348,_0x431374)=>{const _0x479ff4={_0x4bb7ab:0x18b,_0x3cf3b1:0x1f1,_0x536e1a:0x13f,_0x2c1645:0x244,_0x5f0f1c:0x13b,_0x3f7af1:0xda,_0x3e4e25:0x149,_0x2e9c50:0xc3,_0x29fec3:0x99,_0x475368:0x194},_0x46c5e8=_0x4bdbd7;try{const _0x4b7849=_0x431374||path[_0x46c5e8(_0x479ff4._0x4bb7ab)](os[_0x46c5e8(_0x479ff4._0x3cf3b1)](),'.FrostApp',_0x46c5e8(0xa2)),_0x81f547=await dialog[_0x46c5e8(_0x479ff4._0x536e1a)+'og']({'title':'Choisir\x20le\x20d'+_0x46c5e8(0x108)+_0x46c5e8(_0x479ff4._0x2c1645),'defaultPath':_0x4b7849,'properties':[_0x46c5e8(_0x479ff4._0x5f0f1c)+'y',_0x46c5e8(_0x479ff4._0x3f7af1)+_0x46c5e8(_0x479ff4._0x3e4e25)]});if(_0x81f547[_0x46c5e8(_0x479ff4._0x2e9c50)]||!_0x81f547['filePaths']||!_0x81f547[_0x46c5e8(_0x479ff4._0x29fec3)][_0x46c5e8(_0x479ff4._0x475368)])return{'ok':![],'canceled':!![]};return{'ok':!![],'path':_0x81f547['filePaths'][0x0]};}catch(_0x3a71fc){return{'ok':![],'error':String(_0x3a71fc)};}}),ipcMain['handle']('read-activat'+'ion-key',async()=>{const _0x469df9={_0x47dc3c:0x18b,_0x174ce1:0x1c7,_0x270d35:0x229,_0x4fb193:0xec,_0x115e8f:0x256,_0x10b490:0xb3},_0x418f55=_0x4bdbd7;try{const _0x253d5f=path[_0x418f55(_0x469df9._0x47dc3c)](os[_0x418f55(0x1f1)](),_0x418f55(_0x469df9._0x174ce1),'frostapp_key'+_0x418f55(0x1ff));if(!fs[_0x418f55(_0x469df9._0x270d35)](_0x253d5f))return{'success':![],'key':null,'error':_0x418f55(_0x469df9._0x4fb193)+_0x418f55(_0x469df9._0x115e8f)+'le'};const _0x16ff78=fs['readFileSync'](_0x253d5f,_0x418f55(_0x469df9._0x10b490))[_0x418f55(0x1a0)]();return{'success':!![],'key':_0x16ff78};}catch(_0x2ae73c){return{'success':![],'key':null,'error':String(_0x2ae73c)};}}),ipcMain['handle']('check-disk-s'+'pace',async(_0xf2337f,_0x10cbd4)=>{const _0x416c0e={_0x275aef:0x1bf,_0x9838d6:0x179,_0x5982c6:0x1f1,_0x3b11c0:0x14d,_0x5d0e20:0x177,_0x1a4414:0x1e1,_0x3c3a7b:0x1da,_0xf70386:0x1b8,_0x4d0e76:0x208,_0x280782:0x13c},_0x4ee1a9=_0x4bdbd7;try{const _0x586cba=require(_0x4ee1a9(_0x416c0e._0x275aef)+_0x4ee1a9(0x248))[_0x4ee1a9(_0x416c0e._0x9838d6)],_0x59f311=await _0x586cba(_0x10cbd4||os[_0x4ee1a9(_0x416c0e._0x5982c6)]());return{'success':!![],'free':_0x59f311[_0x4ee1a9(_0x416c0e._0x3b11c0)],'size':_0x59f311[_0x4ee1a9(_0x416c0e._0x5d0e20)],'freeGB':(_0x59f311[_0x4ee1a9(0x14d)]/(0x400*0x400*0x400))[_0x4ee1a9(_0x416c0e._0x1a4414)](0x2)};}catch(_0x3ae114){return{'success':![],'error':String(_0x3ae114),'message':_0x4ee1a9(_0x416c0e._0x3c3a7b)+'-disk-space\x20'+_0x4ee1a9(0xe3)+_0x4ee1a9(_0x416c0e._0xf70386)+'avec:\x20npm\x20in'+_0x4ee1a9(_0x416c0e._0x4d0e76)+_0x4ee1a9(_0x416c0e._0x280782)};}}),ipcMain[_0x4bdbd7(0x222)](_0x4bdbd7(0x17f)+'set-vip',async(_0x4ba7ff,_0x231b52)=>{try{return discordRPC['setVIPStatus'](_0x231b52),{'success':!![]};}catch(_0x5abb25){return{'success':![],'error':_0x5abb25['message']};}}),ipcMain[_0x4bdbd7(0x222)]('discord-rpc-'+_0x4bdbd7(0xba),async()=>{const _0x239b7c={_0xafe744:0x206},_0x198315=_0x4bdbd7;try{return discordRPC[_0x198315(_0x239b7c._0xafe744)+'ity'](),{'success':!![]};}catch(_0x437da2){return{'success':![],'error':_0x437da2['message']};}}),ipcMain[_0x4bdbd7(0x222)]('discord-rpc-'+_0x4bdbd7(0xf8),async(_0x488c01,_0x272f59)=>{const _0x4e26b8={_0x53711a:0x1ef,_0x244608:0x227},_0x2aaa41=_0x4bdbd7;try{return discordRPC[_0x2aaa41(_0x4e26b8._0x53711a)+_0x2aaa41(0x209)](_0x272f59),{'success':!![]};}catch(_0xaee77b){return{'success':![],'error':_0xaee77b[_0x2aaa41(_0x4e26b8._0x244608)]};}}),ipcMain[_0x4bdbd7(0x222)](_0x4bdbd7(0x17f)+'downloading',async(_0x3b5322,{gameName:_0x19eb62,progress:_0x56640c,speed:_0x2de1f6})=>{const _0x22aa67={_0x2303c5:0x227},_0x261b5f=_0x4bdbd7;try{return discordRPC[_0x261b5f(0x1d0)+'ng'](_0x19eb62,_0x56640c,_0x2de1f6),{'success':!![]};}catch(_0x2ac5e4){return{'success':![],'error':_0x2ac5e4[_0x261b5f(_0x22aa67._0x2303c5)]};}}),ipcMain[_0x4bdbd7(0x222)](_0x4bdbd7(0x17f)+'playing',async(_0x386a09,_0x3d0874)=>{const _0x507312={_0x27f5e8:0x165},_0x352fcb=_0x4bdbd7;try{return discordRPC[_0x352fcb(_0x507312._0x27f5e8)+'me'](_0x3d0874),{'success':!![]};}catch(_0x4d29b7){return{'success':![],'error':_0x4d29b7[_0x352fcb(0x227)]};}}),ipcMain[_0x4bdbd7(0x222)](_0x4bdbd7(0x17f)+'vip-page',async()=>{const _0x98825a={_0x14b3cd:0x227},_0x14cdd7=_0x4bdbd7;try{return discordRPC[_0x14cdd7(0xf3)](),{'success':!![]};}catch(_0x49a697){return{'success':![],'error':_0x49a697[_0x14cdd7(_0x98825a._0x14b3cd)]};}}),ipcMain[_0x4bdbd7(0x222)](_0x4bdbd7(0x17f)+_0x4bdbd7(0x159),async(_0x1fa2fe,_0x402c12)=>{const _0x1b779f={_0x3f1860:0x227},_0x371015=_0x4bdbd7;try{return discordRPC['setSearching'](_0x402c12),{'success':!![]};}catch(_0x46c464){return{'success':![],'error':_0x46c464[_0x371015(_0x1b779f._0x3f1860)]};}}),ipcMain['handle']('discord-rpc-'+_0x4bdbd7(0x19a),async(_0x4366f7,{gameName:_0x3f4d27,progress:_0x2d4317})=>{const _0x8e41c4={_0x21cbd3:0x1f9},_0x37f2c4=_0x4bdbd7;try{return discordRPC[_0x37f2c4(_0x8e41c4._0x21cbd3)+'g'](_0x3f4d27,_0x2d4317),{'success':!![]};}catch(_0x4f57ea){return{'success':![],'error':_0x4f57ea['message']};}}),ipcMain[_0x4bdbd7(0x222)](_0x4bdbd7(0x17f)+_0x4bdbd7(0xde),async(_0x5e4259,_0x581ecd)=>{const _0x12670c={_0x95057d:0x143,_0x2a981b:0x104,_0xe650d0:0x227},_0x3457f3=_0x4bdbd7;try{return discordRPC[_0x3457f3(_0x12670c._0x95057d)+_0x3457f3(_0x12670c._0x2a981b)](_0x581ecd),{'success':!![]};}catch(_0x13d4c2){return{'success':![],'error':_0x13d4c2[_0x3457f3(_0x12670c._0xe650d0)]};}}),ipcMain[_0x4bdbd7(0x222)](_0x4bdbd7(0x17f)+_0x4bdbd7(0x11f),async()=>{const _0x438ff2={_0x5bdc8e:0x227},_0x1ee042=_0x4bdbd7;try{return discordRPC['setInSetting'+'s'](),{'success':!![]};}catch(_0x4ac16f){return{'success':![],'error':_0x4ac16f[_0x1ee042(_0x438ff2._0x5bdc8e)]};}});
/* CUSTOM THEME PERSISTENCE */
const themeConfigFile = path.join(os.homedir(), '.FrostApp', 'custom_theme.json');
ipcMain.handle('save-custom-theme', async (event, config) => {
    try {
        const dir = path.dirname(themeConfigFile);
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(themeConfigFile, JSON.stringify(config, null, 2), 'utf8');
        return { ok: true };
    } catch (e) {
        return { ok: false, error: String(e) };
    }
});

ipcMain.handle('load-custom-theme', async () => {
    try {
        if (!fs.existsSync(themeConfigFile)) return { ok: true, config: null };
        const data = fs.readFileSync(themeConfigFile, 'utf8');
        return { ok: true, config: JSON.parse(data) };
    } catch (e) {
        return { ok: false, error: String(e) };
    }
});

async function clearVideoCacheFromDisk() {
    return 0;
}

ipcMain.handle('firebase-google-signin', async () => {
    const http = require('node:http');
    const { shell } = require('electron');

    const AUTH_HTML = `<!doctype html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Connexion — sroff-crack</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      padding: 24px;
      background:
        radial-gradient(circle at 18% 18%, rgba(59, 130, 246, 0.22), transparent 42%),
        radial-gradient(circle at 82% 80%, rgba(139, 92, 246, 0.18), transparent 45%),
        #0b0e14;
      color: #f1f5f9;
      font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
    }
    .card {
      width: 100%;
      max-width: 430px;
      background: rgba(20, 25, 36, 0.88);
      backdrop-filter: blur(16px);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 20px;
      padding: 36px 32px 30px;
      text-align: center;
      box-shadow: 0 28px 70px rgba(0, 0, 0, 0.55);
      animation: fadeUp 0.35s cubic-bezier(0.22, 1, 0.36, 1) both;
    }
    @keyframes fadeUp {
      from { opacity: 0; transform: translateY(14px) scale(0.98); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
    .brand-badge {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 7px 14px;
      border-radius: 999px;
      background: rgba(59, 130, 246, 0.14);
      border: 1px solid rgba(59, 130, 246, 0.35);
      color: #93c5fd;
      font-size: 0.8rem;
      font-weight: 700;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      margin-bottom: 18px;
    }
    h1 {
      margin: 0 0 10px;
      font-size: 1.65rem;
      font-weight: 800;
      letter-spacing: -0.02em;
    }
    p {
      margin: 0 0 24px;
      color: #94a3b8;
      font-size: 0.94rem;
      line-height: 1.5;
    }
    .pills {
      display: flex;
      justify-content: center;
      gap: 8px;
      flex-wrap: wrap;
      margin-bottom: 26px;
    }
    .pill {
      font-size: 0.76rem;
      font-weight: 600;
      padding: 5px 10px;
      border-radius: 8px;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.08);
      color: #cbd5e1;
    }
    .google-btn {
      width: 100%;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 12px;
      background: #ffffff;
      color: #111827;
      border: none;
      border-radius: 12px;
      padding: 13px 20px;
      font-weight: 700;
      font-size: 0.96rem;
      cursor: pointer;
      transition: transform 0.14s ease, box-shadow 0.18s ease, background-color 0.15s ease;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.28);
    }
    .google-btn:hover:not(:disabled) {
      transform: translateY(-1px);
      background: #f8fafc;
      box-shadow: 0 12px 28px rgba(59, 130, 246, 0.24);
    }
    .google-btn:active:not(:disabled) { transform: scale(0.98); }
    .google-btn:disabled { opacity: 0.65; cursor: not-allowed; }
    .success-box {
      display: none;
      margin-top: 10px;
      padding: 14px 16px;
      border-radius: 12px;
      background: rgba(16, 185, 129, 0.14);
      border: 1px solid rgba(16, 185, 129, 0.4);
      color: #6ee7b7;
      font-weight: 600;
      font-size: 0.92rem;
    }
    .err {
      color: #fda4af;
      margin-top: 14px;
      font-size: 0.85rem;
      min-height: 18px;
    }
    .foot {
      margin-top: 22px;
      font-size: 0.76rem;
      color: #64748b;
    }
  </style>
</head>
<body>
  <div class="card">
    <div class="brand-badge">sroff-crack</div>
    <h1>Connexion au compte</h1>
    <p id="msg">Connectez-vous avec Google pour synchroniser vos stats, ajouter des jeux et envoyer des rapports.</p>
    <div class="pills">
      <span class="pill">Temps de jeu Cloud</span>
      <span class="pill">Stats Discord /stats</span>
      <span class="pill">Thèmes synchronisés</span>
    </div>
    <button id="login-btn" class="google-btn">
      <svg width="20" height="20" viewBox="0 0 24 24">
        <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"/>
        <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"/>
        <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"/>
        <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"/>
      </svg>
      <span>Continuer avec Google</span>
    </button>
    <div id="success-box" class="success-box">Connexion réussie ! Vous pouvez fermer cet onglet et retourner sur sroff-crack.</div>
    <div id="err" class="err"></div>
    <div class="foot">Authentification sécurisée via Firebase</div>
  </div>
  <script type="module">
    import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js';
    import { getAuth, GoogleAuthProvider, signInWithPopup } from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js';

    const firebaseConfig = {
      apiKey: "AIzaSyAYKSfmtNLwI0v56Rb4XmR98bjBUa0X36Q",
      authDomain: "sroff-crack-b295b.firebaseapp.com",
      projectId: "sroff-crack-b295b",
      storageBucket: "sroff-crack-b295b.firebasestorage.app",
      messagingSenderId: "564520188858",
      appId: "1:564520188858:web:58f2f8b0fb75e8ede0bb83"
    };

    const app = initializeApp(firebaseConfig);
    const auth = getAuth(app);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });

    const btn = document.getElementById('login-btn');
    const msg = document.getElementById('msg');
    const errEl = document.getElementById('err');
    const successBox = document.getElementById('success-box');

    btn.addEventListener('click', async () => {
      btn.disabled = true;
      errEl.textContent = '';
      msg.textContent = 'Connexion Google en cours...';
      try {
        const result = await signInWithPopup(auth, provider);
        const u = result.user;
        const idToken = await u.getIdToken();
        await fetch('/callback', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            uid: u.uid,
            email: u.email || '',
            displayName: u.displayName || u.email || '',
            photoURL: u.photoURL || '',
            idToken
          })
        });
        btn.style.display = 'none';
        msg.textContent = 'Compte vérifié avec succès.';
        successBox.style.display = 'block';
      } catch (e) {
        errEl.textContent = e?.message || 'Erreur lors de la connexion Google.';
        msg.textContent = 'La connexion a échoué, réessayez.';
        btn.disabled = false;
      }
    });
  </script>
</body>
</html>`;

    return new Promise((resolve) => {
        let finished = false;
        const srv = http.createServer((req, res) => {
            if (req.method === 'GET' && req.url === '/') {
                res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
                res.end(AUTH_HTML);
                return;
            }
            if (req.method === 'POST' && req.url === '/callback') {
                let body = '';
                req.on('data', (chunk) => { body += chunk; });
                req.on('end', () => {
                    try {
                        const user = JSON.parse(body || '{}');
                        res.writeHead(200, { 'Content-Type': 'application/json' });
                        res.end('{"ok":true}');
                        if (!finished) {
                            finished = true;
                            try { srv.close(); } catch {}
                            if (typeof mainWindow !== 'undefined' && mainWindow && !mainWindow.isDestroyed()) {
                                mainWindow.focus();
                            }
                            resolve({ ok: true, user });
                        }
                    } catch (e) {
                        res.writeHead(400);
                        res.end('Invalid payload');
                    }
                });
                return;
            }
            res.writeHead(404);
            res.end();
        });

        srv.listen(0, 'localhost', () => {
            const addr = srv.address();
            const url = `http://localhost:${addr.port}/`;
            shell.openExternal(url);
        });

        setTimeout(() => {
            if (!finished) {
                finished = true;
                try { srv.close(); } catch {}
                resolve({ ok: false, error: 'Délai de connexion dépassé (2 min).' });
            }
        }, 120000);
    });
});

const activeManualDownloads = new Map();

ipcMain.handle('manual-download-pause', async (_event, downloadId) => {
    const entry = activeManualDownloads.get(downloadId);
    if (!entry?.item) return { ok: false };
    try {
        if (!entry.item.isPaused()) entry.item.pause();
        entry.sender.send('download-status', { id: downloadId, downloadId, status: 'paused', message: '⏸️ En pause' });
        return { ok: true };
    } catch (e) {
        return { ok: false, error: String(e) };
    }
});

ipcMain.handle('manual-download-resume', async (_event, downloadId) => {
    const entry = activeManualDownloads.get(downloadId);
    if (!entry?.item) return { ok: false };
    try {
        if (entry.item.canResume()) entry.item.resume();
        entry.sender.send('download-status', { id: downloadId, downloadId, status: 'downloading', message: '⬇️ Reprise du téléchargement...' });
        return { ok: true };
    } catch (e) {
        return { ok: false, error: String(e) };
    }
});

function cleanupCancelledDestination(destination, filePath) {
    if (filePath) {
        try { fs.unlinkSync(filePath); } catch {}
    }
    if (!destination || !fs.existsSync(destination)) return;
    try {
        const entries = fs.readdirSync(destination);
        const leftoverOnly = entries.every((name) => {
            const lower = name.toLowerCase();
            return lower === '.sroff-version.json' || lower.endsWith('.crdownload') || lower.endsWith('.tmp') || lower.endsWith('.part');
        });
        if (leftoverOnly) {
            fs.rmSync(destination, { recursive: true, force: true });
        }
    } catch {}
}

ipcMain.handle('manual-download-stop', async (_event, downloadId) => {
    const entry = activeManualDownloads.get(downloadId);
    if (!entry) return { ok: false };
    try {
        entry.cancelled = true;
        if (entry.item) entry.item.cancel();
        if (entry.win && !entry.win.isDestroyed()) entry.win.close();
        activeManualDownloads.delete(downloadId);
        cleanupCancelledDestination(entry.destination, entry.savePath);
        entry.sender.send('download-status', { id: downloadId, downloadId, cancelled: true, status: 'cancelled', message: '🗑️ Téléchargement annulé' });
        return { ok: true };
    } catch (e) {
        return { ok: false, error: String(e) };
    }
});

let pendingManualListener = null;

// Keep all <webview> target="_blank" / window.open links inside the integrated <webview> (no separate popup window)
app.on('web-contents-created', (_ev, contents) => {
    if (contents.getType() !== 'webview') return;
    contents.setWindowOpenHandler(({ url: nextUrl }) => {
        try {
            const currentUrl = contents.getURL();
            const parsed = new URL(nextUrl);
            const curParsed = new URL(currentUrl);
            const isSamePage =
                parsed.origin === curParsed.origin &&
                parsed.pathname.replace(/\/$/, '') === curParsed.pathname.replace(/\/$/, '');
            if (
                /^https?:$/i.test(parsed.protocol) &&
                parsed.hostname &&
                parsed.hostname !== 'undefined' &&
                !isSamePage &&
                !contents.isDestroyed()
            ) {
                contents.loadURL(nextUrl, { httpReferrer: currentUrl });
            }
        } catch {}
        return { action: 'deny' };
    });
});

function formatEtaSeconds(etaSec) {
    const s = Math.max(0, Math.round(Number(etaSec) || 0));
    if (s >= 3600) {
        const hrs = Math.floor(s / 3600);
        const mins = Math.floor((s % 3600) / 60);
        return mins > 0 ? `${hrs}h ${mins}m` : `${hrs}h`;
    }
    if (s >= 60) {
        return `${Math.floor(s / 60)}m ${s % 60}s`;
    }
    return `${s}s`;
}

let manualAdblockInitialized = false;
const AD_BLOCK_HOST_RE = /(^|\.)(doubleclick\.net|googlesyndication\.com|googleadservices\.com|adservice\.google\.|googletagmanager\.com|google-analytics\.com|popads\.net|popcash\.net|propellerads\.com|adsterra\.com|highperformanceformat\.com|profitablegatecpm\.com|effectivegatecpm\.com|exoclick\.com|juicyads\.com|trafficjunky\.com|onclickalgo\.com|pushame\.com|monetag\.com|acscdn\.com|tsyndicate\.com|realsrv\.com|mgid\.com|taboola\.com|outbrain\.com|criteo\.com|adnxs\.com|pubmatic\.com|rubiconproject\.com|openx\.net|adsco\.re|clickadu\.com|hilltopads\.net|ad-maven\.com|admaven\.com|richpush\.co|notifpush\.com|mc\.yandex\.ru|histats\.com|amung\.us|smartadserver\.com|a-ads\.com|coinzilla\.com|bitmedia\.io|cointraffic\.io|ero-advertising\.com|plugrush\.com|trafficfactory\.biz|adroll\.com|revcontent\.com|infolinks\.com|adform\.net|adkernel\.com|clarity\.ms|btloader\.com)$/i;
const AD_BLOCK_PATH_RE = /(\/ads\/|\/adserver|\/popunder|\/banner|\/pagead\/|\/gtag\/js|\/adex\/|\/vast\.xml)/i;

function getBaseDomain(hostname) {
    const parts = String(hostname || '').toLowerCase().split('.').filter(Boolean);
    return parts.length >= 2 ? parts.slice(-2).join('.') : parts.join('.');
}

let activeManualCapture = null;

function hijackDirectArchiveDownload(url, refererUrl, dlSessionRef = null) {
    if (!activeManualCapture) return false;
    const { downloadId, destination, gameTitle, sender, cleanup } = activeManualCapture;
    if (activeManualCapture.started) return true;
    activeManualCapture.started = true;
    try { cleanup?.(); } catch {}
    activeManualCapture = null;

    const entry = {
        id: downloadId,
        url,
        referer: refererUrl || '',
        cookieHeader: '',
        destination,
        gameName: gameTitle,
        sender,
        paused: false,
        cancelled: false,
        filePath: null,
        controller: null,
    };
    nativeDownloads.set(downloadId, entry);
    try {
        sender.send('download-status', {
            id: downloadId,
            downloadId,
            started: true,
            isManual: false,
            progress: 0,
            message: 'Téléchargement démarré...',
        });
    } catch {}
    Promise.resolve(dlSessionRef ? dlSessionRef.cookies.get({ url }).catch(() => []) : [])
        .then((cookies) => {
            if (Array.isArray(cookies) && cookies.length > 0) {
                entry.cookieHeader = cookies.map((c) => `${c.name}=${c.value}`).join('; ');
            }
        })
        .finally(() => runNativeDownload(entry));
    return true;
}

let ublockLoaded = false;

async function loadUblockForSession(dlSession) {
    if (ublockLoaded || !dlSession) return;
    const ublockDir = path.resolve(__dirname, '..', 'ublock-origin');
    if (!fs.existsSync(path.join(ublockDir, 'manifest.json'))) return;
    ublockLoaded = true;
    try {
        if (dlSession.extensions && typeof dlSession.extensions.loadExtension === 'function') {
            await dlSession.extensions.loadExtension(ublockDir);
        } else if (typeof dlSession.loadExtension === 'function') {
            await dlSession.loadExtension(ublockDir);
        }
        console.log('[AdBlock] uBlock Origin Lite chargé dans la session de téléchargement');
    } catch (err) {
        ublockLoaded = false;
        console.warn('[AdBlock] Impossible de charger uBlock Origin Lite:', err?.message || err);
    }
}

async function ensureManualDlAdblock(dlSession) {
    if (!dlSession) return;
    await loadUblockForSession(dlSession);
    if (manualAdblockInitialized) return;
    manualAdblockInitialized = true;

    dlSession.webRequest.onBeforeRequest((details, callback) => {
        try {
            const u = new URL(details.url);
            if (AD_BLOCK_HOST_RE.test(u.hostname) || (details.resourceType === 'script' && AD_BLOCK_PATH_RE.test(u.pathname))) {
                return callback({ cancel: true });
            }
            if ((details.resourceType === 'mainFrame' || details.resourceType === 'subFrame')
                && (/\.(rar|zip|7z|tar|gz|iso)(\?|$)/i.test(u.pathname + u.search) || /download_token=/i.test(u.search))) {
                const fallbackRef = details.referrer || (u.hostname.includes('megadb') ? 'https://megadb.net/' : '');
                if (hijackDirectArchiveDownload(details.url, fallbackRef, dlSession)) {
                    return callback({ cancel: true });
                }
            }
        } catch {}
        return callback({ cancel: false });
    });

    app.on('web-contents-created', (_e, wc) => {
        if (wc.session === dlSession) {
            const isDirectArchive = (u) => /\.(rar|zip|7z|tar|gz|iso)(\?|$)/i.test(u.pathname + u.search) || /download_token=/i.test(u.search);

            wc.on('will-navigate', (ev, url) => {
                try {
                    const u = new URL(url);
                    if (isDirectArchive(u)) {
                        ev.preventDefault();
                        hijackDirectArchiveDownload(url, wc.getURL() || '', dlSession);
                    }
                } catch {}
            });

            wc.on('did-fail-load', (_ev, errorCode, errorDesc, validatedURL) => {
                if (errorDesc === 'ERR_INVALID_RESPONSE' || errorCode === -320) {
                    try {
                        const u = new URL(validatedURL || '');
                        if (isDirectArchive(u)) {
                            hijackDirectArchiveDownload(validatedURL, wc.getURL() || '', dlSession);
                        }
                    } catch {}
                }
            });

            wc.setWindowOpenHandler(({ url, referrer }) => {
                try {
                    const u = new URL(url);
                    if (!/^https?:$/i.test(u.protocol) || AD_BLOCK_HOST_RE.test(u.hostname) || AD_BLOCK_PATH_RE.test(u.pathname)) {
                        return { action: 'deny' };
                    }
                    const curUrl = wc.getURL() || '';
                    const curHost = curUrl ? new URL(curUrl).hostname : '';
                    const isOnSteamRip = /steamrip\.com$/i.test(curHost);
                    const isOnFileCrypt = /(^|\.)filecrypt\.(co|cc|rip)$/i.test(curHost);
                    const isTrustedHoster = /(^|\.)(filecrypt\.(co|cc|rip)|gofile\.(io|to)|pixeldrain\.(com|eu\.cc)|buzzheavier\.(com|io)|bzzhr\.(to|co|net)|megadb\.net|datanodes\.to|vikingfile\.com|qiwi\.gg|1fichier\.com|uploadhaven\.com|fuckingfast\.co|krakenfiles\.com|ranoz\.gg|mediafire\.com|mega\.nz|fileditch\.com|fileditchfiles\.me)$/i.test(u.hostname);
                    if (isDirectArchive(u)) {
                        if (!hijackDirectArchiveDownload(url, referrer?.url || curUrl, dlSession)) {
                            wc.downloadURL(url);
                        }
                        return { action: 'deny' };
                    }
                    if (!isOnSteamRip && !(isOnFileCrypt && isTrustedHoster) && curHost && getBaseDomain(curHost) !== getBaseDomain(u.hostname)) {
                        // Sur un hébergeur de fichiers, bloquer les popups vers un domaine externe (pubs rotatives)
                        return { action: 'deny' };
                    }
                    const ref = referrer?.url || curUrl || '';
                    wc.loadURL(url, ref ? { httpReferrer: ref } : undefined);
                } catch {}
                return { action: 'deny' };
            });

            wc.on('dom-ready', () => {
                const curUrl = wc.getURL() || '';
                if (!/^https?:/i.test(curUrl) || /steamrip\.com/i.test(curUrl)) return;
                wc.executeJavaScript(`(() => {
                    try {
                        if (!document.getElementById('sroff-adblock-css')) {
                            const st = document.createElement('style');
                            st.id = 'sroff-adblock-css';
                            st.textContent = 'ins.adsbygoogle, [id*="ad_"], [id*="ad-"], [class*="ad-banner"], [class*="popunder"], iframe[src*="ads"], iframe[src*="doubleclick"] { display: none !important; pointer-events: none !important; }';
                            document.head?.appendChild(st);
                        }
                        // Supprimer les overlays invisibles plein écran (clickjacking pub)
                        document.querySelectorAll('div, a').forEach((el) => {
                            const cs = getComputedStyle(el);
                            if ((cs.position === 'fixed' || cs.position === 'absolute') && Number(cs.zIndex) >= 9999 && el.offsetWidth >= window.innerWidth * 0.8 && el.offsetHeight >= window.innerHeight * 0.8 && !el.querySelector('input, button, form')) {
                                el.remove();
                            }
                        });
                    } catch {}
                })();`).catch(() => {});
            });
        }
    });
}

ipcMain.handle('manual-download-detach', async () => {
    const { session } = require('electron');
    const dlSession = session.fromPartition('persist:sroff-manual-dl');
    await ensureManualDlAdblock(dlSession);
    activeManualCapture = null;
    if (pendingManualListener) {
        dlSession.removeListener('will-download', pendingManualListener);
        pendingManualListener = null;
    }
    return { ok: true };
});

ipcMain.handle('manual-download-capture', async (event, payload) => {
    const downloadId = payload?.downloadId;
    const gameTitle = payload?.gameTitle;
    const url = payload?.url;
    const destination = ensureWritableDestination(payload?.destination);
    const { session } = require('electron');
    const { spawn } = require('node:child_process');

    const dlSession = session.fromPartition('persist:sroff-manual-dl');
    await ensureManualDlAdblock(dlSession);
    if (pendingManualListener) {
        dlSession.removeListener('will-download', pendingManualListener);
        pendingManualListener = null;
    }

    let downloadStarted = false;

    const cleanupListener = () => {
        if (pendingManualListener) {
            dlSession.removeListener('will-download', pendingManualListener);
            pendingManualListener = null;
        }
    };
    activeManualCapture = {
        downloadId,
        destination,
        gameTitle,
        sender: event.sender,
        started: false,
        cleanup: cleanupListener,
    };

    const onWillDownload = (_e, item, webContents) => {
        if (downloadStarted) return;
        if (webContents && webContents.session !== dlSession) return;

        const fileName = item.getFilename() || '';
        const lowerName = fileName.toLowerCase();
        const isSafeArchive = /\.(zip|rar|7z|tar|gz|iso|bin)$/i.test(lowerName);
        const isSuspiciousExe = /\.(exe|msi|bat|cmd|scr|vbs|ps1|dmg|pkg|apk)$/i.test(lowerName) ||
            /avast|mcafee|norton|opera|installer|setup/i.test(lowerName);

        if (!isSafeArchive || isSuspiciousExe) {
            item.cancel();
            event.sender.send('download-status', {
                id: downloadId,
                downloadId,
                blockedAdFile: fileName || 'inconnu',
                message: `🛡️ Pub / fichier suspect bloqué (${fileName || 'inconnu'}) — recliquez sur le vrai bouton Download.`,
            });
            return;
        }

        downloadStarted = true;
        dlSession.removeListener('will-download', onWillDownload);
        if (pendingManualListener === onWillDownload) pendingManualListener = null;

        try {
            fs.mkdirSync(destination, { recursive: true });
        } catch {}

        const savePath = path.join(destination, fileName || 'archive.zip');
        item.setSavePath(savePath);
        activeManualDownloads.set(downloadId, { item, sender: event.sender, destination, savePath, cancelled: false });

        let lastTime = Date.now();
        let lastBytes = 0;

        event.sender.send('download-status', {
            id: downloadId,
            downloadId,
            started: true,
            progress: 0,
            message: `⬇️ Téléchargement de ${fileName}...`,
        });

        item.on('updated', (_ev, state) => {
            if (state === 'progressing' && !item.isPaused()) {
                const received = item.getReceivedBytes();
                const total = item.getTotalBytes();
                const now = Date.now();
                const dt = Math.max(0.2, (now - lastTime) / 1000);
                const speedMb = ((received - lastBytes) / dt) / (1024 * 1024);
                lastTime = now;
                lastBytes = received;

                const pct = total > 0 ? Math.min(99, Math.round((received / total) * 100)) : 0;
                const etaSec = total > 0 && speedMb > 0 ? Math.round(((total - received) / (1024 * 1024)) / speedMb) : 0;
                const etaText = formatEtaSeconds(etaSec);

                event.sender.send('download-status', {
                    id: downloadId,
                    downloadId,
                    progress: pct,
                    message: `📥 ${pct}% - ${speedMb.toFixed(2)} Mo/s${etaSec ? ` - ETA: ${etaText}` : ''}`,
                });
            }
        });

        item.once('done', (_ev, state) => {
            const manualEntry = activeManualDownloads.get(downloadId);
            activeManualDownloads.delete(downloadId);

            if (state !== 'completed') {
                cleanupCancelledDestination(destination, savePath);
                if (state === 'cancelled' || manualEntry?.cancelled) {
                    event.sender.send('download-status', {
                        id: downloadId,
                        downloadId,
                        cancelled: true,
                        status: 'cancelled',
                        message: '🗑️ Téléchargement annulé',
                    });
                } else {
                    event.sender.send('download-status', {
                        id: downloadId,
                        downloadId,
                        error: true,
                        message: `❌ Téléchargement interrompu (${state})`,
                    });
                }
                return;
            }

            const lower = savePath.toLowerCase();
            if (lower.endsWith('.rar') || lower.endsWith('.zip')) {
                extractArchiveFile(savePath, destination, downloadId, gameTitle || path.basename(destination), event.sender);
                return;
            }

            showCompletionNotification(gameTitle || path.basename(destination));
            event.sender.send('download-status', { id: downloadId, downloadId, progress: 100, success: true, message: '✅ Terminé' });
        });
    };

    pendingManualListener = onWillDownload;
    dlSession.on('will-download', onWillDownload);
    return { ok: true };
});

// ==================== AUTO-UPDATER ====================
const { extractZipArchive } = require('./zip-extract');
const APP_VERSION_ENDPOINT = 'https://sroff-crack-renew.vercel.app/api/app-version';
const UPDATE_ZIP_PASSWORD = 'sroff';

function isNewerSemver(remote, local) {
    const a = String(remote || '0').replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
    const b = String(local || '0').replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
    const len = Math.max(a.length, b.length);
    for (let i = 0; i < len; i += 1) {
        const av = a[i] || 0;
        const bv = b[i] || 0;
        if (av > bv) return true;
        if (av < bv) return false;
    }
    return false;
}

ipcMain.handle('updater-get-version', async () => ({
    ok: true,
    version: LOCAL_VERSION,
}));

ipcMain.handle('updater-save-splash-theme', async (_event, theme) => {
    try {
        const f = path.join(app.getPath('userData'), 'update-splash-theme.json');
        fs.mkdirSync(path.dirname(f), { recursive: true });
        fs.writeFileSync(f, JSON.stringify(theme || {}, null, 2), 'utf8');
        return { ok: true };
    } catch {
        return { ok: false };
    }
});

ipcMain.handle('updater-check', async () => {
    const fetch = require('node-fetch');
    if (process.platform !== 'win32') {
        try {
            const ghRes = await fetch('https://api.github.com/repos/sroffthedev/sroff-crack-linux/releases/latest', {
                timeout: 12000,
                headers: { 'User-Agent': 'SroffCrackApp', Accept: 'application/vnd.github+json', 'Cache-Control': 'no-cache' },
            });
            if (ghRes.ok) {
                const rel = await ghRes.json();
                const latestVersion = String(rel.tag_name || LOCAL_VERSION).replace(/^v/i, '').trim();
                const assets = Array.isArray(rel.assets) ? rel.assets : [];
                const appImg = assets.find((a) => /\.appimage$/i.test(String(a?.name || '')));
                const downloadUrl = String(appImg?.browser_download_url || '').trim();
                const updateAvailable = Boolean(downloadUrl && isNewerSemver(latestVersion, LOCAL_VERSION));
                return {
                    ok: true,
                    updateAvailable,
                    currentVersion: LOCAL_VERSION,
                    latestVersion,
                    minPatchVersion: '',
                    needsFullInstall: true,
                    downloadUrl,
                    releaseNotes: String(rel.body || '').trim(),
                    mandatory: false,
                };
            }
        } catch {}
    }
    try {
        const res = await fetch(`${APP_VERSION_ENDPOINT}?t=${Date.now()}&v=${encodeURIComponent(LOCAL_VERSION)}`, {
            timeout: 12000,
            headers: { 'User-Agent': 'SroffCrackApp', Accept: 'application/json', 'Cache-Control': 'no-cache' },
        });
        if (!res.ok) {
            return { ok: false, error: `Serveur indisponible (${res.status})`, currentVersion: LOCAL_VERSION };
        }
        const data = await res.json();
        if (process.platform !== 'win32') {
            const linuxUrl = String(data.linuxDownloadUrl || '').trim();
            const linuxVer = String(data.linuxVersion || data.version || LOCAL_VERSION).trim();
            const updateAvailable = Boolean(linuxUrl && isNewerSemver(linuxVer, LOCAL_VERSION));
            return {
                ok: true,
                updateAvailable,
                currentVersion: LOCAL_VERSION,
                latestVersion: linuxVer,
                minPatchVersion: '',
                needsFullInstall: true,
                downloadUrl: linuxUrl,
                releaseNotes: String(data.releaseNotes || '').trim(),
                mandatory: Boolean(data.mandatory),
            };
        }
        const latestVersion = String(data.version || LOCAL_VERSION).trim();
        const minPatchVersion = String(data.minPatchVersion || '').trim();
        const needsFullInstall = Boolean(minPatchVersion && isNewerSemver(minPatchVersion, LOCAL_VERSION));
        const updateAvailable = isNewerSemver(latestVersion, LOCAL_VERSION);
        if (updateAvailable) {
            console.log(`[sroff] MAJ disponible: v${latestVersion} (actuelle: v${LOCAL_VERSION}${needsFullInstall ? `, full install requis < v${minPatchVersion}` : ''})`);
        }
        const downloadUrl = needsFullInstall
            ? String(data.downloadUrl || data.patchUrl || '').trim()
            : String(data.patchUrl || data.downloadUrl || '').trim();
        return {
            ok: true,
            updateAvailable,
            currentVersion: LOCAL_VERSION,
            latestVersion,
            minPatchVersion,
            needsFullInstall,
            downloadUrl,
            releaseNotes: String(data.releaseNotes || '').trim(),
            mandatory: Boolean(data.mandatory),
        };
    } catch (err) {
        return { ok: false, error: err?.message || 'Impossible de vérifier les mises à jour.', currentVersion: LOCAL_VERSION };
    }
});

ipcMain.handle('updater-download-and-install', async (event, downloadUrl) => {
    const fetch = require('node-fetch');
    const targetUrl = String(downloadUrl || '').trim();
    if (!/^https?:\/\//i.test(targetUrl)) {
        return { ok: false, error: 'Lien de téléchargement de mise à jour non configuré.' };
    }

    const cleanPath = targetUrl.split('?')[0].toLowerCase();
    const isExe = cleanPath.endsWith('.exe');
    const isAppImage = cleanPath.endsWith('.appimage');
    const isZip = cleanPath.endsWith('.zip');
    if (!isExe && !isAppImage && !isZip) {
        await shell.openExternal(targetUrl);
        return { ok: true, openedExternal: true };
    }

    try {
        const updateDir = path.join(os.tmpdir(), 'sroff-crack-update');
        fs.mkdirSync(updateDir, { recursive: true });
        const ext = isExe ? '.exe' : (isAppImage ? '.AppImage' : '.zip');
        const fileName = `sroff-crack-update-${Date.now()}${ext}`;
        const destFile = path.join(updateDir, fileName);

        event.sender.send('updater-progress', { percent: 0, status: 'Connexion au serveur de mise à jour...' });

        const res = await fetch(targetUrl, {
            redirect: 'follow',
            headers: { 'User-Agent': 'SroffCrackApp' },
        });
        if (!res.ok || !res.body) {
            return { ok: false, error: `Téléchargement échoué (HTTP ${res.status}).` };
        }

        const totalBytes = parseInt(res.headers.get('content-length') || '0', 10) || 0;
        let receivedBytes = 0;
        let lastEmit = 0;
        const writer = fs.createWriteStream(destFile);

        await new Promise((resolve, reject) => {
            res.body.on('data', (chunk) => {
                receivedBytes += chunk.length;
                const now = Date.now();
                if (now - lastEmit > 120) {
                    lastEmit = now;
                    const percent = totalBytes > 0 ? Math.min(99, Math.round((receivedBytes / totalBytes) * 100)) : 50;
                    const dlMb = (receivedBytes / (1024 * 1024)).toFixed(1);
                    const totMb = totalBytes > 0 ? (totalBytes / (1024 * 1024)).toFixed(1) : '?';
                    event.sender.send('updater-progress', {
                        percent,
                        status: `Téléchargement : ${dlMb} Mo / ${totMb} Mo`,
                    });
                }
            });
            res.body.on('error', reject);
            writer.on('error', reject);
            writer.on('finish', resolve);
            res.body.pipe(writer);
        });

        const launchInstallerAfterQuit = (exePath) => {
            const safeExe = String(exePath || '').replace(/'/g, "''");
            const launchPs = path.join(updateDir, 'launch-installer.ps1');
            const launchVbs = path.join(updateDir, 'launch-installer.vbs');
            const script = [
                `$targetPid = ${process.pid}`,
                'for ($i = 0; $i -lt 20; $i++) {',
                '  if (-not (Get-Process -Id $targetPid -ErrorAction SilentlyContinue)) { break }',
                '  Start-Sleep -Milliseconds 250',
                '}',
                'if (Get-Process -Id $targetPid -ErrorAction SilentlyContinue) { Stop-Process -Id $targetPid -Force -ErrorAction SilentlyContinue; Start-Sleep -Milliseconds 300 }',
                `Start-Process -FilePath '${safeExe}'`,
                `Remove-Item -LiteralPath '${launchPs.replace(/'/g, "''")}','${launchVbs.replace(/'/g, "''")}' -Force -ErrorAction SilentlyContinue`,
            ].join('\r\n');
            fs.writeFileSync(launchPs, '\uFEFF' + script, 'utf8');
            fs.writeFileSync(launchVbs, `CreateObject("WScript.Shell").Run "powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File ""${launchPs}""", 0, False\r\n`, 'utf8');
            const p = spawn('wscript.exe', [launchVbs], { detached: true, windowsHide: true, stdio: 'ignore' });
            p.unref();
        };

        if (isAppImage) {
            event.sender.send('updater-progress', { percent: 100, status: 'Installation du nouvel AppImage...' });
            try { fs.chmodSync(destFile, 0o755); } catch {}
            const currentAppImage = process.env.APPIMAGE || '';
            const shPath = path.join(updateDir, 'apply-appimage.sh');
            const escSh = (s) => `'${String(s || '').replace(/'/g, `'\\''`)}'`;
            const targetBin = currentAppImage || destFile;
            const shLines = [
                '#!/bin/sh',
                `TARGET_PID=${process.pid}`,
                'i=0',
                'while [ $i -lt 30 ] && kill -0 "$TARGET_PID" 2>/dev/null; do',
                '  sleep 0.25',
                '  i=$((i + 1))',
                'done',
                ...(currentAppImage
                    ? [
                        `cp -f ${escSh(destFile)} ${escSh(currentAppImage)}`,
                        `chmod +x ${escSh(currentAppImage)}`,
                        `rm -f ${escSh(destFile)}`,
                    ]
                    : []),
                `nohup ${escSh(targetBin)} --appimage-extract-and-run --no-sandbox >/dev/null 2>&1 &`,
                `rm -f ${escSh(shPath)}`,
            ];
            fs.writeFileSync(shPath, shLines.join('\n') + '\n', { encoding: 'utf8', mode: 0o755 });
            try { fs.chmodSync(shPath, 0o755); } catch {}
            const p = spawn('/bin/sh', [shPath], { detached: true, stdio: 'ignore' });
            p.unref();
            isQuitting = true;
            setTimeout(() => app.quit(), 400);
            return { ok: true, installing: true };
        }

        if (isExe) {
            event.sender.send('updater-progress', { percent: 100, status: 'Installation de la mise à jour...' });
            launchInstallerAfterQuit(destFile);
            isQuitting = true;
            setTimeout(() => app.quit(), 400);
            return { ok: true, installing: true };
        }

        // Archive .zip (protégée par mot de passe "sroff") : déchiffrement et extraction
        event.sender.send('updater-progress', { percent: 96, status: 'Extraction de la mise à jour (.zip)...' });
        const extractDir = path.join(updateDir, `extracted-${Date.now()}`);
        const { files } = await extractZipArchive(destFile, extractDir, UPDATE_ZIP_PASSWORD);
        try { fs.unlinkSync(destFile); } catch {}

        const hasResourcesDir = fs.existsSync(path.join(extractDir, 'resources'))
            || fs.readdirSync(extractDir, { withFileTypes: true }).some(
                (ent) => ent.isDirectory() && fs.existsSync(path.join(extractDir, ent.name, 'resources')),
            );
        const exeFiles = files.filter((f) => /\.exe$/i.test(path.basename(f)) && !/[\\\/](lan-tun|python|python-embedded|WinRAR|resources)[\\\/]/i.test(f));
        let installerExe = !hasResourcesDir
            ? (exeFiles.find((f) => /setup.*\.exe$/i.test(path.basename(f)) || /sroff.*\.exe$/i.test(path.basename(f))) || (exeFiles.length === 1 ? exeFiles[0] : null))
            : null;

        if (installerExe) {
            event.sender.send('updater-progress', { percent: 100, status: 'Lancement de l\'installeur...' });
            launchInstallerAfterQuit(installerExe);
            isQuitting = true;
            setTimeout(() => app.quit(), 400);
            return { ok: true, installing: true };
        }

        // Fallback : archive patch (resources/app) ou archive complète décompressée
        event.sender.send('updater-progress', { percent: 100, status: 'Application du patch...' });
        let sourceDir = extractDir;
        const entries = fs.readdirSync(extractDir, { withFileTypes: true });
        if (entries.length === 1 && entries[0].isDirectory()) {
            sourceDir = path.join(extractDir, entries[0].name);
        }

        const isAppPatchOnly =
            fs.existsSync(path.join(sourceDir, 'package.json')) &&
            fs.existsSync(path.join(sourceDir, 'src')) &&
            !fs.existsSync(path.join(sourceDir, 'resources'));

        const appTargetDir = app.isPackaged
            ? (isAppPatchOnly
                ? path.join(path.dirname(process.execPath), 'resources', 'app')
                : path.dirname(process.execPath))
            : path.resolve(__dirname, '..');

        if (process.platform !== 'win32') {
            if (process.env.APPIMAGE) {
                return { ok: false, error: 'Patch .zip impossible dans un AppImage en lecture seule. Utilisez la mise à jour .AppImage.' };
            }
            const shPath = path.join(updateDir, 'apply-update.sh');
            const escSh = (s) => `'${String(s || '').replace(/'/g, `'\\''`)}'`;
            const relaunchCmd = app.isPackaged
                ? `${escSh(process.execPath)} --no-sandbox`
                : `${escSh(process.execPath)} ${escSh(appTargetDir)} --no-sandbox`;
            const shLines = [
                '#!/bin/sh',
                `TARGET_PID=${process.pid}`,
                'i=0',
                'while [ $i -lt 30 ] && kill -0 "$TARGET_PID" 2>/dev/null; do',
                '  sleep 0.25',
                '  i=$((i + 1))',
                'done',
                `mkdir -p ${escSh(appTargetDir)}`,
                `cp -rf ${escSh(sourceDir)}/. ${escSh(appTargetDir)}/`,
                `nohup ${relaunchCmd} >/dev/null 2>&1 &`,
                `rm -rf ${escSh(extractDir)} ${escSh(shPath)}`,
            ];
            fs.writeFileSync(shPath, shLines.join('\n') + '\n', { encoding: 'utf8', mode: 0o755 });
            try { fs.chmodSync(shPath, 0o755); } catch {}
            const p = spawn('/bin/sh', [shPath], { detached: true, stdio: 'ignore' });
            p.unref();
            isQuitting = true;
            setTimeout(() => app.quit(), 400);
            return { ok: true, installing: true };
        }

        const relaunchExe = process.execPath;
        const relaunchArgs = app.isPackaged ? '' : `"${appTargetDir}"`;
        const psPath = path.join(updateDir, 'apply-update.ps1');
        const vbsPath = path.join(updateDir, 'apply-update.vbs');
        const escPs = (s) => String(s || '').replace(/'/g, "''");

        let splashTheme = {
            bg: '#0f1219',
            surface: '#171b24',
            border: '#272e3f',
            text: '#eef2f7',
            accent: '#8b5cf6',
            logoDataUrl: '',
        };
        try {
            const tf = path.join(app.getPath('userData'), 'update-splash-theme.json');
            if (fs.existsSync(tf)) {
                splashTheme = { ...splashTheme, ...JSON.parse(fs.readFileSync(tf, 'utf8') || '{}') };
            }
        } catch {}

        let splashLogoPath = path.join(__dirname, '..', 'assets', 'frostapp.png');
        if (typeof splashTheme.logoDataUrl === 'string' && splashTheme.logoDataUrl.startsWith('data:image/')) {
            try {
                const m = splashTheme.logoDataUrl.match(/^data:image\/[^;]+;base64,(.+)$/);
                if (m) {
                    const tmpLogo = path.join(updateDir, 'splash-logo.png');
                    fs.writeFileSync(tmpLogo, Buffer.from(m[1], 'base64'));
                    splashLogoPath = tmpLogo;
                }
            } catch {}
        }
        const safeHex = (val, def) => (/^#[0-9a-f]{6}$/i.test(String(val || '').trim()) ? String(val).trim() : def);
        const sBg = safeHex(splashTheme.surface || splashTheme.bg, '#171b24');
        const sBorder = safeHex(splashTheme.border, '#272e3f');
        const sText = safeHex(splashTheme.text, '#eef2f7');
        const sAccent = safeHex(splashTheme.accent, '#8b5cf6');
        const sTrack = safeHex(splashTheme.bg, '#0f1219');

        const psLines = [
            'Add-Type -AssemblyName PresentationFramework,PresentationCore,WindowsBase',
            '$xaml = @"',
            '<Window xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"',
            '        xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"',
            '        WindowStyle="None" AllowsTransparency="True" Background="Transparent"',
            '        Width="360" Height="230" WindowStartupLocation="CenterScreen" Topmost="True" ShowInTaskbar="False">',
            `  <Border Background="${sBg}" BorderBrush="${sBorder}" BorderThickness="1.5" CornerRadius="16" Padding="24">`,
            '    <Border.Effect><DropShadowEffect BlurRadius="24" ShadowDepth="6" Opacity="0.55" Color="#000000"/></Border.Effect>',
            '    <StackPanel VerticalAlignment="Center" HorizontalAlignment="Center">',
            '      <Image x:Name="LogoImg" Width="64" Height="64" Margin="0,0,0,14" Stretch="Uniform"/>',
            `      <TextBlock Text="sroff-crack" Foreground="${sText}" FontSize="17" FontWeight="Bold" HorizontalAlignment="Center" Margin="0,0,0,4"/>`,
            `      <TextBlock x:Name="StatusTxt" Text="Préparation de la mise à jour..." Foreground="${sText}" Opacity="0.72" FontSize="12.5" HorizontalAlignment="Center" Margin="0,0,0,14"/>`,
            `      <Border Background="${sTrack}" CornerRadius="5" Height="8" Width="280" ClipToBounds="True">`,
            `        <Border x:Name="FillBar" Background="${sAccent}" CornerRadius="5" Height="8" Width="24" HorizontalAlignment="Left"/>`,
            '      </Border>',
            '    </StackPanel>',
            '  </Border>',
            '</Window>',
            '"@',
            '$reader = [System.Xml.XmlNodeReader]::new([xml]$xaml)',
            '$win = [Windows.Markup.XamlReader]::Load($reader)',
            '$logoImg = $win.FindName("LogoImg")',
            '$statusTxt = $win.FindName("StatusTxt")',
            '$fillBar = $win.FindName("FillBar")',
            `if (Test-Path '${escPs(splashLogoPath)}') {`,
            '  try {',
            '    $bmp = New-Object System.Windows.Media.Imaging.BitmapImage',
            '    $bmp.BeginInit()',
            `    $bmp.UriSource = [Uri]'${escPs(splashLogoPath)}'`,
            '    $bmp.CacheOption = [System.Windows.Media.Imaging.BitmapCacheOption]::OnLoad',
            '    $bmp.EndInit()',
            '    $logoImg.Source = $bmp',
            '  } catch {}',
            '}',
            '$win.Show()',
            'function Pump-UI([string]$msg, [int]$pct) {',
            '  $statusTxt.Text = $msg',
            '  $w = [Math]::Max(16, [Math]::Min(280, [int](280 * $pct / 100)))',
            '  $fillBar.Width = $w',
            '  [System.Windows.Threading.Dispatcher]::CurrentDispatcher.Invoke([Action]{}, [System.Windows.Threading.DispatcherPriority]::Background)',
            '}',
            'Pump-UI "Fermeture de sroff-crack..." 10',
            `$targetPid = ${process.pid}`,
            'for ($i = 0; $i -lt 20; $i++) {',
            '  if (-not (Get-Process -Id $targetPid -ErrorAction SilentlyContinue)) { break }',
            '  Start-Sleep -Milliseconds 250',
            '  Pump-UI "Fermeture de sroff-crack..." (10 + $i)',
            '}',
            'if (Get-Process -Id $targetPid -ErrorAction SilentlyContinue) { Stop-Process -Id $targetPid -Force -ErrorAction SilentlyContinue; Start-Sleep -Milliseconds 300 }',
            'Pump-UI "Installation des fichiers..." 30',
            `$srcRoot = '${escPs(sourceDir)}'`,
            `$dstRoot = '${escPs(appTargetDir)}'`,
            '$allFiles = @(Get-ChildItem -Path $srcRoot -Recurse -File)',
            '$total = [Math]::Max(1, $allFiles.Count)',
            '$idx = 0',
            'foreach ($f in $allFiles) {',
            '  $rel = $f.FullName.Substring($srcRoot.Length).TrimStart("\\")',
            '  $dest = Join-Path $dstRoot $rel',
            '  $destDir = Split-Path $dest -Parent',
            '  if (-not (Test-Path $destDir)) { New-Item -ItemType Directory -Path $destDir -Force | Out-Null }',
            '  Copy-Item -LiteralPath $f.FullName -Destination $dest -Force',
            '  $idx++',
            '  if (($idx % 5 -eq 0) -or ($idx -eq $total)) {',
            '    $pct = 30 + [int](60 * $idx / $total)',
            '    Pump-UI "Mise à jour ($idx / $total)..." $pct',
            '  }',
            '}',
            'Pump-UI "Redémarrage de sroff-crack..." 96',
            'Start-Sleep -Milliseconds 500',
            app.isPackaged
                ? `Start-Process -FilePath '${escPs(relaunchExe)}'`
                : `Start-Process -FilePath '${escPs(relaunchExe)}' -ArgumentList '${escPs(appTargetDir)}'`,
            'Pump-UI "Terminé !" 100',
            'Start-Sleep -Milliseconds 1000',
            '$win.Close()',
            `Remove-Item -LiteralPath '${escPs(psPath)}','${escPs(vbsPath)}' -Force -ErrorAction SilentlyContinue`,
        ];
        fs.writeFileSync(psPath, '\uFEFF' + psLines.join('\r\n'), 'utf8');
        const vbsContent = `CreateObject("WScript.Shell").Run "powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File ""${psPath}""", 0, False\r\n`;
        fs.writeFileSync(vbsPath, vbsContent, 'utf8');

        const updaterProc = spawn('wscript.exe', [vbsPath], { detached: true, windowsHide: true, stdio: 'ignore' });
        updaterProc.unref();
        isQuitting = true;
        setTimeout(() => app.quit(), 400);
        return { ok: true, installing: true };
    } catch (err) {
        return { ok: false, error: err?.message || 'Erreur lors de la mise à jour.' };
    }
});

// ==================== GAME VERSION TRACKING ====================
ipcMain.handle('save-game-version', async (_event, { gamePath, info }) => {
    try {
        if (!gamePath || typeof gamePath !== 'string') return { ok: false };
        fs.mkdirSync(gamePath, { recursive: true });
        const metaFile = path.join(gamePath, '.sroff_version.json');
        const payload = {
            version: String(info?.version || '').trim(),
            steamripUrl: String(info?.steamripUrl || '').trim(),
            updatedAt: new Date().toISOString(),
        };
        fs.writeFileSync(metaFile, JSON.stringify(payload, null, 2), 'utf8');
        return { ok: true, data: payload };
    } catch (err) {
        return { ok: false, error: err?.message || 'Write failed' };
    }
});

ipcMain.handle('read-game-version', async (_event, gamePath) => {
    try {
        if (!gamePath || typeof gamePath !== 'string') return { ok: false };
        const metaFile = path.join(gamePath, '.sroff_version.json');
        if (!fs.existsSync(metaFile)) return { ok: true, data: null };
        const raw = fs.readFileSync(metaFile, 'utf8');
        return { ok: true, data: JSON.parse(raw || 'null') };
    } catch {
        return { ok: true, data: null };
    }
});

// ==================== NATIVE NODE.JS DISKS & DOWNLOADS (NO PYTHON REQUIRED) ====================
ipcMain.removeHandler('get-disks');
ipcMain.handle('get-disks', async () => {
    const checkDiskSpace = require('check-disk-space').default;
    const drives = [];
    if (process.platform !== 'win32') {
        const candidates = [os.homedir()];
        for (const base of ['/mnt', '/media', '/run/media']) {
            try {
                if (!fs.existsSync(base)) continue;
                for (const ent of fs.readdirSync(base, { withFileTypes: true })) {
                    if (!ent.isDirectory()) continue;
                    const p1 = path.join(base, ent.name);
                    candidates.push(p1);
                    if (base !== '/mnt') {
                        try {
                            for (const sub of fs.readdirSync(p1, { withFileTypes: true })) {
                                if (sub.isDirectory()) candidates.push(path.join(p1, sub.name));
                            }
                        } catch {}
                    }
                }
            } catch {}
        }
        const seenDevs = new Set();
        for (const dir of candidates) {
            try {
                if (!fs.existsSync(dir)) continue;
                const st = fs.statSync(dir);
                if (seenDevs.has(st.dev)) continue;
                fs.accessSync(dir, fs.constants.W_OK);
                seenDevs.add(st.dev);
                const info = await checkDiskSpace(dir);
                drives.push({
                    drive: dir,
                    free_gb: Number((info.free / (1024 * 1024 * 1024)).toFixed(1)),
                    total_gb: Number((info.size / (1024 * 1024 * 1024)).toFixed(1)),
                });
            } catch {}
        }
        return { ok: drives.length > 0, drives };
    }
    for (let code = 67; code <= 90; code += 1) {
        const drive = `${String.fromCharCode(code)}:\\`;
        try {
            if (!fs.existsSync(drive)) continue;
            const info = await checkDiskSpace(drive);
            drives.push({
                drive,
                free_gb: Number((info.free / (1024 * 1024 * 1024)).toFixed(1)),
                total_gb: Number((info.size / (1024 * 1024 * 1024)).toFixed(1)),
            });
        } catch {}
    }
    return { ok: drives.length > 0, drives };
});

function toPixelDrainDirectUrl(rawUrl) {
    const u = String(rawUrl || '').trim();
    if (/cdn\.pixeldrain\.eu\.cc/i.test(u)) return u;
    const m = u.match(/pixeldrain\.com\/(?:u|api\/file)\/([A-Za-z0-9]+)/i);
    return m ? `https://cdn.pixeldrain.eu.cc/${m[1]}` : u;
}

ipcMain.removeHandler('detect-link-type');
ipcMain.handle('detect-link-type', async (_event, rawUrl) => {
    const fetch = require('node-fetch');
    const url = String(rawUrl || '').trim();
    const lower = url.toLowerCase();
    if (lower.includes('pixeldrain')) {
        const directUrl = toPixelDrainDirectUrl(url);
        try {
            let res = await fetch(directUrl, {
                method: 'HEAD',
                timeout: 10000,
                headers: { 'User-Agent': 'SroffCrackApp' },
            });
            if (res.status === 405 || res.status === 403) {
                res = await fetch(directUrl, {
                    method: 'GET',
                    timeout: 10000,
                    headers: { 'User-Agent': 'SroffCrackApp', Range: 'bytes=0-0' },
                });
            }
            const ct = String(res.headers.get('content-type') || '').toLowerCase();
            const isValid = res.ok && !ct.includes('text/html');
            return { ok: true, type: 'pixeldrain', valid: isValid, url: directUrl };
        } catch {
            return { ok: true, type: 'pixeldrain', valid: false, url: directUrl };
        }
    }
    if (lower.includes('gofile.io') || lower.includes('gofile.to') || lower.includes('gf.1drv.eu.org')) {
        return { ok: true, type: 'gofile', valid: true, url };
    }
    if (lower.includes('buzzheavier') || lower.includes('bzzhr.')) {
        return { ok: true, type: 'buzzheavier', valid: true, url };
    }
    return { ok: true, type: 'unknown', valid: false, url };
});

const nativeDownloads = new Map();

function mergeDirOverwrite(srcDir, dstDir) {
    if (!fs.existsSync(srcDir)) return;
    fs.mkdirSync(dstDir, { recursive: true });
    for (const ent of fs.readdirSync(srcDir, { withFileTypes: true })) {
        const srcPath = path.join(srcDir, ent.name);
        const dstPath = path.join(dstDir, ent.name);
        if (ent.isDirectory()) {
            mergeDirOverwrite(srcPath, dstPath);
        } else {
            try {
                if (fs.existsSync(dstPath)) {
                    try { fs.chmodSync(dstPath, 0o666); } catch {}
                }
                fs.copyFileSync(srcPath, dstPath);
            } catch (err) {
                console.warn('[Extract] Merge copy skipped:', dstPath, err?.message || err);
            }
        }
    }
}

function getGameSubdirs(destDir) {
    try {
        return fs.readdirSync(destDir, { withFileTypes: true })
            .filter((e) => e.isDirectory() && !/^(_?common)?redist$/i.test(e.name))
            .map((e) => e.name);
    } catch {
        return [];
    }
}

function extractArchiveFile(savePath, destination, downloadId, gameName, sender) {
    const lower = savePath.toLowerCase();
    const beforeDirs = getGameSubdirs(destination);
    const existingRootDir = beforeDirs.length === 1 ? beforeDirs[0] : '';
    const safeSend = (payload) => {
        try {
            if (sender && !sender.isDestroyed()) sender.send('download-status', payload);
        } catch {}
    };
    const finishOk = () => {
        try {
            if (existingRootDir) {
                const afterDirs = getGameSubdirs(destination);
                const newDirs = afterDirs.filter((d) => !beforeDirs.includes(d));
                if (newDirs.length === 1) {
                    const newDirPath = path.join(destination, newDirs[0]);
                    const oldDirPath = path.join(destination, existingRootDir);
                    console.log(`[Extract] Fusion MAJ : ${newDirs[0]} -> ${existingRootDir}`);
                    mergeDirOverwrite(newDirPath, oldDirPath);
                    fs.rmSync(newDirPath, { recursive: true, force: true });
                }
            }
        } catch (err) {
            console.warn('[Extract] Erreur fusion MAJ:', err?.message || err);
        }
        try { fs.unlinkSync(savePath); } catch {}
        showCompletionNotification(gameName);
        safeSend({ id: downloadId, downloadId, name: gameName, progress: 100, success: true, message: '✅ Terminé' });
    };
    const finishErr = (msg) => {
        safeSend({ id: downloadId, downloadId, name: gameName, error: true, message: msg });
    };

    if (lower.endsWith('.rar')) {
        if (process.platform === 'win32') {
            const unrarExe = path.join(__dirname, '..', 'WinRAR', 'UnRAR.exe');
            if (fs.existsSync(unrarExe)) {
                safeSend({ id: downloadId, downloadId, name: gameName, progress: 99, message: '📦 Extraction RAR en cours...' });
                const proc = spawn(unrarExe, ['x', '-o+', '-y', savePath, destination], {
                    windowsHide: true,
                    stdio: 'ignore',
                });
                proc.on('error', () => finishErr('❌ Erreur lancement UnRAR'));
                proc.on('close', (code) => {
                    if (code === 0) finishOk();
                    else finishErr(`❌ Erreur extraction RAR (code ${code})`);
                });
                return;
            }
        } else {
            safeSend({ id: downloadId, downloadId, name: gameName, progress: 99, message: '📦 Extraction RAR en cours...' });
            const runLinuxRar = (cmd, args, fallback) => {
                const proc = spawn(cmd, args, { stdio: 'ignore' });
                proc.on('error', () => {
                    if (fallback) fallback();
                    else finishErr('❌ Installez unrar ou p7zip-full (7z) pour extraire les .rar.');
                });
                proc.on('close', (code) => {
                    if (code === 0) finishOk();
                    else finishErr(`❌ Erreur extraction RAR (code ${code})`);
                });
            };
            runLinuxRar('unrar', ['x', '-o+', '-y', savePath, destination], () => {
                runLinuxRar('7z', ['x', '-y', `-o${destination}`, savePath], null);
            });
            return;
        }
    } else if (lower.endsWith('.zip')) {
        safeSend({ id: downloadId, downloadId, name: gameName, progress: 99, message: '📦 Extraction ZIP en cours...' });
        if (process.platform === 'win32') {
            const proc = spawn('powershell.exe', [
                '-NoProfile', '-Command',
                `Expand-Archive -LiteralPath '${savePath.replace(/'/g, "''")}' -DestinationPath '${destination.replace(/'/g, "''")}' -Force`,
            ], {
                windowsHide: true,
                stdio: 'ignore',
            });
            proc.on('error', () => finishErr('❌ Erreur lancement extraction ZIP'));
            proc.on('close', (code) => {
                if (code === 0) finishOk();
                else finishErr(`❌ Erreur extraction ZIP (code ${code})`);
            });
            return;
        }
        const runLinuxZip = (cmd, args, fallback) => {
            const proc = spawn(cmd, args, { stdio: 'ignore' });
            proc.on('error', () => {
                if (fallback) fallback();
                else finishErr('❌ Installez unzip ou p7zip-full (7z) pour extraire les .zip.');
            });
            proc.on('close', (code) => {
                if (code === 0) finishOk();
                else finishErr(`❌ Erreur extraction ZIP (code ${code})`);
            });
        };
        runLinuxZip('unzip', ['-o', savePath, '-d', destination], () => {
            runLinuxZip('7z', ['x', '-y', `-o${destination}`, savePath], null);
        });
        return;
    } else if (lower.endsWith('.7z') && process.platform !== 'win32') {
        safeSend({ id: downloadId, downloadId, name: gameName, progress: 99, message: '📦 Extraction 7z en cours...' });
        const proc = spawn('7z', ['x', '-y', `-o${destination}`, savePath], { stdio: 'ignore' });
        proc.on('error', () => finishErr('❌ Installez p7zip-full (7z) pour extraire les .7z.'));
        proc.on('close', (code) => {
            if (code === 0) finishOk();
            else finishErr(`❌ Erreur extraction 7z (code ${code})`);
        });
        return;
    }
    showCompletionNotification(gameName);
    safeSend({ id: downloadId, downloadId, name: gameName, progress: 100, success: true, message: '✅ Terminé' });
}

async function runNativeDownload(entry) {
    const fetch = require('node-fetch');
    const { id, url, destination, gameName, sender } = entry;
    entry.paused = false;
    entry.cancelled = false;
    entry.controller = new AbortController();

    try {
        fs.mkdirSync(destination, { recursive: true });
        const existingBytes = entry.filePath && fs.existsSync(entry.filePath) ? fs.statSync(entry.filePath).size : 0;
        const headers = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36' };
        if (entry.referer) headers.Referer = entry.referer;
        if (entry.cookieHeader) headers.Cookie = entry.cookieHeader;
        if (existingBytes > 0) headers.Range = `bytes=${existingBytes}-`;

        const res = await fetch(url, { headers, redirect: 'follow', signal: entry.controller.signal });
        if (!res.ok && res.status !== 206) {
            if (res.status === 404 || res.status === 410) {
                throw new Error('Fichier introuvable sur cet hébergeur (lien mort). Essaie un autre lien sur SteamRIP.');
            }
            throw new Error(`Le serveur de téléchargement a renvoyé une erreur (${res.status}).`);
        }

        if (!entry.filePath) {
            const disp = res.headers.get('content-disposition') || '';
            const fnMatch = disp.match(/filename\*?=(?:UTF-8'')?["']?([^"';\r\n]+)/i);
            let fileName = fnMatch ? decodeURIComponent(fnMatch[1].trim()) : '';
            if (!fileName) {
                const urlName = decodeURIComponent((url.split('?')[0].split('/').pop() || '').trim());
                fileName = /\.(zip|rar|7z|tar|gz|iso)$/i.test(urlName) ? urlName : `${(gameName || 'game').replace(/[<>:"/\\|?*]/g, '-')}.rar`;
            }
            entry.filePath = path.join(destination, fileName);
        }

        const append = res.status === 206 && existingBytes > 0;
        const contentLen = parseInt(res.headers.get('content-length') || '0', 10) || 0;
        const totalBytes = append ? existingBytes + contentLen : contentLen;
        let receivedBytes = append ? existingBytes : 0;
        let lastTime = Date.now();
        let lastBytes = receivedBytes;

        const writer = fs.createWriteStream(entry.filePath, { flags: append ? 'a' : 'w' });

        await new Promise((resolve, reject) => {
            res.body.on('data', (chunk) => {
                receivedBytes += chunk.length;
                const now = Date.now();
                if (now - lastTime >= 250) {
                    const dt = (now - lastTime) / 1000;
                    const speedMb = ((receivedBytes - lastBytes) / dt) / (1024 * 1024);
                    lastTime = now;
                    lastBytes = receivedBytes;
                    const pct = totalBytes > 0 ? Math.min(99, Math.round((receivedBytes / totalBytes) * 100)) : 0;
                    const etaSec = totalBytes > 0 && speedMb > 0 ? Math.round(((totalBytes - receivedBytes) / (1024 * 1024)) / speedMb) : 0;
                    const etaText = formatEtaSeconds(etaSec);
                    sender.send('download-status', {
                        id,
                        downloadId: id,
                        name: gameName,
                        progress: pct,
                        speed: `${speedMb.toFixed(2)} Mo/s`,
                        eta: etaSec ? etaText : '',
                        message: `📥 ${pct}% - ${speedMb.toFixed(2)} Mo/s${etaSec ? ` - ETA: ${etaText}` : ''}`,
                    });
                }
            });
            res.body.on('error', reject);
            writer.on('error', reject);
            writer.on('finish', resolve);
            res.body.pipe(writer);
        });

        nativeDownloads.delete(id);
        extractArchiveFile(entry.filePath, destination, id, gameName, sender);
    } catch (err) {
        if (entry.cancelled) {
            cleanupCancelledDestination(destination, entry.filePath);
            return;
        }
        if (entry.paused) return;
        nativeDownloads.delete(id);
        sender.send('download-status', {
            id,
            downloadId: id,
            name: gameName,
            error: true,
            progress: 0,
            message: `❌ ${err?.message || 'Erreur de téléchargement'}`,
        });
    }
}

function ensureWritableDestination(rawDest) {
    let dest = String(rawDest || '').trim();
    if (process.platform === 'win32') return dest;
    const baseName = path.basename(dest.replace(/\\/g, '/')) || 'Game';
    if (!dest || /^[A-Za-z]:[\\/]/.test(dest) || dest.startsWith('/sroff-crack-game')) {
        dest = path.join(os.homedir(), 'sroff-crack-game', baseName);
    }
    try {
        fs.mkdirSync(dest, { recursive: true });
        const probe = path.join(dest, `.sroff_w_${Date.now()}`);
        fs.writeFileSync(probe, '1');
        fs.unlinkSync(probe);
        return dest;
    } catch {
        const fallback = path.join(os.homedir(), 'sroff-crack-game', baseName);
        try { fs.mkdirSync(fallback, { recursive: true }); } catch {}
        return fallback;
    }
}

ipcMain.removeHandler('start-download');
ipcMain.handle('start-download', async (event, payload) => {
    const id = payload?.downloadId || payload?.id;
    const url = toPixelDrainDirectUrl(payload?.url);
    const destination = ensureWritableDestination(payload?.destination);
    const gameName = payload?.gameName || 'Jeu';
    if (!id || !url || !destination) return { ok: false, error: 'Paramètres invalides' };

    const entry = { id, url, destination, gameName, sender: event.sender, filePath: null, paused: false, cancelled: false, controller: null };
    nativeDownloads.set(id, entry);
    event.sender.send('download-status', { id, downloadId: id, name: gameName, progress: 0, message: '⬇️ Démarrage...' });
    runNativeDownload(entry);
    return { ok: true, id };
});

ipcMain.removeHandler('pause-download');
ipcMain.handle('pause-download', async (_event, id) => {
    const entry = nativeDownloads.get(id);
    if (!entry) return { ok: false };
    entry.paused = true;
    try { entry.controller?.abort(); } catch {}
    entry.sender.send('download-status', { id, downloadId: id, status: 'paused', message: '⏸️ En pause' });
    return { ok: true };
});

ipcMain.removeHandler('resume-download');
ipcMain.handle('resume-download', async (_event, id) => {
    const entry = nativeDownloads.get(id);
    if (!entry) return { ok: false };
    entry.sender.send('download-status', { id, downloadId: id, status: 'downloading', message: '⬇️ Reprise du téléchargement...' });
    runNativeDownload(entry);
    return { ok: true };
});

ipcMain.removeHandler('stop-download');
ipcMain.handle('stop-download', async (_event, id) => {
    const entry = nativeDownloads.get(id);
    if (!entry) return { ok: false };
    entry.cancelled = true;
    try { entry.controller?.abort(); } catch {}
    cleanupCancelledDestination(entry.destination, entry.filePath);
    nativeDownloads.delete(id);
    entry.sender.send('download-status', { id, downloadId: id, cancelled: true, status: 'cancelled', message: '🗑️ Téléchargement annulé' });
    return { ok: true };
});

function getActiveDownloadProtectedPaths() {
    const protectedDirs = new Set();
    const protectedFiles = new Set();
    for (const entry of nativeDownloads.values()) {
        if (entry?.destination) protectedDirs.add(path.resolve(entry.destination).toLowerCase());
        if (entry?.filePath) protectedFiles.add(path.resolve(entry.filePath).toLowerCase());
    }
    return { protectedDirs, protectedFiles };
}

function getSroffGamesRoots() {
    const roots = [];
    if (process.platform !== 'win32') {
        const candidates = [
            path.join(os.homedir(), 'sroff-crack-game'),
            path.join(os.homedir(), '.FrostApp', 'Games'),
        ];
        for (const base of ['/mnt', '/media', '/run/media']) {
            try {
                if (!fs.existsSync(base)) continue;
                for (const ent of fs.readdirSync(base, { withFileTypes: true })) {
                    if (!ent.isDirectory()) continue;
                    const p1 = path.join(base, ent.name);
                    candidates.push(path.join(p1, 'sroff-crack-game'));
                    if (base !== '/mnt') {
                        try {
                            for (const sub of fs.readdirSync(p1, { withFileTypes: true })) {
                                if (sub.isDirectory()) candidates.push(path.join(p1, sub.name, 'sroff-crack-game'));
                            }
                        } catch {}
                    }
                }
            } catch {}
        }
        for (const root of candidates) {
            try {
                if (fs.existsSync(root) && fs.statSync(root).isDirectory()) roots.push(root);
            } catch {}
        }
        return Array.from(new Set(roots));
    }
    for (let code = 67; code <= 90; code += 1) {
        const root = `${String.fromCharCode(code)}:\\sroff-crack-game`;
        try {
            if (fs.existsSync(root) && fs.statSync(root).isDirectory()) {
                roots.push(root);
            }
        } catch {}
    }
    return roots;
}

function scanOrphanDownloadArtifacts() {
    const ORPHAN_EXTS = new Set(['.rar', '.zip', '.7z', '.part', '.crdownload', '.tmp', '.srofftmp']);
    const { protectedDirs, protectedFiles } = getActiveDownloadProtectedPaths();
    const roots = getSroffGamesRoots();
    const items = [];
    let totalBytes = 0;

    for (const root of roots) {
        let topEntries = [];
        try {
            topEntries = fs.readdirSync(root, { withFileTypes: true });
        } catch {
            continue;
        }
        for (const ent of topEntries) {
            const fullPath = path.join(root, ent.name);
            const normFull = path.resolve(fullPath).toLowerCase();
            if (protectedDirs.has(normFull) || protectedFiles.has(normFull)) continue;

            if (ent.isFile()) {
                const ext = path.extname(ent.name).toLowerCase();
                if (ORPHAN_EXTS.has(ext)) {
                    try {
                        const st = fs.statSync(fullPath);
                        items.push({
                            path: fullPath,
                            name: ent.name,
                            sizeBytes: st.size,
                            kind: ext === '.part' || ext === '.crdownload' || ext === '.tmp' || ext === '.srofftmp' ? 'part' : 'archive',
                        });
                        totalBytes += st.size;
                    } catch {}
                }
            } else if (ent.isDirectory()) {
                let subEntries = [];
                try {
                    subEntries = fs.readdirSync(fullPath, { withFileTypes: true });
                } catch {
                    continue;
                }
                if (subEntries.length === 0) {
                    items.push({ path: fullPath, name: `${ent.name} (dossier vide)`, sizeBytes: 0, kind: 'empty-dir' });
                    continue;
                }
                for (const sub of subEntries) {
                    if (!sub.isFile()) continue;
                    const ext = path.extname(sub.name).toLowerCase();
                    if (!ORPHAN_EXTS.has(ext)) continue;
                    const subPath = path.join(fullPath, sub.name);
                    if (protectedFiles.has(path.resolve(subPath).toLowerCase())) continue;
                    try {
                        const st = fs.statSync(subPath);
                        items.push({
                            path: subPath,
                            name: `${ent.name}/${sub.name}`,
                            sizeBytes: st.size,
                            kind: ext === '.part' || ext === '.crdownload' || ext === '.tmp' || ext === '.srofftmp' ? 'part' : 'archive',
                        });
                        totalBytes += st.size;
                    } catch {}
                }
            }
        }
    }

    items.sort((a, b) => b.sizeBytes - a.sizeBytes);
    return { ok: true, items, totalBytes };
}

ipcMain.handle('scan-orphan-archives', async () => {
    try {
        return scanOrphanDownloadArtifacts();
    } catch (err) {
        return { ok: false, items: [], totalBytes: 0, error: err?.message || 'Erreur scan' };
    }
});

ipcMain.handle('clean-orphan-archives', async (_event, targetPaths) => {
    try {
        const scanned = scanOrphanDownloadArtifacts();
        const allowedMap = new Map(scanned.items.map((it) => [path.resolve(it.path).toLowerCase(), it]));
        const list = Array.isArray(targetPaths) && targetPaths.length > 0
            ? targetPaths.map((p) => allowedMap.get(path.resolve(String(p)).toLowerCase())).filter(Boolean)
            : scanned.items;

        let deletedCount = 0;
        let freedBytes = 0;
        const errors = [];
        for (const item of list) {
            try {
                fs.rmSync(item.path, { recursive: true, force: true });
                deletedCount += 1;
                freedBytes += Number(item.sizeBytes || 0);
            } catch (err) {
                errors.push(`${item.name}: ${err?.message || 'erreur'}`);
            }
        }
        return { ok: true, deletedCount, freedBytes, errors };
    } catch (err) {
        return { ok: false, deletedCount: 0, freedBytes: 0, errors: [err?.message || 'Erreur nettoyage'] };
    }
});

// ==================== WINDOWS DEFENDER EXCLUSION ====================
function readDefenderExclusionStatus() {
    const candidates = [
        path.join(app.getPath('userData'), 'defender-exclusion.json'),
        path.join(process.env.ProgramData || 'C:\\ProgramData', 'sroff-crack', 'defender-exclusion.json'),
    ];
    let best = null;
    let bestTs = -1;
    for (const file of candidates) {
        try {
            if (!fs.existsSync(file)) continue;
            const parsed = JSON.parse(fs.readFileSync(file, 'utf8') || '{}');
            if (parsed && parsed.ok === true) {
                const ts = Date.parse(parsed.updatedAt || '') || 0;
                if (ts >= bestTs) {
                    bestTs = ts;
                    best = parsed;
                }
            }
        } catch {}
    }
    return {
        ok: true,
        supported: process.platform === 'win32',
        configured: Boolean(best?.ok),
        paths: Array.isArray(best?.paths) ? best.paths : [],
        updatedAt: best?.updatedAt || null,
    };
}

ipcMain.handle('defender-get-status', async () => readDefenderExclusionStatus());

ipcMain.handle('defender-add-exclusion', async () => {
    if (process.platform !== 'win32') {
        return { ok: false, error: 'Disponible uniquement sous Windows.' };
    }
    const scriptSrc = path.join(__dirname, 'defender-exclusion.ps1');
    if (!fs.existsSync(scriptSrc)) {
        return { ok: false, error: 'Script d\'exclusion Windows Defender introuvable.' };
    }
    const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const tmpPs1 = path.join(os.tmpdir(), `sroff-defender-${stamp}.ps1`);
    const tmpResult = path.join(os.tmpdir(), `sroff-defender-res-${stamp}.json`);
    const statusFile = path.join(app.getPath('userData'), 'defender-exclusion.json');

    try {
        fs.copyFileSync(scriptSrc, tmpPs1);
        const exitCode = await new Promise((resolve, reject) => {
            const ps = spawn('powershell.exe', [
                '-NoProfile',
                '-ExecutionPolicy', 'Bypass',
                '-WindowStyle', 'Hidden',
                '-File', tmpPs1,
                '-Elevate',
                '-ResultFile', tmpResult,
                '-StatusFile', statusFile,
            ], { windowsHide: true });
            ps.on('error', reject);
            ps.on('close', (code) => resolve(code));
        });

        let parsed = null;
        try {
            if (fs.existsSync(tmpResult)) {
                parsed = JSON.parse(fs.readFileSync(tmpResult, 'utf8') || '{}');
            }
        } catch {}

        if (exitCode === 1223 || parsed?.cancelled) {
            return { ok: false, cancelled: true, error: 'Autorisation administrateur annulée.' };
        }
        if (parsed?.ok) {
            return {
                ok: true,
                paths: Array.isArray(parsed.paths) ? parsed.paths : [],
                added: Array.isArray(parsed.added) ? parsed.added : [],
                verified: Boolean(parsed.verified),
                updatedAt: parsed.updatedAt || new Date().toISOString(),
            };
        }
        return {
            ok: false,
            error: (Array.isArray(parsed?.errors) && parsed.errors[0])
                || parsed?.error
                || 'Impossible d\'ajouter l\'exclusion Windows Defender.',
        };
    } catch (err) {
        return { ok: false, error: err?.message || 'Erreur lors de la configuration de Windows Defender.' };
    } finally {
        try { if (fs.existsSync(tmpPs1)) fs.unlinkSync(tmpPs1); } catch {}
        try { if (fs.existsSync(tmpResult)) fs.unlinkSync(tmpResult); } catch {}
    }
});

// ==================== NOTIFICATIONS, TRAY, PLAYTIME & SHORTCUTS ====================
const { Tray, Notification } = require('electron');

let appTray = null;
let isQuitting = false;
let discordRpcEnabled = true;

function showCompletionNotification(gameName) {
    try {
        if (!app.isPackaged || !Notification.isSupported()) return;
        const iconPath = path.join(__dirname, '..', 'assets', 'frostapp.png');
        const notif = new Notification({
            title: 'Téléchargement terminé !',
            body: `${gameName || 'Le jeu'} est installé et prêt à être lancé.`,
            icon: fs.existsSync(iconPath) ? iconPath : undefined,
        });
        notif.on('click', () => {
            const win = mainAppWindow && !mainAppWindow.isDestroyed() ? mainAppWindow : mainWindow;
            if (win) {
                if (win.isMinimized()) win.restore();
                win.show();
                win.focus();
            }
        });
        notif.show();
    } catch {}
}

function sanitizeAccountKey(accountId) {
    const raw = String(accountId || '').trim().toLowerCase();
    if (!raw || raw === 'guest') return 'guest';
    return raw.replace(/[^a-z0-9._-]+/g, '_');
}

function getActiveAccountFile() {
    return path.join(app.getPath('userData'), 'active-account.json');
}

let currentAccountKey = (() => {
    try {
        const f = path.join(app.getPath('userData'), 'active-account.json');
        if (fs.existsSync(f)) {
            const d = JSON.parse(fs.readFileSync(f, 'utf8') || '{}');
            if (d?.accountKey) return sanitizeAccountKey(d.accountKey);
        }
    } catch {}
    return 'guest';
})();

function getPlaytimeFile(accountKey = currentAccountKey) {
    return path.join(app.getPath('userData'), `playtime_${sanitizeAccountKey(accountKey)}.json`);
}

function normalizePlayKey(str) {
    return String(str || '')
        .toLowerCase()
        .replace(/[<>:"/\\|?*]+/g, ' ')
        .replace(/[^a-z0-9]+/g, ' ')
        .trim();
}

function readPlaytimeMap(accountKey = currentAccountKey) {
    try {
        const f = getPlaytimeFile(accountKey);
        if (!fs.existsSync(f)) return {};
        return JSON.parse(fs.readFileSync(f, 'utf8') || '{}') || {};
    } catch {
        return {};
    }
}

function writePlaytimeMap(map, accountKey = currentAccountKey) {
    try {
        const f = getPlaytimeFile(accountKey);
        fs.mkdirSync(path.dirname(f), { recursive: true });
        fs.writeFileSync(f, JSON.stringify(map, null, 2), 'utf8');
    } catch {}
}

function emitPlaytimeUpdate() {
    const data = readPlaytimeMap();
    if (mainAppWindow && !mainAppWindow.isDestroyed()) {
        mainAppWindow.webContents.send('playtime-updated', data);
    }
}

function findFirstGameExecutable(gameDir) {
    if (!gameDir || !fs.existsSync(gameDir)) return null;
    const queue = [{ dir: gameDir, depth: 0 }];
    const skipDirs = new Set(['_commonredist', 'redist', 'directx', '_redist', 'redistributables']);
    const skipFiles = new Set(['crashpad_handler.exe', 'unitycrashhandler64.exe', 'unitycrashhandler32.exe', 'ue4prereqsetup_x64.exe', 'ueprereqsetup_x64.exe']);
    const exes = [];
    const scripts = [];
    while (queue.length > 0) {
        const { dir, depth } = queue.shift();
        if (depth > 4) continue;
        let entries = [];
        try {
            entries = fs.readdirSync(dir, { withFileTypes: true });
        } catch {
            continue;
        }
        for (const ent of entries) {
            const full = path.join(dir, ent.name);
            if (ent.isFile()) {
                const low = ent.name.toLowerCase();
                if (skipFiles.has(low) || /^unins\d*\.exe$/i.test(low) || /redist|dxsetup|vcredist/i.test(low)) continue;
                if (process.platform !== 'win32') {
                    if (low.endsWith('.x86_64') || low.endsWith('.x86')) {
                        exes.push({ full, name: low, depth, native: true });
                        continue;
                    }
                    if (low.endsWith('.sh')) {
                        scripts.push({ full, name: low, depth });
                        continue;
                    }
                }
                if (low.endsWith('.exe')) exes.push({ full, name: low, depth, native: false });
                else if (low.endsWith('.bat') || low.endsWith('.cmd')) scripts.push({ full, name: low, depth });
            } else if (ent.isDirectory() && !skipDirs.has(ent.name.toLowerCase())) {
                queue.push({ dir: full, depth: depth + 1 });
            }
        }
    }
    if (exes.length > 0) {
        const folderNorm = path.basename(gameDir).toLowerCase().replace(/[^a-z0-9]/g, '');
        exes.sort((a, b) => {
            if (Boolean(a.native) !== Boolean(b.native)) return a.native ? -1 : 1;
            const aMatch = folderNorm && a.name.replace(/[^a-z0-9]/g, '').includes(folderNorm.slice(0, 6)) ? 0 : 1;
            const bMatch = folderNorm && b.name.replace(/[^a-z0-9]/g, '').includes(folderNorm.slice(0, 6)) ? 0 : 1;
            if (aMatch !== bMatch) return aMatch - bMatch;
            return a.depth - b.depth;
        });
        return exes[0].full;
    }
    return scripts.length > 0 ? scripts[0].full : null;
}

const runningGames = new Map();

function emitRunningGames() {
    if (mainAppWindow && !mainAppWindow.isDestroyed()) {
        mainAppWindow.webContents.send('running-games-updated', Array.from(runningGames.keys()));
    }
    try { syncOverlayWithRunningGames(); } catch {}
}

function getLaunchOptionsFile() {
    return path.join(app.getPath('userData'), 'launch-options.json');
}

function readLaunchOptionsMap() {
    try {
        const f = getLaunchOptionsFile();
        if (!fs.existsSync(f)) return {};
        const parsed = JSON.parse(fs.readFileSync(f, 'utf8') || '{}');
        return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
        return {};
    }
}

function writeLaunchOptionsMap(map) {
    try {
        fs.writeFileSync(getLaunchOptionsFile(), JSON.stringify(map || {}, null, 2), 'utf8');
        return true;
    } catch {
        return false;
    }
}

function parseLaunchArgs(raw) {
    const str = String(raw || '').trim();
    if (!str) return [];
    const args = [];
    const re = /"([^"]*)"|'([^']*)'|(\S+)/g;
    let m;
    while ((m = re.exec(str)) !== null) {
        args.push(m[1] !== undefined ? m[1] : (m[2] !== undefined ? m[2] : m[3]));
    }
    return args;
}

function listLinuxProcessesInFolder(folderPath) {
    if (!folderPath) return [];
    const normFolder = path.resolve(folderPath);
    const prefix = normFolder.endsWith('/') ? normFolder : `${normFolder}/`;
    const results = [];
    let pids = [];
    try {
        pids = fs.readdirSync('/proc').filter((d) => /^\d+$/.test(d));
    } catch {
        return [];
    }
    for (const pidStr of pids) {
        const pid = Number(pidStr);
        if (!pid || pid === process.pid) continue;
        try {
            let matched = false;
            try {
                const exe = fs.readlinkSync(`/proc/${pidStr}/exe`);
                if (exe === normFolder || exe.startsWith(prefix)) matched = true;
            } catch {}
            if (!matched) {
                try {
                    const cwd = fs.readlinkSync(`/proc/${pidStr}/cwd`);
                    if (cwd === normFolder || cwd.startsWith(prefix)) matched = true;
                } catch {}
            }
            if (!matched) {
                try {
                    const cmdline = fs.readFileSync(`/proc/${pidStr}/cmdline`, 'utf8').replace(/\0/g, ' ');
                    if (cmdline.includes(normFolder)) matched = true;
                } catch {}
            }
            if (matched) {
                let name = `pid-${pid}`;
                try { name = fs.readFileSync(`/proc/${pidStr}/comm`, 'utf8').trim() || name; } catch {}
                results.push({ pid, name });
            }
        } catch {}
    }
    return results;
}

function listProcessesInFolder(folderPath) {
    return new Promise((resolve) => {
        if (!folderPath) return resolve([]);
        if (process.platform !== 'win32') {
            return resolve(listLinuxProcessesInFolder(folderPath));
        }
        const normFolder = path.resolve(folderPath).replace(/'/g, "''");
        const cmd = `$p = '${normFolder}'; $list = @(Get-CimInstance Win32_Process | Where-Object { $_.ExecutablePath -and $_.ExecutablePath.StartsWith($p, [System.StringComparison]::OrdinalIgnoreCase) } | ForEach-Object { [PSCustomObject]@{ pid = [int]$_.ProcessId; name = [string]$_.Name } }); if ($list.Count -eq 0) { '[]' } else { $list | ConvertTo-Json -Compress }`;
        const ps = spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-WindowStyle', 'Hidden', '-Command', cmd], {
            windowsHide: true,
        });
        let out = '';
        ps.stdout?.on('data', (d) => { out += d.toString(); });
        ps.on('close', () => {
            try {
                const parsed = JSON.parse(out.trim() || '[]');
                const arr = Array.isArray(parsed) ? parsed : (parsed ? [parsed] : []);
                resolve(arr.filter((x) => x && x.pid));
            } catch {
                resolve([]);
            }
        });
        ps.on('error', () => resolve([]));
    });
}

function killProcessesInFolder(folderPath) {
    return new Promise((resolve) => {
        if (!folderPath) return resolve({ ok: true, killed: 0 });
        if (process.platform !== 'win32') {
            const list = listLinuxProcessesInFolder(folderPath);
            let killed = 0;
            for (const pr of list) {
                try { process.kill(pr.pid, 'SIGKILL'); killed += 1; } catch {}
            }
            setTimeout(() => resolve({ ok: true, killed }), 250);
            return;
        }
        const normFolder = path.resolve(folderPath).replace(/'/g, "''");
        const cmd = `$p = '${normFolder}'; $procs = @(Get-CimInstance Win32_Process | Where-Object { $_.ExecutablePath -and $_.ExecutablePath.StartsWith($p, [System.StringComparison]::OrdinalIgnoreCase) }); $cnt = 0; foreach ($pr in $procs) { try { Stop-Process -Id $pr.ProcessId -Force -ErrorAction Stop; $cnt++ } catch {} }; $cnt`;
        const ps = spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-WindowStyle', 'Hidden', '-Command', cmd], {
            windowsHide: true,
        });
        let out = '';
        ps.stdout?.on('data', (d) => { out += d.toString(); });
        ps.on('close', () => {
            setTimeout(() => resolve({ ok: true, killed: Number(out.trim()) || 0 }), 450);
        });
        ps.on('error', () => resolve({ ok: false, killed: 0 }));
    });
}

function isAnyProcessRunningInFolder(folderPath) {
    return new Promise((resolve) => {
        if (!folderPath) return resolve(false);
        if (process.platform !== 'win32') {
            return resolve(listLinuxProcessesInFolder(folderPath).length > 0);
        }
        const normFolder = path.resolve(folderPath).replace(/'/g, "''");
        const cmd = `$p = '${normFolder}'; if (Get-CimInstance Win32_Process | Where-Object { $_.ExecutablePath -and $_.ExecutablePath.StartsWith($p, [System.StringComparison]::OrdinalIgnoreCase) } | Select-Object -First 1) { '1' } else { '0' }`;
        const ps = spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-WindowStyle', 'Hidden', '-Command', cmd], {
            windowsHide: true,
        });
        let out = '';
        ps.stdout?.on('data', (d) => { out += d.toString(); });
        ps.on('close', () => resolve(out.trim() === '1'));
        ps.on('error', () => resolve(false));
    });
}

function resolveLinuxWindowsRunner() {
    const candidates = ['umu-run', 'wine64', 'wine'];
    const pathDirs = String(process.env.PATH || '').split(path.delimiter).filter(Boolean);
    for (const cmd of candidates) {
        for (const dir of pathDirs) {
            const full = path.join(dir, cmd);
            try {
                fs.accessSync(full, fs.constants.X_OK);
                return full;
            } catch {}
        }
    }
    return null;
}

function launchAndTrackGame({ exePath, gamePath, gameTitle }) {
    let targetExe = exePath;
    if (!targetExe && gamePath) {
        const mappings = _loadExeMappings();
        if (mappings[gamePath] && fs.existsSync(mappings[gamePath])) {
            targetExe = mappings[gamePath];
        } else {
            targetExe = findFirstGameExecutable(gamePath);
        }
    }
    if (!targetExe || !fs.existsSync(targetExe)) {
        return { ok: false, error: 'Exécutable introuvable.' };
    }

    const key = normalizePlayKey(gameTitle || path.basename(gamePath || path.dirname(targetExe)));
    const map = readPlaytimeMap();
    const prev = map[key] || { seconds: 0 };
    map[key] = {
        ...prev,
        title: gameTitle || prev.title || path.basename(gamePath || path.dirname(targetExe)),
        gamePath: gamePath || prev.gamePath || path.dirname(targetExe),
        exePath: targetExe,
        lastPlayedAt: new Date().toISOString(),
    };
    writePlaytimeMap(map);
    emitPlaytimeUpdate();

    if (discordRpcEnabled) {
        try { discordRPC.setPlayingGame(map[key].title, map[key].image || ''); } catch {}
    }

    const optsMap = readLaunchOptionsMap();
    const resolvedGamePath = gamePath || path.dirname(targetExe);
    const gameOpts = optsMap[resolvedGamePath] || optsMap[targetExe] || {};
    const parsedArgs = parseLaunchArgs(gameOpts.args || '');
    const runAsAdmin = Boolean(gameOpts.runAsAdmin);

    let lastTick = Date.now();
    let child;
    if (process.platform !== 'win32') {
        const isWinBinary = /\.(exe|bat|cmd)$/i.test(targetExe);
        if (isWinBinary) {
            const runner = resolveLinuxWindowsRunner();
            if (!runner) {
                return { ok: false, error: 'Wine ou Proton (umu-run) est requis pour lancer un jeu Windows (.exe) sous Linux.' };
            }
            const runnerArgs = runner.endsWith('umu-run')
                ? [targetExe, ...parsedArgs]
                : [targetExe, ...parsedArgs];
            child = spawn(runner, runnerArgs, {
                cwd: path.dirname(targetExe),
                detached: false,
                stdio: 'ignore',
            });
        } else {
            try { fs.chmodSync(targetExe, 0o755); } catch {}
            if (runAsAdmin) {
                child = spawn('pkexec', [targetExe, ...parsedArgs], {
                    cwd: path.dirname(targetExe),
                    detached: false,
                    stdio: 'ignore',
                });
            } else {
                child = spawn(targetExe, parsedArgs, {
                    cwd: path.dirname(targetExe),
                    detached: false,
                    stdio: 'ignore',
                });
            }
        }
    } else if (runAsAdmin && process.platform === 'win32') {
        const escPsSingle = (s) => String(s || '').replace(/'/g, "''");
        const argListPs = parsedArgs.length > 0
            ? `-ArgumentList @(${parsedArgs.map((a) => `'${escPsSingle(a)}'`).join(',')})`
            : '';
        const psCmd = `$p = Start-Process -FilePath '${escPsSingle(targetExe)}' ${argListPs} -WorkingDirectory '${escPsSingle(path.dirname(targetExe))}' -Verb RunAs -PassThru -Wait`;
        child = spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-WindowStyle', 'Hidden', '-Command', psCmd], {
            detached: false,
            windowsHide: true,
            stdio: 'ignore',
        });
    } else {
        child = spawn(targetExe, parsedArgs, {
            cwd: path.dirname(targetExe),
            detached: false,
            windowsHide: false,
            stdio: 'ignore',
        });
    }

    const saveDelta = () => {
        const now = Date.now();
        const delta = Math.max(0, Math.floor((now - lastTick) / 1000));
        lastTick = now;
        if (delta > 0) {
            const cur = readPlaytimeMap();
            const entry = cur[key] || { seconds: 0 };
            entry.seconds = (Number(entry.seconds) || 0) + delta;
            entry.lastPlayedAt = new Date().toISOString();
            cur[key] = entry;
            writePlaytimeMap(cur);
            emitPlaytimeUpdate();
        }
    };

    const tickTimer = setInterval(saveDelta, 30000);
    let folderWatchTimer = null;
    let sessionEnded = false;
    runningGames.set(key, {
        child,
        pid: child.pid,
        title: map[key].title,
        startedAt: Date.now(),
        watchFolder: gamePath || path.dirname(targetExe),
    });
    emitRunningGames();

    const endSession = () => {
        if (sessionEnded) return;
        sessionEnded = true;
        clearInterval(tickTimer);
        if (folderWatchTimer) {
            clearInterval(folderWatchTimer);
            folderWatchTimer = null;
        }
        runningGames.delete(key);
        emitRunningGames();
        saveDelta();
        if (discordRpcEnabled && runningGames.size === 0) {
            try { discordRPC.setIdleActivity(); } catch {}
        }
    };

    const watchFolder = gamePath || path.dirname(targetExe);
    child.on('close', () => {
        if (!watchFolder) {
            endSession();
            return;
        }
        setTimeout(async () => {
            if (sessionEnded || !runningGames.has(key)) {
                endSession();
                return;
            }
            const stillRunning = await isAnyProcessRunningInFolder(watchFolder);
            if (!stillRunning) {
                endSession();
                return;
            }
            folderWatchTimer = setInterval(async () => {
                if (sessionEnded || !runningGames.has(key)) {
                    endSession();
                    return;
                }
                const alive = await isAnyProcessRunningInFolder(watchFolder);
                if (!alive) endSession();
            }, 10000);
        }, 1500);
    });
    child.on('error', () => {
        endSession();
    });

    return { ok: true, exePath: targetExe };
}

function removeShortcutsForGame(gamePath) {
    try {
        const resolved = path.resolve(gamePath || '').toLowerCase();
        const titles = new Set();
        if (gamePath) titles.add(path.basename(gamePath));
        const map = readPlaytimeMap();
        let changed = false;
        for (const [k, v] of Object.entries(map)) {
            if (v && v.gamePath && path.resolve(v.gamePath).toLowerCase() === resolved) {
                if (v.title) titles.add(v.title);
                if (v.hasShortcut) {
                    v.hasShortcut = false;
                    changed = true;
                }
            }
        }
        if (changed) writePlaytimeMap(map);

        const desktopDir = app.getPath('desktop');
        if (process.platform !== 'win32') {
            const appsDir = path.join(os.homedir(), '.local', 'share', 'applications');
            for (const rawTitle of titles) {
                const safeTitle = String(rawTitle || '').replace(/[<>:"/\\|?*]/g, '').trim();
                const slug = normalizePlayKey(rawTitle).replace(/[^a-z0-9_-]/g, '-');
                for (const p of [
                    safeTitle ? path.join(desktopDir, `${safeTitle}.desktop`) : '',
                    slug ? path.join(appsDir, `sroff-crack-${slug}.desktop`) : '',
                ]) {
                    if (p) {
                        try { if (fs.existsSync(p)) fs.unlinkSync(p); } catch {}
                    }
                }
            }
            return;
        }
        const startMenuDir = path.join(app.getPath('appData'), 'Microsoft', 'Windows', 'Start Menu', 'Programs', 'sroff-crack');
        for (const rawTitle of titles) {
            const safeTitle = String(rawTitle || '').replace(/[<>:"/\\|?*]/g, '').trim();
            if (!safeTitle) continue;
            for (const dir of [desktopDir, startMenuDir]) {
                for (const ext of ['.url', '.lnk']) {
                    const p = path.join(dir, `${safeTitle}${ext}`);
                    try { if (fs.existsSync(p)) fs.unlinkSync(p); } catch {}
                }
            }
        }
    } catch {}
}

function createShortcutsForGame({ gameTitle, gamePath, exePath }) {
    const title = String(gameTitle || path.basename(gamePath || 'Game')).trim();
    const safeTitle = title.replace(/[<>:"/\\|?*]/g, '').trim() || 'Game';
    const key = normalizePlayKey(title);
    const resolvedExe = exePath || _loadExeMappings()[gamePath] || findFirstGameExecutable(gamePath) || '';

    const map = readPlaytimeMap();
    map[key] = {
        ...(map[key] || { seconds: 0 }),
        title,
        gamePath: gamePath || map[key]?.gamePath || '',
        exePath: resolvedExe || map[key]?.exePath || '',
        hasShortcut: true,
    };
    writePlaytimeMap(map);

    const iconFile = resolvedExe && /\.exe$/i.test(resolvedExe) && fs.existsSync(resolvedExe)
        ? resolvedExe
        : path.join(__dirname, '..', 'assets', 'frostapp.ico');
    const urlContent = [
        '[InternetShortcut]',
        `URL=sroffcrack://launch/${encodeURIComponent(key)}`,
        `IconFile=${iconFile}`,
        'IconIndex=0',
        '',
    ].join('\r\n');

    const created = [];
    if (process.platform !== 'win32') {
        const iconPng = path.join(__dirname, '..', 'assets', 'frostapp.png');
        const desktopEntry = [
            '[Desktop Entry]',
            'Type=Application',
            `Name=${safeTitle}`,
            `Exec=xdg-open sroffcrack://launch/${encodeURIComponent(key)}`,
            `Icon=${fs.existsSync(iconPng) ? iconPng : 'applications-games'}`,
            'Terminal=false',
            'Categories=Game;',
            '',
        ].join('\n');
        try {
            const desktopDir = app.getPath('desktop');
            const desktopFile = path.join(desktopDir, `${safeTitle}.desktop`);
            fs.writeFileSync(desktopFile, desktopEntry, { encoding: 'utf8', mode: 0o755 });
            try { fs.chmodSync(desktopFile, 0o755); } catch {}
            created.push(desktopFile);
        } catch {}
        try {
            const appsDir = path.join(os.homedir(), '.local', 'share', 'applications');
            fs.mkdirSync(appsDir, { recursive: true });
            const slug = key.replace(/[^a-z0-9_-]/g, '-');
            const appFile = path.join(appsDir, `sroff-crack-${slug}.desktop`);
            fs.writeFileSync(appFile, desktopEntry, { encoding: 'utf8', mode: 0o755 });
            try { fs.chmodSync(appFile, 0o755); } catch {}
            created.push(appFile);
        } catch {}
        return { ok: created.length > 0, paths: created };
    }

    try {
        const desktopDir = app.getPath('desktop');
        const desktopFile = path.join(desktopDir, `${safeTitle}.url`);
        fs.writeFileSync(desktopFile, urlContent, 'utf8');
        created.push(desktopFile);
    } catch {}

    try {
        if (process.platform !== 'win32') {
            const appsDir = path.join(os.homedir(), '.local', 'share', 'applications');
            for (const rawTitle of titles) {
                const safeTitle = String(rawTitle || '').replace(/[<>:"/\\|?*]/g, '').trim();
                const slug = normalizePlayKey(rawTitle).replace(/[^a-z0-9_-]/g, '-');
                for (const p of [
                    safeTitle ? path.join(desktopDir, `${safeTitle}.desktop`) : '',
                    slug ? path.join(appsDir, `sroff-crack-${slug}.desktop`) : '',
                ]) {
                    if (p) {
                        try { if (fs.existsSync(p)) fs.unlinkSync(p); } catch {}
                    }
                }
            }
            return;
        }
        const startMenuDir = path.join(app.getPath('appData'), 'Microsoft', 'Windows', 'Start Menu', 'Programs', 'sroff-crack');
        fs.mkdirSync(startMenuDir, { recursive: true });
        const oldLnk = path.join(startMenuDir, `${safeTitle}.lnk`);
        try { if (fs.existsSync(oldLnk)) fs.unlinkSync(oldLnk); } catch {}
        const startUrlFile = path.join(startMenuDir, `${safeTitle}.url`);
        fs.writeFileSync(startUrlFile, urlContent, 'utf8');
        created.push(startUrlFile);
    } catch {}

    return { ok: created.length > 0, paths: created };
}

let pendingProtocolGameTitle = '';

function handleProtocolUrl(rawUrl) {
    const str = String(rawUrl || '');
    const mGame = str.match(/^sroffcrack:\/\/game\/([^?#]+)/i);
    if (mGame) {
        const gameTitle = decodeURIComponent(mGame[1]).replace(/\/+$/, '').trim();
        if (!gameTitle) return;
        launchHiddenMode = false;
        const win = mainAppWindow && !mainAppWindow.isDestroyed() ? mainAppWindow : mainWindow;
        if (win) {
            if (win.isMinimized()) win.restore();
            win.show();
            win.focus();
        }
        if (mainAppWindow && !mainAppWindow.isDestroyed() && !mainAppWindow.webContents.isLoading()) {
            mainAppWindow.webContents.send('open-game-protocol', gameTitle);
        } else {
            pendingProtocolGameTitle = gameTitle;
        }
        return;
    }
    const m = str.match(/^sroffcrack:\/\/launch\/([^/?#]+)/i);
    if (!m) return;
    const key = normalizePlayKey(decodeURIComponent(m[1]));
    const map = readPlaytimeMap();
    const entry = map[key];
    if (entry) {
        launchAndTrackGame({ exePath: entry.exePath, gamePath: entry.gamePath, gameTitle: entry.title });
    }
}

ipcMain.handle('consume-pending-game-protocol', async () => {
    const t = pendingProtocolGameTitle;
    pendingProtocolGameTitle = '';
    return t;
});

ipcMain.handle('playtime-get-all', async () => ({
    ok: true,
    data: readPlaytimeMap(),
}));

ipcMain.handle('playtime-set-account', async (_event, accountId) => {
    currentAccountKey = sanitizeAccountKey(accountId);
    try {
        fs.writeFileSync(getActiveAccountFile(), JSON.stringify({ accountKey: currentAccountKey }), 'utf8');
    } catch {}
    const data = readPlaytimeMap(currentAccountKey);
    emitPlaytimeUpdate();
    return { ok: true, accountKey: currentAccountKey, data };
});

ipcMain.handle('list-processes-in-folder', async (_event, gamePath) => {
    const processes = await listProcessesInFolder(gamePath);
    return { ok: true, processes };
});

ipcMain.handle('kill-processes-in-folder', async (_event, gamePath) => {
    const res = await killProcessesInFolder(gamePath);
    return res;
});

function isAllowedGameDeletePath(targetPath) {
    try {
        const resolved = path.resolve(targetPath);
        const roots = getSroffGamesRoots();
        if (process.platform === 'win32') {
            for (let code = 65; code <= 90; code += 1) {
                roots.push(path.join(`${String.fromCharCode(code)}:\\`, 'sroff-crack-game'));
            }
        } else {
            roots.push(path.join(os.homedir(), 'sroff-crack-game'));
        }
        roots.push(path.join(os.homedir(), '.FrostApp', 'Games'));
        return roots.some((root) => {
            const rr = path.resolve(root);
            return resolved !== rr && resolved.toLowerCase().startsWith(rr.toLowerCase() + path.sep);
        });
    } catch {
        return false;
    }
}

function runHiddenCmd(cmd, args) {
    return new Promise((resolve) => {
        const p = spawn(cmd, args, { windowsHide: true });
        p.on('close', (code) => resolve(code === 0));
        p.on('error', () => resolve(false));
    });
}

ipcMain.removeHandler('uninstall-local-game');
ipcMain.handle('uninstall-local-game', async (_event, targetPath) => {
    try {
        if (!targetPath || typeof targetPath !== 'string') return { ok: false, error: 'Chemin invalide' };
        const resolved = path.resolve(targetPath);
        if (!isAllowedGameDeletePath(resolved)) return { ok: false, error: 'Chemin non autorisé' };
        if (!fs.existsSync(resolved)) {
            removeShortcutsForGame(resolved);
            return { ok: true };
        }

        try {
            fs.rmSync(resolved, { recursive: true, force: true, maxRetries: 3, retryDelay: 200 });
            if (!fs.existsSync(resolved)) {
                removeShortcutsForGame(resolved);
                return { ok: true };
            }
        } catch {}

        if (process.platform === 'win32') {
            const escPs = resolved.replace(/'/g, "''");
            await runHiddenCmd('attrib.exe', ['-R', '-S', '-H', `${resolved}\\*.*`, '/S', '/D']);
            await runHiddenCmd('powershell.exe', [
                '-NoProfile', '-ExecutionPolicy', 'Bypass', '-WindowStyle', 'Hidden',
                '-Command', `Remove-Item -LiteralPath '${escPs}' -Recurse -Force -ErrorAction SilentlyContinue`,
            ]);
            if (!fs.existsSync(resolved)) {
                removeShortcutsForGame(resolved);
                return { ok: true };
            }

            // Fallback UAC elevation for protected folders (e.g. C:\sroff-crack-game\...)
            const elevCmd = `Start-Process powershell.exe -ArgumentList '-NoProfile','-ExecutionPolicy','Bypass','-WindowStyle','Hidden','-Command',"Remove-Item -LiteralPath '${escPs}' -Recurse -Force -ErrorAction SilentlyContinue" -Verb RunAs -Wait`;
            await runHiddenCmd('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-WindowStyle', 'Hidden', '-Command', elevCmd]);
            if (!fs.existsSync(resolved)) {
                removeShortcutsForGame(resolved);
                return { ok: true };
            }
        }

        return { ok: false, error: `Permission refusée ou fichier verrouillé : ${resolved}` };
    } catch (e) {
        return { ok: false, error: String(e?.message || e) };
    }
});

ipcMain.handle('get-launch-options', async (_event, gamePath) => {
    const map = readLaunchOptionsMap();
    const entry = (gamePath && map[gamePath]) ? map[gamePath] : {};
    return {
        ok: true,
        args: String(entry.args || ''),
        runAsAdmin: Boolean(entry.runAsAdmin),
    };
});

ipcMain.handle('save-launch-options', async (_event, payload) => {
    const gamePath = String(payload?.gamePath || '').trim();
    if (!gamePath) return { ok: false, error: 'Chemin du jeu manquant.' };
    const map = readLaunchOptionsMap();
    const args = String(payload?.opts?.args || '').trim();
    const runAsAdmin = Boolean(payload?.opts?.runAsAdmin);
    if (!args && !runAsAdmin) {
        delete map[gamePath];
    } else {
        map[gamePath] = { args, runAsAdmin };
    }
    const ok = writeLaunchOptionsMap(map);
    return ok ? { ok: true } : { ok: false, error: 'Impossible de sauvegarder.' };
});

ipcMain.handle('playtime-launch-game', async (_event, payload) => {
    return launchAndTrackGame(payload || {});
});

ipcMain.handle('playtime-get-running', async () => ({
    ok: true,
    running: Array.from(runningGames.keys()),
    sessions: Array.from(runningGames.entries()).map(([k, v]) => ({
        key: k,
        title: v.title,
        startedAt: v.startedAt || Date.now(),
    })),
}));

ipcMain.handle('playtime-merge-remote', async (_event, remoteMap) => {
    if (!remoteMap || typeof remoteMap !== 'object') return { ok: true, data: readPlaytimeMap() };
    const localMap = readPlaytimeMap();
    for (const [rawKey, remote] of Object.entries(remoteMap)) {
        if (!remote || typeof remote !== 'object') continue;
        const key = normalizePlayKey(rawKey);
        if (!key) continue;
        const loc = localMap[key] || { seconds: 0 };
        const locSec = Number(loc.seconds) || 0;
        const remSec = Number(remote.seconds) || 0;
        const locTs = Date.parse(loc.lastPlayedAt || '') || 0;
        const remTs = Date.parse(remote.lastPlayedAt || '') || 0;
        localMap[key] = {
            ...loc,
            title: loc.title || remote.title || rawKey,
            seconds: Math.max(locSec, remSec),
            lastPlayedAt: remTs > locTs ? remote.lastPlayedAt : (loc.lastPlayedAt || remote.lastPlayedAt || null),
        };
    }
    writePlaytimeMap(localMap);
    emitPlaytimeUpdate();
    return { ok: true, data: localMap };
});

ipcMain.handle('playtime-stop-game', async (_event, gameTitle) => {
    const key = normalizePlayKey(gameTitle);
    const active = runningGames.get(key);
    if (!active) return { ok: false };
    try {
        if (process.platform === 'win32' && active.pid) {
            spawn('taskkill', ['/pid', String(active.pid), '/T', '/F'], { windowsHide: true });
        } else {
            active.child?.kill('SIGKILL');
            if (active.watchFolder) {
                await killProcessesInFolder(active.watchFolder);
            }
        }
    } catch {}
    return { ok: true };
});

ipcMain.handle('create-game-shortcuts', async (_event, payload) => {
    return createShortcutsForGame(payload || {});
});

const REDIST_DIR_NAMES = new Set(['_commonredist', '_redist', 'redist', 'redistributables']);

ipcMain.handle('find-redist-installers', async (_event, gamePath) => {
    if (!gamePath || !fs.existsSync(gamePath)) return { ok: true, installers: [] };
    const redistRoots = [];
    try {
        for (const ent of fs.readdirSync(gamePath, { withFileTypes: true })) {
            if (!ent.isDirectory()) continue;
            const full = path.join(gamePath, ent.name);
            if (REDIST_DIR_NAMES.has(ent.name.toLowerCase())) {
                redistRoots.push(full);
            } else {
                try {
                    for (const sub of fs.readdirSync(full, { withFileTypes: true })) {
                        if (sub.isDirectory() && REDIST_DIR_NAMES.has(sub.name.toLowerCase())) {
                            redistRoots.push(path.join(full, sub.name));
                        }
                    }
                } catch {}
            }
        }
    } catch {}

    const installers = [];
    const seen = new Set();
    const walkRedist = (dir, depth) => {
        if (depth > 3) return;
        let entries = [];
        try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
        for (const ent of entries) {
            const full = path.join(dir, ent.name);
            if (ent.isDirectory()) {
                walkRedist(full, depth + 1);
            } else if (ent.isFile() && /\.(exe|msi)$/i.test(ent.name) && !seen.has(full)) {
                seen.add(full);
                installers.push({ name: ent.name, path: full });
            }
        }
    };
    for (const r of redistRoots) walkRedist(r, 0);
    return { ok: true, installers };
});

ipcMain.handle('run-redist-installer', async (_event, installerPath) => {
    if (!installerPath || !fs.existsSync(installerPath)) {
        return { ok: false, error: 'Installateur introuvable.' };
    }
    if (process.platform !== 'win32') {
        const runner = resolveLinuxWindowsRunner();
        if (!runner) {
            return { ok: false, error: 'Wine ou Proton (umu-run) est requis pour lancer cet installeur sous Linux.' };
        }
        try {
            const p = spawn(runner, [installerPath], { cwd: path.dirname(installerPath), detached: true, stdio: 'ignore' });
            p.unref();
            return { ok: true };
        } catch (err) {
            return { ok: false, error: err?.message || 'Erreur lancement Wine' };
        }
    }
    const err = await shell.openPath(installerPath);
    if (err) return { ok: false, error: err };
    return { ok: true };
});

if (process.platform !== 'win32') {
    ipcMain.removeHandler('scan-frost-library');
    ipcMain.handle('scan-frost-library', async () => {
        const games = [];
        const seen = new Set();
        for (const root of getSroffGamesRoots()) {
            let entries = [];
            try { entries = fs.readdirSync(root, { withFileTypes: true }); } catch { continue; }
            for (const ent of entries) {
                if (!ent.isDirectory()) continue;
                const fullPath = path.join(root, ent.name);
                if (seen.has(fullPath)) continue;
                seen.add(fullPath);
                games.push({
                    title: ent.name,
                    path: fullPath,
                    folderName: ent.name,
                });
            }
        }
        return { ok: true, games };
    });

    ipcMain.removeHandler('find-executables');
    ipcMain.handle('find-executables', async (_event, gamePath) => {
        if (!gamePath || !fs.existsSync(gamePath)) return { ok: true, executables: [] };
        const found = [];
        const skipDirs = new Set(['_commonredist', '_redist', 'redist', 'redistributables', '__pycache__', 'directx']);
        const skipFiles = new Set(['unins000.exe', 'unitycrashhandler64.exe', 'unitycrashhandler32.exe', 'crashpad_handler.exe']);
        const queue = [{ dir: gamePath, depth: 0 }];
        while (queue.length > 0) {
            const { dir, depth } = queue.shift();
            if (depth > 4) continue;
            let entries = [];
            try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { continue; }
            for (const ent of entries) {
                const full = path.join(dir, ent.name);
                if (ent.isFile()) {
                    const low = ent.name.toLowerCase();
                    if (skipFiles.has(low) || /^unins\d*\.exe$/i.test(low) || /redist|dxsetup|vcredist/i.test(low)) continue;
                    if (low.endsWith('.x86_64') || low.endsWith('.x86') || low.endsWith('.sh') || low.endsWith('.exe')) {
                        found.push(full);
                    }
                } else if (ent.isDirectory() && !skipDirs.has(ent.name.toLowerCase())) {
                    queue.push({ dir: full, depth: depth + 1 });
                }
            }
        }
        return { ok: true, executables: found };
    });

    ipcMain.removeHandler('launch-executable');
    ipcMain.handle('launch-executable', async (_event, exePath) => {
        return launchAndTrackGame({ exePath, gamePath: path.dirname(String(exePath || '')), gameTitle: path.basename(path.dirname(String(exePath || ''))) });
    });

    ipcMain.removeHandler('pick-executable');
    ipcMain.handle('pick-executable', async (_event, gamePath) => {
        const { dialog } = require('electron');
        const win = mainAppWindow && !mainAppWindow.isDestroyed() ? mainAppWindow : null;
        const res = await dialog.showOpenDialog(win, {
            title: 'Choisir l\'exécutable du jeu',
            defaultPath: gamePath && fs.existsSync(gamePath) ? gamePath : os.homedir(),
            properties: ['openFile'],
            filters: [
                { name: 'Exécutables (Linux / Wine)', extensions: ['exe', 'x86_64', 'x86', 'sh', 'AppImage'] },
                { name: 'Tous les fichiers', extensions: ['*'] },
            ],
        });
        if (res.canceled || !res.filePaths?.[0]) return { ok: false };
        return { ok: true, path: res.filePaths[0] };
    });

    ipcMain.removeHandler('open-folder');
    ipcMain.handle('open-folder', async (_event, folderPath) => {
        if (!folderPath || !fs.existsSync(folderPath)) return { ok: false, error: 'Dossier introuvable' };
        const err = await shell.openPath(folderPath);
        if (err) return { ok: false, error: err };
        return { ok: true };
    });
}

ipcMain.handle('discord-rpc-set-enabled', async (_event, enabled) => {
    discordRpcEnabled = Boolean(enabled);
    try {
        if (!discordRpcEnabled) {
            discordRPC.disconnect();
            discordInitialized = false;
        } else if (!discordInitialized) {
            discordInitialized = true;
            discordRPC.connect().catch(() => {});
        }
    } catch {}
    return { ok: true, enabled: discordRpcEnabled };
});

async function computeDirSizeBytes(dirPath) {
    let total = 0;
    const stack = [dirPath];
    while (stack.length > 0) {
        const cur = stack.pop();
        let entries = [];
        try {
            entries = await fs.promises.readdir(cur, { withFileTypes: true });
        } catch {
            continue;
        }
        for (const ent of entries) {
            const full = path.join(cur, ent.name);
            if (ent.isDirectory()) {
                stack.push(full);
            } else if (ent.isFile()) {
                try {
                    const st = await fs.promises.stat(full);
                    total += st.size;
                } catch {}
            }
        }
    }
    return total;
}

ipcMain.handle('get-folder-size', async (_event, folderPath) => {
    try {
        if (!folderPath || !fs.existsSync(folderPath)) return { ok: false, bytes: 0 };
        const bytes = await computeDirSizeBytes(folderPath);
        return { ok: true, bytes };
    } catch {
        return { ok: false, bytes: 0 };
    }
});

ipcMain.handle('discord-rpc-get-user', async () => {
    try {
        const user = await discordRPC.getConnectedUser();
        return { ok: Boolean(user), user };
    } catch {
        return { ok: false, user: null };
    }
});

// ==================== POWER ACTIONS (AFTER DOWNLOAD) ====================
ipcMain.handle('system-power-action', async (_event, action) => {
    try {
        if (process.platform !== 'win32') {
            if (action === 'shutdown') {
                spawn('systemctl', ['poweroff'], { detached: true, stdio: 'ignore' }).unref();
                return { ok: true, action };
            }
            if (action === 'sleep') {
                spawn('systemctl', ['suspend'], { detached: true, stdio: 'ignore' }).unref();
                return { ok: true, action };
            }
            return { ok: false, error: 'Action inconnue.' };
        }
        if (action === 'shutdown') {
            spawn('shutdown', ['/s', '/t', '10', '/c', 'sroff-crack : téléchargements terminés'], {
                detached: true,
                windowsHide: true,
                stdio: 'ignore',
            }).unref();
            return { ok: true, action };
        }
        if (action === 'sleep') {
            spawn('rundll32.exe', ['powrprof.dll,SetSuspendState', '0,1,0'], {
                detached: true,
                windowsHide: true,
                stdio: 'ignore',
            }).unref();
            return { ok: true, action };
        }
        return { ok: false, error: 'Action inconnue.' };
    } catch (err) {
        return { ok: false, error: err?.message || 'Erreur système.' };
    }
});

// Override close-app to minimize to tray instead of quitting
ipcMain.removeHandler('close-app');
ipcMain.handle('close-app', async () => {
    if (mainAppWindow && !mainAppWindow.isDestroyed()) {
        mainAppWindow.hide();
        return { ok: true, minimizedToTray: true };
    }
    if (!isQuitting) {
        app.quit();
    }
    return { ok: true };
});

// ==================== STEAM-STYLE FLOATING FRIEND GAME TOAST ====================
const activeFriendToasts = [];

function escapeToastHtml(str) {
    return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function repositionFriendToasts() {
    try {
        const { screen } = require('electron');
        const wa = screen.getPrimaryDisplay().workArea;
        const winWidth = 296;
        const winHeight = 66;
        const gap = 8;
        for (let i = 0; i < activeFriendToasts.length; i += 1) {
            const win = activeFriendToasts[i];
            if (!win || win.isDestroyed()) continue;
            const x = Math.round(wa.x + wa.width - winWidth - 16);
            const y = Math.round(wa.y + wa.height - winHeight - 16 - i * (winHeight + gap));
            win.setPosition(x, y);
        }
    } catch {}
}

function closeFriendToastWin(win) {
    const idx = activeFriendToasts.indexOf(win);
    if (idx !== -1) activeFriendToasts.splice(idx, 1);
    try {
        if (win && !win.isDestroyed()) win.close();
    } catch {}
    repositionFriendToasts();
}

ipcMain.on('friend-toast-clicked', (event, gameTitle) => {
    try {
        const senderWin = BrowserWindow.fromWebContents(event.sender);
        if (senderWin) closeFriendToastWin(senderWin);
        if (mainAppWindow && !mainAppWindow.isDestroyed()) {
            if (mainAppWindow.isMinimized()) mainAppWindow.restore();
            mainAppWindow.show();
            mainAppWindow.focus();
            if (gameTitle) {
                mainAppWindow.webContents.send('friend-toast-open-game', String(gameTitle));
            }
        }
    } catch {}
});

ipcMain.handle('show-chat-notification', async (_event, payload) => {
    try {
        const senderName = String(payload?.senderName || 'Ami').slice(0, 40);
        const text = String(payload?.text || '').slice(0, 140);
        const friendAuthorId = String(payload?.friendAuthorId || '');
        if (!text) return { ok: false };

        if (runningGames.size > 0) {
            const { screen } = require('electron');
            const display = screen.getPrimaryDisplay();
            const work = display.workArea || display.bounds;
            const width = 340;
            const height = 82;
            const x = Math.round(work.x + work.width - width - 16);
            const y = Math.round(work.y + work.height - height - 16);

            const esc = (s) => String(s || '')
                .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

            const toastWin = new BrowserWindow({
                width,
                height,
                x,
                y,
                frame: false,
                transparent: true,
                resizable: false,
                movable: false,
                minimizable: false,
                maximizable: false,
                skipTaskbar: true,
                alwaysOnTop: true,
                focusable: false,
                hasShadow: false,
                show: false,
                webPreferences: {
                    contextIsolation: true,
                    nodeIntegration: false,
                },
            });
            toastWin.setAlwaysOnTop(true, 'screen-saver');
            toastWin.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
            toastWin.setIgnoreMouseEvents(true);

            const html = `<!doctype html><html><head><meta charset="utf-8"><style>
                *{box-sizing:border-box;margin:0;padding:0;font-family:'Segoe UI',system-ui,sans-serif;}
                body{background:transparent;overflow:hidden;padding:4px;}
                .card{height:74px;display:flex;align-items:center;gap:12px;padding:10px 14px;border-radius:12px;background:rgba(15,19,28,0.95);border:1px solid rgba(88,101,242,0.55);box-shadow:0 10px 28px rgba(0,0,0,0.65);color:#f2f5fc;animation:in .24s ease-out;}
                @keyframes in{from{opacity:0;transform:translateX(18px);}to{opacity:1;transform:none;}}
                .badge{width:38px;height:38px;border-radius:50%;background:linear-gradient(135deg,#5865f2,#3ba55d);display:grid;place-items:center;font-weight:800;font-size:15px;color:#fff;flex-shrink:0;}
                .meta{min-width:0;flex:1;}
                .name{font-size:13px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#fff;}
                .sub{font-size:11.5px;color:#cbd5e1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px;}
                .tag{font-size:10px;color:#8ea1e1;font-weight:600;text-transform:uppercase;letter-spacing:.04em;}
            </style></head><body>
                <div class="card">
                    <div class="badge">${esc(senderName.slice(0, 1).toUpperCase())}</div>
                    <div class="meta">
                        <div class="tag">Nouveau message</div>
                        <div class="name">${esc(senderName)}</div>
                        <div class="sub">${esc(text)}</div>
                    </div>
                </div>
            </body></html>`;
            toastWin.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(html)}`);
            toastWin.once('ready-to-show', () => {
                if (!toastWin.isDestroyed()) toastWin.showInactive();
            });
            setTimeout(() => {
                try { if (!toastWin.isDestroyed()) toastWin.close(); } catch {}
            }, 5200);
            return { ok: true, mode: 'fullscreen-toast' };
        }

        const { Notification } = require('electron');
        if (!Notification.isSupported()) return { ok: false };
        const iconPath = path.join(__dirname, '..', 'assets', 'frostapp.png');
        const notif = new Notification({
            title: `Message de ${senderName}`,
            body: text,
            icon: fs.existsSync(iconPath) ? iconPath : undefined,
        });
        notif.on('click', () => {
            const win = mainAppWindow && !mainAppWindow.isDestroyed() ? mainAppWindow : mainWindow;
            if (win) {
                if (win.isMinimized()) win.restore();
                win.show();
                win.focus();
                if (friendAuthorId) {
                    win.webContents.send('friend-chat-open-from-notif', friendAuthorId);
                }
            }
        });
        notif.show();
        return { ok: true };
    } catch {
        return { ok: false };
    }
});

const nodeNet = require('net');
const nodeDgram = require('dgram');

const lanTun = {
    active: false,
    myIp: '',
    ipcServer: null,
    ipcSocket: null,
    rxBuffer: Buffer.alloc(0),
    ipToPeerId: new Map(), // '10.66.0.2' -> peerAuthorId
    sender: null,
    startingPromise: null,
};

function stopLanTun() {
    lanTun.active = false;
    lanTun.myIp = '';
    lanTun.rxBuffer = Buffer.alloc(0);
    if (lanTun.ipcSocket) {
        try { lanTun.ipcSocket.destroy(); } catch {}
        lanTun.ipcSocket = null;
    }
    if (lanTun.ipcServer) {
        try { lanTun.ipcServer.close(); } catch {}
        lanTun.ipcServer = null;
    }
    lanTun.startingPromise = null;
}

app.on('before-quit', () => {
    stopLanTun();
});

function updateLanTunPeers(peers) {
    lanTun.ipToPeerId.clear();
    for (const p of Array.isArray(peers) ? peers : []) {
        const id = String(p?.id || '').trim();
        const ip = String(p?.ip || '').trim();
        if (id && /^10\.66\.0\.\d+$/.test(ip)) {
            lanTun.ipToPeerId.set(ip, id);
        }
    }
}

function handleWinTunIpPacket(pkt) {
    if (!pkt || pkt.length < 20 || (pkt[0] >> 4) !== 4) return;
    const dstIp = `${pkt[16]}.${pkt[17]}.${pkt[18]}.${pkt[19]}`;
    const targetPeerId = lanTun.ipToPeerId.get(dstIp);
    if (targetPeerId) {
        try { lanTun.sender?.send('lan-tun-packet', { peerId: targetPeerId, packet: pkt }); } catch {}
        return;
    }
    // Broadcast / Multicast (10.66.0.255, 255.255.255.255, 224.0.0.0/4) -> all peers
    if (dstIp === '10.66.0.255' || dstIp === '255.255.255.255' || (pkt[16] >= 224 && pkt[16] <= 239)) {
        try { lanTun.sender?.send('lan-tun-packet', { peerId: '*', packet: pkt }); } catch {}
    }
}

ipcMain.handle('lan-tun-stop', async () => {
    stopLanTun();
    return { ok: true };
});

ipcMain.handle('lan-tun-update-peers', async (_event, peers) => {
    updateLanTunPeers(peers);
    return { ok: true };
});

ipcMain.handle('lan-tun-start', async (event, { myIp, peers }) => {
    const cleanIp = String(myIp || '').trim();
    if (!/^10\.66\.0\.\d+$/.test(cleanIp)) {
        return { ok: false, error: 'IP virtuelle invalide.' };
    }
    lanTun.sender = event.sender;
    updateLanTunPeers(peers);

    if (lanTun.active && lanTun.myIp === cleanIp && lanTun.ipcSocket && !lanTun.ipcSocket.destroyed) {
        return { ok: true, myIp: cleanIp, alreadyRunning: true };
    }
    if (lanTun.startingPromise) {
        return lanTun.startingPromise;
    }

    const isWin = process.platform === 'win32';
    const helperBin = path.resolve(__dirname, '..', 'lan-tun', 'tun-helper.bin');
    const wintunDllSrc = path.resolve(__dirname, '..', 'lan-tun', 'wintun.dll');
    const linuxHelperPy = path.resolve(__dirname, '..', 'lan-tun', 'linux-tun-helper.py');
    if (isWin && (!fs.existsSync(helperBin) || !fs.existsSync(wintunDllSrc))) {
        return { ok: false, error: 'Fichiers WinTun introuvables (lan-tun/tun-helper.bin).' };
    }
    if (!isWin && !fs.existsSync(linuxHelperPy)) {
        return { ok: false, error: 'Script TUN Linux introuvable (lan-tun/linux-tun-helper.py).' };
    }
    const tunWorkDir = path.join(os.tmpdir(), 'sroff-lan-tun');
    const helperExe = path.join(tunWorkDir, 'tun-helper.exe');
    const wintunDllDst = path.join(tunWorkDir, 'wintun.dll');
    const linuxHelperDst = path.join(tunWorkDir, 'linux-tun-helper.py');
    if (isWin) {
        try {
            fs.mkdirSync(tunWorkDir, { recursive: true });
            const syncFile = (src, dst) => {
                const sStat = fs.statSync(src);
                const dStat = fs.existsSync(dst) ? fs.statSync(dst) : null;
                if (!dStat || dStat.size !== sStat.size) {
                    fs.copyFileSync(src, dst);
                }
            };
            syncFile(helperBin, helperExe);
            syncFile(wintunDllSrc, wintunDllDst);
        } catch (err) {
            return { ok: false, error: err?.message || 'Impossible de préparer tun-helper.exe.' };
        }
    } else {
        try {
            fs.mkdirSync(tunWorkDir, { recursive: true, mode: 0o755 });
            try { fs.chmodSync(tunWorkDir, 0o755); } catch {}
            fs.copyFileSync(linuxHelperPy, linuxHelperDst);
            fs.chmodSync(linuxHelperDst, 0o755);
        } catch (err) {
            return { ok: false, error: err?.message || 'Impossible de préparer linux-tun-helper.py.' };
        }
    }

    stopLanTun();
    lanTun.myIp = cleanIp;
    lanTun.sender = event.sender;
    updateLanTunPeers(peers);

    lanTun.startingPromise = new Promise((resolve) => {
        let settled = false;
        const finish = (res) => {
            if (settled) return;
            settled = true;
            lanTun.startingPromise = null;
            resolve(res);
        };

        const srv = nodeNet.createServer((sock) => {
            if (lanTun.ipcSocket && lanTun.ipcSocket !== sock) {
                try { lanTun.ipcSocket.destroy(); } catch {}
            }
            lanTun.ipcSocket = sock;
            lanTun.active = true;
            lanTun.rxBuffer = Buffer.alloc(0);
            sock.setNoDelay(true);

            sock.on('data', (chunk) => {
                lanTun.rxBuffer = Buffer.concat([lanTun.rxBuffer, chunk]);
                while (lanTun.rxBuffer.length >= 4) {
                    const pktLen = lanTun.rxBuffer.readUInt32LE(0);
                    if (pktLen === 0 || pktLen > 65535) {
                        stopLanTun();
                        return;
                    }
                    if (lanTun.rxBuffer.length < 4 + pktLen) break;
                    const pkt = lanTun.rxBuffer.subarray(4, 4 + pktLen);
                    lanTun.rxBuffer = lanTun.rxBuffer.subarray(4 + pktLen);
                    handleWinTunIpPacket(Buffer.from(pkt));
                }
            });

            sock.on('close', () => {
                if (lanTun.ipcSocket === sock) {
                    lanTun.ipcSocket = null;
                    lanTun.active = false;
                    try { lanTun.sender?.send('lan-tun-status', { active: false }); } catch {}
                }
            });
            sock.on('error', () => {});

            try { lanTun.sender?.send('lan-tun-status', { active: true, myIp: cleanIp }); } catch {}
            finish({ ok: true, myIp: cleanIp });
        });

        srv.on('error', (err) => {
            stopLanTun();
            finish({ ok: false, error: err?.message || 'Erreur serveur IPC WinTun.' });
        });

        srv.listen(0, '127.0.0.1', () => {
            lanTun.ipcServer = srv;
            const addr = srv.address();
            const ipcPort = addr && typeof addr === 'object' ? addr.port : 0;
            if (!ipcPort) {
                stopLanTun();
                finish({ ok: false, error: 'Port IPC introuvable.' });
                return;
            }

            if (isWin) {
                const psCmd = `Start-Process -FilePath '${helperExe.replace(/'/g, "''")}' -ArgumentList '--ip','${cleanIp}','--ipc-port','${ipcPort}' -Verb RunAs -WindowStyle Hidden`;
                const ps = spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', psCmd], {
                    windowsHide: true,
                    stdio: 'ignore',
                });
                ps.on('exit', (code) => {
                    if (code !== 0 && !lanTun.active) {
                        stopLanTun();
                        finish({ ok: false, error: 'Élévation Administrateur (UAC) refusée ou annulée.' });
                    }
                });
            } else {
                const isRoot = typeof process.getuid === 'function' && process.getuid() === 0;
                const optHelper = '/opt/sroff-crack/linux-tun-helper.py';
                const trySudoNoPass = !isRoot && fs.existsSync(optHelper);

                const spawnLinuxHelper = (cmd, args, onFail) => {
                    const helperProc = spawn(cmd, args, { stdio: ['ignore', 'ignore', 'pipe'] });
                    let helperErr = '';
                    helperProc.stderr?.on('data', (d) => { helperErr += d.toString(); });
                    helperProc.on('error', () => {
                        if (!lanTun.active) onFail('Commande introuvable: ' + cmd);
                    });
                    helperProc.on('exit', (code) => {
                        if (code !== 0 && !lanTun.active) {
                            onFail(helperErr.trim().split(/\r?\n/).pop() || `Code ${code}`);
                        }
                    });
                };

                const runPkexecOrZenity = () => {
                    spawnLinuxHelper('pkexec', ['python3', linuxHelperDst, '--ip', cleanIp, '--ipc-port', String(ipcPort)], (pkErr) => {
                        if (/authority|Not authorized|dismissed|introuvable/i.test(pkErr)) {
                            const zen = spawn('zenity', ['--password', '--title=sroff-crack LAN'], { stdio: ['ignore', 'pipe', 'ignore'] });
                            let pw = '';
                            zen.stdout?.on('data', (d) => { pw += d.toString(); });
                            zen.on('error', () => {
                                if (!lanTun.active) {
                                    stopLanTun();
                                    finish({ ok: false, error: `Polkit indisponible (${pkErr}). Lance l'installateur install-linux.sh pour configurer le LAN sans mot de passe.` });
                                }
                            });
                            zen.on('exit', (zCode) => {
                                if (zCode !== 0 || !pw.trim()) {
                                    if (!lanTun.active) {
                                        stopLanTun();
                                        finish({ ok: false, error: 'Autorisation administrateur annulée.' });
                                    }
                                    return;
                                }
                                const sudoProc = spawn('sudo', ['-S', 'python3', linuxHelperDst, '--ip', cleanIp, '--ipc-port', String(ipcPort)], { stdio: ['pipe', 'ignore', 'pipe'] });
                                let sErr = '';
                                sudoProc.stderr?.on('data', (d) => { sErr += d.toString(); });
                                try { sudoProc.stdin.write(pw.trim() + '\n'); sudoProc.stdin.end(); } catch {}
                                sudoProc.on('exit', (sCode) => {
                                    if (sCode !== 0 && !lanTun.active) {
                                        stopLanTun();
                                        finish({ ok: false, error: sErr.trim().split(/\r?\n/).pop() || 'Mot de passe sudo incorrect ou /dev/net/tun indisponible.' });
                                    }
                                });
                            });
                        } else if (!lanTun.active) {
                            stopLanTun();
                            finish({ ok: false, error: pkErr || 'Autorisation root refusée ou /dev/net/tun indisponible.' });
                        }
                    });
                };

                if (isRoot) {
                    spawnLinuxHelper('python3', [linuxHelperDst, '--ip', cleanIp, '--ipc-port', String(ipcPort)], (errMsg) => {
                        stopLanTun();
                        finish({ ok: false, error: errMsg });
                    });
                } else if (trySudoNoPass) {
                    spawnLinuxHelper('sudo', ['-n', 'python3', optHelper, '--ip', cleanIp, '--ipc-port', String(ipcPort)], () => {
                        runPkexecOrZenity();
                    });
                } else {
                    runPkexecOrZenity();
                }
            }
            setTimeout(() => {
                if (!lanTun.active) {
                    stopLanTun();
                    finish({ ok: false, error: 'Délai dépassé pour démarrer la carte réseau virtuelle.' });
                }
            }, 30000);
        });
    });

    return lanTun.startingPromise;
});

ipcMain.on('lan-tun-send', (_event, pktBytes) => {
    if (!lanTun.active || !lanTun.ipcSocket || lanTun.ipcSocket.destroyed || !pktBytes) return;
    const buf = Buffer.isBuffer(pktBytes) ? pktBytes : Buffer.from(pktBytes);
    if (buf.length < 20 || buf.length > 65535) return;
    const frame = Buffer.allocUnsafe(4 + buf.length);
    frame.writeUInt32LE(buf.length, 0);
    buf.copy(frame, 4);
    try { lanTun.ipcSocket.write(frame); } catch {}
});

ipcMain.handle('show-friend-game-toast', async (_event, payload) => {
    try {
        const { screen } = require('electron');
        const username = String(payload?.username || 'Joueur').slice(0, 40);
        const gameTitle = String(payload?.gameTitle || '').slice(0, 120);
        if (!gameTitle) return { ok: false };
        const avatarDataUrl = typeof payload?.avatarDataUrl === 'string' ? payload.avatarDataUrl : '';
        const t = payload?.theme || {};
        const surface = String(t.surface || '#151923').replace(/[;<>{}]/g, '');
        const surface2 = String(t.surface2 || '#1e2433').replace(/[;<>{}]/g, '');
        const border = String(t.border || 'rgba(255,255,255,0.12)').replace(/[;<>{}]/g, '');
        const text = String(t.text || '#f1f5f9').replace(/[;<>{}]/g, '');
        const muted = String(t.muted || '#94a3b8').replace(/[;<>{}]/g, '');
        const radius = String(t.radius || '10px').replace(/[;<>{}]/g, '');

        while (activeFriendToasts.length >= 4) {
            closeFriendToastWin(activeFriendToasts[0]);
        }

        const wa = screen.getPrimaryDisplay().workArea;
        const winWidth = 296;
        const winHeight = 66;
        const slotIdx = activeFriendToasts.length;
        const x = Math.round(wa.x + wa.width - winWidth - 16);
        const y = Math.round(wa.y + wa.height - winHeight - 16 - slotIdx * (winHeight + 8));

        const toastWin = new BrowserWindow({
            width: winWidth,
            height: winHeight,
            x,
            y,
            frame: false,
            transparent: true,
            backgroundColor: '#00000000',
            thickFrame: false,
            roundedCorners: false,
            resizable: false,
            movable: false,
            minimizable: false,
            maximizable: false,
            skipTaskbar: true,
            focusable: false,
            alwaysOnTop: true,
            show: false,
            hasShadow: false,
            webPreferences: {
                nodeIntegration: true,
                contextIsolation: false,
            },
        });
        toastWin.setAlwaysOnTop(true, 'screen-saver');

        const initial = escapeToastHtml(username.trim().charAt(0).toUpperCase() || 'J');
        const avatarHtml = avatarDataUrl && (avatarDataUrl.startsWith('data:image/') || avatarDataUrl.startsWith('https://'))
            ? `<img class="av" src="${escapeToastHtml(avatarDataUrl)}" alt="" />`
            : `<div class="av">${initial}</div>`;

        const html = `<!doctype html><html><head><meta charset="utf-8"><style>
*{box-sizing:border-box;margin:0;padding:0;user-select:none}
html,body{width:100%;height:100%;background:transparent;overflow:hidden;font-family:"Segoe UI",system-ui,-apple-system,sans-serif}
.card{
  display:flex;align-items:center;gap:11px;
  width:100%;height:100%;padding:10px 12px;
  background:${surface};
  border:1px solid ${border};
  border-radius:${radius};
  cursor:pointer;
  transition:opacity .35s ease,transform .35s ease;
  animation:in .24s cubic-bezier(.22,1,.36,1) both;
}
.card.out{opacity:0;transform:translateY(8px)}
@keyframes in{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
.av{
  width:38px;height:38px;border-radius:6px;object-fit:cover;flex-shrink:0;
  background:${surface2};
  display:flex;align-items:center;justify-content:center;
  font-size:14px;font-weight:700;color:${text};
}
.body{min-width:0;flex:1;display:flex;flex-direction:column;gap:1px}
.name{font-size:13px;font-weight:600;color:${text};white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sub{font-size:11.5px;color:${muted};line-height:1.2}
.game{font-size:12.5px;font-weight:600;color:#5ec27a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
</style></head><body>
<div class="card" id="c">${avatarHtml}<div class="body"><div class="name">${escapeToastHtml(username)}</div><div class="sub">joue à</div><div class="game">${escapeToastHtml(gameTitle)}</div></div></div>
<script>
const { ipcRenderer } = require('electron');
document.getElementById('c').addEventListener('click', () => {
  ipcRenderer.send('friend-toast-clicked', ${JSON.stringify(gameTitle)});
});
</script></body></html>`;

        activeFriendToasts.push(toastWin);
        await toastWin.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(html)}`);
        if (!toastWin.isDestroyed()) {
            toastWin.showInactive();
            toastWin.setAlwaysOnTop(true, 'screen-saver');
            repositionFriendToasts();
            setTimeout(() => {
                try {
                    if (toastWin && !toastWin.isDestroyed()) {
                        toastWin.webContents.executeJavaScript("document.getElementById('c')?.classList.add('out')").catch(() => {});
                        setTimeout(() => closeFriendToastWin(toastWin), 360);
                    } else {
                        closeFriendToastWin(toastWin);
                    }
                } catch {}
            }, 5000);
        } else {
            closeFriendToastWin(toastWin);
        }
        return { ok: true };
    } catch (e) {
        return { ok: false, error: String(e) };
    }
});

// ==================== WINDOW STATE PERSISTENCE ====================
function getWindowStateFile() {
    return path.join(app.getPath('userData'), 'window-state.json');
}

function isRectVisibleOnAnyDisplay(bounds) {
    try {
        const { screen } = require('electron');
        const displays = screen.getAllDisplays();
        const cx = bounds.x + Math.round(bounds.width / 2);
        const cy = bounds.y + Math.round(bounds.height / 2);
        return displays.some((d) => {
            const wa = d.workArea;
            return cx >= wa.x && cx <= wa.x + wa.width && cy >= wa.y && cy <= wa.y + wa.height;
        });
    } catch {
        return true;
    }
}

function loadSavedWindowState() {
    try {
        const file = getWindowStateFile();
        if (!fs.existsSync(file)) return null;
        const parsed = JSON.parse(fs.readFileSync(file, 'utf8') || '{}');
        if (!parsed || typeof parsed !== 'object') return null;
        const width = Number(parsed.width);
        const height = Number(parsed.height);
        const x = Number(parsed.x);
        const y = Number(parsed.y);
        const hasValidSize = Number.isFinite(width) && Number.isFinite(height) && width >= 600 && height >= 500;
        const hasValidPos = Number.isFinite(x) && Number.isFinite(y);
        let bounds = null;
        if (hasValidSize && hasValidPos && isRectVisibleOnAnyDisplay({ x, y, width, height })) {
            bounds = { x: Math.round(x), y: Math.round(y), width: Math.round(width), height: Math.round(height) };
        }
        return {
            bounds,
            isMaximized: Boolean(parsed.isMaximized),
        };
    } catch {
        return null;
    }
}

function saveWindowStateFor(win) {
    if (!win || win.isDestroyed()) return;
    try {
        const prev = loadSavedWindowState();
        const isMaximized = win.isMaximized();
        let bounds = prev?.bounds || null;
        if (!isMaximized && !win.isMinimized()) {
            const b = typeof win.getNormalBounds === 'function' ? win.getNormalBounds() : win.getBounds();
            if (b && b.width >= 600 && b.height >= 500) {
                bounds = { x: b.x, y: b.y, width: b.width, height: b.height };
            }
        }
        const payload = {
            ...(bounds || {}),
            isMaximized,
        };
        fs.mkdirSync(path.dirname(getWindowStateFile()), { recursive: true });
        fs.writeFileSync(getWindowStateFile(), JSON.stringify(payload, null, 2), 'utf8');
    } catch {}
}

function setupMainAppWindowState(win) {
    if (!win || win.isDestroyed()) return;
    let initialized = false;
    let saveTimer = null;

    const scheduleSave = () => {
        if (!initialized || win.isDestroyed()) return;
        clearTimeout(saveTimer);
        saveTimer = setTimeout(() => saveWindowStateFor(win), 250);
    };

    const applySavedState = () => {
        if (initialized || win.isDestroyed()) return;
        const url = String(win.webContents?.getURL?.() || '');
        const isTarget = win === mainAppWindow || /main_app\.html/i.test(url);
        if (!isTarget) return;

        initialized = true;
        const saved = loadSavedWindowState();
        if (saved?.bounds) {
            try { win.setBounds(saved.bounds); } catch {}
        }
        if (saved?.isMaximized) {
            try { win.maximize(); } catch {}
            win.once('show', () => {
                if (!win.isDestroyed() && !win.isMaximized()) {
                    try { win.maximize(); } catch {}
                }
            });
        }

        win.on('move', scheduleSave);
        win.on('resize', scheduleSave);
        win.on('maximize', () => saveWindowStateFor(win));
        win.on('unmaximize', () => saveWindowStateFor(win));
        win.on('hide', () => saveWindowStateFor(win));
        win.on('close', () => saveWindowStateFor(win));
    };

    win.once('ready-to-show', applySavedState);
    win.webContents?.once('did-finish-load', applySavedState);
}

let launchHiddenMode = process.argv.some((a) => String(a).startsWith('sroffcrack://launch/'));

app.on('browser-window-created', (_ev, win) => {
    if (!win || win.isDestroyed()) return;
    setupMainAppWindowState(win);
    if (!launchHiddenMode) return;
    try { win.hide(); } catch {}
    win.on('ready-to-show', () => {
        if (launchHiddenMode && !win.isDestroyed()) {
            try { win.hide(); } catch {}
        }
    });
    win.on('show', () => {
        if (launchHiddenMode && !win.isDestroyed()) {
            try { win.hide(); } catch {}
        }
    });
});

function setupTrayAndProtocol() {
    try {
        if (process.platform === 'win32') {
            app.setAppUserModelId(app.isPackaged ? 'com.sroff.crack' : 'com.sroff.crack.dev');
            const startMenuGamesDir = path.join(app.getPath('appData'), 'Microsoft', 'Windows', 'Start Menu', 'Programs', 'sroff-crack');
            if (fs.existsSync(startMenuGamesDir)) {
                for (const ent of fs.readdirSync(startMenuGamesDir, { withFileTypes: true })) {
                    if (ent.isFile() && ent.name.toLowerCase().endsWith('.lnk') && ent.name.toLowerCase() !== 'sroff-crack.lnk') {
                        try { fs.unlinkSync(path.join(startMenuGamesDir, ent.name)); } catch {}
                    }
                }
            }
        }
        if (app.isPackaged) {
            app.setAsDefaultProtocolClient('sroffcrack');
            try {
                if (process.platform === 'win32') {
                    const icoPath = path.join(__dirname, '..', 'assets', 'frostapp.ico');
                    const pngPath = path.join(__dirname, '..', 'assets', 'frostapp.png');
                    const iconUri = fs.existsSync(pngPath) ? pngPath : icoPath;
                    spawn('reg.exe', [
                        'add', 'HKCU\\Software\\Classes\\AppUserModelId\\com.sroff.crack',
                        '/v', 'DisplayName', '/t', 'REG_SZ', '/d', 'sroff-crack', '/f',
                    ], { windowsHide: true, stdio: 'ignore' });
                    if (fs.existsSync(iconUri)) {
                        spawn('reg.exe', [
                            'add', 'HKCU\\Software\\Classes\\AppUserModelId\\com.sroff.crack',
                            '/v', 'IconUri', '/t', 'REG_SZ', '/d', iconUri, '/f',
                        ], { windowsHide: true, stdio: 'ignore' });
                    }
                    const smAppLnk = path.join(app.getPath('appData'), 'Microsoft', 'Windows', 'Start Menu', 'Programs', 'sroff-crack.lnk');
                    if (shell.writeShortcutLink) {
                        shell.writeShortcutLink(smAppLnk, fs.existsSync(smAppLnk) ? 'replace' : 'create', {
                            target: process.execPath,
                            icon: fs.existsSync(icoPath) ? icoPath : process.execPath,
                            iconIndex: 0,
                            appUserModelId: 'com.sroff.crack',
                        });
                    }
                } else {
                    const dataDir = path.join(os.homedir(), '.local', 'share', 'sroff-crack');
                    const iconDst = path.join(dataDir, 'icon.png');
                    const iconSrc = path.join(__dirname, '..', 'assets', 'frostapp.png');
                    try {
                        fs.mkdirSync(dataDir, { recursive: true });
                        if (fs.existsSync(iconSrc)) fs.copyFileSync(iconSrc, iconDst);
                    } catch {}
                    const execTarget = process.env.APPIMAGE || process.execPath;
                    const execFlags = process.env.APPIMAGE ? '--appimage-extract-and-run --no-sandbox %U' : '--no-sandbox %U';
                    const desktopEntry = [
                        '[Desktop Entry]',
                        'Type=Application',
                        'Name=sroff-crack',
                        'Comment=Lanceur de jeux et LAN sroff-crack',
                        `Exec=${execTarget} ${execFlags}`,
                        `Icon=${fs.existsSync(iconDst) ? iconDst : 'applications-games'}`,
                        'Terminal=false',
                        'Categories=Game;',
                        'MimeType=x-scheme-handler/sroffcrack;',
                        'StartupWMClass=sroff-crack',
                        '',
                    ].join('\n');
                    const appsDir = path.join(os.homedir(), '.local', 'share', 'applications');
                    const appShortcut = path.join(appsDir, 'sroff-crack.desktop');
                    try {
                        fs.mkdirSync(appsDir, { recursive: true });
                        fs.writeFileSync(appShortcut, desktopEntry, { encoding: 'utf8', mode: 0o755 });
                        fs.chmodSync(appShortcut, 0o755);
                    } catch {}
                    const desktopDir = app.getPath('desktop');
                    const desktopShortcut = path.join(desktopDir, 'sroff-crack.desktop');
                    if (fs.existsSync(desktopShortcut)) {
                        try {
                            fs.writeFileSync(desktopShortcut, desktopEntry, { encoding: 'utf8', mode: 0o755 });
                            fs.chmodSync(desktopShortcut, 0o755);
                        } catch {}
                    }
                }

                const verFile = path.join(app.getPath('userData'), 'last-run-version.txt');
                const prevVer = fs.existsSync(verFile) ? fs.readFileSync(verFile, 'utf8').trim() : '';
                if (prevVer !== LOCAL_VERSION) {
                    fs.writeFileSync(verFile, LOCAL_VERSION, 'utf8');
                    // Repair game shortcuts for installed games after an app update
                    const map = readPlaytimeMap();
                    for (const entry of Object.values(map)) {
                        if (entry?.hasShortcut && entry.gamePath && fs.existsSync(entry.gamePath)) {
                            createShortcutsForGame({
                                gameTitle: entry.title,
                                gamePath: entry.gamePath,
                                exePath: entry.exePath,
                            });
                        }
                    }
                }
            } catch {}
        }
    } catch {}

    if (!appTray) {
        const icoPath = path.join(__dirname, '..', 'assets', 'frostapp.ico');
        const pngPath = path.join(__dirname, '..', 'assets', 'frostapp.png');
        const trayIcon = fs.existsSync(icoPath) ? icoPath : pngPath;
        try {
            appTray = new Tray(trayIcon);
            appTray.setToolTip('sroff-crack');
            const showApp = () => {
                launchHiddenMode = false;
                const win = mainAppWindow && !mainAppWindow.isDestroyed() ? mainAppWindow : mainWindow;
                if (win) {
                    if (win.isMinimized()) win.restore();
                    win.show();
                    win.focus();
                }
            };
            appTray.setContextMenu(Menu.buildFromTemplate([
                { label: 'Ouvrir sroff-crack', click: showApp },
                { type: 'separator' },
                { label: 'Quitter complètement', click: () => { isQuitting = true; app.quit(); } },
            ]));
            appTray.on('double-click', showApp);
            appTray.on('click', showApp);
        } catch {}
    }
}

const gotSingleLock = app.requestSingleInstanceLock();
if (!gotSingleLock) {
    app.quit();
} else {
    app.on('second-instance', (_event, argv) => {
        const protoArg = argv.find((a) => String(a).startsWith('sroffcrack://'));
        if (protoArg) {
            handleProtocolUrl(protoArg);
            return;
        }
        launchHiddenMode = false;
        const win = mainAppWindow && !mainAppWindow.isDestroyed() ? mainAppWindow : mainWindow;
        if (win) {
            if (win.isMinimized()) win.restore();
            win.show();
            win.focus();
        }
    });
}

process.on('uncaughtException', (err) => {
    console.error('[sroff] Erreur critique:', err?.message || err);
});

app.whenReady().then(() => {
    console.log(`[sroff] Démarrage v${LOCAL_VERSION}`);
    try {
        const { session } = require('electron');
        ensureManualDlAdblock(session.fromPartition('persist:sroff-manual-dl')).catch(() => {});
    } catch {}
    setupTrayAndProtocol();
    const initialProto = process.argv.find((a) => String(a).startsWith('sroffcrack://'));
    if (initialProto) {
        setTimeout(() => handleProtocolUrl(initialProto), 800);
    }
});

app.on('before-quit', () => {
    isQuitting = true;
    try { cleanupOverlay(); } catch {}
    if (mainAppWindow && !mainAppWindow.isDestroyed()) {
        saveWindowStateFor(mainAppWindow);
    }
});

// ==================== IN-GAME OVERLAY (Discord-style, per-game customizable) ====================
const nodeOs = require('os');
const { execFile: nodeExecFile } = require('node:child_process');
let overlayWin = null;
let overlayEditMode = false;
let overlayShortcutRegistered = false;
let overlayActiveShortcut = '';
let overlayCurrentGame = { key: 'default', title: 'Aucun jeu', startedAt: Date.now() };
let overlayPartyState = { roomName: '', roomCode: '', myAuthorId: '', members: [] };
let overlaySocialState = { friends: [], chats: [], activeChatFriendId: '', lanConnected: false, lanIp: '', lanPeersCount: 0 };
let overlayMetricsTimer = null;
let overlayPrevCpuTimes = null;
let overlayNvidiaAvailable = true;
let overlayCpuTempAvailable = process.platform === 'win32' || process.platform === 'linux';
let overlayCpuTempTick = 0;
let overlayLastCpuTemp = null;
let overlayForegroundWatcher = null;
let overlayGameFocused = false;

function getOverlayLayoutsFile() {
    return path.join(app.getPath('userData'), 'overlay-layouts.json');
}

function getDefaultOverlayLayout() {
    return {
        enabled: true,
        opacity: 0.9,
        accentColor: '#5865f2',
        fontScale: 1,
        widgets: {
            party: {
                visible: true, displayMode: 'always', x: 20, y: 20, w: 255, h: 0,
                opacity: 0.9, accentColor: '#5865f2', bgColor: '#10131b', fontScale: 1, radius: 12,
                showHeader: true, showIp: true,
            },
            perf: {
                visible: true, displayMode: 'always', x: 20, y: 150, w: 255, h: 0,
                opacity: 0.9, accentColor: '#5865f2', bgColor: '#10131b', fontScale: 1, radius: 12,
                showHeader: true,
                showCpu: true, showRam: true, showGpu: true, showTemp: true, showFps: true,
            },
            clock: {
                visible: true, displayMode: 'always', x: 20, y: 365, w: 220, h: 68,
                opacity: 0.9, accentColor: '#5865f2', bgColor: '#10131b', fontScale: 1, radius: 12,
                showGame: true, showDuration: true,
            },
            friends: {
                visible: true, displayMode: 'edit-only', x: 295, y: 20, w: 255, h: 0,
                opacity: 0.9, accentColor: '#3ba55d', bgColor: '#10131b', fontScale: 1, radius: 12,
                showHeader: true, showGame: true, onlyInGame: false,
            },
            chat: {
                visible: true, displayMode: 'edit-only', x: 295, y: 260, w: 280, h: 0,
                opacity: 0.92, accentColor: '#5865f2', bgColor: '#10131b', fontScale: 1, radius: 12,
                showHeader: true, showTime: true,
            },
            network: {
                visible: true, displayMode: 'edit-only', x: 20, y: 448, w: 245, h: 0,
                opacity: 0.9, accentColor: '#06b6d4', bgColor: '#10131b', fontScale: 1, radius: 12,
                showHeader: true, showIp: true, showPeers: true,
            },
        },
    };
}

function normalizeOverlayLayout(raw) {
    const def = getDefaultOverlayLayout();
    const src = raw && typeof raw === 'object' ? raw : {};
    const srcW = src.widgets && typeof src.widgets === 'object' ? src.widgets : {};
    const globalOp = Number.isFinite(Number(src.opacity)) ? Math.min(1, Math.max(0, Number(src.opacity))) : def.opacity;
    const globalAcc = /^#[0-9a-f]{6}$/i.test(String(src.accentColor || '')) ? String(src.accentColor) : def.accentColor;
    const globalScale = Number.isFinite(Number(src.fontScale)) ? Math.min(1.4, Math.max(0.8, Number(src.fontScale))) : def.fontScale;
    const mergeBox = (d, s, allowAutoH = false) => {
        let displayMode = d.displayMode || 'always';
        if (s && ['always', 'edit-only', 'hidden'].includes(s.displayMode)) {
            displayMode = s.displayMode;
        } else if (s && typeof s.visible === 'boolean') {
            displayMode = s.visible ? (d.displayMode === 'hidden' ? 'always' : d.displayMode) : 'hidden';
        }
        return {
            ...d,
            ...(s && typeof s === 'object' ? s : {}),
            displayMode,
            visible: displayMode !== 'hidden',
            x: Number.isFinite(Number(s?.x)) ? Math.max(0, Math.round(Number(s.x))) : d.x,
            y: Number.isFinite(Number(s?.y)) ? Math.max(0, Math.round(Number(s.y))) : d.y,
            w: Number.isFinite(Number(s?.w)) ? Math.max(150, Math.round(Number(s.w))) : d.w,
            h: allowAutoH && (!s || Number(s?.h) <= 0)
                ? 0
                : (Number.isFinite(Number(s?.h)) ? Math.max(54, Math.round(Number(s.h))) : d.h),
            opacity: Number.isFinite(Number(s?.opacity)) ? Math.min(1, Math.max(0, Number(s.opacity))) : globalOp,
            accentColor: /^#[0-9a-f]{6}$/i.test(String(s?.accentColor || '')) ? String(s.accentColor) : globalAcc,
            bgColor: /^#[0-9a-f]{6}$/i.test(String(s?.bgColor || '')) ? String(s.bgColor) : d.bgColor,
            fontScale: Number.isFinite(Number(s?.fontScale)) ? Math.min(1.4, Math.max(0.8, Number(s.fontScale))) : globalScale,
            radius: Number.isFinite(Number(s?.radius)) ? Math.min(24, Math.max(0, Math.round(Number(s.radius)))) : d.radius,
        };
    };
    return {
        enabled: typeof src.enabled === 'boolean' ? src.enabled : def.enabled,
        opacity: globalOp,
        accentColor: globalAcc,
        fontScale: globalScale,
        widgets: {
            party: {
                ...mergeBox(def.widgets.party, srcW.party, true),
                showHeader: typeof srcW.party?.showHeader === 'boolean' ? srcW.party.showHeader : def.widgets.party.showHeader,
                showIp: typeof srcW.party?.showIp === 'boolean' ? srcW.party.showIp : def.widgets.party.showIp,
            },
            perf: {
                ...mergeBox(def.widgets.perf, srcW.perf, true),
                showHeader: typeof srcW.perf?.showHeader === 'boolean' ? srcW.perf.showHeader : def.widgets.perf.showHeader,
                showCpu: typeof srcW.perf?.showCpu === 'boolean' ? srcW.perf.showCpu : def.widgets.perf.showCpu,
                showRam: typeof srcW.perf?.showRam === 'boolean' ? srcW.perf.showRam : def.widgets.perf.showRam,
                showGpu: typeof srcW.perf?.showGpu === 'boolean' ? srcW.perf.showGpu : def.widgets.perf.showGpu,
                showTemp: typeof srcW.perf?.showTemp === 'boolean' ? srcW.perf.showTemp : def.widgets.perf.showTemp,
                showFps: typeof srcW.perf?.showFps === 'boolean' ? srcW.perf.showFps : def.widgets.perf.showFps,
            },
            clock: {
                ...mergeBox(def.widgets.clock, srcW.clock, false),
                showGame: typeof srcW.clock?.showGame === 'boolean' ? srcW.clock.showGame : def.widgets.clock.showGame,
                showDuration: typeof srcW.clock?.showDuration === 'boolean' ? srcW.clock.showDuration : def.widgets.clock.showDuration,
            },
            friends: {
                ...mergeBox(def.widgets.friends, srcW.friends, true),
                showHeader: typeof srcW.friends?.showHeader === 'boolean' ? srcW.friends.showHeader : def.widgets.friends.showHeader,
                showGame: typeof srcW.friends?.showGame === 'boolean' ? srcW.friends.showGame : def.widgets.friends.showGame,
                onlyInGame: typeof srcW.friends?.onlyInGame === 'boolean' ? srcW.friends.onlyInGame : def.widgets.friends.onlyInGame,
            },
            chat: {
                ...mergeBox(def.widgets.chat, srcW.chat, true),
                showHeader: typeof srcW.chat?.showHeader === 'boolean' ? srcW.chat.showHeader : def.widgets.chat.showHeader,
                showTime: typeof srcW.chat?.showTime === 'boolean' ? srcW.chat.showTime : def.widgets.chat.showTime,
            },
            network: {
                ...mergeBox(def.widgets.network, srcW.network, true),
                showHeader: typeof srcW.network?.showHeader === 'boolean' ? srcW.network.showHeader : def.widgets.network.showHeader,
                showIp: typeof srcW.network?.showIp === 'boolean' ? srcW.network.showIp : def.widgets.network.showIp,
                showPeers: typeof srcW.network?.showPeers === 'boolean' ? srcW.network.showPeers : def.widgets.network.showPeers,
            },
        },
    };
}

function readOverlayLayoutsMap() {
    try {
        const f = getOverlayLayoutsFile();
        if (!fs.existsSync(f)) return {};
        const parsed = JSON.parse(fs.readFileSync(f, 'utf8') || '{}');
        return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
        return {};
    }
}

function writeOverlayLayoutsMap(map) {
    try {
        fs.writeFileSync(getOverlayLayoutsFile(), JSON.stringify(map || {}, null, 2), 'utf8');
        return true;
    } catch {
        return false;
    }
}

function getOverlayConfig() {
    const map = readOverlayLayoutsMap();
    const cfg = map._config && typeof map._config === 'object' ? map._config : {};
    const shortcut = typeof cfg.shortcut === 'string' && cfg.shortcut.trim() ? cfg.shortcut.trim() : 'Control+Tab';
    return {
        enabled: cfg.enabled !== false,
        shortcut,
    };
}

function formatOverlayShortcutLabel(accel) {
    return String(accel || 'Control+Tab')
        .replace(/CommandOrControl/gi, 'Ctrl')
        .replace(/Control/gi, 'Ctrl');
}

function getOverlayLayoutForGame(gameKey) {
    const map = readOverlayLayoutsMap();
    const k = String(gameKey || 'default');
    if (map[k]) return normalizeOverlayLayout(map[k]);
    if (map._default) return normalizeOverlayLayout(map._default);
    return getDefaultOverlayLayout();
}

function sampleCpuPercent() {
    const cpus = nodeOs.cpus();
    let idle = 0;
    let total = 0;
    for (const c of cpus) {
        const t = c.times;
        idle += t.idle;
        total += t.user + t.nice + t.sys + t.irq + t.idle;
    }
    if (!overlayPrevCpuTimes) {
        overlayPrevCpuTimes = { idle, total };
        return 0;
    }
    const diffIdle = idle - overlayPrevCpuTimes.idle;
    const diffTotal = total - overlayPrevCpuTimes.total;
    overlayPrevCpuTimes = { idle, total };
    if (diffTotal <= 0) return 0;
    return Math.max(0, Math.min(100, Math.round(((diffTotal - diffIdle) / diffTotal) * 100)));
}

function readLinuxAmdGpuMetrics() {
    if (process.platform !== 'linux') return { gpuPercent: null, gpuTemp: null };
    try {
        const drmDir = '/sys/class/drm';
        if (!fs.existsSync(drmDir)) return { gpuPercent: null, gpuTemp: null };
        for (const card of fs.readdirSync(drmDir)) {
            if (!/^card\d+$/.test(card)) continue;
            const busyFile = path.join(drmDir, card, 'device', 'gpu_busy_percent');
            if (!fs.existsSync(busyFile)) continue;
            const gpuPercent = Math.round(Number(fs.readFileSync(busyFile, 'utf8').trim()));
            let gpuTemp = null;
            const hwmonDir = path.join(drmDir, card, 'device', 'hwmon');
            if (fs.existsSync(hwmonDir)) {
                for (const hw of fs.readdirSync(hwmonDir)) {
                    const tf = path.join(hwmonDir, hw, 'temp1_input');
                    if (fs.existsSync(tf)) {
                        const raw = Number(fs.readFileSync(tf, 'utf8').trim());
                        if (Number.isFinite(raw) && raw > 0) {
                            gpuTemp = Math.round(raw > 1000 ? raw / 1000 : raw);
                            break;
                        }
                    }
                }
            }
            return {
                gpuPercent: Number.isFinite(gpuPercent) ? gpuPercent : null,
                gpuTemp,
            };
        }
    } catch {}
    return { gpuPercent: null, gpuTemp: null };
}

function queryGpuAndTemp() {
    return new Promise((resolve) => {
        if (!overlayNvidiaAvailable) {
            resolve(readLinuxAmdGpuMetrics());
            return;
        }
        nodeExecFile('nvidia-smi', ['--query-gpu=utilization.gpu,temperature.gpu', '--format=csv,noheader,nounits'], {
            timeout: 1100,
            windowsHide: true,
        }, (err, stdout) => {
            if (err) {
                if (err.code === 'ENOENT') overlayNvidiaAvailable = false;
                resolve(readLinuxAmdGpuMetrics());
                return;
            }
            const firstLine = String(stdout || '').trim().split(/\r?\n/)[0] || '';
            const parts = firstLine.split(',').map((p) => Number(String(p || '').trim()));
            resolve({
                gpuPercent: Number.isFinite(parts[0]) ? Math.round(parts[0]) : null,
                gpuTemp: Number.isFinite(parts[1]) ? Math.round(parts[1]) : null,
            });
        });
    });
}

function queryCpuTemp() {
    return new Promise((resolve) => {
        if (!overlayCpuTempAvailable) {
            resolve(overlayLastCpuTemp);
            return;
        }
        if (process.platform === 'linux') {
            try {
                const tzDir = '/sys/class/thermal';
                if (fs.existsSync(tzDir)) {
                    for (const z of fs.readdirSync(tzDir)) {
                        if (!z.startsWith('thermal_zone')) continue;
                        const tf = path.join(tzDir, z, 'temp');
                        if (!fs.existsSync(tf)) continue;
                        const raw = Number(fs.readFileSync(tf, 'utf8').trim());
                        if (Number.isFinite(raw) && raw > 0) {
                            const c = Math.round(raw > 1000 ? raw / 1000 : raw);
                            if (c > 0 && c < 130) {
                                overlayLastCpuTemp = c;
                                resolve(overlayLastCpuTemp);
                                return;
                            }
                        }
                    }
                }
            } catch {}
            overlayCpuTempAvailable = false;
            resolve(overlayLastCpuTemp);
            return;
        }
        overlayCpuTempTick = (overlayCpuTempTick + 1) % 3;
        if (overlayCpuTempTick !== 1 && overlayLastCpuTemp !== null) {
            resolve(overlayLastCpuTemp);
            return;
        }
        nodeExecFile('powershell', [
            '-NoProfile',
            '-Command',
            'try { $t = Get-CimInstance -Namespace root/wmi -ClassName MSAcpi_ThermalZoneTemperature -ErrorAction Stop | Select-Object -First 1 -ExpandProperty CurrentTemperature; if ($t) { [math]::Round(($t / 10) - 273.15) } } catch {}',
        ], { timeout: 1400, windowsHide: true }, (err, stdout) => {
            if (err) {
                overlayCpuTempAvailable = false;
                resolve(overlayLastCpuTemp);
                return;
            }
            const val = Number(String(stdout || '').trim());
            if (Number.isFinite(val) && val > 0 && val < 130) {
                overlayLastCpuTemp = Math.round(val);
            } else {
                overlayCpuTempAvailable = false;
            }
            resolve(overlayLastCpuTemp);
        });
    });
}

async function emitOverlayMetrics() {
    if (!overlayWin || overlayWin.isDestroyed()) return;
    const cpuPercent = sampleCpuPercent();
    const totalMem = nodeOs.totalmem();
    const freeMem = nodeOs.freemem();
    const usedMem = Math.max(0, totalMem - freeMem);
    const ramPercent = totalMem > 0 ? Math.round((usedMem / totalMem) * 100) : 0;
    const ramUsedGb = +(usedMem / 1073741824).toFixed(1);
    const ramTotalGb = +(totalMem / 1073741824).toFixed(0);
    const [{ gpuPercent, gpuTemp }, cpuTemp] = await Promise.all([queryGpuAndTemp(), queryCpuTemp()]);
    if (!overlayWin || overlayWin.isDestroyed()) return;
    overlayWin.webContents.send('overlay-metrics', {
        cpuPercent,
        ramPercent,
        ramUsedGb,
        ramTotalGb,
        gpuPercent,
        gpuTemp,
        cpuTemp,
    });
}

function sendOverlayState() {
    if (!overlayWin || overlayWin.isDestroyed()) return;
    const layout = getOverlayLayoutForGame(overlayCurrentGame.key);
    const cfg = getOverlayConfig();
    overlayWin.webContents.send('overlay-state', {
        editMode: overlayEditMode,
        game: overlayCurrentGame,
        layout,
        party: overlayPartyState,
        social: overlaySocialState,
        shortcutLabel: formatOverlayShortcutLabel(cfg.shortcut),
    });
}

function applyOverlayInteractivity() {
    if (!overlayWin || overlayWin.isDestroyed()) return;
    if (!overlayGameFocused && overlayCurrentGame.key !== 'preview') {
        if (overlayEditMode) overlayEditMode = false;
        overlayWin.setIgnoreMouseEvents(true, { forward: true });
        overlayWin.setFocusable(false);
        if (overlayWin.isVisible()) overlayWin.hide();
        unregisterOverlayShortcut();
        return;
    }
    registerOverlayShortcut();
    overlayWin.setAlwaysOnTop(true, 'screen-saver');
    if (overlayEditMode) {
        overlayWin.setIgnoreMouseEvents(false);
        overlayWin.setFocusable(true);
        overlayWin.show();
        overlayWin.focus();
    } else {
        overlayWin.setIgnoreMouseEvents(true, { forward: true });
        overlayWin.setFocusable(false);
        overlayWin.showInactive();
    }
    sendOverlayState();
}

function stopOverlayForegroundWatcher() {
    if (overlayForegroundWatcher) {
        if (typeof overlayForegroundWatcher.kill === 'function') {
            try { overlayForegroundWatcher.kill(); } catch {}
        } else {
            clearInterval(overlayForegroundWatcher);
        }
        overlayForegroundWatcher = null;
    }
}

function startOverlayForegroundWatcher() {
    stopOverlayForegroundWatcher();
    if (runningGames.size === 0) {
        overlayGameFocused = true;
        return;
    }
    if (process.platform === 'linux') {
        const pollLinuxFg = () => {
            nodeExecFile('xdotool', ['getwindowfocus', 'getwindowpid'], { timeout: 400 }, (err, stdout) => {
                if (err) {
                    // Wayland or xdotool absent: keep overlay active while game is running
                    if (!overlayGameFocused) {
                        overlayGameFocused = true;
                        applyOverlayInteractivity();
                    }
                    return;
                }
                const fgPid = Number(String(stdout || '').trim());
                let matched = false;
                if (fgPid > 0) {
                    for (const g of runningGames.values()) {
                        if (g.pid === fgPid) { matched = true; break; }
                        const folderList = listLinuxProcessesInFolder(g.watchFolder);
                        if (folderList.some((p) => p.pid === fgPid)) { matched = true; break; }
                    }
                    if (!matched && overlayEditMode) matched = true;
                }
                if (matched !== overlayGameFocused) {
                    overlayGameFocused = matched;
                    applyOverlayInteractivity();
                }
            });
        };
        overlayGameFocused = true;
        overlayForegroundWatcher = setInterval(pollLinuxFg, 500);
        return;
    }
    if (process.platform !== 'win32') {
        overlayGameFocused = true;
        return;
    }
    const folders = Array.from(runningGames.values())
        .map((g) => String(g.watchFolder || '').trim())
        .filter(Boolean)
        .map((f) => path.resolve(f).replace(/'/g, "''"));
    const pids = Array.from(runningGames.values())
        .map((g) => Number(g.pid || 0))
        .filter((p) => p > 0);
    let overlayHwndNum = 0;
    try {
        if (overlayWin && !overlayWin.isDestroyed()) {
            const buf = overlayWin.getNativeWindowHandle();
            overlayHwndNum = buf.length >= 8 ? Number(buf.readBigUInt64LE(0)) : buf.readUInt32LE(0);
        }
    } catch {}
    const foldersPs = folders.map((f) => `'${f}'`).join(',');
    const pidsPs = pids.join(',');
    const script = [
        'Add-Type @"',
        'using System;',
        'using System.Runtime.InteropServices;',
        'public class SroffFg {',
        '  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();',
        '  [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint lpdwProcessId);',
        '}',
        '"@',
        `$folders = @(${foldersPs})`,
        `$gamePids = @(${pidsPs})`,
        `$overlayHwnd = [IntPtr]::new(${overlayHwndNum})`,
        '$last = -1',
        'while ($true) {',
        '  $h = [SroffFg]::GetForegroundWindow()',
        '  $fgPid = 0',
        '  if ($h -ne [IntPtr]::Zero) { [void][SroffFg]::GetWindowThreadProcessId($h, [ref]$fgPid) }',
        '  $match = 0',
        '  if ($h -ne [IntPtr]::Zero -and $overlayHwnd -ne [IntPtr]::Zero -and $h -eq $overlayHwnd) {',
        '    $match = 1',
        '  } elseif ($fgPid -gt 0) {',
        '    if ($gamePids -contains $fgPid) {',
        '      $match = 1',
        '    } elseif ($folders.Count -gt 0) {',
        '      try {',
        '        $p = Get-Process -Id $fgPid -ErrorAction Stop',
        '        $exe = $p.Path',
        '        if ($exe) {',
        '          foreach ($f in $folders) {',
        '            if ($exe.StartsWith($f, [System.StringComparison]::OrdinalIgnoreCase)) { $match = 1; break }',
        '          }',
        '        }',
        '      } catch {}',
        '    }',
        '  }',
        '  if ($match -ne $last) {',
        '    $last = $match',
        '    [Console]::Out.WriteLine($match)',
        '    [Console]::Out.Flush()',
        '  }',
        '  Start-Sleep -Milliseconds 300',
        '}',
    ].join('\r\n');
    const encoded = Buffer.from(script, 'utf16le').toString('base64');
    try {
        overlayForegroundWatcher = spawn('powershell.exe', [
            '-NoProfile',
            '-ExecutionPolicy',
            'Bypass',
            '-WindowStyle',
            'Hidden',
            '-EncodedCommand',
            encoded,
        ], { windowsHide: true });
        let buf = '';
        overlayForegroundWatcher.stdout?.on('data', (chunk) => {
            buf += chunk.toString();
            const lines = buf.split(/\r?\n/);
            buf = lines.pop() || '';
            for (const line of lines) {
                const v = line.trim();
                if (v === '1' || v === '0') {
                    const nextFocused = v === '1';
                    if (nextFocused !== overlayGameFocused) {
                        overlayGameFocused = nextFocused;
                        applyOverlayInteractivity();
                    }
                }
            }
        });
        overlayForegroundWatcher.on('error', () => { overlayForegroundWatcher = null; });
        overlayForegroundWatcher.on('close', () => { overlayForegroundWatcher = null; });
    } catch {
        overlayForegroundWatcher = null;
    }
}

function createOrShowOverlayWindow(gameInfo, startInEditMode = false) {
    if (!getOverlayConfig().enabled) return;
    if (gameInfo) {
        overlayCurrentGame = {
            key: String(gameInfo.key || 'default'),
            title: String(gameInfo.title || 'Jeu'),
            startedAt: Number(gameInfo.startedAt || Date.now()),
        };
    }
    const layout = getOverlayLayoutForGame(overlayCurrentGame.key);
    if (!layout.enabled && !startInEditMode) return;

    overlayEditMode = Boolean(startInEditMode);
    if (overlayWin && !overlayWin.isDestroyed()) {
        applyOverlayInteractivity();
        return;
    }

    const { screen } = require('electron');
    const display = screen.getPrimaryDisplay();
    const bounds = display.bounds;

    overlayWin = new BrowserWindow({
        x: bounds.x,
        y: bounds.y,
        width: bounds.width,
        height: bounds.height,
        frame: false,
        transparent: true,
        backgroundColor: '#00000000',
        skipTaskbar: true,
        resizable: false,
        movable: false,
        minimizable: false,
        maximizable: false,
        hasShadow: false,
        alwaysOnTop: true,
        focusable: overlayEditMode,
        show: false,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
        },
    });

    overlayWin.setAlwaysOnTop(true, 'screen-saver');
    overlayWin.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
    overlayWin.loadFile(path.join(__dirname, '..', 'public', 'overlay.html'));

    overlayWin.once('ready-to-show', () => {
        if (!overlayWin || overlayWin.isDestroyed()) return;
        applyOverlayInteractivity();
        emitOverlayMetrics().catch(() => {});
    });

    overlayWin.on('closed', () => {
        overlayWin = null;
        overlayEditMode = false;
        if (overlayMetricsTimer) {
            clearInterval(overlayMetricsTimer);
            overlayMetricsTimer = null;
        }
    });

    if (overlayMetricsTimer) clearInterval(overlayMetricsTimer);
    overlayMetricsTimer = setInterval(() => {
        emitOverlayMetrics().catch(() => {});
    }, 1500);
}

function registerOverlayShortcut() {
    const cfg = getOverlayConfig();
    if (!cfg.enabled) return;
    if (overlayShortcutRegistered && overlayActiveShortcut === cfg.shortcut) return;
    if (overlayShortcutRegistered) unregisterOverlayShortcut();
    try {
        const { globalShortcut } = require('electron');
        const ok = globalShortcut.register(cfg.shortcut, () => {
            if (!getOverlayConfig().enabled) return;
            if (!overlayWin || overlayWin.isDestroyed()) {
                if (runningGames.size > 0) {
                    const [firstKey, firstVal] = runningGames.entries().next().value;
                    createOrShowOverlayWindow({ key: firstKey, title: firstVal.title, startedAt: firstVal.startedAt }, true);
                }
                return;
            }
            overlayEditMode = !overlayEditMode;
            applyOverlayInteractivity();
        });
        overlayShortcutRegistered = Boolean(ok);
        if (ok) overlayActiveShortcut = cfg.shortcut;
    } catch {}
}

function unregisterOverlayShortcut() {
    if (!overlayShortcutRegistered) return;
    try {
        const { globalShortcut } = require('electron');
        if (overlayActiveShortcut) globalShortcut.unregister(overlayActiveShortcut);
    } catch {}
    overlayShortcutRegistered = false;
    overlayActiveShortcut = '';
}

function cleanupOverlay() {
    stopOverlayForegroundWatcher();
    unregisterOverlayShortcut();
    if (overlayMetricsTimer) {
        clearInterval(overlayMetricsTimer);
        overlayMetricsTimer = null;
    }
    if (overlayWin && !overlayWin.isDestroyed()) {
        try { overlayWin.destroy(); } catch {}
    }
    overlayWin = null;
    overlayEditMode = false;
}

function syncOverlayWithRunningGames() {
    const cfg = getOverlayConfig();
    if (!cfg.enabled) {
        cleanupOverlay();
        return;
    }
    if (runningGames.size > 0) {
        const [firstKey, firstVal] = runningGames.entries().next().value;
        overlayGameFocused = false;
        createOrShowOverlayWindow({ key: firstKey, title: firstVal.title, startedAt: firstVal.startedAt }, false);
        startOverlayForegroundWatcher();
    } else {
        stopOverlayForegroundWatcher();
        unregisterOverlayShortcut();
        if (overlayWin && !overlayWin.isDestroyed() && overlayCurrentGame.key !== 'preview') {
            try { overlayWin.close(); } catch {}
        }
    }
}

ipcMain.handle('overlay-get-state', async () => {
    const cfg = getOverlayConfig();
    return {
        editMode: overlayEditMode,
        game: overlayCurrentGame,
        layout: getOverlayLayoutForGame(overlayCurrentGame.key),
        party: overlayPartyState,
        social: overlaySocialState,
        shortcutLabel: formatOverlayShortcutLabel(cfg.shortcut),
    };
});

ipcMain.handle('overlay-get-config', async () => getOverlayConfig());

ipcMain.handle('overlay-set-config', async (_event, nextCfg) => {
    const map = readOverlayLayoutsMap();
    const prev = getOverlayConfig();
    const enabled = typeof nextCfg?.enabled === 'boolean' ? nextCfg.enabled : prev.enabled;
    const shortcut = typeof nextCfg?.shortcut === 'string' && nextCfg.shortcut.trim()
        ? nextCfg.shortcut.trim()
        : prev.shortcut;
    map._config = { enabled, shortcut };
    writeOverlayLayoutsMap(map);

    if (!enabled) {
        cleanupOverlay();
    } else {
        if (shortcut !== prev.shortcut) {
            unregisterOverlayShortcut();
            if (runningGames.size > 0 && overlayGameFocused) {
                registerOverlayShortcut();
            }
        }
        if (runningGames.size > 0 && (!overlayWin || overlayWin.isDestroyed())) {
            syncOverlayWithRunningGames();
        }
        sendOverlayState();
    }
    return { ok: true, config: getOverlayConfig() };
});

ipcMain.handle('overlay-save-layout', async (_event, payload) => {
    const gameKey = String(payload?.gameKey || overlayCurrentGame.key || 'default');
    const normalized = normalizeOverlayLayout(payload?.layout);
    const map = readOverlayLayoutsMap();
    map[gameKey] = normalized;
    writeOverlayLayoutsMap(map);
    sendOverlayState();
    return { ok: true, layout: normalized };
});

ipcMain.handle('overlay-set-default-layout', async (_event, layout) => {
    const normalized = normalizeOverlayLayout(layout);
    const map = readOverlayLayoutsMap();
    map._default = normalized;
    writeOverlayLayoutsMap(map);
    return { ok: true, layout: normalized };
});

ipcMain.handle('overlay-reset-layout', async (_event, gameKey) => {
    const k = String(gameKey || overlayCurrentGame.key || 'default');
    const map = readOverlayLayoutsMap();
    delete map[k];
    writeOverlayLayoutsMap(map);
    const def = map._default ? normalizeOverlayLayout(map._default) : getDefaultOverlayLayout();
    sendOverlayState();
    return { ok: true, layout: def };
});

ipcMain.handle('overlay-toggle-edit', async (_event, forceState) => {
    if (typeof forceState === 'boolean') {
        overlayEditMode = forceState;
    } else {
        overlayEditMode = !overlayEditMode;
    }
    applyOverlayInteractivity();
    return { ok: true, editMode: overlayEditMode };
});

ipcMain.handle('overlay-set-party', async (_event, party) => {
    overlayPartyState = {
        roomName: String(party?.roomName || ''),
        roomCode: String(party?.roomCode || ''),
        myAuthorId: String(party?.myAuthorId || ''),
        members: Array.isArray(party?.members) ? party.members.slice(0, 16) : [],
    };
    if (overlayWin && !overlayWin.isDestroyed()) {
        overlayWin.webContents.send('overlay-party', overlayPartyState);
    }
    return { ok: true };
});

ipcMain.handle('overlay-set-social', async (_event, social) => {
    overlaySocialState = {
        friends: Array.isArray(social?.friends) ? social.friends.slice(0, 30) : [],
        chats: Array.isArray(social?.chats) ? social.chats.slice(-15) : [],
        activeChatFriendId: String(social?.activeChatFriendId || ''),
        lanConnected: Boolean(social?.lanConnected),
        lanIp: String(social?.lanIp || ''),
        lanPeersCount: Number(social?.lanPeersCount || 0),
    };
    if (overlayWin && !overlayWin.isDestroyed()) {
        overlayWin.webContents.send('overlay-social', overlaySocialState);
    }
    return { ok: true };
});

ipcMain.handle('overlay-send-chat', async (_event, payload) => {
    const friendAuthorId = String(payload?.friendAuthorId || '');
    const text = String(payload?.text || '').trim().slice(0, 500);
    if (!friendAuthorId || !text) return { ok: false };
    if (mainAppWindow && !mainAppWindow.isDestroyed()) {
        mainAppWindow.webContents.send('overlay-send-chat', { friendAuthorId, text });
    }
    return { ok: true };
});

ipcMain.handle('overlay-open-preview', async (_event, gameInfo) => {
    const key = String(gameInfo?.key || (runningGames.size > 0 ? runningGames.keys().next().value : 'preview'));
    const title = String(gameInfo?.title || (runningGames.size > 0 ? runningGames.values().next().value?.title : 'Aperçu Overlay'));
    createOrShowOverlayWindow({ key, title, startedAt: Date.now() }, true);
    return { ok: true };
});



