// ═══════════════════════════════════════════
//  CARD EFFECT: "Rain of Death"
//  Spell (Destruction Magic Lv3, Normal)
//  Pollution archetype.
//
//  Deletes every non-Starting Ability on the board.
//  Then places 1 Pollution Token into the caster's
//  free Support Zones for every OPPONENT Ability
//  that was removed IN EXCESS OF the number of the
//  caster's own removed Abilities
//  (Tokens = max(0, gegnerisch - eigen entfernt)).
//
//  Spell is unplayable if the excess of removed
//  opponent Abilities is larger than the caster's
//  free Support Zones to place the resulting
//  Pollution Tokens into.
//
//  Schutz (Spielgestalter-Entscheidung 16.11.2026):
//    • Resistance, Anti Magic & Co. nicht: betroffen sind die Abilities, nicht die Heroes (Nr. 131, Spielgestalter 25.12.2026).
//    • Leafagami Snake schützt je Ability („don't remove them and draw a card for each affected Ability instead"): die Ability
//      bleibt liegen, der Kontrolleur der Schlange zieht 1 Karte.
//    • Geschützte Abilities gelten NICHT als „removed" — sie zählen nicht für die Pollution Tokens (nur wirklich entfernte).
//
//  "Starting Ability" definition:
//    • Determined per hero, by COUNT. If the hero
//      normally starts with N copies of ability X,
//      then N copies of X are preserved and any
//      additional copies are removed. Excess copies
//      of a starting ability are NOT shielded.
//    • For Ascended Heroes, the starting abilities
//      come from the BASE form (parsed from the
//      Ascended Hero's effect text — same pattern
//      the puzzle builder uses, e.g. Beato, the
//      Eternal Butterfly inherits Magic Arts ×2
//      from Beato, the Butterfly Witch).
// ═══════════════════════════════════════════

const { placePollutionTokens, tokenPlatzFuer, tokenFizzle } = require('./_pollution-shared');
const { zusatzAbilities } = require('./_starting-abilities-shared');

/** Wem gehören die Abilities dieser Spalte? Fern, the Liberated Fairy angelegt: sie liegen weiter in ihrer leeren Spalte und zählen für Ferns Kontrolleur mit (Spielgestalter 1.1.2027). */
function kontrolleur(engine, seite, heroIdx, hero) {
  if (hero?.name) return engine.heroSideOf(seite, hero);
  if (!hero?._fernVakant) return null;
  const fern = engine.cardInstances.find(c => c.zone === 'support' && c.counters?._fernHeimSeite === seite && c.counters._fernHeimIdx === heroIdx);
  return fern ? fern.controller ?? fern.owner : seite;
}

/** Abilities, die Rain of Death bei `playerIdx` löscht — „your / your opponent's Abilities" zählt nach KONTROLLE (Spielgestalter 23.12.2026): die eines übernommenen Heroes gehören seinem Kontrolleur. */
function collectRemovableAbilities(engine, playerIdx) {
  return engine.gs.players.flatMap((ps, seite) => (ps?.heroes || []).flatMap((hero, hi) =>
    (kontrolleur(engine, seite, hi, hero) === playerIdx ? zusatzAbilities(engine, seite, hi) : [])));
}

/** So viele Pollution Tokens legt Rain of Death jetzt: von der Leafagami Snake geschützte Abilities und die des Erste-Runden-Geschützten werden nicht entfernt. */
function tokenBedarf(engine, pi) {
  const zahl = (von) => collectRemovableAbilities(engine, von).filter(inst => !engine.laubSchlangeFuer?.(inst.owner, inst.heroIdx) && !engine.abilityZoneGeschuetzt(inst)).length;
  const oi = engine.opponentOf(pi);
  return Math.max(0, (engine.ersterZugGeschuetzt(oi, pi) ? 0 : zahl(oi)) - zahl(pi));
}

module.exports = {
  // ★★ v1181 — ENTKOPPELTE ZAUBERBILDER (Al 17.9.): Wird der Zauber
  // NEGIERT, laeuft sein Effekt-Rumpf nie — die Engine spielt dann diese
  // Bilder, damit der abgewehrte Zauber trotzdem zu sehen ist. Im
  // normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: { impact: { type: 'rain_of_death' }, impactMs: 260 },

  placesPollutionTokens: true,

  // Block the cast if the EXCESS of the opponent's lost Abilities over the
  // caster's own lost Abilities is larger than the caster's free Support
  // Zones (Platz fuer die entstehenden Pollution Tokens). Anything
  // else is allowed (including "no removable abilities anywhere" — that just
  // fizzles at runtime, which is a valid outcome for a board-wipe effect).
  spellPlayCondition(gs, pi, engine) {
    if (!engine) return true; // Can't compute without engine; permissive fallback.
    return tokenPlatzFuer(gs, pi, tokenBedarf(engine, pi));
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = ctx.gameState;
      const pi = ctx.cardOwner;
      const oppIdx = engine.opponentOf(pi);

      if (!tokenPlatzFuer(gs, pi, tokenBedarf(engine, pi))) { await tokenFizzle(engine, pi, 'Rain of Death'); return; }   // im Kettenfenster hat sich die Rechnung geändert (Entscheidung 177)

      let myRemovable  = collectRemovableAbilities(engine, pi);
      let oppRemovable = engine.ersterZugGeschuetzt(oppIdx, pi) ? [] : collectRemovableAbilities(engine, oppIdx);   // Erste-Runden-Immunität

      if (myRemovable.length === 0 && oppRemovable.length === 0) {
        engine.log('rain_of_death_fizzle', {
          player: gs.players[pi].username, reason: 'no_non_starting_abilities',
        });
        return;
      }

      // ── Animation on every ability about to be removed, THEN delete ──
      for (const inst of [...myRemovable, ...oppRemovable]) {
        engine._broadcastEvent('play_zone_animation', {
          type: 'rain_of_death', owner: inst.owner,
          heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot,
          ...(inst.zone === 'support' ? {} : { zoneType: 'ability' }),
        });
      }
      await engine._delay(1400);

      // ── Schutz: Leafagami Snake je Ability; Resistance & Co. nicht: die Karte trifft die Abilities, nicht die Heroes (Nr. 131, Spielgestalter 25.12.2026) ──
      {
        const ohneSchlange = async (liste) => {
          const bleibt = [];
          for (const inst of liste) {
            // Snake: die Ability bleibt liegen, der Kontrolleur der Schlange zieht 1 Karte; nicht „removed" → zählt nicht für die Pollution Tokens.
            if (engine.abilityZoneGeschuetzt(inst)) continue;   // Love Shot: „Cards in that Hero's Ability Zones are unaffected by all effects while it is controlled by you"
            if (await engine.abilityEntfernungVerhindert(inst, 'deleted', { source: { name: 'Rain of Death', owner: pi } })) continue;
            bleibt.push(inst);
          }
          return bleibt;
        };
        myRemovable = await ohneSchlange(myRemovable);
        oppRemovable = await ohneSchlange(oppRemovable);
        if (myRemovable.length === 0 && oppRemovable.length === 0) {
          engine.log('rain_of_death_fizzle', { player: gs.players[pi].username, reason: 'protected' });
          engine.sync();
          return;
        }
      }

      // ── Self-cleanup hooks FIRST, then state mutation ──
      // Abilities like Toughness and Fighting use onCardLeaveZone to undo
      // their own granted bonus (max HP / ATK). Two things matter for that
      // to work correctly:
      //   (1) The card must still be in its 'ability' zone when the hook
      //       fires, so the runHooks `isActiveIn` filter accepts it. If we
      //       mutated state first (setting inst.zone = 'deleted'), its own
      //       hook would be skipped and the bonus would stick forever.
      //   (2) We must pass `_onlyCard: inst` so unrelated still-active
      //       copies of the same ability (e.g. another hero's surviving
      //       Toughness) don't misfire on every removal. They all match
      //       the `fromZone === 'ability'` guard and would otherwise each
      //       drop their OWN hero's HP — once per ability removed anywhere
      //       on the board, which is how a hero who didn't lose any
      //       Toughness could crash from 550 to 1.
      for (const inst of [...myRemovable, ...oppRemovable]) {
        await engine.runHooks('onCardLeaveZone', {
          _onlyCard: inst,
          card: inst, fromZone: engine.istWirksameAbility(inst) ? 'ability' : inst.zone,
          fromOwner: inst.owner, fromHeroIdx: inst.heroIdx, fromZoneSlot: inst.zoneSlot,
          _skipReactionCheck: true,
        });
      }

      // Deleted abilities go to the Deleted pile (matches engine convention
      // for "delete" vs "discard").
      const deleteAbility = (inst) => {
        const ps = gs.players[inst.owner];
        if (!ps) return;
        const slotArr = (inst.zone === 'support' ? ps.supportZones : ps.abilityZones)?.[inst.heroIdx]?.[inst.zoneSlot];
        if (Array.isArray(slotArr)) {
          const nameIdx = slotArr.indexOf(inst.name);
          if (nameIdx >= 0) slotArr.splice(nameIdx, 1);
        }
        // W64c: Loeschstapel des permanenten BESITZERS der Ability-Karte (z. B. eine zeitweise angelegte Ability des Gegners), nicht der Brettseite
        const echt = engine.echteKarte(inst);   // Sparrow: die Trank-Kopie wird als Potion gelöscht; Zwei: die geborgte Ability als sie selbst
        engine.legeInStapel(gs.players[echt?.besitzer ?? engine.kartenBesitzerVon(inst)] || ps, 'deleted', echt?.name ?? inst.name);
        inst.zone = 'deleted';
        engine.log('ability_deleted', {
          player: ps.username, ability: inst.name,
          heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot,
          by: 'Rain of Death',
        });
      };
      for (const inst of myRemovable)  deleteAbility(inst);
      for (const inst of oppRemovable) deleteAbility(inst);

      engine.sync();
      await engine._delay(300);

      // ── Pollution Tokens: 1 per OPPONENT ability removed IN EXCESS OF
      // the caster's own removed abilities ──
      // spellPlayCondition guarantees we have enough free zones.
      const excess = oppRemovable.length - myRemovable.length;
      let placed = 0;
      if (excess > 0) {
        const result = await placePollutionTokens(engine, pi, excess, 'Rain of Death', {
          promptCtx: ctx,
        });
        placed = result.placed;
      }

      engine.log('rain_of_death', {
        player: gs.players[pi].username,
        myRemoved: myRemovable.length,
        oppRemoved: oppRemovable.length,
        tokensPlaced: placed,
      });

      engine.sync();
    },
  },
};
