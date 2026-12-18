'use strict';
// Hilfsprozess zu `vampire-on-fire.test.js` (kein eigener Test): Spieler 0 wirkt „Gate to the Armory" über den echten Handler (`doPlaySpell`) — Spieler 1 hält Vampire on Fire (Decay Magic) und reagiert im
// echten Hand-Zugangs-Fenster. Ausgabe: eine Zeile `ERGEBNIS {…}`.
const { neu, H, log } = require('./spell-level-spielweg.spielweg.js');

async function szene({ mitVampire }) {
  const t = neu({ handA: ['Gate to the Armory'], handB: mitVampire ? ['Vampire on Fire'] : [], abilA: { 0: ['Magic Arts'] }, abilB: { 0: ['Decay Magic'] }, deckA: ['Boomerang', 'Quick Attack'], phase: 3,
    antwort: (pi, cfg) => {
      if (cfg?.type === 'confirm') return { confirmed: true };
      if (cfg?.type === 'optionPicker') { const o = (cfg.options || [])[0]; return o ? { optionId: o.id } : null; }
      if (cfg?.type === 'cardGallery' || cfg?.type === 'cardGalleryMulti') { const c = (cfg.cards || []).find(k => k.name === 'Boomerang') || (cfg.cards || [])[0]; return c ? { cardName: c.name, selectedCards: [c.name] } : null; }
      return null;
    } });
  t.gs.currentPhase = 3; t.gs.activePlayer = 0;
  const ok = await H.doPlaySpell(t.room, 0, { cardName: 'Gate to the Armory', handIndex: 0, heroIdx: 0 });
  await t.e._runPostChainActions?.();
  const P = t.gs.players;
  return { ok, handA: P[0].hand, deckA: P[0].mainDeck, ablageA: P[0].discardPile, geloeschtA: P[0].deletedPile, handB: P[1].hand, ablageB: P[1].discardPile, fragen: t.fragen.map(f => f.titel) };
}
(async () => {
  const out = {};
  out.ohne = await szene({ mitVampire: false });
  out.mit = await szene({ mitVampire: true });
  log('ERGEBNIS ' + JSON.stringify(out));
  process.exit(0);
})();
