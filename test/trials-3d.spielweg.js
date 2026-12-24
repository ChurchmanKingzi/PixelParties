'use strict';
// Hilfsprozess zu `trials-3d.test.js` (kein eigener Test): mittlere Fehler aus „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Bifab und String of Fine vom Coolness Stack sind gespielte Spells: nicht ohne handlungsfähigen Hero und nicht nach einem Trial; Silence darf sie negieren und danach geht auch das zweite nicht mehr
  stackSpells: async () => {
    const BIF = 'Bifab, Bridge to Coolness', r = [], F = { heroes: [{ abil: [MA, SM] }], deck: ['Beer'] };
    for (const st of [{}, { frozen: { duration: 2 } }]) { const g = await mitStapel([BIF], { heroes: [0, 1, 2].map(() => ({ st })), deck: ['Beer'] }, {}, { phase: 2 }); r.push([g.state[0].players[0].coolnessStackTopPlayable, (await vomStapel(g)) && g.ps[0].hand.length]); }
    { const g = await mitStapel(['String of Fine', BIF], F, { hand: ['Silence'], heroes: [{ abil: [MA, DE, SU] }] }, { phase: 2 }); await vomStapel(g); r.push([zahl(g, /Silence/), g.ps[0].hand.length, g.ps[0].deletedPile, g.ps[1].hand]); g.on(/String/, 'hero-0-0'); await vomStapel(g); r.push(g.ps[0].coolnessStack); }
    { const g = await mitStapel([BIF], { ...F, hand: ['Trial of Coolness'] }, {}, { phase: 3 }); g.on(/Trial/, 'hero-0-1'); r.push([await g.play(0, 'Trial of Coolness', { hero: 0 }), g.state[0].players[0].coolnessStackTopPlayable]); }
    { const g = await mitStapel([BIF], { ...F, hand: ['Trial of Coolness'] }, {}, { phase: 2 }); await vomStapel(g); await g.phase(3); r.push(await g.play(0, 'Trial of Coolness', { hero: 0 })); }
    return r;
  },
  // Boulder in a Bottle belegt auch die Zusatzzonen von Flying Island, landet in der gewählten Zusatzzone und funktioniert, wenn nur noch solche frei sind
  boulderInsel: async () => {
    const r = [], B = 'Boulder in a Bottle', FI = 'Flying Island in the Sky';
    for (const [ziel, sup] of [['hero-0-0', []], ['equip-0-0-4', []], ['hero-0-0', ['', BIRD, BIRD]]]) { const g = await game({ hand: [FI], gold: 20, heroes: [{ abil: [SM], sup }] }, { hand: [B] }, { phase: 2 });
      await g.play(0, FI, { hero: 0, slot: 0 }); await g.end(); g.on(/Boulder/, ziel, { kind: 'target' }); await g.play(1, B); r.push([g.sup(0)[0], g.ps[1].deletedPile]); }
    return r;
  },
  // Boulder in a Bottle sperrt auch jede Support Zone, die erst später frei wird (Creature, Equip oder Umzug, neue Zusatzzone); verlässt er das Feld, sind alle wieder frei
  boulderSpaeterFrei: async () => {
    const B = 'Boulder in a Bottle', FI = 'Flying Island in the Sky', r = [];
    const g = await game({ hand: [B] }, { hand: [FI, BIRD, 'Cloak of Edge'], gold: 30, heroes: [{ abil: [SM], sup: [BIRD, 'Cloak of Edge'] }, { abil: [SM] }] }, { phase: 2 });
    const lage = () => g.sup(1)[0].map(n => n === '_ZoneBlocked' ? 'x' : (n || '').split(' ')[0]).join('|');
    g.on(/Boulder/, 'hero-1-0', { kind: 'target' }); await g.play(0, B); r.push(lage());
    await g.run(g.e.actionDestroyCard({ name: 'x', owner: 0, heroIdx: -1 }, g.inst(1, 0, 1), {})); await g.end(); r.push(lage());
    await g.run(g.e.actionTransferCreature(g.inst(1, 0, 0), 1, 1, 0, { source: 'x', ignoreGateShield: true })); await g.run(g.e._runPostChainActions()); r.push(lage(), await g.play(1, 'Cloak of Edge', { hero: 0, slot: 0 })); await g.phase(3); r.push(await g.play(1, BIRD, { hero: 0, slot: 0 }));
    await g.phase(4); await g.run(g.e.addIslandZones(1, 0, 2)); await g.end(); r.push(lage());
    await g.run(g.e.actionDestroyCard({ name: 'x', owner: 0, heroIdx: -1 }, g.inst(1, 0, 2), { fireCreatureDeath: true })); await g.end(); r.push(lage(), g.ps[0].deletedPile);
    return r;
  },
  // Boulder in a Bottle zu platzieren ist eine Beschwörung durch mich: Cybug RHINOCEROS, Bounce Trap und Off Duty werden angeboten; danach liegt er genau einmal im Gelöscht-Stapel (Off Duty: im Potion Deck)
  boulderPlatziert: async () => {
    const B = 'Boulder in a Bottle', r = [];
    for (const [re, a, b] of [[/RHINOCEROS/, {}, { heroes: [{}, { sur: 'Cybug RHINOCEROS', abil: [SM] }], hand: ['Excavator Bucket'] }], [/Bounce Trap/, { heroes: [{ sur: 'Bounce Trap', abil: [DE] }] }, {}], [/Off Duty/, {}, { hand: ['Off Duty'], heroes: [{ abil: [DE] }] }]]) {
      const g = await game({ hand: [B], ...a }, b, { phase: 2 }); g.on(/Boulder/, 'hero-1-0', { kind: 'target' }); await g.play(0, B); r.push([zahl(g, re) > 0, g.sup(1)[0], gesamt(g, B), g.ps[0].deletedPile]); }
    return r;
  },
  // Mass Routing: der Boulder ist keine Karte fürs Main Deck, er geht in den Gelöscht-Stapel seines Besitzers
  boulderRouting: async () => {
    const B = 'Boulder in a Bottle', g = await game({ hand: [B, 'Mass Routing'], heroes: [{ abil: [MA, DE, SM] }] }, {}, { phase: 2 }); g.on(/Boulder/, 'hero-1-0', { kind: 'target' }); await g.play(0, B); await g.phase(3); await g.play(0, 'Mass Routing');
    return [g.sup(1)[0], g.ps[0].mainDeck.includes(B), g.ps[0].deletedPile.filter(n => n === B).length];
  },
  // Powder Keg lässt sich auf meinen Hero legen, den der Gegner dauerhaft übernommen hat
  kegUebernommen: async () => {
    const g = await game({ hand: ['Powder Keg'], gold: 20, heroes: [{ sup: [BIRD] }] }, {}, { phase: 2 }); await klau(g, 1, 0, 0); g.on(/Powder/, 'hero-0-0', { kind: 'target' }); await g.run(require('./partie.spielweg.js').H.doUseArtifactEffect(g.room, 0, { cardName: 'Powder Keg', handIndex: 0, heroIdx: 0 })); await g.settle();
    const i = g.inst(0, 0, 1); return [g.sup(0)[0], i?.controller, i?.originalOwner, g.ps[0].gold];
  },
  // Kazena sperrt die Hand: Cool Rescue holt keine Karte vom Coolness Stack; Cooldin darf trotz Siege eine Area aus der Hand spielen, nicht aber nach Duignos zweiter Aktion
  coolSperren: async () => {
    const COO = 'Cooldin, King of Coolness', r = [];
    { const g = await mitStapel([BIRD, 'Beer'], { hand: ['Cool Rescue'], heroes: ['Kazena, the Storming Rebel', { abil: [MA] }] }, {}, { phase: 2 }); await g.heroFx(0, 0); r.push([g.ps[0].handLocked, await g.play(0, 'Cool Rescue', { hero: 1 }), g.ps[0].coolnessStack.length]); }
    for (const hand of [[], ['Dark Ocean']]) { const g = await game({ hand, deck: ['Dark Ocean', WOW], heroes: [COO] }, { heroes: [{ sup: ['Siege'] }] }, { phase: 2 }); await g.heroFx(0, 0); r.push(g.gs.areaZones[0]); }
    { const g = await game({ hand: [WOW, 'Quick Attack', 'Quick Attack'], heroes: [COO, { abil: [KF], sup: ['Duigno, the Flaming Phoenix'] }] }, {}, { phase: 3 }); await g.play(0, 'Quick Attack', { hero: 1 }); await g.play(0, 'Quick Attack', { hero: 1 }); await g.heroFx(0, 0); r.push(g.gs.areaZones[0]); }
    return r;
  },
  // Knight of Kings [B] mit Rook und Board: keine Karte kommt aus dem Deck auf den Coolness Stack (Lolki, Wowkyrie, The Nornstellar, Wowhalla)
  stapelDecksperre: async () => {
    const r = [];
    for (const zu of [false, true]) { const g = await mitStapel(['Beer'], { deck: ['Coffee', 'Tea'], heroes: ['Lolki, Trickstar of Coolness', { sup: ['Wowkyrie, Bringer of Coolness', 'The Nornstellar, Foretellers of Coolness', BIRD] }] }, zu ? { area: 'Board of Kings', heroes: [{ sup: ['Knight of Kings [B]', 'Rook of Kings [B]'] }] } : {}, { phase: 2 });
      const n = () => g.ps[0].coolnessStack.length, l = []; await g.heroFx(0, 0); l.push(n()); await g.creature(0, 1, 0); l.push(n()); await g.run(g.e.actionDestroyCard({ name: 'x', owner: 1, heroIdx: -1 }, g.inst(0, 1, 2), { fireCreatureDeath: true })); await g.settle(); l.push(n()); r.push(l); }
    return r;
  },
  // Wowhalla verlässt das Feld: auch wenn Hipdall eine Karte rettet, bleibt kein Coolness Stack zurück
  stapelVergeht: async () => {
    const g = await mitStapel(['Fireball', 'Beer'], { deck: ['Coffee', 'Tea'], heroes: [{ sup: ['Hipdall, Protector of Coolness'] }] }, { heroes: [{ sup: ['Hammer Skeleton'] }] }, { active: 1, phase: 2 });
    g.on(/targeting Wowhalla/, 'no', { p: 0, always: true }); await g.creature(1, 0, 0); return [g.gs.areaZones[0], g.ps[0].coolnessStack, g.ps[0].hand.filter(c => ['Fireball', 'Beer'].includes(c)).length, zahl(g, /Hipdall/)];
  },
  // Off Duty darf auch antworten, wenn Hipdall oder Wildur vom Coolness Stack beschworen wird
  stapelOffDuty: async () => {
    const r = [];
    for (const n of ['Hipdall, Protector of Coolness', 'Swagdri, Forger of Coolness', 'Wildur, the Shining Coolness']) { const g = await mitStapel(['Beer', n], { heroes: [{ abil: [SM] }] }, { hand: ['Off Duty'], heroes: [{ abil: [DE] }] }, { phase: 3 }); g.on(/different Action/, { cancelled: true }, { kind: 'heroAction', always: true });
      await vomStapel(g); r.push([zahl(g, /Off Duty/), g.sup(0)[0], g.ps[0].mainDeck.includes(n), g.ps[0].coolnessStack.length]); }
    return r;
  },
  // Gestohlene Karten gehören auch nach dem Coolness Stack noch ihrem Besitzer: beschworen, ausgerüstet oder über Swagdri gespielt gehen sie danach in dessen Stapel
  stapelGestohlen: async () => {
    const r = [];
    for (const [c, sup] of [['Hipdall, Protector of Coolness'], ['Modnir, Hammer of Coolness'], ['Treasure Chest', ['Swagdri, Forger of Coolness']], ['Modnir, Hammer of Coolness', ['Thrysh, Robber of Coolness']]]) {
      const g = await mitStapel(['Beer', c], { heroes: [{ abil: [SM], sup }] }, {}, { phase: 2 }); g.e.getCoolnessStackTopInst(0).originalOwner = 1;
      if (sup) await g.creature(0, 0, 0); else await vomStapel(g);
      const i = g.e.cardInstances.find(x => x.name === c && x.zone === 'support'); if (i) await g.run(g.e.actionDestroyCard({ name: 'x', owner: 1, heroIdx: -1 }, i, {})); await g.settle();
      r.push([!!i, ...g.ps.map(p => [...p.discardPile, ...p.deletedPile].includes(c))]); }
    return r;
  },
  // Karten vom Coolness Stack landen bei den Heroes, die ich kontrolliere: der übernommene Hero ist wählbar, der abgegebene nicht mehr
  stapelUebernommen: async () => {
    const r = [], wo = (g, n) => { const i = g.e.cardInstances.find(x => x.name === n && x.zone === 'support'); return i ? [g.e.physicalSide(i), i.heroIdx, g.e.effektiveSeiten(i).controller] : null; };
    { const n = 'Wildur, the Shining Coolness', g = await mitStapel(['Beer', n], {}, { heroes: [{ abil: [SM] }] }, { phase: 3 }); await klau(g, 0, 1, 0); await vomStapel(g); r.push(wo(g, n)); }
    for (const [helfer, n] of [['Swagdri, Forger of Coolness', 'The Sun Sword'], ['Thrysh, Robber of Coolness', 'Modnir, Hammer of Coolness']]) { const g = await mitStapel(['Beer', n], { heroes: [{ sup: [helfer] }] }, {}, { phase: 2 }); await klau(g, 0, 1, 0); await klau(g, 1, 0, 1); g.on(new RegExp(n.slice(0, 8)), 'hero-1-0');
      await g.creature(0, 0, 0); r.push([wo(g, n), g.prompts.some(p => JSON.stringify(p).includes('hero-0-1'))]); }
    return r;
  },
  // Modnir und Swellpnir wirken nur, wenn sie vom Coolness Stack gespielt wurden; Cool Repair legt Modnir ohne Wirkung an
  modnirHerkunft: async () => {
    const M = 'Modnir, Hammer of Coolness', r = [];
    { const g = await mitStapel(['Beer', M], {}, {}, { phase: 2 }); const v = g.ps[0].heroes[0].atk; g.on(/Modnir/, 'hero-0-0'); await vomStapel(g); r.push(g.ps[0].heroes[0].atk - v); }
    { const g = await mitStapel(['Beer'], { hand: ['Cool Repair'], discard: [M], gold: 20, heroes: [{ abil: [MA, KF, SU] }] }, {}, { phase: 2 }); const v = g.ps[0].heroes.map(h => h.atk); await g.play(0, 'Cool Repair'); r.push([g.sup(0).flat().includes(M), g.ps[0].heroes.map((h, i) => h.atk - v[i])]); }
    return r;
  },
  // Swagdri spielt das Artifact wie aus der Hand: der Gegner darf mit Rusty Touch antworten, Artifact-Creatures wie Robird sind beschwörbar und Boomerangs Sperre gilt
  swagdriWieHand: async () => {
    const S = 'Swagdri, Forger of Coolness', r = [], start = (top, p1 = {}, a = {}, ph = 2) => mitStapel(['Beer', top], { heroes: [{ sup: [S], ...a.held }], ...a }, p1, { phase: ph });
    { const g = await start('Treasure Chest', { hand: ['Rusty Touch'], heroes: [{ abil: [DE, MA] }] }); await g.creature(0, 0, 0); r.push([zahl(g, /Rusty Touch/) > 0, g.ps[0].coolnessStack.length]); }
    { const g = await start('Robird'); await g.creature(0, 0, 0); r.push(g.sup(0).flat().includes('Robird')); }
    { const g = await start('Treasure Chest'); g.ps[0]._artifactLockTurn = g.gs.turn; await g.settle(); await g.creature(0, 0, 0); r.push(g.ps[0].coolnessStack.length); }
    { const g = await start('Modnir, Hammer of Coolness'); g.ps[0]._artifactLockTurn = g.gs.turn; await g.settle(); r.push(g.state[0].players[0].coolnessStackTopPlayable); }
    { const g = await start('Perfect Disguise', {}, { hand: ['Perfect Disguise'] }); await g.play(0, 'Perfect Disguise'); await g.creature(0, 0, 0); r.push(g.ps[0].coolnessStack.length); }
    { const g = await start('Open Invitation', {}, { hand: ["Layn, Master of Deri's Relic"] }, 4); await g.creature(0, 0, 0); r.push(g.ps[0].coolnessStack.length); }
    return r;
  },
  // Swagdri: wird die Auswahl des Artifacts abgebrochen, bleibt es oben auf dem Coolness Stack und Swagdri ist noch nicht benutzt
  swagdriAbbruch: async () => {
    const g = await mitStapel(['Tea', 'Blueprints'], { heroes: [{ sup: ['Swagdri, Forger of Coolness'] }], discard: ['Beer', 'Coffee'], deck: ['Beer', 'Coffee'] }, {}, { phase: 2 });
    g.on(/Blueprints/, null, { p: 0 }); await g.creature(0, 0, 0); const a = [g.ps[0].coolnessStack, g.ps[0].deletedPile].map(x => [...x]); await g.creature(0, 0, 0); return [a, g.ps[0].coolnessStack.length];
  },
  // Phatnir ist auch auf dem Feld um die Karten im Coolness Stack niedriger: Capture Net kostet bei 7 Karten 4 Gold
  phatnirStufe: async () => {
    const g = await mitStapel(Array(7).fill('Beer'), { heroes: [{ sup: ['Phatnir, Prototype of Coolness'] }] }, { hand: ['Capture Net'], gold: 36 }, { active: 1, phase: 2 }); const l = g.e.kreaturLevelJetzt(g.inst(0, 0, 0)); await g.play(1, 'Capture Net'); return [l, g.ps[1].gold];
  },
  // Ragnarock legt auch die oberste Kopie einer Ability in einer Support Zone ab, braucht je Exemplar eine eigene Karte vom Stack und darf Cloak of Edge beantworten
  ragnarock: async () => {
    const R = 'Ragnarock', r = [], P = (n, s) => ({ area: WOW, hand: Array(n).fill(R), heroes: [{ abil: [MA] }], s });
    const spiel = (h, n, stapel) => game({ hand: [BIRD, 'Beer'], potions: ['Biomancy', 'Biomancy'], heroes: [h] }, P(n), { phase: 2, mut: (g) => { for (const c of stapel) { g.ps[1].coolnessStack.push(c); g.e._trackCard(c, 1, 'coolnessStack'); } } });
    { const g = await spiel({ name: 'Xal, the Animated Armor', abil: [], sup: [x3('Alchemy')] }, 1, [BIRD, 'Beer']); await g.freeAbility(0, 0, 0, { zoneKind: 'support' }); r.push([g.sup(0)[0][0], g.ps[0].discardPile]); }
    { const g = await spiel({ abil: [x3('Alchemy')] }, 2, ['Beer']); await g.freeAbility(0, 0, 0); r.push([g.ps[0].abilityZones[0][0].length, g.ps[1].hand]); }
    { const g = await spiel({ sup: ['Cloak of Edge'] }, 1, [BIRD, 'Beer']); const v = g.ps[0].heroes[0].atk; await g.equip(0, 0, 0); r.push([zahl(g, /Ragnarock/) > 0, g.ps[0].heroes[0].atk - v, g.sup(0)[0][0]]); }
    return r;
  },
  // Thorad verstärkt auch Rockfall, Piercer of Heavens und Pressure Projectile gegen Heroes sowie Decay-Magic-Schaden
  thorad: async () => {
    const r = [];
    for (const c of ['Rockfall', 'Piercer of Heavens', 'Pressure Projectile', 'Fireball']) for (const n of [0, 1]) { const g = await mitStapel(Array(n).fill('Beer'), { hand: [c], heroes: [{ name: 'Thorad, Strength of Coolness', abil: [DM] }] }, {}, { phase: 3 }); g.on(new RegExp(c.slice(0, 5)), 'hero-1-0', { kind: 'target' }); await g.play(0, c); r.push(400 - g.hp(1, 0)); }
    for (const held of ['Thorad, Strength of Coolness', 'Gon, the Frostbringer']) { const g = await mitStapel(['Beer', 'Beer'], { hand: ['Zombified Assault'], heroes: [{ name: held, abil: [DE] }, { sup: [BIRD, 'Coreling'] }] }, { hand: ['Rockfall'], heroes: [{ abil: [DM] }] }, { active: 1, phase: 3 });
      g.on(/Rockfall/, 'equip-0-1-1', { kind: 'target' }); await g.play(1, 'Rockfall'); r.push(g.ps[1].heroes.map(h => h.maxHp - h.hp)); }
    return r;
  },
  // Wildur lenkt nach dem Wiederkommen sofort wieder die erste abgelegte Karte des Zuges auf den Coolness Stack
  wildurWieder: async () => {
    const n = 'Wildur, the Shining Coolness', g = await mitStapel([], { hand: ['Beer'], heroes: [{ abil: [SM], sup: [n] }, { st: { poisoned: { appliedTurn: 3, appliedBy: 1, stacks: 1 } } }] }, { hand: ['Fireball'], heroes: [{ abil: [DM] }] }, { active: 1, phase: 3 });
    g.on(/Fireball/, 'equip-0-0-0', { kind: 'target' }); await g.play(1, 'Fireball'); const a = [...g.ps[0].coolnessStack]; await g.end(); await vomStapel(g); await g.play(0, 'Beer'); return [a, g.sup(0)[0][0], g.ps[0].coolnessStack.includes('Beer'), g.ps[0].discardPile];
  },
  // Wowkyrie kann Schaden nicht verhindern, der nicht negiert werden kann (Rockfall, Piercer of Heavens); gewöhnlichen Schaden schon
  wowkyrie: async () => {
    const r = [];
    for (const c of ['Fireball', 'Rockfall', 'Piercer of Heavens', 'Pressure Projectile']) { const g = await mitStapel(['Beer', 'Beer', 'Beer'], { heroes: [{ sup: ['Wowkyrie, Bringer of Coolness'] }] }, { hand: [c], heroes: [{ abil: [DM] }] }, { active: 1, phase: 3 }); g.on(new RegExp(c.slice(0, 5)), 'equip-0-0-0', { kind: 'target', always: true }); await g.play(1, c); r.push(g.sup(0)[0][0] !== ''); }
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
