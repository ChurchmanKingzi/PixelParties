// ═══════════════════════════════════════════
//  Shared helpers for the "Steam Dwarfs" archetype.
//
//  Five of the six members share the SAME passive
//  trigger: "Whenever you discard 1 or more cards,
//  this Creature's current and max HP are increased
//  by 10 times the number of cards discarded." —
//  the so-called "steam engine".
//
//  This file exposes:
//    - STEAM_ENGINE_GAIN_PER_CARD : the +HP per discarded card
//    - attachSteamEngine(mod) : mixin that merges the
//        onDiscard hook into a card script
//    - decreaseCreatureMaxHp(engine, inst, amount) :
//        creature-side counterpart to engine.decreaseMaxHp
//        (used by Steam Dwarf Diver)
//    - isSteamDwarf(cardName, engine) : archetype check
//
//  The loader ignores any file starting with "_",
//  so this module is private infrastructure and
//  never registered as a card.
// ═══════════════════════════════════════════

const STEAM_ENGINE_GAIN_PER_CARD = 10;
const ARCHETYPE = 'Steam Dwarfs';

/**
 * Zaehlwerk fuer die Diagnose (12.8., Als Auftrag nach dem
 * 582-Sekunden-Rollout). Bewusst am ENGINE-Objekt und nicht ueber
 * `engine.log()`: das steigt im Fast-Mode in Zeile 1 aus, und genau die
 * Rollouts wollen wir ja zaehlen. Reine Integer-Additionen, kein
 * Speicherwachstum, kein Einfluss aufs Spiel. Wird NICHT gesnapshottet
 * — die Zahl soll die GESAMTE Arbeit erfassen, auch die verworfene.
 */
function steamZaehl(engine, feld, wert = 1) {
  try {
    const d = engine._steamDiag || (engine._steamDiag = Object.create(null));
    d[feld] = (d[feld] || 0) + wert;
  } catch { /* Diagnose darf nie stoeren */ }
}
function steamMax(engine, feld, wert) {
  try {
    const d = engine._steamDiag || (engine._steamDiag = Object.create(null));
    if (!(d[feld] >= wert)) d[feld] = wert;
  } catch { /* Diagnose darf nie stoeren */ }
}

/**
 * Fire the shared "+10 current & max HP per discarded card" passive for the
 * creature whose onDiscard hook is executing.
 *
 * Fires only when:
 *   - the discard belongs to this creature's controller, AND
 *   - the creature is alive in a support zone, AND
 *   - the creature is not negated.
 *
 * There is no once-per-turn limit. The engine runs `onDiscard` once per
 * discarded card (batched discards included), so granting
 * STEAM_ENGINE_GAIN_PER_CARD per call adds up to exactly
 * "10 times the number of cards discarded".
 */
async function fireSteamEngine(ctx) {
  const engine = ctx._engine;
  const gs = engine.gs;
  const inst = ctx.card;

  steamZaehl(engine, 'aufgerufen');

  if (!inst || inst.zone !== 'support') { steamZaehl(engine, 'raus_zone'); return; }
  if (ctx.playerIdx !== ctx.cardOwner) { steamZaehl(engine, 'raus_fremd'); return; }        // only my discards
  if (!engine.isCardEffectActive(inst)) { steamZaehl(engine, 'raus_inaktiv'); return; }

  steamZaehl(engine, 'gefeuert');
  engine.increaseMaxHp(inst, STEAM_ENGINE_GAIN_PER_CARD);
  steamMax(engine, 'maxHp_hoechster', inst.counters?.maxHp || 0);

  engine._broadcastEvent('play_zone_animation', {
    type: 'steam_puff',
    owner: inst.owner,
    heroIdx: inst.heroIdx,
    zoneSlot: inst.zoneSlot,
  });

  // Gruene "+10" ueber der Kreatur (Client: `play_steam_hp`).
  engine._broadcastEvent('play_steam_hp', {
    owner: inst.owner,
    heroIdx: inst.heroIdx,
    zoneSlot: inst.zoneSlot,
    amount: STEAM_ENGINE_GAIN_PER_CARD,
  });

  engine.log('steam_engine_fired', {
    card: inst.name,
    player: gs.players[inst.owner]?.username,
    gain: STEAM_ENGINE_GAIN_PER_CARD,
    newMax: inst.counters.maxHp,
  });

  engine.sync();
  steamZaehl(engine, 'delay_ms', 150);
  await engine._delay(150);
}

/**
 * Mixin helper: merges the shared steam-engine onDiscard trigger into
 * a card module's hooks object. Preserves any existing onDiscard the
 * card may already define (calls the card's handler FIRST, then ours).
 *
 * Usage at the bottom of a card file:
 *   const mod = module.exports = { ...card definition... };
 *   attachSteamEngine(mod);
 */
function attachSteamEngine(mod) {
  if (!mod.hooks) mod.hooks = {};
  // Force the shared-engine cards to have activeIn 'support' so the
  // hook doesn't fire while the creature is in hand/discard/etc.
  if (!mod.activeIn) mod.activeIn = ['support'];
  // Mehrfach-Abwurf: nach JEDER abgeworfenen Karte sofort +10, nicht gebuendelt am Ende (Engine: `_abwurfHookVormerken`).
  mod.discardSofort = true;
  const existing = mod.hooks.onDiscard;
  mod.hooks.onDiscard = async (ctx) => {
    if (existing) {
      try { await existing(ctx); } catch (err) {
        console.error('[SteamEngine] existing onDiscard threw:', err.message);
      }
    }
    try { await fireSteamEngine(ctx); } catch (err) {
      console.error('[SteamEngine] fireSteamEngine threw:', err.message);
    }
  };
  return mod;
}

/**
 * Creature-side max HP reduction. Mirrors engine.decreaseMaxHp's hero
 * path but for CardInstance creatures. Floors maxHp at 1. Clamps the
 * creature's currentHp to the new max so we never end up with HP
 * above the new ceiling.
 *
 * Returns the amount the max HP was actually reduced by.
 */
function decreaseCreatureMaxHp(engine, inst, amount) {
  if (!inst || amount <= 0) return 0;
  const cd = engine._getCardDB()[inst.name];
  if (!inst.counters) inst.counters = {};
  const baseMax = inst.counters.maxHp ?? cd?.hp ?? 0;
  if (baseMax <= 0) return 0;

  const effective = Math.min(amount, baseMax - 1); // never below 1
  if (effective <= 0) return 0;

  const newMax = baseMax - effective;
  // engine-direkt-ok: Baustein für die HP-KOSTEN der eigenen Kreatur (Steam Dwarf Diver, Selbstwirkung) und für Brewer NACH dessen Tor (`kreaturWertGesperrt`)
  inst.counters.maxHp = newMax;

  const curHp = inst.counters.currentHp ?? baseMax;
  if (curHp > newMax) inst.counters.currentHp = newMax;   // engine-direkt-ok: wie oben (Klemmen auf das neue Maximum)

  engine.log('creature_max_hp_decrease', {
    card: inst.name,
    amount: effective,
    newMax,
  });
  return effective;
}

/**
 * Set a creature's current & max HP to a specific absolute value.
 * Used by Steam Dwarf Brewer to duplicate its own max HP onto another.
 *
 * Delta-based implementation so we reuse the standard engine paths
 * and keep hook semantics consistent (log events, etc.).
 */
function setCreatureHp(engine, inst, newHp) {
  if (!inst || newHp <= 0) return 0;
  const cd = engine._getCardDB()[inst.name];
  if (!inst.counters) inst.counters = {};
  const curMax = inst.counters.maxHp ?? cd?.hp ?? 0;
  const delta = newHp - curMax;
  const curHp = inst.counters.currentHp ?? curMax;
  if (delta > 0) {
    engine.increaseMaxHp(inst, delta);
  } else if (delta < 0) {
    decreaseCreatureMaxHp(engine, inst, -delta);
    // Brewer sets *current* HP equal to target's new max too:
    inst.counters.currentHp = newHp;   // engine-direkt-ok: Brewer fragt das Tor (`kreaturWertGesperrt`) vor diesem Aufruf
  } else {
    // Same max — at least top off current HP to match.
    inst.counters.currentHp = newHp;   // engine-direkt-ok: Brewer fragt das Tor (`kreaturWertGesperrt`) vor diesem Aufruf
  }
  // `increaseMaxHp` meldet seinen Zuwachs selbst; hier nur die aktuellen HP der anderen beiden Wege (Mut-Ant King's Egg).
  if (delta <= 0) engine._kreaturHpZuwachs(inst, curHp, curMax);
  return delta;
}

/**
 * Is this card a member of the Steam Dwarfs archetype?
 * Looks up the card DB; doesn't rely on card name pattern.
 */
function isSteamDwarf(cardName, engine) {
  if (!cardName || !engine) return false;
  const cd = engine._getCardDB()[cardName];
  return cd?.archetype === ARCHETYPE;
}

module.exports = {
  steamZaehl,
  steamMax,
  STEAM_ENGINE_GAIN_PER_CARD,
  ARCHETYPE,
  attachSteamEngine,
  fireSteamEngine,
  decreaseCreatureMaxHp,
  setCreatureHp,
  isSteamDwarf,
};
