// ═══════════════════════════════════════════
//  CARD EFFECT: "Divine Gift of Forgetting"
//  Spell (Decay Magic Lv3, Normal)
//
//  Once per game (shared "Divine Gift" key).
//  Inherent additional Action.
//  Your opponent shuffles all Abilities attached to
//  Heroes they control back into their deck, except
//  Starting Abilities.
//
//  "Starting Ability" — by-count semantics, mirrors
//  Rain of Death:
//    • Per hero, count comes from the hero card's
//      INTRINSIC `startingAbility1/2` fields in
//      cards.json — NOT from `hero.ability1/2`,
//      which carries the deck-builder's chosen
//      abilities and may differ from the printed
//      starting set.
//    • If a hero starts with N copies of ability X,
//      then N copies of X are preserved (oldest-
//      first by instance creation order). Excess
//      copies are not shielded.
//    • Ascended Heroes inherit their base form's
//      starting abilities (parsed from the effect
//      text — same ascensionMap convention used
//      by Rain of Death and the puzzle builder).
//
//  Animation: each removed ability flies from its
//  ability slot to the opponent's deck via the
//  standard `play_pile_transfer` envelope before
//  state mutation, then `onCardLeaveZone` fires so
//  self-cleanup hooks (Toughness HP, Fighting ATK,
//  Friendship gold, etc.) run with the card still
//  parked in its 'ability' zone.
// ═══════════════════════════════════════════

const { zusatzAbilities } = require('./_starting-abilities-shared');

/**
 * Abilities, die `playerIdx` zurückmischt: „Heroes THEY CONTROL" — Kontrolle statt Spalte (W16g, S01-23); die Instanzen liegen in der Spalte des Heroes (`physOwner`).
 * Der Gegner des Wirkers mischt selbst („Your opponent shuffles …"): kontrolliert der Wirker Hatusbal, darf er nichts ins EIGENE Deck zurückmischen.
 */
function collectRemovableAbilities(engine, playerIdx) {
  const eigenesGesperrt = engine.shuffleBackIntoOwnDeckBlocked(playerIdx);
  return engine.heroesControlledBy(playerIdx)
    .flatMap(({ physOwner, heroIdx, hero }) => (hero?.name ? zusatzAbilities(engine, physOwner, heroIdx) : []))
    .filter(inst => !(eigenesGesperrt && engine.kartenBesitzerVon(inst) === playerIdx));
}

module.exports = {
  // ★ Welle 12 (B-06, Al: „Eine Karte, deren Effekt komplett nutzlos wäre, ist nicht spielbar."): trifft NUR den Gegner — gegen den durch die
  // Erste-Runden-Immunität geschützten Spieler unspielbar (Karte bleibt auf der Hand, keine Aktion/Kosten; `engine.ersterZugGeschuetzt`).
  blockedByFirstTurnProtection: true,
  // ★★ v1181 — ENTKOPPELTE ZAUBERBILDER (Al 17.9.): Wird der Zauber
  // NEGIERT, laeuft sein Effekt-Rumpf nie — die Engine spielt dann diese
  // Bilder, damit der abgewehrte Zauber trotzdem zu sehen ist. Im
  // normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: { impact: { type: 'forgetting_question_mark' }, impactMs: 260 },

  // KEIN `inherentAction` (Als Befund 12.9.): der Kartentext nennt keine
  // Zusatzaktion, also kostet der Spell die Aktion des Zuges wie jeder
  // andere (Regelwerk: Attacks/Spells/Creatures kosten die eine Aktion).
  // Stand hier faelschlich auf `true` — vermutlich aus der
  // Divine-Gift-Familie uebernommen, wo die meisten Karten die
  // Zusatzaktion tatsaechlich im Text nennen.
  oncePerGame: true,
  oncePerGameKey: 'divineGift',

  // Nichts zurückzumischen (nur Starting Abilities, eigener Hatusbal …): die Karte wäre wirkungslos und bleibt auf der Hand.
  spellPlayCondition(gs, pi, engine) {
    if (!engine) return true;
    return collectRemovableAbilities(engine, engine.opponentOf(pi)).length > 0;
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = ctx.gameState;
      const pi = ctx.cardOwner;
      const oi = engine.opponentOf(pi);
      const oppPs = gs.players[oi];
      if (!oppPs) return;

      if (engine.ersterZugGeschuetzt(oi, pi)) { engine.log('divine_gift_forgetting_fizzle', { player: gs.players[pi].username, reason: 'turn-1 protection' }); return; }   // Erste-Runden-Immunität: gespielt und verpufft
      const removable = collectRemovableAbilities(engine, oi);
      if (removable.length === 0) {
        engine.log('divine_gift_forgetting_fizzle', {
          player: gs.players[pi].username, reason: 'no_non_starting_abilities',
        });
        return;
      }

      // Randomize order — sells the "scattered, confused forgetting"
      // read better than a deterministic walk. Fisher-Yates shuffle.
      let order = removable.slice();
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }

      // Question-mark burst on every hero that loses ≥ 1 ability.
      // Fire ONCE per affected hero up front — they layer over the
      // sequential ability-flight animations and create a "the heroes
      // are forgetting" tableau across the affected board side. Dedup
      // by heroIdx since multiple removals on one hero only need one
      // mark burst.
      const affectedHeroes = new Set(order.map(inst => `${inst.owner}-${inst.heroIdx}`));
      for (const key of affectedHeroes) {
        const [ow, hi] = key.split('-').map(Number);
        engine._broadcastEvent('play_zone_animation', {
          type: 'forgetting_question_mark',
          owner: ow, heroIdx: hi, zoneSlot: -1,
        });
      }

      // Resistance & Co. fragt hier niemand: die Karte trifft die Abilities, nicht die Heroes, die sie tragen (Nr. 131, Spielgestalter 25.12.2026, ersetzt 16.11.). Leafagami Snake schützt
      // weiter je Ability (Schleife unten).

      // ── Flight animation: each removed ability flies one-by-one
      // from its slot into the opponent's deck. Short staggered delay
      // between launches so they read as a sequence rather than a wall
      // of cards departing at once.
      //
      // The client's pile-transfer handler captures the source slot's
      // bounding rect SYNCHRONOUSLY at the moment of the broadcast and
      // then animates an overlay copy independently — meaning state
      // CAN (and should) mutate immediately, before the flight lands.
      // If we waited for the flight to finish first, the source slot
      // would keep rendering the card for the full flight duration
      // and then snap empty — the "pops away after a second or two"
      // visual the user reported. Tengu Windstorm's flow is the
      // correct reference here. ──
      const STAGGER_MS = 220;       // gap between successive launches
      const FLIGHT_MS  = 1100;      // standard pile-transfer flight runtime
      let bewegt = 0;               // wirklich ins Deck gemischte Abilities (die von der Leafagami Snake gehaltenen zählen nicht)
      let insEigene = 0;            // davon ins eigene Deck des Mischenden (Hatusbals Bonus)
      let letzteGehalten = false;
      for (let i = 0; i < order.length; i++) {
        const inst = order[i];
        // Leafagami Snake („When Abilities would be removed from Heroes you control, don't remove them and draw a card for each affected Ability instead"):
        // die Ability bleibt liegen, der Kontrolleur der Schlange zieht je Ability 1 Karte (Ability Zone ODER Support Zone), kein Flug.
        if (await engine.abilityEntfernungVerhindert(inst, 'deck', { source: { name: 'Divine Gift of Forgetting', owner: pi } })) {
          letzteGehalten = true;
          continue;
        }
        letzteGehalten = false;
        bewegt++;
        if (!inst._sparrowTrank && engine.kartenBesitzerVon(inst) === oi) insEigene++;
        // Sparrow: eine Trank-Kopie wird gelöscht (als Potion), nicht ins Deck gemischt.
        if (inst._sparrowTrank || inst.counters?.zweiLeihe) { await engine.sparrowKopieLoeschen(inst, { ziel: 'deck', source: 'Divine Gift of Forgetting', sourceOwner: pi }); continue; }
        engine._broadcastEvent('play_pile_transfer', {
          owner: inst.owner,
          cardName: inst.name,
          from: inst.zone === 'support' ? 'support' : 'ability',
          to: 'deck',
          fromHeroIdx: inst.heroIdx,
          fromSlotIdx: inst.zoneSlot,
        });

        // Self-cleanup hook (Toughness HP, Fighting ATK, etc.) BEFORE
        // state mutation — `_onlyCard` scopes the hook to this inst so
        // unrelated same-name copies on the board don't misfire.
        await engine.runHooks('onCardLeaveZone', {
          _onlyCard: inst,
          card: inst, leavingCard: inst,
          fromZone: engine.istWirksameAbility(inst) ? 'ability' : inst.zone,
          fromOwner: inst.owner,
          fromHeroIdx: inst.heroIdx,
          fromZoneSlot: inst.zoneSlot,
          toZone: 'deck',
          _skipReactionCheck: true,
        });

        // Splice from ability zone, push name to mainDeck, untrack —
        // immediately, so the slot empties as the flight begins.
        const slotArr = (inst.zone === 'support' ? gs.players[inst.owner]?.supportZones : gs.players[inst.owner]?.abilityZones)?.[inst.heroIdx]?.[inst.zoneSlot];
        if (Array.isArray(slotArr)) engine.zoneEntnehmen(inst.owner, inst.heroIdx, inst.zoneSlot, inst.name, { art: inst.zone === 'support' ? 'support' : 'ability' });
        engine.legeInStapel(engine.gs.players[engine.kartenBesitzerVon(inst)] || oppPs, 'deck', inst.name, { still: true });   // W3 (Al 14.10.2026): Deck des permanenten Besitzers
        engine._untrackCard(inst.id);
        engine.log('ability_returned_to_deck', {
          player: oppPs.username, ability: inst.name,
          heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot,
          by: 'Divine Gift of Forgetting',
        });
        engine.sync();

        // Hold for the next launch — or the full flight runtime on
        // the last ability so the final card finishes landing before
        // the next phase advances and the deck-shuffle log fires.
        const wait = (i === order.length - 1) ? FLIGHT_MS : STAGGER_MS;
        await engine._delay(wait);
      }

      // Zuletzt gehaltene Kopie: der Flug der letzten bewegten Karte hat seine volle Laufzeit noch nicht abgewartet.
      if (letzteGehalten && bewegt > 0) await engine._delay(FLIGHT_MS);

      if (bewegt > 0) engine.shuffleDeck(oi);

      engine.log('divine_gift_forgetting', {
        player: gs.players[pi].username,
        opponent: oppPs.username,
        shuffled: bewegt,
        heroesAffected: affectedHeroes.size,
      });
      engine.sync();
      await engine.noteShuffledBack(oi, insEigene, 'Divine Gift of Forgetting');
    },
  },
};
