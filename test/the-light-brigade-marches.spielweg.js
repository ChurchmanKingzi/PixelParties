'use strict';
// Hilfsprozess zu `the-light-brigade-marches.test.js` (kein eigener Test): spielt The Light Brigade Marches über die echten Handler aus server.js (`skillTestHandlers.doPlaySpell`).
const { neu, H, log } = require('./spell-level-spielweg.spielweg.js');

const MA = { 0: ['Magic Arts', 'Magic Arts', 'Magic Arts', 'Support Magic', 'Support Magic', 'Support Magic'] };
async function szene({ hand = [], ablage = [], loeschen = [], holen = [], abbruch = null, vorgespielt = false }) {
  const t = neu({ handA: ['The Light Brigade Marches', ...hand], abilA: MA, phase: 3 });
  t.gs.currentPhase = 3; t.gs.activePlayer = 0;
  const ps = t.gs.players[0];
  ps.discardPile.push(...ablage);
  if (vorgespielt) t.gs.hoptUsed = { ['the-light-brigade-marches:0']: t.gs.turn };
  const events = [];
  const proto = Object.getPrototypeOf(t.e);
  t.gs.players.forEach((p, i) => { p.socketId = 'S' + i; });
  t.e.io.to = (sid) => ({ emit(ev, d) { if (sid === 'S0' && (ev === 'play_pile_transfer' || ev === 'play_zone_animation')) events.push([ev, d]); } });
  t.e._broadcastEvent = proto._broadcastEvent;
  t.antwort = (pi, cfg) => {
    if (cfg?.type === 'handPick') {
      if (abbruch === 'hand') return { cancelled: true };
      return { selectedCards: loeschen.map(n => ({ handIndex: ps.hand.indexOf(n, 1), cardName: n })).filter(c => c.handIndex >= 0) };
    }
    if (cfg?.type === 'cardGalleryMulti') {
      if (abbruch === 'ablage') return { cancelled: true };
      const idx = holen.map(n => cfg.cards.findIndex((c, k) => c.name === n && !holen.slice(0, holen.indexOf(n)).includes(n) ? true : c.name === n)).filter(i => i >= 0);
      const gesehen = new Set(), sel = [];
      for (const n of holen) { const i = cfg.cards.findIndex((c, k) => c.name === n && !gesehen.has(k)); if (i >= 0) { gesehen.add(i); sel.push(i); } }
      return { selectedIndices: sel, selectedCards: sel.map(i => cfg.cards[i].name) };
    }
    if (cfg?.type === 'confirm') return { confirmed: true };
    return null;
  };
  const ok = await H.doPlaySpell(t.room, 0, { cardName: 'The Light Brigade Marches', handIndex: 0, heroIdx: 0 });
  await t.e._runPostChainActions?.();
  const flug = events.filter(([n]) => n === 'play_pile_transfer').map(([, d]) => `${d.from}>${d.to}@${d.toOwner ?? d.owner}:${d.cardName}:${d.flugMs ?? ''}`);
  const anim = events.filter(([n, d]) => n === 'play_zone_animation' && d.type === 'light_brigade_march').map(([, d]) => ({ nDel: d.nDel, nAdd: d.nAdd }));
  return { ok, hand: ps.hand, ablage: ps.discardPile, geloescht: ps.deletedPile, flug, anim, hopt: t.gs.hoptUsed?.['the-light-brigade-marches:0'] === t.gs.turn, aktionen: t.gs.players[0].actionsUsed ?? null };
}
(async () => {
  const out = {};
  const AB = ['Fireball', 'Heal', 'Quick Attack', 'Leadership'];
  out.drei = await szene({ hand: ['Heal', 'Quick Attack', 'Fireball', 'Leadership'], ablage: AB, loeschen: ['Heal', 'Quick Attack', 'Fireball'], holen: ['Fireball', 'Heal', 'Quick Attack', 'Leadership'] });
  out.eine = await szene({ hand: ['Heal', 'Leadership'], ablage: ['Fireball', 'Quick Attack'], loeschen: ['Heal'], holen: ['Fireball', 'Quick Attack'] });
  out.keine = await szene({ hand: ['Heal'], ablage: ['Fireball', 'Quick Attack'], loeschen: [], holen: ['Quick Attack'] });
  out.wenigAblage = await szene({ hand: ['Heal', 'Leadership', 'Quick Attack'], ablage: ['Fireball'], loeschen: ['Heal', 'Leadership'], holen: ['Fireball'] });
  out.abbruchHand = await szene({ hand: ['Heal'], ablage: ['Fireball'], abbruch: 'hand' });
  out.abbruchAblage = await szene({ hand: ['Heal'], ablage: ['Fireball'], loeschen: ['Heal'], abbruch: 'ablage' });
  out.leereAblage = await szene({ hand: ['Heal'], ablage: [] });
  out.schonGespielt = await szene({ hand: ['Heal'], ablage: ['Fireball'], vorgespielt: true });
  log('ERGEBNIS ' + JSON.stringify(out));
  process.exit(0);
})();
