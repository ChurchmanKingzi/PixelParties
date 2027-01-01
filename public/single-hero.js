// ════════════════════════════════════════════════════════════════
//  SINGLE HERO — Spielmodus mit nur dem MITTLEREN Hero
//
//  Regeln (Spielgestalter 19.12.2026):
//   · Die beiden äußeren Heroes und ihre Starting Abilities werden zu Spielbeginn nicht geladen; gespielt wird nur mit dem mittleren
//     Hero (Index 1). Die äußeren Hero-, Ability-, Support- und Surprise-Zonen existieren nicht und werden nicht gerendert.
//   · Karten, die per Effekt AUTOMATISCH einen Hero besiegen können (Hand of Death, Eraser Beam …), sind in diesem Modus gebannt;
//     ein Deck mit solchen Karten kann kein Single-Hero-Spiel starten.
//
//  Dieses Modul läuft IDENTISCH im Browser (window.SingleHero) und auf dem Server (require('./public/single-hero.js')) —
//  dasselbe Muster wie public/skilltest-rules.js. Der Server ist maßgeblich (setupGameState wirft bei gebannten Karten);
//  der Client prüft nur vorab, damit niemand erst in der Lobby scheitert.
//
//  ERWEITERN: neue Karte mit automatischem Hero-Kill → Name in `BANNED` eintragen (genau EINE Stelle). `test/single-hero.test.js`
//  prüft, dass jeder Name eine echte Karte ist.
// ════════════════════════════════════════════════════════════════
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SingleHero = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /** Index des einzigen Heroes (mittlere Spalte). */
  const MIDDLE = 1;

  /** Karten, die einen Hero ohne Schaden-/Trefferrechnung besiegen (oder den eigenen einzigen Hero opfern). */
  const BANNED = [
    'Hand of Death',                      // besiegt ein beliebiges Ziel
    'Eraser Beam',                        // besiegt ein Ziel des Gegners
    'Off with His Head!',                 // besiegt einen gegnerischen Hero
    'Midnight Assault',                   // besiegt einen Hero mit 150 oder weniger HP
    'Decapitating Strike',                // besiegt ein Ziel mit 50 oder weniger HP nach Schaden
    'Kohta, Master of Super-Killing',     // besiegt ein beliebiges Ziel
    'Infallible Oracle Pythia',           // besiegt nach drei Zählern das gewählte Ziel
    'Last Resort',                        // der Anwender wird besiegt
    'Metamorphosis of Serket',            // opfert den Anwender
    'Deepsea Siren',                      // fällt sie, fällt das beim Beschwören gewählte Ziel mit (Spielgestalter 1.1.2027)
    'Divine Gift of Sacrifice',           // Kosten: ein eigener Hero wird geopfert (der einzige!)
  ];
  const BANNED_SET = new Set(BANNED);

  const isBanned = (name) => BANNED_SET.has(name);

  /**
   * Gebannte Karten eines Decks `{ mainDeck, potionDeck, sideDeck, heroes: [{ hero, ability1, ability2 }] }` (Namen, ohne Wiederholung,
   * in der Reihenfolge des ersten Auftretens). Von den Heroes zählt nur der mittlere samt seinen Starting Abilities — die äußeren
   * werden im Modus nie geladen. Das Seitendeck zählt mit: es kann in Bo3/Bo5 ins Deck getauscht werden.
   */
  function bannedInDeck(deck) {
    const out = [];
    const take = (n) => { if (n && BANNED_SET.has(n) && !out.includes(n)) out.push(n); };
    if (!deck) return out;
    const mid = (deck.heroes || [])[MIDDLE];
    if (mid) { take(mid.hero); take(mid.ability1); take(mid.ability2); }
    for (const list of [deck.mainDeck, deck.potionDeck, deck.sideDeck]) for (const n of (list || [])) take(typeof n === 'string' ? n : n && n.name);
    return out;
  }

  /** Meldung für Spieler (Englisch wie die übrige Oberfläche); `wer` = Name des Spielers oder leer für „Dein Deck“. */
  function bannedMessage(cards, wer) {
    return (wer ? wer + "'s deck contains" : 'Your deck contains') + ' cards that are banned in Single Hero: ' + cards.join(', ');
  }

  return { MIDDLE, BANNED, isBanned, bannedInDeck, bannedMessage };
}));
