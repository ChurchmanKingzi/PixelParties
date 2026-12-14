// ═══════════════════════════════════════════
//  CPU-LEITPLANKE: Deepsea — Reihenfolge von Tauschen, Sandy Blob und Siphem
//
//  Gilt für jedes Deck mit tauschenden Deepsea-Creatures (Bounce-Place) oder Siphem.
//  Vorgaben des Spielgestalters (14.12.2026):
//
//  1. Sandy Blob („Up to 3 times per turn, when the on-summon effect of a Creature you
//     control activates, … deal 50 damage"): Jeder Tausch löst einen On-Summon-Effekt aus, den
//     ein liegender Blob in Schaden verwandelt. Wäre der Blob in der Action Phase beschwörbar,
//     soll die CPU deshalb erst in Main Phase 2 tauschen (Fassung 14.12.2026, ersetzt eine
//     Vorschau-Simulation, die zu teuer war). Ob die Action dann wirklich der Blob wird,
//     entscheidet die normale Suche — ihre Rollouts tauschen ebenfalls erst in Main Phase 2 und
//     sehen so den Ertrag des Blobs. Ausnahme: Es kommt keine Main Phase 2 (Flashbang: „turn
//     immediately ends after they perform their first Action") — dann wird sofort getauscht.
//
//  2. Siphem („remove any number of Deepsea Counters … deal 50 times that number"): früh
//     NUR, wenn die Counter schon jetzt zum Töten eines Ziels reichen. Sonst erst, nachdem
//     alle möglichen Tausche gemacht sind (so viele Counter wie möglich) — dann trifft er
//     für den höchsten Betrag. Im Zugschluss (nach Main Phase 2) ist der Effekt immer frei,
//     damit ein bewusst ausgelassener Tausch Siphem nicht den ganzen Zug sperrt.
//
//  Umsetzung:
//    veto 'karte'        Creature in einen besetzten Platz (Tausch, `aktion.zoneSlot`) in Main
//                        Phase 1, solange die Action frei ist, der Blob beschwörbar wäre und
//                        eine Main Phase 2 kommt (1).
//    veto 'heldEffekt'   Siphem ohne Kill, solange noch ein Tausch möglich ist (2).
//    vorrang 'heldEffektZugschluss'  Siphem mit Countern im Zugschluss (2).
// ═══════════════════════════════════════════

'use strict';

const BLOB = 'Sandy Blob';
const SIPHEM = 'Siphem, the Deepsea Demon';
const DDG = 'Dark Deepsea God';
const MAIN1 = 2, MAIN2 = 4;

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

/** Sandy Blob auf der Hand und in der Action Phase beschwörbar? */
function blobBereit(engine, pi) {
  const ps = engine.gs?.players?.[pi];
  if (!ps || ps.summonLocked || !(ps.hand || []).includes(BLOB)) return false;
  try { if (!engine.isCreatureSummonable(BLOB, pi)) return false; } catch { return false; }
  return normalBeschwoerbar(engine, pi, BLOB);
}

/**
 * Kommt in diesem Zug noch eine Main Phase 2? Nicht unter Flashbang („Your opponent's next turn immediately ends after they perform
 * their first Action", `_flashbangedDebuff`): dort endet der Zug mit der Action, aufgeschobene Tausche fielen ganz weg.
 */
function main2Kommt(engine, pi) {
  return !engine.gs?.players?.[pi]?._flashbangedDebuff;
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

// ── Vertrag ────────────────────────────────────────────────────────────
function veto(engine, pi, aktion) {
  if (!aktion || !eigenerZug(engine, pi)) return false;
  const phase = engine.gs?.currentPhase;
  if (aktion.art === 'karte') {
    if (aktion.cardType !== 'Creature' || aktion.cardName === BLOB) return false;
    if (aktion.zoneSlot == null || aktion.zoneSlot < 0 || aktion.heroIdx == null) return false;
    if (phase !== MAIN1 || verbraucht(engine, pi)) return false;
    if (!belegt(engine, pi, aktion.heroIdx, aktion.zoneSlot, aktion.heroOwner ?? pi)) return false;
    if (!main2Kommt(engine, pi)) return false;
    return blobBereit(engine, pi);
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
  if (aktion.art === 'heldEffektZugschluss' && aktion.cardName === SIPHEM && aktion.heroIdx != null
      && engine.gs?.currentPhase === MAIN2 && siphemCounter(engine, pi, aktion.heroIdx) > 0) return 1;
  return 0;
}

module.exports = {
  name: 'deepsea',
  gilt,
  veto,
  vorrang,
  // Bausteine (Tests)
  istTauscher,
  tauschMoeglich,
  blobBereit,
  main2Kommt,
  siphemToetet,
};
