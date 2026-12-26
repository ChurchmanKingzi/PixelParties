'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Zwei, the Lucky Thief"
//  Hero — 400 HP / 80 ATK (Luck + Thieving)
//
//  „You may once per turn choose an Ability from a Hero your opponent controls. Place it on top of an Ability of one of your Heroes. It is treated as a copy of
//   that Ability. This counts as attaching an Ability to that Hero. At the end of your opponent's next turn, return the Ability to your opponent's Hero. If the
//   opponent's Hero is defeated or its Ability is already at level 3, delete it instead."
//
//  Heldeneffekt (Einmal pro Zug, Hauptphase). Die Wahl: (1) eine Ability eines LEBENDEN gegnerischen Helden — die oberste Kopie ihres Stapels, (2) ein eigener
//  Stapel (Stufe 1–2, jeder Held, jede Ability, auch Divinity), auf den sie als Kopie kommt (Stufe +1). Den ganzen Zustand (Träger „Performance", Datensatz,
//  Rückgabe am Ende des nächsten Gegnerzuges, Löschung) trägt `_zwei-shared.js` — er läuft weiter, wenn Zwei im selben Zug fällt.
//  Abbrechen in einer der beiden Wahlen gibt `false` zurück (kein Verbrauch des Einmal-pro-Zug).
// ═══════════════════════════════════════════
const Z = require('./_zwei-shared');

const CARD_NAME = 'Zwei, the Lucky Thief';

/** Wählbare Quellen: alle raubbaren Abilities der lebenden Helden, die der Gegner KONTROLLIERT (nicht: seiner Spalte). */
function quellen(engine, pi) {
  const opp = engine.opponentOf(pi);
  return engine.getControlledAbilityTargets(opp, { livingHeroOnly: true }).filter(t => Z.raubbar(engine, t));
}

module.exports = {
  activeIn: ['hero'],
  heroEffect: true,
  requiresTarget: true, blindedEigeneZiele: false,   // wählt nur beim Gegner: Blinded nicht aktivierbar
  heroEffectHarmfulOnly: true,   // trifft nur die Gegnerseite: gegen den Erste-Runden-Geschützten für die CPU nutzlos (Mensch darf)

  canActivateHeroEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    if (quellen(engine, pi).length === 0) return false;
    return Z.eigeneStapel(engine, pi).length > 0;
  },

  onHeroEffect: async (ctx) => {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;

    // 1. die Ability des Gegners
    const qz = quellen(engine, pi);
    if (qz.length === 0) return false;
    const qIds = await engine.promptEffectTarget(pi, qz, {
      title: CARD_NAME, source: CARD_NAME,
      description: "Choose an Ability attached to a Hero your opponent controls. It is placed on top of an Ability of one of your Heroes as a copy of that Ability until the end of your opponent's next turn.",
      confirmLabel: '🍀 Take it!', confirmClass: 'btn-warning',
      maxTotal: 1, cancellable: true,
    });
    const quelle = qz.find(t => t.id === (qIds || [])[0]);
    if (!quelle) return false;

    // 2. der eigene Stapel
    const ez = Z.eigeneStapel(engine, pi);
    if (ez.length === 0) return false;
    let ziel = ez[0];
    if (ez.length > 1) {
      const zIds = await engine.promptEffectTarget(pi, ez, {
        title: CARD_NAME, source: CARD_NAME,
        description: `Choose one of your Abilities. ${quelle.cardName} is placed on top of it and is treated as a copy of it.`,
        confirmLabel: '🍀 Place it!', confirmClass: 'btn-warning',
        maxTotal: 1, cancellable: true,
      });
      ziel = ez.find(t => t.id === (zIds || [])[0]);
      if (!ziel) return false;
    }

    const res = await Z.ausleihen(engine, pi, quelle, ziel);
    engine.sync();
    if (res === 'blockiert') return true;   // Resistance hat das Anlegen abgefangen: der Effekt war gewirkt, der Zug ist verbraucht
    return res === true ? true : false;
  },

  // CPU: die Ability mit der höchsten Stufe rauben (Schule, die der Gegner am meisten braucht) und auf den eigenen Stapel mit der höchsten Stufe < 3 legen
  // (jede Stufe zählt; ein Divinity-Stapel profitiert am meisten).
  cpuResponse(engine, kind, p) {
    if (kind !== 'effectTarget') return undefined;
    const quelle = p?.config?.source || p?.config?.title || p?.source || p?.title;
    if (quelle !== CARD_NAME) return undefined;
    const ziele = (p.validTargets || []).filter(t => !t.ineligible);
    if (!ziele.length) return undefined;
    const meine = ziele.every(t => t.owner === (p.playerIdx ?? engine._cpuPlayerIdx));
    const wert = (t) => (t.level || 1) * 10 + (t.cardName === 'Divinity' ? 25 : 0) + (meine ? 0 : 1); // stufe-ok: CPU-Bewertung (Abilities)
    ziele.sort((a, b) => wert(b) - wert(a));
    return [ziele[0].id];
  },
};
