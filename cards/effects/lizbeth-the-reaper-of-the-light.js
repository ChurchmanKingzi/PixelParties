// ═══════════════════════════════════════════
//  CARD EFFECT: "Lizbeth, the Reaper of the Light"
//  Hero (500 HP, 100 ATK — Resistance + Support
//  Magic starting abilities)
//
//  Phases 1-3 of the Lizbeth / Smugbeth feature.
//  During her owner's turn, while alive and not
//  Frozen / Stunned / Negated / Bound, she:
//
//    • PASSIVE (`heroMeetsLevelReq`): opponent
//      ability zones (excluding Toughness) count
//      toward her own spell-school / level
//      requirements and Wisdom discard cost.
//
//    • ACTIVE: opponent ability slots become
//      activatable, sharing HOPT with her own
//      copies of the same ability.
//
//    • PASSIVE MIRROR (auto): opponent ability
//      hooks auto-fire a second time with
//      cardOwner / cardHeroIdx redirected to
//      Lizbeth. Wealth, Mana Mining, Divinity,
//      Wisdom benefit Lizbeth via this path or
//      via Phase 1's effective zone merging.
//
//  Bespoke per-ability handlers (auto-mirror is
//  unsuitable because each script re-walks the
//  borrower's `ps.abilityZones[heroIdx]` for a
//  level lookup that resolves to 0 on Lizbeth's
//  side):
//
//    • FIGHTING (override): max opponent
//      Fighting bonus replaces Lizbeth's own if
//      greater. Recomputed each turn boundary.
//
//    • SMUGNESS: when Lizbeth takes opponent
//      damage on her own turn, retaliate at
//      scaled damage based on opponent's highest
//      Smugness level.
//
//    • RESISTANCE: blocks first N status / non-
//      damage effects targeting Lizbeth, where
//      N = opponent's highest Resistance level
//      (Lv3 = unlimited). Reset on Lizbeth's
//      turn start.
//
//    • CREATIVITY: when an Ability enters
//      Lizbeth's zone, draw cards equal to
//      opponent's highest Creativity level. Soft
//      HOPT per turn.
//
//    • FRIENDSHIP: grants one borrowed Support
//      Magic additional Action per turn (uses
//      Friendship's Lv1 restriction / Lv2-3 draw
//      semantics, but anchored on Lizbeth's
//      hero card as the provider).
//
//    • BIOMANCY: when Lizbeth's owner uses a
//      Potion, optionally convert it to a
//      Biomancy Token on Lizbeth's side, scaled
//      by opponent's highest Biomancy level.
//      Soft HOPT per turn.
//
//  All bespoke handlers gate on the same rule:
//  Lizbeth alive + capable + on her owner's
//  turn. Reactive triggers (Smugness, Resistance)
//  also gate on activePlayer being Lizbeth's
//  owner — borrowing only "exists" during her
//  turn per spec.
// ═══════════════════════════════════════════

// Doppelschul-Karten gehoeren BEIDEN Schulen an (Als Ruling 16.8.).
// Nie `spellSchool1 === …` vergleichen — siehe Helferkommentar.
const { hasSpellSchool } = require('./_hooks');
const { loadCardEffect } = require('./_loader');
const { drawWouldBeBlocked } = require('./_draw-block-shared');
const { frostStumm } = require('./_hooks');   // Frost unter Chilly Dog negiert nicht

const CARD_NAME = 'Lizbeth, the Reaper of the Light';
const FIGHTING_DELTA_KEY = 'lizbethBorrowedFightingDelta';
const FRIENDSHIP_TYPE_ID = 'lizbeth_borrowed_friendship';

/** Common "Lizbeth can borrow" gate: alive, not incapacitated, on
 *  her owner's turn. Used by every bespoke handler so the borrow
 *  flips on/off cleanly each turn boundary.
 *  `ohneStatus`: der gerade eintreffende Status zählt nicht (Resistance fängt ihn ab); `auchTot`: der tödliche Treffer selbst (Smugness). */
function lizbethActiveBorrower(ctx, { ohneStatus, auchTot } = {}) {
  const engine = ctx._engine;
  const hero = ctx.attachedHero;
  if (!hero?.name || (hero.hp <= 0 && !auchTot)) return false;
  const s = hero.statuses || {};
  if (['frozen', 'stunned', 'negated', 'bound'].some(k => s[k] && k !== ohneStatus && !(k === 'frozen' && !frostStumm(engine, hero)))) return false;
  if ((engine.gs.activePlayer ?? -1) !== ctx.cardOwner) return false;
  return true;
}

/** Highest stack length of `abilityName` across opponent's heroes
 *  (capable hosts only — dead / frozen / stunned / negated opponents
 *  contribute nothing). */
function maxOpponentAbilityLevel(engine, pi, abilityName) {
  let max = 0;
  // Kontrolle statt Seite (Styx 28.9.): Helden, die der Gegner
  // KONTROLLIERT; ihre Ability-Zonen liegen physisch beim Besitzer.
  for (const { physOwner, heroIdx: hi, hero } of engine.opponentsOf(pi).flatMap(oi => engine.heroesControlledBy(oi))) {
    if (!hero?.name || hero.hp <= 0) continue;
    if (engine._isHeroAbilityPassiveSilenced(physOwner, hi)) continue;   // nur sein EFFEKT negiert (Locke …): die Abilities bleiben ausleihbar
    // 24.10.: auch die Stapel in den Support Zonen des Gegners (Xal, Xalibur).
    for (const e of engine.abilityStapelListe(physOwner, hi)) {
      if (e.namen[0] === abilityName && e.namen.length > max) max = e.namen.length;
    }
  }
  return max;
}

// ────────────────────────────────────────────────────
//  FIGHTING (Phase 2 — override)
// ────────────────────────────────────────────────────

function fightingTotalForHero(engine, pi, heroIdx) {
  const hero = engine.gs.players[pi]?.heroes?.[heroIdx];
  if (!hero?.name || hero.hp <= 0) return 0;
  let total = 0;
  for (const inst of engine.cardInstances) {
    if (!engine.istWirksameAbility(inst)) continue;   // 24.10.: auch Fighting in einer Support Zone (Xal, Xalibur)
    if (inst.name !== 'Fighting' && inst.counters?.copiedAbility !== 'Fighting') continue;   // Performance auf Fighting ist eine Kopie davon
    if ((inst.controller ?? inst.owner) !== pi) continue;
    if (inst.heroIdx !== heroIdx) continue;
    total += inst.counters?.atkGranted || 0;
  }
  return total;
}

function recomputeFighting(ctx) {
  const engine = ctx._engine;
  const pi = ctx.cardOwner;
  const heroIdx = ctx.cardHeroIdx;
  // Kontrolle statt Seite (Styx 28.9.): physische Seite des Helden
  const feld = ctx.cardHeroOwner ?? pi;
  const hero = ctx.attachedHero;
  if (!hero?.name) return;

  const isMyTurn = (engine.gs.activePlayer ?? -1) === pi;
  const canAct = hero.hp > 0
    && !frostStumm(engine, hero)
    && !hero.statuses?.stunned
    && !hero.statuses?.negated
    && !hero.statuses?.bound;

  let desiredDelta = 0;
  if (isMyTurn && canAct) {
    const ownTotal = fightingTotalForHero(engine, feld, heroIdx);
    let oppHighest = 0;
    // Kontrolle statt Seite (Styx 28.9.): Fighting der Helden, die der
    // Gegner KONTROLLIERT (Instanzen physisch beim Besitzer).
    for (const { physOwner, heroIdx: hi } of engine.opponentsOf(pi).flatMap(oi => engine.heroesControlledBy(oi))) {
      // W7a (A07-30, Al): das Fighting eines gefrorenen/betäubten Gegnerhelden (bzw. mit negierten Abilities) ruht — es wird nicht geliehen.
      if (engine._isHeroAbilityPassiveSilenced(physOwner, hi)) continue;
      const t = fightingTotalForHero(engine, physOwner, hi);
      if (t > oppHighest) oppHighest = t;
    }
    desiredDelta = Math.max(0, oppHighest - ownTotal);
  }

  const prevDelta = hero[FIGHTING_DELTA_KEY] || 0;
  if (desiredDelta === prevDelta) return;
  const diff = desiredDelta - prevDelta;
  // Canonical ATK delta helper — routes through the Curse
  // suppression accumulator when the host is cursed.
  // Engine-Tor (1.12.2026): `actionAtkAura` — Lizbeths eigener Heldeneffekt geht durch, gebucht wird nur, was die Engine bucht (Rücknahmen immer).
  const gebucht = engine.actionAtkAura(hero, feld, heroIdx, diff, ctx.card || CARD_NAME);
  if (!gebucht) return;
  hero[FIGHTING_DELTA_KEY] = prevDelta + gebucht;
  engine.log('lizbeth_fighting_borrow', {
    delta: desiredDelta, prev: prevDelta, atk: hero.atk,
  });
  engine.sync();
}

// ────────────────────────────────────────────────────
//  SMUGNESS — retaliate when Lizbeth takes damage
// ────────────────────────────────────────────────────

async function handleSmugnessMirror(ctx) {
  if (!lizbethActiveBorrower(ctx, { auchTot: true })) return;
  const engine = ctx._engine;
  const gs = engine.gs;
  const pi = ctx.cardOwner;
  const heroIdx = ctx.cardHeroIdx;
  const hero = ctx.attachedHero;
  // Kontrolle statt Seite (Styx 28.9.): physische Seite des Helden
  const feld = ctx.cardHeroOwner ?? pi;

  // Damage event must target THIS Lizbeth.
  const target = ctx.target;
  if (!target || target.hp === undefined) return;
  if (target !== hero) return;

  // No status / DOT damage.
  if (['status', 'burn', 'poison'].includes(ctx.type)) return;

  // Must be from the opponent.
  const srcOwner = ctx.source?.controller ?? ctx.source?.owner ?? -1;
  if (srcOwner < 0 || srcOwner === pi) return;

  const amount = ctx.realDealt ?? ctx.amount;   // der wirklich erlittene Schaden (wie Smugness)
  if (!amount || amount <= 0) return;

  const level = maxOpponentAbilityLevel(engine, pi, 'Smugness');
  if (level <= 0) return;

  const retDamage = level === 1 ? Math.ceil(amount / 2)
                  : level === 2 ? amount
                  : amount * 2;
  if (retDamage <= 0) return;

  // Use Lizbeth's hero card instance as the prompt context. Reuse
  // ctx.promptDamageTarget — same UX as native Smugness.
  const picked = await ctx.promptDamageTarget({
    side: 'any',
    types: ['hero', 'creature'],
    damageType: 'other',
    baseDamage: retDamage,
    title: 'Smugness (Lizbeth)',
    description: `${hero.name} took ${amount} damage! Deal ${retDamage} to a target.`,
    confirmLabel: `🦝 Retaliate! (${retDamage})`,
    confirmClass: 'btn-danger',
    cancellable: true,
    noSpellCancel: true,
    _skipDamageLog: true,
  });
  if (!picked) return;

  const tgtZoneSlot = picked.type === 'equip' ? picked.slotIdx : -1;
  engine._broadcastEvent('play_projectile_animation', {
    sourceOwner: feld,
    sourceHeroIdx: heroIdx,
    targetOwner: picked.owner,
    targetHeroIdx: picked.heroIdx,
    targetZoneSlot: tgtZoneSlot,
    emoji: '🦝',
    emojiStyle: { fontSize: '72px', filter: 'drop-shadow(0 0 16px rgba(80,50,20,.9)) drop-shadow(0 0 32px rgba(139,90,43,.7))' },
    trailClass: 'projectile-raccoon-trail',
    duration: 600,
  });
  await engine._delay(500);
  engine._broadcastEvent('play_zone_animation', {
    type: 'explosion', owner: picked.owner,
    heroIdx: picked.heroIdx, zoneSlot: tgtZoneSlot,
  });
  await engine._delay(300);

  const dmgSource = { name: 'Smugness', owner: pi, heroIdx, heroOwner: ctx.cardHeroOwner ?? pi };   // Als Befund 29.9.: Brettseite des Wirkers
  if (picked.type === 'hero') {
    const h = gs.players[picked.owner]?.heroes?.[picked.heroIdx];
    if (h && h.hp > 0) await engine.actionDealDamage(dmgSource, h, retDamage, 'other');
  } else if (picked.cardInstance) {
    await engine.actionDealCreatureDamage(
      dmgSource, picked.cardInstance, retDamage, 'other',
      { sourceOwner: pi, canBeNegated: true },
    );
  }
  engine.log('lizbeth_smugness', {
    hero: hero.name, damageTaken: amount, retDamage, level,
  });
  engine.sync();
}

// ────────────────────────────────────────────────────
//  RESISTANCE — block effects targeting Lizbeth
// ────────────────────────────────────────────────────

function getResistanceBudget(ctx) {
  const level = maxOpponentAbilityLevel(ctx._engine, ctx.cardOwner, 'Resistance');
  if (level <= 0) return { level: 0, max: 0 };
  return { level, max: level >= 3 ? Infinity : level };
}

function tryResistanceBlock(ctx) {
  const hero = ctx.attachedHero;
  const { level, max } = getResistanceBudget(ctx);
  if (level <= 0) return false;
  const engine = ctx._engine;
  // EIN Zähler mit der eigenen Resistance (`resistance.js`): eigene und geliehene Kopie zählen dieselben Karten, es gilt die höhere Stufe.
  const zaehler = engine.gs._resistanceBlocks || (engine.gs._resistanceBlocks = {});
  const schluessel = `${ctx.cardHeroOwner ?? ctx.cardOwner}:${ctx.cardHeroIdx}${require('./_opp').zugFeld(engine.gs)}`;
  const used = zaehler[schluessel] || 0;
  if (used >= max) return false;
  zaehler[schluessel] = used + 1;
  // ★ Ruling 2.12.2026 (1): EIN Block je Karte und Held — weitere Teile dieser Auflösung prallen ohne Block ab (Engine `_resistanceFolgeteil`).
  engine.resistanceAbfangMerken(ctx.cardHeroOwner ?? ctx.cardOwner, ctx.cardHeroIdx, ctx._abfangAufl);
  engine._broadcastEvent('play_zone_animation', {
    // Kontrolle statt Seite (Styx 28.9.): physische Seite des Helden
    type: 'gold_sparkle', owner: ctx.cardHeroOwner ?? ctx.cardOwner, heroIdx: ctx.cardHeroIdx, zoneSlot: -1,
  });
  engine.log('lizbeth_resistance_block', {
    hero: hero.name, level, blocksUsed: used + 1,
  });
  engine.sync();
  return true;
}

/** Fängt die geliehene Resistance den gerade aufgelegten Status ab? (`ctx.cancel()`: die übrigen Zuhörer und das Reaktionsfenster entfallen.) */
function geliehenAbgefangen(ctx) {
  const hero = ctx.attachedHero;
  const statusName = ctx.statusName;
  if (!statusName || !hero?.statuses?.[statusName]) return false;   // already cleared by another listener
  if (ctx.heroOwner !== (ctx.cardHeroOwner ?? ctx.cardOwner) || ctx.heroIdx !== ctx.cardHeroIdx) return false;   // Kontrolle statt Seite (Styx 28.9.): physische Seite des Helden
  // Wie bei der eigenen Resistance: aufgehobener Schutz (Tearing Mountain), Regel-Status und zustandsgebundene Status bleiben unberührt.
  if (ctx.schutzAufgehoben || statusName === 'shielded' || statusName === 'immune' || hero.statuses[statusName].noAbsorb) return false;
  if (!lizbethActiveBorrower(ctx, { ohneStatus: statusName })) return false;
  // Resistance blocks any status; budget = level (Lv3 = unlimited).
  if (!tryResistanceBlock(ctx)) return false;
  delete hero.statuses[statusName];   // engine-direkt-ok: Abfang im Anwende-Fenster (geliehene Resistance) — der Status hat nie gegolten (`ctx.cancel()`)
  ctx.cancel();
  return true;
}

// ────────────────────────────────────────────────────
//  CREATIVITY — draw on ability gain to Lizbeth's slot
// ────────────────────────────────────────────────────

async function handleCreativityMirror(ctx) {
  if (!lizbethActiveBorrower(ctx)) return;
  const engine = ctx._engine;
  const gs = engine.gs;
  const pi = ctx.cardOwner;
  const heroIdx = ctx.cardHeroIdx;

  // Only when an ability enters Lizbeth's own zone, owned by Lizbeth's
  // controller — same gate as native Creativity.
  if (ctx.toZone !== 'ability') return;
  if (ctx.toHeroIdx !== heroIdx) return;
  // Kontrolle statt Seite (Styx 28.9.): die Zone liegt auf der physischen
  // Seite des Helden (ohne Uebernahme === pi).
  if (ctx.enteringCard?.owner !== (ctx.cardHeroOwner ?? pi)) return;

  // Soft HOPT per turn.
  if (!gs.hoptUsed) gs.hoptUsed = {};
  const soptKey = `creativity-draw:${ctx.cardHeroOwner ?? pi}:${heroIdx}`;   // dieselbe Aktivierung wie die eigene Creativity
  if (gs.hoptUsed[soptKey] === gs.turn) return;

  const { eigen, geliehen } = engine.leihStufen(ctx.cardHeroOwner ?? pi, heroIdx, 'Creativity');
  const level = geliehen[0]?.stufe || 0;
  // Die eigene Creativity hat Vorrang, wenn sie mindestens so hoch ist (die gerade angelegte Kopie zählt für sich selbst nicht mit).
  if (level <= 0 || level <= eigen - (ctx.enteringCard.name === 'Creativity' || ctx.enteringCard.counters?.copiedAbility === 'Creativity' ? 1 : 0)) return;
  if (drawWouldBeBlocked(engine, pi, level)) return;

  gs.hoptUsed[soptKey] = gs.turn;
  engine.sync();
  await engine._delay(350);
  await engine.actionDrawCards(pi, level);
  engine.log('lizbeth_creativity_draw', { level });
}

// ────────────────────────────────────────────────────
//  FRIENDSHIP — borrowed Support Magic additional Action
// ────────────────────────────────────────────────────

function setupBorrowedFriendship(ctx) {
  const engine = ctx._engine;
  const gs = engine.gs;
  const pi = ctx.cardOwner;
  const heroIdx = ctx.cardHeroIdx;
  // Kontrolle statt Seite (Styx 28.9.): physische Seite des Helden
  const feld = ctx.cardHeroOwner ?? pi;

  const level = maxOpponentAbilityLevel(engine, pi, 'Friendship');
  if (level <= 0 || !lizbethActiveBorrower(ctx)) {
    // Drop any previously-granted action if borrow no longer applies.
    const lizbethInst = engine.cardInstances.find(c =>
      c.zone === 'hero' && c.owner === feld && c.heroIdx === heroIdx);   // Platz statt Name (gewonnener Effekt)
    if (lizbethInst?.counters?.aaGrants?.[FRIENDSHIP_TYPE_ID] != null) {
      engine.expireAdditionalActionType(lizbethInst, FRIENDSHIP_TYPE_ID);
    }
    return;
  }

  // (Re)register the type each turn so the closures capture fresh
  // engine state (level can shift mid-game).
  engine.registerAdditionalActionType(FRIENDSHIP_TYPE_ID, {
    label: 'Friendship (Lizbeth)',
    allowedCategories: ['spell'],
    heroRestricted: true,
    preferOverMainAction: true,   // wie die eigene Friendship
    onConsume: (e, spieler, inst) => { inst.counters._leihFriendshipZug = e.gs.turn; },
    filter: (cardData, fctx) => {
      if (!cardData || cardData.cardType !== 'Spell' || !hasSpellSchool(cardData, 'Support Magic')) return false;
      const ps = engine.gs.players[pi];
      if (!ps) return false;
      const lvl = maxOpponentAbilityLevel(engine, pi, 'Friendship');
      // Eigene und geliehene Friendship teilen eine Aktivierung; Vorrang hat die höhere Stufe (`friendship.js` prüft die Gegenrichtung).
      if (freundschaft().eigeneStufe(engine, feld, heroIdx) >= lvl || freundschaft().eigeneVerbraucht(engine, feld, heroIdx)) return false;
      // Lv1 restriction: no Support Spells used yet this turn.
      if (lvl <= 1 && (ps.supportSpellUsedThisTurn || ps.supportSpellLocked)) return false;
      if (ps.supportSpellLocked) return false;
      // Lizbeth-as-caster level check.
      // Stufen-Regel (16.12.2026): AKTUELLE Stufe des Spells (Castle of the Light Brigade senkt Support-Magic-Spells).
      if (engine.aktuelleStufeFuerFilter(cardData, { ...fctx, playerIdx: pi, heroIdx }) > 0) {
        if (!engine.heroMeetsLevelReq(feld, heroIdx, cardData)) return false;
      }
      return true;
    },
  });

  const lizbethInst = engine.cardInstances.find(c =>
    c.zone === 'hero' && c.owner === feld && c.heroIdx === heroIdx);   // Platz statt Name (gewonnener Effekt)
  // Einmal je Zug: eine schon genutzte Zusatzaktion kommt nicht wieder, wenn mitten im Zug neu gerechnet wird (Hero besiegt, Friendship angelegt …).
  if (lizbethInst && lizbethInst.counters._leihFriendshipZug !== gs.turn) {
    engine.grantAdditionalAction(lizbethInst, FRIENDSHIP_TYPE_ID);
  }
}

const freundschaft = () => loadCardEffect('Friendship');

async function handleFriendshipDrawMirror(ctx) {
  if (!lizbethActiveBorrower(ctx)) return;
  const engine = ctx._engine;
  const gs = engine.gs;
  const pi = ctx.cardOwner;
  const heroIdx = ctx.cardHeroIdx;

  // Only fires when Lizbeth herself cast a Support Magic Spell.
  if (ctx.casterIdx !== pi || ctx.heroIdx !== heroIdx) return;
  // Kontrolle statt Seite (Styx 28.9.): die Heldenreihe des Wirkers muss
  // die physische Seite dieses Helden sein.
  if ((ctx.heroOwner ?? ctx.casterIdx) !== (ctx.cardHeroOwner ?? pi)) return;
  // Nur der Spell, der ALS geliehene Zusatzaktion gewirkt wurde („… as an additional Action with this Hero, then draw").
  const geber = ctx.viaAdditionalProvider;
  if (!geber || geber.id !== ctx.card?.id || geber.counters?._aaLastConsumed !== FRIENDSHIP_TYPE_ID) return;
  const spellData = ctx.spellCardData;
  if (!spellData || !hasSpellSchool(spellData, 'Support Magic')) return;

  const level = maxOpponentAbilityLevel(engine, pi, 'Friendship');
  if (level < 2) return;

  if (loadCardEffect('Thalia, the Fun Fairy')?.hasActiveThaliaOnSide?.(engine, pi)) {   // „You do not draw cards through the effect of Friendship"
    engine.log('friendship_draw_negated', { player: gs.players[pi]?.username, hero: ctx.attachedHero?.name, by: 'Thalia, the Fun Fairy' });
    return;
  }

  const draws = level >= 3 ? 3 : 1;
  await engine.actionDrawCards(pi, draws);
  engine.log('lizbeth_friendship_draw', { level, draws });
  engine.sync();
}

// ────────────────────────────────────────────────────
//  BIOMANCY — convert potion to token on Lizbeth's side
// ────────────────────────────────────────────────────

/** Biomancy: derselbe Ablauf wie die eigene Ability (Angebot je Hero mit der höchsten Stufe, eigene oder geliehene — `leihStufen`); ohne eigene Biomancy auf dem Brett stößt Lizbeth ihn an. */
async function handleBiomancyMirror(ctx) {
  if (!lizbethActiveBorrower(ctx) || ctx._biomancyHandled) return;
  await loadCardEffect('Biomancy')?.hooks?.afterPotionUsed?.(ctx);
}

// ────────────────────────────────────────────────────
//  HOOK WIRING
// ────────────────────────────────────────────────────

module.exports = {
  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  activeIn: ['hero'],
  // Engine-level opt-in honoured by `_heroBorrowsAbilities`. The Hero
  // borrows from opponent ability zones in both modes:
  //   • 'passive' — opponent slots count toward this Hero's spell-
  //     school / level requirements.
  //   • 'active'  — opponent ability slots become activatable by this
  //     Hero, sharing HOPT with own copies.
  // Smugbeth's host borrows in ACTIVE mode only (see its own script).
  borrowsAbilities: 'passive+active',

  // 1.12.2026: die geliehene Resistance faengt Status im Status-Fenster ZUERST ab und bricht es dann ab (wie `resistance.js`) — ein
  // abgefangener Status loest keine „when a target is Burned …"-Zuhoerer (Luna Pele & Co.) mehr aus.
  hookPriority: { onStatusApplied: 100 },
  // Der Status, der gerade auflag (Frozen, Stunned, Negated), darf das Abfangen nicht selbst stumm schalten (wie Resistance).
  bypassStatusFilterHooks: ['onStatusApplied'],
  // Smugness antwortet auch auf den tödlichen Treffer (Spielgestalter 23.12.2026).
  bypassDeadHeroFilterHooks: ['afterDamage'],

  /** Friendship-Stufe hinter der gerade verbrauchten geliehenen Zusatzaktion (Lv1 sperrt weitere Support Magic Spells, server.js `doPlaySpell`). */
  friendshipStufeDerZusatzaktion(engine, inst) {
    return inst?.counters?._aaLastConsumed === FRIENDSHIP_TYPE_ID ? maxOpponentAbilityLevel(engine, inst.controller ?? inst.owner, 'Friendship') : 0;
  },

  /** Der als geliehene Friendship-Zusatzaktion gespielte Spell wurde in der Kette negiert: verbraucht, Lv1 sperrt, Lv2/3 zieht (wie `friendship.js`). */
  async zusatzaktionNachKettennegation(engine, provider, info) {
    const stufe = module.exports.friendshipStufeDerZusatzaktion(engine, provider);
    if (stufe <= 0) return;   // ein anderer Geber: verbraucht wie bei jeder negierten Karte
    const ctx = engine._createContext(provider, { spellName: info.spellName, spellCardData: info.spellCardData, viaAdditionalProvider: provider,
      casterIdx: provider.controller ?? provider.owner, heroIdx: provider.heroIdx, heroOwner: provider.owner });
    if (stufe === 1) loadCardEffect('Friendship').sperreNachStufe1(engine, ctx.cardOwner);
    await handleFriendshipDrawMirror(ctx);
  },

  /** Engine-Vertrag: eine Ability hat das Brett verlassen — ATK aus geliehenem Fighting neu rechnen, weggefallene Friendship zurücknehmen. */
  leiheAbgleich(engine, inst) {
    const ctx = engine._createContext(inst, {});
    recomputeFighting(ctx);
    if (maxOpponentAbilityLevel(engine, ctx.cardOwner, 'Friendship') <= 0) setupBorrowedFriendship(ctx);
  },

  hooks: {
    onTurnStart: (ctx) => {
      // Recompute borrowed Fighting delta.
      recomputeFighting(ctx);

      // Refresh borrowed Friendship additional Action grant (or
      // expire it if borrow no longer applies — opponent's turn
      // start, status flip, etc.).
      setupBorrowedFriendship(ctx);
    },

    /**
     * When ANY hero dies, recompute borrowed bonuses. The most visible
     * case is opponent's highest-Fighting hero dying — Lizbeth's
     * borrowed ATK delta must drop. Other passive borrows that depend
     * on opponent state (Friendship grant, Resistance budget) are
     * also revalidated. The borrow-active gate inside each handler
     * means this is safe to fire on any hero death (own or opponent's).
     */
    onHeroKO: (ctx) => {
      recomputeFighting(ctx);
      setupBorrowedFriendship(ctx);
    },

    // Styx 28.9.: nach einer Uebernahme (Lizbeth selbst oder ein Held, von
    // dem sie leiht) Leihgaben neu berechnen.
    onTakeControl: (ctx) => {
      recomputeFighting(ctx);
      setupBorrowedFriendship(ctx);
    },

    onCardEnterZone: (ctx) => {
      if (ctx.toZone === 'support' && loadCardEffect(ctx.enteringCard?.name)?.liftsFrozenSilenceForOwnSide) {   // Chilly Dog kommt: gefrorene Heroes wirken wieder
        recomputeFighting(ctx);
        setupBorrowedFriendship(ctx);
      }
      // Fighting recompute when any Fighting joins any ability zone.
      if (ctx.toZone === 'ability' && ctx.enteringCard?.name === 'Fighting') {
        recomputeFighting(ctx);
      }
      // Friendship recompute when any Friendship joins any ability
      // zone — opponent gaining/losing Friendship mid-turn updates the
      // borrowed grant.
      if (ctx.toZone === 'ability' && ctx.enteringCard?.name === 'Friendship') {
        setupBorrowedFriendship(ctx);
      }
      // Creativity-mirror draw when an ability lands on Lizbeth's own
      // slot (the handler does its own gate).
      // v1352: die Rueckkehr einer verwahrten Ability ist kein Anlegen —
      // die Neuberechnungen oben laufen, der Creativity-Zug nicht.
      if (ctx.toZone === 'ability' && !ctx._verwahrungRueckkehr) {
        return handleCreativityMirror(ctx);
      }
    },

    // W7a (A07-30, Al): die Fighting-Leihe folgt dem Zustand des Gegnerhelden auch MITTEN im Zug (Frost/Betäubung kommt und geht).
    onStatusRemoved: (ctx) => { recomputeFighting(ctx); },

    /** Skill Test: der Zug wechselt mitten in der Round, ohne Zugbeginn-Haken. */
    onSkillTestZug: (ctx) => { recomputeFighting(ctx); },

    onStatusApplied: (ctx) => {
      if (geliehenAbgefangen(ctx)) return;
      recomputeFighting(ctx);
    },

    beforeHeroEffect: (ctx) => {
      if (!lizbethActiveBorrower(ctx)) return;
      // Effects targeting Lizbeth herself.
      // Kontrolle statt Seite (Styx 28.9.): `playerIdx` = Spalte des Ziels.
      if (ctx.playerIdx !== (ctx.cardHeroOwner ?? ctx.cardOwner)) return;
      if (ctx.heroIdx !== ctx.cardHeroIdx) return;
      if (ctx.piercing) return;   // Ruling 2.12.2026 (2): „cannot be negated" — kein Abfang
      if (!tryResistanceBlock(ctx)) return;
      ctx.cancel();
    },

    afterDamage: async (ctx) => {
      await handleSmugnessMirror(ctx);
    },

    afterPotionUsed: async (ctx) => {
      await handleBiomancyMirror(ctx);
    },

    afterSpellResolved: async (ctx) => {
      await handleFriendshipDrawMirror(ctx);
    },

    // Wie `friendship.js`: auch ein negierter Spell hat die Zusatzaktion verbraucht — gezogen wird trotzdem.
    afterSpellPrevented: async (ctx) => {
      await handleFriendshipDrawMirror(ctx);
    },
  },
};
