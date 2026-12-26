// ═══════════════════════════════════════════
//  CARD EFFECT: "Divine Gift of Time"
//  Spell (Magic Arts Lv2, Reaction)
//
//  Once per game (shared "Divine Gift" key).
//  Triggers from hand when 1+ cards are sent to
//  the controller's discard pile from anywhere.
//  Adds those cards to hand instead.
//
//  ★ W14b (Q150, Al: „Gift of Time soll auf **alles** reagieren
//  können, was den Discard erreicht, inklusive zerstörter
//  Equips/Attachments oder genutzter Surprises!"): die ENGINE meldet
//  jede Karte, die in die Ablage des Spielers gelangt (`push`/`unshift`
//  des Ablagestapels → `engine._ablageMeldung` → `onCardsSentToDiscard`
//  unten), also auch gewirkte Zauber, zerstörte Ausrüstung/Attachments,
//  ausgelöste Surprises, Tränke, Artefakte. Die drei Hooks unten bleiben
//  als Netz (Stapel ersetzt, Hook-Kontext); doppelt Gemeldetes zählt
//  einmal (`dedupeBatch`).
//
//  Triggering paths covered (historisch, jetzt Teilmenge):
//    • Mill (deck → discard) — `onMill` hook,
//      delivered as a batch from `actionMillCards`
//      so multi-card mills coalesce naturally.
//    • Discard (hand → discard) — `onDiscard`
//      hook, fired per-card by
//      `actionDiscardHandCard` and
//      `actionDiscardCards`. Multi-card forced
//      discards funnel through the same queue
//      and resolve as one batch.
//    • Creature death (board → discard) —
//      `onCreatureDeath` hook fires per dead
//      creature; same queue.
//
//  Single-prompt-per-batch:
//  -------------------------
//  Multiple per-card hook fires from the same
//  engine action are queued and resolved together
//  once the sending effect is done (post-chain
//  step, `queuePostChainAction`). The player
//  sees ONE confirmation listing all rescuable
//  cards; on confirm, the entire batch is spliced
//  out of discard and pushed to hand.
//
//  ★ W21a (Al, 20.10.2026: ja): wie jede Hand-Reaktion braucht Time einen Wirker-Helden mit Magic Arts 2
//  (eigener oder uebernommener; Schule/Stufe von ihm, Hand/Wisdom vom Kontrolleur).
//
//  Time has no proactive hand-play path —
//  `spellPlayCondition` refuses normal hand plays
//  so the player never spends an Action playing it
//  from hand.
// ═══════════════════════════════════════════

const CARD_NAME = 'Divine Gift of Time';

/**
 * Push card names into the player's pending rescue queue and schedule
 * a single resolver. Calls during the same effect add to the same
 * queue, so everything that effect sends to the discard pile (mill
 * batch, multi-discard, mass kill) gets one consolidated prompt.
 */
function queueTimeRescue(engine, ps, pi, names, viaPush) {
  if (!ps) return;
  if (ps._oncePerGameUsed?.has('divineGift')) return;
  // Time must still be in hand to spend.
  if (!engine._rxQuelleFuer(ps, CARD_NAME)) return;   // Hand oder Crestinas Vorrat
  // ★ W21a (Al, 20.10.2026: „ja"): ohne einen Wirker-Helden mit Magic Arts 2 (eigener oder uebernommener) wird die Karte nicht angeboten.
  if (!engine.hookReaktionWirkerVorhanden(pi, CARD_NAME)) return;
  // Defensive — bail if there are no rescuable names.
  const cleaned = (names || []).filter(Boolean);   // auch eine zweite Gift of Time; die gespielte selbst fragt nie (`divineGift` ist dann verbraucht)
  if (cleaned.length === 0) return;

  if (engine.darkOceanBlocksReaction(pi, null)) return;   // Dark Ocean: keine Antwort auf den Effekt einer gegnerischen Creature
  const von = engine._currentEffectSource?.owner;
  if (Number.isInteger(von)) (engine._timeQuelle || (engine._timeQuelle = {}))[pi] = von;

  const qKey = viaPush ? '_timeRescuePushQueue' : '_timeRescueQueue';
  if (!ps[qKey]) ps[qKey] = [];
  for (const n of cleaned) ps[qKey].push(n);

  // Bewertungsproben (Rollouts) laufen auf einem Schnappschuss — dort wird nichts gefragt.
  if (engine._fastMode || engine._inMctsSim) return;
  // „When 1 or more cards are sent": EINE Frage für alles, was derselbe Effekt schickt. Gefragt wird, sobald der auslösende Effekt fertig ist (Nach-Ketten-Aktion) — ein Zeitgeber
  // ging in den Wartezeiten zwischen zwei Karten dazwischen (Pillage, Heldentod mit mehreren Equipments): die erste Karte wurde allein gerettet, der Rest blieb liegen.
  const offen = engine._timeRettungFn || (engine._timeRettungFn = {});
  if (offen[pi] && (engine._postChainActions || []).includes(offen[pi])) return;
  offen[pi] = () => jetztFragen(engine, pi);
  engine.queuePostChainAction(offen[pi]);
}

/**
 * Die gesammelten Karten jetzt anbieten. Sonst ruft das die Nach-Ketten-Aktion; eine Karte, die sich im selben Effekt an der eben abgeworfenen Karte bedient (I Found You!), ruft es
 * vorher — Divine Gift of Time geht vor (Spielgestalter 23.12.2026). Liefert die geretteten Kartennamen.
 */
async function jetztFragen(engine, pi) {
  const ps = engine.gs.players[pi];
  if (!ps) return [];
  const batch = dedupeBatch(ps._timeRescuePushQueue || [], ps._timeRescueQueue || []);
  ps._timeRescueQueue = [];
  ps._timeRescuePushQueue = [];
  const quelle = engine._timeQuelle?.[pi];   // wessen Karte/Effekt die Karten geschickt hat (Cute Camera: „in reaction to your card or effect")
  if (engine._timeQuelle) delete engine._timeQuelle[pi];
  if (batch.length === 0 || engine.gs.result) return [];
  try { return (await tryTimeRescue(engine, pi, ps, batch, quelle)) || []; }
  catch (err) { engine.log('divine_gift_time_error', { err: err?.message }); return []; }
}

/**
 * Zentrale Meldung (push) plus Hook-Meldungen: was beide melden, zählt einmal. Je Name zählt die Hook-Menge nur über die
 * Push-Menge hinaus (Hook ohne Push = Stapel wurde ersetzt / Weg ohne push).
 */
function dedupeBatch(pushed, hooked) {
  const out = pushed.slice();
  const cnt = new Map();
  for (const n of pushed) cnt.set(n, (cnt.get(n) || 0) + 1);
  for (const n of hooked) {
    if ((cnt.get(n) || 0) > 0) cnt.set(n, cnt.get(n) - 1);
    else out.push(n);
  }
  return out;
}

async function tryTimeRescue(engine, pi, ps, names, ausloeser) {
  // Re-validate each guard before the prompt — board could have
  // shifted since the events that filled the queue.
  if (ps._oncePerGameUsed?.has('divineGift')) return;
  if (!engine._rxQuelleFuer(ps, CARD_NAME)) return;
  if (!engine.hookReaktionWirkerVorhanden(pi, CARD_NAME)) return;   // W21a: Wirker-Held mit passender Schule/Stufe (Board kann sich verschoben haben)

  // Unter einer Hand-Sperre (Rain of Spores, Siege …) käme nichts auf die Hand: nicht anbieten.
  if (engine.handZugangGesperrt(pi) || engine._isSearchBlocked(pi, {}, 'discard')) return;

  // Only names actually still in discard are rescuable. A name might
  // have landed in discard and then been moved out again by another
  // effect (e.g. Spontaneous Reappearance) before the prompt opens.
  const inDiscard = [];
  const rest = (ps.discardPile || []).slice();
  for (const name of names) {
    const i = rest.lastIndexOf(name);
    if (i >= 0) { rest.splice(i, 1); inDiscard.push(name); }
  }
  if (inDiscard.length === 0) return;

  // Build a clean message naming every rescuable card. Multi-card
  // batches list them; a single card uses the original wording.
  const message = inDiscard.length === 1
    ? `${inDiscard[0]} was sent to your discard pile! Use Divine Gift of Time to add it to your hand instead?`
    : `${inDiscard.length} cards (${inDiscard.join(', ')}) were sent to your discard pile! Use Divine Gift of Time to add them all to your hand instead?`;

  const confirmed = await engine.promptGeneric(pi, {
    type: 'confirm',   // kein „may": Handkarte spielen entscheidet nur ihr Besitzer (nicht Gerrymander)
    title: CARD_NAME,
    message,
    confirmLabel: '⏳ Rewind!',
    cancelLabel: 'No',
    cancellable: true,
  });
  if (!confirmed || confirmed.cancelled) return;

  // Re-validate post-prompt.
  if (ps._oncePerGameUsed?.has('divineGift')) return;
  if (!engine._rxQuelleFuer(ps, CARD_NAME)) return;

  // ★ W21a: Wirker waehlen (2+ Wirker: Picker; Abbruch = nichts passiert), vor jeder Zahlung.
  const _wirkerPlan = await engine.hookReaktionWirkerWaehlen(pi, CARD_NAME);
  if (!_wirkerPlan) return;
  if (ps._oncePerGameUsed?.has('divineGift')) return;
  if (!engine._rxQuelleFuer(ps, CARD_NAME)) return;

  // Mark Divine Gift used now to block re-entry.
  if (!ps._oncePerGameUsed) ps._oncePerGameUsed = new Set();
  ps._oncePerGameUsed.add('divineGift');
  // ★ W21a: Wisdom-Abwurf des Wirkers (Hand des Kontrolleurs), solange Time selbst noch auf der Hand liegt (zaehlt nicht als Abwurf).
  await engine.hookReaktionWisdomZahlen(pi, CARD_NAME, _wirkerPlan);

  // Ausspielen: Time verlässt zuerst die Hand (direkt in die Ablage, ohne Abwurf-Hook), dann darf der Gegner auf die gespielte Reaction antworten.
  const q = engine._rxQuelleFuer(ps, CARD_NAME);   // Hand oder Crestinas Vorrat
  const ti = q ? q.idx : -1;
  if (q) {
    // Einsatz-Beleg für den Trainings-Recorder: gezählt wird über `afterSpellResolved`, das der Abschluss (`_rxAufgeloest` unten) feuert.
    const stapel = engine.rxStapel(q, CARD_NAME, _wirkerPlan.casterSeite ?? pi, _wirkerPlan.casterIdx);   // Atta: gelöscht statt Ablage
    engine._broadcastEvent('play_pile_transfer', {
      owner: pi, cardName: CARD_NAME,
      from: q.ausVorrat ? 'creation' : 'hand', to: stapel,
      fromHandIdx: ti, asPlay: true,
    });
    engine.rxNimm(ps, q);
    engine.legeInStapel(engine._rxAblagePs(ps, CARD_NAME, q), stapel, CARD_NAME);   // W3/W5a: Stapel des permanenten Besitzers
    // ★★ v1222: Abgleich SOFORT nach dem Hand-Abgang. Der Client verdeckt den
    // Startplatz der abfliegenden Karte nur, solange die Hand noch so
    // gross ist wie beim Abflug — bleibt der `sync` aus, taucht sie
    // nach dem Flug wieder auf (Als Befund 18.9. zu „Dive Down").
    engine.sync();
    const timeInst = q.ausVorrat ? null : engine.entnommeneHandinstanz(pi, CARD_NAME);
    if (timeInst) timeInst.zone = stapel;
  }

  engine._broadcastEvent('card_reveal', { cardName: CARD_NAME, playerIdx: pi });
  // Aus der Hand gespielter Reaction-Spell: das Gegenreaktions-Fenster (The Master's Plan, Cute Camera, Front Soldier, Silence …). Negiert → nichts kommt zurück, die Karte bleibt verbraucht.
  if (await engine._reaktionGespielt(pi, CARD_NAME, 'Spell', { casterIdx: _wirkerPlan.casterIdx, casterSeite: _wirkerPlan.casterSeite, sourceOwner: ausloeser })) { engine.sync(); return []; }

  // Screen-wide clock-rewinding burst — fires once per activation,
  // regardless of batch size. Plays in parallel with the per-card
  // discard→hand flights below; the clock visual sits at the center
  // while the cards stream out from the discard pile.
  engine._broadcastEvent('divine_time_rewind');
  await engine._delay(300);

  // Per-card discard→hand flight. Broadcasting BEFORE the state
  // mutation lets the client capture both source (discard pile) and
  // target (hand) DOM rects synchronously — the overlay then animates
  // independently while we mutate. The hand-grew watcher's
  // suppression counter (`pileTransferToHandPendingMeRef` /
  // `Opp`Ref`) is bumped automatically by the `play_pile_transfer`
  // handler, so the auto-flight watcher won't double up the visual.
  const rescued = [];
  const nochDa = (ps.discardPile || []).slice();
  const holen = inDiscard.filter(n => { const i = nochDa.lastIndexOf(n); if (i < 0) return false; nochDa.splice(i, 1); return true; });   // eine Gegenreaktion kann die Ablage verändert haben
  const vorher = (ps.hand || []).length;
  holen.forEach((name, i) => engine._broadcastEvent('play_pile_transfer', {
    owner: pi, cardName: name, from: 'discard', to: 'hand', toHandIdx: vorher + i, finalHandSize: vorher + holen.length,
  }));

  // Move each rescuable name from discard to hand. Use `lastIndexOf`
  // so we splice the most recently added copy (matches the natural
  // "the card that just landed" semantics for duplicates).
  for (const name of holen) {
    const _taken_idx = await engine.takeFromPile(ps, 'discard', name, { source: CARD_NAME, last: true, toHand: true });   // v820: Stapel-Schicht
    if (!_taken_idx) continue;
    await engine.handZugang(ps, name, { von: 'ablage', source: CARD_NAME, ohneInstanz: true });
    // Re-anchor a tracked instance from 'discard' to 'hand'. If none
    // exists (e.g. raw push paths that don't call _trackCard), create
    // a fresh hand instance.
    const discardInst = engine.cardInstances.find(c =>
      c.owner === pi && c.zone === 'discard' && c.name === name
    );
    if (discardInst) discardInst.zone = 'hand';
    else engine._trackCard(name, pi, 'hand');
    rescued.push(name);
  }

  engine.log('divine_gift_time', {
    player: ps.username,
    rescued,
    count: rescued.length,
  });
  engine.sync();
  // Hold long enough for the discard→hand flights (≈700ms) to land
  // before the engine resumes. The screen-wide clock keeps animating
  // for ~1s more on its own — no need to block the engine that long.
  await engine._delay(800);
  // Abschluss wie jede andere Reaction: „after using a Spell", Hat of Madness, The Stormblade … (Spielgestalter 23.12.2026: bei ALLEN Reactions)
  await engine._rxAufgeloest(ps, CARD_NAME, _wirkerPlan.casterIdx, { heroOwner: _wirkerPlan.casterSeite });
  return rescued;
}

module.exports = {
  jetztFragen,
  // CPU: confirm this reaction's "rewind?" prompt — the default brain
  // declines cancellable confirms outside a card-cast (discard trigger), so
  // without this it never fires. Recovering discarded cards to hand is pure
  // upside. (Title must equal the card name for this lookup.)
  cpuResponse(engine, kind, promptData) {
    // KEINE !showCard-Bedingung: promptConfirmEffect defaultet showCard
    // inzwischen IMMER auf den Kartennamen — die alte Bedingung war nie
    // erfüllt und der Confirm wurde still declined (Barker-Bugklasse).
    if (promptData?.type === 'confirm') return { confirmed: true };
    return undefined;
  },
  // ★ W14b (Q150): Meldung der Engine für JEDE Karte, die in die Ablage von `pi` gelangt (`engine._ablageMeldung`).
  onCardsSentToDiscard(engine, pi, names) {
    queueTimeRescue(engine, engine.gs.players[pi], pi, names, true);
  },
  oncePerGame: true,
  oncePerGameKey: 'divineGift',
  activeIn: ['hand'],
  reactFromCreation: true,   // 11.11.: Hook-Reaktion aus der Hand gilt auch aus Crestinas Vorrat (Extra-Hand)

  // Time has no proactive hand-play path. The reactive hooks below
  // are the only way to activate it — keep it locked out of normal
  // Spell play UI.
  spellPlayCondition: () => false,

  hooks: {
    /**
     * Mill (deck → discard). `actionMillCards` fires this hook ONCE
     * per mill operation with the full `milledCards` array, so a
     * single multi-card mill produces one prompt naturally.
     */
    onMill: async (ctx) => {
      if (ctx.playerIdx !== ctx.cardOwner) return;
      if (ctx.deleteMode) return;   // aus dem Deck GELÖSCHT: nichts kam in die Ablage („sent to your discard pile")
      const names = ctx.milledCards || [];
      if (names.length === 0) return;
      queueTimeRescue(ctx._engine, ctx.players[ctx.cardOwner], ctx.cardOwner, names);
    },

    /**
     * Discard (hand → discard). Fires per-card from
     * `actionDiscardHandCard` / `actionDiscardCards`. Multi-card
     * forced discards funnel through the queue's post-chain step
     * so the player sees one consolidated prompt.
     */
    onDiscard: async (ctx) => {
      if (ctx.playerIdx !== ctx.cardOwner) return;
      // `ctx.cardName` ist im Listener der Name der LAUSCHENDEN Karte (Time selbst, wird unten ausgefiltert) — der abgeworfene steht in `discardedCardName`.
      const name = ctx.discardedCardName || ctx.cardName;
      if (!name) return;
      queueTimeRescue(ctx._engine, ctx.players[ctx.cardOwner], ctx.cardOwner, [name]);
    },

    /**
     * Creature death (board → discard). The corpse lands in the
     * ORIGINAL owner's discard pile, regardless of who controlled
     * the creature when it died. We rescue only when that landing
     * pile is Time's controller's pile.
     */
    onCreatureDeath: async (ctx) => {
      const c = ctx.creature;
      if (!c) return;
      // D1 (Baustein-Phase): wird der Kadaver GELOESCHT (Ghazma, Ankhota, Root, Vacarn, Bonegrinder …), beansprucht oder gerettet, kommt er nie in die Ablage —
      // `ziel` nennt, wohin die Karte ging (fehlt es, wie bisher annehmen: Ablage). Sonst bot Time eine aeltere gleichnamige Karte aus der Ablage an.
      if (c.ziel !== undefined && c.ziel !== 'discard') return;
      const corpseOwner = c.originalOwner ?? c.owner;
      if (corpseOwner !== ctx.cardOwner) return;
      const name = c.name || c.cardName;
      if (!name) return;
      queueTimeRescue(ctx._engine, ctx.players[ctx.cardOwner], ctx.cardOwner, [name]);
    },
  },
};
