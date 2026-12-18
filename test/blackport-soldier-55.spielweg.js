'use strict';
// Hilfsprozess zu `blackport-soldier-55.test.js` (kein eigener Test): Spieler 0 wirkt Armageddon über den echten Handler (`doPlaySpell`). Eigene Kreaturen (Spearman, mit/ohne Blackport Soldier #55)
// und eine gegnerische Kreatur stehen auf dem Brett. Ausgabe: eine Zeile `ERGEBNIS {…}`.
const { neu, H, log } = require('./spell-level-spielweg.spielweg.js');

async function szene({ mitSoldat }) {
  const t = neu({ handA: ['Armageddon'], abilA: { 0: ['Destruction Magic', 'Destruction Magic', 'Destruction Magic'] }, phase: 3 });
  t.gs.currentPhase = 3; t.gs.activePlayer = 0;
  const setze = (pi, hi, slot, name) => { t.gs.players[pi].supportZones[hi][slot] = [name]; const i = t.e._trackCard(name, pi, 'support', hi, slot); i.zone = 'support'; return i; };
  if (mitSoldat) setze(0, 0, 0, 'Blackport Soldier #55');
  setze(0, 0, 1, 'Spearman'); setze(1, 0, 0, 'Spearman');
  const ok = await H.doPlaySpell(t.room, 0, { cardName: 'Armageddon', handIndex: 0, heroIdx: 0 });
  await t.e._runPostChainActions?.();
  const z = (pi, hi, slot) => (t.gs.players[pi].supportZones[hi][slot] || []).slice();
  return { ok, eigenSoldat: z(0, 0, 0), eigenSpear: z(0, 0, 1), gegnerSpear: z(1, 0, 0), ablageA: t.gs.players[0].discardPile };
}
(async () => {
  const out = {};
  out.ohne = await szene({ mitSoldat: false });
  out.mit = await szene({ mitSoldat: true });
  log('ERGEBNIS ' + JSON.stringify(out));
  process.exit(0);
})();
