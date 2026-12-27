// ═══════════════════════════════════════════
//  RUTSCH-PLANER der CPU für Slippery Creatures
//
//  Spielgestalter 27.12.2026: „Die große Schwierigkeit des Decks ist es gerade, die optimale Bewegungsreihenfolge zu finden, um nicht einfach ‚maximal
//  viele Trigger', sondern ‚den größtmöglichen WERT aus seinen Triggern' zu bekommen!" — es gibt keine feste Reihenfolge, oft geht es abwechselnd Mitte, außen, Mitte, außen.
//
//  Der Planer spielt die Zugfolgen darum an einem kleinen Abbild des Bretts durch (Strahlsuche, kein Engine-Klon): die Pflicht-Bewegung am Zugbeginn, danach
//  Slippery Ice (alle, so viele wie möglich) und Slippery Skates in beliebiger Reihenfolge. Jede Bewegung wird mit dem Wert IHRES Auslösers in der Zielspalte gebucht
//  (Schaden am Hero gegenüber, Kill, Freeze, besiegte Creature, Karten, Polars Beschwörung, Pengus Kette, Ingos Gold), am Ende zählt die Stellung (Mitte offen, Platz zum
//  Beschwören, jeder Hero hat eine Creature für Whoolmoth). Nach jeder echten Bewegung wird neu geplant.
//  Plätze innerhalb einer Spalte sind gleichwertig; das Abbild kennt darum nur Spalten und freie Plätze.
// ═══════════════════════════════════════════

'use strict';

const { hasCardType, kreaturZonenZahl } = require('./_hooks');

const N = (n) => `Slippery ${n}`;
const [SPIKE, WHOOL, SNOWMAN, NARW, SNOBBIT, POLAR, PENGU] = ['Spikeblock', 'Whoolmoth', 'Snowman', 'Narw', 'Snobbit', 'Polar', 'Pengu'].map(N);
const ICE = N('Ice'), SKATES = N('Skates'), INGO = 'Ingo, Investor of Evil';
const NACHBARN = [[1], [0, 2], [1]];
const LIVE = 600;   // Strahlbreite im echten Zug (rund 10–60 ms; findet praktisch immer die beste Folge)

const lebt = (h) => !!h?.name && h.hp > 0;

// ── Abbild ───────────────────────────────────────────────────────────────────

/** Gewicht der gegnerischen Heroes um 1 (die Bewertung der CPU, auf den Schnitt der lebenden bezogen); je Zug gemerkt. */
function heldGewichte(engine, gi) {
  const H = engine.gs.players[gi]?.heroes || [], merk = engine._slipGewicht, key = `${engine.gs.turn}|${gi}|${H.map(h => (lebt(h) ? 1 : 0)).join('')}`;
  if (merk?.key === key) return merk.w;
  const roh = H.map((h, i) => { if (!lebt(h)) return 0; try { return Math.max(1, require('./_cpu').cpuHeroWert(engine, gi, i) || 1); } catch { return 1; } });
  const da = roh.filter(x => x > 0), mittel = da.reduce((a, b) => a + b, 0) / (da.length || 1);
  const w = roh.map(x => (x ? Math.min(1.6, Math.max(0.6, x / mittel)) : 0));
  engine._slipGewicht = { key, w };
  return w;
}

/** Heroes (Spalten), die eine Creature aus der Hand beschwören könnten — für Polar und den Platz zum Beschwören. */
function beschwoerer(engine, pi) {
  const ps = engine.gs.players[pi], db = engine._getCardDB(), H = [...new Set(ps.hand || [])].filter(n => { const cd = db[n]; return cd && hasCardType(cd, 'Creature') && (cd.subtype || '').toLowerCase() !== 'surprise'; });
  return [0, 1, 2].map(i => {
    const h = ps.heroes?.[i];
    if (!lebt(h) || h.statuses?.frozen || h.statuses?.stunned) return 0;
    return H.filter(n => { try { return !!engine.heroMeetsLevelReq(pi, i, db[n]); } catch { return false; } }).length;
  });
}

/**
 * Das Abbild. `opts`: `phase` 'start' | 'ice' | 'frei', `offen` = Ids der Creatures, die in der laufenden Phase noch rutschen dürfen,
 * `dazu` = { name, heroIdx } eine gedacht beschworene Creature, `snob` = Wert eines Snobbit-Tauschs.
 */
function abbild(engine, pi, opts = {}) {
  const gs = engine.gs, ps = gs.players[pi], gi = engine.opponentOf(pi), gp = gs.players[gi], phase = opts.phase || 'frei', offen = opts.offen ? new Set(opts.offen) : null;
  const frei = [0, 1, 2].map(i => {
    const z = ps.supportZones?.[i] || [[], [], []];
    if (engine.isSupportZoneLocked?.(pi, i, { source: 'Slippery', via: 'move' })) return 0;
    let k = 0;
    for (let s = 0; s < kreaturZonenZahl(z); s++) if (!(z[s] || []).length) k++;
    return k;
  });
  const c = [], oc = [], db = engine._getCardDB(), skates = [0, 0, 0];
  let ice = false;
  for (const inst of engine.cardInstances) {
    if (inst.zone === 'area' && inst.name === ICE && gs.hoptUsed?.[`area-effect:${ICE}:${pi}:${inst.id}`] !== gs.turn) ice = true;   // liegt sie beim Gegner, nützt sie uns ebenso
    if (inst.zone !== 'support' || inst.faceDown) continue;
    const seite = engine.physicalSide(inst), cd = engine.getEffectiveCardData(inst) || db[inst.name];
    if (inst.name === SKATES && seite === pi) {
      if (gs.hoptUsed?.[`equip-effect:${inst.id}`] !== gs.turn && lebt(ps.heroes?.[inst.heroIdx])) skates[inst.heroIdx]++;
      continue;
    }
    if (!cd || !engine.isChoosableAsCreature(inst, cd)) continue;
    if (seite === gi && (inst.controller ?? inst.owner) !== pi) {
      let v = 40; try { v = engine.kreaturWert(inst); } catch { /* Mittelwert */ }
      if (!inst.counters?._cardinalImmune) oc.push({ id: inst.id, hp: inst.counters?.currentHp ?? cd.hp ?? 50, v, h: inst.heroIdx });
      continue;
    }
    if (seite !== pi || (inst.controller ?? inst.owner) !== pi) continue;
    let fest = false; try { fest = NACHBARN[inst.heroIdx].every(hi => engine.kreaturVersetzenGesperrt(inst, pi, hi, 0, { source: { name: SKATES, owner: pi }, sourceOwner: pi, still: true })); } catch { /* beweglich */ }
    let stumm = false; try { stumm = engine.isCreatureEffectSuppressed(inst, { honorNegStatusImmune: false }); } catch { /* wirkt */ }
    const darf = !fest && (offen ? offen.has(inst.id) : true);
    c.push({ id: inst.id, n: inst.name, h: inst.heroIdx, stumm, fest, s: phase === 'start' && darf, i: phase === 'ice' ? darf : !fest, k: !fest && inst._slipperySkatesMovedTurn !== gs.turn, p: gs.hoptUsed?.[`slippery-polar:${inst.id}:${pi}`] !== gs.turn });
  }
  if (opts.dazu) { c.push({ id: 'neu', n: opts.dazu.name, h: opts.dazu.heroIdx, stumm: false, fest: false, s: false, i: true, k: true, p: true }); frei[opts.dazu.heroIdx]--; }
  const w = heldGewichte(engine, gi), geschuetzt = gs.firstTurnProtectedPlayer === gi;
  const g = [0, 1, 2].map(i => { const h = gp.heroes?.[i]; return { hp: lebt(h) ? h.hp : 0, w: w[i] || 0, zu: geschuetzt || !!h?.statuses?.immune, kalt: !!(h?.statuses?.immune || h?.statuses?.freeze_immune || h?.statuses?.frozen) }; });
  const H = ps.hand || [], ruf = beschwoerer(engine, pi);
  return {
    phase, c, oc, frei, g, skates, ice: phase === 'ice' ? false : opts.ohneIce ? false : ice,
    leb: [0, 1, 2].map(i => lebt(ps.heroes?.[i])), gefroren: (gp.heroes || []).some(h => lebt(h) && h.statuses?.frozen),
    ruf, rufe: H.filter(n => { const cd = db[n]; return cd && hasCardType(cd, 'Creature'); }).length, ingo: (ps.heroes || []).some(h => lebt(h) && h.name === INGO), goldWert: (ps.gold || 0) > 40 ? 1 : 4,
    snob: opts.snob ?? Math.min(34, 10 + 6 * H.length), whoolHand: H.includes(WHOOL), v: 0, erst: null,
  };
}
const klon = (s) => ({ ...s, c: s.c.map(x => ({ ...x })), oc: s.oc.slice(), frei: s.frei.slice(), g: s.g.map(x => ({ ...x })), skates: s.skates.slice() });

// ── Wert der Auslöser ────────────────────────────────────────────────────────

/** Was ist `d` Schaden am Hero in Spalte `i` wert? Ein Kill zählt weit mehr, der letzte Hero gewinnt die Partie; angeschlagene werden bevorzugt. */
function schadenWert(s, i, d) {
  const g = s.g[i];
  if (g.hp <= 0 || g.zu) return 0;
  const eff = Math.min(d, g.hp);
  if (g.hp <= d) return g.w * (eff * 0.6 + 95) + (s.g.filter(x => x.hp > 0).length === 1 ? 5000 : 0);
  return g.w * eff * (0.5 + 0.2 * (1 - Math.min(1, (g.hp - eff) / 400)));
}
function schaden(s, i, d) { s.v += schadenWert(s, i, d); if (!s.g[i].zu) s.g[i].hp = Math.max(0, s.g[i].hp - d); }   // engine-direkt-ok: Rechnung am Abbild des Planers, kein Hero des Spiels

/** Whoolmoth: der Hero gegenüber oder eine Creature in dessen Spalte. → { v, oc? } */
function whoolWahl(s, i) {
  let best = { v: schadenWert(s, i, 120), oc: null };
  for (const x of s.oc) if (x.h === i) { const v = x.hp <= 120 ? x.v * 0.9 : x.v * 0.4 * 120 / x.hp; if (v > best.v) best = { v, oc: x }; }
  return best;
}
/** Eigene Creature opfern und eine suchen lohnt nur bei nutzlosen (gestohlene, stumme) oder wenn das Brett zu voll zum Rutschen ist. */
function narwWahl(s, selbst) {
  let best = { v: 0, ziel: null };
  for (const x of s.oc) if (x.v * 0.9 > best.v) best = { v: x.v * 0.9, ziel: x };
  const voll = s.frei[0] + s.frei[1] + s.frei[2] <= 1;
  for (const x of s.c) if (x.id !== selbst.id && !x.fest) { const v = (x.stumm ? 25 : voll && x.n !== WHOOL && x.n !== SPIKE ? 14 : -10); if (v > best.v) best = { v, ziel: x, eigene: true }; }
  return best;
}

/** Bewegt `c` (Eintrag aus `s.c`) nach Spalte `nach` und bucht den Auslöser. */
function bewege(s, c, nach) {
  s.frei[c.h]++; s.frei[nach]--; c.h = nach;
  if (s.ingo) s.v += s.goldWert;
  if (c.stumm) return;
  switch (c.n) {
    case SPIKE: schaden(s, nach, 80); break;
    case WHOOL: { const w = whoolWahl(s, nach); if (w.oc) { s.v += w.v; s.oc = s.oc.map(x => (x === w.oc ? { ...x, hp: x.hp - 120 } : x)).filter(x => x.hp > 0); } else schaden(s, nach, 120); break; }
    case SNOWMAN: if (!s.gefroren && s.g[nach].hp > 0 && !s.g[nach].kalt && !s.g[nach].zu) { s.v += 48 * s.g[nach].w; s.gefroren = true; } break;
    case NARW: { const w = narwWahl(s, c); s.v += w.v; if (w.ziel) { if (w.eigene) { s.frei[w.ziel.h]++; s.c = s.c.filter(x => x !== w.ziel); } else s.oc = s.oc.filter(x => x !== w.ziel); } break; }
    case SNOBBIT: s.v += s.snob; s.snob *= 0.5; break;
    case POLAR: if (c.p && s.leb[nach] && s.frei[nach] > 0 && s.ruf[nach] > 0 && s.rufe > 0) { s.v += 42; s.frei[nach]--; s.rufe--; c.p = false; s.c.push({ id: `neu${s.c.length}`, n: '', h: nach, stumm: true, fest: false, s: false, i: true, k: true, p: false }); } break;
    case PENGU: { const p = penguWahl(s, c); if (p) { const x = s.c.find(y => y.id === p.id); bewege(s, x, p.nach); } break; }
    default: break;
  }
}
/** Pengus Zusatz: beste Partner-Creature; den Platz wählt der Gegner, darum zählt je Partner der SCHLECHTESTE Ausgang. → { id, nach, v } | null */
function penguWahl(s, selbst, nur = null) {
  let best = null;
  const basis = s.v + stellung(s);
  for (const x of s.c) {
    if (x.id === selbst?.id || x.n === PENGU || x.fest || (nur && !nur.has(x.id))) continue;
    let schlecht = null;
    for (const z of NACHBARN[x.h]) {
      if (!s.leb[z] || s.frei[z] < 1) continue;
      const k = klon(s); bewege(k, k.c.find(y => y.id === x.id), z);
      const v = k.v + stellung(k) - basis;
      if (!schlecht || v < schlecht.v) schlecht = { id: x.id, nach: z, v };
    }
    if (schlecht && schlecht.v > 0 && (!best || schlecht.v > best.v)) best = schlecht;
  }
  return best;
}

/** Wert der Stellung am Ende: rutscht es nächsten Zug weiter, ist Platz zum Beschwören, hat jeder Hero eine Creature? */
function stellung(s) {
  const zahl = [0, 0, 0];
  let w = 0;
  for (const c of s.c) {
    zahl[c.h]++;
    if (c.stumm || c.fest) continue;
    if (c.n === SPIKE || c.n === WHOOL) { let m = 0; for (const z of NACHBARN[c.h]) m = Math.max(m, schadenWert(s, z, c.n === SPIKE ? 80 : 120)); w += Math.min(40, m * 0.2); }
  }
  const summe = s.frei[0] + s.frei[1] + s.frei[2];
  if (!summe) w -= 90;
  else w += s.frei[1] > 0 ? 8 : zahl[1] ? -6 : -20;                                                          // Hels Spalte ist der Engpass
  if (summe === 1) w -= 14;                                                                                  // mit einer einzigen Lücke bleibt nächsten Zug ein Teil stehen
  if ([0, 1, 2].some(i => s.ruf[i] && s.frei[i] > 0)) w += 14;
  const L = [0, 1, 2].filter(i => s.leb[i]), da = L.filter(i => zahl[i] > 0).length;
  w += 5 * da + (s.whoolHand && L.length && da === L.length ? 45 : 0);
  return w;
}

// ── Strahlsuche ──────────────────────────────────────────────────────────────

const schluessel = (s) => `${s.phase}${s.ice ? 1 : 0}${s.skates.join('')}|${s.frei.join('')}|${s.g.map(x => x.hp).join(',')}|${s.oc.length}|${s.gefroren ? 1 : 0}|${s.c.map(c => `${c.n}${c.h}${c.s ? 's' : ''}${c.i ? 'i' : ''}${c.k ? 'k' : ''}`).sort().join(';')}`;

/** Alle Folgezustände von `s`; leer, wenn nichts mehr geht (dann ist `s` ein Endzustand oder wechselt die Phase). */
function folgen(s) {
  const out = [], gesehen = new Set();
  const zug = (q, feld, von) => {
    for (const c of s.c) {
      if (!c[feld] || c.fest || (von != null && c.h !== von)) continue;
      for (const z of NACHBARN[c.h]) {
        if (s.frei[z] < 1) continue;
        const key = `${q}|${c.n}|${c.stumm}|${c.h}|${z}|${c.i}|${c.k}|${c.s}`;
        if (gesehen.has(key)) continue;
        gesehen.add(key);
        const k = klon(s), x = k.c.find(y => y.id === c.id), vor = c.h;
        x[feld] = false;
        if (q === 'skates') k.skates[vor]--;
        const v0 = k.v; k.v = 0; bewege(k, x, z); k.v = v0 + k.v * (s.rabatt || 1);
        if (!k.erst) k.erst = { q, id: c.id, von: vor, nach: z };
        out.push(k);
      }
    }
  };
  if (s.phase === 'start') {
    zug('start', 's');
    if (!out.length) { const k = klon(s); k.phase = 'frei'; k.rabatt = 0.85; out.push(k); }                    // danach folgen noch Ice und Skates dieses Zuges
    return out;
  }
  if (s.phase === 'ice') {
    zug('ice', 'i');
    if (!out.length) { const k = klon(s); k.phase = 'frei'; k.ice = false; out.push(k); }
    return out;
  }
  for (let h = 0; h < 3; h++) if (s.skates[h] > 0) zug('skates', 'k', h);
  if (s.ice && s.c.some(c => c.i && !c.fest && NACHBARN[c.h].some(z => s.frei[z] > 0))) { const k = klon(s); k.phase = 'ice'; k.ice = false; if (!k.erst) k.erst = { q: 'ice' }; out.push(k); }
  return out;
}

/** Was die noch ausstehenden Bewegungen hergeben könnten — nur für die Rangfolge im Strahl, damit eine Folge, die erst Platz schafft, nicht vorschnell herausfällt. */
function aussicht(s) {
  let w = 0;
  for (const c of s.c) {
    if (c.stumm || c.fest) continue;
    const mal = (c.s ? 0.55 : 0) + (c.i && (s.ice || s.phase === 'ice') ? 0.45 : 0) + (c.k && s.skates[c.h] > 0 ? 0.25 : 0);
    if (!mal) continue;
    let m = 0;
    for (const z of NACHBARN[c.h]) m = Math.max(m, c.n === SPIKE ? schadenWert(s, z, 80) : c.n === WHOOL ? schadenWert(s, z, 120) : c.n === SNOWMAN ? (s.gefroren ? 0 : 40) : c.n === NARW ? (s.oc.length ? 50 : 0) : c.n === SNOBBIT ? s.snob : 30);
    w += mal * Math.min(170, m);
  }
  return w;
}

/** Beste Folge ab Abbild `s`: { wert, erst } — `erst` = der erste Schritt ({ q, id, von, nach }) oder `null`, wenn Stillstehen am besten ist. */
function plane(s, breite = 60) {
  let strahl = [s], best = null;
  for (let tiefe = 0; tiefe < 40 && strahl.length; tiefe++) {
    const neu = new Map();
    for (const z of strahl) {
      if (z.phase === 'frei') { const w = z.v + stellung(z); if (!best || w > best.wert) best = { wert: w, erst: z.erst }; }
      for (const f of folgen(z)) { f.rang = f.v + stellung(f) + aussicht(f); const k = schluessel(f), a = neu.get(k); if (!a || f.rang > a.rang) neu.set(k, f); }
    }
    strahl = [...neu.values()].sort((a, b) => b.rang - a.rang).slice(0, breite);
  }
  return best || { wert: 0, erst: null };
}

/** Der nächste Schritt im echten Brett (in Rollouts mit schmalem Strahl). */
function naechster(engine, pi, opts = {}) {
  return plane(abbild(engine, pi, opts), opts.breite ?? (engine._inMctsSim ? 12 : LIVE));
}

module.exports = { abbild, plane, naechster, bewege, stellung, penguWahl, narwWahl, whoolWahl, schadenWert, SPIKE, WHOOL, SNOWMAN, NARW, SNOBBIT, POLAR, PENGU, ICE, SKATES };
