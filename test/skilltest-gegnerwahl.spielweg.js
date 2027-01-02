'use strict';
process.env.PP_ST_WEG_MS = '30';
// Hilfsprozess zu `skilltest-gegnerwahl.test.js` (kein eigener Test): vier Spieler, S0 spielt eine „your opponent"-Karte IN einer anderen Karte und wählt S2 — nie darf es stumm S1 (der nächste Sitz) treffen.
const { st, x3, out, errs, FERTIG } = require('./partie-skilltest.spielweg.js');
const battle = require('../skilltest/battle.js'), rounds = require('../skilltest/rounds.js');
const SCH = [['Destruction Magic', 'Magic Arts', 'Decay Magic'], ['Support Magic', 'Fighting', 'Summoning Magic'], ['Decay Magic', 'Support Magic', 'Magic Arts']].map(a => a.map(x3));
/** S0 mit `ich`, die drei Gegner gleich ausgestattet. */
async function tisch(ich, gegner = {}, n = 4) {
  const helden = (o = {}) => SCH.map((abil, k) => ({ hp: 900, abil, ...(o.heroes?.[k] || {}) }));
  const g = await st(Array.from({ length: n }, (_, s) => (s ? { gold: 50, hand: ['Bird', 'Heal', 'Acid Vial'], ...gegner, heroes: helden({ heroes: [0, 1, 2].map(k => ({ sup: ['Cute Dog', 'Glass Sword'], ...(gegner.heroes?.[k] || {}) })) }) }
    : { gold: 200, ...ich, heroes: helden(ich) })), { starter: 0 });
  for (const i of g.e.cardInstances) i.turnPlayed = -5;
  return g;
}
const stand = g => g.ps.map((p, i) => [p.gold, p.hand.length, p.discardPile.length, p.heroes.reduce((a, h) => a + h.hp, 0), g.e.cardInstances.filter(c => c.zone === 'support' && g.e.physicalSide(c) === i).length, p.heroes.map(h => Object.keys(h.statuses || {}).filter(k => h.statuses[k] && !/immune/.test(k)).join()).join('/')].join(' '));
/** Wer wurde gefragt („gegen wen"), und wessen Stand hat sich geändert? `wahl`: welcher Gegner je Karte; Ziele immer beim Gewählten, sonst `ziel`. */
function regel(k, { ja = [], ziel, waehle = () => 2 } = {}) {
  const fragen = [];
  const f = q => {
    const t = q.ep?.title || q.pt?.config?.title || q.pt?.potionName || '';
    if (q.art === 'playerPicker') { fragen.push(`${q.pi}:${t}`); return { playerIdx: waehle(t) }; }
    if (q.art === 'confirm') return q.pi === 0 || ja.some(n => t.startsWith(n)) ? undefined : { cancelled: true };
    if (q.art === 'heroAction') {
      const hx = (q.ep.activatableHeroEffects || [])[0];
      if (k === 'HERO' && hx) return { heroEffectActivation: true, heroIdx: hx.heroIdx, effectName: hx.effectName };
      return { cardName: k, handIndex: f.g.ps[q.pi].hand.indexOf(k), heroIdx: q.ep.heroIndicesByCard?.[k]?.[0] ?? q.ep.eligibleHeroIdxs?.[0] ?? 0, zoneSlot: 2 };
    }
    if (q.art === 'statusSelect') return { selectedStatuses: q.ep.statuses.map(s => s.key || s) };
    if (q.art === 'cardGallery') { const c = q.ep.cards.find(c => c.name === k); return c ? { cardName: k, source: c.source } : undefined; }
    if (q.art === 'ziel' && ziel) { const id = ziel(q); if (id) return [id]; }
    return undefined;
  };
  f.fragen = fragen; return f;
}
const lauf = async (g, tue, r) => { r.g = g; const v = stand(g); const q = await tue(r); const n = stand(g); return { fragen: r.fragen, getroffen: [1, 2, 3].filter(i => v[i] !== n[i]), ...(q.haengt ? { haengt: q.warum } : {}) }; };
const krank = g => { g.ps[0].heroes[0].statuses.poisoned = { stacks: 1, appliedBy: 2, appliedTurn: -3 }; };
const kaffee = q => (q.pi === 0 && /Coffee/.test(q.pt.config?.title || q.pt.potionName || '') ? 'hero-0-0' : null);

const SZENEN = {
  // Zusatzaktion (Coffee), Beschwörung durch eine Potion, Ersatzaktion nach der Negation
  zusatz: async () => {
    const r = {};
    for (const k of ['Kidnapping', 'Iceage', 'Plant Golem']) { const g = await tisch({ hand: [k, 'Coffee', 'Beer'], ...(k === 'Plant Golem' ? { heroes: [{ abil: [x3('Summoning Magic')] }] } : {}) }); krank(g); r[k] = await lauf(g, x => g.play(0, 'Coffee', {}, x), regel(k, { ziel: kaffee })); g.zu(); }
    { const g = await tisch({ hand: ['Coffee', 'Bird', 'Beer'], heroes: [{ name: 'Champion, the Stormbringer' }] }); krank(g); r.Champion = await lauf(g, x => g.play(0, 'Coffee', {}, x), regel('HERO', { ziel: kaffee })); g.zu(); }
    { const g = await tisch({ hand: ['Deepsea Pirate', 'Monster in a Bottle'] }); r['Deepsea Pirate'] = await lauf(g, x => g.play(0, 'Monster in a Bottle', {}, x), regel('Deepsea Pirate')); g.zu(); }
    { const g = await tisch({ hand: ['Informant', 'Monster in a Bottle'] }); r.Informant = await lauf(g, x => g.play(0, 'Monster in a Bottle', {}, x), regel('Informant')); g.zu(); }
    for (const weg of ["The Master's Plan", 'Silence']) {
      const g = await tisch({ hand: ['Fireball', 'Slow', 'Beer'] }); g.ps[3].hand.push(weg);
      r[weg] = await lauf(g, x => g.play(0, 'Fireball', { heroIdx: 0 }, x), regel('Slow', { ja: [weg], ziel: q => (q.pi === 0 ? 'hero-1-0' : null) })); g.zu();
    }
    return r;
  },
  // Effekte in Effekten: geliehene Creature, geliehene Ability; die Frage der äußeren Karte und die der inneren sind zwei
  geliehen: async () => {
    const r = {};
    { const g = await tisch({ hand: ['Bird'], heroes: [{ abil: [x3('Singing')] }] }, { heroes: [{ sup: ['Skeleton Skull Bat'] }, {}, {}] }); r.Singing = await lauf(g, x => g.freeAbility(0, 0, 0, {}, x), regel('', { waehle: t => (t === 'Singing' ? 3 : 2) })); g.zu(); }
    { const g = await tisch({ hand: ['Bird'], heroes: [{ abil: [['Charme']] }] }, { heroes: [{ abil: [['Thieving']] }, { abil: [] }, { abil: [] }] }); r.Charme = await lauf(g, x => g.freeAbility(0, 0, 0, {}, x), regel('', { waehle: t => (t === 'Charme' ? 3 : 2) })); g.zu(); }
    return r;
  },
  // Artifact aus dem Deck (Dajan), Potion aus dem Potion Deck (Potion Launcher): Ziele beim gewählten Gegner
  gratis: async () => {
    const r = {};
    { const g = await tisch({ hand: ['Bird'], heroes: [{ name: 'Legendary Explorer Dajan' }] }); g.ps[0].mainDeck.push('Snow Cannon'); r.Dajan = await lauf(g, x => g.heroFx(0, 0, {}, x), regel('Snow Cannon')); g.zu(); }
    { const g = await tisch({ hand: ['Bird'], heroes: [{ sup: ['Future Tech Potion Launcher'] }] }); g.ps[0].potionDeck = ['Smoke Vial']; g.ps[0].discardPile.push('Future Tech Potion Launcher'); const i = g.inst(0, 0, 0);
      g.gs.currentPhase = 2; r.Launcher = await lauf(g, x => g.run(g.H.doActivateEquipEffect(g.room, 0, { heroIdx: 0, zoneSlot: 0, instId: i.id }), x), regel('Smoke Vial')); g.zu(); }
    return r;
  },
  // Ghostly Warning: die Nachholung trifft den angesagten Gegner; ist er raus, wird neu gefragt
  geist: async () => {
    const r = {};
    for (const raus of [false, true]) {
      const g = await tisch({ hand: ['Iceage', 'Beer'] }, {}, 5); g.ps[3].hand.push('Ghostly Warning');
      const x = regel('', { ja: ['Ghostly'], waehle: () => (raus && g.stt.round > 1 ? 4 : 2) }); x.g = g; await g.play(0, 'Iceage', { heroIdx: 0 }, x);
      if (raus) { for (const h of g.ps[2].heroes) h.hp = 0; await g.run(g.e.checkAllHeroesDead()); }
      await g.runde(2, x); r[raus ? 'raus' : 'da'] = [x.fragen, [1, 2, 3, 4].filter(s => (g.e.log && g.ps[s].heroes.some(h => h.statuses?.frozen)))]; g.zu();
    }
    return r;
  },
  // Die äußere Karte behält ihren Gegner, die CPU wählt über ihre Auswahl, ein Abbruch führt zurück zur Aktionswahl
  rahmen: async () => {
    const g = await tisch({ hand: ['Bird'] }), e = g.e, r = {};
    g.gs.stFocus = { 0: 3 }; g.gs._stAntwort = { von: 1, auf: 0, wahl: { 0: 3 } };
    await g.run(e.alsKarte(0, 'Slow', async () => { r.innen = e.opponentOf(0); }), () => ({ playerIdx: 2 })); r.danach = [e.opponentOf(0), g.gs.stFocus[0], g.gs._stAntwort.wahl[0], g.gs._stWahl[0] === undefined]; delete g.gs._stAntwort;
    g.gs.stFocus = {}; let n = 0, k = 0;
    g.ps[0].hand.push('Slow');
    const q = await g.run(e.performImmediateAction(0, 0, { title: 'Test', allowedCardTypes: ['Spell'] }), f => { if (f.art === 'playerPicker') { k++; return { cancelled: true }; } if (f.art === 'heroAction') return n++ ? { cancelled: true } : { cardName: 'Slow', handIndex: g.ps[0].hand.indexOf('Slow'), heroIdx: 0 }; });
    r.abbruch = [n, k, g.ps[0].hand.includes('Slow'), !!q.val?.played, e.opponentOf(0)];
    const cpu = e.isCpuPlayer; e.isCpuPlayer = s => s === 0 || cpu.call(e, s); const gen = e.promptGeneric; let gefragt = 0; e.promptGeneric = (pi, d) => { if (d.type === 'playerPicker') { gefragt++; return Promise.resolve({ playerIdx: require('../skilltest/bot').choosePlayer(e, pi, d.allowedPlayers, d) }); } return gen.call(e, pi, d); };
    await g.run(e.alsKarte(0, 'Slow', async () => { r.cpu = [gefragt, [1, 2, 3].includes(e.opponentOf(0))]; }));
    g.zu(); return r;
  },
  // Aufgeben: ein per Mind Control dauerhaft abgegebener Hero bleibt bei dem stehen, der ihn führt (S0 lebt nur noch durch ihn); ein selbst übernommener kehrt heil heim
  aufgeben: async () => {
    const g = await tisch({ hand: ['Bird'] }); for (const h of g.ps[0].heroes) h.hp = 0;
    await g.run(g.e.actionTakeHeroPermanently(0, 2, 1, { sourceName: 'Test' })); await g.run(g.e.actionTakeHeroPermanently(2, 3, 0, { sourceName: 'Test' })); await g.aufgeben(2);
    const r = [g.stt.eliminated, g.ps[2].heroes.map(h => h.hp), g.ps[3].heroes[0].hp, g.ps[3].heroes[0].permaControlBy ?? null]; g.zu(); return r;
  },
  // Wer nur noch durch einen übernommenen Hero lebt, wird für jede Reaction gefragt
  nurUebernommen: async () => {
    const H = ['Barrier of Undying', 'Corpse Explosion', 'Elixir of Rage', 'Androphobia', 'Chasing the Legend'], AB = [x3('Decay Magic'), x3('Destruction Magic'), x3('Fighting')], r = new Set();
    for (const was of ['hero-2-1', 'equip-2-0-0', 'hero-2-0']) {
      const g = await st([0, 1, 2, 3].map(s => ({ gold: 200, hand: s === 0 ? ['Fireball'] : s === 1 ? H : [], heroes: [0, 1, 2].map(k => ({ hp: s === 2 && !k ? 60 : 900, abil: k === 1 ? [x3('Support Magic'), x3('Summoning Magic'), x3('Magic Arts')] : AB, sup: s === 2 && !k ? ['Bird'] : [] })) })), { starter: 0 });
      for (const k of [0, 1]) await g.run(g.e.actionTakeHeroPermanently(1, 3, k, { sourceName: 'Test' })); for (const h of g.ps[1].heroes) h.hp = 0; await g.run(g.e.checkAllHeroesDead());
      const f = q => { if (q.pi === 1) { (q.art === 'cardGallery' ? q.ep.cards.map(c => c.name) : [q.ep?.title]).forEach(n => r.add(n)); return q.art === 'ziel' ? null : { cancelled: true }; } return q.art === 'ziel' ? [was] : undefined; };
      if (was === 'hero-2-0') await g.attack(0, 0, f); else await g.play(0, 'Fireball', { heroIdx: 0 }, f);
      g.zu();
    }
    return H.filter(n => !r.has(n));
  },
  // Light Brigade Conference: geht der Spieler beim Umverteilen, gilt für den Rest der CPU-Plan (höchstens 6 Schritte), nicht ihre blinden Antworten
  konferenz: async () => {
    const r = [];
    for (const wann of [1, 2, 3]) {
      const g = await st([0, 1, 2].map(s => ({ ...(s ? {} : { area: 'Light Brigade Conference' }), hand: ['Bird'], heroes: [0, 1, 2].map(() => ({ hp: 900, abil: [x3('Magic Arts')] })) })), { starter: 0 }); g.ps[0].heroes[0].hp = 300; g.ps[0].heroes[1].hp = 500;
      let n = 0, k = 0; const b = g.e._broadcastEvent; g.e._broadcastEvent = function (t) { if (t === 'play_lbc_transfer') n++; return b.apply(this, arguments); };
      rounds.setPhaseFor(g.room, 0, 'activate_area_effect', {});
      await g.run(rounds.freieAktion(g.room, 0, () => g.e.activateAreaEffect(0, 0, 'Light Brigade Conference'), g.host), q => { if (q.pi) return { cancelled: true }; if (++k === wann) { battle.seatAway(g.room, 0, g.host, { permanent: true }); return q.art === 'ziel' ? null : { cancelled: true }; } return undefined; }, 9000);
      r.push([n <= 6, g.ps[0].heroes.every(h => h.hp > 300), g.ps[0].heroes.reduce((a, h) => a + h.hp, 0)]); g.zu();
    }
    return r;
  },
  // ── Testrunde 8 (2.1.2027) ──
  // Censpartan: S0 führt 1 Creature, die anderen je 3; gewählt ist S2, nur dessen Creatures stehen zur Wahl [Sitze der Ziele, Creatures je Sitz danach]
  censpartan: async () => {
    const g = await st([0, 1, 2, 3].map(s => ({ gold: 60, hand: ['Bird'], heroes: [0, 1, 2].map(h => ({ hp: 900, sup: s ? ['Haressassin'] : h ? [] : ['Censpartan War Counselor'] })) })), { starter: 0, startregel: () => ({ cancelled: true }) }); for (const i of g.e.cardInstances) i.turnPlayed = -5;
    let sitze; await g.creature(0, 0, 0, {}, q => { if (q.art === 'playerPicker') return { playerIdx: 2 }; if (q.art === 'ziel') { sitze = [...new Set(q.pt.validTargets.map(t => t.owner))]; return q.pt.validTargets.slice(0, 2).map(t => t.id); } });
    const r = [sitze, g.ps.map((_, s) => g.e.cardInstances.filter(c => c.zone === 'support' && g.e.physicalSide(c) === s).length)]; g.zu(); return r;
  },
  // „counts as an additional Action, if your opponent …": erfüllt nur der übernächste Gegner. Frischer Hero bleibt frisch; mit erschöpftem Hero steht die Karte in der Liste, und gefragt wird nur nach Gegnern, gegen die sie noch geht
  zusatzBedingung: async () => {
    const r = {}, A = [['Decay Magic', 'Magic Arts', 'Destruction Magic'], ['Support Magic', 'Magic Arts', 'Summoning Magic'], ['Fighting', 'Support Magic', 'Decay Magic']].map(a => a.map(x3)), voll = ['Bird', 'Heal', 'Beer', 'Icebolt', 'Bird', 'Beer', 'Heal', 'Bird', 'Heal'];
    for (const [k, h, da, ziel] of [['Polymorph', 1, { sup: ['Bird'] }, 0], ['Hole in the Sky', 0, { sup: ['Bird'] }], ['Secret Entrance', 0, { hand: voll }], ['I Found You!', 2, { hand: voll }], ['Kidnapping', 2, { sup: ['Bird', 'Haressassin'] }], ['Market Crash', 1, { arm: true }]]) {
      r[k] = [];
      for (const erschoepft of [false, true]) {
        const ja = s => s === 2 || (erschoepft && s === 3);   // mit erschöpftem Hero erfüllen es S2 und S3
        const g = await st([0, 1, 2, 3].map(s => ({ gold: ja(s) && da.arm ? 0 : s ? 90 : 60, hand: s ? (ja(s) && da.hand) || ['Bird'] : [k, 'Bird', 'Beer', 'Heal'], heroes: A.map((abil, q) => ({ hp: 900, abil, sup: s === 0 ? ['Cute Dog'] : ja(s) && !q ? da.sup || [] : [] })) })), { starter: 0, startregel: () => ({ cancelled: true }) }); for (const i of g.e.cardInstances) i.turnPlayed = -5;
        let hi = h; if (k === 'Market Crash') hi = [0, 1, 2].find(x => (g.e.getHeroPlayableCards(0).own[x] || []).includes(k)) ?? h;
        if (erschoepft) { g.stt.exhaustedHeroes['0:' + hi] = true; g.stt.heroEco['0:' + hi] = { played: 1, playedTurn: 1 }; g.ps[0].heroesActedThisTurn = [hi]; }
        let gegen = null; const liste = (g.e.getHeroPlayableCards(0).own[hi] || []).includes(k);
        await g.play(0, k, { heroIdx: hi }, q => { if (q.art === 'playerPicker') { gegen = q.ep.allowedPlayers; return { playerIdx: 2 }; } return q.art === 'ziel' ? g.zielwahl(q.pt, ziel ?? 2) : q.pi !== 0 && q.art === 'confirm' ? { cancelled: true } : undefined; });
        r[k].push(erschoepft ? [liste, !g.ps[0].hand.includes(k), gegen] : [!g.ps[0].hand.includes(k), !!g.stt.exhaustedHeroes['0:' + hi]]); g.zu();
      }
    }
    return r;
  },
  // Divine Gift of Fire: eine Frage, ohne Ausgeschiedene ohne Ziele; Powder Keg: nur der Spieler wird gefragt
  eineFrage: async () => {
    const g = await st([0, 1, 2, 3, 4].map(s => ({ gold: 0, hand: s ? [] : ['Divine Gift of Fire'], heroes: [0, 1, 2].map(() => ({ hp: 300, abil: [x3('Destruction Magic')] })) })), { starter: 0, startregel: () => ({ cancelled: true }) }), fragen = [];
    for (const h of g.ps[4].heroes) h.hp = 0; await g.run(g.e.checkAllHeroesDead());
    await g.play(0, 'Divine Gift of Fire', { heroIdx: 0 }, q => { if (q.art === 'playerPicker') { fragen.push(q.ep.allowedPlayers); return { playerIdx: 2 }; } }); const brennt = g.ps.map(p => p.heroes.filter(h => h.statuses.burned).length); g.zu();
    const k = await tisch({ hand: ['Powder Keg'] }), x = regel(''); x.g = k; await k.play(0, 'Powder Keg', {}, x); const liegt = k.e.cardInstances.filter(c => c.name === 'Powder Keg' && c.zone === 'support').map(c => c.controller ?? c.owner); k.zu();
    return { feuer: [fragen, brennt], fass: [x.fragen, liegt] };
  },
  // Mehrere Halter: der Betroffene (S2) zuerst, dann reihum 3, 0, 1; am Zug ist S0
  reihenfolge: async () => {
    const r = {}, tue = async (k, aufbau, tat) => { const g = await st([0, 1, 2, 3].map(s => ({ gold: 90, hand: ['Bird', 'Beer', 'Heal', ...(aufbau.hand ? [k] : []), ...(s ? [] : ['Fireball'])], heroes: [0, 1, 2].map(h => ({ hp: s === 2 && !h && aufbau.tot ? 50 : 900, abil: [x3('Destruction Magic'), x3('Decay Magic'), x3('Fighting')], sup: s === 2 && !h ? ['Haressassin'] : [], ...(aufbau.held && h === 2 ? { name: k } : {}) })) })), { starter: 0, startregel: () => ({ cancelled: true }) }); for (const i of g.e.cardInstances) i.turnPlayed = -5;
      const wer = []; await tat(g, q => { const t = JSON.stringify([q.ep?.title, q.ep?.message, q.ep?.cards?.map(c => c.name)]); if (q.art !== 'ziel' && t.includes(k)) { wer.push(q.pi); return { cancelled: true }; } return q.art === 'ziel' ? [aufbau.ziel] : q.pi ? { cancelled: true } : undefined; }); r[k] = [...new Set(wer)]; g.zu(); };
    const feuer = (g, f) => g.play(0, 'Fireball', { heroIdx: 0 }, f);
    await tue('Loot the Leftovers', { hand: true, tot: true, ziel: 'hero-2-0' }, feuer);
    await tue('Hydra Blood Arrow', { hand: true, ziel: 'hero-2-0' }, async (g, f) => { g.ps[0].hand.push('Strong Ox Headbutt'); g.e._trackCard('Strong Ox Headbutt', 0, 'hand', -1, -1); return g.play(0, 'Strong Ox Headbutt', { heroIdx: 0 }, f); });
    await tue('Bubbles, the Bouncy Bunny', { held: true, ziel: 'equip-2-0-0' }, feuer); await tue('Cool Rescuer Monia', { held: true, ziel: 'equip-2-0-0' }, feuer);
    return r;
  },
  // Off with His Head!: wählbar nur Heroes von Gegnern mit mehr unbesiegten Heroes [angebotene Sitze]
  kopfAb: async () => {
    const O = 'Off with His Head!', g = await tisch({ hand: [O], heroes: [{ abil: [x3('Fighting')] }, {}, {}] });
    for (const [s, hi] of [[0, 1], [0, 2], [2, 1], [2, 2], [3, 1]]) g.ps[s].heroes[hi].hp = 0;
    let z = null; await g.play(0, O, { heroIdx: 0 }, q => { if (q.art === 'ziel') { z = [...new Set(q.pt.validTargets.filter(t => !t.ineligible).map(t => t.owner))].sort(); return ['hero-3-0']; } }); const r = [z, g.ps[3].heroes[0].hp]; g.zu(); return r;
  },
  // Verdeckt von Hand zu Hand: den Namen sehen Dieb und Bestohlener, der dritte Spieler nur die Rückseite (Flug und Protokoll) [nennt der Strom der Sitze 0–3 die Karte?]
  handDieb: async () => {
    const r = {};
    const nennt = (g, von, karte) => g.events.map((ev, i) => ev.slice(von[i]).some(x => /steal|trade|transfer|flight|action_log/.test(x[0]) && JSON.stringify(x[1]).includes(karte)));
    for (const [k, h] of [['Secret Entrance', 2], ['Thieving Strike', 1]]) {
      const g = await tisch({ hand: [k] }, { hand: ['Bamboo Shield'] }); const von = g.events.map(e => e.length);
      await g.play(0, k, { heroIdx: h }, q => (q.art === 'playerPicker' ? { playerIdx: 2 } : q.art === 'ziel' ? g.zielwahl(q.pt, 2) : q.art === 'blindHandPick' ? { selectedIndices: [0] } : q.pi ? { cancelled: true } : undefined));
      r[k] = [nennt(g, von, 'Bamboo Shield'), g.ps[0].hand.includes('Bamboo Shield')]; g.zu();
    }
    const g = await tisch({ hand: ['Icebolt'] }, { hand: ['Bamboo Shield'] }); let von = g.events.map(e => e.length);
    await g.run(g.e.actionTradeHandCards(0, 0, 2, 0, { sourceName: 'Test' })); r.tausch = [nennt(g, von, 'Bamboo Shield'), nennt(g, von, 'Icebolt')];
    g.gs.stFocus = { 0: 3 }; von = g.events.map(e => e.length); await g.run(g.e.actionTransferCardToOppHand(0, g.ps[0].hand.indexOf('Bamboo Shield'), { source: 'Test' })); r.geschenk = nennt(g, von, 'Bamboo Shield'); g.zu();
    return r;
  },
};

(async () => {
  const nur = process.argv[2], E = {};
  for (const [n, f] of Object.entries(SZENEN)) { if (nur && n !== nur) continue; errs.length = 0; try { E[n] = await f(); } catch (e) { E[n] = { fehler: e.stack }; } const fe = errs.filter(x => !/^\[(profil|deck-profile)/.test(x)); if (fe.length) E[n] = { ...E[n], fehler: fe[0].slice(0, 600) }; }
  out('ERGEBNIS ' + JSON.stringify(E)); FERTIG();
})();
