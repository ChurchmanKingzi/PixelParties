// ═══════════════════════════════════════════
//  CREATURE: "Hipdall, Protector of Coolness"
//  When this Creature is the top of your Coolness
//  Stack, you may summon it as an inherent
//  additional Action from there.
//
//  Once per turn, when a card is removed from your
//  Coolness Stack, you may add it to your hand and
//  place the top of your deck on top of your Stack.
//
//  Als Ruling (Al 26.10.): Das Nachfuellen („if you do") gibt es nur,
//  wenn Hipdalls EIGENES „add it to your hand" wirklich eine Karte auf
//  die Hand bringt. Geht die Karte ohnehin schon auf die Hand (Cool
//  Rescue) oder ist die Hand gesperrt, gibt es keine Frage und keinen
//  Nachschub; der Einmal-Stempel bleibt unberuehrt. Bei liegender
//  Wowhalla gilt der Stack auch leer als vorhanden (Nr. 55): holt
//  Hipdall die LETZTE Karte, kommt die Deckkarte als Ersatz.
// ═══════════════════════════════════════════

const CARD_NAME = 'Hipdall, Protector of Coolness';
const HOPT_KEY  = 'hipdallRecoverThisTurn';

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'coolness_summon' }, impactMs: 260,
  },

  activeIn: ['support', 'coolnessStack'],
  summonableFromCoolnessStack: true,

  /**
   * Resolve the inherent-additional summon from the Coolness Stack.
   * The UI hook on the Stack zone routes the player's confirmation
   * here; we pop the inst, drop it into a chosen support slot, and
   * fire the summon hooks.
   */
  async resolveFromCoolnessStack(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    if (engine.getCoolnessStackTop(pi) !== CARD_NAME) return { aborted: true, reason: 'not_top' };
    return summonFromStack(engine, pi, CARD_NAME);
  },

  hooks: {
    /**
     * Once per turn, when a card leaves OUR Coolness Stack (discard,
     * delete, board), we may instead route
     * it to our hand. Then push top of deck onto the Stack.
     *
     * We listen on onCardLeaveZone — the engine fires it every Stack
     * pop. The naive approach (intercept) is too late; the inst has
     * already moved. Instead we offer a post-hoc "claim it" prompt and
     * apply the redirect by removing from the destination pile/hand
     * and pushing to OUR hand.
     */
    onCardLeaveZone: async (ctx) => {
      if (ctx.cardZone !== 'support') return;
      if (ctx.fromZone !== 'coolnessStack') return;
      if (ctx.fromOwner !== ctx.cardOwner) return;
      // Don't redirect Hipdall summoning itself off the Stack —
      // ctx.card.id refers to OUR (the listener's) inst; the leaving
      // inst is on ctx.card too in the LEAVE_ZONE shape, so a self-
      // self equality is the no-op signal.
      const engine = ctx._engine;
      const pi = ctx.cardOwner;
      const ps = engine.gs.players[pi];
      if (!ps) return;
      // Soft once-per-turn (per Hipdall instance) — two Hipdalls
      // each get their own recovery slot. Pre-check the inst's
      // counter; claim only after the player confirms.
      if (ctx.card?.counters?.[HOPT_KEY] === engine.gs.turn) return;

      // `ctx.cardName` ist der ZUHOERER (Hipdall); die gehende Karte reicht
      // die Engine als `leavingCardName` mit (A04-cute-09).
      const cardName = ctx.leavingCardName;
      if (!cardName) return;
      const toZone = ctx.toZone;
      if (!toZone) return;
      // Auch eine Karte, die vom Stack aufs FELD geht (beschworen, platziert, ausgerüstet), „is removed from your Coolness Stack" (Spielgestalter 23.12.2026) — `gelegt` ist
      // ihre Brett-Instanz; auf die Hand geholt, ist sie vom Feld weg, bevor ihre Eintritts-Effekte laufen. Hipdall fragt nicht für sich selbst.
      const gelegt = ctx.gelegt;
      if (['support', 'permanent'].includes(toZone) && (!gelegt || gelegt.id === ctx.card?.id || gelegt.zone !== 'support')) return;
      // Als Ruling (Al 26.10.): „Hipdall legt nur die oberste Karte auf den Stack, wenn auch wirklich eine Karte auf der Hand ankommt."
      // Landet die Karte ohnehin schon auf der Hand (Cool Rescue: „Add the top card of your Coolness Stack to your hand"), bringt Hipdalls
      // „add it to your hand" nichts Neues -> weder Frage noch Nachfuellen. Dasselbe unter einer Hand-Sperre („cannot add cards to your hand").
      if (toZone === 'hand') return;
      if (engine.handZugangGesperrt(pi)) return;

      // Die Karte muss noch dort liegen: hat ein anderer Hipdall sie in diesem Zug schon zurueckgeholt, gibt es nichts mehr zu fragen
      // (die Frage waere umsonst und braeuchte den Einmal-Stempel dieses Hipdall auf).
      if (toZone === 'discard' && !ps.discardPile.includes(cardName)) return;
      if (toZone === 'deleted' && !ps.deletedPile.includes(cardName)) return;

      const confirmed = await engine.promptGeneric(pi, {
        type: 'confirm',
        title: CARD_NAME,
        message: `${cardName} is leaving your Coolness Stack. Add it to your hand and replace it with the top of your deck?`,
        showCard: CARD_NAME,
        confirmLabel: '🛡️ Recover',
        confirmClass: 'btn-success',
        cancelLabel: 'No',
        cancellable: true,
      });
      if (!confirmed) return; // No commit, no HOPT claim.
      // Commit — stamp the inst's HOPT counter now.
      if (!ctx.card.counters) ctx.card.counters = {};
      ctx.card.counters[HOPT_KEY] = engine.gs.turn;

      if (gelegt) {
        engine._broadcastEvent('play_pile_transfer', {
          owner: pi, fromOwner: engine.physicalSide(gelegt), toOwner: pi, cardName, from: 'support', to: 'hand', fromHeroIdx: gelegt.heroIdx, fromSlotIdx: gelegt.zoneSlot,
          toHandIdx: ps.hand.length, finalHandSize: ps.hand.length + 1, sfx: 'draw',
        });
        engine._removeCardFromState(gelegt);
        engine._untrackCard(gelegt.id);
      }
      // Pull the card back out of the destination pile/hand if it landed.
      let recovered = !!gelegt;
      if (toZone === 'discard') {
        if (await engine.takeFromPile(ps, 'discard', cardName, { source: CARD_NAME, last: true, toHand: true, ohneZugangsFenster: true })) recovered = true;   // v820: Stapel-Schicht
      } else if (toZone === 'deleted') {
        if (await engine.takeFromPile(ps, 'deleted', cardName, { source: CARD_NAME, last: true })) recovered = true;   // v820: Stapel-Schicht
      }
      if (!recovered) return;

      await engine.handZugang(ps, cardName, { von: 'ablage', source: CARD_NAME, ohneInstanz: true, ohneZugangsFenster: true });   // W72a: kommt aus dem Coolness Stack, nicht aus Deck/Ablage (Control Monitors)
      // Move the leaving inst back to hand. ctx.card on a leave-zone
      // hook is the LISTENING inst (Hipdall itself); the leaving
      // inst is exposed differently — we lookup by name+toZone.
      const inst = gelegt ? null : engine.cardInstances.find(c => c.owner === pi && c.name === cardName && c.zone === toZone);
      if (inst) inst.zone = 'hand';
      else engine._trackCard(cardName, pi, 'hand');
      engine.log('hipdall_recover', { player: ps.username, card: cardName });

      // Push top of deck onto the Stack.
      await engine.actionPushDeckTopToCoolnessStack(pi, { source: CARD_NAME, requireStack: true });
    },
  },
};

// Shared helper: summon a Creature off the top of the Coolness Stack.
// Used by Hipdall, Wildur, Swagdri (and any future top-of-Stack summon).
//
// Picker UX matches the Stack-equip flow: highlight every eligible
// Hero AND every free Support Zone on those Heroes. Clicking the Hero
// auto-selects the leftmost free slot; clicking a specific empty slot
// places there directly. No popup gallery.
//
// Eligibility:
//   • Hero must be alive (hp > 0).
//   • Frozen / Stunned / Mummified Heroes cannot summon.
//   • Negated Heroes: effect-only negation summons normally; with the
//     ABILITIES negated (hard form) only Lv-0 Creatures (Welle 12, Al).
//   • Hero must have at least one free Support Zone.
//   • Hero must meet the Creature's level requirement ("summon", Q25).
async function summonFromStack(engine, pi, cardName) {
  const ps = engine.gs.players[pi];
  if (!ps) return { aborted: true, reason: 'no_player' };
  const cardDB = engine._getCardDB();
  const cd = cardDB[cardName];

  const targets = [];
  for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
    const hero = ps.heroes[hi];
    if (!hero?.name || hero.hp <= 0) continue;
    // Welle 11 (Al, R5): „summon" erfordert einen aktionsfähigen Beschwörer (Frozen/Stunned/Webbed/Bound; gleiche Menge wie `canHeroSummon`).
    // Welle 12 (Al, Rückfrage 2): ein Negierter beschwört wieder — Effekt-negiert normal, Abilities-negiert (harte Form) nur Lv-0 (die Ausnahme
    // „Negated + Lv0" gilt wieder): das erledigt die Stufenprüfung `heroMeetsLevelReq` unten (harte Form -> leere Zonenmenge).
    if (!require('./_summon-eligibility').heroAgiert(hero, engine, pi)) continue;   // W20c (Al 20.10.): nur der aktuelle Kontrolleur beschwoert mit dem Helden
    if (engine._isHeroMummified?.(pi, hi)) continue;
    // ★ Al, Welle 9 (Q25): „Sagt der Effekt 'summon', ist das Level nötig, bei
    // 'place' nicht." Hipdall/Swagdri/Wildur werden vom Coolness Stack
    // BESCHWOREN — der Held braucht die Stufe (Wildur Lv1: Summoning Magic 1).
    // (Glorious Rebirth „Place that Creature" bleibt ohne Stufe.)
    if (cd && !engine.heroMeetsLevelReq(pi, hi, cd)) continue;
    // ★ W63a (Al, 22.10.2026: Alices Effekt gilt fuer ALLE Beschwoerungs-Effekte; „erst die geteilte Zone, DANN die erste leere"): freie Zonen UND — mit Alice-Teilung —
    // die Zone einer GLEICHNAMIGEN Creature (`engine.beschwoerZonenFuer`); der Helden-Klick nimmt die erste Zone der Liste, also die geteilte.
    let leftmostFree = -1;
    for (const zz of engine.beschwoerZonenFuer(pi, cardName, { heroIdx: hi, namedHeroesOnly: true })) {
      if (leftmostFree < 0) leftmostFree = zz.slotIdx;
      targets.push({
        id: `equip-${pi}-${hi}-${zz.slotIdx}`,
        type: 'equip',
        owner: pi, heroIdx: hi, slotIdx: zz.slotIdx,
        cardName: '',
        ...(zz.shared ? { shared: true } : {}),
      });
    }
    if (leftmostFree >= 0) {
      targets.push({
        id: `hero-${pi}-${hi}`,
        type: 'hero',
        owner: pi, heroIdx: hi,
        cardName: hero.name,
        _autoSlot: leftmostFree,
      });
    }
  }
  if (targets.length === 0) return { aborted: true, reason: 'no_legal_target' };

  const pick = await engine.promptEffectTarget(pi, targets, {
    maxTotal: 1,   // Einfachauswahl: ein Klick TAUSCHT das Ziel
    title: cardName,
    description: `Summon ${cardName} from the Coolness Stack — pick a Hero (auto-leftmost-free) or a specific empty Support Zone.`,
    confirmLabel: '✨ Summon',
    confirmClass: 'btn-success',
    cancellable: true,
    exclusiveTypes: true,
    maxPerType: { hero: 1, equip: 1 },
  });
  if (!pick || pick.length === 0) return { aborted: true, reason: 'cancelled' };
  const sel = targets.find(t => t.id === pick[0]);
  if (!sel) return { aborted: true, reason: 'invalid_pick' };

  const heroIdx = sel.heroIdx;
  const slotIdx = sel.type === 'hero' ? sel._autoSlot : sel.slotIdx;

  // Fly first (Stack still has card), commit after — see Modnir for
  // the timing rationale.
  const popInst = engine.getCoolnessStackTopInst(pi);
  engine._broadcastEvent('attach_hero_fly', {
    ownerIdx: pi, source: 'coolnessStack', cardName,
    destOwner: pi, destHeroIdx: heroIdx, destZoneSlot: slotIdx,
  });
  await engine._delay(620);

  const popped = await engine.actionPopCoolnessStackTo(pi, 'board', { source: cardName });
  if (!popped) return { aborted: true, reason: 'pop_failed' };
  const placed = engine.safePlaceInSupport(cardName, pi, heroIdx, slotIdx);
  if (!placed?.inst) return { aborted: true, reason: 'placement_failed' };
  placed.inst.zone = 'support';

  engine.sync();
  // Distinct cyan-themed Stack-summon animation — the brass/cyan
  // Coolness palette signals "this Creature came from the Stack",
  // visually separate from a normal hand summon.
  engine._broadcastEvent('play_zone_animation', {
    type: 'coolness_summon',
    owner: pi, heroIdx, zoneSlot: placed.actualSlot,
  });

  if (!(await engine.meldeStackAbgangAufsFeld(pi, popInst, placed.inst))) return { played: true, additionalAction: true };   // Hipdall hat sie auf die Hand geholt
  await engine.runHooks('onPlay', {
    _onlyCard: placed.inst,
    playedCard: placed.inst, cardName,
    zone: 'support', heroIdx, zoneSlot: placed.actualSlot,
    _skipReactionCheck: true,
  });
  await engine.runHooks('onCardEnterZone', {
    enteringCard: placed.inst, cardName,
    toZone: 'support', toOwner: pi, toHeroIdx: heroIdx,
    fromZone: 'coolnessStack',
  });
  // „… summon it as an additional Action from there": eine ausgefuehrte
  // Aktion. Dieser Weg setzt die Karte selbst (nicht ueber
  // `summonCreatureWithHooks`) und meldete sie bisher nirgends — Back to
  // Basics (SC) blieb stehen, Madame Guillotine & Co. sahen nichts.
  await engine.meldeBeschwoerungAlsAktion(pi, heroIdx, cardName, placed.inst);
  return { played: true, additionalAction: true };
}

module.exports._summonFromStack = summonFromStack;
