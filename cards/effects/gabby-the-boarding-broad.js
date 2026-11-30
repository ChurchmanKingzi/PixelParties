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
//  • Auch der TÖDLICHE Treffer zieht (Al, 30.11.2026): `afterDamage` läuft
//    vor dem KO-Ablauf, der Held heißt da noch Boarding Broad — nur der
//    Totenfilter der Engine hielt den Hook zurück. `bypassDeadHeroFilter`
//    öffnet ihn; erst danach ersetzt ggf. „Gabby, the Pirate Zombie" die
//    Niederlage. Ein schon abgewickelter Tod (`_koProcessed`) zieht nicht.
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
  // Der tödliche Treffer zählt mit (siehe oben) — `afterDamage` ist der einzige Hook.
  bypassDeadHeroFilter: true,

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
      if (ziel._koProcessed) return;                              // Tod schon abgewickelt

      // Gezogen wird vom Spieler, der Gabby gerade KONTROLLIERT (auch im
      // Augenblick ihres Falls — deshalb über die Brettseite, nicht über
      // die Liste der lebenden Helden).
      const seite = engine._findHeroOwner(ziel);
      const zieher = seite >= 0 ? engine.heroSideOf(seite, ziel) : -1;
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
