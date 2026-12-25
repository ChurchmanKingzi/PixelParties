'use strict';
// Hilfsprozess zu `abschluss-n10.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Kent: Damage Fees aus dem Minus gespielt sperrt die Actions nicht für den Rest des Zuges (nach dem Loan Shredder darf er wieder handeln), Kents Kredit weiterhin
  kentAusDemMinus: async () => {
    const r = [];
    for (const [gold, karte] of [[-6, 'Debt-O-Tron Damage Fees'], [4, 'Wheels']]) {
      const g = await game({ hand: [karte, 'Quick Attack'], deck: ['Bird', 'Bird', 'Bird'], gold: 0, heroes: [{ name: 'Kent, the Indebted Apprentice', sup: ['Debt-O-Tron Model Loan Shredder'] }, { abil: [['Fighting']] }] }, {}, { phase: 2 });
      g.ps[0].gold = gold; await g.play(0, karte); const schuld = g.ps[0].gold; await g.creature(0, 0, 0); await g.phase(3);
      r.push([gold, schuld, g.ps[0].gold, await g.play(0, 'Quick Attack', { hero: 1 })]);
    }
    return r;
  },
  // Puppets sind Targets: die Waflav-Formen (Aufstieg, Surge) und Trial of Coolness bieten sie an, eine geschützte Puppet kehrt nach ihrer Niederlage zurück
  puppetsAlsZiel: async () => {
    const r = [], W = 'Waflav, the Metamorphing Monstrosity', PB = 'Creative Puppet Brammi', PS = 'Destructive Puppet Shishi';
    for (const [f, n] of [['Flamebathed Waflav', 'burned'], ['Swampborne Waflav', 'poisoned'], ['Thunderstruck Waflav', 'stunned']]) {
      const g = await game({ hand: [f], heroes: [{ name: W }] }, { heroes: [{ name: 'Tri Fecta, the Puppet Master', sup: [PS, PB] }] }, { phase: 2 });
      g.ps[0].heroes[0]._evolutionCounters = 2; g.on(/Choose any target/, 'equip-1-0-1', { kind: 'target' }); await g.play(0, f, { hero: 0 });
      r.push([f, !!g.inst(1, 0, 1)?.counters?.[n]]);
    }
    for (const mark of [true, false]) {
      const g = await game({ hand: ['Trial of Coolness'], heroes: [{ name: 'Tri Fecta, the Puppet Master', sup: [PS, PB] }, { abil: [['Summoning Magic']] }] }, { hand: ['Wheels'], gold: 0, heroes: [{ name: 'Kent, the Indebted Apprentice', sup: ['Debt-O-Tron Model Scrap Plow'] }] }, { phase: 3 });
      g.on(/Coolness/, 'equip-0-0-0', { kind: 'target' }); if (mark) await g.play(0, 'Trial of Coolness', { hero: 1 }); await g.end();
      g.ps[1].gold = 0; g.on(/Scrap Plow/, 'equip-0-0-0', { kind: 'target' }); await g.play(1, 'Wheels'); r.push([mark, g.sup(0)[0]]);
    }
    return r;
  },
  // Paraseed: ein besiegter Hero wird nicht neu vergiftet (Swampborne Waflav bekommt nichts geschenkt), nach einer Wiederbelebung ist er es sofort
  paraseedAmToten: async () => {
    const r = [];
    const g = await game({ hand: ['Fireball'], heroes: [{ name: 'Swampborne Waflav', abil: [Array(3).fill('Destruction Magic')] }] }, { hand: ['Golden Ankh'], gold: 30, heroes: [{ hp: 100, sup: ['Paraseed'] }] }, { phase: 3 });
    const stand = () => [g.hp(1, 0), !!g.ps[1].heroes[0].statuses?.poisoned, g.ps[0].heroes[0]._evolutionCounters || 0];
    r.push(stand()); g.on(/Fireball/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Fireball', { hero: 0 }); r.push(stand());
    await g.end(); r.push(stand()); g.on(/Golden Ankh/, 'hero-1-0', { kind: 'target' }); await g.play(1, 'Golden Ankh'); r.push(stand());
    return r;
  },
  // Paraseed nistet sich auch bei der Artifact Creature ein, die sie besiegt hat (Missing Parts, Scrap Plow)
  paraseedArtifactCreature: async () => {
    const r = [];
    for (const k of ['Debt-O-Tron Model Missing Parts', 'Debt-O-Tron Model Scrap Plow', 'Steam Dwarf Exterminator']) {
      const g = await game({ hand: ['Wheels'], gold: 0, heroes: [{ name: 'Kent, the Indebted Apprentice' }, { sup: [k] }] }, { heroes: [{ sup: ['Paraseed'] }] }, { phase: 2 });
      g.ps[0].gold = /Missing/.test(k) ? -5 : 0; g.on(/Missing|Scrap|Exterminator/, 'equip-1-0-0', { kind: 'target' });
      if (/Scrap/.test(k)) await g.play(0, 'Wheels'); else await g.creature(0, 1, 0);
      r.push([k, g.sup(0)[1][1], g.ps[1].discardPile]);
    }
    return r;
  },
  // Eine geladene Time Bomblebee ist gegen Schaden und Niederlage geschützt, nicht gegen einen Kontrollwechsel (Molinda, Marianne); eingefroren ruht der Schutz (500 Piranhas)
  bombeUebernehmen: async () => {
    const r = [], laden = (g) => { const i = g.inst(1, 0, 0); i.counters.bombCounters = 1; i.counters._damageDestroyImmune = true; };
    let g = await game({ hand: ['Venom Infusion'], heroes: [{ name: 'Cute Angel Molinda', abil: [Array(3).fill('Decay Magic')] }] }, { heroes: [{ sup: ['Time Bomblebee'] }] }, { phase: 3 });
    laden(g); g.on(/Venom Infusion/, 'equip-1-0-0', { kind: 'target' }); await g.play(0, 'Venom Infusion', { hero: 0 }); r.push(g.sup(0)[0], g.inst(0, 0, 0)?.counters?.bombCounters);
    g = await game({ hand: ['Venom Infusion'], heroes: [{ name: 'Marianne, the Cocky Caretaker' }, { abil: [Array(3).fill('Decay Magic')] }] }, { heroes: [{ sup: ['Time Bomblebee'] }] }, { phase: 3 });
    laden(g); g.on(/Venom Infusion/, 'equip-1-0-0', { kind: 'target' }); await g.play(0, 'Venom Infusion', { hero: 1 }); await g.phase(4); await g.heroFx(0, 0); r.push(g.sup(0)[0]);
    for (const st of ['frozen', null]) {   // 500 Piranhas: eingefroren ruht der Schutz, dann ist sie wählbar
      g = await game({ hand: ['500 Piranhas in a Monster Suit'], heroes: [{ abil: [Array(3).fill('Summoning Magic')] }] }, { heroes: [{ sup: ['Time Bomblebee'] }] }, { phase: 3 });
      laden(g); if (st) await g.run(g.e.applyCreatureStatus(g.inst(1, 0, 0), st, { sourceOwner: 0, duration: 1, source: 'x' })); await g.settle(); await g.play(0, '500 Piranhas in a Monster Suit', { hero: 0 }); r.push(g.sup(1)[0]);
    }
    return r;
  },
  // Backup Duplicator zeigt dem Gegner alle gesuchten Artifacts im Aufdeck-Fenster, auch wenn es mehrere sind
  duplicatorAufdecken: async () => {
    const r = [], M = 'Debt-O-Tron Model ';
    for (const n of [1, 2]) {
      const g = await game({ area: "Smuggler's Pier", deck: [M + 'Loan Shredder', M + 'Missing Parts'], gold: 0, heroes: [{ name: 'Kent, the Indebted Apprentice', sup: [M + 'Backup Duplicator'] }] }, {}, { phase: 2 });
      g.ps[0].gold = 5; g.on(/Smuggler/, n === 1 ? 'pay-3' : 'pay-5', { kind: 'optionPicker' }); g.on(/Backup Duplicator/, [M + 'Loan Shredder', M + 'Missing Parts'].slice(0, n), { kind: 'cardGalleryMulti' });
      await g.area(0, 0, "Smuggler's Pier"); r.push(g.prompts.filter((p) => p.pi === 1 && p.kind === 'deckSearchReveal').map((p) => p.ep.cardNames));
    }
    return r;
  },
  // Trial of Knowledge: Shamanic Curse und Celia werden gegen eine Prüfung, deren Stufe nicht mehr steigen kann, nicht angeboten
  knowledgeUnerhoehbar: async () => {
    const r = [];
    for (const kn of [true, false]) {
      const g = await game({ hand: ['Trial of Annoyance'], heroes: [{ abil: [['Decay Magic']] }] }, { hand: ['Bird', 'Shamanic Curse'], heroes: [{ abil: [Array(3).fill('Decay Magic'), Array(3).fill('Magic Arts')], sup: ['Celia, the Class Clown'] }] }, { phase: 3 });
      if (kn) g.ps[0]._spielweiteSenkungen = ['Trial of Knowledge'];
      g.on(/Chain a Reaction|Celia|Curse/, null, { always: true }); await g.play(0, 'Trial of Annoyance', { hero: 0 });
      r.push([kn, g.prompts.some((p) => p.pi === 1 && /Chain a Reaction|Celia|Curse/.test(p.title || ''))]);
    }
    return r;
  },
  // Artifact Creatures haben kein Level, auch nicht 0: Glass Wall und Creepy Clown in the Box reagieren nicht auf Missing Parts
  artifactCreatureOhneLevel: async () => {
    const r = [], MA3 = Array(3).fill('Magic Arts');
    for (const sur of ['Glass Wall', 'Creepy Clown in the Box']) for (const k of ['Debt-O-Tron Model Missing Parts', sur === 'Glass Wall' ? 'Steam Dwarf Exterminator' : 'Skeleton Archer']) {
      const g = await game({ gold: 0, heroes: [{ sup: [k] }] }, { hand: ['Bird', 'Salt Ray'], heroes: [{ abil: [MA3, Array(3).fill('Decay Magic'), Array(3).fill('Summoning Magic')], sur }] }, { phase: 2 });
      g.ps[0].gold = -5; g.on(/Missing|Exterminator|Archer/, 'hero-1-0', { kind: 'target' }); await g.creature(0, 0, 0);
      r.push([sur, k, g.prompts.some((p) => p.pi === 1 && p.title === sur)]);
    }
    return r;
  },
  // Echo: „once per turn" gilt je Spieler — ein eigener und ein übernommener Echo beschwören zusammen nur eine Kopie
  echoJeSpieler: async () => {
    const r = [], E = 'Echo, Child of the Salt Dunes';
    for (const zwei of [true, false]) {
      const g = await game({ hand: ['Fireball'], heroes: [{ name: E, abil: [Array(3).fill('Summoning Magic')] }, { abil: [Array(3).fill('Destruction Magic')] }] }, { heroes: [{ name: zwei ? E : 'Gon, the Frostbringer', abil: [Array(3).fill('Summoning Magic')] }, { sup: ['Salt Grappler'] }] }, { phase: 3 });
      await g.run(g.e.actionTakeHeroPermanently(0, 1, 0, { sourceName: 'x', ohneSchutz: true })); await g.settle();
      g.on(/Fireball/, 'equip-1-1-0', { kind: 'target' }); g.on(/Salt Grappler/, null, { always: true }); await g.play(0, 'Fireball', { hero: 1 });
      r.push([zahl(g, /^Echo, Child.*took damage/), g.e.cardInstances.filter((c) => c.zone === 'support' && c.name === 'Salt Grappler').length]);
    }
    return r;
  },
  // Salt Worm: der Abwurf für seine Heilung darf mit Boris ignoriert werden (Karte bleibt, geheilt wird trotzdem)
  saltWormBoris: async () => {
    const r = [];
    for (const [held, ja] of [['Boris, the Guardian of Blackport', true], ['Boris, the Guardian of Blackport', false], ['Gon, the Frostbringer', true]]) {
      const g = await game({ hand: ['Fireball'], heroes: [{ abil: [Array(3).fill('Destruction Magic')] }] }, { hand: ['Bird'], heroes: [{ name: held }, { sup: ['Salt Worm'] }] }, { phase: 3 });
      const w = g.inst(1, 1, 0); w.counters.maxHp = 200; w.counters.currentHp = 200;
      g.on(/Fireball/, 'equip-1-1-0', { kind: 'target' }); g.on(/Salt Worm/, 'heal', { kind: 'optionPicker' }); g.on(/Boris/, ja ? 'yes' : null, { always: true, p: 1 });
      await g.play(0, 'Fireball', { hero: 0 }); r.push([held.slice(0, 5), g.hp(1, 1, 0), g.ps[1].hand, g.ps[1].discardPile]);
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
