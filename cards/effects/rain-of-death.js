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
//    • Resistance fängt den Effekt JE HELD ab (der Effekt wirkt auf den Helden): ein Held mit Resistance behält alle Abilities,
//      die übrigen Helden verlieren ihre wie gehabt. Je Held EINMAL gefragt (`heroNonDamageEffectBlocked`, 'ability_discard'),
//      nicht je Ability — eine Ladung = ein Effekt. Auch eigene Helden des Wirkers.
//    • Leafagami Snake schützt je Ability („don't remove them and draw a card for each affected Ability instead"): die Ability
//      bleibt liegen, der Kontrolleur der Schlange zieht 1 Karte. Reihenfolge: erst Resistance (Held), dann Snake (Ability).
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

const { placePollutionTokens, countFreeZones } = require('./_pollution-shared');
const { opponentOfGs } = require('./_opp');

/**
 * For a hero object, return the card data that holds its "starting abilities".
 * For normal Heroes, that's just the hero's own card. For Ascended Heroes,
 * we parse the effect text ("on top of an 'X'" / "Ascend from 'X'") to find
 * the base form and return ITS card data — matching the puzzle builder's
 * ascensionMap logic so the two never disagree.
 */
function getBaseCardData(hero, cardDB) {
  if (!hero?.name) return null;
  const cd = cardDB[hero.name];
  if (!cd) return null;
  if (cd.cardType !== 'Ascended Hero') return cd;

  const m = (cd.effect || '').match(/(?:on top of an? |Ascend from )"([^"]+)"/);
  if (!m) return cd; // No parseable base reference — fall back to the ascended form.
  const baseName = m[1];

  // Waflav variants reference just "Waflav" — resolve to whichever Waflav
  // Hero is in the card DB (matches puzzle builder's handling).
  if (baseName === 'Waflav') {
    for (const n of Object.keys(cardDB)) {
      if (cardDB[n]?.cardType === 'Hero' && n.startsWith('Waflav')) return cardDB[n];
    }
    return cd;
  }
  return cardDB[baseName] || cd;
}

/**
 * Build a map of `{ abilityName: startingCount }` for a hero, based on the
 * base form's startingAbility1 / startingAbility2 fields. Duplicates stack.
 */
function getStartingCounts(hero, cardDB) {
  const base = getBaseCardData(hero, cardDB);
  const counts = {};
  if (base?.startingAbility1) counts[base.startingAbility1] = (counts[base.startingAbility1] || 0) + 1;
  if (base?.startingAbility2) counts[base.startingAbility2] = (counts[base.startingAbility2] || 0) + 1;
  return counts;
}

/**
 * Collect the ability instances a player controls that Rain of Death will
 * remove. For each hero, the first N copies of each starting ability
 * (where N = startingCount) are preserved — in instance-creation order,
 * so the originally-placed copies are the ones that survive — and every
 * instance beyond that threshold is marked for deletion.
 */
function collectRemovableAbilities(engine, playerIdx) {
  const cardDB = engine._getCardDB();
  const result = [];
  // „your / your opponent's Abilities" zählt nach KONTROLLE (Spielgestalter 23.12.2026): die Abilities eines übernommenen Heroes gehören seinem Kontrolleur.
  for (const [seite, hi, hero] of engine.gs.players.flatMap((ps, s) => (ps?.heroes || []).map((h, i) => [s, i, h]))) {
    if (!hero?.name || engine.heroSideOf(seite, hero) !== playerIdx) continue;

    const startingCounts = getStartingCounts(hero, cardDB);
    const preservedSoFar = {};

    // Iterate ability instances in creation order (engine.cardInstances is
    // push-ordered), which is effectively oldest-first — preserving the
    // abilities the hero actually started with, removing later stacks.
    for (const inst of engine.cardInstances) {
      if (inst.owner !== seite) continue;
      if (!engine.zaehltAlsAbility(inst)) continue;   // samt Cloak of Edge („treated as an Ability")
        // 24.10.: echte Ability Zone ODER Support Zone (Xal)
      if (inst.heroIdx !== hi) continue;

      const limit = startingCounts[inst.name] || 0;
      const already = preservedSoFar[inst.name] || 0;
      if (already < limit) {
        preservedSoFar[inst.name] = already + 1;
      } else {
        result.push(inst);
      }
    }
  }
  return result;
}

/**
 * Würde Resistance (bzw. die Spell-Immunität des Black-Thorn Dragon) den Helden JETZT vor Rain of Death schützen? Nur LESEN (verbraucht keine Ladung) — für `spellPlayCondition`:
 * geschützte Abilities werden nicht entfernt, brauchen also keine Pollution Tokens. Gespiegelt vom Resistance-Skript (Stufe = Stapelhöhe, Ladungen je Held und Zug in `gs._resistanceBlocks`);
 * beim Wirken entscheidet `engine.heroNonDamageEffectBlocked` verbindlich.
 */
function heldGeschuetztVorab(engine, seite, heroIdx) {
  const gs = engine.gs;
  const hero = gs.players[seite]?.heroes?.[heroIdx];
  if (!hero?.name || !(hero.hp > 0)) return false;
  if (engine.heroHasSpellImmunity?.(seite, heroIdx)) return true;
  if (engine._isHeroAbilityPassiveSilenced?.(seite, heroIdx)) return false;
  const eintrag = engine.abilityStapelEintrag?.(seite, heroIdx, 'Resistance');
  const stufe = eintrag ? eintrag.namen.length : 0;
  if (stufe === 0) return false;
  const benutzt = gs._resistanceBlocks?.[`${seite}:${heroIdx}`] || 0;
  return benutzt < (stufe >= 3 ? Infinity : stufe);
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
    const oppIdx = opponentOfGs(gs, pi);
    // Von der Leafagami Snake oder der Resistance des Helden geschützte Abilities werden nicht entfernt und brauchen keine Pollution Tokens (Stand jetzt; beim Wirken entscheiden die Engine-Prüfer).
    const entfernbar = (inst) => !engine.laubSchlangeFuer?.(inst.owner, inst.heroIdx) && !heldGeschuetztVorab(engine, inst.owner, inst.heroIdx);
    const oppRemovable = collectRemovableAbilities(engine, oppIdx).filter(entfernbar);
    const excess = oppRemovable.length - collectRemovableAbilities(engine, pi).filter(entfernbar).length;
    if (excess <= 0) return true;
    return excess <= countFreeZones(gs, pi);
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = ctx.gameState;
      const pi = ctx.cardOwner;
      const oppIdx = engine.opponentOf(pi);

      let myRemovable  = collectRemovableAbilities(engine, pi);
      let oppRemovable = collectRemovableAbilities(engine, oppIdx);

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

      // ── Schutz: Resistance je Held, danach Leafagami Snake je Ability (Spielgestalter-Entscheidung 16.11.2026, siehe Kopf) ──
      {
        const verschont = new Set();
        const gefragt = new Set();
        for (const inst of [...myRemovable, ...oppRemovable]) {
          const key = `${inst.owner}-${inst.heroIdx}`;
          if (gefragt.has(key)) continue;
          gefragt.add(key);
          if (await engine.heroNonDamageEffectBlocked(inst.owner, inst.heroIdx, 'ability_discard', { sourceOwner: pi, source: 'Rain of Death' })) verschont.add(key);
        }
        const nichtVerschont = (inst) => !verschont.has(`${inst.owner}-${inst.heroIdx}`);
        myRemovable = myRemovable.filter(nichtVerschont);
        oppRemovable = oppRemovable.filter(nichtVerschont);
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
        const loeschPs = gs.players[engine.kartenBesitzerVon(inst)] || ps;
        engine.legeInStapel(loeschPs, 'deleted', inst._sparrowTrank || inst.name);   // Sparrow: die Trank-Kopie wird als Potion gelöscht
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
