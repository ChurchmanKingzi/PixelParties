'use strict';
// Hilfsprozess zu `abschluss-z.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // „Schaden und Freeze/Stun/Negate" an einem Hero: der Status gilt vor seinen Schadens-Auslösern — Gabby zieht nicht, Pete, Monami und Mirjam schweigen, Fireshield geht nur noch an einem handlungsfähigen Hero; ein reiner Schadenstreffer, Trunk Sand und Forbidden Zone lösen sie weiter aus. Stellan („affected by an opponent's card“) löst immer aus
  heldStatusZuerst: async () => {
    const r = [], KARTEN = [['Quick Attack'], ['Icebolt'], ['Heavy Hit'], ['Ferocious Tiger Kick'], ['Trunk Sand'], ['Forbidden Zone'], ['Quick Attack', { h: 'Reiza, the Chief Tormentor' }], ['Quick Attack', { h: 'Null, the Mage Slayer' }], ['Quick Attack', { e: 'Blade of the Frostbringer' }], ['Surefire Shot', { kalt: 1 }], ['', { h: 'Cecilia, the Harrowing Crusader', e: "Crusader's Hookshot" }], ['', { e: 'Neurotoxic Mut-Ant' }]];
    for (const [z, hand] of [['Gabby, the Boarding Broad'], ['Stellan, the Calm Cat', BIRD], ['Monsieur Pete, the Booty Raider'], ['Cute Ditz Monami', 'Cute Bird'], ['Mirjam, the Fallen Cute Angel'], ['Zamorin, the Spice Rajah', 'Fireshield']]) for (const [k, x = {}] of KARTEN) {
      const g = await game({ hand: k ? [k] : [], heroes: [{ name: x.h || 'Zamorin, the Spice Rajah', atk: 60, hp: 900, maxHp: 900, abil: [KF, DE, k === 'Forbidden Zone' ? DE : MA], sup: [x.e || ''] }, {}, {}] }, { hand: hand ? [hand] : [], heroes: [{ name: z, hp: 500, maxHp: 500, abil: [DM] }, {}, {}] }, { phase: k ? 3 : 2 });
      if (x.kalt) (g.ps[0].heroes[0].buffs ||= {}).cold_strike = {}; const h = g.ps[1].heroes[0], v = [g.ps[1].hand.length, h.atk];
      g.on(/./, ['hero-1-0'], { kind: 'target', p: 0, always: true }); if (k) await g.play(0, k, { hero: 0 }); else if (x.h) await g.equip(0, 0, 0); else await g.creature(0, 0, 0);
      r.push([z.slice(0, 7), x.h || x.e || (x.kalt ? 'Elixir of Cold' : k), h.hp, Object.keys(h.statuses).join(), g.ps[1].hand.length - v[0], h.atk - v[1], g.find(/^(Stellan|Monsieur|Cute Ditz|Fireshield)/).length, 900 - g.hp(0, 0)]);
    }
    return r;
  },
  // Dieselbe Regel für Smugness, Cybug ANTS, Androphobia und Decapitating Strike; Artifacts und Potions brauchen den Hero nicht (Shield of Death, Spiky Armor, Punch in the Box antworten weiter); Chilly Dog lässt die gefrorene Gabby ziehen, ein tödlicher Icebolt auch
  heldStatusFaelle: async () => {
    const r = [];
    for (const [t, z, hp] of [['Smugness', { name: 'Arthor, the King of Blackport', abil: [x3('Smugness')] }], ['Cybug ANTS', { abil: [SM], sur: 'Cybug ANTS' }], ['Androphobia', { abil: [['Decay Magic'], DE, MA] }], ['Decapitating Strike', { abil: [KF] }, 1], ['Shield of Death', { sup: ['Shield of Death'] }], ['Spiky Armor', {}], ['Punch in the Box', {}]]) for (const k of ['Quick Attack', 'Icebolt', 'Heavy Hit']) {
      const g = await game({ hand: [k], heroes: [{ atk: 60, hp: 900, maxHp: 900, abil: [KF, DE] }, {}, {}] }, { hand: t === 'Cybug ANTS' ? ['Future Tech Gun'] : ['Smugness', 'Shield of Death'].includes(t) ? [] : [t], heroes: [{ ...z, hp: hp ? (k === 'Icebolt' ? 150 : 90) : 500, maxHp: 600 }, hp || t === 'Androphobia' ? null : {}, hp || t === 'Androphobia' ? null : {}] }, { phase: 3 });
      g.on(/./, ['hero-1-0'], { kind: 'target', p: 0, always: true }); g.on(/./, (pt) => [pt.validTargets.find(x => x.id === 'hero-0-0')?.id || pt.validTargets[0].id], { kind: 'target', p: 1, always: true });
      await g.play(0, k, { hero: 0 }); r.push([t, k, zahl(g, new RegExp('^' + t)) > 0, g.hp(1, 0), 900 - g.hp(0, 0)]);
    }
    for (const [hp, sup] of [[500, ''], [100, ''], [500, 'Mischief Militia - Chilly Dog']]) { const g = await game({ hand: ['Icebolt'], heroes: [{ abil: [DE] }, {}, {}] }, { heroes: [{ name: 'Gabby, the Boarding Broad', hp, sup: [sup] }, {}, {}] }, { phase: 3 }); g.on(/Icebolt/, ['hero-1-0'], { kind: 'target' }); await g.play(0, 'Icebolt', { hero: 0 }); r.push(['Gabby', hp, sup, g.hp(1, 0), g.ps[1].hand.length]); }
    return r;
  },
  // Leitet Prophecy of Tempeste oder Johanna nur den Schaden um, negiert Null das gewählte Ziel (Johannas Schützling ist immun), nicht den Hero, der den Schaden übernimmt
  nullUmgeleitet: async () => {
    const r = [];
    for (const zweiter of [{ sup: ['Prophecy of Tempeste'] }, { name: 'Johanna, Crusader of Light' }]) { const g = await game({ hand: ['Quick Attack'], heroes: [{ name: 'Null, the Mage Slayer', atk: 60, abil: [KF] }, {}, {}] }, { heroes: [{}, zweiter, {}] }, { phase: 3 }); g.on(/Quick/, ['hero-1-0'], { kind: 'target' }); await g.play(0, 'Quick Attack', { hero: 0 }); r.push(g.ps[1].heroes.map(h => [h.maxHp - h.hp, Object.keys(h.statuses).join()])); }
    return r;
  },
  // Trunk Sand: Blind gilt vor den Schadens-Auslösern und endet nicht durch denselben Treffer — Salt Shark, Salt Grappler, Mut-Ant Soldier, Smugness und Shield of Death wählen schon geblendet nur noch eigene Ziele
  blindZuerst: async () => {
    const r = [];
    for (const [t, z, k = 'Trunk Sand'] of [['Salt Shark', 1], ['Salt Shark', 1, 'Quick Attack'], ['Salt Grappler', 1], ['Mut-Ant Soldier', 1], ['Smugness', { name: 'Arthor, the King of Blackport', abil: [x3('Smugness')] }], ['Shield of Death', { sup: ['Shield of Death'] }], ['Hero', {}]]) {
      const kr = z === 1, g = await game({ hand: [k], heroes: [{ atk: 40, hp: 900, maxHp: 900, abil: [KF] }, {}, {}] }, { heroes: [{ hp: 500, maxHp: 500, ...(kr ? { sup: [t] } : z) }, {}, {}] }, { phase: 3 }); if (kr) { const c = g.inst(1, 0, 0).counters; c.currentHp = c.maxHp = 300; }
      let frei = null; g.on(new RegExp('^' + k), [kr ? 'equip-1-0-0' : 'hero-1-0'], { kind: 'target' }); g.on(/./, (pt) => { frei = pt.validTargets.filter(x => !x.ineligible).map(x => x.owner); return ['hero-1-1']; }, { kind: 'target', p: 1, always: true });
      await g.play(0, k, { hero: 0 }); const st = kr ? g.inst(1, 0, 0)?.counters.blinded_hit : g.ps[1].heroes[0].statuses.blinded_hit; r.push([t, k, frei && [...new Set(frei)], !!st, g.ps[0].heroes.map(h => h.maxHp - h.hp), g.ps[1].heroes.map(h => h.maxHp - h.hp)]);
    }
    return r;
  },
  // Bartas, Andras und Grisgar: am ersten Schlag gestorben (Rückstoß von Phoenix Tackle, Fireshield) gibt es weder Frage noch zweiten Schlag; nur Frozen/Stunned schlägt er weiter; Definitely not Andras trifft weiter alle Ziele
  zweiterSchlag: async () => {
    const r = [];
    for (const [h, k, w, hp] of [['Bomb Berserker Bartas', 'Phoenix Tackle', '', 100], ['Bomb Berserker Bartas', 'Phoenix Tackle', '', 400], ['Bomb Berserker Bartas', 'Burning Finger', 'Fireshield', 10], ['Andras, the Human Weapon', 'Quick Attack', 'Fireshield', 10], ['Andras, the Human Weapon', 'Quick Attack', 'Heart of Ice', 300], ['Andras, the Human Weapon', 'Quick Attack', 'Salt Grappler', 300], ['Grisgar, Emissary of the Demon Lord', 'Icebolt', 'Shield of Death', 10], ['Definitely not Andras, the Human Weapon', 'Quick Attack', 'Fireshield', 10]]) {
      const kr = w === 'Salt Grappler', g = await game({ hand: [k], heroes: [{ name: h, hp, maxHp: 600, atk: 60, abil: [k === 'Quick Attack' ? KF : DM, DE] }, {}, {}] }, { hand: w === 'Fireshield' ? [w] : [], heroes: [{ abil: [DM], sup: [w && w !== 'Fireshield' ? w : ''] }, {}, {}] }, { phase: 3 });
      g.on(new RegExp('^' + k + ' \\|'), (pt) => { const z = kr ? 'equip-1-0-0' : 'hero-1-0'; return [pt.validTargets.some(t => t.id === z && !t.ineligible) ? z : 'hero-1-1']; }, { kind: 'target', p: 0, always: true }); g.on(/./, ['hero-0-0'], { kind: 'target', p: 1, always: true });
      await g.play(0, k, { hero: 0 }); r.push([h, k, w, zahl(g, /second target/), Math.max(0, g.hp(0, 0)), Object.keys(g.ps[0].heroes[0].statuses || {}).join(), g.ps[1].heroes.map(x => x.maxHp - x.hp)]);
    }
    return r;
  },
  // Skeleton Wizard wirkt auch Areas und Attachments der Magic Arts bis Stufe 1: die Area liegt auf der Seite des Spielers (nur mit Platz), das Attachment am gewählten Hero, „to the user" am Wirts-Hero; Stufe 2 nicht, ein Abbruch kostet nichts, negiert geht sie in die Ablage
  wizard: async () => {
    const r = [], W = 'Skeleton Wizard', nimm = (k) => (ep) => ({ selectedCards: [{ handIndex: ep.eligibleIndices[0], cardName: k }] });
    const lauf = async (k, x = {}) => {
      const g = await game({ hand: [k, ...(x.hand || [])], heroes: [{ sup: [W] }, {}, {}], area: x.area }, { hand: x.gegen ? [x.gegen] : [], heroes: [{ abil: [MA, DE, x3('Leadership')] }, {}, {}] }, { phase: 4 }), db = g.e._getCardDB(), alt = db.Prayer.spellSchool1; if (k === 'Prayer') db.Prayer.spellSchool1 = 'Magic Arts';
      g.on(/Skeleton Wizard/, nimm(k), { kind: 'handPick', always: true }); if (x.ziel === 0) g.on(new RegExp('^' + k), 'cancel', { kind: 'target' }); else if (x.ziel) g.on(new RegExp('^' + k), [x.ziel], { kind: 'target' });
      await g.creature(0, 0, 0); const nochmal = g.e.creatureEffectStillAvailable(g.inst(0, 0, 0)); db.Prayer.spellSchool1 = alt;
      r.push([k, x.area || x.gegen || '', g.ps[0].hand.includes(k), g.gs.areaZones.flat(), g.ps[0].heroes.map((h, i) => g.sup(0)[i].includes(k)), g.ps[0].discardPile.includes(k), !!nochmal, g.inv.length]);
    };
    await lauf('Skulltop Castle'); await lauf('The Golden Gate', { area: 'Slippery Ice' }); await lauf('Invisibility', { ziel: 'hero-0-1' }); await lauf('Royal Treasury', { ziel: 0 }); await lauf('Prayer'); await lauf('Siege'); await lauf('Skulltop Castle', { gegen: "The Master's Plan" });
    { const g = await game({ heroes: [{ sup: [W] }, {}, {}] }, { hand: ['Skulltop Castle'] }, { phase: 4, active: 1 }), w = g.inst(0, 0, 0); w.controller = w.stolenBy = 1; g.on(/Skeleton Wizard/, nimm('Skulltop Castle'), { kind: 'handPick' }); await g.creature(1, 0, 0, { charmedOwner: 0 }); r.push(['gestohlen', g.gs.areaZones]); }
    return r;
  },
  // Stellan löst bei „Schaden + Freeze/Stun/Negate" des Gegners aus, aber nur einmal je Treffer und je Zug; war er schon vorher gefroren oder kommt der Treffer aus der eigenen Hand, bleibt er stumm
  stellanEinmal: async () => {
    const r = [], S = { name: 'Stellan, the Calm Cat', hp: 500, maxHp: 500 };
    for (const [t, x] of [['Icebolt', { hand: ['Icebolt'] }], ['Quick Attack', { hand: ['Quick Attack'] }], ['Trunk Sand', { hand: ['Trunk Sand'] }], ['vorher gefroren', { hand: ['Icebolt'], vor: 1 }], ['Iceage', { hand: ['Iceage'] }], ['eigener Icebolt', { hand: ['Icebolt'], eigen: 1 }]]) {
      const da = { heroes: [S, {}, {}], hand: [BIRD, 'Loyal Terrier'] }, an = { hand: x.hand, heroes: [{ atk: 60, abil: [KF, DE, DM] }, { atk: 60, abil: [KF, DE, DM] }, {}] };
      const g = x.eigen ? await game({ hand: [...x.hand, BIRD], heroes: [S, { abil: [DE] }, {}] }, {}, { phase: 3 }) : await game(an, da, { phase: 3 }), s = x.eigen ? 0 : 1;
      if (x.vor) { g.ps[1].heroes[0].statuses = { frozen: { duration: 2, appliedBy: 0 } }; }
      g.on(/^(Icebolt|Quick|Trunk|Iceage)/, [`hero-${s}-0`], { kind: 'target', always: true }); g.on(/^Stellan/, (ep) => ({ selectedCards: [ep.cards[0].name] }), { kind: 'cardGalleryMulti', always: true });
      await g.play(0, x.hand[0], { hero: x.eigen ? 1 : 0 }); const zahlen = [zahl(g, /^Stellan/)]; await g.run(g.e.addHeroStatus(s, 0, 'burned', { appliedBy: 1 - s })); await g.settle(); zahlen.push(zahl(g, /^Stellan/));   // danach noch ein gegnerischer Status im selben Zug
      r.push([t, zahlen, g.sup(s)[0].filter(Boolean).length, Object.keys(g.ps[s].heroes[0].statuses)]);
    }
    return r;
  },
  // Demon's Gate wirkt Gathering Storm und Intrude („Attach … to the user"): sie gehen an den Hero, unter dem das Tor liegt, und wirken für dessen Kontrolleur, auch wenn der Gegner das Tor kontrolliert; ohne Platz an einem lebenden Hero nicht wählbar
  torNutzer: async () => {
    const r = [], G = "Demon's Gate";
    for (const lage of ['eigen', 'voll', 'besiegt', 'Tor gestohlen', 'Hero übernommen']) for (const k of ['Gathering Storm', 'Intrude']) {
      const pi = /gest|über/.test(lage) ? 1 : 0, voll = Array(8).fill(BIRD);
      const g = await game({ hand: pi ? [] : [k], deck: voll, heroes: [{ hp: lage === 'besiegt' ? 0 : 400, sup: lage === 'voll' ? [G, BIRD, BIRD] : [G] }, {}, {}] }, { hand: pi ? [k] : [], deck: voll }, { phase: 4, active: pi }), t = g.inst(0, 0, 0);
      if (pi) t.controller = t.stolenBy = 1; if (lage === 'Hero übernommen') await klau(g, 1, 0, 0);
      g.on(/^Demon/, (ep) => ({ selectedCards: [{ handIndex: ep.eligibleIndices[0], cardName: k }] }), { kind: 'handPick' }); await g.creature(pi, 0, 0, pi ? { charmedOwner: 0 } : {});
      const liegt = g.sup(0)[0].includes(k); let wirkt = null; g.prompts.length = 0;
      if (liegt && k === 'Intrude') { for (const z of [0, 1]) { g.gs.activePlayer = z; await g.run(g.e.actionDrawCards(z, 1, { source: 'x' })); } wirkt = g.find(/^Intrude/).map(p => p.pi); }
      else if (liegt) { await g.end(); await g.end(); wirkt = g.find(/^Gathering/).map(p => 1 - p.pi); }
      r.push([lage, k, liegt, g.ps[pi].hand.includes(k), wirkt]);   // `wirkt`: für welchen Spieler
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
