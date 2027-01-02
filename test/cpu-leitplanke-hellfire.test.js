'use strict';
// Spielgestalter 2.1.2027 („Hellfire Battery"): jede Runde ein Horned Demon, Baaliels Zonen für Demons, Destruction Magic zuerst auf Baaliel (3), Phoenix-Kombo, Booby Trap fast immer, nie eigene Ziele.
const test = require('node:test');
const assert = require('node:assert/strict');
const { getCardDB } = require('../cards/effects/_card-db');
const L = require('../cards/effects/_cpu-leitplanken');
const LP = require('../cards/effects/_leitplanke-hellfire');
const Profil = require('../cards/effects/_deck-profile');

const DEMON = 'Horned Demon', DM = 'Destruction Magic', FINGER = 'Burning Finger', TACKLE = 'Phoenix Tackle', CANNON = 'Victory Phoenix Cannon', LASER = 'Laser Volley', IDEA = 'Brilliant Idea', CHAIN = 'Supply Chain', HASTE = 'Haste';
const TEMPESTE = 0, BAALIEL = 1, THALIA = 2, NAMEN = ['Tempeste, the Weather Fairy', 'Baaliel, the Demon General', 'Thalia, the Fun Fairy'];
const DECK = [DEMON, DEMON, DEMON, DEMON, DM, DM, DM, FINGER, FINGER, TACKLE, TACKLE, CANNON, CANNON, LASER, 'Fireball', 'Explosion', IDEA, HASTE, CHAIN];
let id = 1;
function lage({ hand = [], brett = [], geg = [], ab = {}, phase = 2, hp = [350, 400, 350], gegHp = [400, 400, 400], gegHand = 0, angelegt = [], deck = DECK, hopt = {}, gold = 8, aktiv = 0 } = {}) {
  const zonen = () => [0, 1, 2].map(() => [[], [], []]), start = [{ Friendship: 1, Resistance: 1 }, { [DM]: 1, Leadership: 1 }, { Friendship: 2 }].map((s, i) => ab[i] || s);
  const e = {
    gs: { turn: 7, activePlayer: aktiv, currentPhase: phase, firstTurnProtectedPlayer: -1, hoptUsed: { ...hopt }, players: [
      { username: 'CPU', gold, hand: [...hand], mainDeck: [...deck], potionDeck: [], discardPile: [], supportZones: zonen(), abilityGivenThisTurn: [0, 1, 2].map(i => angelegt.includes(i)),
        abilityZones: start.map(s => Object.entries(s).map(([n, k]) => Array(k).fill(n))), heroes: NAMEN.map((name, i) => ({ name, hp: hp[i], maxHp: 400, statuses: {} })) },
      { username: 'Gegner', hand: Array(gegHand).fill('Juice'), mainDeck: [], discardPile: [], supportZones: zonen(), abilityZones: [[], [], []], heroes: gegHp.map((h, i) => ({ name: `G${i}`, hp: h, maxHp: 400, statuses: {} })) }] },
    cardInstances: [], _ertragsbuch: [null, {}],
    opponentOf: (pi) => 1 - pi,   // n-player-ok: Attrappe mit genau zwei Spielern
    _getCardDB: () => getCardDB(), getEffectiveCardData: (c) => getCardDB()[c.name], zaehltAlsCreature: () => true, isOmniImmune: () => false, kreaturWert: () => 60,
    beschwoerungsSchlaf: (c) => c.turnPlayed === 7, canAttachAbilityToHero: () => true,
    heroMeetsLevelReq: (pi, hi, cd) => (cd.level || 0) <= (e.gs.players[pi].abilityZones[hi].find(z => z[0] === DM)?.length || 0),
  };
  const leg = (seite, [name, hi, s, x]) => { e.cardInstances.push({ id: id++, name, zone: 'support', owner: seite, controller: seite, heroIdx: hi, zoneSlot: s, turnPlayed: 5, counters: name === DEMON ? { demonCounter: x || 1, currentHp: 100 } : x ? { currentHp: x } : {} }); e.gs.players[seite].supportZones[hi][s] = [name]; };
  brett.forEach(b => leg(0, b)); geg.forEach(b => leg(1, b));
  return e;
}
const v = (o, a) => !!L.veto(lage(o), 0, a), B3 = { [BAALIEL]: { [DM]: 3, Leadership: 1 } };
const ziele = (e, eigene = true) => e.gs.players.flatMap((p, o) => (o === 0 && !eigene ? [] : p.heroes.map((h, i) => ({ id: `h${o}${i}`, type: 'hero', owner: o, heroIdx: i, cardName: h.name }))));
const galerie = (title, namen) => ({ type: 'cardGallery', title, cards: namen.map(name => ({ name, source: 'deck' })) });

test('Destruction Magic: Baaliel bis 3, dann Thalia, dann Tempeste', () => {
  const an = (o) => [0, 1, 2].filter(i => !v(o, { art: 'faehigkeitAnlegen', cardName: DM, heroIdx: i }));
  assert.deepEqual(an({ hand: [DM] }), [BAALIEL]);
  assert.deepEqual(an({ hand: [DM], angelegt: [BAALIEL] }), [], 'bleibt für Baaliel liegen');
  assert.deepEqual(an({ hand: [DM], ab: B3 }), [THALIA]);
  assert.deepEqual(an({ hand: [DM], ab: { ...B3, [THALIA]: { Friendship: 2, [DM]: 3 } } }), [TEMPESTE]);
  assert.deepEqual(an({ hand: [DM], hp: [350, 0, 350] }), [THALIA]);
});

test('Brilliant Idea: zuerst Horned Demon, sonst was fehlt', () => {
  const holt = (o, l = DECK) => L.antwort(lage({ phase: 2, ...o }), 0, galerie(IDEA, l)).cardName;
  assert.equal(holt({}), DEMON);
  assert.equal(holt({ hand: [DEMON] }), DM);
  assert.equal(holt({ hp: [350, 0, 350] }), DM, 'ohne Baaliel keine Demons, und niemand kann zaubern');
  assert.equal(holt({ hand: [DEMON, CANNON], ab: B3, gegHp: [400, 400, 400] }), TACKLE);
});

test('Ausrüstung: Shields nicht auf Baaliel, Smug Coin nur auf ihn und erst mit wenig HP', () => {
  const geht = (n, o) => [0, 1, 2].filter(i => !v(o, { art: 'ausruesten', cardName: n, heroIdx: i }));
  assert.deepEqual(geht('Shield of Death', {}), [TEMPESTE, THALIA]);
  assert.deepEqual(geht('Smug Coin', {}), []);
  assert.deepEqual(geht('Smug Coin', { hp: [350, 150, 350] }), [BAALIEL]);
  assert.ok(geht('Shield of Life', { deck: ['Juice'] }).includes(BAALIEL), 'ohne weitere Demons sind die Zonen frei');
});

test('Horned Demon trifft nie eigene Ziele und denkt den Spell der Runde mit', () => {
  const w = (o, s) => { const e = lage(o); return L.ziel(e, 0, { validTargets: ziele(e), config: { title: DEMON, baseDamage: s } })[0]; };
  assert.equal(w({ brett: [[DEMON, 1, 0, 2]], gegHp: [400, 90, 400] }, 100), 'h11');
  assert.equal(w({ brett: [[DEMON, 1, 0, 2]], gegHp: [400, 300, 400], hand: [TACKLE], ab: { [BAALIEL]: { [DM]: 2, Leadership: 1 } } }, 100), 'h11', '100 vom Demon und 200 von Phoenix Tackle');
});

test('Zielprofil: Schaden geht ohne gelerntes „eigene Seite" nie an eigene Heroes', () => {
  const e = lage({ brett: [[DEMON, 1, 0], [DEMON, 1, 1]] });
  const wahl = (priors) => { e._deckProfileCache = [{ targetPriors: { [DEMON]: priors } }]; return Profil.targetPickDecision(e, 0, DEMON, ziele(e), { baseDamage: 100, title: DEMON }); };
  const r = wahl({ 'row:creatures:2': 15 });
  assert.ok(r === null || r.every(x => x.startsWith('h1')), 'Baaliel (zwei Creatures) ist kein Ziel');
  assert.deepEqual(wahl({ 'row:creatures:2': 15, 'side:own': 5 }), ['h01'], 'ausdrücklich gelernt bleibt erlaubt');
  e._deckProfileCache = [{ targetPriors: { [DEMON]: { 'row:creatures:2': 15 } } }];
  assert.deepEqual(Profil.targetPickDecision(e, 0, DEMON, ziele(e), { title: DEMON }), ['h01'], 'ohne Schaden gilt das Profil wie bisher');
});

test('Phoenix-Kombo: Cannon mit Folgezauber, Tackle vor Burning Finger; volle gegnerische Hand macht Laser Volley schwächer', () => {
  const p = (o) => LP.plan(lage({ phase: 3, ab: B3, ...o }), 0);
  assert.equal(p({ hand: [CANNON, TACKLE, FINGER], gegHp: [500, 900, 900] }).n, CANNON);
  assert.equal(p({ hand: [CANNON, TACKLE, FINGER], gegHp: [500, 900, 900] }).folge, TACKLE);
  assert.equal(p({ hand: [CANNON, TACKLE, LASER], gegHand: 0, gegHp: [900, 900, 900] }).n, LASER);
  assert.equal(p({ hand: [CANNON, TACKLE, LASER], gegHand: 6, gegHp: [500, 500, 500] }).n, CANNON);
  const e = lage({ phase: 3, ab: B3, hand: [TACKLE], gegHp: [300, 400, 400] });
  assert.equal(L.antwort(e, 0, { type: 'confirm', title: CANNON, message: `Cast another Spell with ${NAMEN[BAALIEL]} (200 recoil)?` }).confirmed, true);
  const t = lage({ phase: 3, ab: B3, hand: [FINGER], hp: [0, 150, 0], gegHp: [400, 400, 400] });
  assert.equal(L.antwort(t, 0, { type: 'confirm', title: CANNON, message: `Cast another Spell with ${NAMEN[BAALIEL]} (200 recoil)?` }).confirmed, false, 'der letzte Hero stirbt nicht am Rückstoß');
});

test('Friendship: Thalia wirkt den Gratis-Support, damit ein zweiter möglich bleibt; ohne Schaden zieht die Aktion Karten', () => {
  const a = (n, i) => ({ art: 'karte', cardName: n, cardType: 'Spell', heroIdx: i, zusatz: true });
  assert.ok(v({ hand: [HASTE] }, a(HASTE, TEMPESTE)));
  assert.ok(!v({ hand: [HASTE] }, a(HASTE, THALIA)));
  assert.ok(!v({ hand: [HASTE], hp: [350, 400, 0] }, a(HASTE, TEMPESTE)));
  assert.ok(L.vorrang(lage({ hand: [HASTE], phase: 3 }), 0, { art: 'karte', cardName: HASTE, heroIdx: THALIA }) > 0);
});

test('Booby Trap löst aus, wartet aber manchmal auf den Angreifer, der an ihr stirbt', () => {
  const frage = (quelle) => ({ type: 'confirm', title: 'Booby Trap', showCard: quelle, cancellable: true });
  const je = (o, quelle) => { let ja = 0; for (let i = 0; i < 200; i++) ja += L.antwort(lage({ aktiv: 1, ...o }), 0, frage(quelle)).confirmed ? 1 : 0; return ja; };
  assert.equal(je({ phase: 3 }, 'G0'), 200);
  const n = je({ phase: 3, geg: [['Aggressive Town Guard', 0, 0, 50]] }, 'G0');
  assert.ok(n > 50 && n < 150, `etwa jedes zweite Mal (${n})`);
  assert.equal(je({ phase: 3, geg: [['Aggressive Town Guard', 0, 0, 50]] }, 'Aggressive Town Guard'), 200, 'der Angreifer selbst stirbt');
  assert.equal(L.antwort(lage(), 0, { type: 'confirm', title: 'Fireshield', cancellable: true }).confirmed, true);
});

test('Leadership gibt nur Überzähliges zurück', () => {
  const g = (o) => LP.tausch(lage(o), 0, 1).map(x => x.n);
  assert.deepEqual(g({ hand: [CANNON, TACKLE, DEMON], ab: B3 }), []);
  assert.deepEqual(g({ hand: [DEMON, 'Juice', 'Juice'], ab: B3 }), ['Juice']);
  assert.deepEqual(g({ hand: [DEMON, CANNON] }), [CANNON], 'Stufe 3 ist noch weit weg');
});

test('Gold: Angry Cheese trifft nicht Tempeste, sondern einen Hero, den sie schützt; Glove holt den nächsten Demon', () => {
  const e = lage({ hand: ['Angry Cheese'] });
  const r = L.ziel(e, 0, { validTargets: ziele(e).slice(0, 3), config: { title: 'Angry Cheese' } });
  assert.ok(['h01', 'h02'].includes(r[0]));
  assert.ok(!v({ hand: ['Angry Cheese'] }, { art: 'artefakt', cardName: 'Angry Cheese' }));
  assert.ok(v({ hand: ['Angry Cheese'], hp: [0, 200, 150] }, { art: 'artefakt', cardName: 'Angry Cheese' }), 'ohne Tempeste nicht mit wenig HP');
  assert.equal(L.antwort(lage(), 0, galerie('Magnetic Glove', DECK)).cardName, DEMON);
});
