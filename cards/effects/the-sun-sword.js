// ═══════════════════════════════════════════
//  CARD EFFECT: "The Sun Sword"
//  Artifact (Equipment, 14 Gold)
//
//  1) Equipped Hero gains +20 ATK.
//  2) ALL targets the player controls become
//     immune to being Frozen (hero status +
//     creature counter). New creatures auto-get it.
//  3) On equip, thaw all frozen targets the
//     player controls (no immune grant on thaw).
//  4) When the equipped Hero hits any target with
//     an Attack and it's not Burn-immune or already
//     Burned, Burn it.
// ═══════════════════════════════════════════

const { verlaesstSelbst } = require('./_hooks');

const CARD_NAME = 'The Sun Sword';
const ATK_BONUS = 20;

// ─── HELPERS ─────────────────────────────

/**
 * ★ W16e (F03-02): Frost-Immunitaet als Dauerzustand, nicht als Momentstempel. „ALL targets the player controls cannot be Frozen"
 * gilt fuer das, was ein Sun-Sword-Besitzer JETZT kontrolliert. Der Stempel (`freeze_immune`, wird von vielen Karten direkt gelesen —
 * W7a/W8-Muster „Stempel-Abgleich") wird deshalb bei jedem Ereignis abgeglichen, das den Kreis aendert: Anlegen/Abgang, neue Kreatur,
 * Kontrollwechsel (`onTakeControl`), Wiederbelebung (`onHeroRevive`), Zugwechsel (Rueckgabe gestohlener Kreaturen). Helden/Kreaturen,
 * die kein Sun-Sword-Besitzer kontrolliert, verlieren NUR den Sun-Sword-Stempel; fremde Quellen (Broghan, Heart of Ice, SnowItAll)
 * bleiben unberuehrt. Tote Helden tragen keinen Stempel (Status werden beim Tod geleert) — die Wiederbelebung stempelt neu.
 * `ausserId` = die gerade abgehende Sun Sword (zaehlt nicht mehr).
 */
function abgleichen(engine, ausserId) {
  const aktiv = new Set();
  for (const c of engine.cardInstances) {
    if (c.name !== 'The Sun Sword' || c.zone !== 'support' || c.faceDown || c.id === ausserId) continue;
    // „the player controls": der Kreis gehört dem KONTROLLEUR der Karte — an einem übernommenen Träger (Golden Apple, Love Shot, Charme) der Übernehmer,
    // nicht der Brettseite (`effektiveSeiten`, wie Heart of Ice). Ohne das bekäme der Gegner des Kontrolleurs den Kreis.
    aktiv.add(engine.effektiveSeiten(c).controller ?? c.owner);
  }
  // Heroes — Kontrolle statt Seite (Styx 28.9.)
  for (let p = 0; p < (engine.gs.players || []).length; p++) {
    const heroes = engine.gs.players[p]?.heroes || [];
    for (let hi = 0; hi < heroes.length; hi++) {
      const hero = heroes[hi];
      if (!hero?.name) continue;
      // Ruling 1.12.2026: ein übernommener Held, den die Kontrolle „unaffected" macht (Golden Apple, Sixth Circle, Charme Lv3, Tree of Golden Apples), bekommt den
      // Frost-Schutz des Kontrolleurs nicht — er ist eine Wirkung dessen anderer Karte.
      const seite = engine.heroSideOf(p, hero);
      const soll = hero.hp > 0 && aktiv.has(seite) && !engine.heroImmunGegenEigene?.(p, hi, seite) && !engine.kontrollSchutzGegenAlle?.(hero);
      if (soll) {
        // engine-direkt-ok: Stempel-Abgleich der Dauerwirkung (W16e), Kontroll-Schutz oben in `soll` geprüft; Stempel + Anzeige
        if (!hero.statuses) hero.statuses = {};
        if (!hero.statuses.freeze_immune) hero.statuses.freeze_immune = { source: 'The Sun Sword' };
        if (!hero.buffs) hero.buffs = {};
        if (!hero.buffs.freeze_immune) hero.buffs.freeze_immune = { source: 'The Sun Sword' };   // engine-direkt-ok: Anzeige des Stempels
      } else {
        // engine-direkt-ok: Abgleich — nur der eigene Stempel fällt, wenn der Kreis ihn nicht mehr deckt
        if (hero.statuses?.freeze_immune?.source === 'The Sun Sword') delete hero.statuses.freeze_immune;
        if (hero.buffs?.freeze_immune?.source === 'The Sun Sword') delete hero.buffs.freeze_immune;
      }
    }
  }
  require('./heart-of-ice').abgleichen(engine);   // Heart of Ice hält seinen Träger weiter fest, wenn dieser Stempel fällt
  // Creatures only (not Equipment Artifacts)
  for (const inst of engine.cardInstances) {
    if (inst.zone !== 'support') continue;
    if (!engine.istTarget(inst)) continue;
    if (!inst.counters) inst.counters = {};
    // Ruling 1.12.2026: eine per Cute Conversion / Tree of Golden Apples übernommene Kreatur („unaffected by all cards and effects") bekommt ihn ebenso wenig.
    const soll = aktiv.has(inst.controller ?? inst.owner) && !inst.counters._stealOmniImmune;
    const buff = inst.counters.buffs?.freeze_immune;
    if (soll) {
      if (buff?.source === 'The Sun Sword') continue;
      // Eigene Immunitaet der Kreatur (SnowItAll …) merken: sie bleibt, wenn das Schwert geht.
      const nativ = !!inst.counters.freeze_immune && !buff;
      inst.counters.freeze_immune = 1;   // engine-direkt-ok: Stempel-Abgleich der Dauerwirkung (W16e), Cute-Conversion-Schutz in `soll`
      if (!inst.counters.buffs) inst.counters.buffs = {};
      if (!buff) inst.counters.buffs.freeze_immune = { source: 'The Sun Sword', nativ };   // engine-direkt-ok: Stempel-Abgleich (W16e), Cute-Conversion-Schutz in `soll`
    } else if (buff?.source === 'The Sun Sword') {   // engine-direkt-ok: Abgleich — nur der eigene Stempel fällt
      if (!buff.nativ) delete inst.counters.freeze_immune;
      delete inst.counters.buffs.freeze_immune;
    }
  }
}

function applyFreezeImmunity(engine /*, pi */) { abgleichen(engine); }

/**
 * Thaw all frozen targets the player controls.
 * Heroes: remove frozen status. Creatures: remove frozen counter.
 * Does NOT grant immune status (unlike natural thaw at turn end).
 */
async function thawAll(engine, pi, inst = null) {
  const ps = engine.gs.players[pi];
  if (!ps) return;

  // Heroes — Kontrolle statt Seite (Styx 28.9.): „Thaw all Frozen targets you control"
  for (const { physOwner, heroIdx: hi, hero } of engine.heroesControlledBy(pi)) {
    if (!hero?.name || hero.hp <= 0 || !hero.statuses?.frozen) continue;
    // Engine-direkt (1.12.2026): Auftauen ist eine Wirkung der Karte — über `removeHeroStatus` mit Quelle (Kontroll-Schutz eines per
    // Golden Apple übernommenen Helden, „other status effects cannot be removed", `onStatusRemoved`-Zuhörer wie Johanna).
    await engine.removeHeroStatus(physOwner, hi, 'frozen', { sourceOwner: pi, source: 'The Sun Sword', _wInst: inst?.id });
    if (hero.statuses?.frozen) continue;
    engine._broadcastEvent('play_zone_animation', { type: 'thaw', owner: physOwner, heroIdx: hi, zoneSlot: -1 });
    engine.log('thaw', { target: hero.name, by: 'The Sun Sword' });
  }

  // Creatures
  for (const k of [...engine.cardInstances]) {
    if ((k.controller ?? k.owner) !== pi || k.zone !== 'support' || !k.counters?.frozen) continue;
    // Engine-direkt (1.12.2026): Auftauen über die Engine — „unaffected by …", Schutzfenster (Monia), unheilbarer Frost (Cold Coffin), Begleitzähler
    // (`frozenDuration` blieb sonst liegen) und `onStatusRemoved`-Zuhörer.
    if (!(await engine.actionRemoveCreatureStatus(k, 'frozen', { sourceOwner: pi, source: { name: 'The Sun Sword', owner: pi } }))) continue;
    engine._broadcastEvent('play_zone_animation', { type: 'thaw', owner: pi, heroIdx: k.heroIdx, zoneSlot: k.zoneSlot });
    engine.log('thaw', { target: k.name, by: 'The Sun Sword' });
  }
}

/**
 * Check if the player controls an active Sun Sword.
 * Optionally exclude a specific card ID (the one currently being removed).
 */
function hasSunSword(engine, pi, excludeId) {
  return engine.cardInstances.some(c =>
    c.owner === pi && c.zone === 'support' && !c.faceDown && c.name === 'The Sun Sword' && c.id !== excludeId
  );
}

/** „any target hit by an Attack of the equipped Hero is Burned for the rest of the game": Hero-Objekt oder Creature-Instanz. */
async function verbrennen(engine, ziel, pi, source) {
  if (!ziel) return;
  if (ziel.zone === undefined) {
    if (!ziel.statuses || !(ziel.hp > 0) || ziel.statuses.burned) return;
    // 23.10. Tearing Mountain: kein Schutz (`burn_immune` …) verhindert Burn.
    if (!engine.statusSchutzAufgehoben?.('burned', ziel) && ziel.statuses.burn_immune) return;
    const seite = engine._findHeroOwner(ziel);
    if (seite < 0) return;
    // Auftritt links am Feld (Als Regel 21.8.: beim Burn).
    await engine.announceHookActivation(CARD_NAME, pi, { source });
    await engine.addHeroStatus(seite, engine.gs.players[seite].heroes.indexOf(ziel), 'burned', { appliedBy: pi, animationType: 'flame_strike' });
    return;
  }
  if (ziel.zone !== 'support' || ziel.counters?.burned) return;
  // Animation plays unconditionally — visual feedback for the hit even when the burn fizzles on a Cardinal-immune target.
  engine._broadcastEvent('play_zone_animation', { type: 'flame_strike', owner: engine.physicalSide(ziel), heroIdx: ziel.heroIdx, zoneSlot: ziel.zoneSlot });
  await engine.announceHookActivation(CARD_NAME, pi, { source });
  if (await engine.applyCreatureStatus(ziel, 'burned', { sourceOwner: pi, source: CARD_NAME })) engine.log('burn_applied', { target: ziel.name, by: CARD_NAME });
}

// ─── CARD MODULE ─────────────────────────

module.exports = {
  abgleichen,
  trefferHooks: ['afterDamage', 'afterCreatureDamageBatch'],   // gelten mit dem Stand VOR dem Treffer (Entscheidung 65, `engine._schlagBeginn`)

  /**
   * „Equip this card to a Hero you control." — Seitenbindung, siehe
   * `equipOwnSideOnly` in CARD_API.md. Ohne die Fahne gilt die
   * Hausvorgabe „Ausruestung darf an beide Seiten" (Al, 5.9.: der
   * Kartentext ist bindend).
   */
  equipOwnSideOnly: true,
  activeIn: ['support'],

  /** Der Schaden ging ganz an ein anderes Ziel (Prophecy of Tempeste, Bubbles …): getroffen ist das gewählte Ziel (Engine `_trefferZusaetzeOhneSchaden`). */
  async trefferOhneSchaden(engine, inst, source, target) {
    if (!engine.isCardPassiveDormant(inst)) await verbrennen(engine, target, engine.effektiveSeiten(inst).controller ?? inst.controller ?? inst.owner, source);
  },

  hooks: {
    /**
     * On equip: +20 ATK, freeze immunity to all, thaw all frozen.
     */
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const pi = ctx.cardOwner;

      ctx.grantAtk(ATK_BONUS);
      applyFreezeImmunity(engine, pi);
      await thawAll(engine, pi, ctx.card);
      engine.sync();
    },

    /**
     * Game start: apply for pre-equipped Sun Swords (Bill, etc.).
     */
    onGameStart: async (ctx) => {
      const engine = ctx._engine;
      const pi = ctx.cardOwner;
      const hero = ctx.attachedHero;
      if (!hero?.name) return;
      if (ctx.card.counters.atkGranted > 0) return; // Already applied
      ctx.grantAtk(ATK_BONUS);
      applyFreezeImmunity(engine, pi);
      // No thaw needed at game start — nothing is frozen yet
      engine.sync();
    },

    /**
     * On removal: revoke ATK, remove freeze immunity (if no other Sun Sword active).
     */
    onCardLeaveZone: async (ctx) => {
      if (!verlaesstSelbst(ctx)) return;
      const engine = ctx._engine;
      const pi = ctx.cardOwner;

      ctx.revokeAtk();

      // Frost-Immunitaet abgleichen (ohne die abgehende Sun Sword); andere Sun Swords halten ihren Kreis.
      abgleichen(engine, ctx.card.id);
      engine.sync();
    },

    /**
     * When a creature enters any support zone (summon, move, steal), reconcile the freeze immunity
     * (W16e: nach Kontrolle, nicht nach Zone — „targets you control").
     */
    onCardEnterZone: (ctx) => {
      if (ctx.toZone !== 'support') return;
      abgleichen(ctx._engine);
    },

    /** W16e (F03-02): Kontrollwechsel (Diebstahl, Charme, dauerhafte Uebernahme) aendert den Kreis. */
    onTakeControl: (ctx) => { abgleichen(ctx._engine); },

    /** Ruling 1.12.2026: das Ende einer temporären Kontrolle (Zugwechsel, Puzzle-Statusphase) ändert den Kreis ebenso — sonst behielt der zurückgegebene Held den Stempel. */
    onControlReturned: (ctx) => { abgleichen(ctx._engine); },

    /** W16e (F03-02): wiederbelebter Held — der Tod hat die Status geleert, jetzt neu stempeln. */
    onHeroRevive: (ctx) => { abgleichen(ctx._engine); },

    /** W16e (F03-02): Zugwechsel gibt gestohlene Kreaturen/Helden zurueck — Kreis neu abgleichen. */
    onTurnStart: (ctx) => { abgleichen(ctx._engine); },
    onTurnEnd: (ctx) => { abgleichen(ctx._engine); },

    /**
     * After the equipped Hero deals Attack damage to a target,
     * Burn it if not already Burned and not Burn-immune (auch bei 0 Schaden: getroffen ist getroffen).
     * `zusatzZiel`: nur der Schaden umgeleitet (Johanna …) → `null`; geteilter HP-Vorrat (Clone) → die Creature.
     */
    afterDamage: async (ctx) => {
      if (ctx.type !== 'attack' || ctx.sourceHeroIdx !== ctx.cardHeroIdx) return;
      // Styx 28.9.: „dieser Held" = Brettseite + Index (geliehener Held).
      if (!ctx._engine.quelleIstHeld(ctx.source, ctx.cardHeroOwner ?? ctx.cardOwner, ctx.cardHeroIdx)) return;
      await verbrennen(ctx._engine, 'zusatzZiel' in ctx ? ctx.zusatzZiel : ctx.target, ctx.cardOwner, ctx.source);
    },

    /**
     * After creature damage batch: burn creatures hit by this hero's attacks.
     */
    afterCreatureDamageBatch: async (ctx) => {
      if (!ctx.entries) return;
      const engine = ctx._engine;
      const heroIdx = ctx.cardHeroIdx;
      for (const e of ctx.entries) {
        if (e.type !== 'attack' || (e.source?.heroIdx ?? -1) !== heroIdx) continue;
        // Styx 28.9.: „dieser Held" = Brettseite + Index (geliehener Held).
        if (!engine.quelleIstHeld(e.source, ctx.cardHeroOwner ?? ctx.cardOwner, heroIdx)) continue;
        // Full negation reactions (Idej Projection, Spectral Armor zero-cap, Anti Magic void …) set `e.cancelled`: „negate that
        // damage AND all associated effects" extends to equipment-added on-hit riders. `nurUmgeleitet`: nur der Schaden kam hierher.
        if (e.cancelled || e.nurUmgeleitet) continue;
        await verbrennen(engine, e.inst, ctx.cardOwner, e.source);
      }
    },
  },
};
