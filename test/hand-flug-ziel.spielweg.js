'use strict';
// Hilfsprozess zu `hand-flug-ziel.test.js` (kein eigener Test): lässt Kreaturen über ALLE Abgangswege der Engine in die Hand zurückkehren und sammelt jeden
// `play_pile_transfer` mit Ziel „hand". Gibt eine Zeile `ERGEBNIS {…}` aus. Eigener Prozess, weil der geladene Server Zeitgeber offen hält.
const { neu, log } = require('./spell-level-spielweg.spielweg.js');

function szene(marke = null) {
  const t = neu({ phase: 3 });
  t.fluege = [];
  t.e._broadcastEvent = (n, d) => { if (n === 'play_pile_transfer' && d.to === 'hand') t.fluege.push({ von: d.from, idx: d.toHandIdx ?? null, groesse: d.finalHandSize ?? null, layout: d.zielLayout ?? null, name: d.cardName }); };
  t.insts = {};
  const stelle = (name, hi, si) => { t.gs.players[0].supportZones[hi][si] = [name]; const i = t.e._trackCard(name, 0, 'support', hi, si); i.zone = 'support'; i.turnPlayed = 0; t.insts[name] = i; return i; };
  t.stelle = stelle;
  // „Rückkehr-Marke aus dem Austritts-Haken" (The White Eye, Spirit of the Shattered Trident, Homecoming): setzt `_returnToHand` auf die abgehende Karte
  if (marke) {
    const alt = t.e.runHooks.bind(t.e);
    t.e.runHooks = async (name, ctx, ...r) => { if (name === 'onCardLeaveZone' && ctx && ctx.leavingCard && ctx.fromZone === 'support') ctx.leavingCard._returnToHand = true; return alt(name, ctx, ...r); };
  }
  return t;
}
const SZENEN = {
  // Schadenstod mit Rückkehr-Marke (der Weg, auf dem der Flug einmal zur Handmitte zielte): Karte wandert Ablage → Hand
  schadenstodMarke: async () => { const t = szene(true); t.stelle('Bird', 0, 0); await t.e.actionDealCreatureDamage('Test', t.insts.Bird, 9999, 'other', { sourceOwner: 1 }); await t.e._runPostChainActions?.(); return { fluege: t.fluege, hand: [...t.ps.hand] }; },
  // Zerstören mit Rückkehr-Marke
  zerstoerenMarke: async () => { const t = szene(true); t.stelle('Bird', 0, 0); await t.e.sendBoardCardToDiscard(t.insts.Bird, {}); return { fluege: t.fluege, hand: [...t.ps.hand] }; },
  // Bounce zur Hand
  bounce: async () => { const t = szene(); t.ps.hand.push('Quick Attack'); t.stelle('Bird', 0, 0); await t.e.actionMoveCard(t.insts.Bird, 'hand', -1, -1, {}); return { fluege: t.fluege, hand: [...t.ps.hand] }; },
  // Karte aus Ablage / Deck / Gelöscht auf die Hand holen (Engine-Helfer)
  ablageZurHand: async () => { const t = szene(); t.ps.discardPile.push('Bird'); await t.e.addCardFromDiscardToHand(0, 'Bird', 0); return { fluege: t.fluege, hand: [...t.ps.hand] }; },
  deckZurHand: async () => { const t = szene(); await t.e.actionAddCardFromDeckToHand(0, 'Quick Attack', {}); return { fluege: t.fluege, hand: [...t.ps.hand] }; },
};
(async () => {
  const out = {};
  for (const [k, f] of Object.entries(SZENEN)) { try { out[k] = await f(); } catch (e) { out[k] = { fehler: String(e && e.stack || e) }; } }
  log('ERGEBNIS ' + JSON.stringify(out));
  process.exit(0);
})();
