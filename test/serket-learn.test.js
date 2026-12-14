'use strict';
// Metamorphosis of Serket — CPU-Lernkanal (Form 10): Vokabular, Entscheidung (Startwert / gelernte Regel / letzter Held), Trainer, Karten-Vertrag (echte Engine).
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/metamorphosis-of-serket');
const shared = require('../cards/effects/_serket-learn-shared');
const deckProfile = require('../cards/effects/_deck-profile');

function neu({ hand = ['Cavalry', 'Cannon Tower'], deck = [], zweiterHeld = true, hp = 450, status = {}, abilities = null } = {}) {
  const leer = () => [[], [], []];
  const hs = (n, h, st) => [0, 1, 2].map(i => (i === 0 ? { name: n, hp: h, maxHp: 500, atk: 0, baseAtk: 0, statuses: { ...st } }
    : (i === 1 && zweiterHeld ? { name: 'Zweiter', hp: 400, maxHp: 400, atk: 0, baseAtk: 0, statuses: {} } : { name: null, hp: 0 })));
  const ab = [leer(), leer(), leer()]; if (abilities) abilities.forEach((a, i) => { ab[0][i] = [a]; });
  const gs = { turn: 3, activePlayer: 0, currentPhase: 3, log: [], players: [
    { username: 'A', socketId: null, hand: [...hand], heroes: hs('Serket, Dread of the Desert', hp, status), abilityZones: ab, supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [...deck], discardPile: [], deletedPile: [], areaZone: [] },
    { username: 'B', socketId: 's1', hand: [], heroes: hs('Gegner', 400, {}), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [], areaZone: [] } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {};
  e._broadcastEvent = () => {}; e.isPuzzle = true; e._cpuPlayerIdx = 0; e.showTriggeredEffect = async () => {};
  return { e, gs, ps: gs.players[0] };
}

test('Vokabular: Held, Abilities, Lähmung und Creature-Merkmale werden zu Tags', () => {
  const t = neu({ status: { frozen: true }, abilities: null });
  const pool = S.cpuMeta.serket.pool(t.e, 0, 0);
  assert.deepEqual(pool.map(p => p.name + ':' + p.pile).sort(), ['Cannon Tower:hand', 'Cavalry:hand']);
  const roh = shared.rohKontext(t.e, 0, 0, pool);
  assert.equal(roh.hn, 'Serket, Dread of the Desert'); assert.equal(roh.ab, 0); assert.equal(roh.ne, 1); assert.equal(roh.el, 2);
  const lt = shared.lageTags(roh);
  for (const tag of ['hero:Serket, Dread of the Desert', 'ab:0', 'neut:1', 'neut:frozen', 'done:0', 'hp:full', 'el:1-2', 'mix:hand']) assert.ok(lt.includes(tag), tag);
  const ct = shared.kandidatenTags(roh, roh.pl.find(k => k.n === 'Cannon Tower'));
  assert.ok(ct.includes('src:hand') && ct.includes('cp:1') && ct.some(x => x.startsWith('lv:')) && ct.some(x => x.startsWith('hpr:')));
});

test('Startwert ohne Training: nur ein ausgeschalteter Held tauscht sich (stärkste Creature), sonst nie', () => {
  const frei = neu();
  assert.equal(shared.heuristik(shared.rohKontext(frei.e, 0, 0, S.cpuMeta.serket.pool(frei.e, 0, 0))), null);
  const eis = neu({ status: { frozen: true } });
  const h = shared.heuristik(shared.rohKontext(eis.e, 0, 0, S.cpuMeta.serket.pool(eis.e, 0, 0)));
  assert.equal(h.n, 'Cannon Tower', 'Level 3 vor Level 1');
  // Held ohne Abilities, Effekt schon benutzt: Zweck erfüllt
  const roh = shared.rohKontext(frei.e, 0, 0, S.cpuMeta.serket.pool(frei.e, 0, 0)); roh.hu = 1;
  assert.ok(shared.heuristik(roh));
});

test('Entscheidung: kein Opfer des letzten lebenden Helden; ohne Regel nur der Startwert (Gate-Modus)', () => {
  const allein = neu({ zweiterHeld: false, status: { frozen: true } });
  assert.equal(deckProfile.serketDecision(allein.e, 0, 0), null, 'der letzte Held wird nie geopfert');
  assert.equal(S.cpuPlayVeto(allein.e, 0, 0), true);

  const frei = neu();
  const d = deckProfile.serketDecision(frei.e, 0, 0);
  assert.equal(d.none, true); assert.equal(d.mode, 'gate');
  assert.equal(S.cpuPlayVeto(frei.e, 0, 0), true, 'kein Grund → Veto');
  assert.equal(S.cpuMeta.serket.forcePlay(frei.e, 0, 0), 0);

  const eis = neu({ status: { stunned: true } });
  const d2 = deckProfile.serketDecision(eis.e, 0, 0);
  assert.equal(d2.name, 'Cannon Tower'); assert.equal(d2.mode, 'gate');
  assert.equal(S.cpuPlayVeto(eis.e, 0, 0), false);
  assert.equal(S.cpuMeta.serket.forcePlay(eis.e, 0, 0), 0, 'Vorschlag geht durchs Gate');
  assert.deepEqual(S.cpuResponse(eis.e, 'generic', { title: 'Metamorphosis of Serket', type: 'cardGallery', cards: [{ name: 'Cannon Tower', source: 'hand' }, { name: 'Cavalry', source: 'hand' }] }), { cardName: 'Cannon Tower', source: 'hand' });
  assert.equal(S.cpuResponse(eis.e, 'generic', { title: 'Anderes', type: 'cardGallery', cards: [] }), undefined);
});

test('Gelernte Regel: Held-Identität, Abilities und Creature-Identität steuern die Entscheidung (force)', () => {
  const t = neu();
  t.e._deckProfileCache = [{ games: 100000, serketRules: { ident: { Cavalry: 2 }, tags: { 'hero:Serket, Dread of the Desert': 2, 'ab:0': 2 } } }, undefined];
  const d = deckProfile.serketDecision(t.e, 0, 0);
  assert.equal(d.mode, 'force'); assert.equal(d.name, 'Cavalry'); assert.ok(d.score >= 3);
  assert.equal(S.cpuMeta.serket.forcePlay(t.e, 0, 0), 1);
  assert.equal(S.cpuPlayVeto(t.e, 0, 0), false);

  const u = neu({ abilities: ['Fighting'] });   // eine Ability → 》ab:0《 trifft nicht: Score 4 → 3,x? nur Held +2 und Creature +2
  u.e._deckProfileCache = [{ games: 100000, serketRules: { ident: { Cavalry: -6, 'Cannon Tower': -6 }, tags: { 'hero:Serket, Dread of the Desert': 1 } } }, undefined];
  const d2 = deckProfile.serketDecision(u.e, 0, 0);
  assert.equal(d2.none, true); assert.equal(d2.mode, 'force', 'gelerntes Nein: kein Spiel, kein Gate');
  assert.equal(S.cpuPlayVeto(u.e, 0, 0), true);
});

test('Aufzeichnung: eine Zeile je Held und Phase, das tatsächliche Spiel trägt die Creature ein', async () => {
  const t = neu({ status: { frozen: true } });
  const zeilen = [];
  t.e._decisionLog = zeilen;
  const dl = require('../cards/effects/_decision-log');
  const alt = dl.notiere;
  dl.notiere = (engine, pi, z) => { const id = zeilen.length + 1; zeilen.push({ i: id, ...z }); return id; };
  try {
    deckProfile.serketDecision(t.e, 0, 0);
    deckProfile.serketDecision(t.e, 0, 0);   // zweiter Aufruf in derselben Phase: gecacht, keine zweite Zeile
    assert.equal(zeilen.length, 1);
    assert.equal(zeilen[0].art, 'serket'); assert.ok(zeilen[0].zusatz.sk.pl.length === 2);
    deckProfile.serketPlayed(t.e, 0, 0, 'Cannon Tower', 'hand');
    assert.equal(zeilen[0].w, 'Cannon Tower'); assert.equal(zeilen[0].f, 1); assert.equal(zeilen[0].wp, 'h');
  } finally { dl.notiere = alt; }
});

test('Trainer: ein ausgeschalteter Held, der tauschte und gewann, bekommt Punkte; ein gesunder, der tauschte und verlor, Minuspunkte (kein Wurf)', () => {
  const { buildDecisionChannels } = require('../scripts/training/decision-channels');
  assert.equal(buildDecisionChannels([], {}), null, 'ohne Zeilen: nichts');
  let seed = 12345;
  const zufall = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const pool = [{ n: 'Cavalry', p: 'h', lv: 1, hp: 60, cp: 1, on: 0, ob: 0, ac: 0, ax: 0, dt: 0 }, { n: 'Cannon Tower', p: 'h', lv: 3, hp: 150, cp: 1, on: 0, ob: 1, ac: 0, ax: 0, dt: 0 }];
  const spiele = [];
  for (let gi = 0; gi < 600; gi++) {
    const geluehmt = zufall() < 0.5, spielt = zufall() < 0.5;
    const sk = { hn: 'Serket, Dread of the Desert', hp: 450, mx: 500, ab: geluehmt ? 0 : 3, ne: geluehmt ? 1 : 0, hu: 0, el: 2, sp: 0, sv: 0, bd: 1, bo: 1, hd: 3, dk: 20, oh: 2, ol: 300, pl: pool };
    // Gelähmt + gespielt → gewinnt fast immer; gesund + gespielt → verliert fast immer; nicht gespielt → Münzwurf
    const gewinn = spielt ? (geluehmt ? zufall() < 0.9 : zufall() < 0.1) : zufall() < 0.5;
    spiele.push({ y: gewinn ? 1 : 0, decisions: [{ a: 'serket', c: 'Metamorphosis of Serket', w: spielt ? 'Cannon Tower' : null, wp: spielt ? 'h' : null, sk, z: { t: 3, ph: 3, hh: [450, 400], oh: [400], hd: 3, dk: 20 }, i: 1 }] });
  }
  const res = buildDecisionChannels(spiele, { label: (d, g) => g.y, log: () => {} });
  assert.ok(res && res.serketRules, 'Regel gelernt');
  const r = res.serketRules;
  const tags = r.tags || {};
  assert.ok((tags['neut:1'] || 0) > 0 || (tags['ab:0'] || 0) > 0, 'Lähmung / ohne Abilities → spielen: ' + JSON.stringify(r));
  assert.ok((tags['ab:3'] || 0) < 0, 'mit allen Abilities → nicht spielen: ' + JSON.stringify(r));
  assert.ok(res.decisionStats.sk.zeilen === 600);
});
