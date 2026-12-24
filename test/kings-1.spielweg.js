'use strict';
// Hilfsprozess zu `kings-1.test.js` (kein eigener Test): Knight of Kings [W] und [B] in echten Partien. Eine Zeile `ERGEBNIS {…}`;
// eigener Prozess, weil der geladene Server Zeitgeber offen hält.
const { game, out, errs } = require('./partie.spielweg.js');
const x3 = (s) => [s, s, s], BIRD = 'Bird', KW = 'Knight of Kings [W]', KB = 'Knight of Kings [B]', RB = 'Rook of Kings [B]', RW = 'Rook of Kings [W]', QB = 'Queen of Kings [B]', QW = 'Queen of Kings [W]', PW = 'Pawn of Kings [W]', BOARD = 'Board of Kings';
const SM = { abil: [x3('Summoning Magic')] }, SMF = { abil: [x3('Summoning Magic'), x3('Fighting'), x3('Destruction Magic')] };
const STAPEL = ['Heal', 'Fireball', BIRD, 'Elven Forager', 'Cute Bird', 'Booby Trap', 'Skeleton Mage', 'Loyal Rottweiler', 'Loyal Terrier', 'Vampiric Sword', 'Vampiric Sword', 'Cute Cat', 'Monster in a Bottle'];
const sup = (g, p = 0) => g.sup(p).flat().filter(Boolean);
const sperre = (g, p = 0) => g.state[p][p === 0 ? 'players' : 'players']?.[p]?.handPlayLock ?? null;
/** Darf Spieler `p` Karten aus Deck / Ablage bewegen? */
const frei = (g, p = 0) => [g.e.pileOutAllowed(p, 'deck', { sourceOwner: p }), g.e.pileOutAllowed(p, 'discard', { sourceOwner: p })];

const SZENEN = {
  // [W] in der Main Phase: nur als Zusatzaktion; danach ist die Hand zu, die Aktion der Action Phase bleibt (z. B. für eine Creature vom Brett)
  wMain: async () => {
    const g = await game({ hand: [KW, 'Heal', 'Beer', 'Vampiric Sword', 'Fighting', 'Elixir of Mana', 'Booby Trap', PW], gold: 99, heroes: [SMF, SMF] }, {}, { phase: 2 });
    g.on(/Knight/, 'yes', { kind: 'confirm' }); const ok = await g.play(0, KW); const r = [];
    for (const k of ['Beer', 'Vampiric Sword', 'Fighting', 'Elixir of Mana', 'Booby Trap', PW]) r.push(await g.play(0, k, { hero: 1 }) === true);
    await g.phase(3); r.push(await g.play(0, 'Heal') === true); return [ok, sup(g), r, g.ps[0].hand.length, sperre(g)];
  },
  wAbbruch: async () => { const g = await game({ hand: [KW, 'Beer'], heroes: [SM] }, {}, { phase: 2 }); g.on(/Knight/, 'no', { kind: 'confirm' }); await g.play(0, KW); return [sup(g), g.ps[0].hand, sperre(g)]; },
  // Action Phase: Wahl zwischen Zusatzaktion (Hand zu, Aktion bleibt) und normaler Aktion
  wAction: async () => {
    const r = {};
    for (const w of ['special', 'normal', 'cancel']) { const g = await game({ hand: [KW, 'Heal', 'Fireball'], heroes: [SMF, SMF] }, {}, { phase: 3 }); g.on(/Knight/, w, { kind: 'optionPicker' }); await g.play(0, KW); r[w] = [sup(g), g.gs.currentPhase, sperre(g), await g.play(0, 'Fireball') === true]; }
    return r;
  },
  // mit Board of Kings bleiben „of Kings"-Karten spielbar (Name oder Text), alles andere nicht
  wBoard: async () => {
    const g = await game({ area: BOARD, hand: [KW, QW, 'Castling', 'Beer', BIRD], gold: 40, heroes: [SMF, SMF, { abil: [x3('Support Magic'), x3('Magic Arts')] }] }, {}, { phase: 2 }); g.on(/Knight/, 'yes', { kind: 'confirm' }); await g.play(0, KW);
    const r = {}; for (const k of ['Beer', BIRD, QW]) r[k] = await g.play(0, k, { hero: 1 }) === true; await g.phase(3); r.Castling = await g.play(0, 'Castling', { hero: 2 }) === true; return [r, sperre(g)];
  },
  // das Board selbst darf unter der Sperre nicht gespielt werden, solange noch keines liegt; nach dem Verlust des Boards ist auch „of Kings" zu
  wBoardWeg: async () => {
    const r = [];
    let g = await game({ hand: [KW, BOARD], heroes: [SMF, SMF] }, {}, { phase: 3 }); g.on(/Knight/, 'special', { kind: 'optionPicker' }); await g.play(0, KW); r.push(await g.play(0, BOARD, { hero: 1 }) === true);
    g = await game({ hand: [KW, QW], heroes: [SMF, SMF] }, { area: BOARD }, { phase: 3 }); g.on(/Knight/, 'special', { kind: 'optionPicker' }); await g.play(0, KW); r.push(sperre(g)); g.gs.areaZones[1] = []; await g.settle(); r.push(await g.play(0, QW, { hero: 1 }) === true, sperre(g)); return r;
  },
  // nur der erste Knight des Zuges: danach keine Zusatzaktion mehr, auch nicht nach Knight [B] oder einer platzierten
  wZweiter: async () => {
    const r = {}; let g;
    g = await game({ area: BOARD, hand: [KW, KW], heroes: [SMF, SMF] }, {}, { phase: 2 }); g.on(/Knight/, 'yes', { kind: 'confirm', always: true }); await g.play(0, KW); r.main = [await g.play(0, KW, { hero: 1 }) === true]; await g.phase(3); r.main.push(await g.play(0, KW, { hero: 1 }) === true, g.gs.currentPhase, g.prompts.filter(p => /Knight/.test(p.title)).length);
    g = await game({ hand: [KB, KW], heroes: [SMF, SMF] }, {}, { phase: 3 }); await g.play(0, KB); r.nachB = [sup(g), await g.play(0, KW, { hero: 1 }) === true, g.gs.currentPhase];
    g = await game({ hand: [KW], heroes: [SMF, SMF] }, {}, { phase: 2 }); await g.e.actionPlaceCreature(KB, 0, 1, 0, { source: 'external', sourceName: 'Test' }); await g.settle(); r.platziert = [sup(g), await g.play(0, KW) === true];
    return r;
  },
  // die Sperre gilt nur „for the rest of the turn" und nur für die eigene Hand
  wEnde: async () => { const g = await game({ hand: [KW, 'Beer', KW], heroes: [SMF, SMF] }, { hand: ['Beer'] }, { phase: 2 }); g.on(/Knight/, 'yes', { kind: 'confirm', always: true }); await g.play(0, KW); const a = [g.e.isHandPlayLocked(0, 'Beer'), g.e.isHandPlayLocked(1, 'Beer')]; await g.end(); const b = g.e.isHandPlayLocked(0, 'Beer'); await g.end(); return [a, b, await g.play(0, 'Beer'), await g.play(0, KW, { hero: 1 })]; },
  // Reaktionen aus der Hand sind im selben Zug ebenfalls zu
  wReaktion: async () => { const r = []; for (const w of ['special', 'normal']) { const g = await game({ hand: [KW, 'Anti Magic Shield'], heroes: [{ ...SMF, abil: [x3('Summoning Magic'), x3('Magic Arts'), x3('Support Magic')] }, SMF] }, {}, { phase: 3 }); g.on(/Knight/, w, { kind: 'optionPicker' }); await g.play(0, KW); r.push(g.e.isHandPlayLocked(0, 'Anti Magic Shield')); } return r; },
  // Held ohne Summoning Magic, gelähmt oder volle Zonen: nicht beschwörbar, nichts gesperrt
  wGeht: async () => { const r = []; for (const h of [{}, { ...SM, st: { stunned: { appliedTurn: 5, appliedBy: 1 } } }, { ...SM, sup: [BIRD, BIRD, BIRD] }]) { const g = await game({ hand: [KW], heroes: [h, null, null] }, {}, { phase: 2 }); r.push([await g.play(0, KW) === true, g.ps[0].hand.length, sperre(g)]); } return r; },

  // [B]: wann die Sperre gilt
  bWann: async () => {
    const r = {}; const S = async (k, p0, p1, mut) => { const g = await game(p0, p1, { phase: 2 }); if (mut) { await mut(g); await g.settle(); } r[k] = [frei(g, 0), frei(g, 1)]; };
    await S('voll', {}, { area: BOARD, heroes: [{ sup: [KB, RB] }] }); await S('fremdesBoard', { area: BOARD }, { heroes: [{ sup: [KB, RW] }] });
    await S('queenB', {}, { area: BOARD, heroes: [{ sup: [KB, QB] }] }); await S('queenW', {}, { area: BOARD, heroes: [{ sup: [KB, QW] }] });
    await S('ohneBoard', {}, { heroes: [{ sup: [KB, RB] }] }); await S('ohneRook', {}, { area: BOARD, heroes: [{ sup: [KB, 'Bishop of Kings [B]'] }] }); await S('fremderRook', { heroes: [{ sup: [RB] }] }, { area: BOARD, heroes: [{ sup: [KB] }] });
    await S('nurQueen', {}, { area: BOARD, heroes: [{ sup: [QB, RB] }] }); await S('beide', { heroes: [{ sup: [KB, RW] }] }, { area: BOARD, heroes: [{ sup: [KB, RB] }] });
    const kn = (g) => g.e.cardInstances.find(c => c.name === KB && c.zone === 'support');
    await S('verdeckt', {}, { area: BOARD, heroes: [{ sup: [KB, RB] }] }, (g) => { kn(g).faceDown = true; }); await S('gefroren', {}, { area: BOARD, heroes: [{ sup: [KB, RB] }] }, (g) => { kn(g).counters.frozen = 1; });
    await S('heldBetaeubt', {}, { area: BOARD, heroes: [{ sup: [KB, RB], st: { stunned: { appliedTurn: 5, appliedBy: 0 } } }] }); await S('heldTot', {}, { area: BOARD, heroes: [{ sup: [KB, RB], hp: 0 }] });
    await S('negiert', {}, { area: BOARD, heroes: [{ sup: [KB, RB] }] }, (g) => { kn(g).counters.negated = 1; }); await S('negiertQueen', {}, { area: BOARD, heroes: [{ sup: [KB, QB] }] }, (g) => { kn(g).counters.negated = 1; });
    return r;
  },
  // [B]: der Gegner darf weiter ziehen (Zugbeginn und Karteneffekt), auch mit Reveal
  bZiehen: async () => { const g = await game({ hand: ['Wheels'], gold: 40, heroes: [SMF] }, { area: BOARD, heroes: [{ sup: [KB, RB] }] }, { phase: 2, active: 1 }); const v = g.ps[0].hand.length; await g.end(); const a = g.ps[0].hand.length - v; const d = g.ps[0].mainDeck.length; await g.play(0, 'Wheels'); return [a, d - g.ps[0].mainDeck.length]; },
  // [B]: Karten des Knight-Besitzers dürfen in den fremden Stapel greifen
  bFremd: async () => { const g = await game({}, { area: BOARD, heroes: [{ sup: [KB, RB] }] }, { phase: 2, active: 1 }); return [g.e.pileOutAllowed(0, 'deck', { sourceOwner: 1 }), g.e.pileOutAllowed(0, 'deck', { sourceOwner: 0 })]; },
  // [B] stirbt oder der Rook geht: die Sperre endet sofort
  bEnde: async () => { const r = []; for (const slot of [0, 1]) { const g = await game({ hand: ['Fireball', 'Magnetic Glove'], gold: 40, heroes: [SMF] }, { area: BOARD, heroes: [{ sup: [KB, RB] }] }, { phase: 2 }); const a = await g.play(0, 'Magnetic Glove') === true; await g.e.actionDestroyCard({ name: 'x', owner: 1, controller: 1, heroIdx: 0 }, g.inst(1, 0, slot)); await g.settle(); r.push([a, sup(g, 1).length, await g.play(0, 'Magnetic Glove') === true]); } return r; },

  // [B] und Karten, deren ganzer Effekt von Deck oder Ablage lebt: nicht spielbar bzw. nicht aktivierbar; ohne Rook alles wie immer
  bGrau: async () => {
    const r = {}; const KN = (an) => ({ area: BOARD, heroes: [{ sup: an ? [KB, RB] : [KB] }] });
    const S = async (k, p0, f, phase = 3) => { r[k] = []; for (const an of [true, false]) { const g = await game({ gold: 60, rawDeck: STAPEL, discard: STAPEL, ...p0 }, KN(an), { phase }); const n = g.ps[0].hand.length; r[k].push([await f(g) === true, g.prompts.filter(p => /allery/.test(p.kind)).length, g.ps[0].hand.length - n]); } };
    const held = (name) => ({ hand: [BIRD, 'Heal'], heroes: [{ name, ...SM, sup: ['3-Headed Giant'] }] });
    for (const h of ['Garius, the Great Reformer', 'Cute Annoyance Mini', 'Cecilia, the Harrowing Crusader']) await S(h, held(h), (g) => g.heroFx(0, 0), 2);
    for (const c of ['Elven Druid', 'Monster Nest', 'Skeleton Necromancer', 'Steam Dwarf Engineer']) await S(c, { hand: [BIRD], heroes: [{ ...SM, sup: [c] }] }, (g) => g.creature(0, 0, 0), 2);
    await S('Trapping', { heroes: [{ abil: [x3('Trapping')] }] }, (g) => g.freeAbility(0, 0, 0), 2); await S('Inventing', { hand: [BIRD], heroes: [{ abil: [x3('Inventing')] }] }, (g) => g.freeAbility(0, 0, 0), 2);
    for (const k of ['Living Illusion', 'Raise the Minions!', 'Mysterious Core', 'Create Illusion', 'Surprise Party']) await S(k, { hand: [k], heroes: [{ abil: [x3('Magic Arts'), x3('Summoning Magic'), x3('Decay Magic')] }, { abil: [x3('Support Magic'), x3('Destruction Magic')] }] }, (g) => g.play(0, k, { hero: k === 'Surprise Party' ? 1 : 0 }), k === 'Mysterious Core' ? 2 : 3);
    return r;
  },
  // [B] und „from your hand or deck": nur noch die Handkarten stehen zur Wahl
  bHandOderDeck: async () => {
    const r = []; for (const an of [true, false]) { const g = await game({ hand: ['Metamorphosis of Serket', BIRD], rawDeck: STAPEL, heroes: [{ hp: 400, maxHp: 400, abil: [x3('Summoning Magic'), x3('Decay Magic'), x3('Magic Arts')] }, {}] }, { area: BOARD, heroes: [{ sup: an ? [KB, RB] : [KB] }] }, { phase: 3 }); let q = null; g.on(/Serket/, (ep) => { q = [...new Set(ep.cards.map(c => c.source))].sort(); return BIRD; }, { kind: 'cardGallery' }); await g.play(0, 'Metamorphosis of Serket'); r.push([q, sup(g)]); }
    return r;
  },
  // [B] und Auslöser im Zug des Gegners: keine Frage, deren Antwort nichts bewirken könnte
  bAusloeser: async () => {
    const r = {}; for (const [k, h, ziel] of [['Hell Fox', { sup: ['Hell Fox'] }, 'equip-1-0-0'], ['Pinaxolotl', { sup: ['Pinaxolotl'] }, 'equip-1-0-0'], ['Loyal Shepherd', { sup: ['Loyal Shepherd', 'Loyal Rottweiler'], ...SM }, 'equip-1-0-1'], ['Monsieur Pete, the Booty Raider', { name: 'Monsieur Pete, the Booty Raider' }, 'hero-1-0']]) {
      r[k] = []; for (const an of [true, false]) { const g = await game({ area: BOARD, hand: ['Fireball'], heroes: [{ ...SMF, sup: an ? [KB, RB] : [KB] }] }, { rawDeck: STAPEL, heroes: [{ hp: 400, maxHp: 400, ...h }] }, { phase: 3 }); g.on(/Fireball/, ziel, { p: 0, kind: 'target' }); await g.play(0, 'Fireball'); r[k].push([g.prompts.filter(p => p.pi === 1).length, STAPEL.length - g.ps[1].mainDeck.length]); }
    }
    return r;
  },
  // [B] sperrt weder den Griff in den Stapel des Gegners noch das Umsortieren des eigenen Decks
  bErlaubt: async () => {
    const r = {}; const KN = { area: BOARD, rawDeck: STAPEL, discard: STAPEL, heroes: [{ sup: [KB, RB] }] };
    let g = await game({ heroes: [{ abil: [x3('Infiltration')] }] }, KN, { phase: 2 }); let n = g.ps[0].hand.length; await g.freeAbility(0, 0, 0); r.Infiltration = g.ps[0].hand.length - n;
    g = await game({ area: 'Skulltop Castle' }, { ...KN, area: undefined, heroes: KN.heroes }, { phase: 2 }); g.gs.areaZones[1] = [BOARD]; g.e._trackCard(BOARD, 1, 'area'); await g.settle(); n = g.ps[0].hand.length; r.Skulltop = [frei(g)[0], await g.area(0, 0, 'Skulltop Castle') === true, g.ps[0].hand.length - n];
    g = await game({ rawDeck: STAPEL, heroes: [{ abil: [['Premonition']] }] }, KN, { phase: 3 }); g.on(/Premonition/, 'Cute Cat', { kind: 'cardGallery' }); await g.freeAbility(0, 0, 0); r.Premonition = g.ps[0].mainDeck[0]; return r;
  },
  // Chaos Magic unter [B]: die aufgedeckten Karten bleiben im Deck (keine Doppelgänger im Gelöscht-Stapel), der Spell wird trotzdem gewirkt
  bChaosMagic: async () => { const r = []; for (const an of [true, false]) { const g = await game({ hand: ['Chaos Magic', BIRD], rawDeck: ['Heal', 'Heal', 'Heal', 'Heal'], heroes: [{ hp: 100, maxHp: 400, abil: [x3('Magic Arts')] }] }, { area: BOARD, heroes: [{ sup: an ? [KB, RB] : [KB] }] }, { phase: 3 }); const d = g.ps[0].mainDeck.length; g.on(/Heal/, 'hero-0-0', { kind: 'target' }); await g.play(0, 'Chaos Magic'); r.push([d - g.ps[0].mainDeck.length, g.ps[0].deletedPile.length, g.hp(0, 0) > 100, g.inv.length]); } return r; },
};
(async () => {
  const nur = process.argv.slice(2); const E = {};
  for (const [k, f] of Object.entries(SZENEN)) {
    if (nur.length && !nur.includes(k)) continue;
    errs.length = 0;
    try { E[k] = await f(); if (errs.length) E[k] = { fehler: errs.slice(0, 2).join(' | ').slice(0, 600), wert: E[k] }; } catch (err) { E[k] = { fehler: String(err && err.stack).slice(0, 600) }; }
    out(k, JSON.stringify(E[k]));
  }
  out('ERGEBNIS ' + JSON.stringify(E)); process.exit(0);
})();
