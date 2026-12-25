'use strict';
// Hilfsprozess zu `abschluss-mo.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // „until the end of your / your opponent's next turn": Icy Slime (beide Seiten, Hero und Creature), Frost Rune und Skeleton Death Knight halten bis zum genannten Zugende, in beiden Zügen benutzt (# = wirkt zu Beginn dieses Zuges)
  fristen: async () => {
    const r = [], Z = 'Zamorin, the Spice Rajah', h = (sup) => [{ name: Z, sup }, { name: Z }, { name: Z }];
    const lauf = async (g, wirkt) => { let s = ''; for (let i = 0; i < 5; i++) { s += wirkt() ? '#' : '.'; await g.end(); } return s; };
    for (const zug of [0, 1]) for (const z of ['hero-1-1', 'hero-0-1', 'equip-1-0-0', 'equip-0-0-0']) { const g = await game({ heroes: h([BIRD]) }, { heroes: h([BIRD]) }, { active: zug, phase: 2 }), [t, s, i] = z.split('-');
      g.on(/Icy Slime/, [z], { kind: 'target' }); await g.run(g.e.summonCreatureWithHooks('Icy Slime', 0, 2, 0, { source: 'x' })); r.push([zug, z, await lauf(g, () => t === 'hero' ? !!g.ps[s].heroes[i].statuses.frozen : !!g.inst(+s, 0, 0)?.counters.frozen)]); }
    for (const zug of [0, 1]) for (const z of ['hero-1-1', 'equip-1-0-0']) { const g = await game({ heroes: h(['Skeleton Death Knight']) }, { heroes: h([BIRD]) }, { active: zug, phase: 2 }); g.on(/Death Knight/, [z], { kind: 'target' });
      await g.run(g.e.reactivateCreatureEffect(g.inst(0, 0, 0), 0, {})); r.push(['Knight', zug, z, await lauf(g, () => z[0] === 'h' ? !!g.ps[1].heroes[1].statuses.bound : !!g.inst(1, 0, 0)?.counters.negated)]); }
    const g = await game({ hand: ['Quick Attack'], heroes: [{ name: Z, abil: [KF] }, { name: Z }, { name: Z }] }, { heroes: [{ name: Z, sur: 'Frost Rune', abil: [DE] }, { name: Z }, { name: Z }] }, { phase: 3 }); g.on(/Quick Attack/, ['hero-1-0'], { kind: 'target' }); g.on(/Frost Rune/, 'yes', { p: 1 });
    await g.play(0, 'Quick Attack', { hero: 0 }); r.push(['Rune', await lauf(g, () => !!g.ps[0].heroes[0].statuses.frozen)]); return r;
  },
  // Smoke Vial und String of Fine im Zug des Gegners benutzt: die Frist richtet sich nach MEINEM nächsten Zug
  gegnerzug: async () => {
    const g = await game({}, {}, { active: 1, phase: 2 }), r = []; await g.run(require('../cards/effects/_loader').loadCardEffect('Smoke Vial').resolve(g.e, 0)); for (let i = 0; i < 3; i++) { r.push(!!g.ps[1].heroes[1].statuses.blinded); await g.end(); } return r;
  },
  // Hammer Skeleton: jede Area (auch Blood Rock, Smuggler's Pier); Hammer Skeleton und Tengu Windstorm markieren eine an meinen Hero gelegte Crimson Web auf meiner Seite; Exorcism und Pressure Projectile sehen sie auch
  hammer: async () => {
    const r = []; for (const a of ['Blood Rock', "Smuggler's Pier", 'Slippery Ice']) { const g = await game({ heroes: [{ sup: ['Hammer Skeleton'] }] }, { area: a }, { phase: 2 }); r.push([a, await g.creature(0, 0, 0), g.gs.areaZones[1].length]); }
    for (const [k, i] of [['Hammer Skeleton'], ['Tengu Windstorm', 1], ['Pressure Projectile', 2]]) { const g = await game({ hand: ['Quick Attack', ...(i ? [k] : [])], discard: ['Rebelliokai Terror Tengu'], heroes: [{ abil: [KF] }, { sup: ['Hammer Skeleton'], abil: [DE, SU, MA] }, { abil: [DM] }] },
      { heroes: [{ sur: 'Crimson Web', sup: [BIRD], abil: [DE] }] }, { phase: 3 }); g.on(/Quick Attack/, 'hero-1-0'); g.on(/Crimson Web/, 'yes', { p: 1 }); await g.play(0, 'Quick Attack', { hero: 0 });
      if (!i) { await g.creature(0, 1, 0); r.push([g.find(/Hammer/)[0].ids, g.sup(0)[0][0]]); continue; }
      await g.end(); await g.end(); await g.phase(3); if (i === 2) g.on(/Pressure/, ['hero-0-0'], { kind: 'target' }); await g.play(0, k, { hero: i }); r.push([k, [...new Set(g.find(new RegExp(k.split(' ')[0])).flatMap(p => (p.pt?.validTargets || []).filter(t => t.cardName === 'Crimson Web' && !t.ineligible).map(t => t.id)))]]); }
    return r;
  },
  // Puppets und Clone teilen die HP ihres Heroes: Skeleton Reaper, Wire Hatchling, Divine Gift of Equality und Cardinal Beast Baihu treffen sie
  puppen: async () => {
    const TF = { name: 'Tri Fecta, the Puppet Master', hp: 400, maxHp: 400 }, r = [], P = 'equip-1-0-0';
    for (const [k, art] of [['Skeleton Reaper', 'e'], ['Cardinal Beast Baihu', 'e'], ['Wire Hatchling', 'c'], ['Divine Gift of Equality', 's']]) { const g = await game({ hand: art === 'e' ? [] : [k], heroes: [{ sup: art === 'e' ? [k] : [], abil: [SM, MA, SU] }, { hp: 0 }] }, { heroes: [TF, {}, {}] }, { first: true, active: 0, phase: 2 });
      g.gs.turn = 5; delete g.gs.firstTurnProtectedPlayer; for (const c of g.e.cardInstances) if (c.zone === 'support') c.turnPlayed = 1;
      if (!g.sup(1)[0][0]) { r.push([k, 'kein Puppet', g.sup(1)[0]]); continue; }
      if (art === 'e') { await g.creature(0, 0, 0); const n = g.find(new RegExp(k)).length; g.rules.length = 0; r.push([k, n > 0, g.find(new RegExp(k))[0]?.ids.includes(P)]); continue; }
      g.on(new RegExp(k), (pt) => pt.validTargets.some(t => t.id === P) ? [P] : [pt.validTargets.find(t => !t.ineligible).id], { kind: 'target', always: true }); if (art === 'c') await g.run(g.e.summonCreatureWithHooks(k, 0, 0, 0, { source: 'x' })); else { await g.phase(3); await g.play(0, k, { hero: 0 }); }
      r.push([k, g.hp(1, 0), g.hp(0, 1)]); }
    return r;
  },
  // Slippery Narw darf sich selbst wählen (und dann suchen), Sparkfly Worker auch sich selbst zurücknehmen
  selbst: async () => {
    const g = await game({ deck: ['Salt Worm'], heroes: [{ sup: ['Slippery Narw'] }, { }, { }] }, {}, { active: 1, phase: 4 }); g.on(/Narw \| You may defeat/, (pt) => [pt.validTargets.find(t => t.cardName === 'Slippery Narw').id], { kind: 'target' }); g.on(/Narw \| Choose/, 'Salt Worm'); await g.end();
    const w = await game({ hand: ['Sparkfly Worker'], heroes: [{ abil: [SM], sup: ['Sparkfly Queen'] }] }, {}, { phase: 3 }); w.on(/Worker/, ['equip-0-0-1'], { kind: 'target' }); await w.play(0, 'Sparkfly Worker', { hero: 0, slot: 1 });
    return [zahl(g, /You may defeat/), g.sup(0).flat().includes('Slippery Narw'), g.ps[0].hand.includes('Salt Worm'), w.ps[0].hand.includes('Sparkfly Worker'), w.sup(0)[0]];
  },
  // Frozen/Stunned legt passive Wirkungen still: Sparkfly Attendant (Schutz der Queen), Race Boat Captain (Preis 4), Spirit of the Shattered Trident; Tuscan Mystic auch unter The Creepy Clown of Heaven
  stumm: async () => {
    const r = []; for (const st of [null, 'frozen', 'stunned']) { const setz = (g, n) => { if (st) g.e.cardInstances.find(c => c.name === n && c.zone === 'support').counters[st] = 1; };
      let g = await game({ heroes: [{ sup: ['Skeleton Archer'] }] }, { heroes: [{ sup: ['Sparkfly Queen', 'Sparkfly Attendant'] }] }, { phase: 2, after: g => setz(g, 'Sparkfly Attendant') }); g.on(/Archer/, ['equip-1-0-0'], { kind: 'target' }); await g.creature(0, 0, 0); const q = 150 - (g.hp(1, 0, 0) ?? 0);
      g = await game({ hand: ['Frog Race Boat'], gold: 20, heroes: [{ sup: ['Race Boat Captain'] }] }, {}, { phase: 2, after: g => setz(g, 'Race Boat Captain') }); const vor = g.ps[0].gold; await g.play(0, 'Frog Race Boat', { hero: 1, slot: 0 }); r.push([st, q, vor - g.ps[0].gold]); }
    for (const clown of ['', 'The Creepy Clown of Heaven']) { const g = await game({ hand: ['Tears of Creation'], gold: 0 }, { heroes: [{ sup: ['Tuscan Mystic', clown] }] }, { phase: 2 }); r.push([clown, await g.play(0, 'Tears of Creation')]); }
    return r;
  },
  // Destructive Puppet Shishi: Winged Skeleton darf auf die Dreierwahl antworten; gleiche Namen werden abgewiesen, der Effekt verfällt nicht. Future Tech Bazooka: Winged Skeleton antwortet auch
  shishi: async () => {
    const r = [], TF = { name: 'Tri Fecta, the Puppet Master' }; const bau = async (sup) => { const g = await game({ hand: [BIRD], heroes: [TF, { sup: [BIRD, 'Salt Worm'] }] }, { heroes: [{ sup }] }, { first: true, phase: 2 }); g.gs.turn = 5; delete g.gs.firstTurnProtectedPlayer; for (const c of g.e.cardInstances) if (c.zone === 'support') c.turnPlayed = 1; return g; };
    let g = await bau(['Winged Skeleton', 'Treasure Skeleton']); g.on(/Shishi/, ['equip-1-0-1', 'equip-0-1-0', 'equip-0-1-1'], { kind: 'target' }); g.on(/Winged/, 'yes', { p: 1 }); await g.creature(0, 0, 0); r.push([zahl(g, /Winged/), g.ps[1].hand.includes('Treasure Skeleton')]);
    g = await bau([BIRD]); let n = 0; g.on(/Shishi/, () => n++ < 2 ? ['equip-1-0-0', 'equip-0-1-0', 'equip-0-1-1'] : ['equip-1-0-0', 'equip-0-1-1', 'equip-0-0-1'], { kind: 'target', p: 0, always: true }); g.on(/Shishi/, ['equip-1-0-0'], { kind: 'target', p: 1 }); await g.creature(0, 0, 0); r.push([g.sup(1)[0][0], g.ps[1].discardPile]);
    g = await game({ hand: ['Quick Attack'], discard: ['Future Tech Bazooka'], heroes: [{ atk: 500, abil: [KF], sup: ['Future Tech Bazooka'] }] }, { heroes: [{ sup: ['Winged Skeleton', 'Treasure Skeleton'] }, { sup: [BIRD] }] }, { phase: 3 }); g.on(/Quick Attack/, ['equip-1-1-0'], { kind: 'target' }); g.on(/Bazooka/, ['equip-1-0-1'], { kind: 'target' }); await g.play(0, 'Quick Attack', { hero: 0 }); r.push(zahl(g, /Winged/));
    return r;
  },
  // Hardy Slime muss unter den gewählten Zielen sein, bei mehreren Zielen sind die übrigen frei; bei einem Ziel nur er; Deepsea Horror Clown bleibt das einzige Ziel
  hardy: async () => {
    const r = []; for (const [k, n] of [['Hardy Slime', 'Fireball'], ['Hardy Slime', 'Icebolt'], ['Deepsea Horror Clown', 'Fireball']]) { const g = await game({ heroes: [{ abil: [SM] }, { sup: [BIRD] }] }, { hand: [n], heroes: [{ abil: [DM] }] }, { phase: 2 }); await g.run(g.e.summonCreatureWithHooks(k, 0, 0, 0, { source: 'x' })); await g.end(); await g.phase(3);
      const wahl = n === 'Icebolt' ? [['equip-0-0-0']] : [['hero-0-1', 'hero-0-2'], ['hero-0-1', 'equip-0-0-0'], ['equip-0-0-0']]; let i = 0; g.on(new RegExp(n), () => wahl[Math.min(i++, wahl.length - 1)], { kind: 'target', always: true }); await g.play(1, n, { hero: 0 });
      r.push([k, n, g.find(new RegExp(n)).map(p => [p.ids.filter(x => x[5] === '0' || x[6] === '0').length, !!p.rejected]), g.sup(0)[0][0], g.hp(0, 1) < 400]); } return r;
  },
  // Gorinthian War Counselor, Petrifier und Medusa's Curse auf ein schon betäubtes Ziel: der längere Timer gilt, der Schadensschutz kommt dazu; eine noch längere Betäubung (Baihu) wird nicht gekürzt
  gorinthian: async () => {
    const r = []; for (const [dauer, z] of [[1, 'hero-1-0'], [1, 'equip-1-1-0'], [3, 'hero-1-0'], [3, 'equip-1-1-0']]) for (const k of ['Gorinthian War Counselor', 'Petrifier', "Medusa's Curse"]) { const g = await game({ hand: [k, 'Fireball'], heroes: [{ sup: ['Gorinthian War Counselor', 'Cykyran War Counselor'], abil: [DM] }, { abil: [DE, MA, SU] }] }, { heroes: [{}, { sup: ['Salt Worm'] }] }, { phase: k[0] === 'G' ? 2 : 3 });
      await g.run(g.e.addHeroStatus(1, 0, 'stunned', { duration: dauer, appliedBy: 0 })); await g.run(g.e.applyCreatureStatus(g.inst(1, 1, 0), 'stunned', { duration: dauer, sourceOwner: 0, source: 'x' })); g.on(new RegExp(k), [z], { kind: 'target' });
      if (k[0] === 'G') await g.creature(0, 0, 0); else await g.play(0, k, { hero: 1 }); const held = z[0] === 'h', s = g.ps[1].heroes[0].statuses.stunned, c = g.inst(1, 1, 0).counters, vor = held ? g.hp(1, 0) : g.hp(1, 1, 0);
      if (held) await g.run(g.e.actionDealDamage({ name: 'x', owner: 0 }, g.ps[1].heroes[0], 50, 'other')); else await g.run(g.e.actionDealCreatureDamage({ name: 'x', owner: 0 }, g.inst(1, 1, 0), 50, 'other', { sourceOwner: 0, canBeNegated: true })); r.push([k.split(' ')[0], z, dauer, held ? s.duration || 1 : c.stunnedDuration || 1, vor - (held ? g.hp(1, 0) : g.hp(1, 1, 0))]); }
    return r;
  },
  // Infallible Oracle Pythia: Chosen Sacrifice aus der Hand darf statt einer Creature geopfert werden (nur, wenn eine opferbare Creature liegt)
  pythia: async () => {
    const r = []; for (const mit of [true, false]) { const g = await game({ hand: ['Chosen Sacrifice'], gold: 0, heroes: [{ sup: ['Infallible Oracle Pythia', mit ? BIRD : ''] }] }, { hand: ['Fireball'], heroes: [{ abil: [DM] }] }, { active: 1, phase: 3 }); g.on(/Fireball/, ['equip-0-0-0'], { kind: 'target' });
      g.on(/Pythia/, (pt) => { const t = pt.validTargets.find(x => x.type === 'hand' && !x.ineligible); return t ? [t.id] : null; }, { kind: 'target' }); await g.play(1, 'Fireball', { hero: 0 }); r.push([mit, g.sup(0)[0], g.ps[0].discardPile, g.hp(0, 0, 0), g.inv.length]); } return r;
  },
  // „You can only control 1 …" (Celia, Albrecht, Crum, Ellie, Ethan, Tobi): die zweite Kopie ist auf der Hand ausgegraut
  nurEiner: async () => {
    const r = []; for (const n of ['Celia, the Class Clown', 'Albrecht, the Nerd', 'Crum, the Class Pet', 'Ellie, the Class President', 'Ethan, the Prodigy', 'Tobi, the Average Student']) for (const liegt of [n, '']) { const g = await game({ hand: [n], heroes: [{ abil: [SM], sup: [liegt] }] }, {}, { phase: 3 }); await g.settle(); r.push(JSON.stringify(g.state[0].heroPlayableCards || {}).includes(n)); } return r;
  },
  // Golden Exploding Skull zählt jedes getroffene Ziel: auch den von Guardian Angel geretteten Hero und eine Creature mit genau 50 HP neben Bunny Bombs; Ferocious Tiger Kick heilt um den zugefügten Schaden, auch wenn Guardian Angel das Ziel danach heilt oder das Ziel ein Puppet ist
  treffer: async () => {
    const r = []; let g = await game({ gold: 0, heroes: [{ hp: 50, sup: ['Golden Exploding Skull', 'Guardian Angel'] }] }, {}, { phase: 2 }); let v = g.ps[0].gold; await g.run(g.e.actionDestroyCard({ name: 'x', owner: 1 }, g.inst(0, 0, 0))); await g.settle(); r.push(g.ps[0].gold - v);
    g = await game({ gold: 0, heroes: [{ sup: ['Golden Exploding Skull', 'Bunny Bombs', "Klaus' Mom"] }] }, {}, { phase: 2 }); g.inst(0, 0, 1).counters.bunnyBombCounter = 2; v = g.ps[0].gold; await g.run(g.e.actionDestroyCard({ name: 'x', owner: 1 }, g.inst(0, 0, 0))); await g.settle(); r.push(g.ps[0].gold - v, g.sup(0)[0]);
    g = await game({ hand: ['Quick Attack', 'Ferocious Tiger Kick'], heroes: [{ atk: 100, hp: 100, abil: [KF] }] }, { heroes: [{ hp: 60, maxHp: 400, sup: ['Guardian Angel'] }] }, { phase: 3 }); g.ps[0].attacksPlayedThisTurn = 1; g.on(/Tiger/, ['hero-1-0'], { kind: 'target' }); await g.play(0, 'Ferocious Tiger Kick', { hero: 0 }); r.push([g.hp(1, 0) > 0, g.hp(0, 0)]);
    g = await game({ hand: ['Ferocious Tiger Kick'], heroes: [{ atk: 100, hp: 100, maxHp: 400, abil: [KF] }] }, { heroes: [{ name: 'Tri Fecta, the Puppet Master', hp: 400, maxHp: 400 }] }, { first: true, phase: 2 }); g.gs.turn = 5; delete g.gs.firstTurnProtectedPlayer; await g.phase(3); g.ps[0].attacksPlayedThisTurn = 1; g.on(/Tiger/, ['equip-1-0-0'], { kind: 'target' }); await g.play(0, 'Ferocious Tiger Kick', { hero: 0 }); r.push([g.hp(1, 0), g.hp(0, 0)]);
    return r;
  },
  // Steam Dwarf Dragon Pilot: der Abwurf auf das Handlimit ist EIN Abwurfvorgang (eine Frage)
  pilot: async () => {
    const g = await game({ hand: Array(11).fill(BIRD), heroes: [{ sup: ['Steam Dwarf Dragon Pilot'] }] }, {}, { phase: 4 }); g.on(/Pilot/, 'no', { always: true }); g.prompts.length = 0; const n = g.ps[0].hand.length; await g.end(); return [n - g.ps[0].hand.length, zahl(g, /Pilot/)];
  },
  // Mausoleum Worm: stirbt der Hero an gegnerischem Gift oder Brand, kommt kein Angebot (kein Effekt des Gegners); durch Fireball schon
  wurm: async () => {
    const r = []; for (const st of ['poisoned', 'burned', '']) { const g = await game({ discard: ['Mausoleum Worm'], heroes: [{ hp: 10, st: st ? { [st]: { appliedBy: 1, stacks: 1, appliedTurn: 3 } } : {} }] }, { hand: ['Fireball'], heroes: [{ abil: [DM] }] }, { active: 1, phase: 3 }); g.on(/Fireball/, ['hero-0-0'], { kind: 'target' });
      if (st) await g.end(); else await g.play(1, 'Fireball', { hero: 0 }); r.push([st, g.hp(0, 0) > 0, zahl(g, /Mausoleum/)]); } return r;
  },
  // Embodiment of Aeterna: nur Beschwörungen aus der EIGENEN Ablage des Beschwörenden senken die Stufe
  aeterna: async () => {
    const r = []; for (const ablage of [0, 1]) for (const wer of [0, 1]) { const g = await game({ hand: ['Embodiment of Aeterna'], discard: ablage ? [] : [BIRD] }, { discard: ablage ? [BIRD] : [] }, { phase: 2 }); await g.run(g.e.summonFromDiscard(wer, ablage, BIRD, 0, 0, { source: 'x', mode: 'place' })); await g.settle();
      r.push([wer, ablage, g.sup(wer)[0][0], g.ps[0]._handLevelOffsetsTransient?.[0] || 0]); } return r;
  },
  // Clone und Puppets ohne eigene HP bleiben Ziele von Chain Lightning, Punch in the Box und Booby Trap; Pusher wirft alle Handkopien als EINEN Vorgang ab (Cute Bunny)
  ohneHp: async () => {
    const r = []; let g = await game({ hand: ['Chain Lightning'], heroes: [{ abil: [DM] }] }, { heroes: [{ sup: ['Clone'] }] }, { phase: 3 }); g.on(/Chain/, (ep) => { r.push(ep.targets.map(t => t.cardName).includes('Clone')); return undefined; }, { kind: 'chainTargetPick' }); await g.play(0, 'Chain Lightning', { hero: 0 });
    g = await game({ hand: ['Quick Attack'], heroes: [{ abil: [KF], sup: ['Clone'] }] }, { hand: ['Punch in the Box'], heroes: [{}] }, { phase: 3 }); g.on(/Quick Attack/, ['hero-1-0'], { kind: 'target' }); g.on(/Punch in the Box/, 'yes', { kind: 'confirm' }); g.on(/Punch in the Box/, (pt) => { r.push(pt.validTargets.some(t => t.cardName === 'Clone')); return [pt.validTargets[0].id]; }, { kind: 'target' }); await g.play(0, 'Quick Attack', { hero: 0 });
    g = await game({ hand: ['Pusher'], heroes: [{ abil: [KF], atk: 300 }] }, { hand: [BIRD, BIRD, 'Cute Bunny'], heroes: [{ abil: [SM], sup: [BIRD] }] }, { phase: 3 }); g.on(/Pusher/, ['equip-1-0-0'], { kind: 'target' }); g.on(/Bunny/, 'no', { always: true }); await g.play(0, 'Pusher', { hero: 0 }); r.push(zahl(g, /Bunny/), g.ps[1].hand);
    return r;
  },
  // Anti Magic nimmt auch einen vom GEGNER an meinen Hero gelegten Spell ab (Crimson Web gehört dem Gegner, liegt aber auf meiner Seite)
  fremdesAnhaengsel: async () => {
    const g = await game({ hand: ['Quick Attack', 'Anti Magic'], heroes: [{ abil: [KF] }, { abil: [SU] }] }, { heroes: [{ sur: 'Crimson Web', abil: [DE] }] }, { phase: 3 }); g.on(/Quick Attack/, ['hero-1-0'], { kind: 'target' }); g.on(/Crimson Web/, 'yes', { p: 1 }); await g.play(0, 'Quick Attack', { hero: 0 }); const vor = g.sup(0)[0][0];
    await g.end(); await g.end(); await g.phase(3); g.on(/Anti Magic/, (pt) => [pt.validTargets.find(t => /^(hero-0-0|equip-0-0)/.test(t.id) && !t.ineligible).id], { kind: 'target', always: true }); await g.play(0, 'Anti Magic', { hero: 1 }); return [vor, g.sup(0)[0], g.ps[1].discardPile];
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
