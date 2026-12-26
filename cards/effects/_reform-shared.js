// ═══════════════════════════════════════════
//  Gemeinsamer Baustein: „Opfer → Ersatz-Creature aus dem Deck in dieselbe Zone"
//  (Unholy Combination; Garius, the Great Reformer trägt dieselbe Rechnung noch als eigene Kopie in seinem Skript — beim nächsten Anfassen hierher umstellen)
//
//  Die Galerie der möglichen Ersatz-Creatures: verschiedene Creatures aus `ps.mainDeck` bis zur Stufe `maxLevel`, OHNE den Namen des Opfers, die dort legal liegen dürfen
//  (`isCreatureSummonable` gegen den Zielhelden: Sparkfly Queen & Co. fallen heraus), keine Artifact-Creatures (nicht platzierbar), keine Token.
//  Kontrolle statt Seite (Styx 28.9.): `seite` = physische Seite der Ziel-Zone (die des Opfers); Hand/Deck bleiben bei `pi`.
// ═══════════════════════════════════════════

const { isSummonablePileCreature, hasCardType, isOwnSideSummonableCreature, baseCardName } = require('./_hooks');
const { ersatzErlaubt } = require('./_deepsea-shared');

/** `opfer`: das Opfer, solange es noch liegt (Vorprüfung) — es kann nicht zugleich die Pflicht-Kosten des Ersatzes bezahlen (`ersatzErlaubt`). */
function buildReplacementGallery(engine, pi, heroIdx, maxLevel, excludeName, seite = pi, opfer = null) {
  const ps = engine.gs.players[pi];
  if (!ps) return [];
  const cardDB = engine._getCardDB();
  const seen = new Map();
  for (const cn of (ps.mainDeck || [])) {
    if (seen.has(baseCardName(cn))) continue;
    if (excludeName && baseCardName(cn) === baseCardName(excludeName)) continue;
    const cd = cardDB[cn];
    if (!cd || !isOwnSideSummonableCreature(cd, cn)) continue;
    if (!isSummonablePileCreature(cd)) continue;
    if (hasCardType(cd, 'Token') || cd.subtype === 'Token') continue;
    const level = engine.kreaturStufeIn(pi, cn, 'deck');
    if (level > maxLevel) continue;
    if (!ersatzErlaubt(engine, pi, cn, opfer, { seite, heroIdx, ausDeck: true })) continue;
    seen.set(baseCardName(cn), { name: cn, source: 'deck', level });
  }
  return [...seen.values()].sort((a, b) => (a.level - b.level) || a.name.localeCompare(b.name));   // stufe-ok: Galerie-Sortierung von Kreaturen (Stufe schon effektiv)
}

module.exports = { buildReplacementGallery };
