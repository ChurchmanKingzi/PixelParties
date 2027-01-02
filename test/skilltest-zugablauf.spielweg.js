'use strict';
// Hilfsprozess zu `skilltest-zugablauf.test.js` (kein eigener Test): Zugablauf im Skill Test mit 3–5 Spielern — freie Karten, Zug-Timer, Weggang, „end your turn", Marken je Spielerzug.
Object.assign(process.env, { PP_ST_MCTS: '0', PP_ST_WATCH_MS: '0', PP_ST_BOT_DELAY_MS: '1', PP_ST_WEG_MS: '30' });
const { st, x3, out, errs, sleep, FERTIG } = require('./partie-skilltest.spielweg.js');
const battle = require('../skilltest/battle.js'), rounds = require('../skilltest/rounds.js'), ST = require('../skilltest'), Rules = require('../public/skilltest-rules.js'), prep = require('../skilltest/prep.js');
const STAPEL = Rules.abilityStacks;   // `st` ersetzt sie durch die Stapel seiner Sitze
const AB = ['Destruction Magic', 'Support Magic', 'Fighting'].map(x3), MA = ['Destruction Magic', 'Summoning Magic', 'Magic Arts'].map(x3);
/** N Sitze; `je[s]` = { hand, heroes: [..], area … }. Startspieler S0; CPU-Züge und Abbrechen wie im Server. */
async function tisch(n, je = {}, o = {}) {
  const g = await st(Array.from({ length: n }, (_, s) => ({ gold: 60, hand: ['Bird'], ...(je[s] || {}), heroes: [0, 1, 2].map(k => ({ hp: 900, abil: o.abil || AB, ...(je[s]?.heroes?.[k] || {}) })) })), { starter: 0, startregel: o.startregel });
  for (const i of g.e.cardInstances) i.turnPlayed = -5;
  g.host.scheduleBotTurn = (room, seat, p) => ST.scheduleBotTurn(room, seat, g.host, p);
  g.host.zielwahlAbbrechen = room => { room.gameState.potionTargeting = null; room.engine.resolveEffectPrompt(null, { cancelled: true }); };
  return g;
}
const bis = async (f, ms = 5000) => { const t = Date.now(); while (Date.now() - t < ms) { if (f()) return true; await sleep(4); } return false; };
/** Wie `bis`; alle Fragen, die dabei an Menschen gehen, werden abgelehnt. */
const weiter = (g, f) => bis(() => { const ep = g.gs.effectPrompt; if (ep) g.e.resolveGenericPrompt({ cancelled: true }, ep.promptId); return f(); });
/** Acid Vial auf S2, der mit Elixir of Rage gefragt wird: ruft `mitten`, solange er überlegt, dann antwortet er. */
async function saeure(g, mitten) {
  let r; await g.play(0, 'Acid Vial', {}, f => { if (f.art === 'ziel') return ['hero-2-0']; if (f.pi === 2 && !r) r = mitten(); return f.art === 'confirm' ? { cancelled: true } : undefined; });
  return r;
}
const VIAL = { 0: { hand: ['Acid Vial', 'Icebolt'] }, 2: { hand: ['Elixir of Rage'] } };
const beschaeftigtImBild = g => ST.publicState(g.gs, g.e).busy;

const SZENEN = {
  // Nr. 30: eine laufende freie Karte hält den Zug fest
  freieKarte: async () => {
    const r = {};
    { const g = await tisch(3, VIAL); let p, bild; await saeure(g, () => { p = rounds.passRound(g.room, 0, g.host); bild = beschaeftigtImBild(g); return 1; }); r.passen = [await p, bild, beschaeftigtImBild(g), g.state[0].skillTest.busy, g.gs.activePlayer, (await g.pass(0)).val, g.gs.activePlayer]; g.zu(); }
    { const g = await tisch(3, VIAL); await saeure(g, () => { battle.surrender(g.room, 0, g.host); return [g.gs.activePlayer]; }); await bis(() => g.gs.activePlayer === 1); r.aufgeben = [g.ps[2].heroes[0].hp, g.gs.activePlayer, g.stt.eliminated]; g.zu(); }
    { const g = await tisch(3, VIAL); await saeure(g, () => { battle.seatAway(g.room, 0, g.host, { permanent: true }); return 1; }); await weiter(g, () => g.gs.activePlayer === 1); r.gehen = [g.ps[2].heroes[0].hp < 900, g.gs.activePlayer, g.stt.turnsTaken[0], Object.keys(g.stt.passed)]; g.zu(); }   // die CPU spielt danach seinen Zug
    { const g = await tisch(3, VIAL); const a = { cardName: 'Acid Vial', handIndex: 0 }; rounds.setPhaseFor(g.room, 0, 'use_potion', a); await g.host.doUsePotion(g.room, 0, a); const offen = !!g.gs.potionTargeting; r.ruecknahme = [offen, await rounds.playBaseAttack(g.room, 0, 1, g.host), (await g.pass(0)).val, !!g.gs.potionTargeting, g.ps[0].hand.includes('Acid Vial'), g.gs.activePlayer]; g.zu(); }
    return r;
  },
  // Nr. 31: nach Ablauf der Zugzeit spielt die CPU samt offener Zielwahl; die Bedenkzeit eines anderen zählt nicht mit
  zeit: async () => {
    const r = {}, mitUhr = (g, s) => { g.stt.turnTimerSec = s; battle.armTurnTimer(g.room, g.host); }, los = (g, name) => { const a = { cardName: name, handIndex: g.ps[0].hand.indexOf(name), heroIdx: 0 }; return rounds.act(g.room, 0, 'play_spell', a, () => g.host.doPlaySpell(g.room, 0, a), g.host); };
    { const g = await tisch(3, { 0: { hand: ['Icebolt'] } }); los(g, 'Icebolt'); await bis(() => g.gs.potionTargeting); mitUhr(g, 1); r.zielwahl = [await bis(() => g.gs.activePlayer === 1), g.stt.turnsTaken[0]]; g.zu(); }
    { const g = await tisch(3, { 0: { hand: ['Icebolt'] } }); mitUhr(g, 1); r.untaetig = [await bis(() => g.gs.activePlayer === 1), g.stt.zeitUm === undefined]; g.zu(); }
    { const g = await tisch(3, VIAL); mitUhr(g, 1); const a = { cardName: 'Acid Vial', handIndex: 0 }; rounds.setPhaseFor(g.room, 0, 'use_potion', a); await g.host.doUsePotion(g.room, 0, a); g.host.doConfirmPotion(g.room, 0, { selectedIds: ['hero-2-0'] }); await bis(() => g.gs.effectPrompt?.ownerIdx === 2);
      await sleep(1800); const steht = [g.gs.activePlayer, ST.publicState(g.gs, g.e).turnDeadline, g.stt.zeitUm ?? null]; await weiter(g, () => !g.stt.frei);
      r.fremdeFrage = [...steht, g.gs.activePlayer, g.stt.turnDeadline > Date.now(), await weiter(g, () => g.gs.activePlayer === 1)]; g.zu(); }
    return r;
  },
  // Nr. 32: Fragen an den Zugbeginnen der ersten Round
  runde1: async () => {
    const r = {};
    for (const wie of ['passen', 'aufgeben']) {
      let p = null, los = false; const beginn = [];
      const g = await tisch(3, { 0: { heroes: [{ sup: ['Slimy Slime'] }, {}, {}] }, 1: { heroes: [{ sup: ['Slimy Slime'] }, {}, {}] } }, { startregel: (f, q) => { beginn.push(f.pi); if (!los) { los = true; p = wie === 'passen' ? rounds.passRound(q.room, 0, q.host) : battle.surrender(q.room, 0, q.host); } return { cancelled: true }; } });
      r[wie] = [await p ?? null, beginn, g.gs.activePlayer, g.stt.round, g.stt.treiber]; g.zu();
    }
    return r;
  },
  // Nr. 33: „Immediately end your turn" beendet die Round des Spielers
  zugende: async () => {
    const r = {}, K = { Armageddon: {}, 'Phoenix Bombardment': {}, 'Great Offensive': { abil: AB }, 'Off with His Head!': { abil: AB, tot: 1 }, 'Gate to the Armory': {}, 'Gigantisaur Chimera': { hand: ['Gigantisaur Ankylos', 'Gigantisaur Pteranos', 'Gigantisaur Spinor'] }, 'Rebelliokai Terror Tengu': {}, 'Gangster Angel': { hand: ['Angler Angel'] }, 'Teocuilatl, the Embodiment of Gods': { held: 1 } };
    for (const [n, o] of Object.entries(K)) {
      const g = await tisch(3, { 0: { hand: [...(o.held ? [] : [n]), ...(o.hand || []), 'Bird'], discard: ['Glass Sword'], heroes: [o.held ? { name: n } : {}, { sup: ['Cute Dog', 'Gangster Angel'] }, {}] } }, { abil: o.abil || MA });
      if (o.tot) g.ps[0].heroes[2].hp = 0;
      const wahl = f => (f.art === 'ziel' && o.held ? [f.pt.validTargets.find(t => t.type === 'hero').id] : undefined);
      await (o.held ? g.heroFx(0, 0, {}, wahl) : g.play(0, n, { heroIdx: 0, zoneSlot: 1 }, wahl)); r[n] = [g.gs.activePlayer, !!g.stt.passed[0], g.stt.turnsTaken[0]]; g.zu();
    }
    return r;
  },
  // Nr. 34: endet der Zug in der letzten Aktion der Round durch einen Effekt, beginnt der Richtige; die End Phase läuft je Round einmal
  reihenfolge: async () => {
    const g = await tisch(4, { 1: { heroes: [{ name: 'Bad Birthday Girl Cecilia' }, {}, {}] } }), ende = []; const h = g.e.runHooks; g.e.runHooks = function (name, c) { if (name === 'onPhaseStart' && c?.phaseIndex === 5) ende.push(g.gs.activePlayer); return h.apply(this, arguments); };
    for (let k = 0; k < 8 && g.stt.round === 1 && !(g.gs.activePlayer === 1 && [0, 2, 3].every(s => g.stt.passed[s])); k++) await (g.gs.activePlayer === 1 ? g.attack(1, 2) : g.pass());
    await g.heroFx(1, 0); const r = [g.stt.round, g.stt.order[0], g.gs.activePlayer, ende]; g.zu(); return r;
  },
  // Nr. 35: wer sich mit einer freien Karte selbst besiegt, ist nicht mehr am Zug
  raus: async () => {
    const g = await tisch(3, { 0: { hand: ['Acid Vial'], heroes: [{ hp: 100 }, {}, {}] } }); g.ps[0].heroes[1].hp = g.ps[0].heroes[2].hp = 0;
    await g.play(0, 'Acid Vial', {}, f => (f.art === 'ziel' ? ['hero-0-0'] : undefined)); const r = [g.stt.eliminated, g.gs.activePlayer]; g.zu(); return r;
  },
  // Nr. 3: ein wiederbelebter Hero eines Aufgegebenen bringt ihm keinen Zug, und die Partie läuft weiter
  aufgegeben: async () => {
    const g = await tisch(4); await g.aufgeben(2); await g.e.actionReviveHero?.(2, 0, 200, { source: 'Test' }); if (!(g.ps[2].heroes[0].hp > 0)) g.ps[2].heroes[0].hp = 200;
    const zuege = []; for (let k = 0; k < 8; k++) { zuege.push(g.gs.activePlayer); if ((await g.pass()).haengt) break; } const r = [g.ps[2].heroes[0].hp > 0, zuege, g.stt.round]; g.zu(); return r;
  },
  // Regelentscheidungen 1.1.2027: ein Ausgeschiedener mit wiederbelebtem Hero ist zurück im Spiel [ausgeschieden davor, danach, seine Züge, Plätze]; Cardinal Beast Baihu verlässt mit seinem Besitzer das Brett
  wiederda: async () => {
    const g = await tisch(4, { 1: { heroes: [{ sup: ['Cardinal Beast Baihu', 'Bird'] }, {}, {}] }, 2: { heroes: [{ sup: ['Cardinal Beast Baihu'] }, {}, {}] } });
    for (const h of g.ps[1].heroes) h.hp = 0; await g.run(g.e.checkAllHeroesDead()); const r = [[...g.stt.eliminated], g.ps[1].supportZones[0].map(z => z[0] || ''), !!g.inst(2, 0, 0)];
    await g.run(g.e.actionReviveHero(1, 0, 200, { source: 'Test' })); r.push([...g.stt.eliminated]); const zuege = []; for (let k = 0; k < 4; k++) { zuege.push(g.gs.activePlayer); if ((await g.pass()).haengt) break; } r.push(zuege);
    for (const p of [3, 1]) { for (const h of g.ps[p].heroes) h.hp = 0; await g.run(g.e.checkAllHeroesDead()); } r.push(battle.placementsOf(g.gs, 0)); g.zu(); return r;
  },
  // „the first … every turn" am Hero selbst (Cheering Rabbit, Idej Sword - Muras): ein Attack im Zug eines anderen Spielers (Reaction) verbraucht den eigenen Zug nicht [vorher, im eigenen Zug, im fremden, wieder im eigenen]
  ersterWurf: async () => {
    const g = await tisch(3), h = g.ps[0].heroes[0], e = g.e, M = require('../cards/effects/idej-sword-muras.js'), A = { cardType: 'Attack' }, r = [];
    const stand = () => r.push([e.heldWuerfeDiesenZug(h), M.canPlayCard(g.gs, 0, 0, A, e)]), zaehle = (am) => { g.gs.activePlayer = am; return e.zaehleAlsArt('attack', { pi: 0, heroIdx: 0, heroOwner: 0, name: 'Party Crasher', karte: true }); };
    await zaehle(1); stand(); g.gs.activePlayer = 0; stand(); await zaehle(0); stand(); g.gs.activePlayer = 2; stand(); g.gs.activePlayer = 0; stand(); g.zu(); return r;
  },
  // Nr. 2: in der Vorbereitung gegangen → die CPU spielt den Sitz; rechtzeitig zurück → er selbst
  vorbereitung: async () => {
    Rules.abilityStacks = STAPEL; const r = [], { GameEngine } = require('../cards/effects/_engine.js'), H = require('../server.js').skillTestHandlers;
    for (const zurueck of [false, true]) {
      const io = { to: () => ({ emit() {} }), emit() {}, sockets: { sockets: new Map() } };
      const room = { id: 'vb' + zurueck, host: 'A', hostId: 'a', type: 'unranked', spectators: [], status: 'playing', maxPlayers: 8, players: ['A', 'B', 'C'].map((n, i) => ({ username: n, userId: 'cpu-train-' + n, socketId: 'sock' + n, isBot: i > 1 })), skillTest: { phase: 'prep', prepTimerDisabled: true, turnTimerDisabled: true, turnTimerSec: 0, mcts: false } };
      const host = { io, rooms: new Map([[room.id, room]]), activeGames: new Map(), GameEngine, db: { run: async () => {}, get: async () => null }, sanitizeRoom: () => ({}), getRoomList: () => [], destroyRoom() {}, sendGameState() {}, sendSpectatorGameState() {} }; for (const k of Object.keys(H)) if (!(k in host)) host[k] = H[k]; host.scheduleBotTurn = (q, s, o) => ST.scheduleBotTurn(q, s, host, o);
      await prep.start(room, host); const P = room.skillTest.prep, B = { userId: 'cpu-train-B', username: 'B' };
      ST.onSeatLeft(room, B, { id: 'sockB' }, host, { permanent: true }); if (zurueck) ST.onRejoin(room, B, { id: 'sockB2', emit() {} }, host);
      await sleep(60); for (const i of [0, 1]) { P.players[i] = require('../skilltest/autoprep.js').autoBuild(prep.rulesEnv(), P.players[i], undefined, { ready: false }); prep.handleReady(room, i, true, host); }
      if (!await bis(() => room.gameState?.skillTest)) throw new Error('kein Kampf: ' + errs.join(' | ').slice(0, 900) + JSON.stringify(P.players.map(p => [p.ready, p.heroes]))); await sleep(80); const s = room.gameState.skillTest; r.push([s.botSeats.includes(1), !!room.gameState.players[1].disconnected]); room.gameState.result = room.gameState.result || { winnerIdx: 0 }; if (s._watch) clearInterval(s._watch);
    }
    return r;
  },
  // Nr. 61: kommt der Mensch zurück, hört die CPU zwischen zwei Aktionen auf
  rueckkehr: async () => {
    const g = await tisch(3, { 0: { gold: 200, hand: ['Glass Sword', 'Leather Armor', 'Cute Crown', 'Cool Shades', 'Sword of Light', 'Fireball'] } }); g.e._delay = () => (g.e._fastMode ? Promise.resolve() : sleep(40));   // wie die Engine: in der Probe (mcts.js) keine Pausen
    battle.seatAway(g.room, 0, g.host); await bis(() => g.ps[0].hand.length < 6); battle.seatBack(g.room, 0, g.host); const n = g.ps[0].hand.length; await sleep(900);
    const r = [g.stt.botSeats, n - g.ps[0].hand.length <= 1, g.gs.activePlayer, !rounds.beschaeftigt(g.stt)]; g.zu(); return r;
  },
  // Nr. 36: Lizbeth nutzt die Abilities der Heroes aller Gegner, auch aktiv beim entferntesten Sitz
  lizbeth: async () => {
    const r = [];
    for (const d of [1, 2, 3]) {
      const g = await tisch(4, { 0: { hand: ['Fireball', 'Bird'], heroes: [{ name: 'Lizbeth, the Reaper of the Light' }, {}, {}] }, [d]: { heroes: [{ abil: [x3('Destruction Magic'), x3('Leadership'), []] }, {}, {}] } }, { abil: [[], [], []] }); g.e.sync();
      const frei = g.e.getFreeActivatableAbilities(0).filter(a => a.canActivate).map(a => [a.abilityName, a.borrowedFromOwner]); const z = g.e.getFreeActivatableAbilities(0).find(a => a.abilityName === 'Leadership');
      r.push([(g.state[0].heroPlayableCards.own[0] || []).includes('Fireball'), frei, z ? (await g.freeAbility(0, z.heroIdx, z.zoneIdx, { borrowedFromOwner: z.borrowedFromOwner })).val : null]); g.zu();
    }
    return r;
  },
  // Nr. 38, 60: Spielbarkeit gegen jeden Gegner, auch nach einer freien Karte gegen einen anderen
  spielbar: async () => {
    const r = {};
    { const g = await tisch(3, { 0: { hand: ['Betrayal'] }, 2: { heroes: [{ sup: ['Haressassin'] }, {}, {}] } }, { abil: ['Decay Magic', 'Magic Arts', 'Support Magic'].map(x3) }); g.e.sync(); r.betrayal = (g.state[0].heroPlayableCards.own[0] || []).includes('Betrayal'); g.zu(); }
    { const g = await tisch(3, { 0: { hand: ['Arcane Lamp', 'Dark Gear'] }, 1: { heroes: [{ sup: ['Bird'] }, {}, {}] } }); await g.play(0, 'Arcane Lamp', {}, f => (f.art === 'playerPicker' ? { playerIdx: 2 } : undefined)); r.nachLampe = [g.ps[0].hand, (g.state[0].unactivatableArtifacts || []).includes('Dark Gear')]; g.zu(); }
    return r;
  },
  // Nr. 62: drei Heroes auf der Hand, einer davon Zhigao
  zhigao: async () => {
    const { autoFillHeroes, autoBuild } = require('../skilltest/autoprep.js'), env = prep.rulesEnv(), ps = Rules.emptyPlayer(); ps.hand = ['Zhigao, the Heavenly Emperor', 'Gon, the Frostbringer', 'Zamorin, the Spice Rajah', 'Heal'];
    const gesetzt = Rules.applyMove(env, ps, { type: 'place', from: { kind: 'hand', idx: 2 }, to: { kind: 'hero', hi: 1 } }).ps, voll = p => [Rules.boardFull(p), Rules.hasZhigao(p), Rules.readyProblem(p)];
    const f = autoFillHeroes(env, Rules.clone(gesetzt)); return [voll(autoFillHeroes(env, Rules.clone(ps))), voll(Object.assign(autoBuild(env, Rules.clone(ps)), { ready: false })), voll(f), f.heroes[1]];
  },
  // Nr. 4, 40: „every turn the turn player …" gilt jedem Spieler in seinem Zug
  jederZug: async () => {
    const g = await tisch(3, { 0: { hand: ['Bird', 'Bird', 'Fireball', 'Fireball'] }, 1: { hand: ['Bird', 'Bird', 'Fireball', 'Fireball'], area: 'Acid Rain' }, 2: { hand: ['Bird', 'Bird', 'Fireball', 'Fireball'] } }), r = { regen: [], ghazma: null, abwehr: [] };
    for (let k = 0; k < 6; k++) { const pi = g.gs.activePlayer, x = await g.play(pi, 'Fireball', { heroIdx: k < 3 ? 0 : 1 }); r.regen.push([pi, x.spur.some(f => f[1] === pi && /Acid Rain/.test(f[2] || ''))]); } g.zu();
    const q = await tisch(3, { 2: { heroes: [{ name: 'Ghazma, the Worm Feeder' }, {}, {}] } }); q.ps.forEach(p => { p.deletedPile = ['Bird', 'Cute Dog', 'Bird']; p.hand = []; }); await q.runde(2); r.ghazma = q.ps.map(p => [p.hand.length, p.deletedPile.length]); q.zu();
    // Resistance 1: der erste Effekt in jedem Spielerzug [am Zug, gefroren]; S1 ist vor S2 und danach noch einmal dran
    const w = await tisch(3, { 0: { heroes: [{ abil: [['Resistance'], x3('Fighting'), x3('Magic Arts')] }, {}, {}] }, 1: { hand: ['Icebolt', 'Icebolt'] }, 2: { hand: ['Icebolt'] } });
    await w.attack(0, 1); for (const [pi, hi] of [[1, 0], [2, 0], [0, 2], [1, 1]]) { if (!pi) { await w.attack(0, hi); continue; } await w.play(pi, 'Icebolt', { heroIdx: hi }, f => f.art === 'ziel' ? ['hero-0-0'] : undefined); r.abwehr.push([pi, !!w.ps[0].heroes[0].statuses?.frozen]); } w.zu();
    return r;
  },
  // Aufgeschobene Folgen einer CPU-Karte (Spielweg ohne den Nachlauf der Sockets in server.js): Skeleton Demon fragt, bevor die CPU weiterspielt [Frage im Zug von, am Zug, Schaden]
  folgen: async () => {
    const r = {};
    for (const n of ['Boomerang', 'Spontaneous Reappearance']) {
      const g = await tisch(3, { 0: { hand: [n, 'Icebolt'], discard: ['Glass Sword'] }, 2: { heroes: [{ sup: ['Skeleton Demon'] }, {}, {}] } });
      const a = { cardName: n, handIndex: 0, heroIdx: 0 }, im = [], frei = n === 'Boomerang'; rounds.setPhaseFor(g.room, 0, frei ? 'use_artifact_effect' : 'play_spell', a);
      const weg = async () => { if (!frei) return rounds.act(g.room, 0, 'play_spell', a, () => g.host.doPlaySpell(g.room, 0, a), g.host); await g.host.doUseArtifactEffect(g.room, 0, a); return g.gs.potionTargeting ? g.host.doConfirmPotion(g.room, 0, { selectedIds: g.zielwahl(g.gs.potionTargeting, 0) }) : true; };
      await g.run(weg(), f => { if (f.pi === 2) im.push([g.gs.activePlayer, rounds.beschaeftigt(g.stt)]); return f.pi === 2 && f.art === 'ziel' ? ['hero-0-0'] : undefined; }); r[n] = [im, g.gs.activePlayer, 900 - g.ps[0].heroes[0].hp]; g.zu();
    }
    return r;
  },
  // Nr. 41: jeder Halter wird zu Beginn bzw. am Ende des Zuges jedes Gegners gefragt; Unwanted Audience trifft später beschworene Creatures jedes betroffenen Spielers
  halter: async () => {
    const r = {};
    for (const [k, o] of Object.entries({ 'Jump in the River': {}, 'Dive Down': { area: 'Gigalopolis, the Mega-City' }, 'Fun-Fun Circus Clown': {} })) {
      const fr = [], g = await tisch(3, { 1: { hand: [k], heroes: [{ sup: ['Bird'] }, {}, {}] }, 2: { hand: [k], area: o.area, heroes: [{ sup: ['Bird'] }, {}, {}] } }, { abil: ['Magic Arts', 'Fighting', 'Summoning Magic'].map(x3), startregel: () => ({ cancelled: true }) });
      for (const s of [1, 2]) { const c = g.inst(s, 0, 0).counters; c.applauseCounter = c.applause = 2; }
      await g.runde(1, f => { if ((f.ep?.title || '').includes(k)) { fr.push(`${f.pi}@${g.gs.activePlayer}`); return { cancelled: true }; } return undefined; }); r[k] = fr.sort(); g.zu();
    }
    const U = require('../cards/effects/_loader').loadCardEffect('Unwanted Audience'), g = await tisch(3, { 0: { hand: [] } });
    g.gs._unwantedAudience = { player: 2, owner: 1, turn: g.gs.turn, frueher: { player: 0, owner: 1, turn: g.gs.turn } }; const c = g.e._trackCard('Thebinxan War Counselor', 0, 'support', 0, 1); g.ps[0].supportZones[0][1] = [c.name]; await U.spaeterGekommen(g.e, c); r.audience = !!c.counters.active_locked; g.zu();
    return r;
  },
};

(async () => {
  const R = {};
  for (const [k, f] of Object.entries(SZENEN)) {
    if (process.env.NUR && !new RegExp(process.env.NUR).test(k)) continue;
    errs.length = 0;
    try { R[k] = await f(); } catch (e) { R[k] = { fehler: e.stack }; }
    const u = errs.filter(x => !/^\[(profil|deck-profile)/.test(x)); if (u.length && !R[k]?.fehler) R[k + '_meldungen'] = u.slice(0, 3).map(x => x.slice(0, 300));
  }
  out('ERGEBNIS ' + JSON.stringify(R)); FERTIG();
})();
