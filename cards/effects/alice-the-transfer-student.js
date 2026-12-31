// ═══════════════════════════════════════════
//  CARD EFFECT: "Alice, the Transfer Student"
//  Hero (400 HP / 30 ATK, Startabilities Decay Magic + Infiltration)
//
//  "Creatures with identical names in the Support Zones of a Hero you
//   control share 1 Support Zone. This effect persists even when this
//   Hero is defeated and cannot be negated."
//
//  Das Modul selbst ist winzig — die ganze Mechanik steht in
//  `_alice-shared.js`. Hier wird sie nur SCHARFGESCHALTET.
//
//  ── Warum ein Spielerschalter und kein Brettzustand ──
//  Zwei Klauseln im Kartentext verlangen es:
//   • „persists even when this Hero is defeated" — ein Effekt, der an
//     ihrer Anwesenheit haengt, waere mit ihrem Tod weg.
//   • „cannot be negated" — ein Effekt, der ueber ihre Hook-Kette
//     laeuft, waere durch `statuses.negated` stumm. Die Engine filtert
//     negierte Karten aus `runHooks` heraus; ein Schalter, der bereits
//     gesetzt ist, interessiert das nicht mehr.
//  `ps._aliceShareActive` wird gesetzt und NIE wieder geloescht. Damit
//  sind beide Klauseln woertlich erfuellt, ohne dass irgendein
//  Negations- oder Entfernungspfad eine Ausnahme kennen muesste.
//
//  ── Zwei Ausloeser ──
//  `onGameStart` deckt den Normalfall ab (sie ist eine Startheldin).
//  `onPlay` faengt die Wege ab, auf denen ein Held spaeter ins Spiel
//  kommt. Beide rufen dieselbe Zeile; mehrfaches Scharfschalten ist
//  wirkungslos.
//
//  ── Oberflaeche (Stand 4.12.2026) ──
//  Der Stapel wird im Spielstand gefuehrt (`supportStacks`, je Kopie
//  eigene HP, Counter und Status), und die Engine fragt bei einem
//  Stapel nach, WELCHE Kopie gemeint ist. Das Brett zeigt EINE Karte
//  mit einem „×N“-Abzeichen (Hover-Text wie bei den Countern); ein
//  Klick auf die Karte oeffnet die Liste aller Kopien, aus der man
//  die Kopie fuer ihren Effekt waehlt (`public/app-board.jsx`,
//  „Geteilte Zone“). In einer Zielwahl mit mehreren Zielen (Book of
//  Doom …) ist jede Kopie ein eigenes Ziel; der Klick auf den Platz
//  oeffnet eine Liste zum An-/Abwaehlen der Kopien
//  (`_alice-shared.kopienZieleAnbieten`, Client `stapelZielWahl`).
// ═══════════════════════════════════════════

const { armSharing } = require('./_alice-shared');

module.exports = {
  activeIn: ['hero'],

  // ★ 18.8.: „cannot be negated" und „persists even when defeated"
  // woertlich genommen — die Hooks laufen auch an einer gefallenen
  // oder stumm geschalteten Alice. Sie sind aber nur noch Beiwerk:
  // `sharingActive` leitet die Wirkung inzwischen LIVE aus dem Team
  // ab und braucht gar keinen Ausloeser mehr. Genau daran war es
  // gescheitert — `runHooks` verwirft Helden-Hooks bei `hp <= 0`,
  // eine tot startende Alice (Puzzle-Editor) sah ihr `onGameStart` nie.
  bypassDeadHeroFilter: true,
  bypassStatusFilter: true,

  hooks: {
    onGameStart: (ctx) => {
      // Geliehen (??? the Shapeshifter): Schalter merken, damit nur DIESER
      // beim Abfallen der Gestalt zurueckgenommen wird (H01-heroes-14).
      const ps = ctx.gameState.players[ctx.cardOwner];
      if (ctx.gainedEffect && ps && !ps._aliceShareActive) { ps._aliceShareBorrowed = true; if (ctx.attachedHero) ctx.attachedHero._aliceShareOwner = ctx.cardOwner; }
      armSharing(ctx.gameState, ctx.cardOwner);
    },
    onIdentityLost: (ctx) => {
      // Der Spieler, der die Gestalt annahm: endet sie im Gegnerzug, führt gerade womöglich der Gegner den Hero (Golden Apple, Charme).
      const ps = ctx.gameState.players[ctx.attachedHero?._aliceShareOwner ?? ctx.cardOwner];
      if (ctx.attachedHero) delete ctx.attachedHero._aliceShareOwner;
      if (!ps?._aliceShareBorrowed) return;
      delete ps._aliceShareBorrowed;
      delete ps._aliceShareActive;
    },
    onPlay: (ctx) => { armSharing(ctx.gameState, ctx.cardOwner); },
  },
};
