'use strict';
// Hilfsprozess zu `abschluss-mg.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Barrier of Faith: eine Wirkerwahl der Engine, deren Hero die Kosten bestimmt (Support Magic 1/3), und der Wisdom-Abwurf fällt nur einmal an
  barriere: async () => {
    const r = [], ab = (g, n) => g.ps[1].discardPile.filter(x => x === n).length;
    for (const w of ['hero-1', 'hero-2']) { const g = await game({ hand: ['Magic Hammer'], heroes: [{ abil: [DM] }] }, { hand: ['Barrier of Faith'], heroes: [{ abil: [KF] }, { abil: [['Support Magic']] }, { abil: [SU] }] }, { phase: 3 });
      g.on(/Magic Hammer/, 'hero-1-0', { p: 0 }); g.on(/Activate Barrier/, 'yes', { kind: 'confirm' }); g.on(/Barrier/, { optionId: w }, { kind: 'optionPicker', always: true });
      await g.play(0, 'Magic Hammer', { hero: 0 }); r.push([g.prompts.filter(p => p.kind === 'optionPicker').map(p => p.ep.options.map(o => o.description)), ab(g, 'Fighting'), g.hp(1, 0)]); }
    const g = await game({ hand: ['Magic Hammer'], heroes: [{ abil: [DM] }] }, { hand: ['Barrier of Faith', BIRD, BIRD, BIRD, BIRD], heroes: [{ abil: [['Wisdom', 'Wisdom'], ['Fighting', 'Fighting']] }] }, { phase: 3 });
    g.on(/Magic Hammer/, 'hero-1-0', { p: 0 }); g.on(/Activate Barrier/, 'yes', { kind: 'confirm' }); await g.play(0, 'Magic Hammer', { hero: 0 }); r.push([ab(g, BIRD), g.hp(1, 0)]);
    return r;
  },
  // Dive Down: kein Angebot für einen Hero, der keine Spells benutzen darf (Polymorph); dafür mit Wisdom (1 Abwurf) und Stufensenkung (Forbidden Grimoire)
  abtauchen: async () => {
    const r = [];
    for (const [h, status] of [[{ abil: [['Magic Arts']] }], [{ abil: [['Magic Arts']] }, 'polymorphed'], [{ abil: [['Wisdom']] }], [{ sup: ['Forbidden Grimoire of a Forgotten Sorceress'] }]]) {
      const g = await game({}, { hand: ['Dive Down', BIRD, BIRD], area: 'Acid Rain', heroes: [h] }, { active: 1, phase: 3 }); if (status) await g.run(g.e.addHeroStatus(1, 0, status, { appliedBy: 0, source: 'Polymorph', permanent: true }));
      g.on(/Dive down/, 'yes', { kind: 'confirm' }); g.prompts.length = 0; await g.end(); r.push([zahl(g, /Dive down and/), g.ps[1].hand.filter(x => x === BIRD).length, g.ps[1].deletedPile.includes('Dive Down')]); }
    return r;
  },
  // Divine Gift of Edge wird im Gegnerzug nur zwischen den Phasen angeboten, nicht nach jeder Karte
  klinge: async () => {
    const g = await game({ gold: 30, hand: ['Cloud Pillow'] }, { hand: ['Divine Gift of Edge'], heroes: [{ abil: [['Magic Arts']] }] }, { phase: 2 }); g.ps[1].sideDeck = ['Heal']; g.on(/Divine Gift of Edge/, 'no', { always: true }); g.prompts.length = 0;
    await g.play(0, 'Cloud Pillow'); const a = zahl(g, /Divine Gift of Edge/); await g.phase(3); return [a, zahl(g, /Divine Gift of Edge/)];
  },
  // Idol of Crestina: unter der Suchsperre (Cats of the Pharaoh) nicht angeboten; gespielt sperrt es in dieser Resource Phase auch freiwillige Auslöser (Albrecht zieht nicht, Golden Ladybug gibt nichts)
  idol: async () => {
    const r = [];
    { const g = await game({}, { gold: 20, hand: ['Idol of Crestina'], deck: ['Icebolt', 'Heal'], discard: ['Cats of the Pharaoh'], heroes: [{ abil: [['Summoning Magic']] }] }, { phase: 4 }); g.on(/Cats|Idol/, 'yes', { kind: 'confirm', always: true }); await g.end(); r.push([zahl(g, /Activate Idol/), g.ps[1].gold, g.ps[1].hand.length]); }
    for (const spielt of [true, false]) { const g = await game({}, { gold: 20, hand: ['Idol of Crestina'], deck: ['Icebolt', 'Icebolt', BIRD, BIRD, BIRD, BIRD], heroes: [{ sup: ['Albrecht, the Nerd', 'Golden Ladybug'] }] }, { phase: 4 });
      g.on(/Idol/, spielt ? 'yes' : 'no', { kind: 'confirm' }); g.on(/Idol/, { cardName: 'Icebolt', source: 'deck' }, { kind: 'cardGallery' }); g.on(/Albrecht/, 'yes', { kind: 'confirm' }); g.on(/Ladybug/, { optionId: 'gold' }, { kind: 'optionPicker' });
      g.prompts.length = 0; await g.end(); r.push([spielt, zahl(g, /Albrecht/), zahl(g, /Ladybug/), g.ps[1].gold]); }
    return r;
  },
  // Rusting Crystal verdoppelt auch Anti Intruder System (mit 3 Gold unbezahlbar: zurück ins Deck); Cute Camera wird nur angeboten, wenn der doppelte Preis bezahlbar ist
  rost: async () => {
    const r = [];
    for (const [rc, gold] of [[0, 16], [1, 16], [1, -1]]) { const g = await game({ hand: ['Haste', ...(rc ? ['Rusting Crystal'] : [])], gold: 16, heroes: [{ abil: [['Support Magic']] }] }, { heroes: [{ sup: [BIRD] }] }, { phase: 3 }); g.ps[0].mainDeck.push('Anti Intruder System', 'Heal', 'Heal'); g.ps[0].mainDeck.splice(0, g.ps[0].mainDeck.length, 'Anti Intruder System', 'Heal', 'Heal');
      if (gold < 0) g.ps[0].gold = 3; const v = g.ps[0].gold; g.on(/Haste/, 'yes', { kind: 'confirm' }); await g.play(0, 'Haste', { hero: 0 }); r.push([v - g.ps[0].gold, g.sup(1)[0][0]]); }
    for (const gold of [7, 8]) { const g = await game({ gold: 20, hand: ['Magic Hammer', 'Cute Camera', 'Rusting Crystal'], heroes: [{ abil: [DM] }] }, { gold: 20, hand: ['Storm Ring', 'MOE Shield'], heroes: [{ abil: [SU] }] }, { phase: 3 }); g.ps[0].gold = gold;
      g.on(/Magic Hammer/, 'hero-1-0', { p: 0 }); g.on(/MOE Shield/, 'yes', { p: 1, kind: 'confirm' }); g.on(/Camera/, 'no', { always: true }); await g.play(0, 'Magic Hammer', { hero: 0 }); r.push(zahl(g, /Cute Camera/)); }
    return r;
  },
  // Ultimate Destroyer Punch: vor dem Schaden am Hero der Creature werden Barrier of Faith und Accidental Dodge angeboten und halten ihn ab
  wurf: async () => {
    const r = [];
    for (const [k, abil] of [['Barrier of Faith', [SU]], ['Accidental Dodge', [x3('Luck')]]]) { const g = await game({ hand: ['Ultimate Destroyer Punch'], heroes: [{ abil: [KF] }] }, { hand: [k], heroes: [{ abil, sup: ['Cannon Tower'] }] }, { phase: 3 });
      g.on(/Ultimate/, 'equip-1-0-0', { p: 0 }); g.on(new RegExp('Activate ' + k), 'yes', { kind: 'confirm' }); await g.play(0, 'Ultimate Destroyer Punch', { hero: 0 }); r.push([k, zahl(g, new RegExp('Activate ' + k)), g.sup(1)[0][0], g.hp(1, 0)]); }
    return r;
  },
  // Giant Exploding Skull: Divine Gift of Rain wird vor der Explosion angeboten und rettet nur die eigenen Creatures
  schaedel: async () => {
    const r = [];
    for (const ja of ['yes', 'no']) { const g = await game({ heroes: [{ sup: ['Giant Exploding Skull', 'Cavalry'] }] }, { hand: ['Divine Gift of Rain'], heroes: [{ abil: [MA], sup: [BIRD, 'Cavalry'] }] }, { phase: 2 });
      g.on(/Skull/, 'yes', { kind: 'confirm' }); g.on(/Divine Gift of Rain/, ja, { kind: 'confirm', always: true }); await g.creature(0, 0, 0); r.push([zahl(g, /Divine Gift of Rain/), g.sup(0)[0], g.sup(1)[0]]); }
    return r;
  },
  // Anti Magic Shield wirkt nur der getroffene Hero selbst, und nur seine Magic-Arts-Stufe zählt; Stubborn Getaway nur der Hero, dessen Attack gerettet wird; Cure nur, wer ein anderes Ziel hat
  nutzer: async () => {
    const r = [];
    for (const abil of [[[MA], [['Magic Arts']]], [[['Magic Arts']], [MA]]]) { const g = await game({ hand: ['Icebolt'], heroes: [{ abil: [DM, DE] }] }, { hand: ['Anti Magic Shield'], heroes: abil.map(a => ({ abil: a })) }, { phase: 3 });
      g.on(/Icebolt/, 'hero-1-0', { p: 0 }); g.on(/Activate Anti/, 'yes', { kind: 'confirm' }); await g.play(0, 'Icebolt', { hero: 0 }); r.push([zahl(g, /Activate Anti/), g.prompts.filter(p => p.kind === 'optionPicker').length, g.hp(1, 0)]); }
    { const g = await game({ hand: ['Quick Attack', 'Stubborn Getaway'], heroes: [{ abil: [KF, DM] }, { abil: [DM] }] }, { hand: ['Accidental Dodge'], heroes: [{ abil: [x3('Luck')] }] }, { phase: 3 });
      g.on(/Quick Attack/, 'hero-1-0', { p: 0, kind: 'target' }); g.on(/Accidental/, 'yes', { p: 1, kind: 'confirm' }); g.on(/Stubborn/, 'yes', { p: 0, kind: 'confirm' }); await g.play(0, 'Quick Attack', { hero: 0 }); r.push([zahl(g, /Activate Stubborn/), g.prompts.filter(p => p.pi === 0 && p.kind === 'optionPicker').length, g.hp(1, 0)]); }
    { const g = await game({}, { hand: ['Cure'], heroes: [{ abil: [['Support Magic']], hp: 200, st: { burned: { appliedTurn: 4, appliedBy: 0 } } }, { abil: [['Support Magic']] }] }, { phase: 2 }); g.on(/Cure/, 'yes', { p: 1, kind: 'confirm' }); g.on(/Cure/, 'hero-1-0', { p: 1, kind: 'target' }); g.prompts.length = 0; await g.phase(3); r.push([zahl(g, /Activate Cure/), g.prompts.filter(p => p.kind === 'optionPicker').length, g.hp(1, 0)]); }
    return r;
  },
  // Ein Nein gilt für alle Kopien: Zielfenster (MOE Shield …), Kreaturen-Nachfenster (Golden Wings) und Reaktionen, die sich über einen eigenen Hook anbieten (Boots of Hermes, Front Soldier, Rider Warg …)
  einNein: async () => {
    const r = [];
    for (const [k, karte, ziel, p1] of [['MOE Shield', 'Icebolt', 'hero-1-0', { abil: [SU] }], ['Accidental Dodge', 'Icebolt', 'hero-1-0', { abil: [x3('Luck')] }], ['Golden Wings', 'Magic Hammer', 'equip-1-0-0', { sup: ['Cavalry'] }], ['Divine Gift of the Guardian', 'Magic Hammer', 'equip-1-0-0', { abil: [SM], sup: ['Cavalry'] }], ['Chaorc Rider Warg', 'Magic Hammer', 'equip-1-0-0', { abil: [SM], sup: ['Cavalry'] }], ['Doomed Town Guard', 'Magic Hammer', 'equip-1-0-0', { abil: [SM], sup: ['Cavalry'] }], ['Explosive Drone', 'Magic Hammer', 'equip-1-0-0', { abil: [SM], sup: ['Cavalry'] }], ['Elven Rider', 'Magic Hammer', 'equip-1-0-0', { abil: [SM], sup: ['Elven Archer'] }], ['Abandoned Baby Batling', 'Icebolt', 'hero-1-0', { abil: [SM] }]]) {
      const g = await game({ hand: [karte], heroes: [{ abil: [DM, DE] }] }, { hand: [k, k, k], heroes: [p1] }, { phase: 3 }); g.on(new RegExp(karte), ziel, { p: 0, kind: 'target' }); g.on(new RegExp(k), 'no', { p: 1, always: true }); await g.play(0, karte, { hero: 0 }); r.push([k, g.prompts.filter(p => p.pi === 1 && p.title === k).length]); }
    return r;
  },
  // … auch bei Boots of Hermes und Front Soldier gegen eine Surprise: eine Frage trotz drei Kopien
  einNeinSurprise: async () => {
    const r = [];
    for (const k of ['Boots of Hermes', 'Front Soldier']) { const g = await game({ hand: ['Attack'], heroes: [{ abil: [KF] }] }, { heroes: [{ sur: 'Booby Trap', abil: [DM] }] }, { phase: 3 }); for (let i = 0; i < 3; i++) { g.ps[0].hand.push(k); g.e._trackCard(k, 0, 'hand'); }
      g.on(/Attack/, 'hero-1-0', { p: 0, kind: 'target' }); g.on(/Booby/, 'yes', { p: 1, kind: 'confirm' }); g.on(new RegExp(k), 'no', { p: 0, always: true }); await g.play(0, 'Attack', { hero: 0 }); r.push([k, g.prompts.filter(p => p.pi === 0 && p.title === k).length]); }
    return r;
  },
  // Flesh-Eating Swarm Trap und Party Crasher: nur eine Karte, die genau EINEN Hero und nichts anderes wählt, löst sie aus — und nach einem Nein fragt dieselbe Heldenwahl nicht noch einmal
  genauEiner: async () => {
    const r = [];
    for (const [k, abil] of [['Flesh-Eating Swarm Trap', DE], ['Party Crasher', KF]]) for (const [n, ph, z] of [['Heal', 3, ['hero-0-0']], ['Healing Potion', 2, ['hero-0-0']], ['Cloud Pillow', 2, ['hero-0-0']], ['Sword in a Bottle', 2, [['hero-0-0', 'hero-1-0']]], ['Alluring Light', 3, ['hero-1-0', 'hero-0-1']], ['Javelin Throw', 2, ['hero-0-0', 'hero-1-0']], ['Fire Bolts', 3, ['hero-1-0', 'hero-0-1']]]) {
      const g = await game({ gold: 30, hand: [n], heroes: [{ hp: 200, abil: [DE, SU, DM], sup: ['Glass Sword'] }, { hp: 200 }] }, { hand: [k], heroes: [{ abil: [abil] }] }, { phase: ph }); let i = 0; g.on(/./, () => z[Math.min(i++, z.length - 1)], { p: 0, kind: 'target', always: true }); g.on(new RegExp(k), 'no', { p: 1, always: true });
      await g.play(0, n, { hero: 0 }); r.push([k.slice(0, 5), n, g.prompts.filter(p => p.pi === 1 && p.title === k).length]); }
    return r;
  },
  // Abilities sind keine Targets: MOE Shield und Divine Gift of Rain antworten nicht auf Divine Gift of Forgetting und Rain of Death
  keineTargets: async () => {
    const r = [];
    for (const n of ['Divine Gift of Forgetting', 'Rain of Death']) for (const k of ['MOE Shield', 'Divine Gift of Rain']) { const g = await game({ hand: [n], heroes: [{ abil: [DE, DM] }] }, { hand: [k], heroes: [{ abil: [MA, SU] }] }, { phase: 3 }); g.on(new RegExp(k), 'yes', { p: 1, kind: 'confirm', always: true });
      await g.play(0, n, { hero: 0 }); r.push([n, k, zahl(g, new RegExp(k)), g.ps[1].abilityZones[0].flat().length]); }
    return r;
  },
  // Piercer of Heavens darf negiert werden: Anti Magic Shield, MOE Shield, Barrier of Faith und Divine Gift of Rain werden nach der Zielwahl angeboten
  himmelsbohrer: async () => {
    const r = [];
    for (const [k, abil] of [['Anti Magic Shield', MA], ['MOE Shield', SU], ['Divine Gift of Rain', MA], ['Barrier of Faith', SU]]) { const g = await game({ hand: ['Piercer of Heavens'], heroes: [{ abil: [DM] }] }, { hand: [k], heroes: [{ abil: [abil] }] }, { phase: 3 });
      g.on(/Piercer/, 'hero-1-0', { p: 0, kind: 'target' }); g.on(new RegExp('Activate ' + k), k[0] === 'B' ? 'no' : 'yes', { p: 1, kind: 'confirm' }); await g.play(0, 'Piercer of Heavens', { hero: 0 }); r.push([k, zahl(g, new RegExp('Activate ' + k)), k[2] === 'v' ? '' : g.hp(1, 0)]); }
    return r;
  },
  // Schutzkarten werden für einen Hero, der diesen Treffer schon ganz abgewehrt hat, nicht mehr angeboten; Cloud in a Bottle (wirkt den Rest des Zuges) weiter
  schonGeschuetzt: async () => {
    const g = await game({ hand: ['Icebolt'], heroes: [{ abil: [DM, DE] }] }, { gold: 99, hand: ['Accidental Dodge', 'Bamboo Shield', 'Barrier of Faith', 'MOE Shield', 'Cloud in a Bottle'], heroes: [{ abil: [SU, x3('Luck')] }] }, { phase: 3 });
    g.on(/Icebolt/, 'hero-1-0', { p: 0, kind: 'target' }); g.on(/Accidental|Cloud/, 'yes', { p: 1, kind: 'confirm', always: true }); g.on(/./, 'no', { p: 1, always: true }); await g.play(0, 'Icebolt', { hero: 0 });
    return [g.prompts.filter(p => p.pi === 1).map(p => p.title), g.hp(1, 0), Object.keys(g.ps[1].heroes[0].buffs || {}), g.ps[1].gold];
  },
  // Androphobia: Karten und Effekte, für deren Pflichtwahl dem Hero nichts bleibt, leuchten nicht (ohne Creature auch keine gewöhnliche Attack); auch kein Anhängsel an einen anderen Hero; I Found You! ist ohne Ziel trotzdem gespielt
  androphobie: async () => {
    const r = [];
    for (const c of ['', 'Cavalry']) { const g = await game({ hand: ['Memory Wipe', 'Whirlwind Strike', 'Attack', 'Heal', 'Overheal Shock', 'You! Help!', 'Divine Gift of Coolness', 'Chain Lightning', 'I Found You!'], heroes: [{ name: 'Alice, the Puppeteer Girl', abil: [DM, KF, x3('Performance')], sup: [''] }] }, { hand: ['Attack'], heroes: [{ sup: [c] }] }, { phase: 3 });
      await g.run(g.e.addHeroStatus(0, 0, 'androphobia', { appliedBy: 1, source: 'Androphobia', permanent: true })); await g.settle();
      r.push(['Memory Wipe', 'Whirlwind Strike', 'Attack', 'Heal', 'Overheal Shock', 'You! Help!', 'Divine Gift of Coolness', 'Chain Lightning', 'I Found You!'].filter(n => !g.e.blindedAttackSpellGesperrt(0, 0, 0, g.e._getCardDB()[n])), g.e.blindedEffektGesperrt(0, 0, 0, 'Alice, the Puppeteer Girl'));
      if (!c) { await g.play(0, 'I Found You!', { hero: 0 }); r.push([g.ps[0].hand.includes('I Found You!'), g.ps[1].hand.length]); } }
    return r;
  },
  // Heart of Ice: auch eine Creature, die den Träger nur mit einem Status trifft (Burning Skeleton), wird Frozen; mit Schaden wie bisher
  eisherz: async () => {
    const r = [];
    for (const c of ['Burning Skeleton', 'Elven Archer']) { const g = await game({ heroes: [{ sup: ['Heart of Ice'] }] }, { heroes: [{ sup: [c, BIRD] }] }, { active: 1, phase: 2 }); g.on(/./, 'hero-0-0', { p: 1, kind: 'target', always: true }); await g.creature(1, 0, 0);
      const f = (i) => !!g.e.cardInstances.find(x => x.zone === 'support' && x.name === [c, BIRD][i]).counters.frozen; r.push([c, f(0), f(1), g.hp(0, 0), !!g.ps[0].heroes[0].statuses?.burned]); }
    return r;
  },
  // Animal Training übernimmt eine von Tempeste Moana erweckte Ausrüstung: ihr ATK-Bonus ruht bis zum Zugende und kommt danach zurück
  gezaehmt: async () => {
    const g = await game({ hand: ['Animal Training'], heroes: [{ abil: [KF] }] }, { hand: ['Club of Gobbo'], gold: 50, heroes: [{}, { name: 'Tempeste Moana, the Rain Singer' }] }, { active: 1, phase: 2 }); g.ps[0].heroes[0].atk = 100; const a0 = 100;
    await g.play(1, 'Club of Gobbo', { hero: 1, slot: 0 }); await g.end(); await g.phase(3); g.on(/Animal Training/, 'equip-1-1-0', { p: 0, kind: 'target' }); g.on(/Animal Training/, 'yes', { p: 0, kind: 'confirm' });
    await g.play(0, 'Animal Training', { hero: 0 }); const r = [g.sup(0)[0], g.ps[0].heroes[0].atk - a0]; await g.end(); r.push(g.ps[0].heroes[0].atk - a0); await g.end(); r.push(g.ps[0].heroes[0].atk - a0); return r;
  },
  // Deepsea Reaper darf sich selbst wählen: auch allein auf dem Feld wird gefragt
  schnitter: async () => {
    const r = [];
    for (const wahl of [['equip-0-0-0'], 'nein']) { const g = await game({ hand: ['Deepsea Reaper'], heroes: [{ abil: [SM], sup: ['Deepsea Bats'] }] }, {}, { phase: 2 }); g.on(/Defeat any/, wahl === 'nein' ? 'no' : 'yes', { kind: 'confirm' }); if (wahl !== 'nein') g.on(/Pick a Creature/, wahl, { kind: 'target' });
      await g.play(0, 'Deepsea Reaper', { hero: 0, slot: 0 }); r.push([zahl(g, /Defeat any/), g.prompts.filter(p => p.kind === 'target').map(p => p.ids), g.sup(0)[0][0]]); }
    return r;
  },
  // Bottomless Sand Hole: eine Creature, die statt der Rückkehr auf die Hand gelöscht wird, gilt nicht als besiegt (Chasing the Legend mit Cute Bird); wirklich besiegt löst sie aus
  sandloch: async () => {
    const r = [];
    for (const k of ['Chasing the Legend', 'Icebolt']) { const g = await game({ hand: ['Attack'], heroes: [{ abil: [KF], atk: 200 }] }, { area: 'Bottomless Sand Hole', hand: [k, BIRD, BIRD], deck: ['Cute Phoenix'], heroes: [{ abil: [SM], sup: ['Cute Bird'] }] }, { phase: 3 });
      g.ps[0].heroes[0].atk = 200; g.on(/Attack/, 'equip-1-0-0', { p: 0, kind: 'target' }); g.on(/Chasing/, 'yes', { p: 1, kind: 'confirm' }); g.on(/Cute Bird/, 'no', { p: 1, kind: 'confirm' }); await g.play(0, 'Attack', { hero: 0 }); r.push([k, zahl(g, /Cute Bird was|Cute Bird \|/), g.ps[1].deletedPile.includes('Cute Bird')]); }
    return r;
  },
  // Gemeinsam als Kosten geopferte Creatures lösen füreinander nicht aus, egal auf welchem Platz (Ferocious Jaguar Warrior u. a.)
  opferpaar: async () => {
    const r = [];
    for (const n of ['Ferocious Jaguar Warrior', 'Chaorc Corpse Cannibal', 'Chaorc Friendly Fireballer', 'Chaorc Ruin Mourner', 'Greatmaw Remora']) for (const s of [[n, 'Cute Dog'], ['Cute Dog', n]]) {
      const g = await game({ hand: ['Blue-Ice Dragon'], heroes: [{ abil: [SM], sup: s }] }, {}, { phase: 3 }); g.on(/Blue-Ice/, ['equip-0-0-0', 'equip-0-0-1'], { kind: 'target' }); g.on(/./, 'hero-1-0', { kind: 'target', always: true }); await g.play(0, 'Blue-Ice Dragon', { hero: 0, slot: 2 }); r.push([n, g.prompts.filter(p => p.title === n).length, g.hp(1, 0), g.sup(0)[0].filter(Boolean).length]); }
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
