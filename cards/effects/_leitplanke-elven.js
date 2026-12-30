// ═══════════════════════════════════════════
//  CPU-LEITPLANKE: Elven (Structure Deck „Elven Vanguard": Barker, Maya, Tharx; gilt für jedes Deck mit mindestens acht Elven Creatures)
//
//  Mit dem Spielgestalter abgestimmt, 30.12.2026 (dass Elven Leader als Letzter feuert, regelt `_leitplanke-elven-leader.js`):
//   · Barker beginnt nie mit Aggressive Town Guard: Forager, wenn ein Elf der Stufe 2 auf der Hand ist, den sonst niemand beschwören kann, sonst Archer.
//   · Elven Druid holt Leader, sobald er beschwörbar ist; liegt Forager auf der Hand, kommt der zuerst. Sonst holt er Forager.
//   · Elven Rider bleibt auf der Hand, solange es Elven gibt, die er ersetzen könnte; er sucht zuerst Leader.
//   · Maya: +50 HP nach Lage — Leader und Maya selbst, sonst ein Hero, den Burn oder Poison sonst besiegen.
//   · Treffer von Leader, Archer und Town Guard verteilt `_treffer-plan.js`.
//   · Necromancy sammelt sich auf dem Hero mit der höchsten Summoning Magic, nie über Stufe 2; geholt wird die wertvollste Creature.
//   · Golden Ankh für Tharx (Karten) oder einen Hero mit Summoning Magic und freien Zonen, wenn sonst niemand Leader oder Druid beschwören kann.
//   · Leadership schon vor der Action Phase, wenn eine Creature fehlt (nach Tharx' Karten).
//   · Creatures der Stufe 0 kommen zu dem Hero mit der wenigsten Summoning Magic: die Zonen der anderen gehören Leader und Druid.
// ═══════════════════════════════════════════

'use strict';

const { isElvenCreature } = require('./_elven-shared');
const { flaechenGefahr } = require('./_flaechen-gefahr');
const Treffer = require('./_treffer-plan');

const BARKER = 'Barker, the Monster Tamer', MAYA = 'Maya, the Nature Fairy', THARX = 'Tharx, the Never-Losing General';
const LEADER = 'Elven Leader', DRUID = 'Elven Druid', ARCHER = 'Elven Archer', FORAGER = 'Elven Forager', RIDER = 'Elven Rider', GUARD = 'Aggressive Town Guard', SCOUT = 'Psychic Scout', CHOIR = 'Harpyformer Choir';
const NECRO = 'Necromancy', SM = 'Summoning Magic', PERFORMANCE = 'Performance', LEADERSHIP = 'Leadership', TOUGHNESS = 'Toughness', TRAINING = 'Training';
const ANKH = 'Golden Ankh', RESUS = 'Resuscitation Potion', WHEELS = 'Wheels', GLOVE = 'Magnetic Glove', CHEESE = 'Cute Cheese', IDOL = 'Deepsea Idol', BOOTS = 'Boots of Hermes', JUICE = 'Juice', BEER = 'Beer', SNOW = 'Snow Cannon', MAGPOT = 'Magnetic Potion';
const SCHUETZEN = [LEADER, ARCHER, GUARD], GRATIS = [GUARD, CHOIR];
const MAIN1 = 2, MAIN2 = 4;

const spieler = (engine, pi) => engine.gs.players[pi];
const hand = (engine, pi) => spieler(engine, pi)?.hand || [];
const anzahl = (l, n) => (l || []).reduce((k, c) => k + (c === n ? 1 : 0), 0);
const db = (engine, n) => engine._getCardDB()[n];
const lebt = (h) => !!h?.name && h.hp > 0;
const elf = (engine, n) => isElvenCreature(db(engine, n));
const wirkt = (c) => !(c.counters?.negated || c.counters?.nulled || c.counters?.frozen || c.counters?.stunned || c.counters?.buffs?.necromancy_negated);
const brett = (engine, pi) => (engine.cardInstances || []).filter(c => c && c.zone === 'support' && !c.faceDown && (c.controller ?? c.owner) === pi && engine.zaehltAlsCreature(c));
const liegt = (engine, pi, n) => brett(engine, pi).filter(c => c.name === n);
const heldIdx = (engine, pi, n) => (spieler(engine, pi).heroes || []).findIndex(h => h?.name === n);
const lebende = (engine, pi) => (spieler(engine, pi).heroes || []).map((h, i) => i).filter(i => lebt(spieler(engine, pi).heroes[i]));
const frei = (engine, pi, hi) => (spieler(engine, pi).supportZones?.[hi] || []).slice(0, 3).filter(z => !(z || []).length).length;
const stufe = (engine, pi, hi, n) => (spieler(engine, pi).abilityZones?.[hi] || []).find(z => z?.[0] === n)?.length || 0;
const handlungsfaehig = (h) => lebt(h) && !['frozen', 'stunned', 'webbed', 'bound'].some(s => h.statuses?.[s]);
const verbraucht = (engine, key) => engine.gs.hoptUsed?.[key] === engine.gs.turn;

function gilt(engine, pi) {
  const ps = engine.gs?.players?.[pi];
  return !!ps && [...(ps.mainDeck || []), ...(ps.hand || [])].filter(n => elf(engine, n)).length >= 8;
}

// ── Beschwören ───────────────────────────────────────────────────────────────

/** Kann Hero `hi` die Creature `n` beschwören (Stufe aus Hand oder Deck, freie Zone)? */
function kann(engine, pi, hi, n, zonen = 1) {
  const h = spieler(engine, pi).heroes[hi], cd = db(engine, n);
  if (!cd || !handlungsfaehig(h) || frei(engine, pi, hi) < zonen) return false;
  try { return !!engine.heroMeetsLevelReq(pi, hi, cd); } catch { return false; }
}
const jemand = (engine, pi, n) => lebende(engine, pi).some(i => kann(engine, pi, i, n));
/** Wäre `n` mit einem Forager auf dem Brett beschwörbar? */
const mitForager = (engine, pi, n) => lebende(engine, pi).some(i => frei(engine, pi, i) > 0 && stufe(engine, pi, i, SM) >= Math.max(0, (db(engine, n)?.level || 0) - 1));   // stufe-ok: Vorausschau, Forager senkt die gedruckte Stufe um 1
const wartetAufForager = (engine, pi) => !liegt(engine, pi, FORAGER).length && [LEADER, DRUID].some(n => hand(engine, pi).includes(n) && !jemand(engine, pi, n) && mitForager(engine, pi, n));
/** Kommt in diesem Zug noch Summoning Magic dazu, sodass Stufe 2 auch ohne Forager geht? */
const smAufHand = (engine, pi) => hand(engine, pi).includes(SM) && lebende(engine, pi).some(i => stufe(engine, pi, i, SM) === 1);
/** Welcher Hero soll `n` aufnehmen? Der mit der wenigsten Summoning Magic (bei Gleichstand der schwächste); Druid braucht einen Hero, der danach auch Leader aufnehmen kann. */
function wirt(engine, pi, n) {
  const l = lebende(engine, pi).filter(i => kann(engine, pi, i, n));
  if (l.length < 2) return l[0] ?? -1;
  const ps = spieler(engine, pi), sm = (i) => stufe(engine, pi, i, SM), necro = (i) => stufe(engine, pi, i, NECRO);
  if (n === DRUID) return l.sort((a, b) => (kann(engine, pi, b, LEADER, 2) ? 1 : 0) - (kann(engine, pi, a, LEADER, 2) ? 1 : 0) || frei(engine, pi, b) - frei(engine, pi, a))[0];
  return l.sort((a, b) => sm(a) - sm(b) || necro(a) - necro(b) || ps.heroes[a].hp - ps.heroes[b].hp)[0];
}
function druidWartet(engine, pi, inst) {
  if (engine.gs.currentPhase !== MAIN1 || !inst || !(spieler(engine, pi).mainDeck || []).includes(LEADER) || liegt(engine, pi, FORAGER).length) return false;
  return !kann(engine, pi, inst.heroIdx, LEADER) && hand(engine, pi).includes(FORAGER) && jemand(engine, pi, FORAGER) && stufe(engine, pi, inst.heroIdx, SM) >= 1;
}
/** Wie dringend kommt `n` als Nächstes aufs Brett? */
function beschwoerWert(engine, pi, n) {
  switch (n) {
    case LEADER: return liegt(engine, pi, LEADER).length ? 2.4 : 3;
    case DRUID: return liegt(engine, pi, DRUID).length ? 1.8 : 2.6;
    case FORAGER: return wartetAufForager(engine, pi) ? 2.8 : 1.2;
    case ARCHER: return 1.6;
    case SCOUT: return 1.1;
    case GUARD: return 1.3;
    default: return 1;
  }
}

// ── Werte ────────────────────────────────────────────────────────────────────

const gegnerVorrat = (engine, pi) => { const o = spieler(engine, engine.opponentOf(pi)); return [...(o.mainDeck || []), ...(o.hand || [])]; };
const merk = (engine, pi, key, fn) => { const m = ((engine._lpElven ||= {})[pi] ||= {}); if (m[key]?.zug !== engine.gs.turn) m[key] = { zug: engine.gs.turn, w: fn() }; return m[key].w; };
const gegnerSurprises = (engine, pi) => merk(engine, pi, 'sur', () => gegnerVorrat(engine, pi).filter(n => (db(engine, n)?.subtype || '').toLowerCase() === 'surprise').length);
const gegnerStatus = (engine, pi) => merk(engine, pi, 'sta', () => gegnerVorrat(engine, pi).filter(n => /\b(Burn|Freeze|Poison|Stun|Frozen|Poisoned|Burned|Stunned|Negate)/.test(db(engine, n)?.effect || '')).length);
const flaeche = (engine, pi) => merk(engine, pi, 'aoe', () => { try { const g = flaechenGefahr(engine, pi); return g.kopien >= 2 || g.dichte >= 0.03; } catch { return false; } });

/** Hero, der Golden Ankh in diesem Zug lohnt: { heroIdx, w } oder null. */
function ankhPlan(engine, pi) {
  if (engine.gs.currentPhase !== MAIN1) return null;
  const ps = spieler(engine, pi);
  let best = null;
  (ps.heroes || []).forEach((h, i) => {
    if (!h?.name || h.hp > 0 || !engine.canReviveHero(h)) return;
    const alt = brett(engine, pi).filter(c => c.turnPlayed !== engine.gs.turn).length;
    let w = h.name === THARX && !verbraucht(engine, engine.heroHoptKey(THARX, pi)) ? 20 * alt : 0;
    if (stufe(engine, pi, i, LEADERSHIP) >= 2 && !verbraucht(engine, `free-ability:${LEADERSHIP}:${pi}`)) w += 12;
    const sm = stufe(engine, pi, i, SM), minus = liegt(engine, pi, FORAGER).length;
    if (sm && frei(engine, pi, i) > 0) for (const n of [LEADER, DRUID]) if (hand(engine, pi).includes(n) && !jemand(engine, pi, n) && sm >= (db(engine, n).level || 0) - minus) { w += n === LEADER ? 65 : 50; break; }   // stufe-ok: Vorausschau für einen besiegten Hero (Forager senkt die gedruckte Stufe)
    if (w >= 55 && (!best || w > best.w)) best = { heroIdx: i, w };
  });
  return best;
}
/** Kann ein Hero mit freier Zone schon Creatures der Stufe 2 beschwören? Sonst fehlt genau dort Summoning Magic. */
const stufe2MitPlatz = (engine, pi) => lebende(engine, pi).some(i => stufe(engine, pi, i, SM) >= 2 && frei(engine, pi, i) > 0);
/** Der beste Hero für eine Ability (-1 = nirgends sinnvoll). */
function traeger(engine, pi, n) {
  const l = lebende(engine, pi).filter(i => { try { return engine.canAttachAbilityToHero(pi, n, i); } catch { return false; } });
  if (!l.length) return -1;
  const hpVon = (i) => spieler(engine, pi).heroes[i].hp, sm = (i) => stufe(engine, pi, i, SM), nec = (i) => stufe(engine, pi, i, NECRO), b = heldIdx(engine, pi, BARKER);
  if (n === SM) {
    const zwei = stufe2MitPlatz(engine, pi), w = (i) => (sm(i) >= 2 ? -1 : !zwei ? (frei(engine, pi, i) ? 2 : 0) + (sm(i) === 1 ? 3 : 0) + nec(i) + (i === b ? 0.5 : 0) : sm(i) === 0 ? 2 : 1 + 0.1 * nec(i));
    const best = l.sort((x, y) => w(y) - w(x))[0];
    return w(best) < 0 ? -1 : best;
  }
  if (n === NECRO) {
    const voll = lebende(engine, pi).filter(i => nec(i) > 0).sort((x, y) => sm(y) - sm(x))[0];
    if (voll != null) return nec(voll) < 2 && l.includes(voll) ? voll : -1;                                                        // sammeln, nie über Stufe 2
    return l.filter(i => sm(i) > 0).sort((x, y) => sm(y) - sm(x) || (y === b ? 1 : 0) - (x === b ? 1 : 0) || hpVon(y) - hpVon(x))[0] ?? -1;
  }
  if (n === TOUGHNESS) return l.sort((x, y) => (y === heldIdx(engine, pi, MAYA) ? 1 : 0) - (x === heldIdx(engine, pi, MAYA) ? 1 : 0) || hpVon(x) - hpVon(y))[0];
  return -2;                                                                                                                       // keine Meinung
}
/** Welche Ability verstärkt Performance? Summoning Magic bis 2, Leadership auf 3, Necromancy bis 2 — nie Friendship. */
function performanceWert(engine, pi, hi, ability, st) {
  if (ability === SM) return st === 1 ? (!stufe2MitPlatz(engine, pi) && frei(engine, pi, hi) > 0 ? 9 : 5) : 0;
  if (ability === LEADERSHIP) return st === 2 ? 7 : 3;
  if (ability === NECRO) return st === 1 ? 6 : 0;
  if (ability === TOUGHNESS) return 4;
  if (ability === TRAINING) return 1;
  return 0;
}
const stapel = (engine, pi, hi) => (spieler(engine, pi).abilityZones?.[hi] || []).filter(z => z?.length && z.length < 3).map(z => ({ n: z[0], st: z.length }));
const performanceBest = (engine, pi, hi) => Math.max(0, ...stapel(engine, pi, hi).map(z => performanceWert(engine, pi, hi, z.n, z.st)));

function handWert(engine, pi, n, schon = 0) {
  const ps = spieler(engine, pi), H = hand(engine, pi), gold = ps.gold || 0, elven = brett(engine, pi).filter(c => elf(engine, c.name)).length;
  const grund = () => {
    switch (n) {
      case LEADER: return jemand(engine, pi, LEADER) ? 95 : H.includes(FORAGER) || H.includes(SM) ? 85 : 62;
      case DRUID: return jemand(engine, pi, DRUID) ? 80 : H.includes(FORAGER) || H.includes(SM) ? 70 : 50;
      case FORAGER: return wartetAufForager(engine, pi) ? 88 : liegt(engine, pi, FORAGER).length ? 28 : 46;
      case ARCHER: return 70;
      case GUARD: return 68;
      case CHOIR: return 62;
      case RIDER: return elven ? 74 - (elven === 1 ? 10 : 0) : H.some(x => elf(engine, x) && x !== RIDER) ? 52 : 30;
      case SCOUT: return H.some(x => GRATIS.includes(x)) ? 56 : 36;
      case SM: return traeger(engine, pi, SM) >= 0 ? (stufe2MitPlatz(engine, pi) ? 55 : 84) : 10;
      case NECRO: return traeger(engine, pi, NECRO) >= 0 ? 52 : 6;
      case PERFORMANCE: return Math.max(...lebende(engine, pi).map(i => performanceBest(engine, pi, i)), 0) >= 6 ? 58 : 30;
      case TOUGHNESS: return traeger(engine, pi, TOUGHNESS) >= 0 ? 48 : 8;
      case ANKH: return ankhPlan(engine, pi) ? 96 : lebende(engine, pi).length < 3 ? 52 : 26;
      case WHEELS: return gold >= 6 ? 66 : 46;
      case CHEESE: return 72;
      case GLOVE: return gold >= 6 ? 60 : 42;
      case IDOL: return flaeche(engine, pi) ? 64 : 20;
      case BOOTS: return gegnerSurprises(engine, pi) >= 5 ? 48 : gegnerSurprises(engine, pi) ? 22 : 4;
      case JUICE: case BEER: return gegnerStatus(engine, pi) >= 4 ? 50 : 14;
      case SNOW: return 44;
      default: return db(engine, n)?.cardType === 'Potion' ? 70 : 34;
    }
  };
  return grund() - (n === LEADER ? 8 : n === FORAGER ? 40 : 14) * schon;
}
const suchWert = (engine, pi, n) => handWert(engine, pi, n, anzahl(hand(engine, pi), n)) - (n === WHEELS || n === GLOVE || n === CHEESE ? 30 : 0);
/** Wiederbeleben mit Necromancy: negiert bis zum nächsten eigenen Zug, zählt aber sofort für Elven Leader und Tharx. */
const NECRO_WERT = { [LEADER]: 10, [DRUID]: 7, [ARCHER]: 6, [GUARD]: 5.5, [CHOIR]: 3, [FORAGER]: 3, [SCOUT]: 2 };

/** Tharx zieht noch in diesem Zug: Leadership wartet, bis die neuen Karten da sind. */
const tharxOffen = (engine, pi) => { const i = heldIdx(engine, pi, THARX), h = spieler(engine, pi).heroes?.[i]; return handlungsfaehig(h) && !h.statuses?.negated && !verbraucht(engine, engine.heroHoptKey(THARX, pi)) && brett(engine, pi).some(c => c.turnPlayed !== engine.gs.turn); };
/** Leadership schon vor der Action Phase, wenn eine Creature für die Aktion fehlt oder etwas Entbehrliches auf der Hand ist (sonst kommt die gezogene Creature zu spät). */
function leadershipJetzt(engine, pi) {
  if (engine.gs.currentPhase !== MAIN1 || tharxOffen(engine, pi) || !hand(engine, pi).length) return false;
  const aktion = hand(engine, pi).some(n => n !== RIDER && db(engine, n)?.cardType === 'Creature' && jemand(engine, pi, n));
  return !aktion || Math.min(...hand(engine, pi).map(n => handWert(engine, pi, n, anzahl(hand(engine, pi), n) - 1))) < 48;
}

// ── Maya ─────────────────────────────────────────────────────────────────────

/** Schaden, den Burn und Poison diesem Hero am Beginn des nächsten eigenen Zuges machen. */
const statusSchaden = (h) => (h.statuses?.burned ? 60 : 0) + (h.statuses?.poisoned ? 30 * (h.statuses.poisoned.stacks || 1) : 0);
function mayaWert(engine, pi, t) {
  if (t.type === 'hero') {
    const h = spieler(engine, t.owner).heroes?.[t.heroIdx];
    if (!lebt(h)) return -1;
    const s = statusSchaden(h), maya = h.name === MAYA;
    if (s && h.hp <= s) return h.hp + 50 > s ? (maya ? 120 : 100) : 1;                                                             // ohne die HP besiegt ihn der Status
    if (maya) return h.hp <= 150 ? 62 : h.hp <= 250 ? 52 : h.hp <= 350 ? 44 : h.hp <= 500 ? 30 : 16;
    return h.hp <= 100 ? 40 : h.hp <= 200 ? 24 : 12;
  }
  const c = t.cardInstance || (engine.cardInstances || []).find(x => x.zone === 'support' && x.name === t.cardName && x.heroIdx === t.heroIdx && x.zoneSlot === (t.slotIdx ?? t.zoneSlot));
  if (!c) return 0;
  const l = c.counters?.currentHp ?? db(engine, c.name)?.hp ?? 50;
  if (c.name === LEADER) return l <= 50 ? 56 : l <= 100 ? 40 : 14;
  return c.name === DRUID ? 18 : 8;
}

// ── Vertrag ──────────────────────────────────────────────────────────────────

/** Treffer, die in diesem Zug noch kommen: alle bereiten Schützen (Leader mit je einem Treffer pro anderer Creature). */
function offeneTreffer(engine, pi, ohne = null) {
  if (engine.gs.activePlayer !== pi) return 0;
  const n = brett(engine, pi).length;
  return brett(engine, pi).filter(c => c.id !== ohne && SCHUETZEN.includes(c.name) && wirkt(c) && c.turnPlayed !== engine.gs.turn && (typeof engine.creatureEffectStillAvailable !== 'function' || engine.creatureEffectStillAvailable(c)))
    .reduce((s, c) => s + (c.name === LEADER ? n : 1), 0);
}

function veto(engine, pi, a) {
  const n = a?.cardName;
  switch (a?.art) {
    case 'karte': {
      if (a.cardType !== 'Creature' || !(elf(engine, n) || GRATIS.includes(n) || n === SCOUT)) return false;
      const w = wirt(engine, pi, n);
      return w >= 0 && a.heroIdx !== w && kann(engine, pi, w, n);
    }
    case 'kreaturEffekt': return n === DRUID && druidWartet(engine, pi, a.inst);
    case 'faehigkeit': return n === LEADERSHIP && engine.gs.currentPhase === MAIN1 && tharxOffen(engine, pi);
    case 'artefakt': return n === ANKH && !ankhPlan(engine, pi);
    case 'faehigkeitAnlegen': {
      if (n === PERFORMANCE) {
        const eigen = performanceBest(engine, pi, a.heroIdx), h = spieler(engine, pi).heroes[a.heroIdx];
        return eigen < 3 || (h?.hp || 0) <= 150 || lebende(engine, pi).some(i => i !== a.heroIdx && spieler(engine, pi).heroes[i].hp > 150 && performanceBest(engine, pi, i) > eigen);
      }
      const w = traeger(engine, pi, n);
      return w !== -2 && w !== a.heroIdx;
    }
    default: return false;
  }
}

function vorrang(engine, pi, a) {
  const n = a?.cardName;
  switch (a?.art) {
    case 'heldEffekt': return n === THARX && brett(engine, pi).some(c => c.turnPlayed !== engine.gs.turn) ? 5 : 0;
    case 'artefakt':
      if (n === ANKH) return ankhPlan(engine, pi) ? 6 : 0;
      if (n === CHEESE) return 3;
      if (n === WHEELS) return hand(engine, pi).length <= 6 ? 2 : 0;
      return 0;
    case 'faehigkeit': return n === NECRO ? 2 : n === LEADERSHIP && leadershipJetzt(engine, pi) ? 1 : 0;
    case 'kreaturEffekt': return n === DRUID && !druidWartet(engine, pi, a.inst) ? 3 : [ARCHER, GUARD].includes(n) && !gegnerGeschuetzt(engine, pi) ? 1 : 0;
    case 'karte':
      if (!(elf(engine, n) || GRATIS.includes(n) || n === SCOUT)) return 0;
      return a.zusatz && GRATIS.includes(n) ? 4 + (n === CHOIR ? 0.2 : 0) : beschwoerWert(engine, pi, n);                          // „first Creature you summon this turn": vor den Archern
    default: return 0;
  }
}
const gegnerGeschuetzt = (engine, pi) => engine.gs.firstTurnProtectedPlayer === engine.opponentOf(pi);

function antwort(engine, pi, pd) {
  const t = pd?.type, titel = pd?.title || '', namen = [...new Set((pd?.cards || []).map(c => c?.name).filter(Boolean))];
  const nimm = (name) => { const c = pd.cards.find(x => x.name === name); return c ? { cardName: c.name, ...(c.source ? { source: c.source } : {}) } : undefined; };
  const beste = (l, w) => l.slice().sort((a, b) => w(b) - w(a))[0];
  if (t === 'cardGallery' && namen.length) {
    if (titel === BARKER) {
      const forager = !smAufHand(engine, pi) && [LEADER, DRUID].some(n => hand(engine, pi).includes(n) && !lebende(engine, pi).some(i => stufe(engine, pi, i, SM) >= 2));
      const l = (forager ? [FORAGER, ARCHER] : [ARCHER, FORAGER]).find(n => namen.includes(n));
      return l ? nimm(l) : undefined;
    }
    if (titel === DRUID) return nimm([LEADER, ...(liegt(engine, pi, FORAGER).length || hand(engine, pi).includes(FORAGER) ? [ARCHER, FORAGER] : [FORAGER, ARCHER])].find(n => namen.includes(n)) || namen[0]);
    if (titel === RIDER || titel === GLOVE || titel === MAGPOT || titel === CHEESE) return nimm(beste(namen, n => suchWert(engine, pi, n)));
    if (titel === NECRO) return nimm(beste(namen, n => (NECRO_WERT[n] ?? 1)));
  }
  if (t === 'abilityAttach' && titel === TRAINING && Number.isInteger(pd.heroIdx)) {                                                // dieselben Regeln wie beim normalen Anlegen: nie Necromancy 3
    const l = (pd.eligibleCards || []).map(c => c?.name ?? c).filter(n => n !== PERFORMANCE && [-2, pd.heroIdx].includes(traeger(engine, pi, n)));
    if (l.length) return { cardName: beste(l, n => handWert(engine, pi, n)) };
    return (pd.eligibleCards || []).some(c => (c?.name ?? c) === PERFORMANCE) ? undefined : { cancelled: true };
  }
  if (t === 'confirm' && (titel === RIDER || titel === BARKER)) return { confirmed: true };
  if (t === 'handPick' && titel.startsWith(LEADERSHIP)) {
    const H = hand(engine, pi), gesehen = {}, max = pd.maxSelect || 1, min = pd.minSelect ?? 1;
    const l = (pd.eligibleIndices || H.map((_, i) => i)).map(i => { const s = gesehen[H[i]] || 0; gesehen[H[i]] = s + 1; return { i, w: handWert(engine, pi, H[i], s) }; }).sort((x, y) => x.w - y.w);
    return { selectedCards: l.filter((x, k) => k < max && (k < min || x.w < 48)).map(x => ({ cardName: H[x.i], handIndex: x.i })) };
  }
  return undefined;
}

function ziel(engine, pi, { validTargets, config } = {}) {
  const titel = config?.title || config?.source || config?.previewCardName || '';
  if (titel === MAYA) {
    const l = (validTargets || []).filter(t => t && !t.ineligible).map(t => ({ t, w: mayaWert(engine, pi, t) })).sort((a, b) => b.w - a.w);
    return l[0] && l[0].w > 0 ? [l[0].t.id] : undefined;
  }
  if (titel === ANKH) {
    const p = ankhPlan(engine, pi), t = p && (validTargets || []).find(x => x.type === 'hero' && x.owner === pi && x.heroIdx === p.heroIdx);
    return t ? [t.id] : undefined;
  }
  if (SCHUETZEN.includes(titel)) {
    const m = /(\d+) hits? remaining/i.exec(config.description || ''), jetzt = m ? +m[1] : 1, laufend = titel === LEADER ? brett(engine, pi).length : 1;
    const danach = Math.max(0, offeneTreffer(engine, pi) - (offeneTreffer(engine, pi) >= laufend ? laufend : 0));                  // der gerade feuernde Schütze gilt meist noch als bereit
    return Treffer.naechstes(engine, pi, validTargets, jetzt + danach);
  }
  return undefined;
}

function jokerPlatz(engine, pi, { cardName, heroIdx, kandidaten } = {}) {
  if (cardName !== PERFORMANCE) return undefined;
  const w = (k) => { const z = (spieler(engine, pi).abilityZones?.[heroIdx] || [])[k.zoneSlot]; return z?.length ? performanceWert(engine, pi, heroIdx, z[0], z.length) : -1; };
  const b = (kandidaten || []).slice().sort((x, y) => w(y) - w(x))[0];
  return b && w(b) > 0 ? b : undefined;
}

const abwurfWert = (engine, pi, n) => Math.round(handWert(engine, pi, n, anzahl(hand(engine, pi), n) - 1) - 48);

module.exports = {
  name: 'elven',
  gilt, veto, vorrang, antwort, ziel, abwurfWert, jokerPlatz,
  beansprucht: (engine, pi, pd) => antwort(engine, pi, pd) !== undefined,
  // Bausteine (Tests)
  wirt, traeger, ankhPlan, handWert, mayaWert, druidWartet, performanceWert,
};
