'use strict';
// Hilfsprozess zu `trials-3c.test.js` (kein eigener Test): mittlere Fehler aus „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Doomed Pirate: verlässt er das Brett, bekommt der verfluchte Hero seine Attack auch dann zurück, wenn Teleport ihn verschoben hat
  piratTeleport: async () => {
    const g = await game({ hand: ['Doomed Pirate'], heroes: [{ abil: [SM] }] }, { hand: ['Teleport'], heroes: [{ abil: [MA] }] }, { phase: 3 }), atk = () => g.ps[1].heroes.map(h => h.atk);
    g.on(/Pirate/, ['hero-1-1']); g.on(/Teleport/, ['hero-1-1', 'hero-1-2']); await g.play(0, 'Doomed Pirate', { hero: 0, slot: 0 }); const r = [atk()];
    await g.end(); await g.phase(3); await g.play(1, 'Teleport', { hero: 0 }); r.push(atk()); await g.run(g.e.actionDestroyCard({ name: 'x', owner: 1 }, g.inst(0, 0, 0))); r.push(atk()); return r;
  },
  // Festive Werz: Kents Kredit zählt für die wählbaren Kosten mit, auch wenn das eigene Gold allein nicht für eine Stufe reicht
  werzKredit: async () => {
    const r = [];
    for (const [gold, held] of [[3, 'Kent, the Indebted Apprentice'], [9, 'Kent, the Indebted Apprentice'], [9]]) { const g = await game({ hand: ['Festive Werz'], heroes: [{ abil: [SM] }, held ? { name: held } : {}] }, {}, { phase: 3 }); g.ps[0].gold = gold; await g.settle();
      let o = 0; g.on(/Werz/, (ep) => { o = ep.options.map(x => x.id); return { optionId: o[o.length - 1] }; }); await g.play(0, 'Festive Werz', { hero: 0, slot: 0 }); r.push([o, g.ps[0].hand.length, gold - g.ps[0].gold]); }
    return r;
  },
  // Candlestick Squire: ein unheilbarer Brand bezahlt die Zusatzaktion nicht, und ein gewebbter Hero beschwört ihn nicht
  squire: async () => {
    const C = 'Candlestick Squire', r = [], brand = (x) => ({ st: { burned: { appliedTurn: 4, appliedBy: 1, ...x } } });
    for (const x of [{}, { unhealable: true }]) { const g = await game({ hand: [C, C], heroes: [{ abil: [SM] }] }, { heroes: [brand(x)] }); r.push([await g.play(0, C, { hero: 0, slot: 0 }), await g.play(0, C, { hero: 0, slot: 1 }), !!g.ps[1].heroes[0].statuses.burned]); }
    const g = await game({ hand: [C], heroes: [{ abil: [SM] }, { abil: [SM], st: { webbed: { appliedTurn: 4, appliedBy: 1 } } }] }, { heroes: [brand({})] }); let z = 0;
    g.on(/Choose which Support/, (ep) => { z = ep.zones.map(q => q.heroIdx); return { owner: 0, ...ep.zones[ep.zones.length - 1] }; }); r.push(await g.play(0, C), z, g.sup(0).map(z => z.filter(Boolean).length)); return r;
  },
  // Angler Angel erhöht auch Glasowts nicht verringerbaren Schaden gegen Heroes um 50, genau wie gegen Creatures
  angler: async () => {
    const r = [];
    for (const sup of [['Glasowt', 'Angler Angel'], ['Glasowt']]) for (const k of [0, 1]) { const g = await game({ heroes: [{ sup }] }, { heroes: [{ sup: ['Time Tyrant'], st: { burned: { appliedTurn: 4, appliedBy: 1 } } }] }), t = g.inst(1, 0, 0); t.counters.burned = 1; t.counters.currentHp = t.counters.maxHp = 400;
      await g.settle(); g.on(/Glasowt/, [k ? 'equip-1-0-0' : 'hero-1-0']); await g.creature(0, 0, 0); r.push(400 - (k ? t.counters.currentHp : g.hp(1, 0))); }
    return r;
  },
  // Bubbles zieht nur, wenn der umgelenkte Schaden sie wirklich besiegt: nicht mit Guardian Angel, aber auch bei sofortiger Wiederbelebung (Elixir)
  bubbles: async () => {
    const B = 'Bubbles, the Bouncy Bunny', r = [], elixir = (g) => { g.ps[1].permanents.push({ name: 'Elixir of Immortality', id: 'elx' }); g.e._trackCard('Elixir of Immortality', 1, 'permanent', -1, -1); };
    for (const [sup, mut] of [[[]], [['Guardian Angel']], [[], elixir]]) for (const spell of [1, 0]) { const g = await game({ hand: spell ? ['Fireball'] : [], heroes: [spell ? { abil: [DM] } : { sup: ['Pyraga', 'Lamenting Knight'] }, { hp: 300 }] }, { hand: [BIRD], heroes: [{ name: B, hp: 50, sup }, { sup: [BIRD] }] }, { phase: spell ? 3 : 2, mut });
      g.on(/Fireball|Pyraga/, ['equip-1-1-0'], { kind: 'target' }); g.on(/Lamenting/, ['hero-0-1'], { kind: 'target' }); if (spell) await g.play(0, 'Fireball', { hero: 0 }); else await g.creature(0, 0, 1); r.push([g.hp(1, 0) > 0, g.ps[1].hand.length]); }
    return r;
  },
  // Wavilion: +100 Attack genau dann, wenn die Attack ihr Ziel besiegt, auch ohne Schaden; ein von Guardian Angel gerettetes Ziel zählt nicht
  wavilion: async () => {
    const r = [];
    for (const [k, h, z] of [['Heavy Hit', { hp: 50 }, 'hero-1-0'], ['Heavy Hit', { hp: 50, sup: ['Guardian Angel'] }, 'hero-1-0'], ['Midnight Assault', { hp: 50 }, 'hero-1-0'], ['Midnight Assault', { sup: [BIRD] }, 'equip-1-0-0'], ['Ultimate Destroyer Punch', { sup: [BIRD] }, 'equip-1-0-0'], ['Heavy Hit', {}, 'hero-1-0']]) {
      const g = await game({ hand: [k], heroes: [{ atk: 100, abil: [KF], sup: ['Wavilion'] }] }, { heroes: [h] }, { phase: 3 }), a = g.ps[0].heroes[0].atk; g.on(new RegExp(k), [z], { kind: 'target' }); await g.play(0, k, { hero: 0 }); r.push(g.ps[0].heroes[0].atk - a); }
    return r;
  },
  // Vinepire heilt um den halben Schaden: auch wenn Fireshield antwortet, in Duel auf beiden Seiten und unter einem übernommenen Hero
  vinepire: async () => {
    const V = { hp: 300, atk: 100, sup: ['Vinepire'], abil: [KF] }, r = [];
    // kein Heavy Hit: ein dadurch Stunned Hero spielt kein Fireshield (Entscheidung 81)
    for (const hand of [[], ['Fireshield']]) { const g = await game({ hand: ['Quick Attack'], heroes: [V] }, { hand, heroes: [{ abil: [DM] }] }, { phase: 3 }); g.on(/Quick/, ['hero-1-0'], { kind: 'target' }); await g.play(0, 'Quick Attack', { hero: 0 }); r.push([g.hp(0, 0), g.hp(1, 0), g.log(/heal/).map(l => l.amount)]); }
    for (const s of [0, 1]) { const h = [{ heroes: [{ abil: [KF] }] }, { heroes: [{ abil: [KF] }] }]; h[s].heroes[0] = { ...V, atk: 30 }; h[0].hand = ['Duel']; const g = await game(h[0], h[1], { phase: 3 }); await g.play(0, 'Duel', { hero: 0 }); r.push([g.hp(s, 0), g.hp(1 - s, 0)]); }
    const g = await game({ hand: ['Heavy Hit'] }, { heroes: [{ hp: 100, atk: 100, abil: [KF, SM] }] }, { phase: 3 }); await klau(g, 0, 1, 0); await g.run(g.e.summonCreatureWithHooks('Vinepire', 1, 0, 0, { source: 'x', controller: 0 }));
    g.on(/Heavy/, ['hero-1-1'], { kind: 'target' }); await g.play(0, 'Heavy Hit', { hero: 0, charmedOwner: 1 }); r.push([g.hp(1, 0), g.hp(1, 1)]); return r;
  },
  // Shroomasaur: zieht 1 Karte, wenn eine eigene Karte sie vom Brett ins Deck mischt oder auf die Hand nimmt; auf gegnerische Karten hin nicht
  shroomWeg: async () => {
    const r = [], S = 'Shroomasaur';
    for (const wer of [0, 1]) { const g = await game({ hand: wer ? [] : ['Mass Routing'], heroes: [{ sup: [S], abil: [DE] }] }, { hand: wer ? ['Mass Routing'] : [], heroes: [{ abil: [DE] }] }, { phase: 3, active: wer }); await g.play(wer, 'Mass Routing', { hero: 0 }); r.push([g.sup(0)[0], g.log(/shroomasaur_draw/).length]); }
    const g = await game({ hand: ['Expedition'], heroes: [{ sup: [S], abil: [KF] }] }, {}, { phase: 3 }); g.on(/Expedition/, ['equip-0-0-0'], { kind: 'target' }); await g.play(0, 'Expedition', { hero: 0 }); r.push([g.sup(0)[0], g.log(/shroomasaur_draw/).length]); return r;
  },
  // Shroomasaur mit dem Zusatznamen „Sparkfly Queen" genießt den Schutz des Sparkfly Attendant wie die echte Queen
  shroomQueen: async () => {
    const r = [];
    for (const [k, name] of [['Sparkfly Queen'], ['Shroomasaur', 'Sparkfly Queen'], ['Shroomasaur', BIRD]]) { const g = await game({ heroes: [{ sup: [k, 'Sparkfly Attendant'] }] }), i = g.inst(0, 0, 0); if (name) { g.on(/Shroom/, name, { kind: 'cardNamePicker' }); await g.creature(0, 0, 0); }
      i.counters.currentHp = i.counters.maxHp = 200; await g.run(g.e.actionDealCreatureDamage({ name: 'Fireball', owner: 1, heroIdx: 0 }, i, 30, 'destruction_spell', { sourceOwner: 1, canBeNegated: true })); r.push([k, name, 200 - i.counters.currentHp]); }
    return r;
  },
  // Hulijing: ihr Platzieren ist eine Beschwörung, Off Duty wird angeboten und negiert es (der Effekt ist verbraucht)
  hulijingPlatz: async () => {
    const r = [], H = 'Hulijing, the Foxdemon';
    for (const hand of [[], ['Off Duty']]) { const g = await game({ hand: [BIRD], heroes: [{ name: H, abil: [MA] }] }, { hand, heroes: [{ abil: [DE] }] }); g.on(/Hulijing/, { cardName: BIRD, source: 'hand' }, { kind: 'cardGallery' });
      const ok = await g.heroFx(0, 0); r.push([ok, zahl(g, /Off Duty/), !!g.ps[0].heroes[0].heldKreatur, g.ps[0].heroes[0].maxHp, g.ps[0].discardPile, await g.heroFx(0, 0)]); }
    return r;
  },
  // Hulijing als Creature ist Ziel für „choose a Creature and defeat it" (Burned Contract, Goldify, Midnight Assault, Ultimate Destroyer Punch), sonst nicht
  hulijingZiel: async () => {
    const r = [], H = 'Hulijing, the Foxdemon';
    for (const k of ['Burned Contract', 'Goldify', 'Midnight Assault', 'Ultimate Destroyer Punch']) for (const form of [1, 0]) { const wer = k === 'Ultimate Destroyer Punch' ? 1 : 0, a = [{ hand: [BIRD], heroes: [{ name: H, abil: [MA] }, { abil: [KF, DE] }] }, { heroes: [{ abil: [KF], sup: ['Time Tyrant'] }] }]; a[wer].hand = [...(a[wer].hand || []), k];
      const g = await game(a[0], a[1]); g.on(/Hulijing/, { cardName: BIRD, source: 'hand' }, { kind: 'cardGallery' }); if (form) await g.heroFx(0, 0); g.gs.activePlayer = wer; await g.settle(); if (k !== 'Burned Contract') await g.phase(3); let z = 0;
      g.on(new RegExp(k), (ep) => { const v = ep.validTargets.filter(t => !t.ineligible).map(t => t.id); z = v; return v.includes('hero-0-0') ? ['hero-0-0'] : { cancelled: true }; }, { kind: 'target', always: true }); await g.play(wer, k, { hero: wer ? 0 : 1 }); r.push([k, z, g.hp(0, 0)]); }
    return r;
  },
  // Stellan löst auch aus, wenn der gegnerische Effekt ihn selbst einfriert oder negiert; war er es schon vorher, nicht
  stellan: async () => {
    const r = [];
    for (const [k, st] of [['Icy Slime'], ['Sparky Slime'], ['Icy Grave'], ['Icy Slime', { negated: { appliedTurn: 4, appliedBy: 1, duration: 5 } }]]) { const g = await game({ hand: ['Bird', 'Cute Bird'], heroes: [{ name: 'Stellan, the Calm Cat', st }] }, { hand: [k], heroes: [{ abil: [SM, DE] }] }, { active: 1, phase: 3 });
      g.on(new RegExp(k), ['hero-0-0'], { p: 1, kind: 'target' }); await g.play(1, k, { hero: 0, slot: 0 }); r.push([k, zahl(g, /Stellan/) > 0, Object.keys(g.ps[0].heroes[0].statuses).filter(s => s === 'frozen' || s === 'negated')]); }
    return r;
  },
  // Cool Repair: Rusting Crystal verdoppelt auch den halbierten Preis
  reparatur: async () => {
    const r = [];
    for (const x of [[], ['Rusting Crystal']]) for (const gold of [20, 5]) { const g = await game({ hand: ['Cool Repair', ...x], discard: ['Smug Coin'], gold }, {}); g.ps[0].gold = gold; await g.settle(); r.push([await g.play(0, 'Cool Repair'), gold - g.ps[0].gold]); }
    return r;
  },
  // Cloak of Edge ist auf dem Brett kein Artifact: Fake Legendary Sword, Overheat und Disarm finden sie nicht, ein echtes Artifact schon
  cloakKeinArtifact: async () => {
    const r = [];
    for (const k of ['Fake Legendary Sword', 'Overheat', 'Disarm']) for (const e of ['Cloak of Edge', 'Smug Coin']) { const g = await game({ hand: [k], heroes: [{ abil: [DM, DE, KF] }] }, { heroes: [{ sup: [e] }] }, { phase: k === 'Disarm' ? 3 : 2 }); r.push([k, e, await g.play(0, k, { hero: 0 }), g.sup(1)[0][0]]); }
    return r;
  },
  // Cloak of Edge zählt als Ability: gesperrt bei negiertem Hero, Ragnarock kann auf sie reagieren und wirft sie ab, Lizbeth leiht sie
  cloakAbility: async () => {
    const C = 'Cloak of Edge', r = [], X = { sup: [C] }, atk = (g) => g.ps[0].heroes[0].atk;
    for (const st of [undefined, { negated: { appliedTurn: 4, appliedBy: 1, duration: 3 } }]) { const g = await game({ heroes: [{ ...X, st }] }); r.push([g.state[0].activatableEquips.length, await g.equip(0, 0, 0), atk(g)]); }
    const g = await game({ heroes: [X] }, { hand: ['Ragnarock'], heroes: [{ abil: [MA] }] }); g.ps[1].coolnessStack = [BIRD]; await g.settle(); await g.equip(0, 0, 0); r.push([zahl(g, /Ragnarock/) > 0, atk(g), g.ps[0].discardPile, await g.equip(0, 0, 0)]);
    const L = await game({ heroes: [{ name: 'Lizbeth, the Reaper of the Light' }] }, { heroes: [X] }), v = atk(L); r.push([L.state[0].activatableEquips.map(e => [e.owner, e.canActivate]), await L.equip(0, 0, 0, { heroOwner: 1 }), atk(L) - v, L.sup(1)[0][0], await L.equip(0, 0, 0, { heroOwner: 1 })]);
    const o = await game({}, { heroes: [X] }); r.push([o.state[0].activatableEquips.length, await o.equip(0, 0, 0, { heroOwner: 1 })]); return r;
  },
  // Grand Feast heilt alle eigenen Ziele, auch eine Creature in der Zone eines besiegten Heroes
  festmahl: async () => {
    const g = await game({ hand: ['Grand Feast', 'Quick Attack'], heroes: [{ hp: 100, abil: [KF, SU] }, { hp: 0, maxHp: 400, sup: [BIRD] }, { sup: [BIRD] }] }, { heroes: [{ sup: [BIRD] }] });
    for (const [p, h] of [[1, 0], [0, 1], [0, 2]]) g.inst(p, h, 0).counters.currentHp = 10;
    g.on(/Quick/, ['equip-1-0-0'], { p: 0 }); await g.play(0, 'Quick Attack', { hero: 0 }); return [g.hp(0, 0), g.hp(0, 1), g.hp(0, 1, 0), g.hp(0, 2, 0)];
  },
  // REVENGE!!!: ein besiegter und sofort wiederbelebter Hero zählt als besiegtes Ziel
  rache: async () => {
    const r = [];
    for (const fans of [1, 0]) { const g = await game({ hand: ['REVENGE!!!', ...(fans ? ['Fans in High Positions'] : [])], heroes: [{ hp: 10, maxHp: 400, abil: [['Charme', 'Charme', 'Charme']] }, { abil: [KF], sup: [BIRD] }] }, { hand: ['Quick Attack', 'Heavy Hit'], heroes: [{ abil: [KF] }] }, { active: 1 });
      g.on(/Quick/, ['hero-0-0'], { p: 1 }); await g.play(1, 'Quick Attack', { hero: 0 }); const a = g.hp(0, 0) > 0; g.inst(0, 1, 0).counters.currentHp = 10; await g.phase(3); g.on(/Heavy/, ['equip-0-1-0'], { p: 1 }); await g.play(1, 'Heavy Hit', { hero: 0 }); r.push([a, zahl(g, /REVENGE/) > 0]); }
    return r;
  },
  // Reiza betäubt und vergiftet auch eine gegnerisch kontrollierte Creature, die einem selbst gehört (Plant Golem)
  reiza: async () => {
    const g = await game({ hand: ['Plant Golem', 'Quick Attack'], heroes: [{ name: 'Reiza, the Chief Tormentor', abil: [DE, KF, SM] }] }, {}, { phase: 3 }); g.on(/Plant Golem/, { owner: 1, heroIdx: 0, slotIdx: 0 }); await g.play(0, 'Plant Golem', { hero: 0 });
    const i = g.inst(1, 0, 0); i.counters.currentHp = i.counters.maxHp = 300; await g.end(); await g.end(); await g.phase(3); g.on(/Quick/, ['equip-1-0-0']); await g.play(0, 'Quick Attack', { hero: 0 }); return [g.e.physicalSide(i), i.owner, i.counters.currentHp < 300, !!i.counters.stunned, !!i.counters.poisoned];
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
