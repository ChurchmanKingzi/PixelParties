'use strict';
// Hilfsprozess zu `skulltop-castle.test.js` (kein eigener Test): Skulltop Castle über die ECHTEN Wege (`activateAreaEffect`, Hand-Abwurf, `doPlayCreature`, Zerstören, Heldentod, Mischen).
const { neu, H, log } = require('./spell-level-spielweg.spielweg.js');
const AREA = 'Skulltop Castle', ZAUBER = 'Heal', KREATUR = 'Bird';

function szene({ discardB = [ZAUBER, 'Quick Attack', KREATUR], handA = [], discardA = [], phase = 2 } = {}) {
  const t = neu({ handA, discardB, phase });
  for (let i = 0; i < t.gs.players.length; i++) { t.e._installHandRevealInterceptor(i); t.e._geloeschtVerfolgen(i); t.e._ablageVerfolgen?.(i); }   // wie im echten Spiel: Splice-Abfang der Hand, Ablage-/Gelöscht-Wächter
  t.gs.currentPhase = phase; t.gs.activePlayer = 0; t.gs.players[0].discardPile.push(...discardA);
  for (const n of handA) t.e._trackCard(n, 0, 'hand', -1, -1);
  t.gs.areaZones = [[AREA], []];
  const a = t.e._trackCard(AREA, 0, 'area', -1, -1); a.zone = 'area'; t.area = a;
  t.events = []; t.e._broadcastEvent = (n, d) => t.events.push({ n, ...d });
  return t;
}
const nimm = async (t, name) => {
  t.e.promptGeneric = async (pi, cfg) => (cfg.type === 'cardGallery' ? { cardName: name } : null);
  return t.e.activateAreaEffect(0, 0, AREA);
};
const flug = (t) => t.events.filter(e => e.n === 'play_pile_transfer').map(e => `${e.from}>${e.to}${e.flightStyle ? '~' + e.flightStyle : ''}${e.toHandIdx != null ? '#' + e.toHandIdx : ''}`);

const SZENEN = {
  // Aktivieren: Karte aus der Ablage des Gegners auf die Hand, markiert, Besitzer bleibt der Gegner; Flug mit Arkan-Stil; Sperre belegt
  nehmen: async () => {
    const t = szene(); const ok = await nimm(t, ZAUBER);
    const ps = t.gs.players[0], inst = t.e.cardInstances.find(c => c.zone === 'hand' && c.owner === 0 && c.name === ZAUBER);
    return { ok, hand: [...ps.hand], ablageB: [...t.gs.players[1].discardPile], marke: { ...ps._skulltopHand }, besitzer: inst?.originalOwner, flug: flug(t), hopt: Object.entries(t.gs.hoptUsed || {}).find(([k]) => k.startsWith(`area-effect:${AREA}:0:`))?.[1] };
  },
  keinAngebot: async () => {
    const t = szene({ discardB: [] }); let n = 0; t.e.promptGeneric = async () => { n++; return null; };
    const leer = await t.e.activateAreaEffect(0, 0, AREA);
    const t2 = szene(); t2.gs.players[0].handLocked = true; t2.e.handZugangGesperrt = () => true; let m = 0; t2.e.promptGeneric = async () => { m++; return null; };
    const gesperrt = await t2.e.activateAreaEffect(0, 0, AREA);
    return { leer, fragenLeer: n, gesperrt, fragenGesperrt: m };
  },
  abbrechen: async () => {
    const t = szene(); t.e.promptGeneric = async (pi, cfg) => ({ cancelled: true }); await t.e.activateAreaEffect(0, 0, AREA);
    return { hand: [...t.gs.players[0].hand], ablageB: [...t.gs.players[1].discardPile], hopt: Object.entries(t.gs.hoptUsed || {}).find(([k]) => k.startsWith(`area-effect:${AREA}:0:`))?.[1] ?? null };
  },
  gegnerNimmt: async () => {   // die Area liegt bei Spieler 0; Spieler 1 nimmt aus der Ablage von Spieler 0 (eigene Sperre)
    const t = szene({ discardB: [], discardA: ['Quick Attack'] }); t.gs.activePlayer = 1;
    t.e.promptGeneric = async (pi, cfg) => (cfg.type === 'cardGallery' ? { cardName: 'Quick Attack' } : null);
    const ok = await t.e.activateAreaEffect(1, 0, AREA);
    return { ok, handB: [...t.gs.players[1].hand], ablageA: [...t.gs.players[0].discardPile], markeB: { ...t.gs.players[1]._skulltopHand }, hopt1: Object.entries(t.gs.hoptUsed || {}).find(([k]) => k.startsWith(`area-effect:${AREA}:1:`))?.[1], hopt0: Object.entries(t.gs.hoptUsed || {}).find(([k]) => k.startsWith(`area-effect:${AREA}:0:`))?.[1] ?? null };
  },
  // Abwerfen aus der Hand: die markierte Karte wird im Gelöscht-Stapel des BESITZERS abgelegt, nicht in der Ablage; eine EIGENE Kopie gleichen Namens daneben geht normal in die eigene Ablage
  abwerfen: async () => {
    const t = szene({ handA: [ZAUBER] });                                // eigene Kopie auf Platz 0
    await nimm(t, ZAUBER);                                               // markierte Kopie auf Platz 1
    const ps = t.gs.players[0];
    await t.e.actionDiscardHandCard(0, ZAUBER, 1);                       // die markierte
    const nachMarkiert = { ablageA: [...ps.discardPile], geloeschtB: [...t.gs.players[1].deletedPile], ablageB: [...t.gs.players[1].discardPile], hand: [...ps.hand], marke: { ...ps._skulltopHand } };
    await t.e.actionDiscardHandCard(0, ZAUBER, 0);                       // die eigene
    return { nachMarkiert, danach: { ablageA: [...ps.discardPile], geloeschtA: [...ps.deletedPile], geloeschtB: [...t.gs.players[1].deletedPile] } };
  },
  // Marke folgt der Karte durch Hand-Splices (davor eine Karte entfernt → Platz rückt nach)
  spliceWandert: async () => {
    const t = szene({ handA: ['Quick Attack', ZAUBER] }); await nimm(t, KREATUR);   // Hand: QA, Heal, Pests(markiert, Platz 2)
    const ps = t.gs.players[0]; ps.hand.splice(0, 1);                                // QA weg → Pests auf Platz 1
    return { hand: [...ps.hand], marke: { ...ps._skulltopHand } };
  },
  // Spielen auf das Brett: die Marke reist mit (`inst.counters._skulltop`); Zerstören → Gelöscht-Stapel des Besitzers, Flug zum Gelöscht-Stapel
  brett: async () => {
    const t = szene(); await nimm(t, KREATUR);
    const ps = t.gs.players[0]; ps.heroes[0].hp = 400;
    t.gs.players[0].supportZones = [[[], [], []], [[], [], []], [[], [], []]];
    t.gs.currentPhase = 3; const gespielt = await H.doPlayCreature(t.room, 0, { cardName: KREATUR, handIndex: ps.hand.indexOf(KREATUR), heroIdx: 0, zoneSlot: 0 });
    const inst = t.e.cardInstances.find(c => c.name === KREATUR && c.zone === 'support');
    const marke = !!inst?.counters?._skulltop;
    t.events.length = 0;
    if (inst) await t.e.actionDestroyCard({ name: 'Fremd', owner: 1 }, inst, { sourceOwner: 1 });
    return { gespielt, marke, flug: flug(t), geloeschtB: [...t.gs.players[1].deletedPile], ablageB: [...t.gs.players[1].discardPile], ablageA: [...ps.discardPile] };
  },
  // Schadenstod und Heldentod (Ausrüstung): ebenfalls Gelöscht
  tod: async () => {
    const t = szene(); const ps = t.gs.players[0];
    ps.supportZones[0][0] = [KREATUR]; const k = t.e._trackCard(KREATUR, 0, 'support', 0, 0); k.zone = 'support'; k.originalOwner = 1; k.counters._skulltop = true;
    await t.e.actionDealCreatureDamage({ name: 'Fireball', owner: 1 }, k, 9999, 'other', { sourceOwner: 1 }); await t.e._runPostChainActions?.();
    ps.supportZones[0][1] = ['Communication Device']; const a = t.e._trackCard('Communication Device', 0, 'support', 0, 1); a.zone = 'support'; a.originalOwner = 1; a.counters._skulltop = true;
    ps.heroes[0].hp = 0; await t.e.handleHeroDeathCleanup(ps.heroes[0]);
    return { geloeschtB: [...t.gs.players[1].deletedPile], ablageB: [...t.gs.players[1].discardPile], ablageA: [...ps.discardPile] };
  },
  // Nicht ins Deck mischbar: Hand-Plätze mit Marke, Namensliste, Hand-Rückgabe, Brett-Bounce
  mischen: async () => {
    const t = szene({ handA: [ZAUBER] }); await nimm(t, ZAUBER);                   // Platz 0 eigene Heal, Platz 1 markierte Heal
    const ps = t.gs.players[0];
    const plaetze = t.e.shuffleBackEligibleHandSlots(0), namen = t.e.shuffleBackEligibleHandCards(0, [ZAUBER, ZAUBER]);
    const rueck = t.e.returnHandCardToDeck(0, ZAUBER, 1), rueckEigene = !!t.e.returnHandCardToDeck(0, ZAUBER, 0);
    const k = t.e.cardInstances.find(c => c.name === ZAUBER && c.zone === 'hand' && c.originalOwner === 1);
    k.zone = 'support'; k.counters._skulltop = true;
    const bounce = await require('../cards/effects/tengu-windstorm.js').bounceToDeck(t.e, k, 'top', 'Test');
    return { plaetze, namen, rueck, rueckEigene, handNachher: [...ps.hand], bounce, deckB: [...t.gs.players[1].mainDeck], instNoch: k.zone };
  },
  // Das Deck-Tor: egal wie eine markierte Karte ins Deck soll (legeInStapel, rohes push/unshift/splice, Mulligan), sie wird NICHT eingefügt und kehrt markiert auf die Hand zurück
  deckTor: async () => {
    const t = szene({ handA: [ZAUBER] }); await nimm(t, ZAUBER);                  // Platz 0 eigene Heal, Platz 1 markierte Heal
    const ps = t.gs.players[0], deck = () => [...ps.mainDeck];
    const out = {}; const vorher = deck().length;
    // 1) legeInStapel (wie ein Zurückmisch-Effekt, nachdem er die Karte aus der Hand genommen hat)
    ps.hand.splice(1, 1); t.e.legeInStapel(0, 'deck', ZAUBER, { mischen: true });
    out.legeInStapel = { hand: [...ps.hand], marke: { ...ps._skulltopHand }, deckPlus: deck().length - vorher };
    // 2) roh: push / unshift / splice-Einfügen
    for (const [k, f] of [['push', (n) => ps.mainDeck.push(n)], ['unshift', (n) => ps.mainDeck.unshift(n)], ['splice', (n) => ps.mainDeck.splice(0, 0, n)]]) {
      const i = ps.hand.length - 1; ps.hand.splice(i, 1); f(ZAUBER);                  // die markierte (letzter Platz) raus, roh einfügen
      out[k] = { hand: [...ps.hand], marke: { ...ps._skulltopHand }, deckPlus: deck().length - vorher };
    }
    // 3) Die EIGENE (unmarkierte) Kopie darf ins Deck; danach kein Eintrag mehr, der sie blockiert
    ps.hand.splice(0, 1); ps.mainDeck.push(ZAUBER);
    out.eigene = { deckPlus: deck().length - vorher, hand: [...ps.hand] };
    // 4) Mulligan-Weg: markierte Karte wird NICHT zurückgemischt
    await t.e.actionMulliganCards(0, [ZAUBER], [ps.hand.indexOf(ZAUBER)]);
    out.mulligan = { hand: [...ps.hand], marke: { ...ps._skulltopHand }, deckPlus: deck().length - vorher, deckB: [...t.gs.players[1].mainDeck], buch: JSON.stringify(ps._skulltopAbgang || null) };
    return out;
  },
  // Brettkarte mit Marke wird (roh) ins Deck gelegt, nachdem sie das Brett verlassen hat: bleibt draußen, kommt auf die Hand zurück
  deckTorBrett: async () => {
    const t = szene(); await nimm(t, KREATUR);
    const ps = t.gs.players[0]; t.gs.currentPhase = 3;
    await H.doPlayCreature(t.room, 0, { cardName: KREATUR, handIndex: ps.hand.indexOf(KREATUR), heroIdx: 0, zoneSlot: 0 });
    const inst = t.e.cardInstances.find(c => c.name === KREATUR && c.zone === 'support');
    const marke = !!inst?.counters?._skulltop; const vorher = ps.mainDeck.length;
    t.e._untrackCard(inst.id); ps.supportZones[0][0] = [];
    ps.mainDeck.push(KREATUR);
    return { marke, hand: [...ps.hand], markeHand: { ...ps._skulltopHand }, deckPlus: ps.mainDeck.length - vorher };
  },
  // Surprise: zurückgeholt, gesetzt, mit The-Yeeting-Weg (actionDestroyCard) zerstört → EIN Flug aus der Surprise Zone zum GELÖSCHT-Stapel des BESITZERS (nicht zu meiner Ablage); gelöscht beim Besitzer
  surprise: async () => {
    const SU = 'Booby Trap';
    const t = szene({ discardB: [SU] }); await nimm(t, SU);
    const ps = t.gs.players[0];
    const idx = ps.hand.indexOf(SU); ps.hand.splice(idx, 1);                          // aus der Hand …
    ps.surpriseZones[0] = [SU]; const inst = t.e._trackCard(SU, 0, 'surprise', 0, -1); inst.zone = 'surprise'; inst.faceDown = true;   // … in die Surprise Zone
    const marke = !!inst.counters?._skulltop; t.events.length = 0;
    await t.e.actionDestroyCard({ name: 'The Yeeting', owner: 0 }, inst, { sourceOwner: 0 });
    const fl = t.events.filter(e => e.n === 'play_pile_transfer').map(e => ({ von: e.from, nach: e.to, owner: e.owner, fromOwner: e.fromOwner ?? null, toOwner: e.toOwner ?? null }));
    return { marke, fl, geloeschtB: [...t.gs.players[1].deletedPile], ablageB: [...t.gs.players[1].discardPile], ablageA: [...ps.discardPile], geloeschtA: [...ps.deletedPile] };
  },
  // Surprise löst aus (kein Zerstören): die Instanz verlässt das Brett, die Karte landet im Ablage-Push des Besitzers → gelöscht (Abgangsbuch, Herkunft Brett)
  surpriseAusloesen: async () => {
    const SU = 'Booby Trap';
    const t = szene({ discardB: [SU] }); await nimm(t, SU);
    const ps = t.gs.players[0]; ps.hand.splice(ps.hand.indexOf(SU), 1);
    ps.surpriseZones[0] = [SU]; const inst = t.e._trackCard(SU, 0, 'surprise', 0, -1); inst.zone = 'surprise';
    ps.surpriseZones[0] = []; t.e._untrackCard(inst.id); t.gs.players[1].discardPile.push(SU);
    return { geloeschtB: [...t.gs.players[1].deletedPile], ablageB: [...t.gs.players[1].discardPile] };
  },
};
(async () => {
  const out = {};
  for (const [k, f] of Object.entries(SZENEN)) { try { out[k] = await f(); } catch (e) { out[k] = { fehler: String(e && e.stack || e) }; } }
  log('ERGEBNIS ' + JSON.stringify(out));
  process.exit(0);
})();
