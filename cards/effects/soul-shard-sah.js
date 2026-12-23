// ═══════════════════════════════════════════
//  CARD EFFECT: "Soul Shard Sah" (Spiritual Body)
//  Creature (Summoning Magic Lv3, Normal, 120 HP)
//  Archetype: Soul Shards.
//
//  PASSIVE: This Creature's effects don't get
//    negated when it's summoned by the effect
//    of Necromancy.
//
//  ON SUMMON BY NECROMANCY: choose up to 2
//    Creatures with different names in your
//    discard pile (excluding Sah itself). Sah
//    resolves each chosen Creature's on-summon
//    effect AS IF IT WERE ITS OWN — i.e. each
//    selected Creature's `onPlay` fires once,
//    routed through Sah's instance (Sah is the
//    host hero / zone subject). The mimicked
//    Creature's hooks/effects are NOT inherited
//    persistently — the override is bound only
//    while each `onPlay` runs, then cleared.
//
//  Implementation:
//    • `inst.counters._effectOverride` is bound
//      to the chosen Creature's name just before
//      that Creature's `onPlay` is dispatched
//      via `engine.runHooks('onPlay', { _onlyCard:
//      inst, … })`. CardInstance.getHook routes
//      Sah's hook lookups through the override
//      script for the duration of the fire, so
//      the dispatcher finds the chosen Creature's
//      onPlay and runs it with Sah's instance as
//      the subject. The summon-flag context
//      (`_summonedFromDiscard`,
//      `_summonedByNecromancy`,
//      `_necromancyLevel`) is forwarded so the
//      mimicked Creature's trigger gates fire
//      correctly.
//    • After every chosen Creature's onPlay
//      resolves, `_effectOverride` is deleted —
//      no persistent inheritance of active
//      effects or passive hooks (exception: the
//      lasting part of the on-summon effect
//      itself, contract `einsatzDauerHooks`). Sah falls back
//      to a hook-less Creature for the rest of
//      its time on the board.
//
//  Sah's own `bypassNecromancyNegation` flag and
//  `canSummon` predicate stay intact (those are
//  consulted by name at summon time, not via
//  the override).
//
//  HARD 1/TURN by name.
// ═══════════════════════════════════════════

const {
  canSummonSoulShard, markSoulShardSummoned, soulShardLimit,
  SOUL_SHARD_PILE_FUEL,
  soulShardEffectActivates_FromNecromancy,
  markSoulShardEffectFired,
} = require('./_soul-shards-shared');
const { isSummonablePileCreature, hasCardType } = require('./_hooks');
const { loadCardEffect } = require('./_loader');
const { hatOnSummonText } = require('./_summon-eligibility');

const CARD_NAME = 'Soul Shard Sah';
const MAX_PICKS = 2;

/**
 * Does this Creature have an on-summon effect we can resolve?
 * Maßgeblich ist der KARTENTEXT („When this Creature is summoned …", `hatOnSummonText`): viele Creatures haben einen technischen `onPlay`-Haken
 * ohne solchen Text (Elusive Hind wechselt die Seite, Royal Corgi hebt das Handlimit …) — die sind keine Wahl. Dazu braucht es einen Haken, den
 * Sah auslösen kann: `onPlay` oder `onSummonEffekt(engine, inst)` (Effekt liegt sonst in einem anderen Haken: Archer of Teocuilatl).
 */
function _hasOnSummonEffect(cd) {
  if (!cd?.name || !hatOnSummonText(cd)) return false;
  const script = loadCardEffect(cd.name);
  return typeof script?.hooks?.onPlay === 'function' || typeof script?.onSummonEffekt === 'function';
}

/**
 * Spielgestalter 22.12.2026: BEIDE gewählten Effekte werden abgewickelt, auch wenn der erste Sah selbst vom Brett nimmt. Die Effekte sind für eine Creature in
 * ihrer Support Zone geschrieben; darum steht Sahs Instanz für die Dauer des Laufs wieder auf ihrem alten Platz (nur die Buchhaltung, der Spielstand der Zone bleibt; kein Ziel, nicht erneut zerstörbar).
 */
async function _aufPlatz(engine, inst, platz, lauf) {
  if (inst.zone === 'support' && engine.cardInstances.includes(inst)) return lauf(false);
  const alt = { zone: inst.zone, heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot, owner: inst.owner, controller: inst.controller, resolved: inst._deathResolved };
  const war = engine.cardInstances.includes(inst);
  Object.assign(inst, platz, { zone: 'support', _deathResolved: true, _schonZerstoert: true });
  if (!war) engine.cardInstances.push(inst);
  try { await lauf(true); }
  finally {
    delete inst._schonZerstoert;
    if (!war) { const i = engine.cardInstances.indexOf(inst); if (i >= 0) engine.cardInstances.splice(i, 1); }
    inst.zone = alt.zone; inst.heroIdx = alt.heroIdx; inst.zoneSlot = alt.zoneSlot; inst.owner = alt.owner; inst.controller = alt.controller;
    if (alt.resolved === undefined) delete inst._deathResolved; else inst._deathResolved = alt.resolved;
  }
}

/**
 * Dauerhafte Teile der übernommenen On-Summon-Effekte (Spielfehler 22.12.2026): Undead Guardian Angel it gains the following effect, Doomed Pirate while this Creature
 * remains on the board" … Skript-Vertrag `einsatzDauerHooks: ['<hook>', …]` an der KOPIERTEN Creature nennt die Haken, die zu ihrem On-Summon-Effekt gehören; Sah ruft sie
 * über `counters._sahDauer` weiter auf. Alles andere der kopierten Creature übernimmt er nicht.
 */
const DAUER_HOOKS = ['onHeroKO', 'onCardLeaveZone', 'onTurnEnd', 'onCreatureDeath', 'beforeCreatureDamageBatch', 'onActionUsed', 'onAnyActionResolved', 'onAdditionalActionUsed', 'onPhaseEnd'];
function _dauer(hook) {
  return async (ctx) => {
    for (const name of [...(ctx.card?.counters?._sahDauer || [])]) {
      const skript = loadCardEffect(name);
      if (skript?.einsatzDauerHooks?.includes(hook)) await skript.hooks[hook](ctx);
    }
  };
}

module.exports = {
  activeIn: ['support'],
  todErsatz: true,   // Undead Guardian Angel (nur mit `_sahDauer`)
  bypassDeadHeroFilterHooks: ['onHeroKO', 'onCardLeaveZone'],
  bypassStatusFilterHooks: ['onCardLeaveZone'],   // Doomed Pirate: Ende der Sperre auch bei stillgelegtem Sah
  bypassNecromancyNegation: true,
  canSummon: canSummonSoulShard,
  ...soulShardLimit(CARD_NAME),   // 1 je Zug ab dem Eintritt
  cpuMeta: { pileFuel: SOUL_SHARD_PILE_FUEL },
  // Sandy Blob gate — Sah's effect only fires when summoned by Necromancy.
  summonEffectActivates: soulShardEffectActivates_FromNecromancy,

  hooks: {
    ...Object.fromEntries(DAUER_HOOKS.map(h => [h, _dauer(h)])),
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      markSoulShardSummoned(gs, pi, CARD_NAME);
      if (!ctx._summonedByNecromancy) return;

      const ps = gs.players[pi];
      if (!ps?.discardPile?.length) return;

      // Build deduped gallery of distinct Creature names from the own
      // discard pile, excluding Sah itself AND Creatures with no
      // `onPlay` hook (nothing to resolve, so they're not eligible).
      const cardDB = engine._getCardDB();
      const counts = {};
      for (const name of ps.discardPile) {
        if (name === CARD_NAME) continue;
        const cd = cardDB[name];
        if (!cd || !isSummonablePileCreature(cd)) continue;
        if (!_hasOnSummonEffect(cd)) continue;
        counts[name] = (counts[name] || 0) + 1;
      }
      const gallery = Object.entries(counts)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([name, count]) => ({ name, source: 'discard', count }));
      // No eligible Creatures → Sah fizzles. (Sah's body stays on the
      // board; only the mimic effect doesn't fire.)
      if (gallery.length === 0) return;

      // Multi-select: up to MAX_PICKS distinct names. The gallery is
      // already deduped by name, so picking 2 entries naturally yields 2
      // different Creatures.
      const pick = await engine.promptGeneric(pi, {
        type: 'cardGalleryMulti',
        cards: gallery,
        title: CARD_NAME,
        description: `Choose up to ${MAX_PICKS} Creatures with different names from your discard pile. Soul Shard Sah resolves each of their on-summon effects as if they were its own.`,
        confirmLabel: '✨ Resolve!',
        cancellable: true,
        alwaysConfirmable: true,
        selectCount: MAX_PICKS,
        minSelect: 0,
        maxTotal: MAX_PICKS,
      });
      if (!pick || pick.cancelled) return;
      // `promptGeneric` returns `selectedCards` as an array of plain
      // string names for `cardGalleryMulti`. The gallery was deduped
      // by name above, so `chosenNames` is already distinct.
      const chosenNames = (pick.selectedCards || []).filter(Boolean);
      if (chosenNames.length === 0) return;

      const inst = ctx.card;
      if (!inst) return;
      inst.counters = inst.counters || {};

      // Effect fully committed (mimic bound, at least one pick) —
      // Sandy Blob marker. Mimicked Creatures' own onPlays may set
      // their own markers; Sah's marker is set here regardless.
      markSoulShardEffectFired(ctx);
      engine.log('soul_shard_sah_mimic', {
        player: ps.username, mimicking: chosenNames,
      });
      engine.sync();

      // Summon-flag context forwarded so each mimicked Creature's own
      // trigger gates ("on summon from discard / by Necromancy") fire.
      const summonExtras = {
        _summonedFromDiscard: !!ctx._summonedFromDiscard,
        _summonedByNecromancy: !!ctx._summonedByNecromancy,
        _necromancyLevel: ctx._necromancyLevel,
        _summonedBySoulShardSah: true,
      };

      const platz = { heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot, owner: inst.owner, controller: inst.controller };

      // Fire each chosen Creature's onPlay sequentially against Sah's
      // instance. Bind the override JUST BEFORE the fire, then leave it
      // in place across the loop — getHook reads it on every dispatch,
      // and we want each iteration to route to that iteration's chosen
      // Creature. After the loop, drop the override entirely; Sah has
      // no persistent hooks of its own.
      try {
        for (const chosenName of chosenNames) {
          inst.counters._effectOverride = chosenName;
          if (loadCardEffect(chosenName)?.einsatzDauerHooks) (inst.counters._sahDauer ||= []).push(chosenName);
          // ★ W16b (A01-pollution-11): Sah BESCHWÖRT die gewählten Shards nicht, er löst nur deren Effekt aus. Das „1 pro Zug"-Stempeln
          // am Anfang ihres `onPlay` (`markSoulShardSummoned(…, CARD_NAME)`) darf die Sperre der echten Karte nicht belegen.
          const _stempel = (ps._soulShardSummonedThisTurn ||= {});
          const _hatteStempel = !!_stempel[chosenName];
          const skript = loadCardEffect(chosenName);
          if (typeof skript?.hooks?.onPlay !== 'function') await skript.onSummonEffekt(engine, pi);
          else await _aufPlatz(engine, inst, platz, (weg) => engine.runHooks('onPlay', {
            _onlyCard: inst, playedCard: inst,
            cardName: chosenName, zone: 'support',
            heroIdx: platz.heroIdx, zoneSlot: platz.zoneSlot,
            ...summonExtras,
            ...(weg ? { _bypassDeadHeroFilter: true } : {}),
          }));
          // Spielgestalter 23.12.2026: Effekt passiert, bleibt an Sah aber folgenlos (Sleeping Beautys Band, Pythias Plan) → Wahl/Animation der Karte, dann sichtbar verpuffen.
          if (skript?.nachgeahmtWirkungslos) await engine.zeigeFizzle(chosenName, { playerIdx: pi, grund: 'sah_ohne_wirkung', log: true });
          if (!_hatteStempel && ps._soulShardSummonedThisTurn) delete ps._soulShardSummonedThisTurn[chosenName];
        }
      } finally {
        delete inst.counters._effectOverride;
      }
    },
  },
};
