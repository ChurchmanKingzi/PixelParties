// ═══════════════════════════════════════════
//  CARD EFFECT: "Divine Gift of Nature"
//  Spell (Summoning Magic Lv1, Normal) — PP MSCH
//
//  „You can only activate 1 "Divine Gift" card per game.
//   Place this card openly in front of you. While this card remains in play, the current and max HP of any Creature that is
//   summoned are increased by 50. This counts as an additional Action."
//
//  ── UMSETZUNG ───────────────────────────────────────────────────────────
//   • Platzierung wie „Divine Gift of The Light": offen als Permanent vor den Spieler (`gs._spellPlacedOnBoard`), `inherentAction`
//     (zählt als zusätzliche Aktion), „1 Divine Gift pro Spiel" über `oncePerGame`/`oncePerGameKey: 'divineGift'`.
//   • Wirkung: `onCreatureSummoned` — das Beschwörungsfenster der Engine öffnet für JEDE Kreatur, die aufs Feld kommt (Hand, Effekt, Platzieren,
//     Tokens; Umsetzen und verdeckt Gesetztes nicht — Spielgestalter 15.12.2026: „place" ist Beschwörung), für BEIDE Spieler („any Creature"). Die Kreatur
//     bekommt +50 aktuelle UND maximale HP über `engine.increaseMaxHp` (Kreaturen-Weg: beide steigen um den vollen Betrag; „unaffected by Spells" wird dort geprüft).
//     Keine Rückfrage, kein Limit pro Zug. Mehrere Exemplare gibt es nicht (1 Divine Gift pro Spiel).
//   • Bild: `nature_bloom` (Client `app-fx-130.jsx`, Pixelart): grüne Ranken und rote Blüten wachsen um die Kreatur; die HP steigen im Moment des Aufblühens
//     (`BLUETE_MS`). Klang in `ZONE_ANIM_SFX`.
// ═══════════════════════════════════════════

const CARD_NAME = 'Divine Gift of Nature';
const BONUS = 50;
const ANIM_MS = 1300;     // Länge von `nature_bloom` im Client
const BLUETE_MS = 620;    // Moment des Aufblühens: dann steigen die HP

module.exports = {
  // Negierte Karte: die Engine spielt dieses Bild statt des Effekts (am Wirker).
  spellVisual: { impact: { type: 'nature_bloom' }, impactMs: 260 },

  oncePerGame: true,
  oncePerGameKey: 'divineGift',
  inherentAction: true,
  activeIn: ['hand', 'permanent'],

  // CPU: das Permanent trägt ihren Wert in künftigen Zügen (Bewertung sieht nur die fehlende Handkarte) — wie bei Balance: immer ausspielen.
  cpuMeta: {
    alwaysCommit: true,
    /** Wert des liegenden Permanents: +50 HP je eigene Kreatur auf dem Brett (grob 0,2 Punkte je HP), abzüglich der des Gegners. */
    cpuInstBonus(engine, inst, ownerIdx) {
      try {
        if (!inst || inst.zone !== 'permanent') return 0;
        let eigene = 0;
        for (const c of (engine.cardInstances || [])) {
          if (c.zone !== 'support' || c.faceDown || !c.counters?.currentHp) continue;
          if ((c.controller ?? c.owner) === ownerIdx) eigene++;
        }
        return 8 + 3 * eigene;
      } catch { return 0; }
    },
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];

      if (!ps.permanents) ps.permanents = [];
      const permId = 'perm-' + Date.now() + '-' + Math.random();
      ps.permanents.push({ name: CARD_NAME, id: permId });

      engine.aufloesendeKarteVonDerHand(pi, CARD_NAME);
      const inst = engine._trackCard(CARD_NAME, pi, 'permanent', -1, -1);
      if (Number.isInteger(ctx.card?.originalOwner)) inst.originalOwner = ctx.card.originalOwner;   // gestohlen: bleibt Karte ihres Besitzers
      inst.counters.permId = permId;

      // Der Spell-Handler soll die Karte nicht in die Ablage legen.
      gs._spellPlacedOnBoard = true;

      engine.log('permanent_placed', { card: CARD_NAME, player: ps.username });
      engine.sync();
      await engine._delay(200);
      engine._broadcastEvent('play_permanent_animation', { owner: pi, permId, type: 'holy_revival' });
    },

    /** „While this card remains in play, the current and max HP of any Creature that is summoned are increased by 50." */
    onCreatureSummoned: async (ctx) => {
      if (ctx.card?.zone !== 'permanent') return;   // nur das liegende Permanent, nicht die Handkopie
      const engine = ctx._engine;
      const kreatur = ctx.creature;
      if (!kreatur || kreatur.zone !== 'support' || kreatur.faceDown) return;

      engine._broadcastEvent('play_zone_animation', {
        type: 'nature_bloom', owner: kreatur.owner, heroIdx: kreatur.heroIdx, zoneSlot: kreatur.zoneSlot, duration: ANIM_MS,
      });
      await engine._delay(BLUETE_MS);
      if (kreatur.zone !== 'support') return;       // während der Animation vom Brett gegangen
      const plus = engine.increaseMaxHp(kreatur, BONUS, { source: CARD_NAME, sourceOwner: ctx.cardOwner });
      if (plus > 0) {
        engine.log('divine_gift_of_nature', {
          player: engine.gs.players[ctx.cardOwner]?.username, creature: kreatur.name, amount: plus,
        });
      }
      engine.sync();
      await engine._delay(Math.max(0, ANIM_MS - BLUETE_MS - 300));
    },
  },
};
