#!/usr/bin/env bash
# Nieuwe versie uitrollen op de Mac Mini. De iPad toont daarna
# "Nieuwe versie! Tik om bij te werken" in de opvang.
set -euo pipefail

cd "$(dirname "$0")/.."
git pull --ff-only
npm ci
npm test
npm run build
launchctl kickstart -k "gui/$(id -u)/nl.tafelspel"
echo "✓ Nieuwe versie staat live."
