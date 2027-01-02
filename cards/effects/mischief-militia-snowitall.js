// ═══════════════════════════════════════════
//  CARD EFFECT: "Mischief Militia - SnowItAll"
//  Creature — Summoning Magic Lv1, 50 HP
//
//  • Cannot be Frozen — stamps `counters.freeze_immune`
//    on `onPlay`. Engine's `canApplyCreatureStatus`
//    short-circuits any freeze attempt automatically.
//
//  • HOPT — once per turn (engine-default soft per-
//    instance), you may summon a level 1 or lower
//    Creature from your hand as an additional
//    Action, then Freeze it for 2 turns. The
//    picker filters OUT freeze-immune Creatures:
//    Cardinal Beasts (omni-immune) and anything
//    flagged `selfFreezeImmune: true` on its
//    script (currently just SnowItAll itself).
//    Being able to land the Freeze is a hard
//    requirement to summon.
//
//  • Haste — may activate the effect the turn
//    SnowItAll was summoned IFF a Frozen target
//    already exists on the board. We set
//    `inst.counters._hasHaste = true` so the
//    engine's summoning-sickness gate clears, and
//    enforce the Frozen-target requirement inside
//    `canActivateCreatureEffect`. `turnPlayed`
//    stays accurate, so Alice / Hive's Crown /
//    Bomblebee tribute filters still see this
//    Creature as fresh on its summon turn.
// ═══════════════════════════════════════════

const { hasCardType, isSummonablePileCreature } = require('./_hooks');
const { loadCardEffect } = require('./_loader');
const { CARDINAL_NAMES } = require('./_cardinal-shared');
const { countFrozenTargets } = require('./_mischief-militia-shared');
const { eligibleSummonZones } = require('./_summon-eligibility');

const CARD_NAME = 'Mischief Militia - SnowItAll';
const HASTE_EIGEN = 'frozen';   // Wert von `counters._hasHaste`, wenn nur der eigene Text („If there is at least 1 Frozen target …") sie gibt (andere Karten setzen true)
const FREEZE_DURATION = 2;

/**
 * Would the card with this name, if summoned as a fresh instance, be
 * Frozen-able? Filters out:
 *   • Cardinal Beasts (omni-immune at all times)
 *   • Creatures whose script stamps freeze_immune in their onPlay
 *     (opt-in via `selfFreezeImmune: true`)
 *   • SnowItAll itself (carries its own freeze_immune)
 */
function _isFreezableOnSummon(cardName) {
  if (!cardName) return false;
  if (cardName === CARD_NAME) return false;
  if (CARDINAL_NAMES.includes(cardName)) return false;
  const script = loadCardEffect(cardName);
  if (script?.selfFreezeImmune === true) return false;
  return true;
}

/**
 * Hand indices that are eligible to be summoned by SnowItAll:
 * Creatures, level ≤ 1, freeze-landable on entry. Returned as raw
 * indices so the `pickHandCard` picker can highlight the exact
 * physical copies (matches Saint Nicolas's pattern — see
 * cards/effects/saint-nicolas.js).
 */
/** ★ 12.11. (Vorgabe: Effekte, die Karten aus der Hand BENUTZEN, greifen auch auf Crestinas Extra-Hand zu): dieselbe Wahl fuer die Vorratsplaetze (`creationEligibleIndices`). */
function _getSummonableVorratIndices(engine, pi) {
  const ps = engine.gs.players[pi];
  if (!ps || !engine.isCreationZoneUsable(pi)) return [];
  const cardDB = engine._getCardDB();
  const out = [];
  (ps.creationZone || []).forEach((cn, i) => {
    const cd = cardDB[cn];
    if (!cd || !isSummonablePileCreature(cd, cn)) return;
    if (engine.effectiveCardLevel(cd, pi, {}) > 1) return;
    if (!_isFreezableOnSummon(cn)) return;
    if (_findFreeOwnSupportSlots(engine, pi, cn).length === 0) return;
    out.push(i);
  });
  return out;
}

function _getSummonableHandIndices(engine, pi) {
  const ps = engine.gs.players[pi];
  if (!ps?.hand) return [];
  const cardDB = engine._getCardDB();
  const out = [];
  for (let i = 0; i < ps.hand.length; i++) {
    const cn = ps.hand[i];
    const cd = cardDB[cn];
    if (!cd) continue;
    if (!isSummonablePileCreature(cd, cn)) continue;
    // Effective level via the canonical helper — passes the specific
    // hand index so Rocky-Slime-style per-slot offsets count toward
    // the Lv≤1 gate.
    const lvl = engine.effectiveCardLevel(cd, pi, { handIdx: i });
    if (lvl > 1) continue;
    if (!_isFreezableOnSummon(cn)) continue;
    // „summon … as an additional Action" ist eine normale Beschwoerung (Ruling 8.8.):
    // ohne tauglichen Beschwoerer mit freier Zone (Schule/Level, Status,
    // summonLocked, Aktionssperre) ist die Karte nicht waehlbar (A06-25).
    if (_findFreeOwnSupportSlots(engine, pi, cn).length === 0) continue;
    out.push(i);
  }
  return out;
}

function _findFreeOwnSupportSlots(engine, pi, cardName) {
  const ps = engine.gs.players[pi];
  if (!ps || engine.handEinsatzGesperrt(pi, cardName)) return [];   // Hand-Spielsperre (Knight of Kings [W], You are the Chosen One!!!)
  // Kontrolle statt Seite (Styx 28.9.): alle Helden, die `pi` kontrolliert
  // (auch uebernommene der Gegenspalte); `owner` = physische Seite.
  // Nur Zonen tauglicher Beschwoerer fuer GENAU diese Karte (A06-25).
  return eligibleSummonZones(engine, pi, cardName, { nachKontrolle: true })
    .map(z => ({ owner: z.owner, heroIdx: z.heroIdx, slotIdx: z.slotIdx, label: z.label }));
}

module.exports = {
  moatIgnoriert: true,   // Jungle Moat: `onPlay` ist hier kein Einsatz-Effekt (Beschwörungsort, Beschränkung oder Dauerwirkung)
  bypassStatusFilterOnPlay: true,   // Dauerstempel (Haste): negiert beschworen gilt er, sobald die Negation endet
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'ice_encase' }, impactMs: 260,
  },

  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js.
  activeIn: ['support'],
  creatureEffect: true,
  // Opt-in marker the SnowItAll picker (and any future "freeze-as-cost"
  // card) consults to filter out Creatures that stamp freeze_immune in
  // onPlay. SnowItAll is its own first consumer.
  selfFreezeImmune: true,

  cpuMeta: {
    onDeathBenefit: 0,
  },

  // W16c (A06-32): Wiederbelebung OHNE Hooks (Rewrite History, "does not trigger on-summon effects"): "cannot be Frozen" ist eine Dauereigenschaft,
  // kein On-Summon-Effekt - sie gehoert auch der wiederbelebten Karte (Konvention `onRevive`, wie Doomed Town Guards Schirm).
  onRevive(ctx) {
    const inst = ctx.card;
    if (!inst || inst.zone !== 'support') return;
    if (!inst.counters) inst.counters = {};
    inst.counters.freeze_immune = 1;   // engine-direkt-ok: Selbstwirkung — eigene Dauereigenschaft der Kreatur
    inst.counters._hasHaste ||= HASTE_EIGEN;
  },

  hooks: {
    onPlay: async (ctx) => {
      const inst = ctx.card;
      if (!inst || ctx.playedCard?.id !== inst.id) return;
      if (inst.zone !== 'support') return;
      // Permanent freeze immunity.
      inst.counters.freeze_immune = 1;   // engine-direkt-ok: Selbstwirkung — eigene Dauereigenschaft der Kreatur
      // Always-on haste flag. The Frozen-target check inside
      // `canActivateCreatureEffect` enforces the actual summon-turn
      // gate; the engine just needs the flag set for its sickness
      // shortcut to clear.
      inst.counters._hasHaste ||= HASTE_EIGEN;   // schon anderswoher erlaubt (Garius, Forceful Revival …): deren Marke gilt
    },
  },

  canActivateCreatureEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;

    // Must have at least one Lv≤1 freezable Creature in hand.
    if (_getSummonableHandIndices(engine, pi).length === 0 && _getSummonableVorratIndices(engine, pi).length === 0) return false;
    // (Freie Zone eines tauglichen Beschwoerers ist schon Teil der Handauswahl.)

    // Summon-turn gate: a Frozen target must already exist for the
    // haste to apply. Off-summon-turn, the standard sickness gate
    // already cleared and this branch is skipped. Ebenso, wenn eine andere Karte den Effekt
    // für diesen Zug erlaubt („may activate its active effect this turn") oder im Skill Test, wo keine Creature warten muss.
    const inst = ctx.card;
    const nurEigeneErlaubnis = inst.turnPlayed === engine.gs.turn && inst.counters?._hasHaste === HASTE_EIGEN && !engine.gs.skillTest;
    if (nurEigeneErlaubnis && countFrozenTargets(engine) < 1) return false;

    return true;
  },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const ps = engine.gs.players[pi];
    if (!ps?.hand) return false;

    // Two-step picker loop. The Creature pick and the Support-Zone
    // pick are reversible: cancelling the zone-picker returns the
    // player to the hand picker so they can re-choose a Creature (or
    // cancel out entirely). The effect is only OFFICIALLY committed
    // when the zone is confirmed — the engine's
    // `doActivateCreatureEffect` path defers HOPT stamping until
    // `onCreatureEffect` returns non-false, and we defer the card-
    // reveal stream ourselves (see below) so a top-level cancel
    // costs the player nothing (no reveal to opp, no HOPT burned).
    //
    // Defer the card-reveal stream: `doActivateCreatureEffect`
    // stashes `gs._pendingCardReveal` upfront so it fires on the
    // FIRST prompt-response (resolveGenericPrompt). Without this
    // save+restore, opp would see SnowItAll's activation banner the
    // moment the player picks a hand card — i.e. before they've
    // committed. Hold the stash off-side and only put it back when
    // the player confirms a destination zone.
    const savedReveal = engine.gs._pendingCardReveal;
    delete engine.gs._pendingCardReveal;
    const savedPlayLog = engine.gs._pendingPlayLog;
    delete engine.gs._pendingPlayLog;

    // ★★ v1259 — SCHLEIFENSCHUTZ (Barker-Bauform, v384). Der Tester-Fall
    // vom 19.9. („SnowItAll + Chilly Dog frieren das Spiel ein"): waehrend
    // der CPU-Rollouts wird auch die MENSCHEN-Seite simuliert, und dort
    // beantwortet der Rollout jede abbrechbare Frage mit `null`. Mit
    // genau EINER Lv≤1-Kreatur in der Hand (Chilly Dog) faellt Schritt 1
    // automatisch, Schritt 2 liest `null` als „zurueck", springt zu
    // Schritt 1, der wieder automatisch faellt — endlos, ohne Riegel.
    // Regel wie bei Barker: ein AUTOMAT (CPU, Rollout, Fast-Mode) nimmt
    // bei `null` die erste freie Zone; ein Mensch behaelt Escape = eine
    // Stufe zurueck, aber nur, wenn es eine Stufe GIBT — bei einer
    // einzigen waehlbaren Kreatur heisst Escape „ganz abbrechen".
    // MAX_RUECKSPRUENGE als letzte Linie fuer jeden weiteren Pfad.
    const automatAntwortet = () =>
      engine.isCpuPlayer(pi) || engine._inMctsSim || engine._fastMode;
    const MAX_RUECKSPRUENGE = 20;
    let rueckspruenge = 0;

    let chosenName = null;
    let chosenIdx = -1;   // Handplatz der gewählten Kopie (gleichnamige können verschiedene Stufen haben)
    let chosenVorrat = false;   // 12.11.: die gewaehlte Karte liegt in Crestinas Vorrat
    let dest = null;
    while (!dest) {
      // ── Step 1: pick the Creature to summon ──
      // In-hand picker (no gallery popup): the hand stays visible and
      // eligible Creatures get the picker's highlight outline.
      // Pattern mirrors Saint Nicolas / Freshya — see
      // cards/effects/saint-nicolas.js and freshya-beauty-of-coolness.js.
      const eligibleIndices = _getSummonableHandIndices(engine, pi);
      const eligibleVorrat = _getSummonableVorratIndices(engine, pi);
      if (eligibleIndices.length + eligibleVorrat.length === 0) return false;
      const kartenwahlAutomatisch = eligibleIndices.length + eligibleVorrat.length === 1;
      if (kartenwahlAutomatisch) {
        chosenVorrat = eligibleIndices.length === 0;
        chosenIdx = chosenVorrat ? eligibleVorrat[0] : eligibleIndices[0];
        chosenName = chosenVorrat ? ps.creationZone[chosenIdx] : ps.hand[chosenIdx];
      } else {
        const picked = await engine.promptGeneric(pi, {
          type: 'pickHandCard',
          title: CARD_NAME,
          description: 'Click a Level 1 or lower Creature in your hand to summon. SnowItAll will Freeze it for 2 turns.',
          eligibleIndices,
          creationEligibleIndices: eligibleVorrat,
          confirmLabel: '❄️ Summon!',
          cancellable: true,
        });
        if (!picked || picked.cancelled || picked.handIndex == null) return false;
        chosenVorrat = !!picked.fromCreation;
        if (!(chosenVorrat ? eligibleVorrat : eligibleIndices).includes(picked.handIndex)) return false;
        chosenIdx = picked.handIndex;
        chosenName = chosenVorrat ? ps.creationZone[chosenIdx] : ps.hand[chosenIdx];
      }
      if (!chosenName) return false;

      // ── Step 2: pick destination slot ──
      // Cancellable: a cancel here loops back to the Creature picker
      // so the player can re-choose. With exactly 1 free slot AND
      // exactly 1 eligible Creature, both steps auto-pick — no way
      // to cancel back, which matches the "single legal choice"
      // expectation.
      const freeSlots = _findFreeOwnSupportSlots(engine, pi, chosenName);
      if (freeSlots.length === 0) return false;
      if (freeSlots.length === 1) {
        dest = freeSlots[0];
        break;
      }
      // The zonePick UI renders a "← Back" button and honours Escape
      // when `cancellable: true` — both paths return
      // `{ cancelled: true }`, which loops back to the Creature pick.
      const pick = await ctx.promptZonePick(freeSlots, {
        title: CARD_NAME,
        description: kartenwahlAutomatisch
          ? `Place ${chosenName} into a free Support Zone.`
          : `Place ${chosenName} into a free Support Zone. Cancel to pick a different Creature.`,
        cancellable: true,
      });
      if (!pick || pick.cancelled) {
        rueckspruenge++;
        // Automat oder Notbremse: erste freie Zone statt Rueckschleife.
        if (automatAntwortet() || rueckspruenge > MAX_RUECKSPRUENGE) {
          dest = freeSlots[0];
          break;
        }
        // Mensch: gab es keine Kartenwahl, gibt es auch kein „zurueck" —
        // Escape bricht den Effekt ab (kostet nichts, HOPT bleibt frei).
        if (kartenwahlAutomatisch) return false;
        // Sonst: zurueck zum Kartenpicker.
        chosenName = null;
        continue;
      }
      dest = freeSlots.find(z => z.heroIdx === pick.heroIdx && z.slotIdx === pick.slotIdx
        && z.owner === (pick.owner ?? pi)) || null;   // Kontrolle statt Seite (Styx 28.9.)
      if (!dest) {
        rueckspruenge++;
        if (automatAntwortet() || rueckspruenge > MAX_RUECKSPRUENGE) { dest = freeSlots[0]; break; }
        chosenName = null;
        continue;
      }
    }

    // ── Step 3: splice from hand + summon with full hooks ──
    // Zone confirmed → the effect is committing. ★ W65a: ABER die Beschwoerungskosten der gewaehlten Kreatur (Opfer-/Tribut-Wahl,
    // abbrechbar) kommen noch: solange der Spieler sie abbrechen kann, sieht der Gegner nichts (kein Banner, keine Zeile). Erst
    // wenn die Kosten bezahlt sind, wird der gemerkte Auftritt gezeigt — dann die Landung. HOPT bleibt bei einem Abbruch frei.
    if (savedReveal) engine.gs._pendingCardReveal = savedReveal;
    if (savedPlayLog) engine.gs._pendingPlayLog = savedPlayLog;

    const vorratIdx = chosenVorrat ? (ps.creationZone || []).indexOf(chosenName) : -1;
    const handIdx = chosenVorrat ? vorratIdx : ps.hand[chosenIdx] === chosenName ? chosenIdx : ps.hand.indexOf(chosenName);
    if (handIdx < 0) return false;
    const snowQuelle = chosenVorrat ? { liste: ps.creationZone, ausVorrat: true, idx: vorratIdx } : null;
    if (snowQuelle) engine.rxNimm(ps, snowQuelle); else engine.takeFromPileSync(ps, 'hand', handIdx);

    const kernOpts = { source: CARD_NAME, alsZusatzaktion: true, fromHand: true, controller: pi };   // Kontrolle statt Seite (Styx 28.9.): Feldseite + Kontrolleur
    if (!(await engine._beschwoerungKostenVorAuftritt(chosenName, dest.owner, dest.heroIdx, dest.slotIdx, kernOpts))) {
      // Kosten abgebrochen / Sperre: Karte zurueck auf die Hand, der Effekt gilt als nicht benutzt, der Gegner hat nichts gesehen.
      delete engine.gs._pendingCardReveal; delete engine.gs._pendingPlayLog;
      if (snowQuelle) engine.handkarteZurueck(pi, chosenName, snowQuelle); else engine.returnToPile(ps, 'hand', chosenName, handIdx);   // v1394
      engine.sync();
      return false;
    }
    kernOpts._sperrenGeprueft = true; kernOpts._kostenGezahlt = true;
    engine._firePendingCardReveal();

    const summonResult = await engine.summonCreatureWithHooks(chosenName, dest.owner, dest.heroIdx, dest.slotIdx, kernOpts);
    if (!summonResult?.inst) {
      // Race / cancelled by a beforeSummon cost — refund the hand card.
      if (snowQuelle) engine.handkarteZurueck(pi, chosenName, snowQuelle); else engine.returnToPile(ps, 'hand', chosenName, handIdx);   // v1394
      return false;
    }

    // ── Step 4: Freeze the freshly-summoned Creature for 2 turns ──
    await engine.applyCreatureStatus(summonResult.inst, 'frozen', {
      duration: FREEZE_DURATION,
      sourceOwner: pi,
      source: CARD_NAME,
      animationType: 'ice_encase',
    });

    engine.log('snowitall_summon', {
      player: ps.username, summoned: chosenName,
      heroIdx: dest.heroIdx, slotIdx: dest.slotIdx,
    });
    engine.sync();
    return true;
  },
};
