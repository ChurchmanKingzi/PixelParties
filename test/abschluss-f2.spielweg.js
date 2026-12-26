'use strict';
// Hilfsprozess zu `abschluss-f2.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Slippery Ice und Guard Change: negiert Elusive Hind ihr Verschieben, ist sie für diese Karte erledigt — keine endlose Pflichtfrage mehr, auch nicht als erste Wahl (die Area ist dann benutzt)
  eis: async () => {
    const r = [];
    for (const erst of ['Elusive Hind', BIRD]) { const g = await game({ area: 'Slippery Ice', hand: [BIRD, 'Quick Attack', 'Fireball', 'Heal'], heroes: [{ sup: ['Elusive Hind', BIRD] }] }, {}, { phase: 2 }); let n = 0; const wahl = [];
      g.on(/Slippery Ice/, (ep) => { if (++n > 30) { g.gs.result = { winnerIdx: 1, reason: 'hängt' }; return { cancelled: true }; } const z = ep.zones.find(q => q.heroIdx === 0 && g.sup(0)[0][q.slotIdx] === erst) || ep.zones[0]; if (z.heroIdx === 0) wahl.push([g.sup(0)[0][z.slotIdx], ep.cancellable]); return { heroIdx: z.heroIdx, slotIdx: z.slotIdx }; }, { kind: 'zonePick', always: true });
      await g.run(g.e.activateAreaEffect(0, 0, 'Slippery Ice')); r.push([n > 30 ? 'hängt' : wahl, g.ps[0].hand.length, g.sup(0), g.e.getActivatableAreas(0).length]); }
    const g = await game({ hand: ['Guard Change', 'Quick Attack', 'Fireball', 'Heal', 'Heal'], heroes: [{ abil: [['Support Magic']], sup: ['Elusive Hind', BIRD] }] }, {}, { phase: 3 }); const angebot = [];
    g.on(/Guard Change/, (ep) => { angebot.push(ep.creatures.map(c => c.name)); const c = angebot.length < 4 && ep.creatures.find(q => q.name === 'Elusive Hind') || ep.creatures[0]; return c && angebot.length < 6 ? { instId: c.instId, destHeroIdx: c.dests[0].heroIdx, destSlot: c.dests[0].slotIdx } : { done: true }; }, { kind: 'guardChangeMove', always: true });
    await g.play(0, 'Guard Change', { hero: 0 }); r.push([angebot, g.ps[0].hand.length, g.sup(0)]);
    return r;
  },
  // „Both players may once per turn …": liegt dieselbe Area auf beiden Seiten, erlaubt jede der beiden Karten dem Spieler am Zug eine Nutzung — jede Karte aber nur eine
  zweiAreas: async () => {
    const r = [];
    for (const [area, k] of [['Skulltop Castle', 2], ['Crystal Well', 2], ['Ritual Chamber', 2], ['Slippery Ice', 2], ['Skulltop Castle', 1]]) {
      const g = await game({ area, hand: [BIRD, 'Heal', 'Heal', 'Heal'], discard: [BIRD, BIRD], heroes: [{ sup: [BIRD] }, { sup: ['', BIRD] }] }, { ...(k > 1 ? { area } : {}), discard: ['Fireball', 'Heal', 'Bird'], heroes: [{ sup: ['Archer'] }] }, { phase: 2 });
      for (const i of g.e.cardInstances) if (i.zone === 'area') i.counters.sacrifice = 6;
      const w = []; for (const s of [0, 1, 0, 1]) w.push(await g.area(0, s, area)); r.push([area, w, g.e.getActivatableAreas(0).map(a => [a.canActivate, a.exhausted])]); }
    return r;
  },
  // Bonded Companion: wird er nur bewegt (Teleport, Inheritance Ceremony, Loot the Princess), spielt er sich nicht noch einmal aus — die bewegende Karte liegt in der Ablage, ihre Action ist verbraucht, es gibt nur einen Companion
  gefaehrte: async () => {
    const r = [], AD = ['Adventurousness'], HU = 'Bonded Companion Humby';
    for (const [k, b] of [['Teleport', []], ['Teleport', [AD]], ['Inheritance Ceremony', [[], AD]], ['Inheritance Ceremony', []]]) { const g = await game({ hand: [k], heroes: [{ hp: 300, abil: [k === 'Teleport' ? MA : SU, AD], sup: [HU] }, { hp: 300, abil: b }, null] }, {}, { phase: 3 });
      g.on(/Teleport/, ['hero-0-0', 'hero-0-1'], { kind: 'target' }); const a = await g.play(0, k, { hero: 0 }); r.push([k, a, g.ps[0].hand, g.ps[0].discardPile, g.sup(0), g.gs.currentPhase]); }
    const g = await game({ hand: ['Loot the Princess'], heroes: [{ abil: [KF, AD] }] }, { heroes: [{ sup: [HU] }] }, { phase: 3 }); g.on(/Loot the Princess/, ['hero-1-0'], { kind: 'target' });
    await g.play(0, 'Loot the Princess', { hero: 0 }); r.push(['Loot', g.ps[0].hand, g.ps[0].discardPile, g.sup(0)[0], g.sup(1)[0], g.gs.currentPhase]);
    return r;
  },
  // Teleport: liegen bleibende Ausrüstung wirkt durchgehend — die Creatures in den Zonen von Flying Island in the Sky leben weiter, unter Barrel Home fragt trotz Diver Helmet bzw. Shipwrecked niemand nach einer Karte
  teleport: async () => {
    const r = [];
    const g = await game({ hand: ['Teleport', 'Flying Island in the Sky', BIRD, BIRD], gold: 50, heroes: [{ abil: [MA, SM] }] }, {}, { phase: 2 });
    await g.play(0, 'Flying Island in the Sky', { hero: 0, slot: 0 }); await g.phase(3); await g.play(0, BIRD, { hero: 0, slot: 3 }); await g.end(); await g.end(); await g.phase(3);
    g.on(/Teleport/, ['hero-0-0', 'hero-0-1'], { kind: 'target' }); r.push([await g.play(0, 'Teleport', { hero: 0 }), g.sup(0), [...g.ps[0].islandZoneCount]]);
    const i = g.inst(0, 0, 0); await g.run(g.e.actionDestroyCard({ name: 'Sun Beam', owner: 1 }, i)); r.push([g.sup(0)[0], g.ps[0].discardPile]);   // danach fällt sie wie immer mit ihren Zonen
    for (const s of ['Diver Helmet', 'Shipwrecked', 'Pocket Catapult']) { const h = await game({ hand: ['Teleport'], heroes: [{ abil: [MA], sup: [s, BIRD, 'Archer'] }] }, { area: 'Barrel Home' }, { phase: 3 });
      h.on(/Teleport/, ['hero-0-0', 'hero-0-1'], { kind: 'target' }); await h.play(0, 'Teleport', { hero: 0 }); r.push([s, zahl(h, /Barrel Home/), h.sup(0), h.ps[0].discardPile]); }
    return r;
  },
  // Barrel Home zählt Karten, nicht gesperrte Zonen: Boulder in a Bottle mit einer weiteren Creature verliert nichts, Land Sharks und Populated Island Turtle rücken aus der Gigalopolis-Zone in die Grundzonen; bei drei Karten muss weiter eine gehen, neben einer weiteren Creature belegen die Haie nur die übrigen Zonen
  fass: async () => {
    const r = [], kurz = (g, p) => [g.sup(p)[0].map(x => x.replace('_ZoneBlocked', 'X').replace('_ZoneBarrel', 'Fass')), g.ps[p].discardPile, g.find(/Barrel Home/).length];
    for (const sup of [[BIRD], [BIRD, BIRD], []]) { const g = await game({ hand: ['Boulder in a Bottle', 'Barrel Home'], heroes: [{ abil: [DE] }] }, { heroes: [{ sup }] }, { phase: 2 }); g.on(/Boulder/, ['hero-1-0'], { kind: 'target' });
      await g.play(0, 'Boulder in a Bottle'); await g.phase(3); await g.play(0, 'Barrel Home', { hero: 0 }); r.push(kurz(g, 1));
      if (!sup.length) { const a = g.e.cardInstances.find(c => c.zone === 'area'); await g.run(g.e.actionMoveCard(a, 'discard')); await g.end(); r.push(kurz(g, 1)); } }   // Fass weg: der Boulder sperrt die Zone wieder
    for (const [x, slot, rest] of [['Land Sharks', 3], ['Land Sharks', 0], ['Populated Island Turtle', 3], ['Land Sharks', 3, BIRD]]) { const g = await game({ area: 'Gigalopolis, the Mega-City', hand: [x], heroes: [{ abil: [SM], sup: rest ? [rest] : [] }] }, { hand: ['Barrel Home'], heroes: [{ abil: [DE] }] }, { phase: 3 });
      g.on(/Barrel Home|Gigalopolis/, [BIRD], { kind: 'target' }); await g.play(0, x, { hero: 0, slot }); const vor = kurz(g, 0)[0]; await g.end(); await g.phase(3); await g.play(1, 'Barrel Home', { hero: 0 }); r.push([vor, ...kurz(g, 0)]); }
    const g = await game({ gold: 30, hand: ['Flying Island in the Sky', 'Land Sharks'], heroes: [{ abil: [SM] }] }, { hand: ['Barrel Home', 'Barrel Home'], heroes: [{ abil: [DE] }] }, { phase: 2 });
    await g.play(0, 'Flying Island in the Sky', { hero: 0, slot: 0 }); await g.phase(3); await g.play(0, 'Land Sharks', { hero: 0, slot: 1 }); const vor = kurz(g, 0)[0]; await g.end(); await g.phase(3); await g.play(1, 'Barrel Home', { hero: 0 }); r.push([vor, ...kurz(g, 0), g.inst(0, 0, g.sup(0)[0].indexOf('Land Sharks'))?.name]);
    return r;
  },
  // Baby Spider mit Brain Spider: die Frage, welcher Hero die Surprise benutzt, ist keine Zielwahl — Jumper Spider löst genau einmal aus (eine auf dem Brett, 2 Karten), ebenso Bakhms Zone; Infected Greatmaw fragt bei der Wahl des schlagenden Heroes dessen Surprise nicht ab
  babySpider: async () => {
    const r = [], TR = x3('Trapping');
    for (const [x, sup, bakhm] of [['Brain Spider', 1], [BIRD, 1], ['Brain Spider', 1, true]]) { const g = await game({ hand: bakhm ? ['Jumper Spider'] : [], heroes: [{ ...(bakhm ? { name: 'Bakhm, the Desert Digger' } : { sur: 'Jumper Spider' }), abil: [SM, TR] }, { abil: [SM, TR], sup: ['Baby Spider', x] }, null] }, {}, { phase: 2 });
      if (bakhm) await g.play(0, 'Jumper Spider', { hero: 0, set: true, bakhmSlot: 1 }); const n = g.ps[0].hand.length; g.on(/Bakhm/, ['hero-1-0'], { kind: 'target', always: true });
      const ok = await g.creature(0, 1, 0); r.push([x, ok, g.find(/./).filter(p => p.kind === 'target' || p.kind === 'confirm').map(p => p.title), gesamt(g, 'Jumper Spider'), g.sup(0).slice(0, 2), g.ps[0].hand.length - n, g.ps[0].discardPile, 400 - g.hp(1, 0)]); }
    const g = await game({ heroes: [{ abil: [SM, TR], sur: 'Jumper Spider' }, { abil: [SM], sup: ['Infected Greatmaw', BIRD] }, null] }, {}, { phase: 2 });
    g.on(/Choose one of your Heroes/, ['hero-0-0'], { kind: 'target' }); g.on(/Deal .*Attack/, ['hero-1-0'], { kind: 'target', always: true }); await g.creature(0, 1, 0); r.push([zahl(g, /Jumper Spider/), g.hp(1, 0) < g.ps[1].heroes[0].maxHp]);
    return r;
  },
  // Tri Fecta mit einem Puppet weniger: seine freie Zone nimmt nichts auf — Elusive Hind, Plant Golem, Hot Skull Potato, Boulder, Powder Keg und Rha'Bi werden beim Gegner nicht angeboten (keine Karte wechselt die Hand), eine besiegte Paraseed geht in die Ablage ihres Besitzers
  triGegner: async () => {
    const r = [], TF = 'Tri Fecta, the Puppet Master', V = [BIRD, BIRD, BIRD], PU = ['', 'Creative Puppet Brammi', 'Preserving Puppet Vinny'];
    for (const k of ['Elusive Hind', 'Plant Golem', 'Hot Skull Potato', 'Boulder in a Bottle', 'Powder Keg', "Rha'Bi, the Living Skeleton"]) { const rb = k.startsWith('Rha'), g = await game({ gold: 40, deck: rb ? ['Heal'] : [], hand: rb ? [] : [k], heroes: [{ ...(rb ? { name: k, hp: 300 } : {}), abil: [SM, DM] }] }, { heroes: [{ name: TF, sup: PU }, { sup: V }, { sup: V }] }, { phase: 2 });
      const ph = /Boulder|Keg|Rha/.test(k) ? 2 : 3; if (ph === 3) await g.phase(3); g.ps[1].hand.length = 0;
      const a = rb ? await g.heroFx(0, 0) : await g.play(0, k, { hero: 0, slot: 0 }); r.push([k, a, g.ps[0].hand.includes(k), g.ps[1].hand, g.sup(1)[0].filter(x => x && !/Puppet/.test(x))]); }
    const g = await game({ hand: ['Quick Attack'], heroes: [{ name: TF, sup: PU, atk: 60, abil: [KF] }, { sup: V }, { sup: V }] }, { heroes: [{ sup: ['Paraseed'] }] }, { phase: 3 });
    g.on(/Quick Attack \|/, ['equip-1-0-0'], { kind: 'target' }); await g.play(0, 'Quick Attack', { hero: 0 }); r.push(['Paraseed', g.ps[0].hand.includes('Paraseed'), g.ps[1].discardPile, g.sup(0)[0]]);
    const h = await game({ area: 'Paraseed Greenhouse', hand: [BIRD], heroes: [{ sup: ['Paraseed', BIRD, BIRD] }, { sup: V }, { sup: V }] }, { heroes: [{ name: TF, sup: PU }, { sup: V }, { sup: V }] }, { phase: 2 }); r.push(['Greenhouse', h.e.getActivatableAreas(0)[0].canActivate]);
    return r;
  },
  // Ist nur Tri Fectas eigene Zone frei, lassen sich Karten, die eine Creature legen, übernehmen oder beschwören würden, gar nicht erst spielen — bisher waren Karte, Action und Kosten weg und nichts kam an
  triEigen: async () => {
    const r = [], TF = 'Tri Fecta, the Puppet Master', E = 'Pocket Catapult', V = [E, E, E], PU = ['', 'Creative Puppet Brammi', 'Preserving Puppet Vinny'];
    for (const k of ['Army of the Cute', 'Create Illusion', 'Forceful Revival', 'Raise the Minions!', 'Staff of Illusions', 'Dark Gear', 'Pollution Spewer', 'Monster in a Bottle', 'Mischief Militia - SnowItAll']) {
      const s = { 'Army of the Cute': SM, 'Create Illusion': MA, 'Forceful Revival': KF, 'Raise the Minions!': DE }[k] || SM, cr = /SnowItAll/.test(k);
      const g = await game({ gold: 60, hand: [...(cr ? [] : [k]), BIRD, 'Cute Bird'], deck: [BIRD, 'Cute Bird'], discard: ['Skeleton Mage', BIRD, 'Cute Bird'], heroes: [{ name: TF, sup: PU, abil: [s, s === SM ? [] : SM] }, { sup: cr ? [k, E, E] : V }, { sup: V }] }, { heroes: [{ sup: [BIRD] }] }, { phase: 2 });
      const gold = g.ps[0].gold, hand = g.ps[0].hand.length;
      let a = cr ? await g.creature(0, 1, 0) : await g.play(0, k, { hero: 0, slot: 0 }); if (!a && !cr) { await g.phase(3); a = await g.play(0, k, { hero: 0, slot: 0 }); }
      r.push([k, a, g.ps[0].hand.length - hand, g.ps[0].gold - gold, g.gs.currentPhase, g.sup(0)[0]]); }
    return r;
  },
  // Alice: zwei gleichnamige Creatures in EINER Zone sind zwei Ziele — Enemy of my Enemy (eine kommt herüber, eine ins Deck) und Infighting lassen sich gegen sie wirken, Ricochet trifft beide
  aliceStapel: async () => {
    const r = [], A = 'Alice, the Transfer Student', AR = 'Skeleton Archer', beide = (pt) => { const k = pt.validTargets.filter(t => /~/.test(t.id)); return k.slice(0, 2).map(t => t.id); };
    for (const k of ['Enemy of my Enemy', 'Infighting', 'Ricochet']) { const g = await game({ hand: [k], heroes: [{ atk: 40, abil: [k === 'Ricochet' ? KF : MA] }] }, { heroes: [{ name: A, sup: [[AR, AR]] }] }, { phase: 3 }); const zwei = g.e.cardInstances.filter(c => c.name === AR);
      if (k === 'Enemy of my Enemy') g.on(/Choose 2 Creatures/, beide, { kind: 'target' });
      if (k === 'Ricochet') g.on(/Ricochet/, (pt) => [(pt.ownerIdx === 0 && pt.validTargets.find(t => t.type === 'equip') || pt.validTargets[0]).id], { kind: 'target', always: true });
      g.on(/./, (ep) => ({ instId: ep.instances[ep.instances.length - 1].instId ?? ep.instances[ep.instances.length - 1].id }), { kind: 'instancePick', always: true });
      const a = await g.play(0, k, { hero: 0 }); r.push([k, a, g.ps[0].hand.includes(k), g.sup(0)[0], g.sup(1)[0], zahl(g, new RegExp('^' + k + ' .*(#|Choose)')), zwei.map(c => c.counters.currentHp ?? 50), g.ps[1].mainDeck.filter(c => c === AR).length]); }
    return r;
  },
  // Zwei Monster Nests in einer Alice-Zone: liegt auf dem ersten schon eine Creature, legt das zweite trotzdem seine EIGENE (die eben gelegte ist diesen Zug nicht aktivierbar); am Zugende sind beide gelöscht und beide Nests noch da
  nester: async () => {
    const r = [], NE = 'Monster Nest', g = await game({ deck: ['Suspicious Monster', BIRD, 'Skeleton Archer'], heroes: [{ name: 'Alice, the Transfer Student', abil: [SM], sup: [[NE, NE]] }] }, {}, { phase: 2 });
    const ids = g.e.cardInstances.filter(i => i.name === NE && i.zone === 'support').map(i => i.id); let n = 0; g.on(/Monster Nest/, () => ['Suspicious Monster', 'Skeleton Archer'][n++], { kind: 'cardGallery', always: true });
    const akt = () => g.e.getActivatableCreatures(0).map(a => [a.cardName, a.canActivate]);
    r.push(await g.creature(0, 0, 0, { instId: ids[0] }), akt(), await g.creature(0, 0, 0, { instId: ids[1] }), akt(), g.sup(0)[0], 400 - g.hp(1, 0)); await g.end(); r.push(g.sup(0)[0], g.ps[0].deletedPile, g.e.cardInstances.filter(i => i.name === NE).map(i => i.zone + i.zoneSlot));
    return r;
  },
  // Cloak of Edge am Hero ist eine Ability: Rain of Death löscht sie, Divine Gift of Forgetting mischt sie ins Deck, Compulsory Body Swap tauscht sie mit, Possessed Blade zählt sie, Noble Mummy Guards gibt sie zurück, und Zwei leiht sie bis zum Ende des Gegnerzugs aus (dann zurück an ihren Platz, ohne Platz gelöscht)
  klingenmantel: async () => {
    const r = [], CL = 'Cloak of Edge', wo = (g) => [g.sup(1).flat().filter(Boolean), g.ps[1].deletedPile, g.ps[1].mainDeck.includes(CL), g.sup(0).flat().filter(Boolean)];
    for (const [k, s] of [['Rain of Death', DM], ['Divine Gift of Forgetting', DE], ['Compulsory Body Swap', MA]]) { const g = await game({ hand: [k], heroes: [{ abil: [s] }] }, { heroes: [{ abil: [['Wealth']], sup: [CL, BIRD] }] }, { phase: 3 });
      g.on(/Compulsory/, ['hero-0-1', 'hero-1-0'], { kind: 'target' }); await g.play(0, k, { hero: 0 }); r.push([k, ...wo(g)]); }
    const kl = await game({ gold: 20, hand: ['Possessed Blade of Sinister Vengeance', 'Quick Attack'], heroes: [{ name: 'Zamorin, the Spice Rajah', atk: 40, abil: [['Fighting']], sup: [CL] }] }, {}, { phase: 2 }), gold = kl.ps[0].gold;
    await kl.play(0, 'Possessed Blade of Sinister Vengeance', { hero: 0, slot: 2 }); const preis = gold - kl.ps[0].gold; kl.on(/Quick/, ['hero-1-0'], { kind: 'target' }); await kl.play(0, 'Quick Attack', { hero: 0 }); r.push(['Klinge', preis, 400 - kl.hp(1, 0)]);
    for (const voll of [false, true]) { const g = await game({ heroes: [{ name: 'Zwei, the Lucky Thief', abil: [['Leadership']] }] }, { heroes: [{ sup: [CL, BIRD, BIRD] }] }, { phase: 2 }); const a = await g.heroFx(0, 0), weg = g.sup(1)[0].slice();
      if (voll) { g.ps[1].supportZones[0][0].push(BIRD); g.e._trackCard(BIRD, 1, 'support', 0, 0); } await g.end(); await g.end(); r.push(['Zwei', a, weg, g.sup(1)[0], g.ps[1].deletedPile, g.ps[0].abilityZones[0][0]]); }
    const m = await game({ hand: ['Wealth'], heroes: [{ sup: [CL] }] }, { heroes: [{ abil: [SM, DE], sur: 'Noble Mummy Guards' }] }, { phase: 2 }); await m.play(0, 'Wealth', { hero: 0 }); r.push(['Mummy', zahl(m, /Noble/), m.ps[0].hand.includes(CL), m.sup(0)[0], m.ps[0].abilityZones[0][0]]);
    return r;
  },
  // Verschwindet die Zone einer besiegten Creature mit Flying Island in the Sky, gibt es kein „same Support Zone" mehr: Pawn Chain und Undurdle werden nicht angeboten (nichts geht verloren), Rewrite History nennt sie später nicht
  inselWeg: async () => {
    const r = [], E = 'Pocket Catapult';
    for (const [k, hand, deck, x, dis, ins] of [['Pawn Chain', ['Pawn Chain'], ['Pawn of Kings [W]'], BIRD, [], true], ['Pawn Chain', ['Pawn Chain'], ['Pawn of Kings [W]'], BIRD, [], false], ['Undurdle', [], [], 'Undurdle', [BIRD], true], ['Rewrite History', ['Rewrite History'], [], BIRD, [], false]]) {
      const g = await game({ gold: 50, hand: ['Flying Island in the Sky', x, ...hand], deck: [...deck, 'Heal'], discard: dis, heroes: [{ abil: [SM, SU, k === 'Rewrite History' ? MA : DE], sup: ['', E, ''] }, null, null] }, { hand: ['Sun Beam', 'Fireball'], heroes: [{ abil: [DM] }] }, { phase: 2 });
      await g.play(0, 'Flying Island in the Sky', { hero: 0, slot: 0 }); await g.phase(3); await g.play(0, x, { hero: 0, slot: 3 }); await g.end(); await g.phase(3); g.on(/^Sun Beam/, [ins ? 'equip-0-0-0' : 'equip-0-0-3'], { kind: 'target' }); await g.play(1, 'Sun Beam', { hero: 0 });
      const p = zahl(g, new RegExp('^' + k)); let spaeter; if (k === 'Rewrite History') { await g.run(g.e.actionDestroyCard({ name: 'x', owner: 1 }, g.inst(0, 0, 0))); await g.end(); await g.phase(3); spaeter = await g.play(0, k, { hero: 0 }); }
      r.push([k, ins, p, spaeter, g.ps[0].hand.includes(k), g.sup(0)[0], g.ps[0].discardPile]); }
    return r;
  },
  // Ebenso: ist nur Tri Fectas Zone frei, sind Chilly Wizard, Mischief Invasion und Arrival nicht spielbar, Cloudy Slime fragt nicht, Disease Fairy Leprochaun legt dort keinen Token und Paraseed Greenhouse nennt sie nicht
  triRest: async () => {
    const r = [], TF = 'Tri Fecta, the Puppet Master', E = 'Pocket Catapult', V = [E, E, E], PU = ['', 'Creative Puppet Brammi', 'Preserving Puppet Vinny'], CO = 'Analyzer from the Cosmic Depths', W = 'Mischief Militia - Chilly Wizard';
    for (const [k, eigen, extra] of [[W, false, []], ['Arrival from the Cosmic Depths', false, []], ['Mischief Invasion', true, ['Mischief Militia - Bear Rider']], ['Cloudy Slime', true, [BIRD]]]) { const slime = k === 'Cloudy Slime';
      const g = await game({ gold: 50, hand: [k, ...extra], deck: [CO, 'Gatherer from the Cosmic Depths'], heroes: eigen ? [{ name: TF, sup: PU, abil: [SM] }, { abil: [SM], sup: slime ? ['', E, E] : V }, { sup: V }] : [{ abil: [SM, DE], sup: k === W ? V : [] }, { sup: V }, { sup: V }] }, { heroes: eigen ? [{ sup: [BIRD], st: { frozen: { duration: 2 } } }] : [{ name: TF, sup: PU }, { sup: V }, { sup: V }] }, { phase: 3 });
      g.on(/Cloudy Slime/, 'yes', { kind: 'confirm' }); const a = await g.play(0, k, { hero: slime ? 1 : 0, slot: 0 }); r.push([k, a, g.ps[0].hand.length, zahl(g, /Cloudy|Arrival|Invasion|Wizard/), g.log(/placement_reverted|summon_blocked/).length]); }
    const g = await game({ heroes: [{ name: TF, sup: PU }, { sup: ['Disease Fairy Leprochaun', E, E] }, { sup: ['', E, E] }] }, {}, { phase: 2, active: 1 }); await g.end(); r.push(['Leprochaun', g.sup(0)[0], g.sup(0)[2], g.log(/placement_reverted|summon_blocked/).length]);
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
