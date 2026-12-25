// ═══════════════════════════════════════════
//  CARD EFFECT: "Skeleton Demon"  *(BANNED)*
//  Creature (Summoning Magic Lv1, Skeletons) — 50 HP
//
//  Whenever your opponent draws or adds cards to their hand with one
//  of their own effects while you control this Creature, you may
//  choose a target and deal 50 damage TIMES the number of cards to it.
//
//  Hooks (mirrors Analyzer from the Cosmic Depths' trigger gating):
//    • `afterDrawBatch` — einmal je Ziehvorgang eines Effekts (Haupt- und Potion Deck, samt Nomus Zusatzkarte) mit der TATSÄCHLICH
//      gezogenen Menge; nie das Rundeneinkommen. Verhindertes oder ersetztes Ziehen (Intrude, Philosopher's Stone) zählt so von selbst nicht.
//    • `onCardAddedToHand` / `onCardAddedFromDiscardToHand` / `onCardsReturnedToHand` (vom Brett) — melden je Karte; die Karten EINES Effekts werden gesammelt.
//  Ruling (Spielgestalter 22.12.2026): EIN Auslöser je Zieh-/Aufnahme-Vorgang mit 50 × X Schaden (Elixir of Mana mit 3 Spells: ein Treffer mit 150).
//
//  Als Ruling (Al 26.10.): „with one of their own effects" — NUR wenn die Quelle des Effekts dem Ziehenden/Aufnehmenden gehört (`ctx.ausloeserBesitzer`,
//  von der Engine vor der Zuhörer-Runde festgehalten). Zwingt der Demon-Besitzer den Gegner zu ziehen/aufzunehmen (The Sacred Jewel, Pillar of Light,
//  Draw …), löst der Demon NICHT aus.
//
//  All prompts are cancellable ("you may"). The damage source is the
//  Demon's coordinates so animations and source-aware reactions paint
//  on the right side.
//
//  v1443 (Als Befund 26.9.): das Zielpanel zeigt links die Karte, die
//  den Demon ausgeloest hat (`ctx.ausloeserName`, von `runHooks` VOR der
//  Zuhoerer-Runde festgehalten).
// ═══════════════════════════════════════════

const CARD_NAME = 'Skeleton Demon';
const PER_CARD = 50;

/** Die Karte, deren Effekt den Gegner ziehen / aufnehmen liess. */
function ausloeser(ctx) {
  // Rückgabe vom Brett: `by` nennt die zurücknehmende Karte (Winged Skeleton) — der umgebende Effekt ist nur ihr Anlass, oft der des Demon-Besitzers.
  if (ctx.returnedInsts && typeof ctx.by === 'string') return ctx.by.replace(/ \([^)]*\)$/, '');
  if (ctx.ausloeserName) return ctx.ausloeserName;
  if (typeof ctx.source === 'string') return ctx.source;
  return typeof ctx.by === 'string' ? ctx.by.replace(/ \([^)]*\)$/, '') : null;   // z. B. „Deepsea Bats (Bounce-Place)"
}

/**
 * Als Ruling (Al 26.10.): „… draws or adds cards to their hand with one of THEIR OWN effects" — der Demon löst nur aus, wenn die Quelle des Effekts dem Ziehenden /
 * Aufnehmenden selbst gehört. Zieht oder nimmt der Gegner wegen eines Effekts des Demon-Besitzers auf (The Sacred Jewel, Pillar of Light, Draw …), schweigt er.
 * `ctx.ausloeserBesitzer` hält die Engine VOR der Zuhörer-Runde fest (`runHooks`); fehlt die Angabe (kein ambienter Effekt), gilt es wie bisher als eigener Effekt.
 */
function eigenerEffektDesZiehenden(ctx) {
  const besitzer = ctx.ausloeserBesitzer;
  return typeof besitzer !== 'number' || besitzer === ctx.playerIdx;
}

/**
 * Aufnahmen auf die Hand kommen einzeln an (je Karte ein Hook). Die Karten EINES Effekts (gleiche auslösende Karte) werden gesammelt und nach der laufenden Kette als EIN
 * Auslöser abgerechnet („50 damage times the number of cards"). „while you control this Creature": der Demon muss dann noch liegen und wirken.
 */
function sammeln(ctx, art, seite = ctx.playerIdx, name = ctx.addedCardName || ctx.takenCardName || '') {
  const engine = ctx._engine;
  if (engine._inMctsSim || engine._fastMode) return;
  const inst = ctx.card, pi = ctx.cardOwner;
  const key = `${seite}:${ausloeser(ctx) || ''}`;
  const offen = inst._demonOffen || (inst._demonOffen = {});
  // Dieselbe Karte kann sich über ZWEI Meldungen melden (Charme: Zugang + „taken from opponent“; Kit: Zugang + `onCardAddedToHand`): je Name gezählt. Aus Deck, Ablage und vom Brett
  // kommen dagegen immer VERSCHIEDENE Karten (Guardian Beast Shu: eine Kopie aus dem Deck, eine aus der Ablage) — sie zählen zusammen.
  const arten = (offen[key] || (offen[key] = {}))[name] || (offen[key][name] = {});
  const neu = !offen[key]._gemeldet;
  arten[art] = (arten[art] || 0) + 1;
  if (!neu) return;
  Object.defineProperty(offen[key], '_gemeldet', { value: true, enumerable: false });
  engine.queuePostChainAction(async () => {
    const n = Object.values(offen[key] || {}).reduce((sum, a) => sum + Math.max((a.deck || 0) + (a.ablage || 0) + (a.rueckgabe || 0), a.zugang || 0, a.raub || 0), 0);
    delete offen[key];
    if (!n || inst.zone !== 'support' || !engine.cardInstances.includes(inst) || (inst.controller ?? inst.owner) !== pi || engine.isCreatureEffectSuppressed(inst)) return;
    await offerDamage(ctx, n);
  }, { gleichDanach: true });   // auch, wenn die Meldung selbst erst nach der Kette kam (Rocket Fist, Key, Hunting, Homecoming)
}

async function offerDamage(ctx, multiplier) {
  if (multiplier <= 0) return;
  const trigger = ausloeser(ctx);
  const engine = ctx._engine;
  const pi = ctx.cardOwner;
  const heroIdx = ctx.cardHeroIdx;
  const damage = PER_CARD * multiplier;

  const target = await ctx.promptDamageTarget({
    side: 'any',
    types: ['hero', 'creature'],
    damageType: 'creature',
    baseDamage: damage,
    title: CARD_NAME,
    description: (trigger ? `Triggered by ${trigger}. ` : '')
      + `Deal ${damage} damage (${PER_CARD} × ${multiplier}) to a target.`,
    triggerCardName: trigger || undefined,
    confirmLabel: `🩸 Strike! (${damage})`,
    confirmClass: 'btn-danger',
    cancellable: true,
  });
  if (!target) return;

  // Black-flame strike — Skeleton Demon's signature visual. Broadcast
  // BEFORE the damage so the flames are mid-engulf as HP drops. The
  // `black_flame_strike` ANIM_REGISTRY component scales count + size
  // + reach with `intensity`, capped at 5 inside the component. We
  // pass the damage multiplier directly as intensity (1 → small, 5+
  // → engulfs the whole slot). Wait ~450ms so the flames register
  // before the damage / KO routing fires.
  const tgtZoneSlot = target.type === 'hero' ? -1 : target.slotIdx;
  engine._broadcastEvent('play_zone_animation', {
    type: 'black_flame_strike',
    owner: target.owner,
    heroIdx: target.heroIdx,
    zoneSlot: tgtZoneSlot,
    intensity: multiplier,
  });
  await engine._delay(450);

  const sourceCoord = { name: CARD_NAME, owner: pi, heroIdx };
  if (target.type === 'hero') {
    const hero = engine.gs.players[target.owner]?.heroes?.[target.heroIdx];
    if (hero && hero.hp > 0) await ctx.dealDamage(hero, damage, 'creature');
  } else {
    const inst = engine.zielKreatur(target);
    if (inst) {
      await engine.actionDealCreatureDamage(
        sourceCoord, inst, damage, 'creature',
        { sourceOwner: pi, canBeNegated: true },
      );
    }
  }
  engine.log('skeleton_demon_strike', {
    player: engine.gs.players[pi]?.username,
    target: target.cardName,
    damage,
  });
  engine.sync();
}

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'black_flame_strike' }, impactMs: 260,
  },

  activeIn: ['support'],

  hooks: {
    afterDrawBatch: async (ctx) => {
      if (ctx.playerIdx === ctx.cardOwner) return;
      if (!eigenerEffektDesZiehenden(ctx)) return;   // vom Demon-Besitzer erzwungen (Sacred Jewel …): kein Treffer
      await offerDamage(ctx, ctx.amount || 0);
    },
    onCardAddedToHand: async (ctx) => {
      if (ctx.playerIdx === ctx.cardOwner) return;
      if (!eigenerEffektDesZiehenden(ctx)) return;
      sammeln(ctx, 'deck');
    },
    onCardAddedFromDiscardToHand: async (ctx) => {
      if (ctx.playerIdx === ctx.cardOwner) return;
      if (!eigenerEffektDesZiehenden(ctx)) return;
      sammeln(ctx, 'ablage');
    },
    // Aufgedeckte, erzeugte, gestohlene Karten (Birthday Present, Sculpture Theft, Infiltration …)
    onHandZugangPerEffekt: async (ctx) => {
      if (ctx.playerIdx === ctx.cardOwner) return;
      if (!eigenerEffektDesZiehenden(ctx)) return;
      sammeln(ctx, 'zugang');
    },
    // Vom Brett auf die Hand (Deepsea-Tausch, Shapeshift, Wendy, Shu'Chaku, Fun-Fun Circus Director …): auch „adds cards to their hand", wenn er sie selbst zurücknimmt.
    onCardsReturnedToHand: async (ctx) => {
      if (ctx.zugangGemeldet || ctx.ownerIdx === ctx.cardOwner) return;   // `zugangGemeldet`: kam schon über `onCardAddedToHand` (Capture Net)
      const von = ctx.returnedBy ?? ctx.ausloeserBesitzer;
      if (typeof von === 'number' && von !== ctx.ownerIdx) return;       // vom Demon-Besitzer zurückgeschickt: nicht „their own effects"
      for (const inst of ctx.returnedInsts || []) if (!ctx._engine.isTokenCard(inst)) sammeln(ctx, 'rueckgabe', ctx.ownerIdx, inst.name);
    },
    // Aus der HAND des Gegners genommen (Secret Entrance, Loot the Leftovers …); Karten aus seinem Deck melden sich schon oben.
    onCardTakenFromOpponent: async (ctx) => {
      if (ctx.takerPi === ctx.cardOwner || ctx.fromZone !== 'hand') return;
      if (typeof ctx.ausloeserBesitzer === 'number' && ctx.ausloeserBesitzer !== ctx.takerPi) return;
      sammeln(ctx, 'raub', ctx.takerPi);
    },
  },
};
