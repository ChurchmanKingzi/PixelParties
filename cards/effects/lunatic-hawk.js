// ═══════════════════════════════════════════
//  CARD EFFECT: "Lunatic Hawk"
//  Creature (Lv3, 100 HP, Summoning Magic, Lunatic)
//
//  Tiered on the number of DIFFERENT "Lunatic
//  Cycle" cards on the board (either side):
//   • 1+  While you control no Creatures,
//         summoning THIS counts as an additional
//         Action (conditional `inherentAction`).
//   • 2+  Whenever you equip an Artifact to a
//         Hero, its controller draws 1 card.
//         (W52a: zieht der Kontrolleur des HELDEN, an den
//         angelegt wird — nicht der Ausruestende.)
//   • 3+  The current and max HP of all Creatures
//         you summon are doubled.
//   • 4+  Activated, once/turn, FREE: summon a
//         "Lunatic" Creature from your hand as an
//         additional Action.
//   • 5   You may perform a second Action during
//         the Action Phase of each of your turns.
//
//  All tiers read the count live at trigger time.
//  Tier 5 re-grants the second Action at the start
//  of each of the controller's turns while ≥5
//  (the engine's _second-action-shared lifecycle
//  hooks handle fizzle / cleanup).
//
//  ★ Tier 5 greift auch im Zug der Beschwoerung
//  (Als Befund 26.9.): wird Hawk selbst mit der
//  ersten Aktion der Action Phase beschworen und
//  liegen ≥5 verschiedene Lunatic Cycles, muss die
//  zweite Aktion sofort da sein — genau wie bei
//  Duigno. Bisher gab es den Zuschlag NUR in
//  `onTurnStart`; der war zu dem Zeitpunkt laengst
//  vorbei, und die Phase lief nach der ersten
//  Aktion normal ab. Jetzt wird zusaetzlich beim
//  Beschwoeren (`onPlay`), zu Beginn der Action
//  Phase und beim Erreichen von Stufe 5 mitten im
//  Zug (5. Lunatic Cycle kommt aufs Brett)
//  vergeben. Der gemeinsame `onActionUsed`-Hook
//  haelt den Spieler danach in der Action Phase.
// ═══════════════════════════════════════════

const { anyName } = require('./_alias-name');   // Shroomasaur: Zusatzname zählt für Namensfamilien
const { hasCardType, kreaturZonenZahl } = require('./_hooks');
const {
  countDistinctLunaticCycle,
  isLunaticCreature,
  isLunaticCycle,
} = require('./_lunatic-shared');
const { secondActionGrant, secondActionHooks } = require('./_second-action-shared');

const CARD_NAME = 'Lunatic Hawk';
const AKTIONSPHASE = 3;

/**
 * Stufe-5-Zuschlag setzen, wenn er JETZT noch etwas nuetzt: Hawk liegt
 * im Support, es ist unser Zug, ≥5 verschiedene Lunatic Cycles liegen
 * und die zweite Aktion der Action Phase ist noch erreichbar (vor der
 * Action Phase oder hoechstens eine Aktion darin gespielt).
 * `secondActionGrant` ist idempotent — mehrfaches Aufrufen kostet nichts.
 */
async function tier5Grant(ctx) {
  const engine = ctx._engine;
  const gs = engine.gs;
  const inst = ctx.card;
  if (!inst || inst.zone !== 'support') return;
  const pi = ctx.cardOwner;
  if (gs.activePlayer !== pi) return;                          // our turn
  if (countDistinctLunaticCycle(engine) < 5) return;           // tier 5
  const phase = gs.currentPhase || 0;
  if (phase > AKTIONSPHASE) return;                            // Action Phase vorbei
  // ★ Spielgestalter 14.12.2026 („second Action"): weg ist sie auch, wenn die erste oder zweite Aktion der Phase frei war (Aktionsfolge).
  if (phase === AKTIONSPHASE && engine.zweiteAktionVerbraucht(pi)) return; // zweite Aktion schon weg
  // No double-grant guard needed — `secondActionGrant` is idempotent
  // (no-ops if THIS inst's second-action grant is already live) and
  // ADDITIVE (a co-resident tier-4 grant on the same Hawk inst is
  // preserved, not clobbered).
  await secondActionGrant(ctx, {
    sourceLabel: CARD_NAME,
    animationType: 'soul_shard_dark_grant',
    // "perform a second Action" — ANY Hero may cash it in, not just
    // Hawk's host Hero (unlike Soul Shard Ba's hero-locked grant). The
    // engine's findAdditionalActionForCard drops the per-Hero match
    // when heroRestricted is false.
    heroRestricted: false,
  });
}

/** Does player `pi` control NO Creatures (support-zone Creature insts)? */
function controlsNoCreatures(engine, pi) {
  const cardDB = engine._getCardDB();
  for (const c of (engine.cardInstances || [])) {
    if (!c || c.zone !== 'support') continue;
    if ((c.controller ?? c.owner) !== pi) continue;
    if (c.faceDown) continue;
    const cd = engine.getEffectiveCardData?.(c) || cardDB[c.name];
    if (cd && hasCardType(cd, 'Creature')) return false;
  }
  return true;
}

/** Lunatic Creature names currently in `pi`'s hand. */
function handLunaticCreatures(engine, pi) {
  const cardDB = engine._getCardDB();
  const ps = engine.gs.players[pi];
  const out = [];
  const seen = new Set();
  // ★ 12.11. (Vorgabe: Effekte, die Karten aus der Hand BENUTZEN, greifen auch auf Crestinas Extra-Hand zu): Hand + Vorrat.
  for (const n of engine.handUndVorratListe(pi)) {
    if (seen.has(n)) continue;
    if (isLunaticCreature(cardDB[n])) { seen.add(n); out.push(n); }
  }
  return out;
}

/** First free Support Zone across the player's living Heroes, honoring
 *  the Creature's own summon gate. Returns [{owner,heroIdx,slotIdx}, …].
 *  Styx 28.9.: alle Helden, die `pi` KONTROLLIERT (auch uebernommene der
 *  Gegenspalte — dort beschwoert der normale Weg mit `heldSeite`), `owner`
 *  = Brettseite der Zone. Ein abgegebener eigener Held zaehlt nicht. */
function freeZonesFor(engine, pi, creatureName) {
  const out = [];
  for (const { physOwner, heroIdx: hi, hero } of engine.heroesControlledBy(pi)) {
    if (!hero?.name || hero.hp <= 0) continue;
    if (!engine.isCreatureSummonable(creatureName, physOwner, hi, { _bypassBeforeSummon: true })) continue;
    const zonen = engine.gs.players[physOwner]?.supportZones?.[hi] || [];
    for (let zi = 0; zi < kreaturZonenZahl(zonen); zi++) {
      if ((zonen[zi] || []).length === 0) out.push({ owner: physOwner, heroIdx: hi, slotIdx: zi });
    }
  }
  // W63a (Al, 22.10.2026: Alices Effekt gilt fuer ALLE Beschwoerungs-Effekte): auch die Zone einer GLEICHNAMIGEN Creature (Alice-Teilung) — geteilte zuerst.
  return require('./_alice-shared').mitGeteilten(engine, pi, creatureName, out, {},
    z => engine.isCreatureSummonable(creatureName, z.owner, z.heroIdx, { _bypassBeforeSummon: true }));
}

module.exports = {
  moatIgnoriert: true,   // Jungle Moat: `onPlay` ist hier kein Einsatz-Effekt (Beschwörungsort, Beschränkung oder Dauerwirkung)
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'soul_shard_dark_grant' }, impactMs: 260,
  },

  activeIn: ['support'],
  creatureEffect: true, // tier 4+ activated (free; engine HOPT = once/turn)

  // ── Tier 1+: conditional inherent (additional) Action ──
  // Engine evaluates this with (gs, playerIdx, heroIdx, engine[, opts]).
  inherentAction(gs, playerIdx, heroIdx, engine) {
    if (!engine) return false;
    return countDistinctLunaticCycle(engine) >= 1 && controlsNoCreatures(engine, playerIdx);
  },

  // ── Tier 4+ activated: summon a Lunatic Creature from hand ──
  canActivateCreatureEffect(ctx) {
    const engine = ctx._engine;
    const inst = ctx.card;
    if (!inst || inst.zone !== 'support') return false;
    if (countDistinctLunaticCycle(engine) < 4) return false;
    const pi = ctx.cardOwner;   // Kontrolle statt Seite (Styx 28.9.)
    const candidates = handLunaticCreatures(engine, pi);
    if (candidates.length === 0) return false;
    return candidates.some(n => freeZonesFor(engine, pi, n).length > 0);
  },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;   // Kontrolle statt Seite (Styx 28.9.)
    const ps = gs.players[pi];
    const inst = ctx.card;
    if (!ps || !inst) return false;
    if (countDistinctLunaticCycle(engine) < 4) return false;

    // Must still have a Lunatic Creature in hand that could legally be
    // summoned somewhere (same gate as canActivateCreatureEffect).
    const candidates = handLunaticCreatures(engine, pi)
      .filter(n => freeZonesFor(engine, pi, n).length > 0);
    if (candidates.length === 0) return false;

    // Grant a ONE-SHOT additional Action that may ONLY be spent
    // summoning a "Lunatic" Creature from hand. The player then plays
    // it through the NORMAL summon UX (eligible hand Creatures light
    // up, click or drag onto a Hero) — `doPlayCreature` enforces every
    // summon restriction (Summoning Magic level, dead/Frozen/Stunned
    // Heroes can't summon, Negated can't summon Lv>0, per-Hero
    // canSummon gates, …) AND runs onPlay / onCardEnterZone, exactly
    // like an Action-Phase summon. NOT an `isSecondActionGrant`, so
    // it's usable immediately (not gated to the Action-Phase 2nd-action
    // slot) and by ANY Hero (`heroRestricted: false`).
    const typeId = `lunatic_hawk_summon:${inst.id}`;
    engine.registerAdditionalActionType(typeId, {
      label: CARD_NAME,
      allowedCategories: ['creature'],
      heroRestricted: false,
      sourceLabel: CARD_NAME,
      filter: (cd) => isLunaticCreature(cd),
    });
    engine.grantAdditionalAction(inst, typeId);
    engine.log('lunatic_hawk_summon_granted', { player: ps.username });
    engine.sync();
    return true;
  },

  hooks: {
    // _second-action-shared lifecycle (fizzle / phase / cleanup / leave).
    ...secondActionHooks,

    // ── Tier 5: persistent second Action each of the controller's turns ──
    onTurnStart: async (ctx) => {
      if (ctx.activePlayer !== ctx.cardOwner) return;            // our turn
      await tier5Grant(ctx);
    },

    // ── Tier 5: Hawk kommt selbst aufs Brett (z.B. als erste Aktion
    //    der Action Phase) — der Zuschlag muss noch im selben Zug greifen.
    onPlay: async (ctx) => {
      if (ctx.playedCard?.id !== ctx.card?.id) return;
      await tier5Grant(ctx);
    },

    // ── Tier 5: zu Beginn jeder eigenen Action Phase neu (Stufe 5 kann
    //    erst in der Main Phase 1 erreicht worden sein).
    onPhaseStart: async (ctx) => {
      if (ctx.phaseIndex !== AKTIONSPHASE) return;
      await tier5Grant(ctx);
    },

    // ── Tier 4 cleanup: an UNUSED Lunatic-summon grant must not carry
    //    into a later turn (it's "once/turn", tied to that activation).
    //    Expire ONLY the tier-4 typeId so a co-resident tier-5
    //    second-action grant on the same Hawk inst is left intact.
    onTurnEnd: async (ctx) => {
      const engine = ctx._engine;
      const inst = ctx.card;
      if (!inst) return;
      if (ctx.activePlayer !== ctx.cardOwner) return; // our turn ending
      const t4 = `lunatic_hawk_summon:${inst.id}`;
      if (inst.counters?.aaGrants?.[t4] > 0) {
        engine.expireAdditionalActionType(inst, t4);
        engine.sync();
      }
    },

    /**
     * ★ W52a (Al, 22.10.2026) — Stufe 2+: „Whenever YOU equip an Artifact to a Hero, ITS CONTROLLER draws 1 card."
     * Al: „Lunatic Hawk lässt explizit den Spieler, an dessen Hero man anlegt, ziehen. Kontrolliert P1 Hawk und legt selbst ein Equip an einen gegnerischen Hero, zieht P2."
     * → Trigger: der Hawk-Besitzer ist der AUSRUESTENDE (`ctx.equipOwner`, Hook `onEquipGained`); gezogen wird vom aktuellen KONTROLLEUR des Helden, an den ausgeruestet
     * wird (`ctx.heroController`: Charme/Uebernahme zaehlen). „Artifact": ein Equipment-Artifact oder ein als Equip angelegter Held (Initiation Ritual: „treated as an
     * equippable Artifact"); ein Anhaengsel (Spell/Attack) oder Tempelunas angehaengte Fee zaehlt nicht. Auch ein UMHAENGEN per Slippery Fridge / Inheritance Ceremony (Equip-Teil) ist
     * „you equip" (Al: „Ja, Fridge feuert on-equip. Damit etwas umzuhängen triggert also Hawk."): der Ausfuehrende ist der Anlegende, jedes umgehaengte Equip zieht einzeln 1 Karte
     * vom Kontrolleur des Zielhelden; Anhaengsel (Spells/Attacks) sind keine Artifacts. Vorher zog der Hawk-Besitzer selbst (= der Ausruestende), egal an wessen Held, und nie beim Umhaengen.
     */
    onEquipGained: async (ctx) => {
      const engine = ctx._engine;
      const inst = ctx.card;
      if (!inst || inst.zone !== 'support') return;
      const pi = ctx.cardOwner;
      const entering = ctx.equipCard;
      if (!entering || entering.id === inst.id || entering.zone !== 'support') return;
      if (ctx.equipOwner !== pi) return;                             // nur „you equip" — beim Umhaengen ist das der Ausfuehrende (Fridge/Ceremony)
      if (countDistinctLunaticCycle(engine) < 2) return;             // Stufe 2+
      if (engine.countsAsAbilityInZone(entering.name, entering)) return;   // Cloak of Edge & Co. zaehlen in der Zone als Ability (Ruling 5.8.)
      if (!engine.istEquipArtifact(entering)) return;
      const zieher = ctx.heroController ?? pi;
      await engine.actionDrawCards(zieher, 1);
      engine.log('lunatic_hawk_equip_draw', {
        player: engine.gs.players[zieher]?.username, artifact: entering.name, equipper: engine.gs.players[pi]?.username,
      });
      engine.sync();
    },

    onCardEnterZone: async (ctx) => {
      const engine = ctx._engine;
      const inst = ctx.card;
      if (!inst || inst.zone !== 'support') return;
      if (ctx.toZone !== 'support') return;
      const entering = ctx.enteringCard;
      if (!entering || entering.id === inst.id) return; // ignore our own entry
      const n = countDistinctLunaticCycle(engine);
      const pi = ctx.cardOwner;
      const cardDB = engine._getCardDB();
      const cd = cardDB[entering.name];
      if (!cd) return;

      // ── Tier 5: ein Lunatic Cycle hebt die Zahl mitten im Zug auf 5 ──
      if (n >= 5 && anyName(entering, (n) => isLunaticCycle(n))) await tier5Grant(ctx);

      // (Tier 2+ — das Ziehen beim Ausruesten — liegt seit W52a im Hook `onEquipGained` unten.)

      // ── Tier 3+: double current & max HP of Creatures YOU summon ──
      // Kontrolle statt Seite (Styx 28.9.): „you summon" = Kontrolleur.
      // Tempeste Moana: das angelegte Equip/Attachment wird erst durch ihre eigene Meldung (`_moanaSummon`) als Creature beschworen — genau die zählt, nicht das Anlegen davor.
      const alsKreatur = hasCardType(engine.getEffectiveCardData(entering) || cd, 'Creature') && (!entering.counters?._moanaCreature || !!ctx._moanaSummon);
      if (n >= 3
        && alsKreatur
        && (entering.controller ?? entering.owner) === pi
        && !ctx._isMove) {
        const curMax = entering.counters?.maxHp ?? (cd.hp || 0);
        if (curMax > 0) {
          engine.increaseMaxHp(entering, curMax); // +maxHp == double
          engine._broadcastEvent('play_zone_animation', {
            type: 'green_pulse', owner: entering.owner,
            heroIdx: entering.heroIdx, zoneSlot: entering.zoneSlot,
          });
          engine.log('lunatic_hawk_double_hp', {
            player: engine.gs.players[pi]?.username, creature: entering.name, to: curMax * 2,
          });
          engine.sync();
        }
      }
    },
  },
};
