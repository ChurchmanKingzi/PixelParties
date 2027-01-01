// ═══════════════════════════════════════════
//  CARD EFFECT: "Slippery Whoolmoth"
//  Creature (Summoning Magic Lv5, 120 HP — Slippery)
//
//  If there is at least one Creature in a Support
//  Zone of EACH of your alive Heroes, this
//  Creature's level in your hand becomes 0.
//
//  At the beginning of each of your turns, slide
//  this Creature into the free Support Zone of an
//  adjacent Hero (if possible).
//
//  When this Creature is moved into a different
//  Hero's Support Zone, choose either the
//  opponent's Hero in the same position OR a
//  Creature in one of that Hero's Support Zones,
//  and deal 120 damage to it. The same-column
//  restriction is enforced by the `condition`
//  filter on `promptDamageTarget` — every other
//  Hero / Creature is silently dropped from the
//  picker. Animation: a giant wooly mammoth leg
//  with brown fur slams the target — see
//  `mammoth_stomp` in app-board.jsx.
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');
const { onSlipperyTurnStart, slipperyOnMoveGate } = require('./_slippery-shared');

const CARD_NAME = 'Slippery Whoolmoth';
const HIT_DAMAGE = 120;

/**
 * Liegt in dieser Support Zone eine Creature?
 *
 * Gelesen werden die EFFEKTIVEN Kartendaten der Instanz, nicht der rohe
 * Datenbankeintrag unter `slot[0]`: ein Biomancy-Token steht in der Zone
 * unter dem NAMEN SEINER POTION und ist nur ueber
 * `counters._cardDataOverride` (cardType 'Creature/Token') eine Creature.
 * Wer `cardDB[slot[0]]` fragt, sieht eine Potion und uebergeht jeden
 * Token — Whoolmoths Rabatt griff dadurch nie, wenn ein Held nur einen
 * Token als Creature hatte (und Monster in a Bottle blieb gesperrt).
 */
function slotHoldsCreature(engine, cardDB, ownerIdx, heroIdx, slotIdx, slot) {
  // Z1 (A02-31): `ownerIdx` ist hier die BRETTSEITE der durchsuchten Zone — Instanz ueber die
  // Brettseite, nicht ueber „Besitzer oder Kontrolleur" (sonst trifft eine geliehene Kreatur
  // an gleicher Koordinate der Gegenseite).
  const inst = engine.kreaturAnBrett(ownerIdx, heroIdx, slotIdx);
  const cd = (inst ? engine.getEffectiveCardData(inst) : null) || cardDB[slot[0]];
  return !!cd && hasCardType(cd, 'Creature');
}

/**
 * True iff every ALIVE Hero of `ownerIdx` has at least one Creature
 * (any owner, Tokens included) in their Support Zones. Dead / missing
 * Hero slots are skipped — they can't logically "have a Creature" in a
 * meaningful sense, and gating on them would otherwise lock the discount
 * permanently after a Hero dies.
 */
function eachAliveHeroHasCreature(engine, ownerIdx) {
  const ps = engine.gs?.players?.[ownerIdx];
  if (!ps) return false;
  const cardDB = engine._getCardDB();
  let anyAlive = false;
  // W31a (Al, 22.10.2026: „each of your Heroes" gilt nach aktueller KONTROLLE; auch uebernommene Gegnerhelden zaehlen, ein abgegebener eigener Held nicht):
  // die Helden, die `ownerIdx` kontrolliert, ihre Zonen stehen auf der BRETTSEITE `phys` (eigene Spalte zuerst).
  const helden = engine.heroesControlledBy(ownerIdx).sort((a, b) => (a.physOwner === ownerIdx ? 0 : 1) - (b.physOwner === ownerIdx ? 0 : 1));
  for (const { physOwner: phys, heroIdx: hi, hero } of helden) {
    if (!hero?.name || hero.hp <= 0) continue;
    anyAlive = true;
    const zones = engine.gs.players[phys]?.supportZones?.[hi] || [];
    let hasCreature = false;
    for (let si = 0; si < zones.length; si++) {
      const slot = zones[si];
      if (!slot || slot.length === 0) continue;
      if (slotHoldsCreature(engine, cardDB, phys, hi, si, slot)) { hasCreature = true; break; }
    }
    if (!hasCreature) return false;
  }
  return anyAlive; // No alive Hero → no discount (defensive).
}

/** Die Wirkung auf „the opponent's Hero in the same position" (Skill Test: der gewählte Gegner). */
async function gegenueberWirken(ctx) {
  const engine = ctx._engine;
  const pi = ctx.cardOwner;
  const heroIdx = ctx.cardHeroIdx;
  // Brettseite gegenüber; Held und Creatures zählen nach KONTROLLE (ein Held auf meiner Seite, den der Gegner führt, hat mir gegenüber keinen Gegnerhelden).
  const seite = engine.physicalSide(ctx.card);
  const oppIdx = engine.opponentOf(seite >= 0 ? seite : pi);
  const gegner = engine.opponentsOf(pi);
  const gegenueber = engine.gegenueberHeld(ctx.card, pi, { lebend: false });
  if (!gegenueber) return;   // „the opponent's Hero in the same position … or … one of that Hero's Support Zones"

  // Pre-check: any legal target on the opposite column? If neither
  // the opposite Hero (alive) nor any Creature in their Support
  // Zones exists, the effect fizzles silently — better than opening
  // a forced picker with nothing in it. The picker itself will
  // re-filter via `condition` for the live state.
  const oppPs = engine.gs.players[oppIdx];
  const hasAliveOppHero = gegenueber.hero.hp > 0;
  const cardDB = engine._getCardDB();
  let hasOppCreature = false;
  for (let si = 0; si < (oppPs?.supportZones?.[heroIdx] || []).length; si++) {
    const slot = (oppPs.supportZones[heroIdx] || [])[si] || [];
    if (slot.length === 0) continue;
    if (slotHoldsCreature(engine, cardDB, oppIdx, heroIdx, si, slot)
        && gegner.includes(engine.kontrolleurVon(engine.kreaturAnBrett(oppIdx, heroIdx, si)))) { hasOppCreature = true; break; }
  }
  if (!hasAliveOppHero && !hasOppCreature) return;

  const target = await ctx.promptDamageTarget({
    side: 'enemy',
    types: ['hero', 'creature'],
    damageType: 'creature',   // wie der Treffer unten: Boni des Heroes gelten nicht, die für Creature-Effekte schon
    baseDamage: HIT_DAMAGE,
    // Same-column restriction: only the opposite Hero in
    // Whoolmoth's column, or Creatures hosted in that Hero's
    // Support Zones. Every other target is silently dropped.
    condition: (t) => {
      if (t.owner !== oppIdx) return false;
      if (t.heroIdx !== heroIdx) return false;
      return t.type === 'hero' || t.type === 'equip';
    },
    title: CARD_NAME,
    description: `Deal ${HIT_DAMAGE} damage to the opponent's Hero in this column, or a Creature on it.`,
    confirmLabel: `🐘 Stomp! (${HIT_DAMAGE})`,
    confirmClass: 'btn-danger',
    cancellable: false,   // pflichtwahl: „deal … damage" ohne „may", sie ist schon umgezogen
  });
  if (!target) return;

  const tgtZoneSlot = target.type === 'hero' ? -1 : target.slotIdx;
  // Mammoth-leg stomp animation — sibling of `giant_dino_stomp`,
  // brown fur palette instead of dino scales. See app-board.jsx's
  // `mammoth_stomp` for the renderer.
  engine._broadcastEvent('play_zone_animation', {
    type: 'mammoth_stomp', owner: target.owner,
    heroIdx: target.heroIdx, zoneSlot: tgtZoneSlot,
  });
  await engine._delay(480);

  const source = { name: CARD_NAME, owner: pi, heroIdx };
  if (target.type === 'hero') {
    const h = engine.gs.players[target.owner]?.heroes?.[target.heroIdx];
    if (h && h.hp > 0) {
      // Steht in der Spalte keine Creature, ist der Held das EINZIGE
      // legale Ziel — dann schuetzt weder Submerged noch Dive Down.
      await engine.actionDealDamage(source, h, HIT_DAMAGE, 'creature',
        hasOppCreature ? undefined : { festesZiel: true });
    }
  } else if (target.cardInstance) {
    await engine.actionDealCreatureDamage(
      source, target.cardInstance, HIT_DAMAGE, 'creature',
      { sourceOwner: pi, canBeNegated: true },
    );
  }

  const ps = engine.gs.players[pi];
  engine.log('slippery_whoolmoth_stomp', {
    player: ps?.username, target: target.cardName, damage: HIT_DAMAGE,
    column: heroIdx,
  });
  engine.sync();
}

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'mammoth_stomp' }, impactMs: 260,
  },

  // 'hand' for the in-hand level reduction; 'support' for the
  // turn-start auto-slide + on-move damage trigger.
  activeIn: ['hand', 'support'],

  /**
   * In-hand level rebate. Returns 5 (= card's printed Lv5) when every
   * alive own Hero has a Creature in support — collapsing Whoolmoth's
   * level to 0 so any Hero can cast him without a school stack.
   * Returns 0 otherwise (card stays at printed Lv5).
   *
   * Mirrors Crystal Well's pattern: filter by name so other Lv-5
   * cards in the same hand aren't accidentally rebated.
   */
  reduceCardLevel(cardData, engine, ownerIdx, inst, _heroIdx, evalOpts) {
    if (cardData?.name !== CARD_NAME) return 0;
    if (evalOpts?.pileSide || (evalOpts?.inst && !['hand', 'creationZone'].includes(evalOpts.inst.zone))) return 0;   // nur „in your hand": nicht im Stapel, nicht für eine Karte auf dem Brett
    if (!require('./_hooks').selbstsenkungZaehlt(engine, inst, CARD_NAME, ownerIdx, { zone: 'hand' })) return 0;   // v1293
    return eachAliveHeroHasCreature(engine, ownerIdx) ? 5 : 0;
  },

  hooks: {
    onTurnStart: onSlipperyTurnStart,

    onCardEnterZone: async (ctx) => {
      if (!slipperyOnMoveGate(ctx)) return;
      const pi = ctx.cardOwner;
      await ctx._engine.mitGewaehltemGegner(pi, CARD_NAME, 'Stomp the same position of which opponent?', () => !!ctx._engine.gegenueberHeld(ctx.card, pi, { lebend: false }), () => gegenueberWirken(ctx));
    },
  },
};
