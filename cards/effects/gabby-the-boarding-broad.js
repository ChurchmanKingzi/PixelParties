// ═══════════════════════════════════════════
//  CARD EFFECT: "Gabby, the Boarding Broad"
//  Hero · 400 HP · 80 ATK · PP MSAZ
//  Starting Abilities: Charme, Thieving
//
//  „Up to 5 times per turn, when this Hero takes 30 or more damage,
//   draw 1 card."
//
//  ── UMSETZUNG ─────────────────────────────────────────────────────
//  • Hook `afterDamage` wie Monsieur Pete: Ziel ist DIESER Held (auch
//    der Träger eines gewonnenen Effekts, `hatEffekt`), gezählt wird der
//    tatsächlich genommene Schaden (`realDealt`). Verhinderter oder auf
//    unter 30 gesenkter Schaden löst nicht aus. Die Quelle ist egal —
//    auch eigener Schaden und Status-Ticks zählen („takes … damage").
//  • Pflicht, kein „may": ziehen ohne Rückfrage. Leeres Deck oder
//    Zieh-Sperre: kein Auftritt, keine Ladung verbraucht.
//  • „Up to 5 times per turn" = gemeinsamer Rundenzähler (`_charges`,
//    Regel 16.8.: frische 5 in jedem Spielerzug), Abzeichen am Porträt
//    über `chargesPerTurn`/`chargeKey`. Träger ist der Held (wie Alex).
//  • Ein tödlicher Treffer zieht nicht: die Engine meldet `afterDamage`
//    gefallenen Helden nicht, und ersetzt „Gabby, the Pirate Zombie" die
//    Niederlage, trägt der Held beim Melden schon den Zombie-Namen.
//
//  Gegenstück: „Gabby, the Pirate Zombie" (eigene Datei) ersetzt ihre
//  Niederlage aus der Hand.
// ═══════════════════════════════════════════

const { usesLeft, spendUse } = require('./_charges');
const { hatEffekt } = require('./_gained-effects-shared');

const CARD_NAME = 'Gabby, the Boarding Broad';
const MAX_PRO_ZUG = 5;
const MIN_SCHADEN = 30;
const USE_KEY = 'GabbyBoardingDraw';

module.exports = {
  activeIn: ['hero'],

  // „Up to 5 times per turn" — Abzeichen am Heldenporträt.
  chargesPerTurn: MAX_PRO_ZUG,
  chargeKey: USE_KEY,

  hooks: {
    afterDamage: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const ziel = ctx.target;
      if (!ziel || ziel.hp === undefined) return;                 // nur Helden
      if (!hatEffekt(ziel, CARD_NAME)) return;                    // „this Hero"
      if (ctx.attachedHero && ctx.attachedHero !== ziel) return;
      if (!((ctx.realDealt ?? ctx.amount) >= MIN_SCHADEN)) return;

      // Gezogen wird vom Spieler, der Gabby gerade KONTROLLIERT.
      const zieher = (gs.players || []).findIndex((_, p) =>
        engine.heroesControlledBy(p).some(e => e.hero === ziel));
      const ps = gs.players[zieher];
      if (!ps) return;
      if (ps.handLocked || ps.drawLocked) return;
      if ((ps.mainDeck || []).length === 0) return;                // nichts zu ziehen: kein Auftritt

      const zaehler = { key: USE_KEY, max: MAX_PRO_ZUG };
      if (usesLeft(ziel, gs, zaehler) <= 0) return;
      if (!spendUse(ziel, gs, zaehler)) return;

      await engine.showTriggeredEffect(CARD_NAME, { playerIdx: zieher });
      engine.sync();
      await engine._delay(180);
      await engine.actionDrawCardsAnimated(zieher, 1, { source: CARD_NAME });
      engine.log('gabby_boarding_draw', {
        player: ps.username, damage: ctx.realDealt ?? ctx.amount,
        left: usesLeft(ziel, gs, zaehler),
      });
      engine.sync();
    },
  },
};
