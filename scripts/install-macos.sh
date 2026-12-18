#!/usr/bin/env bash
# Eenmalig op de Mac Mini: bouwt de app en laat hem automatisch draaien
# (ook na een herstart) via launchd. Daarna: tailscale serve (zie docs/HOSTING.md).
set -euo pipefail

cd "$(dirname "$0")/.."
APP_DIR="$(pwd)"
LABEL="nl.tafelspel"
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"
NODE_BIN="$(command -v node || true)"
PORT="${PORT:-3000}"

if [[ -z "$NODE_BIN" ]]; then
  echo "Node.js niet gevonden. Installeer het eerst: brew install node@22" >&2
  exit 1
fi

echo "→ Pakketten installeren en bouwen…"
npm ci
npm run build

mkdir -p "$HOME/Library/LaunchAgents" "$APP_DIR/data" "$APP_DIR/logs"

cat > "$PLIST" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>$LABEL</string>
  <key>ProgramArguments</key>
  <array>
    <string>$NODE_BIN</string>
    <string>$APP_DIR/server/index.js</string>
  </array>
  <key>WorkingDirectory</key><string>$APP_DIR</string>
  <key>EnvironmentVariables</key>
  <dict>
    <key>PORT</key><string>$PORT</string>
    <key>HOST</key><string>127.0.0.1</string>
  </dict>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key><true/>
  <key>StandardOutPath</key><string>$APP_DIR/logs/server.log</string>
  <key>StandardErrorPath</key><string>$APP_DIR/logs/server.log</string>
</dict>
</plist>
PLIST

launchctl bootout "gui/$(id -u)/$LABEL" 2>/dev/null || true
launchctl bootstrap "gui/$(id -u)" "$PLIST"

sleep 1
if curl -fsS "http://127.0.0.1:$PORT/api/health" >/dev/null; then
  echo "✓ Tafelspel draait op http://127.0.0.1:$PORT"
  echo "  Volgende stap: tailscale serve --bg --https=8446 http://127.0.0.1:$PORT   (zie docs/HOSTING.md)"
else
  echo "Server reageert nog niet; kijk in $APP_DIR/logs/server.log" >&2
  exit 1
fi
