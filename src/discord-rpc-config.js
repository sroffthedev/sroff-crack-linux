// ============================================
// CONFIGURATION DISCORD RPC - VERSION SIMPLIFIÉE
// ============================================

/**
 * 🔧 ÉTAPE 1 : Créer votre application Discord
 * 
 * 1. Allez sur : https://discord.com/developers/applications
 * 2. Cliquez "New Application"
 * 3. Nommez-la "FrostApp"
 * 4. Dans l'onglet "General Information", copiez l'Application ID
 */

// ⬇️ COLLEZ VOTRE APPLICATION ID ICI ⬇️
const DISCORD_CLIENT_ID = '1585671392190533674'; // ← ID Discord configuré

/**
 * 🎨 ÉTAPE 2 : Uploader l'asset Discord (SIMPLIFIÉ !)
 * 
 * Dans Discord Developer Portal → Rich Presence → Art Assets
 * 
 * Il vous suffit d'uploader UNE SEULE image :
 * 
 * 1. frostapp_logo (1024x1024) - Logo principal de FrostApp
 * 
 * ⚠️ IMPORTANT : Le nom doit être EXACTEMENT "frostapp_logo" !
 * 
 * 💡 Plus simple = Plus facile à maintenir !
 */

/**
 * ✅ ÉTAPE 3 : Vérification
 * 
 * 1. Ouvrez Discord Desktop
 * 2. Lancez FrostApp
 * 3. Vérifiez votre profil Discord
 * 4. Vous devriez voir : "� Utilise FrostApp"
 * 
 * Si ça ne fonctionne pas :
 * - Vérifiez que Discord est ouvert AVANT FrostApp
 * - Vérifiez que votre Application ID est correct ci-dessus
 * - Attendez 5 minutes après l'upload de l'asset
 * - Redémarrez FrostApp et Discord
 */

/**
 * 📢 POURQUOI CETTE VERSION SIMPLIFIÉE ?
 * 
 * ✅ Moins intrusif - Ne montre pas tous les détails de ce que fait l'utilisateur
 * ✅ Plus promotionnel - Focus sur FrostApp pour attirer de nouveaux utilisateurs
 * ✅ Plus simple - Un seul asset requis au lieu de 9
 * ✅ Meilleure image - "🎮 Utilise FrostApp" est plus attrayant que des détails techniques
 */

// ============================================
// NE MODIFIEZ PAS EN DESSOUS DE CETTE LIGNE
// ============================================

module.exports = {
  CLIENT_ID: DISCORD_CLIENT_ID
};
