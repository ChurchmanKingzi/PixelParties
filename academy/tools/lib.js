// Gemeinsames Laden der Szenen-Dateien (src/NN-*.js) für dump/lint/sim/build.
const fs = require('fs'), path = require('path'), vm = require('vm');
// src/ ist nach Themen in Unterordner gegliedert (core/, story/, quests/ …). Alle Werkzeuge listen Dateien NUR über diese Helfer:
// Pfade kommen relativ zu src/ zurück („story/46g-lunch.js“), sortiert nach dem DATEINAMEN — die Ladereihenfolge hängt also
// allein an den Nummern-Präfixen, nicht am Ordner. Dateinamen sind über alle Ordner hinweg eindeutig (Fehler sonst), und alles
// außer den Szenen wird flach nach public/academy/ ausgeliefert (<script src="name.js"> in _tail.html bleibt gleich).
function walk(dir, rel = '') {
  const out = [];
  for (const e of fs.readdirSync(path.join(dir, rel), { withFileTypes: true })) {
    if (e.name.startsWith('.')) continue;
    const r = rel ? rel + '/' + e.name : e.name;
    if (e.isDirectory()) out.push(...walk(dir, r)); else out.push(r);
  }
  return out;
}
const byName = (a, b) => { const x = path.basename(a), y = path.basename(b); return x < y ? -1 : x > y ? 1 : 0; };
function all(dir) {
  const L = walk(dir).sort(byName), seen = {};
  for (const f of L) { const b = path.basename(f); if (seen[b]) throw new Error('Dateiname doppelt in ' + dir + ': ' + seen[b] + ' und ' + f + ' — nach einem Merge liegt meist eine alte Kopie\n  noch flach in src/: eigene Änderungen in die Datei im Unterordner übertragen (erzeugte Dateien einfach neu erzeugen), alte Kopie löschen. Ordnerstruktur: CLAUDE.md'); seen[b] = f; }
  return L;
}
function files(dir) { return all(dir).filter(f => /^\d.*\.js$/.test(path.basename(f))); }          // Szenen-Dateien (NN-*.js)
function support(dir) { return all(dir).filter(f => /\.(js|json)$/.test(f) && !/^\d/.test(path.basename(f))); }   // Beidateien
function find(dir, name) { const f = all(dir).find(f => path.basename(f) === name); if (!f) throw new Error(name + ' nicht in ' + dir); return path.join(dir, f); }
function strip(s) { return s.replace(/^<script>/, '').replace(/<\/script>\s*$/, ''); }
function load(dir) {
  const STORY = { world: null, scenes: {}, order: [], from: {} };
  const ctx = { console, STORY };
  vm.createContext(ctx);
  vm.runInContext(`function defineWorld(def){const prev=STORY.world||{},d=def||{},m=Object.assign({},prev,d);m.locations=Object.assign({},prev.locations||{},d.locations||{});m.cast=Object.assign({},prev.cast||{},d.cast||{});m.events=(prev.events||[]).concat(d.events||[]);STORY.world=m;}
  var __file='';function defineScene(id,def){STORY.scenes[id]=Object.assign({id},def);if(STORY.order.indexOf(id)<0)STORY.order.push(id);STORY.from[id]=__file;}
  var window={},DATA={people:{},alias:{},followers:{}};`, ctx);
  for (const f of files(dir)) {
    vm.runInContext('__file=' + JSON.stringify(path.basename(f)), ctx);   // Herkunft = Dateiname (ohne Ordner)
    try { vm.runInContext(strip(fs.readFileSync(path.join(dir, f), 'utf8')), ctx, { filename: f }); } catch (e) { console.error('FEHLER in ' + f + ': ' + e.message); process.exitCode = 1; }
  }
  Object.defineProperty(STORY, '__ctx', { value: ctx });                 // für Werkzeuge, die Zustand setzen (talkplaces.js)
  return STORY;
}
// Zerlegt eine Szenen-Datei in Blöcke: [{ id|null, text }] — Szenen beginnen mit ^scene("id", { und enden mit ^});
function blocks(text) {
  const L = text.split('\n'), out = []; let cur = [], id = null;
  const push = () => { if (cur.length) out.push({ id, text: cur.join('\n') }); cur = []; id = null; };
  for (const l of L) {
    const m = /^scene\("([^"]+)",\s*\{/.exec(l);
    if (m) { push(); id = m[1]; cur.push(l); if (/^scene\(.*\}\);\s*$/.test(l)) push(); continue; }
    cur.push(l);
    if (id && /^\}\);\s*$/.test(l)) push();
  }
  push(); return out;
}
module.exports = { files, support, find, all, strip, load, blocks };
