'use strict';
// Hilfsprozess zu `crying-seagulls.test.js` (kein eigener Test): Spieler 0 wirkt Fireball bzw. Quick Attack auf Spieler 1 über den echten Handler (`doPlaySpell`); Spieler 1 hat Crying Seagulls
// bei Held 0 (mit/ohne). Ausgabe: eine Zeile `ERGEBNIS {…}`.
const { neu, H, log } = require('./spell-level-spielweg.spielweg.js');

async function schlag({ karte, mitVogel }) {
  const t = neu({ handA: [karte], abilA: { 0: ['Destruction Magic', 'Destruction Magic', 'Fighting'] }, phase: 3 });
  t.gs.currentPhase = 3; t.gs.activePlayer = 0;
  if (mitVogel) { t.gs.players[1].supportZones[0][0] = ['Crying Seagulls']; const i = t.e._trackCard('Crying Seagulls', 1, 'support', 0, 0); i.zone = 'support'; }
  const vor = t.gs.players[1].heroes[0].hp;
  await H.doPlaySpell(t.room, 0, { cardName: karte, handIndex: 0, heroIdx: 0 });
  await t.e._runPostChainActions?.();
  return vor - t.gs.players[1].heroes[0].hp;
}
(async () => {
  const out = { ohne: {}, mit: {} };
  for (const m of [false, true]) {
    out[m ? 'mit' : 'ohne'].fireball = await schlag({ karte: 'Fireball', mitVogel: m });
    out[m ? 'mit' : 'ohne'].attack = await schlag({ karte: 'Quick Attack', mitVogel: m });
  }
  log('ERGEBNIS ' + JSON.stringify(out));
  process.exit(0);
})();
