'use strict';
// Hilfsprozess zu `trials-5b.test.js` (kein eigener Test): leichte Fehler aus „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
// geladene Server Zeitgeber offen hält.
const { game, out, errs } = require('./partie.spielweg.js');
const x3 = (s) => [s, s, s];
const SM = x3('Summoning Magic'), DE = x3('Decay Magic'), DM = x3('Destruction Magic'), KF = x3('Fighting'), MA = x3('Magic Arts'), SU = x3('Support Magic');
const WOW = 'Wowhalla, the Hall of the Cool', NIC = 'Saint Nicolas', BIRD = 'Bird';
const zahl = (g, re) => g.find(re).length;
const klau = (g, neu, seite, hero) => g.run(g.e.actionTakeHeroPermanently(neu, seite, hero, { sourceName: 'x', ohneSchutz: true })).then(() => g.settle());
const fremd = (s) => ({ hero: 0, heroOwner: s, charmedOwner: s });
/** Wie oft gibt es die Karte (Hand, Deck, Ablage, Gelöscht, Brett beider Seiten)? */
const gesamt = (g, name) => g.ps.reduce((n, p) => n + [p.hand, p.mainDeck, p.potionDeck || [], p.discardPile, p.deletedPile, ...p.supportZones.flat(), ...(p.surpriseZones || [])].flat().filter(c => c === name).length, 0);
/** Coolness Stack von Spieler 0 (letzte = oberste). */
const mitStapel = (karten, a, b, o) => game({ area: WOW, ...a }, b, { ...o, mut: (g) => { for (const c of karten) { g.ps[0].coolnessStack.push(c); g.e._trackCard(c, 0, 'coolnessStack'); } } });
const vomStapel = async (g) => { const r = await g.run(g.e.actionPlayTopOfCoolnessStack(0)); await g.settle(); return !!r; };
/** Sofortige Zusatzaktion (Coffee): die genannte Karte wählen, wenn sie angeboten wird. */
const sofort = (g, name) => g.on(/./, (ep) => ep.eligibleCards?.includes(name) ? { cardName: name, heroIdx: 0, zoneSlot: 0, handIndex: g.ps[ep.ownerIdx].hand.indexOf(name) } : { cancelled: true }, { kind: 'heroAction' });

const SZENEN = {
  // Divine Gift of Rain: ein Flächenzauber (Flame Avalanche, Cataclysm) fragt nur einmal; ein Nein gilt auch für die Creatures
  regenEinmal: async () => {
    const r = [];
    for (const n of ['Flame Avalanche', 'Cataclysm']) { const g = await game({ hand: ['Divine Gift of Rain'], heroes: [{ abil: [MA], sup: [BIRD] }] }, { hand: [n], heroes: [{ abil: [DM] }] }, { active: 1, phase: 3 });
      g.on(/Rain/, 'no', { always: true }); await g.play(1, n, { hero: 0 }); r.push(zahl(g, /Gift of Rain/)); }
    return r;
  },
  // Unter voller Handsperre sind Divine Gift of the Deepsea und Shapeshift nicht spielbar, die Creature bleibt auf dem Brett
  deepseaHandsperre: async () => {
    const r = [];
    for (const [k, sperre] of [['Divine Gift of the Deepsea', true], ['Divine Gift of the Deepsea', false], ['Shapeshift', true], ['Shapeshift', false]]) {
      const g = await game({ hand: [k, 'Wise Village Elder'], heroes: [{ abil: [MA, SM, DE], sup: [BIRD] }] }, {}, { phase: 3 }); g.ps[0].handLocked = sperre; g.on(/Shapeshift|Deepsea/, 'no', { always: true });
      await g.play(0, k, { hero: 0 }); r.push([zahl(g, /Shapeshift|Deepsea/) > 0, g.sup(0)[0][0], g.ps[0].hand.length]); }
    return r;
  },
  // Cycling Demons: ist das Deck durch Knight of Kings [B] gesperrt, wird nach dem Tod eines Demons nicht gefragt
  demonDeckZu: async () => {
    const r = [];
    for (const zu of [true, false]) { const g = await game({ deck: ['Herbithorn Demon'], heroes: [{ sup: ['Hydrogen Demon'] }] }, zu ? { area: 'Board of Kings', heroes: [{ sup: ['Knight of Kings [B]', 'Rook of Kings [B]'] }] } : {}, { phase: 3 });
      await g.run(g.e.actionDestroyCard({ name: 'X', owner: 1, controller: 1 }, g.inst(0, 0, 0), { fireCreatureDeath: true })); r.push(zahl(g, /was defeated/)); }
    return r;
  },
  // Serpentous Demon bietet unter einer Ziehsperre das Ziehen nicht an
  demonZiehsperre: async () => {
    const r = [];
    for (const zu of [true, false]) { const g = await game({ deck: ['Serpentous Demon', BIRD, BIRD, BIRD], heroes: [{ sup: ['Infernous Demon'] }] }, {}, { phase: 3 }); g.ps[0].drawLocked = zu; g.on(/./, 'yes', { kind: 'confirm', always: true });
      await g.run(g.e.actionDestroyCard({ name: 'X', owner: 1, controller: 1 }, g.inst(0, 0, 0), { fireCreatureDeath: true })); r.push([g.sup(0)[0], zahl(g, /[Dd]raw 2/), g.ps[0].hand.length]); }
    return r;
  },
  // Infernous Demon auf dem Platz eines gefallenen Bouldor Demon kann sich selbst treffen; der Gefallene steht nicht mehr zur Wahl
  infernousSelbst: async () => {
    const r = [];
    for (const zerstoert of [false, true]) { const g = await game({ deck: ['Infernous Demon'], heroes: [{ sup: ['Bouldor Demon'] }] }, {}, { phase: 3 }), i = g.inst(0, 0, 0), q = { name: 'X', owner: 1, controller: 1 }; let ziele;
      g.on(/was defeated/, 'yes', { always: true }); g.on(/Infernous Demon \| Deal/, (ep) => { ziele = ep.validTargets.filter(t => t.type !== 'hero').map(t => [t.id, t.cardName]); return ['equip-0-0-0']; }, { kind: 'target' });
      await g.run(zerstoert ? g.e.actionDestroyCard(q, i, { fireCreatureDeath: true }) : g.e.actionDealCreatureDamage(q, i, 200, 'other', { sourceOwner: 1 })); r.push([ziele, g.sup(0)[0]]); }
    return r;
  },
  // Splashy Slime und Shiny Slime zählen Tokens ohne Level nicht als Level-0-Creatures
  slimeTokens: async () => {
    const r = [];
    for (const k of ['Splashy Slime', 'Shiny Slime']) for (const s of [BIRD, 'Invader Token', 'Mummy Token', 'Pollution Token']) { const g = await game({ hand: [k], heroes: [{ abil: [SM] }, { sup: [s] }] }, {}, { phase: 3 }), gold = g.ps[0].gold, hand = g.ps[0].hand.length;
      await g.play(0, k, { hero: 0 }); r.push([g.ps[0].gold - gold, g.ps[0].hand.length - hand]); }
    return r;
  },
  // Rocky Slime: die Wahl einer Creature ist Pflicht und hat keinen Abbrechen-Knopf
  rockyPflicht: async () => {
    const g = await game({ hand: ['Rocky Slime'], heroes: [{ abil: [SM] }, { sup: ['Slime Rancher'] }] }, {}, { phase: 3 }); let a; g.on(/Rocky/, (ep) => { a = ep.config?.cancellable ?? ep.cancellable; return undefined; }, { always: true }); await g.play(0, 'Rocky Slime', { hero: 0 });
    return [a, zahl(g, /Rocky/)];
  },
  // Hardy Slime und Deepsea Horror Clown: das Spott-Zeichen verschwindet, sobald der Zwang abgelaufen ist
  spottAnzeige: async () => {
    const r = [];
    for (const k of ['Hardy Slime', 'Deepsea Horror Clown']) { const g = await game({ hand: [k], heroes: [{ abil: [SM] }] }, {}, { phase: 3 }), z = []; await g.play(0, k, { hero: 0 });
      for (let i = 0; i < 4; i++) { z.push(!!g.inst(0, 0, 0)?.counters.buffs?.forcesTargeting); await g.end(); } r.push(z); }
    return r;
  },
  // Sparkfly Architect und Red Dragoneer bieten unter Knight of Kings [B] keine Suche an
  sucheKnight: async () => {
    const r = [];
    for (const [k, deck] of [['Sparkfly Architect', ["Hive's Crown", 'Sparkfly Worker', BIRD]], ['Red Dragoneer', ['Dragolfin', BIRD]]]) for (const zu of [true, false]) { const g = await game({ hand: [k], deck, heroes: [{ abil: [SM] }] }, zu ? { area: 'Board of Kings', heroes: [{ sup: ['Knight of Kings [B]', 'Rook of Kings [B]'] }] } : {}, { phase: 3 });
      await g.play(0, k, { hero: 0 }); r.push(zahl(g, new RegExp(k))); }
    return r;
  },
  // Rettet Homecoming den sterbenden Hell Fox auf die Hand, bleibt ein älterer Hell Fox in der Ablage liegen
  fuchsHomecoming: async () => {
    const r = [];
    for (const schaden of [false, true]) { const g = await game({}, { hand: ['Homecoming'], discard: ['Hell Fox'], deck: ['Fireball'], heroes: [{ sup: ['Hell Fox'] }] }), i = g.inst(1, 0, 0), q = { name: 'X', owner: 0, controller: 0 }; g.on(/./, 'yes', { kind: 'confirm', always: true });
      await g.run(schaden ? g.e.actionDealCreatureDamage(q, i, 200, 'other', { sourceOwner: 0, canBeNegated: true }) : g.e.actionDestroyCard(q, i, { fireCreatureDeath: true })); r.push([g.ps[1].hand.includes('Hell Fox'), g.ps[1].discardPile.includes('Hell Fox'), g.ps[1].deletedPile]); }
    return r;
  },
  // Fruit Bat, Nosferapple heilt sich auch dann um den zugefügten Schaden, wenn Guardian Angel den Hero sofort wieder voll heilt
  nosferappleEngel: async () => {
    const g = await game({ heroes: [{ sup: ['Fruit Bat, Nosferapple'] }] }, { heroes: [{ hp: 100, sup: ['Guardian Angel'] }] }); g.inst(0, 0, 0).counters.currentHp = 20; g.on(/Nosferapple/, ['hero-1-0'], { kind: 'target' }); await g.creature(0, 0, 0);
    return [g.inst(0, 0, 0).counters.currentHp, g.hp(1, 0)];
  },
  // Psychic Scout schützt nach dem aktuellen Level: Bird auf Level 1 nimmt den vollen Schaden, Bird auf Level 0 nimmt 50 weniger
  scoutLevel: async () => {
    const r = [];
    for (const plus of [0, 1]) { const g = await game({ heroes: [{ sup: ['Psychic Scout', BIRD] }] }, {}), i = g.inst(0, 0, 1); i.counters.level = plus; const v = i.counters.currentHp ?? 120;
      await g.run(g.e.actionDealCreatureDamage({ name: 'Fireball', owner: 1, heroIdx: 0 }, i, 70, 'destruction_spell', { sourceOwner: 1, canBeNegated: true })); r.push(v - i.counters.currentHp); }
    return r;
  },
  // Pyraga: die Rückfrage nennt die Creature, die ihren Effekt eingesetzt hat
  pyragaName: async () => {
    const g = await game({ heroes: [{ hp: 300, sup: ['Pyraga', 'Lamenting Knight'] }] }, {}); g.on(/Pyraga/, 'no', { kind: 'confirm' }); await g.creature(0, 0, 1);
    return g.prompts.filter(p => p.title === 'Pyraga').map(p => p.msg.split(' — ')[0]);
  },
  // Pyraga: hat die Creature ihren Effekt diesen Zug schon eingesetzt (vor Pyraga oder während Pyraga gefroren war), löst ihr zweiter Einsatz nicht aus
  pyragaErsterEinsatz: async () => {
    const r = [];
    for (const gefroren of [false, true]) { const g = await game({ hand: gefroren ? [] : ['Pyraga'], heroes: [{ sup: gefroren ? ['3-Headed Giant', 'Pyraga'] : ['3-Headed Giant'], abil: [SM] }] }, {}); g.on(/Pyraga/, ['hero-1-0'], { kind: 'target', always: true }); g.on(/Giant/, ['hero-1-1'], { kind: 'target', always: true });
      if (gefroren) g.inst(0, 0, 1).counters.frozen = 1; await g.creature(0, 0, 0); if (gefroren) delete g.inst(0, 0, 1).counters.frozen; else { await g.phase(3); await g.play(0, 'Pyraga', { hero: 0, slot: 1 }); }
      await g.creature(0, 0, 0); r.push([g.sup(0)[0][1], g.hp(1, 0), g.hp(1, 1)]); }
    return r;
  },
  // Unter Knight of Kings [B] bieten Hulijing und Stellan keine Deckkarten an, Cool Repair ist grau; ohne andere Wahl wird nicht gefragt
  knightSperre: async () => {
    const r = [], K = (zu, x = {}) => zu ? { area: 'Board of Kings', ...x, heroes: [{ ...(x.heroes?.[0] || {}), sup: ['Knight of Kings [B]', 'Rook of Kings [B]'] }] } : x;
    for (const zu of [true, false]) {
      let g = await game({ deck: [BIRD, BIRD], heroes: [{ name: 'Hulijing, the Foxdemon', abil: [MA] }] }, K(zu)); g.on(/Hulijing/, 'no', { always: true }); await g.heroFx(0, 0); const huli = zahl(g, /Hulijing/);
      g = await game(K(zu, { hand: ['Quick Attack'], heroes: [{ abil: [KF] }] }), { deck: [BIRD], heroes: [{ name: 'Stellan, the Calm Cat' }] }, { phase: 3 }); g.on(/Quick Attack/, ['hero-1-0'], { kind: 'target' }); g.on(/Stellan/, 'no', { always: true }); await g.play(0, 'Quick Attack', { hero: 0 }); const stellan = zahl(g, /Stellan/);
      g = await game({ hand: ['Cool Repair'], discard: ['Smug Coin'] }, K(zu)); r.push([huli, stellan, (g.state[0].unactivatableArtifacts || []).includes('Cool Repair')]);
    }
    return r;
  },
  // Stellan: negiert der Gegner die Platzierung mit Off Duty (aus der Hand oder dem Deck), ist der Effekt für diesen Zug verbraucht
  stellanOffDuty: async () => {
    const r = [];
    for (const ort of ['hand', 'deck']) { const g = await game({ hand: ['Quick Attack', 'Off Duty', 'Quick Attack'], heroes: [{ abil: [KF, DE] }] }, { [ort]: [BIRD, 'Archer'], heroes: [{ name: 'Stellan, the Calm Cat' }] }); g.on(/Quick Attack \|/, ['hero-1-0'], { kind: 'target', always: true }); g.on(/Stellan/, ['Bird'], { always: true });
      await g.play(0, 'Quick Attack', { hero: 0 }); await g.phase(3); await g.play(0, 'Quick Attack', { hero: 0 }); r.push([zahl(g, /Stellan/), g.sup(1)[0], g.ps[0].discardPile.includes('Off Duty'), g.hp(1, 0)]); }
    return r;
  },
  // Stellan löst auch aus, wenn der Gegner seine HP setzt (Voodoo Curse, Phoenix Bombardment); beim eigenen Voodoo Curse nicht
  stellanHpSetzen: async () => {
    const r = [];
    for (const k of ['Voodoo Curse', 'Phoenix Bombardment']) { const g = await game({ hand: [k], heroes: [{ abil: [DE, DM] }] }, { hand: [BIRD, 'Archer'], heroes: [{ name: 'Stellan, the Calm Cat' }, { hp: 100 }] }, { phase: 3 });
      g.on(new RegExp(k), k === 'Voodoo Curse' ? ['hero-1-0', 'hero-1-1'] : ['hero-1-0'], { kind: 'target' }); g.on(/Stellan/, [BIRD]); await g.play(0, k, { hero: 0 }); r.push([zahl(g, /Stellan/), g.sup(1)[0], g.hp(1, 0)]); }
    const g = await game({ hand: ['Voodoo Curse', BIRD], heroes: [{ name: 'Stellan, the Calm Cat', abil: [DE] }, { hp: 100 }] }, {}, { phase: 3 }); g.on(/Voodoo/, ['hero-0-0', 'hero-0-1'], { kind: 'target' }); await g.play(0, 'Voodoo Curse', { hero: 0 }); r.push([zahl(g, /Stellan/), g.hp(0, 0)]);
    return r;
  },
  // The Stormblade und Charm of Balance bemerken das HP-Setzen des Gegners ebenso
  hpSetzenAusruestung: async () => {
    const r = [];
    for (const k of ['The Stormblade', 'Charm of Balance']) { const g = await game({ hand: ['Phoenix Bombardment'], heroes: [{ abil: [DM] }] }, { heroes: [{ sup: [k] }] }, { phase: 3 }), v = JSON.stringify(g.inst(1, 0, 0).counters), n = g.gs.log?.length; g.on(/Phoenix/, ['hero-1-0'], { kind: 'target' });
      await g.play(0, 'Phoenix Bombardment', { hero: 0 }); r.push([g.hp(1, 0), JSON.stringify(g.inst(1, 0, 0)?.counters) !== v, g.log(/storm|charm_of|balance/).map(l => l.type)]); }
    return r;
  },
  // Stellan nennt in der Auswahl nur die Quellen, die es gibt
  stellanText: async () => {
    const r = [];
    for (const [hand, deck] of [[[], [BIRD]], [[BIRD], ['Archer']], [[BIRD, 'Archer'], []]]) { const g = await game({ hand: ['Quick Attack'], heroes: [{ abil: [KF] }] }, { hand, deck, heroes: [{ name: 'Stellan, the Calm Cat' }] }, { phase: 3 }); if (!deck.length) g.ps[1].mainDeck.length = 0; g.on(/Quick Attack/, ['hero-1-0'], { kind: 'target' }); g.on(/Stellan/, 'no');
      await g.play(0, 'Quick Attack', { hero: 0 }); r.push(...g.prompts.filter(p => /Stellan/.test(p.title)).map(p => p.msg)); }
    return r;
  },
};

(async () => {
  const nur = process.argv.slice(2); const E = {};
  for (const [k, f] of Object.entries(SZENEN)) {
    if (nur.length && !nur.includes(k)) continue;
    errs.length = 0;
    try { E[k] = await f(); if (errs.length) E[k] = { fehler: errs.slice(0, 2).join(' | ').slice(0, 600) }; } catch (err) { E[k] = { fehler: String(err && err.stack).slice(0, 600) }; }
    if (nur.length) out(k, JSON.stringify(E[k], null, 1));
  }
  out('ERGEBNIS ' + JSON.stringify(E));
  process.exit(0);
})();
