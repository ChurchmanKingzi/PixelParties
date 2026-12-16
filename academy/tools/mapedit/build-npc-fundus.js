// Legt für jede Figur der Kampagne ein gemeinsames Ereignis „npc_<id>“ im Fundus des Karten-Editors an (maps/_bundle.json › common.events):
// ein Ereignis mit der Figur als Aussehen und einer Ansprech-Seite, die den Befehl „Figur spricht“ (npcTalk) ausführt – also genau das, was
// die Kampagne für diese Figur gerade vorsieht (Gesprächsstufe, Ort, Uhrzeit, Fragerunden, Duell-/Geschenkmenü). Wer „Inya“ irgendwo
// absetzt, erbt diese Seite und kann mit eigenen Seiten darüber Ausnahmen setzen (die späteren Seiten gewinnen).
// Vorhandene Fundus-Ereignisse (auch von Hand geänderte) bleiben unberührt; es kommen nur fehlende dazu.
// Aufruf:  node academy/tools/mapedit/build-npc-fundus.js [/pfad/zum/repo]
const fs = require('fs'), path = require('path');
const root = path.resolve(process.argv[2] || '.');
const MAP = path.join(root, 'public/academy/assets/map');
const gd = JSON.parse(fs.readFileSync(path.join(MAP, 'lib/gamedata.json'), 'utf8'));
const f = path.join(MAP, 'maps/_bundle.json');
let b = { v: 1, maps: {} }; try { const j = JSON.parse(fs.readFileSync(f, 'utf8')); if (j && j.maps) b = j; } catch (e) { }
b.common = b.common || { events: [] }; b.common.events = b.common.events || [];
const have = new Set(b.common.events.map(e => e.id)); let n = 0;
for (const [id, name] of gd.people) {
  if (id === 'rowan' || !/^[a-z0-9_]+$/.test(id) || have.has('npc_' + id)) continue;
  b.common.events.push({ id: 'npc_' + id, name, x: 0, y: 0, who: id, look: { k: 'person', who: id }, route: null, fundus: true,
    pages: [{ cond: {}, trig: 'talk', cmds: [{ t: 'npcTalk', who: id }] }] });
  n++;
}
fs.mkdirSync(path.dirname(f), { recursive: true });
fs.writeFileSync(f, JSON.stringify(b));
console.log('Fundus:', b.common.events.length, 'Ereignisse (' + n + ' neu) →', path.relative(root, f));
