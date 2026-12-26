// ═══════════════════════════════════════════
//  CARD EFFECT: "Ghuanjun, the Undead Martial Artist"
//  Uses generic bonusActions system for the combo.
// ═══════════════════════════════════════════

const { hasCardType, baseCardName } = require('./_hooks');

const CARD_NAME = 'Ghuanjun, the Undead Martial Artist';

/** Grund-ATK des Helden: ein eigener Wert, den Curse und Doomed Pirate („Attack stat is 0") nicht senken (Entscheidung 142, Spielgestalter 26.12.2026). */
const grundAtk = (hero) => hero.baseAtk || 0;

/** Der Betrag dieser Attack ist nur deshalb 0, weil ihre Formel den (gesperrten) Angriffswert nimmt. */
function nullDurchSperre(engine, hero, cardName) {
  return !!engine?._isHeroAtkSuppressed?.(hero) && /(?<!base )attack stat/i.test(engine._getCardDB()[cardName]?.effect || '');
}

/** HP-Boden für die Attacks dieses Heroes, auch bei Schaden, der „cannot be reduced" ist (Surefire Shot; Entscheidung 141, Spielgestalter 26.12.2026). */
function hpBoden(ctx) {
  if (ctx.type !== 'attack') return;
  if (ctx.sourceHeroIdx !== ctx.cardHeroIdx) return;
  // Styx 28.9.: Brettseite der Quelle (`heroOwner`) gegen Ghuanjuns Seite.
  const sourceOwner = ctx.source?.heroOwner ?? ctx.source?.owner ?? ctx.source?.controller ?? -1;
  if (sourceOwner !== (ctx.cardHeroOwner ?? ctx.cardOwner)) return;
  if (!ctx.nurUmgeleitet) ctx.setFlag('capAtHPMinus1', true);   // nur der umgeleitete Schaden (Johanna …): dieses Ziel wurde nicht getroffen
}

/**
 * Styx 28.9.: Brettseite von `(sideOrCtrl, heroIdx)`. Die Engine ruft
 * `canPlayCard` teils mit der Seite (Aktionsliste), teils mit dem
 * Kontrolleur (validateActionPlay bei Uebernahme) — steht dort nicht
 * Ghuanjun, liegt er als geliehener Held beim Gegner.
 */
function ghuanjunSeite(gs, pi, heroIdx) {
  const h = gs.players[pi]?.heroes?.[heroIdx];
  if (h?.name && baseCardName(h.name) === CARD_NAME) return pi;
  for (let p = 0; p < (gs.players || []).length; p++) {
    const g = gs.players[p]?.heroes?.[heroIdx];
    if (p !== pi && g?.name && baseCardName(g.name) === CARD_NAME && g.charmedBy === pi) return p;
  }
  return pi;
}

/**
 * „The HP of targets hit by an Attack from this Hero cannot drop below 1 until the end of the turn": Hero-Objekt oder Creature-Instanz. Endet mit dem LAUFENDEN Zug, auch wenn Ghuanjun im Zug des
 * Gegners trifft (Epic Entrance, Bamboo Staff): Ablauf zu Beginn des nächsten Zuges, vor den Burn-/Poison-Ticks.
 */
async function unsterblichMachen(engine, ziel, pi, instId) {
  if (!ziel) return;
  const gs = engine.gs, held = ziel.zone === undefined;
  if (held ? ziel.buffs?.immortal : (ziel.zone !== 'support' || ziel.counters?.buffs?.immortal)) return;
  const opts = { source: 'Ghuanjun', expiresAtTurn: gs.turn + 1, expiresForPlayer: engine.opponentOf(gs.activePlayer), expiresBeforeStatusDamage: true };
  // Engine-direkt (1.12.2026): über `actionAddBuff`/`actionAddCreatureBuff` mit Quelle — Kontroll-Schutz (Golden Apple & Co.), Effekt-Immunität, Resistance, Schutzfenster lassen die HP-Untergrenze verpuffen.
  if (held) {
    const seite = engine._findHeroOwner(ziel);
    if (seite < 0 || !(await engine.actionAddBuff(ziel, seite, gs.players[seite].heroes.indexOf(ziel), 'immortal', { ...opts, sourceOwner: pi, _wInst: instId }))) return;
  } else if (!(await engine.actionAddCreatureBuff(ziel, 'immortal', { ...opts, sourceOwner: pi }))) return;
  engine.log('immortal_applied', { target: ziel.name || 'Hero', by: 'Ghuanjun' });
  engine.sync();
}

module.exports = {
  trefferHooks: ['afterDamage', 'afterCreatureDamageBatch'],   // gelten mit dem Stand VOR dem Treffer (Entscheidung 65, `engine._schlagBeginn`)
  /** Jede Attack dieses Heroes verursacht genau seine Grund-ATK — für die Anzeige der Zielabfrage. */
  attackSchadenPauschal: (engine, hero) => (hero.baseAtk === undefined ? null : grundAtk(hero)),

  activeIn: ['hero'],

  /** Der Schaden ging ganz an ein anderes Ziel (Prophecy of Tempeste, Bubbles …): getroffen ist das gewählte Ziel (Engine `_trefferZusaetzeOhneSchaden`). */
  async trefferOhneSchaden(engine, inst, source, target) {
    const seite = engine.physicalSide(inst);
    if (!engine.isCardPassiveDormant(inst)) await unsterblichMachen(engine, target, engine.heroSideOf(seite, engine.gs.players[seite].heroes[inst.heroIdx]), inst.id);
  },

  // Accept Ghuanjun's combo prompt when the CPU controls him. The outer CPU
  // turn driver has a loop that keeps firing Action-Phase plays while
  // bonusActions.remaining > 0 and a legal Attack exists in hand, so opting
  // into combo is always safe: the driver will run as many follow-up Attacks
  // as it can and cleanly advance when it runs out.
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'generic') return undefined;
    if (promptData.type !== 'confirm') return undefined;
    // The combo prompt uses confirmLabel '⚔️ Combo!' — match on that.
    if (/combo/i.test(promptData.confirmLabel || '')) {
      return { confirmed: true };
    }
    return undefined;
  },

  canPlayCard: (gs, pi, heroIdx, cardData, engine) => {
    // Styx 28.9.: Held auf seiner Brettseite, Bonusaktion beim Kontrolleur.
    const seite = ghuanjunSeite(gs, pi, heroIdx);
    const hero = gs.players[seite]?.heroes?.[heroIdx];
    if (!hero) return true;
    const ctrl = engine?.heroSideOf ? engine.heroSideOf(seite, hero) : seite;
    const ps = gs.players[ctrl];
    // During active bonus actions: only allowed types
    const bonus = engine?.bonusAktionFuer
      ? engine.bonusAktionFuer(ctrl, heroIdx, seite)
      : (ps?.bonusActions?.heroIdx === heroIdx && ps.bonusActions.remaining > 0);
    if (bonus) {
      const allowed = ps.bonusActions.allowedTypes || [];
      if (allowed.length > 0 && !allowed.includes(cardData.cardType)) return false;
    }
    // Duplicate Attack ban (always active for Ghuanjun)
    if (!hasCardType(cardData, 'Attack')) return true;
    const used = hero.ghuanjunAttacksUsed || [];
    return !used.includes(cardData.name);
  },

  hooks: {
    // Reset per-turn attack tracking at the start of each turn
    onTurnStart: async (ctx) => {
      const hero = ctx.attachedHero;
      if (hero) {
        hero.ghuanjunAttacksUsed = [];
        hero._ghuanjunComboUsed = false;
      }
    },

    // Remove Ghuanjun's immortal buffs at the END of the turn — jedes Zuges, auch des gegnerischen (Epic Entrance, Bamboo Staff).
    // The buff also carries expiresBeforeStatusDamage as a safety net
    // in case Ghuanjun dies mid-turn (dead heroes' hooks don't fire).
    onTurnEnd: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      let expired = false;

      // Remove from heroes
      for (let tpi = 0; tpi < engine.playerCount(); tpi++) {
        const ps = gs.players[tpi];
        for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
          const hero = ps.heroes[hi];
          if (hero?.buffs?.immortal?.source === 'Ghuanjun') {
            await engine.actionRemoveBuff(hero, tpi, hi, 'immortal', { ablauf: true });   // Engine-direkt 1.12.2026: Ablauf „until the end of the turn" — ungesperrt
            expired = true;
          }
        }
      }

      // Remove from creatures
      for (const inst of engine.cardInstances) {
        if (inst.zone !== 'support' || !inst.counters?.buffs?.immortal) continue;
        if (inst.counters.buffs.immortal.source !== 'Ghuanjun') continue;
        await engine.actionRemoveCreatureBuff(inst, 'immortal', { ablauf: true, forceClear: true });   // Ablauf — ungesperrt
        expired = true;
      }

      if (expired) engine.sync();
    },

    onActionUsed: async (ctx) => {
      if (ctx.heroIdx !== ctx.cardHeroIdx) return;

      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner; // Effective controller (auto-resolved)
      const heroIdx = ctx.cardHeroIdx;
      // Styx 28.9.: Brettseite des Helden; `heroOwner` im Payload ist die
      // Seite des handelnden Helden (gleicher Index ≠ derselbe Held).
      const feld = ctx.cardHeroOwner ?? ctx.cardOriginalOwner;
      const hero = ctx.attachedHero ?? gs.players[feld]?.heroes?.[heroIdx];
      if (!hero?.name || hero.hp <= 0) return;

      if (ctx.playerIdx !== pi) return;
      if ((ctx.heroOwner ?? ctx.playerIdx) !== feld) return;
      const ps = gs.players[pi];
      // ★ Spielgestalter 23.12.2026: die 2 zusätzlichen Attacks gibt es auch, wenn seine Action keine Attack war (Spell, Creature, Ability …) — dann nur gefragt, wenn eine Attack auf der Hand liegt.
      if (ctx.actionType !== 'attack') {
        const db = engine._getCardDB();
        if (!(ps.hand || []).some(n => hasCardType(db[n], 'Attack') && !(hero.ghuanjunAttacksUsed || []).includes(n))) return;
      }

      // Track Attack name (duplicate ban)
      const istAttack = ctx.actionType === 'attack';
      if (!hero.ghuanjunAttacksUsed) hero.ghuanjunAttacksUsed = [];
      if (istAttack && !hero.ghuanjunAttacksUsed.includes(ctx.playedCardName)) {
        hero.ghuanjunAttacksUsed.push(ctx.playedCardName);
      }

      if (gs.currentPhase !== 3) return;

      // ── BONUS ACTION CONTINUATION ──
      if (engine.bonusAktionFuer(pi, heroIdx, feld)) {
        if (!istAttack) return;
        ps.bonusActions.remaining--;
        if (ps.bonusActions.remaining > 0) gs._preventPhaseAdvance = true;
        engine.sync();
        return;
      }

      // ── COMBO INITIATION ──
      if (hero._ghuanjunComboUsed) return;
      const otherHeroesActed = (ps.heroesActedThisTurn || []).some(hi => hi !== heroIdx);
      if (otherHeroesActed) return;

      const wantsCombo = await engine.promptGeneric(pi, {
        type: 'confirm',
        title: 'Ghuanjun, the Undead Martial Artist',
        message: 'Perform a combo with Ghuanjun? (2 additional Attacks, but no other Hero can act this turn)',
        confirmLabel: '⚔️ Combo!',
        cancelLabel: 'No',
        cancellable: true,
        gerrymanderEligible: true, // True "you may" — opt-in combo with downside.
      });
      if (!wantsCombo) return;

      hero._ghuanjunComboUsed = true;
      ps.bonusActions = { heroIdx, heroOwner: feld, remaining: 2, allowedTypes: ['Attack'] };
      ps.comboLockHeroIdx = heroIdx;
      // Styx 28.9.: Seite zum Index (die Engine prueft den Combo-Lock bisher nur per Index).
      ps.comboLockHeroOwner = feld;

      // Flash Ghuanjun to indicate combo activation
      engine._broadcastEvent('play_zone_animation', { type: 'electric_strike', owner: feld, heroIdx, zoneSlot: -1 });
      await engine._delay(300);

      const oppIdx = engine.opponentOf(pi);
      // Kontrolle statt Seite (Styx 28.9.): alle anderen Helden, die `pi` kontrolliert.
      for (const { hero: otherHero } of engine.heroesControlledBy(pi)) {
        if (otherHero === hero) continue;
        if (!otherHero?.name) continue;
        if (!otherHero.buffs) otherHero.buffs = {};
        otherHero.buffs.combo_locked = {   // engine-direkt-ok: nur Anzeige — die Sperre ist eine Spielerregel (`ps.comboLockHeroIdx`, `_engine`), kein Effekt auf den Helden
          source: 'Ghuanjun', expiresAtTurn: gs.turn + 1, expiresForPlayer: oppIdx,
        };
      }

      gs._preventPhaseAdvance = true;
      engine.log('ghuanjun_combo', { player: ps.username, hero: hero.name });
      engine.sync();
    },

    // ★ W35a (Al, 22.10.2026, Frage 4, gleichartige Lücke wie Mirjam): „never more than 1 copy of the same Attack per turn" hing an `onActionUsed`/`onAdditionalActionUsed` —
    // beide feuern nicht für inhärente Zusatzaktionen (Quick Attack), Berserk-Attack und Sofort-Güsse (Hu, Coffee …). `onEffectCountedAsArt` (`karte`) meldet JEDE gespielte
    // Attack-KARTE; Effekte ohne Karte (`karte` falsch) haben keinen Attack-Namen und zählen hier nicht (W34a: Ghuanjun ist namensbasiert).
    onEffectCountedAsArt: (ctx) => {
      if (ctx.art !== 'attack' || !ctx.karte || !ctx.effectName) return;
      if (ctx.heroIdx !== ctx.cardHeroIdx || ctx.playerIdx !== ctx.cardOwner) return;
      if ((ctx.heroOwner ?? ctx.playerIdx) !== (ctx.cardHeroOwner ?? ctx.cardOriginalOwner)) return;
      const hero = ctx.attachedHero ?? ctx.players?.[ctx.cardOriginalOwner]?.heroes?.[ctx.cardHeroIdx];
      if (!hero) return;
      if (!hero.ghuanjunAttacksUsed) hero.ghuanjunAttacksUsed = [];
      if (!hero.ghuanjunAttacksUsed.includes(ctx.effectName)) hero.ghuanjunAttacksUsed.push(ctx.effectName);
    },

    onAdditionalActionUsed: (ctx) => {
      if (ctx.heroIdx !== ctx.cardHeroIdx || ctx.playerIdx !== ctx.cardOwner || ctx.actionType !== 'attack') return;
      if ((ctx.heroOwner ?? ctx.playerIdx) !== (ctx.cardHeroOwner ?? ctx.cardOriginalOwner)) return;   // Styx 28.9.
      const hero = ctx.attachedHero ?? ctx.players[ctx.cardOriginalOwner]?.heroes?.[ctx.cardHeroIdx];
      if (!hero) return;
      if (!hero.ghuanjunAttacksUsed) hero.ghuanjunAttacksUsed = [];
      if (!hero.ghuanjunAttacksUsed.includes(ctx.playedCardName)) hero.ghuanjunAttacksUsed.push(ctx.playedCardName);
    },

    // (Den Text der Zielabfrage stellt `attackSchadenPauschal` richtig.)
    // W5b-B7 (Al, Welle 5; Hero-Text: "This Hero's Attacks deal damage equal to this Hero's base Attack stat"):
    // Al: "Base Attack ist ein eigener Stat. Critical Strike und Co aendern *nicht* die base atk, also kein hoeherer
    // Schaden." => PAUSCHAL: jede Attack dieses Helden verursacht GENAU seine AKTUELLE Grund-ATK (`baseAtk` mit
    // allen Effekten, die die Basis aendern; auch unter Curse voll, Entscheidung 142). Die eigene Formel der Attack entfaellt
    // (Critical Strike 2x, Massacre +50 je Kreatur, Quick Attack ...); Effekte, die nur die normale ATK aendern, aendern
    // den Schaden nicht. Nebenwirkungen der Karte (Status, Zusatzaktion, Zielmuster) und Flaechenattacken (jedes Ziel
    // erhaelt die Grund-ATK) bleiben unberuehrt. Gesetzt wird im Angriffsfenster (`onAttackDeclare`, vor Animation und
    // Schaden; greift auch bei "cannot be reduced" wie Surefire Shot) - nur bei Betrag > 0 (Attacks ohne Schaden bleiben ohne).
    onAttackDeclare: (ctx) => {
      const q = ctx.source;
      if (!q || q.heroIdx !== ctx.cardHeroIdx) return;
      const sourceOwner = q.heroOwner ?? q.owner ?? q.controller ?? -1;
      if (sourceOwner !== (ctx.cardHeroOwner ?? ctx.cardOwner)) return;
      const hero = ctx.attachedHero ?? ctx.players?.[ctx.cardOriginalOwner]?.heroes?.[ctx.cardHeroIdx];
      if (!hero || hero.baseAtk === undefined) return;
      if (!(ctx.amount > 0) && !nullDurchSperre(ctx._engine, hero, q.name)) return;
      const diff = grundAtk(hero) - ctx.amount;
      if (diff) ctx.modifyAmount(diff);
    },

    // Flag Ghuanjun's Attacks to cap damage at target HP - 1 (prevents kills)
    // Uses setFlag so the cap applies AFTER all other modifiers (Sacred Hammer, etc.)
    beforeDamage: hpBoden,
    beforeTrueDamage: hpBoden,

    // After Attack damage to hero: apply Immortal buff with auto-expiry
    // Expires at start of opponent's turn BEFORE burn/poison fires
    afterDamage: async (ctx) => {
      if (ctx.type !== 'attack') return;
      if (ctx.sourceHeroIdx !== ctx.cardHeroIdx) return;
      const sourceOwner = ctx.source?.heroOwner ?? ctx.source?.owner ?? ctx.source?.controller ?? -1;
      if (sourceOwner !== (ctx.cardHeroOwner ?? ctx.cardOwner)) return;   // Styx 28.9.
      // `zusatzZiel`: nur der Schaden umgeleitet (Johanna …) → `null`; geteilter HP-Vorrat (Clone): der Hero, dessen HP es sind
      if (ctx.target?.hp === undefined || ('zusatzZiel' in ctx && !ctx.zusatzZiel)) return;
      await unsterblichMachen(ctx._engine, ctx.target, ctx.cardOwner, ctx.card?.id);
    },

    // Flag creature damage from Ghuanjun Attacks for HP-1 cap
    beforeCreatureDamageBatch: (ctx) => {
      if (!ctx.entries) return;
      const heroIdx = ctx.cardHeroIdx;
      const feld = ctx.cardHeroOwner ?? ctx.cardOwner;   // Styx 28.9.: Brettseite
      for (const e of ctx.entries) {
        if (e.type !== 'attack' || e.cancelled) continue;
        if ((e.source?.heroIdx ?? -1) !== heroIdx || (e.source?.heroOwner ?? e.source?.owner ?? -1) !== feld) continue;
        if (!e.nurUmgeleitet) e.capAtHPMinus1 = true;
      }
    },

    // After creature batch: apply Immortal buff with auto-expiry
    afterCreatureDamageBatch: async (ctx) => {
      if (!ctx.entries) return;
      const heroIdx = ctx.cardHeroIdx;
      const feld = ctx.cardHeroOwner ?? ctx.cardOwner;   // Styx 28.9.: Brettseite
      for (const e of ctx.entries) {
        if (e.type !== 'attack') continue;
        if ((e.source?.heroIdx ?? -1) !== heroIdx || (e.source?.heroOwner ?? e.source?.owner ?? -1) !== feld) continue;
        // Full negation (Spectral Armor zero-cap, Anti Magic void on a Spell-typed attack, future similar) → no hit, no immortal grant
        // per "and all associated effects". `nurUmgeleitet`: nur der Schaden kam hierher, diese Creature wurde nicht getroffen.
        if (e.cancelled || e.nurUmgeleitet) continue;
        await unsterblichMachen(ctx._engine, e.inst, ctx.cardOwner, ctx.card?.id);
      }
    },
  },
};
