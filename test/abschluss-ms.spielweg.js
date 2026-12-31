'use strict';
// Hilfsprozess zu `abschluss-ms.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Nr. 117: „place" und „move" legen Creatures auch in die Spalte eines gelöschten Heroes; wer beschwört (Chilly Wizard, Handweg), braucht dort einen Hero
  geloeschteSpalte: async () => {
    const r = {}, SK = 'Skeleton Archer';
    const lauf = async (name, a, spiel, b = {}, o = {}, seite = 0) => { const g = await game(a, b, { gold: 60, ...o }); await g.run(g.e.deleteHero(seite, 1, { source: 'x' })); await g.settle(); g.prompts.length = 0;
      g.on(/./, (ep) => { const z = (ep.zones || []).find(q => q.heroIdx === 1 && (q.owner ?? q.ownerIdx ?? seite) === seite); return z ? { heroIdx: 1, slotIdx: z.slotIdx, owner: z.owner ?? z.ownerIdx } : { heroIdx: ep.zones[0].heroIdx, slotIdx: ep.zones[0].slotIdx, owner: ep.zones[0].owner }; }, { kind: 'zonePick', always: true });
      const ok = await spiel(g); await g.settle(); r[name] = [ok !== false, g.sup(seite)[1].flat().filter(Boolean)]; return g; };
    await lauf('Skeleton Necromancer', { hand: [BIRD], discard: [SK], heroes: [{ sup: ['Skeleton Necromancer'] }] }, g => g.creature(0, 0, 0));
    await lauf('Staff of Illusions', { hand: ['Staff of Illusions'], deck: ['Archer'], gold: 60 }, g => g.play(0, 'Staff of Illusions'), {}, { phase: 2 });
    await lauf('Teal Fishing Rod', { hand: ['Teal Fishing Rod'], discard: ['Archer'], gold: 60 }, g => g.play(0, 'Teal Fishing Rod'), {}, { phase: 2 });
    await lauf("The Master's Key", { hand: ["The Master's Key", 'The Root of all Evil'], gold: 60 }, g => g.play(0, "The Master's Key"), {}, { phase: 2 });
    await lauf('Reunion', { hand: ['Reunion'], discard: [BIRD], heroes: [{ abil: [SU] }] }, g => g.play(0, 'Reunion', { hero: 0 }), {}, { phase: 3 });
    await lauf('Damus', { hand: ['Ifrit'], heroes: [{ name: 'Damus, the Prophet of Apocalypse' }] }, g => g.heroFx(0, 0), {}, { phase: 2 });
    await lauf('Dark Gear', { hand: ['Dark Gear'], gold: 60 }, g => g.play(0, 'Dark Gear'), { heroes: [{ sup: [SK] }] }, { phase: 2 });
    await lauf('Arrival (Gegner)', { hand: ['Arrival from the Cosmic Depths'], deck: ['Analyzer from the Cosmic Depths', 'Gatherer from the Cosmic Depths'], heroes: [{ abil: [SM, SU, MA] }] }, g => g.play(0, 'Arrival from the Cosmic Depths', { hero: 0 }), {}, { phase: 3 }, 1);
    await lauf('Chilly Wizard (summon)', { hand: ['Mischief Militia - Chilly Wizard'], heroes: [{ abil: [SM] }] }, g => g.play(0, 'Mischief Militia - Chilly Wizard', { hero: 0 }), {}, { phase: 3 });
    const g = await lauf('von Hand', { hand: ['Cute Dog'], heroes: [{ abil: [SM] }] }, g => g.play(0, 'Cute Dog', { hero: 1, slot: 0 }), {}, { phase: 3 }); r.inv = g.inv?.length || 0;
    return r;
  },
  // Nr. 119: Telekinesis, Sabrina, Baby Spider und Cute Spider aktivieren auch Frost Rune, Tharxian Horse, Crimson Web, Man-Eater Birds, Anti Grav Trap und Glass Wall; das Ziel ist frei, negiert wird nichts
  freierAusloeser: async () => {
    const r = {}, S = ['Frost Rune', 'Tharxian Horse', 'Crimson Web', 'Man-Eater Birds', 'Anti Grav Trap', 'Glass Wall'], AB = [DE, MA, SU];
    const wege = {
      Telekinesis: [(s) => ({ hand: ['Telekinesis'], heroes: [{ name: 'Lord Mithuru, the Rotten Mastermind', abil: [MA] }, { sur: s, abil: [SM, MA, /Rune|Web/.test(s) ? DE : SU] }] }), (g) => g.play(0, 'Telekinesis', { hero: 0 })],
      Baby: [(s) => ({ heroes: [{ sup: ['Baby Spider'] }, { sur: s, abil: [SM, MA, /Rune|Web/.test(s) ? DE : SU] }] }), (g) => g.creature(0, 0, 0)],
      Sabrina: [(s) => ({ deck: [s], heroes: [{ name: 'Sabrina, the Psychic Witch', sup: ['The Root of all Evil'] }] }), (g) => g.heroFx(0, 0)],
      Cute: [(s) => ({ hand: [s], heroes: [{ sup: ['Cute Spider'], abil: [SM, MA, /Rune|Web/.test(s) ? DE : SU] }] }), (g) => g.run(g.e.actionPromptForceDiscard(0, 1, { source: 'x' }))],
    };
    for (const [w, [seite, los]] of Object.entries(wege)) for (const s of S) {
      const g = await game(seite(s), { heroes: [{}, { sup: ['Skeleton Archer'] }] }, { phase: 2 });
      g.on(/./, (pt) => { const t = pt.validTargets.find(q => q.id === (s === 'Man-Eater Birds' ? 'equip-1-1-0' : 'hero-1-0')); return t ? [t.id] : [pt.validTargets.find(q => !q.ineligible).id]; }, { kind: 'target', always: true });
      const ok = await los(g), h = g.ps[1].heroes[0], st = Object.keys(h.statuses).filter(k => ['frozen', 'webbed'].includes(k) && h.statuses[k]);
      const t = [h.maxHp - h.hp, ...st, ...(g.e.healAsDamageActive(h) ? ['umgekehrt'] : []), ...(g.inst(1, 1, 0) ? [] : ['besiegt']), ...(g.ps[0].supportZones.flat(2).includes('Man-Eater Birds') ? ['Birds liegen'] : []), ...(g.ps[0].surpriseZones.flat().length ? ['Zone'] : []), ...(g.ps[1].supportZones.flat(2).includes('Crimson Web') ? ['Netz'] : [])];
      r[`${w}/${s}`] = [ok !== false, ...t, g.inv?.length || 0, errs.length];
    }
    return r;
  },
  // Nr. 120: Fern, the Liberated Fairy legt sich sofort ab, sobald ihr Wirt nicht mehr ihrem Spieler gehört; am geliehenen Hero hält sie ihren Spieler im Spiel
  fernWirtWechselt: async () => {
    const F = 'Fern, the Liberated Fairy', r = {}, stand = (g) => [g.ps[0].heroes[0].name || '-', g.ps[0].heroes[0].hp, [0, 1].map(s => g.ps[s].supportZones.map(z => z.flat().includes(F))).flat().indexOf(true), g.over ? 'Ende ' + g.over.w : 'läuft'];
    const los = async (wirt, a = {}, b = {}) => { const g = await game({ gold: 60, ...a, heroes: [{ name: F, hp: 250, maxHp: 600 }, {}, {}] }, b, { phase: 2 }); if (a.hand) { await g.play(0, a.hand[0], { hero: 0, heroOwner: 1, slot: 0 }); await g.equip(0, 0, 0, { heroOwner: 1 }); } g.on(/Fern/, [wirt], { kind: 'target' }); await g.heroFx(0, 0); return g; };
    const tot = async (g) => { for (const h of [1, 2]) await g.run(g.e.actionDealDamage({ name: 'x', owner: 1, heroIdx: 0 }, g.ps[0].heroes[h], 999, 'other')); await g.settle(); };
    let g = await los('hero-1-0', { hand: ['Future Tech Control Device'] }); r.Leihe = [stand(g)]; await tot(g); r.Leihe.push(stand(g)); await g.end(); r.Leihe.push(stand(g)); 
    g = await los('hero-0-1'); r.Uebernahme = [stand(g)]; await klau(g, 1, 0, 1); r.Uebernahme.push(stand(g));
    g = await los('hero-0-1', {}, { hand: ['Love Shot', 'Quick Attack'], heroes: [{ abil: [['Charme'], KF] }] }); await g.end(); await g.phase(3); g.on(/Love Shot/, ['hero-0-1'], { kind: 'target' }); await g.play(1, 'Love Shot', { hero: 0 }); r['Love Shot'] = [stand(g)];
    g = await los('hero-0-1', { }); await g.run(g.e.actionTakeHeroPermanently(1, 0, 1, { sourceName: 'x', ohneSchutz: true })); await tot(g); r.Ende = [stand(g)];
    return r;
  },
  // Nr. 122: ???, the Throne Robber: der Pflicht-Abstieg nimmt den geliehenen Aufstieg samt allem darüber zurück; ist er schon abgelegt, bleibt der Throne Robber stehen
  thronAbstieg: async () => {
    const T = '???, the Throne Robber', S = 'Stormkissed Waflav', r = {}, n = (g) => [g.ps[0].heroes[0].name, [...(g.ps[0].heroes[0]._formStack || [])], g.hp(0, 0), g.ps[0].discardPile.join()];
    const start = async (hand) => { const g = await game({ hand: [T, ...hand], deck: ['Flamebathed Waflav'], gold: 60, heroes: [{ name: '???, the Shapeshifter', hp: 450 }] }, {}, { phase: 2 }); g.ps[0].heroes[0]._shapeshiftUsed = ['a', 'b', 'c']; g.on(/Throne Robber/, 'no'); await g.play(0, T, { hero: 0 }); await g.settle(); if (g.gs.activePlayer === 0) await g.end(); await g.end(); g.on(/Throne Robber/, S); await g.heroFx(0, 0); return g; };
    let g = await start([S]); r.normal = [n(g)]; await g.end(); r.normal.push(n(g)); await g.end(); r.normal.push(n(g));
    g = await start([S]); await g.heroFx(0, 0); r.vorher = [n(g)]; await g.end(); await g.end(); r.vorher.push(n(g));
    g = await start([S, 'Flamebathed Waflav']); await g.play(0, 'Flamebathed Waflav', { hero: 0 }); r.darueber = [n(g)]; if (g.gs.activePlayer === 0) await g.end(); await g.end(); r.darueber.push(n(g));
    g = await start([S, 'Open Invitation', 'Deep-Drowned Waflav']); await g.play(0, 'Open Invitation'); r.einladung = [n(g)]; if (g.gs.activePlayer === 0) await g.end(); await g.end(); r.einladung.push(n(g)); await g.end(); await g.end(); r.einladung.push(n(g));
    return r;
  },
  // Nr. 125 (M25.1): „ignoring its Ascension Condition(s)"/„without fulfilling": auch der Aufstiegspreis entfällt immer; Aufstiege, die das nicht erlauben (Andras, Chuck, Beato), bleiben gesperrt
  aufstiegOhnePreis: async () => {
    const EQ = ['Vampiric Sword', 'Slippery Skates', 'Cool Tech Jetpack'], TL = 'Tempeluna, the Convergence Fairy', HZ = 'Future Tech Mecha Pilot Heinz', FN = 'Fern, the Liberated Fairy', DW = 'Deep-Drowned Waflav', r = {};
    const basen = { [TL]: [{ name: 'Luna, the Flame Fairy' }, { name: 'Tempeste, the Weather Fairy' }], [HZ]: [{ name: 'Visionary Genius Heinz', sup: EQ }, {}], [FN]: [{ name: 'Fern, the Ship Slave' }, { sup: EQ }], [DW]: [{ name: 'Waflav, the Metamorphing Monstrosity' }, {}],
      'Definitely not Andras, the Human Weapon': [{ name: 'Andras, the Human Weapon' }, {}], 'Chuck, the Storyteller': [{ name: 'Chuck, the Crazy Veteran' }, {}], 'Beato, the Eternal Butterfly': [{ name: 'Beato, the Butterfly Witch' }, {}] };
    const wege = { Einladung: ['Open Invitation', (g) => g.play(0, 'Open Invitation')], Erwachen: [null, (g, z) => g.play(0, z, { hero: 0 })], Trident: [null, (g) => g.creature(0, 2, 0)], Reise: [null, (g, z) => g.play(0, z, { hero: 0 })] };
    for (const z of Object.keys(basen)) for (const [w, [karte, los]] of Object.entries(wege)) {
      const h = basen[z].map(x => ({ ...x, sup: [...(x.sup || ['', '', ''])] }));
      if (w === 'Erwachen') { h[0].sup[2] = 'Divine Awakening'; }
      const g = await game({ hand: [...(karte ? [karte] : []), z], gold: 60, heroes: [...h, { sup: w === 'Trident' ? ['Trident Spirit - Hammer Absorbed'] : [] }] }, {}, { phase: 2, mut: (g) => { g.ps[0].heroes[0]._evolutionCounters = 4; if (w === 'Reise') g.ps[0]._handAscensionGrants = { 0: { turn: g.gs.turn, byCard: 'Perilous Journey' } }; } });
      g.on(/own cost/, { optionId: 'erlass' }, { always: true }); await los(g, z);
      r[`${z.slice(0, 10)}/${w}`] = [g.ps[0].heroes[0].name === z, g.ps[0].heroes[0]._evolutionCounters === 4, g.sup(0).flat().filter(n => EQ.includes(n)).length, g.ps[0].heroes[1]?.name === 'Tempeste, the Weather Fairy', z === FN || z === TL ? '' : g.ps[0].hand.includes(z)];
    }
    return r;
  },
  // Nr. 128: Gravedigger: der Gegner wählt nur, was er ganz erfüllen kann; unter 3 Karten im Deck muss er löschen, unter 8 in der Ablage millen; geht beides nicht ganz, millt er den Rest
  gravedigger: async () => {
    const r = [];
    for (const [d, a] of [[3, 8], [2, 8], [0, 8], [3, 7], [2, 7]]) { const g = await game({ hand: ['Gravedigger'] }, { rawDeck: Array(d).fill('Bird'), discard: Array(a).fill('Fireball') }, { phase: 3 });
      await g.play(0, 'Gravedigger', { hero: 0 }); r.push([d, a, g.prompts.filter(p => p.kind === 'optionPicker').length, g.ps[1].mainDeck.length, g.ps[1].discardPile.length, g.ps[1].deletedPile.length]); }
    return r;
  },
  // Nr. 124 (zurückgenommen): The Master's Plan bietet sich weder beim Setzen noch bei der Aktivierung einer Surprise an, auch nicht bei Surprise-Creatures und Telekinesis
  planUndSurprise: async () => {
    const r = [], MP = "The Master's Plan", P = { hand: [MP, 'Quick Attack'], heroes: [{ abil: [MA, DE, KF] }] };
    for (const [s, ab] of [['Booby Trap', DM], ['Jumper Spider', SM]]) { const g = await game({ hand: [s], heroes: [{ abil: [ab] }] }, P, { phase: 2 });
      await g.play(0, s, { hero: 0, set: true }); await g.end(); await g.phase(3); g.on(/^Quick Attack/, ['hero-0-0'], { kind: 'target' }); await g.play(1, 'Quick Attack', { hero: 0 }); r.push([zahl(g, /Master's Plan/), zahl(g, new RegExp(s))]); }
    const g = await game({ hand: ['Telekinesis'], heroes: [{ abil: [DM, MA], sur: 'Booby Trap' }] }, P, { phase: 2 }); g.on(/Master's Plan/, { cancelled: true }, { always: true }); await g.play(0, 'Telekinesis', { hero: 0 }); r.push([zahl(g, /Telekinesis was activated/), zahl(g, /Master's Plan/), g.ps[0].discardPile.includes('Booby Trap')]);
    return r;
  },
  // Nr. 129: Necromancy bietet Creatures mit eigener Beschwörungsort-Regel (Plant Golem, Stowaway, Elusive Hind, Hot Skull Potato, Chilly Wizard, 500 Piranhas) gar nicht an
  necromancyOrt: async () => {
    const N = ['Plant Golem', 'Stowaway', 'Elusive Hind', 'Hot Skull Potato', 'Mischief Militia - Chilly Wizard', '500 Piranhas in a Monster Suit'], r = [], held = { heroes: [{ abil: [x3('Necromancy'), SM, DE] }] };
    for (const n of N) { const g = await game({ discard: [n], ...held }, { heroes: [{ sup: ['Bird'] }] }, { phase: 2 }); r.push([n, await g.freeAbility(0, 0, 0), g.ps[0].discardPile.includes(n)]); }
    const g = await game({ discard: [...N, 'Archer'], ...held }, { heroes: [{ sup: ['Bird'] }] }, { phase: 2 }); await g.freeAbility(0, 0, 0); r.push(g.find(/Necromancy/).filter(p => p.ep?.cards).map(p => p.ep.cards.map(c => c.name)), g.sup(0)[0]);
    return r;
  },
  // Nr. 126, 135: Skeleton Necromancer stellt auch die gerade abgeworfene Karte zur Wahl und ist nur mit ihr nutzbar (Spielgestalter 31.12.2026); Ankhota wächst nicht für besiegte Tokens
  istStand: async () => {
    const r = [], g = await game({ hand: ['Skeleton Archer'], discard: ['Treasure Skeleton'], heroes: [{ sup: ['Skeleton Necromancer'] }] }, {}, { phase: 2 }); await g.creature(0, 0, 0); r.push(g.find(/Necromancer/).filter(p => p.ep?.cards).map(p => p.ep.cards.map(c => c.name)), g.sup(0)[0]);
    const h = await game({ hand: ['Skeleton Archer'], heroes: [{ sup: ['Skeleton Necromancer'] }] }, {}, { phase: 2 }); r.push(await h.creature(0, 0, 0));
    for (const n of ['Mummy Token', 'Invader Token', 'Bird']) { const a = await game({ heroes: [{ sup: ['Ankhota, the Burier'] }] }, { heroes: [{ sup: [n] }] }, { phase: 2 }); await a.run(a.e.actionDealCreatureDamage({ name: 'x', owner: 0, heroIdx: 0 }, a.inst(1, 0, 0), 500, 'creature', { sourceOwner: 0 })); await a.settle(); r.push([n, a.hp(0, 0)]); }
    return r;
  },
  // Nr. 127: Swarm Trap und Party Crasher warten, bis alle Wahlen der Karte feststehen: Zusatzwahl abgelehnt = Angebot (vor dem Schaden), genutzt = keins; „up to" mit genau einem Hero löst aus; Pflichtwahlen (Tea, Alliance) nie
  zusatzwahl: async () => {
    const r = {}, AR = 'Wowhalla, the Hall of the Cool';
    const karten = { 'Loot the Princess': [/You may choose an Artifact/, 3], 'Strong Ox Headbutt': [/Remove an Ability|Select an Ability/, 3], 'Pressure Projectile': [/Send any number|Choose an Area/, 3], 'Kappa Sword Slash': [/any number of Areas/, 3], 'Thieving Strike': [/random card/, 3], 'Magic Arrows': [/nie/, 3], Tea: [/Inflict/, 2], Alliance: [/nie/, 3] };
    for (const [k, abil] of [['Flesh-Eating Swarm Trap', DE], ['Party Crasher', KF]]) for (const [n, [zus, ph]] of Object.entries(karten)) for (const nutzt of zus.source === 'nie' ? [false] : [false, true]) {
      const g = await game({ gold: 30, hand: [n, BIRD], discard: ['Rebelliokai Camouflaged Kappa', 'Rebelliokai Courtly Kirin', 'Rebelliokai Terror Tengu'], heroes: [{ abil: [KF, x3(n === 'Pressure Projectile' ? 'Destruction Magic' : 'Magic Arts'), DM], sup: [] }, { hp: 390, maxHp: 400, abil: [SU], st: { burned: { permanent: true } } }] }, { hand: [k], area: AR, heroes: [{ abil: [abil], sup: ['Slippery Skates'] }] }, { phase: ph });
      g.ps[0].attacksPlayedThisTurn = 2; g.on(new RegExp(k), 'yes', { p: 1, kind: 'confirm', always: true });
      const ziel = (pt) => (pt.validTargets.find(t => !t.ineligible && t.id === 'hero-0-1') || pt.validTargets.find(t => !t.ineligible)).id;
      g.on(zus, nutzt ? (e) => (e.validTargets ? [e.validTargets.find(t => !t.ineligible).id] : { confirmed: true }) : 'no', { p: 0, always: true }); g.on(/./, (pt) => [ziel(pt)], { p: 0, kind: 'target', always: true });
      await g.play(0, n, { hero: 0 }); r[`${k.slice(0, 5)}/${n}/${nutzt ? 'genutzt' : 'abgelehnt'}`] = [g.prompts.filter(p => p.pi === 1 && p.title === k && p.kind === 'confirm').length, 400 - g.hp(0, 1), g.sup(1)[0][0], g.gs.areaZones[1].length, g.ps[0].abilityZones[1].flat().length];
    }
    return r;
  },
  // Nr. 131, 132: Wer nur Abilities oder eine Ausrüstung trifft, betrifft den Hero nicht: Resistance (1–3) hält nichts auf, Stellan, Charm of Balance und Castling & Co. schweigen; Memory Wipe, Magic Amethyst und Compulsory Body Swap wählen den Hero, Overheat schadet ihm
  nurAusruestung: async () => {
    const r = {}, W = 'Warhorse', CB = 'Charm of Balance', ST = 'Stellan, the Calm Cat';
    const K = { 'Rain of Death': 3, 'Divine Gift of Forgetting': 3, 'Mine! Mine! Mine!': 3, 'Treasure Theft': 3, Disarm: 3, 'Fire Bomb': 2, 'Sun Beam': 3, 'Blind Destruction': 3, 'Pressure Projectile': 3, 'Memory Wipe': 3, 'Magic Amethyst': 2, 'Compulsory Body Swap': 3, Overheat: 2 };
    for (const [k, ph] of Object.entries(K)) { const z = []; const TOT = /Blind|Pressure/.test(k);
      for (const res of [0, 1, 3]) {
        const g = await game({ hand: [k, BIRD], potions: [], gold: 60, heroes: [{ abil: [x3(/Mine/.test(k) ? 'Charme' : 'Decay Magic'), MA, DM] }] }, { hand: ['Archer', 'Barrier of Faith', BIRD], heroes: [{ name: res ? undefined : ST, hp: 900, maxHp: 900, abil: [Array(res).fill('Resistance'), KF], sup: [W, res ? '' : CB] }, { abil: [SU] }] }, { phase: ph, def: 'no' });
        const n = (g, a) => g.ps[1].abilityZones[0].flat().filter(c => c === a).length, wer = [];
        g.on(/./, (e) => { if (!wer.includes(e.title)) wer.push(e.title); return 'no'; }, { p: 1, kind: 'confirm', always: true }); g.on(/^Stellan/, () => { if (!wer.includes('Stellan')) wer.push('Stellan'); return 'no'; }, { p: 1, always: true });
        g.on(/./, (pt) => { const f = (q) => pt.validTargets.find(t => !t.ineligible && q(t)); const t = f(t => t.owner === 1 && t.cardName === W) || f(t => t.id === 'hero-1-0') || f(() => true); const u = /Body Swap/.test(k) ? f(q => q.id === 'hero-0-0') : null; return u ? [t.id, u.id] : [t.id]; }, { p: 0, kind: 'target', always: true });
        g.on(/./, 'yes', { p: 0, kind: 'confirm', always: true });
        const ok = await g.play(0, k, { hero: 0 }), cb = g.e.cardInstances.find(c => c.name === CB);
        z.push(res ? [ok !== false, g.ps[1].supportZones[0].flat().includes(W), n(g, 'Fighting')] : [ok !== false, wer.join('+'), cb?.counters?.balance ?? cb?.counters?.balanceCounters ?? 0]);
      }
      r[k] = z;
    }
    return r;
  },
  // Nr. 133, 134: „unaffected/immune" (Anti Magic, Anti Magic Enchantment, Black-Thorn Dragon, Golden Wings) und Energy Aura halten auch unnegierbaren Schaden von Spells auf; Idas Spells nur Energy Aura. Reine Schadensnegation (Bamboo Shield) hält ihn nicht auf; Attacks und Potions sind keine Spells
  unberuehrt: async () => {
    const AMS = (g) => g.run(g.e.actionAddBuff(g.ps[1].heroes[0], 1, 0, 'magic_immune', { level: 3, source: 'Anti Magic' }));
    const Z = { nichts: [{}], 'Anti Magic': [{}, AMS], Enchantment: [{ sup: ['Warhorse'] }, (g) => { g.inst(1, 0, 0).counters.antiMagicEnchanted = { charges: 1, ownerPi: 1 }; }], 'Energy Aura': [{ sup: ['Energy Aura'] }], 'Black-Thorn am Hero': [{ sup: ['Black-Thorn Dragon'] }], 'Black-Thorn': [{ sup: ['Black-Thorn Dragon'] }, null, 'equip-1-0-0'],
      'Golden Wings': [{ sup: ['Black-Thorn Dragon'] }, (g) => { const i = g.inst(1, 0, 0); i.name = 'Steam Dwarf Dragon Pilot'; g.ps[1].supportZones[0][0] = [i.name]; i.counters = { _gwImmune: 1 }; }, 'equip-1-0-0'], 'Bamboo Shield': [{ hand: ['Bamboo Shield'] }] };
    const S = { 'Pressure Projectile': 3, Rockfall: 3, 'Piercer of Heavens': 3, 'Acid Vial': 2, 'Surefire Shot': 3, Icebolt: 3, Ida: 3 }, r = {};
    for (const [z, [h, tun, id = 'hero-1-0']] of Object.entries(Z)) { r[z] = [];
      for (const [s, ph] of Object.entries(S)) { const k = s === 'Ida' ? 'Fireball' : s;
        const g = await game({ hand: [k], gold: 60, heroes: [{ name: s === 'Ida' ? 'Ida, the Adept of Destruction' : undefined, atk: 100, abil: [DM, MA, KF] }] }, { hand: h.hand || [], gold: 60, heroes: [{ hp: 900, maxHp: 900, sup: h.sup }] }, { phase: ph }); if (tun) await tun(g);
        g.on(/./, (pt) => (pt.validTargets.some(q => q.id === id && !q.ineligible) ? [id] : null), { kind: 'target', p: 0, always: true });
        const c = () => (id[0] === 'h' ? g.hp(1, 0) : g.hp(1, 0, 0) || 0), v = c(); r[z].push((await g.play(0, k, { hero: 0 })) === false ? '-' : v - c()); } }
    return r;
  },
  // Nr. 118, 121, 123: zwei Torchures ergeben höchstens 2 Actions; Lucks Ansage zieht nicht, solange der Träger Frozen ist oder die Ability fehlt; Cosmic Malfunction meldet sich nicht beim Tod durch Schaden
  istStand2: async () => {
    const r = [];
    for (const n of [0, 1, 2]) { const g = await game({ hand: [...Array(n).fill('Torchure'), ...Array(4).fill(BIRD)], heroes: [{ abil: [MA, SM] }, {}, {}] }, {}, { phase: 3 }); g.on(/Torchure/, (pt) => [pt.validTargets.find(t => !t.ineligible && t.heroIdx > 0).id], { kind: 'target', always: true }); for (let i = 0; i < n; i++) await g.play(0, 'Torchure', { hero: 0 }); await g.end(); await g.end(); await g.phase(3); let z = 0; for (let i = 0; i < 3; i++) if (g.gs.currentPhase === 3 && await g.play(0, 'Bird', { hero: 0, slot: i })) z++; r.push([n, z]); }
    for (const v of ['nichts', 'gefroren', 'weg']) { const g = await game({ heroes: [{ abil: [['Luck']] }] }, { hand: [BIRD], heroes: [{ abil: [SM] }] }, { phase: 2 }); g.on(/Luck/, BIRD, { kind: 'cardNamePicker' }); await g.freeAbility(0, 0, 0); await g.end();
      if (v === 'gefroren') await g.run(g.e.addHeroStatus(0, 0, 'frozen', { appliedBy: 1, duration: 1 })); if (v === 'weg') await g.run(g.e.actionMoveCard(g.e.cardInstances.find(c => c.name === 'Luck'), 'discard')); await g.phase(3); const h = g.ps[0].hand.length; await g.play(1, BIRD, { hero: 0, slot: 0 }); r.push([v, g.ps[0].hand.length - h]); }
    for (const art of ['Schaden', 'besiegen']) { const g = await game({ hand: ['Cosmic Malfunction'], heroes: [{ abil: [SM], sup: ['Analyzer from the Cosmic Depths'] }] }, {}, { phase: 2 }), i = g.inst(0, 0, 0), q = { name: 'Fireball', owner: 1, heroIdx: 0 }; await g.run(art === 'Schaden' ? g.e.actionDealCreatureDamage(q, i, 900, 'destruction_spell', { sourceOwner: 1 }) : g.e.actionDestroyCard(q, i)); r.push([art, zahl(g, /Cosmic Malfunction/)]); }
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
