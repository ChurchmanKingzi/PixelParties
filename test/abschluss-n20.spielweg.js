'use strict';
// Hilfsprozess zu `abschluss-n20.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Im Fenster von Ambush the Scout gespielte, selbst negierte Karten verschieben die Hand: Charme 2, Gather Intel, Bottled Flame, Cool Presents und The Root of all Presents treffen trotzdem die gewählte Karte
  handNachAmbush: async () => {
    const r = [], H = (g, p) => g.ps[p].hand.filter(n => n !== 'Quick Attack');
    const mk = (abil, h0 = [], phase = 2) => game({ hand: ["The Master's Plan", ...h0], heroes: [{ abil: [abil, ['Decay Magic', 'Decay Magic', 'Decay Magic']] }, {}, {}] }, { hand: ['Ambush the Scout', 'Bird', 'Cute Cat', 'Hell Fox'], heroes: [{ abil: [['Decay Magic', 'Decay Magic', 'Decay Magic']] }, {}, {}] }, { phase });
    const c = await mk(['Charme', 'Charme']); c.on(/used Charme/, 'Cute Cat'); await c.freeAbility(0, 0, 0); r.push(H(c, 0), H(c, 1), c.ps[1].discardPile);
    const i = await mk(['Magic Arts', 'Magic Arts', 'Magic Arts'], ['Gather Intel'], 3); i.on(/Ambush/, null); i.on(/Gather Intel/, () => ({ handIndex: 2, cardName: 'Cute Cat' }), { kind: 'pickFromOppHand' }); await i.play(0, 'Gather Intel'); r.push(H(i, 0), H(i, 1));
    const b = await mk([], ['Bottled Flame']); b.on(/Bottled/, 'Cute Cat', { p: 1 }); b.on(/Bottled/, null, { p: 0 }); await b.play(0, 'Bottled Flame'); r.push(H(b, 1), b.ps[1].discardPile);
    const gib = (h0, o = {}) => game({ hand: ["The Master's Plan", 'Cute Cat', 'Hell Fox', ...h0], gold: 60, heroes: [{ abil: [['Decay Magic', 'Decay Magic', 'Decay Magic']], ...o }, {}, {}] }, { hand: ['Ambush the Scout', 'Bird'], heroes: [{ abil: [['Decay Magic']] }, {}, {}] }, { phase: 2 });
    const p = await gib(['Cool Presents']); p.on(/Cool Presents/, ['hand-0-1'], { kind: 'target' }); await p.play(0, 'Cool Presents'); r.push(H(p, 0), H(p, 1));
    const w = await gib([], { sup: ['The Root of all Presents', '', ''] }); w.on(/Root/, ['Cute Cat'], { kind: 'handPick' }); await w.creature(0, 0, 0); r.push(H(w, 0), H(w, 1));
    return r;
  },
  // Reverse Trap nimmt eine negierte Unwanted Audience bzw. Jump in the River auf die Hand, Lunar Eclipse löscht sie; die zweite Unwanted Audience wird danach noch angeboten
  audienceNegiert: async () => {
    const r = [], D = ['Decay Magic', 'Decay Magic', 'Decay Magic'];
    for (const [karte, abil] of [['Unwanted Audience', D], ['Jump in the River', ['Fighting', 'Fighting', 'Fighting']]]) {
      const g = await game({ hand: [karte, ...(karte === 'Unwanted Audience' ? [karte] : [])], heroes: [{ abil: [abil] }, {}, {}] }, { heroes: [{ abil: [D], sur: 'Reverse Trap', sup: ['Skeleton Archer', '', ''] }, {}, {}] }, { phase: 2 });
      await g.end(); r.push(g.ps[1].hand.includes(karte), g.ps[0].discardPile, await g.creature(1, 0, 0));
    }
    const l = await game({ hand: ['Unwanted Audience'], heroes: [{ abil: [D] }, {}, {}] }, { heroes: [{ abil: [['Magic Arts']], sur: 'Lunar Eclipse', sup: ['Skeleton Archer', 'Lunatic Cycle - Crescent Moon', ''] }, {}, {}] }, { phase: 2 });
    await l.end(); r.push(l.ps[0].discardPile, l.ps[0].deletedPile);
    return r;
  },
  // Unwanted Audience und Dive Down sind gespielte Spells (Zähler); sie, Reverse Trap und Lunar Eclipse verbrauchen ein Forbidden Grimoire, ohne das sie nicht spielbar wären
  grimoireOhneAktion: async () => {
    const r = [], G = 'Forbidden Grimoire of a Forgotten Sorceress', nur = (h) => [h, { hp: 0 }, { hp: 0 }];
    const a = await game({ hand: ['Unwanted Audience'], heroes: nur({ sup: [G, '', ''] }) }, { heroes: [{ sup: ['Skeleton Archer', '', ''] }, {}, {}] }, { phase: 2 }); await a.end(); r.push(a.sup(0)[0][0], a.ps[0].spellsPlayedThisTurn);
    const d = await game({ hand: ['Dive Down'], area: 'Dark Ocean', heroes: nur({ sup: [G, '', ''] }) }, {}, { phase: 2 }); await d.end(); r.push(d.sup(0)[0][0], d.ps[0].spellsPlayedThisTurn);
    const t = await game({ hand: ['Quick Attack'], heroes: nur({ abil: [['Fighting']], sup: [G, '', ''], sur: 'Reverse Trap' }) }, { heroes: [{ abil: [['Destruction Magic']], sur: 'Booby Trap' }, {}, {}] }, { phase: 3 }); t.on(/Quick/, 'hero-1-0', { kind: 'target' }); await t.play(0, 'Quick Attack'); r.push(t.sup(0)[0][0], t.ps[0].hand.includes('Booby Trap'));
    const l = await game({ heroes: nur({ sup: [G, 'Lunatic Cycle - New Moon', ''], sur: 'Lunar Eclipse' }) }, { hand: ['Wheels'] }, { active: 1, phase: 2 }); await l.play(1, 'Wheels'); r.push(l.sup(0)[0], l.ps[1].deletedPile);
    return r;
  },
  // Dark Deal antwortet auf Biomancy Tokens (sie wählen ein Ziel), nicht aber auf Hammer Skeleton (Area), The Weather Orchestra (Artifact) und Super Fan; Spirit of the Forbidden Grimoire darf Tokens nutzen
  darkDealZiele: async () => {
    const r = [], D = { hand: ['Dark Deal'], heroes: [{ abil: [['Decay Magic']] }, {}, {}] };
    const g = await game({ hand: ['Healing Potion'], heroes: [{ hp: 300, abil: [['Biomancy', 'Biomancy']], sup: ['Spirit of the Forbidden Grimoire', '', ''] }, {}, {}] }, D, { phase: 2 });
    await g.play(0, 'Healing Potion'); await g.end(); await g.end(); g.on(/Biomancy Token/, 'hero-0-1', { p: 1, kind: 'target' }); await g.creature(0, 0, 1); r.push(g.find(/Dark Deal/).length, g.hp(0, 1));
    for (const [n, o] of [['Hammer Skeleton', { area: 'Tree of Golden Apples' }], ['The Weather Orchestra', { heroes: [{ abil: [['Decay Magic']], sup: ['Vampiric Sword', '', ''] }, {}, {}] }], ['Super Fan', {}]]) {
      const h = await game({ heroes: [{ sup: [n, '', ''] }, {}, {}] }, { ...D, ...o }, { phase: 2 }); const lief = await h.creature(0, 0, 0); r.push(lief, h.find(/Dark Deal/).length, h.ps[1].discardPile);
    }
    const s = await game({ hand: ['Healing Potion'], heroes: [{ hp: 300, abil: [['Biomancy', 'Biomancy']], sup: ['Spirit of the Forbidden Grimoire', '', ''] }, {}, {}] }, {}, { phase: 2 });
    await s.play(0, 'Healing Potion'); await s.end(); await s.end(); s.on(/Spirit of the F/, ['equip-0-0-1']); s.on(/Biomancy Token/, 'hero-1-0', { kind: 'target' }); r.push(await s.creature(0, 0, 0), s.hp(1, 0));
    return r;
  },
  // Schickt Barrel Home einen Hell Fox in die Ablage, ist er nicht besiegt: er wird nicht gelöscht (auch nicht durch Spirit of the Super-Killing Knife)
  fassOhneNiederlage: async () => {
    const r = [];
    for (const [opfer, gegner] of [['Hell Fox', ''], ['Bird', 'Spirit of the Super-Killing Knife']]) {
      const g = await game({ heroes: [{ sup: [opfer, 'Cute Cat', 'Cute Cat'] }, {}, {}] }, { hand: ['Barrel Home'], heroes: [{ abil: [['Decay Magic', 'Decay Magic', 'Decay Magic']], sup: [gegner, '', ''] }, {}, {}] }, { active: 1, phase: 3 });
      g.on(/Barrel/, 'equip-0-0-0', { kind: 'target' }); await g.play(1, 'Barrel Home'); r.push(g.ps[0].discardPile, g.ps[0].deletedPile);
    }
    return r;
  },
  // Fällt der Wirt der angelegten Fern, kehrt sie zurück: Quetzahuitl kommt nicht (der Spieler hätte nicht verloren)
  quetzaFern: async () => {
    const g = await game({ hand: ['Quetzahuitl, Receiver of Sacrifices'], heroes: [{ name: 'Fern, the Liberated Fairy', hp: 300 }, { hp: 50 }, { hp: 0 }] }, { hand: ['Fireball'], heroes: [{ abil: [['Destruction Magic', 'Destruction Magic']] }, {}, {}] }, { phase: 2 });
    await g.heroFx(0, 0); await g.end(); await g.phase(3); g.on(/Fireball/, ['hero-0-1'], { kind: 'target' }); await g.play(1, 'Fireball');
    return [g.ps[0].hand.filter(n => /Quetza/.test(n)).length, g.ps[0].heroes[0].name, g.hp(0, 0), g.gs.result || null];
  },
  // Crum: der getauschte Double Spell wird am Zugende auch dann gelöscht, wenn er gespielt und aus der Ablage zurückgeholt wurde; eine gleichnamige andere Kopie bleibt
  crumZurueckgeholt: async () => {
    const r = [];
    for (const [holt, ablage] of [['Magic Sapphire', ['Icebolt']], ['Elixir of Mana', ['Icebolt']], ['Magic Sapphire', ['Icebolt', 'Icebolt']], ['Renewable Energy', ['Icebolt']]]) {
      const g = await game({ hand: ['Bird', holt], discard: ablage, heroes: [{ abil: [['Destruction Magic', 'Destruction Magic']], sup: ['Crum, the Class Pet', '', ''] }, {}, {}] }, {}, { phase: 2 });
      g.on(/Crum/, ['Bird'], { kind: 'handPick' }); await g.creature(0, 0, 0); await g.phase(3); g.on(/Icebolt/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Icebolt');
      g.on(/Magic Sapphire/, 'Icebolt', { kind: 'cardGallery' }); g.on(/keep Magic/, null); g.on(/Elixir of Mana|Renewable/, ['Icebolt']); await g.play(0, holt); const n = (l) => l.filter(x => x === 'Icebolt').length;
      r.push(n(g.ps[0].hand)); await g.end(); r.push([n(g.ps[0].hand), n(g.ps[0].discardPile), n(g.ps[0].deletedPile)]);
    }
    return r;
  },
  // Ambush the Scout darf auch mitten in einem Reaktionsfenster antworten: auf den Abwurf durch eine andere Ambush the Scout und auf Loot the Leftovers
  ambushGegenAmbush: async () => {
    const D = [['Decay Magic']], g = await game({ hand: ['Magic Amber', 'Ambush the Scout', 'Bird', 'Bird'], heroes: [{ abil: D }, {}, {}] }, { hand: ['Ambush the Scout', 'Cute Cat', 'Cute Cat', 'Hell Fox'], heroes: [{ abil: D }, {}, {}] }, { phase: 2 });
    g.on(/keep Magic Amber/, null); await g.play(0, 'Magic Amber');
    const l = await game({ hand: ['Fireball', 'Loot the Leftovers'], heroes: [{ abil: [['Destruction Magic', 'Destruction Magic'], ['Decay Magic']] }, {}, {}] }, { hand: ['Ambush the Scout', 'Bird', 'Cute Cat'], heroes: [{ abil: D }, { hp: 10 }, {}] }, { phase: 3 });
    l.on(/Fireball/, 'hero-1-1', { kind: 'target' }); await l.play(0, 'Fireball');
    return [g.ps[0].hand.filter(n => n === 'Bird').length, g.ps[1].hand, g.ps[0].discardPile.filter(n => n === 'Ambush the Scout').length, l.ps[1].hand, l.find(/Loot the Leftovers.*Pick/).length];
  },
  // Poisoned Meat: das Bild erscheint auf der Brettseite einer zeitweise übernommenen Creature
  fleischBild: async () => {
    const g = await game({ hand: ['Poisoned Meat'] }, { heroes: [{ sup: ['Skeleton Archer', '', ''] }, {}, {}] }, { phase: 2 });
    await g.run(g.e.actionStealCreature(0, g.inst(1, 0, 0), {})); await g.play(0, 'Poisoned Meat');
    const ev = g.events[0].map(x => x[1]).find(d => d?.type === 'poison_skulls'); return [ev?.owner, ev?.heroIdx, g.hp(1, 0, 0)];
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
