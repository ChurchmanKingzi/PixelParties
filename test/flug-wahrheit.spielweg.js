'use strict';
// Hilfsprozess zu `flug-wahrheit.test.js` (kein eigener Test): der FLUG-WAHRHEITS-TEST. Für jede Kartensorte × jeden Abgangsweg × (eigene / fremde / Skulltop-markierte Karte) wird verglichen, wohin die Engine die Karte
// WIRKLICH gelegt hat (Stapel + Besitzer, Hand) mit dem, was der Client als Flug gemeldet bekam (`play_pile_transfer`: Ziel + Besitzer). Gibt `ERGEBNIS {…}` aus.
const { neu, H, log } = require('./spell-level-spielweg.spielweg.js');

// ECHTER Versand: der Helfer `neu` stellt `_broadcastEvent` stumm — hier läuft die echte Engine-Methode (samt Flug-Wahrheit) über einen aufzeichnenden Fake-Socket; aufgezeichnet wird, was der CLIENT bekäme.
function echt(t) {
  const proto = Object.getPrototypeOf(t.e);
  t.events = [];
  t.gs.players.forEach((p, i) => { p.socketId = 'S' + i; });
  t.e.io.to = (sid) => ({ emit(ev, d) { if (sid === 'S0' && ev === 'play_pile_transfer') t.events.push(d); } });
  t.e._broadcastEvent = proto._broadcastEvent;
}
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
  const vorher = stapel(t); echt(t);
  t.e.promptGeneric = async () => true;
  let fehler = null;
  try { await WEGE[weg](t, inst); } catch (e) { fehler = String(e && e.message || e); }
  const nachher = stapel(t);
  // wohin ist die Karte WIRKLICH gekommen? (Zuwächse gegenüber vorher, nur dieser Name)
  const ziel = [];
  for (const k of Object.keys(nachher)) if ((nachher[k][S.name] || 0) > (vorher[k]?.[S.name] || 0)) ziel.push(k);
  const quellen = Object.keys(vorher).filter(k => (vorher[k][S.name] || 0) > (nachher[k]?.[S.name] || 0));
  const fluege = t.events.filter(e => e.cardName === S.name || e.cardName == null).map(e => `${e.from}>${e.to}@${e.toOwner ?? e.owner}`);
  return { ziel, fluege, fehler, abw: t.e._flugAbweichungen || [], quellen, von: t.events.filter(e => e.cardName === S.name || e.cardName == null).map(e => `${e.from}@${e.fromOwner ?? e.owner}`) };
}
function stapel(t) {
  const out = {};
  t.gs.players.forEach((p, i) => {
    for (const [k, arr] of [['discard', p.discardPile], ['deleted', p.deletedPile], ['hand', p.hand], ['deck', p.mainDeck], ['potionDeck', p.potionDeck]]) {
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
  const ps = t.gs.players[0]; ps.heroes[0].hp -= 50;   // Heal braucht ein legales Ziel (Entscheidung 178)
  if (herkunft === 'eigen') { ps.hand.push(NAME); t.e._trackCard(NAME, 0, 'hand', -1, -1); }
  else { t.gs.players[1].discardPile.push(NAME); await t.e.addCardFromDiscardToHand(0, NAME, 1, { source: 'Test' }); if (herkunft === 'markiert') t.e.skulltopMarkieren(0, ps.hand.length - 1); }
  const vorher = stapel(t); echt(t);
  t.e.promptGeneric = async () => true; let fehler = null;
  try {
    if (weg === 'abwerfen') await t.e.actionDiscardHandCard(0, NAME, 0);
    else { const ok = await H.doPlaySpell(t.room, 0, { cardName: NAME, handIndex: 0, heroIdx: 0 }); await t.e._runPostChainActions?.(); if (!ok) fehler = 'nicht gespielt'; }
  } catch (e) { fehler = String(e && e.message || e); }
  const nachher = stapel(t); const ziel = [];
  for (const k of Object.keys(nachher)) if (!k.startsWith('hand') && (nachher[k][NAME] || 0) > (vorher[k]?.[NAME] || 0)) ziel.push(k);
  const quellen = Object.keys(vorher).filter(k => (vorher[k][NAME] || 0) > (nachher[k]?.[NAME] || 0));
  return { quellen, von: t.events.filter(e => e.cardName === NAME).map(e => `${e.from}@${e.fromOwner ?? e.owner}`), ziel, fluege: t.events.filter(e => e.cardName === NAME).map(e => `${e.from}>${e.to}@${e.toOwner ?? e.owner}`), fehler, abw: t.e._flugAbweichungen || [] };
}
// ── STAPEL-WEGE (Future-Proof, 16.12.2026): `legeInStapel` mit Flug von JEDEM Stapel in JEDEN Stapel × jede Umleitungsregel × Besitzer des Ziel-Stapels. Das deckt auch Wege, die es noch nicht gibt
//    (Gelöscht → Deck, Ablage → Deck, Deck → Gelöscht …): der Flug muss dort enden, wo das Stapel-Tor die Karte hinlegt. ──
const VON = ['hand', 'deleted', 'discard', 'deck', 'support'];
const NACH = { discard: ['keine', 'forsaken', 'root', 'skulltop_hand', 'skulltop_brett'], deleted: ['keine', 'forsaken'], deck: ['keine', 'skulltop_buch'], potionDeck: ['keine', 'skulltop_buch'] };
async function stapelLauf(nach, regel, von, besitzer) {
  const NAME = regel === 'root' ? 'Afflicted Pests' : 'Heal';
  const t = neu({ handA: [], phase: 3 }); t.gs.currentPhase = 3; t.gs.activePlayer = 0;
  for (let i = 0; i < 2; i++) { t.e._installHandRevealInterceptor(i); t.e._geloeschtVerfolgen(i); t.e._ablageVerfolgen?.(i); t.e._installDeckSchutz?.(i); }
  const ps = t.gs.players[besitzer];
  if (regel === 'forsaken') { ps._discardToDeleteActive = true; t.e._ablageUmleitungVerfolgen(besitzer); }
  if (regel === 'root') { t.gs.players[0].supportZones[0][0] = ['The Root of all Evil']; const r = t.e._trackCard('The Root of all Evil', 0, 'support', 0, 0); r.zone = 'support'; }
  if (regel === 'skulltop_hand') t.e._skulltopMerken(NAME, besitzer);
  if (regel === 'skulltop_brett') t.e._skulltopBuchen(0, NAME, 'brett');
  if (regel === 'skulltop_buch') t.e._skulltopBuchen(0, NAME, 'hand');
  const vorher = stapel(t); echt(t);
  let fehler = null;
  try { t.e.legeInStapel(besitzer, nach, NAME, { flug: { von, ...(besitzer !== 0 ? { fromOwner: 0, toOwner: besitzer } : {}) } }); } catch (e) { fehler = String(e && e.message || e); }
  const nachher = stapel(t); const ziel = [];
  for (const k of Object.keys(nachher)) if ((nachher[k][NAME] || 0) > (vorher[k]?.[NAME] || 0)) ziel.push(k);
  return { ziel, fluege: t.events.filter(e => e.cardName === NAME).map(e => `${e.from}>${e.to}@${e.toOwner ?? e.owner}`), fehler, abw: t.e._flugAbweichungen || [] };
}
// Mulligan (Hand → Deck): markierte Karten bleiben auf der Hand, der Flug darf kein Deck zeigen
async function mulliganLauf(herkunft) {
  const NAME = 'Heal';
  const t = neu({ handA: [], phase: 3 }); t.gs.currentPhase = 3; t.gs.activePlayer = 0;
  for (let i = 0; i < 2; i++) { t.e._installHandRevealInterceptor(i); t.e._geloeschtVerfolgen(i); t.e._ablageVerfolgen?.(i); t.e._installDeckSchutz?.(i); }
  const ps = t.gs.players[0]; ps.hand.push(NAME); t.e._trackCard(NAME, 0, 'hand', -1, -1);
  if (herkunft === 'markiert') t.e.skulltopMarkieren(0, 0);
  const vorher = stapel(t); echt(t); let fehler = null;
  try { await t.e.actionMulliganCards(0, [NAME], [0]); } catch (e) { fehler = String(e && e.message || e); }
  const nachher = stapel(t); const ziel = [];
  for (const k of Object.keys(nachher)) if ((nachher[k][NAME] || 0) > (vorher[k]?.[NAME] || 0)) ziel.push(k);
  return { ziel, fluege: t.events.filter(e => e.cardName === NAME).map(e => `${e.from}>${e.to}@${e.toOwner ?? e.owner}`), fehler, abw: t.e._flugAbweichungen || [] };
}
// Mill-Animationen (Deck → Ablage): Karten, die das Stapel-Tor in den Gelöscht-Stapel leitet, fliegen im Löschmodus
async function millLauf(regel, ereignis) {
  const t = neu({ handA: [], phase: 3 });
  for (let i = 0; i < 2; i++) { t.e._installHandRevealInterceptor(i); t.e._geloeschtVerfolgen(i); }
  if (regel === 'forsaken') { t.gs.players[0]._discardToDeleteActive = true; t.e._ablageUmleitungVerfolgen(0); }
  if (regel === 'root') { t.gs.players[0].supportZones[0][0] = ['The Root of all Evil']; const r = t.e._trackCard('The Root of all Evil', 0, 'support', 0, 0); r.zone = 'support'; }
  const proto = Object.getPrototypeOf(t.e); const raus = [];
  t.gs.players.forEach((p, i) => { p.socketId = 'S' + i; });
  t.e.io.to = (sid) => ({ emit(ev, d) { if (sid === 'S0' && ev === ereignis) raus.push({ namen: d.cardNames, loeschen: !!d.deleteMode }); } });
  t.e._broadcastEvent = proto._broadcastEvent;
  t.e._broadcastEvent(ereignis, { owner: 0, cardNames: ['Heal', 'Afflicted Pests'] });
  return { raus };
}
(async () => {
  const out = {};
  for (const sorte of Object.keys(SORTEN)) for (const weg of GUELTIG[sorte]) for (const herkunft of ['eigen', 'fremd', 'markiert']) {
    const k = `${sorte}|${weg}|${herkunft}`;
    try { out[k] = await lauf(sorte, weg, herkunft); } catch (e) { out[k] = { fehler: String(e && e.stack || e) }; }
  }
  for (const weg of ['abwerfen', 'spielen']) for (const herkunft of ['eigen', 'fremd', 'markiert']) { const k = `hand|${weg}|${herkunft}`; try { out[k] = await handLauf(weg, herkunft); } catch (e) { out[k] = { fehler: String(e && e.stack || e) }; } }
  for (const nach of Object.keys(NACH)) for (const regel of NACH[nach]) for (const von of VON) for (const besitzer of [0, 1]) {
    const k = `stapel|${von}>${nach}|${regel}|bes${besitzer}`; try { out[k] = await stapelLauf(nach, regel, von, besitzer); } catch (e) { out[k] = { fehler: String(e && e.stack || e) }; }
  }
  for (const h of ['eigen', 'markiert']) { const k = `mulligan|${h}`; try { out[k] = await mulliganLauf(h); } catch (e) { out[k] = { fehler: String(e && e.stack || e) }; } }
  for (const ereignis of ['deck_to_discard_animation', 'mill_center_reveal']) for (const regel of ['keine', 'forsaken', 'root']) out[`mill|${ereignis}|${regel}`] = await millLauf(regel, ereignis);
  log('ERGEBNIS ' + JSON.stringify(out));
  process.exit(0);
})();
