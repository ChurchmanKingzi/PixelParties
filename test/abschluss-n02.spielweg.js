'use strict';
// Hilfsprozess zu `abschluss-n02.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Deepsea-Creature in eine leere Zone: nur ein Hero mit der Stufe, auch wenn anderswo ein Tauschkandidat liegt (Handspiel, Coffee)
  leereZone: async () => {
    const r = [], W = 'Deepsea Werewolf', SM2 = ['Summoning Magic', 'Summoning Magic'];
    for (const [abil, st] of [[[], {}], [[SM2], {}], [[SM2], { frozen: { appliedTurn: 5, appliedBy: 1, duration: 3 } }]]) {
      const g = await game({ hand: [W], heroes: [{ sup: ['Deepsea Mummy'] }, { abil, st }] }, {}, { phase: 3 }); const leer = await g.play(0, W, { hero: 1, slot: 0 });
      r.push([leer, leer || await g.play(0, W, { hero: 0, slot: 0 })]);
    }
    for (const sup of [[], ['Deepsea Mummy']]) {
      const g = await game({ hand: ['Coffee', W, 'Bird'], gold: 30, heroes: [{ sup: ['Deepsea Mummy'] }, { sup, st: { poisoned: { appliedTurn: 3, appliedBy: 1, stacks: 1 } } }] }, {}, { phase: 2 }); let angebot = null;
      g.on(/./, (ep) => { angebot = angebot || ep.eligibleCards; return ep.eligibleCards.includes(W) ? { cardName: W, handIndex: g.ps[0].hand.indexOf(W), heroIdx: 1, zoneSlot: 0 } : null; }, { kind: 'heroAction', always: true });
      g.on(/Coffee/, 'hero-0-1', { kind: 'target' }); await g.play(0, 'Coffee'); r.push([angebot, g.sup(0)[1][0]]);
    }
    return r;
  },
  // Deepsea Primordium: die Zusatzbeschwörung bleibt, wenn es noch im selben Zug auf die Hand zurückgeht (Monstrosity kopiert sie dann dazu)
  primordium: async () => {
    const r = [], SM1 = ['Summoning Magic'];
    for (const kopie of ['yes', 'no']) {
      const g = await game({ hand: ['Deepsea Primordium', 'Deepsea Monstrosity', 'Deepsea Pirate', 'Deepsea Zombie'], heroes: [{ sup: ['Deepsea Mummy', 'Deepsea Reaper'] }, { abil: [SM1] }] }, {}, { phase: 2 });
      g.on(/additional action/, 'yes', { kind: 'confirm' }); g.on(/additional action/, kopie, { kind: 'confirm' }); g.on(/Pick a Deepsea/, { heroIdx: 0, slotIdx: 0, owner: 0 }, { kind: 'zonePick' });
      await g.play(0, 'Deepsea Primordium', { hero: 0, slot: 0 }); await g.play(0, 'Deepsea Monstrosity', { hero: 0, slot: 1 });
      r.push([await g.play(0, 'Deepsea Pirate', { hero: 1, slot: 0 }), await g.play(0, 'Deepsea Zombie', { hero: 1, slot: 1 })]);
    }
    return r;
  },
  // Null Zone: eine zweite verlängert die Frist der noch genullten Creatures und Heroes
  nullZone: async () => {
    const g = await game({ hand: ['Null Zone', 'Null Zone', 'Coffee'], gold: 30, heroes: [{ abil: [['Magic Arts']] }] }, { hand: ['Fireball'], heroes: [{ abil: [['Destruction Magic', 'Destruction Magic']], sup: ['Pollution Piranha'] }] }, { phase: 2 });
    await g.play(0, 'Null Zone', { hero: 0 }); await g.end(); await g.end(); g.on(/Coffee/, 'hero-0-0', { kind: 'target' }); g.on(/Coffee/, null, { kind: 'heroAction' }); await g.play(0, 'Coffee');
    const r = [await g.play(0, 'Null Zone', { hero: 0 })]; await g.end(); r.push(await g.creature(1, 0, 0)); await g.phase(3); r.push(await g.play(1, 'Fireball', { hero: 0 }));
    await g.end(); await g.end(); r.push(await g.creature(1, 0, 0)); return r;
  },
  // Deepsea Succubus und Spirit of the Heart Bow gegen Boris: beschwörbar, nur die Übernahme entfällt — auch wenn Monstrosity sie kopiert
  boris: async () => {
    const r = [];
    for (const name of ['Boris, the Guardian of Blackport', 'Gon, the Frostbringer']) {
      const g = await game({ hand: ['Deepsea Succubus', 'Deepsea Monstrosity'], heroes: [{ sup: ['Deepsea Mummy', 'Deepsea Pirate'] }] }, { heroes: [{ name, sup: ['Bird'] }] }, { phase: 2 });
      g.on(/enemy target/, 'equip-1-0-0', { kind: 'target', always: true }); r.push(await g.play(0, 'Deepsea Succubus', { hero: 0, slot: 0 }), g.inst(1, 0, 0).controller);
      g.on(/Pick a Deepsea/, { heroIdx: 0, slotIdx: 0, owner: 0 }, { kind: 'zonePick' }); await g.play(0, 'Deepsea Monstrosity', { hero: 0, slot: 1 }); r.push(g.sup(0)[0], g.inst(1, 0, 0).controller);
    }
    const h = await game({ hand: ['Spirit of the Heart Bow'], heroes: [{ abil: [SM], sup: ['Heart-Shaped Bow, the Final Proof of Cuteness'] }] }, { heroes: [{ name: 'Boris, the Guardian of Blackport', sup: ['Bird'] }] }, { phase: 3 });
    r.push(await h.play(0, 'Spirit of the Heart Bow', { hero: 0, slot: 1 })); await h.end(); await h.end(); r.push(await h.creature(0, 0, 1), h.sup(1)[0][0]);
    return r;
  },
  // Deepsea Werewolf, Deepsea Siren und Blood Moon under the Sea: die Zielwahl ist Pflicht
  pflichtwahl: async () => {
    const r = [];
    for (const n of ['Deepsea Werewolf', 'Deepsea Siren', 'Deepsea Pirate']) { const g = await game({ hand: [n], heroes: [{ sup: ['Deepsea Mummy', 'Blood Moon under the Sea'] }] }, {}, { phase: 2 });
      await g.play(0, n, { hero: 0, slot: 0 }); r.push(g.prompts.filter(p => p.kind === 'target').map(p => [p.title, p.cancellable])); }
    return r;
  },
  // Pyroblast und Sun Beam in der ersten Runde: auch geschützte Ziele sind gewählt und kosten ihren Pollution Token
  ersteRunde: async () => {
    const r = [];
    for (const [c, ids] of [['Pyroblast', ['hero-1-0', 'hero-1-1']], ['Pyroblast', ['hero-1-0', 'hero-0-0']], ['Sun Beam', ['equip-1-0-0', 'equip-1-0-1']]]) {
      const g = await game({ hand: [c], heroes: [{ abil: [['Destruction Magic', 'Destruction Magic']] }] }, { heroes: [{ sup: ['Bird', 'Bird'] }] }, { first: true, phase: 3 });
      g.on(/Select up to|Send up to/, ids, { kind: 'target' }); await g.play(0, c, { hero: 0 }); r.push([c, g.sup(0).flat().filter(x => x === 'Pollution Token').length, g.hp(1, 0), g.hp(0, 0), g.sup(1)[0].filter(Boolean).length]);
    }
    return r;
  },
  // Deepsea Witch (und jede andere Deck-Suche mit Abbruch) zeigt das Deck nach Namen, nicht in seiner Reihenfolge
  deckReihenfolge: async () => {
    const D = ['Deepsea Werewolf', 'Deepsea Bats', 'Deepsea Mummy'], g = await game({ hand: ['Deepsea Witch'], deck: D, heroes: [{ sup: ['Deepsea Mummy'] }] }, {}, { phase: 2 });
    g.on(/Choose a Deepsea/, null, { kind: 'cardGallery' }); await g.play(0, 'Deepsea Witch', { hero: 0, slot: 0 }); const r = [g.prompts.find(p => p.kind === 'cardGallery').ep.cards.map(c => c.name)];
    const h = await game({ deck: ['Heavy Hit', 'Fireball', 'Cavalry'], heroes: [{ name: 'Friedhelm, the Misled Avenger', abil: [['Fighting', 'Fighting', 'Fighting'], ['Destruction Magic', 'Destruction Magic']] }] }, {}, { phase: 3 });
    h.on(/./, null, { kind: 'cardGallery' }); await h.heroFx(0, 0); r.push((h.prompts.find(p => p.kind === 'cardGallery')?.ep.cards || []).map(c => c.name)); return r;
  },
  // Deepsea Spores: Monstrosity kopiert nur echte Einsatz-Effekte, nicht den Dauerstempel von Royal Corgi
  sporesKopie: async () => {
    const r = [];
    for (const [ziel, platz] of [['Royal Corgi', 0], ["Deepsea Jack O' Lantern", 2]]) { const g = await game({ hand: ['Deepsea Spores', 'Deepsea Monstrosity', 'Heal', 'Heal', 'Cure', 'Cure', 'Fireball', 'Fireball'], heroes: [{ sup: ['Royal Corgi', 'Deepsea Mummy', "Deepsea Jack O' Lantern"] }] }, {}, { phase: 2 });
      await g.play(0, 'Deepsea Spores', { hero: 0 }); g.on(/Pick a Deepsea/, { heroIdx: 0, slotIdx: platz, owner: 0 }, { kind: 'zonePick' }); await g.play(0, 'Deepsea Monstrosity', { hero: 0, slot: 1 }); const n = g.ps[0].hand.length; await g.end(); r.push([ziel, n, g.ps[0].hand.length]); }
    return r;
  },
  // Teppes zieht nur für Karten aus den Zonen SEINER Heroes, nicht für eine übernommene Creature bei einem gegnerischen Hero
  teppes: async () => {
    const r = [];
    for (const drueben of [1, 0]) { const g = await game({ hand: ['Deepsea Succubus', 'Deepsea Pirate'], heroes: [{ name: 'Teppes, the Deepsea Vampire', sup: ['', '', 'Deepsea Bats'], abil: [['Summoning Magic', 'Summoning Magic']] }] }, { heroes: [{ sup: ['Deepsea Mummy'] }] }, { phase: 3 });
      g.on(/enemy target/, 'equip-1-0-0', { kind: 'target' }); await g.play(0, 'Deepsea Succubus', { hero: 0, slot: 0 }); r.push([await g.play(0, 'Deepsea Pirate', drueben ? { hero: 0, slot: 0, charmedOwner: 1, heroOwner: 1 } : { hero: 0, slot: 2 }), g.log(/teppes_draw/).length]); }
    return r;
  },
  // Reincarnation: keine wirkungslose Zonenfrage vor Dark Deepsea God; Reincarnation und Goldify fordern keinen Token mehr, der schon liegt
  fragen: async () => {
    const g = await game({ hand: ['Reincarnation'], discard: ['Dark Deepsea God'], heroes: [{ abil: [['Support Magic', 'Support Magic']], sup: ['Deepsea Reaper', 'Deepsea Werewolf'] }] }, {}, { phase: 3 }); await g.play(0, 'Reincarnation', { hero: 0 });
    const r = [[g.prompts.filter(p => /Placement/.test(p.title)).length, g.sup(0)[0][0]]];
    const h = await game({ hand: ['Goldify', 'Reincarnation'], discard: ['Bird'], heroes: [{ abil: [['Decay Magic'], ['Support Magic', 'Support Magic']] }, { hp: 0 }] }, { heroes: [{ sup: ['Bird'] }] }, { phase: 3 });
    await h.play(0, 'Reincarnation', { hero: 0 }); await h.play(0, 'Goldify', { hero: 0 }); r.push(h.prompts.filter(p => /^(Goldify|Reincarnation)$/.test(p.title)).map(p => p.msg)); return r;
  },
  // Call of the Deepsea: Monstrosity, die in die Zone einer gerade besiegten Deepsea-Creature kommt, holt nicht die Tote zurück (sie läge doppelt vor)
  toteNichtZurueck: async () => {
    const r = [], P = 'Deepsea Pirate';
    for (const andere of ['', 'Deepsea Mummy']) {
      const g = await game({ hand: ['Sun Beam', 'Deepsea Monstrosity'], heroes: [{ abil: [DM, SM], sup: [P, 'Call of the Deepsea', andere] }] }, {}, { phase: 3 });
      g.on(/Sun Beam/, 'equip-0-0-0', { kind: 'target' }); g.on(/Call/, { cardName: 'Deepsea Monstrosity', source: 'hand' }, { kind: 'cardGallery' }); await g.play(0, 'Sun Beam', { hero: 0 });
      r.push([gesamt(g, P), g.ps[0].deletedPile.includes(P), g.sup(0)[0][0], g.find(/Pick a Deepsea/).flatMap(p => p.ep.zones.map(z => z.slotIdx)), g.log(/monstrosity_copied/).map(l => l.copied)]);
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
