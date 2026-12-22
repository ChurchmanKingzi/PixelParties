'use strict';
// Hilfsprozess zu `dreadful-future-1.test.js` (kein eigener Test): Deepsea-Tausch, Shapeshift/Deepsea Castle und Platzieren aus dem Playtest des Sets „Dreadful Future"
// (22.12.2026), gespielt über die echten Handler aus server.js bzw. die echten Engine-Wege. Eine Zeile `ERGEBNIS {…}`. Eigener Prozess, weil der geladene Server Zeitgeber offen hält.
const { H, log } = require('./spell-level-spielweg.spielweg.js');
const { szene, stelle } = require('./rise-of-monia-fehler.spielweg.js');

const n = (name, k) => Array(k).fill(name);
const SM = { 0: n('Summoning Magic', 3), 1: n('Decay Magic', 3) };
const DDG = 'Dark Deepsea God', L4 = 'Chaorc Ruin Mourner', L3 = 'Lunatic Golem', WOLF = 'Deepsea Werewolf', REAPER = 'Deepsea Reaper', BID = 'Blue-Ice Dragon';

/** `nimm`: bevorzugte Karten in Galerien und Handwahlen; `ziele(valid, cfg, pi)`: Zielwahl (Standard: so viele, wie verlangt sind; Tribute: alle). */
function brett(o = {}) {
  const t = szene({ abilA: SM, abilB: SM, phase: 2, ...o });
  t.nimm = o.nimm || []; t.galerien = []; t.zielfragen = [];
  const gut = (namen) => { const k = namen.findIndex(x => t.nimm.includes(x)); return k < 0 ? 0 : k; };
  t.antwort = (pi, cfg) => {
    if (cfg.type === 'confirm') return o.ja && !o.ja(cfg, pi) ? null : { confirmed: true };
    if (cfg.type === 'optionPicker') return { optionId: cfg.options[0].id };
    if (cfg.type === 'cardGallery') { t.galerien.push(cfg.cards.map(c => c.name).sort()); const c = cfg.cards[gut(cfg.cards.map(x => x.name))]; return { cardName: c.name, source: c.source }; }
    if (cfg.type === 'zonePick') { const z = (o.zone && cfg.zones.find(q => q.heroIdx === o.zone[0] && q.slotIdx === o.zone[1])) || cfg.zones[0]; return { heroIdx: z.heroIdx, slotIdx: z.slotIdx, owner: z.owner }; }
    if (/HandCard|forceDiscard/.test(cfg.type)) {
      const hand = t.gs.players[pi].hand, erlaubt = cfg.eligibleIndices || hand.map((_, i) => i);
      const i = erlaubt[gut(erlaubt.map(k => hand[k]))];
      return { handIndex: i, cardName: hand[i] };
    }
    return cfg.cancellable === false ? { confirmed: true } : null;
  };
  t.e._promptEffectTargetKern = async (pi, valid, cfg = {}) => {
    const ok = (valid || []).filter(v => v && !v.ineligible);
    t.zielfragen.push({ titel: cfg.title, ids: ok.map(v => v.id) });
    if (o.ziele) { const r = o.ziele(ok, cfg, pi); if (r !== undefined) return r; }
    if (/Tribute/.test(cfg.title || '')) return ok.map(v => v.id);
    return ok.slice(0, Math.max(1, cfg.minRequired || cfg.minTotal || 1)).map(v => v.id);
  };
  (o.sup || []).forEach((zonen, hi) => (zonen || []).forEach((name, s) => { if (name) stelle(t, name, 0, hi, s); }));
  return t;
}
const alle = (t) => t.gs.players.reduce((l, p) => l.concat(p.hand, p.mainDeck, p.discardPile, p.deletedPile, p.supportZones.flat(2)), []);
const zahl = (t, name) => alle(t).filter(x => x === name).length;
const reihe = (t, pi = 0, hi = 0) => t.gs.players[pi].supportZones[hi].map(z => (z || []).join('+'));
const hp = (t) => t.pb.heroes.map(h => h.hp);
const spiele = async (t, cardName, heroIdx = 0) => { const r = await H.doPlaySpell(t.room, 0, { cardName, handIndex: t.ps.hand.indexOf(cardName), heroIdx }); await t.e._runPostChainActions(); return !!r; };
const burg = (t) => { t.gs.areaZones[0].push('Deepsea Castle'); const i = t.e._trackCard('Deepsea Castle', 0, 'area', -1, -1); i.zone = 'area'; };
const nutzeBurg = async (t) => { const r = await t.e.activateAreaEffect(0, 0, 'Deepsea Castle'); await t.e._runPostChainActions(); return r !== false; };
/** Spieler 1 greift am Zug die Kreatur (0,0) von Spieler 0 an; Spieler 0 hält Deepsea Encounter. */
const angriff = async (o) => {
  const t = brett({ phase: 3, handB: ['Quick Attack'], abilB: { 0: n('Fighting', 1) }, ...o, handA: ['Deepsea Encounter', ...o.handA],
    ziele: (ok, cfg, pi) => (o.ziele && o.ziele(ok, cfg, pi)) || (pi === 1 ? ['equip-0-0-0'] : undefined) });
  t.gs.activePlayer = 1;
  if (o.vor) o.vor(t);
  await H.doPlaySpell(t.room, 1, { cardName: 'Quick Attack', handIndex: 0, heroIdx: 0 });
  await t.e._runPostChainActions();
  return t;
};
const tausch = { ddg: (t) => ({ zone: reihe(t), ddg: zahl(t, DDG), hand: [...t.ps.hand].sort(), hpB: hp(t) }) };

const SZENEN = {
  // Dark Deepsea God als eingetauschte Creature: Tribut normal bezahlt, genau EIN Exemplar, in der Zone der getauschten, 150 Schaden.
  ddgShapeshift: async () => { const t = brett({ handA: ['Shapeshift', DDG], sup: [[L4, WOLF, REAPER]] }); const ok = await spiele(t, 'Shapeshift'); return { ok, ...tausch.ddg(t), ablage: t.ps.discardPile }; },
  ddgCastle: async () => { const t = brett({ handA: [DDG], sup: [[L4, WOLF, REAPER]] }); burg(t); const ok = await nutzeBurg(t); return { ok, ...tausch.ddg(t) }; },
  ddgGiftHand: async () => { const t = brett({ handA: ['Divine Gift of the Deepsea', DDG], sup: [[L4, WOLF, REAPER]], ziele: (ok, c) => (/Tribute/.test(c.title) ? undefined : ['equip-0-0-0']), nimm: [DDG] }); await spiele(t, 'Divine Gift of the Deepsea'); return tausch.ddg(t); },
  ddgGiftDeck: async () => { const t = brett({ handA: ['Divine Gift of the Deepsea'], deckA: [DDG], sup: [[L4, WOLF, REAPER]], ziele: (ok, c) => (/Tribute/.test(c.title) ? undefined : ['equip-0-0-0']), nimm: [DDG] }); await spiele(t, 'Divine Gift of the Deepsea'); return tausch.ddg(t); },
  ddgGarius: async () => {
    const t = brett({ heldA: 'Garius, the Great Reformer', deckA: [DDG], sup: [[L4, WOLF, REAPER]], ziele: (ok, c) => (/Tribute/.test(c.title) ? undefined : ['equip-0-0-0']) });
    await H.doActivateHeroEffect(t.room, 0, { heroIdx: 0 }); await t.e._runPostChainActions();
    return tausch.ddg(t);
  },
  // CPU: nach dem Opfer für Garius bezahlt sie den Tribut des Ersatzes, statt abzulehnen (das Opfer wäre sonst umsonst) — und bleibt nicht hängen.
  cpuGarius: async () => {
    const t = brett({ heldA: 'Garius, the Great Reformer', deckA: [DDG], sup: [[L4, L3, WOLF]] });
    delete t.e.promptGeneric; delete t.e._promptEffectTargetKern; t.e._cpuPlayerIdx = 0; t.e.isPuzzle = false;
    require('../cards/effects/_cpu.js').installCpuBrain(t.e);
    await H.doActivateHeroEffect(t.room, 0, { heroIdx: 0 }); await t.e._runPostChainActions();
    return tausch.ddg(t);
  },
  // Tribut abgebrochen: nichts getauscht, nichts verbraucht.
  ddgAbbruch: async () => { const t = brett({ handA: ['Shapeshift', DDG], sup: [[L4, WOLF, REAPER]], ziele: () => null }); await spiele(t, 'Shapeshift'); return { ...tausch.ddg(t), ablage: t.ps.discardPile }; },
  // Die getauschte Creature kann den Tribut/das Opfer nicht mitbezahlen: ohne genug ANDERE nicht spielbar.
  opferSelbst: async () => {
    const f = async (neu, sup) => { const t = brett({ handA: ['Shapeshift', neu], sup: [sup] }); const ok = await spiele(t, 'Shapeshift'); return { ok, zone: reihe(t), karten: alle(t).length, opfer: t.zielfragen.map(z => z.ids).flat() }; };
    return { bidZuWenig: await f(BID, [L3, WOLF]), bid: await f(BID, [L3, WOLF, REAPER]), ddgZuWenig: await f(DDG, [L4, L3]) };
  },
  // Plant Golem & Co. bleiben in der Zone des Tauschs; selbst gespielt gehen sie zum Gegner.
  festeZone: async () => {
    const a = brett({ handA: ['Shapeshift', 'Plant Golem'], sup: [[L3]] }); await spiele(a, 'Shapeshift');
    const b = brett({ handA: ['Elusive Hind'], sup: [[L3]] }); burg(b); await nutzeBurg(b);
    const c = brett({ handA: ['Plant Golem'], phase: 3 }); await H.doPlayCreature(c.room, 0, { cardName: 'Plant Golem', handIndex: 0, heroIdx: 0, zoneSlot: 0 }); await c.e._runPostChainActions();
    return { golem: [reihe(a)[0], reihe(a, 1).join('')], hind: [reihe(b)[0], reihe(b, 1).join('')], gespielt: [reihe(c).join(''), [0, 1, 2].map(h => reihe(c, 1, h).join('')).join('')] };
  },
  // Off Duty gegen den Tausch: die alte Creature ist auf der Hand, die neue im Deck, die Zone leer.
  offDuty: async () => { const t = brett({ handA: ['Shapeshift', 'Bird'], handB: ['Off Duty'], sup: [[WOLF]] }); await spiele(t, 'Shapeshift'); return { zone: reihe(t)[0], hand: t.ps.hand, birdDeck: t.ps.mainDeck.includes('Bird'), birds: zahl(t, 'Bird') }; },
  // Effektbeschwörung einer Deepsea neben einer anderen: keine Tauschfrage, sie liegt in der Zone des Effekts. Der Tausch bleibt der eigene Spielweg aus der Hand.
  keinTausch: async () => {
    const t = brett({ heldA: 'Garius, the Great Reformer', deckA: ['Deepsea Pirate'], sup: [[L3, WOLF]], ziele: () => ['equip-0-0-0'] });
    await H.doActivateHeroEffect(t.room, 0, { heroIdx: 0 }); await t.e._runPostChainActions();
    const h = brett({ handA: ['Deepsea Pirate'], sup: [['Bird', WOLF]] });
    await H.doPlayCreature(h.room, 0, { cardName: 'Deepsea Pirate', handIndex: 0, heroIdx: 0, zoneSlot: 1 }); await h.e._runPostChainActions();
    return { garius: reihe(t), fragen: t.fragen.filter(f => f.titel === 'Deepsea Pirate' && f.typ === 'zonePick').length, karten: alle(t).filter(x => /Deepsea|Golem/.test(x)).sort(), hand: { zone: reihe(h), wolf: h.ps.hand } };
  },
  // Drowned Remains: „… sacrificing or returning one or more Creatures to their hand" — auch der Deepsea-Tausch zahlt mit einer Rückgabe.
  remains: async () => {
    const f = async (sup, slot) => { const t = brett({ handA: ['Deepsea Pirate'], handB: ['Drowned Remains'], phase: 3, sup: [sup] }); await H.doPlayCreature(t.room, 0, { cardName: 'Deepsea Pirate', handIndex: 0, heroIdx: 0, zoneSlot: slot }); await t.e._runPostChainActions(); return t.fragen.filter(q => q.titel === 'Drowned Remains' && q.pi === 1).length; };
    return { tausch: await f([WOLF], 0), normal: await f(['Bird'], 1) };
  },
  // Creepy Villager unter einer Beschwörungssperre: nicht aktivierbar, der Gott bleibt auf der Hand.
  villager: async () => {
    const f = async (sperre) => { const t = brett({ handA: [DDG], sup: [['Creepy Villager']] }); if (sperre) t.ps[sperre] = true; const ok = await H.doActivateCreatureEffect(t.room, 0, { heroIdx: 0, zoneSlot: 0 }); await t.e._runPostChainActions(); return { ok: !!ok, zone: reihe(t)[0], hand: t.ps.hand, ddg: zahl(t, DDG), hpB: hp(t)[0] }; };
    return { gesperrt: await f('summonLocked'), greatmaw: await f('summonLockExceptGreatmaw'), frei: await f(null) };
  },
  // Deepsea Encounter bietet nur an, was dort liegen darf und seine Kosten jetzt bezahlen kann.
  encounter: async () => {
    const f = async (hand, sup, vor = null) => { const t = await angriff({ handA: hand, sup: [sup], vor }); return { gefragt: t.zaehle('Deepsea Encounter') > 0, angebot: t.galerien[0] || null, zone: reihe(t)[0], karten: alle(t).length, gespielt: t.ps.discardPile.includes('Deepsea Encounter') }; };
    return {
      bird: await f(['Bird'], [WOLF]), gesperrt: await f(['Bird'], [WOLF], (t) => { t.ps.summonLocked = true; }), nurEiner: await f(['Celia, the Class Clown', 'Bird'], [WOLF, 'Celia, the Class Clown']),
      rider: await f(['Elven Rider', 'Bird'], [L3]), unbezahlbar: await f([DDG, BID], [L3]),
    };
  },
  encounterDdg: async () => { const t = await angriff({ handA: [DDG], sup: [[L3, L3, WOLF]] }); return tausch.ddg(t); },
  encounterAbbruch: async () => { const t = await angriff({ handA: [DDG, 'Bird'], nimm: [DDG], sup: [[L3, L3, WOLF]], ziele: (ok, c) => (/Tribute/.test(c.title || '') ? [] : undefined) }); return { angebote: t.galerien, zone: reihe(t), ddg: zahl(t, DDG), hpB: hp(t)[1] }; },
  // Platzieren, negiert durch Off Duty: die Karte liegt danach genau EINMAL im Deck.
  surpriseParty: async () => {
    const f = async (handB) => { const t = brett({ handA: ['Surprise Party'], abilA: { 0: n('Support Magic', 3) }, handB, deckA: ['Bird', 'Quick Attack', 'Quick Attack'], phase: 3 }); await spiele(t, 'Surprise Party'); return { deck: t.ps.mainDeck.filter(x => x === 'Bird').length, brett: reihe(t).includes('Bird') }; };
    return { offDuty: await f(['Off Duty']), ohne: await f([]) };
  },
  deckPlatzNegiert: async () => { const t = brett({ handB: ['Off Duty'], deckA: ['Bird', 'Quick Attack'] }); const r = await t.e.placeFromPile(0, 'deck', 'Bird', 0, 0, { source: 'The Egg of God' }); return { r: !!r, birds: zahl(t, 'Bird') }; },
  // Deepsea Monstrosity: andere Monstrosities sind nicht wählbar.
  monstrosity: async () => {
    const f = async (sup) => { const t = brett({ handA: ['Deepsea Monstrosity'], phase: 3, sup: [sup] }); const zonen = []; const alt = t.antwort; t.antwort = (pi, c) => { if (c.type === 'zonePick' && c.title === 'Deepsea Monstrosity') zonen.push(...c.zones.map(z => z.slotIdx)); return alt(pi, c); }; await H.doPlayCreature(t.room, 0, { cardName: 'Deepsea Monstrosity', handIndex: 0, heroIdx: 0, zoneSlot: 0 }); await t.e._runPostChainActions(); return { zonen, zone: reihe(t) }; };
    return { nurMonstrosity: await f(['', 'Deepsea Monstrosity']), gemischt: await f(['', 'Deepsea Monstrosity', 'Deepsea Pirate']) };
  },
  // „alle Kosten und Bedingungen müssen normal bezahlt/erfüllt werden": weitere Platzier-Karten.
  pflichtkosten: async () => {
    const baum = async (sup) => { const t = brett({ sup: [['The Root of all Evil', ...sup]], ziele: () => ['equip-0-0-1', 'equip-0-0-2'] }); t.ps.discardPile.push(BID); const ok = await H.doActivateCreatureEffect(t.room, 0, { heroIdx: 0, zoneSlot: 0 }); await t.e._runPostChainActions(); return { ok: !!ok, bid: t.ps.supportZones.flat(2).filter(x => x === BID).length, opfer: t.ps.discardPile.concat(t.ps.deletedPile).filter(x => x === 'Bird').length }; };
    const ei = async (sup) => { const t = brett({ deckA: [BID], sup: [['The Egg of God', ...sup]] }); t.e.cardInstances.forEach(i => { i.turnPlayed = 1; }); await t.e.runHooks('onTurnStart', { activePlayer: 0, isMyTurn: true }); await t.e._runPostChainActions(); return { zone: reihe(t), bid: zahl(t, BID) }; };
    return { baum: await baum(['Bird', 'Bird']), baumZuWenig: await baum([]), ei: await ei(['Bird', 'Bird']), eiZuWenig: await ei(['Bird']) };
  },
};

(async () => {
  const out = {}, nur = process.argv[2];
  for (const [name, f] of Object.entries(SZENEN)) { if (nur && nur !== name) continue; try { out[name] = await f(); } catch (err) { out[name] = { fehler: String(err && err.stack) }; } }
  log('ERGEBNIS ' + JSON.stringify(out));
  process.exit(0);
})();
