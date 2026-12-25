// ═══════════════════════════════════════════
//  CARD EFFECT: "Guardian's Appearance"
//  Spell (Magic Arts Lv1, Normal)
//  Archetype: Guardian Beasts.
//
//  Choose a "Guardian Beast" Creature from your
//  hand and place it into a free Support Zone of
//  any Hero you control, IGNORING its summoning
//  restrictions (no empty-discard-pile gate, no
//  level requirement, no per-turn additional-
//  action interaction with the GB first-summon
//  flag — placement IS the action grant). If you
//  do, send the top 3 cards of either player's
//  deck (caster's choice) to their discard pile.
//  Als Ruling (Al 26.10.): kein „Skip the mill" —
//  der Wirker MUSS eines der beiden Decks wählen.
// ═══════════════════════════════════════════

const {
  isGuardianBeastCreature,
} = require('./_guardian-beasts-shared');

const { baseCardName } = require('./_hooks');

const CARD_NAME = "Guardian's Appearance";

/**
 * Die Guardian Beasts aus Hand und Crestinas Vorrat, die jetzt platziert werden dürfen. „ignoring its summoning restrictions" hebt nur die eigenen Bedingungen der Beast auf —
 * Sperren des SPIELERS gelten („You cannot summon Creatures for the rest of the turn", gesperrte Namen, Hand-Spielsperre).
 */
function beasts(engine, pi) {
  return engine.handUndVorratListe(pi).filter(n => isGuardianBeastCreature(n) && !engine.getSummonBlockedFor(pi, n)
    && !engine.gs.players[pi]._creationLockedNames?.has(baseCardName(n)) && !engine.handEinsatzGesperrt(pi, n));
}

module.exports = {
  // ★★ v1181 — ENTKOPPELTE ZAUBERBILDER (Al 17.9.): Wird der Zauber
  // NEGIERT, laeuft sein Effekt-Rumpf nie — die Engine spielt dann diese
  // Bilder, damit der abgewehrte Zauber trotzdem zu sehen ist. Im
  // normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: { impact: { type: 'summoning_glow' }, impactMs: 260 },

  spellPlayCondition(gs, pi, engine) {
    const ps = gs.players[pi];
    if (!ps) return false;
    // Need at least one Guardian Beast Creature in hand AND a free
    // Support slot on at least one Hero — dead or alive (Spielgestalter 22.12.2026: „place“ braucht keinen lebenden Helden).
    // ★ 12.11. (Al: „Effekte, die Karten aus der Hand benutzen, auch aus der Extra-Hand“): Hand + Crestinas Vorrat.
    if (!engine) return (ps.hand || []).some(isGuardianBeastCreature);
    // Kontrolle statt Seite (Styx 28.9.) — „any Hero you control".
    // W62a: mit Alice-Teilung zaehlt auch die Zone einer GLEICHNAMIGEN Bestie (`beschwoerZonenFuer`, je Karte).
    return [...new Set(beasts(engine, pi))].some(n => engine.hatBeschwoerZone(pi, n, { nachKontrolle: true, auchGeloeschte: true }));
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      if (!ps) return;

      // Step 1: gallery of Guardian Beast Creatures in hand. We dedupe
      // by name and surface the count so the player can see they have
      // multiples of one type.
      const counts = {};
      for (const cn of beasts(engine, pi)) {
        counts[cn] = (counts[cn] || 0) + 1;
      }
      const gallery = Object.entries(counts)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([name, count]) => ({ name, source: 'hand', count }));
      if (gallery.length === 0) { gs._spellCancelled = true; return; }

      const pickHand = await engine.promptGeneric(pi, {
        type: 'cardGallery',
        cards: gallery,
        title: CARD_NAME,
        description: 'Choose a Guardian Beast Creature in your hand to place onto any of your Heroes (ignores summoning restrictions).',
        cancellable: true,   // Wahlstufen vor dem Zusagepunkt sind abbrechbar (CARD_API „Zielende Karten sind immer abbrechbar")
      });
      if (!pickHand || pickHand.cancelled) { gs._spellCancelled = true; return; }
      if (!pickHand.cardName) return;
      const beastName = pickHand.cardName;

      // Step 2: pick a free zone on one of the caster's heroes (dead or alive).
      // Kontrolle statt Seite (Styx 28.9.) — alle Helden, die der
      // Wirker kontrolliert; jede Zone traegt `owner` (physische Seite).
      const zones = engine.beschwoerZonenFuer(pi, beastName, { nachKontrolle: true, auchGeloeschte: true });   // W62a: + geteilte Zonen (Alice)
      if (zones.length === 0) return;
      const promptCtx = engine._createContext(ctx.card, {});
      const slotPick = await promptCtx.promptZonePick(zones, {
        title: CARD_NAME,
        description: `Place ${beastName} into which zone?`,
        cancellable: true,
      });
      if (!slotPick || slotPick.cancelled) { gs._spellCancelled = true; return; }
      const feld = slotPick.owner ?? pi;

      // Step 3: remove from hand & place. Use isPlacement+skipBeforeSummon
      // so the empty-discard summon gate is bypassed (matches "ignoring
      // its summoning restrictions"). Hooks fire so the placed Beast's
      // own onPlay (per-turn flag stamp) and any board reactions land.
      const beastQuelle = engine._rxQuelleFuer(ps, beastName);   // Hand oder Crestinas Vorrat
      if (!beastQuelle) return;
      engine.rxNimm(ps, beastQuelle);

      engine._broadcastEvent('play_zone_animation', {
        type: 'summoning_glow',
        owner: feld, heroIdx: slotPick.heroIdx, zoneSlot: slotPick.slotIdx,
      });
      await engine._delay(250);

      const placeRes = await engine.summonCreatureWithHooks(
        beastName, feld, slotPick.heroIdx, slotPick.slotIdx,
        {
          source: CARD_NAME,
          ...(feld !== pi ? { controller: pi } : {}),
          isPlacement: true,
          skipBeforeSummon: true,
          hookExtras: {
            _summonedBy: CARD_NAME,
            _summonedFromHand: true,
            _bypassGuardianBeastsGate: true,
          },
        },
      );
      if (!placeRes && engine.raeumtNegiert(beastName)) {   // negiert (Off Duty): die Karte liegt schon an ihrem Ziel
        engine.log('guardians_appearance_negated', { player: ps.username, beast: beastName });
        return;
      }
      if (!placeRes) {
        // Fizzle — push the beast back to hand to avoid a permanent
        // loss on a placement we couldn't do.
        await engine.handZugangFenster(ps, beastName, { source: CARD_NAME, ohneInstanz: true });
        engine.log('guardians_appearance_fizzle', { player: ps.username, beast: beastName });
        return;
      }

      // Step 4: mill — 3 from a chosen deck. The opponent's deck is also a
      // valid target; "either player's deck" per text.
      // Als Ruling (Al 26.10.): „Skip streichen" — der Text kennt keine Option, die Karten NICHT zu mahlen: es wird immer ein Deck gewählt
      // (gibt es nur ein Deck mit Karten, entfällt die Frage).
      const oi = engine.opponentOf(pi);
      const millOpts = [];
      if ((ps.mainDeck?.length || 0) > 0) millOpts.push({ id: 'self', label: 'Mill top 3 of YOUR deck' });
      if ((gs.players[oi]?.mainDeck?.length || 0) > 0) millOpts.push({ id: 'opp', label: "Mill top 3 of OPPONENT'S deck" });
      if (millOpts.length === 0) {
        engine.sync();
        return;
      }
      const millChoice = millOpts.length === 1 ? { optionId: millOpts[0].id } : await engine.promptGeneric(pi, {
        type: 'optionPicker',
        title: CARD_NAME,
        description: 'Send the top 3 cards of either deck to its discard pile.',
        options: millOpts,
        cancellable: false,
      });
      if (millChoice?.optionId === 'self') {
        await engine.actionSelfMill(pi, 3, { source: CARD_NAME });   // Mill-Prozedere (Cute Cat); die Gegnerseite unten nutzt es als Voreinstellung
      } else if (millChoice?.optionId === 'opp') {
        await engine.actionMillCards(oi, 3, { source: CARD_NAME });
      }

      engine.log('guardians_appearance', {
        player: ps.username, beast: beastName, mill: millChoice?.optionId || 'skip',
      });
      engine.sync();
    },
  },
};
