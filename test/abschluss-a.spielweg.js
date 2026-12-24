'use strict';
// Hilfsprozess zu `abschluss-a.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Frozen, Stunned, Bound und Negated zählen in den Zügen des Kontrolleurs: ein dauerhaft übernommener Hero setzt seinen nächsten Zug aus wie jeder eigene
  dauer: async () => {
    const r = [];
    for (const was of ['Heavy Hit', 'Iceage', 'Skeleton Death Knight']) for (const nimm of [0, 1]) {
      const Z = 'Zamorin, the Spice Rajah', g = await game({ heroes: [{ name: Z, abil: [KF] }] }, { hand: was[0] === 'S' ? [] : [was], heroes: [{ name: Z, abil: [KF] }, { abil: [KF, DE, MA], sup: ['Skeleton Death Knight'] }] }, { active: 1, phase: was[0] === 'S' ? 2 : 3 });
      if (nimm) await klau(g, 0, 1, 0); const s = nimm ? 1 : 0, st = () => Object.keys(g.ps[s].heroes[0].statuses);
      g.on(/Iceage/, 'no', { kind: 'confirm' }); g.on(/Skeleton Death|Heavy Hit \||Iceage \|/, [`hero-${s}-0`], { kind: 'target' }); if (was[0] === 'S') await g.creature(1, 1, 0); else await g.play(1, was, { hero: 1 });
      const a = st(); await g.end(); await g.phase(3); g.give(0, 'Quick Attack'); const b = await g.play(0, 'Quick Attack', nimm ? fremd(1) : { hero: 0 }); await g.end(); r.push([was, a, b, st()]); }
    return r;
  },
  // Dieselbe Regel für eine Creature auf fremder Brettseite; ein nur bis Zugende geliehener Hero bleibt bis zum Ende des Zugs seines Besitzers gefroren
  dauerCreature: async () => {
    const r = [];
    for (const nimm of [0, 1]) { const Z = 'Zamorin, the Spice Rajah', g = await game({ hand: ['Skeleton Mage'], heroes: [{ name: Z, abil: [SM] }] }, { hand: ['Iceage'], heroes: [{ name: Z, abil: [SM] }, { abil: [DE, MA] }] }, { phase: 2 }); if (nimm) await klau(g, 0, 1, 0); await g.phase(3);
      await g.play(0, 'Skeleton Mage', { slot: 0, ...(nimm ? fremd(1) : { hero: 0 }) }); await g.end(); await g.phase(3); g.on(/Iceage/, 'no', { kind: 'confirm' }); g.on(/Iceage \|/, [`equip-${nimm}-0-0`], { kind: 'target' }); await g.play(1, 'Iceage', { hero: 1 });
      const i = g.inst(nimm, 0, 0), a = !!i.counters.frozen; await g.end(); const b = !!i.counters.frozen; await g.end(); r.push([a, b, !!i.counters.frozen]); }
    const g = await game({}, { heroes: [{ st: { frozen: { duration: 1 } } }] }, { phase: 2 }), h = g.ps[1].heroes[0]; h.charmedBy = 0; await g.end(); const a = !!h.statuses.frozen; await g.end(); r.push([a, h.charmedBy ?? null, !!h.statuses.frozen]);
    return r;
  },
  // Icy Slime friert einen übernommenen Hero bis zum Ende des eigenen nächsten Zugs ein
  icySlime: async () => {
    const r = [];
    for (const nimm of [0, 1]) { const g = await game({ hand: ['Icy Slime'], heroes: [{ name: 'Zamorin, the Spice Rajah', abil: [SM] }, {}] }, { heroes: [{ name: 'Zamorin, the Spice Rajah' }, {}] }, { phase: 3 }); if (nimm) await klau(g, 0, 1, 1); g.on(/Icy Slime \|/, [`hero-${nimm}-1`], { kind: 'target' });
      await g.play(0, 'Icy Slime', { hero: 0 }); const h = g.ps[nimm].heroes[1], l = [!!h.statuses.frozen]; for (let i = 0; i < 3; i++) { await g.end(); l.push(!!h.statuses.frozen); } r.push(l); }
    return r;
  },
  // Future Tech Doomsday Bomb: „your opponent" ist der Gegner dessen, der den ausgerüsteten Hero gerade führt — auch an einem übernommenen Hero oder nach einem Trägerwechsel
  bombe: async () => {
    const r = [], B = 'Future Tech Doomsday Bomb';
    for (const ziel of ['hero-1-1', 'hero-0-1']) { const g = await game({ hand: ['Quick Attack'], discard: [B] }, { heroes: [{ atk: 80, abil: [KF], sup: [B] }] }, { phase: 3 }); await klau(g, 0, 1, 0);
      g.on(/Quick Attack \|/, [ziel], { kind: 'target' }); await g.play(0, 'Quick Attack', fremd(1)); r.push([g.ps.map(p => p.heroes.map(h => 400 - h.hp)), g.ps[1].discardPile.includes(B)]); }
    for (const ziel of ['hero-0-1', 'hero-1-1']) { const g = await game({ discard: [B] }, { hand: ['Quick Attack'], heroes: [{ atk: 80, abil: [KF], sup: [B] }] }, { active: 1, phase: 3 }); g.inst(1, 0, 0).originalOwner = 0;
      g.on(/Quick Attack \|/, [ziel], { kind: 'target' }); await g.play(1, 'Quick Attack', { hero: 0 }); r.push([g.ps.map(p => p.heroes.map(h => 400 - h.hp)), g.ps[0].discardPile.filter(c => c === B).length]); }
    return r;
  },
  // Ausrüstung an einem übernommenen Hero behält ihre Wirkung, wenn am gleichen Platz der eigenen Seite eine andere Karte geht (ATK, Status-Schutz, Zusatzzonen)
  abgang: async () => {
    const r = [];
    for (const E of ['Club of Gobbo', 'Sacred Hammer of the Volcano', 'Phalanx Pike', 'Lunatic Cycle - Gibbous Moon', 'Flying Island in the Sky']) { const g = await game({ gold: 60, hand: [E], heroes: [{ sup: [BIRD] }, {}, { sup: ['Lunatic Cycle - Half Moon'] }] }, { gold: 60, hand: ['Burned Contract'] }, { phase: 2 });
      await klau(g, 0, 1, 0); const h = g.ps[1].heroes[0], a0 = h.atk; await g.play(0, E, { slot: 0, ...fremd(1) }); const z = () => [h.atk - a0, g.ps[1].supportZones[0].length, !!g.inst(1, 0, 0)], a = z(); await g.end();
      g.on(/./, ['equip-0-0-0'], { kind: 'target', p: 1 }); await g.play(1, 'Burned Contract'); await g.run(g.e.addHeroStatus(1, 0, 'frozen', { appliedBy: 1, source: { name: 'Icebolt', owner: 1 } })); r.push([E, a, z(), !!g.inst(0, 0, 0), !!h.statuses.frozen]); }
    return r;
  },
  // Arthor bleibt aufstiegsbereit, wenn neben Legendary Sword und Summoning Circle eine andere Karte eine Support Zone verlässt
  arthor: async () => {
    const g = await game({ gold: 60, hand: ['Summoning Circle'], heroes: [{ name: 'Arthor, the King of Blackport', sup: ['Legendary Sword of a Barbarian King'] }, { sup: [BIRD] }] }, { hand: ['Burned Contract'], gold: 60 }, { phase: 2 }), h = g.ps[0].heroes[0];
    await g.play(0, 'Summoning Circle', { hero: 0, slot: 1 }); const a = !!h.ascensionReady; await g.end(); g.on(/./, ['equip-0-1-0'], { kind: 'target', p: 1 }); await g.play(1, 'Burned Contract'); const b = !!h.ascensionReady;
    await g.run(g.e.actionDestroyCard({ name: 'x', owner: 1 }, g.inst(0, 0, 1), {})); return [a, !!g.inst(0, 1, 0), b, !!h.ascensionReady];
  },
  // Ghoul Guard: es zählt der Spieler der Attack, nicht die Brettseite des Angreifers (übernommener Hero, eigener abgegebener Hero, Backstab)
  ghoul: async () => {
    const r = [], blutet = (g) => g.ps.map(p => p.heroes.filter(h => h.statuses.bleeding).length);
    { const g = await game({ hand: ['Quick Attack'] }, { heroes: [{ sup: ['Ghoul Guard'] }, { abil: [KF], atk: 90 }] }, { phase: 3 }); await klau(g, 0, 1, 1); g.on(/Quick Attack \|/, ['equip-1-0-0'], { kind: 'target' }); await g.play(0, 'Quick Attack', { ...fremd(1), hero: 1 }); r.push(blutet(g)); }
    { const g = await game({ heroes: [{}, { abil: [KF], atk: 90 }] }, { hand: ['Quick Attack'], heroes: [{ sup: ['Ghoul Guard'] }] }, { active: 1, phase: 3 }); await klau(g, 1, 0, 1); g.on(/Quick Attack \|/, ['equip-1-0-0'], { kind: 'target' }); await g.play(1, 'Quick Attack', { ...fremd(0), hero: 1 }); r.push(blutet(g)); }
    { const g = await game({ hand: ['Backstab'] }, { heroes: [{ atk: 80 }, { sup: ['Ghoul Guard'] }] }, { phase: 3 }); g.on(/Backstab/, (ep) => ({ selectedTargets: ['hero-1-0', 'equip-1-1-0'].map(id => ep.targets.find(t => t.id === id)) }), { kind: 'chainTargetPick' }); await g.play(0, 'Backstab', { hero: 0 }); r.push(blutet(g)); }
    return r;
  },
  // Backstab ist die Attack seines Spielers: Jumpscare und Spider Avalanche reagieren; Monia Bot lenkt auch die Attack eines übernommenen Heroes um
  gegnerkarte: async () => {
    const r = [];
    for (const s of ['Spider Avalanche', 'Jumpscare']) { const g = await game({ hand: ['Backstab'] }, { heroes: [{ sur: s, abil: [['Destruction Magic'], ['Decay Magic']] }, { atk: 50 }] }, { phase: 3 }); g.on(/Backstab/, (ep) => ({ selectedTargets: ['hero-1-1', 'hero-1-0'].map(id => ep.targets.find(t => t.id === id)) }), { kind: 'chainTargetPick' });
      await g.play(0, 'Backstab', { hero: 0 }); r.push([s, zahl(g, new RegExp('^' + s)) > 0]); }
    const g = await game({ hand: ['Quick Attack'] }, { heroes: [{ name: 'Monia Bot, the Foretold Rescuer of Coolness' }, { abil: [KF], atk: 50 }, {}] }, { phase: 3, def: 'yes' }); await klau(g, 0, 1, 1); const v = g.hp(1, 0); g.on(/Quick Attack \|/, ['hero-1-2'], { kind: 'target' });
    await g.play(0, 'Quick Attack', { ...fremd(1), hero: 1 }); r.push([v - g.hp(1, 0), g.hp(1, 2)]); return r;
  },
  // Fireshield antwortet auch auf die eigene Creature, die der Gegner gerade geliehen hat — nicht auf eine, die man selbst führt
  feuerschild: async () => {
    const g = await game({ area: 'Tree of Golden Apples' }, { hand: ['Fireshield'], heroes: [{ abil: [['Destruction Magic']], sup: ['Cannon Tower'] }] }, { phase: 2, active: 1 }); g.on(/Golden Apples/, ['equip-1-0-0'], { p: 0 }); await g.end(); g.on(/Cannon/, ['hero-1-0'], { kind: 'target' });
    await g.creature(0, 0, 0, { charmedOwner: 1 }); const a = zahl(g, /Fireshield/) > 0;
    const k = await game({ hand: ['Fireshield'], heroes: [{ abil: [['Destruction Magic']], sup: ['Cannon Tower'] }] }, {}, { phase: 2 }); k.on(/Cannon/, ['hero-0-0'], { kind: 'target' }); await k.creature(0, 0, 0); return [a, g.hp(1, 0) < 400, zahl(k, /Fireshield/), k.hp(0, 0) < 400];
  },
  // Zwei nimmt Abilities von Heroes, die der Gegner führt, und legt sie auf Heroes, die man selbst führt
  zwei: async () => {
    const r = [], Z = 'Zwei, the Lucky Thief';
    for (const f of [0, 1]) { const g = await game({ heroes: [{ name: Z, abil: [['Luck']] }, { abil: [['Magic Arts']] }] }, { heroes: [{ abil: [['Thieving']] }, { abil: [['Fighting']] }] }, { phase: 2 }); if (f) await klau(g, 1, 0, 1); else await klau(g, 0, 1, 0);
      const x = []; g.on(/Zwei/, (pt) => { x.push(pt.validTargets.map(t => t.id)); return [pt.validTargets.at(-1).id]; }, { kind: 'target', always: true }); await g.heroFx(0, 0); r.push([x, g.ps.map(p => p.abilityZones.map(z => z.map(s => s.join('+')).filter(Boolean)))]); }
    return r;
  },
  // Inheritance Ceremony hängt Karten auch zwischen eigenen und übernommenen Heroes um (nicht an Charme Lv3-geschützte Zonen)
  erbe: async () => {
    const r = [], C = 'Inheritance Ceremony', SM1 = [['Support Magic'], ['Summoning Magic']];
    for (const f of [0, 1]) { const T = { abil: SM1, sup: ['Club of Gobbo', 'Energy Aura'] }, g = await game({ hand: [C], heroes: [f ? T : {}, { name: null }, { name: null }] }, { heroes: [f ? {} : T] }, { phase: 3 }); await klau(g, 0, 1, 0);
      const grau = g.state[0].blockedSpells.includes(C), s = f ? 0 : 1, a = g.ps.map(p => p.heroes[0].atk); g.on(/Ceremony \| Move/, [`equip-${s}-0-0`, `equip-${s}-0-1`], { kind: 'target' }); const b = await g.play(0, C, f ? { hero: 0 } : fremd(1));
      r.push([grau, b, g.sup(0)[0], g.sup(1)[0], g.ps.map((p, i) => p.heroes[0].atk - a[i])]); }
    return r;
  },
  // Slippery Pengu und Slippery Ice: „your Heroes" sind die Heroes, die man führt — ein abgegebener Nachbar zählt nicht, übernommene Nachbarn schon
  rutschen: async () => {
    const r = [], I = 'Slippery Ice';
    { const g = await game({ heroes: [{ sup: ['Slippery Pengu'] }, {}, { sup: [BIRD] }] }, {}, { active: 1, phase: 2 }); await klau(g, 1, 0, 1); await g.end(); r.push(g.sup(0)); }
    { const g = await game({ area: I, heroes: [{ sup: [BIRD] }, {}, {}] }, {}, { phase: 2 }); await klau(g, 1, 0, 1); r.push(await g.area(0, 0, I)); }
    { const g = await game({ area: I, hand: [BIRD] }, { heroes: [{ abil: [SM] }, {}, {}] }, { phase: 2 }); await klau(g, 0, 1, 0); await klau(g, 0, 1, 1); await g.phase(3); await g.play(0, BIRD, { slot: 0, ...fremd(1) }); r.push([await g.area(0, 0, I), g.sup(1), g.e.kontrolleurVon(g.inst(1, 1, 0))]); }
    return r;
  },
  // The Second Circle of Hell: die gelöschte Karte wird auch angeboten, wenn nur ein übernommener Hero sie wirken kann, und er wirkt sie
  kreis: async () => {
    const C = 'The Second Circle of Hell', g = await game({ discard: [C], heroes: [{ sup: ['Guardian Beast Hou'] }] }, { heroes: [{ abil: [DM] }] }, { phase: 2, def: 'yes' }); await klau(g, 0, 1, 0);
    g.on(/Hou.*Pick 1/, () => ({ selectedCards: [C] }), { kind: 'cardGalleryMulti' }); await g.creature(0, 0, 0); return [zahl(g, /Second Circle.*was deleted/), g.gs.areaZones[0], g.ps[0].deletedPile];
  },
  // Kann nur ein übernommener Hero eine Karte nutzen, ist sie spielbar statt grau (Capture, Treasure Theft, YOU'RE ALIVE?!, Create Secret Room, Raise the Minions!, Muscle Training, Army of the Cute, Mehrzonen-Creatures)
  nurUebernommener: async () => {
    const r = [], V = { sup: [BIRD, BIRD, BIRD], sur: 'Bluff', abil: [x3('Wisdom'), x3('Charme'), x3('Stealth')] };
    for (const k of ['Capture', 'Treasure Theft', "YOU'RE ALIVE?!", 'Create Secret Room', 'Raise the Minions!', 'Muscle Training', 'Army of the Cute', 'Land Sharks', 'Populated Island Turtle']) {
      const schule = k[0] === 'M' ? MA : KF, g = await game({ hand: [k, 'Cute Bird'], deck: ['Fighting', 'Booby Trap'], discard: ['Skeleton Mage', BIRD], heroes: [V, V, V] }, { heroes: [{ abil: k === 'Land Sharks' || k[0] === 'P' ? [SM] : k[0] === 'A' || k[0] === 'R' || k[0] === 'T' ? [DE, SM, SU] : [schule, MA] }, { sup: [BIRD, 'Excavator Bucket'] }] }, { phase: 2 });
      await klau(g, 0, 1, 0); g.ps[0]._rhVorigerZug = 99; for (const n of ['Skeleton Mage', BIRD]) g.e.merkeBesiegteInAblage?.(0, n); await g.phase(3);
      r.push([k, (g.state[0].heroPlayableCards.charmed[0] || []).includes(k), [...g.state[0].blockedSpells, ...g.state[0].summonBlocked].includes(k), await g.play(0, k, { slot: 0, ...fremd(1) })]); }
    return r;
  },
  // Future Tech Organnon, Hymn of Rebirth und Create Secret Room lesen die Abilities des übernommenen Nutzers, nicht die des eigenen Heroes am gleichen Platz
  nutzerStufe: async () => {
    const r = [];
    for (const [k, S] of [['Future Tech Organnon', x3('Inventing')], ['Hymn of Rebirth', x3('Singing')], ['Create Secret Room', ['Trapping']]]) for (const f of [0, 1]) { const mit = [S, k[0] === 'H' ? ['Magic Arts'] : k[0] === 'F' ? DM : []], ohne = [mit[1]], g = await game({ hand: [k], deck: ['Booby Trap'], discard: ['Future Tech Organnon'], heroes: [{ abil: f ? mit : [] }, { hp: 0, maxHp: 400 }] }, { heroes: [{ abil: f ? ohne : mit }] }, { phase: 3 }); await klau(g, 0, 1, 0);
      r.push([k, f ? 'eigener' : 'Nutzer', (g.state[0].heroPlayableCards.charmed[0] || []).includes(k), await g.play(0, k, fremd(1))]); }
    return r;
  },
  // Idej Projector und Initiation Ritual nehmen auch übernommene Heroes; die Karte gehört weiter ihrem Besitzer
  anUebernommene: async () => {
    const r = [];
    { const g = await game({ hand: ['Idej Projector', 'Idej Projection'], gold: 30 }, { heroes: [{ name: 'Idej Lord Daiyo' }] }, { phase: 2 }); await klau(g, 0, 1, 0); r.push([await g.play(0, 'Idej Projector'), g.sup(1)[0], g.inst(1, 0, 0)?.originalOwner]); }
    { const g = await game({ hand: ['Initiation Ritual'], gold: 30, heroes: [{}, { name: null }, { name: null }] }, { heroes: [{ name: 'Gon, the Frostbringer', hp: 0, maxHp: 400, abil: [KF] }] }, { phase: 2 }); await klau(g, 0, 1, 0); r.push([await g.play(0, 'Initiation Ritual'), g.sup(0)[0], g.ps[1].heroes[0].name, g.ps[1].heroes[0].charmedBy ?? null, g.ps[1].deletedPile, g.inst(0, 0, 0)?.originalOwner]); }
    { const g = await game({ hand: ['Initiation Ritual'], gold: 30, heroes: [{ name: 'Gon, the Frostbringer', hp: 0, maxHp: 400 }, { name: null }, { name: null }] }, {}, { phase: 2 }); await klau(g, 0, 1, 0); r.push([await g.play(0, 'Initiation Ritual'), g.sup(1)[0], g.ps[0].heroes[0].name, g.inst(1, 0, 0)?.originalOwner]); }
    return r;
  },
  // Weitere Karten nach Kontrolle statt Brettseite: Ultimate Destroyer Punch (Stufe), Treasure Hunter's Backpack, Stowaway (Beschwörer), Detection, Cactus Creature, The Weather Orchestra, Cosmic Manipulation
  weitere: async () => {
    const r = [];
    { const g = await game({ hand: ['Ultimate Destroyer Punch'], heroes: [{}, { hp: 0, maxHp: 400 }] }, { heroes: [{ hp: 0, maxHp: 400 }] }, { phase: 2 }), cd = g.e._getCardDB()['Ultimate Destroyer Punch'], st = () => g.e.effectiveCardLevel(cd, 0, { handIdx: 0 }), a = st(); await klau(g, 0, 1, 0); const b = st(); await klau(g, 1, 0, 1); r.push([a, b, st()]); }
    { const V = { sup: [BIRD, BIRD, BIRD] }, g = await game({ hand: ["Treasure Hunter's Backpack"], deck: ['Club of Gobbo'], gold: 60, heroes: [V, V, V] }, {}, { phase: 2 }); await klau(g, 0, 1, 0); r.push([await g.play(0, "Treasure Hunter's Backpack"), g.sup(1)[0]]); }
    { const g = await game({ hand: ['Stowaway'], heroes: [{}, { abil: [DE, SM] }] }, {}, { phase: 3 }), kann = () => g.e.heroMeetsLevelReq(0, 0, g.e._getCardDB()['Stowaway']), a = kann(); await klau(g, 1, 0, 1); r.push([a, kann()]); }
    { const g = await game({ hand: ['Detection'], heroes: [{ abil: [MA, SU] }, {}] }, { hand: ['Pure Advantage Camel'] }, { phase: 3 }); await klau(g, 1, 0, 1); const i = g.put(0, 1, 0, 'Pure Advantage Camel'); g.e.markiereSeitenfremd(i, 1); await g.settle(); r.push([await g.play(0, 'Detection', { hero: 0 }), g.sup(0)[1], g.ps[1].discardPile]); }
    { const g = await game({ heroes: [{ sur: 'Cactus Creature', abil: [SM] }, {}] }, { hand: ['Icebolt'], heroes: [{ sup: [BIRD] }, { abil: [MA, DM, DE] }] }, { active: 1, phase: 3, def: 'yes' }); const i = g.inst(1, 0, 0); g.e.markiereSeitenfremd(i, 0); let z; g.on(/Cactus/, (pt) => { z = pt.validTargets.map(t => t.id); return ['equip-1-0-0']; }, { kind: 'target' });
      g.on(/Icebolt \|/, ['hero-0-1'], { kind: 'target' }); await g.play(1, 'Icebolt', { hero: 1 }); r.push([z, !!i.counters.frozen, !!g.ps[0].heroes[1].statuses.frozen]); }
    { const V = { sup: [BIRD, BIRD, BIRD] }, g = await game({ hand: ['The Weather Orchestra', 'Crocodile Race Boat'], heroes: [{ abil: [SM, x3('Singing')], sup: ['', BIRD, BIRD] }, V, V] }, {}, { phase: 3, def: 'yes' }); await klau(g, 0, 1, 0); await g.play(0, 'The Weather Orchestra', { hero: 0, slot: 0 }); r.push(g.sup(1)[0]); }
    { const g = await game({ hand: ['Cosmic Manipulation'], deck: [BIRD, BIRD, BIRD], heroes: [{ sup: ['Cannon Tower'] }] }, { heroes: [{ name: 'Argos, the Eye of the Cosmos' }] }, { phase: 2 }); await klau(g, 0, 1, 0); await g.run(require('../cards/effects/cosmic-manipulation.js').postSummonReactionResolve(g.e, 0, g.inst(0, 0, 0), {})); r.push(g.ps[1].heroes[0]._changeCounters); }
    return r;
  },
  // Heart-Shaped Bow, Grave Worm und Mana Beacon prüfen den übernommenen Hero selbst, nicht den eigenen Hero am gleichen Platz
  bogenUndWurm: async () => {
    const r = [], B = 'Heart-Shaped Bow, the Final Proof of Cuteness';
    { const g = await game({ hand: ['Quick Attack', 'Love Shot'], heroes: [{ hp: 0, maxHp: 400 }] }, { heroes: [{ abil: [KF], atk: 50, sup: [B] }] }, { phase: 3 }); await klau(g, 0, 1, 0); g.on(/Quick Attack \|/, ['hero-1-1'], { kind: 'target' }); await g.play(0, 'Quick Attack', fremd(1)); r.push(zahl(g, /Love Shot with/)); }
    { const g = await game({ discard: ['Grave Worm'], heroes: [{ hp: 0, maxHp: 400 }] }, { heroes: [{ abil: [SM] }] }, { phase: 2, def: 'yes' }); await klau(g, 0, 1, 0); const i = g.put(1, 0, 0, BIRD); g.e.markiereSeitenfremd(i, 0); await g.run(g.e.actionDestroyCard({ name: 'x', owner: 1 }, i, {})); await g.settle(); r.push([zahl(g, /Grave Worm/), g.sup(1)[0][0]]); }
    { const g = await game({ hand: ['Mana Beacon', BIRD, 'Rain of Death'], heroes: [{}, { sup: ['Pollution Token'] }] }, { heroes: [{ abil: [DE, MA, DM] }] }, { phase: 3, def: 'yes' }); await klau(g, 0, 1, 0); g.on(/Beacon/, [BIRD], { kind: 'handPick' }); await g.play(0, 'Mana Beacon', fremd(1)); r.push(g.find(/Beacon/).map(p => p.ep?.eligibleCards || p.kind)); }
    return r;
  },
  // Liberation und Memory Blast holen die eigene Creature in eine Zone eines Heroes zurück, den man führt — auch eines übernommenen, nie eines abgegebenen
  heimholen: async () => {
    const r = [], V = { sup: [BIRD, BIRD, BIRD] };
    for (const k of ['Liberation', 'Memory Blast']) for (const f of [0, 1]) { const A = { abil: k[0] === 'L' ? [MA, SU, SM] : [DM, MA, DE] }, g = await game({ hand: [k], heroes: [{ ...V, ...A }, f ? {} : V, V] }, { heroes: [{}, { sup: ['Cannon Tower'] }] }, { phase: 3, def: 'yes' }), i = g.inst(1, 1, 0); i.originalOwner = 0;
      if (f) await klau(g, 1, 0, 1); else await klau(g, 0, 1, 0); g.on(/Memory Blast \|/, ['equip-1-1-0'], { kind: 'target' }); const a = await g.play(0, k, { hero: 0 }); r.push([k, f, a, g.e.physicalSide(i), i.heroIdx, g.e.kontrolleurVon(i)]); }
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
