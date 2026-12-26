// ═══════════════════════════════════════════
//  CARD EFFECT: "Trial of Knowledge"
//  Spell (Magic Arts Lv1, Normal, Trials)
//
//  "You cannot play other Attacks or Spells the turn you play this
//   card. For the rest of the game, the levels of all \"Trial of\"
//   Spells you play become 0 and cannot be increased by other
//   effects. You can only play 1 \"Trial of Knowledge\" per game."
//
//  Das ist die einzige der fuenf Pruefungen mit einer DAUERWIRKUNG.
//  Nach ihr braucht keine weitere Pruefung mehr eine Schulstufe —
//  der ganze Archetyp wird auf einen Schlag ohne Ability spielbar.
//
//  ── Wie eine abgelegte Karte weiterwirkt ──
//  ★ 18.8., nach Als Befund „tut aktuell scheinbar gar nichts?":
//  Fuer einen SPELL geht das Muster von `ladder-to-the-sky.js` NICHT.
//  Ladder ist ein Artifact und darf seine eigene Instanz in den
//  Discard umzonen; ein Spell dagegen wird nach der Aufloesung ueber
//  seine id abgeraeumt (`_untrackCard`, server.js ~7156) — egal, in
//  welcher Zone die Instanz gerade steht. Das Umzonen war damit
//  wirkungslos, und die ganze Dauerwirkung existierte nie.
//  Eine Marker-Instanz im Discard (bis Dezember 2026) war auch nicht
//  richtig: holte ein Effekt die Karte von dort zurueck (Relic in the
//  Sky), ging der Marker mit und die Wirkung endete. „For the rest of
//  the game" haengt am SPIELER: `ps._spielweiteSenkungen` merkt den
//  Kartennamen, `_applyCardLevelReductions` fragt dafuer
//  `spielweiteSenkung` — egal, wo die Karte danach liegt.
//
//  ── Warum die Reduktion 99 zurueckgibt und nicht die Kartenstufe ──
//  Die Engine rechnet `max(0, Stufe − Summe der Reduktionen)`, und die
//  ERHOEHUNGEN laufen VORHER: Mana Absorbing Crystal legt in
//  `effectiveCardLevel` Schritt (3) noch +1 drauf. Gaebe ich die
//  gedruckte Stufe zurueck, bliebe unter dem Kristall eine 1 stehen —
//  „cannot be increased by other effects" waere gebrochen. Ein Betrag
//  ueber jeder erreichbaren Stufe schneidet das sauber auf 0 ab. Genau
//  das trennt diese Karte von einem gewoehnlichen Stufenrabatt.
//
//  ── Reichweite ──
//  • Nur SPELLS: der Text sagt „Trial of\" Spells". `The Final Trial`
//    ist ein Attack UND traegt den Namensteil nicht — doppelt aussen
//    vor, korrekt.
//  • Nur die EIGENE Seite: `reduceCardLevel` wird ohne
//    `globalReduceCardLevel` nur fuer Instanzen des auswertenden
//    Spielers gesammelt. Das deckt „Spells YOU play" genau ab.
//  • Auf der HAND oder gemillt wirkt die Karte nicht — erst das Spielen
//    (`onPlay`) setzt den Merker; negiert setzt sie ihn nie.
// ═══════════════════════════════════════════

const { anyName } = require('./_alias-name');   // Shroomasaur: Zusatzname zählt für Namensfamilien
const { hasCardType } = require('./_hooks');
const {
  TRIAL_KEYS, isTrialOfName, trialTurnIsClean, stampTrialLock,
} = require('./_trials-shared');

const CARD_NAME = 'Trial of Knowledge';
// Ueber jeder im Spiel erreichbaren Kartenstufe — siehe Kopf.
const ABSOLUTE_ZERO = 99;

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'knowledge_sparkle' }, impactMs: 260,
  },

  oncePerGame: true,
  oncePerGameKey: TRIAL_KEYS[CARD_NAME],
  // Auch eine negierte/fizzelnde Prüfung ist abgelegt (Spielgestalter 22.12.2026): der Riegel „keine weiteren Attacks/Spells" gilt, und sie zählt für The Final Trial.
  onFizzledPlay: ({ gs, pi }) => { stampTrialLock(gs, pi); },

  // `onPlay` laeuft, waehrend die Karte noch auf der HAND liegt — ohne
  // `hand` in dieser Liste kaeme der Hook gar nicht an (18.8.).
  activeIn: ['hand'],

  spellPlayCondition(gs, pi, engine) {
    return trialTurnIsClean(gs, pi, CARD_NAME, engine);
  },

  /**
   * Spielweite Stufen-Absenkung (Engine: `_applyCardLevelReductions`) fuer
   * den Spieler, der die Karte gespielt hat: „Trial of"-Spells auf 0.
   */
  spielweiteSenkung(cardData) {
    if (!cardData || !anyName(cardData, (n) => isTrialOfName(n))) return 0;
    return hasCardType(cardData, 'Spell') ? ABSOLUTE_ZERO : 0;
  },
  /** „… and cannot be increased by other effects": Shamanic Curse und Celia haben gegen diese Karten nichts zu tun (`_level-bump-shared.stufeUnerhoehbar`). */
  stufeUnerhoehbar(cardData) { return module.exports.spielweiteSenkung(cardData) > 0; },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = ctx.gameState;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      if (!ps) { gs._spellCancelled = true; return; }

      stampTrialLock(gs, pi);

      // ★ ALS VORGABE 18.8.: „Blaue Herzchen und Particles auf allen
      // 'Trial of'-Karten auf der Hand."
      // Je betroffener Handkarte eine Ausloesung, damit die Wirkung
      // sichtbar an DEN Karten haengt, die sie trifft — und nicht als
      // ein Blitz in der Mitte. `handIdx` sagt dem Client, welche
      // Handkarte gemeint ist.
      // Die Dauerwirkung: am Spieler gemerkt (s. Kopf).
      ps._spielweiteSenkungen = [...new Set([...(ps._spielweiteSenkungen || []), CARD_NAME])];

      // ★ Die Partikel haengen an den betroffenen HANDKARTEN — aber
      // ueber ihren NAMEN, nicht ueber den Index: Knowledge verlaesst
      // in diesem Moment selbst die Hand, alle Indizes rutschen, und
      // eine Animation traefe die falsche Karte. Der Client sucht den
      // Slot ueber `data-card-name`.
      const cardDB = engine._getCardDB();
      const namenAufDerHand = new Set();
      for (const n of (ps.hand || [])) {
        const cd = cardDB[n];
        if (!cd || !anyName(cd, (n) => isTrialOfName(n)) || !hasCardType(cd, 'Spell')) continue;
        if (cd.name === CARD_NAME) continue;   // sie selbst geht ja gerade weg
        namenAufDerHand.add(cd.name);
      }
      for (const n of namenAufDerHand) {
        engine._broadcastEvent('play_zone_animation', {
          type: 'knowledge_sparkle', owner: pi, heroIdx: -1, zoneSlot: -1,
          handCardName: n,
        });
      }
      // Liegt gerade keine Pruefung auf der Hand, bleibt ein Hinweis an
      // der Hand selbst — die Dauerwirkung gilt ja trotzdem.
      if (namenAufDerHand.size === 0) {
        engine._broadcastEvent('play_zone_animation', {
          type: 'knowledge_sparkle', owner: pi, heroIdx: -1, zoneSlot: -1,
          zoneType: 'hand',
        });
      }

      engine.log('trial_of_knowledge', {
        player: ps.username,
      });
      engine.sync();
    },
  },
};
