'use strict';
// Hilfsprozess zu `abschluss-me.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Geht der letzte unbesiegte Hero, den ein Spieler nur durch Mind Control & Co. führt, an seinen Besitzer zurück, hat der Spieler verloren
  rueckgabeEnde: async () => {
    const r = [], tot = { hp: 0, maxHp: 400 };
    for (const [karte, x] of [['Juice', { hand: ['Juice'] }], ['Rescue Mission', { hand: ['Rescue Mission'] }], ['Secret Spell Book', { hand: ['Secret Spell Book'] }], ['Memory Blast', { hand: ['Memory Blast'] }]]) {
      const mc = karte === 'Juice', g = await game({ hand: mc ? ['Mind Control'] : [], heroes: [mc ? { abil: [MA, DM], hp: 50 } : tot, tot, tot] }, { ...x, gold: 40, heroes: [{ abil: [SM, MA, KF] }, { sup: ['Glass Sword'] }, { abil: [DE, SU, DM] }] }, { phase: mc ? 3 : 2, active: mc ? 0 : 1 });
      if (mc) { g.on(/Juice/, 'no', { p: 1, kind: 'confirm' }); g.on(/Mind Control/, 'hero-1-1', { p: 0, kind: 'target' }); await g.play(0, 'Mind Control', { hero: 0 }); await g.run(g.e.actionDefeatHero({ name: 'X', owner: 1, controller: 1 }, g.ps[0].heroes[0])); await g.settle(); r.push(!!g.over); g.on(/Juice/, 'yes', { p: 1, kind: 'confirm' }); g.on(/Juice/, 'hero-1-1', { p: 1, kind: 'target' }); await g.phase(4); await g.end(); await g.settle(); r.push([karte, g.over || null]); continue; } else await klau(g, 0, 1, 1);
      if (/Rescue|Memory/.test(karte)) await g.phase(3); g.on(null, 'hero-1-1', { p: 1, kind: 'target' });
      let ok = await g.play(1, karte, { hero: 0 }); if (!ok) ok = await g.play(1, karte, { hero: 2 }); await g.settle(); r.push([karte, ok, g.over || null]);
    }
    return r;
  },
  // Anti Magic Enchantment: auch das Anlegen eines gegnerischen Spells (und jede Wirkung ohne Schaden) „trifft" den Hero — einmal gefragt, bei Ja geht die Karte wirkungslos in die Ablage; eigene Anhängsel fragen nicht
  verzaubertAnhaengsel: async () => {
    const r = [], ame = (g) => { const i = g.e.cardInstances.find(c => c.name === 'Glass Sword'); i.counters.antiMagicEnchanted = { ownerPi: 0, charges: 1 }; i.counters.buffs = { anti_magic_enchanted: {} }; };
    for (const [k, ja] of [['Curse', 1], ['Curse', 0], ['Spell Shackle', 1], ['Decisive Defeat', 1], ['Overheal Shock', 1], ['Piggyfication', 1], ['Regeneration', 1], ['Mind Control', 1], ["The Master's Orders", 1], ['Disruption Ray', 1], ['Memory Wipe', 1], ['Butterfly Cloud', 1]]) {
      const tot = k === 'Mind Control' ? { hp: 0, maxHp: 400 } : {};
      const g = await game({ hand: [BIRD, BIRD], heroes: [{ abil: [KF], sup: ['Glass Sword'] }] }, { hand: [k, 'Piggyfied Hero'], heroes: [{ abil: [MA, DE, SU] }, tot, tot] }, { active: 1, phase: 3, mut: ame });
      g.on(null, 'hero-0-0', { p: 1, kind: 'target', always: true }); g.on(/Anti Magic Ench/, ja ? 'yes' : 'no', { always: true }); const ok = await g.play(1, k, { hero: 0 });
      r.push([k, ok, zahl(g, /Anti Magic Ench/), g.sup(0)[0].filter(Boolean).length, g.ps[1].discardPile.includes(k), g.hp(0, 0), Object.keys(g.ps[0].heroes[0].buffs || {}).length, g.ps[0].abilityZones[0].flat().length, g.ps[0].heroes[0].charmedBy ?? null]);
    }
    const g = await game({ hand: ['Regeneration'], heroes: [{ abil: [SU], sup: ['Glass Sword'] }] }, {}, { phase: 3, mut: ame }); g.on(null, 'hero-0-0', { kind: 'target' }); await g.play(0, 'Regeneration', { hero: 0 }); r.push([zahl(g, /Anti Magic Ench/), g.sup(0)[0]]);
    return r;
  },
  // Invisibility und Butterfly Cloud schützen nur vor Attacks, Spells und Creature-Effekten: Abilities, Hero-Effekte, Artifacts und Potions dürfen den Hero wählen
  unsichtbarQuellen: async () => {
    const r = [];
    for (const st of [{ invisible: true }, { untargetable: true }]) for (const [k, art] of [['Snow Cannon', 2], ['Poison Vial', 2], ['Sword in a Bottle', 2], ['Occultism', 'a'], ['Charme', 'a'], ['Skeleton Archer', 'c'], ['Icebolt', 3], ['Attack', 3]]) {
      const g = await game({ heroes: [{ st }, {}, {}] }, { hand: typeof art === 'number' ? [k] : [], gold: 40, heroes: [{ abil: k === 'Charme' ? [['Charme', 'Charme', 'Charme']] : [['Occultism'], DM, KF], sup: [BIRD, 'Skeleton Archer'] }] }, { active: 1, phase: art === 3 ? 3 : 2 });
      g.on(/sacrifice/i, 'equip-1-0-0', { p: 1, kind: 'target' });
      if (art === 'a') await g.freeAbility(1, 0, 0); else if (art === 'c') await g.creature(1, 0, 1); else await g.play(1, k, { hero: 0 });
      const p = g.prompts.filter(p => p.kind === 'target' && p.pi === 1 && p.pt.validTargets.some(t => t.owner === 0)).pop(); r.push([k, p ? p.ids.includes('hero-0-0') : null]);
    }
    return r;
  },
  // Invisibility fällt auch ab, wenn die Attack bzw. der Spell erst nach der Zielwahl negiert wird — gewählt wurde schon; in der Kette negiert, bleibt sie
  unsichtbarNegiert: async () => {
    const r = [], un = (abil) => ({ abil, sup: ['Invisibility'], st: { invisible: true } });
    for (const [k, gegen] of [['Fireball', 'Anti Magic Shield'], ['Heavy Hit', 'Invisibility Cloak'], ['Fireball', "The Master's Plan"]]) { const g = await game({ hand: [k], heroes: [un([DM, KF])] }, { hand: [gegen], gold: 30, heroes: [{ abil: [MA, DE, SU] }] }, { phase: 3 });
      g.on(new RegExp(k + ' \\|'), 'hero-1-0', { p: 0, kind: 'target' }); await g.play(0, k, { hero: 0 }); r.push([gegen, g.hp(1, 0), g.sup(0)[0][0], g.ps[0].discardPile.includes('Invisibility')]); }
    return r;
  },
  // Prophecy of Tempeste: der Träger nimmt nie mehr als 100, auch umgeleitet, mit Boni des Angreifers und Verdopplung; unreduzierbarer Schaden der Quelle geht durch (Club of Gobbo, Ida)
  tempesteDeckel: async () => {
    const r = [], Z = 'Zamorin, the Spice Rajah';
    for (const [held, waffe, karte, ziel, st] of [[Z, "The Master's Sword", 'Attack', 1], [Z, 'Warhorse', 'Attack', 1], [Z, "The Master's Sword", 'Attack', 0], [Z, '', 'Attack', 0, 1], [Z, '', 'Attack', 1], [Z, 'Club of Gobbo', 'Attack', 0], ['Ida, the Adept of Destruction', '', 'Fireball', 0]]) {
      const g = await game({ heroes: [{ sup: ['Prophecy of Tempeste', st ? 'Shrink' : ''] }, {}, {}] }, { hand: [karte], heroes: [{ name: held, atk: ziel && !waffe ? 60 : 150, abil: [KF, DM], sup: [waffe] }] }, { active: 1, phase: 3 }); if (st) await g.run(g.e.addHeroStatus(0, 0, 'shrunk', { appliedBy: 1, source: 'Shrink', _fromAttachment: 'Shrink', permanent: true }));
      g.on(new RegExp(karte + ' \\|'), [`hero-0-${ziel}`], { p: 1, kind: 'target' }); await g.play(1, karte, { hero: 0 }); r.push([waffe || held, ziel, g.ps[0].heroes.map(h => h.maxHp - h.hp)]); }
    return r;
  },
  // Umgeleiteter Schaden trägt die Boni des Angreifers schon in sich: Johanna nimmt genau die Hälfte, nicht noch einmal den Bonus von The Master's Sword oder Warhorse
  umleitungBonus: async () => {
    const r = [];
    for (const waffe of ['', "The Master's Sword", 'Warhorse']) for (const ziel of ['hero-0-1', 'equip-0-1-0']) { const g = await game({ heroes: [{ name: 'Johanna, Crusader of Light' }, { sup: ['Skeleton Archer'] }] }, { hand: ['Attack'], heroes: [{ atk: 40, abil: [KF], sup: [waffe] }] }, { active: 1, phase: 3 });
      g.on(/Attack \|/, ziel, { p: 1, kind: 'target' }); await g.play(1, 'Attack', { hero: 0 }); r.push([waffe, ziel, g.ps[0].heroes.map(h => h.maxHp - h.hp)]); }
    return r;
  },
  // Lunatic Cycle - Half Moon: höchstens die halben Max-HP, egal ob Bonus oder Senkung zuerst rechnet
  halbmond: async () => {
    const r = [];
    for (const [sup, waffe] of [[['Lunatic Cycle - Half Moon'], "The Master's Sword"], [['Lunatic Cycle - Half Moon', 'Stoneskin'], ''], [['Stoneskin', 'Lunatic Cycle - Half Moon'], '']]) { const g = await game({ heroes: [{ hp: 400, sup }] }, { hand: ['Attack'], heroes: [{ atk: 300, abil: [KF], sup: [waffe] }] }, { active: 1, phase: 3 });
      g.on(/Attack \|/, 'hero-0-0', { p: 1, kind: 'target' }); await g.play(1, 'Attack', { hero: 0 }); r.push(400 - g.hp(0, 0)); }
    return r;
  },
  // „This damage cannot exceed …": Lifeforce Howitzer, Steam Dwarf Exterminator, Future Tech Bomb und Patty bleiben auch bei verdoppeltem Schaden unter ihrer Grenze
  schadenGrenze: async () => {
    const r = [], dis = (g) => { g.ps[1].heroes[0].buffs = { disrupted: { damageMultiplier: 2 } }; }, B = { heroes: [{ hp: 900, maxHp: 900 }] }, z = (g) => 900 - g.hp(1, 0);
    let g = await game({ gold: 40, hand: ['Future Tech Bomb'], discard: ['Future Tech Battery', 'Future Tech Jetpack', 'Future Tech Magic Modifier', 'Future Tech Gear', 'Future Tech Barrage'] }, B, { phase: 2, mut: dis }); await g.play(0, 'Future Tech Bomb'); r.push(z(g));
    g = await game({ heroes: [{ sup: ['Steam Dwarf Exterminator'] }] }, B, { phase: 2, mut: (g) => { dis(g); const c = g.e.cardInstances.find(c => c.name === 'Steam Dwarf Exterminator').counters; c.maxHp = c.currentHp = 250; } }); g.on(null, 'hero-1-0', { kind: 'target', always: true }); await g.creature(0, 0, 0); r.push(z(g));
    g = await game({ heroes: [{ hp: 100, sup: ['Lifeforce Howitzer'] }] }, B, { phase: 2, mut: dis }); g.on(null, 'hero-1-0', { kind: 'target', always: true }); await g.run(g.e.actionHealHero({ name: 'Heal', owner: 0, controller: 0 }, g.ps[0].heroes[0], 300)); r.push(z(g));
    g = await game({ heroes: [{ name: 'Patty, the Ninja of Revenge', abil: [KF, DM, MA] }] }, B, { phase: 2, mut: dis }); g.on(/Deal \d+/, 'hero-1-0', { kind: 'target' }); await g.heroFx(0, 0); r.push(z(g));
    return r;
  },
  // Prophecy of Tempeste: treffen mehrere Creatures zugleich, wird nach einem Nein die nächste angeboten
  tempesteZweite: async () => {
    const g = await game({ heroes: [{ sup: ['Prophecy of Tempeste'] }, { sup: [BIRD, 'Cute Bird'] }] }, { hand: ['Fireball'], heroes: [{ abil: [DM] }] }, { active: 1, phase: 3 });
    g.on(/Fireball \|/, ['equip-0-1-0', 'equip-0-1-1'], { p: 1, kind: 'target' }); g.on(/Prophecy/, 'no', { p: 0 }); g.on(/Prophecy/, 'yes', { p: 0 }); await g.play(1, 'Fireball', { hero: 0 });
    return [zahl(g, /Prophecy/), g.sup(0)[1], 400 - g.hp(0, 0)];
  },
  // Royal Treasury: Gold, das ein anderer Effekt als Folge ihres Bonus bringt, bekommt wieder einen Bonus — nur ihr eigener nicht
  schatzkammer: async () => {
    const g = await game({ hand: ['Treasure Chest', 'Nimble Monkee'], gold: 0, heroes: [{ abil: [['Magic Arts'], SM], sup: ['Royal Treasury', 'Non-Fungible Monkee'] }] }, {}, { phase: 2 }), v = g.ps[0].gold;
    g.on(/Nimble/, 'yes', { p: 0 }); await g.play(0, 'Treasure Chest'); return [g.ps[0].gold - v, g.sup(0)[0]];
  },
  // Overheal Shock bei vollen HP: auch Regeneration, Cannibalism und Mana-Consuming Blade machen ihre Heilung zu Schaden; ohne Overheal Shock bleiben sie bei vollen HP still
  heilungVoll: async () => {
    const r = [], CA = ['Cannibalism', 'Cannibalism', 'Cannibalism'];
    for (const st of [{ healReversed: { source: 'Overheal Shock', permanent: true } }, undefined]) {
      let g = await game({}, { heroes: [{ sup: ['Regeneration'], st }] }, { phase: 3, mut: (g) => { g.e.cardInstances.find(c => c.name === 'Regeneration').counters.regenerationLevel = 3; } }); await g.end(); r.push(g.hp(1, 0));
      g = await game({ heroes: [{ abil: [CA], st }, { sup: [BIRD] }] }, {}, { phase: 2 }); await g.run(g.e.actionDestroyCard({ name: 'X', owner: 1, controller: 1 }, g.inst(0, 1, 0))); await g.settle(); r.push(g.hp(0, 0));
      g = await game({ heroes: [{ sup: ['Mana-Consuming Blade'], st }] }, { hand: ['Icebolt'], heroes: [{ abil: [DM] }] }, { active: 1, phase: 3 }); g.on(/Icebolt \|/, 'hero-0-0', { p: 1, kind: 'target' }); await g.play(1, 'Icebolt', { hero: 0 }); r.push(g.hp(0, 0));
    }
    return r;
  },
  // „delete it / revive it" meint die besiegte Creature selbst: löscht sich Hell Fox, bleibt eine ältere Hell Fox in der Ablage unberührt (Call of the Deepsea, Diamond, Elixir of Immortality, Rewrite History)
  eigeneKopie: async () => {
    const r = [], F = 'Hell Fox', bolt = async (g, z) => { g.on(/Icebolt \|/, z, { p: 1, kind: 'target' }); await g.play(1, 'Icebolt', { hero: 0 }); }, B = { hand: ['Icebolt'], heroes: [{ abil: [DM] }] }, wo = (g) => [g.ps[0].discardPile.filter(c => c === F).length, g.ps[0].deletedPile.filter(c => c === F).length, g.sup(0).flat().filter(Boolean)];
    let g = await game({ hand: [BIRD], discard: [F], heroes: [{ abil: [SM], sup: ['Call of the Deepsea', F] }] }, B, { active: 1, phase: 3 }); await bolt(g, 'equip-0-0-1'); r.push(wo(g));
    g = await game({ discard: [F], deleted: [BIRD], heroes: [{ name: 'Diamond, the Bulwark of Peace', sup: [F] }] }, B, { active: 1, phase: 3 }); await bolt(g, 'equip-0-0-0'); r.push(wo(g));
    g = await game({ discard: [F], heroes: [{ sup: [F] }] }, B, { active: 1, phase: 3, mut: (g) => { g.ps[0].permanents = [{ id: 'perm-e', name: 'Elixir of Immortality' }]; g.e._trackCard('Elixir of Immortality', 0, 'permanent', -1, -1).counters.permId = 'perm-e'; } }); await bolt(g, 'equip-0-0-0'); r.push(wo(g));
    g = await game({ hand: ['Rewrite History'], discard: [F], heroes: [{ abil: [SM, SU, MA], sup: [F] }] }, B, { active: 1, phase: 3 }); await bolt(g, 'equip-0-0-0'); await g.end(); await g.phase(3); r.push(await g.play(0, 'Rewrite History', { hero: 0 }), wo(g));
    return r;
  },
  // Unter einer Such-Sperre (Siege) fragen Bishop of Kings [W], Tamed Hell Fox und Life-Searcher nicht nach einer Suche, die nichts brächte; Misfire und Hipdall bieten nichts an, was die Hand nicht erreicht
  suchsperreFragen: async () => {
    const r = [];
    for (const zu of [0, 1]) {
      const S = zu ? ['Siege'] : [], P = 'Pawn of Kings [W]';
      let g = await game({ heroes: [{ sup: S }] }, { deck: [P], heroes: [{ sup: ['Bishop of Kings [W]'] }] }, { phase: 4 }); await g.end(); r.push(zahl(g, /Bishop of Kings/));
      for (const k of ['Tamed Hell Fox', 'Life-Searcher from the Cosmic Depths']) { g = await game({ hand: [k, BIRD], deck: ['Life-Searcher from the Cosmic Depths'], heroes: [{ abil: [SM] }] }, { heroes: [{ sup: S }] }, { phase: 2 });
        g.on(/Search|Discard/, 'no', { always: true }); await g.run(g.e.summonFromPile(0, 'hand', k, 0, 0, { source: 'Arrival from the Cosmic Depths', alsZusatzaktion: true, hookExtras: { _summonedByCosmic: true, _summonedBy: 'Arrival from the Cosmic Depths' } })); await g.settle(); r.push(zahl(g, new RegExp(k.slice(0, 13)))); }
      g = await game({ hand: ['Treasure Chest'], deck: ['Treasure Chest'], gold: 30 }, { hand: ['Misfire'], heroes: [{ abil: [MA, DE, SU], sup: S }] }, { phase: 2 }); await g.play(0, 'Treasure Chest'); r.push(g.find(/Misfire/).filter(p => p.pi === 0).length, g.ps[0].discardPile.includes('Treasure Chest'));
      g = await mitStapel([BIRD], { heroes: [{ sup: ['Hipdall, Protector of Coolness'] }] }, { heroes: [{ sup: S }] }, { phase: 2 }); await g.run(g.e.actionPopCoolnessStackTo(0, 'discard')); await g.settle(); r.push(zahl(g, /Hipdall/), g.ps[0].discardPile.includes(BIRD));
    }
    return r;
  },
  // Toras, Taio und Mecha Pilot Heinz: erhaltene Boni je Artifact bleiben unter Decisive Defeat, Frost und Stun; neue Artifacts zählen erst danach, abgelegte nehmen ihren Bonus sofort mit
  negierterBonus: async () => {
    const r = [];
    for (const name of ['Toras, Master of all Weapons', 'Taio, the Sun Fencer', 'Future Tech Mecha Pilot Heinz']) for (const wie of ['Decisive Defeat', 'stunned']) {
      const g = await game({ gold: 60, hand: ['Glass Sword', 'Warhorse'], heroes: [{ name }] }, {}, { phase: 2 }), w = () => { const h = g.ps[0].heroes[0]; return name[0] === 'F' ? h.maxHp : h.atk; }, z = [w()], s = wie === 'stunned' ? wie : 'negated';
      const weg = async (n) => { await g.run(g.e.actionDestroyCard({ name: 'X', owner: 1, controller: 1 }, g.e.cardInstances.find(c => c.name === n))); await g.settle(); z.push(w()); };
      await g.play(0, 'Glass Sword', { hero: 0, slot: 0 }); z.push(w()); await g.run(g.e.addHeroStatus(0, 0, s, { appliedBy: 1, source: wie, ...(s === wie ? { duration: 3 } : { effectOnly: true, permanent: true }) })); await g.settle(); z.push(w());
      await g.play(0, 'Warhorse', { hero: 0, slot: 1 }); z.push(w()); await weg('Glass Sword'); await g.run(g.e.removeHeroStatus(0, 0, s)); await g.settle(); z.push(w()); await weg('Warhorse'); r.push(z);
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
