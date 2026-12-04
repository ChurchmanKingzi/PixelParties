'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Infighting"
//  Spell (Normal, Magic Arts Lv1, inherent additional Action)
//
//  „Choose a Creature your opponent controls with an active effect that can choose another Creature. That Creature uses that effect, choosing another Creature your opponent controls of
//   your choice. This counts as an additional Action."
//
//  ── ABLAUF ──────────────────────────────────────────────────────────────
//  1. Der Spieler wählt eine gegnerische Creature aus der Liste der GEEIGNETEN (`geeignet`, siehe unten; Schutz-/Umleitungsfenster der kanonischen Zielwahl `ctx.promptDamageTarget`).
//  2. Die Creature setzt ihren aktiven Effekt ein — für IHREN Kontrolleur („That Creature uses that effect": „du"/„Gegner", Deck, Gold und Schadensquelle bleiben seine, Einmal-Limit wird
//     verbraucht) —, aber jede Zielwahl, in der Creatures wählbar sind, trifft der Spieler von Infighting, und zwar NUR unter den ANDEREN Creatures des Gegners (`engine.kreaturEffektMitFremderZielwahl`
//     mit `nurKreaturen`; Weiche in `promptEffectTarget`). Wahlen ohne Creature-Ziel (Handkarten-Kosten, Heldenwahl, Ja/Nein, Modus) bleiben beim Besitzer.
//     Hat der Effekt mehrere Pfade („X OR Y", `waehlePfad`; Tabelle `PFADE`): Pfade OHNE Zielwahl fallen weg, genau ein Pfad mit Zielwahl wird automatisch genommen, bei 2+ wählt der
//     INFIGHTING-NUTZER den Effekt (nicht der Besitzer).
//  3. „This counts as an additional Action": `inherentAction: true`.
//
//  ── WELCHE CREATURES SIND GEEIGNET? ("with an active effect that can choose another Creature") ──
//  Der aktive Effekt (Skript mit `creatureEffect` + `onCreatureEffect`, JETZT einsetzbar: Einmal-Limit, Sperren, Negation, Voraussetzung — `kreaturEffektFremdEinsetzbar`) muss EXAKT EINE ANDERE
//  Creature desselben Spielers (des Kontrolleurs der Creature) wählen können. Das entscheidet die Tabelle `WIRKUNGEN` unten (gedruckter Text + Skript je Karte):
//   • Aufgenommen: Effekte mit EINER Zielwahl, in der eine Creature wählbar ist — „choose a target" (Held ODER Creature), „choose a Creature", „choose a target you control", „choose another …"
//     (Skeleton Bard, Steam Dwarf Brewer, Skeleton Healer). Zusätzlich muss es eine passende ANDERE Creature des Kontrolleurs geben (`kandidaten`): wählbar (nicht unwählbar/omni-immun) und, wo der
//     Text es verlangt, mit Status (Burned/Frozen/Poisoned/Schaden diesen Zug/heilbarer Status).
//   • Nicht aufgenommen: Effekte, die nur EINEN GEGNER des Kontrolleurs („a target your opponent controls" — das wäre der Infighting-Spieler selbst), nur Helden, Karten/Zonen/Handkarten wählen;
//     Effekte mit MEHREREN Zielen („up to 3 targets", „as many as", Wiederholungen wie Elven Leader/Future Tech Mech, Land Sharks, Assault Eagle, Mr. Jiggles, Cute Hydra, Guardian Beasts mit Mehrfachwahl,
//     Spirit of the Forbidden Grimoire) und Effekte, die ZWEI Creatures verlangen (Opfer + Ziel: Infected Greatmaw, Green Dragoneer, Greatmaw Shark …); Cardinal Beasts (unaffected) fallen von selbst heraus.
//   Neue Creatures mit aktivem Zielwahl-Effekt hier eintragen (Name → Prädikat für die wählbare andere Creature; `ALLE` = jede).
//
//  ── Sonstiges ────────────────────────────────────────────────────────────
//  • `requiresTarget: true` / `blindedEigeneZiele: false` (Blinded-Gating: die Wahl ist eine gegnerische Creature), Boris-Sperre nicht nötig (kein Kontrollwechsel).
//  • CPU: spielt die Karte nicht von selbst (`cpuSkipProactive`).
// ═══════════════════════════════════════════

const { loadCardEffect } = require('./_loader');
const { hasCardType, getCleansableStatuses } = require('./_hooks');
const { anyName } = require('./_alias-name');

const CARD_NAME = 'Infighting';

const ALLE = () => true;
const brennt = (k) => !!k.counters?.burned;
const gefroren = (k) => !!k.counters?.frozen;
const vergiftet = (k) => !!k.counters?.poisoned;
const hatStatus = (k, engine) => { try { return engine.getCleansableCreatureStatusKeys(k).length > 0; } catch { return getCleansableStatuses().some(s => k.counters?.[s]); } };
const hatSchaden = (k, engine) => { try { return engine.damageTakenThisTurn(k.counters) > 0; } catch { return false; } };

/**
 * Name der Effekt-Creature → Prädikat `(kandidat, engine, wirkerInst) → boolean`: darf `kandidat` (eine ANDERE Creature desselben Kontrolleurs) vom aktiven Effekt gewählt werden?
 * Einträge ohne Bedingung: `ALLE`.
 */
const WIRKUNGEN = {
  // ── „choose a target" (Held ODER Creature) ──
  '3-Headed Giant': ALLE, 'Aggressive Town Guard': ALLE, 'Biomancy Token': ALLE, 'Black-Thorn Dragon': ALLE, 'Blue-Ice Dragon': ALLE, 'Buttap': ALLE,
  'Cannon Tower': ALLE, 'Cheeky Monkee': ALLE, 'Coreling': ALLE, 'Cosmic Skeleton': ALLE, 'Cute Phoenix': ALLE, 'Cykyran War Counselor': ALLE,
  'Debt-O-Tron Model Missing Parts': ALLE, 'Disgruntled Forest Warden': ALLE, 'Doctor Fester': ALLE, 'Dragolfin': ALLE, 'Elven Archer': ALLE,
  'Embodiment of Biseria': ALLE, 'Field Cannon': ALLE, 'Foresta, the Guard': ALLE, 'Fun-Fun Circus Strongman': ALLE, 'Gigantisaur Chimera': ALLE,
  'Gigantisaur Spinor': ALLE, 'Gorinthian War Counselor': ALLE, 'Great Vanguard Demon': ALLE, 'Grunge Harpyformer': ALLE, 'Guardian Beast Ji': ALLE,
  'Haressassin': ALLE, 'Harpthenean War Counselor': ALLE, 'Horned Demon': ALLE, 'Invader from the Cosmic Depths': ALLE, 'Lunatic Golem': ALLE,
  'Metal Harpyformer': ALLE, 'Phatnir, Prototype of Coolness': ALLE, 'Pollution Piranha': ALLE, 'Rap Harpyformer': ALLE, 'Red Dragoneer': ALLE,
  'Sarcophagus of Sealed Magic': ALLE, 'Skeleton Archer': ALLE, 'Steam Dwarf Exterminator': ALLE, 'Suspicious Monster': ALLE, 'Zira Racer': ALLE,
  // ── „choose a different target / a target you control / another Creature you control" ──
  'Skeleton Healer': ALLE, 'Ballad Harpyformer': ALLE, 'Steam Dwarf Brewer': ALLE,
  // ── mit Statusbedingung am Ziel ──
  'Glasowt': brennt,                                   // „a Burned target"
  'Mischief Militia - Bear Rider': gefroren,           // „a Frozen target"
  'Mischief Militia - Thaw Blader': gefroren,
  'Pet Snake': vergiftet,                              // „a Poisoned target"
  'Waitress': hatStatus,                               // „a target you control … heal it from any number of status effects"
  'Minocrete War Counselor': hatSchaden,               // „the amount of damage it already took this turn"
  // ── „choose a … Creature you control" ──
  'Resilient Monkee': (k) => anyName(k, (n) => /Monkee/.test(n)),   // „a 'Monkee' Creature you control"
  'Skeleton Bard': (k, engine) => {                    // „another 'Skeleton' Creature you control with a once per turn effect" (die Probe von Skeleton Bard selbst: `eligibleTargets`)
    try {
      const { isSkeletonCreature } = require('./_skeleton-shared');
      if (!anyName(k, (n) => isSkeletonCreature(n, engine, k))) return false;
      const effectName = k.counters?._effectOverride || k.name;
      if (effectName === 'Skeleton Bard') return false;
      const sc = loadCardEffect(effectName);
      if (!sc?.creatureEffect || typeof sc.onCreatureEffect !== 'function') return false;
      if (engine.isCreatureActiveEffectLocked(k) || engine.isCreatureEffectSuppressed(k)) return false;
      if (typeof sc.canActivateCreatureEffect === 'function' && !sc.canActivateCreatureEffect(engine._createContext(k, { event: 'bardEncoreProbe' }))) return false;
      return true;
    } catch { return false; }
  },
};

/**
 * Effekte mit mehreren PFADEN (`waehlePfad`, „X OR Y"): Name → { ids: Pfade MIT Zielwahl einer Creature, offen(engine, inst): ist mindestens einer davon jetzt frei }. Pfade ohne Zielwahl (Gold,
 * „Freeze all Creatures" …) fallen unter Infighting weg; bleibt ein Pfad, wird er automatisch genommen, bleiben mehrere, wählt der INFIGHTING-NUTZER den Effekt (`_pfad-shared.waehlePfad`).
 * Effekte, die hier fehlen und nur EINE Zielwahl haben, brauchen keinen Eintrag.
 */
const PFADE = {
  'Embodiment of Biseria': { ids: ['damage'], offen: (engine, inst) => !engine.gs.players[engine.kontrolleurVon(inst)]?.damageLocked },                  // „300 damage OR Freeze all"
  'Harpthenean War Counselor': { ids: ['damage'], offen: (engine, inst) => { const ps = engine.gs.players[engine.kontrolleurVon(inst)]; return !ps?.damageLocked && (ps?.gold || 0) > 0; } },   // „gain Gold OR damage"
};

/** Die ANDEREN Creatures, die der Kontrolleur von `inst` kontrolliert und die dessen Effekt wählen dürfte (Prädikat der Tabelle; unwählbar/omni-immun fällt heraus). */
function kandidaten(engine, inst) {
  const pred = WIRKUNGEN[inst.counters?._effectOverride || inst.name] || WIRKUNGEN[inst.name];
  if (!pred) return [];
  const besitzer = engine.kontrolleurVon(inst);
  const out = [];
  for (const t of engine.getCreatureTargets(besitzer)) {
    const k = t.cardInstance;
    if (!k || k.id === inst.id || k.zone !== 'support' || k.faceDown) continue;
    try { if (engine.isOmniImmune(k, besitzer)) continue; } catch { /* ignore */ }
    let ok = false;
    try { ok = !!pred(k, engine, inst); } catch { ok = false; }
    if (ok) out.push(t);
  }
  return out;
}

/** Ist `inst` (eine gegnerische Creature) ein gültiges Ziel für Infighting des Spielers `pi`? */
function geeignet(engine, pi, inst) {
  if (!inst || inst.zone !== 'support' || inst.faceDown) return false;
  if (inst.counters?._heldKreatur) return false;
  const ktrl = engine.kontrolleurVon(inst);
  if (ktrl === pi || !engine.opponentsOf(pi).includes(ktrl)) return false;
  const cd = engine.getEffectiveCardData(inst) || engine._getCardDB()[inst.name];
  if (!cd || !hasCardType(cd, 'Creature') || !engine.isChoosableAsCreature(inst, cd)) return false;
  if (!engine.kreaturEffektFremdEinsetzbar(inst)) return false;      // aktiver Effekt, jetzt einsetzbar
  const pf = PFADE[inst.counters?._effectOverride || inst.name];
  if (pf && !pf.offen(engine, inst)) return false;                    // der Pfad MIT Zielwahl ist gesperrt/nicht zahlbar → bliebe nur ein Effekt ohne Zielwahl
  return kandidaten(engine, inst).length > 0;
}

function geeigneteKreaturen(engine, pi) {
  const out = [];
  for (const oi of engine.opponentsOf(pi)) {
    for (const t of engine.getCreatureTargets(oi)) if (geeignet(engine, pi, t.cardInstance)) out.push(t.cardInstance);
  }
  return out;
}

module.exports = {
  inherentAction: true,          // „This counts as an additional Action."
  requiresTarget: true,          // Blinded-Gating: wählt eine gegnerische Creature
  blindedEigeneZiele: false,
  cpuSkipProactive: true,

  /** Grau, solange keine gegnerische Creature einen aktiven Effekt hat, der eine andere Creature desselben Spielers wählen kann. */
  spellPlayCondition(gs, pi, engine) {
    if (!engine) return true;
    return geeigneteKreaturen(engine, pi).length > 0;
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      if (!ps || geeigneteKreaturen(engine, pi).length === 0) { gs._spellCancelled = true; return; }

      const target = await ctx.promptDamageTarget({
        side: 'enemy',
        types: ['creature'],
        damageType: 'spell',
        baseDamage: 0,
        dealsDamage: false,
        title: CARD_NAME,
        description: 'Choose a Creature your opponent controls with an active effect that can choose another Creature. It uses that effect, choosing another Creature your opponent controls of your choice.',
        confirmLabel: '⚔️ Infight!',
        confirmClass: 'btn-danger',
        cancellable: true,
        condition: (t) => geeignet(engine, pi, t.cardInstance),
      });
      if (!target) { gs._spellCancelled = true; return; }
      const inst = target.cardInstance || engine.cardInstances.find(c =>
        c.zone === 'support' && c.heroIdx === target.heroIdx && c.zoneSlot === target.slotIdx && engine.physicalSide(c) === target.owner);
      if (!inst || !geeignet(engine, pi, inst)) { gs._spellCancelled = true; return; }

      engine._broadcastEvent('play_zone_animation', { type: 'anger_mark', owner: engine.physicalSide(inst), heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot });
      await engine._delay(600);
      const lief = await engine.kreaturEffektMitFremderZielwahl(inst, pi, { nurKreaturen: true, zielwahlPfade: PFADE[inst.counters?._effectOverride || inst.name]?.ids });
      engine.log('infighting', { player: ps.username, creature: inst.name, success: !!lief });
      engine.sync();
    },
  },
};
