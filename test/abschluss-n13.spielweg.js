'use strict';
// Hilfsprozess zu `abschluss-n13.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Jenny holt Abilities zurück, die Leafagami Snake festhält: sie bleiben liegen, die Snake zieht je Ability 1 Karte, der Effekt ist genutzt (auch in Support Zones); ohne Snake wie bisher
  jennySchlange: async () => {
    const r = [], J = 'Jenny, the Class Fairy';
    for (const sup of [['Leafagami Snake'], []]) {
      const g = await game({ deck: Array(12).fill(BIRD), heroes: [{ name: J, abil: [MA], sup }] }, {}, { phase: 2 });
      g.on(/Jenny/, ['ability-0-0-0'], { kind: 'target', always: true }); g.on(/Jenny/, '2', { kind: 'optionPicker', always: true });
      const v = g.ps[0].hand.length; r.push([await g.heroFx(0, 0), await g.heroFx(0, 0), g.ps[0].abilityZones[0][0].length, g.ps[0].hand.length - v, g.ps[0].hand.filter(c => c === 'Magic Arts').length, !!g.ps[0].drawLocked]);
    }
    const g = await game({ deck: Array(12).fill(BIRD), heroes: [{ name: 'Xal, the Animated Armor', sup: ['Leafagami Snake', 'Trade'] }, { name: J }] }, {}, { phase: 2 });
    g.on(/Jenny/, ['equip-0-0-1'], { kind: 'target', always: true }); const v = g.ps[0].hand.length; r.push([await g.heroFx(0, 1), await g.heroFx(0, 1), g.sup(0)[0], g.ps[0].hand.length - v]);
    return r;
  },
  // Nach dem Suchen im Deck wird gemischt (Magnetic Glove, Cute Cheese, Magic Lamp, Cool Cheese, Mysterious Core, Sky Shaman …): eine geordnete Deckspitze bleibt nicht liegen; aufgedeckte oberste Karten mischen nicht
  sucheMischt: async () => {
    const r = [], folge = Array.from({ length: 20 }, (_, i) => ['Fireball', 'Icebolt', 'Heal', 'Haste'][i % 4]);
    const lauf = async (karte, extra, wahl) => {
      const g = await game({ hand: [karte], gold: 40, rawDeck: ['Quick Attack', ...folge, ...extra], potions: [] }, {}, { phase: 2 });
      if (wahl) g.on(new RegExp(karte.split(',')[0]), wahl, { kind: Array.isArray(wahl) ? 'cardGalleryMulti' : undefined });
      await g.play(0, karte); const d = g.ps[0].mainDeck.filter(c => folge.includes(c)); return [karte, d.length, d.some((c, i) => c !== folge[i])];
    };
    r.push(await lauf('Magnetic Glove', [BIRD], BIRD), await lauf('Cute Cheese', [BIRD], BIRD), await lauf('Magic Lamp', [BIRD, 'Buttap', 'Cute Cheese'], [BIRD, 'Buttap', 'Cute Cheese']),
      await lauf('Cool Cheese', ['Quick Attack'], 'Quick Attack'), await lauf('Mysterious Core', ['Cute Cheese'], 'Cute Cheese'));
    const g = await game({ hand: ['Heart of Cards'], rawDeck: ['Quick Attack', BIRD, ...folge] }, {}, { phase: 2 }); g.on(/Heart/, BIRD); await g.play(0, 'Heart of Cards'); r.push(g.ps[0].mainDeck.every((c, i) => c === folge[i + 2]));
    return r;
  },
  // Spectral Armor wird bei jeder neuen Quelle angeboten: auch wenn eine zweite gleichnamige Creature im selben Zug denselben Hero trifft (ebenso Cloud in a Bottle)
  spectralZweiteQuelle: async () => {
    const r = [];
    for (const karte of ['Spectral Armor', 'Cloud in a Bottle']) {
      const g = await game({ rawDeck: ['Quick Attack', ...Array(10).fill('Buttap')], heroes: [{ sup: ['Buttap', 'Buttap'] }] }, { hand: [karte], heroes: [{ abil: [MA, SU] }] }, { phase: 2 });
      g.on(/Buttap/, 'hero-1-0', { kind: 'target', always: true }); g.on(new RegExp(karte), 'no', { p: 1 });
      await g.creature(0, 0, 0); await g.creature(0, 0, 1); r.push([g.hp(1, 0), g.prompts.filter(p => p.pi === 1 && p.kind === 'confirm').length]);
    }
    return r;
  },
  // Spectral Armor: trifft ein Schlag Hero und Creature, wählt der Spieler, welches Ziel geschützt wird (zwei Kopien: beide); wer ablehnt, wird für die Creature nicht noch einmal gefragt
  spectralZielwahl: async () => {
    const r = [];
    for (const [n, wahl] of [[1, 'equip-1-0-0'], [1, 'hero-1-0'], [2, null], [1, 'no']]) {
      const g = await game({ hand: ['Fireball'], heroes: [{ abil: [DM] }] }, { hand: Array(n).fill('Spectral Armor'), heroes: [{ abil: [MA, SU], sup: [BIRD] }] }, { phase: 3 });
      g.on(/Fireball/, ['hero-1-0', 'equip-1-0-0'], { kind: 'target' });
      if (wahl === 'no') g.on(/Spectral/, 'no', { p: 1, always: true }); else if (n === 2) { g.on(/Spectral/, 'hero-1-0', { kind: 'target' }); g.on(/Spectral/, 'equip-1-0-0', { kind: 'target' }); } else g.on(/Spectral/, wahl, { kind: 'target' });
      await g.play(0, 'Fireball', { hero: 0 }); r.push([wahl, g.hp(1, 0), g.hp(1, 0, 0), g.prompts.filter(p => p.pi === 1 && p.kind === 'confirm').length]);
    }
    return r;
  },
  // Koperniko bleibt nach Idol of Crestina still, auch wenn die Resource Phase vorbei ist; Magnetic Glove im selben Zug löst ihn weiter aus
  kopernikoIdol: async () => {
    const g = await game({ hand: ['Idol of Crestina', 'The Sacred Jewel', 'Magnetic Glove'], gold: 30, deck: [BIRD, 'Fireball', 'Buttap'], heroes: [{ name: 'Koperniko, the Stargazer' }] }, {}, { active: 1, phase: 4 });
    const K = /Koperniko/, r = []; await g.end(); r.push(zahl(g, K)); await g.play(0, 'The Sacred Jewel'); r.push(zahl(g, K)); await g.play(0, 'Magnetic Glove'); r.push(zahl(g, K)); return r;
  },
  // Silent Water Mizune: die Zusatzkarte gibt es nur, wenn der Hero die Surprise wirklich auslösen könnte (nicht unter Null Zone, Howling in the Night, Berserk; nicht bei schon verbrauchtem „1 per game")
  mizuneKoennte: async () => {
    const r = [], M = 'Silent Water Mizune', x = { appliedTurn: 4, appliedBy: 1, duration: 3 };
    for (const st of [undefined, { nulled: x }, { frightened: x }, { berserked: x }, { frozen: x }, { bound: x }]) {
      const g = await game({ deck: Array(9).fill(BIRD), heroes: [{ name: M }, { sur: 'Booby Trap', abil: [DM], st }] }, {}, { phase: 2 });
      const v = g.ps[0].hand.length; await g.heroFx(0, 0); r.push([st ? Object.keys(st)[0] : '-', g.ps[0].hand.length - v]);
    }
    const TH = 'Tharxian Horse', g = await game({ deck: Array(9).fill(BIRD), heroes: [{ name: M }, { sur: TH, abil: [MA] }, { sur: TH, abil: [MA] }] }, { hand: ['Quick Attack'], heroes: [{ abil: [KF] }] }, { active: 1, phase: 3 });
    g.on(/Quick/, 'hero-0-1', { kind: 'target' }); await g.play(1, 'Quick Attack', { hero: 0 }); await g.end(); const v = g.ps[0].hand.length; await g.heroFx(0, 0); r.push([TH, g.ps[0].hand.length - v]);
    return r;
  },
  // Skulltop Castle: eine genommene Karte wird auch dann gelöscht, wenn Mizune, Detection, Weird Doll oder Fire Bomb sie vom Brett räumen
  skulltopRaeumer: async () => {
    const r = [], SK = 'Skulltop Castle', nimm = async (karte, a = {}, b = {}) => {
      const g = await game({ area: SK, gold: 30, ...a }, { discard: [karte], ...b }, { phase: 2 }); g.on(/Skulltop/, karte); await g.area(0, 0, SK); await g.play(0, karte, { hero: 0 }); return g;
    };
    const wo = (g, c) => [c, g.ps[1].discardPile.includes(c), g.ps[1].deletedPile.includes(c)];
    let g = await nimm('Booby Trap', { heroes: [{ name: 'Silent Water Mizune' }] }); await g.heroFx(0, 0); r.push(wo(g, 'Booby Trap'));
    g = await nimm('Booby Trap', {}, { hand: ['Detection'], heroes: [{ abil: [MA] }] }); await g.end(); await g.play(1, 'Detection', { hero: 0 }); r.push(wo(g, 'Booby Trap'));
    for (const k of ['Weird Doll', 'Fire Bomb']) { g = await nimm('Trade', { hand: [k] }); g.on(new RegExp(k), 'ability-0-0-0', { kind: 'target' }); await g.play(0, k); r.push([k, ...wo(g, 'Trade')]); }
    return r;
  },
  // Infighting erkennt auch Mut-Ant Royal Guard und Neurotoxic Mut-Ant (beide wählen „a target")
  infightingMutAnts: async () => {
    const r = [];
    for (const c of ['Mut-Ant Royal Guard', 'Neurotoxic Mut-Ant', 'The Oracle of Heaven']) {
      const g = await game({ hand: ['Infighting'], heroes: [{ abil: [MA] }] }, { heroes: [{ sup: [c, BIRD] }] }, { phase: 2 });
      r.push([c, await g.play(0, 'Infighting', { hero: 0 }), g.hp(1, 0, 1), !!g.inst(1, 0, 1)?.counters?.stunned]);
    }
    return r;
  },
  // Divine Gift of Time holt auch eine zweite Divine Gift of Time zurück, die gerade in die Ablage kam; die gespielte bleibt dort und fragt nicht noch einmal
  giftOfTimeZweite: async () => {
    const GT = 'Divine Gift of Time', g = await game({ hand: [GT], rawDeck: ['Quick Attack', BIRD, GT, 'Fireball', BIRD, BIRD, BIRD, BIRD], heroes: [{ abil: [MA], sup: ['The Oracle of Heaven'] }] }, {}, { phase: 2 });
    g.on(/Oracle/, 'Haste'); await g.creature(0, 0, 0); return [g.ps[0].hand.filter(c => c !== 'Quick Attack'), g.ps[0].discardPile, zahl(g, /Gift of Time/)];
  },
  // Aurora Borealis bietet als dritten Spell nur an, was ohne die beiden gelöschten wirkbar ist (You are the Chosen One!!!, Divine Gift of Magic); mit passender Handkarte gehen beide weiter
  auroraDritterSpell: async () => {
    const r = [], CO = 'You are the Chosen One!!!', GM = 'Divine Gift of Magic', AU = 'Aurora Borealis';
    for (const [w, hand] of [[[CO, 'Fireball', 'Icebolt'], []], [[GM, 'Test Flight', CO], []], [[CO, 'Heal', 'Icebolt'], ['Fireball']], [[GM, 'Fireball', 'Icebolt'], ['Compulsory Body Swap']]]) {
      const g = await game({ hand: [AU, ...hand], deck: [...w, BIRD, 'Haste'], heroes: [{ hp: 300, abil: [MA, DM, SU] }] }, {}, { phase: 3 }); let bietet = null, plaetze = null;
      g.on(/Aurora/, w, { kind: 'cardGalleryMulti' }); g.on(/Aurora/, (ep) => { bietet = ep.cards.map(c => c.name); return hand.length ? { cardName: w[0], source: 'hand' } : { cancelled: true }; }, { kind: 'cardGallery' });
      g.on(/Gift/, (ep) => { plaetze = ep.eligibleIndices.map(i => g.ps[0].hand[i]); return { cardName: hand[0], handIndex: g.ps[0].hand.indexOf(hand[0]) }; }); sofort(g, 'Fireball'); g.on(/Fireball/, ['hero-1-0', 'hero-1-1'], { kind: 'target' });
      await g.play(0, AU, { hero: 0 }); r.push([bietet, plaetze, g.ps[0].deletedPile, g.hp(1, 0)]);
    }
    return r;
  },
  // Verdeckt liegende Surprises sind keine Handkarten: Mana Absorbing Crystal auf der Hand verteuert sie nicht, Ethan, the Prodigy senkt sie nicht; Spider Hive wirkt weiter
  surpriseStufeBrett: async () => {
    const lauf = async (sur, abil, o = {}) => {
      const g = await game({ hand: o.hand || [], area: o.area, heroes: [{ name: 'Zamorin, the Spice Rajah', sur, abil: [abil], sup: [o.sup || BIRD] }] }, { hand: ['Quick Attack'], heroes: [{ abil: [KF] }] }, { active: 1, phase: 3 });
      g.on(/Quick/, 'hero-0-0', { kind: 'target' }); await g.play(1, 'Quick Attack', { hero: 0 }); return g.prompts.filter(p => p.pi === 0 && p.kind === 'confirm').length;
    };
    const TH = 'Tharxian Horse', E = 'Ethan, the Prodigy', C = 'Mana Absorbing Crystal', MA2 = MA.slice(1), D1 = ['Destruction Magic'];
    return [await lauf(TH, MA2), await lauf(TH, MA2, { sup: E }), await lauf(TH, MA, { sup: E }), await lauf('Booby Trap', D1), await lauf('Booby Trap', D1, { hand: [C] }), await lauf(TH, MA2, { area: 'Spider Hive', sup: 'Baby Spider' })];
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
