'use strict';
// Hilfsprozess zu `homecoming.test.js` (kein eigener Test): spielt Homecoming über die echten Wege der Engine (Ablegen/Löschen/Bounce über `actionMoveCard`/`sendBoardCardToDiscard`,
// Schadenstod über `actionDealCreatureDamage`, Opfer über `opfereKreatur`, Diebstahl über `actionTransferCreature`) mit dem echten Hand-Fenster „Kreatur verlässt das Brett" und gibt den
// Stand als eine Zeile `ERGEBNIS {…}` aus. Eigener Prozess, weil der geladene Server Zeitgeber offen hält.
const { neu, log } = require('./spell-level-spielweg.spielweg.js');
const HC = 'Homecoming';

function szene({ hand = {}, board = {}, antwort = null } = {}) {
  const t = neu({ handA: hand[0] || [], handB: hand[1] || [], phase: 3 });
  t.events = [];
  t.e._broadcastEvent = (n, d) => t.events.push({ n, ...d });
  // Magic Arts: Wirker der Reaktion (Level 0 braucht nur einen Helden mit der Schule; Held 0 beider Seiten)
  for (const pi of [0, 1]) { t.gs.players[pi].abilityZones[0][0] = ['Magic Arts']; t.e._trackCard('Magic Arts', pi, 'ability', 0, 0); }
  t.insts = {};
  const stelle = (pi, liste) => liste.forEach(([name, hi, si]) => { t.gs.players[pi].supportZones[hi][si] = [name]; const i = t.e._trackCard(name, pi, 'support', hi, si); i.zone = 'support'; i.turnPlayed = 0; t.insts[pi + name] = i; });
  stelle(0, board[0] || []); stelle(1, board[1] || []);
  // Handkarten brauchen Instanzen
  for (const pi of [0, 1]) for (const n of t.gs.players[pi].hand) t.e._trackCard(n, pi, 'hand', -1, -1);
  if (antwort) { const a0 = t.antwort; t.antwort = (pi, cfg) => antwort(t, pi, cfg, a0); }
  return t;
}
const brett = (t, pi) => { const o = []; t.gs.players[pi].supportZones.forEach((h, hi) => h.forEach((z, si) => { if (z.length) o.push(z[0] + '@' + hi + si); })); return o; };
const zustand = (t, extra = {}) => ({
  brettA: brett(t, 0), brettB: brett(t, 1), handA: [...t.ps.hand], handB: [...t.pb.hand], ablageA: [...t.ps.discardPile], ablageB: [...t.pb.discardPile],
  geloeschtA: [...t.ps.deletedPile], geloeschtB: [...t.pb.deletedPile], deckA: t.ps.mainDeck.length, deckB: t.pb.mainDeck.length,
  fragen: t.fragen.map(f => f.pi + ':' + f.titel + '/' + f.typ + (f.fenster ? '/fenster' : '')),
  fluege: t.events.filter(e => e.n === 'play_pile_transfer').map(e => ({ von: e.from, nach: e.to, idx: e.toHandIdx ?? null, groesse: e.finalHandSize ?? null, stil: e.flightStyle || null })),
  heim: t.events.filter(e => e.n === 'play_homecoming').map(e => ({ o: e.owner, h: e.heroIdx, z: e.zoneSlot })), ...extra,
});

const SZENEN = {
  // Eigene Kreatur wird abgelegt (Effekt): Homecoming (Hand von A) holt sie auf die Hand von A
  ablegenEigene: async () => {
    const t = szene({ hand: { 0: [HC] }, board: { 0: [['Bird', 0, 0]] } });
    await t.e.sendBoardCardToDiscard(t.insts['0Bird'], {});
    return zustand(t);
  },
  // Der Gegner (B) hält Homecoming: er darf es auf MEINE Kreatur spielen; sie geht zu MEINER Hand (ursprünglicher Besitzer)
  gegnerHoltHeim: async () => {
    const t = szene({ hand: { 1: [HC] }, board: { 0: [['Bird', 0, 0]] } });
    await t.e.sendBoardCardToDiscard(t.insts['0Bird'], {});
    return zustand(t);
  },
  // Schadenstod (Batch): die Kreatur stirbt, Homecoming bringt sie auf die Hand
  schadenstod: async () => {
    const t = szene({ hand: { 0: [HC] }, board: { 0: [['Bird', 0, 0]] } });
    let amBrett = null;
    const a0 = t.antwort; t.antwort = (pi, cfg) => { if (cfg?.type === 'confirm') amBrett = brett(t, 0); return a0(pi, cfg); };
    await t.e.actionDealCreatureDamage('Test', t.insts['0Bird'], 9999, 'other', { sourceOwner: 1 });
    await t.e._runPostChainActions?.();
    return zustand(t, { amBrettBeiFrage: amBrett });
  },
  // Löschen (Gelöscht-Stapel): statt zu Gelöscht geht sie zur Hand
  loeschen: async () => {
    const t = szene({ hand: { 0: [HC] }, board: { 0: [['Bird', 0, 0]] } });
    await t.e.actionMoveCard(t.insts['0Bird'], 'deleted', -1, -1, {});
    return zustand(t);
  },
  // Zurück ins Deck: stattdessen auf die Hand
  insDeck: async () => {
    const t = szene({ hand: { 0: [HC] }, board: { 0: [['Bird', 0, 0]] } });
    await t.e.actionMoveCard(t.insts['0Bird'], 'deck', -1, -1, {});
    return zustand(t);
  },
  // Bounce zur eigenen Hand: Homecoming wird nicht einmal angeboten (nichts würde sich ändern)
  bounceEigene: async () => {
    const t = szene({ hand: { 0: [HC] }, board: { 0: [['Bird', 0, 0]] } });
    await t.e.actionMoveCard(t.insts['0Bird'], 'hand', -1, -1, {});
    return zustand(t);
  },
  // Gestohlene Kreatur (Besitzer A, Kontrolleur B) stirbt: sie geht zur Hand von A, nicht von B
  gestohlenStirbt: async () => {
    const t = szene({ hand: { 1: [HC] }, board: { 0: [['Bird', 0, 0]] } });
    const r = await t.e.actionTransferCreature(t.insts['0Bird'], 1, 0, 0, { source: 'Test' });
    const i = t.insts['0Bird'];
    const vorher = { kontrolleur: i.controller ?? i.owner, besitzer: t.e.kartenBesitzerVon(i), ok: !!r?.success };
    await t.e.sendBoardCardToDiscard(i, {});
    return zustand(t, { vorher });
  },
  // Gestohlene Kreatur wird zur Hand ihres Kontrolleurs gebounct: Homecoming (bei B) lenkt sie zum Besitzer A um
  gestohlenBounce: async () => {
    const t = szene({ hand: { 1: [HC] }, board: { 0: [['Bird', 0, 0]] } });
    await t.e.actionTransferCreature(t.insts['0Bird'], 1, 0, 0, { source: 'Test' });
    await t.e.actionMoveCard(t.insts['0Bird'], 'hand', -1, -1, {});
    return zustand(t);
  },
  // Opfer: die Kreatur wird geopfert (Opfer-Zähler läuft), Homecoming holt sie heim
  opfer: async () => {
    const t = szene({ hand: { 0: [HC] }, board: { 0: [['Bird', 0, 0]] } });
    await t.e.opfereKreatur(t.insts['0Bird'], { name: 'Test', owner: 0 }, {});
    return zustand(t, { opfer: t.ps._creaturesSacrificedThisTurn || 0 });
  },
  // Ohne Homecoming in der Hand: kein Fenster, keine Frage
  ohneKarte: async () => {
    const t = szene({ board: { 0: [['Bird', 0, 0]] } });
    await t.e.sendBoardCardToDiscard(t.insts['0Bird'], {});
    return zustand(t);
  },
  // Antwort „Nein": die Kreatur geht normal in die Ablage, Homecoming bleibt auf der Hand
  abgelehnt: async () => {
    const t = szene({ hand: { 0: [HC] }, board: { 0: [['Bird', 0, 0]] }, antwort: (t, pi, cfg) => (cfg?.type === 'confirm' ? { confirmed: false } : null) });
    await t.e.sendBoardCardToDiscard(t.insts['0Bird'], {});
    return zustand(t);
  },
  // Zwei Homecoming (A hat eins, B hat eins): höchstens EINE Reaktion je Abgang, der Kontrolleur zuerst
  zweiKarten: async () => {
    const t = szene({ hand: { 0: [HC], 1: [HC] }, board: { 0: [['Bird', 0, 0]] } });
    await t.e.sendBoardCardToDiscard(t.insts['0Bird'], {});
    return zustand(t);
  },
  // Zwei Kreaturen nacheinander: je ein eigenes Fenster (zweite Karte in der Hand)
  zweiAbgaenge: async () => {
    const t = szene({ hand: { 0: [HC, HC] }, board: { 0: [['Bird', 0, 0], ['Royal Corgi', 0, 1]] } });
    await t.e.sendBoardCardToDiscard(t.insts['0Bird'], {});
    await t.e.sendBoardCardToDiscard(t.insts['0Royal Corgi'], {});
    return zustand(t);
  },
  // Eine Nicht-Kreatur (Artifact an einem Helden) löst nichts aus
  artifactKeinFenster: async () => {
    const t = szene({ hand: { 0: [HC] }, board: { 0: [['Bird', 0, 0]] } });
    t.gs.players[0].supportZones[0][1] = ['Wooden Sword']; const a = t.e._trackCard('Wooden Sword', 0, 'support', 0, 1); a.zone = 'support';
    await t.e.sendBoardCardToDiscard(a, {});
    return zustand(t);
  },
  // Ein Token ist keine Karte: verlässt er das Brett, öffnet sich kein Fenster
  tokenKeinFenster: async () => {
    const t = szene({ hand: { 0: [HC] }, board: { 0: [['Invader Token', 0, 0]] } });
    await t.e.sendBoardCardToDiscard(t.insts['0Invader Token'], {});
    return zustand(t);
  },
  // Umsetzen auf dem Brett (Diebstahl) ist kein Abgang
  umsetzenKeinFenster: async () => {
    const t = szene({ hand: { 0: [HC], 1: [HC] }, board: { 0: [['Bird', 0, 0]] } });
    await t.e.actionTransferCreature(t.insts['0Bird'], 1, 0, 0, { source: 'Test' });
    return zustand(t);
  },
};

(async () => {
  const out = {};
  for (const [k, f] of Object.entries(SZENEN)) {
    try { out[k] = await f(); } catch (e) { out[k] = { fehler: String(e && e.stack || e) }; }
  }
  log('ERGEBNIS ' + JSON.stringify(out));
  process.exit(0);
})();
