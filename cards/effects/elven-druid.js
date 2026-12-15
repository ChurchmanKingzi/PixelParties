// ═══════════════════════════════════════════
//  CARD EFFECT: "Elven Druid"
//  Creature (Summoning Magic Lv2) — 50 HP
//
//  HOPT creature effect — once per turn, choose an
//  Elven Creature from your deck (except Elven Druid)
//  and summon it as an additional Action with the
//  corresponding Hero (i.e. the Hero Druid is attached
//  to).
//
//  Excludes Elven Rider by name: Rider's own text
//  forbids being summoned by anything except its own
//  effect. Druid is not Rider's own effect, so Rider
//  is filtered out of the gallery.
//
//  "Additional Action" here is purely flavour/mechanic
//  distinction: creature effects never cost an action
//  in the first place, so the tutored summon is
//  implemented as a direct `summonCreatureWithHooks`
//  call inside Druid's HOPT — no additional-action
//  slot registration is needed.
// ═══════════════════════════════════════════

const { isElvenCreature } = require('./_elven-shared');

const CARD_NAME   = 'Elven Druid';
const EXCLUDE_SET = new Set(['Elven Druid', 'Elven Rider']);

/**
 * Can Druid's host Hero legally summon `cardData` right now? Mirrors the
 * relevant Creature gates from `getHeroPlayableCards`:
 *   - Hero exists, is alive, not frozen / stunned
 *   - Player is not summon-locked
 *   - Hero meets the spell-school / level requirement (respects the Elven
 *     Forager level reduction — `heroMeetsLevelReq` walks it generically)
 * Combo-lock / action-limit / bonus-actions don't apply — Druid's effect
 * is a creature effect, not a hero action, so it doesn't consume the
 * hero's turn economy. The card text explicitly preserves the school /
 * level requirement ("additional Action", not "ignore level").
 */
function heroCanHostDruidTutor(engine, pi, heroIdx, cardData, feld = pi) {
  // Styx 28.9.: Wirt steht auf der Brettseite (`feld`), Sperren/Hand von `pi`.
  const ps = engine.gs.players[pi];
  const hero = engine.gs.players[feld]?.heroes?.[heroIdx];
  if (!hero?.name) return false;
  if (hero.hp <= 0) return false;
  if (!require('./_summon-eligibility').heroAgiert(hero, engine, pi)) return false;   // W20c (Al 20.10.): nur der aktuelle Kontrolleur beschwoert mit dem Helden   // Welle 11 (Al, R5): „summon" erfordert einen aktionsfähigen Beschwörer (nicht Frozen/Stunned/Webbed/Bound/Negated) — `heroAgiert`.
  if (ps?.summonLocked) return false;
  return feld === pi
    ? engine.heroMeetsLevelReq(pi, heroIdx, cardData)
    : engine.heroMeetsLevelReq(feld, heroIdx, cardData, { levelSourcePi: pi });
}

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'druid_leaf_storm' }, impactMs: 260,
  },

  activeIn: ['support'],

  creatureEffect: true,

  /**
   * Only offer the effect if there's at least one summonable target in
   * the deck AND Druid's host Hero can actually host the summon right
   * now. If the Hero is dead / frozen / stunned / lacks Summoning Magic
   * for every Elven in the deck, the button stays disabled — no
   * activation, no HOPT burn.
   */
  canActivateCreatureEffect(ctx) {
    const engine = ctx._engine;
    const ps     = engine.gs.players[ctx.cardOwner];
    if (!ps) return false;
    const feld   = ctx.cardHeroOwner ?? ctx.cardOwner;   // Styx 28.9.: Spalte der Kreatur

    // Must have at least one support slot free on Druid's hero —
    // otherwise the summon cannot land.
    const heroIdx = ctx.cardHeroIdx;
    // W63a (Al, 22.10.2026: Alices Effekt gilt fuer ALLE Beschwoerungs-Effekte; „erst die geteilte Zone, DANN die erste leere"): freie Zone ODER — mit Alice-Teilung —
    // die Zone einer GLEICHNAMIGEN Elven-Creature (`engine.ersteBeschwoerZone`, je Karte).
    const zoneFuer = (n) => engine.ersteBeschwoerZone(ctx.cardOwner, n, { seite: feld, heroIdx, nurBasis: true, namedHeroesOnly: true });

    const cardDB = engine._getCardDB();
    for (const name of (ps.mainDeck || [])) {
      if (EXCLUDE_SET.has(name)) continue;
      const cd = cardDB[name];
      if (!isElvenCreature(cd)) continue;
      if (!heroCanHostDruidTutor(engine, ctx.cardOwner, heroIdx, cd, feld)) continue;
      if (!zoneFuer(name)) continue;
      return true;
    }
    return false;
  },

  async onCreatureEffect(ctx) {
    const engine  = ctx._engine;
    const gs      = engine.gs;
    const pi      = ctx.cardOwner;
    const heroIdx = ctx.cardHeroIdx;
    const ps      = gs.players[pi];
    if (!ps) return false;
    const feld    = ctx.cardHeroOwner ?? pi;   // Styx 28.9.: Spalte der Kreatur (Brettseite)

    const cardDB = engine._getCardDB();

    // ── Build gallery of deck Elven Creatures (excl. Druid & Rider) ──
    // Gallery is filtered to creatures Druid's host Hero can actually
    // summon right now — same gate as `canActivateCreatureEffect`, so a
    // partially-blocked Hero (e.g. has Summoning Magic Lv1 but not Lv2)
    // still sees only the subset it can legally host.
    const counts = {};
    for (const name of (ps.mainDeck || [])) {
      if (EXCLUDE_SET.has(name)) continue;
      const cd = cardDB[name];
      if (!isElvenCreature(cd)) continue;
      if (!heroCanHostDruidTutor(engine, pi, heroIdx, cd, feld)) continue;
      if (!engine.ersteBeschwoerZone(pi, name, { seite: feld, heroIdx, nurBasis: true, namedHeroesOnly: true })) continue;   // W63a: frei oder (Alice) geteilt
      counts[name] = (counts[name] || 0) + 1;
    }
    const gallery = Object.entries(counts)
      .map(([name, count]) => ({ name, source: 'deck', count, level: engine.aktuelleStufe(cardDB[name], pi, { pileSide: 'deck' }) }))   // Stufen-Regel: aktuelle Stufe im Deck
      .sort((a, b) => (a.level - b.level) || a.name.localeCompare(b.name));   // stufe-ok: Galerieeintrag (Stufe schon aktuell)
    if (gallery.length === 0) return false;

    // ── Prompt ──
    const picked = await engine.promptGeneric(pi, {
      type: 'cardGallery',
      cards: gallery,
      title: CARD_NAME,
      description: 'Choose an Elven Creature from your deck to summon.',
      cancellable: true,
    });
    if (!picked || picked.cancelled || !picked.cardName) return false;

    const chosenName = picked.cardName;

    // ── Remove from deck, shuffle ──
    const _taken_idx = await engine.deckEntnahme(ps,  chosenName, { source: CARD_NAME, shuffle: true });   // v820: Stapel-Schicht
    if (!_taken_idx) return false; // Deck changed between prompt and confirm; fizzle

    // Reveal to opponent via the standard deck-search gallery
    engine._broadcastEvent('deck_search_add', { cardName: chosenName, playerIdx: pi });

    // ── Verify a support slot is still free on Druid's hero ──
    const freeSlot = engine.ersteBeschwoerZone(pi, chosenName, { seite: feld, heroIdx, nurBasis: true, namedHeroesOnly: true })?.slotIdx ?? -1;   // W63a: geteilte Zone (Alice) zuerst, dann die erste freie
    if (freeSlot < 0) {
      // Hero's support zone filled up between the pre-check and now
      // (highly unlikely mid-HOPT, but safest to handle). Return the
      // card to deck and fizzle.
      engine.returnToPile(ps, 'deck', chosenName);
      engine.shuffleDeck(pi, 'main');
      engine.log('elven_druid_fizzle', { player: ps.username, reason: 'no_free_slot' });
      return false;
    }

    // ── Summon with full hook lifecycle (onPlay, onCardEnterZone) ──
    // Routes through safePlaceInSupport → _trackCard. The engine's
    // existing mechanics (summoning sickness via turnPlayed, guardian
    // immunity, etc.) all apply.
    const summonRes = await engine.summonCreatureWithHooks(
      chosenName, feld, heroIdx, freeSlot,
      {
        ...(feld !== pi ? { controller: pi } : {}),   // Styx 28.9.: seitenfremd, gehoert mir
        source: CARD_NAME,
        hookExtras: { _summonedBy: CARD_NAME, ...engine.deckHookExtras() },
      }
    );
    if (!summonRes) {
      // beforeSummon refused (unlikely for an Elven) — put card back
      // and fizzle so the player doesn't lose the deck copy.
      engine.returnToPile(ps, 'deck', chosenName);
      engine.shuffleDeck(pi, 'main');
      engine.log('elven_druid_fizzle', { player: ps.username, reason: 'beforeSummon_refused' });
      return false;
    }

    // Nature-magic summon flourish on the destination slot. `druid_leaf_
    // storm` is a Druid-specific animation: ~36 leafy emoji spawn at the
    // centre and fan outwards in all directions, spinning as they blow
    // past the slot — "storm-of-leaves" feel distinct from biomancy_vines
    // (which pulls inward). Carries the `elem_biomancy` SFX mapping.
    engine._broadcastEvent('play_zone_animation', {
      type: 'druid_leaf_storm',
      owner: feld,
      heroIdx,
      zoneSlot: freeSlot,
    });

    engine.log('elven_druid_tutor', {
      player: ps.username, summoned: chosenName, heroIdx,
    });

    // ── Opponent-side deck-search reveal modal ──
    const oi = engine.opponentOf(pi);
    await engine.promptGeneric(oi, {
      type: 'deckSearchReveal',
      cardName: chosenName,
      searcherName: ps.username,
      title: CARD_NAME,
      cancellable: false,
    });

    engine.sync();
    return true;
  },
};
