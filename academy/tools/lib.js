// Gemeinsames Laden der Szenen-Dateien (src/NN-*.js) für dump/lint/sim/build.
const fs = require('fs'), path = require('path'), vm = require('vm');
function files(dir) { return fs.readdirSync(dir).filter(f => /^\d.*\.js$/.test(f)).sort(); }
function strip(s) { return s.replace(/^<script>/, '').replace(/<\/script>\s*$/, ''); }
function load(dir) {
  const STORY = { world: null, scenes: {}, order: [], from: {} };
  const ctx = { console, STORY };
  vm.createContext(ctx);
  vm.runInContext(`function defineWorld(def){const prev=STORY.world||{},d=def||{},m=Object.assign({},prev,d);m.locations=Object.assign({},prev.locations||{},d.locations||{});m.cast=Object.assign({},prev.cast||{},d.cast||{});m.events=(prev.events||[]).concat(d.events||[]);STORY.world=m;}
  var __file='';function defineScene(id,def){STORY.scenes[id]=Object.assign({id},def);if(STORY.order.indexOf(id)<0)STORY.order.push(id);STORY.from[id]=__file;}
  var window={},DATA={people:{},alias:{},followers:{}};`, ctx);
  for (const f of files(dir)) {
    vm.runInContext('__file=' + JSON.stringify(f), ctx);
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
module.exports = { files, strip, load, blocks };
