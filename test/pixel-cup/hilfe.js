'use strict';
// The Pixel Cup: gemeinsame Hilfen für die Tests der Kämpfer und die STANDARDPRÜFUNG, die jeder neue Kämpfer besteht. Ein neuer Kämpfer bekommt test/pixel-cup-<id>.test.js (Muster: pixel-cup-sett.test.js):
//   const { standard, mit, … } = require('./pixel-cup/hilfe'); standard('zora');      dazu eigene Tests für alles, was nur er kann.
// Gemessen wird er immer gegen die sechs Referenz-Kämpfer, nie gegen andere Neue (tools/listen.mjs).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const WURZEL = path.join(__dirname, '..', '..'), A = path.join(WURZEL, 'arcade', 'the-pixel-cup'), S = path.join(A, 'sprites');
const REFERENZ = ['monia', 'bartas', 'beato', 'karian', 'ida', 'sett'];
const lies = (p) => fs.readFileSync(path.join(A, p), 'utf8'), blatt = (n) => JSON.parse(fs.readFileSync(path.join(S, n + '.json'), 'utf8'));
const werkzeug = (n) => import(pathToFileURL(path.join(A, 'tools', n + '.mjs')).href), modul = (n) => import(pathToFileURL(path.join(A, 'js', n + '.js')).href);
const lade = async () => ({ ...await modul('kampf'), ...await modul('figur') });
/** Zufall mit fester Saat. */
const wuerfel = (a) => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
/** FIGUREN / KNECHTE: Name → seine Blätter; gefüllt, bevor der erste Test läuft. */
const FIGUREN = {}, KNECHTE = {};
test.before(async () => { const { KOEPFE, DIENER, bewegungen } = await modul('helden'); for (const id of KOEPFE) FIGUREN[id] = bewegungen(id); for (const [id, d] of Object.entries(DIENER)) KNECHTE[id] = d.bewegungen; });
const lager = {}; const blaetter = () => Object.fromEntries(Object.entries({ ...FIGUREN, ...KNECHTE }).map(([f, l]) => [f, Object.fromEntries(l.map(a => [a, lager[f + a] || (lager[f + a] = blatt(f + '-' + a))]))]));
const bis = (k, fn, max = 6) => { for (let i = 0; i < max * 60; i++) { if (fn()) return true; k.schritt(); } return false; };
const warte = (k, n) => { for (let i = 0; i < n * 60; i++) k.schritt(); };
/** await mit(['sett', 60], ['bartas', 200, 4]) → [Kampf, Sett, Bartas]; je [id, x, Blick 0–7, y]. */
async function mit(...L) { const { Kampf } = await lade(), k = new Kampf(blaetter(), undefined, wuerfel(5)); return [k, ...L.map(([id, x, b = 0, y = 110]) => k.dazu(id, x, y, b))]; }
/** Dasselbe, dazu steht bei (160, 110) ein fertiger Fels des Ersten: [Fels, Kampf, …]. */
async function mitFels(...L) { const r = await mit(...L), { neuesDing } = await modul('objekte'), d = neuesDing(r[0], 'fels', r[1], 0, 0, 160, 110); d.t = 2; return [d, ...r]; }
const gruppe = async (ids, o = {}) => { const { Duell } = await modul('duell'); return new Duell(blaetter(), { arena: 'ring', kaempfer: ids.map((id, i) => ({ id, ...(o.teams ? { team: o.teams[i] } : {}) })) }, ids.map((_, i) => (i || !o.spieler ? { zufall: wuerfel(o.saat || 3) } : null))); };

/** Was jeder Kämpfer können muss. o.keinDing: Tasten, die mit Absicht keinem Ding schaden (Begründung als Text: { a: 'heilt nur' }); o.anders: Tasten, deren Länge nicht vor + nach ist (gehaltene Tasten …); o.saat. */
function standard(id, o = {}) {
  const T = [...'wasd'], keinDing = o.keinDing || {}, anders = o.anders || {}, saat = o.saat || 0;
  test(`${id}, Steckbrief: Werte, Texte, Klänge, Musik, Porträts und Labor sind vollständig`, async () => {
    const { HELDEN, looks } = await modul('helden'), { DATEN } = await modul('kaempfer/alle-daten'), { KOPF } = await modul('kaempfer/alle-cpu'), { BILD } = await modul('kaempfer/alle-bild'), { KERN } = await modul('kaempfer/alle-kern'), h = HELDEN[id], d = DATEN[id]; assert.ok(h, 'nicht in alle-daten.js: tools/listen.mjs laufen lassen');
    assert.ok(h.name && h.voll && h.passiv.length === 2 && h.lp % 10 === 0 && h.lp >= 60 && h.lp <= 220, 'Name, Passive, HP (Vielfache von 10)'); assert.ok(fs.existsSync(path.join(WURZEL, `public/music/bgm_${h.musik}.ogg`)), 'Musik ' + h.musik); assert.deepStrictEqual(Object.keys(h.faehig), T.slice(0, 1).concat('a', 's', 'd'));
    for (const t of T) { const q = h.faehig[t]; assert.ok(['magisch', 'physisch'].includes(q.art), t + ': art'); assert.ok(q.name.length <= 24 && q.text.length <= 64, `${t}: Text zu lang für zwei Zeilen`); for (const n of ['vor', 'nach', 'schaden']) assert.ok(q[n] !== undefined, `${t}: ${n}`); assert.ok(typeof BILD[id].symbole[t] === 'function', t + ': Symbol in bild.js'); assert.ok(d.labor.weite[t].length === 3 && d.labor.platz[t] > 0, t + ': labor'); }
    for (const q of Object.values(d.klaenge || {})) { const n = Array.isArray(q) ? `arcade/moe-wars/klaenge/${q[0]}.ogg` : `public/sounds/${q.spiel}.ogg`; assert.ok(fs.existsSync(path.join(WURZEL, n)) || fs.existsSync(path.join(WURZEL, n.replace('.ogg', '_1.ogg'))), 'Klang fehlt: ' + n); }
    for (const e of d.effekte || []) blatt('fx-' + e); for (const l of looks(id)) assert.ok(fs.existsSync(path.join(S, `portraet-${l}.png`)), l + ': Porträt'); assert.strictEqual(typeof KOPF[id].waehle, 'function'); assert.ok(KERN[id].schlag.d && KERN[id].schlag.w, 'kern.js: schlag');
  });
  test(`${id}, Aktionen: Startup und End-Lag wie angegeben, danach sofort wieder bereit; man kann ihn mitten darin stören`, async () => {
    for (const t of T) {
      const [k, f] = await mit([id, 160]), q = k.werte(f, t); assert.ok(k.faehigkeit(f, t, 2), t); const ganz = f.gesamt; assert.ok(!k.faehigkeit(f, t), t + ': nicht mitten in der Aktion'); let n = 0, schlag = 0; while (!f.bereit && n < 600) { k.schritt(); n++; if (!schlag && f.zugeschlagen) schlag = n; } assert.ok(n < 600, t + ' endet nie');
      if (!anders[t]) { assert.ok(n / 60 > q.vor + q.nach - .13 && n / 60 < Math.max(ganz, q.vor + q.nach) + .75, `${t}: ${(n / 60).toFixed(2)} s statt ${(q.vor + q.nach).toFixed(2)}`); assert.ok(Math.abs(schlag / 60 - q.vor) < .1, `${t}: Schlag nach ${(schlag / 60).toFixed(2)} statt ${q.vor}`); }
      const [k2, a, b] = await mit([id, 160], ['bartas', 260, 4]); k2.faehigkeit(a, t, 0); k2.schritt(); k2.wer = b; k2.trifft(a, 1, [200, 0], 'schleudern', .2); assert.strictEqual(a.anim, 'schleudern', t + ': ein Wurf bricht ihn ab'); warte(k2, 2); assert.ok(a.bereit, t + ': hängt nach der Unterbrechung');
    }
  });
  test(`${id}, Objekte: Was einen Kämpfer trifft, trifft und beschädigt auch einen Fels`, async () => {
    const { HELDEN } = await modul('helden'); for (const t of T) { if (keinDing[t] || !(Math.max(...[HELDEN[id].faehig[t].schaden].flat()) > 0)) continue; let heil = true; for (const weg of [22, 34, 50, 75, 100]) for (const dreh of [0, 1, 7]) { if (!heil) break; const [fels, k, , f] = await mitFels(['karian', 20, 0, 40], [id, 160 - weg]); k.faehigkeit(f, t, dreh); f.gedrueckt = t; warte(k, 2.5); heil = fels.hp === fels.hpMax && !fels.weg; } assert.ok(!heil, t + ': tut keinem Ding etwas (treffDinge, dingBei + beschaedige; objekte.js)'); }
  });
  test(`${id}, Kampf: gegen alle sechs endet jede Runde, er bleibt auf der Fläche, jeder Schaden hat einen Verursacher, seine CPU nutzt alle vier Fähigkeiten, und er ist weder chancenlos noch unschlagbar`, async () => {
    const { Kampf } = await lade(), { Cpu } = await modul('cpu'), { ARENEN, plaetze, draussen } = await modul('arenen'), { DT } = await modul('figur'), B = blaetter(), benutzt = new Set(); let siege = 0, n = 0, zaeh = 0;
    for (const [gi, g] of REFERENZ.entries()) for (let r = 0; r < 6; r++) {
      const arena = ARENEN[Object.keys(ARENEN)[(gi + r) % 3]], z = wuerfel(saat + gi * 100 + r), k = new Kampf(B, arena, z), [p, q] = plaetze(arena), L = [k.dazu(id, ...(r % 2 ? q : p), 0), k.dazu(g, ...(r % 2 ? p : q), 4, g, 'g')], C = L.map(f => new Cpu(k, f, { zufall: z })), ab = k.zieheAb; let t = 0; k.zieheAb = function (a, x, von = this.wer, ...y) { assert.ok(von && this.figuren.includes(von), `Schaden ohne Verursacher an ${a.id} (k.wer setzen)`); return ab.call(this, a, x, von, ...y); };
      for (; t < 180 && L.every(f => f.anim !== 'ko'); t += DT) { const E = C.map(c => c.schritt(DT)); L.forEach((f, i) => { const e = E[i]; f.gedrueckt = e.halt; if (e.taste && k.faehigkeit(f, e.taste, e.blick) && !i) benutzt.add(e.taste); f.gehe(e.x, e.y); assert.ok(!draussen(arena, f.x, f.y, .01), f.id + ' verlässt die Fläche'); assert.ok(Number.isFinite(f.x + f.y + f.lp)); }); k.schritt(DT); k.klaenge.length = k.fx.length = 0; }
      n++; if (t >= 180) zaeh++; siege += L[0].anim === 'ko' ? 0 : L[1].anim === 'ko' ? 1 : .5;
    }
    assert.ok(zaeh <= 2, `${zaeh} von ${n} Runden ohne Ende`); assert.deepStrictEqual([...benutzt].sort(), ['a', 'd', 's', 'w'], 'seine CPU drückt nicht alles'); assert.ok(siege / n > .25 && siege / n < .75, `gewinnt ${Math.round(siege / n * 100)} % gegen die sechs (Feinabstimmung: tools/paarung.mjs, tools/labor.mjs)`);
  });
  test(`${id}, Kein Festnageln: Wer pausenlos dieselbe Taste drückt, hält niemanden länger als gut eine Sekunde hilflos`, async () => {
    const { Kampf, abstand, richtung } = await lade(), { ARENEN } = await modul('arenen'), { DATEN } = await modul('kaempfer/alle-daten'); for (const t of T) for (const opfer of ['monia', 'bartas']) {
      const k = new Kampf(blaetter(), ARENEN.ring, wuerfel(3)), a = k.dazu(id, 150, 135, 0), b = k.dazu(opfer, 190, 135, 4), nah = DATEN[id].labor.platz[t]; k.ewig = true; let am = 0, frei = 0; for (let i = 0; i < 720; i++) { const d = abstand(a, b.x, b.y); a.gedrueckt = t; if (d < nah * 1.3) k.faehigkeit(a, t, richtung(b.x - a.x, b.y - a.y)); if (d > nah * .8) a.gehe(b.x - a.x, (b.y - a.y) / .8); else a.gehe(0, 0); b.gehe(0, 0); k.schritt(); if (b.bereit || (b.katze > 0 && !b.hilflos)) { frei++; am = 0; } else am++; assert.ok(am < 72, `${t} hält ${opfer} ${(am / 60).toFixed(2)} s fest`); } assert.ok(frei / 720 > .33, `${opfer} ist gegen ${t} nur ${Math.round(frei / 7.2)} % der Zeit handlungsfähig`);
    }
  });
  test(`${id}, Kein Cheese: Gegen jede stumpfe Dauer-Taktik hilft etwas, blind hämmern verliert`, async () => {
    const { runde } = await werkzeug('labor'), B = blaetter(), rate = (a, b, n = 12, ab = 0) => { let s = 0; for (let i = ab; i < ab + n; i++) s += i % 2 ? 1 - runde(B, b, a, i + 300 + saat).s : runde(B, a, b, i + 300 + saat).s; return s / n; };
    for (const mo of ['nur W', 'nur A', 'nur S', 'nur D', 'blind hämmern']) for (const g of ['monia', 'bartas', 'karian']) {
      const L = []; for (const gegen of ['ausgeglichen', 'Abstand halten', 'Rein und raus', 'nur D', 'Wegstoßen', 'nur S', 'nur A', 'nur W']) { L.push([rate([g, gegen], [id, mo]), gegen]); if (L.at(-1)[0] > .6) break; } L.sort((x, y) => y[0] - x[0]); let [best, wer] = L[0]; if (best <= .6) { best = 0; for (const [, gegen] of L.slice(0, 2)) { const r = rate([g, gegen], [id, mo], 48, 50); if (r > best) [best, wer] = [r, gegen]; } }      // knapp: mit mehr Runden nachmessen, zwölf schwanken stark
      assert.ok(best > .45, `„${mo}“ gegen ${g}: bester Konter (${wer}) gewinnt nur ${Math.round(best * 100)} %`);
    }
  });
  test(`${id}, zu viert und im Team: Runden enden, Partner tun sich nichts`, async () => {
    for (const [nr, [ids, teams]] of [[[id, 'bartas', 'beato', 'monia'], null], [[id, 'ida', 'sett', 'karian'], [0, 0, 1, 1]], [[id, id, 'monia', 'bartas'], [0, 0, 1, 1]], [[id, id, id], null]].entries()) {
      const d = await gruppe(ids, { teams, saat: nr + 3 + saat }), ab = d.k.zieheAb; let t = 0; d.k.zieheAb = function (a, n, von = this.wer, ...y) { assert.ok(von === a || von.team !== a.team, `${von.id} verletzt seinen Partner`); return ab.call(this, a, n, von, ...y); }; while (d.phase !== 'ko' && t < 150) { d.schritt(); d.k.fx.length = d.k.klaenge.length = 0; t += 1 / 60; } assert.strictEqual(d.phase, 'ko', ids.join() + ' hängt');
    }
  });
}
module.exports = { WURZEL, A, S, REFERENZ, FIGUREN, KNECHTE, lies, blatt, werkzeug, modul, lade, wuerfel, blaetter, bis, warte, mit, mitFels, gruppe, standard };
