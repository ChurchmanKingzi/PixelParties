'use strict';
// Hilfsprozess zu `abschluss-y.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Ein negiertes Artifact kostet sein volles Gold genau einmal, egal wann und wodurch es negiert wird; gratis nur bei Tool Freezer und Key
  negiertKostet: async () => {
    const r = [], DRAG = 'Dragsparov, the King of Dragons', N = { MP: ["The Master's Plan"], Rusty: ['Rusty Touch'], Misfire: ['Misfire'], Freezer: ['Tool Freezer'], Key: [], Lunar: [], Duty: ['Off Duty'], Dream: ['Dream Dust'], Party: ['Party Crasher'], Rain: ['Divine Gift of Rain'] };
    for (const [k, ns] of [['Arcane Lamp', ['MP', 'Rusty', 'Misfire', 'Freezer', 'Key', 'Lunar', 'Dream', 'Rain']], ['Cute Crown', ['MP', 'Rusty', 'Freezer', 'Key', 'Party']], ['Cloud Pillow', ['Misfire', 'Party']], ['Pollution Spewer', ['MP', 'Duty', 'Freezer']], ['Powder Keg', ['Duty']], ['Book of Doom', ['MP', 'Rusty', 'Dream', 'Party', 'Freezer']], ['Beer', ['Party', 'MP']], ['Dark Gear', ['MP', 'Dream', 'Key']], ['Capture Net', ['MP', 'Dream']], ["Smuggler's Pier", ['Lunar']]]) {
      const z = [k];
      for (const n of ns) {
        const ziel = /Gear|Net/.test(k) ? 'Tuscan Artist' : DRAG;
        const g = await game({ hand: [k, BIRD], gold: 40, heroes: [{ hp: 350, maxHp: 400, st: { burned: { appliedTurn: 3, appliedBy: 1 } }, abil: [KF, DM, SM], sup: [k === 'Dark Gear' ? '' : BIRD] }] },
          { hand: N[n], gold: 100, heroes: [{ name: n === 'Key' ? 'Key, the Cursed Thief' : undefined, abil: [MA, DE, SU], sup: [ziel], sur: n === 'Lunar' ? 'Lunar Eclipse' : undefined }, { abil: [KF, DM, SM], sup: [n === 'Lunar' ? 'Lunatic Cycle - Full Moon' : ''] }] }, { phase: 2, mut: (g) => { for (const i of g.e.cardInstances) if (i.name === ziel) i.counters.attachedHero = 'Gon, the Frostbringer'; } });
        g.on(/./, 'yes', { p: 1, kind: 'confirm', always: true }); g.on(/./, (ep) => { const t = ep.validTargets.filter(t => !t.ineligible), d = t.find(t => t.id === 'equip-1-0-0'), e = t.find(t => t.owner === 0); return [(d && (n === 'Dream' || /Gear|Net/.test(k)) ? d : n === 'Party' && e ? e : t[0]).id]; }, { p: 0, kind: 'target', always: true });
        const v = g.ps[0].gold; await g.play(0, k, { hero: 0, slot: 1 });
        z.push(`${n}:${v - g.ps[0].gold}${['discardPile', 'deletedPile', 'mainDeck'].filter(p => g.ps[0][p].includes(k)).map(p => p[0] + p[1]).join()}${g.ps[1].hand.includes(k) ? 'Dieb' : ''}${N[n].length && g.ps[1].hand.includes(N[n][0]) ? '?' : ''}${g.inv.length ? 'INV' : ''}`);
      }
      r.push(z);
    }
    return r;
  },
  // Der Preis des negierten Artifacts ist der beim Spielen gültige: Rabatte gehen ab und sind eingelöst, Misfires Nullpreis gilt erst für die nächste Kopie, Dajans Deck-Artifact kostet 10 weniger, „exactly 4 Gold" löst aus
  negiertRabatt: async () => {
    const r = [], P = (h) => ({ hand: h, gold: 60, heroes: [{ abil: [MA, DE, SU] }] });
    { const g = await game({ hand: ['Arcane Lamp', 'Arcane Lamp'], gold: 40, heroes: [{ abil: [SM] }] }, P(["The Master's Plan"]), { phase: 2 }); g.ps[0]._nextArtifactCostReduction = 4; g.ps[0]._nextArtifactCostReductionTurn = g.gs.turn;
      const v = g.ps[0].gold; await g.play(0, 'Arcane Lamp'); const w = g.ps[0].gold; await g.play(0, 'Arcane Lamp'); r.push(['Rabatt 4', v - w, w - g.ps[0].gold]); }
    { const g = await game({ hand: ['Arcane Lamp', 'Arcane Lamp'], gold: 40, heroes: [{ abil: [SM] }] }, P(['Misfire']), { phase: 2 }); const v = g.ps[0].gold; await g.play(0, 'Arcane Lamp'); const w = g.ps[0].gold; await g.play(0, 'Arcane Lamp'); r.push(['Misfire', v - w, w - g.ps[0].gold]); }
    for (const [k, neg] of [['Perfect Disguise', 'Rusty Touch'], ['Vampiric Sword', 'Misfire'], ['Vampiric Sword', 'Tool Freezer']]) {
      const g = await game({ rawDeck: [BIRD, k, ...Array(9).fill(BIRD)], gold: 90, heroes: [{ name: 'Legendary Explorer Dajan', abil: [SM] }] }, { ...P([neg]), gold: 200 }, { phase: 3 }); g.on(/./, { cardName: k, source: 'deck' }, { p: 0, kind: 'cardGallery' });
      const v = g.ps[0].gold; await g.heroFx(0, 0); r.push(['Dajan', k, neg, v - g.ps[0].gold, g.ps[0].discardPile.includes(k), g.inv]);
    }
    { const g = await game({ hand: ['Cloud Pillow', 'Criminal Monkee'], gold: 40, heroes: [{ abil: [SM] }] }, P(["The Master's Plan"]), { phase: 2 }); g.on(/Criminal/, 'yes', { p: 0 }); await g.play(0, 'Cloud Pillow'); r.push(['Criminal Monkee', zahl(g, /Criminal Monkee/) > 0]); }
    return r;
  },
  // Tool Freezer und Key erlassen auch die 6 Extra-Gold von The Eye of Ren; bekommt Key die Karte nicht (Boris), zahlt der Gegner alles; ein Reaktions-Artifact erstatten beide
  allesErlassen: async () => {
    const r = [];
    for (const [neg, k, boris] of [["The Master's Plan"], ['Tool Freezer'], ['Key, the Cursed Thief'], ['Key, the Cursed Thief', null, 1]]) {
      const key = neg[0] === 'K', g = await game({ hand: ['The Eye of Ren'], deck: ['Fireball', BIRD], gold: 40, heroes: [{ name: boris ? 'Boris, the Guardian of Blackport' : undefined }] }, { hand: key ? [] : [neg], gold: 60, heroes: [{ name: key ? neg : undefined, abil: [DE] }] }, { phase: 2 });
      g.on(/Eye of Ren/, { optionId: 'pay' }, { kind: 'optionPicker' }); const v = [g.ps[0].gold, g.ps[1].gold]; await g.play(0, 'The Eye of Ren'); r.push([neg, !!boris, v[0] - g.ps[0].gold, v[1] - g.ps[1].gold, g.ps[1].hand.includes('The Eye of Ren')]);
    }
    for (const mit of ['Key, the Cursed Thief', 'Tool Freezer', 'Rusty Touch']) { const key = mit[0] === 'K', g = await game({ hand: ['Arcane Lamp', ...(key ? [] : [mit])], gold: 90, heroes: [{ name: key ? mit : undefined, abil: [DE] }] }, { hand: ['Tool Freezer'], gold: 90, heroes: [{ abil: [DE] }] }, { phase: 2 }), v = g.ps.map(p => p.gold);
      await g.play(0, 'Arcane Lamp'); r.push(['Tool Freezer gegen Arcane Lamp', mit, g.ps.map((p, i) => v[i] - p.gold), g.ps[0].hand.includes('Tool Freezer')]); }
    return r;
  },
  // „Delete this card" gehört zum negierten Effekt: negierte Karten gehen in die Ablage, auch Reactions; Potions und Attas Spells werden weiter gelöscht
  loeschText: async () => {
    const r = [], wo = (g, p, k) => ['hand', 'discardPile', 'deletedPile'].filter(z => g.ps[p][z].includes(k)).join();
    for (const k of ['Weird Doll', 'Renewable Energy', 'Forbidden Zone', 'Healing Potion']) for (const neg of ["The Master's Plan", 'Lunar Eclipse']) {
      const l = neg[0] === 'L', g = await game({ hand: [k, BIRD], discard: ['Heal'], gold: 40, heroes: [{ hp: 300, maxHp: 400, abil: [DE] }] }, { hand: l ? [] : [neg], heroes: [{ abil: [DE, MA], sur: l ? neg : undefined, sup: [l ? 'Lunatic Cycle - Full Moon' : ''] }] }, { phase: k === 'Forbidden Zone' ? 3 : 2 });
      g.on(/./, { cancelled: true }, { kind: 'heroAction', always: true }); await g.play(0, k, { hero: 0 }); r.push([k, neg, wo(g, 0, k)]);
    }
    for (const [k, held] of [['Stealthy Pursuit'], ['Dive Down'], ['Dive Down', 'Atta, Speaker of Desires']]) for (const m of [0, 1]) {
      const taucht = k === 'Dive Down', neg = !m ? null : taucht ? "The Master's Plan" : 'Cute Camera', g = await game({ hand: neg ? [neg, 'Fireball'] : ['Fireball'], gold: 40, area: taucht ? 'Deepsea Castle' : undefined, heroes: [{ abil: [DM, DE] }] }, { hand: taucht ? [k] : [k, 'Fireball'], heroes: [{ name: held, abil: [MA, SU, DM] }, {}, {}] }, { phase: 3 });
      g.on(/./, 'yes', { kind: 'confirm', always: true }); g.on(/./, 'hero-0-1', { p: 1, kind: 'target', always: true }); if (taucht) { await g.end(); await g.end(); } else { await g.end(); await g.phase(3); await g.play(1, 'Fireball', { hero: 0 }); }
      r.push([k, held || null, neg, neg && g.ps[0].hand.includes(neg), wo(g, 1, k)]);
    }
    return r;
  },
  // Der Preis eines negierten Aufstiegs bleibt bezahlt: Artifacts, andere Fee bzw. Evolution Counter sind fort, die Karte liegt in der Ablage, der Hero steigt nicht auf
  aufstiegPreis: async () => {
    const r = [], { getEvo, setEvo } = require('../cards/effects/_waflav-shared'), D3 = ['Vampiric Sword', 'Cute Crown', 'Cute Wings'];
    for (const [n, held, x] of [['Future Tech Mecha Pilot Heinz', 'Visionary Genius Heinz', { sup: D3 }], ['Fern, the Liberated Fairy', 'Fern, the Ship Slave', { h1: { sup: D3 } }], ['Tempeluna, the Convergence Fairy', 'Luna, the Flame Fairy', { h1: { name: 'Tempeste, the Weather Fairy', abil: [KF] } }], ['Deep-Drowned Waflav', 'Waflav, the Metamorphing Monstrosity', { ec: 5 }], ["Layn, Master of Deri's Relic", 'Layn, Defender of Deri', { sup: ['Earth-Shattering Hammer, Relic of Deri'] }]]) for (const neg of ["The Master's Plan"]) {
      const g = await game({ hand: [n, BIRD], heroes: [{ name: held, sup: x.sup }, x.h1 || {}] }, { hand: [neg], heroes: [{ abil: [DE] }] }, { phase: 2 }); if (x.ec) setEvo(g.ps[0].heroes[0], x.ec);
      g.on(/./, (ep) => ep.validTargets.filter(t => !t.ineligible).slice(0, ep.config?.minRequired || 1).map(t => t.id), { p: 0, kind: 'target', always: true });
      const e = await g.play(0, n, { hero: 0 }); r.push([n, !!e?.success, g.ps[0].heroes.map(h => h.name), g.sup(0).flat().filter(Boolean), g.ps[0].discardPile, g.ps[0].deletedPile, getEvo(g.ps[0].heroes[0]), g.gs.activePlayer, g.inv]);
    }
    return r;
  },
  // „a different Action instead" (The Master's Plan, Lunar Eclipse, Off Duty) gibt es auch nach der letzten Mission-Ladung, genau einmal und ohne eine weitere Ladung; „an additional Action" (Party Crasher) sperrt Mission
  ersatzUnterMission: async () => {
    const r = [];
    for (const [neg, ladungen] of [["The Master's Plan", 1], ["The Master's Plan", 2], ['Lunar Eclipse', 1], ['Off Duty', 1], ['Party Crasher', 1]]) {
      const pc = neg[0] === 'P', l = neg[0] === 'L', k = pc ? 'Heal' : BIRD, g = await game({ hand: ['Mission of the Light Brigade', k, BIRD, 'Quick Attack', 'Quick Attack', BIRD], heroes: [{ hp: 200, maxHp: 400, abil: [KF, SM, SU] }, { abil: [SU, ['Support Magic']] }] }, { heroes: [{ abil: [DE, KF, MA], sur: l ? neg : undefined, sup: [l ? 'Lunatic Cycle - Full Moon' : ''] }] }, { phase: 3 });
      const angebote = []; g.on(/different Action|additional Action/, (ep) => { angebote.push(ep.eligibleCards.length > 0); return { cardName: 'Quick Attack', heroIdx: 0, handIndex: g.ps[0].hand.indexOf('Quick Attack') }; }, { p: 0, kind: 'heroAction', always: true }); g.on(/./, (ep) => [(ep.validTargets.find(t => t.owner === (pc ? 0 : 1) && !t.ineligible) || ep.validTargets[0]).id], { p: 0, kind: 'target', always: true });
      if (l) g.on(/Lunar/, 'no', { p: 1 }); await g.play(0, 'Mission of the Light Brigade', { hero: 1 }); if (l) g.rules.pop(); g.ps[0]._missionCharges = ladungen; for (const i of g.e.cardInstances) for (const t of Object.keys(i.counters?.aaGrants || {})) if (i.name.startsWith('Mission')) i.counters.aaGrants[t] = ladungen;
      if (!l) g.give(1, neg); g.on(/./, 'yes', { p: 1, kind: 'confirm', always: true }); const h = g.ps[0].hand.length;
      const ok = await g.play(0, k, { hero: 0, slot: 0 }); const danach = await g.play(0, 'Quick Attack', { hero: 0 });
      r.push([neg, ladungen, ok, angebote, g.ps[0]._missionCharges, danach]);
    }
    return r;
  },
  // Ein negierter Creature-, Ability- oder Hero-Effekt verbraucht die Zusatz-Action, die ihn bezahlt hat (Mission-Ladung); als Sofort-Action (Coffee) gibt es keine zweite Auswahl
  effektZusatz: async () => {
    const r = [], burn = { burned: { appliedTurn: 3, appliedBy: 1 } };
    for (const [was, neg] of [['The Spawn Mother', 'Assault for Teocuilatl'], ['The Spawn Mother', null], ['Adventurousness', 'Cybug LADYBUG'], ['Adventurousness', null], ['Champion, the Stormbringer', 'Divine Punishment'], ['Champion, the Stormbringer', null]]) {
      const c = was[0] === 'T', a = was[0] === 'A', g = await game({ hand: ['Mission of the Light Brigade', BIRD, BIRD], heroes: [{ name: c || a ? undefined : was, abil: [[a ? was : 'Fighting']], sup: [c ? was : ''] }, { abil: [SU, ['Support Magic']] }] },
        { deck: ['Magic Amethyst'], hand: neg && !c && !a ? [neg] : [], heroes: [{ abil: [KF, SM, DE], sur: neg && (c || a) ? neg : undefined, sup: [BIRD, BIRD, c ? BIRD : ''] }] }, { phase: 3 });
      g.on(/./, 'yes', { p: 1, kind: 'confirm', always: true }); await g.play(0, 'Mission of the Light Brigade', { hero: 1 }); const v = [g.gs.currentPhase, g.ps[0]._missionCharges, g.ps[0].gold];
      const e = c ? await g.creature(0, 0, 0) : a ? await g.ability(0, 0, 0) : await g.heroFx(0, 0); r.push([was, neg, e, ...v, g.ps[0]._missionCharges, g.ps[0].gold - v[2], g.prompts.filter(p => p.kind === 'heroAction').length]);
    }
    for (const [was, neg] of [['Adventurousness', 'Cybug LADYBUG'], ['Champion, the Stormbringer', 'Divine Punishment']]) {
      const a = was[0] === 'A', g = await game({ hand: ['Coffee', BIRD, BIRD], gold: 40, heroes: [{ name: a ? undefined : was, abil: [[a ? was : 'Fighting'], SM], st: burn }] }, { deck: ['Magic Amethyst'], hand: a ? [] : [neg], heroes: [{ abil: [SM, DE], sur: a ? neg : undefined }] }, { phase: 2 });
      g.on(/./, 'yes', { p: 1, kind: 'confirm', always: true }); g.on(/Coffee/, 'hero-0-0', { p: 0, kind: 'target' }); g.on(/Coffee/, { selectedStatuses: ['burned'] }, { kind: 'statusSelect' });
      let n = 0; g.on(/./, () => (n++ ? { cancelled: true } : a ? { abilityActivation: true, heroIdx: 0, zoneIdx: 0 } : { heroEffectActivation: true, heroIdx: 0, effectName: was }), { p: 0, kind: 'heroAction', always: true });
      await g.play(0, 'Coffee'); r.push(['Coffee', was, n, g.ps[0].gold, g.ps[1].hand.length, g.sup(1)[0][0]]);
    }
    return r;
  },
  // Negiert Dream Dust einen Hero-Effekt, der eine Action gekostet hat, gibt es genau eine zusätzliche Action; unter Mission nur, solange noch eine Ladung da ist
  effektErsatz: async () => {
    const r = [], K = 'Kohta, Master of Super-Killing', DRAG = 'Dragsparov, the King of Dragons';
    for (const mission of [null, 2, 1]) {
      const g = await game({ hand: ['Mission of the Light Brigade', 'Quick Attack', 'Quick Attack', BIRD], heroes: [{ name: K, abil: [KF] }, { abil: [SU, ['Support Magic']] }] }, { heroes: [{ abil: [DE, MA, SU], sup: [DRAG] }] }, { phase: 3 });
      if (mission) { await g.play(0, 'Mission of the Light Brigade', { hero: 1 }); g.ps[0]._missionCharges = mission; for (const i of g.e.cardInstances) for (const t of Object.keys(i.counters?.aaGrants || {})) if (i.name.startsWith('Mission')) i.counters.aaGrants[t] = mission; }
      g.give(1, 'Dream Dust'); for (const i of g.e.cardInstances) if (i.name === DRAG) i.counters.attachedHero = 'Gon, the Frostbringer';
      g.on(/./, 'yes', { p: 1, kind: 'confirm', always: true }); g.on(/./, 'equip-1-0-0', { p: 0, kind: 'target' }); let n = 0; g.on(/./, () => { n++; return { cardName: 'Quick Attack', heroIdx: 0, handIndex: g.ps[0].hand.indexOf('Quick Attack') }; }, { p: 0, kind: 'heroAction', always: true });
      await g.heroFx(0, 0); r.push([mission, g.ps[1].discardPile.includes('Dream Dust'), g.sup(1)[0][0], n, g.ps[0]._missionCharges ?? null, g.gs.currentPhase]);
    }
    return r;
  },
  // Kosten, die von einer Wahl abhängen: vor der Wahl negiert (Staff of Illusions, Cool Repair) 0 Gold, danach voll; Tool Freezer und Key richten sich nach demselben Preis, auch gegen ein gratis gespieltes Artifact
  variableKosten: async () => {
    const r = [], Z = ['equip-1-0-0'], F = [[ 'Staff of Illusions'], ['Cool Repair', 'hero-0-0'], ['Beer', ['hero-0-0', 'hero-0-1']], ['Book of Doom', ['hero-1-0', 'hero-1-1', 'hero-1-2']], ['Dark Gear', Z], ['Capture Net', Z], ['Cool Presents', ['hand-0-1', 'hand-0-2']], ['Future Tech Copy Device'], ['Possessed Blade of Sinister Vengeance'], ['Idej Sword - Muras'], ['Cool Cheese'], ['Alchemic Journal']];
    for (const [k, wahl] of F) {
      const z = [k];
      for (const neg of ["The Master's Plan", 'Rusty Touch', 'Tool Freezer', 'Key, the Cursed Thief', 'Party Crasher', null]) {
        if (neg === 'Party Crasher' && !/Beer|Repair/.test(k)) continue;
        const key = neg?.[0] === 'K', b = { burned: { appliedTurn: 3, appliedBy: 1 } }, g = await game({ hand: [k, BIRD, 'Heal'], deck: ['Quick Attack', 'Loyal Shepherd'], discard: ['Cute Crown', 'Future Tech Gun'], potions: ['Healing Potion', 'Healing Potion'], gold: 90, heroes: [{ name: k[0] === 'I' ? 'Idej Lord Nobunakin' : undefined, st: k === 'Beer' ? b : undefined, abil: [KF, k[0] === 'P' ? [] : SM] }, { st: k === 'Beer' ? b : undefined }] },
          { hand: neg && !key ? [neg] : [], gold: 200, heroes: [{ name: key ? neg : undefined, abil: [DE, KF], sup: ['Tuscan Artist'] }] }, { phase: 2 });
        g.on(/./, 'yes', { kind: 'confirm', always: true }); g.on(/Staff/, { cardName: 'Loyal Shepherd', source: 'deck' }, { kind: 'cardGallery' }); g.on(/Copy/, { cardName: 'Future Tech Gun', source: 'discard' }, { kind: 'cardGallery' }); g.on(/Repair/, { cardName: 'Cute Crown', source: 'discard' }, { kind: 'cardGallery' }); if (wahl) g.on(/./, neg === 'Party Crasher' && k === 'Beer' ? 'hero-0-0' : wahl, { p: 0, kind: 'target' });
        const v = g.ps.map(p => p.gold); await g.play(0, k, { hero: 0, slot: 0 }); z.push(`${neg ? neg.split(' ').map(w => w[0]).join('') : '-'}:${v[0] - g.ps[0].gold}/${v[1] - g.ps[1].gold}${neg && !key && g.ps[1].hand.includes(neg) ? '?' : ''}${g.inv.length ? 'INV' : ''}`);
      }
      r.push(z);
    }
    for (const [k, ziele] of [['Beer', ['hero-0-0', 'hero-0-1']], ['Staff of Illusions']]) { const b = { burned: { appliedTurn: 3, appliedBy: 1 } }, g = await game({ hand: ['Experimentation'], rawDeck: [BIRD, k, ...Array(9).fill(BIRD)], heroes: [{ abil: [MA], st: b }, { st: b }] }, { hand: ['Tool Freezer'], gold: 90 }, { phase: 3 });
      if (ziele) g.on(/./, ziele, { p: 0, kind: 'target' }); const v = g.ps[1].gold; await g.play(0, 'Experimentation', { hero: 0 }); r.push(['gratis', k, v - g.ps[1].gold, g.ps[1].hand.length]); }
    return r;
  },
  // Tool Freezer: nur Gold kommt zurück — das Opfer für Hive's Crown bleibt weg; die noch offene Löschung von Hammer Throw entfällt, bei anderen Negationen nicht
  zusatzkosten: async () => {
    const r = [];
    for (const neg of ['Tool Freezer', "The Master's Plan"]) {
      const g = await game({ hand: ["Hive's Crown", 'Sparkfly Queen'], gold: 40, heroes: [{ abil: [SM], sup: ['Sparkfly Attendant'] }] }, { hand: [neg], gold: 90, heroes: [{ abil: [DE] }] }, { phase: 2 }); g.on(/./, 'yes', { kind: 'confirm', always: true }); const v = g.ps[0].gold; const ok = await g.play(0, "Hive's Crown"); r.push([neg, ok, v - g.ps[0].gold, g.sup(0)[0][0], g.ps[1].hand.length]);
      const h = await game({ hand: ['Arcane Lamp', BIRD], gold: 40 }, { hand: [neg], gold: 90, heroes: [{ abil: [DE] }] }, { phase: 2 }); h.ps[0].itemLocked = true; await h.play(0, 'Arcane Lamp'); r.push([neg, h.ps[0].hand, h.ps[0].deletedPile]);
    }
    return r;
  },
  // „You can only play 1 … per game" (Smug Coin): auch jedes Anlegen per Effekt zählt als „play" — es verbraucht das Limit, und eine zweite Kopie ist nirgends mehr wählbar
  ausruestenLimit: async () => {
    const r = [], C = 'Smug Coin', H = 'Glass Sword', W = { 'Overcharge': 'spiel', 'Gate to the Armory': 'spiel', 'The Weather Orchestra': 'spiel', 'Experimentation': 'spiel', "Treasure Hunter's Backpack": 'spiel', 'Cool Repair': 'spiel', 'Weapon Collecting Wight': 'kreatur', 'Future Tech Gunslinger Riffel': 'held', 'Lolek, Mender of the Shattered Trident': 'held', 'Lolek, the Shard Knight': 'held' };
    for (const [w, art] of Object.entries(W)) for (const vorher of [0, 1]) {
      const held = art === 'held', g = await game({ discard: ['Diver Helmet', H, C], hand: [...(art === 'spiel' ? [w] : []), ...(vorher ? [C] : [])], rawDeck: [BIRD, C, H, ...Array(9).fill(BIRD)], gold: 90, heroes: [{ name: held ? w : undefined, abil: [MA, KF, SM], sup: ['', w === 'Overcharge' ? 'Diver Helmet' : art === 'kreatur' ? w : ''] }, {}, {}] }, {}, { phase: 2 });
      if (vorher) await g.play(0, C, { hero: 1, slot: 2 }); if (/Gate|Weather|Exper|Overch/.test(w)) await g.phase(3);
      let wahl = null; const merke = (ep) => { wahl ??= ep.cards.some(c => c.name === C); }; g.on(/./, 'yes', { kind: 'confirm', always: true }); g.on(/./, (ep) => ({ optionId: (ep.options.find(o => /equip/i.test(o.id + o.label)) || ep.options[0]).id }), { kind: 'optionPicker', always: true });
      g.on(/./, (ep) => { merke(ep); const c = ep.cards.find(c => c.name === C) || ep.cards[0]; return { cardName: c.name, source: c.source }; }, { kind: 'cardGallery', always: true }); g.on(/./, (ep) => { merke(ep); return { selectedCards: [C, 'Diver Helmet', H] }; }, { kind: 'cardGalleryMulti', always: true });
      g.on(/./, (ep) => ({ heroIdx: ep.zones[0].heroIdx, slotIdx: ep.zones[0].slotIdx, owner: ep.zones[0].owner }), { kind: 'zonePick', always: true }); g.on(/./, (ep) => [(ep.validTargets.find(t => t.id === 'equip-0-0-1') || ep.validTargets.find(t => t.owner === 0) || ep.validTargets[0])?.id].filter(Boolean), { kind: 'target', always: true });
      const ok = art === 'spiel' ? await g.play(0, w, { hero: 0, slot: 0 }) : held ? await g.heroFx(0, 0) : await g.creature(0, 0, 1); r.push([w, vorher, ok, wahl, g.ps[0].supportZones.flat(2).filter(x => x === C).length, [...(g.ps[0]._oncePerGameUsed || [])].join()]);
    }
    return r;
  },
  // Auch die beim Spielstart angelegte Smug Coin (Hel, Bill) ist die eine des Spiels; geht sie verloren, kann Hel sie nicht erneut anlegen. Mine! Mine! Mine! legt eine zweite nicht an (sie bleibt auf der Hand)
  limitStart: async () => {
    const r = [], C = 'Smug Coin';
    for (const n of ['Hel, the Bound Specter', 'Bill, the Angry Auctioneer']) {
      const g = await game({ deck: [C, C, C], gold: 40, heroes: [{ name: n }, {}, {}] }, {}, { phase: 2 }); await g.run(g.e.runHooks('onBeforeHandDraw', {})); await g.settle(); r.push([n, g.sup(0).flat().filter(x => x === C).length, [...g.ps[0]._oncePerGameUsed]]);
      if (n[0] === 'H') { const i = g.e.cardInstances.find(c => c.name === C && c.zone === 'support'); await g.run(g.e.actionMoveCard(i, 'discard')); await g.end(); r.push([g.ps[0].discardPile.includes(C), g.hp(0, 0)]); }
    }
    for (const vorher of [0, 1]) { const g = await game({ hand: ['Mine! Mine! Mine!', ...(vorher ? [C] : [])], gold: 40, heroes: [{ abil: [KF, ['Charme']] }, {}] }, { heroes: [{ sup: [C] }] }, { phase: 2 }); if (vorher) await g.play(0, C, { hero: 1, slot: 0 }); await g.phase(3);
      g.on(/./, 'equip-1-0-0', { p: 0, kind: 'target' }); g.on(/./, { optionId: 'equip' }, { kind: 'optionPicker' }); await g.play(0, 'Mine! Mine! Mine!', { hero: 0 }); r.push(['Mine', vorher, g.sup(0)[0].includes(C), g.ps[0].hand.includes(C), [...(g.ps[0]._oncePerGameUsed || [])]]); }
    return r;
  },
  // Ghostly Warning: der zurückkehrende Cold Coffin legt seine 2 Pollution Tokens erneut
  geistPreis: async () => {
    const g = await game({ hand: ['Cold Coffin'], heroes: [{ abil: [DE] }] }, { hand: ['Ghostly Warning'], heroes: [{ abil: [MA] }] }, { phase: 3 }), t = () => g.sup(0).flat().filter(x => /Pollution/.test(x)).length;
    g.on(/./, 'hero-1-0', { p: 0, kind: 'target', always: true }); await g.play(0, 'Cold Coffin', { hero: 0 }); const r = [g.ps[0].deletedPile.includes('Cold Coffin'), t(), !!g.ps[1].heroes[0].statuses.frozen]; await g.end(); await g.end();
    return [...r, t(), !!g.ps[1].heroes[0].statuses.frozen];
  },
  // Diplomacy: wird die Wahl der Creature negiert (Dream Dust), ist das Gold nicht bezahlt, die Nutzung aber verbraucht; ohne Negation kostet Stufe 3 genau 5 Gold
  diplomatie: async () => {
    const r = [], DRAG = 'Dragsparov, the King of Dragons';
    for (const neg of [0, 1]) { const g = await game({ gold: 40, heroes: [{ abil: [x3('Diplomacy')] }] }, { hand: neg ? ['Dream Dust'] : [], heroes: [{ abil: [DE, MA, SU], sup: [DRAG] }] }, { phase: 2 }); for (const i of g.e.cardInstances) if (i.name === DRAG) i.counters.attachedHero = 'Gon, the Frostbringer';
      g.on(/./, 'equip-1-0-0', { p: 0, kind: 'target', always: true }); const v = g.ps[0].gold; const a = await g.freeAbility(0, 0, 0); r.push([neg, a, v - g.ps[0].gold, g.sup(1)[0][0], g.ps[1].hand.length, await g.freeAbility(0, 0, 0)]); }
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
