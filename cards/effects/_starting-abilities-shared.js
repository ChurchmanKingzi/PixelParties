'use strict';
// ═══════════════════════════════════════════
//  GEMEINSAMER BAUSTEIN: „except Starting Abilities" / „that aren't Starting Abilities" (Rain of Death, Divine Gift of Forgetting)
//
//  Die Starting Abilities gehören dem Hero, mit dem die Spalte ins Spiel kam — nicht der Form, die gerade oben liegt (Ascended Hero, True Form, eine Gestalt von
//  ???, the Shapeshifter). Von jeder Starting Ability bleiben so viele Kopien, wie der Hero mitbrachte, die ältesten zuerst; was dazu angelegt wurde, zählt nicht.
// ═══════════════════════════════════════════

/** Karte des ursprünglichen Heroes. Der Formstapel nennt ihn; ohne Stapel (Ascended Hero direkt aufs Brett gestellt) steht die Basis im Aufstiegstext. */
function ursprungsKarte(hero, cardDB) {
  const ursprung = hero?._formStack?.[0] || hero?._shapeshiftBase || hero?.name;
  const cd = cardDB[ursprung];
  if (cd?.cardType !== 'Ascended Hero') return cd || null;
  const basis = (cd.effect || '').match(/(?:on top of an? |Ascend from )"([^"]+)"/)?.[1];
  if (!basis) return cd;
  if (basis === 'Waflav') return Object.values(cardDB).find(c => c?.cardType === 'Hero' && c.name.startsWith('Waflav')) || cd;   // die Waflav-Formen nennen nur „Waflav"
  return cardDB[basis] || cd;
}

/** Ability-Instanzen (samt Cloak of Edge und Abilities in Support Zones) am Hero `heroIdx` der Brettseite `seite`, die KEINE Starting Abilities sind. */
function zusatzAbilities(engine, seite, heroIdx) {
  const hero = engine.gs.players[seite]?.heroes?.[heroIdx];
  const karte = ursprungsKarte(hero?._fernVakant?.snap || hero, engine._getCardDB());
  const bleibt = {};
  for (const n of [karte?.startingAbility1, karte?.startingAbility2]) if (n) bleibt[n] = (bleibt[n] || 0) + 1;
  // `cardInstances` ist nach Entstehung geordnet: die mitgebrachten Kopien stehen vorn.
  return engine.cardInstances.filter(inst => inst.owner === seite && inst.heroIdx === heroIdx && engine.zaehltAlsAbility(inst) && !(bleibt[inst.name]-- > 0));
}

module.exports = { zusatzAbilities };
