// THE PIXEL CUP: einen neuen Kämpfer anlegen. Er ist danach sofort spielbar, mit einfachen Platzhalter-Fähigkeiten und geliehenen Blättern; dann ersetzt man ein Stück nach dem anderen.
// Aufruf: node arcade/the-pixel-cup/tools/neu.mjs <id, nur a–z> "<voller Name der Karte>" [Kürzel für PixelLab-Dateien, zwei bis drei Buchstaben] [Blätter leihen von, karian]
// Beispiel: node arcade/the-pixel-cup/tools/neu.mjs zora "Zora, the Example"
// Legt an: js/kaempfer/<id>/, tools/kaempfer/<id>.py, test/pixel-cup-<id>.test.js, geliehene sprites/<id>-*; erneuert die Sammellisten. Ändert sonst nichts.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { alle, erzeuge } from './listen.mjs';
const A = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), W = path.join(A, '..', '..'), [, , id, voll, kurz, leihe = 'karian'] = process.argv, halt = (t) => { console.error(t); process.exit(1); };
if (!/^[a-z]{2,14}$/.test(id || '') || !voll) halt('Aufruf: neu.mjs <id, nur a–z> "<voller Name der Karte>" [Kürzel] [Blätter leihen von]');
if (alle().includes(id)) halt(id + ' gibt es schon.');
const slug = (t) => t.toLowerCase().replace(/['’.,!?]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), karte = (t) => t.replace(/['’.,!?]/g, '').replace(/[^A-Za-z0-9]+/g, '_'), da = (p) => fs.existsSync(path.join(W, p));
const original = slug(voll), name = voll.split(/,| the /)[0].split(' ').pop(), skins = (JSON.parse(fs.readFileSync(path.join(W, 'data/skins.json'), 'utf8'))[voll] || []);
if (!da(`data/hero-animations/${original}.png`)) halt(`Keine Hero-Idle data/hero-animations/${original}.png. Ist „${voll}“ der genaue Name der Karte?`);
const KUERZEL = fs.readdirSync(path.join(A, 'tools/kaempfer')).filter(d => d.endsWith('.py')).map(d => /KUERZEL(?:, ORIGINAL)? = '(\w+)'/.exec(fs.readFileSync(path.join(A, 'tools/kaempfer', d), 'utf8'))?.[1]).concat('m', 'b', 'be', 'ka', 'id'), k = kurz || [id.slice(0, 2), id.slice(0, 3), id[0] + id.at(-1)].find(q => !KUERZEL.includes(q)); if (!k || KUERZEL.includes(k)) halt('Kürzel schon vergeben: ' + k);
const schreib = (p, t) => { const z = path.join(W, p); if (fs.existsSync(z)) halt(p + ' gibt es schon.'); fs.mkdirSync(path.dirname(z), { recursive: true }); fs.writeFileSync(z, t, { encoding: 'utf8' }); console.log('  ' + p); }, zitat = (t) => "'" + t.replace(/'/g, "\\'") + "'", P = id, SKINS = `{ ${skins.map(s => `'${slug(s)}': ${zitat(s)}`).join(', ')} }`.replace('{  }', '{}');
console.log(`${voll} → ${id}`); const O = `arcade/the-pixel-cup/js/kaempfer/${id}/`;
schreib(O + 'daten.js', `// THE PIXEL CUP: ${voll}, Daten. Nur Zahlen, Texte und kleine Rechnungen, KEINE Importe (wird als Erstes geladen). Was die Felder bedeuten: js/kaempfer/LIES-MICH.js.
export default {
  held: {
    name: ${zitat(name)}, voll: ${zitat(voll)}, lp: 140, musik: 'bartas', passiv: ['PASSIVE', 'PLACEHOLDER'],
    faehig: {
      w: { name: 'SHOT', art: 'physisch', vor: .16, nach: .42, schaden: 4, text: 'PLACEHOLDER: a slow shot straight ahead.' },
      a: { name: 'BURST', art: 'magisch', vor: .5, nach: .6, treff: .25, schaden: 9, text: 'PLACEHOLDER: hurls everybody nearby away.' },
      s: { name: 'RUSH', art: 'physisch', vor: .2, nach: .7, treff: .35, schaden: 5, text: 'PLACEHOLDER: a leap ahead that hits once.' },
      d: { name: 'PUNCH', art: 'physisch', vor: .1, nach: .42, treff: .14, schaden: 6, text: 'PLACEHOLDER: a quick punch.' },
    },
  },
  skins: ${SKINS},
  koerper: { gewicht: 'mittel', schwebt: 0, gang: 'lauf' },
  ausfall: 90, arm: 38, biegt: { w: 150, s: 80 },
  effekte: [],
  klaenge: { ${P}Schuss: ['schuss_boss', .8, 1], ${P}Stoss: ['explosion', .8, 1.2] },
  farbteile: {},
  raeumt: ['d', 34], stoert: [.18, 40],
  labor: {
    weite: { w: [0, 150, 10], a: [0, 42, 99], s: [0, 70, 14], d: [0, 30, 99] }, platz: { w: 90, a: 28, s: 50, d: 18 },
  },
};
`);
schreib(O + 'kern.js', `// THE PIXEL CUP: ${voll}, Wirkung der Fähigkeiten. Zeichnet nicht und läuft in Node. Die Haken erklärt js/kaempfer/LIES-MICH.js. PLATZHALTER: alles ersetzen.
import { abstand } from '../../kampf.js';
import { draussen } from '../../arenen.js';
import { zerstoere } from '../../falter.js';
import { treffDinge, dingBei, beschaedige } from '../../objekte.js';

export default {
  listen: ['${P}Schuesse'],      // {x, y, z, dx, dy, t, von, schaden}
  schlag: {
    w(k, f, dx, dy, T) { k.${P}Schuesse.push({ x: f.x + dx * 14, y: f.y + dy * 11, z: 12, dx, dy, t: 0, von: f, schaden: T('w') }); k.klang('${P}Schuss', f.x); },
    a(k, f, dx, dy, T) { k.klang('${P}Stoss', f.x); k.ruckeln = 5; k.zeige('staub', f.x, f.y, { ebene: 0, gross: true }); treffDinge(k, f.x, f.y, 36, T('a')); for (const a of k.erreichbar(f, f.x, f.y, 42)) { const x = a.x - f.x, y = a.y - f.y, l = Math.hypot(x, y) || 1, wie = k.trifft(a, T('a'), [x / l * 230, y / l * 184], 'schleudern', .22); if (wie && wie !== 'steckt') f.traf = f.seit; } },
    s(k, f, dx, dy, T) { f.vx = dx * 420; f.vy = dy * 336; k.klang('schwung', f.x); treffDinge(k, f.x + dx * 20, f.y + dy * 16, 16, T('s')); for (const a of k.erreichbar(f, f.x + dx * 26, f.y + dy * 20, 26)) k.haken(f, a, k.trifft(a, T('s'), [dx * 200, dy * 160], 'schleudern', .2)); },
    d(k, f, dx, dy, T) { k.klang('schwung', f.x); treffDinge(k, f.x + dx * 15, f.y + dy * 11, 12, T('d')); for (const a of k.erreichbar(f, f.x + dx * 15, f.y + dy * 11, 17)) k.haken(f, a, k.trifft(a, T('d'), [dx * 160, dy * 128], 'treffer', .12)); },
  },
  welt: [[50, (k, dt) => {
    for (const s of k.${P}Schuesse) {
      k.wer = s.von; s.t += dt; s.x += s.dx * 230 * dt; s.y += s.dy * 184 * dt; zerstoere(k, s.x, s.y, 9, s.von); const a = k.andere(s.von).find(q => !(q.schutz > 0) && abstand(q, s.x, s.y) < 10), d = a ? null : dingBei(k, s.x, s.y, 3); if (d) beschaedige(k, d, s.schaden); if (a) k.trifft(a, s.schaden, [s.dx * 100, s.dy * 80], 'treffer', .1, 1);
      if (a || d || s.t > .7 || draussen(k.arena, s.x, s.y, 12)) { s.weg = true; k.zeige('glitzer', s.x, s.y, { z: s.z, ebene: 2 }); }
    }
    k.wer = null; k.${P}Schuesse = k.${P}Schuesse.filter(s => !s.weg);
  }]],
};
`);
schreib(O + 'cpu.js', `// THE PIXEL CUP: ${voll}, als Computergegner: wie er spielt und wie die anderen auf ihn reagieren. c = die CPU (js/cpu.js), f = ihr Ziel, so wie sie es sieht. Die Haken erklärt js/kaempfer/LIES-MICH.js. PLATZHALTER.
import { abstand } from '../../kampf.js';

export default {
  waehle(c, f) {
    const { ich } = c, d = abstand(ich, f.x, f.y), [r, quer] = c.besteRichtung(f.x, f.y), laedt = c.laedt(f), offen = c.offen(f), z = c.zufall();
    if (ich.abbruch) return d < 30 && z < .6 ? ['d', r] : d < 66 && quer < 14 ? ['s', r] : null;      // getroffen: nachsetzen
    if (c.trupp(40) > 1 && z < .4) return ['a', r]; if (d < 28 && c.nah > c.zoegern) return z < .8 ? ['d', r] : ['a', r];
    if (d > 26 && d < 64 && quer < 12 && (laedt || offen || z < .25)) return ['s', r];
    if (quer < 9 && d > 34 && d < 150 && z < (laedt || offen ? .8 : .35)) return ['w', r]; return null;
  },
  naehe: [18, 24, 60, 90],
  dran: 22,
  warnt(c, f, h) { if (f.anim === 'a' && !f.vorbei && f.seit > c.reaktion) h.flieh(f.x, f.y, c.weite(f, 54, f.seit)); },
  gefahren: [[50, (c, h) => { for (const s of h.sichtbar(c.k.${P}Schuesse)) if (!c.harmlos(s) && s.t > .12 && c.geahnt(s, .4)) c.weicheAus(h, s, 90, 14); }]],
};
`);
schreib(O + 'bild.js', `// THE PIXEL CUP: ${voll}, Anzeige. B = Bild (js/bild.js), f = Figur, k = Kampf; alles in ganzen Pixeln und Palettenfarben. Die Haken erklärt js/kaempfer/LIES-MICH.js. PLATZHALTER.
export default {
  symbole: {
    w: ({ fx, fig }) => { fig('w', 'aktiv', 0, 12, 32); fx('glitzer', 1, 28, 18); }, a: ({ fig }) => fig('a', 'aktiv', 2, 17, 32), s: ({ fig }) => fig('s', 'an', 0, 15, 32), d: ({ fx, fig }) => { fx('faustknall', 1, 27, 18); fig('d', 'aktiv', 0, 12, 32); },
  },
  schatten: (B, k) => { for (const s of k.${P}Schuesse) B.ellipse(s.x, s.y, 4, 2, '#08060c', 8); },
  mitte: (B, k) => k.${P}Schuesse.map(s => [s.y, () => { B.ellipse(s.x, s.y - s.z, 4, 3.4, '#8b0d0d'); B.ellipse(s.x - 1, s.y - s.z - 1, 2.6, 2.2, '#ff8b1a', 12); B.ellipse(s.x - 1, s.y - s.z - 1, 1.2, 1, '#fff196'); }]),
  vorfuehrung: { fern: { w: 66, s: 44 }, wartet: ['${P}Schuesse'] },
};
`);
const ausschnitt = (k2) => { if (!da(`data/card-art/native/${k2}.png`)) console.log(`  ! Kartenbild data/card-art/native/${k2}.png nicht gefunden: Namen in PORTRAETS nachtragen`); return `('${k2}', 24, 12)`; };
schreib(`arcade/the-pixel-cup/tools/kaempfer/${id}.py`, `# -*- coding: utf-8 -*-
"""THE PIXEL CUP: Figur von ${voll}. Muster und Erklärung aller Felder: sett.py. Solange quellen/${id}/grund.png fehlt, überspringen die Werkzeuge ihn, und er trägt die geliehenen Blätter aus tools/neu.mjs.

Quellen: quellen/${id}/ (woher sie stammen, hier eintragen)."""
KUERZEL = '${k}'
ORIGINAL = '${original}'
PORTRAETS = {${[`'${id}': ${ausschnitt(karte(voll))}`, ...skins.map(s => `'${slug(s)}': ${ausschnitt('skin_' + karte(s))}`)].join(', ')}}      # (Kartenbild, linke obere Ecke des Ausschnitts): Kopf knapp unter dem oberen Rand, Gesicht mittig
SKINS = [${skins.map(s => `'${slug(s)}'`).join(', ')}]


def auswahl(alle):
    """Je Bewegung: b = {Richtung: (Saat, Bilder)}, dauer in ms je Bild, teile, marken (figuren.py, Kopf). Die Bilder nach Ansehen der PixelLab-Streifen wählen."""
    return {
        'idle': None,                                  # seine Hero-Idle (figuren.idle_standard oder ein eigenes idle(F))
        'lauf': dict(b=alle(1, [1] + list(range(4, 13))), dauer=[60] + [0] * 9, zyklus=760, teile={'an': [0, 1], 'schleife': [1, 9]}),
        'w': dict(b=alle(1, [1, 2, 3, 4, 6, 7]), dauer=[70, 70, 90, 90, 70, 60], teile={'an': [0, 2], 'aktiv': [2, 2], 'aus': [4, 2]}, marken={'schlag': 2}),
        'a': dict(b=alle(1, [1, 2, 3, 5, 6, 7, 9, 11]), dauer=[80, 80, 90, 60, 90, 100, 80, 70], teile={'an': [0, 3], 'aktiv': [3, 3], 'aus': [6, 2]}, marken={'schlag': 3}),
        's': dict(b=alle(1, [1, 2, 3, 5, 6, 7, 9, 11]), dauer=[80, 80, 90, 60, 90, 100, 80, 70], teile={'an': [0, 3], 'aktiv': [3, 3], 'aus': [6, 2]}, marken={'schlag': 3}),
        'd': dict(b=alle(1, [1, 2, 4, 5, 6, 7]), dauer=[50, 50, 60, 70, 60, 60], teile={'an': [0, 2], 'aktiv': [2, 2], 'aus': [4, 2]}, marken={'schlag': 2}),
        'treffer': dict(b=alle(1, [2, 3, 4, 6, 7]), dauer=[40, 90, 90, 70, 60], teile={'an': [0, 1], 'schleife': [1, 2], 'aus': [3, 2]}),
        'schleudern': dict(b=alle(1, [1, 2, 3, 4, 5, 6, 8, 9, 10, 11]), dauer=[40, 45, 75, 75, 75, 75, 70, 80, 80, 70], teile={'an': [0, 2], 'schleife': [2, 4], 'aus': [6, 4]}),
        'wackeln': dict(b=alle(1, list(range(8))), dauer=[75] * 8, teile={'schleife': [0, 8]}),
        'ko': dict(b=alle(1, [1, 2, 3, 4, 5, 6, 7, 8, 9, 12]), dauer=[60, 60, 70, 70, 70, 80, 80, 90, 200, 400], teile={'an': [0, 9], 'schleife': [9, 1]}),
        'sieg': dict(b={'s': (1, [1, 2, 3, 4, 5, 6, 7])}, dauer=[90, 90, 90, 300, 300, 300, 300], teile={'an': [0, 3], 'schleife': [3, 4]}),
    }


# ── PixelLab (Rezept: pixellab.py): WER, POSE, REIN, BEWEGUNGEN wie in sett.py ──
`);
schreib(`test/pixel-cup-${id}.test.js`, `'use strict';
// The Pixel Cup: ${voll}. Erst die Standardprüfung (test/pixel-cup/hilfe.js), dann eigene Tests für alles, was nur er kann. Muster: pixel-cup-sett.test.js.
const test = require('node:test');
const assert = require('node:assert');
const { standard, modul, bis, warte, mit, mitFels } = require('./pixel-cup/hilfe');

standard('${id}');

test('${name}, W: PLATZHALTER', async () => { const [k, a, b] = await mit(['${id}', 100], ['bartas', 180, 4]); assert.ok(k.faehigkeit(a, 'w', 0)); assert.ok(bis(k, () => b.lp < b.lpMax, 2)); });
`);
const B = path.join(A, 'sprites'), hat = (n) => fs.existsSync(path.join(B, n + '.png')); for (const b of ['idle', 'lauf', 'w', 'a', 's', 'd', 'treffer', 'schleudern', 'wackeln', 'ko', 'sieg']) { const q = `${leihe}-${b === 's' ? 'a' : b}`; if (!hat(q)) halt('Kein Blatt zum Leihen: ' + q); for (const look of [id, ...skins.map(slug)]) fs.copyFileSync(path.join(B, q + '.png'), path.join(B, `${look}-${b}.png`)); const m = JSON.parse(fs.readFileSync(path.join(B, q + '.json'), 'utf8')); m.sheet = `${id}-${b}.png`; m.geliehen = leihe; delete m.hand; delete m.klinge; fs.writeFileSync(path.join(B, `${id}-${b}.json`), JSON.stringify(m), { encoding: 'utf8' }); }
for (const look of [id, ...skins.map(slug)]) fs.copyFileSync(path.join(B, `portraet-${leihe}.png`), path.join(B, `portraet-${look}.png`));
for (const [d, t] of Object.entries(erzeuge())) fs.writeFileSync(path.join(A, d), t, { encoding: 'utf8' });
console.log(`Geliehene Blätter von ${leihe}. Jetzt: python3 arcade/the-pixel-cup/tools/portraets.py (Ausschnitt prüfen), dann arcade/the-pixel-cup/CLAUDE.md, „Ein neuer Kämpfer“.`);
