'use strict';
// Hilfsprozess zu `flug-wahrheit.test.js` (kein eigener Test): der FLUG-WAHRHEITS-TEST. Für jede Kartensorte × jeden Abgangsweg × (eigene / fremde / Skulltop-markierte Karte) wird verglichen, wohin die Engine die Karte
// WIRKLICH gelegt hat (Stapel + Besitzer, Hand) mit dem, was der Client als Flug gemeldet bekam (`play_pile_transfer`: Ziel + Besitzer). Gibt `ERGEBNIS {…}` aus.
const { neu, H, log } = require('./spell-level-spielweg.spielweg.js');

const SORTEN = {
  kreatur: { name: 'Afflicted Pests', zone: 'support', typ: 'Creature' },
  ausruestung: { name: 'Communication Device', zone: 'support', typ: 'Artifact' },
  surprise: { name: 'Booby Trap', zone: 'surprise', typ: 'Surprise' },
  area: { name: 'Gloomy Village', zone: 'area', typ: 'Area' },
};
const WEGE = {
  zerstoeren: async (t, inst) => { await t.e.actionDestroyCard({ name: 'Fremd', owner: 1 }, inst, { sourceOwner: 1 }); },
  ablegen: async (t, inst) => { await t.e.sendBoardCardToDiscard(inst, { source: { name: 'Fremd', owner: 1 }, sourceOwner: 1 }); },
  verschieben_ablage: async (t, inst) => { await t.e.actionMoveCard(inst, 'discard', -1, -1, { source: { name: 'Fremd', owner: 1 }, sourceOwner: 1 }); },
  verschieben_geloescht: async (t, inst) => { await t.e.actionMoveCard(inst, 'deleted', -1, -1, { source: { name: 'Fremd', owner: 1 }, sourceOwner: 1 }); },
  bounce_hand: async (t, inst) => { await t.e.actionMoveCard(inst, 'hand', -1, -1, { source: { name: 'Fremd', owner: 1 }, sourceOwner: 1 }); },
  schadenstod: async (t, inst) => { await t.e.actionDealCreatureDamage({ name: 'Fireball', owner: 1 }, inst, 9999, 'other', { sourceOwner: 1 }); await t.e._runPostChainActions?.(); },
  heldentod: async (t, inst) => { const h = t.gs.players[0].heroes[0]; h.hp = 0; await t.e.handleHeroDeathCleanup(h); },
  area_entfernen: async (t, inst) => { await t.e.removeArea(inst, 'Fremd', { skipProtection: true }); },
  area_loeschen: async (t, inst) => { await t.e.deleteArea(inst, 'Fremd', { skipProtection: true }); },
};
const GUELTIG = {
  kreatur: ['zerstoeren', 'ablegen', 'verschieben_ablage', 'verschieben_geloescht', 'bounce_hand', 'schadenstod'],
  ausruestung: ['zerstoeren', 'ablegen', 'verschieben_ablage', 'verschieben_geloescht', 'bounce_hand', 'heldentod'],
  surprise: ['zerstoeren', 'ablegen', 'verschieben_ablage', 'verschieben_geloescht', 'bounce_hand'],
  area: ['area_entfernen', 'area_loeschen', 'zerstoeren'],
};

async function lauf(sorte, weg, herkunft) {
  const S = SORTEN[sorte];
  const t = neu({ handA: [], phase: 3 }); t.gs.currentPhase = 3; t.gs.activePlayer = 0;
  for (let i = 0; i < 2; i++) { t.e._installHandRevealInterceptor(i); t.e._geloeschtVerfolgen(i); t.e._ablageVerfolgen?.(i); }
  const ps = t.gs.players[0];
  let inst;
  if (S.zone === 'support') { ps.supportZones[0][0] = [S.name]; inst = t.e._trackCard(S.name, 0, 'support', 0, 0); }
  else if (S.zone === 'surprise') { ps.surpriseZones[0] = [S.name]; inst = t.e._trackCard(S.name, 0, 'surprise', 0, -1); inst.faceDown = true; }
  else { t.gs.areaZones = [[S.name], []]; inst = t.e._trackCard(S.name, 0, 'area', -1, -1); }
  inst.zone = S.zone; inst.turnPlayed = 0;
  if (herkunft !== 'eigen') inst.originalOwner = 1;                            // fremde Karte (gestohlen / aus der Gegner-Ablage geholt)
  if (herkunft === 'markiert') inst.counters._skulltop = true;
  const vorher = stapel(t); t.events = []; const bc = t.e._broadcastEvent; t.e._broadcastEvent = (n, d) => { if (n === 'play_pile_transfer') t.events.push(d); return bc(n, d); };
  t.e.promptGeneric = async () => true;
  let fehler = null;
  try { await WEGE[weg](t, inst); } catch (e) { fehler = String(e && e.message || e); }
  const nachher = stapel(t);
  // wohin ist die Karte WIRKLICH gekommen? (Zuwächse gegenüber vorher, nur dieser Name)
  const ziel = [];
  for (const k of Object.keys(nachher)) if ((nachher[k][S.name] || 0) > (vorher[k]?.[S.name] || 0)) ziel.push(k);
  const fluege = t.events.filter(e => e.cardName === S.name || e.cardName == null).map(e => `${e.from}>${e.to}@${e.toOwner ?? e.owner}`);
  return { ziel, fluege, fehler };
}
function stapel(t) {
  const out = {};
  t.gs.players.forEach((p, i) => {
    for (const [k, arr] of [['discard', p.discardPile], ['deleted', p.deletedPile], ['hand', p.hand], ['deck', p.mainDeck]]) {
      const c = {}; for (const n of (arr || [])) c[n] = (c[n] || 0) + 1; out[`${k}@${i}`] = c;
    }
  });
  return out;
}
// ── Handkarten: Abwerfen und Spielen (Zauber) — eigene / fremde (aus der Gegner-Ablage) / markierte Karte ──
async function handLauf(weg, herkunft) {
  const NAME = weg === 'spielen' ? 'Heal' : 'Quick Attack';
  const t = neu({ handA: [], phase: 3, abilA: { 0: ['Support Magic', 'Support Magic'] } }); t.gs.currentPhase = 3; t.gs.activePlayer = 0;
  for (let i = 0; i < 2; i++) { t.e._installHandRevealInterceptor(i); t.e._geloeschtVerfolgen(i); t.e._ablageVerfolgen?.(i); }
  const ps = t.gs.players[0];
  if (herkunft === 'eigen') { ps.hand.push(NAME); t.e._trackCard(NAME, 0, 'hand', -1, -1); }
  else { t.gs.players[1].discardPile.push(NAME); await t.e.addCardFromDiscardToHand(0, NAME, 1, { source: 'Test' }); if (herkunft === 'markiert') t.e.skulltopMarkieren(0, ps.hand.length - 1); }
  const vorher = stapel(t); t.events = []; const bc = t.e._broadcastEvent; t.e._broadcastEvent = (n, d) => { if (n === 'play_pile_transfer') t.events.push(d); return bc(n, d); };
  t.e.promptGeneric = async () => true; let fehler = null;
  try {
    if (weg === 'abwerfen') await t.e.actionDiscardHandCard(0, NAME, 0);
    else { const ok = await H.doPlaySpell(t.room, 0, { cardName: NAME, handIndex: 0, heroIdx: 0 }); await t.e._runPostChainActions?.(); if (!ok) fehler = 'nicht gespielt'; }
  } catch (e) { fehler = String(e && e.message || e); }
  const nachher = stapel(t); const ziel = [];
  for (const k of Object.keys(nachher)) if (!k.startsWith('hand') && (nachher[k][NAME] || 0) > (vorher[k]?.[NAME] || 0)) ziel.push(k);
  return { ziel, fluege: t.events.filter(e => e.cardName === NAME).map(e => `${e.from}>${e.to}@${e.toOwner ?? e.owner}`), fehler };
}
(async () => {
  const out = {};
  for (const sorte of Object.keys(SORTEN)) for (const weg of GUELTIG[sorte]) for (const herkunft of ['eigen', 'fremd', 'markiert']) {
    const k = `${sorte}|${weg}|${herkunft}`;
    try { out[k] = await lauf(sorte, weg, herkunft); } catch (e) { out[k] = { fehler: String(e && e.stack || e) }; }
  }
  for (const weg of ['abwerfen', 'spielen']) for (const herkunft of ['eigen', 'fremd', 'markiert']) { const k = `hand|${weg}|${herkunft}`; try { out[k] = await handLauf(weg, herkunft); } catch (e) { out[k] = { fehler: String(e && e.stack || e) }; } }
  log('ERGEBNIS ' + JSON.stringify(out));
  process.exit(0);
})();
