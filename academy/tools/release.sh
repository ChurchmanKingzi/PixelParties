#!/usr/bin/env bash
# Alles auf einmal ins Spiel-Repo bringen:  bash tools/release.sh <repo>
#   1. Prüfen (0 Fehler, keine überlangen Textboxen)   2. Spielfassung public/academy/ bauen
#   3. Szenen nach public/campaign/scenes/academy/ exportieren   4. Gegnerdecks aus der Bibel (falls vorhanden)
#   5. Quelle nach <repo>/academy/ spiegeln (ohne Dokumentation und Bibel)
set -euo pipefail
here="$(cd "$(dirname "$0")/.." && pwd)"; repo="${1:?Repo-Pfad fehlt}"
cd "$here"
node tools/check.js | tail -1
node tools/splitbox.js | tail -1
node tools/build-game.js "$repo"
node tools/export.js "$repo/public/campaign/scenes/academy"
if [ -f pa-data.json ]; then python3 tools/decks.py pa-data.json "$repo"; fi
if [ -f data/duel-lines.json ]; then cp data/duel-lines.json "$repo/public/campaign/decks/academy-lines.json"; fi   # Duell-Sprüche je Figur (server.js academyLinesFor)
mkdir -p "$repo/academy/src" "$repo/academy/tools"
rm -f "$repo/academy/src/"* "$repo/academy/tools/"*
for f in src/*; do cp "$f" "$repo/academy/src/"; done
mkdir -p "$repo/academy/data"; [ -f data/duel-lines.json ] && cp data/duel-lines.json "$repo/academy/data/"
for t in lib.js build.js build-game.js check.js splitbox.js export.js dump.js flags.js boxlen.js serve.js decks.py release.sh us_spelling.py; do [ -f "tools/$t" ] && cp "tools/$t" "$repo/academy/tools/"; done
echo "Quelle gespiegelt nach $repo/academy/"
