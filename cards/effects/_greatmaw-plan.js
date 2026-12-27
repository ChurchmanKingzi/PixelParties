// ═══════════════════════════════════════════
//  OPFER-PLANER der CPU für Greatmaws mit Nero Zira (benutzt von `_leitplanke-greatmaw.js`)
//
//  Rechnet einen ganzen Zug an einem kleinen Abbild durch (Strahlsuche): Creatures legen (Gratis-Harpyformer, Remora, die eine Aktion), Daggers anlegen, Golden Ankh,
//  Greatmaw Shark, jedes Infected, Field Standard und Rocket Fist — wann, mit welchem Opfer, und ob die Daggers bei diesem Opfer zuschlagen oder auf ein späteres
//  (mit mehr Attack) warten. Gebucht werden Kills, Schaden, Ziras dauerhafte Attack und was für die nächsten Züge liegen bleibt.
// ═══════════════════════════════════════════

'use strict';

const { usesLeft } = require('./_charges');

const INFECTED = 'Infected Greatmaw', SHARK = 'Greatmaw Shark', REMORA = 'Greatmaw Remora', CHOIR = 'Harpyformer Choir', SKA = 'Ska Harpyformer', CAMEL = 'Pure Advantage Camel';
const DAGGER = 'Sacrificial Dagger', STANDARD = 'Field Standard', ANKH = 'Golden Ankh', FIST = 'Rocket Fist';
const KARTE = { [INFECTED]: 30, [SHARK]: 22, [REMORA]: 13, [CHOIR]: 9, [SKA]: 9 };

/** Was ein Körper am Zugende für die nächsten Züge wert ist. */
function koerper(s, n) {
  if (n === INFECTED) return s.cr.filter(c => c.n === INFECTED).length > 1 ? 36 : 64;
  if (n === SHARK) return s.cr.filter(c => c.n === SHARK).length > 1 ? 14 : 38;
  return n === CAMEL ? 26 : 16;
}
/** Bester Nutzen von `d` Schaden; bucht ihn am gewählten Hero. */
function triff(s, d) {
  if (d <= 0) return 0;
  let i = -1, w = 0;
  const uebrig = s.hps.filter(h => h > 0).length;
  s.hps.forEach((hp, k) => { if (hp <= 0) return; const x = hp <= d ? hp * 0.4 + 100 + (uebrig === 1 ? 5000 : 0) : d * (0.42 + 0.14 * (1 - Math.min(1, (hp - d) / 400))); if (x > w) { w = x; i = k; } });
  if (i < 0) return 0;
  const kill = s.hps[i] <= d; s.hps = s.hps.slice(); s.hps[i] = Math.max(0, s.hps[i] - d);
  s.kill = kill;
  return w;
}
const klon = (s) => ({ ...s, cr: s.cr.map(c => ({ ...c })), hand: s.hand, frei: s.frei.slice() });
const nimm = (s, n) => { s.hand = { ...s.hand, [n]: s.hand[n] - 1 }; };

/** Legt Creature `n` aus der Hand bei Hero `h`: +30 Attack (bis fünfmal je Zug), Ingos Gold. */
function lege(s, n, h) {
  nimm(s, n); s.frei[h]--; s.gelegt++;
  s.cr.push({ id: `neu${s.cr.length}`, n, h, alt: false, wach: false });
  s.v -= KARTE[n] ?? 14;
  if (s.ingo) { s.gold += 4; s.v += 2; }
  if (s.zira && s.boni > 0) { s.boni--; s.atk += 30; s.v += 13; }
  if (n === CHOIR || n === SKA) s.v += 13;                                                                    // sucht eine Ability
}
/** Opfert `c`; schlagen die Daggers jetzt (`dag`)? */
function opfere(s, c, dag) {
  s.v -= koerper(s, c.n) * 0.9 - (c.n === REMORA ? 0 : 1);
  s.cr = s.cr.filter(x => x !== c); s.frei[c.h]++;
  if (dag) while (s.dagger > 0) { s.dagger--; s.v += triff(s, s.atk); }
}
const taugt = (c) => c.alt || c.n === REMORA;

function folgen(s) {
  const out = [], neu = (erst, k) => { if (!k.erst) k.erst = erst; out.push(k); };
  const greatmaw = s.cr.some(c => c.n === INFECTED || c.n === SHARK), lebtFeind = s.hps.some(h => h > 0);
  // Creatures legen: gratis (erster Harpyformer, Remora neben einem anderen Greatmaw) oder mit der Aktion.
  for (const n of Object.keys(s.hand)) {
    if (!(s.hand[n] > 0) || !s.kann[n]) continue;
    if (s.nurGreatmaw && n !== INFECTED && n !== SHARK && n !== REMORA) continue;
    const gratis = ((n === CHOIR || n === SKA) && s.gelegt === 0) || (n === REMORA && greatmaw), gesehen = new Set();
    if (!gratis && !s.akt) continue;
    for (let h = 0; h < 3; h++) {
      if (!s.kann[n][h] || s.frei[h] < 1) continue;
      const key = `${s.frei[h]}|${h === s.z}`; if (gesehen.has(key)) continue; gesehen.add(key);
      const k = klon(s); lege(k, n, h);
      if (!gratis) k.akt = false; else if (n === REMORA) k.nurGreatmaw = true;
      neu({ q: gratis ? 'gratis' : 'akt', karte: n, h }, k);
    }
  }
  if (s.hand[DAGGER] > 0 && s.gold >= 10 && s.zira && s.frei[s.z] > 0) { const k = klon(s); nimm(k, DAGGER); k.gold -= 10; k.frei[s.z]--; k.dagger++; k.v += s.nurHeute ? -28 : 16; neu({ q: 'dagger' }, k); }
  if (s.hand[ANKH] > 0 && s.gold >= 10 && !s.zira && s.belebbar) { const k = klon(s); nimm(k, ANKH); k.gold -= 10; k.zira = true; k.nurHeute = true; k.atk = s.ziraAtk; k.v -= 32; neu({ q: 'ankh' }, k); }
  if (!lebtFeind) return out;
  if (s.akt && s.hand[FIST] > 0 && s.fist) { const k = klon(s); k.akt = false; k.v += triff(k, k.atk); if (!k.kill) { nimm(k, FIST); k.v -= 14; } neu({ q: 'fist' }, k); }
  const tribute = (ohne) => { const g = new Set(); return s.cr.filter(c => c !== ohne && taugt(c)).filter(c => { const key = `${c.n}|${c.h}|${c.alt}|${c.wach}`; if (g.has(key)) return false; g.add(key); return true; }); };
  const shark = !s.sharkWeg && s.cr.find(c => c.n === SHARK && c.wach);
  if (shark) for (const c of tribute(null)) for (const dag of s.dagger ? [false, true] : [false]) {
    const k = klon(s), x = k.cr.find(y => y.id === c.id); k.sharkWeg = true; { const f = k.cr.find(y => y.id === shark.id); if (f) { f.wach = false; f.benutzt = true; } }
    opfere(k, x, dag); k.atk += 100;
    neu({ q: 'shark', id: shark.id, opfer: c.id, dag }, k);
  }
  const inf = s.cr.filter(c => c.n === INFECTED && c.wach), schon = new Set();
  for (const i of inf) {
    if (schon.has(i.h)) continue; schon.add(i.h);
    for (const c of tribute(i)) for (const dag of s.dagger ? [true, false] : [false]) {
      const k = klon(s), x = k.cr.find(y => y.id === c.id), f = k.cr.find(y => y.id === i.id); f.wach = false; f.benutzt = true;
      opfere(k, x, dag); k.v += triff(k, k.atk);
      neu({ q: 'inf', id: i.id, opfer: c.id, dag }, k);
    }
  }
  if (s.hand[STANDARD] > 0 && s.gold >= 10 && !s.standard) { const f = s.cr.find(c => c.n === INFECTED && c.benutzt); if (f && s.cr.some(c => c !== f && taugt(c))) { const k = klon(s); nimm(k, STANDARD); k.gold -= 10; k.standard = true; const g = k.cr.find(c => c.id === f.id); g.wach = true; g.benutzt = false; k.v -= 17; neu({ q: 'standard' }, k); } }
  return out;
}
/** Wert dessen, was liegen bleibt. */
function rest(s) {
  let w = 0; for (const c of s.cr) w += koerper(s, c.n);
  const frei = s.frei[0] + s.frei[1] + s.frei[2];
  return w * 0.9 + (frei < 1 ? -14 : 0);
}
/** Beste Folge: { wert, erst }. `erste` erzwingt die erste Quelle. */
function plane(s0, { erste = null, breite = 80 } = {}) {
  let strahl = [s0], best = { wert: erste ? -Infinity : s0.v + rest(s0), erst: null };
  for (let i = 0; i < 12 && strahl.length; i++) {
    const m = new Map();
    for (const s of strahl) for (const f of folgen(s)) {
      if (i === 0 && erste && f.erst.q !== erste) continue;
      f.rang = f.v + rest(f);
      const k = `${f.cr.map(c => `${c.n}${c.h}${c.alt ? 'a' : ''}${c.wach ? 'w' : ''}${c.benutzt ? 'b' : ''}`).sort().join()}|${f.atk}|${f.akt}|${f.dagger}|${f.gold >= 10}|${f.hps.join()}|${Object.values(f.hand).join('')}|${f.sharkWeg}${f.standard}${f.zira}${f.nurGreatmaw}`, a = m.get(k);
      if (!a || f.rang > a.rang) m.set(k, f);
    }
    // Rangfolge mit Aussicht: höhere Attack und noch offene Schläge versprechen mehr, als bisher gebucht ist.
    strahl = [...m.values()].map(f => { f.sicht = f.rang + (f.hps.some(h => h > 0) ? 0.3 * f.atk * Math.min(f.cr.filter(c => taugt(c)).length, f.cr.filter(c => c.n === INFECTED && c.wach).length) * (1 + f.dagger * 0.6) : 0); return f; }).sort((a, b) => b.sicht - a.sicht).slice(0, breite);
    for (const f of strahl) if (f.rang > best.wert) best = { wert: f.rang, erst: f.erst };
  }
  return best;
}

module.exports = { plane, folgen, usesLeft, INFECTED, SHARK, REMORA, CHOIR, SKA, CAMEL, DAGGER, STANDARD, ANKH, FIST };
