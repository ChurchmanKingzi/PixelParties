// ═══════════════════════════════════════════
//  CARD EFFECT: "Rebelliokai Terror Tengu"
//  Creature (Summoning Magic Lv1) — 50 HP
//  Archetype: Rebelliokai. BANNED.
//
//  Self-deletes when sent to discard from
//  outside hand or board.
//
//  When you summon this Creature, you may
//  immediately summon up to 3 "Rebelliokai"
//  Creatures with different names from your
//  discard pile as additional Actions. Then
//  immediately end your turn.
//
//  Wiring:
//    • onPlay self-detect — only fires for
//      THIS Tengu's own summon. Other tracked
//      copies of Tengu (in hand / discard) don't
//      re-trigger off the same event.
//    • Multi-pick gallery (`cardGalleryMulti`)
//      filtered to differently-named Rebelliokai
//      Creatures in own discard pile, capped at
//      min(3, available).
//    • Each picked name is spliced from the
//      discard pile and routed through
//      `summonCreatureWithHooks` so onPlay /
//      onCardEnterZone fire for the chained
//      summons (their own ETB triggers chain
//      cleanly off Tengu's effect).
//    • After all summons resolve (or the player
//      cancels the gallery), advance to End
//      Phase via `engine.advanceToPhase(pi,
//      PHASES.END)` — the turn ends regardless
//      of whether any chain-summon actually
//      landed (the rule's "Immediately end your
//      turn afterwards" reads as unconditional).
//
//  Als Ruling (Al 26.10.): „Nicht korrekt, auch bei 0
//  endet der Zug" — „end your turn" hängt NICHT an
//  der Anzahl der beschworenen Karten: wählt der
//  Spieler 0 Karten (oder bricht die Galerie ab,
//  oder keine Karte ist beschwörbar, oder nichts
//  landet), endet der Zug trotzdem. Er endet immer,
//  sobald der Effekt der Tengu ausgelöst wurde
//  (nicht negiert).
// ═══════════════════════════════════════════

const {
  isRebelliokaiCreature,
  getDifferentRebelliokaiInDiscard,
} = require('./_rebelliokai-shared');
const { PHASES, kreaturZonenZahl } = require('./_hooks');

const CARD_NAME = 'Rebelliokai Terror Tengu';
const MAX_SUMMONS = 3;

/**
 * Is this Hero in a state where it can act as a SUMMONER for a
 * normal-summoning play right now? Mirrors the engine-wide gate the
 * standard hand-play path applies (alive + not Frozen / Stunned /
 * Negated / Bound). Spell-school / level requirements are checked
 * separately per Creature via `engine.heroMeetsLevelReq`.
 */
function _heroCanSummon(hero) {
  if (!hero?.name || hero.hp <= 0) return false;
  const s = hero.statuses || {};
  // Welle 12 (Al): ein bloss Effekt-negierter Held beschwoert normal; harte Form (Abilities negiert) -> nur Stufe 0 ueber `heroMeetsLevelReq`.
  if (s.frozen || s.stunned || s.bound) return false;
  return true;
}

const { canHeroSummon } = require('./_summon-eligibility');   // Z6 (A06-34)
/**
 * Build the list of (heroIdx, slotIdx) destinations on `pi`'s side
 * where `cardName` can be NORMALLY summoned right now. A destination
 * is valid only if:
 *   • The host hero is `_heroCanSummon` (alive + not CC'd).
 *   • The host hero satisfies the Creature's spell-school / level
 *     requirement via `engine.heroMeetsLevelReq`.
 *   • The slot is currently empty.
 *
 * Returns an array sorted leftmost-hero-first, leftmost-zone-first.
 */
function _eligibleDestinations(engine, pi, cardName) {
  const ps = engine.gs.players[pi];
  if (!ps) return [];
  const cardDB = engine._getCardDB();
  const cd = cardDB[cardName];
  if (!cd) return [];
  const out = [];
  // Kontrolle statt Seite (Styx 28.9.): alle Helden, die `pi` kontrolliert
  // (auch uebernommene der Gegenspalte); `owner` = physische Seite.
  for (const { physOwner, heroIdx: hi, hero: h } of engine.heroesControlledBy(pi)) {
    if (!_heroCanSummon(h)) continue;
    if (!engine.heroMeetsLevelReq(physOwner, hi, cd)) continue;
    // Z6 (A06-34): "as additional Actions" - Beschwoerungssperre und Aktionssperre des Helden gelten (`_summon-eligibility`).
    if (!canHeroSummon(engine, pi, hi, cd, { alsAktion: true, physOwner })) continue;
    if (!engine.isCreatureSummonable(cardName, physOwner, hi)) continue;   // eigene Bedingung der Creature (Oblivious Oni: 5 Namen in der Ablage)
    // W63a (Al, 22.10.2026: Alices Effekt gilt fuer ALLE Beschwoerungs-Effekte; „erst die geteilte Zone, DANN die erste leere"): freie Zonen UND — mit
    // Alice-Teilung des Beschwoerers — die Zone einer GLEICHNAMIGEN Creature (`engine.beschwoerZonenFuer`).
    for (const zz of engine.beschwoerZonenFuer(pi, cardName, { seite: physOwner, heroIdx: hi, nurBasis: true, namedHeroesOnly: true })) {
      out.push({ owner: physOwner, heroIdx: hi, slotIdx: zz.slotIdx, ...(zz.shared ? { shared: true, stackDepth: zz.stackDepth } : {}) });
    }
  }
  return require('./_alice-shared').geteiltZuerst(out);
}

/**
 * Total free Support Zones across `pi`'s heroes that could host
 * AT LEAST ONE of the Creatures named in `eligibleNames`. Used to
 * cap the multi-pick gallery's `selectCount` so the player can't
 * pick more Creatures than can actually land.
 *
 * A Hero's free zones only count when that Hero meets the spell-
 * school / level requirement for at least one of the eligible
 * Creatures (in addition to being alive + non-CC'd via
 * `_heroCanSummon`). Heroes that pass `_heroCanSummon` but lack
 * the abilities to summon ANY of the discard-pool Creatures are
 * excluded — their zones are dead weight for this effect.
 *
 * This is an upper bound, not a perfect bipartite-matching count.
 * For Rebelliokai specifically every Creature is Lv1 Summoning
 * Magic, so any Hero that satisfies one Creature's gate satisfies
 * all of them — which makes the heuristic exact in this archetype.
 */
function _totalUsableSummonZones(engine, pi, eligibleNames) {
  const ps = engine.gs.players[pi];
  if (!ps || !eligibleNames || eligibleNames.length === 0) return 0;
  const cardDB = engine._getCardDB();
  let n = 0;
  // Kontrolle statt Seite (Styx 28.9.)
  for (const { physOwner, heroIdx: hi, hero: h } of engine.heroesControlledBy(pi)) {
    if (!_heroCanSummon(h)) continue;
    const heroCanHostSomething = eligibleNames.some(name => {
      const cd = cardDB[name];
      return cd && engine.heroMeetsLevelReq(physOwner, hi, cd)
        && canHeroSummon(engine, pi, hi, cd, { alsAktion: true, physOwner });   // Z6 (A06-34)
    });
    if (!heroCanHostSomething) continue;
    const zones = engine.gs.players[physOwner].supportZones?.[hi] || [[], [], []];
    for (let zi = 0; zi < kreaturZonenZahl(zones); zi++) {
      if ((zones[zi] || []).length === 0) n++;
    }
    // W63a: mit Alice-Teilung nimmt eine Zone mit gleichnamiger Creature die Karte desselben Namens zusaetzlich auf (obere Schranke).
    for (const name of eligibleNames) {
      const cd = cardDB[name];
      if (!cd || !engine.heroMeetsLevelReq(physOwner, hi, cd) || !canHeroSummon(engine, pi, hi, cd, { alsAktion: true, physOwner })) continue;
      if (engine.beschwoerZonenFuer(pi, name, { seite: physOwner, heroIdx: hi, nurBasis: true, namedHeroesOnly: true }).some(z => z.shared)) n++;
    }
  }
  return n;
}

/**
 * „Immediately end your turn afterwards." — erst wenn der ÄUSSERSTE Tengu fertig ist (ein mitbeschworener zweiter Tengu beendet den Zug nicht vor den übrigen Creatures).
 * Mitten in einem Spell/Attack (Unholy Combination, Forceful Revival) schluckt `advanceToPhase` den Sprung: dann über den Reiter `_spellEndsTurn`, den der Guss am Ende einlöst.
 */
async function _zugEnde(engine, pi) {
  if ((engine._tenguTiefe || 0) > 0) return;
  if ((engine.gs._spellResolutionDepth || 0) > 0 && engine.gs.activePlayer === pi) { engine.gs._spellEndsTurn = true; return; }
  await engine.advanceToPhase(pi, PHASES.END);
}

module.exports = {
  selfDeleteOnExternalDiscard: true,
  activeIn: ['support'],

  cpuMeta: {
    // Tengu nets a board-wide chain-summon (up to 3 free Creatures
    // from the graveyard) but ends the turn immediately. The chained
    // creatures' own ETB / onPlay effects fire — Bakus recur, Cute
    // Cat self-mill, Cosmic Manipulation drops, etc. — so the value
    // depends heavily on what's in discard. Keep neutral on death;
    // Tengu's value is in the play.
    onDeathBenefit: 0,
  },

  hooks: {
    onPlay: async (ctx) => {
      // Self-detect — only THIS Tengu's own summon triggers the
      // chain. Other listeners (e.g. a Tengu copy in hand) skip.
      if (!ctx.playedCard || ctx.playedCard.id !== ctx.card.id) return;
      // Only fire when Tengu lands in the support zone (its onPlay
      // dispatch comes through that zone, not from being mid-flight
      // anywhere else).
      if (ctx.cardZone !== 'support') return;

      const engine = ctx._engine;
      // Kontrolle statt Seite (Styx 28.9.): „when YOU summon" — der
      // Beschwoerer, auch ueber einen geliehenen Helden der Gegenspalte.
      const pi     = ctx.cardOwner;
      const ps     = engine.gs.players[pi];
      if (!ps) return;

      // Build differently-named Rebelliokai Creatures from own discard.
      // Filter further to those that could land SOMEWHERE on the board
      // — a Creature with no eligible host (no hero meets its level
      // requirement, or all eligible heroes are full) shouldn't even
      // appear in the gallery.
      const allDiscardNames = require('./_pfad-shared').ablageAusgangGesperrt(engine, pi) ? [] : getDifferentRebelliokaiInDiscard(ps, engine);   // The Eye of Ren, Stäbe, Knight of Kings [B]: nichts verlässt die Ablage
      const discardNames = allDiscardNames.filter(n => _eligibleDestinations(engine, pi, n).length > 0);
      if (discardNames.length === 0) {
        // No eligible summons. Als Ruling (Al 26.10.): „auch bei 0 endet der Zug" — der Zug endet trotzdem.
        engine.log('rebelliokai_terror_tengu_fizzle', {
          player: ps.username, reason: 'no_eligible_discard_summons',
        });
        await _zugEnde(engine, pi);
        return;
      }

      // Cap the multi-pick at min(3, eligible-creature-count, total
      // USABLE Support Zones). "Usable" means the Hero hosting the
      // zone meets the level / school requirement for at least one
      // of the discard-pool Creatures — Heroes whose abilities can't
      // summon ANY Rebelliokai Creature in the discard pile shouldn't
      // contribute to the cap, even if their zones are physically
      // empty. Otherwise the player could pick 3 Creatures only to
      // see one or two fizzle because their hosts didn't qualify.
      const totalFreeZones = _totalUsableSummonZones(engine, pi, discardNames);
      const maxPick = Math.min(MAX_SUMMONS, discardNames.length, totalFreeZones);
      if (maxPick === 0) {
        engine.log('rebelliokai_terror_tengu_fizzle', {
          player: ps.username, reason: 'no_free_summon_zones',
        });
        await _zugEnde(engine, pi);   // Als Ruling (Al 26.10.): auch ohne Beschwörung endet der Zug
        return;
      }

      const cardDB = engine._getCardDB();
      const gallery = discardNames.map(name => ({
        name,
        source: 'discard',
        level:  cardDB[name]?.level ?? 1, // stufe-ok: Kreatur, kein Spell (Rebelliokai-Kreaturen, Anzeige)
      }));

      const result = await engine.promptGeneric(pi, {
        type:        'cardGalleryMulti',
        cards:       gallery,
        selectCount: maxPick,
        minSelect:   0,
        title:       CARD_NAME,
        description: `Choose up to ${maxPick} different "Rebelliokai" Creatures from your discard pile to summon as additional Actions. Your turn ends afterwards.`,
        confirmLabel: '🌪️ Summon!',
        cancellable: true,
        gerrymanderEligible: true,
      });

      const chosen = (result && !result.cancelled && Array.isArray(result.selectedCards))
        ? result.selectedCards
        : [];

      // Sequentially summon each chosen Creature. Splice from
      // discardPile FIRST so onPlay / onCardEnterZone listeners reading
      // pile state (Tanuki's draw scaling, Bakus's "is in discard"
      // check, etc.) see the post-summon state for the just-placed
      // creature.
      //
      // Per-creature destination: re-evaluate `_eligibleDestinations`
      // each iteration — earlier summons consume slots and may have
      // taken the only valid one for a later pick. If 0 → skip; if
      // 1 → auto; if 2+ → prompt the player to pick the exact slot.
      // Erst ALLES wählen (Karten und Plätze), dann alle auf einmal beschwören (Spielgestalter 23.12.2026): die Bedingungen gelten zum Zeitpunkt der Wahl.
      const plan = [];
      for (const name of chosen) {
        if (!isRebelliokaiCreature(name, engine) || plan.some(x => x.name === name)) continue;
        const frei = _eligibleDestinations(engine, pi, name)
          .filter(d => d.shared || !plan.some(x => x.dest.owner === d.owner && x.dest.heroIdx === d.heroIdx && x.dest.slotIdx === d.slotIdx));
        if (frei.length === 0) continue;
        let dest = frei[0];
        if (frei.length > 1) {
          const picked = await engine.promptGeneric(pi, {
            type:        'zonePick',
            zones: frei.map(d => ({
              owner:   d.owner,   // Kontrolle statt Seite (Styx 28.9.)
              heroIdx: d.heroIdx,
              slotIdx: d.slotIdx,
              label:   `${engine.gs.players[d.owner]?.heroes?.[d.heroIdx]?.name || 'Hero'} — Support ${d.slotIdx + 1}${d.shared ? ` (×${d.stackDepth})` : ''}`,
              ...(d.shared ? { shared: true, stackDepth: d.stackDepth } : {}),   // W63a: geteilte Zone (Alice) vorn, mit Kennzeichen
            })),
            title:       `${CARD_NAME} — Summon ${name}`,
            description: `Choose a Support Zone to summon ${name}.`,
            cancellable: false,
          });
          if (picked?.heroIdx != null && picked.slotIdx != null) {
            dest = frei.find(d => d.owner === (picked.owner ?? pi) && d.heroIdx === picked.heroIdx && d.slotIdx === picked.slotIdx) || frei[0];
          }
        }
        plan.push({ name, dest });
      }

      // Verschachtelt von hinten: die letzte landet zuerst, die Einsatz-Effekte laufen danach in der gewählten Reihenfolge — wenn der erste beginnt, liegen schon alle.
      let summonsLanded = 0;
      const lege = async (i) => {
        if (i < 0) return;
        let weiter = false;
        const naechste = async () => { if (!weiter) { weiter = true; await lege(i - 1); } };
        const { name, dest } = plan[i];
        const dIdx = (ps.discardPile || []).indexOf(name);
        if (dIdx >= 0) {
          const placed = await engine.summonFromDiscard(pi, pi, dIdx, dest.heroIdx, dest.slotIdx, {
            source: CARD_NAME, flug: 200,
            heldSeite: dest.owner,   // Kontrolle statt Seite (Styx 28.9.)
            summonOpts: { alsZusatzaktion: true, nachLandung: naechste },
          });
          if (placed) summonsLanded++;
        }
        await naechste();   // nicht gelandet: die übrigen trotzdem
      };
      engine._tenguTiefe = (engine._tenguTiefe || 0) + 1;
      try { await lege(plan.length - 1); } finally { engine._tenguTiefe--; }
      engine.sync();

      engine.log('rebelliokai_terror_tengu', {
        player:     ps.username,
        summoned:   plan.map(x => x.name),
        landed:     summonsLanded,
        endingTurn: true,
      });

      // Turn-end — UNBEDINGT. Als Ruling (Al 26.10.): „Nicht korrekt, auch bei 0 endet der Zug" — auch wenn der Spieler die Galerie abbrach,
      // 0 Karten wählte oder jede gewählte Beschwörung scheiterte (Brett voll …), endet der Zug.
      await _zugEnde(engine, pi);
    },
  },
};
