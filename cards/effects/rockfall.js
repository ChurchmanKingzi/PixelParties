// ═══════════════════════════════════════════
//  CARD EFFECT: "Rockfall"
//  Spell (Destruction Magic Lv2, Normal)
//
//  Choose a target and deal 200 damage to it.
//  This damage cannot be reduced or negated.
//
//  True-damage routed through the generic
//  engine.actionDealTrueDamage helper (also used
//  by Acid Vial) — bypasses Cloudy, Shielded,
//  Gate Shield, Guardian, buff multipliers, etc.
//  while still setting the `_damagedOnTurn`
//  tracking flag that Medusa's Curse reads.
//
//  Animation: giant boulder falls from above
//  and crashes on the target (boulder_fall).
// ═══════════════════════════════════════════

const CARD_NAME = 'Rockfall';
const DAMAGE    = 200;

// Felssturz-Bilder (`boulder_fall`, Klang am Client). Auch der Weg der Engine bei einer NEGATION der Karte (`spellVisual`, CARD_API v1182):
// ohne sie spielte die Engine dann das allgemeine Destruction-Geschoss statt des Felsens.
async function felsBilder(engine, ziele) {
  for (const t of ziele || []) {
    if (!t) continue;
    engine._broadcastEvent('boulder_fall', { owner: t.owner, heroIdx: t.heroIdx, zoneSlot: t.type === 'hero' ? -1 : (t.slotIdx ?? -1) });
  }
  await engine._delay(550); // Let the boulder reach the target before damage numbers
}

module.exports = {
  spellVisual: async (engine, info) => { await felsBilder(engine, info.targets); },

  // ★ Als Ruling (Al 26.10., Flame Avalanche: „Wenn du andere Schadenskarten unspielbar machst, müssen das Vial und Rockfall auch sein!"): die Karte richtet NUR Schaden an Zielen an —
  // unter der Schadenssperre (`ps.damageLocked`) unspielbar (Karte bleibt auf der Hand, keine Aktion/Kosten; Sperr-Stutzen `engine._cardBlockedBySearchLock`).
  blockedByDamageLock: true,
  // Kartentext: „This damage cannot be reduced or negated" (True Damage). Nur Metadatum fuer die Hand-Reaktionsfenster der Engine: Schutz-/Negationskarten werden TROTZDEM angeboten
  // (Spielgestalter-Entscheidung 16.11.2026: nutzlose Aktivierungen sind erlaubt) — die Frage traegt dann den Hinweis „This damage cannot be reduced or negated." (`_nutzlosHinweis`).
  damageCannotBeReducedOrNegated: true,
  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  hooks: {
    onPlay: async (ctx) => {
      const engine  = ctx._engine;
      const gs      = engine.gs;
      const pi      = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;
      const ps      = gs.players[pi];
      const hero    = ctx.attachedHero || ps?.heroes?.[heroIdx];   // v1364: geliehener Held (Love Shot, Charme) — physische Seite
      if (!hero?.name || engine.wirkerBesiegt(hero)) return;

      const target = await ctx.promptDamageTarget({
        side: 'any',
        types: ['hero', 'creature'],
        damageType: 'destruction_spell',
        baseDamage: DAMAGE,
        title: CARD_NAME,
        description: `Deal ${DAMAGE} damage to any target. Cannot be reduced or negated.`,
        confirmLabel: `🪨 Rockfall! (${DAMAGE})`,
        confirmClass: 'btn-danger',
        cancellable: true,
      });
      if (!target) return;

      const tgtOwner   = target.owner;
      const tgtHeroIdx = target.heroIdx;

      // Boulder falls and crashes on the target
      await felsBilder(engine, [target]);

      if (target.type === 'hero') {
        const tgtHero = gs.players[tgtOwner]?.heroes?.[tgtHeroIdx];
        if (tgtHero && tgtHero.hp > 0) {
          await ctx.dealTrueDamage(tgtHero, DAMAGE, 'destruction_spell');
        }
      } else if (target.cardInstance) {
        await ctx.dealTrueDamage(target.cardInstance, DAMAGE, 'destruction_spell');
      }

      engine.log('rockfall', { player: ps.username, target: target.cardName, damage: DAMAGE });
      engine.sync();
    },
  },
};
