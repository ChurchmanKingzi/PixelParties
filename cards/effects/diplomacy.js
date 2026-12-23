// ═══════════════════════════════════════════
//  CARD EFFECT: "Diplomacy"
//  Ability — Free activation during Main Phase
//  (no action cost). Hard once per turn (by name).
//
//  Choose an opponent's Creature with level ≤
//  Diplomacy level, pay Gold, and take permanent
//  control of it. The Creature's effects are
//  negated for the rest of the turn (Dark Gear
//  style negation).
//
//  v1444 (Als Ruling 26.9.): wie bei Dark Gear ist
//  die Negation UNVERHINDERBAR (`unpreventable`) —
//  kein Statuseffekt, Lunatic Golems Immunitaet und
//  Negations-Waechter heben sie nicht auf.
//
//  Lv1: max Lv1, costs 20 Gold
//  Lv2: max Lv2, costs 10 Gold
//  Lv3: max Lv3, costs 5 Gold
//
//  Cannot target creatures immune to targeting
//  or immune to being controlled.
//  Animation: white doves from hero to target.
//
//  ★ HELDEN-VERTRAG `diplomacyModifiers` (George, the Mad Tyrant King):
//  das Skript des WIRTSHELDEN (auch gewonnener/kopierter Effekt, ruhend
//  bei Frost/Betaeubung/Negation) darf liefern
//    { kostenHalbiert: true }  → Kosten halbiert, aufgerundet (20/10/5 → 10/5/3)
//    { keineNegation:  true }  → uebernommene Creature wird NICHT negiert
//    { koenig:         true }  → nur Optik: goldene Tauben, goldenes Siegel mit Krone
//  Das gilt nur fuer die Diplomacy DIESES Helden (bei Leihe/Charme der
//  Held, an dessen Zone die Ability aktiviert wird).
// ═══════════════════════════════════════════

const { hasCardType, hasNumericCreatureLevel } = require('./_hooks');
const { heroScriptOf } = require('./_gained-effects-shared');

const MAX_LEVEL = [1, 2, 3];   // index 0 = Lv1, etc.
const GOLD_COST = [20, 10, 5]; // index 0 = Lv1, etc.

// ─── HELPERS ─────────────────────────────

/**
 * Get the gold cost for a given Diplomacy level.
 * `mods` (optional): Ergebnis von `heldenModifier` — „Cost halved (rounded up)".
 */
function getCost(level, mods = null) {
  const kosten = GOLD_COST[Math.min(level - 1, GOLD_COST.length - 1)];
  return mods?.kostenHalbiert ? Math.ceil(kosten / 2) : kosten;
}

/**
 * Die Modifikatoren, die der WIRTSHELD dieser Diplomacy mitbringt
 * (`diplomacyModifiers` im Heldenskript, George). Leer, wenn der Held
 * ruht (Frost/Betaeubung/Negation) oder nichts liefert.
 */
function heldenModifier(engine, ctx) {
  const feld = ctx.cardHeroOwner ?? ctx.cardOwner;
  const hero = engine.gs.players[feld]?.heroes?.[ctx.cardHeroIdx];
  if (!hero?.name || hero.hp <= 0) return null;
  const vertrag = heroScriptOf(hero)?.diplomacyModifiers;
  if (!vertrag) return null;
  if (engine._isHeroEffectSilenced(feld, ctx.cardHeroIdx)) return null;
  return typeof vertrag === 'function' ? vertrag(ctx) : vertrag;
}

/**
 * Get the max creature level for a given Diplomacy level.
 */
function getMaxCreatureLevel(level) {
  return MAX_LEVEL[Math.min(level - 1, MAX_LEVEL.length - 1)];
}

/**
 * Get all free support zones across the player's columns — empty /
 * dead Hero columns are eligible too, since the placement effect
 * doesn't care which specific Hero hosts the stolen Creature
 * (Creatures are independent of their Hero).
 */
function getFreeZones(ps, engine = null, pi = null, name = null) {
  const zones = [];
  for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
    const hero = ps.heroes[hi];
    const heroLabel = hero?.name
      ? (hero.hp <= 0 ? `${hero.name} (KO)` : hero.name)
      : `Column ${hi + 1}`;
    for (let si = 0; si < (ps.supportZones[hi] || []).length; si++) {
      const slot = (ps.supportZones[hi] || [])[si] || [];
      if (slot.length === 0) {
        zones.push({ heroIdx: hi, slotIdx: si, label: `${heroLabel} — Slot ${si + 1}` });
      }
    }
  }
  // ★ W63a (Al, 22.10.2026: Alices Effekt gilt fuer ALLE Platzierungs-Effekte; „erst die geteilte Zone, DANN die erste leere"): mit Alice-Teilung des Spielers
  // zaehlt auch die Zone einer GLEICHNAMIGEN Creature als „free" fuer die uebernommene Kreatur (`name`) — geteilte zuerst.
  if (engine && name) {
    return require('./_alice-shared').mitGeteilten(engine, pi, name, zones, { nachKontrolle: false, livingHeroesOnly: false, nurBasis: true });
  }
  return zones;
}

/**
 * Get eligible opponent creatures that can be targeted by Diplomacy.
 * Filters by: level ≤ maxLevel, not targeting_immune, not control_immune.
 */
function getEligibleCreatures(engine, pi, maxCreatureLevel) {
  const oppIdx = engine.opponentOf(pi);
  // Per-side non-damage shield (The Great Wall of Deri etc.).
  // Diplomacy is a non-damage targeting effect, so if opp controls
  // any shielder, NONE of opp's Creatures are valid targets —
  // short-circuit so `canFreeActivate` returns false and the
  // ability is correctly grayed out via `getActivatableAbilities`.
  if (engine._isSideNondamageShielded(oppIdx)) return [];
  const cardDB = engine._getCardDB();
  const targets = [];
  for (const inst of engine.cardInstances) {
    if (inst.controller !== oppIdx || inst.zone !== 'support' || inst.faceDown) continue;
    if (engine.isCreatureImmune(inst, 'targeting_immune')) continue;
    if (engine.isCreatureImmune(inst, 'control_immune')) continue;
    if (engine.controlIsLocked(inst)) continue;   // Als Ruling (Al 26.10.): „Control of this Creature cannot change" (Creepy Villager) — nicht waehlbar, kein Verbrauch
    if (engine.mehrzonenPlatzFehlt(inst, pi)) continue;   // Mehrzonen-Kreatur (Land Sharks, Turtle): ohne Held mit genug freien Zonen nicht uebernehmbar — nicht waehlbar, kein Verbrauch
    if (engine.uebernahmeUnzulaessig(inst, pi) === 'only_control_1') continue;   // „You can only control 1" (Cykyran War Counselor, Brachion …)
    const cd = inst.counters?._cardDataOverride || cardDB[inst.name]; // token-override-aware (Biomancy Token — Als AoE-Report)
    if (!cd || !hasCardType(cd, 'Creature')) continue;
    if (!hasNumericCreatureLevel(cd)) continue;   // Artifact Creatures haben kein Level (Als Ruling 9.10.)
    // Compare against the target's CURRENT level — Whoolmoth-style
    // reducers fire from opp's own board state, so a rebated Whoolmoth
    // (Lv0) becomes a legal Diplomacy target. Level is read from opp's
    // perspective (the controller of the Creature).
    if (engine.effectiveCardLevel(cd, oppIdx, { heroIdx: inst.heroIdx, inst }) > maxCreatureLevel) continue;
    targets.push({
      id: `equip-${inst.owner}-${inst.heroIdx}-${inst.zoneSlot}`,
      type: 'equip',
      owner: inst.owner,
      heroIdx: inst.heroIdx,
      slotIdx: inst.zoneSlot,
      cardName: inst.name,
      cardInstance: inst,
    });
  }
  return targets;
}

/**
 * Zielzonen für DIESE Creature: freie Zonen, mit Alice-Teilung auch die einer gleichnamigen Creature (geteilte zuerst); Mehrzonen-Kreaturen nur bei
 * Helden mit genug Platz, Gigantisaurs nicht bei einem Helden, der schon einen hat.
 */
function zonenFuerZiel(engine, ps, pi, t) {
  return getFreeZones(ps, engine, pi, t.cardName)
    .filter(z => !engine.mehrzonenPlatzFehlt(t.cardInstance, pi, pi, z.heroIdx)
      && !engine.uebernahmeUnzulaessig(t.cardInstance, pi, pi, z.heroIdx));
}

// ─── CARD MODULE ─────────────────────────

module.exports = {
  // Blinded (Spielgestalter-Entscheidung 16.11.2026): Zielwahl-Ability (choose a … Creature your opponent controls) → nur gegnerische Ziele, unter Blinded nicht aktivierbar (Text, `_textVerlangtGegnerziel`).
  requiresTarget: true,
  // BORIS-SPERRE (Klausel 2): uebernimmt die Kontrolle ueber ein gegnerisches Ziel
  // Solange der Gegner einen wirksamen Boris hat, ist diese Karte
  // gar nicht erst aktivierbar. Siehe engine.borisBlockIdx.
  takesControlOfTargets: true,

  activeIn: ['ability'],
  freeActivation: true,
  noDefaultFlash: true,

  /**
   * Pre-check: can Diplomacy be activated right now?
   * Requires enough gold, eligible opponent creatures, and a free support zone.
   */
  canFreeActivate(ctx, level) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const ps = ctx.players[pi];
    if (!ps) return false;

    const cost = getCost(level, heldenModifier(engine, ctx));
    if (!engine.canAffordGold(pi, cost)) return false;   // samt Kredit (Kent) und Goldsperre

    const maxLv = getMaxCreatureLevel(level);
    const ziele = getEligibleCreatures(engine, pi, maxLv);
    if (ziele.length === 0) return false;
    return ziele.some(t => zonenFuerZiel(engine, ps, pi, t).length > 0);
  },

  /**
   * Execute: select opponent creature → select own zone → dove animation →
   * transfer creature → pay gold → negate.
   * Returns false if cancelled (don't claim HOPT).
   */
  async onFreeActivate(ctx, level) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const heroIdx = ctx.cardHeroIdx;
    const ps = gs.players[pi];
    const oppIdx = engine.opponentOf(pi);

    const mods = heldenModifier(engine, ctx);   // George: Kosten halbiert, keine Negation
    const cost = getCost(ctx.kostenStufe ?? level, mods);   // W82 (Sinister Idol, Al): die Kosten bleiben die der Stufe beim Aktivieren; die Wirkung (Zielstufe) folgt der gesenkten Stufe
    const maxLv = getMaxCreatureLevel(level);

    // Build eligible targets
    const eligible = getEligibleCreatures(engine, pi, maxLv).filter(t => zonenFuerZiel(engine, ps, pi, t).length > 0);
    if (eligible.length === 0) return false;

    // Step 1: Select an opponent's creature
    const selectedIds = await ctx.promptTarget(eligible, {
      title: 'Diplomacy',
      description: `Choose a Lv ${maxLv} or lower Creature to take control of. (Cost: ${cost} Gold)`,
      confirmLabel: '🕊️ Diplomacy!',
      confirmClass: 'btn-success',
      cancellable: true,
      exclusiveTypes: true,
      maxPerType: { equip: 1 },
    });

    if (!selectedIds || selectedIds.length === 0) return false;
    const target = eligible.find(t => t.id === selectedIds[0]);
    if (!target) return false;

    // Step 2: Select a free support zone
    const currentFreeZones = zonenFuerZiel(engine, ps, pi, target);
    if (currentFreeZones.length === 0) return false;

    let chosenZone;
    if (currentFreeZones.length === 1) {
      chosenZone = currentFreeZones[0];
    } else {
      const picked = await ctx.promptZonePick(currentFreeZones, {
        title: 'Diplomacy',
        description: `Place ${target.cardName} into a Support Zone.`,
        cancellable: true,
      });
      if (!picked) return false;
      chosenZone = currentFreeZones.find(z => z.heroIdx === picked.heroIdx && z.slotIdx === picked.slotIdx) || currentFreeZones[0];
    }

    // ── Effect resolves ──

    // Final gold check
    if (!engine.canAffordGold(pi, cost)) return false;

    // Flash the Diplomacy ability zone
    engine._broadcastEvent('ability_activated', {
      owner: ctx.cardHeroOwner ?? ctx.cardOriginalOwner, heroIdx, zoneIdx: ctx.card.zoneSlot,   // Styx 28.9.: Brettseite
      zoneKind: engine.abilityStapelArt(ctx.card) === 'support' ? 'support' : 'ability',   // W73a: in einer Support Zone (Xal) leuchtet diese, nicht die gleichnummerierte Ability Zone
    });

    // ★ Animation `diplomacy` (app-fx-75): der Schwarm fliegt vom Helden zur Creature, Lorbeerkranz, Vertragsrolle, das Siegel schlaegt bei ~1560 ms ein — genau dann wird
    // das Gold gebucht. Danach hebt die Creature ab (Kartenflug ab ~1850 ms, waehrend die Lichtsaeule noch steht).
    engine._broadcastEvent('play_zone_animation', {
      type: 'diplomacy', owner: target.owner, heroIdx: target.heroIdx, zoneSlot: target.slotIdx,
      von: { owner: ctx.cardHeroOwner ?? ctx.cardOwner, heroIdx },
      koenig: !!mods?.koenig, duration: 2500,
    });
    await engine._delay(1560);

    // Pay gold
    await engine._payCardCost(pi, cost);
    engine.log('gold_spent', { player: ps.username, amount: cost, reason: 'Diplomacy' });
    engine._broadcastEvent('gold_change', { owner: pi, amount: -cost });
    await engine._delay(290);

    // ── Move creature (centralized transfer) ──
    const inst = target.cardInstance || engine.cardInstances.find(c =>
      c.owner === target.owner && c.zone === 'support' &&
      c.heroIdx === target.heroIdx && c.zoneSlot === target.slotIdx
    );
    if (!inst) return false;

    const destHi = chosenZone.heroIdx;
    const destSi = chosenZone.slotIdx;

    // Transfer creature to player's control (handles zone move, animation, hooks, guardian sync)
    const transferResult = await engine.actionTransferCreature(inst, pi, destHi, destSi,
      { sourceName: 'Diplomacy', sourceOwner: pi, animDuration: 700 });
    if (!transferResult.success) return true;   // bezahlt ist benutzt (Defending the Gate, Schutzfenster …): „once per turn" ist verbraucht
    // Ankunft am neuen Platz: Tauben stossen herab, Kranz blitzt (app-fx-75); nicht abgewartet — die Negation/Buchfuehrung unten laeuft dabei weiter.
    engine._broadcastEvent('play_zone_animation', {
      type: 'diplomacy_ankunft', owner: pi, heroIdx: destHi, zoneSlot: destSi, koenig: !!mods?.koenig, duration: 1100,
    });

    // Apply negation until end of turn (same as Dark Gear) — George (`keineNegation`): die Creature behaelt ihre Effekte
    if (!mods?.keineNegation) {
      await engine.actionNegateCreature(inst, 'Diplomacy', {
        expiresAtTurn: gs.turn + 1,
        expiresForPlayer: engine.opponentOf(pi),
        selfInflicted: true,
        unpreventable: true,   // v1444: kann NICHT verhindert werden
      });
    }

    engine.log('diplomacy', {
      player: ps.username,
      creature: target.cardName,
      cost,
      fromHero: gs.players[oppIdx]?.heroes[target.heroIdx]?.name,
      toHero: ps.heroes[destHi]?.name,
    });

    engine.sync();
    return true;
  },
};
