// ═══════════════════════════════════════════
//  CARD EFFECT: "George, the Mad Tyrant King"
//  Hero — 400 HP / 60 ATK (Cannibalism + Diplomacy)
//
//  „This Hero's Diplomacy has its Cost halved (rounded up), and
//   Creatures affected by this Hero's Diplomacy don't have their effects
//   negated. If your opponent controls no Creatures at the end of their
//   turn, gain 10 Gold."
//
//  ── Teil 1+2: Diplomacy (Vertrag, kein eigener Hook) ────────────────
//  `diplomacy.js` fragt das Skript des Wirtshelden nach
//  `diplomacyModifiers` (siehe dort). George liefert beides:
//    • kostenHalbiert → 20/10/5 Gold werden 10/5/3 (aufgerundet)
//    • keineNegation  → die uebernommene Creature behaelt ihre Effekte
//  Die Regeln gelten NUR fuer die Diplomacy DIESES Helden; eine
//  zweite Diplomacy an einem anderen Helden bleibt unveraendert.
//  Sie ruhen, solange George gefroren/betaeubt/negiert ist.
//
//  ── Teil 3: Zugende des Gegners (Hook `onTurnEnd`) ──────────────────
//  Nur am Ende des GEGNERZUGES (`gs.activePlayer !== Kontrolleur`).
//  „Controls no Creatures" = keine einzige Creature unter der Kontrolle
//  des Gegners, egal bei welchem Helden (eine uebernommene zaehlt fuer
//  den NEUEN Kontrolleur; `controlsAnyCreature` der Dragonegg-Familie).
//  Gold laeuft ueber `actionGainGold` (Gold-Sperre, Monkees, Gold Trap).
//  Mehrere Georges loesen einzeln aus (je Held-Effekt 10 Gold).
// ═══════════════════════════════════════════

const { controlsAnyCreature } = require('./_dragonegg-shared');

const CARD_NAME = 'George, the Mad Tyrant King';
const GOLD_GAIN = 10;

module.exports = {
  activeIn: ['hero'],

  // Vertrag fuer diplomacy.js (s. Kopf).
  diplomacyModifiers: { kostenHalbiert: true, keineNegation: true, koenig: true },   // koenig: nur Optik (goldene Tauben/Siegel mit Krone, app-fx-75)

  hooks: {
    onTurnEnd: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardController ?? ctx.cardOwner;
      const oi = engine.gegnerAmZug(pi);
      if (oi == null) return;                           // nur am Ende des GEGNERZUGES
      const feld = ctx.cardHeroOwner ?? ctx.cardOwner;
      const hi = ctx.cardHeroIdx;
      const hero = gs.players[feld]?.heroes?.[hi];
      if (!hero?.name || hero.hp <= 0) return;
      if (engine._isHeroEffectSilenced(feld, hi)) return;

      if (controlsAnyCreature(engine, oi)) return;      // Gegner hat Creatures → nichts

      await engine.showTriggeredEffect(CARD_NAME, { playerIdx: pi, source: `george:${gs.turn}:${hi}` });
      await engine.actionGainGold(pi, GOLD_GAIN, { source: CARD_NAME });
      engine.log('george_gold', { player: gs.players[pi]?.username, amount: GOLD_GAIN });
      engine.sync();
    },
  },
};
