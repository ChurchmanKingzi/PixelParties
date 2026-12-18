'use strict';
// Hilfsprozess zu `flug-wahrheit-karten.test.js` (kein eigener Test): JEDE Spell-/Attack-/Artifact-Karte wird als EIGENE bzw. FREMDE (aus der Gegner-Ablage geholte) Handkarte über die echten Handler aus
// server.js gespielt; verglichen wird jeder gesendete `play_pile_transfer` (echter `_broadcastEvent`, Fake-Socket) mit dem Stapel, in dem die Karte WIRKLICH liegt. Neue Karten sind automatisch dabei.
// Karten, die sich in dieser Minimal-Aufstellung nicht ausspielen lassen (kein Ziel, Reaction-Fenster …), zählen als „nicht gespielt" — der Test verlangt nur, dass genug gespielt wurden.
const { neu, H } = require('./spell-level-spielweg.spielweg.js');
const cards = require('../data/cards.json');
const list = (Array.isArray(cards) ? cards : Object.values(cards.cards || cards)).filter(c => ['Spell', 'Attack', 'Artifact'].includes(c.cardType));
const only = process.argv[2];
function stapel(t) {
  const out = {};
  t.gs.players.forEach((p, i) => { for (const [k, arr] of [['discard', p.discardPile], ['deleted', p.deletedPile], ['deck', p.mainDeck], ['potionDeck', p.potionDeck]]) { const c = {}; for (const n of (arr || [])) c[n] = (c[n] || 0) + 1; out[`${k}@${i}`] = c; } });
  return out;
}
function echt(t) {
  const proto = Object.getPrototypeOf(t.e); t.events = [];
  t.gs.players.forEach((p, i) => { p.socketId = 'S' + i; });
  t.e.io.to = (sid) => ({ emit(ev, d) { if (sid === 'S0' && ev === 'play_pile_transfer') t.events.push(d); } });
  t.e._broadcastEvent = proto._broadcastEvent;
}
async function lauf(c, herkunft) {
  const NAME = c.name;
  const s1 = c.spellSchool1, s2 = c.spellSchool2;
  const abil = { 0: [s1, s1, s1, ...(s2 ? [s2, s2, s2] : [])].filter(Boolean) };
  const art = c.cardType === 'Artifact'; const t = neu({ handA: [], phase: art ? 2 : 3, abilA: abil }); t.gs.currentPhase = art ? 2 : 3; t.gs.activePlayer = 0;
  for (let i = 0; i < 2; i++) { t.e._installHandRevealInterceptor(i); t.e._geloeschtVerfolgen(i); t.e._ablageVerfolgen?.(i); t.e._installDeckSchutz?.(i); }
  const ps = t.gs.players[0];
  try {
    if (herkunft === 'eigen') { ps.hand.push(NAME); t.e._trackCard(NAME, 0, 'hand', -1, -1); }
    else { t.gs.players[1].discardPile.push(NAME); await t.e.addCardFromDiscardToHand(0, NAME, 1, { source: 'Test' }); }
  } catch (e) { return { skip: 'setup ' + e.message }; }
  if (!ps.hand.includes(NAME)) return { skip: 'nicht auf Hand' };
  const vorher = stapel(t); echt(t);
  t.e.promptGeneric = async (pi, cfg) => t.antwort(pi, cfg);
  let fehler = null, gespielt = null;
  try {
    gespielt = await Promise.race([(art ? H.doUseArtifactEffect(t.room, 0, { cardName: NAME, handIndex: ps.hand.indexOf(NAME) }) : H.doPlaySpell(t.room, 0, { cardName: NAME, handIndex: ps.hand.indexOf(NAME), heroIdx: 0 })).then(async r => { await t.e._runPostChainActions?.(); return r; }), new Promise(r => setTimeout(() => r('timeout'), 3000))]);
  } catch (e) { fehler = String(e && e.message || e).slice(0, 80); }
  const nachher = stapel(t); const ziel = [];
  for (const k of Object.keys(nachher)) if ((nachher[k][NAME] || 0) > (vorher[k]?.[NAME] || 0)) ziel.push(k);
  const fluege = t.events.filter(e => e.cardName === NAME && e.from !== 'deck').map(e => `${e.from}>${e.to}@${e.toOwner ?? e.owner}`);
  return { gespielt, ziel, fluege, fehler, abw: t.e._flugAbweichungen || [] };
}
(async () => {
  const res = {};
  for (const c of list) {
    if (only && c.name !== only) continue;
    for (const h of ['eigen', 'fremd']) {
      try { res[`${c.name}|${h}`] = await lauf(c, h); } catch (e) { res[`${c.name}|${h}`] = { skip: 'crash ' + String(e.message).slice(0, 60) }; }
    }
  }
  process.stdout.write('ERGEBNIS ' + JSON.stringify(res) + '\n');
  process.exit(0);
})();
