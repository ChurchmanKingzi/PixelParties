'use strict';
// Hilfsprozess zu `trials-5a.test.js` (kein eigener Test): leichte Fehler aus „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Wendy, the Shy Girl: ohne mögliche Beschwörung (volle Zonen, keine Schule, gefrorener Hero, Sperre) kein Angebot; zwei Kopien fragen nach einem Nein nur einmal
  wendyAngebot: async () => {
    const r = [], W = 'Wendy, the Shy Girl', eis = { frozen: { appliedTurn: 5, appliedBy: 1 } };
    for (const [hero, zwei, x] of [[{ abil: [SM], sup: [BIRD] }], [{ abil: [SM], sup: x3(BIRD) }, { sup: [BIRD] }], [{ sup: [BIRD] }], [{ abil: [SM], sup: [BIRD], st: eis }], [{ abil: [SM], sup: [BIRD] }, null, 'sperre'], [{ abil: [SM], sup: [BIRD] }, null, 'nein']]) {
      const g = await game({ hand: [W, W], heroes: [hero, zwei || null, null] }); if (x === 'sperre') g.ps[0].summonLocked = true; if (x === 'nein') g.on(/Wendy/, 'no', { always: true });
      await g.run(g.e.actionMoveCard(g.inst(0, zwei ? 1 : 0, 0), 'hand', -1, -1, { sourceOwner: 0 })); await g.settle(); r.push([zahl(g, /Summon Wendy/), g.sup(0).flat().includes(W)]); }
    return r;
  },
  // Ethan, the Prodigy: zwei Kopien auf der Hand fragen nach einem Nein nur einmal; unter einer Beschwörungssperre auch über einen übernommenen Hero kein Angebot
  ethanAngebot: async () => {
    const r = [], C = 'Ethan, the Prodigy', M = 'Mission of the Light Brigade';
    for (const x of ['ja', 'nein', 'sperre']) { const g = await game({ hand: [M, C, C], heroes: [{ abil: [SU, SU, SM], sup: x === 'sperre' ? x3(BIRD) : [] }, null, null] }, { heroes: [{ abil: [SM] }] });
      if (x === 'sperre') { await klau(g, 0, 1, 0); g.ps[0].summonLocked = true; } if (x === 'nein') g.on(/Ethan/, 'no', { always: true });
      await g.phase(3); r.push([await g.play(0, M, { hero: 0 }), zahl(g, /Summon Ethan/), g.ps[0].hand.filter(c => c === C).length]); }
    return r;
  },
  // Celia, the Class Clown und Shamanic Curse: überlebt der Spell, trägt er die höhere Stufe bis zum Ende seiner Auflösung (Iceage bietet mit 4 Schulen die Stufe 5 nicht mehr an, bei Lord Mithuru kostet sie 1 mehr)
  celiaStufe: async () => {
    const r = [];
    for (const x of [null, 'celia', 'fluch']) for (const held of [undefined, 'Lord Mithuru, the Rotten Mastermind']) { const g = await game({ hand: ['Iceage'], heroes: [{ name: held, abil: [DE, held ? [] : ['Magic Arts']] }] }, { hand: x === 'fluch' ? ['Shamanic Curse'] : [], heroes: [{ abil: [SM, DE], sup: x === 'celia' ? ['Celia, the Class Clown'] : [] }] }, { phase: 3 });
      await g.play(0, 'Iceage', { hero: 0 }); r.push([x, zahl(g, /Celia|Shamanic/), g.find(/Iceage \|/).map(p => p.ep?.confirmLabel), !!g.ps[1].heroes[0].statuses.frozen]); }
    return r;
  },
  // Crum, the Class Pet: am Zugende wird nur die geholte Kopie gelöscht — liegt sie gesetzt auf dem Brett oder im Deck, bleibt eine gleichnamige andere in der Ablage; liegt sie selbst in der Ablage oder Hand, geht sie
  crumKopie: async () => {
    const r = [], AG = 'Anti Grav Trap';
    for (const x of ['gesetzt', 'abgeworfen', 'hand', 'deck']) { const g = await game({ hand: [BIRD, AG], discard: [AG], heroes: [{ abil: [SM, DE, MA], sup: ['Crum, the Class Pet'] }, null, null] });
      g.on(/exchange/, [BIRD]); await g.creature(0, 0, 0); const k = +Object.keys(g.ps[0]._handLoeschenAmZugende)[0];
      const weg = (i) => { g.on(/iscard/, { handIndex: i, cardName: AG }); return g.run(g.e.actionPromptForceDiscard(0, 1, { source: 'x', selfInflicted: true })); };
      if (x === 'gesetzt') { await g.play(0, AG, { hero: 0, set: true, handIndex: k }); await weg(g.ps[0].hand.indexOf(AG)); } if (x === 'abgeworfen') await weg(k); if (x === 'deck') { g.ps[0].hand.splice(k, 1); g.ps[0].mainDeck.push(AG); await weg(g.ps[0].hand.indexOf(AG)); }
      await g.end(); r.push([x, k, g.ps[0].hand, g.ps[0].discardPile, g.ps[0].deletedPile, g.ps[0].surpriseZones[0]]); }
    return r;
  },
  // Cute Familiar: ihr Effekt leuchtet nur, wenn ein Hero mit Charme 2 wirklich etwas tun könnte (Handkarte, Ability mit Aktionskosten; auch ein übernommener Hero)
  familiarNutzlos: async () => {
    const r = [], F = 'Cute Familiar', CH = ['Charme', 'Charme'];
    for (const [hand, abil, nimm] of [[[BIRD], [SM, CH, []]], [['Fireball'], [SM, CH, []]], [[], [SM, CH, ['Adventurousness']]], [['Fireball'], [[], [], []], [DM, CH, []]], [['Celia, the Class Clown'], [[], [], []], [DM, CH, []]]]) {
      const g = await game({ rawDeck: [...x3('Coffee'), ...x3('Coffee')], hand, heroes: [{ abil, sup: [F] }, null, null] }, { heroes: [{ abil: nimm || [] }] }); if (nimm) await klau(g, 0, 1, 0); await g.settle();
      const a = g.state[0].activatableCreatures.find(c => c.cardName === F)?.canActivate; g.on(/Cute Familiar/, 'no', { always: true }); await g.creature(0, 0, 0); r.push([a, zahl(g, /Cute Familiar/)]); }
    return r;
  },
  // Beato, the Eternal Butterfly: der Aufstiegsbonus nimmt jeden Namen nur einmal an und nur Karten aus der Auswahl
  beatoVerschieden: async () => {
    const r = [], B = 'Beato, the Eternal Butterfly';
    for (const wahl of [['Icebolt', 'Icebolt'], ['Icebolt', BIRD], ['Quick Attack', BIRD]]) { const g = await game({ hand: [], deck: ['Icebolt', 'Icebolt', BIRD], heroes: [{ name: B }, null, null] });
      g.on(/Ascension Bonus/, { selectedCards: wahl }); await g.run(require('../cards/effects/beato-the-eternal-butterfly.js').onAscensionBonus(g.e, 0, 0)); await g.settle(); r.push(g.ps[0].hand); }
    return r;
  },
  // Difficulty Lever: auch ein übernommener Hero steht als Wirker zur Wahl, und wirkt, wenn die eigenen nicht handeln können
  hebelUebernommen: async () => {
    const r = [], eis = { frozen: { appliedTurn: 4, appliedBy: 1 } }, L = 'Difficulty Lever';
    for (const st of [null, eis]) { const g = await game({ hand: [L, 'Fireball'], heroes: [{ st }, { st }, { st }] }, { heroes: [{ abil: [SM] }] }); if (st) g.ps[0].heroes.forEach(h => { h.statuses.frozen = eis.frozen; }); await klau(g, 0, 1, 0); await g.settle();
      g.on(/Which Hero/, ['hero-1-0']); g.on(/Fireball \|/, ['hero-1-1', 'hero-1-2']); const ok = await g.play(0, L); r.push([ok, g.find(/Which Hero/).map(p => p.ids), g.hp(1, 1), g.hp(1, 2), g.ps.map(p => p.discardPile), g.ps[0].hand]); }
    return r;
  },
  // Accidental Dodge / Test Flight: ein Hero, der dem Treffer schon entgeht, wird für eine zweite Kopie nicht mehr angeboten; ein zweiter Hero im selben Treffer schon
  dodgeZweiteKopie: async () => {
    const r = [], L = [['Fighting'], x3('Luck'), []];
    for (const [karte, angriff, helden, ziele] of [['Accidental Dodge', 'Quick Attack', [{ abil: L }], ['hero-1-0']], ['Accidental Dodge', 'Fireball', [{ abil: L }, { abil: L }], ['hero-1-0', 'hero-1-1']], ['Test Flight', 'Quick Attack', [{ abil: [MA] }], ['hero-1-0']]]) {
      const g = await game({ hand: [angriff], heroes: [{ abil: [['Fighting'], DM] }] }, { heroes: helden, hand: x3(karte) }, { phase: 3 }); g.on(new RegExp(`^${angriff}`), ziele).on(new RegExp(karte), 'yes', { p: 1, always: true });
      await g.play(0, angriff, { hero: 0 }); r.push([g.ps[1].hand.length, g.ps[1].discardPile.length, g.hp(1, 0), g.hp(1, 1)]); }
    return r;
  },
  // Pet Snake: ihr Effekt leuchtet nur mit einem vergifteten Ziel; geblendet nur mit einem eigenen (auch einem übernommenen Hero)
  schlangeZiel: async () => {
    const r = [], P = { st: { poisoned: { stacks: 1, appliedBy: 1 } } }, S = 'Pet Snake';
    for (const [wer, blind, nimm] of [[null, 0], [1, 0], [0, 0], [1, 1], [0, 1], [1, 1, 1]]) { const g = await game({ heroes: [{ ...(wer === 0 ? P : {}), sup: [S] }, null, null] }, { heroes: [wer === 1 ? P : {}] });
      if (nimm) await klau(g, 0, 1, 0); if (blind) await g.run(g.e.applyCreatureStatus(g.inst(0, 0, 0), 'blinded', { sourceOwner: 1, duration: 3, source: 'x' })); g.e.sync(); await g.settle(); r.push(!!g.state[0].activatableCreatures.find(c => c.cardName === S)?.canActivate); }
    return r;
  },
  // Santa Klaus: geliehen gilt seine eigene Negation, nicht die des eigenen Heroes auf demselben Platz (zwei weitere Karten nötig)
  santaGeliehen: async () => {
    const r = [], neg = { negated: { appliedTurn: 5, appliedBy: 1 } };
    for (const [eigen, hand] of [[neg, 1], [neg, 2], [null, 1]]) { const g = await game({ hand: ['Fireball', ...Array(hand).fill('Beer')], rawDeck: x3('Beer'), heroes: [{ hp: 999 }] }, { heroes: [{ name: 'Santa Klaus', abil: [DM] }] }); await klau(g, 0, 1, 0); await g.phase(3);
      if (eigen) g.ps[0].heroes[0].statuses.negated = eigen.negated; g.ps[0].hand.length = hand + 1; g.on(/^Fireball/, ['hero-1-1']); r.push([await g.play(0, 'Fireball', { hero: 0, heroOwner: 1, charmedOwner: 1 }), g.ps[1].hand.length]); }
    return r;
  },
  // Barrel Home: die unverrückbare Divine Gift of Coolness steht nicht zur Wahl, eine andere Karte geht und die Zone schließt sich
  fassCoolness: async () => {
    const C = 'Divine Gift of Coolness', g = await game({ hand: [C], heroes: [{ abil: [['Fighting'], SU, SM], sup: ['', BIRD, 'Cute Dog'] }] }, { hand: ['Barrel Home'], heroes: [{ abil: [DE] }] });
    g.on(/Coolness/, ['hero-0-0']); await g.play(0, C, { hero: 0 }); await g.end(); await g.phase(3); g.on(/Barrel Home/, ['equip-0-0-0']); await g.play(1, 'Barrel Home', { hero: 0 });
    return [g.find(/Barrel Home/).map(p => p.ids), g.sup(0, 0), g.ps[0].discardPile];
  },
  // Reine Such-Karten (Divine Gift of Creation …) sind bei leerem Deck grau, genau wie sie der Server dann ablehnt; mit Karten im Deck nicht
  leeresDeckGrau: async () => {
    const r = [], C = 'Divine Gift of Creation';
    for (const deck of [[], [BIRD, BIRD, BIRD]]) { const g = await game({ hand: [C, BIRD], heroes: [{ abil: [['Fighting'], MA, SU] }] }); g.ps[0].mainDeck.length = 0; g.ps[0].mainDeck.push(...deck); g.e.sync(); await g.settle();
      const grau = g.state[0].players[0].searchLockBlockedCards; g.on(/Creation/, { selectedCards: [BIRD] }); r.push([grau, await g.play(0, C, { hero: 0 })]); }
    return r;
  },
  // Divine Gift of Skill: „Action-locked" bleibt sichtbar, solange der Hero gesperrt ist, auch nach der 4. zusätzlichen Ability; ohne Sperre verschwindet das Abzeichen mit der letzten, die Sperre mit Magic Arts am Wirker
  skillAbzeichen: async () => {
    const r = [], C = 'Divine Gift of Skill', F = ['Fighting', 'Fighting', 'Fighting', 'Friendship', 'Toughness'];
    for (const ma of [[], ['Magic Arts']]) { const g = await game({ hand: [C, ...F, 'Magic Arts'], heroes: [{ abil: [[], [], []] }, { abil: [ma] }] }, {}, { phase: 2 }); g.on(/Skill/, ['hero-0-0']); await g.play(0, C, { hero: 1 });
      const abz = () => { const b = g.state[0].players[0].heroes[0].buffs?.blessed_skill; return b ? [b.remaining, !!b.locked] : null; }; r.push(abz());
      for (const [i, a] of F.entries()) await g.play(0, a, { hero: 0, slot: Math.max(0, i - 2) }); r.push(abz()); if (!ma.length) { await g.play(0, 'Magic Arts', { hero: 1, slot: 0 }); r.push(abz()); } }
    return r;
  },
  // Divine Gift of The Light: die Heilung ist freiwillig (Abbruch heilt nichts, die Gelegenheit des Zuges ist vorbei), und auch Artifact-Creatures stehen zur Wahl
  lichtDarfNein: async () => {
    const r = [], C = 'Divine Gift of The Light', S = 'Brilliant Idea';
    for (const wahl of ['cancel', ['equip-0-0-0']]) { const g = await game({ hand: [C, S, S], heroes: [{ hp: 100, abil: [SU, MA], sup: ['Robird', 'Pollution Token', BIRD] }, { abil: [SU, MA] }, null] }, { heroes: [{}, null, null] }, { phase: 2 });
      await g.play(0, C, { hero: 0 }); await g.phase(3); g.on(/Gift of The Light/, wahl === 'cancel' ? { cancelled: true } : wahl, { always: true }); const rob = g.inst(0, 0, 0); rob.counters.currentHp = 1; await g.play(0, S, { hero: 0 });
      const p = g.find(/Gift of The Light/); r.push([p.length, p[0]?.ids, p[0]?.ep?.config?.cancellable ?? p[0]?.cancellable, g.hp(0, 0), rob.counters.currentHp]); }
    return r;
  },
  // Divine Gift of Equality: zweites Ziel sind nur Heroes und Creatures, keine Ausrüstung, Attachments oder Tokens
  gleichheitZiele: async () => {
    const C = 'Divine Gift of Equality', g = await game({ hand: [C], heroes: [{ hp: 0 }, { abil: [SU], sup: ['Quest of the Chosen One'] }, null] }, { heroes: [{ sup: ['Ancient Tech Infinite Energy Core', BIRD, 'Pollution Token'] }, null, null] }, { phase: 3 });
    g.on(/Equality/, ['hero-0-0']).on(/Equality/, ['equip-1-0-1']); await g.play(0, C, { hero: 1 }); return [g.find(/Equality/).map(p => p.ids), g.hp(0, 0), g.ps[0].discardPile, g.ps[0].hand];
  },
  // Knight of Kings [B] mit Board of Kings: Wise Village Elder leuchtet nicht mit Abilities nur im Deck, Peter Röll bietet keine aus dem Deck an; Handkarten bleiben möglich
  deckZu: async () => {
    const r = [], E = 'Wise Village Elder', P = 'Peter Röll, the Protagonist', K = ['Knight of Kings [B]', 'Rook of Kings [B]'];
    for (const [area, hand] of [['Board of Kings', []], ['Board of Kings', ['Toughness']], [undefined, []]]) { const g = await game({ hand, deck: ['Friendship'], heroes: [{ name: P, abil: [['Summoning Magic'], [], []], sup: [E, BIRD] }, null, null] }, { heroes: [{ sup: K }, null, null], area }, { phase: 2 });
      const an = g.state[0].activatableCreatures.find(c => c.cardName === E)?.canActivate; g.on(/Peter/, 'cancel'); await g.run(g.e.actionDestroyCard({ name: 'x', owner: 1 }, g.inst(0, 0, 1))); await g.settle(); r.push([an, g.find(/Peter/).map(p => (p.ep?.cards || p.cards || []).map(c => c.name + '/' + c.source))]); }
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
