// ═══════════════════════════════════════════
//  CPU-LEITPLANKE: Chaos-Diamond Runde für Runde (Structure Deck „Spellbound Chaos": Victorica, Chaos-Diamond, Tryse; gilt für jedes Deck, das mit Chaos-Diamond startet)
//
//  Mit dem Spielgestalter abgestimmt, 28.12.2026:
//   · Chaos-Diamond ist die Aktion jeder Runde — nur nicht, solange der Gegner im ersten Zug geschützt ist (fast alles im Potion Deck verpufft), außer die Aktion hätte gar kein anderes Ziel.
//   · Giga Steroids: erst Tryse angreifen lassen, dann Chaos-Diamond als zweite Aktion.
//   · Null Zone erst, wenn die eigenen Spells dieses Zuges gewirkt sind, stark bevorzugt mit Beer, und VOR neuen Piranhas (die räumen dann gleich ihre Tokens; negiert wären sie in jeder Reihenfolge, Null Zone trifft auch später Beschworenes). Davor nur mit Beer in Reichweite und nur gegen Verteidigung, die sie ausschaltet. Beer nicht verschwenden, wenn die
//     Reihenfolge schon reicht: es heilt Chaos-Diamond, wenn er in diesem Zug noch wirken soll (Null Zone hält bis zum Ende des EIGENEN nächsten Zuges, sperrt dort also auch ihn).
//   · Fighting auf Tryse, Wisdom auf Victorica (Dangerous Knowledge), Leadership auf Chaos-Diamond; Performance auf Fighting oder Leadership, Stealth 3 nur gegen hochstufige Einzelziel-Karten.
//   · Wheels, sobald 10 Gold da sind und die Hand nicht voll ist: dem Deck gehen die Karten aus, Gold hat es genug.
//   · Victoricas Effekt und Pollution Piranha immer (`cpuMeta.forcePlay` der Karten), Dangerous Knowledge nach `_helden-wissen.js`.
// ═══════════════════════════════════════════

'use strict';

const { hasCardType } = require('./_hooks');
const { countFreeZones, countPollutionTokens } = require('./_pollution-shared');
const { bestesWissen } = require('./_helden-wissen');

const CHAOS = 'Chaos-Diamond, the Cracked Keeper', VICTORICA = 'Victorica, the Eternal Empress', TRYSE = 'Tryse, the Shadow Slayer';
const NULLZONE = 'Null Zone', BEER = 'Beer', STEROIDS = 'Giga Steroids', DK = 'Dangerous Knowledge', QUICK = 'Quick Attack', HEAVY = 'Heavy Hit', SKA = 'Ska Harpyformer', GUARD = 'Aggressive Town Guard', PIRANHA = 'Pollution Piranha', CHEST = 'Treasure Chest', WHEELS = 'Wheels', CHAIN = 'Chain Lightning';
const FIGHTING = 'Fighting', WISDOM = 'Wisdom', LEADERSHIP = 'Leadership', PERFORMANCE = 'Performance', STEALTH = 'Stealth', REAPPEARANCE = 'Spontaneous Reappearance';
const MAIN1 = 2, MAIN2 = 4;

const spieler = (engine, pi) => engine.gs.players[pi];
const hand = (engine, pi) => spieler(engine, pi).hand || [];
const anzahl = (l, n) => (l || []).reduce((k, c) => k + (c === n ? 1 : 0), 0);
const lebt = (h) => !!h?.name && h.hp > 0;
const idx = (engine, pi, n) => (spieler(engine, pi).heroes || []).findIndex(h => h?.name === n && h.hp > 0);
const stufe = (engine, pi, hi, n) => (spieler(engine, pi).abilityZones?.[hi] || []).find(z => z?.[0] === n)?.length || 0;
const db = (engine, n) => engine._getCardDB()[n];
const geschuetzt = (engine, pi) => engine.gs.firstTurnProtectedPlayer === engine.opponentOf(pi);
const kannAnlegen = (engine, pi, n, hi) => { try { return hi >= 0 && lebt(spieler(engine, pi).heroes[hi]) && stufe(engine, pi, hi, n) < 3 && !!engine.canAttachAbilityToHero(pi, n, hi); } catch { return false; } };
const steroideAktiv = (engine, pi) => !!spieler(engine, pi).onSteroids;

function gilt(engine, pi) {
  const ps = engine.gs?.players?.[pi];
  return !!ps && (ps.heroes || []).some(h => h?.name === CHAOS) && (ps.potionDeck || []).filter(n => db(engine, n)?.cardType === 'Spell').length >= 2;
}

// ── Chaos-Diamond ────────────────────────────────────────────────────────────

const chaosVerbraucht = (engine, pi) => engine.gs.hoptUsed?.[engine.heroHoptKey(CHAOS, pi)] === engine.gs.turn;
/** Zaubersperren (Null Zone, Anti Magic Zone …) und harte Zustände: beide Spells verpufften, die Karten wären weg. */
const gesperrt = (h) => !!(h?.statuses?.nulled || h?.statuses?.magic_silenced || h?.statuses?.frightened || h?.statuses?.polymorphed || h?.statuses?.berserked);
const handlungsunfaehig = (h) => !!(h?.statuses?.frozen || h?.statuses?.stunned || h?.statuses?.negated);
/** Soll Chaos-Diamond in diesem Zug noch wirken? */
function chaosOffen(engine, pi) {
  const i = idx(engine, pi, CHAOS);
  return i >= 0 && !chaosVerbraucht(engine, pi) && (spieler(engine, pi).potionDeck || []).length > 0 && !geschuetzt(engine, pi) && engine.gs.currentPhase < MAIN2;
}
const chaosBereit = (engine, pi) => { const h = spieler(engine, pi).heroes?.[idx(engine, pi, CHAOS)]; return chaosOffen(engine, pi) && !gesperrt(h) && !handlungsunfaehig(h); };

// ── Tryse ────────────────────────────────────────────────────────────────────

const angreifer = (engine, pi) => [0, 1, 2].filter(i => lebt(spieler(engine, pi).heroes?.[i]) && !handlungsunfaehig(spieler(engine, pi).heroes[i]) && stufe(engine, pi, i, FIGHTING) >= 1).sort((a, b) => (spieler(engine, pi).heroes[b].atk || 0) - (spieler(engine, pi).heroes[a].atk || 0));
/** Eine lohnende Aktion VOR Chaos-Diamond (Heavy Hit, oder Quick Attack als zweite Attack, oder eine zweite Creature)? */
const angriffMoeglich = (engine, pi) => !geschuetzt(engine, pi) && angreifer(engine, pi).length > 0 && (hand(engine, pi).includes(HEAVY) || hand(engine, pi).includes(QUICK));
const creatureAktion = (engine, pi) => hand(engine, pi).some(n => hasCardType(db(engine, n) || {}, 'Creature') && n !== PIRANHA) && countFreeZones(engine.gs, pi) >= 1;

// ── Null Zone und Beer ───────────────────────────────────────────────────────

const beerBereit = (engine, pi) => hand(engine, pi).includes(BEER) && (spieler(engine, pi).gold || 0) >= 4;
/** Wie sehr trifft Null Zone den Gegner? Creatures mit aktiven Effekten und Heroes mit Zauberschulen. */
function nullNutzen(engine, pi) {
  const oi = engine.opponentOf(pi), op = spieler(engine, oi);
  const creatures = engine.cardInstances.filter(c => c.zone === 'support' && !c.faceDown && !c.counters?.nulled && (c.controller ?? c.owner) === oi && engine.zaehltAlsCreature(c) && (db(engine, c.name)?.effect || '').length > 0).length;
  const schulen = (op.abilityZones || []).reduce((k, z, i) => k + (lebt(op.heroes?.[i]) ? (z || []).filter(s => ['Destruction Magic', 'Decay Magic', 'Magic Arts', 'Support Magic'].includes(s?.[0])).reduce((a, s) => a + s.length, 0) : 0), 0);
  const gewirkt = Object.entries(engine._schoolUse?.[oi] || {}).reduce((k, [s, u]) => k + (s !== FIGHTING && s !== 'Summoning Magic' ? u.casts || 0 : 0), 0);
  return 22 * creatures + 12 * schulen + 10 * Math.min(4, gewirkt);
}
/** Was kostet sie uns? Der eigene nächste Chaos-Diamond-Zug, wenn kein Beer ihn löst, und zwei Plätze. */
function nullPreis(engine, pi) {
  const naechster = idx(engine, pi, CHAOS) >= 0 && (spieler(engine, pi).potionDeck || []).length > 0, geloest = hand(engine, pi).includes(BEER) && (spieler(engine, pi).gold || 0) + 4 >= 4;
  return 14 + (naechster && !geloest ? 56 : 0) - (idx(engine, pi, VICTORICA) >= 0 ? 4 : 0);
}
/** Verteidigende Creatures des Gegners, die Null Zone stilllegt („negate that damage", „reduce"): nur dafür lohnt sie sich VOR Chaos-Diamond. */
const SCHUTZ_TXT = /(negate|reduce|prevent|redirect|instead)[^.]{0,60}damage|damage[^.]{0,60}(negated|reduced|becomes 0|redirect)|cannot (take damage|be (chosen|defeated))/i;
const schutzCreature = (engine, pi) => engine.cardInstances.some(c => c.zone === 'support' && !c.faceDown && !c.counters?.nulled && (c.controller ?? c.owner) !== pi && engine.zaehltAlsCreature(c) && SCHUTZ_TXT.test(db(engine, c.name)?.effect || ''));
function nullJetzt(engine, pi) {
  if (geschuetzt(engine, pi) || nullNutzen(engine, pi) <= nullPreis(engine, pi)) return false;
  return !chaosBereit(engine, pi) || (beerBereit(engine, pi) && schutzCreature(engine, pi));
}
/** Kommt Null Zone in diesem Zug noch? Dann warten neue Pollution Piranhas darauf. */
function nullKommt(engine, pi) {
  const ps = spieler(engine, pi), cd = db(engine, NULLZONE);
  if (!hand(engine, pi).includes(NULLZONE) || !cd || geschuetzt(engine, pi) || countFreeZones(engine.gs, pi) < 2 || nullNutzen(engine, pi) <= nullPreis(engine, pi)) return false;
  return (ps.heroes || []).some((h, i) => { try { return lebt(h) && !handlungsunfaehig(h) && !gesperrt(h) && engine.heroMeetsLevelReq(pi, i, cd); } catch { return false; } });
}
/** Lohnt Beer? Immer für Chaos-Diamond, der in diesem Zug noch wirken soll; sonst nur gegen Zustände, die weiter Schaden machen oder einen Angreifer lähmen. */
function beerZiele(engine, pi) {
  const ps = spieler(engine, pi), l = [], aufheben = anzahl(hand(engine, pi), BEER) < 2 && idx(engine, pi, CHAOS) >= 0 && (hand(engine, pi).includes(NULLZONE) || !!spieler(engine, pi).heroes[idx(engine, pi, CHAOS)].statuses?.nulled);
  (ps.heroes || []).forEach((h, i) => {
    if (!lebt(h)) return;
    const s = h.statuses || {}, chaos = h.name === CHAOS;
    let w = 0;
    if (chaos && chaosOffen(engine, pi) && (gesperrt(h) || handlungsunfaehig(h))) w = 100;
    else if (handlungsunfaehig(h) && engine.gs.currentPhase === MAIN1) w = h.name === TRYSE && hand(engine, pi).some(n => n === QUICK || n === HEAVY) && stufe(engine, pi, i, FIGHTING) ? 50 : 0;
    if (s.burned) w += h.hp <= 180 ? 45 : 26;
    if (s.poisoned) w += 12 * Math.min(4, s.poisoned.stacks || 1);
    if (w < 60 && aufheben) return;                                                                                                 // das einzige Beer gehört zu Null Zone
    if (w >= 26) l.push({ i, w });
  });
  return l.sort((a, b) => b.w - a.w).slice(0, Math.floor((ps.gold || 0) / 4));
}

// ── Abilities ────────────────────────────────────────────────────────────────

/** Wirkt der Gegner hochstufige Karten gegen einzelne Ziele? Nur dann ist Stealth 3 etwas wert. */
const hochstufig = (engine, pi) => Object.values(engine._schoolUse?.[engine.opponentOf(pi)] || {}).reduce((k, u) => k + (u.levels || []).filter(l => l >= 3).length, 0) >= 2;
function anlegeWert(engine, pi, n, hi) {
  const h = spieler(engine, pi).heroes?.[hi];
  if (!lebt(h)) return 0;
  const st = stufe(engine, pi, hi, n), kraft = h.name === TRYSE ? 1 : (h.atk || 0) >= 80 ? 0.55 : 0.15;
  switch (n) {
    case FIGHTING: return (st === 0 ? 100 : st === 1 ? 46 : 58) * kraft;                                                             // Stufe 1 macht alle Attacks spielbar, Stufe 3 gibt +40
    case WISDOM: return h.name === VICTORICA ? (st ? 12 : 60) : 8;
    case LEADERSHIP: return (st === 0 ? 62 : st === 1 ? 52 : 44) * (h.name === CHAOS ? 1 : h.name === VICTORICA ? 0.9 : 0.35) * ([0, 1, 2].some(i => i !== hi && lebt(spieler(engine, pi).heroes?.[i]) && stufe(engine, pi, i, LEADERSHIP) > st) ? 0.3 : 1);
    default: return 20;
  }
}
/** Bester Platz für Performance: { hi, n, w }. */
function performanceWahl(engine, pi) {
  const l = [];
  for (const hi of [0, 1, 2]) {
    if (!lebt(spieler(engine, pi).heroes?.[hi]) || spieler(engine, pi).heroes[hi].hp <= 50) continue;
    for (const z of (spieler(engine, pi).abilityZones?.[hi] || [])) {
      const n = z?.[0], st = (z || []).length;
      if (!n || st < 1 || st > 2) continue;
      l.push({ hi, n, w: n === STEALTH ? (hochstufig(engine, pi) && st === 2 ? 40 : 4) : n === FIGHTING || n === LEADERSHIP ? anlegeWert(engine, pi, n, hi) : 6 });
    }
  }
  return l.sort((a, b) => b.w - a.w)[0] || null;
}

// ── Hand ─────────────────────────────────────────────────────────────────────

function behalten(engine, pi, n) {
  const H = hand(engine, pi), k = anzahl(H, n), T = idx(engine, pi, TRYSE), schlag = angreifer(engine, pi).length > 0 || (H.includes(FIGHTING) && T >= 0), chaos = idx(engine, pi, CHAOS) >= 0;
  switch (n) {
    case DK: return Math.min(85, Math.max(6, 10 + Math.max(0, ...[0, 1, 2].map(i => (lebt(spieler(engine, pi).heroes?.[i]) ? bestesWissen(engine, pi, i)?.w || 0 : 0))))) - 14 * (k - 1);
    case NULLZONE: return Math.min(64, 18 + 0.6 * nullNutzen(engine, pi)) - 24 * (k - 1);
    case QUICK: return (schlag ? 62 : 24) - 10 * (k - 1);
    case HEAVY: return (schlag ? 54 : 20) - 12 * (k - 1);
    case FIGHTING: { const w = Math.max(...[0, 1, 2].map(i => (kannAnlegen(engine, pi, FIGHTING, i) ? anlegeWert(engine, pi, FIGHTING, i) : 0))); return Math.min(90, w) - 14 * (k - 1); }
    case LEADERSHIP: { const w = Math.max(...[0, 1, 2].map(i => (kannAnlegen(engine, pi, LEADERSHIP, i) ? anlegeWert(engine, pi, LEADERSHIP, i) : 0))); return w - 16 * (k - 1); }
    case PERFORMANCE: { const w = performanceWahl(engine, pi)?.w || 0; return Math.max(w, H.includes(SKA) || engine.cardInstances.some(c => c.zone === 'support' && c.name === SKA && (c.controller ?? c.owner) === pi) ? 50 : 0) - 16 * (k - 1); }
    case WISDOM: { const V = idx(engine, pi, VICTORICA); return V >= 0 && !stufe(engine, pi, V, WISDOM) ? 50 : 9; }
    case SKA: return 60 - 18 * (k - 1); case GUARD: return 56 - 16 * (k - 1); case PIRANHA: return countPollutionTokens(engine, pi) || H.includes(NULLZONE) ? 54 - 14 * (k - 1) : 34;
    case STEROIDS: return chaos && schlag ? 46 - 20 * (k - 1) : 12; case BEER: return chaos ? 34 - 16 * (k - 1) : 14; case CHEST: return 22; case CHAIN: return [0, 1, 2].some(i => lebt(spieler(engine, pi).heroes?.[i]) && stufe(engine, pi, i, 'Destruction Magic') + stufe(engine, pi, i, WISDOM) >= 3) ? 60 : 9;
    case WHEELS: return ((spieler(engine, pi).gold || 0) >= 6 ? 66 : 48) - 20 * (k - 1);
    default: return 38;
  }
}
const sortiert = (engine, pi, indizes) => { const H = hand(engine, pi); return (indizes || H.map((_, i) => i)).map(i => ({ i, n: H[i] })).filter(x => x.n != null).map(x => ({ ...x, w: behalten(engine, pi, x.n) })).sort((a, b) => a.w - b.w); };

// ── Vertrag ──────────────────────────────────────────────────────────────────

function veto(engine, pi, a) {
  const n = a?.cardName, ps = spieler(engine, pi);
  if (!ps || !n) return false;
  switch (a.art) {
    case 'heldAktion': {
      if (n !== CHAOS) return false;
      if (gesperrt(ps.heroes?.[a.heroIdx])) return true;                                                                            // beide Spells verpufften
      return geschuetzt(engine, pi) && (creatureAktion(engine, pi) || [0, 1, 2].some(i => lebt(ps.heroes?.[i]) && stufe(engine, pi, i, 'Adventurousness') > 0));   // Zug 1: nur, wenn die Aktion sonst verfiele
    }
    case 'karte':
      if (n === NULLZONE) return !nullJetzt(engine, pi);
      if (n === PIRANHA) return nullKommt(engine, pi);                                                                                 // erst Null Zone, dann neue Piranhas
      if ((n === HEAVY || n === QUICK || n === CHAIN) && geschuetzt(engine, pi)) return true;
      return false;
    case 'artefakt':
      if (n === BEER) return !beerZiele(engine, pi).length;
      if (n === STEROIDS) return !chaosBereit(engine, pi) || !(angriffMoeglich(engine, pi) || anzahl(hand(engine, pi).filter(c => hasCardType(db(engine, c) || {}, 'Creature')), GUARD) + anzahl(hand(engine, pi), SKA) >= 2);
      return false;
    case 'faehigkeitAnlegen': {
      if (n === PERFORMANCE) { const p = performanceWahl(engine, pi); return !p || p.w < 20 || p.hi !== a.heroIdx; }
      if (![FIGHTING, WISDOM, LEADERSHIP].includes(n)) return false;
      const w = anlegeWert(engine, pi, n, a.heroIdx);
      return w < 20 || [0, 1, 2].some(i => i !== a.heroIdx && kannAnlegen(engine, pi, n, i) && anlegeWert(engine, pi, n, i) > w);     // für die anderen aufheben (sonst wegmischen)
    }
    default: return false;
  }
}

function vorrang(engine, pi, a) {
  const n = a?.cardName;
  switch (a?.art) {
    case 'heldAktion': return n !== CHAOS || geschuetzt(engine, pi) ? 0 : steroideAktiv(engine, pi) && angriffMoeglich(engine, pi) ? 1 : 100;
    case 'karte':
      if (n === NULLZONE) return a.zusatz === false ? 0 : nullJetzt(engine, pi) ? 8 : 0;
      if (a.zusatz) return 0;
      if ((n === HEAVY || n === QUICK) && steroideAktiv(engine, pi) && chaosBereit(engine, pi)) return n === HEAVY ? 40 : 30;          // zuerst zuschlagen, Chaos-Diamond ist die zweite Aktion
      return 0;
    case 'artefakt': return n === CHEST ? 9 : n === WHEELS ? (hand(engine, pi).length <= 5 ? 7 : 0) : n === BEER ? (beerZiele(engine, pi)[0]?.w >= 50 ? 8 : 0) : n === STEROIDS ? 5 : 0;
    case 'faehigkeit': return n === LEADERSHIP ? 2 : 0;
    default: return 0;
  }
}

function antwort(engine, pi, pd) {
  const t = pd?.type, titel = pd?.title || '', H = hand(engine, pi);
  if (t === 'handPick' && titel.startsWith(LEADERSHIP)) {
    const drei = /Lv3$/.test(titel), l = sortiert(engine, pi, pd.eligibleIndices).filter(x => x.w < 40).slice(0, pd.maxSelect || 1);
    if (!l.length && drei && H.length) l.push(sortiert(engine, pi, pd.eligibleIndices)[0]);                                          // Stufe 3 zieht eine Karte mehr
    return l.length ? { selectedCards: l.map(x => ({ cardName: H[x.i], handIndex: x.i })) } : { cancelled: true };
  }
  if (t === 'forceDiscard') { const x = sortiert(engine, pi, pd.eligibleIndices)[0]; return x ? { cardName: x.n, handIndex: x.i } : undefined; }
  if (t === 'cardGalleryMulti' && titel === REAPPEARANCE) {
    const max = Math.min(pd.selectCount || 0, 8 - H.length, Math.max(2, 2 * (countFreeZones(engine.gs, pi) - 2)));                    // je zwei Karten ein Pollution Token; Plätze frei halten
    const l = (pd.cards || []).flatMap(c => Array(c.count || 1).fill(c.name)).map(n => ({ n, w: db(engine, n)?.cardType === 'Spell' && ![NULLZONE, DK].includes(n) ? 5 : behalten(engine, pi, n) })).sort((x, y) => y.w - x.w).filter(x => x.w >= 20).slice(0, Math.max(0, max));
    return l.length ? { selectedCards: l.map(x => x.n) } : undefined;
  }
  if (titel === SKA && t === 'optionPicker') {
    const o = (pd.options || []).map(x => ({ id: x.id, hi: (spieler(engine, pi).heroes || []).findIndex(h => h?.name === x.label) })).filter(x => x.hi >= 0)
      .map(x => ({ ...x, w: Math.max(...[FIGHTING, LEADERSHIP, WISDOM].map(n => (kannAnlegen(engine, pi, n, x.hi) ? anlegeWert(engine, pi, n, x.hi) : 0))) })).sort((a, b) => b.w - a.w)[0];
    engine._lpChaosSka = o?.hi;
    return o ? { optionId: o.id } : undefined;
  }
  if (titel === SKA && t === 'cardGallery') {
    const hi = engine._lpChaosSka ?? idx(engine, pi, TRYSE), c = (pd.cards || []).map(x => ({ x, w: anlegeWert(engine, pi, x.name, hi) })).sort((a, b) => b.w - a.w)[0]?.x;
    return c ? { cardName: c.name, ...(c.source ? { source: c.source } : {}) } : undefined;
  }
  return undefined;
}

function ziel(engine, pi, { validTargets, config } = {}) {
  if ((config?.source || config?.title || config?.previewCardName) !== BEER) return undefined;
  const l = beerZiele(engine, pi).filter((x, i) => i === 0 || x.w >= 40).map(x => (validTargets || []).find(t => t.type === 'hero' && t.owner === pi && t.heroIdx === x.i)?.id).filter(Boolean);
  return l.length ? l : undefined;
}

module.exports = {
  name: 'chaosdiamond',
  gilt, veto, vorrang, antwort, ziel,
  beansprucht: (engine, pi, pd) => antwort(engine, pi, pd) !== undefined,
  // Bausteine (Tests)
  chaosOffen, chaosBereit, nullNutzen, nullPreis, nullJetzt, nullKommt, beerZiele, anlegeWert, performanceWahl, behalten,
};
