// Figurenzellen für die Laufzeit: schreibt <ziel>/keep-cells.js aus tools/mapgen/data/keep_cells.json (Außenkarten) und
// room_cells.json (Räume) — window.PPKeepCells = { out: { karte: [[x, y] …] }, rooms: { … } }. Der Tages-Loot (src/loot-spawn.js)
// und die Bungalow-Einrichtung (src/bungalow-items.js) legen dort nichts hin. Aufgerufen von build.js und build-game.js;
// die Datei ist ein Bauergebnis und gehört nicht nach src/.
const fs = require('fs'), path = require('path');
const DATA = path.join(__dirname, 'mapgen', 'data');
const read = (f) => { try { return JSON.parse(fs.readFileSync(path.join(DATA, f), 'utf8')); } catch (e) { return {}; } };
const data = () => ({ out: read('keep_cells.json'), rooms: read('room_cells.json') });
const write = (dst) => fs.writeFileSync(path.join(dst, 'keep-cells.js'), '// ERZEUGT von tools/keep-cells.js – nicht von Hand ändern.\nwindow.PPKeepCells = ' + JSON.stringify(data()) + ';\n', 'utf8');
module.exports = { data, write };
