// ═══════════════════════════════════════════
//  CARD EFFECT: „Drowned Remains"
//  Artifact (Reaction, Kosten 4)
//
//  „Play this card immediately when your opponent attempts to summon a Creature by
//   sacrificing or returning one or more Creatures to their hand. The Creature they
//   attempted to summon is deleted instead of being summoned. Your opponent may
//   immediately perform an additional Action afterwards."
//
//  BAUART — Vorbild „Off Duty" (Beschwörung im Kettenfenster abfangen, Ersatzaktion nach der
//  Kette) mit dem Artefakt-Reaktionsgerüst von „Tool Freezer".
//
//  • WANN: Die Opfer-/Rückgabekosten einer Beschwörung (Dark Deepsea God, Blue-Ice Dragon,
//    Foresta, Deepsea-Tauschkreaturen …) werden VOR dem Reaktionsfenster bezahlt
//    (`_payCreatureSummonCost`, `paySummonCost` der Kreatur). Die Engine zählt dabei mit
//    (`_zaehleTribut`: geopferte Creatures in `actionDestroyCard`, zurückgegebene in
//    `returnSupportCreatureToHand`) und legt die Zahl in `_summonKostenBezahlt.tribut`.
//    Die Karte reagiert nur, wenn diese Zahl > 0 ist — eine Beschwörung ohne Opfer/Rückgabe
//    Beschwört ein EFFEKT durch ein Opfer (Hive's Crown, Loyal Rottweiler, Hockey Genie, Calamitusk …: `hookExtras._tributePaid`), trägt das Kettenglied `mitOpfer`;
//    ebenso, wenn er dafür eine Creature auf die Hand zurücknimmt (Creepy Villager `mitRueckgabe`, Deepsea Castle/Shapeshift/Encounter über `atomicSwap`).
//    (Normalbeschwörung, Opfer anderer Art wie Zurückmischen) löst sie nicht aus.
//
//  • WIRKUNG: Die Kosten bleiben bezahlt (Opfer tot / Creatures auf der Hand, Deck-
//    Rückgaben bleiben), nur die Beschwörung entfällt: die Kreatur wandert in den
//    LÖSCHSTAPEL (`negateChainLink(…, { deleteCard: true })`), kein On-Summon-Effekt läuft.
//
//  • ERSATZAKTION: „Your opponent may immediately perform an additional Action afterwards" —
//    OHNE weitere Bedingung (anders als Off Duty). Sie wird NACH der ganzen Kette angeboten
//    (`queuePostChainAction`), weil der Reaktionsriegel während der Auflösung jedes Kartenspiel
//    sperrt. Die Beschwörung selbst bleibt als verbrauchte Aktion gebucht.
// ═══════════════════════════════════════════

const CARD_NAME = 'Drowned Remains';

module.exports = {
  // Entkoppeltes Zauberbild für den Fall, dass die Karte selbst negiert wird (siehe Off Duty).
  spellVisual: { impact: { type: 'deepsea_idol_negate' }, impactMs: 260 },

  isReaction: true,
  isTargetingArtifact: true,
  // Auch Beschwörungen DURCH EFFEKTE, die dafür opfern (Spielgestalter 23.12.2026: Hive's Crown „zählt als Beschwörung durch Opfern")
  reactsToPlacement: true,

  /**
   * Nur auf die Beschwörung einer GEGNERISCHEN Kreatur (initiale Karte der Kette), deren
   * Kostenzahlung mindestens eine Creature geopfert oder auf die Hand zurückgegeben hat.
   */
  reactionCondition: (gs, pi, engine, chainCtx) => {
    const chain = chainCtx?.chain;
    if (!chain || chain.length < 1) return false;
    const letzter = chain[chain.length - 1];
    if (!letzter || letzter.negated) return false;
    if (letzter.owner === pi) return false;               // nur der Gegner
    if (letzter.cardType !== 'Creature') return false;    // nur Beschwörungen
    if (letzter.mitOpfer) return true;                    // Beschwörung durch den Effekt einer Karte, die dafür opfert (Hive's Crown, Loyal Rottweiler …)
    if (!letzter.isInitialCard) return false;             // Kosten gehören zur gespielten Karte
    const k = engine._summonKostenBezahlt;
    if (!k || k.cardName !== letzter.cardName || k.playerIdx !== letzter.owner) return false;
    return (k.tribut || 0) > 0;
  },

  // Nur als Reaktion spielbar.
  canActivate: () => false,
  getValidTargets: () => [],
  targetingConfig: {
    description: 'Drowned Remains can only be activated as a Reaction to a Creature summoned by sacrificing or returning Creatures.',
    confirmLabel: 'OK',
    confirmClass: 'btn-info',
    cancellable: true,
    alwaysConfirmable: true,
  },
  validateSelection: () => true,

  /**
   * Auflösung (LIFO): den Link direkt unter uns negieren und löschen, danach der Ersatzaktion
   * des Beschwörers (nach der Kette) anbieten.
   */
  resolve: async (engine, pi, selectedIds, validTargets, chain, myIndex) => {
    if (!chain || myIndex === undefined) return;
    const gs = engine.gs;
    const zielIndex = myIndex - 1;
    if (zielIndex < 0) return;
    const ziel = chain[zielIndex];
    if (!ziel || ziel.negated) return;

    const selfLink = chain[myIndex];
    const casterHeroIdx = selfLink?.casterHeroIdx ?? selfLink?.heroIdx ?? 0;
    engine._broadcastEvent('play_zone_animation', {
      type: 'deepsea_idol_negate', owner: selfLink?.heroOwner ?? selfLink?.casterOwner ?? pi, heroIdx: casterHeroIdx, zoneSlot: -1,
    });
    await engine._delay(420);

    engine.negateChainLink(chain, zielIndex, { deleteCard: true });
    engine.log('drowned_remains', {
      player: gs.players[pi]?.username,
      negated: ziel.cardName, owner: ziel.owner,
    });

    const gegner = ziel.owner;
    engine.queuePostChainAction(async () => {
      await engine.performImmediateActionAnyHero(gegner, {
        title: CARD_NAME,
        mitUebernommenenAktionen: true,
        description: 'Your summon was negated and the Creature was deleted. '
          + 'You may perform an additional Action with any Hero — or skip.',
        cancellable: true,
      });
      engine.sync();
    });
  },
};
