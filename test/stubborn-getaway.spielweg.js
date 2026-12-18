'use strict';
// Hilfsprozess zu `stubborn-getaway.test.js` (kein eigener Test): spielt Spells über die echten Handler aus server.js (`skillTestHandlers.doPlaySpell`) mit echten Reaktionsfenstern.
const { neu, H, log } = require('./spell-level-spielweg.spielweg.js');

const DS = { 0: ['Destruction Magic', 'Destruction Magic', 'Destruction Magic'] };
async function szene({ handB = [], mitGetaway = true, surprise = null, abilB = {} }) {
  const t = neu({ handA: mitGetaway ? ['Fireball', 'Stubborn Getaway'] : ['Fireball'], handB, abilA: DS, abilB, phase: 3 });
  t.gs.currentPhase = 3; t.gs.activePlayer = 0;
  if (surprise) t.surprise(surprise, 0);
  const vorher = t.gs.players[1].heroes.map(h => h.hp);
  const ok = await H.doPlaySpell(t.room, 0, { cardName: 'Fireball', handIndex: 0, heroIdx: 0 });
  await t.e._runPostChainActions?.();
  return { ok, hp: t.gs.players[1].heroes.map((h, i) => vorher[i] - h.hp), ablageA: t.gs.players[0].discardPile, ablageB: t.gs.players[1].discardPile, handA: t.gs.players[0].hand, handB: t.gs.players[1].hand, fragen: t.fragen.map(f => f.titel) };
}
(async () => {
  const out = {};
  const DECAY2 = { 0: ['Decay Magic', 'Decay Magic'] };
  out.ohneSilence = await szene({});
  out.silenceOhneGetaway = await szene({ handB: ['Silence'], abilB: DECAY2, mitGetaway: false });
  out.silenceMitGetaway = await szene({ handB: ['Silence'], abilB: DECAY2 });
  const MA2 = { 0: ['Magic Arts', 'Magic Arts'] };
  out.floodingOhne = await szene({ surprise: 'Flooding', abilB: MA2, mitGetaway: false });
  out.floodingMit = await szene({ surprise: 'Flooding', abilB: MA2 });
  const SM = { 1: ['Support Magic'] };
  out.martyryOhne = await szene({ handB: ['Martyry'], abilB: SM, mitGetaway: false });
  out.martyryMit = await szene({ handB: ['Martyry'], abilB: SM });
  const HALB = { 0: ['Magic Arts', 'Support Magic'] };
  out.armorOhne = await szene({ handB: ['Spectral Armor'], abilB: HALB, mitGetaway: false });
  out.armorMit = await szene({ handB: ['Spectral Armor'], abilB: HALB });
  log('ERGEBNIS ' + JSON.stringify(out));
  process.exit(0);
})();
