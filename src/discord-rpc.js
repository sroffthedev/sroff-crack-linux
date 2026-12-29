const RPC = require('discord-rpc');
const config = require('./discord-rpc-config');

const CLIENT_ID = config.CLIENT_ID;
const gameImageCache = new Map();

async function resolveGameImageUrl(gameName) {
  const key = String(gameName || '').trim().toLowerCase();
  if (!key) return '';
  if (gameImageCache.has(key)) return gameImageCache.get(key);
  const fetchFn = typeof fetch === 'function' ? fetch : require('node-fetch');
  try {
    const sRes = await fetchFn(
      `https://store.steampowered.com/api/storesearch/?term=${encodeURIComponent(gameName)}&l=french&cc=FR`,
    );
    if (!sRes.ok) return '';
    const sData = await sRes.json();
    const item = sData?.items?.[0];
    if (!item?.id) return '';
    let imgUrl = '';
    try {
      const sdbRes = await fetchFn(`https://api.steamcmd.net/v1/info/${item.id}`);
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
      imgUrl = item.tiny_image || `https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/${item.id}/header.jpg`;
    }
    if (imgUrl && imgUrl.length <= 256) {
      gameImageCache.set(key, imgUrl);
      return imgUrl;
    }
  } catch {}
  return '';
}

function truncate(str, max = 128) {
  if (!str || typeof str !== 'string') return str;
  return str.length <= max ? str : str.slice(0, max - 3) + '...';
}

class DiscordRPCManager {
  constructor() {
    this.rpc = new RPC.Client({ transport: 'ipc' });
    this.isConnected = false;
    this.currentActivity = null;
    this.startTimestamp = new Date();
    this.connectPromise = null;
  }

  async ensureConnected() {
    if (this.isConnected) return true;
    if (this.connectPromise) return this.connectPromise;
    this.connectPromise = this.connect();
    return this.connectPromise;
  }

  async connect() {
    if (this.isConnected) return true;

    try {
      await this.rpc.login({ clientId: CLIENT_ID });
      this.isConnected = true;
      this.connectPromise = null;
      console.log('[DiscordRPC] Connecté');
      await this.setIdleActivity();
      return true;
    } catch {
      this.connectPromise = null;
      this.isConnected = false;
      return false;
    }
  }

  disconnect() {
    if (!this.isConnected) return;
    try {
      this.rpc.destroy();
      this.isConnected = false;
      this.connectPromise = null;
    } catch {}
  }

  async setActivity(activity) {
    await this.ensureConnected();
    if (!this.isConnected) return;
    try {
      await this.rpc.setActivity(activity);
      this.currentActivity = activity;
    } catch {
      if (activity?.buttons) {
        try {
          const { buttons, ...fallbackActivity } = activity;
          await this.rpc.setActivity(fallbackActivity);
          this.currentActivity = fallbackActivity;
        } catch {}
      }
    }
  }

  baseActivity() {
    return {
      startTimestamp: this.startTimestamp,
      largeImageKey: 'frostapp_logo',
      largeImageText: 'sroff-crack',
    };
  }

  setIdleActivity() {
    return this.setActivity({
      ...this.baseActivity(),
      details: '🎮 Utilise sroff-crack',
      state: 'Sur le menu principal'
    });
  }

  setBrowsingLibrary(gameCount = 0) {
    return this.setActivity({
      ...this.baseActivity(),
      details: '📚 Parcourt la bibliothèque',
      state: gameCount > 0 ? `${gameCount} jeu(x) installé(s)` : undefined
    });
  }

  setDownloading(gameName, progress = 0, speed = 0) {
    const state = progress >= 0 && progress <= 100 ? `${Math.round(progress)}%` : undefined;
    return this.setActivity({
      ...this.baseActivity(),
      details: gameName ? `📥 Télécharge: ${truncate(gameName, 100)}` : '📥 Téléchargement en cours',
      state: state || undefined
    });
  }

  async setPlayingGame(gameName, imageUrl = '') {
    let resolvedImg = typeof imageUrl === 'string' && /^https?:\/\//i.test(imageUrl) ? imageUrl : '';
    if (!resolvedImg && gameName) {
      resolvedImg = await resolveGameImageUrl(gameName);
    }
    const base = this.baseActivity();
    const activity = {
      ...base,
      startTimestamp: new Date(),
      details: '🎮 Joue à un jeu',
      state: gameName ? truncate(gameName, 128) : undefined,
    };
    if (resolvedImg && resolvedImg.length <= 256) {
      activity.largeImageKey = resolvedImg;
      activity.largeImageText = truncate(gameName || 'sroff-crack', 128);
      activity.smallImageKey = 'frostapp_logo';
      activity.smallImageText = 'sroff-crack';
    }
    if (gameName) {
      const gameUrl = `https://crack.sroff.dev/game?t=${encodeURIComponent(gameName)}`;
      if (gameUrl.length <= 512) {
        activity.buttons = [{ label: 'Voir le jeu', url: gameUrl }];
      }
    }
    return this.setActivity(activity);
  }

  setVIPPage() {
    return this.setActivity({
      ...this.baseActivity(),
      details: '⚙️ Paramètres / VIP',
      state: 'sroff-crack'
    });
  }

  setSearching(query) {
    return this.setActivity({
      ...this.baseActivity(),
      details: '🔍 Recherche',
      state: query ? truncate(query, 128) : undefined
    });
  }

  setInstalling(gameName, progress = 0) {
    const state = progress >= 0 && progress <= 100 ? `Installation ${Math.round(progress)}%` : undefined;
    return this.setActivity({
      ...this.baseActivity(),
      details: gameName ? `📦 Installe: ${truncate(gameName, 100)}` : '📦 Installation en cours',
      state: state || undefined
    });
  }

  setManagingDownloads(activeDownloads = 0) {
    return this.setActivity({
      ...this.baseActivity(),
      details: '📥 Téléchargements',
      state: activeDownloads > 0 ? `${activeDownloads} en cours` : undefined
    });
  }

  setInSettings() {
    return this.setVIPPage();
  }

  // Aliases pour le renderer (noms utilisés par discord-rpc-integration.js / preload)
  setIdle() { return this.setIdleActivity(); }
  setBrowsing(count) { return this.setBrowsingLibrary(count); }
  setPlaying(name, imageUrl) { return this.setPlayingGame(name, imageUrl); }
  setManaging(n) { return this.setManagingDownloads(n); }

  async getConnectedUser() {
    if (!this.isConnected) {
      await this.ensureConnected();
    }
    const u = this.rpc?.user;
    if (!u || !u.id) return null;
    return {
      id: String(u.id),
      username: String(u.username || u.global_name || ''),
      globalName: String(u.global_name || u.username || ''),
    };
  }
}

const discordRPC = new DiscordRPCManager();

module.exports = discordRPC;
