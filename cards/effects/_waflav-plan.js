'use strict';
// ═══════════════════════════════════════════
//  CPU: Form-Planer für Waflav, the Metamorphing Monstrosity (Morph and Kill)
//
//  Rechnet die Auf- und Abstiege EINES Zuges an einem kleinen Abbild durch (Strahlsuche) und liefert die Schritte; ausgeführt wird immer nur der erste, danach neu gerechnet
//  (gezogene Karten, Reaktionen). Eingehängt über `_leitplanke-waflav.js`.
//
//  Vorgaben des Spielgestalters (30.12.2026):
//   · NIE in der Basisform den Zug beenden: Cottage at the Forest's Edge belebt nur Ascended Heroes wieder. Sonst die Form mit den besten HP; Thunderstruck ist nur Zwischenform.
//   · Der höchste Angriffswert zählt nur im eigenen Zug und ist zweitrangig.
//   · Deep-Drowned nur mit wirklich vielen Countern, eher ein Finisher; vorher so weit wie möglich absteigen und Counter hamstern.
//   · 3 Karten sind den Counter meistens wert, aber nicht in jeder Runde: das Wichtigste ist, immer wechseln zu können.
//   · Eigene Creatures angreifen nur als Starter (kein Counter, kein Stormkissed, keine kleine gegnerische Creature).
//   · Arcane Lamp und Poison Vial innerhalb des Zuges dann, wenn die passende Form liegt (Flamebathed, Swampborne: +1 Counter) — nie über Runden hinweg aufheben.
// ═══════════════════════════════════════════
const W = require('./_waflav-shared');
const { heldenSperreKey } = require('./_hero-hopt-shared');

const BASIS = W.BASE_FORM, S = 'Stormkissed Waflav', F = 'Flamebathed Waflav', G = 'Swampborne Waflav', T = 'Thunderstruck Waflav', D = 'Deep-Drowned Waflav';
const FORMEN = [S, F, G, T, D];
const ATK = { [BASIS]: 80, [S]: 100, [F]: 140, [G]: 180, [T]: 120, [D]: 180 }, LEBEN = { [BASIS]: 400, [S]: 400, [F]: 450, [G]: 400, [T]: 500, [D]: 550 };
const QA = 'Quick Attack', HEAVY = 'Heavy Hit', LAMPE = 'Arcane Lamp', VIAL = 'Poison Vial', FI = 'Fighting';
const COUNTER = 32, MAIN2 = 4, ACTION = 3;

const zaehle = (l, n) => (l || []).reduce((k, c) => k + (c === n ? 1 : 0), 0);
const zahl = (l) => FORMEN.map(f => zaehle(l, f));

// ── Abbild ───────────────────────────────────────────────────────────────────

function waflavIdx(engine, pi) { return (engine.gs.players[pi]?.heroes || []).findIndex(h => W.isWaflavName(engine, h?.name)); }

function stand(engine, pi) {
  const gs = engine.gs, ps = gs.players[pi], hi = waflavIdx(engine, pi), h = ps?.heroes?.[hi];
  if (!h || !(h.hp > 0) || h.statuses?.stunned || h.statuses?.frozen || h.statuses?.negated) return null;
  const zug = (key) => gs.hoptUsed?.[key] === gs.turn, eff = (id) => !zug(heldenSperreKey(`waflav-effect:${id}`, pi));
  const oi = engine.opponentOf(pi), schutz = gs.firstTurnProtectedPlayer === oi;
  const az = ps.abilityZones?.[hi] || [], fi = az.find(z => z?.[0] === FI)?.length || 0, platz = az.some(z => z?.[0] === FI) || [0, 1, 2].some(i => !(az[i] || []).length);
  const hand = ps.hand || [], kampf = !schutz && fi >= 1 && !engine.attackGesperrt?.(pi, hi);
  const rest = (c) => c.counters?.currentHp ?? engine.getEffectiveCardData?.(c)?.hp ?? 50, wert = (c) => { try { return engine.kreaturWert(c); } catch { return 40; } };
  const cr = (engine.cardInstances || []).filter(c => c.zone === 'support' && !c.faceDown && engine.istTarget?.(c) !== false && engine.zaehltAlsCreature(c));
  return {
    form: h.name, stapel: [...(h._formStack || [])], c: W.getEvo(h), H: zahl(hand), K: zahl(ps.mainDeck), A: zahl(ps.discardPile),
    ab: FORMEN.filter(f => zug(W.descendHoptKey(f, pi, hi))),
    zieh: eff('draw') && !ps.handLocked && !ps.drawLocked && (ps.mainDeck || []).length > 12, anl: eff('deck') && platz && fi < 3 && (ps.mainDeck || []).includes(FI) ? fi : -1, surge: !zug(heldenSperreKey(`waflav-surge:${D}`, pi)),
    lampe: schutz ? 0 : Math.min(zaehle(hand, LAMPE), Math.floor((ps.gold || 0) / 6)), vial: schutz ? 0 : zaehle(hand, VIAL),
    qa: kampf && hand.includes(QA) && !(ps.attacksPlayedThisTurn || 0), heavy: kampf && hand.includes(HEAVY) && gs.currentPhase <= ACTION && !(ps.heroesActedThisTurn || []).length,
    bonus: Math.max(0, (h.atk || 0) - (h.baseAtk ?? ATK[h.name] ?? 80)), phase: gs.currentPhase, gross: hand.length,
    hG: schutz ? [] : gs.players.flatMap((p, s) => (p.heroes || []).filter(x => x?.name && x.hp > 0 && engine.heroSideOf(s, x) !== pi && !x.statuses?.immune).map(x => [x.hp, x.statuses?.shielded ? 1 : 0, x.statuses?.burned ? 1 : 0])),
    cG: schutz ? [] : cr.filter(c => (c.controller ?? c.owner) !== pi).map(c => [rest(c), Math.round(wert(c)), c.counters?.burned ? 1 : 0]),
    cE: cr.filter(c => (c.controller ?? c.owner) === pi).map(c => [rest(c), Math.round(wert(c))]).sort((a, b) => a[1] - b[1]).slice(0, 2),
  };
}

// ── Angriff ──────────────────────────────────────────────────────────────────

/** Bestes Ziel für `d` Schaden aus der Form `z.form`: { art: 'held'|'feind'|'eigen', i, w, tot }. Kills der Basisform und von Thunderstruck geben einen Counter. */
function angriffsZiel(z, d) {
  const zaehlt = z.form === BASIS || z.form === T, extra = zaehlt ? COUNTER + (z.form === T ? 22 : 0) : 0;
  let best = null;
  const nimm = (x) => { if (!best || x.w > best.w) best = x; };
  z.hG.forEach(([hp, schild], i) => nimm({ art: 'held', i, tot: !schild && hp <= d, w: schild ? 6 : hp <= d ? 260 + hp * 0.2 + extra : d * (0.2 + 0.1 * Math.min(1, d / hp)) }));
  z.cG.forEach(([hp, w], i) => nimm({ art: 'feind', i, tot: hp <= d, w: hp <= d ? Math.max(24, w * 0.8) + extra : 4 }));
  if (z.form === BASIS && z.c === 0 && !z.H[0]) z.cE.forEach(([hp, w], i) => { if (hp <= d) nimm({ art: 'eigen', i, tot: true, w: 74 - w * 0.5 }); });   // nur als Starter
  return best;
}
function schlage(z, d) {
  const t = angriffsZiel(z, d);
  if (!t) return null;
  const n = { ...z, hG: z.hG, cG: z.cG, cE: z.cE }, liste = t.art === 'held' ? 'hG' : t.art === 'feind' ? 'cG' : 'cE';
  n[liste] = z[liste].map((x, i) => (i === t.i ? [x[1] && t.art === 'held' ? x[0] : x[0] - d, t.art === 'held' ? 0 : x[1], x[2]] : x)).filter(x => x[0] > 0);
  const counter = t.tot && (z.form === BASIS || z.form === T) ? 1 : 0;
  n.c += counter;
  return { n, w: t.w - (counter ? COUNTER : 0), t };
}

// ── Züge ─────────────────────────────────────────────────────────────────────

const plus = (a, i, k) => a.map((x, j) => (j === i ? x + k : x));
const ANLEGEN = [68, 26, 40];

function zuege(z) {
  const out = [], neu = (name, n, w = 0) => out.push({ name, n: { ...z, ...n }, w });
  const inAktion = z.phase === ACTION;
  if (z.qa) { const r = schlage(z, ATK[z.form]); if (r) out.push({ name: 'qa', n: { ...r.n, qa: false, gross: z.gross - 1 }, w: r.w }); }
  if (z.heavy) { const r = schlage(z, ATK[z.form] + z.bonus); if (r) out.push({ name: 'heavy', n: { ...r.n, heavy: false, qa: false, phase: MAIN2, gross: z.gross - 1 }, w: r.w + (r.t.tot ? 0 : 26) }); }
  if (inAktion) { out.push({ name: 'weiter', n: { ...z, phase: MAIN2, heavy: false }, w: 0 }); return out; }
  if (z.H[0] && z.c === 0 && z.H.reduce((a, b) => a + b, 0) >= 2) neu('wurf', { c: z.c + 1, H: plus(z.H, 0, -1), A: plus(z.A, 0, 1), gross: z.gross - 1 });
  FORMEN.forEach((f, i) => {
    const preis = W.FORMS[f].cost;
    if (!z.H[i] || z.c < preis) return;
    const g = { form: f, stapel: [...z.stapel, z.form], c: z.c - preis, H: plus(z.H, i, -1), gross: z.gross - 1 };
    if (f === S) {
      let sucht = false;
      z.K.forEach((k, j) => { if (k) { sucht = true; neu(`auf:${f}:${FORMEN[j]}`, { ...g, c: g.c + 2, K: plus(z.K, j, -1), H: plus(g.H, j, 1), gross: z.gross }); } });
      if (!sucht) neu(`auf:${f}`, { ...g, c: g.c + 2 });
    } else if (f === F) neu(`auf:${f}`, { ...g, c: g.c + 1 }, z.hG.length + z.cG.length ? 32 : 0);
    else if (f === G) neu(`auf:${f}`, { ...g, c: g.c + 1 }, z.hG.length + z.cG.length ? 26 : 0);
    else if (f === T) neu(`auf:${f}`, g, z.hG.length ? 34 : 0);
    else {   // Deep-Drowned: bis zu zwei Formen aus der Ablage zurück (Stormkissed zuerst)
      let A = z.A, H = g.H, k = 0;
      for (const j of [0, 2, 1, 3, 4]) while (k < 2 && A[j] > 0) { A = plus(A, j, -1); H = plus(H, j, 1); k++; }
      neu(`auf:${f}`, { ...g, A, H, gross: g.gross + k });
    }
  });
  if (z.stapel.length && z.form !== BASIS && !z.ab.includes(z.form)) {
    neu('ab', { form: z.stapel[z.stapel.length - 1], stapel: z.stapel.slice(0, -1), c: z.c + W.FORMS[z.form].descendGain, ab: [...z.ab, z.form].sort(), A: plus(z.A, FORMEN.indexOf(z.form), 1) });
  }
  if (z.form === BASIS && z.c >= 1) {
    if (z.zieh) neu('zieh', { c: z.c - 1, zieh: false, gross: z.gross + 3 }, z.gross <= 4 ? 66 : z.gross <= 6 ? 50 : 26);
    if (z.anl >= 0) neu('anl', { c: z.c - 1, anl: -1, bonus: z.bonus + (z.anl === 2 ? 20 : 10) }, ANLEGEN[z.anl]);
  }
  if (z.lampe && z.hG.length + z.cG.length) neu('lampe', { lampe: z.lampe - 1, c: z.c + (z.form === F ? 1 : 0), gross: z.gross - 1 }, 30);
  if (z.vial && z.hG.length + z.cG.length) neu('vial', { vial: z.vial - 1, c: z.c + (z.form === G ? 1 : 0), gross: z.gross - 1 }, 40);
  if (z.form === D && z.surge && z.c >= 1) {
    for (let k = 1; k <= Math.min(3, z.c); k++) {
      const t = z.hG.map(([hp, schild], i) => ({ i, tot: !schild && hp <= 100 * k, w: hp <= 100 * k ? 270 + hp * 0.2 : 26 * k })).sort((a, b) => b.w - a.w)[0];
      if (t) neu(`surge:${k}`, { c: z.c - k, surge: false, hG: z.hG.map((x, i) => (i === t.i ? [x[0] - 100 * k, 0, x[2]] : x)).filter(x => x[0] > 0) }, t.w);
    }
  }
  return out;
}

/** Wert der Lage am Zugende: Form (HP), Counter, Formen auf der Hand. */
function endwert(z, gegnerZuBeginn) {
  if (gegnerZuBeginn && !z.hG.length) return 5000;
  const form = z.form === BASIS ? -500 : LEBEN[z.form] * 0.25 - (z.form === T ? 60 : 0);
  const counter = COUNTER * Math.min(z.c, 4) + 18 * Math.max(0, Math.min(z.c, 8) - 4) + 5 * Math.max(0, z.c - 8);
  const formen = 34 * Math.min(2, z.H[0]) + 14 * Math.min(3, z.H.slice(1).reduce((a, b) => a + Math.min(1, b), 0));
  return form + counter + formen + 6 * Math.min(3, z.stapel.length) - 6 * Math.max(0, z.gross - 7);
}

const schluessel = (z) => `${z.form}|${z.stapel}|${z.c}|${z.H}|${z.K}|${z.A}|${z.ab}|${+z.zieh}${z.anl}${+z.surge}${z.lampe}${z.vial}${+z.qa}${+z.heavy}|${z.phase}|${z.bonus}|${z.gross}|${z.hG.join(';')}|${z.cG.join(';')}|${z.cE.join(';')}`;
const _merk = new Map();

/** Beste Schrittfolge ab `z`: { schritte: [name…], wert }. */
function plane(z, breite = 160) {
  const k0 = breite + '#' + schluessel(z);
  const alt = _merk.get(k0);
  if (alt) return alt;
  const helden = z.hG.length;
  let strahl = [{ z, w: 0, s: [] }], best = { schritte: [], wert: endwert(z, helden) };
  for (let tiefe = 0; tiefe < 14 && strahl.length; tiefe++) {
    const naechste = new Map();
    for (const x of strahl) for (const m of zuege(x.z)) {
      const w = x.w + m.w - 0.5, e = w + endwert(m.n, helden), key = schluessel(m.n), da = naechste.get(key);
      if (da && da.w >= w) continue;
      const n = { z: m.n, w, e, s: [...x.s, m.name] };
      naechste.set(key, n);
      if (e > best.wert + 1e-6) best = { schritte: n.s, wert: e };
    }
    strahl = [...naechste.values()].sort((a, b) => (b.e + (b.z.form === BASIS ? 500 : 0)) - (a.e + (a.z.form === BASIS ? 500 : 0))).slice(0, breite);   // Basisform nur als Endform schlecht
  }
  if (_merk.size > 4000) _merk.clear();
  _merk.set(k0, best);
  return best;
}

module.exports = { BASIS, S, F, G, T, D, FORMEN, ATK, QA, HEAVY, LAMPE, VIAL, FI, waflavIdx, stand, angriffsZiel, zuege, endwert, plane };
