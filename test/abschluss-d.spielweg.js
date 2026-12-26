'use strict';
// Hilfsprozess zu `abschluss-d.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Midnight Assault: weder Guardian Angel noch Undead Guardian Angel tun etwas — der Hero fällt, der Engel geht mit ihm in die Ablage (gegen eine gewöhnliche Attack rettet er weiter)
  engel: async () => {
    const r = [];
    for (const [k, engel] of [['Midnight Assault', 'Guardian Angel'], ['Midnight Assault', 'Undead Guardian Angel'], ['Quick Attack', 'Guardian Angel'], ['Quick Attack', 'Undead Guardian Angel']]) {
      const g = await game({ hand: [k], heroes: [{ abil: [KF] }] }, { heroes: [{ hp: 20, sup: [engel] }] }, { phase: 3, mut: (g) => { const i = g.e.cardInstances.find(c => c.name === engel); i.counters._summonedByNecromancy = true; } });
      g.on(/./, 'hero-1-0', { kind: 'target' }); await g.play(0, k, { hero: 0 }); r.push([g.hp(1, 0), g.ps[1].discardPile, g.ps[1].deletedPile, g.log(/guardian_angel/).map(l => l.type)]); }
    return r;
  },
  // Corpse Explosion wartet, bis die Niederlage feststeht: rettet Guardian Angel oder Smug Coin den Hero, gibt es kein Angebot; fällt er (auch im Flächenschlag), eines
  leichenknall: async () => {
    const r = [];
    for (const [k, s] of [['Quick Attack', 'Guardian Angel'], ['Quick Attack', 'Smug Coin'], ['Quick Attack', null], ['Quick Attack', 'Elixir'], ['Flame Avalanche', null], ['Flame Avalanche', 'Guardian Angel']]) {
      const g = await game({ hand: [k, 'Corpse Explosion'], heroes: [{ abil: [KF, DM] }] }, { heroes: [{ hp: 20, sup: s && s !== 'Elixir' ? [s] : [] }] }, { phase: 3 });
      if (s === 'Elixir') { g.ps[1].permanents = [{ name: 'Elixir of Immortality', id: 'x' }]; g.e._trackCard('Elixir of Immortality', 1, 'permanent').counters.permId = 'x'; }
      g.on(/Quick/, 'hero-1-0', { kind: 'target' }); await g.play(0, k, { hero: 0 }); r.push([k, s, zahl(g, /Corpse/), g.hp(1, 0), g.ps[0].heroes.map(h => h.hp), g.ps[0].hand.length]); }
    return r;
  },
  // Castling fragt nur, wenn der Hero SELBST betroffen wäre — nicht für eine Creature in seinen Support Zones und nicht, wenn er bei Laser Volley verschont wurde
  rochade: async () => {
    const r = [];
    for (const [k, ziel] of [['Heavy Hit', 'equip-1-0-1'], ['Fireball', 'equip-1-0-1'], ['Poisoned Meat', 'equip-1-0-1'], ['Heavy Hit', 'hero-1-0'], ['Laser Volley', 'equip-1-0-1'], ['Iceage', null]]) {
      const g = await game({ hand: [k], heroes: [{ abil: [DM, KF, DE] }] }, { hand: ['Pawn of Kings [W]', ...(k === 'Laser Volley' ? ['Beer'] : [])], heroes: [{ sup: ['Castling', BIRD], abil: [SM] }] }, { phase: k === 'Poisoned Meat' ? 2 : 3 });
      g.on(/Laser Volley/, { handIndex: 1, cardName: 'Beer' }, { kind: 'forceDiscardCancellable' }); g.on(/Laser Volley/, (ep) => ({ cardName: ep.cards[0].name, source: 'hero-1-0' }), { kind: 'cardGallery' }); g.on(/Laser Volley/, 'no', { kind: 'forceDiscardCancellable' });
      if (ziel) g.on(new RegExp(k), [ziel], { kind: 'target' }); await g.play(0, k, { hero: 0 }); r.push([k, ziel, zahl(g, /with Castling/), g.sup(1)[0][0], g.hp(1, 0), g.hp(1, 0, 1)]); }
    return r;
  },
  // Cybug LOCUST wird für Divine Gift of Coolness nicht angeboten („cannot be removed … in any way"), eine gewöhnliche Ausrüstung hängt sie weiter um
  heuschrecke: async () => {
    const r = [];
    for (const k of ['Divine Gift of Coolness', 'Smug Coin']) { const g = await game({ hand: [k], heroes: [{ abil: [KF] }] }, { hand: ["Treasure Hunter's Backpack"], heroes: [{ abil: [SM], sur: 'Cybug LOCUST' }] }, { phase: k === 'Smug Coin' ? 2 : 3 });
      await g.play(0, k, { hero: 0 }); r.push([k, zahl(g, /LOCUST/) > 0, g.sup(0)[0][0], g.sup(1)[0], !!g.ps[0].heroes[0].buffs?.negative_status_immune]); }
    return r;
  },
  // Balloons kommt auch, wenn eine gegnerische Surprise eine eigene Creature OHNE Zielwahl besiegt — und rettet sie
  ballons: async () => {
    const r = [];
    for (const [s, x] of [['Cybug RHINOCEROS', { abil: [SM] }], ['Rolling Boulder', { abil: [DM] }], ['Man-Eater Birds', { abil: [SM] }]]) for (const ja of ['yes', 'no']) {
      const rhino = s === 'Cybug RHINOCEROS', g = await game({ hand: rhino ? [BIRD, 'Balloons'] : ['Balloons'], heroes: [{ abil: [SM], sup: rhino ? [] : ['Land Sharks'] }] }, { heroes: [{ sur: s, ...x }], deck: ['Excavator Bucket'] }, { phase: rhino ? 3 : 2 });
      g.on(/Land Sharks/, 'hero-1-0', { kind: 'target' }); g.on(/^Balloons/, ja, { kind: 'confirm' }); if (rhino) await g.play(0, BIRD, { hero: 0, slot: 0 }); else await g.creature(0, 0, 0);
      r.push([s, ja, zahl(g, /^Balloons/), g.sup(0)[0][0], g.ps[0].discardPile, g.ps[1].heroes[0].hp]); }
    return r;
  },
  // Land Sharks verschoben (Slippery Pengu, Slippery Ice, Slippery Skates, Guard Change einzeln und im Tausch): die alten drei Zonen werden frei, am neuen Hero sind drei belegt; an einen Hero mit nur zwei freien Zonen geht es nicht
  haie: async () => {
    const r = [], S = { abil: [SM, SU, MA] }, H = 'Land Sharks', P = 'Slippery Pengu';
    const zonen = (g) => [0, 1, 2].map(i => g.ps[0].supportZones[i].map(z => (z[0] || '-').replace('_ZoneBlocked', '#').slice(0, 13)).join(' '));
    const lauf = async (name, h1, h2, tu, x = {}) => { const g = await game({ hand: [H, ...(x.hand || [])], area: x.area, heroes: [{ ...S, sup: x.sup }, { sup: h1 }, { sup: h2 }] }, {}, { phase: 3, mut: (g) => { if (x.sup) g.ps[0].islandZoneCount = [2, 0, 0]; } });
      await g.play(0, H, { hero: 0, slot: x.sup ? 1 : 0 }); if (name === P) g.put(0, 1, 0, P); await g.end(); await g.end(); const v = await tu(g); r.push([name, v, ...zonen(g)]); };
    await lauf(P, [], [], () => 0); await lauf(P, [BIRD], [], () => 0);
    for (const h1 of [[], [BIRD]]) { await lauf('Slippery Ice', h1, [], (g) => g.area(0, 0, 'Slippery Ice'), { area: 'Slippery Ice' }); }
    for (const h1 of [[], [BIRD]]) await lauf('Slippery Skates', h1, [], (g) => { g.on(/Skates/, { creatureSlot: 1, destHeroIdx: 1, destSlot: 0 }); return g.equip(0, 0, 0); }, { sup: ['Slippery Skates', '', '', '', ''] });
    for (const [n, h1, h2] of [['frei', [], []], ['voll', [BIRD], ['', BIRD]], ['Tausch', [BIRD], [BIRD, BIRD]]]) await lauf('Guard Change ' + n, h1, h2, async (g) => { await g.phase(3); let k = 0, d = null;
      g.on(/Guard Change/, (ep) => { const c = ep.creatures.find(c => c.name === H); d = d || (c ? [c.dests.length, c.swaps.length] : 0); if (k++ || !c || (!c.dests.length && !c.swaps.length)) return { done: true };
        return c.dests.length ? { instId: c.instId, ...{ destHeroIdx: c.dests[0].heroIdx, destSlot: c.dests[0].slotIdx, destOwner: 0 } } : { instId: c.instId, swapWithInstId: c.swaps[0] }; }, { kind: 'guardChangeMove', always: true });
      const v = await g.play(0, 'Guard Change', { hero: 0 }); return [v, d]; }, { hand: ['Guard Change'] });
    return r;
  },
  // Crimson Web haftet nicht an einem Angreifer, den Energy Aura schützt: der Angriff ist negiert, das Netz geht in die Ablage, der Hero bleibt frei
  netz: async () => {
    const r = [];
    for (const sup of [['Energy Aura'], []]) { const g = await game({ hand: ['Quick Attack'], heroes: [{ abil: [KF], sup }] }, { heroes: [{ sur: 'Crimson Web', abil: [DE] }] }, { phase: 3 });
      g.on(/Quick Attack/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Quick Attack', { hero: 0 }); r.push([sup.length, g.hp(1, 0), g.sup(0)[0], !!g.ps[0].heroes[0].statuses.webbed, g.ps[1].discardPile, g.ps[0].hand.length]); }
    return r;
  },
  // Rafflesia kettet nur, wenn der andere Spell JETZT benutzbar ist: eine Reaction oder Surprise auf der Hand öffnet nichts und verbraucht ihr Einmal-Limit nicht
  rafflesia: async () => {
    const r = [];
    for (const k of ['Soul Absorption', 'Jumpscare', 'Curse']) { const g = await game({ hand: ['Heal', k], heroes: [{ name: 'Rafflesia, the Poison Princess', abil: [DE, SU], hp: 200 }] }, {}, { phase: 3 });
      g.on(/Heal/, 'hero-0-0', { kind: 'target' }); await g.play(0, 'Heal', { hero: 0 }); r.push([k, g.gs.currentPhase, g.events[0].filter(e => e[0] === 'hero_announcement' || e[1]?.text?.includes?.('may chain')).length > 0, Object.keys(g.gs.hoptUsed || {}).some(x => /rafflesia/i.test(x))]); }
    return r;
  },
  // Trample Sounds in the Forest: kann der aufgestiegene Hero gar keine Aktion ausführen, wird die Karte nicht angeboten
  trampeln: async () => {
    const r = [], K = 'Diamond, the Keeper of Peace', B = 'Diamond, the Bulwark of Peace', T = 'Trample Sounds in the Forest';
    for (const [hand, abil] of [[[], []], [[BIRD], []], [[BIRD], [SM]]]) { const g = await game({ hand: [B, T, ...hand], heroes: [{ name: K, abil }, { abil: [MA] }] }, {}, { phase: 2 }); g.ps[0].heroes[0]._diamondSelfLoss = 150; g.ps[0].heroes[0].hp = 200;
      g.on(/Ascension Bonus/, { cancelled: true }, { always: true }); let n = 0; g.on(/Trample/, (ep) => { n++; return { cancelled: true }; }, { kind: 'heroAction', always: true }); await g.play(0, B, { hero: 0 }); r.push([hand, abil.length, g.find(/Trample/).filter(p => p.kind === 'confirm').length, n, g.ps[0].hand.includes(T)]); }
    return r;
  },
  // Wowkyrie mit 3 Karten im Coolness Stack nimmt keinen Schaden: Diamond (und Priest of Tempeste, Prophecy of Tempeste, Cool Rescuer Monia, Warrior of Teocuilatl) bieten für sie keinen Schutz an, für Bird schon
  diamant: async () => {
    const r = [], W = 'Wowkyrie, Bringer of Coolness';
    for (const [wer, re, seite] of [['Diamond, the Keeper of Peace', /Diamond/, {}], ['Cool Rescuer Monia', /Monia/, { hand: [BIRD, BIRD, BIRD] }], ['Priest of Tempeste', /Priest of/, { discard: [BIRD, 'Archer', 'Cute Dog', 'Exploding Skull'] }], ['Prophecy of Tempeste', /Prophecy/, {}], ['Warrior of Teocuilatl', /Warrior/, {}]])
      for (const ziele of [[1], [1, 2]]) { const held = /Diamond|Monia/.test(wer), g = await game({ hand: ['Fireball'], heroes: [{ abil: [DM] }] }, { ...seite, area: wer[0] === 'W' ? 'Doom Clock' : undefined, heroes: [held ? { name: wer, sup: ['', W, BIRD] } : { abil: [DM, DE, SU], sup: [wer, W, BIRD] }] }, { phase: 3 });
        g.ps[1].coolnessStack = x3(BIRD); g.gs.heroFlags = { '1-0': { ...g.gs.heroFlags?.['1-0'], moniaProtection: true } }; for (const c of g.e.cardInstances) if (c.name === 'Doom Clock') c.counters.doomCounters = c.counters.doom = 3; g.on(/Fireball/, ziele.map(s => 'equip-1-0-' + s), { kind: 'target' }); g.on(re, 'no', { always: true }); await g.play(0, 'Fireball', { hero: 0 });
        const f = g.find(re); r.push([wer.split(/[ ,]/)[0], ziele.length, f.length, /\d+ damage/.exec(f[0]?.msg || '')?.[0] || '', g.hp(1, 0, 1), g.hp(1, 0, 2)]); }
    return r;
  },
  // Occultism und Green Dragoneer: das Opfer ist bezahlt, sobald das Ziel gewählt ist — negiert Dream Dust den Effekt, ist die Creature trotzdem fort und der Einsatz verbraucht; ein Abbruch der Zielwahl kostet nichts
  opferpreis: async () => {
    const r = [], G = 'Goff, the Burnbringer', D = 'Gon, the Frostbringer';
    for (const wer of ['Occultism', 'Green Dragoneer']) for (const fall of ['negiert', 'trifft', 'abbruch']) {
      const g = await game({ heroes: [{ abil: [wer === 'Occultism' ? [wer] : []], sup: [BIRD, wer === 'Occultism' ? '' : wer] }] }, { hand: fall === 'negiert' ? ['Dream Dust', D] : [D], heroes: [{ abil: [MA], sup: [G] }] }, { phase: 2 });
      await g.run(g.e.actionAttachHeroToCreature(1, D, g.inst(1, 0, 0), { source: 'x' })); await g.settle();
      const f = () => wer === 'Occultism' ? g.freeAbility(0, 0, 0) : g.creature(0, 0, 1); g.on(/\| (Deal|You may).*damage|\| Deal/, fall === 'abbruch' ? null : 'equip-1-0-0', { kind: 'target', always: true }); g.on(/./, BIRD, { kind: 'target', p: 0, always: true });
      await f(); const a = [g.sup(0)[0][0], g.hp(1, 0, 0), g.ps[0].discardPile]; r.push([wer, fall, ...a, zahl(g, /Dream Dust/), await f()]); }
    return r;
  },
  // Paraseed Zombie: ohne gelegte Paraseed kein Überleben („and if you do") — von Off Duty negiert geht der Treffer durch und die Paraseed liegt genau einmal im Deck, unter der Beschwörungssperre von Grinning Cat kommt gar keine Frage; auch Paraseed Greenhouse verdoppelt sie nicht
  zombie: async () => {
    const r = [], Z = 'Paraseed Zombie', P = 'Paraseed';
    for (const fall of ['offduty', 'katze', 'frei']) { const g = await game({ hand: ['Attack', ...(fall === 'offduty' ? ['Off Duty'] : [])], heroes: [{ abil: [KF, DE] }] }, { hand: [Z, ...(fall === 'katze' ? ['Grinning Cat'] : [])], deck: [P], heroes: [{ hp: 30, maxHp: 400, abil: [DE] }] }, { phase: 3 });
      g.on(/^Attack/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Attack', { hero: 0 }); r.push([fall, zahl(g, /Zombie/), g.hp(1, 0), g.sup(1)[0][0], gesamt(g, P), g.ps[1].mainDeck.filter(x => x === P).length]); }
    const g = await game({ area: 'Paraseed Greenhouse', hand: [BIRD], deck: [P] }, { hand: ['Off Duty'], heroes: [{ abil: [DE] }] }, { phase: 2 }); const ok = await g.area(0, 0, 'Paraseed Greenhouse'); r.push(['Greenhouse', ok, zahl(g, /Off Duty/), gesamt(g, P)]);
    return r;
  },
  // Salt Ray: stirbt die beschworene Creature schon im Beschwörungsfenster (Aquatic Arrows), bleibt ihr Todes-Effekt trotzdem stumm
  rochen: async () => {
    const r = [];
    for (const sur of ['Aquatic Arrows', undefined]) { const g = await game({ hand: ['Exploding Skull'], heroes: [{ abil: [SM], sup: ['Salt Ray'] }] }, { hand: ['Poisoned Meat', 'Attack'], heroes: [{ abil: [DM, KF], atk: 20, sur }] }, { phase: 2 });
      await g.end(); await g.phase(3); g.on(/^Attack/, 'equip-0-0-0', { kind: 'target' }); await g.play(1, 'Attack', { hero: 0 }); r.push([sur, zahl(g, /Salt Ray \|/), zahl(g, /Aquatic Arrows/), g.ps[0].discardPile.includes('Exploding Skull'), g.ps[1].heroes.map(h => h.hp)]); }
    return r;
  },
  // Deepsea Pirate: hat der Gegner kein Gold, verpufft der Diebstahl und Sandy Blob schweigt
  pirat: async () => {
    const r = [];
    for (const gold of [0, 3]) { const g = await game({ hand: ['Deepsea Pirate'], heroes: [{ abil: [SM], sup: ['Sandy Blob'] }] }, { gold }, { phase: 3 }); const v = g.ps[0].gold; await g.play(0, 'Deepsea Pirate', { hero: 0, slot: 1 }); r.push([gold, g.ps[0].gold - v, zahl(g, /Sandy Blob/)]); }
    return r;
  },
  // Thicket: die Creature im Dickicht ist auch für Shapeshift und Guard Change („choose") nicht wählbar, für Deepsea Castle schon; ist sie die einzige, sind Divine Gift of the Deepsea und Unwarranted Burst of Courage nicht spielbar
  dickicht: async () => {
    const r = [], C = 'Cannon Tower';
    for (const k of ['Shapeshift', 'Divine Gift of the Deepsea', 'Unwarranted Burst of Courage', 'Guard Change', 'Deepsea Castle']) for (const mit of [true, false]) {
      const g = await game({ area: k === 'Deepsea Castle' ? k : undefined, hand: ['Thicket', k === 'Deepsea Castle' ? BIRD : k, BIRD], deck: [BIRD], heroes: [{ abil: [SM, SU, MA], sup: [C] }, { abil: [SM] }] }, {}, { phase: 2 }); if (mit) await g.play(0, 'Thicket');
      const grau = k === 'Deepsea Castle' ? !(g.state[0].activatableAreas || []).length : (g.state[0].blockedSpells || []).includes(k), n = g.prompts.length; let z = null; g.on(/Guard Change/, (ep) => { z = ep.creatures.map(c => c.name); return { done: true }; }, { always: true });
      const ok = k === 'Deepsea Castle' ? await g.area(0, 0, k) : await g.play(0, k, { hero: 0 }); r.push([k, mit, grau, !!ok, g.prompts.length - n, z, g.sup(0)[0][0]]); }
    return r;
  },
  // Shattering Strike schlägt nur weiter, wenn die Creature wirklich besiegt wurde — nicht, wenn Chasing the Legend sie auf die Hand rettet; ein Pawn of Kings, der per Pawn Chain in die Zone der besiegten kommt, ist als „another Creature" das nächste Ziel
  splitter: async () => {
    const r = [], S = 'Shattering Strike', P = 'Pawn of Kings [W]', A = [{ abil: [KF], atk: 300 }];
    for (const hand of [['Chasing the Legend'], []]) { const g = await game({ hand: [S], heroes: A }, { hand, heroes: [{ abil: [SM], sup: [BIRD, BIRD] }] }, { phase: 3 }); g.on(/Strike/, 'equip-1-0-0', { kind: 'target' }); await g.play(0, S, { hero: 0 }); r.push([zahl(g, /Chasing/), g.sup(1)[0], g.ps[1].discardPile.filter(c => c === BIRD).length]); }
    const g = await game({ hand: [S], heroes: A }, { hand: ['Pawn Chain'], deck: [P], heroes: [{ abil: [SM], sup: [BIRD] }] }, { phase: 3 }); await g.play(0, S, { hero: 0 }); r.push([zahl(g, /Pawn Chain/) > 0, g.sup(1)[0], g.ps[1].discardPile.sort()]);
    return r;
  },
  // „If this damage defeats …" (Rocket Fist, Pusher, Skeleton Reaper): eine mit Chasing the Legend auf die Hand gerettete Creature wurde nicht besiegt
  gerettet: async () => {
    const r = [];
    for (const k of ['Rocket Fist', 'Pusher', 'Skeleton Reaper']) for (const rettung of [true, false]) { const R = k === 'Skeleton Reaper';
      const g = await game({ hand: R ? [] : [k], heroes: [{ abil: [KF], atk: 200, sup: [R ? k : ''] }] }, { hand: rettung ? ['Chasing the Legend'] : [], deck: [BIRD], heroes: [{ abil: [SM], sup: [BIRD, BIRD] }] }, { phase: R ? 2 : 3 }); g.inst(1, 0, 0).counters.currentHp = 10;
      g.on(new RegExp(k), 'equip-1-0-0', { kind: 'target' }); if (R) await g.creature(0, 0, 0); else await g.play(0, k, { hero: 0 });
      r.push([k, rettung, g.ps[0].hand.includes(k), g.ps[1].mainDeck.includes(BIRD), g.ps[1].hand.includes(BIRD), g.hp(1, 0, 1)]); }
    return r;
  },
  // Shamanic Curse („an opponent's HERO uses a Spell") wird nicht angeboten, wenn eine Creature den Spell benutzt (Demon's Gate); Celia („your opponent activates a Spell") schon — gemessen an „as if it had Destruction Magic 3": Stufe 2 + 1 geht noch, Stufe 3 + 1 nicht
  fluch: async () => {
    const r = [];
    for (const wer of ['Shamanic Curse', 'Celia, the Class Clown']) for (const [k, gate] of [['Fireball', true], ['Flame Avalanche', true], ['Fireball', false]]) {
      const g = await game({ hand: [k], heroes: [{ abil: gate ? [] : [x3('Destruction Magic').slice(0, 2)], sup: gate ? ["Demon's Gate"] : [] }] }, { hand: wer[0] === 'S' ? [wer] : [], heroes: [{ abil: [DE], sup: wer[0] === 'C' ? [wer] : [] }] }, { phase: gate ? 2 : 3 });
      g.on(/Fireball/, 'hero-1-0', { kind: 'target' }); if (gate) await g.creature(0, 0, 0); else await g.play(0, k, { hero: 0 }); r.push([wer.split(/[ ,]/)[0], k, gate, zahl(g, new RegExp(wer)), 400 - g.hp(1, 0), zahl(g, /additional Action/)]); }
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
