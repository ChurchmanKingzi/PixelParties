// ═══════════════════════════════════════════
//  CARD EFFECT: "Unsettling Opportunist Vullary"
//  Creature (Summoning Magic Lv 0, 50 HP)
//
//  Two-mode active effect — INDEPENDENT once-
//  per-turn gates. Mode A (attach) does NOT
//  consume the engine's per-instance creatureEffect
//  HOPT (the script stamps `_skipCreatureEffectHopt`
//  on the ctx during the attach), so Mode B can
//  fire the same turn the attach lands. Mode B
//  consumes HOPT normally.
//
//    A) NOT YET ATTACHED:
//       Place a "Cute Princess Mary" from hand
//       or deck underneath this Creature.
//
//    B) MARY ATTACHED:
//       Once per turn, summon a Lv 3 or lower
//       Creature from hand onto Vullary's host
//       Hero, regardless of its level — but the
//       summoned Creature's effects are negated
//       until the start of the controller's
//       NEXT turn.
//
//  While Mary is attached:
//    • +170 HP (current and max).
//    • The bonus mode (B) becomes the active
//      effect.
//
//  The summon bypasses school/level requirements
//  via `actionPlaceCreature` (Welle 10, Q47: die
//  Platzierung zaehlt als Beschwoerung), so a Lv0 host
//  Hero with no Summoning Magic can still drop
//  a Lv3 Creature here. The negation is applied
//  on-place and tied to a buff with
//  `clearCountersOnExpire: ['negated', ...]`
//  scheduled for the controller's next turn-
//  start, so the engine's `_processBuffExpiry`
//  cleanly lifts the negation when the timer
//  hits.
// ═══════════════════════════════════════════

const { isSummonablePileCreature, hasCardType, kreaturZonenZahl } = require('./_hooks');

const ATTACHABLE = 'Cute Princess Mary';
const CARD_NAME  = 'Unsettling Opportunist Vullary';
const NEGATED_BUFF = 'vullary_negated';

function freeHostSlot(ps, heroIdx) {
  const zones = ps.supportZones?.[heroIdx] || [[], [], []];
  for (let z = 0; z < kreaturZonenZahl(zones); z++) {
    if ((zones[z] || []).length === 0) return z;
  }
  return -1;
}

/**
 * ★ W63a (Al, 22.10.2026: Alices Effekt gilt fuer ALLE Beschwoerungs-/Platzierungs-Effekte; „erst die geteilte Zone, DANN die erste leere"):
 * Vullarys Zonen fuer `name` — freie Zonen des Helden und, mit Alice-Teilung, die Zone einer GLEICHNAMIGEN Creature (geteilte zuerst).
 */
function zonenFuer(engine, pi, heroIdx, name, seite = pi) {
  return engine.beschwoerZonenFuer(pi, name, { seite, heroIdx, nurBasis: true, namedHeroesOnly: true });
}

/** „as an additional Action with the corresponding Hero": der Hero der Spalte muss leben, handeln und beschwören können (wie Psychic Scout) — nur Stufe und Schule entfallen. `seite` = seine Brettseite (übernommener Hero: die des Gegners). */
function wirtKannBeschwoeren(engine, pi, heroIdx, seite = pi) {
  const hero = engine.gs.players[seite]?.heroes?.[heroIdx];
  if (!hero?.name || hero.hp <= 0 || engine.gs.players[pi].summonLocked) return false;
  const st = hero.statuses || {};
  if (st.frozen || st.stunned || st.webbed || st.bound || st.berserked) return false;
  const { heroAgiert, heroActionLocked } = require('./_summon-eligibility');
  return heroAgiert(hero, engine, pi) && !heroActionLocked(engine, pi, heroIdx, seite);
}

function levelMaxNCreatureNames(engine, pi, hand, maxLevel, heroIdx = -1, seite = pi) {
  const cardDB = engine._getCardDB();
  const seen = new Set();
  const out = [];
  for (let i = 0; i < (hand || []).length; i++) {
    const cn = hand[i];
    if (seen.has(cn)) continue;
    seen.add(cn);
    const cd = cardDB[cn];
    if (!cd || !isSummonablePileCreature(cd)) continue;
    if (engine.getSummonBlockedFor?.(pi, cn)) continue;   // Grinning Cat auf der Hand, Greatmaw Remora
    // Effective level (handIdx forwarded so per-slot offsets count).
    const lvl = engine.effectiveCardLevel(cd, pi, { handIdx: i });
    if (lvl > maxLevel) continue;
    // „regardless of its level" — nur das LEVEL entfaellt; die kartenseitigen
    // Beschwoerungstore (`canSummon`: Gigantisaurier, Guardian Beasts …) gelten (A07-04).
    if (heroIdx >= 0 && !engine.isCreatureSummonable(cn, seite, heroIdx, seite !== pi ? { beschwoerer: pi } : {})) continue;
    if (heroIdx >= 0 && engine.heldBeschwoerSperre(seite, heroIdx, cd)) continue;   // Cute Crown/Mary: „cannot summon any Creatures except …" (nur das LEVEL entfällt)
    if (heroIdx >= 0 && zonenFuer(engine, pi, heroIdx, cn, seite).length === 0) continue;   // W63a: frei oder (Alice) geteilt
    out.push(cn);
  }
  return out;
}

const { heldHolbar, heldFolgtAbgang } = require('./_dream-lander-shared');   // A07-05

module.exports = {
  activeIn: ['support'],

  attachableHeroes: [ATTACHABLE],

  creatureEffect: true,

  canActivateCreatureEffect(ctx) {
    const engine = ctx._engine;
    const ps = engine.gs.players[ctx.cardOwner];
    if (!ps) return false;

    if (!ctx.card.counters?.attachedHero) {
      return heldHolbar(ctx._engine, ctx.cardOwner, ATTACHABLE);
    }

    // Mode B: Mary attached — summon Lv≤3 Creature with bypass.
    if (!wirtKannBeschwoeren(engine, ctx.cardOwner, ctx.cardHeroIdx, engine.physicalSide(ctx.card))) return false;
    // ★ Spielgestalter 14.12.2026: „as an additional Action" — unter Duignos Sperre bzw. Mission ohne Ladung nicht möglich (Ladung bucht `meldeBeschwoerungAlsAktion`).
    if (engine.zusatzaktionGesperrt(ctx.cardOwner)) return false;
    return levelMaxNCreatureNames(engine, ctx.cardOwner, engine.handUndVorratListe(ctx.cardOwner), 3, ctx.cardHeroIdx, engine.physicalSide(ctx.card)).length > 0;
  },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const ps = engine.gs.players[ctx.cardOwner];

    // Mode A: attach Mary.
    if (!ctx.card.counters?.attachedHero) {
      const ok = await engine.actionAttachHeroToCreature(
        ctx.cardOwner, ATTACHABLE, ctx.card,
        { source: CARD_NAME },
      );
      // Don't burn the once-per-turn creatureEffect slot — Mode B
      // (Lv≤3 bypass-summon) is a SEPARATE once-per-turn gate, and
      // the player should be able to use it the same turn Mary is
      // attached.
      if (ok) ctx._skipCreatureEffectHopt = true;
      return ok;
    }

    // Mode B: bypass-summon a Lv≤3 Creature with negate-until-next-turn.
    const pi = ctx.cardOwner;
    const heroIdx = ctx.cardHeroIdx;
    const seite = engine.physicalSide(ctx.card);   // Spalte des Wirts-Heroes (übernommen: die des Gegners)
    if (!wirtKannBeschwoeren(engine, pi, heroIdx, seite) || engine.zusatzaktionGesperrt(pi)) return false;   // 14.12.2026: s. `canActivateCreatureEffect`
    const eligible = levelMaxNCreatureNames(engine, pi, engine.handUndVorratListe(pi), 3, heroIdx, seite);   // 12.11.: Hand + Crestinas Vorrat
    if (eligible.length === 0) return false;

    const picked = await engine.promptGeneric(pi, {
      type: 'cardGallery',
      cards: eligible.map(cn => ({ name: cn, source: 'hand' })),
      title: CARD_NAME,
      description: 'Summon a Lv 3 or lower Creature regardless of its level. Its effects are negated until the start of your next turn.',
      cancellable: true,
    });
    if (!picked || picked.cancelled || !picked.cardName) return false;

    const chosenName = picked.cardName;
    if (!engine._rxQuelleFuer(ps, chosenName)) return false;   // Hand oder Crestinas Vorrat
    // Re-verify free slot — async prompt could have shifted state.
    const slotNow = await engine.platzAmHeldWaehlen(pi, seite, heroIdx, zonenFuer(engine, pi, heroIdx, chosenName, seite).map(z => z.slotIdx), chosenName, CARD_NAME);
    if (slotNow < 0) return false;

    // Beschwoerungskosten der Kreatur (`beforeSummon`: Opfer, Tribut …) zahlen —
    // `actionPlaceCreature` fuehrt sie nicht aus (A07-04).
    const hookExtras = await engine.platzKosten(chosenName, seite, heroIdx, slotNow, pi, CARD_NAME);
    if (!hookExtras) return false;
    if (!engine._rxQuelleFuer(ps, chosenName)) return false;   // Hand oder Crestinas Vorrat
    if ((engine.gs.players[seite].supportZones?.[heroIdx]?.[slotNow] || []).length > 0 && !require('./_alice-shared').canShareInto(engine, pi, heroIdx, slotNow, chosenName, seite)) return false;   // Kosten koennen den Platz belegt haben (W63a: ausser geteilt)

    // Place — `actionPlaceCreature` bypasses level/school via the
    // placement code path. Welle 10 (Q47): die Platzierung zaehlt als
    // Beschwoerung dieses Zuges (zentral in `actionPlaceCreature`).
    const res = await engine.mitAktionspreis(seite, heroIdx, () => engine.actionPlaceCreature(chosenName, pi, heroIdx, slotNow, {
      ...(seite !== pi ? { heldSeite: seite } : {}),
      source: 'hand',
      sourceName: CARD_NAME,
      countAsSummon: false,
      hookExtras,
      animationType: 'summon',
      // W16d (A07-27): „negate its effects" gilt wie bei Necromancy/The Master's Key schon für den Einsatz-Effekt
      // (Soul-Shard-Texte: „effects don't get negated when summoned by Necromancy") – Negation VOR den Eintritts-Hooks.
      negateEffects: true,
    }));
    if (!res?.inst) return false;

    // Apply the negated counter and a buff that auto-clears it on the
    // controller's next turn start. The engine's `_processBuffExpiry`
    // calls `actionRemoveCreatureBuff`, which honours
    // `clearCountersOnExpire` and removes the listed counters in
    // lockstep with the buff. `negated_placement` parallels the flag
    // `actionPlaceCreature` would set under `negateEffects: true`,
    // keeping placement-style negate state consistent.
    res.inst.counters.negated_placement = 1;   // engine-direkt-ok: Teil der eigenen Beschwörungsregel („negate its effects") an der eben beschworenen Kreatur
    await engine.actionAddCreatureBuff(res.inst, NEGATED_BUFF, {
      // `gs.turn` zaehlt pro Spielerwechsel: naechste eigene Runde = +2.
      expiresAtTurn: engine.gs.activePlayer === pi ? engine.gs.turn + 2 : engine.gs.turn + 1,
      expiresForPlayer: pi,
      fristBeginn: true,   // W68a: „until the beginning of your next turn"
      clearCountersOnExpire: ['negated', 'negated_placement'],
      source: CARD_NAME,
    });

    engine.log('vullary_summon', {
      player: ps.username, summoned: chosenName,
      bypassedLevel: true, negatedUntilTurn: engine.gs.activePlayer === pi ? engine.gs.turn + 2 : engine.gs.turn + 1,
    });
    // „… summon a level 3 or lower Creature … as an additional Action with
    // the corresponding Hero": ist eine ausgefuehrte Aktion. Die Platzierung
    // oben laeuft ueber `actionPlaceCreature` (umgeht Level/Schule) und
    // meldet sie nicht von selbst — Back to Basics (SC) blieb stehen.
    await engine.meldeBeschwoerungAlsAktion(pi, heroIdx, chosenName, res.inst, seite);
    engine.sync();
    return true;
  },

  onAttachHero(engine, ctx) {
    engine.increaseMaxHp(ctx.card, 170);
  },

  cpuMeta: { alwaysCommit: true },

  hooks: {
    // A07-05: der angelegte Held folgt der Kreatur in die Ablage, wenn sie ohne Schadens-Tod geht.
    onCardLeaveZone: heldFolgtAbgang,
  },
};
