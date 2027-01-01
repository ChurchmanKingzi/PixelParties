// ═══════════════════════════════════════════
//  CARD EFFECT: "Carpet Bomblebee"
//  Creature (Summoning Magic Lv2, Normal, 50 HP)
//
//  Once per turn, when a target your opponent
//  controls is defeated, deal 80 damage to all
//  Heroes your opponent controls.
//
//  Mandatory (no "may") and no target picker —
//  AOE on every live opp Hero. HOPT keyed per
//  inst, same shape as the other Bomblebees.
// ═══════════════════════════════════════════

const { isOpponentTargetDeath, gefallenBei } = require('./_bomblebee-shared');

const CARD_NAME   = 'Carpet Bomblebee';
const DAMAGE      = 80;
const ANIM_TYPE   = 'bomblebee_carpet';
const HOPT_PREFIX = 'carpet-bomblebee';
const teppichMs   = (n) => 620 + (n - 1) * 170;   // die Biene zieht über alle Ziele (app-fx-149: AB_MS + FLUG_MS, je Ziel FOLGE_MS), der Schaden fällt mit der letzten Bombe

async function runOpponentDeathPayload(engine, inst, opts = {}) {
  const gs = engine.gs;
  const pi = inst.controller ?? inst.owner;
  const heroIdx = inst.heroIdx;
  const oi = engine.opponentOf(pi);

  const hoptKey = `${HOPT_PREFIX}:${inst.id}`;
  if (!opts.bypassHopt) {
    if (gs.hoptUsed?.[hoptKey] === gs.turn) return;
  }

  const ops = gs.players[oi];
  if (!ops) return;

  // Kontrolle statt Seite (Styx 28.9.): „all Heroes your opponent controls".
  const heroHits = [];
  for (const { physOwner, heroIdx: hi, hero: h } of engine.heroesControlledBy(oi)) {
    if (!h?.name || h.hp <= 0) continue;
    heroHits.push({ owner: physOwner, hi, hero: h });
  }
  const bullen = engine.heldKreaturenZiele(oi);   // White Sacrificial Bull zählt als Hero
  if (heroHits.length === 0 && bullen.length === 0) return;

  if (!opts.bypassHopt) {
    if (!gs.hoptUsed) gs.hoptUsed = {};
    gs.hoptUsed[hoptKey] = gs.turn;
  }

  const source = {
    name: CARD_NAME, owner: pi,
    heroIdx, cardInstance: inst,
  };

  // Per-hero animation broadcast (the carpet-style cascade is emitted as
  // a sequence of small bursts walking across the opp's side; the client
  // animation component renders the cascade itself).
  const felder = [...heroHits.map(({ owner, hi }) => ({ owner, heroIdx: hi, zoneSlot: -1 })), ...bullen.map((b) => ({ owner: engine.physicalSide(b), heroIdx: b.heroIdx, zoneSlot: b.zoneSlot }))];
  const von = { owner: engine.physicalSide(inst), heroIdx, zoneSlot: inst.zoneSlot };
  // Das erste Ereignis trägt die ganze Strecke (ein Flug für alle), die übrigen sind nur der Rückfall je Ziel.
  felder.forEach((f, i) => engine._broadcastEvent('play_zone_animation', { type: ANIM_TYPE, ...f, von, folge: i, ...(i ? {} : { strecke: felder }) }));
  await engine._delay(teppichMs(felder.length));

  // ★ v1392: über die EINE Stelle für Mehrfachtreffer (Hand-Reaktionen,
  // Interference-Klammer, Heldentreffer) — vorher alles von Hand.
  await engine.dealDamageToTargets(source, [
    ...heroHits.map(({ owner, hi }) => ({ type: 'hero', owner, heroIdx: hi })), ...bullen.map(inst => ({ type: 'creature', inst })),
  ], {
    damage: DAMAGE, damageType: 'creature', hitDelay: 0, surpriseCheck: false,
    istFlaeche: true,   // alle Helden des Gegners = echter Flächenschlag: Redirecting Aura (Umleitung) wird gefragt
  });

  engine.log('carpet_bomblebee_strike', {
    player: gs.players[pi]?.username,
    targets: heroHits.length + bullen.length,
    damage: DAMAGE,
    bypassHopt: !!opts.bypassHopt,
  });
  engine.sync();
}

module.exports = {
  activeIn: ['support'],

  runOpponentDeathPayload,

  hooks: {
    onCreatureDeath: async (ctx) => {
      if (!isOpponentTargetDeath(ctx, ctx.cardOwner)) return;
      await ctx._engine.gegenGegner(ctx.cardOwner, gefallenBei(ctx), () => runOpponentDeathPayload(ctx._engine, ctx.card));
    },
    onHeroKO: async (ctx) => {
      if (!isOpponentTargetDeath(ctx, ctx.cardOwner)) return;
      await ctx._engine.gegenGegner(ctx.cardOwner, gefallenBei(ctx), () => runOpponentDeathPayload(ctx._engine, ctx.card));
    },
  },
};
