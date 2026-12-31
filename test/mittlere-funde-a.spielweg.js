'use strict';
// Hilfsprozess zu `mittlere-funde.test.js` (kein eigener Test): mittlere Fehler der Pool-Prüfung vom 31.12.2026, Teil A (Heroes, Creatures, Teleport, Handstufen). Eine Zeile `ERGEBNIS {…}`.
const { game, out, DB, errs } = require('./partie.spielweg.js');
const x3 = (s) => [s, s, s];
const MA = x3('Magic Arts'), DM = x3('Destruction Magic'), SU = x3('Summoning Magic'), SM = x3('Support Magic'), DC = x3('Decay Magic'), FI = x3('Fighting');
const SH = '???, the Shapeshifter', TP = 'Teleport', SID = 'Sid, the King of Thieves';
const kurz = (h) => (h?.name || '').split(',')[0];
/** Der Shapeshifter auf Platz 0 nimmt die Gestalt `n` aus der Hand an. */
const gestalt = async (n, p0 = {}, p1 = {}, o = {}) => {
  const g = await game({ ...p0, hand: [n, ...(p0.hand || [])], heroes: [{ name: SH, ...(p0.h0 || {}) }, ...(p0.rest || [{}, {}])] }, p1, { phase: 2, ...o });
  g.on(/Shapeshifter/, () => ({ cardName: n, source: 'hand' }), { kind: 'cardGallery' }); await g.heroFx(0, 0); return g;
};
/** Seite 0 tauscht ihre Plätze 0 und 1 (Wirker auf Platz 2). */
const tausch = async (g, pi = 0) => { g.give(pi, TP); g.on(/Teleport/, [`hero-${pi}-0`, `hero-${pi}-1`], { kind: 'target' }); return g.play(pi, TP, { hero: 2 }); };
const runde = async (g) => { if (g.gs.activePlayer === 0) await g.end(); await g.end(); };
/** Seite 0 steuert den Gegner-Hero 0 (Charme). */
const charme = (g) => { const h = g.ps[1].heroes[0]; h.statuses.charmed = { appliedBy: 0, abilitiesErlaubt: true }; h.charmedBy = 0; h.charmedFromOwner = 1; h.controlledBy = 0; };
const stufe = (g, c) => { const i = g.ps[0].hand.indexOf(c); return i < 0 ? 'weg' : g.e.aktuelleStufe(DB[c], 0, { handIdx: i }); };

const SZENEN = {
  // Alices Teilen endet mit der Gestalt des Shapeshifters
  aliceGestalt: async () => {
    const g = await gestalt('Alice, the Transfer Student', { hand: ['Bird'], rest: [{ abil: [SU], sup: ['Bird'] }, {}] });
    const waehrend = require('../cards/effects/_alice-shared').canShareInto(g.e, 0, 1, 0, 'Bird');
    await runde(g); await g.phase(3); if (!g.ps[0].hand.includes('Bird')) g.give(0, 'Bird');
    return [waehrend, kurz(g.ps[0].heroes[0]), await g.play(0, 'Bird', { hero: 1, slot: 0 })];
  },
  // Hot Skull Potato auf Hulijing: sie lässt sich nicht weiterreichen, sondern explodiert; keine unsichtbare Karte in einer Zone des Gegners
  kartoffel: async () => {
    const n = 'Hot Skull Potato', g = await game({ deck: [n], heroes: [{ name: 'Hulijing, the Foxdemon', abil: [MA] }, {}, {}] }, { hand: ['Bird'], heroes: [{ abil: [SU] }, {}, {}] }, { phase: 2 });
    g.on(/Hulijing/, () => ({ cardName: n, source: 'deck' }), { kind: 'cardGallery' }); await g.heroFx(0, 0); await g.end(); await g.phase(3);
    return [g.e.cardInstances.filter(c => c.name === n).length, await g.play(1, 'Bird', { hero: 0, slot: 0 })];
  },
  // Kasperov [B]/[W]: der Zusatz gehört nicht zum Namen (weder „kontrollierst du schon" noch „schon benutzt")
  kasperov: async () => {
    const W = 'Kasperov, the King of Kings [W]', B = 'Kasperov, the King of Kings [B]', r = [];
    for (const [hand, h1, used] of [[W, B, []], [B, null, [W]], [W, null, []]]) {
      const g = await game({ hand: [hand], heroes: [{ name: SH }, h1 ? { name: h1 } : {}, {}] }, {}, { phase: 2, mut: (q) => { q.ps[0].heroes[0]._shapeshiftUsed = [...used]; } });
      await g.heroFx(0, 0); r.push(g.ps[0].heroes[0].name === hand);
    }
    return r;
  },
  // Key über Dangerous Knowledge: die Frage nennt Key, und seine Reaktion wirkt
  gelernterKey: async () => {
    const K = 'Key, the Cursed Thief', DK = 'Dangerous Knowledge', r = [];
    for (const lern of [false, true]) {
      const g = await game({ hand: [DK], gold: 50, heroes: [{ name: lern ? 'Zamorin, the Spice Rajah' : K, abil: [MA, DC, DM] }, {}, {}] }, { hand: ['Wheels'], gold: 50, heroes: [{}, {}, { name: K }] }, { phase: 3 });
      if (lern) { g.on(/Dangerous/, 'hero-1-2', { kind: 'target' }); await g.play(0, DK, { hero: 0 }); }
      await g.end(); g.prompts.length = 0; const v = g.ps[0].gold; await g.play(1, 'Wheels'); r.push([g.prompts.filter(p => p.title === K).length, v - g.ps[0].gold]);
    }
    return r;
  },
  // Night als Gestalt: der Aufstieg danach bekommt die gedruckten HP
  nightGestalt: async () => {
    const T = '???, the Throne Robber', g = await gestalt('Night, the Herald of Chess', { hand: [T] }, {}, { mut: (q) => { q.ps[0].heroes[0]._shapeshiftUsed = ['Alex, Trainer of Heroes', 'Gobbo, Chief of Goblin']; } });
    await runde(g); g.on(/Throne/, 'no', { kind: 'cardGallery' }); await g.run(g.e.performAscension(0, 0, T, g.ps[0].hand.indexOf(T), {})); await g.settle(); const h = g.ps[0].heroes[0]; return [h.name === T, h.maxHp === DB[T].hp];
  },
  // Gestalt + Teleport: die angelegte Karte bleibt nicht liegen
  gestaltTeleport: async () => {
    const J = 'Jean, the Pillaging Knight', g = await gestalt(J, { h0: {}, rest: [{}, { abil: [MA] }] }); await g.phase(3); await tausch(g); await runde(g);
    return [kurz(g.ps[0].heroes[1]), g.sup(0)[0][0], g.ps[0].discardPile.includes(J)];
  },
  // Rha'Bi und Rick lösen ihre Zusage auch nach dem Ende der Gestalt ein; stirbt der Hero vorher, verfällt Rha'Bis Beute
  nachlauf: async () => {
    const r = [], R = "Rha'Bi, the Living Skeleton";
    for (const tot of [false, true]) {
      const g = await gestalt(R, { deck: ['Fireball'] }); await g.heroFx(0, 0); await g.end();
      if (tot) { g.def = 'no'; await g.run(g.e.actionDealDamage({ name: 'x', owner: 1 }, g.ps[0].heroes[0], 9999, 'other')); await g.settle(); }
      await g.end(); r.push([g.ps[0].hand.filter(c => /Fireball/.test(c)).length, g.ps[0].deletedPile.filter(c => /Fireball/.test(c)).length, g.sup(1).flat().filter(Boolean).length]);
    }
    const g = await gestalt('Rick, the Trigger Happy Undertaker'); g.on(/./, 'hero-0-1', { kind: 'target', always: true }); await g.heroFx(0, 0); const weg = g.hp(0, 1); await runde(g); r.push([weg, kurz(g.ps[0].heroes[0]), g.hp(0, 1) > 0]);
    return r;
  },
  // Zwei: verlässt die geborgte Ability das Brett, geht die echte Karte zu ihrem Besitzer (nicht „Performance"), und sie kehrt nicht noch einmal zurück
  zweiAbgang: async () => {
    const r = [];
    for (const [karte, stapel] of [['Fire Bomb', 'discardPile'], ['Tengu Windstorm', 'mainDeck'], ['Divine Gift of Forgetting', 'mainDeck'], ['Initiation Ritual', 'deletedPile']]) {
      const eigen = karte === 'Initiation Ritual';
      const g = await game({ gold: 50, hand: eigen ? [karte] : [], heroes: [{ name: 'Zwei, the Lucky Thief', abil: [['Luck']] }, { abil: [['Fighting']] }, { abil: [MA, SM, DC] }] },
        { gold: 50, hand: eigen ? [] : [karte], discard: karte === 'Tengu Windstorm' ? ['Rebelliokai Terror Tengu'] : [], heroes: [{ abil: [['Leadership', 'Leadership']] }, { abil: [MA, DC, DM] }, { abil: [SM, SU, FI] }] }, { phase: 2 });
      g.on(/Choose an Ability attached to a Hero your opponent/, 'ability-1-0-0', { kind: 'target' }); g.on(/Choose one of your Abilities/, 'ability-0-1-0', { kind: 'target' }); await g.heroFx(0, 0);
      if (eigen) { const h = g.ps[0].heroes[1]; h.hp = 0; h.diedOnTurn = 1; h._koProcessed = true; g.on(/Initiation/, 'hero-0-1', { kind: 'target' }); g.on(/Initiation/, 'hero-0-0', { kind: 'target' }); await g.play(0, karte); }
      else { await g.end(); await g.phase(karte === 'Fire Bomb' ? 2 : 3); g.on(new RegExp(karte), (ep) => [ep.validTargets.find(t => t.id === 'ability-0-1-0')?.id || ep.validTargets[0].id], { kind: 'target' }); if (karte === 'Divine Gift of Forgetting') g.on(new RegExp(karte), 'hero-0-1', { kind: 'target' }); await g.play(1, karte, karte === 'Fire Bomb' ? {} : { hero: karte === 'Tengu Windstorm' ? 2 : 1 }); }
      const da = () => [...g.ps[1][stapel], ...(stapel === 'mainDeck' ? g.ps[1].hand : [])].filter(c => c === 'Leadership').length, a = da(); while (g.gs.turn < 8) await g.end();
      r.push([karte, a, da(), g.ps.some(p => [...p.discardPile, ...p.mainDeck, ...p.deletedPile, ...p.hand].includes('Performance'))]);
    }
    return r;
  },
  // Molinda: ein abgefangener Versuch verbraucht „once per turn"
  molinda: async () => {
    const g = await game({ heroes: [{ name: 'Molinda, the Cutest Being in the Sky' }, {}, {}] }, { heroes: [{ abil: [['Resistance']] }, {}, {}] }, { phase: 2 });
    g.on(/Molinda/, 'hero-1-0', { kind: 'target', always: true }); return [await g.heroFx(0, 0), await g.heroFx(0, 0), !!g.ps[1].heroes[0].statuses.charmed];
  },
  // Teleport: was an einem Hero hängt, zieht mit ihm um
  teleport: async () => {
    const r = {};
    let g = await game({ heroes: [{ abil: [['Resistance']] }, {}, { abil: [MA] }] }, {}, { phase: 3 });
    await g.run(g.e.addHeroStatus(0, 0, 'stunned', { duration: 1, appliedBy: 1 })); await tausch(g); await g.run(g.e.addHeroStatus(0, 1, 'burned', { appliedBy: 1 })); r.resistance = Object.keys(g.ps[0].heroes[1].statuses);
    g = await game({ hand: ['Diver Helmet', 'Blade of the Frostbringer', 'Wanted Poster'], gold: 99, heroes: [{ name: 'Toras, Master of all Weapons' }, {}, { abil: [MA] }] }, {}, { phase: 2 }); const atk = g.ps[0].heroes[0].atk;
    for (const [i, c] of ['Diver Helmet', 'Blade of the Frostbringer', 'Wanted Poster'].entries()) await g.play(0, c, { hero: 0, slot: i }); await g.phase(3); await tausch(g); r.toras = g.ps[0].heroes[1].atk - atk;
    g = await game({ heroes: [{ name: 'Little Lyta, the Amazon Princess' }, {}, {}] }, { heroes: [{ name: 'Tharx, the Never-Losing General' }, {}, { abil: [MA] }] }, { active: 1, phase: 3, mut: (q) => { q.ps[0].heroes[0]._lytaZiel = { owner: 1, heroIdx: 0 }; } });
    await tausch(g, 1); r.lyta = g.ps[0].heroes[0]._lytaZiel;
    r.zweite = [];
    for (const tp of [false, true]) {
      g = await game({ hand: ['Weapon Unleashing', 'Tail Slap', 'Rocket Fist'], heroes: [{ abil: [MA, FI, x3('Leadership')], atk: 50 }, { abil: [FI] }, { abil: [MA], hp: 300 }] }, {}, { phase: 2 });
      g.on(/Weapon Unleashing/, 'Leadership', { kind: 'target' }); await g.play(0, 'Weapon Unleashing', { hero: 0 }); g.ps[0].spellsPlayedThisTurn = 1; if (tp) await tausch(g);
      await g.phase(3); const h = tp ? 1 : 0; r.zweite.push([await g.play(0, 'Tail Slap', { hero: h }), await g.play(0, 'Rocket Fist', { hero: h })]);
    }
    return r;
  },
  // Handstufen: der eigene Rabatt (Coreling, Bear Rider) nimmt Sids nicht weg; ein Rabatt „bis Zugende" lässt den dauerhaften stehen; Sparkfly Queens Bindung gilt nur für ihren Anteil
  handstufen: async () => {
    const r = [];
    for (const c of ['Coreling', 'Mischief Militia - Bear Rider']) {
      const g = await game({ heroes: [SID, {}, {}] }, { rawDeck: [c, 'Bird', 'Bird'] }, { turn: 1, start: false }); g.on(/Sid/, [c]); await g.run(g.e.runHooks('onBeforeHandDraw', {}));
      r.push(g.e.heroMeetsLevelReq(0, 0, DB[c], { handIdx: g.ps[0].hand.indexOf(c) }));
    }
    const F = 'Flame Avalanche';
    for (const M of ['Divine Gift of Magic', 'Future Tech Magic Modifier']) {
      const g = await game({ hand: [M, F], discard: [M, M], heroes: [{ abil: [MA] }, {}, {}] }, {}, { phase: 3 }); g.ps[0]._handLevelOffsetsTransient = { 1: -1 }; if (/Modifier/.test(M)) await g.phase(4);
      g.on(new RegExp(M), F); const ok = await g.play(0, M, { hero: 0 }), w = stufe(g, F); await runde(g); r.push([ok, w, stufe(g, F)]);
    }
    const g = await game({ hand: [F], heroes: [{}, { abil: [DM] }, {}] }, {}, { phase: 3 }); g.e.handRabattFuerHero(g.ps[0], 0, 3, 0, 0); g.e.handRabattBisZugende(g.ps[0], 0, 1);
    const hoch = { ...DB[F], level: 4 }; r.push([0, 1].map(h => g.e.heroMeetsLevelReq(0, h, hoch, { handIdx: 0 })));   // Hero 1 (Destruction 3): 4−1 reicht; Hero 0 hat keine Schule
    return r;
  },
  // Loyal Bone Dog und Trial of Coolness unter einem übernommenen Gegner-Hero: dieselbe Zone, derselbe Kontrolleur
  wiederbelebt: async () => {
    const r = [], seit = (g) => { const i = g.inst(1, 0, 0); i.controller = 0; i.originalOwner = 0; i.counters.crossSideControlled = 0; };
    for (const leben of [false, true]) {
      const g = await game({ hand: leben ? [] : ['Loyal Bone Dog'], heroes: [{ abil: [SU] }, {}, {}] }, { hand: ['Fireball'], heroes: [{ sup: ['Loyal Rottweiler'] }, { abil: [DM] }, {}] }, { active: 1, phase: 3, mut: charme }); seit(g);
      if (leben) g.inst(1, 0, 0).counters._extraLife = { by: 'Trial of Coolness' };
      g.on(/Fireball/, 'equip-1-0-0', { kind: 'target' }); await g.play(1, 'Fireball', { hero: 1 }); r.push([g.sup(1)[0][0], g.e.kontrolleurVon(g.inst(1, 0, 0) || {})]);
    }
    return r;
  },
  // Bringt der Abwurf Karten zurück (Backup Bakus), sind die Kosten trotzdem bezahlt
  abwurfKosten: async () => {
    const g = await game({ hand: ['Rebelliokai Camouflaged Kappa'], discard: ['Rebelliokai Backup Bakus'], heroes: [{ sup: ['Plant Golem'] }, {}, {}] }, {}, { phase: 3 }); g.inst(0, 0, 0).originalOwner = 1;
    g.on(/Plant Golem/, { handIndex: 0, cardName: 'Rebelliokai Camouflaged Kappa' }, { kind: 'forceDiscard' }); await g.creature(0, 0, 0); return [g.sup(0)[0][0], g.ps[0].hand.includes('Rebelliokai Backup Bakus')];
  },
  // Tamed Hell Fox über Loving Puppet Pavi: eine Beschwörung durch einen Effekt
  effektBeschwoerung: async () => {
    const F = 'Tamed Hell Fox', g = await game({ hand: [F], deck: ['Fireball', 'Cute Cat'], heroes: [{ abil: [SU], sup: ['Loving Puppet Pavi'] }, {}, {}] }, {}, { phase: 2 });
    g.on(/Pavi/, () => ({ heroIdx: 0, cardName: F, handIndex: g.ps[0].hand.indexOf(F), zoneSlot: 1 }), { kind: 'heroAction' }); await g.creature(0, 0, 0); return g.prompts.some(p => p.title === F);
  },
};
(async () => {
  const E = {}, nur = process.env.NUR && new RegExp(process.env.NUR);
  for (const [k, f] of Object.entries(SZENEN)) { if (nur && !nur.test(k)) continue; try { E[k] = await f(); } catch (e) { E[k] = { fehler: String(e.stack).slice(0, 500) }; } }
  out('ERGEBNIS ' + JSON.stringify(E)); if (errs.length) out('FEHLER ' + JSON.stringify(errs.slice(0, 5).map(e => e.slice(0, 300)))); process.exit(0);
})();
