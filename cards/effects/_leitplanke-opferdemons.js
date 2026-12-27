// ═══════════════════════════════════════════
//  CPU-LEITPLANKE: Opfer-Ketten mit Chaorcs und Cycling Demons (Structure Deck „Sacrificial Demons": Elana, Calamitusk, Asriel; gilt für jedes Deck mit
//  Calamitusk oder Asriel und ≥ 5 verschiedenen Chaorcs/Cycling Demons)
//
//  Spielplan (mit dem Spielgestalter abgestimmt, 27.12.2026):
//   · So viele Opfer wie möglich, in der besten Reihenfolge: `plane` rechnet Quelle für Quelle durch (Occultism, Calamitusk, Friendly Fireballer, Pyre Grill Master, Guardian,
//     Suspicious Monster, Temple), samt Demon-Kreislauf, Chosen Sacrifice aus der Hand, Corpse Cannibal, Ruin Mourner (80 je Opfer, Stufe sinkt je Opfer) und der einen Aktion.
//   · Ruin Mourner und Friendly Fireballer werden nur geopfert, wenn es sich trotz ihres Werts rechnet.
//   · Elana jeden Zug, aber erst, wenn alles Brauchbare gespielt ist. Ist die beste Aktion der Hand viel schwächer als das, was das Deck erwarten lässt, mischt sie schon VOR der
//     Aktion zurück (auch auf die Gefahr, keine zu finden). Eine einzelne wertvolle Karte (Golden Ankh bei besiegtem Hero …) kann den Tausch aufschieben, Deepsea Idol nie.
//   · Creativity: die erste Ability jedes Zuges geht an Elana (zieht Karten). Summoning Magic: alle auf 1, dann Calamitusk/Asriel auf 2.
//   · Pyre Grill Master ist vor allem ein Opfer-Auslöser; sein Effekt ist nebensächlich.
//   · Ein Deepsea Idol bleibt auf der Hand, solange zwei Creatures liegen.
// ═══════════════════════════════════════════

'use strict';

const { CYCLE, CYCLING_DEMON_NAMES } = require('./_cycling-demons-shared');
const { hasCardType } = require('./_hooks');
const { usesLeft } = require('./_charges');

const ELANA = 'Elana, the Rocky Rebel', CALA = 'Calamitusk, the Chaorc War Chief', ASRIEL = 'Asriel, the Sapling Sacrificer';
const MOURNER = 'Chaorc Ruin Mourner', FBALLER = 'Chaorc Friendly Fireballer', GRILL = 'Chaorc Pyre Grill Master', CANNIBAL = 'Chaorc Corpse Cannibal', FODDER = 'Chaorc Cannon Fodder', WARG = 'Chaorc Rider Warg';
const GUARD = 'Guardian of Teocuilatl', SUSP = 'Suspicious Monster', CHOSEN = 'Chosen Sacrifice', CHOIR = 'Harpyformer Choir', TEMPLE = 'Temple of Sacrifice', FIREBALL = 'Fireball';
const [BOULDOR, INFERNOUS, SERPENTOUS, HYDROGEN, HERBITHORN] = ['Bouldor', 'Infernous', 'Serpentous', 'Hydrogen', 'Herbithorn'].map(n => `${n} Demon`);
const SM = 'Summoning Magic', OCC = 'Occultism', CREA = 'Creativity', LEAD = 'Leadership', IDOL = 'Deepsea Idol', ANKH = 'Golden Ankh', GIFT = 'Divine Gift of the Deepsea';
const MAIN1 = 2, MAIN2 = 4;
const TAUSCH = 34;   // Behalte-Wert, unter dem Leadership eine Handkarte eintauscht

const spieler = (engine, pi) => engine.gs.players[pi];
const hand = (engine, pi) => spieler(engine, pi).hand || [];
const deck = (engine, pi) => spieler(engine, pi).mainDeck || [];
const anzahl = (l, n) => (l || []).reduce((k, c) => k + (c === n ? 1 : 0), 0);
const zaehle = (l) => { const o = {}; for (const n of l || []) o[n] = (o[n] || 0) + 1; return o; };
const lebt = (h) => !!h?.name && h.hp > 0;
const handelt = (h) => lebt(h) && !h.statuses?.frozen && !h.statuses?.stunned && !h.statuses?.negated;
const idx = (engine, pi, name) => (spieler(engine, pi).heroes || []).findIndex(h => h?.name === name);
const held = (engine, pi, name) => spieler(engine, pi).heroes?.[idx(engine, pi, name)];
const freie = (engine, pi, hi) => (spieler(engine, pi).supportZones?.[hi] || [[], [], []]).slice(0, 3).filter(z => !(z || []).length).length;
const stufe = (engine, pi, hi, name) => (spieler(engine, pi).abilityZones?.[hi] || []).find(z => z?.[0] === name)?.length || 0;
const istCreature = (engine, n) => { const cd = engine._getCardDB()[n]; return !!cd && hasCardType(cd, 'Creature') && (cd.subtype || '').toLowerCase() !== 'surprise'; };
const istChaorc = (engine, n) => engine._getCardDB()[n]?.archetype === 'Chaorcs';
const eigene = (engine, pi) => engine.cardInstances.filter(c => c.zone === 'support' && !c.faceDown && engine.physicalSide(c) === pi && (c.controller ?? c.owner) === pi && (() => { const cd = engine.getEffectiveCardData(c) || engine._getCardDB()[c.name]; return !!cd && hasCardType(cd, 'Creature'); })());
const aktionFrei = (engine, pi) => { try { return engine.gs.currentPhase < MAIN2 && !engine.mainActionSpent(pi); } catch { return engine.gs.currentPhase < MAIN2; } };
const heldFrei = (engine, pi, name) => { const hi = idx(engine, pi, name), u = engine.gs.hoptUsed || {}, t = engine.gs.turn; return hi >= 0 && handelt(held(engine, pi, name)) && u[`hero-effect:${name}:${pi}:${hi}`] !== t && u[`hero-effect:${name}:${pi}`] !== t; };
const templeLiegt = (engine, pi) => (engine.gs.areaZones?.[pi] || []).includes(TEMPLE) || engine.cardInstances.some(c => c.zone === 'area' && c.name === TEMPLE);

function gilt(engine, pi) {
  const ps = engine.gs?.players?.[pi];
  if (!ps || !(ps.heroes || []).some(h => h?.name === CALA || h?.name === ASRIEL)) return false;
  return new Set([...(ps.mainDeck || []), ...(ps.hand || [])].filter(n => CYCLING_DEMON_NAMES.has(n) || istChaorc(engine, n))).size >= 5;
}

// ── Werte ────────────────────────────────────────────────────────────────────

/** Was die Creature über diesen Zug hinaus wert ist (das verliert, wer sie opfert). */
const KOERPER = { [MOURNER]: 74, [FBALLER]: 50, [SUSP]: 46, [GRILL]: 20, [GUARD]: 24, [CANNIBAL]: 26, [WARG]: 17, [CHOIR]: 12, [FODDER]: 13, [CHOSEN]: 9 };
const koerper = (n) => KOERPER[n] ?? (CYCLING_DEMON_NAMES.has(n) ? 17 : 22);
/** Was der Nachfolger beim Platzieren einbringt (Infernous rechnet der Planer als Schaden). */
const BONUS = { [SERPENTOUS]: 40, [HYDROGEN]: 46, [HERBITHORN]: 30, [BOULDOR]: 32 };

function schadenWert(hps, d) {
  let best = 0;
  for (const hp of hps) if (hp > 0) best = Math.max(best, hp <= d ? hp * 0.4 + 95 + (hps.filter(x => x > 0).length === 1 ? 5000 : 0) : d * (0.42 + 0.12 * (1 - Math.min(1, (hp - d) / 400))));
  return best;
}
/** Trifft das lohnendste Ziel in `hps` (nicht `ausser`); → { v, i }. */
function triff(hps, d, ausser = -1) {
  let i = -1, w = 0;
  hps.forEach((hp, k) => { if (hp > 0 && k !== ausser) { const x = hp <= d ? hp * 0.4 + 95 + (hps.filter(y => y > 0).length === 1 ? 5000 : 0) : schadenWert([hp, 1e6], d); if (x > w) { w = x; i = k; } } });
  if (i >= 0) hps[i] = Math.max(0, hps[i] - d);
  return { v: w, i };
}

// ── Opfer-Planer ─────────────────────────────────────────────────────────────

/** Das Abbild des Planers: `vorrat` = Handkarten je Name (reine Zählung, nie die echte Hand). */
function lage(engine, pi) {
  const gs = engine.gs, ps = spieler(engine, pi), t = gs.turn, u = gs.hoptUsed || {}, geschuetzt = gs.firstTurnProtectedPlayer === engine.opponentOf(pi);
  let darf = null; try { darf = new Set(engine.getSacrificableCreatures(pi).map(c => c.inst.id)); } catch { /* alle */ }
  const stumm = (c) => { try { return engine.isCreatureEffectSuppressed(c); } catch { return false; } };
  const cr = eigene(engine, pi).map(c => ({
    id: c.id, n: c.name, h: c.heroIdx, alt: c.turnPlayed !== t, opferbar: !darf || darf.has(c.id), stumm: stumm(c),
    wach: c.turnPlayed !== t && !stumm(c) && u[`creature-effect:${c.id}`] !== t,
    schuss: c.name === MOURNER && !stumm(c) ? mournerRest(engine, c) : 0, zieht: c.name === CANNIBAL && !stumm(c) && u[`corpse_cannibal_draw:${c.id}:${pi}`] !== t,
  }));
  const arrived = new Set([...CYCLING_DEMON_NAMES].filter(n => { try { return !!engine._eintrittsLimitErreicht?.(n, pi); } catch { return false; } }));
  const occ = u[`free-ability:${OCC}:${pi}`] === t ? { l: 0, h: -1, a: false } : [0, 1, 2].filter(i => handelt(ps.heroes?.[i])).map(i => ({ l: stufe(engine, pi, i, OCC), h: i, a: ps.heroes[i].name === ASRIEL })).sort((a, b) => b.l * 10 + b.a - a.l * 10 - a.a)[0] || { l: 0, h: -1, a: false };
  return {
    cr, vorrat: zaehle(hand(engine, pi)), dk: zaehle(deck(engine, pi)), fbAblage: anzahl(ps.discardPile, FIREBALL), opfer: ps._creaturesSacrificedThisTurn || 0, arrived, occ,
    cala: heldFrei(engine, pi, CALA) ? idx(engine, pi, CALA) : -1, sm: [0, 1, 2].map(i => (handelt(ps.heroes?.[i]) && !ps.heroes[i].statuses?.bound ? stufe(engine, pi, i, SM) : -1)), frei: [0, 1, 2].map(i => freie(engine, pi, i)),
    temple: templeLiegt(engine, pi), akt: aktionFrei(engine, pi), hps: engine.heroesControlledBy(engine.opponentOf(pi)).map(x => (geschuetzt || !lebt(x.hero) || x.hero.statuses?.immune ? 0 : x.hero.hp)), v: 0, erst: null,
  };
}
/** Restliche Schüsse eines Ruin Mourners in diesem Zug (höchstens vier). */
const mournerRest = (engine, inst) => { try { return usesLeft(inst, engine.gs, { key: 'ruinBurn', max: 4 }); } catch { return 4; } };
const klon = (s) => ({ ...s, cr: s.cr.map(c => ({ ...c })), vorrat: { ...s.vorrat }, dk: { ...s.dk }, arrived: new Set(s.arrived), occ: { ...s.occ }, sm: s.sm, frei: s.frei.slice(), hps: s.hps.slice() });
const lege = (s, n, h, mehr = {}) => { s.frei[h]--; s.cr.push({ id: `neu${s.cr.length}`, n, h, alt: false, opferbar: true, stumm: false, wach: false, schuss: n === MOURNER ? 4 : 0, zieht: n === CANNIBAL, ...mehr }); };

/** Darf `c` für `quelle` geopfert werden? Frisches nur mit Asriels Occultism; Cannon Fodder für jeden Chaorc. */
const taugt = (s, c, q) => c.opferbar && (c.alt || (q.q === 'occ' && s.occ.a) || (c.n === FODDER && ['cala', 'fb', 'grill'].includes(q.q)));

/** Bucht das Opfer `c` (Creature des Bretts) oder Chosen Sacrifice aus der Hand (`c` = null) samt aller Auslöser. */
function opfere(s, c, q) {
  s.opfer++;
  if (s.temple) s.v += 21;
  if (s.hps.some(h => h > 0)) for (const m of s.cr) if (m.schuss > 0 && m !== c) { m.schuss--; s.v += triff(s.hps, 80).v; }
  for (const f of s.cr) if (f.n === FBALLER && !f.stumm && f !== c && !(q.q === 'fb' && q.id === f.id) && ((s.dk[FIREBALL] || 0) + s.fbAblage) > 0) { if (s.dk[FIREBALL]) s.dk[FIREBALL]--; else s.fbAblage--; s.vorrat[FIREBALL] = (s.vorrat[FIREBALL] || 0) + 1; s.v += 14; }
  for (const k of s.cr) if (k.zieht && k !== c) { k.zieht = false; s.v += 18; }
  if (!c) { s.vorrat[CHOSEN]--; s.v += 5; return; }                                                            // die Karte ist weg, die neue gezogen
  if (c.n === CHOSEN) s.v += 20;
  s.v -= koerper(c.n);
  s.cr = s.cr.filter(x => x !== c); s.frei[c.h]++;
  const nach = !c.stumm && CYCLE[c.n]?.successor;
  if (nach && s.dk[nach] > 0 && !s.arrived.has(nach)) {
    s.dk[nach]--; s.arrived.add(nach); lege(s, nach, c.h); s.v += koerper(nach) + (BONUS[nach] || 0);
    if (nach === INFERNOUS && s.hps.some(h => h > 0)) s.v += triff(s.hps, 150).v;
  } else if (s.vorrat[CANNIBAL] > 0 && s.sm[c.h] >= 1 && q.q !== 'susp') { s.vorrat[CANNIBAL]--; lege(s, CANNIBAL, c.h); s.v += 14; }
}
/** Welche Chaorcs holt Calamitusk? Die drei besten Möglichkeiten. */
function calaWahl(s, engine, ohne) {
  const l = [];
  for (const [q, abzug] of [['dk', 0], ['vorrat', 14]]) for (const n of Object.keys(s[q])) {
    if (!(s[q][n] > 0) || n === ohne || !istChaorc(engine, n) || !istCreature(engine, n)) continue;
    const st = n === MOURNER ? 4 - s.opfer : n === WARG ? 2 : 1;
    if (st - 1 > Math.max(0, s.sm[s.calaH])) continue;
    const hatFb = s.cr.some(c => c.n === FBALLER);
    l.push({ q, n, v: (n === FBALLER && hatFb ? 24 : koerper(n)) + (n === FODDER ? 6 : 0) - abzug });
  }
  return l.sort((a, b) => b.v - a.v).slice(0, 3);
}

function folgen(s, engine) {
  const out = [], quellen = [];
  const lebtZiel = s.hps.some(h => h > 0);
  if (s.occ.l > 0 && lebtZiel) quellen.push({ q: 'occ' });
  if (s.cala >= 0) quellen.push({ q: 'cala' });
  for (const c of s.cr) { if (c.wach && c.n === FBALLER && s.vorrat[FIREBALL] > 0 && lebtZiel) quellen.push({ q: 'fb', id: c.id }); if (c.wach && c.n === GRILL) quellen.push({ q: 'grill', id: c.id }); }
  const beschwoerer = s.sm.some(x => x >= 1);
  if (s.vorrat[GUARD] > 0 && beschwoerer) quellen.push({ q: 'guard' });
  if (s.vorrat[SUSP] > 0) quellen.push({ q: 'susp' });
  if (s.vorrat[TEMPLE] > 0 && !s.temple && beschwoerer) quellen.push({ q: 'temple' });
  for (const q of quellen) {
    const l = s.cr.filter(c => taugt(s, c, q) && c.id !== (q.q === 'fb' ? q.id : null)), gesehen = new Set();
    const wahl = l.filter(c => { const k = `${c.n}|${c.h}|${c.alt}|${c.wach}`; if (gesehen.has(k)) return false; gesehen.add(k); return true; });
    if (l.length && s.vorrat[CHOSEN] > 0 && q.q !== 'susp') wahl.push(null);
    for (const c of wahl) {
      const basis = () => { const k = klon(s); k.calaH = s.cala; return [k, c && k.cr.find(x => x.id === c.id)]; };
      const fertig = (k, mehr = {}) => { if (!k.erst) k.erst = { q: q.q, id: q.id, opfer: c ? c.id : 'hand', ...mehr }; out.push(k); };
      if (q.q === 'cala') {
        const [p, pc] = basis(); p.cala = -1; opfere(p, pc, q);
        if (p.frei[p.calaH] < 1) continue;
        for (const w of calaWahl(p, engine, c ? c.n : CHOSEN)) { const k = klon(p); k.calaH = p.calaH; k[w.q][w.n]--; lege(k, w.n, p.calaH); k.v += w.v; fertig(k, { holt: w.n }); }
        continue;
      }
      const [k, kc] = basis();
      if (q.q === 'susp') { if (k.sm[c.h] < 1) continue; k.vorrat[SUSP]--; opfere(k, kc, q); if (k.frei[c.h] < 1) continue; lege(k, SUSP, c.h); k.v += 40; }
      else {
        if (q.q === 'guard') k.vorrat[GUARD]--;
        if (q.q === 'temple') k.vorrat[TEMPLE]--;
        opfere(k, kc, q);
        if (q.q === 'occ') { const l2 = k.occ.l; k.occ.l = 0; k.v += triff(k.hps, 50 * l2).v; }
        if (q.q === 'fb') { k.vorrat[FIREBALL]--; const f = k.cr.find(x => x.id === q.id); if (f) f.wach = false; const a = triff(k.hps, 150); k.v += a.v + triff(k.hps, 150, a.i).v - 8; }
        if (q.q === 'grill') { const f = k.cr.find(x => x.id === q.id); if (f) f.wach = false; k.v += 3; }
        if (q.q === 'temple') { k.temple = true; k.v += 34; }
        if (q.q === 'guard') { const h = [0, 1, 2].find(i => k.sm[i] >= 1 && k.frei[i] > 0); if (h == null) continue; lege(k, GUARD, h); k.v += 14; }
      }
      fertig(k);
    }
  }
  if (s.akt) for (const n of Object.keys(s.vorrat)) {
    if (!(s.vorrat[n] > 0)) continue;
    if (n === TEMPLE ? s.temple || !beschwoerer : !istCreature(engine, n)) continue;
    const k = klon(s); k.akt = false; k.vorrat[n]--;
    if (n === TEMPLE) { k.temple = true; k.v += 34; } else {
      const st = n === MOURNER ? 4 - s.opfer : n === WARG ? 2 : n === CHOSEN || n === CHOIR ? 0 : 1, h = [0, 1, 2].filter(i => s.sm[i] >= Math.max(0, st) && s.frei[i] > 0).sort((a, b) => s.frei[b] - s.frei[a])[0];
      if (h == null || (CYCLING_DEMON_NAMES.has(n) && s.arrived.has(n))) continue;
      if (CYCLING_DEMON_NAMES.has(n)) k.arrived.add(n);
      lege(k, n, h); k.v += koerper(n) - 4;
    }
    if (!k.erst) k.erst = { q: 'akt', karte: n };
    out.push(k);
  }
  return out;
}
/** Beste Folge: { wert, erst }. `erste` erzwingt die erste Quelle (und deren Creature `id`). */
function plane(engine, pi, { erste = null, id = null, ohneAktion = false } = {}) {
  const s0 = lage(engine, pi), breite = engine._inMctsSim ? 6 : 70;
  if (ohneAktion) s0.akt = false;
  let best = { wert: erste ? -Infinity : 0, erst: null }, strahl = [s0];
  for (let i = 0; i < 9 && strahl.length; i++) {
    const neu = new Map();
    for (const s of strahl) for (const f of folgen(s, engine)) {
      if (i === 0 && erste && (f.erst.q !== erste || (id != null && f.erst.id !== id))) continue;
      const k = `${f.cr.map(c => `${c.n}${c.h}${c.alt ? 'a' : ''}${c.wach ? 'w' : ''}${c.schuss}`).sort().join()}|${f.occ.l}|${f.cala}|${f.akt}|${f.opfer}|${f.hps.join()}|${f.vorrat[FIREBALL] || 0}`, a = neu.get(k);
      if (!a || f.v > a.v) neu.set(k, f);
    }
    strahl = [...neu.values()].sort((a, b) => b.v - a.v).slice(0, breite);
    if (strahl[0] && strahl[0].v > best.wert) best = { wert: strahl[0].v, erst: strahl[0].erst };
  }
  return best;
}
/** Der gemerkte Plan zum jetzigen Stand. */
function plan(engine, pi) {
  const gs = engine.gs, key = `${gs.turn}|${gs.currentPhase}|${pi}|${hand(engine, pi).join()}|${Object.keys(gs.hoptUsed || {}).length}|${engine.cardInstances.filter(c => c.zone === 'support' || c.zone === 'area').map(c => c.id).join()}|${gs.players.map(p => (p.heroes || []).map(h => h?.hp || 0).join('.')).join('/')}|${aktionFrei(engine, pi) ? 1 : 0}`;
  if (engine._lpOpferPlan?.key !== key) engine._lpOpferPlan = { key, p: plane(engine, pi) };
  return engine._lpOpferPlan.p;
}

// ── Hand: Elana, Leadership ──────────────────────────────────────────────────

const jemandTot = (engine, pi) => (spieler(engine, pi).heroes || []).some(h => h?.name && !(h.hp > 0));
/** Wert der Karte als Aktion dieses Zuges (0 = keine). */
function aktionsWert(engine, pi, n) {
  if (n === TEMPLE) return templeLiegt(engine, pi) ? 0 : 38;
  if (!istCreature(engine, n)) return 0;
  if (n === MOURNER) return (spieler(engine, pi)._creaturesSacrificedThisTurn || 0) >= 2 ? 80 : 34;
  return n === FBALLER ? (eigene(engine, pi).some(c => c.name === FBALLER) ? 28 : 46) : n === BOULDOR ? 40 : CYCLING_DEMON_NAMES.has(n) ? 30 : n === CHOSEN ? 6 : koerper(n);
}
/** Behalte-Wert über den Zug hinaus; niedrig = zuerst weg. */
function behalten(engine, pi, n) {
  const H = hand(engine, pi), da = anzahl(H, n), liegen = eigene(engine, pi).length, fb = eigene(engine, pi).some(c => c.name === FBALLER);
  switch (n) {
    case IDOL: return liegen >= 2 ? 62 - 44 * (da - 1) : 26 - 10 * (da - 1);
    case ANKH: return jemandTot(engine, pi) ? 56 - 30 * (da - 1) : 14;
    case SM: return 48 - 14 * (da - 1); case OCC: return 54;
    case TEMPLE: return templeLiegt(engine, pi) || da > 1 ? 10 : 58;
    case FIREBALL: return fb ? 64 : 22;
    case CHOSEN: return 52 - 8 * (da - 1);
    case MOURNER: return 60 - 20 * (da - 1);
    case CANNIBAL: return 46 - 8 * (da - 1);
    case WARG: return 44 - 14 * (da - 1);
    case CHOIR: return 46 - 18 * (da - 1);
    case GIFT: return 40;
    default: return istCreature(engine, n) ? 28 + koerper(n) * 0.4 - 10 * (da - 1) : 30;
  }
}
const nachWert = (engine, pi, ix) => (ix || hand(engine, pi).map((_, i) => i)).map(i => ({ i, n: hand(engine, pi)[i] })).filter(x => x.n != null).map(x => ({ ...x, w: behalten(engine, pi, x.n) })).sort((a, b) => a.w - b.w);

/** Erwartete beste Aktion nach Elanas Tausch (Hand + 1 Karten aus Deck und Hand). */
function erwarteteAktion(engine, pi) {
  const pool = [...deck(engine, pi), ...hand(engine, pi)].map(n => aktionsWert(engine, pi, n)).sort((a, b) => b - a), k = hand(engine, pi).length + 1, N = pool.length;
  let rest = 1, e = 0;
  for (let i = 0; i < N && rest > 0.005; i++) { const p = Math.min(1, k / Math.max(k, N - i)); e += rest * p * pool[i]; rest *= 1 - p; }
  return e;
}
/** Lohnt Elanas Tausch jetzt? */
function elanaLohnt(engine, pi) {
  const H = hand(engine, pi), p = plan(engine, pi);
  if (!H.length || deck(engine, pi).length < 8) return false;
  if (nochAnzulegen(engine, pi)) return false;
  if (engine.gs.currentPhase < MAIN2 && aktionFrei(engine, pi)) {
    if (p.erst && p.erst.q !== 'akt') return false;                                                          // erst ausspielen, was die Hand hergibt
    const beste = Math.max(0, ...H.map(n => (n === TEMPLE || istCreature(engine, n) ? (p.erst?.karte === n || spielbar(engine, pi, n) ? aktionsWert(engine, pi, n) : 0) : 0)));
    return erwarteteAktion(engine, pi) > beste + 14 && haltenswert(engine, pi) < 30;                          // die beste Aktion der Hand ist viel schwächer als das Deck erwarten lässt
  }
  return !p.erst && haltenswert(engine, pi) < 45;
}
/** Was über den Durchschnitt hinaus verloren ginge (Deepsea Idol zählt nicht, Vorgabe). */
const haltenswert = (engine, pi) => hand(engine, pi).filter(n => n !== IDOL).reduce((k, n) => k + Math.max(0, (n === ANKH && jemandTot(engine, pi) && (spieler(engine, pi).gold || 0) >= 2 ? 66 : behalten(engine, pi, n)) - 46), 0);
const spielbar = (engine, pi, n) => { const cd = engine._getCardDB()[n], ps = spieler(engine, pi); return [0, 1, 2].some(i => { if (!handelt(ps.heroes?.[i]) || ps.heroes[i].statuses?.bound || (n !== TEMPLE && !freie(engine, pi, i))) return false; try { return !!engine.heroMeetsLevelReq(pi, i, cd); } catch { return false; } }); };
const kannAnlegen = (engine, pi, n, hi) => { try { return lebt(spieler(engine, pi).heroes[hi]) && !spieler(engine, pi).abilityGivenThisTurn?.[hi] && !!engine.canAttachAbilityToHero(pi, n, hi); } catch { return false; } };
const nochAnzulegen = (engine, pi) => [SM, OCC].some(n => hand(engine, pi).includes(n) && [0, 1, 2].some(hi => kannAnlegen(engine, pi, n, hi) && !veto(engine, pi, { art: 'faehigkeitAnlegen', cardName: n, heroIdx: hi })));

// ── Vertrag ──────────────────────────────────────────────────────────────────

const choirZuerst = (engine, pi) => !(spieler(engine, pi)._creaturesSummonedThisTurn || 0) && hand(engine, pi).includes(CHOIR) && spielbar(engine, pi, CHOIR);
const QUELLE = { [GUARD]: 'guard', [SUSP]: 'susp', [TEMPLE]: 'temple' };

function veto(engine, pi, a) {
  const n = a?.cardName, ps = spieler(engine, pi);
  if (!ps || !n) return false;
  switch (a.art) {
    case 'karte': {
      if (a.zusatz && QUELLE[n]) {                                                                           // kostet ein Opfer: nur, wenn der Plan es jetzt will
        if (choirZuerst(engine, pi)) return true;
        const e = plan(engine, pi).erst;
        if (e?.q !== QUELLE[n]) return true;
        const drauf = a.zoneSlot != null && a.heroIdx != null && engine.cardInstances.find(c => c.zone === 'support' && engine.physicalSide(c) === pi && c.heroIdx === a.heroIdx && c.zoneSlot === a.zoneSlot);
        return n === SUSP ? !!drauf && drauf.id !== e.opfer : !!drauf && drauf.id !== e.opfer && freieGesamt(engine, pi) > 0;
      }
      if (!istCreature(engine, n) || n === CHOIR) return false;
      if (n === CHOSEN && !a.zusatz) return hand(engine, pi).some(c => c !== CHOSEN && istCreature(engine, c) && spielbar(engine, pi, c));   // auf der Hand ist es mehr wert
      return choirZuerst(engine, pi);
    }
    case 'faehigkeitAnlegen': {
      const E = idx(engine, pi, ELANA), hi = a.heroIdx, S = (i) => stufe(engine, pi, i, SM);
      if (n === OCC) { const A = idx(engine, pi, ASRIEL); return hi !== A && A >= 0 && kannAnlegen(engine, pi, OCC, A); }
      if (n !== SM) return false;
      if (hi !== E && E >= 0 && stufe(engine, pi, E, CREA) > 0 && kannAnlegen(engine, pi, SM, E) && anzahl(hand(engine, pi), SM) < 2) return true;   // Creativity zieht
      if (hi === E) return false;
      const andere = [0, 1, 2].filter(i => i !== hi && i !== E && kannAnlegen(engine, pi, SM, i));
      return S(hi) >= 1 && andere.some(i => S(i) < 1);                                                       // erst jeder auf 1
    }
    case 'faehigkeit':
      if (n === OCC) return choirZuerst(engine, pi) || plan(engine, pi).erst?.q !== 'occ';
      if (n === LEAD) return !nachWert(engine, pi).some(x => x.w < TAUSCH);
      return false;
    case 'heldEffekt':
      if (n === CALA) return choirZuerst(engine, pi) || plan(engine, pi).erst?.q !== 'cala';
      if (n === ELANA) return choirZuerst(engine, pi) || !elanaLohnt(engine, pi);
      return false;
    case 'kreaturEffekt': {
      if (n !== FBALLER && n !== GRILL) return false;
      const e = plan(engine, pi).erst;
      return choirZuerst(engine, pi) || e?.q !== (n === GRILL ? 'grill' : 'fb') || (a.inst && e.id !== a.inst.id);
    }
    default: return false;
  }
}
const freieGesamt = (engine, pi) => [0, 1, 2].reduce((k, i) => k + freie(engine, pi, i), 0);

function vorrang(engine, pi, a) {
  const n = a?.cardName, p = a?.art && ['karte', 'faehigkeit', 'heldEffekt', 'kreaturEffekt'].includes(a.art) ? plan(engine, pi).erst : null;
  switch (a?.art) {
    case 'karte':
      if (a.zusatz && n === CHOIR) return 20;
      if (a.zusatz && QUELLE[n]) return p?.q === QUELLE[n] ? 15 : 0;
      if (p?.q === 'akt' && p.karte === n) return 18;
      return n === TEMPLE || istCreature(engine, n) ? Math.max(1, aktionsWert(engine, pi, n) / 10) : 0;
    case 'faehigkeit': return n === OCC ? 5 : n === LEAD ? 1 : 0;
    case 'heldEffekt': return n === CALA ? 6 : n === ELANA ? 2 : 0;
    case 'kreaturEffekt': return n === FBALLER || n === GRILL || n === SUSP ? 5 : 0;
    default: return 0;
  }
}

function antwort(engine, pi, pd) {
  const t = pd?.type, titel = pd?.title || '';
  if (t === 'cardGallery' && titel === CALA) {
    const w = engine._lpOpferHolt, c = (pd.cards || []).find(x => x.name === w) || [...(pd.cards || [])].sort((x, y) => koerper(y.name) - koerper(x.name))[0];
    return c ? { cardName: c.name, source: ((pd.cards || []).find(x => x.name === c.name && x.source === 'deck') || c).source } : undefined;
  }
  if (t === 'zonePick' && titel === SUSP) {
    const id = plane(engine, pi, { erste: 'susp', ohneAktion: true }).erst?.opfer, c = engine.cardInstances.find(x => x.id === id), z = c && (pd.zones || []).find(x => x.heroIdx === c.heroIdx && x.slotIdx === c.zoneSlot);
    return z ? { heroIdx: z.heroIdx, slotIdx: z.slotIdx, ...(z.owner != null ? { owner: z.owner } : {}) } : undefined;
  }
  if (t === 'handPick' && /^Leadership/.test(titel)) {
    const l = nachWert(engine, pi, pd.eligibleIndices).filter(x => x.w < TAUSCH).slice(0, pd.maxSelect || 1);
    return l.length ? { selectedCards: l.map(x => ({ cardName: x.n, handIndex: x.i })) } : { cancelled: true };
  }
  if (t === 'forceDiscard') { const x = nachWert(engine, pi, pd.eligibleIndices)[0]; return x ? { cardName: x.n, handIndex: x.i } : undefined; }
  if (t === 'optionPicker' && titel === GRILL) {
    const ids = (pd.options || []).map(o => o.id), hpId = 'hp', atkId = 'atk';
    if (!ids.includes(hpId) || !ids.includes(atkId)) return undefined;
    const L = (i) => (spieler(engine, i).heroes || []).filter(lebt).length;
    return { optionId: L(pi) >= L(engine.opponentOf(pi)) ? hpId : atkId };
  }
  return undefined;
}

const OPFERTITEL = { [`${CALA} — Cannibalize`]: 'cala', [`${FBALLER} — Sacrifice`]: 'fb', [`${GRILL} — Sacrifice`]: 'grill', [`${GUARD} — Sacrifice`]: 'guard', [`${TEMPLE} — Sacrifice`]: 'temple' };
function ziel(engine, pi, { validTargets, config } = {}) {
  const l = validTargets || [], titel = config?.title || '', q = OPFERTITEL[titel] || (titel === OCC && config?.baseDamage == null && l.every(t => t.owner === pi) ? 'occ' : null);
  if (!q || !l.length) return undefined;
  const inst = (t) => t.cardInstance || engine.cardInstances.find(c => c.zone === 'support' && c.heroIdx === t.heroIdx && c.zoneSlot === t.slotIdx && engine.physicalSide(c) === t.owner);
  // Fireball liegt während der Opferwahl noch auf der Hand; die Quelle gilt noch als unbenutzt — der Plan passt also.
  const e = plane(engine, pi, { erste: q, ohneAktion: engine.gs.currentPhase >= MAIN2 }).erst;
  engine._lpOpferHolt = e?.holt;
  let t = e && (e.opfer === 'hand' ? l.find(x => x.type === 'hand' && x.cardName === CHOSEN) || l.find(x => x.cardName === CHOSEN) : l.find(x => x.type !== 'hand' && inst(x)?.id === e.opfer));
  if (!t) t = [...l].sort((x, y) => opferPreis(x.cardName || inst(x)?.name, x.type === 'hand') - opferPreis(y.cardName || inst(y)?.name, y.type === 'hand'))[0];
  return t ? [t.id] : undefined;
}
/** Rückfall ohne Plan: billigstes Opfer zuerst. */
const opferPreis = (n, ausHand) => (ausHand ? 8 : n === CHOSEN ? -10 : CYCLING_DEMON_NAMES.has(n) ? 0 : koerper(n));

module.exports = {
  name: 'opferdemons',
  gilt, veto, vorrang, antwort, ziel,
  beansprucht: (engine, pi, pd) => antwort(engine, pi, pd) !== undefined,
  // Bausteine (Tests)
  plane, lage, elanaLohnt, erwarteteAktion, aktionsWert, behalten, haltenswert,
};
