// ═══════════════════════════════════════════
//  CARD EFFECT: "Icebolt"
//  Spell (Destruction Magic Lv2)
//  Choose a target and deal 120 damage to it.
//  If the target can be Frozen, Freeze it.
//  Uses an ice projectile animation with
//  ice_encase on impact.
// ═══════════════════════════════════════════

module.exports = {
  // ★★ v1179 — ENTKOPPELTE ZAUBERBILDER: Eisgeschoss zum Ziel, dann die
  // Eishuelle. Rein visuell.
  spellVisual: {
    projectile: {
      projectileClass: 'projectile-ice-bolt',
      trailClass: 'projectile-ice-trail',
      duration: 320,
    },
    flightMs: 300, // Blitz aus Eis (`ppFx139Eisblitz`, app-fx-139): schlägt nach flightMs ein
    impact: { type: 'ice_encase' },
    impactMs: 300,
  },

  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = ctx.gameState;
      const pi = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;

      // Select any target (heroes + creatures, either side)
      const target = await ctx.promptDamageTarget({
        side: 'any',
        types: ['hero', 'creature'],
        damageType: 'destruction_spell',
        baseDamage: 120,
        title: 'Icebolt',
        // Statusangabe fuer den LERNKANAL (Als Vorgabe 9.8.): diese Karte
        // traegt Schaden UND Status. Das Ziel-Gate filtert deshalb NICHT —
        // `classifyTargetTags` stempelt stattdessen `stat:sticks` bzw.
        // `stat:blocked`, damit `targetPriors` je Karte lernt, wie stark
        // das Haften die Schadens-Rangfolge verschiebt.
        appliesStatus: 'frozen',
        description: 'Choose a target to deal 120 damage and Freeze.',
        confirmLabel: '❄️ Icebolt! (120)',
        confirmClass: 'btn-info',
        cancellable: true,
      });

      if (!target) return; // Cancelled

      // ★★ v1179: Bilder ueber `spellVisual` (unten) — dieselbe Folge
      // laeuft auch, wenn der Zauber abgefangen wird.
      await engine.spielZauberBilder('Icebolt', {
        owner: ctx.cardHeroOwner, heroIdx, zoneSlot: ctx.card?.zoneSlot,
        targets: [target],
      });


      // Deal 120 damage. Capture cancellation so the Freeze rider
      // skips when the hit was fully negated by a reaction (Idej
      // Projection, Spectral Armor zero-cap, Anti Magic void) —
      // "negate that damage AND all associated effects" covers the
      // freeze. `ctx.dealDamage` is the engine's bound wrapper around
      // `actionDealDamage` and returns the same `{ dealt, cancelled }`
      // shape.
      if (target.type === 'hero') {
        const hero = gs.players[target.owner].heroes[target.heroIdx];
        if (hero && hero.hp > 0) {
          // Der Frost gilt VOR den Schadens-Auslösern des Heroes (Entscheidung 81), wie bei Creatures unten
          const r = await ctx.dealDamage(hero, 120, 'destruction_spell', { nachTreffer: async () => {
            await engine.addHeroStatus(target.owner, target.heroIdx, 'frozen', { appliedBy: pi, animationType: 'freeze' });
          } });
          if (r?.cancelled) engine.log('icebolt_rider_skipped', { reason: 'damage_cancelled' });
        }
      } else if (target.type === 'equip') {
        const inst = target.cardInstance || engine.zielKreatur(target);
        if (inst) {
          // Der Frost gilt VOR den Schadens-Auslösern der Creature (Entscheidung 71): `nachTreffer` läuft gleich nach dem HP-Abzug, nur wenn der Treffer ankam und sie noch steht. Über
          // `applyCreatureStatus`, damit ON_STATUS_APPLIED feuert (Bear Rider, Chilly Wizard, Colored Snow …).
          const r = await engine.actionDealCreatureDamage(
            { name: 'Icebolt', owner: pi, heroIdx, heroOwner: ctx.cardHeroOwner ?? pi },   // Als Befund 29.9.: Brettseite des Wirkers
            inst, 120, 'destruction_spell',
            { sourceOwner: pi, canBeNegated: true, nachTreffer: async (kreatur) => {
              if (await engine.applyCreatureStatus(kreatur, 'frozen', { sourceOwner: pi, source: 'Icebolt' })) engine.log('freeze', { target: kreatur.name, by: 'Icebolt', type: 'creature' });
            } },
          );
          if (r?.cancelled) engine.log('icebolt_rider_skipped', { reason: 'damage_cancelled' });
        }
      }

      engine.log('icebolt', { player: gs.players[pi].username, target: target.cardName, damage: 120 });
      engine.sync();
    },
  },
};
