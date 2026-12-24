// ═══════════════════════════════════════════
//  CARD EFFECT: "Iterative Testing"
//  Spell (Normal, Lv 0)
//
//  "Choose a card from your hand and send up to 2 cards with the same
//   name from your deck to the discard pile. If the user has at least
//   Magic Arts 2, this counts as an additional Action. You can only
//   play 1 \"Iterative Testing\" per turn."
//
//  ── Der zweite Motor des Archetyps ──
//  Mysterious Core befördert Artefakte in die Ablage, dieser Zauber
//  jede beliebige Karte — aber nur solche, von denen man schon eine
//  auf der Hand hat. Das ist die Bremse: man entsorgt gezielt Kopien
//  dessen, was man ohnehin spielen will, und macht damit genau die
//  Karte stärker, die man in der Hand hält.
//
//  ── Drei Klauseln, drei Umsetzungen ──
//  ① „a card from your hand" — die Handkarte wird nur ALS VORLAGE
//    gewählt und bleibt liegen. Sie wird nicht abgeworfen; der Text
//    sagt „choose", nicht „discard".
//  ② „up to 2 … from your deck" — der Spieler wählt 1 oder 2 (Al,
//    Welle 9, Q17; nur eine Kopie im Deck: ohne Rückfrage 1). Liegt keine im Deck,
//    fizzelt die Wahl; deshalb stehen solche Handkarten gar nicht erst
//    zur Auswahl.
//  ③ „If the user has at least Magic Arts 2, this counts as an
//    additional Action" — `inherentAction` als FUNKTION, je Held
//    ausgewertet. Genau dafür ist der Vertrag da (CARD_API): der Held,
//    der den Zauber wirkt, entscheidet, ob es eine Aktion kostet.
//
//  „You can only play 1 per turn" ist die harte Rundensperre über
//  `claimHOPT` — anders als das weiche „You may once per turn" der
//  Kreatureffekte gilt sie je SPIELER, nicht je Instanz.
// ═══════════════════════════════════════════

const { schickeVonDeckInAblage, waehleAusNamen, waehleAnzahl, cpuAnzahlHoechstzahl } = require('./_future-tech-shared');

// v875: Namensvergleiche ueber den BASISNAMEN — „[B]"/„[W]" sind
// Kosmetik (siehe CARD_API, „Namen vergleichen").
const { baseCardName } = require('./_hooks');
const { deckAusgangGesperrt } = require('./_pfad-shared');
const CARD_NAME = 'Iterative Testing';
const MAX_SENDS = 2;
const MA_SCHWELLE = 2;

/**
 * Die Hand OHNE die Iterative Testing, die gerade gespielt wird (Konvention v1405: die auflösende Karte bleibt zwar bis zum Schluss in `ps.hand`
 * liegen, ist aber keine „card from your hand" mehr — sonst bietet sich der Zauber selbst als Vorlage an und ist allein auf der Hand „spielbar").
 * Beim Auflösen kennt die Engine die Karte (`_resolvingCard`); in der Spielbarkeitsprüfung (Hand-Ausgrauen) nimmt man eine Kopie heraus.
 */
function handOhneSelbst(engine, ps) {
  const hand = ps?.hand || [];
  if (ps?._resolvingCard?.name === CARD_NAME) return engine?._handOhneAufloesendeKarte ? engine._handOhneAufloesendeKarte(ps) : hand.slice();
  const i = hand.indexOf(CARD_NAME);
  return i < 0 ? hand.slice() : hand.filter((_, k) => k !== i);
}

/** Handkarten, von denen mindestens eine Kopie im Deck liegt. */
function brauchbareHandkarten(gs, pi, engine) {
  const ps = gs.players[pi];
  if (!ps || deckAusgangGesperrt(engine, pi)) return [];   // Knight of Kings [B]: nichts verlässt das Deck → grau
  const imDeck = new Set(ps.mainDeck || []);
  return [...new Set(handOhneSelbst(engine, ps))].filter(n => imDeck.has(n)
    || (ps.mainDeck || []).some(k => baseCardName(k) === baseCardName(n)));
}

/** Magic-Arts-Stufe des wirkenden Helden. */
function magicArts(gs, pi, heroIdx, engine) {
  return engine ? engine.heroSchoolLevel('Magic Arts', engine.heldSeiteFuer(pi, heroIdx), heroIdx) : 0;   // Brettseite des Wirkers (übernommener Hero); harte Negierung -> Stufe 0
}

module.exports = {
  // ★ FIZZELT die Karte (Wirker beim Auflösen handlungsunfähig, v1328) oder wird sie NEGIERT (Kette), war sie GESPIELT → Stempel (Engine: `_noteFizzledPlay`;
  // Spielgestalter-Entscheidung 16.11.2026: ein Einmal-Limit ist mit dem Beginn der Aktivierung verbraucht).
  onFizzledPlay: ({ engine, gs, pi }) => { engine.claimHOPT('iterative-testing', pi); },

  // CPU: bei „up to 2“ die Höchstzahl (Q17).
  cpuResponse: (engine, promptType, promptData) => cpuAnzahlHoechstzahl(promptData),

  // Ohne Handkarte mit Deck-Kopie bewirkt der Zauber nichts.
  spellPlayCondition(gs, pi, engine) {
    if (gs.hoptUsed?.[`iterative-testing:${pi}`] === gs.turn) return false;   // „only 1 per turn": gar nicht erst spielbar (sonst antwortet der Gegner auf nichts)
    return brauchbareHandkarten(gs, pi, engine).length > 0;
  },

  // ③ Zusatzaktion ab Magic Arts 2 — je Held ausgewertet.
  inherentAction: (gs, pi, heroIdx, engine) => magicArts(gs, pi, heroIdx, engine) >= MA_SCHWELLE,

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      if (!ps) return;

      // Harte Rundensperre. VOR der Auswahl geprüft, aber erst nach
      // der Zusage beansprucht — ein Abbruch soll den Zug nicht
      // verbrennen.
      if (gs.hoptUsed?.[`iterative-testing:${pi}`] === gs.turn) {
        gs._spellCancelled = true;
        return;
      }

      const kandidaten = brauchbareHandkarten(gs, pi, engine);
      if (kandidaten.length === 0) { gs._spellCancelled = true; return; }

      const name = await waehleAusNamen(engine, pi, kandidaten, {
        source: 'hand',
        title: CARD_NAME,
        description: `Pick a card in your hand — up to ${MAX_SENDS} copies go from your deck to the discard pile.`,
        cancellable: true,
      });
      if (!name) { gs._spellCancelled = true; return; }

      // `claimHOPT` haengt den Spielerindex SELBST an — der Schluessel
      // darf ihn also nicht schon enthalten, sonst entsteht
      // `iterative-testing:0:0` und die Vorpruefung oben greift nie.
      engine.claimHOPT('iterative-testing', pi);

      // ② „up to 2“: der Spieler wählt 1 oder 2 (Al, Welle 9, Q17); gibt es nur
      // eine Kopie im Deck, ohne Rückfrage 1. CPU: die Höchstzahl.
      const vorhanden = (ps.mainDeck || []).filter(k => baseCardName(k) === baseCardName(name)).length;
      const wieViele = await waehleAnzahl(engine, pi, Math.min(MAX_SENDS, vorhanden), {
        title: CARD_NAME, showCard: name,
        description: `How many copies of ${name} go from your deck to the discard pile?`,
      });
      const bewegt = await schickeVonDeckInAblage(engine, pi, Array(wieViele).fill(name), CARD_NAME);

      engine.log('iterative_testing', {
        player: ps.username, card: name, count: bewegt.length,
      });
      engine.sync();
    },
  },
};
