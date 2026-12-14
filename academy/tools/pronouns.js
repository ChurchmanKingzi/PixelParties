// Pronomen der Karten-Heroes in Kampagnentexten:  node academy/tools/pronouns.js [--list]
// Spielgestalter 14.12.2026: „Freddie nennt Mizune ‚she‘. Mizune ist männlich, Tarleinn ist weiblich. Das muss global sichergestellt
// und getestet werden.“ Geprüft wird jeder Text (String-Literal in academy/src, String-Wert in academy/pa-data.json), der einen der
// Namen nennt: Steht im selben Satz oder im nächsten Satz ein Pronomen des falschen Geschlechts, ist das ein Treffer. Treffer, bei denen
// das Pronomen nachweislich jemand anderen meint (Freddie, die Mizune spielt; Chuck, der mit Tarleinn reiste; Rowans Online-Name
// Best_Tarleinn zählt gar nicht), stehen geprüft in OK unten (Datei + Satzausschnitt). Ändert sich ein solcher Satz, meldet das
// Werkzeug ihn neu: dann lesen, ob das Pronomen den Hero meint, und entweder den Text richtigstellen oder den Ausschnitt in OK
// eintragen (--list zeigt alle Treffer im Eintragsformat). Neue Heroes mit festem Geschlecht in HEROES eintragen.
// Exit-Code 1 bei ungeprüften Treffern (npm test: test/academy-writing.test.js).
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const SRC = path.join(ROOT, 'src');

// Name → Geschlecht des Heroes ("m": he/him/his, "f": she/her)
const HEROES = { Mizune: 'm', Tarleinn: 'f' };
const WRONG = { m: /\b(she|her|hers|herself)\b/, f: /\b(he|him|his|himself)\b/i };
// Nicht der Hero: Rowans Online-Name, die Karte „Guardian Beast She“
const MASK = [/Best_Tarleinn/g, /Guardian Beast She/g];
// Erzeugte Dateien (werden aus pa-data.json gebaut und dort geprüft)
const SKIP = new Set(['07-knowledge.js', 'fnd-data.js', 'gift-hints.js', 'cards.json']);

// Geprüfte Ausnahmen: [Datei, Ausschnitt]; der Ausschnitt muss im gemeldeten Satzfenster vorkommen.
const OK = [
  // Freddie spielt Mizune („her games“, „she holds the cards“)
  ['pa-data.json', 'goggles pushed up on her forehead'],
  ['pa-data.json', "Silent Water Mizune wins her games while she 'just holds the cards'"],
  ['pa-data.json', 'who does the winning; she plays fast'],
  ['pa-data.json', 'Her deck leans on Silent Water Mizune; she says Mizune does everything'],
  ['pa-data.json', "Her deck leans on Mizune, who wins her games while she 'just holds the cards'"],
  ['pa-data.json', 'she went up'],
  ['36-stern-b.js', 'I get to show off Mizune'],
  ['36-stern-b.js', 'Read her from her gear'],
  ['36-stern-b.js', 'Mizune can cast that.\\" She considers'],
  ['36-stern-b.js', "Mizune did that! I'll tell him.\\\" She pats the deck box"],
  ['47-placement-afternoon.js', 'like a proud aunt.\\" She turns the sketchbook round'],
  // Rana und Noor spielen gegen Rowan mit Mizune (Puzzles, Pläne)
  ['pa-data.json', 'Punish Mizune while her gold is spent'],
  ['pa-data.json', 'behind a face-down card she has not paid for'],
  ['pa-data.json', 'Her summoner.'],
  ['pa-data.json', 'she adds it back and draws'],
  ['pa-data.json', 'Bakhm, Alleria and Mizune'],
  // Chuck reiste mit Tarleinn („as though he had been there“)
  ['pa-data.json', 'as though he had been there'],
  ['pa-data.json', "that he tells in class 'as if he had been there'"],
  ['pa-data.json', 'how he and Tarleinn crossed the Sandlands'],
  ['pa-data.json', 'prouder to lose to anyone since Tarleinn'],
  ['pa-data.json', 'his journey with Tarleinn really happened'],
  ['pa-data.json', 'what he confided'],
  ['pa-data.json', 'his story of a long journey with Tarleinn the Traveler is literally true'],
  ['pa-data.json', 'crossing the Sandlands with someone called Tarleinn'],
  ['50-orientation.js', 'He was there; you can hear that he was there'],
  ['56-arc1-closed.js', 'he tells a story about Tarleinn'],
  ['92-farewell-lines.js', 'He laughs and heaves himself up'],
  // Viktor, Hob und Duellgegner, deren Pronomen sie selbst meinen
  ['57-arc1-rope.js', '\\"Tarleinn.\\" He looks, briefly'],
  ['96-travel.js', 'Tell him Tarleinn takes the long way round'],
  ['pa-data.json', 'He plays slowly and well'],
  ['pa-data.json', 'He says a deck without horses'],
  ['pa-data.json', "spend the rest on his last Hero"],
  ['pa-data.json', 'He keeps one card apart'],
  ['pa-data.json', 'his other Heroes are down'],
  ['pa-data.json', 'Snow Cannon back at him'],
  ['pa-data.json', 'slides into his own zone'],
  ['pa-data.json', 'The splash hurts him as much as you'],
];

// ── Texte sammeln ──
function jsStrings(code) {
  const out = []; const re = /"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`|'((?:[^'\\\n]|\\.)*)'/g; let m;
  while ((m = re.exec(code))) { const s = m[1] != null ? m[1] : m[2] != null ? m[2] : m[3]; if (s && /[A-Za-z]{3}/.test(s)) out.push({ s, at: code.slice(0, m.index).split('\n').length }); }
  return out;
}
function jsonStrings(o, out, p) {
  if (typeof o === 'string') out.push({ s: o, at: p });
  else if (Array.isArray(o)) o.forEach((v, i) => jsonStrings(v, out, p + '/' + i));
  else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) jsonStrings(v, out, p + '/' + k);
  return out;
}
function units() {
  const all = [];
  for (const r of require('./lib').all(SRC)) {
    const f = path.basename(r);
    if (SKIP.has(f) || !/\.(js|html)$/.test(f)) continue;
    for (const u of jsStrings(fs.readFileSync(path.join(SRC, r), 'utf8'))) all.push(Object.assign(u, { file: f }));
  }
  for (const u of jsonStrings(JSON.parse(fs.readFileSync(path.join(ROOT, 'pa-data.json'), 'utf8')), [], '')) all.push(Object.assign(u, { file: 'pa-data.json' }));
  return all;
}

// ── Prüfen: Satz mit dem Namen und der folgende Satz ──
function hits() {
  const out = [];
  for (const u of units()) {
    let s = u.s; for (const m of MASK) s = s.replace(m, '~'.repeat(4));
    for (const [name, g] of Object.entries(HEROES)) {
      const re = new RegExp(name, 'g'); let m;
      while ((m = re.exec(s))) {
        const before = s.slice(0, m.index), b0 = Math.max(before.lastIndexOf('. '), before.lastIndexOf('! '), before.lastIndexOf('? ')) + 1;
        const rest = s.slice(m.index), ends = [...rest.matchAll(/[.!?](?:\\?["”'])?\s/g)].map(x => x.index + x[0].length);
        const win = s.slice(b0, m.index + (ends[1] || rest.length));
        if (!WRONG[g].test(win)) continue;
        if (OK.some(([f, cut]) => f === u.file && win.includes(cut))) continue;
        out.push({ file: u.file, at: u.at, name, win: win.trim() });
      }
    }
  }
  return out;
}

if (require.main === module) {
  const h = hits();
  for (const x of h) console.log((process.argv.includes('--list') ? '' : 'FALSCHES PRONOMEN? ') + x.file + ':' + x.at + ' [' + x.name + '] ' + x.win.slice(0, 300));
  console.log('pronouns: ' + h.length + ' ungeprüfte Treffer (Mizune: he/him, Tarleinn: she/her)');
  process.exit(h.length ? 1 : 0);
}
module.exports = { hits, HEROES };
