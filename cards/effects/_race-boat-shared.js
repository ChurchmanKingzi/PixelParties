'use strict';
// ═══════════════════════════════════════════
//  GETEILT: „RACE BOAT"-AUSRUESTUNGEN
//  (Crocodile, Frog, Snake, Whale Race Boat — und jedes kuenftige Boot)
//
//  Alle vier tragen dieselbe erste Zeile: „A Hero can only have 1 "Race
//  Boat" Artifact equipped to it." — und alle vier rechnen mit derselben
//  Zahl: den CREATURES IN DEN SUPPORT ZONES DES AUSGERUESTETEN HELDEN.
//  Beides steht deshalb EINMAL hier.
//
//  ── Die Zahl (Als Vorgabe 10.10.) ───────────────────────────────────
//  Gezaehlt werden ALLE Creatures in den Support Zones des Helden, auch
//  die in den Bonus-Zonen von „Flying Island in the Sky" (Slots 3+; sie
//  liegen als weitere Eintraege im Zonen-Array des Helden). Gezaehlt wird
//  nach dem PHYSISCHEN Ort (Held + Seite), nicht nach dem Besitzer: eine
//  Creature, die ein Gegner bei meinem Helden abgelegt hat, steht in
//  seinen Support Zones. Nicht gezaehlt werden Ausruestungen (die Boote
//  selbst), verdeckte Surprises und Kreaturen mit `treatAsEquip`. Eine
//  Mehrzonen-Kreatur (Populated Island Turtle) ist EINE Instanz, zaehlt also
//  einmal; geteilte Zonen (Alice) zaehlen jede Kreatur.
//
//  ── „Only 1 Race Boat" ───────────────────────────────────────────────
//  `canEquipToHero` — der Vertrag der Engine (`canEquipCardToHero`,
//  Hand-Weg UND effektgetriebenes Ausruesten). Ein Boot ist ein ARTIFACT
//  mit dem Namensende „Race Boat"; „Race Boat Captain" ist eine Creature und
//  zaehlt nicht.
//
//  ── Der Traeger ──────────────────────────────────────────────────────
//  `traeger(ctx)` loest die Instanz eines Bootes in ihren Helden auf:
//  Brettseite (`seite`), Index, Held und Kontrolleur („you"). Das ist die
//  Frage, an der alle vier Boote anfangen.
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');

const BOOT_NAME = /\bRace Boat$/;

/** Ist `name` ein Race-Boat-Artifact? (Namensende; „Race Boat Captain" ist keins.) */
function istRaceBoat(name) {
  return typeof name === 'string' && BOOT_NAME.test(name);
}

/**
 * Traegt der Held (`seite`, `heroIdx`) schon ein Race Boat? `ausser` = Instanz-Id, die nicht mitzaehlt
 * (die Pruefung eines schon liegenden Bootes gegen sich selbst).
 */
function heroHasRaceBoat(engine, seite, heroIdx, ausser = null) {
  for (const inst of engine.cardInstances) {
    if (inst.zone !== 'support' || inst.heroIdx !== heroIdx) continue;
    if (ausser != null && inst.id === ausser) continue;
    if (!istRaceBoat(inst.name)) continue;
    if (engine.physicalSide(inst) !== seite) continue;
    return true;
  }
  return false;
}

/** Vertrag `canEquipToHero(gs, pi, heroIdx, engine)`: hoechstens ein Race Boat je Held. */
function canEquipToHero(gs, pi, heroIdx, engine) {
  const eng = engine || gs?._engineRef;
  if (eng) return !heroHasRaceBoat(eng, pi, heroIdx);
  // Ohne Engine (alter Aufrufer): die Namen in den Zonen lesen.
  const slots = gs?.players?.[pi]?.supportZones?.[heroIdx] || [];
  return !slots.some(s => (Array.isArray(s) ? s : [s]).some(istRaceBoat));
}

/**
 * Wie viele Creatures stehen in den Support Zones dieses Helden? (Siehe Kopf: auch Bonus-Zonen.) `ausser` = Instanz-Id, die nicht mitzählt („in its OTHER Support Zones").
 */
function kreaturenAmHeld(engine, seite, heroIdx, ausser = null) {
  const db = engine._getCardDB();
  let n = 0;
  for (const inst of engine.cardInstances) {
    if (inst.zone !== 'support' || inst.heroIdx !== heroIdx) continue;
    if (ausser != null && inst.id === ausser) continue;
    if (inst.faceDown) continue;
    if (inst.counters?.treatAsEquip) continue;
    if (engine.physicalSide(inst) !== seite) continue;
    const cd = engine.getEffectiveCardData(inst) || db[inst.name];
    if (cd && hasCardType(cd, 'Creature')) n++;
  }
  return n;
}

/**
 * Das Boot dieses Hook-Kontexts als {inst, seite, heroIdx, hero, kontrolleur}; `null`, solange es nicht
 * wirklich an einem lebenden Helden haengt.
 *   seite       Brettseite des ausgeruesteten Helden
 *   kontrolleur wer das Boot benutzt („you") — bei einem uebernommenen Helden der Uebernehmer
 */
function traeger(ctx) {
  const inst = ctx?.card;
  if (!inst || inst.zone !== 'support' || inst.heroIdx == null || inst.heroIdx < 0) return null;
  const engine = ctx._engine;
  const seite = engine.physicalSide(inst);
  const hero = engine.gs.players[seite]?.heroes?.[inst.heroIdx];
  if (!hero?.name) return null;
  return { inst, seite, heroIdx: inst.heroIdx, hero, kontrolleur: ctx.cardController ?? ctx.cardOwner ?? inst.controller ?? inst.owner };
}

/**
 * Stammt dieser Schaden DIREKT vom ausgeruesteten Helden? (Attack, Spell, Effekt — „in any way".)
 * Nicht: Status-Ticks (Burn/Poison tragen keinen Besitzer und keinen Heldenindex) und nicht der Schaden
 * einer Creature in seinen Zonen (Quelle mit `zone: 'support'`, oder Schadenstyp 'creature').
 * Dieselbe Auslegung wie bei „defeats a target" (Als Ruling Waflav, `_waflav-shared`).
 */
function schadenKommtVomTraeger(engine, t, source, type) {
  if (!source || typeof source !== 'object') return false;
  if (type === 'creature') return false;
  if (source.zone === 'support') return false;
  return engine.quelleIstHeld(source, t.seite, t.heroIdx);
}

/** Laeuft gerade ein Schlag auf MEHRERE Ziele (Flaechenklammer mit 2+ Zielen, auch Ricochet)? Dann ist es kein Einzelziel. */
function inFlaechenschlag(engine) {
  return !engine.istEinzeltreffer();
}

/** Name des Race Boats, das der Held (`seite`, `heroIdx`) traegt; `null` ohne Boot (verdeckte Karten zaehlen nicht). */
function bootAmHeld(engine, seite, heroIdx) {
  for (const inst of engine.cardInstances) {
    if (inst.zone !== 'support' || inst.heroIdx !== heroIdx || inst.faceDown) continue;
    if (!istRaceBoat(inst.name)) continue;
    if (engine.physicalSide(inst) !== seite) continue;
    return inst.name;
  }
  return null;
}

/**
 * Begin the Race!: „all undefeated Heroes you control are equipped with different Race Boat Artifacts".
 * Liefert die Helden (eigene Spalte zuerst, dann geliehene) mit ihrem Boot [{ physOwner, heroIdx, hero, boot }] — oder `null`, wenn die Bedingung nicht
 * erfuellt ist (kein lebender Held, ein Held ohne Boot, zwei Helden mit demselben Boot). Besiegte Helden (HP <= 0) zaehlen nicht — ausser mit `opts.auchBesiegte`
 * (Declare the Winner: „all Heroes you control"; ein besiegter Held traegt kein Boot mehr, die Bedingung scheitert dann).
 */
function heldenMitVerschiedenenBooten(engine, pi, opts = {}) {
  const helden = engine.heroesControlledBy(pi).filter(e => e.hero?.name && (opts.auchBesiegte || e.hero.hp > 0))
    .sort((a, b) => (a.physOwner === pi ? 0 : 1) - (b.physOwner === pi ? 0 : 1) || a.physOwner - b.physOwner || a.heroIdx - b.heroIdx);
  if (helden.length === 0) return null;
  const namen = new Set();
  const out = [];
  for (const e of helden) {
    const boot = bootAmHeld(engine, e.physOwner, e.heroIdx);
    if (!boot || namen.has(boot)) return null;
    namen.add(boot);
    out.push({ ...e, boot });
  }
  return out;
}

// ═══════════════════════════════════════════
//  „RACE BOAT CAPTAIN": „The Cost of "Race Boat" Artifacts in your hand and on your side of the board becomes 4."
//  · Eine Creature auf MEINER Brettseite (physischer Ort, wie „your side of the board"), in einer Support Zone, nicht negiert/gefroren/betäubt, setzt den Preis jedes
//    Race Boats — in meiner Hand UND bei mir auf dem Brett — auf 4 (festgesetzt, nicht „minus": ein billigeres Boot würde teurer; alle Boote kosten 12).
//  · Hand: einzige Stelle ist `applyRustingCrystalCostMultiplier` (_crystals-shared) — dort wird zuerst der Preis auf 4 gesetzt, DANN doppelt Rusting Crystal
//    (aus 4 werden 8) und danach greifen die Rabatte. Brett: `engine.getEffectiveCardData` liefert für ein Boot mit aktivem Captain `cost: 4` (alle Leser der
//    wirksamen Kartendaten sehen den Preis). Mehrere Captains ändern nichts (Preis bleibt 4).
//  · Ohne Engine (alte Aufrufer) zählen die Namen in den Support Zonen der Seite.
// ═══════════════════════════════════════════
const KAPITAEN = 'Race Boat Captain';
const KAPITAEN_PREIS = 4;

/** Steht auf der Brettseite `seite` ein wirksamer „Race Boat Captain"? */
function kapitaenAktiv(engine, seite) {
  if (engine && Array.isArray(engine.cardInstances)) {
    for (const inst of engine.cardInstances) {
      if (inst.name !== KAPITAEN || inst.zone !== 'support' || inst.faceDown) continue;
      if (typeof engine.isCreatureEffectSuppressed === 'function' ? engine.isCreatureEffectSuppressed(inst) : (inst.counters?.negated || inst.counters?.nulled)) continue;   // auch Frozen/Stunned
      let side = seite;
      try { side = engine.physicalSide(inst); } catch { side = inst.owner; }
      if (side === seite) return true;
    }
    return false;
  }
  const zonen = engine?.gs?.players?.[seite]?.supportZones || [];
  return zonen.some(z => (Array.isArray(z) ? z : []).some(slot => (Array.isArray(slot) ? slot : [slot]).includes(KAPITAEN)));
}

/** Preis einer Karte (Hand oder Brett) auf Seite `seite` unter dem Captain: Race Boat → 4, sonst unverändert. */
function kapitaenPreis(engine, seite, cardName, basis) {
  if (!istRaceBoat(cardName) || !(basis != null)) return basis;
  return kapitaenAktiv(engine, seite) ? KAPITAEN_PREIS : basis;
}

module.exports = {
  istRaceBoat, bootAmHeld, heldenMitVerschiedenenBooten, heroHasRaceBoat, canEquipToHero, kreaturenAmHeld, traeger,
  schadenKommtVomTraeger, inFlaechenschlag, kapitaenAktiv, kapitaenPreis, KAPITAEN_PREIS,
};
