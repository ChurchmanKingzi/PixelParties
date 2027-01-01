// ═══════════════════════════════════════════
//  CARD EFFECT: "Cute Camera"
//  Artifact (Reaction) — When your opponent
//  plays a Reaction, negate it.
//  Pay 3G extra to close the chain (prevent
//  further reactions).
//  Camera itself is a Reaction, so another
//  Camera can negate it.
//
//  Zwei Wege (N5-04): ① KETTENFENSTER (`reactionCondition`,
//  `onChainAdd`/`resolve`) und ② HAND-REAKTIONSFENSTER der Engine
//  (Post-Target, vor/nach Schaden, Held/Kreatur besiegt … – KEINE
//  Kette): Hook `onReactionPlayed` (Bauform Front Soldier, Weg ③;
//  CARD_API „FRONT SOLDIER"). Die Kamera wird angeboten, wenn der
//  GEGNER in IRGENDEINEM Hand-Reaktionsfenster eine Reaction
//  (Spell/Artifact) spielt, und negiert sie
//  (`_reactionNegated`). Kosten 4 Gold (+3: der Gegner kann nicht
//  reagieren – dann ohne `onReactionPlayed` für die Kamera selbst).
//
//  ★ Spielgestalter-Entscheidung 16.11.2026 („Camera soll auf alle Fenster reagieren können, sofern dort eine Reaktion möglich war"):
//  KEINE Quellenbedingung mehr. Der Hook verlangte seit W26a (Welle 26) eine bekannte Quelle des Fensters, die dem Kamerabesitzer gehört
//  (`ctx.sourceOwner === pi`, „in reaction to YOUR card or effect"); damit blieb die Kamera in allen Fenstern ohne bekannte gegnerische
//  Quelle stumm (Resource Phase, Potion Draw, nach Beschwörung, Aktionsphase des Gegners, Tod-Fenster ohne Verursacher …). Jetzt zählt
//  jede vom Gegner gespielte Reaction, wo immer ein Fenster sie meldet (`_reaktionGespielt`, auch die sieben Fenster ohne Quelle).
//  Front Soldier und Reverse Trap kannten die Bedingung nie. Kein Doppelangebot: am zentralen Kettenfenster wird die Kamera nicht
//  noch einmal gefragt (`_zentralBasis`, siehe `_reaktionGespielt`).
//
//  ★ Spielgestalter 22.12.2026: „a Reaction Spell or Artifact" ist wörtlich zu nehmen — nur Spells und Artifacts, in BEIDEN Wegen.
//  Reaction-Potions (Cloud in a Bottle), -Creatures und -Attacks negiert die Kamera nicht (`istSpellOderArtifact`).
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');

const CARD_NAME = 'Cute Camera';
const EXTRA = 3;

/** Zählt diese gespielte Reaction als „Reaction Spell or Artifact"? Gefragt wird die Kartendatei, sonst der gemeldete Kartentyp. */
function istSpellOderArtifact(engine, cardName, cardType) {
  const cd = engine?._getCardDB?.()[cardName];
  if (cd) return hasCardType(cd, 'Spell') || hasCardType(cd, 'Artifact');
  return cardType === 'Spell' || cardType === 'Artifact';
}

module.exports = {
  isReaction: true,
  isTargetingArtifact: true,
  activeIn: ['hand'],   // N5-04: Hand-Hook `onReactionPlayed`
  reactFromCreation: true,   // 11.11.: Hook-Reaktion aus der Hand gilt auch aus Crestinas Vorrat (Extra-Hand)

  /** CPU: die Hand-Fenster-Frage (②) bejahen wie Front Soldier; das +3-Gold-Angebot nicht. */
  cpuResponse(engine, kind, payload) {
    if (kind === 'generic' && payload?.type === 'confirm' && payload.title === CARD_NAME && payload._kameraHandFenster) return { confirmed: true };
    return undefined;
  },

  hooks: {
    /** ② Der Gegner spielt eine Reaction in einem Hand-Reaktionsfenster der Engine. */
    onReactionPlayed: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOriginalOwner;
      if (ctx.reactionOwner == null || ctx.reactionOwner === pi) return;   // nur Reaktionen des GEGNERS
      if (ctx._reactionNegated) return;                                     // schon negiert (andere Kamera / Front Soldier)
      if (!istSpellOderArtifact(engine, ctx.reactionCardName, ctx.reactionCardType)) return;   // Text: „Reaction Spell or Artifact"
      // Spielgestalter-Entscheidung 16.11.2026: jede Reaction des Gegners zählt, auch wenn die Quelle des Fensters unbekannt ist oder nicht dem Kamerabesitzer gehört
      // (die frühere W26a-Bedingung `ctx.sourceOwner === pi` entfällt, siehe Kopfkommentar).
      const inst = ctx.card;
      if (!inst || !['hand', 'creationZone'].includes(inst.zone)) return;   // Hand oder Crestinas Vorrat
      const ps = gs.players[pi];
      if (!ps || !engine._rxQuelleFuer(ps, CARD_NAME)) return;
      // Dieselben Tore wie die Hand-Reaktionsfenster: Erst-Zug-Schutz, Dark Ocean, Hand-Spielsperre (Reaktions-/Artefaktsperre), Gold.
      if (gs.firstTurnProtectedPlayer === pi) return;
      if (engine.darkOceanBlocksReaction(pi, null)) return;
      if (engine._handPlayLockedFor(ps, CARD_NAME)) return;
      const script = module.exports;
      const cost = engine._rxArtefaktPreis(ps, CARD_NAME, engine._getCardDB()[CARD_NAME]?.cost || 0);   // derselbe Preis, den `_rxHandkarteEinsetzen` bucht (Rusting Crystal)
      if (!engine._rxCanAfford(ps, cost, CARD_NAME)) return;

      const antwort = await engine.promptGeneric(pi, {
        type: 'confirm',
        title: CARD_NAME,
        _handReactionWindow: true,
        _kameraHandFenster: true,
        message: `Your opponent played the Reaction "${ctx.reactionCardName}". Play ${CARD_NAME} to negate it?`,
        showCard: CARD_NAME,
        confirmLabel: '📸 Negate!',
        cancelLabel: 'No',
        cancellable: true,
      });
      if (!engine._confirmSaidYes(antwort)) return;
      if (ctx._reactionNegated) return;                                     // nach der Abfrage neu prüfen
      if (!engine._rxQuelleFuer(ps, CARD_NAME)) return;

      // „You may increase this Artifact's Cost by 3 …"
      let zusatz = 0;
      if (engine._rxCanAfford(ps, cost + EXTRA, CARD_NAME) && !engine.goldSpendBlocked(pi)) {
        const zu = await engine.promptGeneric(pi, {
          type: 'confirm', title: CARD_NAME,
          message: `Spend ${EXTRA} Gold extra so your opponent cannot react to ${CARD_NAME}?`,
          confirmLabel: `📸 Close it! (${EXTRA}G)`, cancelLabel: 'No', cancellable: true,
          gerrymanderEligible: true,
        });
        if (engine._confirmSaidYes(zu)) zusatz = EXTRA;
      }
      if (!engine._rxQuelleFuer(ps, CARD_NAME)) return;

      const rxCast = engine._rxCastPlan(ps, CARD_NAME, script);
      if (!rxCast) return;
      // Einsetzen wie jede Hand-Reaction (Flug, Ablage, Kosten, Aufdecken); der Gegner darf der Kamera ihrerseits mit einer Kamera/Front Soldier
      // begegnen – außer mit dem +3-Gold-Aufschlag.
      const ok = await engine._rxHandkarteEinsetzen(pi, CARD_NAME, script, rxCast, {
        zusatzKosten: zusatz, ohneReaktion: zusatz > 0, sourceOwner: ctx.reactionOwner,
      });
      if (!ok) return;                                                      // die Kamera selbst wurde negiert

      engine._broadcastEvent('camera_flash', { owner: pi });
      await engine._delay(600);
      ctx.setFlag('_reactionNegated', true);
      ctx.setFlag('_reactionNegatedBy', CARD_NAME);
      if (zusatz) engine.log('chain_closed', { card: CARD_NAME, player: ps.username, extraCost: zusatz });
      await engine._rxAufgeloest(ps, CARD_NAME, rxCast.casterIdx, { heroOwner: rxCast.casterSeite ?? pi });   // schließt ihren Rahmen: spätere Treffer gehören nicht mehr zu ihr
      engine.sync();
    },
  },

  /**
   * Camera only reacts to opponent's reactions in the chain.
   * chainCtx.chain must have a non-initial link owned by the opponent.
   */
  reactionCondition: (gs, pi, engine, chainCtx) => {
    if (!chainCtx?.chain || chainCtx.chain.length < 1) return false;
    const lastLink = chainCtx.chain[chainCtx.chain.length - 1];
    // Must be a non-initial card owned by the opponent
    return !lastLink.isInitialCard && lastLink.owner !== pi
      && istSpellOderArtifact(engine, lastLink.cardName, lastLink.cardType);
  },

  // Not proactively activatable (reaction only)
  canActivate: () => false,
  getValidTargets: () => [],
  targetingConfig: {
    description: 'Cute Camera can only be activated as a Reaction.',
    confirmLabel: 'OK',
    confirmClass: 'btn-info',
    cancellable: true,
    alwaysConfirmable: true,
  },
  validateSelection: () => true,

  /**
   * Called after Camera is added to the chain but before resolution.
   * Prompts owner to pay 3G extra to close the chain.
   */
  onChainAdd: async (engine, pi, chain, myLink) => {
    const ps = engine.gs.players[pi];
    if (!ps) return;

    // Check if player can afford the 3G chain-close cost. „increase this Artifact's Cost by 3": der Preis ist hier schon gebucht, die +3
    // gehoeren zu DERSELBEN Zahlung — Kent-Ruling 2.12.2026 (Kredit nur bei Gold >= 0 zu Beginn der Zahlung): Bezug ist der Kontostand
    // VOR dem Preis (`goldBezugLetzterZahlung`), nicht der danach. Vorher stand hier roh `gold >= 3` (ohne Kreditrahmen).
    const bezugsGold = engine.goldBezugLetzterZahlung(pi, CARD_NAME);
    if (engine.canAffordGold(pi, EXTRA, CARD_NAME, { bezugsGold }) && !engine.goldSpendBlocked(pi)) {   // G1 (A09-11): Goldsperre
      const confirmed = await engine.promptGeneric(pi, {
        type: 'confirm',
        title: 'Cute Camera',
        message: 'Spend 3 Gold extra to prevent further reactions?',
        confirmLabel: '📸 Close it! (3G)',
        cancelLabel: 'No',
        cancellable: true,
        gerrymanderEligible: true, // True "you may" — opt-in 3G chain close.
      });

      if (confirmed) {
        await engine._payCardCost(pi, EXTRA, { cardName: CARD_NAME, bezugsGold });
        myLink.chainClosed = true;
        engine.log('chain_closed', { card: 'Cute Camera', player: ps.username, extraCost: 3 });
        engine.sync();
      }
    }
  },

  /**
   * Resolve: negate the chain link directly below this one.
   * Also plays the camera flash animation.
   */
  resolve: async (engine, pi, selectedIds, validTargets, chain, myIndex) => {
    if (!chain || myIndex === undefined) return;

    // Play camera flash on all screens
    engine._broadcastEvent('camera_flash', { owner: pi });
    await engine._delay(600);

    // Negate the link below me
    if (myIndex > 0) {
      engine.negateChainLink(chain, myIndex - 1);
      engine.log('reaction_negated', {
        negator: 'Cute Camera',
        negated: chain[myIndex - 1]?.cardName,
        owner: pi,
      });
    }
  },
};
