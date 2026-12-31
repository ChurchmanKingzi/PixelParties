// ═══════════════════════════════════════════
//  CARD EFFECT: "Baby Spider"
//  Creature (Summoning Magic Lv0, Normal) — 10 HP
//
//  "While you control another 'Spider' Creature, summoning this
//   Creature counts as an additional Action. You can only summon 1
//   'Baby Spider' with this effect per turn. You may sacrifice this
//   Creature to immediately activate a Surprise in one of your
//   Heroes' Surprise Zones as if any target had met its activation
//   condition."
//
//  Mechanics
//  ─────────
//   • Lv0 SM — no level gate. The "additional Action" path is a pure
//     action-economy bypass: when controller has ANOTHER Spider
//     Creature on board AND this turn's inherent-summon hasn't been
//     used yet, the engine takes the free path.
//   • Per-turn inherent cap is tracked on the player state
//     (`_babySpiderInherentUsedTurn`) — bumped in `beforeSummon` when
//     the engine is about to take the inherent path. Subsequent
//     Baby Spider summons this turn cost an Action (normal Lv0
//     summon, which always succeeds).
//   • Active effect (`creatureEffect`) = sacrifice Baby Spider →
//     force-activate a Surprise on any of the controller's Heroes
//     (Ruling 2.12.2026: auch eine verdeckte Surprise in Bakhms Support
//     Zone — „Bakhms Support Zones gelten komplett als Surprise Zones,
//     wenn Surprises face-down darin sind"; Bakhm-Slot-Aktivierungsweg),
//     bypassing the surprise's natural trigger condition. Follows
//     the SAME pattern as Telekinesis (canonical "force-trigger a
//     Surprise" reference): builds the eligible Surprise list via
//     the standard `promptEffectTarget` picker, then calls
//     `engine._activateSurprise(..., { telekinesis: true })` so
//     scripts that read `sourceInfo.telekinesis` (Booby Trap's
//     "pick any target" branch, Magic Mirror's reflection
//     refusal, etc.) compose correctly.
// ═══════════════════════════════════════════

const { anyName } = require('./_alias-name');   // Shroomasaur: Zusatzname zählt für Namensfamilien
const { loadCardEffect } = require('./_loader');
const { isSpiderCreature } = require('./_spider-shared');

const CARD_NAME = 'Baby Spider';

/**
 * True iff `pi` controls at least one Spider Creature that ISN'T this
 * Baby Spider (the card text reads "another 'Spider' Creature").
 */
function controlsAnotherSpider(engine, pi, selfId = null) {
  for (const inst of engine.creaturesMitHeld()) {
    if ((inst.controller ?? inst.owner) !== pi) continue;
    if (inst.zone !== 'support') continue;
    if (inst.faceDown) continue;
    // W16c (A05-26): nur DIESE Karte selbst ist nicht "another" - eine schon liegende (andere) Baby Spider zaehlt.
    if (selfId != null && inst.id === selfId) continue;
    if (anyName(inst, (n) => isSpiderCreature(n, engine))) return true;
  }
  return false;
}

/** Has the inherent path already been used this turn? */
function inherentUsedThisTurn(gs, pi) {
  return gs.players[pi]?._babySpiderInherentUsedTurn === gs.turn;
}

/**
 * Build the target list of own face-down Surprises the activator can
 * force-trigger. Mirrors Telekinesis's eligibility gate: living host
 * Hero, not Frozen/Stunned/Webbed, surprise opts in via
 * `canTelekinesisActivate !== false`, and the host Hero
 * legitimately meets the surprise's school/level via
 * `_canHeroActivateSurprise`.
 * ★ Ruling 2.12.2026 (Spielgestalter: „Bakhms Support Zones gelten komplett als Surprise Zones, wenn Surprises face-down darin sind"): auch die verdeckten
 * Surprises in den Support Zones eines Bakhm (Einträge `isBakhmSlot` des Aktivierungs-Sammlers — mit seiner Statussperre, ohne fremd gelegte Karten wie Rha'Bis).
 * Ziel-ID `equip-<seite>-<hi>-<slot>`; aktiviert wird über den Bakhm-Slot-Weg (`isBakhmSlot`, die Creature dreht sich an ihrem Platz um).
 */
/**
 * Heroes, die eine Surprise benutzen können: ihr eigener Hero und — mit Brain Spider („all Heroes you control can activate Surprises in any of your other Heroes' Surprise
 * Zones as if they were placed in theirs", Spielgestalter 22.12.2026: gilt auch für Baby Spider) — jeder andere eigene Hero. `opts` für `_activateSurprise`.
 */
function nutzerFuer(engine, pi, e) {
  const seite = e.seite ?? pi;
  const kann = (hi, extra) => {
    const h = engine.gs.players[seite]?.heroes?.[hi];
    if (!h?.name || h.hp <= 0 || h.statuses?.frozen || h.statuses?.stunned || h.statuses?.webbed) return false;
    return !!engine._canHeroActivateSurprise(seite, hi, e.cardName, extra);
  };
  const out = [];
  if (kann(e.heroIdx, { reaktor: pi, ...(e.isBakhmSlot ? { isBakhmSlot: true } : {}) })) {
    out.push({ seite, heroIdx: e.heroIdx, opts: e.isBakhmSlot ? { isBakhmSlot: true, bakhmZoneSlot: e.zoneSlot } : {} });
  }
  if (engine._controllerHasBrainSpider(pi)) {
    for (let hi = 0; hi < (engine.gs.players[seite]?.heroes || []).length; hi++) {
      if (hi === e.heroIdx || !kann(hi, { reaktor: pi })) continue;
      out.push({ seite, heroIdx: hi, opts: e.isBakhmSlot ? { bakhmWirt: { seite, heroIdx: e.heroIdx, zoneSlot: e.zoneSlot } } : { hostHeroIdx: e.heroIdx } });
    }
  }
  return out;
}

function getEligibleTargets(engine, pi) {
  const gs = engine.gs;
  const ps = gs.players[pi];
  if (!ps) return [];
  const targets = [];
  // Als Vorgabe 29.9.: „one of your Heroes" = nach Kontrolle, auch die
  // Zone eines geliehenen Helden; `owner` = Brettseite der Zone.
  for (const e of engine._getAllSurpriseEntries(pi)) {
    const seite = e.seite ?? pi;
    const hi = e.heroIdx;
    const cardName = e.cardName;
    const script = loadCardEffect(cardName);
    if (!script?.isSurprise || e.offen) continue;   // offen liegend (Spider Silk Bridge) = schon ausgelöst
    if (script.canTelekinesisActivate === false || typeof script.onSurpriseActivate !== 'function') continue;
    if (typeof script.canTelekinesisActivate === 'function'
        && !script.canTelekinesisActivate(engine, pi)) continue;
    const nutzer = nutzerFuer(engine, pi, e);
    if (nutzer.length === 0) continue;
    if (e.isBakhmSlot) {
      targets.push({
        id: `equip-${seite}-${hi}-${e.zoneSlot}`,
        type: 'equip',
        owner: seite,
        heroIdx: hi,
        slotIdx: e.zoneSlot,
        cardName,
        isBakhmSlot: true,
        bakhmZoneSlot: e.zoneSlot,
        nutzer,
      });
      continue;
    }
    targets.push({
      id: `surprise-${seite}-${hi}`,
      type: 'surprise',
      owner: seite,
      heroIdx: hi,
      cardName,
      nutzer,
    });
  }
  return targets;
}

module.exports = {
  activeIn: ['support'],
  creatureEffect: true,

  /**
   * Free additional-Action summon while another Spider Creature is on
   * the board, capped at one per turn. The cap is checked against the
   * shared `_babySpiderInherentUsedTurn` counter set in `beforeSummon`.
   */
  inherentAction(gs, pi, heroIdx, engine) {
    if (!engine) return false;
    if (inherentUsedThisTurn(gs, pi)) return false;
    return controlsAnotherSpider(engine, pi);
  },

  /**
   * Mark this summon as having consumed the once-per-turn inherent
   * slot if (and only if) the summon takes the inherent path
   * (`ctx.isInherentAction`, vom Server gesetzt).
   *
   * Card-effect placements (revive / Living Illusion / similar) skip
   * the action-economy counter — those aren't action-spending summons.
   */
  beforeSummon(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    if (ctx._summonedFromDiscard || ctx._reviveAfterDeath
        || ctx._summonedByLivingIllusion || ctx._summonedByPlacement) return true;
    if (ctx.isInherentAction !== true) return true;   // Hauptaktion oder die Zusatzaktion einer anderen Karte (Spider Dance) hat bezahlt: das Gratisrecht bleibt
    if (inherentUsedThisTurn(gs, pi)) return true;
    if (!controlsAnotherSpider(engine, pi, ctx.card?.id)) return true;
    // Inherent path — mark the once-per-turn slot used.
    gs.players[pi]._babySpiderInherentUsedTurn = gs.turn;
    return true;
  },

  /** Negiert, bevor sie landet (Off Duty …): `beforeSummon` lief nie, die Zusatzaktion dieses Zuges ist trotzdem verbraucht. */
  onFizzledPlay({ engine, gs, pi, cardName }) {
    if (engine.spielBezahlung?.(pi, cardName)?.quelle === 'inhaerent' && gs.players[pi]) gs.players[pi]._babySpiderInherentUsedTurn = gs.turn;
  },

  /** Active effect requires at least one eligible own face-down Surprise. */
  canActivateCreatureEffect(ctx) {
    return getEligibleTargets(ctx._engine, ctx.cardOwner).length > 0;
  },

  /**
   * Sacrifice Baby Spider → force-activate one of own face-down
   * Surprises. Uses the same `promptEffectTarget` + `_activateSurprise`
   * pattern as Telekinesis. Cancelling the picker refuses the whole
   * effect (HOPT not consumed, Baby Spider stays alive).
   */
  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const babyInst = ctx.card;
    if (!babyInst || babyInst.zone !== 'support') return false;

    const targets = getEligibleTargets(engine, pi);
    if (targets.length === 0) return false;

    // ── Step 1: pick a Surprise to force-activate ──
    // Prompt FIRST so cancelling doesn't waste the Baby Spider.
    const selectedIds = await engine.promptEffectTarget(pi, targets, {
      title: CARD_NAME,
      description: 'Sacrifice Baby Spider to immediately activate one of your face-down Surprises.',
      confirmLabel: '🕷️ Sacrifice & Activate!',
      confirmClass: 'btn-danger',
      cancellable: true,
      allowNonCreatureEquips: true,
      maxTotal: 1,
    });
    if (!selectedIds || selectedIds.length === 0) return false;
    const target = targets.find(t => t.id === selectedIds[0]);
    if (!target) return false;
    const surpriseCardName = target.cardName;
    const surpriseHeroIdx = target.heroIdx;
    const surpriseSeite = target.owner ?? pi;   // Als Vorgabe 29.9.: Brettseite der Zone
    const script = loadCardEffect(surpriseCardName);
    if (!script?.isSurprise || !script.onSurpriseActivate) return false;

    // Mehrere mögliche Anwender (Brain Spider): der Spieler wählt, welcher Hero sie benutzt.
    const nutzer = await engine._surpriseAnwenderWahl(pi, surpriseSeite, surpriseCardName, target.nutzer, CARD_NAME);
    if (!nutzer) return false;

    // ── Step 2: sacrifice Baby Spider ──
    // Fire ON_CREATURE_SACRIFICED before destroying so listeners can
    // read the live inst; actionDestroyCard then routes to discard +
    // fires the standard onCreatureDeath chain. Snapshot the live id
    // for the creature-caster annotation in Step 3 — once the inst is
    // untracked, the snapshot is the only handle left.
    const source = { name: CARD_NAME, owner: pi, heroIdx: babyInst.heroIdx };
    const sacrificedSnapshot = {
      id: babyInst.id,
      name: CARD_NAME,
      owner: pi, controller: pi,
      heroIdx: babyInst.heroIdx, zoneSlot: babyInst.zoneSlot,
    };
    // Eigene Opfer-Animation STATT des allgemeinen Messers (Als Vorgabe
    // 26.9.): die Baby Spider wird eingesponnen, eine kleine Spinne
    // laeuft am Faden zur gewaehlten Surprise und webt ein Netz darueber.
    // Angehaengt an die Surprise Zone, die Baby Spider kommt als `von`.
    engine._broadcastEvent('play_zone_animation', {
      type: 'baby_spider_opfer', owner: surpriseSeite, heroIdx: surpriseHeroIdx,
      ...(target.isBakhmSlot ? { zoneSlot: target.bakhmZoneSlot } : { zoneSlot: -1, zoneType: 'surprise' }),   // Bakhm-Slot: auf den Support-Slot
      duration: 1900,
      von: { owner: engine.physicalSide(babyInst), heroIdx: babyInst.heroIdx, zoneSlot: babyInst.zoneSlot },
    });
    await engine._delay(620);
    // Der gemeinsame Opfer-Weg (Hook + Zerstoerung als Opfer), nur ohne
    // sein Messer-Bild — das hat die Spinne eben ersetzt. Wird das Opfer
    // gerettet (Barrier of Undying), ist der Preis nicht bezahlt und der
    // Effekt verpufft (Als Regel v1313) — verbraucht ist er trotzdem.
    const bezahlt = await engine.opfereKreatur(babyInst, source, { animation: false });
    engine.sync();
    if (!bezahlt) {
      engine.log('sacrifice_fizzle', { card: CARD_NAME, player: gs.players[pi]?.username, reason: 'saved' });
      return true;
    }
    await engine._delay(800);
    // Das Opfer kann etwas ausgelöst haben: liegt die Surprise nicht mehr verdeckt dort, gibt es nichts zu aktivieren.
    if (!engine._getAllSurpriseEntries(pi).some(e => e.cardName === surpriseCardName && (e.seite ?? pi) === surpriseSeite && e.heroIdx === surpriseHeroIdx
        && !!e.isBakhmSlot === !!target.isBakhmSlot && (!e.isBakhmSlot || e.zoneSlot === target.bakhmZoneSlot))) {
      engine.sync();
      return true;
    }

    // ── Step 3: force-activate the chosen Surprise ──
    // `sourceInfo.telekinesis: true` is the canonical "no real
    // attacker" signal. Beyond that, the Surprise's downstream damage
    // events should treat the dead Baby Spider as the "user" — so
    // opp's after-the-fact retaliation (Booby Trap / Fireshield /
    // Spider Avalanche-style chains) sees a Creature source whose
    // live instance no longer exists, and bails out cleanly without
    // hitting the host Hero. Achieved via the engine's existing
    // creature-caster annotation pipeline (`gs._spellCasterCreature`
    // → `_rewriteSourceForCreatureCaster` → `_creatureCasterForSource`
    // side-channel). `isCreatureSource` returns true → routes to
    // creature-target branch; `resolveSourceCreature` returns null
    // (Baby Spider is untracked) → trigger conditions short-circuit.
    const prevCasterCreature = engine.gs._spellCasterCreature;
    engine.gs._spellCasterCreature = sacrificedSnapshot;
    try {
      await engine._activateSurprise(nutzer.seite, nutzer.heroIdx, surpriseCardName, {
        telekinesis: true,
        forcedByCard: CARD_NAME,
        activatorIdx: engine.opponentOf(pi),
      }, script, nutzer.opts);
    } finally {
      if (prevCasterCreature === undefined) delete engine.gs._spellCasterCreature;
      else engine.gs._spellCasterCreature = prevCasterCreature;
    }

    engine.log('baby_spider_sacrifice', {
      player: gs.players[pi]?.username,
      surprise: surpriseCardName,
      hero: surpriseHeroIdx,
    });
    engine.sync();
    return true;
  },
};
