'use strict';
// Hilfsprozess zu `abschluss-r.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Cybug RHINOCEROS schickt eine per Effekt gebrachte Area weg: sie liegt einmal in der Ablage und nicht mehr in der Area Zone
  rhinoArea: async () => {
    const r = [], ICE = 'Slippery Ice', B = { deck: ['Excavator Bucket'], heroes: [{ abil: [SM], sur: 'Cybug RHINOCEROS' }] };
    for (const [n, x, ph, f] of [['Aquanian Orkallion', {}, 3], ['Planet in a Bottle', {}, 2], ['Reality Crack', {}, 3], ['Time Distortion', {}, 3], ['Spirit of the Barbarian Sword', { sup: true, area: 'Blood Rock' }, 2, (g) => g.creature(0, 0, 0)]]) {
      const g = await game({ hand: x.sup ? [] : [n], deck: [ICE], area: x.area, heroes: [{ abil: [MA, SM], sup: [x.sup ? n : ''] }] }, B, { phase: ph });
      g.on(/./, (ep) => { const c = ep.cards.find(c => c.name === ICE); return c ? { cardName: c.name, source: c.source } : { cancelled: true }; }, { p: 0, kind: 'cardGallery' });
      await (f ? f(g) : g.play(0, n, { hero: 0 })); r.push([n, zahl(g, /RHINOCEROS/) > 0, g.ps[0].discardPile.filter(c => c === ICE).length, g.gs.areaZones[0]]);
    }
    return r;
  },
  // Deepsea Monstrosity stirbt, während sie einen Effekt kopiert: SIE liegt in der Ablage, ihre Zone ist frei; ohne Störung wirkt die Kopie wie bisher
  monstrosity: async () => {
    const r = [], M = 'Deepsea Monstrosity';
    for (const [k, sur, x = {}] of [['Deepsea Werewolf', 'Booby Trap'], ['Deepsea Werewolf', 'Firewall'], ['Deepsea Werewolf', 'Man-Eater Birds'], ['Deepsea Werewolf'], ['Deepsea Mummy'], ['Deepsea Bats', undefined, { discard: ['Deepsea Bats'] }]]) {
      const g = await game({ hand: [M], ...x, heroes: [{ abil: [SM] }, { sup: [k] }] }, { heroes: [{ abil: [DM, DE, SM], sur }] }, { phase: 3 }); g.on(/./, ['hero-1-0'], { p: 0, kind: 'target' });
      await g.play(0, M, { hero: 0 }); r.push([k, sur || null, g.sup(0)[0], !!g.inst(0, 0, 0), g.ps[0].discardPile, g.ps[0].hand.filter(c => /Deepsea/.test(c)), g.hp(1, 0), Object.keys(g.ps[1].heroes[0].statuses)]);
    }
    return r;
  },
  // Racket Arrow nimmt das Ziel der Attack auf die Hand: kein Schaden, keine Schadensreaktion, keine Verdopplung
  racket: async () => {
    const r = [];
    for (const [hand, h1, sup1] of [[['Chasing the Legend']], [[], 'Johanna, Crusader of Light'], [[], undefined, 'Mean Cute Cat'], [['Spectral Armor']]]) {
      const g = await game({ hand: ['Attack', 'Racket Arrow'], heroes: [{ abil: [KF] }] }, { hand, heroes: [{ abil: [SM, SU], sup: [BIRD] }, { name: h1, sup: [sup1 || ''] }, { sup: ['Cannon Tower'] }] }, { phase: 3 });
      g.on(/./, ['equip-1-0-0'], { p: 0, kind: 'target', always: true }); const v = g.hp(1, 1); await g.play(0, 'Attack', { hero: 0 });
      r.push([g.ps[1].hand, g.prompts.filter(p => p.pi === 1).length, g.hp(1, 1) === v, g.hp(1, 2, 0)]);
    }
    return r;
  },
  // Wählt eine Karte des Gegners mitten in einer Attack ein Ziel, bleibt es ein Treffer auf genau 1 Ziel
  einZiel: async () => {
    const r = [];
    for (const [n, b] of [['Shield of Death', { sup: ['', 'Shield of Death'] }], ['Cybug ANTS', { sur: 'Cybug ANTS', deck: ['Future Tech Gun'], abil: [SM] }], ['Mountain Tear River', { sur: 'Mountain Tear River', abil: [DM] }]]) for (const h of ['Reiza, the Chief Tormentor', 'Andras, the Human Weapon', 'Nieht, the Blitz Blade']) {
      const g = await game({ hand: ['Attack'], heroes: [{ name: h, abil: [KF] }] }, { deck: b.deck, heroes: [{ abil: b.abil || [], sup: b.sup, sur: b.sur }] }, { phase: 3 });
      g.on(/./, ['hero-1-0'], { p: 0, kind: 'target' }); await g.play(0, 'Attack', { hero: 0 });
      r.push([n, h.split(',')[0], Object.keys(g.ps[1].heroes[0].statuses).filter(s => /stunned|poisoned/.test(s)), g.hp(1, 1), g.log(/nieht_blitz_draw/).length > 0, zahl(g, /Andras/)]);
    }
    return r;
  },
  // Definitely not Andras: eingefroren oder besiegt durch die Vergeltung des ersten Treffers, trifft seine Attack trotzdem alle Ziele
  alleZiele: async () => {
    const r = [], A = 'Definitely not Andras, the Human Weapon';
    for (const [n, b, hp] of [['ohne', {}, 400], ['Heart of Ice', { sup: ['', 'Heart of Ice'] }, 400], ['Spiky Armor', { hand: ['Spiky Armor'] }, 60], ['Fireshield', { hand: ['Fireshield'], abil: [DM] }, 60], ['Punch in the Box', { hand: ['Punch in the Box'] }, 60]]) {
      const g = await game({ hand: ['Attack'], heroes: [{ name: A, hp, abil: [KF] }] }, { hand: b.hand || [], heroes: [{ sup: b.sup, abil: b.abil || [] }, { sup: [BIRD] }] }, { phase: 3 }); await g.play(0, 'Attack', { hero: 0 });
      r.push([n, g.hp(1, 0), g.hp(1, 1), g.hp(1, 2), g.hp(1, 1, 0), g.hp(0, 0), Object.keys(g.ps[0].heroes[0].statuses), !!g.ps[0].heroes[0]._schlaegtZuEnde]);
    }
    return r;
  },
  // Man-Eater Birds: der Spell, den die gefressene Creature wirkt, tut dem Hero nichts
  voegel: async () => {
    const r = [];
    for (const [k, x] of [['Elven Archer', {}], ['Skeleton Priest', { discard: ['Burning Finger'] }], ["Demon's Gate", { hand: ['Burning Finger'] }], ['Chaorc Friendly Fireballer', { hand: ['Fireball'] }]]) {
      const g = await game({ ...x, heroes: [{ abil: [SM], sup: [k] }, { sup: [BIRD] }] }, { heroes: [{ abil: [SM], sur: 'Man-Eater Birds' }] }, { phase: 2 });
      g.on(/acrifice/, ['equip-0-1-0'], { p: 0, kind: 'target' }); g.on(/./, ['hero-1-0'], { p: 0, kind: 'target' }); await g.creature(0, 0, 0); r.push([k, zahl(g, /Man-Eater/), g.sup(0)[0], g.hp(1, 0)]);
    }
    return r;
  },
  // Rückt sofort eine andere Creature in den Platz der besiegten nach, trifft die Folgewirkung sie nicht (Reiza, Clone)
  platz: async () => {
    const r = [];
    for (const [h, sup] of [['Reiza, the Chief Tormentor'], [undefined, ['Clone']]]) for (const lebt of [false, true]) {
      const g = await game({ hand: ['Attack'], heroes: [{ name: h, abil: [KF], sup }] }, { discard: [BIRD], heroes: [{ sup: [lebt ? 'Cannon Tower' : 'Undurdle'] }] }, { phase: 3, after: (g) => { if (!lebt) g.inst(1, 0, 0).counters.currentHp = 20; } });
      g.on(/./, ['equip-1-0-0'], { p: 0, kind: 'target' }); await g.play(0, 'Attack', { hero: 0 }); const i = g.inst(1, 0, 0); r.push([i.name, g.hp(1, 0, 0), !!i.counters.stunned, !!i.counters.poisoned]);
    }
    return r;
  },
  // Jumpscare am Zugbeginn: die Zielwahl kommt direkt nach dem auslösenden Effekt, vor dem nächsten; nichts bleibt offen
  jumpscare: async () => {
    const r = [], E = 'Taunting Elephant';
    for (const s of [0, 1]) {
      const a = { heroes: [{ sup: [E] }, { sup: [E] }, { sup: [E] }] }, b = { heroes: [{ abil: [DE], sur: 'Jumpscare' }] };
      const g = await game(s ? b : a, s ? a : b, { active: s, start: false }); g.on(/./, [`hero-${1 - s}-0`], { p: s, kind: 'target', always: true }); await g.run(g.e.startTurn());
      r.push([g.prompts.map(p => p.title), Object.keys(g.ps[s].heroes[0].statuses), g.hp(1 - s, 0), g.e._aktionsTiefe || 0, g.e._surpriseLauf?.inst?.name || null, (g.gs._deferredSurprises || []).length]);
    }
    return r;
  },
  // Divine Gift of Equality auf einen Hero mit Anti Magic: gespielt und wirkungslos, die Karte ist verbraucht
  equality: async () => {
    const DG = 'Divine Gift of Equality', g = await game({ hand: [DG], heroes: [{ abil: [SU] }, { hp: 0 }] }, { hand: ['Anti Magic'], heroes: [{ abil: [SU] }] }, { active: 1, phase: 3 });
    g.on(/Anti Magic/, ['hero-1-0'], { p: 1, kind: 'target', always: true }); await g.play(1, 'Anti Magic', { hero: 0 }); await g.end(); await g.phase(3);
    g.on(/./, (pt) => [pt.validTargets.some(t => t.id === 'hero-1-0') ? 'hero-1-0' : 'hero-0-1'], { p: 0, kind: 'target', always: true });
    return [await g.play(0, DG, { hero: 0 }), g.hp(1, 0), g.hp(0, 1), g.ps[0].hand.includes(DG), g.ps[0].discardPile, g.gs.currentPhase];
  },
  // Bomb Arrow wählt als Artifact: Deepsea Encounter antwortet nur auf die Zielwahl der Attack
  bombe: async () => {
    const r = [];
    for (const [z, k] of [['hero-1-2', 'equip-1-0-0'], ['equip-1-0-0', 'equip-1-1-0']]) {
      const g = await game({ hand: ['Attack', 'Bomb Arrow'], heroes: [{ abil: [KF] }] }, { hand: ['Deepsea Encounter', 'Paraseed'], heroes: [{ abil: [SM, KF, MA], sup: [BIRD] }, { sup: [BIRD] }] }, { phase: 3 });
      g.on(/./, (pt) => [pt.validTargets.some(t => t.type === 'hero') ? z : k], { p: 0, kind: 'target', always: true }); await g.play(0, 'Attack', { hero: 0 }); r.push([zahl(g, /Deepsea Encounter/), g.sup(1).map(h => h[0]), g.hp(1, 2), g.hp(1, 1, 0)]);
    }
    return r;
  },
  // Eine besiegte, nur geliehene Creature (Singing, Lovely Teddy, Aligning Goals): ihr Todes-Effekt gehört dem Kontrolleur, nicht dem Nutzer
  leihe: async () => {
    const r = [], P = 'Cute Phoenix', W = { Singing: [{ abil: ['Singing'], ph: 2 }, (g) => g.freeAbility(0, 0, 1)], 'Lovely Teddy': [{ sup: 'Lovely Teddy', ph: 2 }, async (g) => { await g.creature(0, 0, 0); return g.creature(0, 1, 0, { charmedOwner: 1 }); }], 'Aligning Goals': [{ hand: ['Aligning Goals'], ph: 3 }, async (g) => { await g.play(0, 'Aligning Goals', { hero: 0 }); return g.creature(0, 1, 0, { charmedOwner: 1 }); }] };
    for (const [w, [x, f]] of Object.entries(W)) {
      const g = await game({ hand: [...(x.hand || []), BIRD, BIRD, BIRD], discard: [BIRD], heroes: [{ abil: [MA, x.abil ? x3(x.abil[0]) : DE, DM], sup: [x.sup || ''] }] }, { hand: [BIRD, BIRD], heroes: [{}, { sup: [P] }] }, { phase: x.ph });
      g.on(/./, ['equip-1-1-0'], { p: 0, kind: 'target', always: true }); await f(g); const i = g.inst(1, 1, 0); r.push([w, g.prompts.filter(p => p.kind === 'confirm' && p.title === P).map(p => p.pi), g.ps.map(p => p.hand.filter(c => c === BIRD).length), i && [i.name, i.controller, i.stolenBy ?? null]]);
    }
    return r;
  },
  // Remote Detonator zählt nur wirklich gelöschte Golems
  detonator: async () => {
    const r = [], G = 'Sentient Bomb Golems';
    for (const n of [0, 2, 3]) { const g = await game({ hand: ['Remote Detonator'], gold: 40, heroes: [{ sup: [G] }, { sup: [G] }, { sup: [G] }] }, { hand: Array(n).fill('Homecoming'), heroes: [{ abil: [MA, SM, SU], maxHp: 900, hp: 900 }] }, { phase: 2 });
      g.on(/Remote/, ['hero-1-0'], { p: 0, kind: 'target' }); await g.play(0, 'Remote Detonator'); r.push([n, g.hp(1, 0), g.ps[0].deletedPile.length, g.ps[0].discardPile]); }
    return r;
  },
  // Ist die Creature, deren Effekt trifft, schon vom Brett (Green Dragoneer opfert sich selbst), reagiert keine Surprise; opfert er eine andere, schon
  quelleFort: async () => {
    const r = [];
    for (const s of ['Jumpscare', 'Creepy Clown in the Box', 'Firewall', 'Rolling Boulder']) for (const selbst of [true, false]) {
      const g = await game({ heroes: [{ abil: [SM], sup: ['Green Dragoneer'] }, { sup: [BIRD] }] }, { hand: ['Green Dragoneer'], heroes: [{ sur: s, abil: [DE, DM, MA] }] }, { phase: 2 });
      g.on(/./, (pt) => [pt.validTargets.some(t => t.id === 'hero-1-0') ? 'hero-1-0' : selbst ? 'equip-0-0-0' : 'equip-0-1-0'], { p: 0, kind: 'target', always: true }); await g.creature(0, 0, 0); r.push([s, selbst, g.prompts.filter(p => p.pi === 1 && p.title === s && p.kind === 'confirm').length, g.hp(1, 0)]);
    }
    return r;
  },
  // „into its/the same Support Zone": ist die Zone inzwischen gefüllt, wird nichts platziert — nie in eine andere Zone
  festeZone: async () => {
    const r = [], C = 'Chaorc Corpse Cannibal';
    for (const k of [false, true]) { const g = await game({ hand: k ? [C] : [], deck: ['Paraseed'], heroes: [{ abil: [SM], sup: ['Steam Dwarf Engineer'] }] }, {}, { phase: 2 });
      g.on(/Engineer/, { cardName: 'Paraseed', source: 'deck' }, { kind: 'cardGallery' }); await g.creature(0, 0, 0); r.push([g.sup(0)[0], g.ps[0].mainDeck.includes('Paraseed'), g.ps[0].hand]); }
    const h = await game({}, { heroes: [{ sup: [BIRD] }] }, { phase: 2 });
    for (const o of [{ festeZone: true }, { hookExtras: { _festeZone: true } }, {}]) { const x = await h.run(h.e.summonCreatureWithHooks('Paraseed', 1, 0, 0, { source: 'x', isPlacement: true, ...o })); r.push(x ? x.actualSlot : null); }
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
