// ═══════════════════════════════════════════
//  CARD EFFECT: "Gorinthian War Counselor"
//  Creature (Summoning Magic Lv2, Normal) — 90 HP
//
//  EFFECT:
//   "You can only control 1 \"Gorinthian War
//    Counselor\".
//    While you control at least 2 different \"War
//    Counselor\" Creatures, you may once per turn
//    choose a target, except this Creature, and Stun
//    it for 2 turns. Any damage targets Stunned by
//    this effect would take becomes 0."
//
//  ── Die Bedingung ──
//  Mindestens ZWEI VERSCHIEDENE Ratgeber — Gorinthian
//  selbst zaehlt mit, es braucht also einen Kollegen.
//  Geprueft in `canActivateCreatureEffect`, damit der
//  Effekt gar nicht erst angeboten wird.
//
//  ── Der Schadensschutz ──
//  Der zweite Satz ist kein allgemeiner Stun-Effekt:
//  er gilt NUR fuer Ziele, die DIESER Effekt betaeubt
//  hat. Deshalb setze ich einen eigenen Merker
//  (`_gorinthianStun`) auf das Ziel und pruefe im
//  Schadenspfad gegen den Merker, nicht gegen den
//  Stun-Status. Ein Ziel, das anderweitig betaeubt
//  ist, nimmt weiterhin normal Schaden.
//
//  Der Merker haelt einen Zug-Stempel: gesetzt wird
//  "bis Zug X", passend zu den 2 Zuegen Stun. Laeuft
//  der Stun aus, ist auch der Schutz vorbei — beides
//  endet zusammen, ohne dass ich am Status-Ablauf der
//  Engine mitschreiben muss.
//
//  Umgesetzt in zwei Funktionen, die die Engine im
//  Schadensweg ruft (`heldenSchadenNullen`,
//  `kreaturSchadenNullen`): der Schutz haengt an der
//  Betaeubung, nicht an der liegenden Creature.
//
//  Durchschlagender Schaden ("cannot be reduced or
//  negated") geht vor, wie ueberall.
// ═══════════════════════════════════════════

const {
  WC,
  countDistinctWarCounselors,
  makeSingletonCanSummon,
  zahleGatheringGebuehr,
} = require('./_war-counselor-shared');

const CARD_NAME = 'Gorinthian War Counselor';
const NEEDED_DISTINCT = 2;
const STUN_TURNS = 2;

/**
 * W16c (A06-14, A06-28): "Any damage targets Stunned BY THIS EFFECT would take becomes 0" - der Schutz haengt an der tatsaechlich liegenden
 * Betaeubung, die dieser Effekt gesetzt hat (Status `appliedByCard`): er endet mit ihr (Ablauf nach 2 Zuegen, vorzeitiges Heilen) und
 * entsteht nie, wenn die Betaeubung abgewehrt wurde. Vorher: ein Zug-Stempel `gs.turn + 2`, der einen Zug VOR der Betaeubung endete.
 */
function isShielded(engine, bag) {
  if (!bag) return false;
  // Held: `statuses.stunned` traegt `appliedByCard`; Kreatur (counters): `stunned` + `stunnedAppliedByCard`.
  if (bag.statuses) return !!bag.statuses.stunned && bag.statuses.stunned.appliedByCard === CARD_NAME;
  return !!bag.stunned && bag.stunnedAppliedByCard === CARD_NAME;
}

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'petrify' }, impactMs: 260,
  },

  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  activeIn: ['support'],
  creatureEffect: true,

  canSummon: makeSingletonCanSummon(CARD_NAME),

  canActivateCreatureEffect(ctx) {
    return countDistinctWarCounselors(ctx._engine, ctx.cardOwner) >= NEEDED_DISTINCT;
  },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const inst = ctx.card;

    const distinct = countDistinctWarCounselors(engine, pi);
    if (distinct < NEEDED_DISTINCT) return false;

    const target = await ctx.promptDamageTarget({
      side: 'any',
      types: ['hero', 'creature'],
      damageType: 'status',
      dealsDamage: false,     // reiner Stun — keine Schadensreaktionen wecken
      title: CARD_NAME,
        // Statusangabe fuer den LERNKANAL (Als Vorgabe 9.8.): diese Karte
        // traegt Schaden UND Status. Das Ziel-Gate filtert deshalb NICHT —
        // `classifyTargetTags` stempelt stattdessen `stat:sticks` bzw.
        // `stat:blocked`, damit `targetPriors` je Karte lernt, wie stark
        // das Haften die Schadens-Rangfolge verschiebt.
        appliesStatus: 'stunned',
      description: `Stun a target for ${STUN_TURNS} turns. While Stunned by this effect, any damage it would take becomes 0.`,
      confirmLabel: '🌀 Stun!',
      confirmClass: 'btn-info',
      cancellable: true,
      // "except this Creature" — Gorinthian selbst ist kein Ziel.
      condition: (t) => !(t.type === 'equip' && t.cardInstance?.id === inst?.id),
    });
    if (!target) return false;
    // Welle 11 (Al, R3): War Council Gathering Place — die 8 Gold werden erst jetzt (Ziel bestätigt, vor der Auflösung) abgezogen.
    if (!(await zahleGatheringGebuehr(engine, inst))) return false;

    const tgtZoneSlot = target.type === 'hero' ? -1 : target.slotIdx;
    engine._broadcastEvent('play_zone_animation', {
      // Versteinerung — Gorinthian ist eine Medusa (Als Vorgabe).
      // Dieselbe Animation nutzt Medusa's Curse.
      type: 'petrify',
      owner: target.owner, heroIdx: target.heroIdx, zoneSlot: tgtZoneSlot,
    });
    await engine._delay(420);

    const until = (gs.turn || 0) + STUN_TURNS;   // nur fuers Log; der Schutz liest die liegende Betaeubung (`isShielded`)
    if (target.type === 'hero') {
      const hero = gs.players[target.owner]?.heroes?.[target.heroIdx];
      if (!hero || !(hero.hp > 0)) return false;
      await engine.addHeroStatus(target.owner, target.heroIdx, 'stunned', {
        // `appliedByCard` ausdruecklich: ausgeloest ueber War Council Gathering Place waere die laufende Effektquelle sonst die Area,
        // und der Schutz „Schaden = 0" (`isShielded`) griffe nicht.
        duration: STUN_TURNS, renew: true, appliedBy: pi, appliedByCard: CARD_NAME,   // schon Stunned: der längere Timer gilt, der Schadensschutz kommt dazu (wie Cardinal Beast Baihu)
      });
    } else if (target.cardInstance) {
      const applied = await engine.applyCreatureStatus(target.cardInstance, 'stunned', {
        sourceOwner: pi, duration: STUN_TURNS, renew: true, source: CARD_NAME,
      });
      if (!applied) return false;
    } else {
      return false;
    }

    engine.log('gorinthian_stun', {
      player: gs.players[pi]?.username,
      target: target.cardName, turns: STUN_TURNS, until,
    });
    engine.sync();
    return true;
  },

  // „Any damage targets Stunned by this effect would take becomes 0": hängt an der liegenden Betäubung, nicht an der Creature — die Engine ruft beide direkt nach den
  // `beforeDamage`-/`beforeCreatureDamageBatch`-Hooks, auch wenn Gorinthian besiegt, gefroren oder negiert ist.
  /** Heldenschaden: auf 0, solange der eigene Merker gilt. `hookCtx` = roher Hook-Kontext von `actionDealDamage`. */
  heldenSchadenNullen(engine, hookCtx) {
    const target = hookCtx?.target;
    if (!(hookCtx?.amount > 0) || hookCtx.cancelled || hookCtx.cannotBeReduced || hookCtx.cannotBeNegated) return;   // Durchschlag
    if (!target?.statuses || !isShielded(engine, target)) return;
    hookCtx.amount = 0;
    const seite = engine._findHeroOwner(target);
    engine._broadcastEvent('play_damage_zero', { owner: seite, heroIdx: (engine.gs.players[seite]?.heroes || []).indexOf(target), zoneSlot: -1 });
    engine.log('gorinthian_nullified', { target: target.name, by: CARD_NAME });
  },

  /** Kreaturenschaden laeuft ueber den Stapel — je Eintrag pruefen. */
  kreaturSchadenNullen(engine, entries) {
    for (const e of (entries || [])) {
      if (e.cancelled || !(e.amount > 0) || e.canBeNegated === false) continue;   // Durchschlag
      if (!e.inst || !isShielded(engine, e.inst.counters)) continue;
      e.amount = 0;
      engine.log('gorinthian_nullified', { target: e.inst.name, by: CARD_NAME });
    }
  },
};
