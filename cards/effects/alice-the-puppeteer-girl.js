// ═══════════════════════════════════════════
//  CARD EFFECT: "Alice, the Puppeteer Girl"
//  Hero — Active effect (once per turn, Main Phase).
//  Choose a target the opponent controls and deal
//  50 × (number of Creatures you control that were
//  NOT summoned this turn) damage to it.
//  Treated as a Destruction Magic Spell.
//  Animation: ihre Creatures schicken ihr Kraft, die mittlere Puppe
//  schießt zwei dünne Laser aus den Augen (app-fx-139).
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');

/** Einschlag der Augenlaser (`LASER_MS` in public/app-fx-139.jsx): so lange wartet das Skript vor dem Schaden. */
const TREFFER_MS = 960;

/**
 * True iff `inst` counts toward Alice's damage multiplier:
 *   • Lives in a support zone.
 *   • Is an actual Creature (not an Equipment Artifact / Token-only card).
 *   • Is currently CONTROLLED by `pi` — temporary steals flip
 *     `inst.controller` to the stealer while leaving `inst.owner` on
 *     the original side, so a steal-ridden creature on the opponent's
 *     board mustn't count for Alice. Permanent steals already update
 *     both fields.
 *   • Was NOT summoned this turn (`turnPlayed !== currentTurn`).
 */
function _qualifies(inst, pi, currentTurn, cardDB) {
  if (inst.zone !== 'support' || inst.faceDown) return false;
  if ((inst.controller ?? inst.owner) !== pi) return false;
  // W16f (H01-05): eine von mir gestohlene Kreatur ist „a Creature you control" (controller == pi) und zählt mit.
  if (inst.turnPlayed === currentTurn) return false;
  const cd = inst.counters?._cardDataOverride || cardDB[inst.name]; // token-override-aware (Biomancy Token — Als AoE-Report)
  if (!cd || !hasCardType(cd, 'Creature')) return false;
  return true;
}

module.exports = {
  // ★ W12 (Al, Q108/H01-heroes-06): „Ja, Alices Effekt soll blockbar sein und als lv 0 gelten!" — der Effekt zaehlt fuer Stufen-Spell-
  // Immunitaeten (Anti Magic: `magic_immune` Stufe >= 0) als Destruction Magic Spell der Stufe 0 (Engine: `_spellLevelAlsQuelle`).
  // W32a (Al, 22.10.2026): „Zählt als Attack/Spell eines Helden = Ability-Level dieses Helden": Alice zählt als Destruction-Magic-Spell der Stufe = ihr DESTRUCTION-MAGIC-LEVEL
  // (nicht mehr fix 0) — Anti Magic (Spell-Immunität nach Stufe), Anti Magic Shield, Glass Wall & Co. lesen sie über `_heldenEffektStufe`/`_spellLevelAlsQuelle`.
  treatedAsSpell: { school: 'Destruction Magic' },
  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  activeIn: ['hero'],
  heroEffect: true,
  // Rein schaedlich: 50 Schaden je nicht-frisch beschworener Kreatur auf
  // ein Ziel, das der GEGNER kontrolliert. Unter dem Spielstart-Schutz
  // nicht nutzbar (Als Ruling 8.8.).
  heroEffectHarmfulOnly: true,

  // CPU threat assessment (damage supporter). 50 damage per non-fresh
  // Creature the owner controls, once per turn.
  supportYield(ctx) {
    const { engine, pi } = ctx;
    const currentTurn = engine.gs.turn || 0;
    const cardDB = engine._getCardDB();
    let count = 0;
    for (const inst of engine.creaturesMitHeld()) {
      if (_qualifies(inst, pi, currentTurn, cardDB)) count++;
    }
    return { damagePerTurn: 50 * count };
  },

  /**
   * Can activate if the player controls at least 1 Creature
   * that was NOT summoned during this turn.
   */
  canActivateHeroEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const currentTurn = engine.gs.turn || 0;
    const cardDB = engine._getCardDB();

    // ★ W34a (Al, 22.10.2026): ein Effekt, der als Spell zählt, unterliegt den Spell-Sperren (Nulled/Null Zone, Magic Silenced, Frightened/Howling in the Night, Berserk,
    // Trial of …, Eraser Beam/Silence, Idej Sword - Kogarasu …) — `heroKannZaubern`.
    if (!engine.heroKannZaubern(ctx.cardHeroOwner ?? pi, ctx.cardHeroIdx, pi, { name: 'Alice, the Puppeteer Girl', schule: 'Destruction Magic' })) return false;

    return engine.creaturesMitHeld().some(inst => _qualifies(inst, pi, currentTurn, cardDB));
  },

  /**
   * Execute: prompt a damage target on the opponent's side,
   * fire laser beam, deal 50 × qualifying creature count.
   * Returns true if resolved, false if cancelled.
   */
  async onHeroEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const heroIdx = ctx.cardHeroIdx;
    const currentTurn = engine.gs.turn || 0;
    const cardDB = engine._getCardDB();

    // Count qualifying creatures (not summoned this turn, not stolen,
    // actual Creatures — not Equipment).
    const qualifyingCreatures = engine.creaturesMitHeld().filter(inst =>
      _qualifies(inst, pi, currentTurn, cardDB)
    );
    const creatureCount = qualifyingCreatures.length;
    if (creatureCount === 0) return false; // Shouldn't happen (canActivate guards this)

    const damage = 50 * creatureCount;

    // Prompt: select an enemy target (hero or creature)
    // ★ W35a (Al, 22.10.2026, Frage 1): „Wenn Alices Effekt abgeblockt/negiert wird, ist er für die Runde verbraucht." Negiert ein Reaktionsfenster der Zielwahl (MOE Shield, Magic Mirror,
    // Invisibility Cloak …) den Effekt, liefert `promptDamageTarget` `null` MIT `gs._spellNegatedByEffect` — das ist KEIN Abbruch (Muster Javelin Throw): der Effekt gilt als gespielt
    // (Spell-Zähler), der Einmal-Stempel bleibt gesetzt (Rückgabe `true`). Nur ein echter Abbruch (`false`) gibt die Aktivierung frei. Wie bei Silence (virtuelle Spell-Kette unten).
    const _negVorher = engine.gs._spellNegatedByEffect;
    delete engine.gs._spellNegatedByEffect; delete engine.gs._zielNegiertDurchSchutz;   // W36a: auch die Negation durch Schutz-/Redirect-Fenster (Preserve-Wächter …) ist eine Negierung
    const target = await ctx.promptDamageTarget({
      side: 'enemy',
      types: ['hero', 'creature'],
      damageType: 'destruction_spell',
      baseDamage: damage,
      title: 'Alice, the Puppeteer Girl',
      description: `Deal ${damage} damage (50 × ${creatureCount} Creature${creatureCount !== 1 ? 's' : ''}) to an enemy target.`,
      confirmLabel: `⚡ ${damage} Damage!`,
      confirmClass: 'btn-danger',
      cancellable: true,
    });

    const _negiert = !target && (!!engine.gs._spellNegatedByEffect || !!engine.gs._zielNegiertDurchSchutz);
    delete engine.gs._zielNegiertDurchSchutz;
    if (_negVorher) engine.gs._spellNegatedByEffect = _negVorher; else { delete engine.gs._spellNegatedByEffect; if (_negiert) delete engine.gs._negationWhole; }
    if (_negiert) {
      await engine.zaehleAlsArt('spell', { pi, heroIdx, heroOwner: ctx.cardHeroOwner ?? pi, name: 'Alice, the Puppeteer Girl' });   // der negierte Effekt zählt als gespielter Spell (wie bei Silence)
      engine.sync();
      return true;
    }
    if (!target) return false; // Cancelled

    // ★ W34a (Al, 22.10.2026, Punkt 2/3): „Treated as a Destruction Magic Spell" — der Treffer zählt als Spell (Spell-Zähler) und öffnet ein Reaktionsfenster wie ein Spell
    // (virtuelle Spell-Kette `alsSpellKette`, NACH der Zielwahl, VOR dem Treffer): Silence negiert ihn; Shamanic Curse reagiert nicht (kein Kartenspiel); MOE Shield (Nach-Zielwahl-
    // Fenster der Zielwahl) und Magic Mirror (Treffer-Fenster) lesen die Quelle über `_zaehltAlsArt`.
    const spellErgebnis = await engine.alsSpellKette({ name: 'Alice, the Puppeteer Girl', pi, heroIdx, heroOwner: ctx.cardHeroOwner ?? pi, ziele: [target], resolve: async () => {
    engine._broadcastEvent('play_puppet_laser', {
      from: { owner: ctx.cardHeroOwner ?? pi, heroIdx, zoneSlot: -1 },
      to: { owner: target.owner, heroIdx: target.heroIdx, zoneSlot: target.type === 'equip' ? target.slotIdx : -1 },
      helfer: qualifyingCreatures.map((inst) => ({ owner: engine.physicalSide(inst), heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot })),
    });
    await engine._delay(TREFFER_MS);

    // Deal the damage
    if (target.type === 'hero') {
      const hero = engine.gs.players[target.owner]?.heroes?.[target.heroIdx];
      if (hero && hero.hp > 0) {
        await ctx.dealDamage(hero, damage, 'destruction_spell');
      }
    } else if (target.type === 'equip') {
      // Creature damage via generic batch system
      const inst = target.cardInstance || engine.zielKreatur(target);
      if (inst) {
        await engine.actionDealCreatureDamage(
          // W32a (Al, 22.10.2026): die Quelle nennt Spieler und Brettseite des Helden wie bei jedem Heldeneffekt (Reaktionen auf „Spell besiegt Kreatur": Zombified Assault …; Stufe = Destruction-Level).
          { name: 'Alice, the Puppeteer Girl', owner: pi, controller: pi, heroIdx, ...((ctx.cardHeroOwner ?? pi) !== pi ? { heroOwner: ctx.cardHeroOwner } : {}) }, inst, damage, 'destruction_spell',
          { sourceOwner: pi, canBeNegated: true }
        );
      }
    }
    return true;
    } });
    // Negiert (Silence …) oder gefizzelt: der Spell hat nie aufgelöst — kein `afterSpellResolved`; die Aktivierung gilt als gebraucht (Muster Arthor/Broghan).
    if (spellErgebnis?.negated || spellErgebnis?.fizzled) {
      engine.sync();
      return true;
    }

    // Fire `afterSpellResolved` so passive on-spell-cast listeners
    // (Beato's orb collector, Reiza's post-cast stun, Andras/Bartas/
    // Grisgar's re-cast attempts, Luck, etc.) treat this Hero
    // effect as the Destruction Magic Spell the card text says it
    // is. The synthetic `spellCardData` shape is a Lv0 Destruction
    // Magic Spell so school-gated listeners pass; second-cast
    // listeners that re-load the script via `loadCardEffect(spellName)`
    // get Alice's Hero script (no `hooks.onPlay`) and bail out
    // gracefully — no risk of recursion.
    const damageTargets = [target];
    try {
      await engine.runHooks('afterSpellResolved', {
        spellName: 'Alice, the Puppeteer Girl',
        spellCardData: {
          name: 'Alice, the Puppeteer Girl',
          cardType: 'Spell',
          subtype: 'Normal',
          spellSchool1: 'Destruction Magic',
          level: engine._heldenEffektStufe('Alice, the Puppeteer Girl', 'destruction_spell', { owner: pi, controller: pi, heroIdx, heroOwner: ctx.cardHeroOwner ?? pi }) ?? 0,   // W32a: ihr Destruction-Magic-Level (Tarleinn heilt danach)
        },
        heroIdx,
        heroOwner: ctx.cardHeroOwner ?? pi,   // Brettseite: übernommene Alice füllt den Orb ihres eigenen Trägers, nicht den des Helden am gleichen Platz gegenüber
        casterIdx: pi,
        damageTargets,
        isSecondCast: false,
        _isHeroEffectSpell: true,
        _skipReactionCheck: true,
      });
    } catch (err) {
      console.error('[Alice] afterSpellResolved fire failed:', err.message);
    }

    engine.sync();
    await engine._delay(800); // Let beam + explosion finish
    return true;
  },
};
