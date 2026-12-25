'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Attack of a God"
//  Attack (Normal, Lv0, Fighting)
//
//  „You can only use this Attack while there's at least 1 Area in play. Send all Areas on the board to the discard pile. Then, choose a target and deal
//   200 damage times the number of Areas sent to it. This Attack can never hit more than 1 target."
//
//  ── AUSLEGUNG ───────────────────────────────────────────────────────────
//  • Spielbar nur, solange mindestens eine Area im Spiel ist (`spellPlayCondition`; eigene UND gegnerische Areas zählen, wie bei Cataclysm; eine unentfernbare allein genügt nicht, `engine.entfernbareAreas`).
//  • Zuerst werden ALLE Areas des Bretts abgeräumt (`engine.removeAllAreas`, Baustein von Cataclysm: jede in die Ablage ihres Besitzers; unentfernbare Areas — Gigalopolis — bleiben liegen
//    und zählen nicht). Gezählt wird, was WIRKLICH in die Ablage ging. DANACH wählt der Spieler ein Ziel (Pflicht, `side: 'any'`, Held oder Creature, nicht der Wirker-Held selbst)
//    und die Attack macht 200 × Anzahl Schaden (Typ `attack`, `_fireAttackDeclare`; EIN Ziel → `neverMultiTarget`). Wird die Karte schon im Kettenfenster negiert, läuft nichts davon
//    (die Areas bleiben liegen); wird erst der Treffer im Zielfenster negiert, sind die Areas trotzdem weg.
//  • BILD: Quetzahuitl, Receiver of Sacrifices stürzt von oben ins Bild, rammt das Ziel und steigt wieder auf (`play_zone_animation` `god_strike`, app-fx-27.jsx); beim Aufprall der große
//    Pixelart-Einschlag `udp_impact` mit schwerem Bildschirmwackeln, dann erst der Schaden.
// ═══════════════════════════════════════════

const CARD_NAME = 'Attack of a God';
const PRO_AREA = 200;

const STURZ_BIS_EINSCHLAG_MS = 400;   // Der Sturz braucht ~400 ms (app-fx-27.jsx `PP_FX27_GOTT_STURZ`); Brett-Animationen stehen ~100 ms nach dem Ereignis, also kommt der Einschlag zeitgleich mit dem Kopf
const EINSCHLAG_BIS_SCHADEN_MS = 250;
const AUFSTIEG_MS = 550;              // Er steigt wieder auf, bevor die nächste Abfrage/Animation kommt

/** Quetzahuitl stürzt aufs Ziel; liefert, sobald der Einschlag gezeigt wurde (danach folgt der Schaden). */
async function sturz(engine, target) {
  const zoneSlot = target.type === 'hero' ? -1 : target.slotIdx;
  engine._broadcastEvent('play_zone_animation', { type: 'god_strike', owner: target.owner, heroIdx: target.heroIdx, zoneSlot, duration: 1400 });
  await engine._delay(STURZ_BIS_EINSCHLAG_MS);
  engine._broadcastEvent('play_zone_animation', { type: 'udp_impact', owner: target.owner, heroIdx: target.heroIdx, zoneSlot, duration: 900 });
  engine._broadcastEvent('play_screen_shake', { intensity: 'heavy' });
  await engine._delay(EINSCHLAG_BIS_SCHADEN_MS);
}

module.exports = {
  neverMultiTarget: true,   // „can never hit more than 1 target" (Text-Wächter `scripts/checks/check-never-multi-target.js`)
  requiresTarget: true,

  spellPlayCondition: (gs, pi, engine) => {
    if (engine) return engine.entfernbareAreas().length > 0;   // nur Gigalopolis („cannot be removed from the board in any way"): 0 Areas, 0 Schaden — wirkungslos
    return (gs.areaZones || []).some(z => Array.isArray(z) && z.length > 0);
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;
      const ps = gs.players[pi];
      const heroOwner = ctx.cardHeroOwner ?? pi;
      const hero = ctx.attachedHero || gs.players[heroOwner]?.heroes?.[heroIdx];
      if (!ps || !hero?.name || hero.hp <= 0) return;
      if (engine.entfernbareAreas().length === 0) { gs._spellCancelled = true; return; }   // „only while there's at least 1 Area in play"

      // 1) alle Areas in die Ablage — gezählt wird, was wirklich weg ist
      const n = await engine.removeAllAreas(-2, CARD_NAME, { sourceOwner: pi });
      if (!(n > 0)) { engine.log('attack_of_a_god_no_areas', { player: ps.username }); return; }
      const damage = PRO_AREA * n;

      // 2) Ziel wählen (Pflicht) und angreifen
      const target = await ctx.promptDamageTarget({
        side: 'any',
        types: ['hero', 'creature'],
        damageType: 'attack',
        baseDamage: damage,
        title: CARD_NAME,
        description: `Choose a target — deal ${PRO_AREA} × ${n} = ${damage} damage to it.`,
        confirmLabel: `⚡ Attack of a God! (${damage})`,
        confirmClass: 'btn-danger',
        cancellable: false,   // pflichtwahl: die Areas sind schon in der Ablage
        condition: (t) => !(t.type === 'hero' && t.owner === heroOwner && t.heroIdx === heroIdx),
      });
      if (!target) return;
      const attackSource = { name: CARD_NAME, owner: pi, heroIdx, controller: pi, heroOwner };
      const finalDmg = await engine._fireAttackDeclare(attackSource, target, damage);

      await sturz(engine, target);
      if (target.type === 'hero') {
        const th = gs.players[target.owner]?.heroes?.[target.heroIdx];
        if (th && th.hp > 0) await engine.actionDealDamage(attackSource, th, finalDmg, 'attack');
      } else {
        const inst = target.cardInstance || engine.kreaturAnBrett(target.owner, target.heroIdx, target.slotIdx);
        if (inst && inst.zone === 'support') await engine.actionDealCreatureDamage(attackSource, inst, finalDmg, 'attack', { sourceOwner: pi, canBeNegated: true });
      }
      await engine._delay(AUFSTIEG_MS);
      engine.log('attack_of_a_god_resolved', { player: ps.username, hero: hero.name, areas: n, target: target.cardName, damage: finalDmg });
      engine.sync();
    },
  },
};
