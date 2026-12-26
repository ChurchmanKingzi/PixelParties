// ═══════════════════════════════════════════
//  CARD EFFECT: "Minocrete War Counselor"
//  Creature (Summoning Magic Lv2, Normal) — 100 HP
//
//  EFFECT:
//   "You can only control 1 \"Minocrete War
//    Counselor\".
//    Any damage your other \"War Counselor\"
//    Creatures deal is doubled. You may once per turn
//    choose a target and deal damage to it equal to
//    the amount of damage it already took this turn."
//
//  ── ① Der Verdoppler ──
//  Gilt fuer die ANDEREN Ratgeber, nicht fuer
//  Minocrete selbst — sein eigener Schuss unten wird
//  also nicht verdoppelt. Da jeder Ratgeber auf ein
//  Exemplar begrenzt ist, genuegt der Namensvergleich,
//  um "andere" zu erkennen.
//
//  Zwei Hooks, weil Helden- und Kreaturenschaden
//  verschiedene Wege nehmen (`beforeDamage` bzw.
//  `beforeCreatureDamageBatch`) — dasselbe Paar wie
//  bei Goffs Burn-Verdoppler, an dem ich mich hier
//  orientiert habe.
//
//  ── ② Der Nachschlag ──
//  Schaden in Hoehe dessen, was das Ziel in DIESEM Zug
//  schon genommen hat. Die Engine merkte sich bislang
//  nur den ZUG des letzten Treffers, nicht die Summe —
//  dafuer gibt es jetzt `engine.damageTakenThisTurn()`
//  (siehe `_noteDamageTaken` in _engine.js). Der
//  Zaehler laeuft in der Engine und nicht in dieser
//  Karte, damit auch Schaden mitzaehlt, der VOR
//  Minocretes Erscheinen gefallen ist.
//
//  Ein unversehrtes Ziel bringt 0 — dann ist die
//  Aktivierung gesperrt, statt die Rundennutzung
//  wirkungslos zu verbrennen.
// ═══════════════════════════════════════════

const {
  WC,
  isWarCounselorCreatureName,
  makeSingletonCanSummon,
  waehlbareKreaturen,
  zahleGatheringGebuehr,
} = require('./_war-counselor-shared');
const { schadenKommt } = require('./_hooks');

const { loadCardEffect } = require('./_loader');

const CARD_NAME = 'Minocrete War Counselor';

/**
 * Verdoppeln, aber die Obergrenze der QUELLE achten. Karten, deren Text
 * "cannot exceed N" sagt, exportieren `damageCap` — dann darf auch die
 * Verdopplung nicht darueber (Als Ruling 8.8.: Harpthenean bleibt selbst
 * verdoppelt bei hoechstens 300).
 */
/** Stammt dieser Schaden von einem ANDEREN Ratgeber unter meiner Kontrolle? */
function fromOtherCounselor(engine, source, pi) {
  if (!source?.name) return false;
  if (source.name === CARD_NAME) return false;                 // "other"
  const srcOwner = source.controller ?? source.owner ?? -1;   // Kontrolle vor Brettseite (`ctx.dealDamage` übergibt die Karteninstanz selbst)
  if (srcOwner !== pi) return false;
  return isWarCounselorCreatureName(engine, source.name);
}

/** Traeger der Schadensmarker: Held selbst, Kreatur ihr counters-Objekt. */
function damageBagFor(engine, target) {
  if (!target) return null;
  if (target.hp !== undefined && target.counters === undefined) return target;   // Held
  return target.counters || null;
}

/** Schadenszähler eines Ziels: der Held selbst bzw. die Zähler der Creature. */
function wunde(engine, t) {
  return t.type === 'hero' ? engine.gs.players[t.owner]?.heroes?.[t.heroIdx] : (t.cardInstance?.counters || null);
}

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'battle_axe_cleave' }, impactMs: 260,
  },

  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  activeIn: ['support'],
  creatureEffect: true,

  canSummon: makeSingletonCanSummon(CARD_NAME),

  canActivateCreatureEffect(ctx) {
    // Mindestens ein Ziel, das diesen Zug schon Schaden genommen hat.
    const engine = ctx._engine;
    const gs = engine.gs;
    for (const p of gs.players) {
      for (const hero of (p.heroes || [])) {
        if (hero?.name && hero.hp > 0 && engine.damageTakenThisTurn(hero) > 0) return true;
      }
    }
    for (const inst of (engine.cardInstances || [])) {
      if (inst?.zone === 'support' && engine.damageTakenThisTurn(inst.counters) > 0) return true;
    }
    return false;
  },

  // Welle 10 (Al, Q46): Angebote ausserhalb der normalen Aktivierung (War Council Gathering Place) nur mit einem WÄHLBAREN Ziel, das diesen Zug schon
  // Schaden genommen hat (Helden sind immer wählbar; Kreaturen unter den harten Wahl-Schutzfiltern nicht).
  hasLegalTargetForOffer(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    for (const p of engine.gs.players) {
      for (const hero of (p.heroes || [])) {
        if (hero?.name && hero.hp > 0 && engine.damageTakenThisTurn(hero) > 0) return true;
      }
    }
    for (let o = 0; o < engine.playerCount(); o++) {
      for (const t of waehlbareKreaturen(engine, pi, o)) {
        if (engine.damageTakenThisTurn(t.cardInstance.counters) > 0) return true;
      }
    }
    return false;
  },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const inst = ctx.card;

    const target = await ctx.promptDamageTarget({
      side: 'any',
      types: ['hero', 'creature'],
      damageType: 'creature',
      title: CARD_NAME,
      description: 'Deal damage equal to what the target has already taken this turn.',
      confirmLabel: '🪓 Repeat the blow!',
      confirmClass: 'btn-danger',
      cancellable: true,
      condition: (t) => engine.damageTakenThisTurn(wunde(engine, t)) > 0,   // unverletzte Ziele ausgegraut: dort gäbe es nichts zu wiederholen
      dimUnmetCondition: true,
    });
    if (!target) return false;
    if (!(engine.damageTakenThisTurn(wunde(engine, target)) > 0)) return false;   // vor der Gebühr des War Council
    // Welle 11 (Al, R3): War Council Gathering Place — die 8 Gold werden erst jetzt (Ziel bestätigt, vor der Auflösung) abgezogen.
    if (!(await zahleGatheringGebuehr(engine, inst))) return false;

    let bag = null;
    let hero = null;
    if (target.type === 'hero') {
      hero = gs.players[target.owner]?.heroes?.[target.heroIdx];
      bag = hero;
    } else {
      bag = target.cardInstance?.counters || null;
    }
    const damage = engine.damageTakenThisTurn(bag);
    if (!(damage > 0)) {
      engine.log('minocrete_no_wound', {
        player: gs.players[pi]?.username, target: target.cardName,
      });
      return false;                                  // nichts zu wiederholen
    }

    const tgtZoneSlot = target.type === 'hero' ? -1 : target.slotIdx;
    engine._broadcastEvent('play_zone_animation', {
      // Grosse doppelseitige Streitaxt, die das Ziel spaltet (Als Vorgabe).
      type: 'battle_axe_cleave',
      owner: target.owner, heroIdx: target.heroIdx, zoneSlot: tgtZoneSlot,
    });
    await engine._delay(450);

    if (target.type === 'hero') {
      if (hero && hero.hp > 0) await ctx.dealDamage(hero, damage, 'creature');
    } else if (target.cardInstance) {
      await engine.actionDealCreatureDamage(
        { name: CARD_NAME, owner: pi, heroIdx: inst.heroIdx },
        target.cardInstance, damage, 'creature',
        { sourceOwner: pi, canBeNegated: true },
      );
    }

    engine.log('minocrete_repeat', {
      player: gs.players[pi]?.username, target: target.cardName, damage,
    });
    engine.sync();
    return true;
  },

  /** Vorschau in Zielwahlen (`engine.estimateDamage`): derselbe Faktor wie in den Schadens-Hooks. */
  estimateCreatureDamageBonus: (engine, inst, quelle, damage) => (fromOtherCounselor(engine, quelle, inst.controller ?? inst.owner) ? damage * 2 : damage),

  hooks: {
    /** Heldenschaden anderer Ratgeber verdoppeln. */
    beforeDamage: (ctx) => {
      const inst = ctx.card;
      if (!inst || inst.zone !== 'support') return;
      if (!schadenKommt(ctx)) return;
      if (!fromOtherCounselor(ctx._engine, ctx.source, ctx.cardOwner)) return;
      // Nicht stapeln: eine zweite Minocrete (Kopie, Mimik) verdoppelt
      // denselben Schaden nicht noch einmal.
      if (ctx._minocreteDoubled) return;
      ctx._minocreteDoubled = true;
      // Punkt vor Strich (Al 1.9.): Verdopplung als MULTIPLIKATOR, der
      // Deckel der Quelle bleibt absolut (setAmount) obendrauf.
      ctx.multiplyAmount(2);
      const cap = loadCardEffect(ctx.source?.name)?.damageCap;
      if (typeof cap === 'number' && ctx.amount > cap) ctx.setAmount(cap);
      ctx._engine.log('minocrete_doubled', {
        source: ctx.source?.name, target: ctx.target?.name, newAmount: ctx.amount,
      });
    },

    /** Kreaturenschaden anderer Ratgeber verdoppeln (Stapelpfad). */
    beforeCreatureDamageBatch: (ctx) => {
      const inst = ctx.card;
      if (!inst || inst.zone !== 'support') return;
      for (const e of (ctx.entries || [])) {
        if (e.cancelled) continue;
        if (!schadenKommt(e)) continue;
        if (!fromOtherCounselor(ctx._engine, e.source, ctx.cardOwner)) continue;
        if (e._minocreteDoubled) continue;          // nicht stapeln
        e._minocreteDoubled = true;
        e.multiplyAmount(2);   // Punkt vor Strich; Deckel absolut obendrauf
        { const cap = loadCardEffect(e.source?.name)?.damageCap; if (typeof cap === 'number' && e.amount > cap) e.amount = cap; }
        ctx._engine.log('minocrete_doubled', {
          source: e.source?.name, target: e.inst?.name, newAmount: e.amount,
        });
      }
    },
  },
};
