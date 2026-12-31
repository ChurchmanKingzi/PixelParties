// ═══════════════════════════════════════════
//  CARD EFFECT: "Toras, Master of all Weapons"
//  Hero — 350 HP, 120 ATK
//  Starting abilities: Fighting × 2
//
//  ① Passive: +40 ATK for each Artifact with a
//    different name equipped to this Hero.
//    Recalculated whenever an Artifact enters
//    or leaves this Hero's Support Zone; nichts
//    Neues, solange sein Effekt negiert ist (`passivRuht`).
//    W51b: auch beim UMHAENGEN (Slippery Fridge / Inheritance
//    Ceremony): `hooks` laeuft durch `equipZustandHooks` — der Leave-
//    Handler hoert zusaetzlich auf `onEquipLost`, der Enter-Handler auf
//    `onEquipGained` (nur `isMove`); das echte Enter/Leave eines
//    Umhaengens geht nur an die bewegte Karte.
//
//  ② Restriction: this Hero can never hit more
//    than 1 target with an Attack.
//    Enforced via heroFlags.singleTargetAttack —
//    promptMultiTarget caps to 1 automatically,
//    and individual Attack cards with secondary
//    multi-hit effects (e.g. Whirlwind Strike)
//    check the same flag.
// ═══════════════════════════════════════════

const { hasCardType, baseCardName, equipZustandHooks, isArtifactCreature } = require('./_hooks');

const CARD_NAME = 'Toras, Master of all Weapons';
const ATK_PER_ARTIFACT = 40;

/**
 * Count the number of uniquely named Artifacts currently equipped to a
 * specific hero's Support Zone. Optionally excludes one card instance by
 * ID (used when called from onCardLeaveZone, where the departing card may
 * still be present in cardInstances when the hook fires).
 *
 * @param {object} engine
 * @param {number} pi         - Player index who controls the hero
 * @param {number} heroIdx    - Hero column index
 * @param {string} [excludeId] - cardInstance ID to exclude from the count
 * @returns {string[]} die verschiedenen Artifact-Namen
 */
function artifactNamen(engine, pi, heroIdx, excludeId) {
  const cardDB = engine._getCardDB();
  const names = new Set();
  for (const inst of engine.cardInstances) {
    if (excludeId && inst.id === excludeId) continue;
    if (inst.zone !== 'support') continue;
    if (inst.heroIdx !== heroIdx) continue;
    // Artifacts in Toras' column (Styx 28.9.: `pi` = Brettseite).
    if (engine.physicalSide(inst) !== pi) continue;
    // Cloak of Edge & Co. zaehlen in der Support-Zone als ABILITY und
    // duerfen Toras' Artefakt-Zaehlung deshalb nicht erhoehen
    // (Als Ruling 5.8.).
    if (engine.countsAsAbilityInZone(inst.name, inst)) continue;
    // „EQUIPPED" Artifact: eine Artifact Creature (Robird, Pollution Spewer, Powder Keg, Debt-O-Tron …) steht als Kreatur in der Zone, sie ist nicht ausgeruestet.
    // Angelegte Heroes (Initiation Ritual, Shapeshifter) zählen als Equipment Artifacts mit (`istEquipArtifact`).
    const cd = engine.getEffectiveCardData(inst) || cardDB[inst.name];
    if (!engine.istEquipArtifact(inst) && !(cd && hasCardType(cd, 'Artifact') && !isArtifactCreature(cd) && !inst.faceDown)) continue;
    names.add(baseCardName(inst.name));   // v876
  }
  return [...names];
}

/**
 * Apply (or update) the ATK bonus for Toras. Computes the new total bonus
 * from the current artifact count, diffs against the stored value, and
 * adjusts hero.atk by the delta only.
 */
function applyAtkBonus(ctx, excludeId) {
  const engine = ctx._engine;
  const gs = engine.gs;
  // Styx 28.9.: Toras, seine Zonen und seine ATK auf der Brettseite.
  const pi = ctx.cardHeroOwner ?? ctx.cardOwner;
  const heroIdx = ctx.cardHeroIdx;
  const hero = ctx.attachedHero ?? gs.players[pi]?.heroes?.[heroIdx];
  if (!hero?.name) return;

  let namen = artifactNamen(engine, pi, heroIdx, excludeId);
  // negiert/Frozen/Stunned: erhaltene Boni bleiben (Spielgestalter 23.12.2026), neue kommen erst danach (`passivRuht`)
  if (engine.isCardPassiveDormant(ctx.card)) namen = namen.filter(n => (ctx.card.counters.torasNamen || []).includes(n));
  ctx.card.counters.torasNamen = namen;
  const count      = namen.length;
  const newBonus   = count * ATK_PER_ARTIFACT;
  const oldBonus   = ctx.card.counters.torasAtkBonus || 0;
  const delta      = newBonus - oldBonus;

  if (delta === 0) return;

  // Engine ATK helper routes through Curse's suppression accumulator
  // when Toras is cursed.
  // Engine-Tor (1.12.2026): `actionAtkAura` — Toras' eigener Heldeneffekt geht durch, gebucht wird nur, was die Engine bucht (Rücknahmen immer).
  const gebucht = engine.actionAtkAura(hero, pi, heroIdx, delta, ctx.card);
  if (!gebucht) return;
  ctx.card.counters.torasAtkBonus = oldBonus + gebucht;

  engine.log('toras_atk_update', {
    hero: hero.name, artifacts: count, bonus: newBonus, delta,
  });
  engine.sync();
}

/**
 * Register Toras's single-target attack restriction on heroFlags.
 */
function registerFlag(ctx) {
  const gs = ctx._engine.gs;
  if (!gs.heroFlags) gs.heroFlags = {};
  const key = `${ctx.cardHeroOwner ?? ctx.cardOwner}-${ctx.cardHeroIdx}`;   // Styx 28.9.: Brettseite
  if (!gs.heroFlags[key]) gs.heroFlags[key] = {};
  gs.heroFlags[key].singleTargetAttack = true;
}

/**
 * Remove the single-target restriction when Toras leaves play.
 */
function clearFlag(ctx) {
  const gs = ctx._engine.gs;
  const key = `${ctx.cardHeroOwner ?? ctx.cardOwner}-${ctx.cardHeroIdx}`;   // Styx 28.9.
  if (gs.heroFlags?.[key]) {
    delete gs.heroFlags[key].singleTargetAttack;
    if (Object.keys(gs.heroFlags[key]).length === 0) {
      delete gs.heroFlags[key];
    }
  }
}

/** Der Effekt endet am Träger: gebuchter ATK-Bonus und Ein-Ziel-Schranke gehen mit. */
function nimmAllesZurueck(ctx) {
  const hero = ctx.attachedHero, bonus = ctx.card?.counters?.torasAtkBonus || 0;
  if (hero && bonus) {
    ctx._engine.actionAtkAura(hero, ctx.cardHeroOwner ?? ctx.cardOwner, ctx.cardHeroIdx, -bonus, ctx.card);
    ctx.card.counters.torasAtkBonus = 0;
  }
  clearFlag(ctx);
}

module.exports = {
  activeIn: ['hero'],
  passivRuht: (engine, inst) => applyAtkBonus(engine._createContext(inst, {})),
  // Nur das Nachrechnen läuft auch durch, während Toras Stunned/Frozen/negiert ist (abgelegte Artifacts nehmen ihren Bonus mit).
  bypassStatusFilterHooks: ['onCardEnterZone', 'onCardLeaveZone', 'onEquipGained', 'onEquipLost'],

  hooks: equipZustandHooks({
    // W51b: `equipZustandHooks` — Umhaengen (Slippery Fridge / Inheritance Ceremony) sendet Enter/Leave nur an die bewegte Karte; dieser Zustandslauscher bekommt es ueber
    // `onEquipLost` / `onEquipGained` (isMove) mit denselben Handlern (siehe _hooks.js).
    // ── Register flag + calculate initial bonus ──────────────────────────────

    onGameStart: (ctx) => {
      registerFlag(ctx);
      applyAtkBonus(ctx);
    },

    onPlay: (ctx) => {
      registerFlag(ctx);
      applyAtkBonus(ctx);
    },

    // ── Recalculate when an Artifact enters this hero's support zone ─────────

    onCardEnterZone: async (ctx) => {
      if (ctx.toZone !== 'support') return;
      if (ctx.toHeroIdx !== ctx.cardHeroIdx) return;

      const enteringCard = ctx.enteringCard;
      if (!enteringCard) return;
      // Neuberechnung ist unkritisch: die Zaehlfunktion oben laesst
      // als Ability zaehlende Karten bereits aus.

      applyAtkBonus(ctx);
    },

    // ── Recalculate when an Artifact leaves this hero's support zone ─────────

    onCardLeaveZone: async (ctx) => {
      if (ctx.fromZone !== 'support') return;
      if (ctx.fromHeroIdx !== ctx.cardHeroIdx) return;

      // W51b: bei `onEquipLost` (Umhaengen) ist `leavingCard` die bewegte Karte; sonst wie bisher ueber den Platz suchen.
      const leavingInst = ctx.leavingCard || ctx._engine.cardInstances.find(c =>
        c.owner === (ctx.cardHeroOwner ?? ctx.cardOwner) && c.zone === 'support' &&
        c.heroIdx === ctx.fromHeroIdx && c.zoneSlot === ctx.fromZoneSlot,
      );
      // Neuberechnung ist unkritisch: die Zaehlfunktion oben laesst
      // als Ability zaehlende Karten bereits aus.

      // Toras selbst geht (angelegt über Initiation Ritual): sein Träger verliert den ganzen Bonus, nicht nur den Anteil für ihn.
      if (leavingInst && leavingInst.id === ctx.card.id) return nimmAllesZurueck(ctx);
      applyAtkBonus(ctx, leavingInst?.id);
    },

    // ── Wiederbelebung: die Ausruestung ging beim Tod verloren, ihr Bonus nicht ─
    // (H04-03) Beim Heldentod wirft die Engine die Ausruestung ab, ohne Torasʼ
    // eigenen `onCardLeaveZone` zu rufen — `hero.atk` behielt den Phantom-Bonus.
    // Bei der Wiederbelebung neu rechnen: Zaehlung (0 ohne Ausruestung) gegen den
    // gemerkten Bonus.
    onHeroRevive: (ctx) => {
      if (!ctx.attachedHero || ctx.hero !== ctx.attachedHero) return;
      applyAtkBonus(ctx);
    },

    // ── Geliehene Gestalt (??? the Shapeshifter) endet: ATK-Bonus und Ein-Ziel-Schranke gehen mit ─
    onIdentityLost: (ctx) => nimmAllesZurueck(ctx),

    // ── Clean up flag and stored bonus when Toras is KO'd ───────────────────

    onHeroKO: (ctx) => {
      if (ctx.deadHero?.name !== CARD_NAME) return;
      // hero.atk resets on KO anyway, but clean up our stored counter and flag
      if (ctx.card?.counters) ctx.card.counters.torasAtkBonus = 0;
      clearFlag(ctx);
    },
  }),
};
