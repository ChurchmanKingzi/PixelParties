'use strict';
// Hilfsprozess zu `abschluss-n08.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Lehnt jemand den ausgelösten „you may"-Effekt einer Creature oder eines Heroes ab (Ferocious Jaguar Warrior, Loyal Terrier, Maya), bleibt der laufende Spell gespielt: keine Rückgabe, keine freie Action
  schussAbgelehnt: async () => {
    const r = [], sp = (g, pi, k) => [k, g.ps[pi].hand.includes(k), g.ps[pi].discardPile.includes(k), g.gs.areaZones[pi].includes(k), g.gs.currentPhase];
    for (const nein of [true, false]) {
      const wahl = (g, re, ziel) => g.on(re, nein ? null : ziel, { kind: 'target', always: true });
      for (const k of ['Temple of Sacrifice', 'Metamorphosis of Serket']) {
        const g = await game({ hand: [k], deck: [BIRD], heroes: [{ sup: [BIRD, 'Eager Oarsman'], abil: [SM, MA, DE] }, { sup: ['Ferocious Jaguar Warrior'] }] }, {}, { phase: 3 });
        wahl(g, /Jaguar/, 'hero-1-0'); g.on(/Temple of Sacrifice/, 'equip-0-0-0', { kind: 'target' });
        await g.play(0, k, { hero: 0 }); r.push([nein, ...sp(g, 0, k), g.hp(1, 0)]);
      }
      const f = await game({ heroes: [{ sup: ['Loyal Terrier', 'Loyal Bone Dog'] }] }, { hand: ['Fireball'], heroes: [{ abil: [DM] }] }, { active: 1, phase: 3 });
      wahl(f, /Terrier/, 'hero-1-1'); f.on(/Fireball/, ['equip-0-0-1', 'hero-0-1']); await f.play(1, 'Fireball', { hero: 0 }); r.push([nein, ...sp(f, 1, 'Fireball'), f.hp(1, 1)]);
      const m = await game({ hand: ['Begin the Race!'], deck: [BIRD, 'Eager Oarsman'], heroes: [{ name: 'Maya, the Nature Fairy', sup: ['Frog Race Boat'], abil: [SM] }, { sup: ['Whale Race Boat'] }, { sup: ['Snake Race Boat'] }] }, {}, { phase: 2 });
      wahl(m, /Maya/, 'hero-0-0'); await m.play(0, 'Begin the Race!', { hero: 0 }); r.push([nein, ...sp(m, 0, 'Begin the Race!'), m.sup(0).map((h) => h[1]), m.ps[0].heroes[0].maxHp]);
    }
    // bricht der Spieler den Spell selbst ab, bekommt er ihn weiter zurück
    for (const k of ['Icebolt', 'Fireball']) { const g = await game({ hand: [k], heroes: [{ abil: [DM], sup: ['Ferocious Jaguar Warrior'] }] }, {}, { phase: 3 }); g.on(new RegExp(k), null, { kind: 'target' }); await g.play(0, k, { hero: 0 }); r.push([k, g.ps[0].hand.includes(k), g.gs.currentPhase]); }
    return r;
  },
  // Slippery Skates und Declare the Winner: ein negiertes Verschieben ist verbraucht (Skates für diesen Zug, bei Declare the Winner für diese Creature)
  verschiebenNegiert: async () => {
    const r = [], W = 'Warrior of Teocuilatl', uhr = (g, n) => { g.e.cardInstances.find((c) => c.name === 'Doom Clock').counters.doom = n; };
    const g = await game({ heroes: [{ sup: ['Slippery Skates', BIRD] }] }, { area: 'Doom Clock', heroes: [{ sup: [W] }] }, { phase: 2 }); uhr(g, 5);
    g.on(/Skates/, { creatureSlot: 1, destHeroIdx: 1, destSlot: 0 }, { always: true });
    for (let i = 0; i < 3; i++) r.push([await g.equip(0, 0, 0), zahl(g, /Warrior/), g.sup(0)[0][1]]);
    const d = await game({ hand: ['Declare the Winner'], heroes: [{ sup: ['Whale Race Boat'], abil: [KF] }, { sup: ['Frog Race Boat', BIRD, BIRD] }, null] }, { area: 'Doom Clock', heroes: [{ sup: [W] }] }, { phase: 3 }); uhr(d, 9);
    d.on(/Declare the Winner/, (p) => [p.validTargets[0].id], { kind: 'target', always: true }); await d.play(0, 'Declare the Winner', { hero: 0 }); r.push([zahl(d, /Declare the Winner/), d.sup(0)[0].filter(Boolean)]);
    return r;
  },
  // Slippery Skates an einem übernommenen Hero: Verursacher ist, wer sie nutzt — eine eigene Creature mit Golden Wings lässt sich verschieben
  skatesUebernommen: async () => {
    const r = [];
    for (const w of [false, true]) {
      const g = await game({ hand: [BIRD, 'Golden Wings'], heroes: [{ abil: [SM] }] }, { heroes: [{ sup: ['Slippery Skates'], abil: [SM] }] }, { phase: 3 });
      await klau(g, 0, 1, 0); await klau(g, 0, 1, 1); await g.play(0, BIRD, { ...fremd(1), slot: 1 });
      if (w) { g.on(/Golden Wings/, 'equip-1-0-1', { kind: 'target' }); await g.play(0, 'Golden Wings', { hero: 0 }); }
      g.on(/Skates/, { creatureSlot: 1, destHeroIdx: 1, destSlot: 0 }); await g.equip(0, 0, 0, { heroOwner: 1 }); r.push([w, g.sup(1).map((h) => h.filter(Boolean))]);
    }
    return r;
  },
  // Non-Fungible Monkee zahlt, wenn die Monkee wirklich weg ist: eine sterbende Cheeky Monkee schießt nicht mehr, Resilient Monkee kommt auch nach Zerstörung und Opfer aus der Ablage zurück
  monkeeWeg: async () => {
    const r = [], N = 'Non-Fungible Monkee';
    for (const m of ['Cheeky Monkee', 'Resilient Monkee', 'Nimble Monkee']) for (const wie of ['schaden', 'zerstört', 'opfer']) {
      const g = await game({ gold: 10, hand: wie === 'opfer' ? ['Guardian of Teocuilatl'] : wie === 'zerstört' ? [BIRD] : [], heroes: [{ sup: [m, N], abil: [SM] }, { sur: wie === 'zerstört' ? 'Afflicted Vermin' : '' }] }, { hand: ['Icebolt'], heroes: [{ abil: [DM] }] }, { active: wie === 'schaden' ? 1 : 0, phase: 3 });
      g.on(/Icebolt/, 'equip-0-0-0'); g.on(/Vermin.*Choose/, 'equip-0-0-0', { kind: 'target' });
      if (wie === 'schaden') await g.play(1, 'Icebolt', { hero: 0 }); else await g.play(0, wie === 'opfer' ? 'Guardian of Teocuilatl' : BIRD, { hero: 0, slot: 2 });
      r.push([m, wie, zahl(g, /Cheeky Monkee \|/), zahl(g, /Resilient Monkee \|/), g.sup(0)[0][0], g.ps[0].gold]);
    }
    const f = await game({ gold: 10, heroes: [{ sup: ['Cheeky Monkee', N, N] }, { sup: ['Nimble Monkee', BIRD, 'Criminal Monkee'] }] }, { hand: ['Flame Avalanche'], heroes: [{ abil: [DM] }] }, { active: 1, phase: 3 });
    await f.play(1, 'Flame Avalanche', { hero: 0 }); r.push(['Flame Avalanche', zahl(f, /Cheeky/), f.ps[0].gold]);
    return r;
  },
  // Golden Bananas kostet, bevor es Gold gibt: der Preis lässt sich nicht mit den Gewinnen ausgeben, Logan verliert bei 0 Gold seine Counter, Criminal Monkee fragt auf die 4 Gold des Preises
  bananenPreis: async () => {
    const r = [], G = 'Golden Bananas', C = 'Criminal Monkee';
    for (const gold of [0, 4]) {
      const g = await game({ gold, hand: [G, C, 'Nimble Monkee'], discard: ['Resilient Monkee'], heroes: [{ sup: ['Cheeky Monkee'], abil: [SM] }, { abil: [SM] }] }, {}, { phase: 2 });
      const vor = g.ps[0].gold; await g.play(0, G); const aus = g.log(/gold_spend/).length, ein = g.log(/gold_gain/).slice(1).length; r.push([vor, g.ps[0].gold, ein, aus, g.prompts.filter((p) => p.kind === 'confirm').map((p) => p.title)]);
    }
    for (const gold of [0, 1]) { const g = await game({ gold, hand: [G], heroes: [{ name: 'Logan, the Investment Monkee' }] }, {}, { phase: 2 }); g.ps[0].heroes[0]._investCounters = 10; await g.play(0, G); r.push([gold + 4, g.ps[0].gold, g.ps[0].heroes[0]._investCounters || 0]); }
    const n = await game({ gold: 6, hand: [G], heroes: [{}] }, { hand: ['Tool Freezer'], heroes: [{ abil: [MA] }] }, { phase: 2 }); await n.play(0, G); r.push(['Tool Freezer', n.ps[0].gold, n.ps[0].discardPile.includes(G)]);
    return r;
  },
  // Ushabti: die eingelagerte Creature leuchtet nur in den Phasen, in denen sie sich auch beschwören lässt
  ushabtiPhase: async () => {
    const g = await game({ hand: ['Ushabti of the Great Pharaoh'], heroes: [{ sup: [BIRD], abil: [SM] }] }, {}, { phase: 2 }), r = [];
    await g.play(0, 'Ushabti of the Great Pharaoh'); await g.end(); await g.end();
    for (const ph of [2, 3, 4]) { if (ph > 2) await g.phase(ph); r.push([ph, g.state[0].ushabtiSummonable.length]); }
    return r;
  },
  // Fragen mit Antwortliste tragen ihren Text dort, wo der Client ihn anzeigt (zwei Doom Clocks, Doom Prophecy, Gravedigger)
  frageText: async () => {
    const r = [], text = (g, re) => g.prompts.filter((p) => p.kind === 'optionPicker' && re.test(p.title)).map((p) => p.ep.description || '');
    const g = await game({ area: 'Doom Clock', heroes: [{ sup: ['Swift Eagle Warrior'], abil: [SM] }], hand: ['Ferocious Jaguar Warrior'] }, { area: 'Doom Clock' }, { phase: 2 });
    for (const c of g.e.cardInstances) if (c.name === 'Doom Clock') c.counters.doom = 3;
    await g.creature(0, 0, 0); await g.play(0, 'Ferocious Jaguar Warrior', { hero: 0, slot: 1 }); r.push(text(g, /Eagle/), text(g, /Jaguar/));
    const d = await game({ hand: ['Doom Prophecy'], deck: ['Doom Clock'], heroes: [{ abil: [DE] }] }, {}, { phase: 3 }); await d.play(0, 'Doom Prophecy', { hero: 0 }); r.push(text(d, /Prophecy/));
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
