'use strict';
// Hilfsprozess zu `abgang-haken.test.js` (kein eigener Test): Abgangs-Auslöser, deren Frage/Wahl erst NACH dem Abgang der Karte erscheinen darf (Klasse „Abgangs-Haken").
// Gibt eine Zeile `ERGEBNIS {…}` aus.
const { neu, log } = require('./spell-level-spielweg.spielweg.js');

function szene(fuell, handA = []) {
  const t = neu({ handA, phase: 3 });
  t.gs.currentPhase = 3; t.gs.activePlayer = 0;
  for (const n of handA) t.e._trackCard(n, 0, 'hand', -1, -1);
  const inst = {};
  for (const [pi, hi, si, name] of fuell) { t.gs.players[pi].supportZones[hi][si] = [name]; const i = t.e._trackCard(name, pi, 'support', hi, si); i.zone = 'support'; inst[name] = i; }
  t.inst = inst;
  return t;
}
const SZENEN = {
  // Chaorc Rider Warg wird zerstört: die Frage „Discard 1 card …" steht, wenn der Warg die Zone schon verlassen hat
  wargZerstoeren: async () => {
    const t = szene([[0, 0, 0, 'Chaorc Rider Warg']], ['Quick Attack']);
    const warg = t.inst['Chaorc Rider Warg']; const fragen = []; let abwurf = 0;
    t.e.promptGeneric = async (pi, cfg) => { fragen.push({ titel: cfg.title, zone: warg.zone, imBrett: (t.gs.players[0].supportZones[0][0] || []).includes('Chaorc Rider Warg') }); return true; };
    t.e.actionPromptForceDiscard = async () => { abwurf++; return true; };
    await t.e.actionDestroyCard({ name: 'Fremd', owner: 1 }, warg, { sourceOwner: 1 });
    return { fragen, abwurf, zoneNachher: warg.zone, opfer: t.gs.players[0]._creaturesSacrificedThisTurn ?? null };
  },
  // Pollution Piranha stirbt durch Schaden (Schadens-Batch-Weg, ohne actionMoveCard): die Wahl steht trotzdem, nach dem Abgang
  piranhaSchadenstod: async () => {
    const t = szene([[0, 0, 0, 'Pollution Piranha']], ['Quick Attack', 'Heal']);
    const pir = t.inst['Pollution Piranha']; const fragen = [];
    t.e.promptGeneric = async (pi, cfg) => { fragen.push({ typ: cfg.type, zone: pir.zone, imBrett: (t.gs.players[0].supportZones[0][0] || []).includes('Pollution Piranha') }); return { cardName: 'Heal', handIndex: 1 }; };
    await t.e.actionDealCreatureDamage({ name: 'Fireball', owner: 1 }, pir, 9999, 'other', { sourceOwner: 1 });
    await t.e._runPostChainActions?.();
    return { fragen, geloescht: [...t.gs.players[0].deletedPile], hand: [...t.gs.players[0].hand], zone: pir.zone };
  },
  piranhaZerstoeren: async () => {
    const t = szene([[0, 0, 0, 'Pollution Piranha']], ['Quick Attack', 'Heal']);
    const pir = t.inst['Pollution Piranha']; const fragen = [];
    t.e.promptGeneric = async (pi, cfg) => { fragen.push({ typ: cfg.type, zone: pir.zone, imBrett: (t.gs.players[0].supportZones[0][0] || []).includes('Pollution Piranha') }); return { cardName: 'Quick Attack', handIndex: 0 }; };
    await t.e.actionDestroyCard({ name: 'Fremd', owner: 1 }, pir, { sourceOwner: 1 });
    return { fragen, geloescht: [...t.gs.players[0].deletedPile], hand: [...t.gs.players[0].hand] };
  },
  // Rain Viola (Ausrüstung) geht in die Ablage: die Deck-Suche steht erst, wenn sie die Zone verlassen hat; die Karte kommt auf die Hand
  violaZerstoeren: async () => {
    const t = szene([[0, 0, 0, 'Rain Viola']], []);
    const v = t.inst['Rain Viola']; const fragen = [];
    t.e.promptGeneric = async (pi, cfg) => { fragen.push({ typ: cfg.type, zone: v.zone, imBrett: (t.gs.players[0].supportZones[0][0] || []).includes('Rain Viola') }); return { cardName: 'Quick Attack' }; };
    await t.e.actionDestroyCard({ name: 'Fremd', owner: 1 }, v, { sourceOwner: 1 });
    return { fragen, hand: [...t.gs.players[0].hand] };
  },
  // Thunder Trumpet (Ausrüstung) geht in die Ablage: die Zielwahl steht erst, wenn er die Zone verlassen hat
  trumpetZerstoeren: async () => {
    const t = szene([[0, 0, 0, 'Thunder Trumpet']], []);
    const v = t.inst['Thunder Trumpet']; const fragen = [];
    t.e.promptEffectTarget = async (pi, valid) => { fragen.push({ zone: v.zone, imBrett: (t.gs.players[0].supportZones[0][0] || []).includes('Thunder Trumpet') }); return null; };
    await t.e.actionDestroyCard({ name: 'Fremd', owner: 1 }, v, { sourceOwner: 1 });
    return { fragen };
  },
  // Aquanian Orkallion geht: der Strudel (Abräumen aller Areas) läuft erst nach seinem Abgang
  orkallionAbgang: async () => {
    const t = szene([[0, 0, 0, 'Aquanian Orkallion']], []);
    const o = t.inst['Aquanian Orkallion']; const folge = [];
    t.gs.areaZones = [[], []];
    const ar = t.e._trackCard('Gloomy Village', 1, 'area', -1, -1); ar.zone = 'area'; t.gs.areaZones[1].push('Gloomy Village');
    const bc = t.e._broadcastEvent; t.e._broadcastEvent = (n, d) => { if (n === 'play_zone_animation') folge.push('strudel:' + d.type + ':orkallionZone=' + o.zone + ',imBrett=' + (t.gs.players[0].supportZones[0][0] || []).includes('Aquanian Orkallion')); return bc(n, d); };
    await t.e.actionDestroyCard({ name: 'Fremd', owner: 1 }, o, { sourceOwner: 1 });
    return { folge, areaZone: ar.zone };
  },
  // ── Ersatz-Fenster VOR dem Vorab-Flug (Bonegrinder, Spirit of the Shattered Trident) ──
  ...Object.fromEntries(['zerstoeren', 'ablegen'].flatMap(weg => [true, false].map(ja => [`bone_${weg}_${ja ? 'ja' : 'nein'}`, async () => {
    const t = szene([[0, 0, 0, 'Burning Skeleton']], []);
    const sk = t.inst['Burning Skeleton']; t.gs.areaZones = [['The Bonegrinder'], []];
    const bg = t.e._trackCard('The Bonegrinder', 0, 'area', -1, -1); bg.zone = 'area';
    const fluege = []; const bc = t.e._broadcastEvent;
    t.e._broadcastEvent = (n, d) => { if (n === 'play_pile_transfer') fluege.push(`${d.from}>${d.to}`); return bc(n, d); };
    const fragen = [];
    t.e.promptGeneric = async (pi, cfg) => { fragen.push({ fluegeVorher: fluege.length, zone: sk.zone, imBrett: (t.gs.players[0].supportZones[0][0] || []).includes('Burning Skeleton') }); return ja; };
    const hand0 = t.gs.players[0].hand.length;
    if (weg === 'zerstoeren') await t.e.actionDestroyCard({ name: 'Fremd', owner: 1 }, sk, { sourceOwner: 1 });
    else await t.e.sendBoardCardToDiscard(sk, { source: { name: 'Fremd', owner: 1 }, sourceOwner: 1 });
    return { fragen, fluege, geloescht: [...t.gs.players[0].deletedPile], ablage: [...t.gs.players[0].discardPile], gezogen: t.gs.players[0].hand.length - hand0 };
  }]))),
  // Heldentod: die Ausrüstung des Gefallenen wird vom Spirit heimgeholt — EIN Flug vom Brett auf den Handplatz, kein Flug zur Ablage
  ...Object.fromEntries([true, false].map(ja => [`spirit_heldentod_${ja ? 'ja' : 'nein'}`, async () => {
    const t = szene([[0, 0, 0, 'Communication Device'], [0, 0, 1, 'Spirit of the Shattered Trident']], ['Quick Attack']);
    const fluege = []; const bc = t.e._broadcastEvent;
    t.e._broadcastEvent = (n, d) => { if (n === 'play_pile_transfer') fluege.push(`${d.from}>${d.to}` + (d.toHandIdx != null ? '#' + d.toHandIdx : '') + (d.finalHandSize != null ? '/' + d.finalHandSize : '')); return bc(n, d); };
    let fragen = 0; t.e.promptGeneric = async () => { fragen++; return ja; };
    t.e.zahleAbwurfKosten = async () => ({ bezahlt: true });
    const hero = t.gs.players[0].heroes[0]; hero.hp = 0;
    await t.e.handleHeroDeathCleanup(hero);
    return { fragen, fluege, hand: [...t.gs.players[0].hand], ablage: [...t.gs.players[0].discardPile] };
  }])),
  // Rückfall: Weg ohne Vorab-Flug (direktes actionMoveCard) und Schadenstod — das Fenster im Haken fragt genau einmal
  bone_direkt: async () => {
    const t = szene([[0, 0, 0, 'Burning Skeleton']], []);
    const sk = t.inst['Burning Skeleton']; t.gs.areaZones = [['The Bonegrinder'], []];
    const bg = t.e._trackCard('The Bonegrinder', 0, 'area', -1, -1); bg.zone = 'area';
    let n = 0; t.e.promptGeneric = async () => { n++; return true; };
    await t.e.actionMoveCard(sk, 'discard', -1, -1, { source: { name: 'Fremd', owner: 1 }, sourceOwner: 1 });
    return { fragen: n, geloescht: [...t.gs.players[0].deletedPile], ablage: [...t.gs.players[0].discardPile] };
  },
  bone_schadenstod: async () => {
    const t = szene([[0, 0, 0, 'Burning Skeleton']], []);
    const sk = t.inst['Burning Skeleton']; t.gs.areaZones = [['The Bonegrinder'], []];
    const bg = t.e._trackCard('The Bonegrinder', 0, 'area', -1, -1); bg.zone = 'area';
    let n = 0; t.e.promptGeneric = async () => { n++; return true; };
    await t.e.actionDealCreatureDamage({ name: 'Fireball', owner: 1 }, sk, 9999, 'other', { sourceOwner: 1 }); await t.e._runPostChainActions?.();
    return { fragen: n, geloescht: [...t.gs.players[0].deletedPile], ablage: [...t.gs.players[0].discardPile] };
  },
  ...Object.fromEntries(['zerstoeren', 'ablegen'].flatMap(weg => [true, false].map(ja => [`spirit_${weg}_${ja ? 'ja' : 'nein'}`, async () => {
    const t = szene([[0, 0, 0, 'Communication Device'], [0, 0, 1, 'Spirit of the Shattered Trident']], ['Quick Attack']);
    const art = t.inst['Communication Device'];
    const fluege = []; const bc = t.e._broadcastEvent;
    t.e._broadcastEvent = (n, d) => { if (n === 'play_pile_transfer') fluege.push(`${d.from}>${d.to}` + (d.toHandIdx != null ? '#' + d.toHandIdx : '') + (d.flightStyle ? '~' + d.flightStyle : '')); return bc(n, d); };
    const fragen = [];
    t.e.promptGeneric = async (pi, cfg) => { fragen.push({ fluegeVorher: fluege.length, zone: art.zone, imBrett: (t.gs.players[0].supportZones[0][0] || []).includes('Communication Device') }); return ja; };
    t.e.zahleAbwurfKosten = async () => ({ bezahlt: true });
    const gold0 = t.gs.players[0].gold;
    if (weg === 'zerstoeren') await t.e.actionDestroyCard({ name: 'Fremd', owner: 1 }, art, { sourceOwner: 1 });
    else await t.e.sendBoardCardToDiscard(art, { source: { name: 'Fremd', owner: 1 }, sourceOwner: 1 });
    return { fragen, fluege, hand: [...t.gs.players[0].hand], ablage: [...t.gs.players[0].discardPile], gold: t.gs.players[0].gold - gold0, zone: art.zone };
  }]))),
  // Bleibt die Piranha stehen (Zerstörung abgebrochen), darf die Wahl NICHT erscheinen und später nicht doppelt laufen
  piranhaBleibtDannGeht: async () => {
    const t = szene([[0, 0, 0, 'Pollution Piranha']], ['Quick Attack', 'Heal']);
    const pir = t.inst['Pollution Piranha']; let fragen = 0;
    t.e.promptGeneric = async () => { fragen++; return { cardName: 'Heal', handIndex: 1 }; };
    // erster Versuch: der Haken feuert, die Karte bleibt aber liegen
    await t.e.runHooks('onCardLeaveZone', { card: pir, leavingCard: pir, fromZone: 'support', fromHeroIdx: 0, fromZoneSlot: 0, fromOwner: 0, toZone: 'discard' });
    const nachVersuch = fragen;
    // zweiter, echter Abgang
    await t.e.actionDestroyCard({ name: 'Fremd', owner: 1 }, pir, { sourceOwner: 1 });
    return { nachVersuch, fragenGesamt: fragen };
  },
};
(async () => {
  const out = {};
  for (const [k, f] of Object.entries(SZENEN)) { try { out[k] = await f(); } catch (e) { out[k] = { fehler: String(e && e.stack || e) }; } }
  log('ERGEBNIS ' + JSON.stringify(out));
  process.exit(0);
})();
