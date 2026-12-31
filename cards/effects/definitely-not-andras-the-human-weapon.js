'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Definitely not Andras, the Human Weapon"
//  Ascended Hero (400 HP, 80 ATK — Toughness 3), PP MBS1, Fullart
//
//  „You must play this Hero from your hand on top of an "Andras, the Human Weapon" you control that is equipped with "Wanted Poster" while all other Heroes you control are defeated. This
//   condition cannot be ignored or substituted. This Hero's Attacks hit all targets your opponent controls, but they can never deal more than 100 damage."
//   (Der Deckel war 200, ist jetzt 100: Balancing-Änderung des Kartentexts.)
//
//  ── AUFSTIEG ────────────────────────────────────────────────────────────
//  `ascensionCondition` (live, `ascensionConditionLive`): Basis = Andras mit „Wanted Poster" in seinen Support Zones UND alle ANDEREN eigenen Helden besiegt (Held vorhanden mit HP 0; leere/gelöschte Plätze
//  stören nicht — „all other Heroes you control are defeated" gilt dann leer). „Cannot be ignored or substituted": die Engine sperrt Erlasse/Ersatz anhand des gedruckten Textes
//  (`isAscensionConditionUnskippable`). Bonus: Toughness (Startfähigkeit „Toughness 3": drei Kopien) über `performAscensionBonus`.
//
//  ── „HIT ALL TARGETS" ───────────────────────────────────────────────────
//  Heldenhaken `afterSpellResolved` (ganz zuletzt, `hookPriority`): nach dem Hauptwurf trifft die Attack jedes weitere Ziel, das der Gegner kontrolliert (Helden UND Kreaturen/Support-Karten), als Folgetreffer
//  desselben Wurfs — `_second-target-shared.js › alleZieleTreffen` (Skript-Rumpf der Attack je Ziel, Ziel fest und ungefragt, KEIN neues Kettenfenster). Jeder Folgetreffer ist ein eigener Treffer: Treffer-
//  Effekte „genau 1 Ziel" (Blade of the Frostbringer, Earth-Shattering Hammer, Nieht, Reiza — Flag `einzelTrefferListener`) laufen je Ziel. Attacks, die nur EIN Ziel haben dürfen (`neverMultiTarget`,
//  `opponentChoosesTarget`, `fixedTargetCount`), bleiben bei ihrem Ziel. Den ersten Treffer wählt der Spieler wie gewohnt.
//  Die Zuhörer-Reihenfolge am Hauptwurf bleibt unberührt: der Hauptwurf wertet seine Treffer-Effekte mit dem ersten Ziel aus, die Folgetreffer danach je Ziel.
//
//  Zielwahl: ENTFÄLLT für jede Zielwahl seiner Attacks (Heldenvertrag `trefferAlle`, Engine `promptEffectTarget › _trefferAlleAuto`; Einzel- wie Mehrfachwahl, Whirlwind Strike …): die Engine nimmt die ersten regelkonformen
//  Ziele selbst, den Rest trifft der Folgetreffer. Ausnahme Reverse Prism: sein Nach-Ziel-Fenster bekommt EINMAL die volle Zielliste; die Wahl der Reaktion („Your opponent chooses one of those targets") bleibt eine echte Abfrage.
//
//  ── DECKEL ──────────────────────────────────────────────────────────────
//  Heldenvertrag `attackSchadenDeckel: 100` (Engine `_attackDeckelFuer`): ganz am Ende der Schadensberechnung (nach Boni und Senkungen) — Held- UND Kreaturenpfad, nur Angriffsschaden dieses Helden.
//
//  ── BILD ────────────────────────────────────────────────────────────────
//  Heldenvertrag `kugelhagel`: die Standard-Animation JEDER seiner Attacks wird überschrieben (Muster der Pfeilsalve, `_arrows-shared.js › pfeilSchildOeffnen`): ein Kugelhagel (`play_bullet_storm`,
//  public/app-board.jsx) von seinem Feld auf ALLE gegnerischen Ziele, beim ersten Treffer, vor dem HP-Abzug.
// ═══════════════════════════════════════════

const { alleZieleTreffen } = require('./_second-target-shared');

const CARD_NAME = 'Definitely not Andras, the Human Weapon';
const BASIS_NAME = 'Andras, the Human Weapon';
const POSTER = 'Wanted Poster';

/** Liegt an diesem Helden (Brettseite `seite`, Platz `heroIdx`) ein „Wanted Poster"? */
function hatPoster(engine, seite, heroIdx) {
  return (engine.cardInstances || []).some(c => c.name === POSTER && c.zone === 'support' && !c.faceDown
    && c.heroIdx === heroIdx && (c.owner === seite || c.controller === seite));
}

/** Sind alle ANDEREN Helden, die `pi` KONTROLLIERT, besiegt? („all other Heroes you control": abgegebene zählen nicht, übernommene schon; leere Plätze auch nicht.) */
function alleAnderenBesiegt(engine, pi, held) {
  return engine.heroesControlledBy(pi).every(({ hero }) => hero === held || hero.hp <= 0);
}

module.exports = {
  activeIn: ['hero'],

  // Vertraege (Engine): Angriffsschaden-Deckel und überschriebene Attack-Animation.
  attackSchadenDeckel: 100,
  kugelhagel: true,
  trefferAlle: true,        // Engine `_trefferAlleAuto`: keine Zielwahl für seine Attacks (er trifft ohnehin alle)

  // ── AUFSTIEG ─────────────────────────────────────────────────────
  ascensionConditionLive: true,
  ascensionConditionUnskippable: true,
  ascensionCondition(gs, pi, heroIdx, engine, hs) {
    const seite = hs ?? pi;
    const hero = gs.players[seite]?.heroes?.[heroIdx];
    if (hero?.name !== BASIS_NAME || !(hero.hp > 0)) return false;
    if (!hatPoster(engine, seite, heroIdx)) return false;
    return alleAnderenBesiegt(engine, pi, hero);
  },
  // Startfähigkeit „Toughness 3".
  async onAscensionBonus(engine, pi, heroIdx, hs) {
    await engine.performAscensionBonus(pi, heroIdx, ['Toughness'], hs);
  },

  // Auch von der Vergeltung des ersten Treffers eingefroren oder besiegt trifft dieselbe Attack noch alle übrigen Ziele (`alleZieleTreffen` prüft den Stand vor dem ersten Treffer).
  bypassDeadHeroFilterHooks: ['afterSpellResolved'],
  bypassStatusFilterHooks: ['afterSpellResolved'],

  hookPriority: { afterSpellResolved: -100 },   // nach allen anderen Zuhörern (Treffer-Effekte des Hauptwurfs sind dann ausgewertet)

  hooks: {
    afterSpellResolved: (ctx) => alleZieleTreffen(ctx, { heldName: CARD_NAME, logTyp: 'definitely_not_andras_hits_all' }),
  },

  _test: { hatPoster, alleAnderenBesiegt },
};
