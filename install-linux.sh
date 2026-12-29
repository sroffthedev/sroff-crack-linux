#!/usr/bin/env bash
set -euo pipefail

APP_DIR="$HOME/.local/share/sroff-crack"
APP_BIN="$APP_DIR/sroff-crack.AppImage"
ICON_PATH="$APP_DIR/icon.png"
APPS_DIR="$HOME/.local/share/applications"
DESKTOP_DIR="$(xdg-user-dir DESKTOP 2>/dev/null || echo "$HOME/Desktop")"
OPT_DIR="/opt/sroff-crack"
HELPER_DST="$OPT_DIR/linux-tun-helper.py"

echo "[1/5] Installation des dépendances système (Kali / Ubuntu / Debian)..."
if command -v apt-get >/dev/null 2>&1; then
  sudo apt-get update
  sudo apt-get install -y curl unrar unzip p7zip-full wine python3 iproute2 pkexec xdotool zenity
fi

mkdir -p "$APP_DIR" "$APPS_DIR"
[ -d "$DESKTOP_DIR" ] || mkdir -p "$DESKTOP_DIR"

echo "[2/5] Récupération de la dernière version Linux..."
RELEASE_JSON="$(curl -fsSL https://api.github.com/repos/sroffthedev/sroff-crack-linux/releases/latest)"
APPIMAGE_URL="$(printf '%s' "$RELEASE_JSON" | python3 -c "import sys,json; d=json.load(sys.stdin); print(next((a['browser_download_url'] for a in d.get('assets',[]) if a.get('name','').lower().endswith('.appimage')), ''))")"

if [ -z "$APPIMAGE_URL" ]; then
  echo "Erreur: aucun .AppImage trouvé dans la dernière release GitHub."
  exit 1
fi

echo "[3/5] Téléchargement de sroff-crack.AppImage..."
curl -fL --progress-bar "$APPIMAGE_URL" -o "$APP_BIN.tmp"
chmod +x "$APPIMAGE_URL" 2>/dev/null || true
chmod +x "$APP_BIN.tmp"
mv -f "$APP_BIN.tmp" "$APP_BIN"

curl -fsSL "https://raw.githubusercontent.com/sroffthedev/sroff-crack-linux/main/assets/frostapp.png" -o "$ICON_PATH" || true

echo "[4/5] Configuration du module réseau LAN (/dev/net/tun)..."
sudo mkdir -p "$OPT_DIR"
curl -fsSL "https://raw.githubusercontent.com/sroffthedev/sroff-crack-linux/main/lan-tun/linux-tun-helper.py" | sudo tee "$HELPER_DST" >/dev/null
sudo chown root:root "$HELPER_DST"
sudo chmod 0755 "$HELPER_DST"
sudo modprobe tun 2>/dev/null || true

PYTHON_BIN="$(command -v python3 || echo /usr/bin/python3)"
SUDOERS_FILE="/etc/sudoers.d/sroff-lan-tun"
printf '%s ALL=(root) NOPASSWD: %s %s *\n' "$USER" "$PYTHON_BIN" "$HELPER_DST" | sudo tee "$SUDOERS_FILE" >/dev/null
sudo chmod 0440 "$SUDOERS_FILE"

echo "[5/5] Création des raccourcis Menu Démarrer et Bureau..."
DESKTOP_CONTENT="[Desktop Entry]
Type=Application
Name=sroff-crack
Comment=Lanceur de jeux et LAN sroff-crack
Exec=$APP_BIN --appimage-extract-and-run --no-sandbox %U
Icon=$ICON_PATH
Terminal=false
Categories=Game;
MimeType=x-scheme-handler/sroffcrack;
StartupWMClass=sroff-crack
"

printf '%s' "$DESKTOP_CONTENT" > "$APPS_DIR/sroff-crack.desktop"
chmod +x "$APPS_DIR/sroff-crack.desktop"

printf '%s' "$DESKTOP_CONTENT" > "$DESKTOP_DIR/sroff-crack.desktop"
chmod +x "$DESKTOP_DIR/sroff-crack.desktop"

if command -v gio >/dev/null 2>&1; then
  gio set "$DESKTOP_DIR/sroff-crack.desktop" metadata::trusted true >/dev/null 2>&1 || true
fi
if command -v update-desktop-database >/dev/null 2>&1; then
  update-desktop-database "$APPS_DIR" >/dev/null 2>&1 || true
fi
if command -v xdg-mime >/dev/null 2>&1; then
  xdg-mime default sroff-crack.desktop x-scheme-handler/sroffcrack >/dev/null 2>&1 || true
fi

echo ""
echo "Installation terminée ! Tu peux maintenant lancer sroff-crack depuis le Bureau ou le Menu Démarrer."
