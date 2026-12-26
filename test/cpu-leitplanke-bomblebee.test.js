'use strict';
// Spielgestalter 26.12.2026 (Structure Deck „Bomble That Bee"): Entfernen erst mit möglichst vielen Bomblebees, Vermin nicht beim Haupt-Beschwörer, Puppets gegeneinander
// abwägen (nichts mehr beschwören nach Cluster), Burning Fuse als Finisher samt zweitem Auslösen der noch unverbrauchten Bomblebees.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');
const LP = require('../cards/effects/_leitplanke-bomblebee');

const MIZUNE = 'Silent Water Mizune', TRI = 'Tri Fecta, the Puppet Master', AD = 'Tri Ad, the Puppet Mistress', NOMU = 'Nomu, Wanderer of Worlds';
const BEE = 'Bomblebee', CARPET = 'Carpet Bomblebee', DIVE = 'Dive Bomblebee', TIME = 'Time Bomblebee', CLUSTER = 'Bomblebee Cluster', FUSE = 'Burning Fuse';
const HIND = 'Elusive Hind', PIRANHAS = '500 Piranhas in a Monster Suit', VERMIN = 'Afflicted Vermin', BLADE = 'The Sacred Blade', SM = 'Summoning Magic';
const SHISHI = 'Destructive Puppet Shishi', BRAMMI = 'Creative Puppet Brammi', VINNY = 'Preserving Puppet Vinny', PAVI = 'Loving Puppet Pavi', SARAS = 'Clever Puppet Saras';
const DECK = [...Array(5).fill(BEE), ...Array(5).fill(CARPET), CLUSTER, CLUSTER, FUSE, HIND, PIRANHAS, VERMIN, BLADE, SM, AD, ...Array(20).fill(BEE)];

/** `ich`/`er`: { hand, hp, sup: [[…],[…],[…]], sm: [n,n,n], sur: [[],[],[]] }; Creature = 'Name' (alt) oder { n, neu, bereit, von } */
function neu({ ich = {}, er = {}, zug = 5, aktiv = 0, phase = 2, deck = DECK } = {}) {
  const leer = () => [[], [], []];
  const held = (name, hp) => ({ name, hp, maxHp: 400, atk: 0, baseAtk: 0, statuses: {}, buffs: {} });
  const seite = (o, namen, username, mainDeck) => ({
    username, socketId: null, hand: [...(o.hand || [])], heroes: namen.map((n, i) => held(n, (o.hp || [400, 400, 400])[i])),
    abilityZones: [0, 1, 2].map(i => [Array((o.sm || [0, 0, 0])[i]).fill(SM), [], []]), supportZones: [leer(), leer(), leer()], surpriseZones: (o.sur || leer()).map(z => [...z]),
    abilityGivenThisTurn: [false, false, false], mainDeck: [...mainDeck], discardPile: [], deletedPile: [], gold: 10 });
  const gs = { turn: zug, activePlayer: aktiv, currentPhase: phase, hoptUsed: {}, players: [
    seite({ sm: [2, 0, 1], ...ich, sup: undefined }, [MIZUNE, TRI, NOMU], 'CPU', deck), seite(er, ['Toras, Master of all Weapons', 'Kit, the Shark Researcher', 'Alice, the Puppeteer Girl'], 'Gegner', [])] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} }; e.sync = () => {};
  const legen = (pi, sup) => (sup || []).forEach((spalte, hi) => spalte.forEach((k, si) => {
    if (!k) return;
    const o = typeof k === 'string' ? { n: k } : k;
    gs.players[pi].supportZones[hi][si] = [o.n];
    const inst = e._trackCard(o.n, pi, 'support', hi, si);
    inst.turnPlayed = o.neu ? zug : zug - 2;
    if (o.von != null) { inst.owner = inst.originalOwner = o.von; inst.controller = pi; }   // vom anderen Spieler hingelegt (Hind, Plant Golem)
    if (o.verbraucht) gs.hoptUsed[`${{ [BEE]: 'bomblebee', [CARPET]: 'carpet-bomblebee', [DIVE]: 'dive-bomblebee' }[o.n]}:${inst.id}`] = zug;
  }));
  legen(0, ich.sup || [[], [SHISHI, BRAMMI, VINNY], []]);
  legen(1, er.sup);
  for (const pi of [0, 1]) gs.players[pi].abilityZones.forEach((sp, hi) => sp[0].forEach(() => e._trackCard(SM, pi, 'ability', hi, 0)));
  return e;
}
const PUPPETS = [SHISHI, BRAMMI, VINNY];
const karte = (cardName, o = {}) => ({ art: 'karte', cardName, cardType: 'Creature', heroIdx: 0, zusatz: true, ...o });

test('Das Structure Deck liegt vor: 60 Karten, vier Sacred Blades tragen die fünften Kopien, die Leitplanke gilt', () => {
  const text = fs.readFileSync(path.join(__dirname, '..', 'data', 'SampleDecks', 'Structure Deck Bomble That Bee.txt'), { encoding: 'utf-8' });
  const namen = Object.fromEntries([...text.matchAll(/^(\d+)x (.+)$/gm)].map(m => [m[2].trim(), +m[1]]));
  assert.equal(Object.values(namen).reduce((a, b) => a + b, 0), 60);
  assert.equal(namen[BLADE], 4);
  const db = neu()._getCardDB();
  for (const n of Object.keys(namen)) assert.ok(db[n], n);
  assert.equal(LP.gilt(neu(), 0), true);
  assert.equal(LP.gilt(neu({ deck: ['Coffee', BEE, FUSE] }), 0), false);
});

test('Kettenvorschau: stirbt bei der Fuse ein Ziel, lösen noch unverbrauchte Bomblebees ein zweites Mal aus', () => {
  const sup = (verbraucht) => [[{ n: BEE, verbraucht }, { n: CARPET, verbraucht }], PUPPETS, []];
  const er = { hp: [100, 400, 400] };
  const frisch = LP.kette(LP.lage(neu({ ich: { sup: sup(false) }, er }), 0), 'fuse');
  const alt = LP.kette(LP.lage(neu({ ich: { sup: sup(true) }, er }), 0), 'fuse');
  assert.equal(alt.ausgeloest, 2, 'schon verbraucht: jede feuert nur über die Fuse');
  assert.equal(frisch.ausgeloest, 4, 'der Kill löst beide noch einmal regulär aus');
  assert.ok(frisch.schaden > alt.schaden + 200);
});

test('Burning Fuse: im eigenen Zug nur zum Kill, im Gegnerzug auch für breiten Schaden, nie für eine einzelne Dive Bomblebee', () => {
  const drei = [[BEE, CARPET, DIVE], PUPPETS, []];
  assert.equal(LP.fuseJetzt(neu({ ich: { sup: drei } }), 0), false, 'aufheben: im Gegnerzug zählen auch die heute beschworenen');
  assert.equal(LP.fuseJetzt(neu({ ich: { sup: drei }, er: { hp: [400, 150, 400] } }), 0), true, 'Kill');
  assert.equal(LP.fuseJetzt(neu({ ich: { sup: drei }, aktiv: 1, phase: 3 }), 0), true);
  assert.equal(LP.fuseJetzt(neu({ ich: { sup: [[DIVE], PUPPETS, []] }, aktiv: 1, phase: 3 }), 0), false);
  // Piranhas zuerst: dann feuert jede Bomblebee regulär UND über die Fuse
  const e = neu({ ich: { sup: drei, hand: [PIRANHAS, FUSE] }, er: { hp: [400, 150, 400], sup: [['Skeleton Bard']] } });
  assert.equal(LP.fuseJetzt(e, 0), false);
  assert.equal(LP.piranhasJetzt(e, 0), true);
});

test('Piranhas warten auf Bomblebees und treffen nie eine Hirschkuh, die der Gegner mit zwei Handkarten rettet', () => {
  const er = { sup: [['Skeleton Bard']] };
  assert.equal(LP.veto(neu({ ich: { hand: [PIRANHAS, BEE] }, er }), 0, karte(PIRANHAS)), true, 'keine Biene auf dem Brett');
  const drei = [[BEE, CARPET, BEE], PUPPETS, []];
  const voll = neu({ ich: { hand: [PIRANHAS], sup: drei }, er });
  assert.equal(LP.veto(voll, 0, karte(PIRANHAS)), false);
  assert.ok(LP.vorrang(voll, 0, karte(PIRANHAS)) > 0);
  const hind = (hand) => neu({ ich: { hand: [PIRANHAS], sup: drei }, er: { hand, sup: [[{ n: HIND, von: 0 }]] } });
  assert.equal(LP.piranhasJetzt(hind(['Coffee', 'Coffee']), 0), false);
  assert.equal(LP.piranhasJetzt(hind(['Coffee']), 0), true);
  // Ohne Cluster kommt in der Action Phase noch eine Biene dazu: Piranhas erst in Main Phase 2
  const spaeter = neu({ ich: { hand: [PIRANHAS, BEE], sup: [[BEE, CARPET], PUPPETS, []] }, er });
  assert.equal(LP.piranhasJetzt(spaeter, 0), false);
  spaeter.gs.currentPhase = 4;
  assert.equal(LP.piranhasJetzt(spaeter, 0), true);
});

test('Elusive Hind: erst mit Bienen, und vor Cluster (danach ist Beschwören gesperrt)', () => {
  assert.equal(LP.hindJetzt(neu({ ich: { hand: [HIND] } }), 0), false);
  assert.equal(LP.hindJetzt(neu({ ich: { hand: [HIND, BEE, CARPET, BEE, CLUSTER] } }), 0), true);
});

test('Plant Golem: Aktion nur ohne beschwörbare Bomblebee oder als sicheres Opfer für die Piranhas', () => {
  const golem = karte('Plant Golem', { zusatz: false });
  assert.equal(LP.veto(neu({ ich: { hand: ['Plant Golem', BEE] }, phase: 3 }), 0, golem), true);
  const e = neu({ ich: { hand: ['Plant Golem', BEE, PIRANHAS], sup: [[BEE, CARPET], PUPPETS, []] }, er: { hp: [80, 400, 400], hand: ['Coffee', 'Coffee'], sup: [[{ n: HIND, von: 0 }]] }, phase: 3 });
  assert.equal(LP.golemOpfer(e, 0), true, 'die Hirschkuh wäre rettbar, der Golem nicht');
  assert.equal(LP.veto(e, 0, golem), false);
});

test('Afflicted Vermin: nie die eigene Creature, nicht beim Haupt-Beschwörer, wartet auf die letzte Cluster-Biene', () => {
  const frag = (e, wer) => LP.antwort(e, 0, { type: 'confirm', title: VERMIN, showCard: wer });
  assert.equal(frag(neu({ ich: { sup: [[BEE, { n: BEE, neu: true }], PUPPETS, []] } }), BEE), null, 'der Gegner hat keine Creature');
  const e = neu({ ich: { sup: [[BEE, { n: CARPET, neu: true }], PUPPETS, []] }, er: { sup: [['Skeleton Bard']] }, phase: 3 });
  e._bomblebeeCluster = { pi: 0, rest: 1 };
  assert.equal(frag(e, CARPET), null, 'eine Bomblebee kommt noch');
  e._bomblebeeCluster = { pi: 0, rest: 0 };
  assert.deepEqual(frag(e, CARPET), { confirmed: true });
  const s = neu({ ich: { hand: [VERMIN] } });
  assert.equal(LP.ueberraschungPasst(s, 0, VERMIN, 0), false, 'Mizune beschwört');
  assert.equal(LP.ueberraschungPasst(s, 0, VERMIN, 1), false, 'Tri Fecta hat nie eine freie Zone');
  assert.equal(LP.ueberraschungPasst(s, 0, VERMIN, 2), true);
});

test('Cluster: beim Helden mit den meisten freien Zonen, nie ins Leere, bei Pavis Zugabe erst nach der Aktion', () => {
  const e = neu({ ich: { hand: [CLUSTER, BEE, CARPET, DIVE], sm: [2, 0, 2], sup: [[], PUPPETS, [BEE, BEE]] } });
  assert.equal(LP.besteLinie(e, 0).hi, 0);
  assert.equal(LP.veto(e, 0, karte(BEE, { heroIdx: 2, zusatz: false })), true);
  assert.equal(LP.veto(e, 0, karte(BEE, { heroIdx: 0, zusatz: false })), false);
  const frag = (x) => LP.antwort(x, 0, { type: 'confirm', title: CLUSTER, message: `${BEE} was summoned! Activate ${CLUSTER}?` });
  const pavi = neu({ ich: { hand: [CLUSTER, CARPET, DIVE], sup: [[{ n: BEE, neu: true }], PUPPETS, []] } });
  assert.equal(frag(pavi), null, 'die Aktion ist noch frei');
  pavi.gs.currentPhase = 4;
  assert.deepEqual(frag(pavi), { confirmed: true });
  assert.equal(frag(neu({ ich: { hand: [CLUSTER, CARPET], sup: [[BEE, BEE, { n: BEE, neu: true }], PUPPETS, []] }, phase: 4 })), null, 'keine freie Zone');
});

test('Puppets: genau eine je Zug, je nach Lage — und Pavi nie, wenn schon Beschwörungssperre herrscht', () => {
  const wahl = (o) => LP.puppenWahl(neu(o), 0);
  // Summoning Magic fehlt: Brammi holt sie
  assert.equal(wahl({ ich: { hand: [BEE], sm: [1, 0, 0] } }).token, BRAMMI);
  // Mizune ist voll, Nomu hat Platz, aber keine Summoning Magic
  const voll = neu({ ich: { hand: [BEE, CARPET], sm: [2, 0, 0], sup: [[BEE, CARPET, DIVE], PUPPETS, []] } });
  assert.ok(LP.bedarf(voll, 0, SM) > LP.bedarf(voll, 0, CLUSTER));
  // Tri Ad auf der Hand, Hand fast leer: Saras zieht vier
  const leer = wahl({ ich: { hand: [AD, CLUSTER], sm: [2, 0, 2], sup: [[BEE, BEE, CARPET], PUPPETS, []] }, phase: 4 });
  assert.equal(leer.token, SARAS);
  // … aber nicht bei dünnem Deck (Deck-out)
  const duenn = wahl({ ich: { hand: [AD, CLUSTER], sm: [2, 0, 2] }, deck: [...Array(8).fill(BEE), FUSE] });
  assert.notEqual(duenn?.token, SARAS);
  // Volle Hand mit Bienen, Cluster und Tri Ad: Pavi bringt die zusätzliche Bomblebee, solange beschworen werden darf
  const hand = [AD, CLUSTER, BEE, BEE, CARPET, CARPET, DIVE, TIME, FUSE, FUSE, HIND, PIRANHAS, VERMIN];
  const e = neu({ ich: { hand, sm: [2, 0, 2] } });
  assert.equal(LP.puppenWahl(e, 0).token, PAVI);
  assert.equal(LP.vorrang(e, 0, { art: 'form', cardName: AD, heroIdx: 1 }), 1, 'dafür kommt Tri Ad aufs Feld');
  e.gs.players[0]._flashbangedDebuff = true;
  assert.notEqual(LP.puppenWahl(e, 0)?.token, PAVI, 'Flashbang: Pavis Beschwörung beendete den Zug');
  delete e.gs.players[0]._flashbangedDebuff;
  e.gs.players[0].summonLocked = true;
  assert.notEqual(LP.puppenWahl(e, 0)?.token, PAVI);
  // Volles Brett und nichts Dringendes: Vinny schützt es — nach den Beschwörungen
  const v = neu({ ich: { hand: [FUSE, CLUSTER, BEE, CARPET, DIVE, TIME, PIRANHAS], sm: [2, 0, 2], sup: [[BEE, CARPET, BEE], PUPPETS, [BEE, CARPET, DIVE]] } });
  assert.equal(LP.puppenWahl(v, 0).token, VINNY);
  assert.equal(LP.veto(v, 0, { art: 'kreaturEffekt', cardName: BRAMMI, heroIdx: 1 }), true, 'nur eine Puppet je Zug');
});

test('Abwurf und Suche: The Sacred Blade geht zuerst, die Fuse zum Sieg wird gesucht', () => {
  const e = neu({ ich: { hand: [FUSE, HIND, BLADE, CARPET] } });
  assert.deepEqual(LP.antwort(e, 0, { type: 'forceDiscard', title: SARAS, eligibleIndices: [0, 1, 2, 3] }), { handIndex: 2, cardName: BLADE });
  const s = neu({ ich: { sup: [[BEE, CARPET, BEE], PUPPETS, []] }, er: { hp: [80, 80, 80] } });
  const r = LP.antwort(s, 0, { type: 'cardGallery', title: BRAMMI, cards: [BLADE, CARPET, CLUSTER, FUSE, SM].map(name => ({ name, source: 'deck' })) });
  assert.equal(r.cardName, FUSE);
});

test('Starthand: ohne Bomblebee neu ziehen', () => {
  const e = neu();
  assert.equal(LP.mulligan(e, 0, [BLADE, 'Creepy Clown in the Box', 'Deepsea Idol', FUSE, BLADE]), 'mulligan');
  assert.equal(LP.mulligan(e, 0, [BEE, 'Deepsea Idol', FUSE, BLADE, BLADE]), 'mulligan');
  assert.equal(LP.mulligan(e, 0, [BEE, SM, FUSE, BLADE, BLADE]), 'keep');
});

test('Kein Leerziehen: mit voller Hand hören Mizune, Saras und Inventing früher auf zu ziehen', () => {
  const mit = (karten, deck) => LP.deckReicht(neu({ ich: { hand: Array(karten).fill(CARPET) }, deck: Array(deck).fill(BEE) }), 0, 13);
  assert.equal(mit(4, 14), true);
  assert.equal(mit(12, 14), false);
  assert.equal(mit(12, 30), true);
});

test('Creepy Clown legt dem Gegner nie eine Bomblebee oder Carpet Bomblebee hin', () => {
  const frag = (hand, wer) => LP.antwort(neu({ ich: { hand } }), 0, { type: 'confirm', title: 'Creepy Clown in the Box', showCard: wer });
  const lv1 = Object.values(neu()._getCardDB()).find(c => c.cardType === 'Attack' && c.level === 1).name;
  assert.equal(frag([BEE], lv1), null);
  assert.deepEqual(frag([BEE, 'Plant Golem'], lv1), { confirmed: true });
});

test('Bomblebee und Time Bomblebee: eine beim Gegner abgelegte Creature (Elusive Hind) trägt die ID SEINER Zone, nicht die der eigenen gegenüber', async () => {
  // Vorher hieß die Hirschkuh in der Gegnerzone wie das eigene Puppet an derselben Stelle — der Schaden traf das Puppet und damit Tri Fecta.
  for (const [karteName, ausloesen] of [
    [TIME, async (e, inst) => { inst.counters.bombCounters = 1; e.gs.activePlayer = 1; await e.runHooks('onTurnStart', { activePlayer: 1, _skipReactionCheck: true }); }],
    [BEE, (e, inst) => require('../cards/effects/bomblebee').runOpponentDeathPayload(e, inst, { bypassHopt: true })],
  ]) {
    const e = neu({ ich: { sup: [[karteName], PUPPETS, []] }, er: { sup: [[], [{ n: HIND, von: 0 }], []] } });
    let ziele = null;
    e._delay = async () => {};
    e.promptEffectTarget = async (pi, t) => { ziele = t; return []; };
    await ausloesen(e, e.cardInstances.find(c => c.name === karteName));
    assert.ok(ziele, karteName);
    assert.equal(new Set(ziele.map(t => t.id)).size, ziele.length, `${karteName}: eindeutige IDs`);
    const h = ziele.find(t => t.cardName === HIND);
    assert.equal(h.id, 'equip-1-1-0');
    assert.equal(h.owner, 1);
  }
});
