'use strict';
// Hilfsprozess zu `zusatzaktion-tore.test.js` (kein eigener Test): spielt Handkarten über die echten Handler aus server.js (`skillTestHandlers`, Simulationsmodus
// ohne Serverstart) und gibt den Stand als eine Zeile `ERGEBNIS {…}` aus. Eigener Prozess, weil der geladene Server Zeitgeber offen hält.
// Spielgestalter 14.12.2026: „Hauptaktion zuerst" (Quick Attack, Fire Bolts' freiwillige Zusatzaktion), „Gewährungen zuerst" (enge Geber zahlen vor der Hauptaktion),
// „place ist keine Aktion" (500 Piranhas: kein Bleed, kein Flashbang, kein Zähler, keine Helden-Tore/-Steuern) und Fire Bolts' 200er-Weg nur, wenn die Hauptaktion zahlt.
// Nachtrag 14.12.2026: Rangfolge „inhärent frei > enge Gewährung > Hauptaktion" (Quick Attack, Elusive Hind), Wolflesias Gewährung nur „with this Creature",
// Kent/Chalice sperren auch den Place, Temple of Sacrifice: „No Sacrifice" statt „Cancel" im Hauptaktions-Fall.
const path = require('path');
process.env.PP_ST_SIM = '1';
if (!process.env.NODE_ENV) process.env.NODE_ENV = 'production';
const log = console.log;
console.log = () => {};
const H = require(path.join(__dirname, '..', 'server.js')).skillTestHandlers;
const { GameEngine } = require(path.join(__dirname, '..', 'cards', 'effects', '_engine.js'));

function neu({ hand = [], dm3 = false, phase = 3, zonen = null, helden = ['Andras, the Human Weapon', 'Alex, Trainer of Heroes', 'Arnold, the Maximum Lotl'] } = {}) {
  const leer = () => [[], [], []];
  const held = (name) => ({ name, hp: 400, maxHp: 400, atk: 50, baseAtk: 50, statuses: {} });
  const spieler = (username, h) => ({
    username, socketId: null, hand: [...h], heroes: helden.map(held), heroesActedThisTurn: [],
    abilityZones: zonen || [dm3 ? [['Destruction Magic', 'Destruction Magic', 'Destruction Magic'], [], []] : [['Fighting'], [], []], [['Summoning Magic'], ['Summoning Magic'], ['Summoning Magic']], [['Fighting'], [], []]],
    supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: ['Quick Attack', 'Quick Attack'], discardPile: [], deletedPile: [], potionDeck: [], gold: 10,
  });
  const gs = { turn: 3, activePlayer: 0, currentPhase: phase, log: [], hoptUsed: {}, players: [spieler('A', hand), spieler('B', [])], areaZones: [] };
  const room = { id: 'zt', players: [{ username: 'A', socketId: null }, { username: 'B', socketId: null }], spectators: [], gameState: gs, status: 'playing', type: 'unranked' };
  const io = { to: () => ({ emit() {} }), emit() {} };
  const e = new GameEngine(room, io, () => {});
  e.io = io; e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = () => {};
  e._isSelfPlay = true; e.isPuzzle = true;
  e._promptEffectTargetKern = async (pi, valid) => { const z = (valid || []).find(v => v && v.owner !== pi) || (valid || [])[0]; return z ? [z.id] : null; };
  room.engine = e;
  e._aktionsfolgeNeu();
  return { room, e, gs, ps: gs.players[0] };
}
const folge = (t) => t.e.aktionsfolge(0).map(x => x.bezahlt);

(async () => {
  const out = {};
  {
    const t = neu({ hand: ['Quick Attack'] });
    t.e.registerAdditionalActionType('zt_zweite', { isSecondActionGrant: true, allowedCategories: ['spell', 'attack', 'creature'], heroRestricted: false, filter: () => true });
    t.e.grantAdditionalAction(t.e._trackCard('Zhigao, the Heavenly Emperor', 0, 'hero', 2), 'zt_zweite');
    const gespielt = await H.doPlaySpell(t.room, 0, { cardName: 'Quick Attack', handIndex: 0, heroIdx: 0 });
    await t.e._runPostChainActions();
    out.quickAttack = { gespielt, folge: folge(t), gehandelt: t.ps.heroesActedThisTurn, phase: t.gs.currentPhase, zuschlagOffen: t.e._isSecondActionGrantAvailable(0, { isSecondActionGrant: true }) };
  }
  {
    const t = neu({ hand: ['500 Piranhas in a Monster Suit'] });
    t.ps._missionLockTurn = t.gs.turn; t.ps._missionCharges = 1;
    t.gs.players[1].supportZones[0][0] = ['Nimble Monkee'];
    t.e._trackCard('Nimble Monkee', 1, 'support', 0, 0).turnPlayed = 1;
    t.ps._actionsPlayedThisPhase = 1; t.ps.heroesActedThisTurn.push(1);   // die bezahlte Hauptaktion lief schon
    await t.e.runHooks('onAnyActionResolved', { actionType: 'spell', playerIdx: 0, heroIdx: 1, cardName: 'X', isAdditional: false, isInherent: false, isFree: false, _skipReactionCheck: true, _missionGebucht: true });
    // ★ Spielgestalter 14.12.2026 („'place' gilt nicht als Action … Bleed würde hier sowieso keinen Sinn ergeben"): Held 0 blutet, ein Flashbang des Gegners ist scharf.
    t.ps.heroes[0].statuses.bleeding = { duration: 3 };
    const fb = t.e._trackCard('Flashbang', 1, 'deleted', -1, -1);
    fb.counters = { flashbangTargetIdx: 0, flashbangArmedTurn: t.gs.turn };
    const zugVorher = t.ps._actionsPlayedThisTurn || 0;
    let aktionsMeldungen = 0;
    const _rh = t.e.runHooks.bind(t.e);
    t.e.runHooks = async (name, ctx) => { if (name === 'onActionUsed') aktionsMeldungen++; return _rh(name, ctx); };
    const gespielt = await H.doPlayCreature(t.room, 0, { cardName: '500 Piranhas in a Monster Suit', handIndex: 0, heroIdx: 0, zoneSlot: 0 });
    await t.e._runPostChainActions();
    t.e.runHooks = _rh;
    out.piranhas = { gespielt, aufBrett: t.e.cardInstances.some(i => i.name === '500 Piranhas in a Monster Suit' && i.zone === 'support'), folge: folge(t), phase: t.gs.currentPhase,
      zweiteOffen: t.e.zweiteAktionOffen(0), missionLadungen: t.ps._missionCharges };
    out.piranhasAusloeser = { hpHeld0: t.ps.heroes[0].hp, zugZaehler: (t.ps._actionsPlayedThisTurn || 0) - zugVorher, flashbangScharf: fb.counters.flashbangArmedTurn === t.gs.turn, aktionsMeldungen };
  }
  // ★ Spielgestalter 14.12.2026 (Fire Bolts): als erste Aktion der Action Phase wird die 200-Rückstoß-Zusatzaktion angeboten — „Ja": Zusatzaktion, die Hauptaktion bleibt;
  // „Nein": die Hauptaktion zahlt. Gerrymander kann die Wahl umleiten.
  for (const ja of [true, false]) {
    const t = neu({ hand: ['Fire Bolts'], dm3: true });
    t.ps.heroes.forEach(h => { h.hp = 600; h.maxHp = 600; });
    const fragen = [];
    const _pg = t.e.promptGeneric.bind(t.e);
    t.e.promptGeneric = async (pi, data) => {
      if (data?.title !== 'Fire Bolts — Enhanced Mode') return _pg(pi, data);
      const g = t.e._findActiveGerrymander;
      t.e._findActiveGerrymander = () => ({ id: 'g', name: 'Gerrymander' });
      const umleitung = !!t.e._tryGerrymanderRedirect(pi, { ...data });
      t.e._findActiveGerrymander = g; delete t.gs.gerryUsed;
      fragen.push({ pi, umleitung });
      return ja ? { confirmed: true } : { cancelled: true };
    };
    const gespielt = await H.doPlaySpell(t.room, 0, { cardName: 'Fire Bolts', handIndex: 0, heroIdx: 0 });
    await t.e._runPostChainActions();
    out[ja ? 'fireBoltsJa' : 'fireBoltsNein'] = { gespielt, fragen, folge: folge(t), hauptaktionFrei: t.e.hauptaktionZuerst(0), gehandelt: t.ps.heroesActedThisTurn, phase: t.gs.currentPhase, hpHeld0: t.ps.heroes[0].hp };
  }
  {
    const t = neu({ hand: ['Nimble Monkee'] });
    t.e.registerAdditionalActionType('zt_frei', { allowedCategories: ['creature'], heroRestricted: false, filter: (cd) => cd?.cardType === 'Creature' });
    const g = t.e._trackCard('Deepsea Primordium', 0, 'support', 2, 0); t.ps.supportZones[2][0] = ['Deepsea Primordium'];
    t.e.grantAdditionalAction(g, 'zt_frei');
    const gespielt = await H.doPlayCreature(t.room, 0, { cardName: 'Nimble Monkee', handIndex: 0, heroIdx: 1, zoneSlot: 0 });
    await t.e._runPostChainActions();
    out.geber = { gespielt, folge: folge(t), phase: t.gs.currentPhase, geberLadung: g.counters?.aaGrants?.zt_frei };
  }
  // ★ Spielgestalter 14.12.2026 (Fire Bolts): der 200er-Weg nur, wenn die normale Hauptaktion den Guss bezahlt — nicht über eine Gewährung, nicht als zweite Aktion über einen
  // Zuschlag, nicht unter Duigno oder Mission. Dann keine Frage, 50 Rückstoß.
  const fireBolts = async (name, vorher) => {
    const t = neu({ hand: ['Fire Bolts'], dm3: true });
    t.ps.heroes.forEach(h => { h.hp = 600; h.maxHp = 600; });
    const extra = (await vorher(t)) || {};
    const fragen = [];
    const _pg = t.e.promptGeneric.bind(t.e);
    t.e.promptGeneric = async (pi, data) => { if (data?.title !== 'Fire Bolts — Enhanced Mode') return _pg(pi, data); fragen.push(pi); return { confirmed: true }; };
    const gespielt = await H.doPlaySpell(t.room, 0, { cardName: 'Fire Bolts', handIndex: 0, heroIdx: 0 });
    await t.e._runPostChainActions();
    out[name] = { gespielt, fragen, folge: folge(t), phase: t.gs.currentPhase, hpHeld0: t.ps.heroes[0].hp, ...Object.fromEntries(Object.entries(extra).map(([k, f]) => [k, f()])) };
  };
  await fireBolts('fbGewaehrung', (t) => {
    t.e.registerAdditionalActionType('zt_zauber', { allowedCategories: ['spell'], heroRestricted: true, filter: (cd) => cd?.name === 'Fire Bolts' });
    const g = t.e._trackCard('Nimble Monkee', 0, 'support', 0, 0); t.ps.supportZones[0][0] = ['Nimble Monkee'];
    t.e.grantAdditionalAction(g, 'zt_zauber');
    return { ladung: () => g.counters?.aaGrants?.zt_zauber };
  });
  await fireBolts('fbMission', (t) => { t.ps._missionLockTurn = t.gs.turn; t.ps._missionCharges = 2; return { missionLadungen: () => t.ps._missionCharges }; });
  await fireBolts('fbDuigno', (t) => { t.ps._additionalActionsLockedTurn = t.gs.turn; });
  await fireBolts('fbZweite', async (t) => {
    t.e.registerAdditionalActionType('zt_zweite', { isSecondActionGrant: true, allowedCategories: ['spell', 'attack', 'creature'], heroRestricted: false, filter: () => true });
    const z = t.e._trackCard('Zhigao, the Heavenly Emperor', 0, 'hero', 2);
    t.e.grantAdditionalAction(z, 'zt_zweite');
    t.ps._actionsPlayedThisPhase = 1; t.ps.heroesActedThisTurn.push(1);   // die bezahlte Hauptaktion lief schon (Held 1)
    await t.e.runHooks('onAnyActionResolved', { actionType: 'spell', playerIdx: 0, heroIdx: 1, cardName: 'X', isAdditional: false, isInherent: false, isFree: false, _skipReactionCheck: true, _missionGebucht: true });
    return { zuschlag: () => z.counters?.aaGrants?.zt_zweite };
  });
  // ★ Spielgestalter 14.12.2026: „place" ist nie „ein Hero führt eine Action aus" — Saint Nicolas (ohne Potion) und Plant Golem sperren den Place nicht, Saint Nicolas
  // verlangt keine Potion dafür; eine normale Beschwörung desselben Helden bleibt gesperrt.
  for (const sperre of ['nicolas', 'nicolasPotion', 'golem']) {
    const t = neu({ hand: ['500 Piranhas in a Monster Suit', 'Nimble Monkee', ...(sperre === 'nicolasPotion' ? ['Acid Vial'] : [])],
      helden: ['Andras, the Human Weapon', sperre === 'golem' ? 'Alex, Trainer of Heroes' : 'Saint Nicolas', 'Arnold, the Maximum Lotl'] });
    t.gs.players[1].supportZones[0][0] = ['Nimble Monkee'];
    t.e._trackCard('Nimble Monkee', 1, 'support', 0, 0).turnPlayed = 1;
    if (sperre === 'golem') { t.ps.supportZones[1][2] = ['Plant Golem']; t.e._trackCard('Plant Golem', 0, 'support', 1, 2).turnPlayed = 1; }
    let steuer = 0;
    const _pay = t.e.payHeroActionCost.bind(t.e);
    t.e.payHeroActionCost = async (...a) => { steuer++; return _pay(...a); };
    const piranhas = !!(await H.doPlayCreature(t.room, 0, { cardName: '500 Piranhas in a Monster Suit', handIndex: 0, heroIdx: 1, zoneSlot: 0 }));
    await t.e._runPostChainActions();
    const nachPlace = { steuer, hand: [...t.ps.hand], folge: folge(t) };
    // Gegenprobe: dieselbe Hand beschwört normal (eine Helden-Aktion) — gesperrt bzw. besteuert.
    const monkeeErlaubt = !!t.e.validateActionPlay(0, 'Nimble Monkee', t.ps.hand.indexOf('Nimble Monkee'), 1, ['Creature'], { zoneSlot: 2 });
    out['platz_' + sperre] = { piranhas, aufBrett: t.e.cardInstances.some(i => i.name === '500 Piranhas in a Monster Suit' && i.zone === 'support'), ...nachPlace, monkeeErlaubt };
  }
  // ★★ Rangfolge (Spielgestalter 14.12.2026: „Inherently free tops the narrow (granted) Action, which in turn tops the normal Action."): ein von sich aus freies Spiel
  // verbraucht keine passende enge Gewährung — in der Action Phase zahlt wie vor „Gewährungen zuerst" die Hauptaktion, in der Main Phase ist es einfach frei.
  for (const phase of [3, 2]) {
    const t = neu({ hand: ['Quick Attack'], phase });
    t.e.registerAdditionalActionType('zt_angriff', { allowedCategories: ['attack'], heroRestricted: true, filter: (cd) => cd?.cardType === 'Attack' });
    const g = t.e._trackCard('Nimble Monkee', 0, 'support', 0, 0); t.ps.supportZones[0][0] = ['Nimble Monkee'];
    t.e.grantAdditionalAction(g, 'zt_angriff');
    const gespielt = await H.doPlaySpell(t.room, 0, { cardName: 'Quick Attack', handIndex: 0, heroIdx: 0 });
    await t.e._runPostChainActions();
    out['rang_quick' + phase] = { gespielt, ladung: g.counters?.aaGrants?.zt_angriff, folge: folge(t), gehandelt: t.ps.heroesActedThisTurn };
  }
  for (const phase of [3, 2]) {
    const t = neu({ hand: ['Elusive Hind'], phase });
    t.e.registerAdditionalActionType('zt_kreatur', { allowedCategories: ['creature'], filter: (cd) => cd?.cardType === 'Creature' });
    const g = t.e._trackCard('Nimble Monkee', 0, 'support', 2, 0); t.ps.supportZones[2][0] = ['Nimble Monkee'];
    t.e.grantAdditionalAction(g, 'zt_kreatur');
    const plaetze = t.e.inherentFreiPlaetze(0)['Elusive Hind'] || [];
    // Die (alte) Wahl des Spielers wird mitgeschickt — der Server verbraucht den Geber trotzdem nicht.
    const gespielt = await H.doPlayCreature(t.room, 0, { cardName: 'Elusive Hind', handIndex: 0, heroIdx: 1, zoneSlot: 0, additionalActionProvider: g.id });
    await t.e._runPostChainActions();
    out['rang_hind' + phase] = { gespielt, ladung: g.counters?.aaGrants?.zt_kreatur, folge: folge(t), gehandelt: t.ps.heroesActedThisTurn, frei10: plaetze.includes('1:0') };
  }
  // ★ Wolflesia (Spielgestalter 14.12.2026: „use … with this Creature"): ihre Gewährung zahlt nur Spells, die SIE wirkt — nie den normalen Guss des Helden ihrer Spalte.
  for (const [name, phase, via] of [['wolf_heldAP', 3, false], ['wolf_heldMP', 2, false], ['wolf_viaAP', 3, true], ['wolf_viaMP', 2, true]]) {
    const t = neu({ hand: ['Brilliant Idea'], phase, zonen: [[['Fighting'], ['Support Magic'], []], [['Summoning Magic'], [], []], [['Fighting'], [], []]] });
    t.ps.mainDeck = ['Quick Attack', 'Nimble Monkee'];
    const w = t.e._trackCard('Wolflesia, the Canine Flower', 0, 'support', 0, 1); t.ps.supportZones[0][1] = ['Wolflesia, the Canine Flower'];
    w.counters.attachedHero = 'Rafflesia, the Poison Princess';
    require(path.join(__dirname, '..', 'cards', 'effects', 'wolflesia-the-canine-flower.js')).onAttachHero(t.e, { card: w, _engine: t.e });
    t.e.promptGeneric = async (pi, d) => (d?.type === 'cardGallery' ? { cardName: 'Nimble Monkee' } : { confirmed: true });
    const gespielt = !!(await H.doPlaySpell(t.room, 0, { cardName: 'Brilliant Idea', handIndex: 0, heroIdx: 0, ...(via ? { viaCreatureInstId: w.id } : {}) }));
    await t.e._runPostChainActions();
    out[name] = { gespielt, ladung: w.counters?.aaGrants?.[`creature_spell_cast_${w.id}`], folge: folge(t), gehandelt: t.ps.heroesActedThisTurn, hand: [...t.ps.hand] };
  }
  // ★ Kent/Overflowing Chalice (Spielgestalter 14.12.2026): die Spieler-Sperre „you cannot perform Actions" gilt auch für den Place; Plant Golem (Helden-Sperre) nicht.
  for (const sperre of ['kent', 'chalice', 'golem']) {
    const t = neu({ hand: ['500 Piranhas in a Monster Suit', 'Nimble Monkee'] });
    t.gs.players[1].supportZones[0][0] = ['Nimble Monkee'];
    t.e._trackCard('Nimble Monkee', 1, 'support', 0, 0).turnPlayed = 1;
    if (sperre === 'kent') t.ps._playerActionLockedTurn = t.gs.turn;
    if (sperre === 'chalice') t.ps.actionLocked = true;
    if (sperre === 'golem') { t.ps.supportZones[1][2] = ['Plant Golem']; t.e._trackCard('Plant Golem', 0, 'support', 1, 2).turnPlayed = 1; }
    const liste = t.e.getHeroPlayableCards(0)?.own?.[1] || [];
    const gespielt = !!(await H.doPlayCreature(t.room, 0, { cardName: '500 Piranhas in a Monster Suit', handIndex: 0, heroIdx: 1, zoneSlot: 0 }));
    out['sperre_' + sperre] = { gespielt, liste };
  }
  // ★ Temple of Sacrifice (Spielgestalter 14.12.2026): im Hauptaktions-Fall heißt der Abbruchknopf der Opferwahl „No Sacrifice" (er spielt mit der Hauptaktion);
  // in der Main Phase bricht er wirklich ab und bleibt „Cancel" (Standard).
  for (const fall of ['haupt', 'main']) {
    const t = neu({ hand: ['Temple of Sacrifice'], phase: fall === 'haupt' ? 3 : 2, zonen: [[['Summoning Magic'], [], []], [['Summoning Magic'], [], []], [[], [], []]] });
    t.ps.supportZones[1][0] = ['Nimble Monkee']; t.e._trackCard('Nimble Monkee', 0, 'support', 1, 0).turnPlayed = 1;
    t.e._isSelfPlay = false; t.e._cpuPlayerIdx = -1;   // ein Mensch sieht die Opferwahl (die CPU fragt vorher Ja/Nein)
    let knopf;
    t.e._promptEffectTargetKern = async (pi, valid, cfg) => { knopf = cfg?.cancelLabel ?? null; return null; };
    await H.doPlaySpell(t.room, 0, { cardName: 'Temple of Sacrifice', handIndex: 0, heroIdx: 0 });
    await t.e._runPostChainActions();
    out['temple_' + fall] = { knopf, folge: folge(t), imSpiel: t.e.cardInstances.some(i => i.name === 'Temple of Sacrifice' && i.zone === 'area') };
  }
  log('ERGEBNIS ' + JSON.stringify(out));
  process.exit(0);
})().catch((err) => { log('FEHLER ' + (err && err.stack)); process.exit(1); });
