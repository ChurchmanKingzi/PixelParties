'use strict';
// „This Hero can never hit more than 1 target with a Destruction Spell" (Ida) für Karten, die ihre Ziele selbst einsammeln (Reactions und Surprises ohne `actionAoeHit`/`promptMultiTarget` — die beiden
// fragen es selbst). Auch „defeat" und „Burn" sind ein Treffer (Trial of Dominance, Divine Gift of Fire).

/** Darf der Wirker (Heldenplatz auf Brettseite `seite`) mit einem Destruction Spell nur 1 Ziel treffen? */
const nurEinZiel = (engine, seite, heroIdx) => heroIdx >= 0 && !!engine.heroFlagsLive(seite, heroIdx)?.forcesSingleTarget;

/** Aus mehreren Creatures die EINE wählen lassen, die getroffen wird (Pflichtwahl). Liefert höchstens eine; leer = die Wahl wurde negiert oder keine ist wählbar. */
async function eineCreature(engine, pi, insts, { title, description, confirmLabel }) {
  if (insts.length <= 1) return insts;
  const ids = await engine.promptEffectTarget(pi, insts.map(i => engine.kreaturZiel(i)), {
    title, description, confirmLabel, confirmClass: 'btn-danger',
    cancellable: false, maxTotal: 1, minRequired: 1,   // pflichtwahl: Idas Einzelziel-Wahl ist Pflicht (wie Cataclysm/Trial of Dominance)
  });
  const id = Array.isArray(ids) ? ids[0] : null;
  return insts.filter(i => i.zone === 'support' && engine.kreaturZiel(i).id === id).slice(0, 1);
}

module.exports = { nurEinZiel, eineCreature };
