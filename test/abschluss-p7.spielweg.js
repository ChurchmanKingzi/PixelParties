'use strict';
// Hilfsprozess zu `abschluss-p7.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // 174 Premonition mischt das restliche Deck, bevor die gewählten Karten oben liegen; eine bekannte alte Deckspitze ist danach weg, die gewählten liegen in der gewählten Folge oben
  premonitionMischt: async () => {
    const r = [], P = ['Premonition', 'Premonition'], folge = Array.from({ length: 24 }, (_, i) => ['Icebolt', 'Heal', 'Haste', 'Buttap'][i % 4]);
    const g = await game({ rawDeck: ['Quick Attack', ...folge, 'Fireball', BIRD], heroes: [{ abil: [P] }] }, {}, { phase: 4 });
    g.ps[0].deckTopVisible = ['Icebolt'];
    g.on(/Premonition/, 'Fireball', { kind: 'cardGallery' }); g.on(/Premonition/, BIRD, { kind: 'cardGallery' }); g.on(/Premonition/, { order: [1, 0] }, { kind: 'cardReorder' });
    let gemischt = null, sichtbar = null; const alt = g.e.reorderDeck; g.e.reorderDeck = function (...a) { const x = alt.apply(this, a); setImmediate(() => { }); return x; };
    const b = g.e._broadcastEvent; g.e._broadcastEvent = function (ev, d) { if (ev === 'deck_shuffle' && d.owner === 0) gemischt = true; return b.apply(this, arguments); };
    const st = g.e.switchTurn; g.e.switchTurn = async function () { if (!sichtbar) sichtbar = { oben: g.ps[0].mainDeck.slice(0, 2), bekannt: [...(g.ps[0].deckTopVisible || [])], rest: g.ps[0].mainDeck.slice(2) }; return st.apply(this, arguments); };
    await g.freeAbility(0, 0, 0);
    r.push(gemischt, sichtbar?.oben, sichtbar?.bekannt, sichtbar?.rest.length, sichtbar?.rest.some((c, i) => c !== folge[i]), g.gs.activePlayer);
    const h = await game({ rawDeck: ['Quick Attack', ...folge, 'Fireball'], heroes: [{ abil: [P] }] }, {}, { phase: 4 }); h.on(/Premonition/, 'no', { kind: 'cardGallery' });
    r.push(await h.freeAbility(0, 0, 0), h.ps[0].mainDeck.slice(0, 24).every((c, i) => c === folge[i]), h.gs.activePlayer); return r;
  },
  // 175 „Draw until you have N cards": wird mitten im Ziehen Anti Intruder System ausgespielt oder zurückgemischt, wird weitergezogen, bis N Handkarten da sind (Supply Chain, Voice, Kazena, Turtle, Frolake, Divine Gift of Balance); Nomu gilt dann nicht als „genau 1 Karte"
  ziehenBisN: async () => {
    const r = [], AI = 'Anti Intruder System', deck = [BIRD, AI, 'Icebolt', 'Heal', AI, 'Haste', ...Array(12).fill('Buttap')], ziel = { heroes: [{ sup: [BIRD, BIRD, BIRD] }] }, h = (g) => g.ps[0].hand.length;
    const lauf = async (hand, held, los, o = {}) => { const g = await game({ hand, rawDeck: ['Quick Attack', ...deck], heroes: held }, { ...ziel, ...(o.geg || {}) }, { phase: o.phase || 3 }); const ok = await los(g); return [ok, h(g), g.sup(1)[0].filter(Boolean).length, g.ps[0].discardPile.filter(c => c === AI).length]; };
    r.push(await lauf(['Supply Chain'], [{ abil: [SU, DE, MA] }], g => g.play(0, 'Supply Chain')));
    r.push(await lauf(['Voice in your Head'], [{ name: 'Beato, the Eternal Butterfly', abil: [MA] }], g => g.play(0, 'Voice in your Head')));
    r.push(await lauf([], [{ name: 'Kazena, the Storming Rebel' }], g => g.heroFx(0, 0), { phase: 2 }));
    r.push(await lauf([], [{ sup: ['Populated Island Turtle'] }], g => g.creature(0, 0, 0), { phase: 2 }));
    r.push(await lauf(['Fireball'], [{ sup: ['Frolake'] }], async g => { g.on(/Frolake/, 'no', { kind: 'forceDiscardCancellable' }); return !!(await g.end(), 1); }));
    {   // nicht spielbar (kein Ziel): zurückgemischt und weitergezogen; nur noch Anti Intruder im Deck: es hört auf
      const g = await game({ hand: ['Supply Chain'], rawDeck: ['Quick Attack', ...Array(4).fill(BIRD), AI], heroes: [{ abil: [SU, DE, MA] }] }, {}, { phase: 3 });
      r.push([await g.play(0, 'Supply Chain'), h(g), g.ps[0].mainDeck, !!g.hang, g.over || null]);
    }
    { const g = await game({ hand: ['Supply Chain', ...Array(4).fill('Fireball')], rawDeck: ['Quick Attack', 'Buttap', AI, BIRD, 'Haste', 'Icebolt', 'Heal'], heroes: [{ abil: [SU, DE, MA] }, { name: 'Nomu, Wanderer of Worlds' }] }, ziel, { phase: 3 }); const v = h(g); r.push([v, await g.play(0, 'Supply Chain'), h(g)]); }
    return r;
  },
  // 176 Loot the Leftovers braucht zwei Karten in der Gegnerhand: bei einer nicht spielbar; sinkt die Hand im Kettenfenster oder durch Ambush the Scout unter 2, fizzelt sie sichtbar und nimmt nichts
  lootZweiKarten: async () => {
    const r = [], L = 'Loot the Leftovers', lauf = async (hand, o = {}) => {
      const g = await game({ hand: ['Fireball', L], heroes: [{ abil: [DM, DE] }] }, { hand, heroes: [{ hp: 100 }, { abil: [MA, DE, SU] }] }, { phase: 3 });
      g.on(/Fireball/, 'hero-1-0', { kind: 'target' }); if (o.weg) { const x = g.e.executeCardWithChain; g.e.executeCardWithChain = async function (c) { if (c.cardName === L) g.ps[1].hand.splice(0, o.weg); return x.apply(this, arguments); }; }
      if (o.fenster) { const w = g.e.checkHandInteractionReaction; g.e.checkHandInteractionReaction = async function (pi, art) { if (pi === 1 && art === 'steal') g.ps[1].hand.splice(0, o.fenster); return w.apply(this, arguments); }; }
      let fizz = 0; const b = g.e._broadcastEvent; g.e._broadcastEvent = function (ev, d) { if (ev === 'card_reveal' && d.fizzled && d.cardName === L) fizz++; return b.apply(this, arguments); };
      const v = g.ps[1].hand.length; await g.play(0, 'Fireball', { hero: 0 }); return [v, zahl(g, /Loot/) > 0, g.ps[0].hand.filter(c => c !== 'Quick Attack' && c !== L).length, g.ps[1].hand.length, fizz, g.ps[0].discardPile.includes(L)];
    };
    r.push(await lauf([BIRD, BIRD, BIRD]), await lauf([BIRD]), await lauf([BIRD, BIRD, BIRD], { fenster: 2 })); return r;
  },
  // 176 Folgefälle: Enemy of my Enemy, Teleport und Voodoo Curse fizzeln (gespielt, in der Ablage), wenn es beim Auflösen keine zwei Ziele mehr gibt, statt auf die Hand zurückzukehren
  zweiZieleFizzeln: async () => {
    const r = [];
    for (const [k, abil, geg, weg] of [['Enemy of my Enemy', [MA], { heroes: [{ sup: [BIRD, BIRD] }] }, (g) => { g.inst(1, 0, 0).faceDown = true; }], ['Teleport', [MA], {}, (g) => { for (const i of [1, 2]) g.ps[0].heroes[i].hp = 0; }]]) {
      const g = await game({ hand: [k], heroes: [{ abil }] }, geg, { phase: 3 }), x = g.e.executeCardWithChain; let n = 0;
      g.e.executeCardWithChain = async function (c) { const e = await x.apply(this, arguments); if (c.cardName === k) { weg(g); n++; } return e; };
      r.push([k, await g.play(0, k, { hero: 0 }), n, g.ps[0].hand.includes(k), g.ps[0].discardPile.includes(k)]);
    }
    return r;
  },
  // 177 Pollution: Spontaneous Reappearance holt höchstens 2 Karten je freier Zone und ist ohne freie Zone nicht spielbar
  pollutionReappearance: async () => {
    const r = [], K = 'Spontaneous Reappearance', D = ['Fireball', 'Icebolt', 'Heal', 'Haste', 'Buttap', 'Trade'];
    for (const frei of [0, 1, 2, 9]) {
      const f = Array(9).fill(BIRD).map((b, i) => (i < 9 - frei ? b : ''));
      const g = await game({ hand: [K], discard: D, heroes: [{ abil: [SU], sup: f.slice(0, 3) }, { sup: f.slice(3, 6) }, { sup: f.slice(6) }] }, {}, { phase: 3 }); let max = null;
      g.on(/Reappearance/, (ep) => { max = ep.selectCount; return { selectedCards: D }; }, { kind: 'cardGalleryMulti' });
      const ok = await g.play(0, K, { hero: 0 }); r.push([frei, ok, max, D.filter(c => g.ps[0].hand.includes(c)).length, g.sup(0).flat().filter(c => c === 'Pollution Token').length]);
    }
    return r;
  },
  // 177 Reality Crack bietet nur Areas an, deren Tokens alle passen; gibt es passende Areas, aber keine bezahlbare, ist sie für diesen Hero nicht spielbar; ganz ohne Area räumt sie weiter ab
  pollutionRealityCrack: async () => {
    const r = [], K = 'Reality Crack', lauf = async (frei, deck, abil) => {
      const f = Array(9).fill(BIRD).map((b, i) => (i < 9 - frei ? b : ''));
      const g = await game({ hand: [K], deck, heroes: [{ abil, sup: f.slice(0, 3) }, { sup: f.slice(3, 6) }, { sup: f.slice(6) }] }, { area: 'Dark Ocean' }, { phase: 3 }); let bietet = null;
      g.on(/Reality/, (ep) => { bietet = ep.cards.map(c => c.name); return { cardName: bietet.at(-1), source: 'deck' }; }, { kind: 'cardGallery' });
      const ok = await g.play(0, K, { hero: 0 }); return [frei, ok, bietet, g.gs.areaZones[0], g.gs.areaZones[1], g.sup(0).flat().filter(c => c === 'Pollution Token').length];
    };
    const A = ['Rioting Village', 'Crystal Well', 'The Bonegrinder'];
    r.push(await lauf(0, A, []), await lauf(1, A, []), await lauf(2, A, []), await lauf(0, A, [['Magic Arts']]), await lauf(9, A, []), await lauf(0, [], [])); return r;
  },
  // 177 Living Illusion bietet nur Creatures an, neben denen Level + 1 Tokens Platz haben; ohne eine solche ist sie nicht spielbar
  pollutionLivingIllusion: async () => {
    const r = [], K = 'Living Illusion', D = [BIRD, 'Cardinal Beast Baihu', 'Pinaxolotl', 'Cute Cat', 'Frolake', 'Cute Phoenix', 'Deepsea Monstrosity'];
    for (const frei of [1, 2, 3, 9]) {
      const f = Array(9).fill('Buttap').map((b, i) => (i >= 9 - frei ? '' : b));
      const g = await game({ hand: [K], deck: D, heroes: [{ sup: f.slice(0, 3) }, { sup: f.slice(3, 6) }, { abil: [SM], sup: f.slice(6) }] }, {}, { phase: 3 }); let bietet = null;
      g.on(/Living/, (ep) => { bietet = ep.cards.map(c => [c.name, c.level]); return { cardName: ep.cards.reduce((a, c) => (c.level > a.level ? c : a)).name, source: 'deck' }; }, { kind: 'cardGallery' });
      const ok = await g.play(0, K, { hero: 2 }); r.push([frei, ok, bietet, g.sup(0).flat().filter(c => c === 'Pollution Token').length]);
    }
    return r;
  },
  // 177 Magic Mirror ist nur aktivierbar, wenn Tokens in Höhe des Spell-Levels ganz passen 
  pollutionMagicMirror: async () => {
    const r = [], M = 'Magic Mirror';
    for (const [spell, frei] of [['Fireball', 0], ['Fireball', 1], ['Fireball', 2], ['Icebolt', 0], ['Icebolt', 1]]) {
      const f = Array(9).fill(BIRD).map((b, i) => (i < 9 - frei ? b : ''));
      const g = await game({ hand: [spell], heroes: [{ abil: [DM] }] }, { heroes: [{ sur: M, abil: [MA, DM], sup: f.slice(0, 3) }, { sup: f.slice(3, 6) }, { sup: f.slice(6) }] }, { phase: 3 });
      g.on(new RegExp(spell), 'hero-1-0', { kind: 'target', p: 0 }); await g.play(0, spell, { hero: 0 });
      r.push([spell, frei, zahl(g, /Mirror/) > 0, g.sup(1).flat().filter(c => c === 'Pollution Token').length]);
    }
    return r;
  },
  // 177 Sun Beam ist ohne freie Zone nur mit einer eigenen Support-Karte spielbar; Pyroblast, Mass Multiplication, Cold Coffin, Null Zone und Medusa's Curse bleiben ohne genug Zonen gesperrt
  pollutionSonne: async () => {
    const r = [], lauf = async (k, abil, frei, eigen = 'Bird') => {
      const f = Array(9).fill(eigen).map((b, i) => (i < 9 - frei ? b : ''));
      const g = await game({ hand: [k, 'Heal'], deck: ['Heal'], heroes: [{ abil, sup: f.slice(0, 3) }, { sup: f.slice(3, 6) }, { sup: f.slice(6) }] }, { heroes: [{ sup: ['Bird'], abil: [['Trade']] }] }, { phase: 3 }); g.on(/Sun Beam/, (pt) => [pt.validTargets.find(t => !t.ineligible).id], { kind: 'target' });
      const ok = await g.play(0, k, { hero: 0 }); return [k, frei, ok, g.sup(0).flat().filter(c => c === 'Pollution Token').length];
    };
    r.push(await lauf('Sun Beam', [DM], 0), await lauf('Sun Beam', [DM], 1), await lauf('Pyroblast', [DM], 0), await lauf('Mass Multiplication', [MA], 0), await lauf('Cold Coffin', [DE, MA, DM], 1), await lauf('Null Zone', [DE, MA, DM], 1), await lauf("Medusa's Curse", [DE, MA, DM], 1)); return r;
  },
  // 179 Experimentation und Sky Archeologist spielen auch Artifact Creatures (Pollution Spewer, Robird ohne Kosten); Debt-O-Trons nur unter 0 Gold mit einer Handkarte; ohne freie Zone fizzeln sie sichtbar und gehen oben oder unten aufs Deck
  experimentCreatures: async () => {
    const r = [], E = 'Experimentation', S = 'Pollution Spewer', LS = 'Debt-O-Tron Model Loan Shredder';
    const lauf = async (oben, o = {}) => {
      const g = await game({ hand: [E, ...(o.hand || [])], rawDeck: ['Quick Attack', oben, 'Heal', 'Haste'], gold: o.gold ?? 3, heroes: o.voll ? [{ sup: [BIRD, BIRD, BIRD] }, { sup: [BIRD, BIRD, BIRD] }, { sup: [BIRD, BIRD, BIRD] }] : [{ name: o.held }] }, {}, { phase: 3 });
      if (o.soll != null) g.ps[0].gold = o.soll; if (o.leer) { g.ps[0].hand = [E]; }
      g.on(/Experimentation/, { heroIdx: 1, slotIdx: 2, owner: 0 }, { kind: 'zonePick' }); g.on(/Experimentation/, 'no', { kind: 'confirm' });
      let fizz = 0; const b = g.e._broadcastEvent; g.e._broadcastEvent = function (ev, d) { if (ev === 'card_reveal' && d.fizzled) fizz++; return b.apply(this, arguments); };
      const gold = g.ps[0].gold; await g.play(0, E, { hero: 0 }); return [oben, g.sup(0)[1][2], g.ps[0].gold - gold, g.ps[0].mainDeck.includes(oben), g.ps[0].deletedPile, fizz];
    };
    r.push(await lauf(S), await lauf('Robird'), await lauf(S, { voll: true }), await lauf(LS), await lauf(LS, { soll: -5, hand: ['Fireball'] }), await lauf(LS, { soll: -5, leer: true }));
    const g = await game({ rawDeck: ['Quick Attack', S, 'Heal'], heroes: [{ sup: ['Sky Archeologist'] }] }, {}, { phase: 2 }); g.on(/Sky/, { heroIdx: 0, slotIdx: 1, owner: 0 }, { kind: 'zonePick' }); await g.creature(0, 0, 0); r.push(['Sky', g.sup(0)[0]]);
    return r;
  },
  // 180 Aquanian Orkallion holt auch Smuggler's Pier und zahlt ihre 5 Gold; ohne genug Gold oder unter Boomerangs Sperre steht sie nicht in der Galerie
  orkallionPier: async () => {
    const r = [], O = 'Aquanian Orkallion', P = "Smuggler's Pier";
    for (const [gold, sperre] of [[7, 0], [3, 0], [20, 1]]) {
      const g = await game({ hand: [O], deck: [P, 'Dark Ocean'], heroes: [{ abil: [SM] }] }, {}, { phase: 3 }); g.ps[0].gold = gold; if (sperre) g.ps[0]._artifactLockTurn = g.gs.turn; let bietet = null;
      g.on(/Orkallion/, (ep) => { bietet = ep.cards.map(c => [c.name, c.cost ?? null]); return { cardName: bietet[0][0], source: 'deck' }; }, { kind: 'cardGallery' });
      await g.play(0, O, { hero: 0, slot: 0 }); r.push([gold, sperre, bietet, g.gs.areaZones[0], g.ps[0].gold]);
    }
    return r;
  },
  // 182 „Their deck" ist nur das Main Deck: Sparkfly Queen findet Karten im Potion Deck nicht, Potions im Main Deck schon
  queenNurMainDeck: async () => {
    const r = [], Q = 'Sparkfly Queen', lauf = async (typ, potions, deck) => {
      const g = await game({ heroes: [{ sup: [Q] }] }, { potions, deck }, { phase: 2 }); g.on(/Declare/, typ, { kind: 'optionPicker' }); let b = null;
      g.on(/Queen/, (ep) => { b = ep.cards.map(c => c.name); return { selectedCards: [b[0]] }; }, { kind: 'cardGalleryMulti', p: 1 }); await g.creature(0, 0, 0); return [typ, b, g.ps[1].potionDeck.length];
    };
    r.push(await lauf('potion', ['Healing Potion', 'Acid Vial'], []), await lauf('potion', ['Healing Potion'], ['Acid Vial']), await lauf('ability', ['Trade'], [])); return r;
  },
  // 182 allgemein: Siege, Jenny und Knight of Kings [B] sperren nur das Main Deck (Philosopher's Stone, Alchemic Journal, Potion-Züge gehen), Cats of the Pharaoh weiter jede Suche; Krates, Atta und Future Tech Gear reagieren nicht auf das Potion Deck
  potionDeckIstKeinDeck: async () => {
    const r = [], AJ = 'Alchemic Journal', PD = ['Healing Potion', 'Acid Vial', 'Beer'], lauf = async (geg, o = {}) => {
      const g = await game({ hand: [AJ, 'Fireball'], gold: 40, potions: [...PD], heroes: o.held || [] }, geg, { phase: 2 }); g.ps[0].potionDeck = [...PD]; if (o.vor) o.vor(g); let wahl = null;
      g.on(/Alchemic/, (ep) => { wahl = ep.options.map(x => x.id); return { optionId: 'choose' }; }, { kind: 'optionPicker' }); g.on(/Alchemic/, 'Acid Vial', { kind: 'cardGallery' });
      const m = g.ps[0].mainDeck.length; await g.play(0, AJ); return [wahl, g.ps[0].hand.includes('Acid Vial'), g.ps[0].potionDeck.length, m - g.ps[0].mainDeck.length, zahl(g, /Krates/)];
    };
    r.push(['Siege', ...await lauf({ heroes: [{ sup: ['Siege'] }] })], ['Knight', ...await lauf({ area: 'Board of Kings', heroes: [{ sup: ['Knight of Kings [B]', 'Rook of Kings [W]'] }] })], ['Cats', ...await lauf({}, { vor: g => { g.ps[0].searchLocked = true; } })],
      ['Jenny', ...await lauf({}, { vor: g => { g.ps[0].searchLocked = 'deck'; g.ps[0].drawLocked = 'deck'; } })], ['Krates', ...await lauf({ heroes: [{ name: 'Krates, the Smartass' }] })]);
    for (const geg of [{ discard: ['Future Tech Gear'], heroes: [{ sup: ['Future Tech Gear'] }] }, { heroes: [{ sup: ['Siege'] }] }]) {
      const g = await game({ hand: ["Philosopher's Stone"], gold: 40, potions: [...PD] }, geg, { phase: 2 }); g.on(/Stone/, 'Beer', { kind: 'cardGallery' }); const m = g.ps[0].mainDeck.length;
      await g.run(g.e.actionDrawFromPotionDeck(0, 1)); await g.settle(); r.push(['Stone', g.find(/Stone/).map(p => p.kind), g.ps[0].hand.includes('Beer'), m - g.ps[0].mainDeck.length]);
    }
    const g = await game({ potions: [...PD], heroes: [{ name: 'Jenny, the Class Fairy', abil: [MA] }] }, {}, { phase: 2 }); g.on(/Jenny/, ['ability-0-0-0'], { kind: 'target' }); g.on(/Jenny/, '1', { kind: 'optionPicker' }); await g.heroFx(0, 0);
    r.push(['Jenny-Zug', (await g.run(g.e.actionDrawFromPotionDeck(0, 1))).length, (await g.run(g.e.actionDrawCards(0, 1))).length]); return r;
  },
  // 187 Communication Device: was der andere Geräteträger nur dank Wisdom wirken kann, wirkt dieser Hero ohne Abwurf; der andere selbst zahlt weiter
  deviceWisdomGratis: async () => {
    const r = [], C = 'Communication Device', W = ['Wisdom', 'Wisdom', 'Wisdom'];
    for (const [hero, gast] of [[0, [[], []]], [1, [[], []]], [0, [['Wisdom'], []]]]) {
      const g = await game({ hand: ['Fireball', 'Heal', 'Haste'], heroes: [{ abil: gast, sup: [C] }, { abil: [W], sup: [C] }] }, {}, { phase: 3 });
      g.on(/Fireball/, 'hero-1-0', { kind: 'target' }); const v = g.ps[0].hand.length, ok = await g.play(0, 'Fireball', { hero }); r.push([hero, ok, g.hp(1, 0) < g.ps[1].heroes[0].maxHp, v - g.ps[0].hand.length, zahl(g, /Wisdom/)]);
    }
    return r;
  },
  // 205 Bottled Lightning, Chain Lightning und Cardinal Beast Qinglong: der Wählende darf Ziele nehmen, die keinen Schaden nehmen (unbeeinflusste Cardinal Beast)
  blitzOhneSchaden: async () => {
    const r = [], CB = 'Cardinal Beast Baihu', ziel = { hand: [], heroes: [{ sup: [CB, BIRD] }] };
    for (const [k, los, held] of [['Chain Lightning', g => g.play(0, 'Chain Lightning', { hero: 0 }), { abil: [DM] }], ['Bottled Lightning', g => g.play(0, 'Bottled Lightning'), {}], ['Cardinal Beast Qinglong', g => g.creature(0, 0, 0), { sup: ['Cardinal Beast Qinglong'] }]]) {
      const g = await game({ hand: k === 'Cardinal Beast Qinglong' ? [] : [k, 'Heal'], heroes: [held] }, k === 'Chain Lightning' ? { heroes: [{ sup: [CB, BIRD] }, { hp: 0 }, { hp: 0 }] } : ziel, { phase: k === 'Chain Lightning' ? 3 : 2 }); let bietet = null;
      g.on(/./, (ep) => { bietet = ep.targets.map(t => t.cardName); const w = [ep.targets.find(t => t.cardName === CB), ...ep.targets.filter(t => t.cardName !== CB)]; return { selectedTargets: ep.heroesFirst ? [w[1], w[0], w[2]] : w.slice(0, 3) }; }, { kind: 'chainTargetPick', p: 1 });
      const v = g.ps[1].heroes.map(h => h.hp); await los(g); r.push([k, bietet?.includes(CB), g.hp(1, 0, 0), g.ps[1].heroes.map((h, i) => v[i] - h.hp), g.hp(1, 0, 1)]);
    }
    return r;
  },
  // 207 Divine Gift of Time am Handlimit: die am Zugende abgeworfenen Karten kommen zurück, und die Hand wird nicht noch einmal verkleinert
  giftOfTimeLimit: async () => {
    const GT = 'Divine Gift of Time', g = await game({ hand: [GT, ...Array(9).fill('Fireball')], heroes: [{ abil: [MA] }] }, {}, { phase: 4 }); const v = g.ps[0].hand.length;
    g.on(/./, 'Fireball', { p: 0, kind: 'forceDiscard', always: true }); await g.end(); return [v, g.ps[0].hand.length, g.ps[0].hand.filter(c => c === 'Fireball').length, g.ps[0].discardPile, g.gs.activePlayer, g.prompts.filter(p => p.pi === 0 && /forceDiscard/.test(p.kind)).length];
  },
  // 217 The Second Circle of Hell: beim Löschen oder Ablegen steht die gerade entfernte Kopie nicht zur Wahl, eine andere schon gelöschte Kopie schon
  zweiterKreisAndereKopie: async () => {
    const r = [], C = 'The Second Circle of Hell';
    for (const [weg, geloescht] of [['deleteArea', []], ['deleteArea', ['Heal']], ['deleteArea', [C, 'Heal']], ['removeArea', [C]]]) {
      const g = await game({ area: C, deleted: geloescht }, {}, { phase: 2 }); let bietet = null;
      g.on(/Second Circle/, (ep) => { bietet = ep.cards.map(c => [c.name, c.count]); return { cardName: bietet[0][0], source: 'deleted' }; }, { kind: 'cardGallery' });
      const a = g.e.cardInstances.find(c => c.zone === 'area' && c.name === C); await g.run(g.e[weg](a, 'x', { sourceOwner: 0 })); await g.settle();
      r.push([weg, geloescht.length, bietet, g.ps[0].hand.filter(c => c === C).length, g.gs.areaZones[0].length]);
    }
    return r;
  },
  // 179 Folgefall: Colored Snow (Kerthwacks Potion Deck) spielt eine Artifact Creature „as if you played it from your hand": Robird kostet seine 20 Gold, ohne Gold verpufft er
  coloredSnowRobird: async () => {
    const r = [];
    for (const gold of [25, 5]) {
      const g = await game({ gold, potions: ['Robird', 'Robird'], heroes: [{ sup: ['Mischief Militia - Colored Snow'] }] }, {}, { phase: 2 }), v = g.ps[0].gold; g.on(/Colored/, { heroIdx: 1, slotIdx: 0, owner: 0 }, { kind: 'zonePick' });
      await g.run(g.e.addHeroStatus(1, 0, 'frozen', { duration: 1, appliedBy: 0 })); await g.settle(); r.push([gold, g.ps[0].gold - v, g.sup(0)[1][0], g.ps[0].potionDeck, g.ps[0].deletedPile]);
    }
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
