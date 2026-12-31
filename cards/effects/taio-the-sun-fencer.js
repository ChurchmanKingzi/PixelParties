// ═══════════════════════════════════════════
//  CARD EFFECT: "Taio, the Sun Fencer"
//  Hero — 400 HP / 80 ATK, starting abilities Fighting + Thieving.
//
//  Effect:
//    1. While Taio has an Artifact with a cost of 10 or more
//       equipped to him, every Destruction Magic Spell HE casts
//       has its level reduced by Taio's Fighting level.
//    2. Taio's Attack stat is increased by 20 for every Artifact
//       equipped to him.
//
//  Wiring:
//    • Level-reduction lives in the engine's generic level-
//      reduction hook `reduceCardLevel(cardData, engine, ownerIdx,
//      inst, heroIdx)`. The `heroIdx` arg (added alongside this
//      card — see _engine.js `_applyCardLevelReductions`) is the
//      casting Hero's slot, which lets Taio's reducer fire ONLY
//      for spells played from his own slot, not from other Heroes
//      on the same side. The contribution amount is
//      `countAbilitiesForSchool('Fighting', taiosAbZones)` —
//      matches the canonical Fighting-stack count.
//    • The "cost-≥-10 Artifact equipped" gate walks Taio's
//      Support Zone and consults `engine.isEquipInZone(name, inst)`
//      so subtype:'Equipment' Artifacts, opted-in `isEquip`
//      cards, and `treatAsEquip` counter-stamps all qualify.
//      `cardDB[name].cost >= 10` is the numeric cost gate.
//    • The +20 ATK aura is computed via additive grants tracked
//      on each Equipment inst (`inst.counters._taioAtkGranted`).
//      Mirrors Fighting's `atkGranted` pattern so Equipment that
//      leaves Taio's slot correctly revokes its contribution
//      via a single `onCardLeaveZone` listener.
//    • Listener flow:
//        - `onGameStart`: Taio is typically a starting Hero. Walk
//          his Support Zone once and grant +20 per Equipment
//          already in play (rare on turn 0, but covers puzzle /
//          preset boards).
//        - `onCardEnterZone`: fires either when Taio himself
//          enters a Hero Zone (mid-game placement — also walks
//          existing equipment) or when an Equipment enters
//          Taio's Support Zone (grant +20).
//        - `onCardLeaveZone`: fires when an Equipment leaves
//          Taio's slot — revoke the stamped +20. Ignores Taio's
//          own departure (the slot's ATK becomes moot on death/
//          ascension anyway; the engine resets `hero.atk` on
//          ascension and dead Heroes don't act).
//        - W51b: UMHAENGEN (Slippery Fridge / Inheritance Ceremony /
//          `actionTransferAttachment`) sendet Enter/Leave nur an die
//          bewegte Karte selbst — Taio sah es nie, der Bonus blieb am
//          Quellhelden stehen und fehlte am Zielhelden. `hooks` laeuft
//          deshalb durch `equipZustandHooks` (_hooks.js): derselbe
//          Leave-Handler hoert auf `onEquipLost`, derselbe Enter-Handler
//          auf `onEquipGained` (nur `isMove`).
// ═══════════════════════════════════════════

const { equipZustandHooks } = require('./_hooks');   // W51b: Umhaengen (Fridge/Ceremony) als Verlassen+Betreten sehen
const CARD_NAME = 'Taio, the Sun Fencer';
const COST_THRESHOLD = 10;
const ATK_PER_ARTIFACT = 20;

// ── Ascension prerequisites for "Taio, Absorber of the Mountain's Heart" ──
// 1. The Sun Sword equipped to this Taio.
// 2. Has defeated an opp Hero with an Attack or Destruction Magic Spell
//    this game (persistent flag on the hero object: `_taioKilledOppHero`).
const ASCEND_TARGET = 'Taio, Absorber of the Mountain\'s Heart';
const SUN_SWORD     = 'The Sun Sword';
const KILL_FLAG     = '_taioKilledOppHero';

module.exports = {
  /** Auch ohne Zonenbewegung: der Hero wird mit den passenden Karten erst (wieder) zu dieser Form (True Form, Abstieg). */
  refreshAscensionReadiness(engine, pi, hi) { _refreshAscension({ _engine: engine, attachedHero: engine.gs.players[pi]?.heroes?.[hi], cardHeroOwner: pi, cardHeroIdx: hi }); },

  activeIn: ['hero'],

  // Negiert, Frozen oder Stunned: die erhaltenen +20 bleiben (Spielgestalter 23.12.2026), neue Artifacts zählen erst danach; abgelegte nehmen ihren Bonus immer mit.
  passivRuht: (engine, inst, ruht) => { if (!ruht) _grantForExistingEquipment(engine._createContext(inst, {})); },
  bypassStatusFilterHooks: ['onCardLeaveZone', 'onEquipLost'],

  /**
   * Engine-queried level-reduction hook. `heroIdx` (5th arg) is the
   * casting Hero — Taio only reduces spells HE casts, so bail when
   * the caster isn't Taio's own slot.
   */
  reduceCardLevel(cardData, engine, ownerIdx, inst, heroIdx) {
    if (!cardData) return 0;
    // Only Destruction Magic Spells.
    if (cardData.cardType !== 'Spell') return 0;
    if (cardData.spellSchool1 !== 'Destruction Magic'
        && cardData.spellSchool2 !== 'Destruction Magic') return 0;
    // Per-Hero gate: this Taio inst's slot must match the casting Hero.
    // `heroIdx` may be `undefined` from lookahead-style callers that
    // don't know the caster — treat that as "not Taio's spell".
    if (heroIdx == null) return 0;
    if (inst?.heroIdx !== heroIdx) return 0;
    // Styx 28.9.: Taios Zonen liegen auf der Brettseite seiner Instanz
    // (`inst.owner`), nicht beim Kontrolleur `ownerIdx`.
    const seite = inst?.owner ?? ownerIdx;
    // Conditional gate: at least one Artifact (cost ≥ 10) equipped.
    if (!_hasHighCostArtifactEquipped(engine, seite, heroIdx)) return 0;
    // Reduction amount = Taio's Fighting level.
    return engine.countAbilitiesForSchool('Fighting', engine.abilityStapelNamen(seite, heroIdx));
  },

  hooks: equipZustandHooks({
    // W51b: `equipZustandHooks` — Umhaengen (Slippery Fridge / Inheritance Ceremony) sendet Enter/Leave nur an die bewegte Karte; dieser Zustandslauscher bekommt es ueber
    // `onEquipLost` / `onEquipGained` (isMove) mit denselben Handlern (siehe _hooks.js).
    /**
     * Starting-hero entry. Walk Taio's Support Zone and grant the
     * +20 ATK per Artifact already in play. No-op on the typical
     * turn-1 board (Heroes start with empty Support Zones), but
     * defensive against puzzle / preset / Ascension-into-Taio
     * starts that drop Equipment in alongside the Hero.
     */
    onGameStart: async (ctx) => {
      _grantForExistingEquipment(ctx);
      _refreshAscension(ctx);
    },

    /**
     * Two reasons this fires for Taio's listener:
     *   (a) Taio himself just entered the Hero Zone (Ascension,
     *       Quetzahuitl-style placement, future hero-revive paths).
     *       Treat exactly like onGameStart — walk equipment and
     *       grant.
     *   (b) Some other card entered the board. If it landed in
     *       Taio's Support Zone AND counts as an Equipment Artifact,
     *       grant +20 ATK.
     */
    onCardEnterZone: async (ctx) => {
      const entering = ctx.enteringCard;
      if (!entering) return;
      // Case (a): Taio entered his own slot.
      if (entering.id === ctx.card.id) {
        _grantForExistingEquipment(ctx);
        return;
      }
      // Case (b): something else entered. Must be in Taio's slot,
      // on his side, and qualify as an Equipment.
      if (entering.zone !== 'support') return;
      if (entering.heroIdx !== ctx.cardHeroIdx) return;
      // Styx 28.9.: Taios Zone = Brettseite, gleich wer die Karte kontrolliert.
      if (ctx._engine.physicalSide(entering) !== (ctx.cardHeroOwner ?? ctx.cardOwner)) return;
      if (!ctx._engine.isEquipInZone(entering.name, entering)) return;
      if (ctx._engine.countsAsAbilityInZone(entering.name, entering)) return;   // Cloak of Edge: auf dem Brett nur Ability, kein Artifact
      _grantAura(ctx, entering);
      // The Sun Sword landing is one half of the ascension gate —
      // refresh so the hero picks up `ascensionReady` the moment
      // both conditions are satisfied.
      if (entering.name === SUN_SWORD) _refreshAscension(ctx);
    },

    /**
     * Geliehen (??? the Shapeshifter): alle gestempelten +20 ATK gehen mit
     * der Gestalt zurueck — danach ist das Skript nicht mehr Taios und
     * `onCardLeaveZone` fuer die abfallenden Ausruestungen laeuft nicht
     * mehr (H01-heroes-14).
     */
    onIdentityLost: async (ctx) => {
      const engine = ctx._engine;
      for (const inst of engine.cardInstances) {
        if (inst.zone !== 'support' || inst.heroIdx !== ctx.cardHeroIdx) continue;
        if (engine.physicalSide(inst) !== (ctx.cardHeroOwner ?? ctx.cardOwner)) continue;
        if (inst.counters?._taioAtkGranted) _revokeAura(ctx, inst);
      }
    },

    /**
     * Revoke +20 when an Equipment leaves Taio's slot. Ignore
     * Taio's own departure (his ATK is moot on death / ascension —
     * the engine clears or replaces `hero.atk` on those paths).
     */
    onCardLeaveZone: async (ctx) => {
      const leaving = ctx.leavingCard;
      if (!leaving) return;
      if (leaving.id === ctx.card.id) {
        // Als Ausrüstung angelegt (Initiation Ritual): der Träger lebt weiter und verliert den Effekt — alle Boni, die DIESE Karte vergeben hat (auch den für sich selbst), gehen mit ihr.
        if (ctx.fromZone !== 'support') return;
        for (const inst of [...ctx._engine.cardInstances]) {
          if (inst.counters?._taioAtkGranted && inst.counters._taioAtkGrantedBy === ctx.card.id) _revokeAura(ctx, inst);
        }
        return;
      }
      if (ctx.fromZone !== 'support') return;
      if (ctx.fromHeroIdx !== ctx.cardHeroIdx) return;
      // W51b: nur die Brettseite meines Helden — in der Spiegelpartie (Taio gegen Taio, gleicher Heldenplatz) sahen beide Taios jeden Abgang und der
      // falsche buchte seinen Bonus ab. Zusaetzlich traegt der Stempel unten, WER ihn vergeben hat (`_taioAtkGrantedBy`).
      if (ctx.fromOwner != null && ctx.fromOwner !== (ctx.cardHeroOwner ?? ctx.cardOwner)) return;
      if (leaving.counters?._taioAtkGranted) _revokeAura(ctx, leaving);
      // The Sun Sword leaving is one half of the ascension gate —
      // refresh so `ascensionReady` clears when the Sword is gone.
      if (leaving.name === SUN_SWORD) _refreshAscension(ctx);
    },

    /**
     * Wiederbelebung (H04-03): Beim Heldentod wirft die Engine die Ausruestung ab, ohne
     * `onCardLeaveZone` an Taio zu melden — ihre +20 blieben in `hero.atk` stehen. Hier
     * die Summe der Boni abziehen, die zu keiner noch liegenden Ausruestung mehr gehoeren.
     */
    onHeroRevive: async (ctx) => {
      const hero = ctx.attachedHero;
      if (!hero || ctx.hero !== hero) return;
      const engine = ctx._engine;
      const seite = ctx.cardHeroOwner ?? ctx.cardOwner;
      let bleibt = 0;
      for (const inst of engine.cardInstances) {
        if (inst.zone !== 'support' || inst.heroIdx !== ctx.cardHeroIdx) continue;
        if (engine.physicalSide(inst) !== seite) continue;
        bleibt += inst.counters?._taioAtkGranted || 0;
      }
      const verwaist = (ctx.card.counters._taioAtkTotal || 0) - bleibt;
      if (verwaist <= 0) return;
      engine.actionAtkAura(hero, seite, ctx.cardHeroIdx, -verwaist, ctx.card);   // Rücknahme läuft immer
      ctx.card.counters._taioAtkTotal = bleibt;
      engine.sync();
    },

    /**
     * Persistent kill-tracker for the ascension gate. Sets a flag on
     * Taio's hero object when an opp Hero is KO'd by an Attack or
     * Destruction Magic Spell card whose `heroIdx` matches Taio's
     * slot (i.e. Taio was the caster). The flag persists across
     * turns and through the ascension itself — on Ascend, the same
     * hero object's `name` flips to the Ascended card; the flag
     * lingers harmlessly. `_bypassDeadHeroFilter: true` is set on
     * the hookCtx by the engine for ON_HERO_KO, so this listener
     * fires even when targeting the dying hero's side.
     */
    onHeroKO: async (ctx) => {
      const hero = ctx.attachedHero;
      if (!hero?.name) return;
      if (hero[KILL_FLAG]) return;        // already recorded — no-op
      if (!ctx.hero?.name) return;
      // Dying hero must belong to Taio's opponent.
      const engine = ctx._engine;
      const dyingOwner = engine._findHeroOwner(ctx.hero);
      // Styx 28.9.: „opp Hero" nach Kontrolle.
      if (dyingOwner < 0 || engine.heroSideOf(dyingOwner, ctx.hero) === ctx.cardOwner) return;
      // Source attribution: same slot as Taio (Brettseite + Index), and an
      // Attack or Destruction Magic Spell card.
      const src = ctx.source;
      if (!src?.name) return;
      if ((src.heroOwner ?? src.owner) !== (ctx.cardHeroOwner ?? ctx.cardOwner)) return;
      if (src.heroIdx !== ctx.cardHeroIdx) return;
      const cd = engine._getCardDB()[src.name];
      if (!cd) return;
      // W32a (Al, 22.10.2026): auch ein Effekt, der als Attack dieses Helden ZÄHLT (Bamboo Staff/Sacrificial Dagger am Träger, Javelin Throw, Sword in a Bottle,
      // Infected Greatmaw-Treffer) ist „eine Attack".
      const isAttack = cd.cardType === 'Attack' || engine._heldenEffektStufe?.(src.name, 'attack', src) != null;
      const isDMSpell = cd.cardType === 'Spell'
        && (cd.spellSchool1 === 'Destruction Magic'
            || cd.spellSchool2 === 'Destruction Magic');
      if (!isAttack && !isDMSpell) return;
      hero[KILL_FLAG] = true;
      engine.log('taio_kill_flag_set', {
        hero: hero.name, by: src.name, victim: ctx.hero.name,
      });
      _refreshAscension(ctx);
    },
  }),
};

// ═══════════════════════════════════════════
//  Helpers
// ═══════════════════════════════════════════

/**
 * True iff Taio has at least one Support-Zone card that qualifies as
 * Equipment AND has `cost >= 10` in the static card DB. Reads
 * `cardInstances` directly so per-instance facts (faceDown,
 * `treatAsEquip` counter via `isEquipInZone`'s inst-aware branch)
 * are respected.
 */
function _hasHighCostArtifactEquipped(engine, ownerIdx, heroIdx) {
  // Styx 28.9.: `ownerIdx` = Brettseite von Taio.
  const cardDB = engine._getCardDB();
  for (const inst of engine.cardInstances) {
    if (inst.zone !== 'support') continue;
    if (inst.heroIdx !== heroIdx) continue;
    if (engine.physicalSide(inst) !== ownerIdx) continue;
    if (inst.faceDown) continue;
    if (engine.countsAsAbilityInZone(inst.name, inst)) continue;   // Cloak of Edge: auf dem Brett nur Ability, kein Artifact
    if (!engine.isEquipInZone(inst.name, inst)) continue;
    const cd = engine.getEffectiveCardData(inst) || cardDB[inst.name];   // Race Boat Captain: 4 statt 12
    if ((cd?.cost || 0) >= COST_THRESHOLD) return true;
  }
  return false;
}

/**
 * Walk Taio's Support Zone and grant the +20 ATK aura for each
 * Equipment Artifact already in place. Idempotent: skips any
 * inst that already carries a `_taioAtkGranted` stamp, so a
 * mid-game Ascension that fires both `onCardEnterZone` (Taio)
 * and replays `onGameStart` won't double-grant.
 */
function _grantForExistingEquipment(ctx) {
  const engine = ctx._engine;
  if (engine.isCardPassiveDormant(ctx.card)) return;
  const ownerIdx = ctx.cardHeroOwner ?? ctx.cardOwner;   // Styx 28.9.: Brettseite
  const heroIdx  = ctx.cardHeroIdx;
  for (const inst of engine.cardInstances) {
    if (inst.zone !== 'support') continue;
    if (inst.heroIdx !== heroIdx) continue;
    if (engine.physicalSide(inst) !== ownerIdx) continue;
    if (inst.faceDown) continue;
    if (engine.countsAsAbilityInZone(inst.name, inst)) continue;   // Cloak of Edge: auf dem Brett nur Ability, kein Artifact
    if (!engine.isEquipInZone(inst.name, inst)) continue;
    if (inst.counters?._taioAtkGranted) continue; // already granted
    _grantAura(ctx, inst);
  }
}

/** Apply +20 ATK to Taio and stamp the granting Equipment's inst. */
function _grantAura(ctx, equipInst) {
  const hero = ctx.attachedHero;
  if (!hero || !hero.name) return;
  // Umhängen ohne `quiet` (Loot the Princess, Treasure Theft, LOCUST) meldet die Ankunft zweimal: `onCardEnterZone` UND `onEquipGained` — gebucht wird einmal je Ausrüstung.
  if (equipInst.counters?._taioAtkGranted && equipInst.counters._taioAtkGrantedBy === ctx.card?.id) return;
  const engine = ctx._engine;
  // Canonical engine ATK delta helper — routes through Curse's
  // suppression accumulator when Taio is cursed.
  // Engine-Tor (1.12.2026): `actionAtkAura` — Taios eigener Heldeneffekt geht durch, gebucht wird nur, was die Engine bucht.
  if (!engine.actionAtkAura(hero, ctx.cardHeroOwner ?? ctx.cardOwner, ctx.cardHeroIdx, ATK_PER_ARTIFACT, ctx.card)) return;   // Styx 28.9.
  if (!equipInst.counters) equipInst.counters = {};
  equipInst.counters._taioAtkGranted = ATK_PER_ARTIFACT;
  if (ctx.card?.id) equipInst.counters._taioAtkGrantedBy = ctx.card.id;   // W51b: wer hat den Bonus vergeben (Spiegelpartie)
  // Summe aller gewaehrten Boni auf Taios Instanz: beim Heldentod gehen die Stempel
  // mit der abgeworfenen Ausruestung verloren (H04-03, `onHeroRevive`).
  if (ctx.card?.counters) ctx.card.counters._taioAtkTotal = (ctx.card.counters._taioAtkTotal || 0) + ATK_PER_ARTIFACT;
  engine.log('taio_aura_grant', {
    hero: hero.name, equipment: equipInst.name, amount: ATK_PER_ARTIFACT,
  });
  engine.sync();
}

/** Revoke the stamped +20 ATK when its Equipment leaves Taio's slot. */
function _revokeAura(ctx, equipInst) {
  const hero = ctx.attachedHero;
  if (!hero || !hero.name) return;
  const engine = ctx._engine;
  const amount = equipInst.counters._taioAtkGranted || 0;
  if (amount <= 0) return;
  // W51b: nur der Taio bucht ab, der den Bonus vergeben hat (zwei Taios sehen dasselbe Ereignis).
  const geber = equipInst.counters._taioAtkGrantedBy;
  if (geber && ctx.card?.id && geber !== ctx.card.id) return;
  engine.actionAtkAura(hero, ctx.cardHeroOwner ?? ctx.cardOwner, ctx.cardHeroIdx, -amount, ctx.card);   // Styx 28.9. — Rücknahme läuft immer
  delete equipInst.counters._taioAtkGranted;
  delete equipInst.counters._taioAtkGrantedBy;
  if (ctx.card?.counters) ctx.card.counters._taioAtkTotal = Math.max(0, (ctx.card.counters._taioAtkTotal || 0) - amount);
  engine.log('taio_aura_revoke', {
    hero: hero.name, equipment: equipInst.name, amount,
  });
  engine.sync();
}

/**
 * Re-evaluate the two ascension conditions and toggle the standard
 * `ascensionReady` / `ascensionTarget` flags the engine's hand-card
 * gate (`canPlayCard` on Ascended Heroes, line ~14160 in app-board.jsx)
 * reads. Called from the Sun Sword equip/unequip listeners and from
 * the onHeroKO kill-flag setter.
 */
function _refreshAscension(ctx) {
  const hero = ctx.attachedHero;
  if (!hero?.name) return;
  if (hero.name !== CARD_NAME) return; // Already ascended or otherwise replaced.
  const engine = ctx._engine;
  const hasSword = engine.cardInstances.some(c =>
    c.zone === 'support'
    && c.heroIdx === ctx.cardHeroIdx
    && engine.physicalSide(c) === (ctx.cardHeroOwner ?? ctx.cardOwner)   // Styx 28.9.
    && c.name === SUN_SWORD
    && !c.faceDown,
  );
  if (hasSword && hero[KILL_FLAG]) {
    hero.ascensionReady  = true;
    hero.ascensionTarget = ASCEND_TARGET;
  } else {
    delete hero.ascensionReady;
    delete hero.ascensionTarget;
  }
}
