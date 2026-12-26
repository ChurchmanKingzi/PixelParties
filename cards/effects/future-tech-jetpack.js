// ═══════════════════════════════════════════
//  CARD EFFECT: "Future Tech Jetpack"
//  Artifact (Equipment, Cost 4)
//
//  "Equip this card to a Hero you control. The equipped Hero cannot be
//   chosen or hit by Attacks whose levels are lower than or equal to the
//   number of \"Future Tech Jetpack\" cards in your discard pile."
//
//  ── Der Ausweicher ──
//  Mit leerer Ablage schützt sie gegen Stufe-0-Attacken (0 ≤ 0; Al,
//  Welle 9, Q18: gleiche Zählweise wie Escape Device), mit drei Kopien
//  gegen fast jeden Angriff. Nur
//  gegen ATTACKEN — Zauber und Karteneffekte kommen weiter durch, das
//  ist der Preis gegenüber Escape Device.
//
//  ── „chosen OR hit" sind ZWEI Dinge ──
//  Ein Angriff mit Zielwahl darf den Helden nicht anbieten; ein
//  Flächenangriff wählt gar nicht und muss trotzdem an ihm abprallen.
//  Der Vertrag `blocksTargeting` wird deshalb an drei Stellen gelesen
//  (beide Zielfilter + der Schadenspfad) — die Karte selbst beantwortet
//  nur die Frage „schützt du gegen DIESE Quelle?".
//
//  ── Warum kein Status ──
//  `untargetable` und `invisible` sind pauschal: sie kennen weder
//  Kartentyp noch Stufe der Quelle. Dieser Schutz hängt von beidem ab,
//  also muss die Karte selbst gefragt werden.
//
//  ── Rein passiv ──
//  Kein Auftritt links am Feld (Als Regel 21.8.): die Karte aktiviert
//  sich nicht, sie liegt da und wirkt — wie Angler Angel.
// ═══════════════════════════════════════════

const { zaehleInAblage } = require('./_future-tech-shared');

const CARD_NAME = 'Future Tech Jetpack';

module.exports = {

  /**
   * „Equip this card to a Hero you control." — Seitenbindung, siehe
   * `equipOwnSideOnly` in CARD_API.md. Ohne die Fahne gilt die
   * Hausvorgabe „Ausruestung darf an beide Seiten" (Al, 5.9.: der
   * Kartentext ist bindend).
   */
  equipOwnSideOnly: true,
  activeIn: ['support'],

  /**
   * @param {object} info { heroOwner, heroIdx, sourceData, damageType,
   *                        cardName, chooserIdx }
   */
  blocksTargeting(gs, engine, info) {
    // „your discard pile" = Ablage dessen, der den Helden (und damit die Jetpack) kontrolliert — nicht die der Brettseite.
    const kopien = zaehleInAblage(gs, engine?.kontrolleurVonHeld ? engine.kontrolleurVonHeld(info.heroOwner, info.heroIdx) : info.heroOwner, CARD_NAME);
    // NUR Attacken. Der Kartentyp entscheidet; ohne Katalogeintrag gibt
    // es keine Stufe und damit keine Entscheidung (Lehre aus Escape
    // Device, 21.8.).
    // W27a (Al, 21.10.2026): als Attack geltende Heldeneffekte (Broghan & Co.) und Gegenstandseffekte (Bamboo Staff, Crusader's …) sind IMMER Level 0.
    if (info?.treatedAsLevel != null && info.damageType === 'attack') {   // nur Attacks (Alice = Spell, `destruction_spell`, bleibt außen vor)
      return info.treatedAsLevel <= kopien;
    }
    const src = info?.sourceData;
    if (!src || src.cardType !== 'Attack') return false;

    // Al, Welle 9 (Q18): auch bei 0 Kopien gilt „Stufe ≤ Anzahl“ (0 ≤ 0).
    return engine.spellStufeImFlug(src, { owner: info.chooserIdx }) <= kopien;   // die aktuelle Stufe der Attack (Kappa Sword Slash, Ultimate Destroyer Punch)
  },
};
