'use strict';
// Hilfsprozess zu `balloons.test.js` (kein eigener Test): Spieler 0 (Balloons in der Hand) wirkt Fireball über den echten Handler (`doPlaySpell`); Spieler 1 hat Frost Rune (Surprise) auf dem Zielhelden — sie
// negiert den Zauber und friert den Angreifer ein. Balloons schützt den Angreifer vor dem Einfrieren. Ausgabe: eine Zeile `ERGEBNIS {…}`.
const { neu, H, log } = require('./spell-level-spielweg.spielweg.js');

async function szene({ mitBalloons }) {
  const t = neu({ handA: mitBalloons ? ['Fireball', 'Balloons'] : ['Fireball'], abilB: { 0: ['Decay Magic', 'Decay Magic', 'Decay Magic'] }, abilA: { 0: ['Destruction Magic', 'Destruction Magic', 'Destruction Magic'] }, phase: 3 });
  t.gs.currentPhase = 3; t.gs.activePlayer = 0;
  t.gs.players[0].gold = 10;
  t.surprise('Frost Rune', 0);
  const ok = await H.doPlaySpell(t.room, 0, { cardName: 'Fireball', handIndex: 0, heroIdx: 0 });
  await t.e._runPostChainActions?.();
  const P = t.gs.players;
  return { ok, frozen: !!P[0].heroes[0].statuses?.frozen, hpB: P[1].heroes.map(h => h.hp), ablageA: P[0].discardPile, goldA: P[0].gold, fragen: t.fragen.map(f => f.titel) };
}
(async () => {
  const out = {};
  out.ohne = await szene({ mitBalloons: false });
  out.mit = await szene({ mitBalloons: true });
  log('ERGEBNIS ' + JSON.stringify(out));
  process.exit(0);
})();
