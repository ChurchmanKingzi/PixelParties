// ═══════════════════════════════════════════
//  CARD EFFECT: "Living Illusion"
//  Spell (Summoning Magic Lv1, Normal)
//  Pollution archetype.
//
//  Search your deck for a level-3-or-lower Creature
//  and place it into the user's free Support Zone.
//  Then place Pollution Tokens equal to the Creature's
//  level + 1 into your free Support Zones. You cannot
//  summon Creatures for the rest of the turn afterwards
//  (`ps.summonLocked`, wie bei Create Illusion — gesetzt, sobald
//  die Creature liegt, vor ihrem Einsatz-Effekt; die Engine loest
//  die Sperre zum naechsten Zugbeginn).
//
//  Inherent additional Action: playable from hand in
//  any Main Phase as well as the Action Phase, and
//  never consumes the turn's Action — the engine's
//  `inherentAction: true` handles both the Main-Phase
//  gate and the heroesActedThisTurn skip.
//
//  The summoned Creature gets the shared blue
//  "illusion" tint via `_illusionSummon`, the same
//  counter Create Illusion / Staff of Illusions /
//  Omikron / Xuanwu already set to mark an illusory
//  summon.
//
//  Sacrifice-requiring Creatures (Dragon Pilot, any
//  future tribute summon) are filtered out of the
//  gallery when their cost can't be paid, and — if
//  picked — the sacrifice is prompted BEFORE the
//  creature is placed, via the engine's beforeSummon
//  hook. All handled transparently by
//  `engine.isCreatureSummonable` + summonCreatureWithHooks.
//
//  Angeboten werden nur Creatures, neben denen danach alle Tokens (Level + 1) in
//  freie Zonen passen; ohne eine solche ist die Karte grau (Entscheidung 177,
//  Spielgestalter 26.12.2026).
//
//  "User" = the Hero that cast this spell, so placement
//  is restricted to that specific Hero's free zones.
// ═══════════════════════════════════════════

const { placePollutionTokens, tokenPlatzFuer } = require('./_pollution-shared');
const { hasCardType, isSummonablePileCreature, kreaturZonenZahl } = require('./_hooks');
const { loadCardEffect } = require('./_loader');
const { heldSeite } = require('./_hooks');   // Als Befund 29.9.: Brettseite geliehener Helden

/**
 * Return the free Support Zones belonging to a specific Hero only.
 * (getFreeZones walks all heroes; Living Illusion must restrict to
 * the casting Hero per the card's "user's free Support Zone" wording.)
 *
 * ★ W63a (Al, 22.10.2026: Alices Effekt gilt fuer ALLE Platzierungs-Effekte; „erst die geteilte Zone, DANN die erste leere"): mit `name` kommt die
 * EINE Zonenfrage der Engine (`beschwoerZonenFuer`) — geteilte Zone einer GLEICHNAMIGEN Creature (Alice-Teilung des Wirkers) vorn, dahinter die freien
 * Basiszonen des Helden. Ohne `name` nur die freien Zonen (Vorpruefung ohne Kartenwahl).
 */
function getFreeZonesForHero(gs, playerIdx, heroIdx, engine = null, name = null, physOwner = null) {
  const seite = physOwner ?? heldSeite(gs, playerIdx, heroIdx);   // „the user's free Support Zone": Brettseite des Wirkers (übernommener Hero)
  const ps = gs.players[seite];
  if (!ps) return [];
  const hero = ps.heroes?.[heroIdx];
  if (!hero?.name || hero.hp <= 0) return [];
  if (engine && name) return engine.beschwoerZonenFuer(playerIdx, name, { seite, heroIdx, nurBasis: true, livingHeroesOnly: true });
  const result = [];
  for (let si = 0; si < kreaturZonenZahl(ps.supportZones?.[heroIdx]); si++) {
    const slot = (ps.supportZones?.[heroIdx] || [])[si] || [];
    if (slot.length === 0) {
      result.push({ ...(seite !== playerIdx ? { owner: seite } : {}), heroIdx, slotIdx: si, label: `${hero.name} — Slot ${si + 1}` });
    }
  }
  return result;
}

/**
 * Zonen des Wirkers für `name`, neben denen danach noch alle Tokens (Level + 1) Platz haben (Entscheidung 177, Spielgestalter 26.12.2026): die Creature belegt
 * ihre Zone(n) zuerst, außer sie teilt sich eine (Alice). Eine Mehrzonen-Creature belegt mehrere Zonen des Heroes.
 */
function zonenMitTokenPlatz(engine, gs, pi, heroIdx, name, physOwner = null) {
  const seite = physOwner ?? heldSeite(gs, pi, heroIdx);
  const zonen = getFreeZonesForHero(gs, pi, heroIdx, engine, name, physOwner);
  const tokens = engine.kreaturStufeIn(pi, name, 'deck') + 1;
  const braucht = Math.max(1, Number(loadCardEffect(name)?.multiZone) || 0);
  return zonen.filter(z => {
    if (z.shared) return tokenPlatzFuer(gs, pi, tokens);
    const weitere = zonen.filter(x => x !== z && !x.shared).slice(0, braucht - 1);
    return tokenPlatzFuer(gs, pi, tokens, [z, ...weitere].map(x => ({ owner: x.owner ?? seite, heroIdx: x.heroIdx, slotIdx: x.slotIdx })));
  });
}

/**
 * ★ W63a: Namen der Level-<=3-Kreaturen im Deck, fuer die der Held `heroIdx` eine Zone hat (frei oder, mit Alice-Teilung, geteilt) und die er
 * beschwoeren darf. Quelle der Galerie UND der Spielbarkeit — die Creature steht erst nach der Deck-Wahl fest, aber SIE WIRD GEWAEHLT, also ist
 * der Zauber spielbar, sobald mindestens ein Name eine Zone findet.
 */
function deckKandidaten(engine, gs, pi, heroIdx, physOwner = null) {
  const ps = gs.players[pi];
  const cardDB = engine._getCardDB();
  const out = [];
  const gesehen = new Set();
  for (const name of (ps?.mainDeck || [])) {
    if (gesehen.has(name)) continue;
    gesehen.add(name);
    const cd = cardDB[name];
    if (!cd || !isSummonablePileCreature(cd, name)) continue;
    if (engine.kreaturStufeIn(pi, name, 'deck') > 3) continue;
    if (zonenMitTokenPlatz(engine, gs, pi, heroIdx, name, physOwner).length === 0) continue;
    if (!engine.platzierbar(name, pi, { seite: physOwner ?? heldSeite(gs, pi, heroIdx), heroIdx, quelle: 'deck' })) continue;
    out.push(name);
  }
  return out;
}

module.exports = {
  blockedByPileLock: true,   // Knight of Kings [B]: aus Deck/Ablage kommt nichts → unspielbar statt wirkungslos
  placesPollutionTokens: true,
  // Reaction-equivalent-for-action-economy: no Action cost, playable in
  // both Main Phases (no additional-action provider needed) AND the
  // Action Phase (doesn't advance the phase after resolving).
  inherentAction: true,

  // Per-hero gate — the spell summons a Creature into THIS hero's free
  // Support Zone, so the casting Hero specifically must have at least
  // one free slot. `spellPlayCondition` only knows "any hero has a free
  // zone somewhere"; that's not enough, a player with Hero A full and
  // Hero B empty was previously able to try to cast from Hero A and
  // fizzle mid-resolution. The engine calls this per hero during the
  // eligibility check and re-validates at play-time.
  canPlayWithHero(gs, pi, heroIdx, cardData, engine) {
    if (engine) return deckKandidaten(engine, gs, pi, heroIdx).length > 0;   // Zone für die Creature UND Platz für ihre Tokens (Entscheidung 177)
    const ps = gs.players[heldSeite(gs, pi, heroIdx)];
    const supZones = ps?.supportZones?.[heroIdx] || [];
    for (let z = 0; z < kreaturZonenZahl(supZones); z++) {
      if ((supZones[z] || []).length === 0) return true;
    }
    return false;
  },

  spellPlayCondition(gs, pi, engine) {
    const ps = gs.players[pi];
    if (!ps) return false;
    if (!engine) return (ps.mainDeck || []).length > 0;
    // Mindestens eine Creature (Level ≤ 3) im Deck, die unter einem der eigenen Heroes landen darf und neben der alle ihre Tokens Platz haben (W63a: auch in einer geteilten Zone).
    return engine.heroesControlledBy(pi).some(({ physOwner, heroIdx: hi, hero: h }) => h.hp > 0 && deckKandidaten(engine, gs, pi, hi, physOwner).length > 0);
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = ctx.gameState;
      const pi = ctx.cardOwner;
      const userHeroIdx = ctx.cardHeroIdx; // "the user" = casting Hero
      const ps = gs.players[pi];
      if (!ps || userHeroIdx < 0) return;

      const feld = ctx.cardHeroOwner ?? pi;   // Brettseite des Wirkers (übernommener Hero)
      const hero = gs.players[feld]?.heroes?.[userHeroIdx];
      if (!hero?.name || hero.hp <= 0) {
        gs._spellCancelled = true;
        return;
      }

      const cardDB = engine._getCardDB();

      // ── Check: gibt es (noch) eine Creature, für die der Wirker eine Zone hat und deren Tokens passen? ──
      if (deckKandidaten(engine, gs, pi, userHeroIdx).length === 0) {
        engine.log('living_illusion_fizzle', {
          player: ps.username, hero: hero.name, reason: 'no_eligible_creature',
        });
        await engine.zeigeFizzle('Living Illusion', { playerIdx: pi, grund: 'no_free_zones' });
        return;
      }

      // ── Filter deck to Lv≤3 Creatures, deduplicated with counts. ──
      // Also exclude Creatures whose sacrifice/tribute cost can't be paid
      // right now (Dragon Pilot etc.) — isCreatureSummonable returns true
      // for Creatures with no canSummon script, so this is a no-op for
      // the vast majority of cards and only filters the tribute summons
      // that actually care.
      const deck = ps.mainDeck || [];
      const countMap = {};
      const effLevels = {};
      for (const name of deck) {
        const cd = cardDB[name];
        if (!cd || !isSummonablePileCreature(cd, name)) continue;
        const lvl = engine.kreaturStufeIn(pi, name, 'deck');
        if (lvl > 3) continue;
        if (!engine.platzierbar(name, pi, { seite: feld, heroIdx: userHeroIdx, quelle: 'deck' })) continue;
        if (zonenMitTokenPlatz(engine, gs, pi, userHeroIdx, name).length === 0) continue;   // W63a: Zone je Karte (frei oder geteilt); alle Tokens müssen danach noch passen
        countMap[name] = (countMap[name] || 0) + 1;
        effLevels[name] = lvl;
      }
      const gallery = Object.entries(countMap)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([name, count]) => ({
          name, source: 'deck', count,
          level: effLevels[name] ?? (cardDB[name]?.level || 0),   // stufe-ok: Kreaturen-Galerie (effLevels)
        }));

      if (gallery.length === 0) {
        engine.log('living_illusion_fizzle', {
          player: ps.username, reason: 'no_eligible_creature_in_deck',
        });
        return;
      }

      // ── Pick the creature ──
      const picked = await engine.promptGeneric(pi, {
        type: 'cardGallery',
        cards: gallery,
        title: 'Living Illusion',
        description: 'Search your deck for a level 3 or lower Creature.',
        cancellable: true,
      });
      if (!picked || picked.cancelled) {
        gs._spellCancelled = true;
        return;
      }
      const creatureName = picked.cardName;
      const deckLevel = engine.kreaturStufeIn(pi, creatureName, 'deck');

      // ── Pick which of the user's free slots to place it into ──
      // W63a: Zonen der gewaehlten Karte — geteilte Zone (Alice) zuerst, dahinter die freien.
      const userZonesFuer = zonenMitTokenPlatz(engine, gs, pi, userHeroIdx, creatureName);
      if (userZonesFuer.length === 0) { gs._spellCancelled = true; return; }
      let destZone;
      if (userZonesFuer.length === 1) {
        destZone = userZonesFuer[0];
      } else {
        const zonePick = await ctx.promptZonePick(userZonesFuer, {
          title: 'Living Illusion — Placement',
          description: `Place ${creatureName} into which of ${hero.name}'s free Support Zones?`,
          cancellable: false,
        });
        destZone = (zonePick && userZonesFuer.find(z => z.heroIdx === zonePick.heroIdx && z.slotIdx === zonePick.slotIdx)) || userZonesFuer[0];
      }

      // ── Pflichtkosten der Creature (Tribute …) VOR der Entnahme: Abbruch = nichts verändert, die Karte bleibt im Deck ──
      const kosten = await engine.platzKosten(creatureName, feld, destZone.heroIdx, destZone.slotIdx, pi, 'Living Illusion', { quelle: 'deck' });
      if (!kosten) { gs._spellCancelled = true; return; }

      // ── Remove one copy from the deck and shuffle ──
      if (!(await engine.deckEntnahme(ps, creatureName, { source: 'living-illusion' }))) return;   // v820: Stapel-Schicht

      // Deck-search reveal animation
      engine._broadcastEvent('deck_search_add', { cardName: creatureName, playerIdx: pi });
      engine.log('deck_search', { player: ps.username, card: creatureName, by: 'Living Illusion' });

      // ── Summon the creature (full lifecycle) ──
      const placeResult = await engine.heldPlatziert(feld, destZone.heroIdx, () => engine.summonCreatureWithHooks(
        creatureName, feld, destZone.heroIdx, destZone.slotIdx,
        {
          ...(feld !== pi ? { controller: pi } : {}),
          source: 'Living Illusion', skipReactionCheck: false,
          isPlacement: true, _kostenGezahlt: true,
          _vorHooks: () => { ps.summonLocked = true; },   // „You cannot summon …" gilt, sobald sie liegt: ihr Einsatz-Effekt (Deepsea Bats, Cloudy Slime …) beschwört nichts mehr (wie Old Couple, Entscheidung 201)
          hookExtras: { _summonedBy: 'Living Illusion', ...kosten, ...engine.deckHookExtras() },
        },
      ));
      // Apply the shared blue illusion tint to the summoned creature —
      // same `_illusionSummon` flag Create Illusion / Staff of Illusions
      // / Omikron / Xuanwu's revived creatures already use, so the
      // existing board-card render picks it up automatically.
      if (placeResult?.inst) {
        placeResult.inst.counters._illusionSummon = true;
      }
      engine.shuffleDeck(pi, 'main');
      engine.sync();
      await engine._delay(300);

      // ── Place (level + 1) Pollution Tokens ──
      const gelegt = placeResult?.inst?.zone === 'support' ? placeResult.inst : null;
      const tokenCount = (gelegt ? engine.kreaturLevelJetzt(gelegt) : deckLevel) + 1;   // aktuelles Level der gelegten Creature
      const { placed } = await placePollutionTokens(engine, pi, tokenCount, 'Living Illusion', {
        promptCtx: ctx,
      });

      // Reveal to opponent (symmetry with other deck-search spells)
      const oi = engine.opponentOf(pi);
      await engine.promptGeneric(oi, {
        type: 'deckSearchReveal',
        cardName: creatureName,
        searcherName: ps.username,
        title: 'Living Illusion',
        cancellable: false,
      });

      // „You cannot summon Creatures for the rest of the turn afterwards."
      ps.summonLocked = true;

      engine.log('living_illusion', {
        player: ps.username, creature: creatureName,
        level: tokenCount - 1, tokensPlaced: placed,
      });

      engine.sync();
    },
  },
};
