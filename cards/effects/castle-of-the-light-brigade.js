// ═══════════════════════════════════════════
//  CARD EFFECT: "Castle of the Light Brigade"
//  Spell (Magic Arts Lv2, Area)
//
//  "While this Area remains on the board, the levels of all Support
//   Magic Spells are reduced by 1."
//
//  Mechanik
//  ────────
//   • Legt sich beim Wirken selbst in die Area-Zone (`placeArea`).
//   • Der Dauereffekt ist eine Stufensenkung von 1 für JEDEN Support-Magic-
//     Spell (Spell mit der Schule „Support Magic"), für BEIDE Spieler
//     (`globalReduceCardLevel`, wie Spider Hive). Sie läuft über den
//     zentralen `_applyCardLevelReductions` und ist damit
//     – kumulativ mit allen anderen Senkungen (Abilities, Heldenpassive,
//       Handrabatte, weitere Castles anderer Seiten ...),
//     – nie unter Stufe 0 (der Spell wird nie „negativ"),
//     – überall dort sichtbar, wo die Stufe gelesen wird: Spielbarkeit
//       (`heroMeetsLevelReq`), Anzeige der Handstufe, Kartenfilter
//       („Spell der Stufe X oder niedriger") und Effekte, die auf die
//       Stufe eines gewirkten Spells schauen (Saya, the Plant Princess
//       liest die `gs._gewirkteStufe`).
//   • Nur die LIEGENDE Area senkt: die Kopie auf der Hand ('hand' ist nur
//     fürs Selbstlegen, W16c) senkt nichts. Ein Spieler, der von Areas
//     ausgenommen ist (Shipwrecked, W82), hat keine Senkung.
//   • Hintergrund: `CastleOfTheLightBrigadeOverlay` in
//     `public/app-areas.jsx` (Registry-Eintrag, Bilder unter
//     `public/areas/castle-of-the-light-brigade/`).
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');

const CARD_NAME = 'Castle of the Light Brigade';
const SCHOOL = 'Support Magic';
const SENKUNG = 1;

/** Ist `cardData` ein Support-Magic-Spell? (Schule in einem der beiden Schul-Felder.) */
function istSupportMagicSpell(cardData) {
  if (!cardData || !hasCardType(cardData, 'Spell')) return false;
  return cardData.spellSchool1 === SCHOOL || cardData.spellSchool2 === SCHOOL;
}

module.exports = {
  // 'hand' für das Selbstlegen in `onPlay`; 'area' für den Dauereffekt, den die Engine je Instanz liest.
  activeIn: ['hand', 'area'],

  // Beide Seiten spüren die Senkung (Muster Spider Hive).
  globalReduceCardLevel: true,

  istSupportMagicSpell,

  /**
   * Stufensenkung der liegenden Area: −1 für jeden Support-Magic-Spell. Ruft `_applyCardLevelReductions` je Instanz auf; die Summe
   * wird dort bei 0 gedeckelt.
   */
  reduceCardLevel(cardData, engine, ownerIdx, inst) {
    if (inst && inst.zone !== 'area') return 0;   // W16c: die Kopie auf der Hand senkt nichts
    if (!istSupportMagicSpell(cardData)) return 0;
    if (engine?.spielerIstVonAreasAusgenommen?.(ownerIdx)) return 0;   // W82 (Shipwrecked): von Areas ausgenommen
    return SENKUNG;
  },

  hooks: {
    onPlay: async (ctx) => {
      if (ctx.cardZone !== 'hand') return;
      if (ctx.playedCard?.id !== ctx.card.id) return;
      await ctx._engine.placeArea(ctx.cardOwner, ctx.card);
      ctx._engine.log('castle_light_brigade_placed', {
        player: ctx._engine.gs.players[ctx.cardOwner]?.username,
      });
    },
  },
};
