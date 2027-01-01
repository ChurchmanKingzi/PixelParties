// ═══════════════════════════════════════════
//  CARD EFFECT: "Slippery Snowman"
//  Creature (Summoning Magic Lv1, 50 HP — Slippery)
//
//  At the beginning of each of your turns, slide
//  this Creature into the free Support Zone of an
//  adjacent Hero (if possible).
//
//  When this Creature is moved into a different
//  Hero's Support Zone AND no Hero the opponent
//  controls is currently Frozen, you may Freeze
//  the opponent's Hero in the same column as the
//  destination Hero (opp's heroIdx === this
//  Creature's new heroIdx) for 1 turn.
//
//  "May" — the player can decline (the move-effect
//  flow surfaces a confirm prompt). Frozen
//  application uses the standard snowball-burst
//  `freeze` animation.
// ═══════════════════════════════════════════

const { getrageneStatus } = require('./_hooks');   // auch der stillgelegte Frost/Stun von Grand Inquisitor Karian
const { onSlipperyTurnStart, slipperyOnMoveGate } = require('./_slippery-shared');

const CARD_NAME = 'Slippery Snowman';

/** True iff any alive Hero controlled by `oi` is currently Frozen.
 *  Kontrolle statt Seite (Styx 28.9.): „no Hero your opponent controls". */
function oppHasFrozenHero(engine, oi) {
  for (const { hero: h } of engine.heroesControlledBy(oi)) {
    if (!h?.name || h.hp <= 0) continue;
    if (getrageneStatus(h).frozen) return true;
  }
  return false;
}

/** Die Wirkung auf „the opponent's Hero in the same position" (Skill Test: der gewählte Gegner). */
async function gegenueberWirken(ctx) {
  const engine = ctx._engine;
  const pi = ctx.cardOwner;
  const oi = engine.opponentOf(pi);
  // Gate clause from the card text: opp must have zero Frozen
  // Heroes when the move resolves.
  if (oppHasFrozenHero(engine, oi)) return;

  const gegenueber = engine.gegenueberHeld(ctx.card, pi);   // „the opponent's Hero in the same position": Brettseite gegenüber, vom Gegner kontrolliert
  if (!gegenueber) return;
  const { owner: feld, heroIdx: myHeroIdx, hero: oppHero } = gegenueber;
  // Already-immune Hero (Charme Lv3, generic immune status, freeze-
  // immune): skip the prompt rather than offer a fizzle.
  if (oppHero.statuses?.immune || oppHero.statuses?.freeze_immune) return;
  // Re-freeze guard — the opp-has-frozen check above already
  // refuses if THIS Hero is Frozen, but defense-in-depth.
  if (getrageneStatus(oppHero).frozen) return;

  const confirmed = await ctx.promptConfirmEffect({
    title: CARD_NAME,
    message: `Freeze ${oppHero.name} (the Hero in the same column) for 1 turn?`,
    confirmLabel: '❄️ Freeze!',
    cancelLabel: 'No',
    cancellable: true,
  });
  if (!confirmed) return;

  engine._broadcastEvent('play_zone_animation', {
    type: 'freeze', owner: feld, heroIdx: myHeroIdx, zoneSlot: -1,
  });
  await engine._delay(300);

  await engine.addHeroStatus(feld, myHeroIdx, 'frozen', {
    duration: 1,
    appliedBy: pi,
    festesZiel: true,   // nur das Gegenueber — kein anderes Ziel (Als Ruling 9.10.)
  });

  const ps = engine.gs.players[pi];
  engine.log('slippery_snowman_freeze', {
    player: ps?.username, target: oppHero.name, column: myHeroIdx,
  });
  engine.sync();
}

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'freeze' }, impactMs: 260,
  },

  // CPU: confirm this card's beneficial "you may" prompt — the default brain
  // declines cancellable confirms raised outside a card-cast (trigger hook),
  // which would otherwise make this freeze a no-op for the CPU. (The prompt
  // title must equal the card name for this lookup.)
  cpuResponse(engine, kind, promptData) {
    // KEINE !showCard-Bedingung: promptConfirmEffect defaultet showCard
    // inzwischen IMMER auf den Kartennamen — die alte Bedingung war nie
    // erfüllt und der Confirm wurde still declined (Barker-Bugklasse).
    if (promptData?.type === 'confirm') return { confirmed: true };
    return undefined;
  },
  activeIn: ['support'],

  hooks: {
    onTurnStart: onSlipperyTurnStart,

    onCardEnterZone: async (ctx) => {
      if (!slipperyOnMoveGate(ctx)) return;
      const pi = ctx.cardOwner;
      await ctx._engine.mitGewaehltemGegner(pi, CARD_NAME, 'Freeze the Hero in the same position of which opponent?', () => !!ctx._engine.gegenueberHeld(ctx.card, pi), () => gegenueberWirken(ctx));
    },
  },
};
