'use strict';
// Hilfsprozess zu `cpu-runde8.test.js` (kein eigener Test): ganze echte Züge der CPU (Sitz 1). Ausgabe: eine Zeile „ERGEBNIS {…}".
process.env.PP_MCTS_PULLS = process.env.PP_MCTS_PULLS || '6';
let S = 7;
Math.random = () => { S = S + 0x6D2B79F5 | 0; let t = Math.imul(S ^ S >>> 15, 1 | S); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const { game, out, H, errs } = require('./partie.spielweg.js');
const cpu = require('../cards/effects/_cpu.js');
cpu.setRolloutHorizon(0);
const x3 = (s) => [s, s, s];
/** Ein ganzer Zug der CPU samt End Phase. `mensch`/`wir`: Aufbau der Seiten, `vor(g)`: Zustand vor dem Zug. */
async function zug(mensch, wir, vor) {
  const g = await game({ hand: ['Divinity'], ...mensch, heroes: mensch.heroes || [{ hp: 400 }, { hp: 400 }, { hp: 400 }] },
    { deck: Array(10).fill('Juice'), gold: 20, ...wir, heroes: wir.heroes || [{ hp: 400, abil: [x3('Fighting'), x3('Destruction Magic'), x3('Summoning Magic')] }, { hp: 400 }, { hp: 400 }] }, { phase: 2, active: 1, start: false });
  const e = g.e; g.room.type = 'singleplayer'; e._cpuPlayerIdx = 1;
  e._delay = () => (e._fastMode ? Promise.resolve() : new Promise(r => setImmediate(r)));
  cpu.installCpuBrain(e); const helpers = e._cpuHelpers = { room: g.room, ...H };
  if (vor) vor(g);
  const st = e.startTurn.bind(e); let n = 0;
  e.startTurn = async () => { if (!e._inMctsSim && n++) { e.gs.result = e.gs.result || { winnerIdx: -1 }; return; } return st(); };
  await g.run((async () => { await e.startTurn(); await cpu.runCpuTurn(e, helpers); })(), 30000);
  const hp = (i) => g.ps[i].heroes.map(h => h.hp);
  return { g, e, ps: g.ps[1], sieg: e.gs.result?.winnerIdx === 1, geg: hp(0), wir: hp(1), hand: g.ps[1].hand, sup: (i) => g.ps[i].supportZones.flat(2).filter(Boolean) };
}
const CRESTINA = 'True Fairy Crestina, the Primordial Goddess', WOWHALLA = 'Wowhalla, the Hall of the Cool';
const letzter = (hp, x = {}) => ({ heroes: [{ hp, ...x }, { hp: 0 }, { hp: 0 }] });
const status = (k, v) => (g) => { g.ps[0].heroes[0].statuses[k] = v; };
const SZENEN = {
  // Nr. 18: ab Zug 51 und bei verbrauchtem Zugbudget — was nur ihr selbst schadet, bleibt auf der Hand, Nützliches spielt sie weiter
  async spaet() {
    const r = {};
    for (const [wann, vor] of [['zug61', g => { g.e.gs.turn = 61; }], ['speicher', g => { Object.defineProperty(g.e, '_mctsKilledThisTurn', { configurable: true, get: () => true, set() {} }); }]]) {
      const offen = [];
      for (const k of ['MOE Bomb', 'Burned Contract', 'Cool Presents', 'Blood-Soaked Coin', 'Acid Vial', 'Life Serum']) {
        const z = await zug({}, { hand: [k, 'Divinity'], gold: 60, heroes: [{ hp: 250, maxHp: 400, sup: ['Bird', 'Warhorse'] }, { hp: 300, maxHp: 400, sup: ['Skeleton Archer'] }, { hp: 350, maxHp: 400 }] }, vor);
        offen.push([k, z.hand.includes(k) ? 'Hand' : z.wir.some((h, i) => h < [250, 300, 350][i] - 50) || z.sup(1).length < 3 ? 'SCHADET' : z.geg.some(h => h > 400) ? 'FÜR DEN GEGNER' : 'gespielt']);
      }
      r[wann] = offen;
    }
    return r;
  },
  // Nr. 19: Crestinas Vorrat zählt wie die Hand
  async vorrat() {
    const r = {};
    for (const k of ['Healing Potion', 'Fighting', 'Magnetic Glove', 'Booby Trap', 'Aggressive Town Guard', 'Fireball', 'Bird']) {
      const z = await zug({}, { hand: ['Juice'], heroes: [{ name: CRESTINA, hp: 300, maxHp: 900, abil: [x3('Fighting'), x3('Destruction Magic'), x3('Summoning Magic')].slice(k === 'Fighting' ? 1 : 0) }, { hp: 200, maxHp: 400 }, { hp: 300, maxHp: 400 }] },
        g => { g.ps[1].creationZone = [k]; g.e._trackCard(k, 1, 'creationZone', -1, 0); });
      r[k] = z.ps.creationZone.includes(k) ? 'Vorrat' : 'gespielt';
    }
    return r;
  },
  // Stufe je Kopie: der Rabatt der Handkarte gilt nicht für die gleichnamige im Vorrat und umgekehrt [von der Hand, aus dem Vorrat, abgelehnte Versuche samt Vorausdenken]; Hero 2 hat nur
  // Stufe 1, für die ungesenkte Creature kommt nur Hero 3 mit Stufe 2 in Frage. Wolflesia wirkt auch einen Spell aus dem Vorrat.
  async vorratStufe() {
    const r = {}, db = Object.fromEntries(require('../data/cards.json').map(c => [c.name, c]));
    const lauf = async (hand, vorrat, senke, o = {}) => {
      let nein = 0; const echt = { doPlaySpell: H.doPlaySpell, doPlayCreature: H.doPlayCreature };
      for (const k of Object.keys(echt)) H[k] = async (...a) => { const v = await echt[k](...a); if (v === false && a[2].fromCreation) nein++; return v; };
      const schule = db[o.karte || vorrat[0]].spellSchool1;
      const z = await zug({}, { hand, deck: Array(10).fill('Divinity'), heroes: [{ name: CRESTINA, hp: 900, sup: o.sup || [] }, { hp: 400, abil: o.ohne ? [] : [[schule]] }, { hp: 400, abil: o.stark ? [[schule, schule]] : [] }] },
        g => { g.ps[1].creationZone = [...vorrat]; vorrat.forEach((n, i) => g.e._trackCard(n, 1, 'creationZone', -1, i)); senke(g); });
      Object.assign(H, echt);
      const n = o.karte || vorrat[0];
      return [hand.includes(n) && !z.hand.includes(n), !z.ps.creationZone.includes(n), nein];
    };
    const handMinus = g => { (g.ps[1]._handLevelOffsets ||= {})[0] = -1; }, vorratMinus = g => { g.e._findHandInstanceAt(1, 0, true).counters._vorratStufe = -1; };
    for (const n of ['Explosion', 'Haressassin']) r[n] = [await lauf([n], [n], handMinus), await lauf([n], [n], vorratMinus), await lauf([], [n], () => {}), await lauf([], [n], vorratMinus), await lauf([], [n], () => {}, { stark: true })];
const WOLF = 'Wolflesia, the Canine Flower';
    r.wolflesia = await lauf([], ['Heal'], g => {
      const w = g.e.cardInstances.find(c => c.name === WOLF); w.counters.attachedHero = 'Rafflesia, the Poison Princess'; require('../cards/effects/wolflesia-the-canine-flower.js').onAttachHero(g.e, { card: w, _engine: g.e });
      g.ps[1].heroes[0].hp = 100;
    }, { sup: [WOLF], ohne: true });
    // Kandidaten-Heroes je Kopie [Hand, Vorrat], die Handkopie ist gesenkt
    const g = await game({}, { hand: ['Haressassin'], heroes: [{ name: CRESTINA, hp: 900 }, { hp: 400, abil: [['Summoning Magic']] }, { hp: 400, abil: [['Summoning Magic', 'Summoning Magic']] }] }, { phase: 2, active: 1 });
    g.ps[1].creationZone = ['Haressassin']; g.e._trackCard('Haressassin', 1, 'creationZone', -1, 0); handMinus(g); cpu.installCpuBrain(g.e);
    r.heroes = [false, true].map(v => cpu._test.listEligibleHeroesForActionCard(g.e, 1, db.Haressassin, v ? g.e.kopieOrt(0, true) : 0).map(e => e.hi));
    return r;
  },
  // Nr. 20: der Nachschutz „Immune" nach Freeze/Stun hält keinen Schaden ab
  async immun() {
    const r = [];
    for (const k of ['Quick Attack', 'Fireball']) r.push((await zug(letzter(60), { hand: [k], heroes: [{ hp: 400, atk: 80, abil: [x3('Fighting'), x3('Destruction Magic')] }, { hp: 400 }, { hp: 400 }] }, status('immune', { appliedTurn: 1 }))).sieg);
    return r;
  },
  // Nr. 21, 22, 68: Schadenskarten mit „heal" im Text, Pressure Projectile, Life Serum
  async ziele() {
    const eis = status('frozen', { appliedTurn: 1, duration: 2 }), r = {};
    r.frostBreaker = (await zug(letzter(100), { hand: ['Frost Breaker'] }, eis)).sieg;
    r.thawBlader = (await zug(letzter(140), { hand: [], heroes: [{ hp: 400, sup: ['Mischief Militia - Thaw Blader'] }, { hp: 400 }, { hp: 400 }] }, eis)).sieg;
    r.fruitBat = (await zug(letzter(140), { hand: [], heroes: [{ hp: 400, sup: ['Fruit Bat, Nosferapple'] }, { hp: 400 }, { hp: 400 }] })).sieg;
    r.pressure = [(await zug(letzter(140), { hand: ['Pressure Projectile'] })).sieg, (await zug({ heroes: [{ hp: 140, sup: ['Bird'] }, { hp: 400 }, { hp: 400 }] }, { hand: ['Pressure Projectile'] })).geg[0]];
    const s = await zug({}, { hand: ['Life Serum'], heroes: [{ hp: 400 }, { hp: 100, maxHp: 400 }, { hp: 400 }] });
    r.lifeSerum = [s.geg, s.wir];
    const p = await zug({ heroes: [{ hp: 400, atk: 50 }, { hp: 400, atk: 150 }, { hp: 400, atk: 40 }] }, { hand: ['Petrifying Potion'] });
    r.petrifying = p.g.ps.map(q => q.heroes.map(h => !!h.statuses.stunned));
    return r;
  },
  // Nr. 23: die oberste Karte des Coolness Stacks
  async coolness() {
    const r = [];
    for (const k of ['Bifab, Bridge to Coolness', 'Modnir, Hammer of Coolness', 'Swellpnir, Mount of Coolness', 'Hipdall, Protector of Coolness', 'Swagdri, Forger of Coolness', 'Wildur, the Shining Coolness', 'String of Fine']) {
      const z = await zug({}, { area: WOWHALLA, heroes: [{ hp: 400, abil: [x3('Summoning Magic'), x3('Support Magic')] }, { hp: 400 }, { hp: 400 }] }, g => { for (const c of ['Juice', k]) { g.ps[1].coolnessStack.push(c); g.e._trackCard(c, 1, 'coolnessStack'); } });
      if (z.ps.coolnessStack.includes(k)) r.push(k);
    }
    return r;   // was liegen blieb
  },
  // Nr. 24: freie Effekte ohne sofort sichtbaren Wert
  async frei() {
    const r = {}, mit = (k) => ({ hand: [], gold: 0, heroes: [{ hp: 400, atk: 40, sup: [k] }, { hp: 400 }, { hp: 400 }] });
    r.cloak = (await zug({}, mit('Cloak of Edge'))).ps.heroes[0].atk;
    r.deathKnight = (await zug(letzter(400, { atk: 200 }), mit('Skeleton Death Knight'))).g.ps[0].heroes[0].statuses.bound != null;
    r.teddy = (await zug({ heroes: [{ hp: 400, sup: ['Burning Skeleton'] }, { hp: 400 }, { hp: 400 }] }, mit('Lovely Teddy'))).e.gs.hoptUsed || {};
    r.teddy = Object.keys(r.teddy).filter(k => k.startsWith('creature-effect:')).length > 0;
    // Charme 3: der übernommene Hero wirkt den Spell, den sonst keiner kann; bringt er nichts, bleibt sie liegen
    const ch = (hand) => zug({ heroes: [{ hp: 400, abil: [x3('Destruction Magic')] }, { hp: 400 }, { hp: 400 }] }, { hand, gold: 0, heroes: [{ hp: 400, abil: [x3('Charme')] }, { hp: 400 }, { hp: 400 }] });
    cpu.setRolloutHorizon(1);
    const c = await ch(['Fireball']); r.charme = [c.hand.includes('Fireball'), c.geg.filter(h => h < 400).length, (await ch(['Divinity'])).e.gs.hoptUsed?.['free-ability:Charme:1'] != null];
    cpu.setRolloutHorizon(0);
    return r;
  },
  // Nr. 67: Divine Awakening erlässt die Aufstiegsbedingung; wer sie nicht erlassen darf, steigt nicht auf
  async awakening() {
    const r = [];
    for (const [form, basis] of [['Arthor, Inheritor of the Barbarian Sword', 'Arthor, the King of Blackport'], ['Molinda, the Cutest Being in the Sky', 'Cute Angel Molinda'], ['Styx, the Opened Gate', 'Styx, the Gate to the Spirit World']]) {
      const z = await zug({}, { hand: [form], heroes: [{ name: basis, hp: 400, sup: ['Divine Awakening'] }, { hp: 400 }, { hp: 400 }] });
      r.push(z.ps.heroes[0].name === form);
    }
    return r;
  },
};
(async () => {
  const nur = process.argv[2], E = {};
  for (const [k, f] of Object.entries(SZENEN)) { if (nur && k !== nur) continue; try { E[k] = await f(); } catch (e) { E[k] = { fehler: e.stack }; } }
  E.konsole = errs.slice(0, 5);
  out('ERGEBNIS ' + JSON.stringify(E)); process.exit(0);
})();
