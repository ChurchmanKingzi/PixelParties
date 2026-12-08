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
# Alarm, wenn ein Ort oder ein Szenen-Hintergrund auf kein gemaltes Bild führt (bricht den Release nicht ab, warnt aber laut)
node tools/bg-check.js "$repo" || echo "!!!!!!!! WARNUNG: Hintergründe ohne gemaltes Bild (Liste oben, tools/bg-check.js) !!!!!!!!"
node tools/build-game.js "$repo"
node tools/export.js "$repo/public/campaign/scenes/academy"
if [ -f pa-data.json ]; then python3 tools/decks.py pa-data.json "$repo"; fi
if [ -f data/duel-lines.json ]; then cp data/duel-lines.json "$repo/public/campaign/decks/academy-lines.json"; fi   # Duell-Sprüche je Figur (server.js academyLinesFor)
mkdir -p "$repo/academy/src" "$repo/academy/tools"
rm -f "$repo/academy/src/"* "$repo/academy/tools/"*
for f in src/*; do cp "$f" "$repo/academy/src/"; done
mkdir -p "$repo/academy/data"; [ -f data/duel-lines.json ] && cp data/duel-lines.json "$repo/academy/data/"
for f in data/bg-areas.json data/bg-time.json; do [ -f "$f" ] && cp "$f" "$repo/academy/data/"; done   # Hintergrund-Zuordnung und Tageszeiten (tools/bg-index.js, bg-time.py)
# Wissens-Katalog (Master-Liste): Fragmente der Szenen-Durchgänge + erzeugter Gesamtkatalog
mkdir -p "$repo/academy/data/knowledge"; rm -f "$repo/academy/data/knowledge/"*.json
for f in data/knowledge/*.json; do [ -f "$f" ] && cp "$f" "$repo/academy/data/knowledge/"; done
[ -f data/knowledge.json ] && cp data/knowledge.json "$repo/academy/data/"
for t in lib.js build.js build-game.js clothes.py rowan_walk.py rowan_bald.py rowan_nobag.py hair.py hair_colors.py bags.py hats.py hats2.py legs.py accessories.py card-chunks.py check.js splitbox.js export.js dump.js flags.js boxlen.js serve.js decks.py release.sh us_spelling.py knowledge.py knowledge_report.py knowledge_check.py bg-index.js bg-time.py bg-check.js; do [ -f "tools/$t" ] && cp "tools/$t" "$repo/academy/tools/"; done
echo "Quelle gespiegelt nach $repo/academy/"
