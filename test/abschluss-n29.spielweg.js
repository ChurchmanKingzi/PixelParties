'use strict';
// Hilfsprozess zu `abschluss-n29.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Toras trifft mit Ultimate Destroyer Punch nur die Creature (nie mehr als 1 Ziel), jeder andere Hero auch ihren Hero
  torasFaust: async () => {
    const r = [];
    for (const name of ['Toras, Master of all Weapons', 'Gon, the Frostbringer']) {
      const g = await game({ hand: ['Ultimate Destroyer Punch'], heroes: [{ name, abil: [KF] }, {}, {}] }, { heroes: [{ sup: [BIRD, '', ''] }, {}, {}] }, { phase: 3 });
      await g.run(g.e.runHooks('onGameStart', { _skipReactionCheck: true }));
      await g.play(0, 'Ultimate Destroyer Punch', { hero: 0 }); r.push([g.sup(1)[0][0], g.hp(1, 0)]);
    }
    return r;
  },
  // Kohtas Super-Kill zählt auch bei einem Hero als „defeats a target with an Attack": Explosivo's Sword und Skullmael's Greatsword lösen aus
  kohtaHero: async () => {
    const r = [];
    for (const [sw, ziel] of [["Explosivo's Sword", 'hero-1-0'], ["Explosivo's Sword", 'equip-1-0-0'], ["Skullmael's Greatsword", 'hero-1-0']]) {
      const g = await game({ discard: [BIRD], heroes: [{ name: 'Kohta, Master of Super-Killing', abil: [KF, ['Summoning Magic']], sup: [sw, '', ''] }, {}, {}] }, { heroes: [{ sup: [BIRD, '', ''] }, {}, {}] }, { phase: 3 });
      g.on(/Kohta/, [ziel], { kind: 'target' }); g.on(/Skullmael/, 'no', { kind: 'cardGallery' });
      await g.heroFx(0, 0); r.push([g.hp(1, 0), g.hp(1, 1), g.find(/Skullmael/).length]);
    }
    return r;
  },
  // Jack hat einen Hero besiegt und benutzt danach selbst Alliance: „attach to the user" ist keine Wahl
  jackAllianz: async () => {
    const g = await game({ hand: ['Quick Attack', 'Alliance'], heroes: [{ name: 'Jack, the Crooked Killer', abil: [KF] }, {}, {}] }, { heroes: [{ hp: 30 }, {}, {}] }, { phase: 2 });
    g.on(/Quick Attack/, ['hero-1-0'], { kind: 'target' });
    await g.play(0, 'Quick Attack', { hero: 0 }); await g.phase(3); await g.play(0, 'Alliance', { hero: 0 });
    return [g.hp(1, 0), g.sup(0)[0], g.ps[0].hand.includes('Alliance')];
  },
  // Bow of the Hunt Goddess: der Pfeil aus dem Deck kostet unter Rusting Crystal das Doppelte, wie einer aus der Hand
  bogenPreis: async () => {
    const r = [];
    for (const ausHand of [true, false]) {
      const g = await game({ gold: 20, hand: ['Attack', 'Rusting Crystal', ...(ausHand ? ['Angelfeather Arrow'] : [])], deck: ausHand ? [] : ['Angelfeather Arrow'], heroes: [{ abil: [KF], sup: [ausHand ? '' : 'Bow of the Hunt Goddess', '', ''] }, {}, {}] }, {}, { phase: 3 });
      const vor = g.ps[0].gold; await g.play(0, 'Attack', { hero: 0 }); r.push([vor - g.ps[0].gold, g.hp(1, 0)]);
    }
    return r;
  },
  // Dritter Ferocious Tiger Kick: betäubt auch eine Creature, die gerade erst von einer Negation frei wurde
  trittCreature: async () => {
    const r = [];
    for (const n of [0, 2]) {
      const g = await game({ hand: ['Attack', 'Ferocious Tiger Kick'], heroes: [{ name: 'Null, the Mage Slayer', abil: [KF] }, { abil: [KF] }, {}] }, { heroes: [{ sup: [BIRD, '', ''] }, {}, {}] }, { phase: 3 });
      const i = g.inst(1, 0, 0); i.counters.maxHp = i.counters.currentHp = 900;
      g.on(/Attack|Tiger/, ['equip-1-0-0'], { kind: 'target', always: true });
      await g.play(0, 'Attack', { hero: 0 }); for (let k = 0; k < 4; k++) await g.end();
      await g.phase(3); g.ps[0].attacksPlayedThisTurn = n; await g.play(0, 'Ferocious Tiger Kick', { hero: 1 });
      r.push([!!i.counters.cc_immune, !!i.counters.stunned]);
    }
    return r;
  },
  // Darions Equip-Stapel: Cloak of Edge zählt als Ability, Artifact-Effekte bieten sie in der Rückfrage nicht an
  stapelUmhang: async () => {
    const DR = { name: 'Darion, the Blood-Crazy Groundskeeper', abil: [KF], sup: [['Wanted Poster', 'Cloak of Edge', 'Club of Gobbo'], '', ''] }, r = [];
    for (const [k, eigen] of [['Breaking Strike', true], ['Mine! Mine! Mine!', false], ['Fake Legendary Sword', false]]) {
      const g = await game({ hand: [k], heroes: [eigen ? DR : { abil: [KF] }, {}, {}] }, { heroes: [eigen ? {} : DR, {}, {}] }, { phase: k[0] === 'F' ? 2 : 3 }); let liste = null;
      g.on(/share one Support Zone/, (ep) => { liste = ep.instances.map(i => i.name); return { instId: ep.instances[0].instId }; }, { always: true });
      g.on(/Breaking/, ['equip-0-0-0'], { kind: 'target' }); g.on(/Discarded 1/, null, { kind: 'target' });
      await g.play(0, k, { hero: 0 }); r.push(liste);
    }
    return r;
  },
  // Liegt Cloak of Edge zuunterst im Stapel, bleibt für „any card" die Wahl unter allen Karten des Stapels
  stapelUnten: async () => {
    const DR = { name: 'Darion, the Blood-Crazy Groundskeeper', sup: [['Cloak of Edge', 'Wanted Poster', 'Club of Gobbo'], '', ''] }, r = [];
    for (const name of ['Gon, the Frostbringer', 'Wall Breaker General Ralzish', 'Bad Birthday Girl Cecilia']) {
      const hammer = name[0] === 'G';
      const g = await game({ hand: ['Attack'], heroes: [{ name, abil: [KF], sup: hammer ? ['Earth-Shattering Hammer, Relic of Deri', '', ''] : [BIRD, BIRD, ''] }, {}, {}] }, { heroes: [DR, {}, {}] }, { phase: hammer ? 3 : 2 }); let liste = null;
      g.on(/share one Support Zone/, (ep) => { liste = ep.instances.map(i => i.name); return { instId: ep.instances[2].instId }; }, { always: true });
      g.on(/^Attack/, ['hero-1-0'], { kind: 'target' }); g.on(/Ralzish|Cecilia|Hammer/, ['equip-1-0-0'], { kind: 'target' });
      if (hammer) await g.play(0, 'Attack', { hero: 0 }); else await g.heroFx(0, 0);
      r.push([liste, g.sup(1)[0][0]]);
    }
    return r;
  },
  // Definitely not Andras: Explosivo's Sword explodiert erst, wenn seine Attack alle Ziele getroffen hat (nur sein eigener Kill zieht Karten)
  andrasExplosion: async () => {
    const g = await game({ hand: ['Attack'], heroes: [{ name: 'Definitely not Andras, the Human Weapon', hp: 400, maxHp: 400, abil: [KF], sup: ["Explosivo's Sword", 'Wanted Poster', ''] }, {}, {}] }, { heroes: [{ hp: 90 }, { hp: 180 }, {}] }, { phase: 3 });
    await g.run(g.e.runHooks('onGameStart', { _skipReactionCheck: true }));
    const vor = g.ps[0].hand.length; await g.play(0, 'Attack', { hero: 0 });
    return [g.log(/"damage"/).map(l => l.source), g.ps[0].hand.length - vor, [0, 1, 2].map(i => g.hp(1, i))];
  },
  // Santa Klaus: die gerade auflösende eigene Attack ist keine Reservekarte, mit nur einer weiteren Karte wirkt er keine Reaction
  santaReserve: async () => {
    const r = [];
    for (const n of [1, 2]) {
      const g = await game({ hand: ['Attack', 'Decapitating Strike', ...Array(n).fill(BIRD)], heroes: [{ name: 'Santa Klaus', abil: [KF] }, { abil: [KF] }, {}] }, { heroes: [{ hp: 60 }, {}, {}] }, { phase: 3 });
      g.ps[0].hand.splice(g.ps[0].hand.lastIndexOf('Quick Attack'), 1); g.on(/^Attack/, ['hero-1-0'], { kind: 'target' });
      g.ps[0].heroes[1].atk = 50; await g.play(0, 'Attack', { hero: 1 });
      r.push([g.find(/Decapitating/).some(p => (p.ep?.options || []).some(o => o.id === 'hero-0')), g.ps[1].hand.length]);
    }
    return r;
  },
  // Rakah bekommt für einen geopferten Clone die HP des Vorrats, den er mit seinem Hero teilt
  rakahKlon: async () => {
    const r = [];
    for (const hp of [100, 151]) {
      const g = await game({ heroes: [{ name: 'Rakah, the Loan Shark', abil: [['Occultism']] }, { hp, sup: ['Clone', '', ''] }, {}] }, {}, { phase: 2 });
      g.on(/Sacrifice a Creature/, ['equip-0-1-0'], { kind: 'target' }); await g.freeAbility(0, 0, 0); r.push(g.ps[0].heroes[0].atk);
    }
    return r;
  },
  // Xiong und Looting: liegt die Karte in beiden Ablagen, wählt der Spieler, aus welcher er sie nimmt
  beideAblagen: async () => {
    const r = [];
    const g = await game({ hand: ['Attack'], discard: ['Beer'], heroes: [{ name: 'Xiong, the Bamboo Guardian', abil: [KF] }, {}, {}] }, { discard: ['Beer'], heroes: [{ hp: 50 }, {}, {}] }, { phase: 3 });
    g.on(/^Attack/, ['hero-1-0'], { kind: 'target' }); g.on(/Xiong/, (ep) => { const c = ep.cards.find(x => x.labelSide === 'opp') || ep.cards[0]; return { cardName: c.name, source: c.source }; }, { kind: 'cardGallery' });
    await g.play(0, 'Attack', { hero: 0 }); r.push([g.find(/Xiong/)[0].ep.cards.length, g.ps[0].discardPile.includes('Beer'), g.ps[1].discardPile.includes('Beer')]);
    const h = await game({ hand: ['Attack', 'Looting'], discard: ['Club of Gobbo'], heroes: [{ abil: [KF, SU] }, {}, {}] }, { discard: ['Club of Gobbo'], heroes: [{ hp: 30 }, {}, {}] }, { phase: 3 });
    h.on(/^Attack/, ['hero-1-0'], { kind: 'target' }); h.on(/Looting/, (ep) => { const c = ep.cards.find(x => x.labelSide === 'me') || ep.cards[0]; return { cardName: c.name, source: c.source }; }, { kind: 'cardGallery' });
    await h.play(0, 'Attack', { hero: 0 }); r.push([h.find(/Choose an Equip/)[0]?.ep.cards.length, h.ps[0].discardPile.includes('Club of Gobbo'), h.ps[1].discardPile.includes('Club of Gobbo')]);
    return r;
  },
  // Attack of a God: liegt nur Gigalopolis, ist die Karte grau (0 Areas, keine Wirkung)
  gottGigalopolis: async () => {
    const r = [];
    for (const area of ['Gigalopolis, the Mega-City', 'Blood Rock']) {
      const g = await game({ hand: ['Attack of a God'], area, heroes: [{ abil: [KF] }, {}, {}] }, {}, { phase: 3 });
      r.push([g.state[0].blockedSpells.includes('Attack of a God'), await g.play(0, 'Attack of a God', { hero: 0 }), g.hp(1, 0)]);
    }
    return r;
  },
  // Schadensvorschau: Definitely not Andras zeigt höchstens 100, ein Grundschaden von 0 zeigt den Bonus von The Master's Sword
  vorschau: async () => {
    const r = [];
    for (const [name, k, sw] of [['Definitely not Andras, the Human Weapon', 'Golem Smash', ''], ['Rakah, the Loan Shark', 'Quick Attack', "The Master's Sword"], ['Gon, the Frostbringer', 'Attack', '']]) {
      const g = await game({ hand: [k], heroes: [{ name, abil: [KF], sup: [sw, '', ''] }, {}, {}] }, { heroes: [{}, {}, {}] }, { phase: 3 });
      await g.run(g.e.runHooks('onGameStart', { _skipReactionCheck: true })); g.on(/Golem/, { optionId: '10' }, { kind: 'optionPicker' }); await g.play(0, k, { hero: 0 });
      r.push([g.prompts.find(p => p.kind === 'target').msg, 400 - g.hp(1, 0)]);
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
