// ═══════════════════════════════════════════
//  CARD EFFECT: "Finders Keepers"
//  Spell (Normal, Magic Arts Lv1) — PP MSTR
//
//  „Draw 3/4/5 cards from your opponent's deck. You may then immediately use an Attack or Spell or summon a Creature from among those cards with the user, if possible."
//
//  ── ANZAHL „3/4/5" ──────────────────────────────────────────────────────
//  Magic-Arts-Level des Nutzers (`effectiveSchoolLevelForCaster`, zählt Ability-Stapel in Support Zonen mit), geklemmt über `scaledByLevel`: Lv 0/1 → 3, Lv 2 → 4, Lv 3+ → 5.
//
//  ── ZIEHEN (Vorbild Cell Escape) ───────────────────────────────────────
//  „Draw" ist ZIEHEN, nicht „add": `zieheAusGegnerDeck` (`_opponent-deck-shared.js`) nimmt die obersten Karten nacheinander auf die eigene Hand (Herkunft bleibt beim Gegner) und läuft durch dieselben Fenster
//  wie jedes Ziehen: Hand-/Zieh-Sperre, Tuscan Artist (genau 3 — Ruling 16.8.), Intrude, Cybug Centipede, `onDraw` (Melissa …), `onCardTakenFromOpponent` (Lilly). Weniger Karten im Deck: so viele,
//  wie da sind. Leeres Gegnerdeck: nicht spielbar (kein Verbrauch ohne Wirkung).
//
//  ── „YOU MAY THEN IMMEDIATELY USE … FROM AMONG THOSE CARDS WITH THE USER, IF POSSIBLE" ──
//  Der NUTZER (der Held, der den Zauber wirkt) bekommt eine sofortige ZUSATZAKTION (`engine.performImmediateAction`, Standardbaustein: Banner, Held-gesperrte Auswahl, Auto-Skip bei
//  „nichts möglich" = „if possible", abbrechbar = „may"; der Zug verbraucht die Hauptaktion nicht — wie bei jedem „immediately use … with the user"). Angeboten werden NUR Attacks, Spells und Creatures, die
//  der Nutzer wirklich einsetzen/beschwören darf (Stufe, Schule, Wisdom, Sperren) UND deren NAME unter den gerade gezogenen Karten ist (`cardNameFilter`; ein Namensfilter gilt bewusst für
//  Karten, nicht für Heldeneffekte/Abilities: kein Brett-Effekt wird bezahlt). Hinweis: liegt schon eine gleichnamige Karte auf der Hand, ist sie vom Namen her nicht von der gezogenen zu unterscheiden.
//  Der Zauber verlässt die Hand JETZT in die Ablage (Bauform Cell Escape), damit er sich nicht selbst anbietet und die Handplätze der gezogenen Karten stabil bleiben.
//
//  Sperren wie bei Cell Escape: Hand-/Zieh-Sperre, Erste-Runden-Immunität des Gegners (Nicht-Schadens-Effekt; spielbar, verpufft), Boris (`stealsOpponentCards`).
//  Bild: `play_zone_animation` `finders_keepers` auf dem GEGNER-Deck (Vergrößerungsglas, Funkeln je Karte; app-board.jsx), Klänge in `ZONE_ANIM_SFX`.
// ═══════════════════════════════════════════

const CARD_NAME = 'Finders Keepers';
const SCHULE = 'Magic Arts';
const ANZAHL = [3, 4, 5];
const VORLAUF_MS = 520;     // das Vergrößerungsglas gleitet über das Deck, bevor die erste Karte fliegt
const ANIM_MS = 1500;       // Länge von `finders_keepers` im Client (ENDE)

const { zieheAusGegnerDeck } = require('./_opponent-deck-shared');
const { drawWouldBeBlocked } = require('./_draw-block-shared');
const { opponentOfGs } = require('./_opp');
const { scaledByLevel } = require('./_hooks');

/** „3/4/5": Magic-Arts-Level des Nutzers, geklemmt. */
function anzahlFuer(engine, pi, heroIdx) {
  let lvl = 0;
  try { lvl = engine.effectiveSchoolLevelForCaster(SCHULE, pi, heroIdx) || 0; } catch { lvl = 0; }
  return scaledByLevel(lvl, ANZAHL);
}

module.exports = {
  // Einziger Nutzen = Karten ziehen: unter Hand-/Zieh-Sperre nicht spielbar; Nicht-Schadens-Effekt gegen die Erste-Runden-Immunität; Boris.
  blockedByHandLock: true,
  blockedByDrawLock: true,
  ziehtGegnerDeck: true,   // Jennys Zieh-Sperre meint nur das eigene Deck (`engine.ziehSperreTrifft`)
  blockedByFirstTurnProtection: true,
  stealsOpponentCards: true,

  cpuMeta: { scalesWithSchool: SCHULE },

  /** Ohne Karte im Gegnerdeck gäbe es keine Wirkung — nicht spielbar, die Karte bleibt auf der Hand. */
  spellPlayCondition(gs, pi) {
    return (gs.players[opponentOfGs(gs, pi)]?.mainDeck || []).length > 0;
  },

  /** Tuscan Artist (Ruling 16.8.): der Ziehvorgang hat genau 3/4/5 Karten — wird genau diese Zahl gesperrt, läuft der ganze Zauber ins Leere. */
  canPlayWithHero(gs, pi, heroIdx, cardData, engine) {
    if (!engine) return true;
    return !drawWouldBeBlocked(engine, pi, anzahlFuer(engine, pi, heroIdx));
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const oi = engine.opponentOf(pi);
      const ps = gs.players[pi];
      if (!ps || !gs.players[oi]) return;
      const heroIdx = ctx.cardHeroIdx;
      const n = anzahlFuer(engine, pi, heroIdx);

      // Der Zauber verlässt die Hand JETZT in die Ablage (sonst bietet er sich selbst an und die Landeplätze der gezogenen Karten springen).
      const weg = await engine.aufloesenderSpellInDieAblage(pi, CARD_NAME);
      if (weg) await engine._delay(150);

      engine._broadcastEvent('play_zone_animation', {
        type: 'finders_keepers', zoneType: 'board', owner: oi, heroIdx: -1, zoneSlot: -1, duration: ANIM_MS, count: n,
        targets: [{ owner: oi, deck: true }], originOwner: oi, originDeck: true,
      });
      await engine._delay(VORLAUF_MS);
      const gezogen = await zieheAusGegnerDeck(engine, pi, n, { source: CARD_NAME });
      engine.log('finders_keepers', { player: ps.username, opponent: gs.players[oi].username, drawn: gezogen.length, cards: n });
      engine.sync();
      if (!gezogen.length) return;

      // „You may then immediately use an Attack or Spell or summon a Creature from among those cards with the user, if possible."
      const namen = new Set(gezogen);
      const seite = ctx.cardHeroOwner ?? pi;
      await engine.performImmediateAction(pi, heroIdx, {
        title: CARD_NAME,
        description: `You may immediately use an Attack or Spell or summon a Creature from among the ${gezogen.length} drawn card${gezogen.length === 1 ? '' : 's'} with the user!`,
        allowedCardTypes: ['Attack', 'Spell', 'Creature'],
        cardNameFilter: (name) => namen.has(name),
        ...(seite !== pi ? { heroOwner: seite } : {}),
      });
      engine.sync();
    },
  },
};
