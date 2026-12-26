'use strict';
// Hilfsprozess zu `abschluss-ma.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Staff of Illusions, gratis über Swagdri oder Sky Archeologist gespielt: die Zonenwahl geht an den Spieler (sie ging an niemanden, die Partie stand)
  stabZone: async () => {
    const r = [];
    for (const wer of ['Swagdri, Forger of Coolness', 'Sky Archeologist']) {
      const A = { gold: 60, hand: [BIRD], deck: ['Staff of Illusions'], heroes: [{ sup: [wer] }] };
      const g = wer[1] === 'w' ? await mitStapel(['Staff of Illusions'], A, {}, { phase: 2 }) : await game(A, {}, { phase: 2 });
      await g.settle(); g.on(/Staff of Illusions \|/, (ep) => { r.push([ep.ownerIdx, g.state[0].effectPrompt?.type]); return { heroIdx: 0, slotIdx: 1, owner: 0 }; }, { kind: 'zonePick' });
      await g.creature(0, 0, 0); r.push(g.sup(0)[0]);
    }
    return r;
  },
  // Eine Frage ohne gültigen Empfänger geht an den Spieler der wirkenden Karte, sonst gilt sie als abgebrochen — sie hält die Partie nie an
  frageOhneEmpfaenger: async () => {
    const r = [], F = { type: 'confirm', title: 'Test', message: 'x', cancellable: true }, Z = [{ id: 'hero-1-0', type: 'hero', owner: 1, heroIdx: 0, cardName: 'x' }];
    for (const quelle of [null, { cardName: 'Beer', owner: 1, cardType: 'Artifact', heroIdx: -1 }]) for (const art of ['generic', 'ziel']) {
      const g = await game({}, {}, { phase: 2 }); let wer = null; g.on(/Test/, (ep) => { wer = ep.ownerIdx; return art === 'ziel' ? ['hero-1-0'] : { confirmed: true }; }); g.e._currentEffectSource = quelle;
      const a = await g.run(art === 'ziel' ? g.e.promptEffectTarget(undefined, Z, { title: 'Test' }) : g.e.promptGeneric(undefined, F), 400); r.push([!!g.hang, wer, a ?? null]);
    }
    errs.length = 0; return r;
  },
  // Swagdri und Sky Archeologist spielen Book of Doom, Dark Gear und Staff of Illusions auch mit 0 Gold (gratis)
  gratisPreis: async () => {
    const r = [];
    for (const k of ['Book of Doom', 'Dark Gear', 'Staff of Illusions']) {
      const g = await mitStapel([k], { gold: 0, hand: ['Cute Bird'], heroes: [{ sup: ['Swagdri, Forger of Coolness'] }] }, { heroes: [{ sup: ['Cute Bird'] }] }, { phase: 2 }); g.ps[0].gold = 0; await g.settle();
      const an = (g.state[0].activatableCreatures || []).some(a => a.heroIdx === 0 && a.zoneSlot === 0 && a.canActivate !== false && !a.exhausted); r.push([k, an, await g.creature(0, 0, 0) !== false, g.ps[0].gold]);
      const s = await game({ gold: 0, hand: ['Cute Bird'], deck: [k], heroes: [{ sup: ['Sky Archeologist'] }] }, { heroes: [{ sup: ['Cute Bird'] }] }, { phase: 2 }); s.ps[0].gold = 0; await s.settle(); await s.creature(0, 0, 0); r.push(zahl(s, /is an Artifact! Play it/));
    }
    return r;
  },
  // Ida trifft auch mit Destruction-Reactions und -Surprises nur 1 Ziel: Corpse Explosion, Aquatic Arrows, Mountain Tear River, Point-Blank Annihilation
  idaReaktionen: async () => {
    const IDA = 'Ida, the Adept of Destruction', r = [];
    let g = await game({ hand: ['Attack'], heroes: [{ abil: [KF], sup: [BIRD] }] }, { hand: ['Corpse Explosion'], heroes: [{ name: IDA, abil: [DM] }, { hp: 10 }] }, { phase: 3 });
    g.on(null, 'hero-1-1', { p: 0, kind: 'target' }); await g.play(0, 'Attack', { hero: 0 }); r.push([0, 1, 2].filter(i => g.hp(0, i) < 400).length + (g.hp(0, 0, 0) ? 0 : 1));
    g = await game({ hand: [BIRD], heroes: [{ abil: [SM], sup: ['Cannon Tower', 'Cannon Tower'] }] }, { heroes: [{ name: IDA, abil: [DM], sur: 'Aquatic Arrows' }] }, { phase: 3 });
    await g.play(0, BIRD, { hero: 0, slot: 2 }); r.push([0, 1, 2].filter(i => (g.hp(0, 0, i) ?? 0) < (i < 2 ? 300 : 100)).length);
    g = await game({ hand: ['Attack'], heroes: [{ abil: [KF] }] }, { heroes: [{ name: IDA, abil: [DM], sur: 'Mountain Tear River' }] }, { phase: 3 });
    g.on(null, 'hero-1-0', { p: 0, kind: 'target' }); g.on(/additional targets/, ['hero-0-1', 'hero-0-2'], { p: 1 }); await g.play(0, 'Attack', { hero: 0 }); r.push(g.ps[0].heroes.filter(h => h.statuses.burned).length);
    g = await game({ heroes: [{ sup: ['Mut-Ant Amber Fossil', BIRD, BIRD] }, { name: 'Formikael, the Mut-Ant King', hp: 100, maxHp: 100 }] }, { hand: ['Point-Blank Annihilation'], heroes: [{ name: IDA, abil: [DM], hp: 5 }] }, { phase: 2 });
    g.on(null, ['hero-1-0', 'hero-1-1'], { p: 0, kind: 'target' }); await g.creature(0, 0, 0); r.push(3 - g.sup(0)[0].filter(Boolean).length);
    return r;
  },
  // Corpse Explosion auf die eigene Seite (ein gegnerisches Ziel fiel): der Spieler der Karte ist die Quelle des Schadens
  explosionEigen: async () => {
    const r = [];
    for (const held of ['Zamorin, the Spice Rajah', 'Ida, the Adept of Destruction']) { const g = await game({ hand: ['Attack', 'Corpse Explosion'], heroes: [{ name: held, abil: [KF, DM] }] }, { heroes: [{ hp: 10 }] }, { phase: 3 });
      g.on(/Attack \|/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Attack', { hero: 0 }); r.push([g.ps[0].heroes.map(h => h.maxHp - h.hp), g.ps[1].heroes.slice(1).map(h => h.maxHp - h.hp), g.find(/Corpse Explosion \|/).filter(p => p.kind === 'target').map(p => p.pi)]); }
    return r;
  },
  // Kappa Sword Slash gegen einen Hero gilt als EIN Attack: Don Quisto fragt und zahlt einmal, Great Detective Doq rät einmal
  kappaEinmal: async () => {
    const r = [], KA = ['Rebelliokai Camouflaged Kappa', 'Rebelliokai Courtly Kirin', 'Rebelliokai Terror Tengu'];
    for (const [held, re] of [['Don Quisto, the Gold Seeker', /Quisto.*Spend/], ['Great Detective Doq', /Declare the picked/]]) { const g = await game({ hand: ['Kappa Sword Slash'], discard: KA, gold: 60, heroes: [{ name: held, abil: [KF] }] }, { hand: [BIRD], heroes: [{ hp: 900, maxHp: 900 }] }, { phase: 3 });
      const a = g.ps[0].gold; await g.play(0, 'Kappa Sword Slash', { hero: 0 }); r.push([zahl(g, re), a - g.ps[0].gold, 900 - g.hp(1, 0)]); }
    return r;
  },
  // Arthor, Inheritor of the Barbarian Sword: jeder Einsatz seines Effekts gegen einen Hero meldet eine neue Attack (Glass Sword, gewonnener Don Quisto … hörten nur die erste)
  arthorJedenZug: async () => {
    const g = await game({ heroes: [{ name: 'Arthor, Inheritor of the Barbarian Sword', hp: 600, maxHp: 600 }] }, { heroes: [{ hp: 900, maxHp: 900 }] }, { phase: 2 }); let n = 0;
    const lauf = g.e.runHooks.bind(g.e); g.e.runHooks = (h, c) => { if (h === 'onAttackDeclare') n++; return lauf(h, c); };
    const r = []; for (let i = 0; i < 2; i++) { g.on(null, 'hero-1-0', { p: 0, kind: 'target', always: true }); await g.heroFx(0, 0); r.push(n); await g.end(); await g.end(); }
    return r;
  },
  // Grisgar darf auch nach Kidnapping, Exorcism, Dangerous Knowledge, Audience with a hostile King, Overheat und Aligning Goals ein zweites Ziel treffen — ein anderes als das erste; Disarm trifft kein Ziel (Entscheidung 143)
  grisgarZweit: async () => {
    const r = [], S = (x) => [{ sup: x }, { sup: x }];
    for (const [k, h] of [['Kidnapping', S([BIRD])], ['Exorcism', S(['Stoneskin'])], ['Dangerous Knowledge', ['Gabby, the Boarding Broad', 'Null, the Mage Slayer']], ['Audience with a hostile King', ["Taio, Absorber of the Mountain's Heart", 'Sparrow, the Buffoon of the Treasure Cave']],
      ['Disarm', S(['Vampiric Sword'])], ['Overheat', S(['Vampiric Sword'])], ['Aligning Goals', S(['Gigantisaur Chimera'])]]) {
      const g = await game({ hand: [k], gold: 20, heroes: [{ name: 'Grisgar, Emissary of the Demon Lord', abil: [DE, SU, DM] }] }, { heroes: h }, { phase: 3 }); await g.play(0, k, { hero: 0 });
      const wahl = g.prompts.filter(p => p.kind === 'target' && (p.title || '').startsWith(k)).map(p => (p.ans || [])[0]); r.push([k, zahl(g, /Hit a second target/), new Set(wahl).size]);
    }
    return r;
  },
  // Grisgar: ist kein anderes Ziel des Spells mehr da, kommt nach Kidnapping keine Frage; Andras bekommt sie auch nach Midnight Assault
  zweitGrenzen: async () => {
    const r = [];
    let g = await game({ hand: ['Kidnapping'], heroes: [{ name: 'Grisgar, Emissary of the Demon Lord', abil: [DE] }] }, { heroes: [{ sup: [BIRD] }] }, { phase: 3 }); await g.play(0, 'Kidnapping', { hero: 0 }); r.push(zahl(g, /Hit a second target/), g.ps[0].hand.includes(BIRD));
    g = await game({ hand: ['Midnight Assault'], heroes: [{ name: 'Andras, the Human Weapon', abil: [KF, ['Performance']] , sup: [''] }] }, { heroes: [{ sup: [BIRD, BIRD] }] }, { phase: 3 }); g.ps[0].abilityZones[0][1] = ['Fighting']; await g.play(0, 'Midnight Assault', { hero: 0 }); r.push(zahl(g, /Hit a second target/), g.sup(1)[0].filter(Boolean).length);
    return r;
  },
  // Grisgar: hat der Gegner nur noch das getroffene Ziel, darf ein eigenes das zweite sein (Petrifier); sagt der Spell „your opponent controls", bleibt es dabei
  letztesGegnerziel: async () => {
    const r = [];
    for (const k of ['Petrifier', 'Missing People']) { const g = await game({ hand: [k], heroes: [{ name: 'Grisgar, Emissary of the Demon Lord', abil: [DE], sup: ['', BIRD] }, {}] }, { heroes: [{ sup: k[0] === 'M' ? [BIRD] : [] }, null, null] }, { phase: 3 });
      g.on(null, k[0] === 'M' ? 'equip-1-0-0' : 'hero-1-0', { p: 0, kind: 'target' }); await g.play(0, k, { hero: 0 }); const z = g.prompts.filter(p => p.kind === 'target')[1]; r.push([zahl(g, /Hit a second target/), z ? z.ids.filter(i => i.startsWith('hero-0')).length : 0]); }
    return r;
  },
  // The White Eye und Invisibility erkennen auch Ziele, die ein Spell ohne Schaden trifft (Kidnapping, Refreshing Night)
  zielOhneSchaden: async () => {
    const r = [];
    for (const k of ['Kidnapping', 'Refreshing Night']) for (const a of ['The White Eye', 'Invisibility']) { const g = await game({ hand: [k], heroes: [{ abil: [DE, SU], sup: [a] }, {}] }, { hand: ['Beer'], heroes: [{ hp: 100, maxHp: 400, sup: [BIRD] }] }, { phase: 3 });
      await g.play(0, k, { hero: 0 }); r.push([k, a, a[0] === 'T' ? zahl(g, /Force .* to discard/) : g.sup(0)[0][0] === a]); }
    return r;
  },
  // Nieht zieht nicht für eine Creature auf der Gegnerseite, die er selbst führt (Little Lyta); Capture zieht für die Attack, nicht noch einmal für die Bonus-Attack auf die übernommene Creature
  niehtFuehrt: async () => {
    const r = [];
    const g = await game({ hand: ['Attack'], heroes: [{ name: 'Nieht, the Blitz Blade', abil: [KF] }, 'Little Lyta, the Amazon Princess'] }, { heroes: [{ sup: ['Cannon Tower'] }] }, { phase: 2, mut: (g) => g.rules.push({ t: /[Tt]ake control/, a: ['equip-1-0-0'], p: 0 }) });
    await g.phase(3); r.push(g.inst(1, 0, 0).controller); const n = g.ps[0].mainDeck.length; g.on(/Nieht/, 'no'); g.on(null, 'equip-1-0-0', { p: 0, kind: 'target' }); await g.play(0, 'Attack', { hero: 0 }); r.push(n - g.ps[0].mainDeck.length);
    const e = await game({ hand: ['Capture', 'Attack'], heroes: [{ name: 'Nieht, the Blitz Blade', abil: [KF] }] }, { heroes: [{ sup: ['Cannon Tower'] }] }, { phase: 3 }); const q = e.ps[0].mainDeck.length; await e.play(0, 'Capture', { hero: 0 }); r.push(q - e.ps[0].mainDeck.length);
    return r;
  },
  // Codumbus: eine Artifact Creature trifft die Ansage „Attack/Spell/Creature" wie auch „Artifact"
  codumbusRobird: async () => {
    const r = [];
    for (const a of ['action', 'artifact', 'potion']) { const g = await game({ deck: ['Robird', BIRD, BIRD, BIRD, BIRD, BIRD], heroes: ['Codumbus, the Clueless Voyager'] }, {}, { phase: 2 }); g.on(/Declare/, a); await g.run(g.e.actionDrawCards(0, 1, { source: 'x' })); await g.settle(); r.push(g.ps[0].hand.includes('Robird')); }
    return r;
  },
  // Aktuelle Stufe von Attacks: Sorin darf Kappa Sword Slash mit Stufe 3, Invader wirft sie mit ihrer Handstufe ab, Accidental Dodge wehrt sie nach ihr ab
  attackStufe: async () => {
    const r = [], KA = ['Rebelliokai Camouflaged Kappa', 'Rebelliokai Courtly Kirin', 'Rebelliokai Terror Tengu'];
    for (const n of [1, 2]) { const g = await game({ hand: ['Kappa Sword Slash'], discard: KA.slice(0, n), heroes: ['Sorin, the Warden of Blood Rock'] }, { heroes: [{ st: { bleeding: { appliedBy: 1 } } }] }, { phase: 3 }); r.push(await g.play(0, 'Kappa Sword Slash', { hero: 0 }) !== false); }
    const i = await game({ hand: ['Kappa Sword Slash'], discard: KA, heroes: [{ sup: ['Invader from the Cosmic Depths'] }] }, { heroes: [{ hp: 900, maxHp: 900 }] }, { phase: 2 }); i.on(null, 'hero-1-0', { p: 0, kind: 'target' }); await i.creature(0, 0, 0); r.push(900 - i.hp(1, 0));
    const d = await game({ hand: ['Kappa Sword Slash'], discard: KA, heroes: [{ abil: [KF] }] }, { hand: ['Accidental Dodge'], heroes: [{ abil: [x3('Luck'), KF] }] }, { phase: 3 }); d.on(null, 'hero-1-0', { p: 0, kind: 'target' }); await d.play(0, 'Kappa Sword Slash', { hero: 0 }); r.push(zahl(d, /Accidental Dodge/) > 0, 400 - d.hp(1, 0));
    return r;
  },
  // Stellan und Charm of Balance: wählt der Gegner den Hero und nimmt ihm Abilities (Memory Wipe, Compulsory Body Swap), ist er „affected" — Rain of Death und Divine Gift of Forgetting wählen keinen Hero
  heldBetroffen: async () => {
    const r = [];
    for (const k of ['Memory Wipe', 'Rain of Death', 'Divine Gift of Forgetting', 'Compulsory Body Swap']) { const g = await game({ hand: [k], heroes: [{ abil: [DE, DM, MA], sup: ['Charm of Balance'] }] }, { hand: [BIRD], heroes: [{ name: 'Stellan, the Calm Cat', abil: [['Wealth']], sup: ['Charm of Balance'] }, { abil: [['Luck']] }] }, { phase: 3 });
      g.on(null, (pt) => k[0] === 'C' ? ['hero-1-0', 'hero-1-1'] : ['hero-1-0'], { kind: 'target', p: 0 }); await g.play(0, k, { hero: 0 }); r.push([k, zahl(g, /Stellan.*to summon/), g.inst(1, 0, 0)?.counters.balance || 0, g.inst(0, 0, 0)?.counters.balance || 0]); }
    return r;
  },
  // Big Gwen Guard (Level 0): in der Action Phase darf auch ein Hero ohne Summoning Magic sie normal beschwören statt eine aufgedeckte Karte abzuwerfen
  gwenNormal: async () => {
    const r = [];
    for (const a of ['no', 'yes']) { const g = await game({ hand: ['Big Gwen Guard', 'Rusting Crystal'], heroes: [{}] }, {}, { phase: 3 }); g.on(/Gwen/, a, { kind: 'confirm' }); await g.play(0, 'Big Gwen Guard', { hero: 0, slot: 0 }); r.push([g.sup(0)[0][0], g.ps[0].hand.includes('Rusting Crystal'), g.gs.currentPhase]); }
    return r;
  },
  // „Treated as having been sacrificed" (Chaorc Rider Warg): eine Creature, die im selben Schlag fällt, löst nicht mehr aus — egal, auf welchem Platz sie lag; eine überlebende schon
  opferImSchlag: async () => {
    const r = [];
    for (const n of ['Chaorc Ruin Mourner', 'Chaorc Corpse Cannibal', 'Chaorc Friendly Fireballer', 'Ferocious Jaguar Warrior']) for (const s of [['Cute Dog', n], [n, 'Cute Dog'], ['Cute Dog', n, 1]]) {
      const g = await game({ hand: ['Chaorc Rider Warg'], deck: ['Fireball', 'Beer'], heroes: [{ sup: s.slice(0, 2) }, { abil: [SM] }] }, { hand: ['Boiling Oil'], heroes: [{ abil: [DM] }] }, { active: 1, phase: 3 });
      for (const i of [0, 1]) if (g.inst(0, 0, i)) g.inst(0, 0, i).counters.currentHp = g.inst(0, 0, i).counters.maxHp = s[2] && s[i] === n ? 500 : 10; await g.play(1, 'Boiling Oil', { hero: 0 }); r.push(g.prompts.filter(p => (p.title || '') === n).length > 0);
    }
    for (const s of [['Cute Dog', 'Sacred Cattle'], ['Sacred Cattle', 'Cute Dog']]) { const g = await game({ hand: ['Chaorc Rider Warg'], heroes: [{ sup: s }, { abil: [SM] }] }, { hand: ['Boiling Oil'], heroes: [{ abil: [DM] }] }, { active: 1, phase: 3 });   // ihr eigenes „when this Creature is sacrificed" bleibt
      for (const i of [0, 1]) g.inst(0, 0, i).counters.currentHp = g.inst(0, 0, i).counters.maxHp = 10; g.on(/Rider Warg/, 'yes', { always: true }); await g.play(1, 'Boiling Oil', { hero: 0 }); r.push(g.find(/Sacred Cattle/).filter(p => p.pi === 0).length); }
    return r;
  },
  // Arrow Slit ist ein „Arrow" Artifact: Archer schießt auch für sie und nimmt sie als Abwurf (Magic Topaz weiter nicht)
  archerSlit: async () => {
    const r = [];
    const g = await game({ hand: ['Quick Attack', 'Flame Arrow', 'Arrow Slit'], gold: 60, heroes: [{ abil: [KF], sup: ['Archer'] }] }, { heroes: [{ hp: 900, maxHp: 900 }] }, { phase: 3 }); g.on(null, 'hero-1-0', { p: 0, kind: 'target', always: true }); await g.play(0, 'Quick Attack', { hero: 0 }); r.push(g.prompts.filter(p => p.kind === 'target' && p.title === 'Archer').length);
    for (const k of ['Arrow Slit', 'Magic Topaz']) { const h = await game({ hand: ['Archer', k], heroes: [{ abil: [SM] }] }, {}, { phase: 2 }); r.push(await h.play(0, 'Archer', { hero: 0, slot: 0 }) !== false); }
    return r;
  },
  // Gatherer from the Cosmic Depths verschiebt keine Change Counter von sich auf sich selbst: als einzige Quelle und einziges Ziel ist sie dafür nicht aktivierbar
  gathererSelbst: async () => {
    const r = [], G = 'Gatherer from the Cosmic Depths';
    for (const mit of [0, 1]) { const g = await game({ heroes: [{ sup: [G, mit ? 'Analyzer from the Cosmic Depths' : ''] }] }, {}, { phase: 2 }); g.inst(0, 0, 0).counters.changeCounter = 5; g.gs.hoptUsed = { [`gatherer-draw:${g.inst(0, 0, 0).id}`]: g.gs.turn }; await g.settle();
      const a = (g.state[0].activatableCreatures || []).some(x => x.heroIdx === 0 && x.zoneSlot === 0 && x.canActivate !== false && !x.exhausted); const ok = await g.creature(0, 0, 0) !== false; r.push([a, ok, g.find(/ONTO which/).map(p => p.ids)]); }
    return r;
  },
  // Dive Bomblebee kann auch offen vor dem Gegner liegende Karten (Divine Gift of Nature) und die oberste Karte seines Coolness Stacks unter das Deck legen
  diveOffen: async () => {
    const r = [];
    for (const was of ['perm-', 'coolness-']) { const g = await game({ hand: ['Quick Attack'], heroes: [{ abil: [KF], sup: ['Dive Bomblebee'] }] }, { hand: ['Divine Gift of Nature'], area: WOW, heroes: [{ sup: [BIRD] }, { abil: [['Summoning Magic'], ['Magic Arts'], ['Decay Magic']] }] }, { active: 1, phase: 3 });
      await g.play(1, 'Divine Gift of Nature', { hero: 1 }); g.ps[1].coolnessStack.push('Beer'); g.e._trackCard('Beer', 1, 'coolnessStack'); g.c0++; await g.end(); await g.phase(3); g.inst(1, 0, 0).counters.currentHp = 10;
      g.on(/Quick Attack \|/, ['equip-1-0-0'], { kind: 'target' }); let z; g.on(/Dive/, (pt) => { z = pt.validTargets.find(t => t.id.startsWith(was)); return [(z || pt.validTargets[0]).id]; }, { kind: 'target' }); await g.play(0, 'Quick Attack', { hero: 0 });
      r.push([z?.cardName || null, (g.ps[1].permanents || []).length, g.ps[1].coolnessStack.length, g.ps[1].mainDeck.at(-1)]); }
    return r;
  },
  // „With different names": Queen of Kings [B] und [W] sind ein Name — Cute Dog, Magic Lamp, Reunion und Tamed Hell Fox nehmen nicht beide, Priest of Luna zählt sie als einen
  gleicheKoenigin: async () => {
    const r = [], Q = ['Queen of Kings [B]', 'Queen of Kings [W]'], beide = (l) => Q.filter(q => l.includes(q)).length;
    let g = await game({ hand: ['Beer', 'Beer'], deck: ['Heat Wave', ...Q], heroes: [{ sup: ['Cute Dog'] }] }, {}, { phase: 2 }); g.on(/Cute Dog \| Choose 2/, Q, { kind: 'cardGalleryMulti' }); await g.creature(0, 0, 0); r.push(beide(g.ps[0].hand));
    g = await game({ potions: ['Beer'], hand: ['Reunion'], heroes: [{ abil: [SM, MA, SU] }], discard: [...['Pawn of Kings [B]', 'Pawn of Kings [W]'], BIRD] }, {}, { phase: 3 }); g.on(/Reunion \|/, ['Pawn of Kings [B]', 'Pawn of Kings [W]'], { kind: 'cardGalleryMulti' }); await g.play(0, 'Reunion', { hero: 0 }); r.push(g.sup(0).flat().filter(n => n.startsWith('Pawn')).length);
    const pr = require('../cards/effects/_priest-shared.js'); g = await game({ discard: [...Q, BIRD, 'Archer', 'Cute Dog'], hand: ['Priest of Luna'], heroes: [{ abil: [SM] }] }, {}, { phase: 2 }); r.push(await g.play(0, 'Priest of Luna', { hero: 0, slot: 0 }) !== false);
    g = await game({ hand: ['Magic Lamp'], rawDeck: [...Q, 'Beer'], heroes: [{}] }, {}, { phase: 2, start: false }); r.push(!!require('../cards/effects/magic-lamp.js').canActivate(g.gs, 0, g.e));
    g = await game({ hand: ['Pawn of Kings [B]', 'Pawn of Kings [W]'], heroes: ['Stellan, the Calm Cat'] }, {}, { phase: 2 }); g.on(/Stellan/, ['Pawn of Kings [B]', 'Pawn of Kings [W]'], { kind: 'cardGalleryMulti' }); await g.run(g.e.actionDealDamage({ name: 'x', owner: 1, controller: 1 }, g.ps[0].heroes[0], 10, 'other')); await g.run(g.e._flushDeferredReactionSummons?.() ?? Promise.resolve()); await g.settle(); r.push(g.sup(0)[0].filter(Boolean).length);
    return r;
  },
  // Sparky Slime: „until your next turn" gilt auch an einem dauerhaft übernommenen Hero der Gegenspalte (er wurde schon am Ende des laufenden Zuges frei)
  sparkyUebernommen: async () => {
    const r = [];
    for (const nimm of [0, 1]) { const g = await game({ hand: ['Sparky Slime'], heroes: [{ abil: [SM] }] }, { heroes: [{}] }, { phase: 2 }); if (nimm) await klau(g, 0, 1, 0); await g.phase(3); g.on(null, 'hero-1-0', { kind: 'target' });
      await g.play(0, 'Sparky Slime', { hero: 0, slot: 0 }); const n = () => !!g.ps[1].heroes[0].statuses.negated, z = [n()]; while (g.gs.activePlayer === 0) await g.phase(5); z.push(n()); await g.end(); z.push(n()); r.push(z); }
    return r;
  },
  // Ebenso Tamed Hell Fox, Tanuki Escape, Inventing 3 (auch gegenüber der abgeworfenen/zurückgemischten Karte) und Shiny Slime
  gleicherNameWeitere: async () => {
    const r = [], P = ['Pawn of Kings [B]', 'Pawn of Kings [W]'];
    let g = await game({ rawDeck: [...P, 'Beer'], heroes: [{}] }, {}, { phase: 2, start: false }); g.on(/Search your deck for a card/, P[0]); let zweite; g.on(/second card/, (ep) => { zweite = ep.cards.map(c => c.name); return { cancelled: true }; });
    await g.run(g.e.summonCreatureWithHooks('Tamed Hell Fox', 0, 0, 0, { source: 'x', isPlacement: true })); await g.settle(); r.push(zweite);
    g = await game({ hand: ['Tanuki Escape', P[0], 'Beer'], discard: ['Rebelliokai Timid Tanuki', 'Rebelliokai Courtly Kirin', 'Rebelliokai Terror Tengu', 'Rebelliokai Kind Kitsune'], deck: [P[1], 'Queen of Kings [B]', 'Queen of Kings [W]'], heroes: [{ abil: [MA, DE, SU] }] }, {}, { phase: 3 });
    g.on(/Tanuki Escape/, [P[0], 'Beer'], { kind: 'handPick' }); let ang; g.on(/Tanuki Escape \| Choose up to/, (ep) => { ang = ep.cards.map(c => c.name).filter(n => /Kings/.test(n)); return { selectedCards: ang }; }, { kind: 'cardGalleryMulti' }); await g.play(0, 'Tanuki Escape', { hero: 0 }); r.push(ang, g.find(/Tanuki/).map(p => p.kind), [...g.ps[0].hand, ...g.ps[0].discardPile].filter(n => /Queen/.test(n)).length);
    g = await game({ hand: [P[0], 'Beer'], deck: [P[1], 'Wheels'], heroes: [{ abil: [x3('Inventing')] }] }, {}, { phase: 2 }); g.on(/Inventing/, P[0], { kind: 'forceDiscardCancellable' }); g.on(/Inventing/, P[0], { kind: 'forceDiscard' }); let inv; g.on(/Inventing/, (ep) => { inv = ep.cards.map(c => c.name).filter(n => n !== 'Quick Attack'); return { cardName: 'Wheels', source: 'deck' }; }, { kind: 'cardGallery' });
    await g.freeAbility(0, 0, 0); r.push(inv, g.prompts.map(p => p.kind));
    g = await game({ hand: ['Shiny Slime'], heroes: [{ abil: [SM], sup: P }] }, {}, { phase: 3 }); const n = g.ps[0].mainDeck.length; await g.play(0, 'Shiny Slime', { hero: 0, slot: 2 }); r.push(n - g.ps[0].mainDeck.length);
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
