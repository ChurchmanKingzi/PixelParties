// ═══════════════════════════════════════════
//  CARD EFFECT: "Blood Moon under the Sea"
//  Artifact (Equipment, Cost 6)
//
//  Whenever a Creature is returned from one of
//  the equipped Hero's Support Zones to your
//  hand, deal 50 damage to any target on the
//  board. One trigger per returned Creature
//  (no once-per-turn gate).
//
//  Wiring: listens on `onCardsReturnedToHand`,
//  the same hook Siphem (the Deepsea Demon) uses.
//  Filters:
//    • Hand-return ownership: ctx.ownerIdx must be
//      whoever currently controls the equipped Hero
//      — "your hand" in card text (equipment of a
//      Hero you took control of works for you).
//    • Origin hero: uses ctx.fromHeroIdxs (added
//      to the hook by _deepsea-shared.js) to
//      restrict to creatures that left the
//      equipped Hero's Support Zones specifically.
//    • Card type: only Creatures count (matches
//      the literal text; rules out Artifact-only
//      batch returns from Shu'Chaku).
//
//  The damage prompt is gated `cancellable: true`
//  as a safety net — if every legal target has
//  evaporated mid-resolution (rare), the player
//  can dismiss the prompt without softlock.
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');

const CARD_NAME = 'Blood Moon under the Sea';

module.exports = {
  isEquip: true,
  activeIn: ['support'],

  hooks: {
    onCardsReturnedToHand: async (ctx) => {
      const engine = ctx._engine;
      const selfInst = ctx.card;

      // "to your hand" — only fires when the returned cards land in
      // the Blood Moon controller's hand.
      const seite = engine.physicalSide(selfInst);                      // Brettseite des Traegers
      const ich = engine.kontrolleurVonHeld(seite, selfInst.heroIdx);   // CARD_API: Ausruestung wirkt fuer den, der den Helden kontrolliert
      if (ctx.ownerIdx !== ich) return;

      const returnedInsts = ctx.returnedInsts || [];
      if (returnedInsts.length === 0) return;
      const fromHeroIdxs = ctx.fromHeroIdxs || [];
      // Styx 28.9.: Rueckgaben von Plaetzen der Gegenspalte (geliehene
      // Helden) tragen `fromOwners` — nur die Spalte des Traegers zaehlt
      // (Brettseite, nicht Besitzer: er kann ein uebernommener Held sein).
      const fromOwners = ctx.fromOwners || [];

      const cardDB = engine._getCardDB();

      // Count matching returns: a Creature whose origin hero equals
      // this Blood Moon's equipped hero. Fallback to inst.heroIdx
      // covers any caller that doesn't pass fromHeroIdxs (legacy /
      // future paths where inst coords are still intact at fire time).
      let matches = 0;
      for (let i = 0; i < returnedInsts.length; i++) {
        const inst = returnedInsts[i];
        if (!inst) continue;
        const fromHi = (fromHeroIdxs[i] !== undefined && fromHeroIdxs[i] >= 0)
          ? fromHeroIdxs[i]
          : inst.heroIdx;
        if (fromHi !== selfInst.heroIdx) continue;
        if ((fromOwners[i] ?? ctx.ownerIdx) !== seite) continue;
        const cd = inst.counters?._cardDataOverride || cardDB[inst.name]; // token-override-aware (Biomancy Token — Als AoE-Report)
        if (!cd || !hasCardType(cd, 'Creature')) continue;
        matches++;
      }
      if (matches === 0) return;

      // One damage prompt per matching return — sequential, so the
      // player can pick different targets across a multi-return batch.
      // Auftritt links am Feld (Als Regel 21.8.: beim Ausloesen). VOR
      // der Schleife, damit mehrere Treffer aus EINEM Ausloeser die
      // Karte nur einmal zeigen.
      await engine.announceHookActivation(CARD_NAME, ich);

      for (let m = 0; m < matches; m++) {
        const target = await ctx.promptDamageTarget({
          side: 'any', types: ['hero', 'creature'],
          damageType: 'artifact',
          baseDamage: 50,
          title: CARD_NAME,
          description: 'Deal 50 damage to a target.',
          confirmLabel: '🌑 50 Damage!',
          confirmClass: 'btn-danger',
          cancellable: false,   // pflichtwahl: „deal 50 damage to any target on the board" (kein „may")
        });
        if (!target) continue;

        engine._broadcastEvent('play_zone_animation', {
          type: 'blood_moon_pulse',
          owner: seite, heroIdx: selfInst.heroIdx, zoneSlot: selfInst.zoneSlot,
        });
        engine._broadcastEvent('play_zone_animation', {
          type: 'orbital_laser_red', owner: target.owner,
          heroIdx: target.heroIdx,
          zoneSlot: target.type === 'hero' ? -1 : target.slotIdx,
        });
        await engine._delay(900);

        const quelle = { name: CARD_NAME, owner: ich, controller: ich, heroIdx: -1 };   // Artifact-Schaden „im luftleeren Raum" wie Book of Doom, nicht der Schaden des Trägers (Spielgestalter 25.12.2026, Nr. 112)
        if (target.type === 'hero') {
          const tHero = engine.gs.players[target.owner]?.heroes?.[target.heroIdx];
          if (tHero?.name && tHero.hp > 0) {
            await engine.actionDealDamage(quelle, tHero, 50, 'artifact');
          }
        } else if (target.cardInstance) {
          await engine.actionDealCreatureDamage(
            quelle, target.cardInstance, 50, 'artifact',
            { sourceOwner: ich, canBeNegated: true },
          );
        }
        engine.log('blood_moon_damage', {
          source: CARD_NAME, target: target.cardName, damage: 50,
        });
      }
      engine.sync();
    },
  },
};
