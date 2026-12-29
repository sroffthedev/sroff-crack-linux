const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const fetch = require('node-fetch');

const LOCAL_API_URL = 'http://localhost:3000/api/games.json';
const REMOTE_API_URL = 'https://sroff-crack-renew.vercel.app/api/games_full.json';
const REMOTE_FALLBACK_URL = 'https://sroff-crack-renew.vercel.app/api/games.json';
const LOCAL_JSON_PATH = path.resolve(__dirname, '..', '..', 'site', 'data', 'games.json');
const LOCAL_IMAGES_DIR = path.resolve(__dirname, '..', '..', 'public', 'images');

function resolveImageForElectron(image) {
  if (!image || typeof image !== 'string') return '';
  if (image.startsWith('/images/')) {
    const fileName = image.slice('/images/'.length);
    const localFile = path.join(LOCAL_IMAGES_DIR, fileName);
    if (fs.existsSync(localFile)) {
      return pathToFileURL(localFile).href;
    }
    return `https://sroff-crack-renew.vercel.app${image}`;
  }
  return image;
}

function isSupportedDownloadUrl(url) {
  if (!url || typeof url !== 'string') return false;
  const lower = url.toLowerCase();
  return (
    lower.includes('gofile.io') ||
    lower.includes('buzzheavier.com') ||
    lower.includes('bzzhr.to') ||
    lower.includes('bzzhr.co') ||
    lower.includes('pixeldrain.com') ||
    lower.includes('cdn.pixeldrain.eu.cc')
  );
}

function mapRenewStateToLegacyGames(state) {
  if (Array.isArray(state)) {
    return state
      .filter((game) => typeof game.image === 'string' && game.image.trim().length > 0)
      .map((game) => ({
        ...game,
        title: game.title || game.cleanTitle,
        image: resolveImageForElectron(game.image),
      }));
  }

  const rawGames = state && state.games ? Object.values(state.games) : [];

  return rawGames
    .filter((game) => typeof game.image === 'string' && game.image.trim().length > 0)
    .sort((a, b) => Date.parse(b.lastUpdatedAt || 0) - Date.parse(a.lastUpdatedAt || 0))
    .map((game) => {
      const supportedDl = (Array.isArray(game.dl) ? game.dl : []).filter(isSupportedDownloadUrl);
      return {
        id: game.id,
        title: game.cleanTitle || game.title,
        image: resolveImageForElectron(game.image),
        description: game.build ? `${game.title} (Build ${game.build})` : game.title,
        screenshots: [],
        videos: [],
        dl: supportedDl.length > 0 ? supportedDl : game.url ? [game.url] : [],
        release_date: game.lastUpdatedAt
          ? new Date(game.lastUpdatedAt).toLocaleDateString('fr-FR')
          : '',
        size: game.size || '',
        online: /\b(co-op|coop|multiplayer|online)\b/i.test(game.title || ''),
        categories: Array.isArray(game.categories) ? game.categories : [],
      };
    });
}

/**
 * Loads games from the new sroff-crack-renew library (local API, local JSON, or Vercel API).
 */
async function getFrostAppGames() {
  // 1. Always fetch live JSON from the deployed Vercel site (bypassing any HTTP cache)
  const bust = Date.now();
  for (const remoteUrl of [`${REMOTE_FALLBACK_URL}?t=${bust}`, `${REMOTE_API_URL}?t=${bust}`]) {
    try {
      const response = await fetch(remoteUrl, {
        timeout: 20000,
        headers: {
          'User-Agent': 'SroffCrackApp',
          Accept: 'application/json',
          'Cache-Control': 'no-cache',
        },
      });
      if (response.ok) {
        const data = await response.json();
        const mapped = mapRenewStateToLegacyGames(data);
        if (mapped.length > 0) {
          console.log(`[GamesAPI] ${mapped.length} jeux chargés`);
          return mapped;
        }
      }
    } catch (error) {
      console.error('[GamesAPI] Erreur fetch site:', error.message);
    }
  }

  // 2. Fallback to local sroff-crack-renew server if running
  try {
    const res = await fetch(LOCAL_API_URL, { timeout: 1500 });
    if (res.ok) {
      const data = await res.json();
      const mapped = mapRenewStateToLegacyGames(data);
      if (mapped.length > 0) return mapped;
    }
  } catch {}

  // 3. Fallback to local data/games.json on disk
  try {
    if (fs.existsSync(LOCAL_JSON_PATH)) {
      const raw = fs.readFileSync(LOCAL_JSON_PATH, 'utf8');
      const data = JSON.parse(raw);
      const mapped = mapRenewStateToLegacyGames(data);
      if (mapped.length > 0) return mapped;
    }
  } catch (err) {
    console.error('[Games API] Error reading local games.json:', err.message);
  }

  return [];
}

module.exports = {
  getFrostAppGames,
  getGamesFromAPI: getFrostAppGames,
};
