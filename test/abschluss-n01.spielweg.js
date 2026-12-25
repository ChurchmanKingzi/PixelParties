'use strict';
// Hilfsprozess zu `abschluss-n01.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Future Tech Gear mahlt erst, wenn der auslösende Effekt fertig ist: Future Tech Lamp und Database behalten alle Karten, „draw 3 cards" mit 4 Karten im Deck ist keine Niederlage; Knight of Kings [B] des Gear-Spielers hält das Mahlen nicht auf
  gear: async () => {
    const r = [], F = 'Future Tech ', G = (k, x = []) => ({ heroes: [{ sup: [F + 'Gear', ...x] }], discard: Array(k).fill(F + 'Gear') }), D = [F + 'Gun', F + 'Fists', F + 'Bazooka', BIRD, 'Cute Bird', 'Fireball', 'Heal'];
    let g = await game({ hand: [F + 'Lamp'], discard: [F + 'Lamp', F + 'Lamp'], deck: D }, G(1), { phase: 2 }); await g.play(0, F + 'Lamp'); r.push([g.ps[0].hand.length, g.ps[0].discardPile.length]);
    g = await game({ hand: [F + 'Database'], discard: [F + 'Database', F + 'Database'], deck: D }, G(1), { phase: 2 }); g.on(/1\/2/, F + 'Gun'); g.on(/2\/2/, F + 'Fists'); await g.play(0, F + 'Database'); r.push([g.ps[0].hand.slice(1), g.ps[0].discardPile.length]);
    g = await game({ hand: ['Pawn Sacrifice'], rawDeck: ['Quick Attack', BIRD, 'Cute Bird', 'Heal', 'Fireball'], heroes: [{ sup: ['Pawn of Kings [B]'], abil: [MA] }] }, G(2), { phase: 3 }); await g.play(0, 'Pawn Sacrifice'); r.push([g.over || null, g.ps[0].hand.length, g.ps[0].mainDeck.length]);
    g = await game({ hand: ['Pawn Sacrifice'], deck: Array(7).fill(BIRD), heroes: [{ sup: ['Pawn of Kings [B]'], abil: [MA] }] }, { ...G(1, ['Knight of Kings [B]', 'Rook of Kings [B]']), area: 'Board of Kings' }, { phase: 3 }); await g.play(0, 'Pawn Sacrifice'); r.push(g.ps[0].discardPile.length);
    return r;
  },
  // Rook of Kings [B] schützt auch vor Attacks, die mehrere Ziele einzeln treffen (Ricochet, Ultimate Destroyer Punch, Explosion Toss); Future Tech Weathercock wird gegen Ultimate Destroyer Punch angeboten
  getrennteTreffer: async () => {
    const r = [], W = 'Future Tech Weathercock';
    for (const an of [0, 1]) for (const k of ['Ricochet', 'Ultimate Destroyer Punch']) { const g = await game({ hand: [k], heroes: [{ abil: [KF] }] }, { area: an ? 'Board of Kings' : undefined, heroes: [{ sup: [BIRD, 'Bishop of Kings [B]', 'Rook of Kings [B]'] }] }, { phase: 3 }); if (k !== 'Ricochet') g.on(/Punch/, ['equip-1-0-0'], { kind: 'target' });
      await g.play(0, k, { hero: 0 }); r.push([g.ps[1].heroes.map(h => h.hp), g.hp(1, 0, 0)]); }
    let g = await game({ hand: ['Ultimate Destroyer Punch'], heroes: [{ abil: [KF] }] }, { discard: [W], heroes: [{ sup: [W, BIRD] }] }, { phase: 3 }); g.on(/Punch/, ['equip-1-0-1'], { kind: 'target' }); await g.play(0, 'Ultimate Destroyer Punch', { hero: 0 }); r.push([zahl(g, /Weathercock/), g.hp(1, 0), g.sup(1)[0]]);
    g = await game({ hand: ['Explosion Toss'], heroes: [{ abil: [DM, DE], sup: [BIRD] }] }, { area: 'Board of Kings', heroes: [{ sup: ['Bishop of Kings [B]', 'Rook of Kings [B]', ''] }] }, { phase: 3 }); await g.run(g.e.actionTransferCreature(g.inst(0, 0, 0), 1, 0, 2, { source: 'x', sourceOwner: 0 })); await g.settle(); r.push([g.ps[0].hand.includes('Explosion Toss'), g.hp(1, 0), g.sup(1)[0]]);
    return r;
  },
  // Heat Wave verbrennt den Rook of Kings [B] nicht mehr selbst, wenn sein Schutz greift (ohne Board of Kings brennt alles)
  heatWave: async () => {
    const r = [];
    for (const an of [1, 0]) { const g = await game({ hand: ['Heat Wave'], heroes: [{ abil: [DM] }] }, { area: an ? 'Board of Kings' : undefined, heroes: [{ sup: ['Bishop of Kings [B]', 'Rook of Kings [B]', BIRD] }] }, { phase: 3 }); await g.play(0, 'Heat Wave', { hero: 0 }); r.push([0, 1, 2].map(s => !!g.inst(1, 0, s)?.counters.burned)); }
    return r;
  },
  // Gegen die Übernahme durch Future Tech Control Device werden Castling, Barrier of Faith und Divine Gift of Rain angeboten; ein Nein lässt sie zu
  fernsteuerung: async () => {
    const r = [], C = 'Future Tech Control Device';
    for (const s of ['Castling', 'Barrier of Faith', 'Divine Gift of Rain']) for (const ja of [1, 0]) { const g = await game({ hand: [C], discard: [C, C] }, { hand: s === 'Castling' ? ['Pawn of Kings [B]'] : [s, BIRD], heroes: [{ abil: [SM, SU, MA], sup: [s === 'Castling' ? s : ''] }, { abil: [SU, MA] }] }, { phase: 2 });
      await g.play(0, C, { hero: 0, slot: 1 }); if (!ja) g.on(new RegExp(s), null, { p: 1, kind: 'confirm' }); await g.equip(0, 0, 1, { heroOwner: 1 }); r.push([zahl(g, new RegExp('^' + s)) > 0, g.e.heroSideOf(1, g.ps[1].heroes[0]), g.sup(1)[0]]); }
    return r;
  },
  // Karten mit gleichem Namen: [B] und [W] sind Kopien voneinander, gezählt und bewegt wird dieselbe Liste (Iterative Testing, Madaga, Mass Multiplication, Riffel, Shanty Harpyformer, Cool Birthday Girl Monia, Grasp the Future, YOU'RE ALIVE?!)
  gleicherName: async () => {
    const r = [], P = 'Pawn of Kings [B]', W = 'Pawn of Kings [W]', letzte = (ep) => ({ optionId: ep.options[ep.options.length - 1].id }), D = [W, W, BIRD];
    let g; for (const deck of [[W, W], [P, W]]) { g = await game({ hand: ['Iterative Testing', P], deck, heroes: [{ abil: [MA] }] }, {}, { phase: 2 }); g.on(/How many/, letzte); await g.play(0, 'Iterative Testing', { hero: 0 }); r.push(g.ps[0].discardPile); }
    g = await game({ hand: [P], deck: D, heroes: [{ name: 'Madaga, the Forsaken Seafarer' }] }, {}, { phase: 2 }); r.push([await g.heroFx(0, 0), g.ps[0].hand.includes(W)]);
    g = await game({ hand: ['Mass Multiplication', P], deck: D, heroes: [{ abil: [DE, MA, SU] }] }, {}, { phase: 3 }); g.on(/Delete a card/, P); g.on(/how many/i, letzte); r.push([await g.play(0, 'Mass Multiplication', { hero: 0 }), g.ps[0].hand.filter(c => c === W).length]);
    g = await game({ deck: [P, ...D], heroes: [{ name: 'Riffel, Master of the Ultimate Gun' }] }, {}, { phase: 2 }); g.on(/Choose a card/, P); r.push([await g.heroFx(0, 0), g.ps[0].discardPile]);
    g = await game({ hand: ['Navigation', P], deck: D, heroes: [{ abil: [SM], sup: ['Shanty Harpyformer'] }] }, {}, { phase: 2 }); g.on(/Reveal a card/, P); r.push([await g.creature(0, 0, 0), g.ps[0].hand.includes(W)]);
    g = await game({ hand: ['Attack'], heroes: [{ abil: [KF] }] }, { deck: ['Knight of Kings [W]', BIRD], heroes: [{ name: 'Cool Birthday Girl Monia', sup: ['Knight of Kings [B]'] }] }, { phase: 3 }); g.on(/Attack \|/, ['equip-1-0-0'], { kind: 'target' }); r.push([await g.play(0, 'Attack', { hero: 0 }), g.sup(1)[0][0], g.ps[1].discardPile]);
    g = await game({ hand: ['Grasp the Future', P], deck: [W, BIRD] }, {}, { phase: 2 }); g.on(/Choose another/, () => ({ handIndex: 1, cardName: P })); await g.run(require('../cards/effects/_loader').loadCardEffect('Grasp the Future').startingHand.resolve(g.e, 0, { handIdx: 0 })); r.push(g.ps[0].hand.includes(W));
    for (const k of [W, BIRD]) { const A = "YOU'RE ALIVE?!"; g = await game({ hand: [A], heroes: [{ abil: [KF] }, { sup: [P, k] }] }, {}, { phase: 2, active: 1 }); for (const z of [0, 1]) await g.run(g.e.actionDestroyCard({ name: 'x', owner: 1 }, g.inst(0, 1, z), { fireCreatureDeath: true, sourceOwner: 1 })); for (let i = 0; i < 3; i++) await g.end(); r.push(await g.play(0, A, { hero: 0 })); }   // einzige Kopie = Zusatzaktion
    return r;
  },
  // Future Tech Mecha Pilot Heinz: eine Future Tech Copy Device, die gerade Future Tech Gun ist, zählt neben einer Gun weder für die HP noch für den Aufstieg als weiteres Artifact (als Bazooka schon)
  heinzKopie: async () => {
    const r = [], F = 'Future Tech ', H = F + 'Mecha Pilot Heinz';
    for (const k of ['Gun', 'Bazooka']) { const g = await game({ hand: [F + 'Copy Device'], discard: [F + k, F + k], heroes: [{ name: H, sup: [F + 'Gun'] }] }, {}, { phase: 2 }); await g.run(g.e.runHooks('onPhaseStart', {})); const v = g.ps[0].heroes[0].maxHp; await g.play(0, F + 'Copy Device', { hero: 0 }); r.push(g.ps[0].heroes[0].maxHp - v); }
    for (const k of ['Gun', 'Jetpack']) { const g = await game({ hand: [H, F + 'Copy Device'], discard: [F + k, F + k], heroes: [{ name: 'Visionary Genius Heinz', sup: [F + 'Gun', F + 'Bazooka', ''] }] }, {}, { phase: 2 }); await g.play(0, F + 'Copy Device', { hero: 0 }); r.push(!!(await g.play(0, H, { hero: 0 }))?.success); }
    return r;
  },
  // Löscht Atta, Speaker of Desires den mit Future Tech Magic Modifier bzw. Divine Gift of Magic aufgedeckten Spell, bleibt eine zweite gleichnamige Handkarte verdeckt und behält ihre Stufe
  attaModifier: async () => {
    const r = [], M = 'Future Tech Magic Modifier';
    for (const [k, ph] of [[M, 2], ['Divine Gift of Magic', 2]]) for (const held of ['Atta, Speaker of Desires', 'Gon, the Frostbringer']) { const g = await game({ hand: [k, 'Fireball', 'Fireball'], discard: [M], heroes: [{ name: held, abil: [MA, DM] }] }, {}, { phase: ph }); const ok = await g.play(0, k, { hero: 0 }), h = g.ps[0].hand, i = h.indexOf('Fireball');
      r.push([ok, h.filter(c => c === 'Fireball').length, g.ps[0]._handLevelOffsetsTransient?.[i] || 0]); }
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
