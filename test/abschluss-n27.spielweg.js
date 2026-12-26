'use strict';
// Hilfsprozess zu `abschluss-n27.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Secret Spell Book holt eine Creature zurück, die sich selbst beim Gegner hingelegt hat (Plant Golem): mit Platzwahl umgesetzt, ohne sie liegt sie heil drüben und handelt für mich
  buchHoltGolem: async () => {
    const r = [];
    for (const a of [0, 1]) for (const platz of [true, false]) {
      const A = { hand: ['Plant Golem', 'Secret Spell Book'], gold: 10, heroes: [{ abil: [['Summoning Magic', 'Summoning Magic', 'Summoning Magic']] }, {}, {}] }, B = { heroes: [{}, {}, {}] };
      const g = await game(a ? B : A, a ? A : B, { active: a, phase: 3 });
      g.on(/Plant Golem/, { owner: 1 - a, heroIdx: 0, slotIdx: 1 }, { kind: 'zonePick' }); await g.play(a, 'Plant Golem', { hero: 0, slot: 0 }); await g.phase(4);
      g.on(/Spell Book/, platz ? { owner: a, heroIdx: 1, slotIdx: 0 } : null, { kind: 'zonePick' }); await g.play(a, 'Secret Spell Book', {});
      const i = g.e.cardInstances.find(c => c.name === 'Plant Golem' && c.zone === 'support');
      r.push([g.sup(a), g.sup(1 - a), i && [g.e.physicalSide(i) === a, (i.controller ?? i.owner) === a, i.heroIdx, i.zoneSlot]]);
    }
    return r;
  },
  // Der Kontrollwechsel ohne Umsetzen fragt Cool Rescuer Monia; hat sie bezahlt, bleibt die Creature auch nach abgewehrtem Umsetzen beim Gegner
  buchUndMonia: async () => {
    const r = [];
    for (const platz of [true, false]) {
      const g = await game({ hand: ['Secret Spell Book'], gold: 10, heroes: [{}, {}, {}] }, { hand: ['Heal', 'Cure', 'Heal'], heroes: [{ name: 'Cool Rescuer Monia', sup: ['Pyraga', '', ''] }, {}, {}] }, { phase: 2, mut: (x) => { x.e.cardInstances.find(c => c.name === 'Pyraga').originalOwner = 0; } });
      await g.run(g.e.runHooks('onGameStart', { _skipReactionCheck: true }));   // Monia meldet sich zu Spielbeginn an
      g.on(/Spell Book/, platz ? { owner: 0, heroIdx: 0, slotIdx: 0 } : null, { kind: 'zonePick' }); g.on(/Cool Rescue/, { optionId: 'save-all' }, { p: 1, kind: 'optionPicker' }); g.on(/Cool Rescuer/, { selectedCards: [{ handIndex: 0, cardName: 'Heal' }, { handIndex: 1, cardName: 'Cure' }] }, { p: 1, kind: 'handPick' });
      await g.play(0, 'Secret Spell Book', {}); r.push([g.ps[1].hand.length, g.inst(1, 0, 0)?.controller ?? null, g.sup(0)[0][0]]);
    }
    return r;
  },
  // Rescue Mission ohne Umsetzen: dieselben Regeln (Plant Golem bleibt heil, keine zweite Rosie unter einer Kontrolle)
  rettungAmPlatz: async () => {
    const h = [{ abil: [['Fighting', 'Fighting'], ['Summoning Magic', 'Summoning Magic', 'Summoning Magic']] }, {}, {}];
    const g = await game({ hand: ['Plant Golem'], heroes: h }, { heroes: [{}, {}, {}] }, { phase: 3 });
    g.on(/Plant Golem/, { owner: 1, heroIdx: 0, slotIdx: 1 }, { kind: 'zonePick' }); await g.play(0, 'Plant Golem', { hero: 0, slot: 0 }); await g.end(); await g.end(); await g.phase(3); g.give(0, 'Rescue Mission');
    g.on(/Rescue Mission/, null, { kind: 'zonePick' }); await g.play(0, 'Rescue Mission', { hero: 0 });
    const i = g.e.cardInstances.find(c => c.name === 'Plant Golem' && c.zone === 'support');
    const k = await game({ hand: ['Rescue Mission'], heroes: [{ ...h[0], sup: ['Rosie, the School Idol', '', ''] }, {}, {}] }, { heroes: [{ sup: ['Rosie, the School Idol', '', ''] }, {}, {}] }, { phase: 3, mut: (x) => { x.e.cardInstances.find(c => c.name === 'Rosie, the School Idol' && c.owner === 1).originalOwner = 0; } });
    return [g.sup(1)[0], [g.e.physicalSide(i), i.controller], await k.play(0, 'Rescue Mission', { hero: 0 }), k.inst(1, 0, 0).controller ?? 1];
  },
  // Garius, Suspicious Monster und Warrior of Teocuilatl: eine vom Gegner hingelegte Elusive Hind wird geopfert, der Ersatz kommt in genau diese Zone
  tauschMitHirschkuh: async () => {
    const r = [];
    for (const k of ['Garius', 'Suspicious Monster', 'Warrior of Teocuilatl']) {
      const g = await game({ hand: ['Elusive Hind'], heroes: [{ abil: [['Summoning Magic']] }, {}, {}] }, { hand: k === 'Garius' ? [] : [k], deck: ['Bird', 'Bomb Mite', 'Bomb Mite'], heroes: [{ ...(k === 'Garius' ? { name: 'Garius, the Great Reformer' } : {}), abil: [['Summoning Magic', 'Summoning Magic']] }, {}, {}] }, { phase: 3 });
      g.on(/Elusive Hind/, { owner: 1, heroIdx: 0, slotIdx: 1 }, { kind: 'zonePick' }); await g.play(0, 'Elusive Hind', { hero: 0, slot: 0 }); await g.end();
      g.on(/Elusive Hind/, null, { p: 0 }); g.on(/Garius/, 'equip-1-0-1', { kind: 'target' }); g.on(/Garius/, 'Bomb Mite', { kind: 'cardGallery' });
      if (k === 'Garius') await g.heroFx(1, 0); else await g.play(1, k, { hero: 0, slot: 1 });
      r.push([g.sup(1)[0], g.sup(0)[0]]);
    }
    return r;
  },
  // Cats of the Pharaoh aus der Ablage ist eine Zusatz-Action des Heroes (Pharaoh bekommt seinen Counter); auch eine negierte Beschwörung sperrt danach das Suchen
  katzenZusatzaktion: async () => {
    const r = [];
    for (const off of [false, true]) {
      const g = await game({ discard: ['Cats of the Pharaoh'], heroes: [{ name: 'Pharaoh, the Lone Living Being', abil: [['Divinity']] }, {}, {}] }, { hand: off ? ['Off Duty'] : [], heroes: [{ abil: [['Decay Magic', 'Decay Magic']] }, {}, {}] }, { active: 1, phase: 4 });
      g.on(/Cats of the Pharaoh/, 'yes', { kind: 'confirm', p: 0 }); g.on(/Off Duty/, 'yes', { p: 1 }); await g.end();
      r.push([g.sup(0)[0][0], g.ps[0].heroes[0]._divinityCounters || 0, !!g.ps[0].searchLocked]);
    }
    return r;
  },
  // „All targets on the board": das Gift des Leprochaun Token, die Fläche der Spawn Mother und Lunas Firewall treffen auch Puppets
  puppetsSindZiele: async () => {
    const tf = { name: 'Tri Fecta, the Puppet Master', hp: 900, maxHp: 900, sup: ['Lucky Puppet Laki', 'Loving Puppet Pavi', 'Preserving Puppet Vinny'] };
    const marke = (g, s, m) => [0, 1, 2].map(k => !!g.inst(s, 0, k)?.counters?.[m]);
    const a = await game({ heroes: [{ sup: ['3-Headed Giant', '', ''] }, {}, {}] }, { heroes: [tf, { sup: ['Leprochaun Token', '', ''] }, {}] }, { phase: 2 });
    a.on(/Giant/, 'equip-1-1-0', { kind: 'target' }); await a.creature(0, 0, 0);
    const b = await game({ hand: ['The Spawn Mother'], heroes: [{ abil: [['Summoning Magic', 'Summoning Magic', 'Summoning Magic']] }, {}, {}] }, { heroes: [tf, {}, {}] }, { phase: 3 });
    b.on(/Spawn Mother/, { optionId: 'all' }, { kind: 'optionPicker' }); await b.play(0, 'The Spawn Mother', { hero: 0, slot: 0 });
    const c = await game({ hand: ['Fireball'], heroes: [tf, { abil: [['Destruction Magic', 'Destruction Magic']] }, {}] }, { heroes: [{ name: 'Luna, the Flame Fairy', sur: 'Firewall' }, {}, {}] }, { phase: 3 });
    c.on(/Fireball/, 'hero-1-0', { kind: 'target' }); c.on(/Firewall/, 'yes', { p: 1 }); await c.play(0, 'Fireball', { hero: 1 });
    return [marke(a, 1, 'poisoned'), b.hp(1, 0), marke(c, 0, 'burned')];
  },
  // Looming Threat ist gesperrt, solange gegnerische Arcane Eyes die ganze Hand aufdecken
  loomingUnterAugen: async () => {
    const r = [];
    for (const auge of ['Arcane Eyes', 'Bird']) {
      const g = await game({ hand: ['Looming Threat', 'Dark Deepsea God'], heroes: [{ abil: [['Summoning Magic']] }, {}, {}] }, { heroes: [{ sup: [auge, '', ''] }, {}, {}] }, { phase: 2 });
      r.push([auge, await g.play(0, 'Looming Threat', { hero: 0 }), g.ps[0].hand.length]);
    }
    return r;
  },
  // Divine Gift of the Deepsea bietet keine Creature-Tokens an (sie kommen nie auf die Hand)
  deepseaOhneTokens: async () => {
    const r = [];
    for (const zweite of ['', 'Pyraga']) {
      const g = await game({ hand: ['Divine Gift of the Deepsea'], deck: ['Bird', 'Bomb Mite', 'Bomb Mite'], heroes: [{ abil: [['Summoning Magic']], sup: ['Leprochaun Token', zweite, ''] }, {}, {}] }, { heroes: [{}, {}, {}] }, { phase: 2 });
      g.on(/Divine Gift/, 'Bomb Mite', { kind: 'cardGallery' });
      r.push([await g.play(0, 'Divine Gift of the Deepsea', { hero: 0 }), g.find(/Divine Gift/).filter(p => p.kind === 'target').map(p => p.ids), g.sup(0)[0]]);
    }
    return r;
  },
  // Cloud Pillow verlängert ein nur bis Zugende halbiertes Ziel (Cloud in a Bottle) bis in den Gegnerzug; ein zweites Kissen bleibt ausgeschlossen
  kissenNachWolke: async () => {
    const g = await game({ hand: ['Phoenix Tackle', 'Cloud Pillow', 'Cloud Pillow'], gold: 20, heroes: [{ abil: [['Fighting', 'Fighting'], ['Destruction Magic']] }, {}, {}] }, { hand: ['Fireball'], heroes: [{ abil: [['Destruction Magic', 'Destruction Magic']] }, {}, {}] }, { phase: 3 });
    g.give(0, 'Cloud in a Bottle'); g.on(/Phoenix/, 'hero-1-0', { kind: 'target' }); g.on(/Cloud in a Bottle/, 'yes', { kind: 'confirm' }); await g.play(0, 'Phoenix Tackle', { hero: 0 });
    g.on(/Cloud Pillow/, 'hero-0-0', { kind: 'target' }); await g.play(0, 'Cloud Pillow', {}); g.on(/Cloud Pillow/, null, { kind: 'target' }); await g.play(0, 'Cloud Pillow', {});
    const ziele = g.find(/Cloudy/).map(p => p.ids.includes('hero-0-0')); await g.end(); await g.phase(3); g.on(/Fireball/, 'hero-0-0', { kind: 'target', p: 1 }); await g.play(1, 'Fireball', { hero: 0 });
    return [ziele, g.hp(0, 0)];
  },
  // Der Effekt eines in Piggyfied Hero verwandelten Heroes leuchtet nicht mehr
  schweinLeuchtetNicht: async () => {
    const r = [];
    for (const k of ['Piggyfied Hero', 'Bird']) {
      const g = await game({ deck: ['Bomb Mite', 'Bomb Mite', 'Bomb Mite'], heroes: [{ name: 'Garius, the Great Reformer', sup: [k, '', ''] }, { sup: ['Pyraga', '', ''] }, {}] }, { heroes: [{}, {}, {}] }, { phase: 2 });
      r.push([k, g.e.getActiveHeroEffects(0).map(x => x.heroIdx)]);
    }
    return r;
  },
  // Disgruntled Forest Warden nennt den wirklichen Schaden: ohne die Hero-Boni von Frog Race Boat, mit der Verdopplung von Spirit of the Ultimate Gun
  wardenZahl: async () => {
    const r = [];
    for (const k of ['Frog Race Boat', 'Spirit of the Ultimate Gun']) {
      const g = await game({ heroes: [{ sup: ['Disgruntled Forest Warden', k, ''] }, {}, {}] }, { heroes: [{}, {}, {}] }, { phase: 2 });
      g.on(/Forest Warden/, 'hero-1-0', { kind: 'target' }); await g.creature(0, 0, 0); r.push([g.find(/Forest Warden/)[0].msg, g.hp(1, 0)]);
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
