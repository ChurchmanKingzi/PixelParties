'use strict';
// ═══════════════════════════════════════════════════════════════════
//  GETEILT: POTION-KREATUREN („Sparrow, the Buffoon of the Treasure Cave")
//
//  „Whenever a Potion resolves (no matter who played it), you may summon it as a Creature with no level into this Hero's free Support Zone. Potions
//   summoned this way have 50 HP and may once per turn use their effect."
//
//  WAS EINE POTION-KREATUR IST (alles in `inst.counters`, wie beim Biomancy-Token, `_biomancy-shared.js`):
//    `_cardDataOverride`  Potion-Datensatz mit cardType 'Creature/Token', hp 50, `level: null` („with no level": wie Artifact Creatures und Fantasy Buddy Tokens nie eine „level 0/1 or lower Creature", kein Preis nach Level),
//                         Name UNVERÄNDERT (Alice, Maya, Ingo … sehen den Potion-Namen; Alices Teilung gilt für gleichnamige Potion-Kreaturen).
//    `_effectOverride`    'Sparrow Potion Creature' → der Loader zieht den aktiven Effekt aus `sparrow-potion-creature.js`.
//    `currentHp`/`maxHp`  50.
//    `_potionKreatur`     Tranksname (= `inst.name`; Marke für Fremdleser).
//  Als „Token" verlässt sie das Brett immer in den GELÖSCHT-Stapel (`tokenStapelZiel`) — und zwar den ihres BESITZERS (`inst.originalOwner`, gesetzt, wenn der Trank
//  aus fremdem Besitz kam: der Gegner hat ihn gespielt, ein Geschenk …). Beschwörungsschlaf wie jede Kreatur (`turnPlayed`).
//
//  DER AKTIVE EFFEKT löst den Trank über den gemeinsamen Weg `_potion-shared.js › loesePotionAus` aus — Gates, Ziele und Einmal-Regeln der Potion bleiben
//  dieselben („You can only play 1 Magnetic Potion per turn" gilt auch für die Kreatur: der Trank-Effekt stempelt die Zug-Sperre selbst). Reaktions-Tränke
//  (Cloud in a Bottle, Elixir of Rage, Punch in the Box: `canActivate: () => false`) sind als Kreatur ohne nutzbaren Effekt.
// ═══════════════════════════════════════════════════════════════════

const { loadCardEffect } = require('./_loader');
const { loesePotionAus } = require('./_potion-shared');
const { freeSupportSlots, teilbareSlots } = require('./_biomancy-shared');

const OVERRIDE = 'Sparrow Potion Creature';
const HP = 50;

/** Der Zähler-Block einer Potion-Kreatur. */
function potionCreatureCounters(potionData, potionName) {
  return {
    _cardDataOverride: {
      ...(potionData || {}),
      cardType: 'Creature/Token',
      hp: HP,
      level: null,
      effect: `Once per turn: ${String(potionData?.effect || '').replace(/\s+/g, ' ').trim()}`,
    },
    _effectOverride: OVERRIDE,
    _potionKreatur: potionName,
    currentHp: HP,
    maxHp: HP,
  };
}

function istPotionKreatur(inst) { return inst?.counters?._effectOverride === OVERRIDE; }

/**
 * Lässt sich diese Potion JETZT aktiv auslösen („if possible")? Dieselben Tore wie der Hand-Weg (`doUsePotion`) — nur ohne Handkarte, Phase und Aktion.
 * Reine Abfrage. Reaktions-Tränke fallen über `canActivate` durch.
 */
function potionSpielbar(engine, pi, name) {
  const gs = engine.gs;
  const ps = gs.players[pi];
  const cd = engine._getCardDB()[name];
  if (!ps || !cd || !String(cd.cardType || '').split('/').includes('Potion')) return false;
  const script = loadCardEffect(name);
  if (!script?.isPotion || typeof script.resolve !== 'function') return false;
  try {
    if (engine.arePotionsLockedFor(pi)) return false;
    if ((script.oncePerGame || script.oncePerGameKey) && ps._oncePerGameUsed?.has(script.oncePerGameKey || name)) return false;
    if (script.canActivate && !script.canActivate(gs, pi, engine)) return false;
    if (script.blockedByHandLock && ps.handLocked) return false;
    if (script.blockedByDrawLock && ps.drawLocked) return false;
    if (engine._cardBlockedBySearchLock?.(script, cd, ps, pi)) return false;
    if (script.blockedByPileLock && engine.isPileLockedFor(pi)) return false;
    if (script.blockedBySummonLock && ps.summonLocked) return false;
    if (script.getValidTargets && script.targetingConfig) {
      const cfg = typeof script.targetingConfig === 'function' ? script.targetingConfig(gs, pi) : script.targetingConfig;
      const ziele = (script.getValidTargets(gs, pi, engine) || []).filter(t => !t?.ineligible);
      if (ziele.length === 0 && !cfg?.alwaysConfirmable) return false;
    }
  } catch { return false; }
  return true;
}

/**
 * Den Trank-Effekt auslösen (Gates stehen in `potionSpielbar`, hier nur der Vollzug) und die „Einmal pro Spiel"-Marke setzen.
 * @returns {Promise<false|{gewirkt:true, placed:boolean}>}  `false` = gefizzelt (nichts passiert).
 */
async function loeseAus(engine, pi, name, opts = {}) {
  const r = await loesePotionAus(engine, pi, name, opts);
  if (!r) return false;
  const script = loadCardEffect(name);
  if (script && (script.oncePerGame || script.oncePerGameKey)) {
    const ps = engine.gs.players[pi];
    if (!ps._oncePerGameUsed) ps._oncePerGameUsed = new Set();
    ps._oncePerGameUsed.add(script.oncePerGameKey || name);
  }
  return r;
}

/** Landeplätze für eine Potion-Kreatur bei diesem Helden: freie Zonen UND (Alice-Teilung) Zonen mit gleichnamigen Kreaturen — im Format der Zonenwahl. */
function zonenFuer(engine, pi, feld, heroIdx, name) {
  const hero = engine.gs.players[feld]?.heroes?.[heroIdx];
  if (!hero?.name || !(hero.hp > 0)) return [];
  if (engine.gs.players[pi]?.summonLocked) return [];   // „You cannot summon Creatures for the rest of the turn" (Lone Survivor …)
  const out = [];
  const teilbar = teilbareSlots(engine, pi, feld, heroIdx, name);
  for (const slotIdx of teilbar) out.push({ heroIdx, slotIdx, label: `${hero.name} — Slot ${slotIdx + 1} (shared)`, shared: true, ...(feld !== pi ? { owner: feld } : {}) });
  for (const slotIdx of freeSupportSlots(engine, feld, heroIdx)) {
    if (engine.supportSlotBelegt(feld, heroIdx, slotIdx)) continue;   // versiegelte Plätze (Madame Guillotine) zählen als belegt
    out.push({ heroIdx, slotIdx, label: `${hero.name} — Slot ${slotIdx + 1}`, ...(feld !== pi ? { owner: feld } : {}) });
  }
  return out;
}

/**
 * Welche Zone? Eine einzige Möglichkeit bzw. nur freie Zonen eines Helden: die Zonenwahl der Engine nimmt selbst die linkeste (`_zonenWahlVereinfachen`); mit Alice-Teilung
 * (geteilte Zone neben freien) fragt sie. @returns {Promise<number|null>} Platz oder `null` (kein Platz / abgebrochen)
 */
async function waehleZone(engine, pi, feld, heroIdx, name, titel, opts = {}) {
  const zonen = zonenFuer(engine, pi, feld, heroIdx, name);
  if (zonen.length === 0) return null;
  if (zonen.length === 1) return zonen[0].slotIdx;
  const wahl = await engine.promptGeneric(pi, {
    type: 'zonePick', title: titel,
    description: opts.description || `Summon ${name} as a Creature into which Support Zone?`,
    previewCardName: name,
    zones: zonen, cancellable: !!opts.abbrechbar, heroShortcut: false,
  });
  if (!wahl || wahl.cancelled) return opts.abbrechbar ? null : zonen[0].slotIdx;
  const z = zonen.find(x => x.slotIdx === wahl.slotIdx && x.heroIdx === wahl.heroIdx);
  return (z || zonen[0]).slotIdx;
}

/**
 * Die Potion-Kreatur anlegen (Platzierung, Zähler, Beschwörungsschlaf, Blasen, Log, `onCardEnterZone` = „place ist Beschwörung").
 * @param {object} opts  { slot, besitzer (Besitzer der Karte), flugMs, vonStapel (Besitzer des Gelöscht-Stapels, in dem die Potion sichtbar liegt → Flug Stapel → Zone) }
 * @returns {Promise<{inst, slot}|null>}
 */
async function legeAlsKreatur(engine, pi, feld, heroIdx, potionName, opts = {}) {
  const gs = engine.gs;
  const ctrl = { alsCreature: true, ...(feld !== pi ? { controller: pi } : {}) };
  const slot = opts.slot ?? -1;
  let weg = null;
  if (opts.vonStapel != null) {
    if (slot < 0) return null;
    // `stapelNehmen: false`: die Karte liegt schon im Stapel und wird vom Aufrufer/Server danach genommen (selbst-räumende Tränke) — hier nur der Flug.
    if (opts.stapelNehmen !== false) weg = engine.takeFromPileSync(opts.vonStapel, 'deleted', potionName, { last: true, _verwahrungFreigabe: true, source: opts.source || 'Sparrow' });
    if (typeof opts.onStapelGenommen === 'function') opts.onStapelGenommen();
    engine._broadcastEvent('play_pile_transfer', {
      fromOwner: opts.vonStapel, toOwner: feld, cardName: potionName, from: 'deleted', to: 'support', toHeroIdx: heroIdx, toSlotIdx: slot,
    });
    engine.sync();
    await engine._delay(opts.flugMs ?? 700);
  }
  const platz = engine.safePlaceInSupport(potionName, feld, heroIdx, slot, ctrl);
  if (!platz) {
    if (weg) engine.returnToPile(opts.vonStapel, 'deleted', potionName);   // Zone unterwegs belegt: die Potion bleibt, wo sie war
    engine.sync();
    return null;
  }
  const { inst, actualSlot } = platz;
  Object.assign(inst.counters, potionCreatureCounters(engine._getCardDB()[potionName], potionName));   // engine-direkt-ok: Startwerte der eben gelegten eigenen Potion-Kreatur
  inst.turnPlayed = gs.turn || 0;   // Beschwörungsschlaf
  if (Number.isInteger(opts.besitzer) && opts.besitzer !== pi) inst.originalOwner = opts.besitzer;   // Löschen → Stapel des Besitzers
  engine._broadcastEvent('play_zone_animation', { type: 'sparrow_blasen', zoneType: 'support', owner: feld, heroIdx, zoneSlot: actualSlot, duration: 700 });
  engine.sync();
  engine.log('potion_creature_summoned', {
    player: gs.players[pi]?.username, hero: gs.players[feld]?.heroes?.[heroIdx]?.name, potion: potionName, hp: HP, by: opts.source || null,
  });
  engine.beschwoererSetzen(inst, { seite: feld, heroIdx, place: true });   // „you may summon it … into this Hero's free Support Zone": er beschwört, ohne Aktion
  await engine.runHooks('onCardEnterZone', { enteringCard: inst, toZone: 'support', toHeroIdx: heroIdx });
  return { inst, slot: actualSlot };
}

module.exports = { OVERRIDE, HP, potionCreatureCounters, istPotionKreatur, potionSpielbar, loeseAus, zonenFuer, waehleZone, legeAlsKreatur };
