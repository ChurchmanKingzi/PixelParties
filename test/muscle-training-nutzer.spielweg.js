'use strict';
// Hilfsprozess zu `muscle-training-nutzer.test.js` (kein eigener Test): welche Helden gelten als Nutzer von Muscle Training (Spielbarkeit je Held,
// Zusatzaktion durch Equipment) — Held 0 trägt ein Equipment, Fighting dort auf Lv3 bzw. Lv2. Ausgabe: Zeile `ERGEBNIS {…}`.
const { neu, log } = require('./spell-level-spielweg.spielweg.js');

function szene(stufe, phase) {
  const t = neu({ handA: ['Muscle Training'], abilA: { 0: Array(stufe).fill('Fighting') }, deckA: ['Fighting', 'Fighting'], phase });
  t.gs.currentPhase = phase;
  t.e._trackCard('Muscle Training', 0, 'hand', -1, -1);
  const eq = Object.values(t.e._getCardDB()).find(c => c.cardType === 'Artifact' && (c.subtype || '').toLowerCase() === 'equipment' && !/Darion/.test(c.name)).name;
  t.ps.supportZones[0][0] = [eq];
  t.e._trackCard(eq, 0, 'support', 0, 0).zone = 'support';
  const cd = t.e._getCardDB()['Muscle Training'];
  const hp = t.e.getHeroPlayableCards(0);
  const liste = hp.own || hp;
  return {
    zusatzaktion: [0, 1, 2].filter(hi => t.e.cardHasInherentAction(0, hi, cd)),
    spielbar: [0, 1, 2].filter(hi => (liste[hi] || []).includes('Muscle Training')),
  };
}

log('ERGEBNIS ' + JSON.stringify({ lv3Main: szene(3, 2), lv3Aktion: szene(3, 3), lv2Main: szene(2, 2) }));
process.exit(0);
