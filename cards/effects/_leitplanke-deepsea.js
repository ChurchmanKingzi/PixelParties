// ═══════════════════════════════════════════
//  CPU-LEITPLANKE: Deepsea — Reihenfolge von Tauschen, Sandy Blob und Siphem
//
//  Gilt für jedes Deck mit tauschenden Deepsea-Creatures (Bounce-Place) oder Siphem.
//  Vorgaben des Spielgestalters (14.12.2026):
//
//  1. Sandy Blob („Up to 3 times per turn, when the on-summon effect of a Creature you
//     control activates, … deal 50 damage"): Wird die Action dieses Zuges „beschwöre Sandy
//     Blob" sein, dann VOR dem Tauschen der eigenen Deepseas — jeder Tausch löst einen
//     On-Summon-Effekt aus, den der Blob in Schaden verwandelt. Dafür fragt die CPU mit Blob
//     auf der Hand: „Habe ich nach allen jetzt möglichen Tauschen noch eine Deepsea-Creature,
//     die ich in der Action Phase beschwören kann, oder wird meine Action der Blob sein?"
//     Wird es der Blob, warten die Tausche bis nach der Action Phase (Main Phase 2), und der
//     Blob hat in der Action Phase Vorrang.
//
//  2. Siphem („remove any number of Deepsea Counters … deal 50 times that number"): früh
//     NUR, wenn die Counter schon jetzt zum Töten eines Ziels reichen. Sonst erst, nachdem
//     alle möglichen Tausche gemacht sind (so viele Counter wie möglich) — dann trifft er
//     für den höchsten Betrag. Im Zugschluss (nach Main Phase 2) ist der Effekt immer frei,
//     damit ein bewusst ausgelassener Tausch Siphem nicht den ganzen Zug sperrt.
//
//     Ob die Action der Blob wird, spielt die CPU vor Main Phase 1 nach (Spielgestalter 14.12.2026: „im Vorfeld simulieren, wofür
//     sich die CPU entscheiden würde"): `vorschau` lässt Main Phase 1 samt Tauschen und die Action-Wahl auf einem Schnappschuss
//     laufen, sobald der Blob bereitliegt und ein Tausch möglich ist; die Wahl dort ist verbindlich. Nur ohne Vorschau (Rollouts späterer Züge) gilt die Schätzung `blobWirdAction`.
//
//  Umsetzung:
//    veto 'karte'        Creature in einen besetzten Platz (Tausch, `aktion.zoneSlot`) in Main
//                        Phase 1, solange die Action frei ist und sie der Blob sein wird (1).
//    vorrang 'karte'     Sandy Blob in der Action Phase, wenn deshalb getauscht wurde bzw. noch
//                        wird (1).
//    veto 'karte'        Sandy Blob in der Action Phase, wenn die Vorschau eine andere Action
//                        gewählt hat, darum schon getauscht wurde und diese Action noch geht (1).
//    veto 'karte'        die von der Vorschau für die Action Phase vorgesehene Deepsea in Main
//                        Phase 1 (Tausch/Gratis-Beschwörung sperrt ihren Namen) (1).
//    veto 'heldEffekt'   Siphem ohne Kill, solange noch ein Tausch möglich ist (2).
//    vorrang 'heldEffektZugschluss'  Siphem mit Countern im Zugschluss (2).
// ═══════════════════════════════════════════

'use strict';

const BLOB = 'Sandy Blob';
const SIPHEM = 'Siphem, the Deepsea Demon';
const DDG = 'Dark Deepsea God';
const MAIN1 = 2, ACTION = 3, MAIN2 = 4;
const VORRANG_BLOB = 2;

let _loader = null, _ds = null;
function skript(name) {
  try { _loader ||= require('./_loader'); return _loader.loadCardEffect(name) || null; } catch { return null; }
}
function ds() { return (_ds ||= require('./_deepsea-shared')); }
const cardDB = (engine) => (typeof engine._getCardDB === 'function' ? engine._getCardDB() : {}) || {};

/** Tauscht diese Karte per Bounce-Place (gemeinsamer Deepsea-Vertrag)? */
function istTauscher(name) {
  if (!name || name === DDG) return false;
  const sc = skript(name);
  return !!sc && sc.canPlaceOnOccupiedSlot === ds().canPlaceOnOccupiedSlotIfBounceable;
}

function gilt(engine, pi) {
  const ps = engine.gs?.players?.[pi];
  if (!ps) return false;
  if ((ps.heroes || []).some(h => h?.name === SIPHEM)) return true;
  return [...new Set([...(ps.mainDeck || []), ...(ps.hand || [])])].some(istTauscher);
}

const eigenerZug = (engine, pi) => engine.gs?.activePlayer === pi;
const verbraucht = (engine, pi) => (typeof engine.mainActionSpent === 'function' ? engine.mainActionSpent(pi) : false);
const genutzt = (engine, pi) => new Set(engine.gs?.players?.[pi]?._deepseaPerTurnSummoned || []);

/** Tauschbare (alte) Deepseas auf dem eigenen Brett. */
function tauschbar(engine, pi) {
  try { return ds().getBounceableDeepseaCreatures(engine, pi) || []; } catch { return []; }
}

/** Ist gerade ein Tausch möglich (Tauscher der Hand, dessen Name in diesem Zug frei ist, und ein tauschbarer Deepsea)? Ohne Rücksicht auf Vetos. */
function tauschMoeglich(engine, pi) {
  const ps = engine.gs?.players?.[pi];
  if (!ps || ps.summonLocked) return false;
  if (tauschbar(engine, pi).length === 0) return false;
  const used = genutzt(engine, pi);
  return (ps.hand || []).some(n => istTauscher(n) && !used.has(n));
}

/** Kann ein Held `name` in der Action Phase normal beschwören (Level, freie Zone)? Der Name ist schon gegen das Rundenlimit geprüft. */
function normalBeschwoerbar(engine, pi, name) {
  const ps = engine.gs?.players?.[pi];
  const cd = cardDB(engine)[name];
  if (!ps || !cd) return false;
  for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
    const h = ps.heroes[hi];
    if (!h?.name || !(h.hp > 0)) continue;
    if (h.statuses?.frozen || h.statuses?.stunned || h.statuses?.negated) continue;
    const zonen = ps.supportZones?.[hi] || [[], [], []];
    if (!zonen.some(z => !z || z.length === 0)) continue;
    try { if (!engine.heroMeetsLevelReq(pi, hi, cd, { noPlacementBypass: true })) continue; } catch { continue; }   // ohne Tausch-Umgehung: echte Summoning Magic
    return true;
  }
  return false;
}

/**
 * „Habe ich nach allen jetzt möglichen Tauschen noch eine Deepsea-Creature, die ich in der Action Phase beschwören kann?"
 * Gierig nachgespielt, und zwar im günstigsten Fall: zuerst Handkarten tauschen, die in der Action Phase ohnehin niemand
 * beschwören könnte, und bevorzugt Creatures zurückholen, die es könnten. Jeder Tausch verbraucht den Namen der gelegten
 * Karte für diesen Zug (Rundenlimit) und bringt die getauschte Creature auf die Hand.
 */
function deepseaFuerActionPhase(engine, pi) {
  const ps = engine.gs?.players?.[pi];
  if (!ps) return false;
  const used = genutzt(engine, pi);
  const hand = (ps.hand || []).filter(n => n !== DDG && n !== BLOB && cardDB(engine)[n]?.cardType === 'Creature' && ds().isDeepseaCreature(n, engine));
  const brett = tauschbar(engine, pi).map(b => b.cardName);
  const ap = (n) => !used.has(n) && normalBeschwoerbar(engine, pi, n);
  for (let schritt = 0; schritt < 12 && brett.length > 0; schritt++) {
    const legbar = hand.filter(n => istTauscher(n) && !used.has(n));
    if (legbar.length === 0) break;
    legbar.sort((a, b) => Number(ap(a)) - Number(ap(b)));   // erst die, die ohnehin nicht in die Action Phase taugen
    const leg = legbar[0];
    brett.sort((a, b) => Number(ap(b)) - Number(ap(a)));    // bevorzugt eine Creature zurückholen, die in der Action Phase taugt
    const zurueck = brett.shift();
    hand.splice(hand.indexOf(leg), 1);
    used.add(leg);
    hand.push(zurueck);
  }
  return hand.some(ap);
}

function ddgBeschwoerbar(engine, pi) {
  const ps = engine.gs?.players?.[pi];
  if (!ps || !(ps.hand || []).includes(DDG)) return false;
  try { return !!engine.isCreatureSummonable(DDG, pi); } catch { return false; }
}

/** Sandy Blob auf der Hand und in der Action Phase beschwörbar? */
function blobBereit(engine, pi) {
  const ps = engine.gs?.players?.[pi];
  if (!ps || ps.summonLocked || !(ps.hand || []).includes(BLOB)) return false;
  try { if (!engine.isCreatureSummonable(BLOB, pi)) return false; } catch { return false; }
  return normalBeschwoerbar(engine, pi, BLOB);
}

/** Schätzung ohne Vorschau: Wird die Action dieses Zuges „beschwöre Sandy Blob" sein? (DDG geht vor, ebenso eine Deepsea-Creature für die Action Phase.) */
function blobWirdAction(engine, pi) {
  if (!blobBereit(engine, pi) || ddgBeschwoerbar(engine, pi)) return false;
  return !deepseaFuerActionPhase(engine, pi);
}

/** Die Vorschau dieses Zuges (`vorschau` unten), sonst `null`. `wahl` = in der Action Phase gespielte Karten. */
function vorschauJetzt(engine, pi) {
  const v = engine._deepseaVorschau;
  return v && v.pi === pi && v.turn === engine.gs?.turn && Array.isArray(v.wahl) ? v : null;
}

/** Kann die CPU die in der Vorschau gewählte Action `name` noch spielen? (Handkarte noch da; Fähigkeiten und Helden-Effekte bleiben.) */
function nochVerfuegbar(engine, pi, name) {
  const cd = cardDB(engine)[name];
  if (!cd || !['Spell', 'Attack', 'Creature'].includes(cd.cardType)) return true;
  if (!(engine.gs?.players?.[pi]?.hand || []).includes(name)) return false;
  return cd.cardType !== 'Creature' || !genutzt(engine, pi).has(name);
}

/**
 * Wird die Action dieses Zuges der Blob sein? Mit Vorschau genau das, was die CPU nachgespielt gewählt hat (Main Phase 1 mit allen
 * Tauschen, dann ihre Action-Wahl); ohne Vorschau (Rollouts späterer Züge, Blob erst während Main Phase 1 gezogen) die Schätzung.
 */
function blobIstAction(engine, pi) {
  if (engine._cpuVorschau === 'deepsea') return false;   // in der eigenen Vorschau gilt die Regel nicht: gefragt ist, was OHNE sie geschähe
  const v = vorschauJetzt(engine, pi);
  if (v) return v.wahl.includes(BLOB) && blobBereit(engine, pi);
  return blobWirdAction(engine, pi);
}

function belegt(engine, pi, heroIdx, zoneSlot, seite = pi) {
  return ((engine.gs?.players?.[seite]?.supportZones?.[heroIdx] || [])[zoneSlot] || []).length > 0;
}

// ── Siphem ─────────────────────────────────────────────────────────────
function siphemCounter(engine, pi, heroIdx) {
  return engine.gs?.players?.[pi]?.heroes?.[heroIdx]?.deepseaCounters || 0;
}

/** Tötet Siphem mit `counter` Countern jetzt ein gegnerisches Ziel? (Dieselben Ziele wie seine Counter-Wahl im Kartenskript.) */
function siphemToetet(engine, pi, counter) {
  if (!(counter > 0)) return false;
  const gs = engine.gs;
  const opp = typeof engine.opponentOf === 'function' ? engine.opponentOf(pi) : 1 - pi;
  const schaden = 50 * counter;
  if ((gs.players[opp]?.heroes || []).some(h => h?.name && h.hp > 0 && h.hp <= schaden)) return true;
  const DB = cardDB(engine);
  for (const inst of (engine.cardInstances || [])) {
    if (!inst || (inst.controller ?? inst.owner) !== opp || inst.zone !== 'support' || inst.faceDown) continue;
    const cd = engine.getEffectiveCardData?.(inst) || DB[inst.name];
    if (!cd) continue;
    try { if (typeof engine.isChoosableAsCreature === 'function' && !engine.isChoosableAsCreature(inst, cd)) continue; } catch { continue; }
    const hp = inst.counters?.currentHp ?? inst.counters?.hp ?? cd.hp ?? 0;
    if (hp > 0 && hp <= schaden) return true;
  }
  return false;
}

/**
 * Die Vorschau ist verbindlich: Hat die CPU dort eine andere Action als den Blob gewählt und darum in Main Phase 1 getauscht, bleibt sie in
 * der Action Phase dabei, solange diese Action noch spielbar ist. Die Suche ist zufallsbehaftet — bei fast gleichwertigen Actions wählte
 * sie live gelegentlich doch den Blob, dann NACH den Tauschen (gemessen 14.12.2026: Adventurousness vorhergesagt, Blob gespielt).
 */
function blobVerworfen(engine, pi, phase) {
  if (phase !== ACTION || engine._cpuVorschau === 'deepsea') return false;
  const v = vorschauJetzt(engine, pi);
  if (!v || v.wahl.length === 0 || v.wahl.includes(BLOB)) return false;
  if (genutzt(engine, pi).size === 0) return false;            // nichts getauscht: der Blob käme nicht zu spät
  return nochVerfuegbar(engine, pi, v.wahl[0]);
}

/**
 * Ebenso verbindlich: Die Deepsea, die die Vorschau für die Action Phase vorgesehen hat, verbraucht Main Phase 1 nicht (Tausch oder
 * Gratis-Beschwörung sperren ihren Namen für den Zug). Sonst bliebe für die Action Phase nur der Blob — NACH den Tauschen. Die Vorschau
 * spielt Main Phase 1 nur so gut wie ein Rollout; live wählte die CPU gelegentlich genau diese Karte als Tauscher (gemessen 14.12.2026:
 * 4 von 26 Vorschau-Zügen, jedes Mal kam danach der Blob zu spät).
 */
function actionKarteGeschuetzt(engine, pi, aktion, phase) {
  if (phase !== MAIN1 || !aktion.zusatz || verbraucht(engine, pi) || engine._cpuVorschau === 'deepsea') return false;
  const v = vorschauJetzt(engine, pi);
  if (!v || v.wahl[0] !== aktion.cardName || v.wahl.includes(BLOB)) return false;
  try { if (!ds().isDeepseaCreature(aktion.cardName, engine)) return false; } catch { return false; }
  return blobBereit(engine, pi);
}

// ── Vertrag ────────────────────────────────────────────────────────────
function veto(engine, pi, aktion) {
  if (!aktion || !eigenerZug(engine, pi)) return false;
  const phase = engine.gs?.currentPhase;
  if (aktion.art === 'karte') {
    if (aktion.cardName === BLOB) return !aktion.zusatz && blobVerworfen(engine, pi, phase);
    if (aktion.cardType !== 'Creature') return false;
    if (actionKarteGeschuetzt(engine, pi, aktion, phase)) return true;
    if (aktion.zoneSlot == null || aktion.zoneSlot < 0 || aktion.heroIdx == null) return false;
    if (phase !== MAIN1 || verbraucht(engine, pi)) return false;
    if (!belegt(engine, pi, aktion.heroIdx, aktion.zoneSlot, aktion.heroOwner ?? pi)) return false;
    if (!blobIstAction(engine, pi)) return false;
    if (!engine._inMctsSim) engine._deepseaBlobPlan = { pi, turn: engine.gs.turn };
    return true;
  }
  if (aktion.art === 'heldEffekt') {
    if (aktion.cardName !== SIPHEM || aktion.heroIdx == null) return false;
    if (engine._cpuZugSchluss === engine.gs?.turn) return false;
    const counter = siphemCounter(engine, pi, aktion.heroIdx);
    if (!(counter > 0) || siphemToetet(engine, pi, counter)) return false;
    return tauschMoeglich(engine, pi);
  }
  return false;
}

function vorrang(engine, pi, aktion) {
  if (!aktion || !eigenerZug(engine, pi)) return 0;
  if (aktion.art === 'karte' && aktion.cardName === BLOB && engine.gs?.currentPhase === ACTION && !verbraucht(engine, pi)) {
    if (engine._cpuVorschau === 'deepsea') return 0;
    const v = vorschauJetzt(engine, pi);
    if (v) return v.wahl.includes(BLOB) && blobBereit(engine, pi) ? VORRANG_BLOB : 0;
    const plan = engine._deepseaBlobPlan;
    const geplant = plan && plan.pi === pi && plan.turn === engine.gs.turn;
    if ((geplant || tauschMoeglich(engine, pi)) && blobWirdAction(engine, pi)) return VORRANG_BLOB;
    return 0;
  }
  if (aktion.art === 'heldEffektZugschluss' && aktion.cardName === SIPHEM && aktion.heroIdx != null
      && engine.gs?.currentPhase === MAIN2 && siphemCounter(engine, pi, aktion.heroIdx) > 0) return 1;
  return 0;
}

/**
 * In Main Phase 1 (echter Zug, vor jedem Schritt, der tauschen kann): Liegt der Blob bereit und ist ein Tausch möglich, spielt die CPU einmal nach, was sie ohne diese Regel
 * täte — Main Phase 1 mit allen Tauschen, dann ihre Action-Wahl. Wählt sie dort den Blob, kommt er vor die Tausche (Veto oben, Vorrang
 * in der Action Phase); wählt sie etwas anderes, wird normal getauscht. So wartet sie genau dann, wenn ihre Action wirklich der Blob wird.
 */
async function vorschau(engine, pi, werkzeug) {
  if (engine._deepseaVorschau?.turn === engine.gs?.turn && engine._deepseaVorschau?.pi === pi) return;   // einmal je Zug
  // Erst wenn die Frage sich stellt: Oft wird der Blob erst in Main Phase 1 beschwörbar (Summoning Magic angelegt, Karte gezogen).
  if (!eigenerZug(engine, pi) || engine.gs?.currentPhase !== MAIN1 || verbraucht(engine, pi)) return;
  if (!blobBereit(engine, pi) || !tauschMoeglich(engine, pi) || typeof werkzeug?.actionWahl !== 'function') return;
  const wahl = await werkzeug.actionWahl({ name: 'deepsea' });   // Kartennamen der Action Phase, `undefined` = keine Vorschau
  engine._deepseaVorschau = { pi, turn: engine.gs.turn, wahl };
}

module.exports = {
  name: 'deepsea',
  gilt,
  veto,
  vorrang,
  vorschau,
  // Bausteine (Tests)
  istTauscher,
  tauschMoeglich,
  deepseaFuerActionPhase,
  blobBereit,
  blobWirdAction,
  blobIstAction,
  siphemToetet,
};
