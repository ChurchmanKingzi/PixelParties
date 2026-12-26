// ═══════════════════════════════════════════
//  CARD EFFECT: "Tarleinn the Traveler"
//  Hero (400 HP, 30 ATK)
//  Starting abilities: Destruction Magic + Support Magic
//
//  Once per turn, when a Hero THIS PLAYER controls
//  whose attached abilities cover ≥2 different
//  Spell Schools casts a Spell, Tarleinn's controller
//  may choose a target THEY control and heal it for
//  40 / 80 / 150 (per the Spell's level).
//
//  Spell-school detection mirrors Anti Magic Shield's
//  count: each ability stack contributes its base
//  ability's school, plus Performance copies whatever
//  the stack's base ability is (so a Performance
//  stacked on Magic Arts counts as Magic Arts).
//  Schools are deduplicated across the hero's three
//  ability zones — two stacks of the SAME school
//  don't count as "two different schools".
//
//  HOPT — once per turn, refunded if the user cancels
//  at the target prompt OR no legal targets exist.
// ═══════════════════════════════════════════

const { heldenSperreFrei, heldenSperreFreigeben, heldenSperreSetzen } = require('./_hero-hopt-shared');   // v1275: Heldensperre pro Spieler (Ruling 22.9.)
const { hasCardType } = require('./_hooks');
const { frostStumm } = require('./_hooks');   // Frost unter Chilly Dog negiert nicht

const CARD_NAME = 'Tarleinn the Traveler';
const HOPT_KEY  = 'tarleinnHealTriggeredThisTurn';

const HEAL_BY_LEVEL = { 0: 40, 1: 40, 2: 80, 3: 150 };

// The five magical Spell Schools that count toward Tarleinn's "two or
// more different Spell Schools" gate. Fighting is technically tagged
// as a Spell School in cards.json (Attack cards reference it the same
// way Spells reference Magic Arts/etc.) — but it isn't a "magical"
// school and Tarleinn's heal flavour is magic-themed, so we exclude it
// here per design.
//
// Other Abilities (Training, Diplomacy, Charme, Wisdom, Performance,
// Adventurousness, Leadership, …) are NOT Spell Schools at all and
// never count toward this gate.
const SPELL_SCHOOLS = new Set([
  'Destruction Magic',
  'Support Magic',
  'Magic Arts',
  'Decay Magic',
  'Summoning Magic',
]);

/**
 * The set of distinct Spell Schools represented by abilities attached
 * to this hero. Each ability slot's BASE ability is consulted — a
 * Performance stacked on top inherits the base's school, so it doesn't
 * contribute its own entry. Two stacks with the same base school
 * collapse to one.
 */
function distinctSchoolsOnHero(engine, ps, heroIdx) {
  const schools = new Set();
  const abZones = engine.abilityStapelListe(engine.gs.players.indexOf(ps), heroIdx).map(e => e.namen);   // auch Support Zones (Xal, Xalibur)
  for (const slot of abZones) {
    if (!slot || slot.length === 0) continue;
    const baseName = slot[0];
    if (SPELL_SCHOOLS.has(baseName)) schools.add(baseName);
  }
  return schools;
}

// ★ v1275 (Als Ruling 22.9.): die Einmal-Sperre haengt am SPIELER, nicht
// an der Karteninstanz — so teilen sich zwei Traeger desselben Effekts
// (Pseudonia + wiederbelebtes Original) den einen Ausloeser. Zugstempel
// statt Zuruecksetzen zu Zugbeginn (`_hero-hopt-shared.js`).
function alreadyTriggered(ctx) {
  return !heldenSperreFrei(ctx._engine.gs, HOPT_KEY, ctx.cardOwner);
}
function markTriggered(ctx) {
  heldenSperreSetzen(ctx._engine.gs, HOPT_KEY, ctx.cardOwner);
}
function refundTrigger(ctx) {
  heldenSperreFreigeben(ctx._engine.gs, HOPT_KEY, ctx.cardOwner);
}

module.exports = {
  wirktAlsGewirkteForm: true,   // True Form: es zählt die Form beim Wirken (Entscheidung 213, `engine._formBeimWirken`)
  trefferHooks: ['afterSpellResolved'],   // gelten mit dem Stand VOR dem Treffer (Entscheidung 65, `engine._schlagBeginn`)
  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  jeSpellEinmal: true,   // Chaos Magic, die zu einem anderen Spell wurde, ist EIN Spell (Engine `_wurdeZu`)
  activeIn: ['hero'],

  hooks: {
    // (v1275: kein Zuruecksetzen mehr noetig — die Sperre ist ein
    //  Zugstempel am Spieler, siehe `alreadyTriggered`.)

    /**
     * Fires after every spell/attack resolves. Filter to:
     *   • Spells (not Attacks)
     *   • Cast by a hero on Tarleinn's side
     *   • By a hero whose attached abilities cover ≥2 distinct schools
     *   • Tarleinn herself is alive + can act + hasn't triggered yet this turn
     */
    afterSpellPrevented: (ctx) => module.exports.hooks.afterSpellResolved(ctx),   // negiert ist benutzt (`_action-shared.js`)
    afterSpellResolved: async (ctx) => {
      const engine  = ctx._engine;
      const gs      = engine.gs;
      const pi      = ctx.cardOwner;

      // Tarleinn must be alive and not shut down.
      const tarl = ctx.attachedHero;
      if (!tarl?.name || (!ctx.schlagStand && (tarl.hp <= 0 || frostStumm(ctx._engine, tarl) || tarl.statuses?.stunned || tarl.statuses?.negated))) return;
      if (alreadyTriggered(ctx)) return;

      // Caster gate — must be Tarleinn's controller's side.
      if (ctx.casterIdx !== pi) return;
      // Must be a Spell (Attacks share this hook but don't qualify).
      const sd = ctx.spellCardData;
      if (!sd || !hasCardType(sd, 'Spell')) return;

      const ps = gs.players[pi];
      if (!ps) return;

      // Caster hero must have ≥2 distinct schools attached.
      const casterHeroIdx = ctx.heroIdx;
      if (casterHeroIdx == null || casterHeroIdx < 0) return;
      // Kontrolle statt Seite (Styx 28.9.): `heroIdx` zeigt in die Reihe
      // von `ctx.heroOwner` (bezauberter/uebernommener Wirker).
      const casterPs = gs.players[ctx.heroOwner ?? pi] || ps;
      const schools = distinctSchoolsOnHero(engine, casterPs, casterHeroIdx);
      if (schools.size < 2) return;

      const lvl = engine.gewirkteSpellStufe(sd.name, sd, pi, casterHeroIdx);   // 16.12.: wirksame Stufe des gewirkten Spells (Castle of the Light Brigade & Co.)
      const healAmt = HEAL_BY_LEVEL[Math.min(3, Math.max(0, lvl))] || HEAL_BY_LEVEL[1];

      // ── Build heal-target list (own heroes + own creatures) ──
      const cardDB = engine._getCardDB();
      const targets = [];
      // Kontrolle statt Seite (Styx 28.9.): „a target you control" —
      // alle kontrollierten Helden, physisch adressiert.
      for (const { physOwner, heroIdx: hi, hero: h } of engine.heroesControlledBy(pi)) {
        if (!h?.name || h.hp <= 0) continue;
        targets.push({ id: `hero-${physOwner}-${hi}`, type: 'hero', owner: physOwner, heroIdx: hi, cardName: h.name });
      }
      for (const inst of engine.cardInstances) {
        if ((inst.controller ?? inst.owner) !== pi || inst.zone !== 'support') continue;
        if (inst.faceDown) continue;
        const cd = engine.getEffectiveCardData(inst) || cardDB[inst.name];
        if (!cd || !engine.isChoosableAsCreature(inst, cd)) continue;   // Puppets: „can still be chosen like" eine Creature
        targets.push({
          // Adresse = Brettseite (Styx 28.9.: seitenfremd beschworene Kreatur)
          id: `equip-${engine.physicalSide(inst)}-${inst.heroIdx}-${inst.zoneSlot}`,
          type: 'equip', owner: engine.physicalSide(inst), heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot,
          cardName: inst.name, cardInstance: inst,
        });
      }
      const healSource = { name: CARD_NAME, owner: pi, heroIdx: ctx.cardHeroIdx, heroOwner: ctx.cardHeroOwner ?? pi };   // Als Befund 29.9.: Brettseite des Wirkers
      const legal = targets.filter(t => engine.heilZielLegal(t, healSource, healAmt));   // Entscheidung 178: volle HP sind kein Ziel; ohne legales Ziel keine Frage
      if (legal.length === 0) return;

      // Reserve the once-per-turn slot up front so concurrent reaction
      // chains can't double-fire (refunded below if the player cancels).
      markTriggered(ctx);

      const picked = await engine.promptEffectTarget(pi, legal, {
        isHealing: true,
        maxTotal: 1,   // Einfachauswahl: ein Klick TAUSCHT das Ziel
        title: CARD_NAME,
        description: `Heal a target you control by ${healAmt}.`,
        confirmLabel: `💚 Heal ${healAmt}!`,
        confirmClass: 'btn-success',
        cancellable: true,
        greenSelect: true,
        exclusiveTypes: true,
        maxPerType: { hero: 1, equip: 1 },
      });
      if (!picked || picked.length === 0) {
        refundTrigger(ctx);
        return;
      }
      const target = legal.find(t => t.id === picked[0]);
      if (!target) {
        refundTrigger(ctx);
        return;
      }

      if (target.type === 'hero') {
        const hero = gs.players[target.owner]?.heroes?.[target.heroIdx];
        if (!hero?.name || hero.hp <= 0) { refundTrigger(ctx); return; }
        engine._broadcastEvent('play_zone_animation', {
          type: 'heal_sparkle', owner: target.owner, heroIdx: target.heroIdx, zoneSlot: -1,
        });
        await engine._delay(200);
        await engine.actionHealHero(healSource, hero, healAmt);
      } else if (target.type === 'equip') {
        const inst = target.cardInstance || engine.zielKreatur(target);
        if (!inst) { refundTrigger(ctx); return; }
        engine._broadcastEvent('play_zone_animation', {
          type: 'heal_sparkle', owner: target.owner, heroIdx: target.heroIdx, zoneSlot: target.slotIdx,
        });
        await engine._delay(200);
        await engine.actionHealCreature(healSource, inst, healAmt);
      }

      engine.log('tarleinn_heal', {
        player: ps.username,
        spell: ctx.spellName, level: lvl,
        healed: target.cardName, amount: healAmt,
      });
      engine.sync();
    },
  },
};
