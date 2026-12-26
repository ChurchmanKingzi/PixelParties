// COST-DISCARD-CHANNEL: n/a — der GEGNER wirft ab (v1041)
// ═══════════════════════════════════════════
//  CARD EFFECT: "The White Eye"
//  Artifact (Equipment, Cost 50)
//
//  ① Whenever the equipped Hero hits exactly
//    1 target with a Spell, you may have that
//    target's controller discard 1 random card.
//
//  ② When this card is sent to your discard
//    pile for any reason EXCEPT being discarded
//    from your hand, it immediately returns to
//    your (the owner's) hand.
//
//  ── Wege in die Ablage (Spielgestalter 14.12.2026: „jede Bewegung zum
//     Discard Pile, außer von der Hand, holt White Eye zurück") ──
//    Zentral: Skript-Vertrag `returnsToHandWhenSentToDiscard`. JEDER Push
//    in eine Ablage (`_ablageUmleitungVerfolgen` → `_ablageRueckkehrPruefen`)
//    holt die Karte gleich danach auf die Hand des Ablage-Besitzers zurück —
//    Deck (Aufdecken/Suchen und Ablegen), Coolness Stack, Inselzonen, Wege
//    ohne `actionMoveCard`, Karten, deren Austritts-Haken nicht lief. Vorab
//    umgeleitet (erreichen die Ablage gar nicht):
//    • Zerstören/Verschieben vom Brett (`actionMoveCard`): `onCardLeaveZone`
//      setzt `_returnToHand` + `_returnToHandBesitzer` (Hand des BESITZERS,
//      auch wenn der Gegner sie kontrollierte).
//    • Heldentod (Ausrüstung fällt mit): `onCardLeaveZone` ohne `toZone`.
//    • Schadenstod (unter Tempeste Moana als Creature, 50 HP):
//      `onCreatureWouldBeDiscarded` vor dem Ablegen.
//    • Mill aus dem Deck: `actionMillCards` liest den Vertrag selbst.
//    Ausnahme „von der Hand": Kosten, Zwangsabwurf, Handlimit, Hand-Effekte,
//    auch eine NEGIERTE Ausspielung — die Engine merkt sich den
//    Hand-Abgang (`_rueckkehrBuch`), der folgende Push bleibt liegen. Ebenso
//    eine Rücklage nach geplatztem Griff in die Ablage. Kein Rückweg bei
//    Löschen (`deleteMode`, Forsaken, Gelöscht-Stapel): das ist keine Ablage.
//    VERPUFFT die Ausspielung ohne Negation (kein legales Ziel mehr, Zone
//    belegt): sie kehrt zurück (`rueckkehrVerpufftAblegen` vor dem Ablegen,
//    server.js doPlayArtifact). Negierte Ausspielung: `rueckkehrNegiertAblegen`
//    (`routeNegatedInitialCard`, Dajan aus dem Deck) — bleibt liegen.
//    NEGIERT (Spielgestalter 14.12.2026: „Ist die Karte negiert, ist auch ihr
//    Return-Effekt negiert und sie landet im Discard"): verlässt sie das Brett
//    negiert (`isCreatureEffectSuppressed`), bleibt sie in der Ablage — die
//    Austritts-Haken unten laufen dann nicht, und die Engine merkt den Abgang vor
//    (`_actionMoveCardKern`, `_untrackCard`, Prüfung beim Push).
// ═══════════════════════════════════════════

const { frostStumm } = require('./_hooks');   // Frost unter Chilly Dog negiert nicht
const CARD_NAME = 'The White Eye';

module.exports = {
  trefferEffekt: true,   // auch der verzögerte Schlag von Hand of Death (`meldeNurTreffer`, Entscheidung 139)
  trefferHooks: ['afterSpellResolved'],   // gelten mit dem Stand VOR dem Treffer (Entscheidung 65, `engine._schlagBeginn`)

  /**
   * „Equip this card to a Hero you control." — Seitenbindung, siehe
   * `equipOwnSideOnly` in CARD_API.md. Ohne die Fahne gilt die
   * Hausvorgabe „Ausruestung darf an beide Seiten" (Al, 5.9.: der
   * Kartentext ist bindend).
   */
  equipOwnSideOnly: true,
  // ② jeder Weg in die Ablage außer dem Handabwurf: die Engine holt die Karte auf die Hand zurück (`_ablageRueckkehrPruefen`, Mill: `actionMillCards`; CARD_API).
  returnsToHandWhenSentToDiscard: true,
  // ① „hits exactly 1 target" (`engine.einzigesSpellZiel`; Entscheidungen 143/144, Spielgestalter 26.12.2026): Dangerous Knowledge wählt genau einen Hero = Treffer; Disarm nur Artifacts und jede Area = kein Treffer.
  // CPU: confirm this card's beneficial "you may" prompt — the default brain
  // declines cancellable confirms raised outside a card-cast (afterSpell
  // trigger), which would otherwise make this discard a no-op for the CPU.
  // (The prompt title must equal the card name for this lookup.)
  cpuResponse(engine, kind, promptData) {
    // KEINE !showCard-Bedingung: promptConfirmEffect defaultet showCard
    // inzwischen IMMER auf den Kartennamen — die alte Bedingung war nie
    // erfüllt und der Confirm wurde still declined (Barker-Bugklasse).
    if (promptData?.type === 'confirm') return { confirmed: true };
    return undefined;
  },
  activeIn: ['support'],

  hooks: {
    /**
     * ① After a Spell resolves hitting exactly 1 target,
     * optionally force that target's controller to discard a random card.
     */
    afterSpellResolved: async (ctx) => {
      if (!ctx.spellCardData || ctx.spellCardData.cardType !== 'Spell') return;
      if (ctx.casterIdx !== ctx.cardOwner || ctx.heroIdx !== ctx.cardHeroIdx) return;
      // Styx 28.9.: gleicher Index reicht nicht — gleiche Brettseite (geliehener Held).
      if ((ctx.heroOwner ?? ctx.casterIdx) !== (ctx.cardHeroOwner ?? ctx.cardOwner)) return;

      const engine  = ctx._engine;
      const ziel    = engine.einzigesSpellZiel(ctx);   // gewählt oder von einem Flächen-Spell als einziges getroffen
      if (!ziel) return;
      const gs      = engine.gs;
      const pi      = ctx.cardOwner;
      const tgtOwner = ziel.kontrolleur ?? engine.zielSeiteBeiWahl(ziel, ziel.owner);   // „that target's CONTROLLER“ — nicht die Brettseite
      const tgtPs    = gs.players[tgtOwner];

      if (!tgtPs || (tgtPs.hand || []).length === 0) return;

      // Arthor must still be alive and capable
      const feld = ctx.cardHeroOwner ?? pi;   // Styx 28.9.: Brettseite des Helden
      const hero = gs.players[feld]?.heroes?.[ctx.cardHeroIdx];
      if (!hero?.name || (hero.hp <= 0 && !ctx.schlagStand)) return;
      if (!ctx.schlagStand && (frostStumm(ctx._engine, hero) || hero.statuses?.stunned)) return;   // eine Negierung des Heroes trifft seine Ausrüstung nicht

      // Flash The White Eye's support zone slot
      engine._broadcastEvent('card_effect_flash', {
        owner: feld, heroIdx: ctx.cardHeroIdx, zoneSlot: ctx.card.zoneSlot,
      });

      // Prompt: optionally trigger the discard
      const confirmed = await ctx.promptConfirmEffect({
        title: CARD_NAME,
        message: `Force ${tgtPs.username} to discard 1 random card?`,
      });
      if (!confirmed) return;

      // ★ W74c: erzwungener Abwurf des Gegners — ERST Erstrunden-Schutz und Ambush the Scout, DANN Boris (Verzicht: nichts wird abgeworfen).
      if (await engine.fremdAbwurfEntfaellt(tgtOwner, 1, { source: CARD_NAME, sourceOwner: pi })) { engine.sync(); return; }

      // Discard a random card from the target's hand
      const hand = tgtPs.hand;
      if (hand.length === 0) return;
      const randomIdx  = Math.floor(Math.random() * hand.length);
      const discarded  = hand[randomIdx];
      // v1394: fremder Abwurf über die zentrale Funktion — damit greifen
      // Erstrunden-Schutz, Hand-Interaktions-Fenster und onDiscard (bis
      // v1393 alle drei übersprungen).
      if (!(await engine.actionDiscardHandCard(tgtOwner, discarded, randomIdx, { source: CARD_NAME, sourceOwner: pi, _skipHandInteractionCheck: true }))) {
        engine.sync();
        return;
      }

      engine.log('white_eye_discard', {
        player: gs.players[pi].username,
        target: tgtPs.username,
        card: discarded,
      });
      engine._broadcastEvent('play_zone_animation', {
        type: 'plague_smoke', owner: ziel.owner, heroIdx: ziel.heroIdx, zoneSlot: -1,
      });
      engine.sync();
    },

    /**
     * ② When The White Eye leaves its Support Zone going to discard,
     * redirect it to the owner's hand instead.
     *
     * activeIn: ['support'] means this hook only fires while The White Eye
     * is in a Support Zone — discards from hand never trigger it, which
     * is the natural implementation of "except because you discarded it
     * from your hand."
     *
     * Sets inst._returnToHand = true; actionMoveCard intercepts this flag
     * right after onCardLeaveZone and reroutes to ZONES.HAND.
     */
    onCardLeaveZone: (ctx) => {
      if (ctx.fromZone !== 'support') return;
      // W16e (F03-01): das Heldentod-Aufraeumen ruft den Haken ohne `toZone` (die Ausruestung geht dort in die Ablage) — auch das ist
      // "sent to your discard pile".
      if (ctx.toZone !== undefined && ctx.toZone !== 'discard') return;

      // Confirm the leaving card is The White Eye itself (match by slot)
      // ★ Darion (Equip-Stapel): mehrere Equips teilen Held + Platz — „die erste Instanz am Platz" ist dort ein Nachbar. Die abgehende Karte nennt der Abgang selbst
      // (`leavingCard`, beim Heldentod-Aufraeumen `_onlyCard`); nur ohne beides gilt der Koordinatenvergleich wie bisher.
      const engine = ctx._engine;
      const leavingInst = ctx.leavingCard || ctx._onlyCard || engine.cardInstances.find(c =>
        (c.owner === ctx.cardOwner || c.owner === ctx.cardHeroOwner) && c.zone === 'support' &&   // Styx 28.9.: Brettseite
        c.heroIdx === ctx.fromHeroIdx && c.zoneSlot === ctx.fromZoneSlot,
      );
      if (!leavingInst || leavingInst.id !== ctx.card.id) return;
      // Siege (Spielgestalter 23.12.2026): „cannot add cards from their … discard pile to their hand" — unter der Sperre bleibt die Karte in der Ablage.
      if (engine._isSearchBlocked(engine.kartenBesitzerVon(leavingInst), {}, 'discard')) return;

      // Signal actionMoveCard to route to hand instead of discard — the OWNER's hand (their discard pile was the target), even if
      // the opponent controlled it.
      leavingInst._returnToHand = true;
      leavingInst._returnToHandBesitzer = true;

      engine.log('white_eye_return', {
        player: engine.gs.players[ctx.cardOwner]?.username,
      });
    },

    /**
     * ② Schadenstod: unter Tempeste Moana zählt die Karte als Creature (50 HP); fällt sie auf 0, legt der Schadens-Batch sie ab, OHNE
     * `actionMoveCard` — dort meldet er vorher `onCreatureWouldBeDiscarded` und löst `_returnToHand` ein (Karte fliegt direkt auf die Hand).
     */
    onCreatureWouldBeDiscarded: (ctx) => {
      const weg = ctx.leavingCard;
      if (!weg || weg.id !== ctx.card.id) return;
      if (ctx.toZone !== 'discard') return;
      if (ctx._engine._isSearchBlocked(ctx._engine.kartenBesitzerVon(weg), {}, 'discard')) return;   // Siege, siehe oben
      weg._returnToHand = true;
      ctx._engine.log('white_eye_return', {
        player: ctx._engine.gs.players[ctx.cardOwner]?.username,
      });
    },
  },
};
