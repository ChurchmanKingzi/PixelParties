const { kreaturPlaetze } = require('./_hooks');
const { isSeat } = require('./_opp');   // N-Spieler: gültiger Sitzindex
// COST-DISCARD-CHANNEL: n/a — Kosten sind Opfer-Kreaturen, kein Handabwurf (v1041)
// ═══════════════════════════════════════════
//  CARD EFFECT: "Steam Dwarf Dragon Pilot"
//  Creature (Summoning Magic Lv1, archetype
//  "Steam Dwarfs") — 150 HP.
//
//  ① Can only be summoned by sacrificing 2+ of
//    your own Creatures that were NOT summoned
//    this turn and whose combined max HP is
//    ≥ 300.
//  ② If ALL sacrificed Creatures were Level 1
//    or lower, summoning this Creature counts
//    as an additional Action (costs no action
//    slot).
//  ③ Up to 3 times per turn, when you discard
//    1+ cards, choose a target and deal 100
//    damage to it with a massive fireball.
//
//  The "additional Action" path is implemented
//  via `inherentAction` (true whenever a valid
//  all-Lv1 sacrifice subset exists). When this
//  path is taken, `beforeSummon` restricts the
//  tribute picker to Lv1-or-lower candidates so
//  the player cannot break the card's contract
//  by picking higher-level creatures on a "free"
//  summon. On the paid path (Action Phase with
//  a main action available), any valid subset
//  works.
//
//  The sacrifice cost is defined via the engine's
//  `canSatisfySacrifice` / `resolveSacrificeCost`
//  primitives. Failed/cancelled cost payment
//  aborts the summon cleanly.
//
//  Steam Engineer bypasses the cost by passing
//  `skipBeforeSummon: true` when it calls
//  summonCreatureWithHooks (see engineer file).
// ═══════════════════════════════════════════

const CARD_NAME = 'Steam Dwarf Dragon Pilot';
const DISCHARGE_DAMAGE = 100;
const DISCHARGES_PER_TURN = 3;

// ── "not summoned this turn" (Korrektur 8.8.) ──
// Die Klausel steht seit jeher im Kartentext, wurde aber nie geprueft:
// `getSacrificableCreatures` laesst frisch beschworene Kreaturen
// ABSICHTLICH zu (Opfern ist gewollte Selbstentfernung, kein Zug der
// Kreatur — siehe Kommentar dort), und weder dieser Spec noch
// `_steam-dwarf-shared.js` filterten sie heraus. Man konnte also im
// selben Zug beschwoeren und sofort als Tribut verheizen.
//
// Weil der Filter den AKTUELLEN Zug braucht, sind die Specs jetzt
// Fabriken statt Modulkonstanten — ein Objekt auf Modulebene koennte
// `gs.turn` nicht sehen.
const notSummonedThisTurn = (engine) => {
  const turn = engine?.gs?.turn || 0;
  return (c) => c?.inst?.turnPlayed !== turn;
};

// Normal sacrifice spec — any Creature that was not summoned this turn
// qualifies. Used on the paid Action-Phase path where Dragon Pilot
// consumes the main action slot and the "all Lv1" bonus does not apply.
//
// `showFilteredAsIneligible` zeigt die in diesem Zug beschworenen
// Kreaturen weiterhin an, nur ausgegraut — sonst verschwaenden sie
// kommentarlos aus der Auswahl.
function makeSacrificeSpec(engine) {
  return {
    minCount: 2,
    minMaxHp: 300,
    filter: notSummonedThisTurn(engine),
    showFilteredAsIneligible: true,
    title: CARD_NAME,
    description: 'Sacrifice 2 or more of your Creatures (not summoned this turn) with combined max HP of 300 or more.',
    confirmLabel: '🐉 Sacrifice!',
    confirmClass: 'btn-danger',
    cancellable: true,
  };
}

// Lv1-only variant — only ≤Lv1 tributes are selectable. Used when Dragon
// Pilot is taking its "additional Action" (inherent) path so the zero-
// action-cost summon cannot be resolved against higher-level tributes.
// Beide Filter greifen hier zusammen: nicht frisch UND hoechstens Lv1.
function makeLv1SacrificeSpec(engine) {
  const notFresh = notSummonedThisTurn(engine);
  return {
    ...makeSacrificeSpec(engine),
    filter: (c) => notFresh(c) && c.hasLevel && (c.level || 0) <= 1,   // Artifact Creatures haben kein Level (Als Ruling 9.10.) // stufe-ok: Kreatur, kein Spell (Opfer-Kreaturen)
    description: 'Sacrifice 2 or more Level 1 or lower Creatures (not summoned this turn) with combined max HP of 300 or more.',
  };
}

/** Kann dieser Held Dragon Pilot ueberhaupt beschwoeren (lebt, erfuellt
 *  die Stufenanforderung)? */
// Styx 28.9.: geliehene Helden der Gegenspalte — `heroOwner` = physische
// Seite des Helden (fehlt → pi); nur Helden, die `pi` kontrolliert.
function heroCanSummonHere(engine, pi, heroIdx, heroOwner = pi) {
  const hero = engine.gs.players[heroOwner]?.heroes?.[heroIdx];
  if (!hero?.name || hero.hp <= 0) return false;
  if (engine.heroSideOf(heroOwner, hero) !== pi) return false;
  const cd = engine._getCardDB()[CARD_NAME];
  if (heroOwner === pi) return engine.heroMeetsLevelReq(pi, heroIdx, cd);
  return engine.heroMeetsLevelReq(heroOwner, heroIdx, cd, { levelSourcePi: pi });
}

/**
 * Spec fuer den Wurf auf einen belegten Platz: mind. ein Opfer von DIESEM
 * Helden. Styx 28.9.: `mustIncludeFromHeroOwner` = Seite des
 * Helden (geliehene Helden der Gegenspalte).
 */
// ★ W19a (Al, 19.10.2026): „Es ist jede Zone ein Ziel, die durch Opfern für die Beschwörung leer wird. Wählt man eine Zone mit 2 Creatures
// darin, müssen beide geopfert werden …" Alle Insassen der Zielzone (`slotIdx`) sind Pflicht-Opfer (`requiredInstIds`,
// `engine.zoneInsassen`); die übrigen Opfer sind frei (2+ Opfer, Summe der Max-HP >= 300 wie bisher). Löst die W17a-Regel
// „Alice-Stapel kein Ziel" ab (vorher: „mindestens ein Opfer von diesem Helden", Stapel-Insassen zählten nicht).
function fullDropSpec(engine, base, heroIdx, pi, heroOwner = pi, slotIdx = null) {
  const ids = slotIdx != null ? engine.zoneInsassen(heroOwner, heroIdx, slotIdx).map(c => c.id) : [];
  return ids.length > 0 ? { ...base, requiredInstIds: ids } : base;
}

/**
 * Belegte Support-Plaetze, auf die Dragon Pilot geworfen werden darf.
 *
 * Nur bei Helden, deren Zonen KOMPLETT voll sind — nur dort schafft das
 * Opfern ueberhaupt erst den Platz, in den Dragon Pilot dann faellt.
 * Geprueft wird mit GENAU dem Spec, den `beforeSummon` anschliessend
 * benutzt (inklusive der Pflicht-Opfer der Zielzone, W19a), damit Hervorhebung und
 * spaetere Bezahlung nie auseinanderlaufen.
 *
 * Welcher Spec das ist, haengt am Beschwoerungsweg: sobald ein reines
 * Lv1-Opfer moeglich ist, meldet `inherentAction` "zusaetzliche Aktion",
 * und dann gilt der strengere Lv1-Spec.
 *
 * EINE Quelle fuer drei Verbraucher: `getBouncePlacementTargets`
 * (Hervorhebung im Client), `canPlaceOnOccupiedSlot` (Annahme auf dem
 * Server) und `canBypassFreeZoneRequirement` (Handkarten-Eignung).
 */
function occupiedDropSlots(gs, pi, engine) {
  const ps = gs.players[pi];
  if (!ps) return [];
  const lv1 = makeLv1SacrificeSpec(engine);
  const spec = engine.canSatisfySacrifice(pi, lv1) ? lv1 : makeSacrificeSpec(engine);
  const out = [];
  // Styx 28.9.: geliehene Helden der Gegenspalte — alle Helden, die `pi`
  // kontrolliert; `owner` = physische Seite, nur gesetzt, wenn ≠ pi.
  const helden = typeof engine.heroesControlledBy === 'function'
    ? engine.heroesControlledBy(pi)
    : (ps.heroes || []).map((hero, heroIdx) => ({ physOwner: pi, heroIdx, hero }));
  for (const { physOwner, heroIdx: hi } of helden) {
    const zones = gs.players[physOwner]?.supportZones?.[hi] || [];
    const slots = kreaturPlaetze(zones);
    if (slots.some(z => (zones[z] || []).length === 0)) continue;   // hat noch Platz
    if (!heroCanSummonHere(engine, pi, hi, physOwner)) continue;
    for (const z of slots) {
      if ((zones[z] || []).length === 0) continue;
      // W19a (Al, 19.10.2026): die Zone ist ein Ziel, wenn die Opfer (2+, Max-HP >= 300) sie ganz leeren koennen (alle Insassen opferbar).
      if (!engine.zoneLeerbarDurchOpfer(pi, physOwner, hi, z, spec)) continue;
      out.push(physOwner !== pi ? { heroIdx: hi, slotIdx: z, owner: physOwner } : { heroIdx: hi, slotIdx: z });
    }
  }
  return out;
}

const { usesLeft, spendUse } = require('./_charges');
const USE_KEY = 'dragonPilot';
/**
 * KOSTEN: die Opfer (inhärent nur Level ≤ 1; bei einem Wurf auf einen belegten Platz mindestens eines vom Beschwörer-Helden).
 * `false` = abgebrochen. Eine Stelle für `paySummonCost` (vor dem Reaktionsfenster) und den Fallback in `beforeSummon`.
 */
async function zahleOpfer(ctx, allFullDrop, req = null) {
  const engine = ctx._engine;
  const gs = engine.gs;
  const pi = ctx.cardOwner;
  const heroIdx = ctx.cardHeroIdx;
  const heroOwner = (isSeat(gs, ctx.cardHeroOwner)) ? ctx.cardHeroOwner : pi;
  const baseSpec = ctx.isInherentAction ? makeLv1SacrificeSpec(engine) : makeSacrificeSpec(engine);
  const slotIdx = (req || gs.players[pi]?._requestedBouncePlaceSlot)?.slotIdx ?? null;
  const spec = allFullDrop
    ? {
        ...fullDropSpec(engine, baseSpec, heroIdx, pi, heroOwner, slotIdx),
        description: `${baseSpec.description} The Creature(s) in the targeted Support Zone must be among them.`,
      }
    : baseSpec;
  return !!(await engine.resolveSacrificeCost(ctx, spec));
}

module.exports = {
  // Hooks nur aktiv, solange der Pilot auf dem Brett (Support-Zone) liegt.
  activeIn: ['support'],
  // Ladungsanzeige oben rechts (Als Vorgabe 16.8.): nur LESEN,
  // niemals den Zaehler anfassen — laeuft bei jedem Zustandsversand.
  chargesPerTurn: 3,
  chargeKey: USE_KEY,
  // CPU: confirm the "unleash fireball?" prompt — the default brain declines
  // cancellable confirms outside a card-cast (onDiscard trigger), so without
  // this the fireball never fires. Free damage is beneficial. (Title == card
  // name for this lookup.)
  cpuResponse(engine, kind, promptData) {
    // KEINE !showCard-Bedingung: promptConfirmEffect defaultet showCard
    // inzwischen IMMER auf den Kartennamen — die alte Bedingung war nie
    // erfüllt und der Confirm wurde still declined (Barker-Bugklasse).
    if (promptData?.type === 'confirm') return { confirmed: true };
    return undefined;
  },
  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  // Cheap gate — true whenever a valid sacrifice subset exists right now.
  // Used by the engine for hand-play gating (`getSummonBlocked`) AND by
  // summon effects (Living Illusion etc.) via `engine.isCreatureSummonable`.
  canSummon(ctx) {
    return ctx._engine.canSatisfySacrifice(ctx.cardOwner, makeSacrificeSpec(ctx._engine));
  },

  // Inherent additional Action when an all-Lv1 sacrifice subset is
  // achievable — summoning Dragon Pilot off an all-Lv1 tribute costs no
  // action slot. If this flag is true at play time, beforeSummon
  // restricts the tribute picker to ≤Lv1 creatures so the player cannot
  // claim the free summon while paying with higher-level tributes.
  inherentAction(gs, pi, heroIdx, engine) {
    return engine.canSatisfySacrifice(pi, makeLv1SacrificeSpec(engine));
  },

  // Free-zone bypass: Dragon Pilot can be summoned onto a Hero with no
  // free Support Zones ONLY IF that Hero has 1+ sacrificable Creature
  // of their OWN (sacrificing one of this Hero's Creatures is what
  // frees the slot Dragon Pilot lands in), AND the overall sacrifice
  // spec remains satisfiable.
  // Styx 28.9.: geliehene Helden der Gegenspalte — nur eigene Plaetze
  // (gefragt wird nur fuer Helden der eigenen Spalte).
  requiresActiveCaster: true,   // geopfert und BESCHWOREN, nicht platziert: der Hero muss handeln können (Frozen, Stunned, Bound, besiegt sperren)
  canBypassFreeZoneRequirement: (gs, pi, heroIdx, cardData, engine) =>
    occupiedDropSlots(gs, pi, engine).some(sl => sl.heroIdx === heroIdx && (sl.owner ?? pi) === pi),

  // Drop-on-occupied: only relevant for the all-full-slots case. When
  // the summoning Hero's Support Zones are all occupied but the player
  // has 1+ sacrificable Creature on that Hero, the server accepts a
  // drop on any occupied slot of that Hero — the drop is treated as a
  // "summon from this Hero" gesture, NOT a forced-tribute gesture. The
  // player still picks their sacrifices freely in the prompt; the only
  // constraint (W19a, Al 19.10.2026) is that the Creature(s) of the DROPPED zone
  // must all be among the sacrifices (`requiredInstIds`, see fullDropSpec).
  //
  // Damit der Client die belegten Plaetze auch ANZEIGT und den Wurf
  // zulaesst (Korrektur 8.8.). Der fruehere Kommentar hier sagte, ein
  // Export von `getBouncePlacementTargets` wuerde Dragon Pilot in den
  // Deepsea-"bounce mode" zwingen und den normalen Wurf auf freie Zonen
  // verdraengen. Das stimmt nicht (mehr): der Client mischt beide Modi
  // ausdruecklich — belegte bp-Plaetze UND freie Plaetze
  // beschwoerungsfaehiger Helden leuchten gemeinsam auf, und der Klick
  // auf die Handkarte bietet ebenfalls beides an (app-board.jsx
  // ~Z. 19181 ff.). Ohne diesen Export leuchten bei Kreatur-Zuegen NUR
  // leere Plaetze — ein Held mit komplett vollen Zonen war damit gar
  // nicht anwaehlbar, obwohl Server und Kartenlogik den Wurf laengst
  // akzeptiert haetten.
  getBouncePlacementTargets: (gs, pi, engine) => occupiedDropSlots(gs, pi, engine),

  // Serverseitige Annahme des Wurfs — muss exakt dieselbe Liste
  // benutzen wie die Hervorhebung.
  // Styx 28.9.: geliehene Helden der Gegenspalte — `heroOwner` = physische Seite.
  canPlaceOnOccupiedSlot: (gs, pi, heroIdx, slotIdx, engine, heroOwner = pi) =>
    occupiedDropSlots(gs, pi, engine)
      .some(sl => sl.heroIdx === heroIdx && sl.slotIdx === slotIdx && (sl.owner ?? pi) === heroOwner),

  // Pre-placement resolution: prompt for sacrifices, destroy them.
  // Returning false aborts the summon (engine's summonCreatureWithHooks
  // and the server's play_creature handler both respect this — the card
  // goes back to hand and the action slot isn't consumed).
  //
  // Three paths are woven here:
  //
  //   • Inherent path (ctx.isInherentAction === true): restrict tribute
  //     candidates to ≤Lv1, matching the card text's "additional Action"
  //     clause. Lv2+ Creatures stay visible but dimmed.
  //   • Free-slot drop: the server already validated a free slot on the
  //     summoning Hero. Sacrifice spec has no Hero-specific constraint;
  //     tributes may come from any ally Hero's zones. After beforeSummon
  //     returns true, the server's normal summonCreature places Dragon
  //     Pilot into the drop slot.
  //   • All-full drop (ps._requestedBouncePlaceSlot is set): the
  //     summoning Hero had no free slots. W19a: ALL Creatures in the
  //     dropped zone are forced tributes (`requiredInstIds`). After
  //     the sacrifice empties that zone, Dragon Pilot is placed manually
  //     into it and we signal the server to skip its
  //     default placement by setting _placementConsumedByCard.
  // ★ W4b (Al, Welle 4): die Opfer sind KOSTEN der Beschwörung und werden VOR dem Reaktionsfenster bezahlt
  // (`paySummonCost`, Engine `_payCreatureSummonCost`); wird die Beschwörung danach komplett negiert (Off Duty …),
  // bleiben sie geopfert. `beforeSummon` platziert danach nur noch (`ctx._summonKosten`); ohne `paySummonCost`
  // (Effekt-Beschwörungen u. ä.) zahlt es wie früher selbst.
  async paySummonCost(ctx) {
    const ps = ctx._engine.gs.players[ctx.cardOwner];
    const allFullDrop = !!ps?._requestedBouncePlaceSlot;   // bleibt gesetzt: `beforeSummon` liest es aus den Kosten-Daten
    const req = ps?._requestedBouncePlaceSlot || null;
    return (await zahleOpfer(ctx, allFullDrop, req)) ? { allFullDrop, req } : false;
  },

  async beforeSummon(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const ps = gs.players[pi];
    const heroIdx = ctx.cardHeroIdx;
    // Styx 28.9.: geliehene Helden der Gegenspalte — physische Seite des
    // Zielhelden (fehlt → pi). Opfer zahlt `pi`.
    const heroOwner = (isSeat(gs, ctx.cardHeroOwner)) ? ctx.cardHeroOwner : pi;

    // `_requestedBouncePlaceSlot` is only set when the player dropped
    // on an occupied slot — which for Dragon Pilot means the summoning
    // Hero had no free slots (canPlaceOnOccupiedSlot gates on that).
    const pre = ctx._summonKosten;   // W4b: Opfer schon vor dem Reaktionsfenster bezahlt
    const allFullDrop = pre ? !!pre.allFullDrop : !!ps?._requestedBouncePlaceSlot;
    const reqSlot = (pre ? pre.req : ps?._requestedBouncePlaceSlot) || null;   // W19a: die gewaehlte Zielzone
    if (ps?._requestedBouncePlaceSlot) delete ps._requestedBouncePlaceSlot;

    if (!pre && !(await zahleOpfer(ctx, allFullDrop, reqSlot))) return false;

    // All-full path: manually place into a freed slot on the summoning
    // Hero, then tell the server to skip its default summonCreature.
    if (allFullDrop) {
      const supZones = gs.players[heroOwner]?.supportZones?.[heroIdx] || [];
      // W19a: die gewaehlte Zielzone ist durch die Pflicht-Opfer leer - dort landet die Karte (sonst der erste freie Platz).
      const freedSlot = (reqSlot && (supZones[reqSlot.slotIdx] || []).length === 0)
        ? reqSlot.slotIdx : kreaturPlaetze(supZones).find(z => (supZones[z] || []).length === 0);
      if (freedSlot == null) return false; // shouldn't happen
      await engine.actionPlaceCreature(CARD_NAME, pi, heroIdx, freedSlot, {
        source: 'external', sourceName: CARD_NAME, fireHooks: true,
        ...(heroOwner !== pi ? { heldSeite: heroOwner } : {}),
      });
      ps._placementConsumedByCard = CARD_NAME;
    }

    return true;
  },

  hooks: {
    /**
     * On discard of 1+ cards from hand, deal 100 damage to any target.
     * Up to 3 uses per turn per instance (tracked on inst.counters).
     * Nutzt den gemeinsamen Rundenzaehler (Schluessel `dragonPilot`).
     * Der Dragon Pilot hat KEINE Steam-Engine-Passive (HP-Gewinn) - der
     * Kartentext nennt keine.
     */
    onDiscard: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const inst = ctx.card;
      const pi = ctx.cardOwner;

      // Only my discards
      if (ctx.playerIdx !== pi) return;

      // Only when this Creature is actively on the field
      if (!inst || inst.zone !== 'support') return;
      // Als Ruling (Kreaturen-Audit nach dem Sandy-Blob-Fund): der
      // Kartentext nennt KEINE Hero-Abhängigkeit, also gated nur der
      // Zustand der Kreatur SELBST — isCardEffectActive ist das
      // kanonische Gate (faceDown/negated/nulled/frozen/stunned; der
      // alte Inline-Check kannte frozen/stunned nicht). Das frühere
      // attachedHero-Gate widersprach Rulebook + Engine-Doktrin
      // (Kreaturen toter/gestunnter Heroes bleiben aktiv).
      if (!engine.isCardEffectActive(inst)) return;

      // Rundenstempel und Kappe im gemeinsamen Zaehler (v417).
      const freiDP = usesLeft(inst, engine.gs, { key: USE_KEY, max: DISCHARGES_PER_TURN });
      if (freiDP <= 0) return;

      // ★ W16b (A03-futuretech-07, Text „when you discard 1 OR MORE cards"): ein Abwurfvorgang (Stapelabfrage, Klammer, Mehrfach-Abwurf) ist EIN
      // Auslöser, nicht einer je Karte. Die Engine kennzeichnet die Karten eines Vorgangs mit derselben `discardOp`; angeboten wird einmal
      // je Vorgang (auch bei „No" — die weiteren Karten desselben Vorgangs fragen nicht erneut).
      if (ctx.discardOp != null) {
        if (inst.counters._pilotLetzterAbwurf === ctx.discardOp) return;
        inst.counters._pilotLetzterAbwurf = ctx.discardOp;
      }

      // Offer activation — this is optional, so player can decline.
      const confirm = await engine.promptGeneric(pi, {
        type: 'confirm',
        title: CARD_NAME,
        message: `A card was discarded. Unleash a fireball for ${DISCHARGE_DAMAGE} damage? (${freiDP} use(s) left this turn)`,
        confirmLabel: '🔥 Fireball!',
        cancelLabel: 'No',
        cancellable: true,
        gerrymanderEligible: true, // True "you may" — opt-in fireball discharge.
      });
      if (!confirm || confirm.cancelled) return;

      const target = await ctx.promptDamageTarget({
        side: 'any',
        types: ['hero', 'creature'],
        damageType: 'creature',
        baseDamage: DISCHARGE_DAMAGE,
        title: CARD_NAME,
        description: `Hurl a fireball dealing ${DISCHARGE_DAMAGE} damage to any target.`,
        confirmLabel: `🔥 Fireball! (${DISCHARGE_DAMAGE})`,
        confirmClass: 'btn-danger',
        cancellable: true,
      });
      if (!target) return;

      // Commit the use counter only once the player is locked in
      spendUse(inst, engine.gs, { key: USE_KEY, max: DISCHARGES_PER_TURN });

      const tgtOwner = target.owner;
      const tgtHeroIdx = target.heroIdx;
      const tgtZoneSlot = target.type === 'hero' ? -1 : target.slotIdx;

      // Fireball — big radial blast on the target
      engine._broadcastEvent('play_zone_animation', {
        type: 'fireball',
        owner: tgtOwner, heroIdx: tgtHeroIdx, zoneSlot: tgtZoneSlot,
      });
      await engine._delay(700);

      if (target.type === 'hero') {
        const tgtHero = gs.players[tgtOwner]?.heroes?.[tgtHeroIdx];
        if (tgtHero && tgtHero.hp > 0) {
          await ctx.dealDamage(tgtHero, DISCHARGE_DAMAGE, 'creature');
        }
      } else if (target.cardInstance) {
        await engine.actionDealCreatureDamage(
          { name: CARD_NAME, owner: pi, heroIdx: inst.heroIdx },
          target.cardInstance, DISCHARGE_DAMAGE, 'creature',
          { sourceOwner: pi, canBeNegated: true },
        );
      }

      engine.log('dragon_pilot_fireball', {
        player: gs.players[pi]?.username,
        target: target.cardName,
        damage: DISCHARGE_DAMAGE,
        usesRemaining: usesLeft(inst, engine.gs, { key: USE_KEY, max: DISCHARGES_PER_TURN }),
      });
      engine.sync();
    },
  },
};
