'use strict';
// Hilfsprozess zu `runde2-regeln.test.js` (kein eigener Test): Regelentscheidungen vom 31.12.2026, gespielt als kleine Partien. Eine Zeile `ERGEBNIS {…}`.
const { game, out, errs, H } = require('./partie.spielweg.js');
const x3 = (s) => [s, s, s];
const MA = x3('Magic Arts'), DM = x3('Destruction Magic'), SM = x3('Summoning Magic'), SU = x3('Support Magic'), DC = x3('Decay Magic'), FI = x3('Fighting');
const MOON = 'Lunatic Cycle - Crescent Moon', FERN = 'Fern, the Liberated Fairy', PS = 'Pseudonia, the Skill Devourer', GE = 'Gerrymander', MAYA = 'Maya, the Nature Fairy';
const BLUTET = { bleeding: { appliedTurn: 1 } };
const kill = async (g, p, h, s, owner = 1) => { await g.run(g.e.actionDestroyCard({ name: 'Fireball', owner, heroIdx: 0 }, g.inst(p, h, s))); await g.settle(); };
const gefragt = (g, re, pi) => g.prompts.filter(p => re.test(p.title) && (pi == null || p.pi === pi)).length;

const SZENEN = {
  // Eine Reaction im Reaktionsfenster ist eine Action ihres Heroes: Bleed schlägt zu, Crescent Moon bietet an, der Zugzähler steigt
  reaktion: async () => {
    const g = await game({ hand: ['Fireball'], heroes: [{ abil: [DM] }, {}, {}] }, { hand: ['Ghostly Warning', 'Bird'], heroes: [{ hp: 400, maxHp: 400, abil: [MA, DC, SU], st: BLUTET, sup: [MOON] }, {}, {}] }, { phase: 3 });
    g.on(/Crescent/, { cancelled: true }, { p: 1 }); await g.play(0, 'Fireball', { hero: 0 });
    return [g.hp(1, 0), gefragt(g, /Crescent/, 1), g.ps[1]._actionsPlayedThisTurn];
  },
  // Wer keine Action ausführen darf, spielt auch keine Reaction; Saint Nicolas zahlt seine Potion; Sol Rym hat nur eine Action je Zug; Surprises sind keine Actions
  sperre: async () => {
    const r = {};
    const fall = async (name, h, { hand = [], vor } = {}) => {
      const g = await game({ hand: ['Fireball'], heroes: [{ abil: [DM] }, {}, {}] }, { hand: ['Ghostly Warning', ...hand], heroes: [{ abil: [MA, DC, SU], ...h }, {}, {}] }, { phase: 3 });
      if (vor) vor(g); g.on(/Fireball/, 'hero-1-1', { kind: 'target' }); await g.play(0, 'Fireball', { hero: 0 });
      r[name] = [gefragt(g, /Ghostly/, 1), g.ps[1].hand.length, g.ps[0].hand.includes('Acid Vial')];
    };
    await fall('frei', {}); await fall('Spieler gesperrt', {}, { vor: g => { g.ps[1]._playerActionLockedTurn = g.gs.turn; } });
    await fall('Bound', { st: { bound: { appliedTurn: 4, expiresAtTurn: 9, expiresForPlayer: 0 } } }); await fall('Plant Golem', { sup: ['Plant Golem'] });
    await fall('Kent mit Schulden', { name: 'Kent, the Indebted Apprentice' }, { vor: g => { g.ps[1].gold = -5; } });
    await fall('Nicolas ohne Potion', { name: 'Saint Nicolas' }); await fall('Nicolas mit Potion', { name: 'Saint Nicolas' }, { hand: ['Acid Vial'] });
    await fall('Sol Rym nach seiner Action', { name: 'Sol Rym, the Thunder Djinn' }, { vor: g => { g.ps[1].heroes[0]._maxActionsPerTurn = 1; g.ps[1].heroes[0]._actionsThisTurn = 1; } });
    // Reaction-Creature (Hand-Hook) gesperrt, Surprise nicht
    for (const zu of [false, true]) {
      const g = await game({ hand: ['Fireball'], heroes: [{ abil: [DM] }, {}, {}] }, { hand: ['Doomed Town Guard'], heroes: [{ abil: [SM], sur: 'Jumper Spider', sup: ['Bird'], hp: 400, maxHp: 400 }, {}, {}] }, { phase: 3 });
      if (zu) g.ps[1]._playerActionLockedTurn = g.gs.turn;
      await kill(g, 1, 0, 0, 0); const guard = gefragt(g, /Doomed Town Guard/, 1); g.on(/Fireball/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Fireball', { hero: 0 });
      r['Town Guard, Surprise' + (zu ? ' gesperrt' : '')] = [guard > 0, gefragt(g, /Jumper Spider/, 1) > 0];
    }
    return r;
  },
  // Flashbang: auch eine Reaction ist die „first Action"
  flashbang: async () => {
    const g = await game({ heroes: [{ abil: [MA] }, {}, {}] }, {}, { phase: 3 });
    const f = g.e._trackCard('Flashbang', 1, 'deleted', -1, -1); g.ps[1].deletedPile.push('Flashbang');
    await g.run(g.e.runHooks('onReactionResolved', { playerIdx: 0, heroIdx: 0, heroOwner: 0, cardName: 'Golden Wings', actionType: 'spell', isReaction: true })); const ohne = g.gs.currentPhase;
    f.counters.flashbangTargetIdx = 0; f.counters.flashbangArmedTurn = g.gs.turn;
    await g.run(g.e.runHooks('onReactionResolved', { playerIdx: 0, heroIdx: 0, heroOwner: 0, cardName: 'Golden Wings', actionType: 'spell', isReaction: true })); await g.settle();
    return [ohne, g.gs.currentPhase !== 3 || g.gs.activePlayer !== 0];
  },
  // Eine Creature wirkt einen Spell: keine Action ihres Heroes, aber eine des Spielers (Guillotine)
  kreatur: async () => {
    const r = {};
    for (const [name, karte, wo] of [["Demon's Gate", 'Fire Bolts', 'hand'], ['Skeleton Wizard', 'Detection', 'hand'], ['Skeleton Priest', 'Fire Bolts', 'discard']]) {
      const g = await game({ hand: ['Bird'], ...(wo === 'hand' ? { hand: [karte, 'Bird'] } : { discard: [karte] }), heroes: [{ hp: 400, maxHp: 400, abil: [SM], st: BLUTET, sup: [name, null, MOON].map(x => x || []) }, {}, {}] },
        { heroes: [{ name: 'Madame Guillotine, the Great Equalizer', sur: 'Flooding' }, {}, {}] }, { phase: 2 });
      g.on(/Recoil/, 'hero-0-1', { kind: 'target' }); g.on(/^Fire Bolts$/, 'hero-1-1', { kind: 'target' }); await g.creature(0, 0, 0);
      r[name] = [g.hp(0, 0), gefragt(g, /Crescent/), gefragt(g, /Guillotine/, 1), g.ps[0].spellsPlayedThisTurn];
    }
    return r;
  },
  // Secret Lab Entrance: Madame Guillotine reagiert auf beide Nutzungen
  lab: async () => {
    const g = await game({ hand: ['Beer', 'Bird', 'Heal'], heroes: [{ abil: [x3('Inventing'), MA], sup: ['Secret Lab Entrance'] }, {}, {}] }, { heroes: [{ name: 'Madame Guillotine, the Great Equalizer' }, {}, {}] }, { phase: 2 });
    g.on(/Guillotine/, ['ability-0-0-1'], { always: true }); await g.run(H.doActivateFreeAbility(g.room, 0, { heroIdx: 0, zoneIdx: 0 })); await g.settle();
    return [gefragt(g, /Secret Lab/, 0), gefragt(g, /Guillotine/, 1)];
  },
  // Learning wirkt nach REVENGE!!! nicht mehr
  learning: async () => {
    const r = [];
    for (const revenge of [true, false]) {
      const g = await game({ hand: ['Boiling Oil', 'Bird', 'Fireball'], heroes: [{ abil: [DM, SM, x3('Learning')] }, {}, {}] }, { hand: revenge ? ['REVENGE!!!'] : ['Bird'], heroes: [{ abil: [FI], sup: ['Skeleton Reaper', 'Skeleton Reaper'] }, { sup: ['Cute Dog'] }, {}] }, { phase: 3 });
      g.on(/Learning/, { cancelled: true }, { p: 0, always: true }); await g.play(0, 'Boiling Oil', { hero: 0 }); r.push(gefragt(g, /Learning/, 0) > 0);
    }
    return r;
  },
  // Cactus Creature: auch, wenn eine eigene Creature negiert wird [Creature, neues Ziel]
  kaktus: async () => {
    const r = [];
    for (const [ziel, ja] of [['equip-1-1-0', true], ['hero-1-2', true], ['equip-1-1-0', false]]) {
      const g = await game({}, { heroes: [{ sup: ['Bird'], sur: 'Cactus Creature', abil: [SM] }, { sup: ['Cavalry'] }, {}] }, { phase: 2 });
      g.on(/Cactus/, ja ? { confirmed: true } : { cancelled: true }, { p: 1, kind: 'confirm' }); g.on(/Cactus/, ziel, { p: 1, kind: 'target' });
      await g.run(g.e.actionNegateCreature(g.inst(1, 0, 0), 'Locke, the Unseen Saboteur', { sourceOwner: 0, expiresAtTurn: g.gs.turn + 2, expiresForPlayer: 0, fristBeginn: true, cleansable: true, buffKey: 'locke_negated' })); await g.settle();
      const st = [!!g.inst(1, 0, 0).counters.negated, !!g.inst(1, 1, 0).counters.negated, !!g.ps[1].heroes[2].statuses.negated]; await g.end(); await g.end(); await g.phase(2);
      r.push([...st, !!(g.inst(1, 1, 0)?.counters.negated || g.ps[1].heroes[2].statuses.negated)]);   // die Frist wandert mit
    }
    return r;
  },
  // Rewrite History: ein Tod durch Gift oder Feuer zählt nicht, ein Tod durch eine Karte schon
  rewrite: async () => {
    const r = [];
    for (const wie of ['poison', 'karte']) {
      const g = await game({ hand: ['Rewrite History'], heroes: [{ abil: [MA], sup: ['Bird'] }, {}, {}] }, {}, { phase: 3, active: 1 });
      if (wie === 'karte') await kill(g, 0, 0, 0);
      else { const i = g.inst(0, 0, 0); i.counters.currentHp = 10; await g.run(g.e.actionApplyCreaturePoison({ name: 'Poison Vial', owner: 1 }, i)); await g.settle(); }
      await g.end(); await g.phase(3); r.push([g.ps[0].discardPile.includes('Bird'), (g.ps[0]._rewriteLog || []).length]);
    }
    return r;
  },
  // Hulijing als Creature zählt bei Embodiment of Biseria und Midnight Assault: hier die gemeinsame Quelle beider Zählungen
  hulijing: async () => {
    const g = await game({ hand: ['Cavalry'], heroes: [{ name: 'Hulijing, the Foxdemon', abil: [MA] }, {}, {}] }, {}, { phase: 2 });
    g.on(/Hulijing/, () => ({ cardName: 'Cavalry', source: 'hand' }), { kind: 'cardGallery' }); await g.heroFx(0, 0);
    const lies = (f, n) => { const q = require('fs').readFileSync(__dirname + '/../cards/effects/' + f, 'utf-8'); return q.slice(q.indexOf('function ' + n)).split('\n}\n')[0].includes('creaturesMitHeld'); };
    return [g.e.creaturesMitHeld().filter(i => i.zone === 'support' && i.name === 'Cavalry').length, lies('embodiment-of-biseria.js', 'brettStufen'), lies('midnight-assault.js', 'hoechstesKreaturLevel')];
  },
  // Night unter angenommenem Namen: gelöscht wird die Karte Night
  night: async () => {
    const g = await game({ heroes: [{ name: 'Night, the Herald of Chess' }, {}, {}] }, {}, { phase: 2 }), h = g.ps[0].heroes[0];
    h.name = 'Ingo, Investor of Evil'; h._umbenannt = { name: h.name, karte: 'Night, the Herald of Chess' };
    await g.run(g.e.deleteHero(0, 0, 'x')); await g.settle(); return g.ps[0].deletedPile;
  },
  // Sleeping Beauty ahmt auch einen gewonnenen aktiven Effekt nach [vorher, nachher]
  beauty: async () => {
    const g = await game({ hand: ['Beer', 'Bird', 'Beer', 'Bird'], deck: ['Learning', 'Fighting'], heroes: [{ sup: ['Sleeping Beauty'] }, {}, {}] }, {}, { phase: 2 });
    g.e.grantHeroEffect(0, 0, 'Cute Nerd Magenta', {}); await g.run(g.e.finishGainedHeroEffects(0, 0)); await g.settle();
    const i = g.inst(0, 0, 0); i.counters._linkedHeroOwner = 0; i.counters._linkedHeroIdx = 0;
    const vor = await g.creature(0, 0, 0); await g.heroFx(0, 0); return [vor, await g.creature(0, 0, 0)];
  },
  // Gewonnener Effekt von Fern: der Erbe legt sich selbst an (halber Schaden, kein Status) und nimmt sich wieder ab; zerstört geht er ebenso heim
  fern: async () => {
    const r = [];
    for (const zerstoert of [false, true]) {
      const g = await game({ heroes: [{ name: PS, hp: 200, maxHp: 400 }, { hp: 300, maxHp: 400 }, {}] }, { hand: ['Icebolt'], heroes: [{ abil: [DC, DM] }, {}, {}] }, { phase: 2 });
      g.e.grantHeroEffect(0, 0, FERN, {}); await g.run(g.e.finishGainedHeroEffects(0, 0)); await g.settle();
      g.on(/Fern/, 'hero-0-1', { kind: 'target' }); await g.heroFx(0, 0); const an = [g.ps[0].heroes[0].name, g.ps[0].supportZones[1][0].join()];
      await g.end(); await g.phase(3); g.on(/Icebolt/, 'hero-0-1', { kind: 'target' }); await g.play(1, 'Icebolt', { hero: 0 }); an.push(g.hp(0, 1), !!g.ps[0].heroes[1].statuses.frozen);
      if (zerstoert) await kill(g, 0, 1, 0); else { await g.end(); await g.phase(2); await g.heroFx(0, 1); }
      r.push([...an, g.ps[0].heroes[0].name, g.ps[0].heroes[0].hp, g.ps[0].supportZones[1][0].length, g.ps[0].discardPile.length, g.inv.length]);
    }
    return r;
  },
  // Bakhm: seine verdeckten Surprises ziehen mit ihm um, wenn drüben Platz ist
  bakhm: async () => {
    const r = [];
    for (const sup of [['Bird'], ['Bird', 'Bird', 'Bird']]) {
      const g = await game({ hand: ['Jumper Spider', 'Teleport'], heroes: [{ name: 'Bakhm, the Desert Digger', abil: [SM, MA] }, { abil: [SM], sup }, {}] }, {}, { phase: 2 });
      await g.play(0, 'Jumper Spider', { hero: 0, set: true, bakhmSlot: 0 }); await g.phase(3); g.on(/Teleport/, ['hero-0-0', 'hero-0-1'], { kind: 'target' }); await g.play(0, 'Teleport', { hero: 0 });
      const i = g.e.cardInstances.find(c => c.name === 'Jumper Spider'); r.push([g.ps[0].heroes.findIndex(h => /^Bakhm/.test(h.name)), i.heroIdx, i.faceDown, g.e.istBakhmSlotSurprise(i)]);
    }
    return r;
  },
  // Hat der Gegner sein Reaktionsfenster abgelehnt, ist die Zielwahl Pflicht; ohne Frage bleibt sie abbrechbar
  pflicht: async () => {
    const r = {};
    for (const [karte, rx] of [['Rockfall', 'Ghostly Warning'], ['Rockfall', null], ['Missing People', 'Ghostly Warning'], ['Tail Slap', null]]) {
      const g = await game({ hand: [karte, 'Bird'], heroes: [{ abil: [FI, DM, MA], hp: 700, maxHp: 700 }, {}, {}] }, { hand: [rx || 'Heal'], discard: ['Bird'], heroes: [{ abil: [MA, SU, DC], hp: 700, maxHp: 700, sup: ['Bird', 'Cavalry'] }, {}, {}] }, { phase: 3 });
      g.on(/Ghostly/, { cancelled: true }, { p: 1 }); await g.play(0, karte, { hero: 0 });
      r[karte + (rx ? '+' : '')] = g.prompts.find(p => p.pi === 0 && p.kind === 'target')?.cancellable !== false;
    }
    return r;
  },
  // … aber nur der RÜCKZUG: freiwillige Teile bleiben ablehnbar („Take it!", „may discard", „No Sacrifice", „up to"), und wer alle auslässt, bekommt die Karte nicht zurück
  verzicht: async () => {
    const r = {};
    for (const [karte, nr] of [['Bottled Flame', 0], ['Magic Emerald', 0], ['Temple of Sacrifice', 0], ['Mysterious Core', 1], ['Begin the Race!', 0], ['Cleansing of the Land', 0]]) {
      const g = await game({ hand: [karte, 'Bird', 'Heal'], gold: 40, area: karte === 'Cleansing of the Land' ? 'Slippery Ice' : undefined, deck: ['Bird', 'Beer', 'Glass Sword', 'Tea', 'Castle of the Light Brigade'], heroes: [{ abil: [SM, DM, MA], sup: ['Snake Race Boat'] }, { sup: ['Frog Race Boat'] }, { sup: ['Crocodile Race Boat'] }] },
        { hand: ["The Master's Plan", 'Bird', 'Heal'], heroes: [{ abil: [DC, FI, SU] }, {}, {}] }, { phase: /Bottled|Magic|Core/.test(karte) ? 2 : 3 });
      g.on(/Master.s Plan/, { cancelled: true }, { p: 1 }); let n = -1; const re = new RegExp(''); re.test = () => ++n >= nr; g.on(re, 'cancel', { p: 0, always: true });
      await g.play(0, karte, { hero: 0 });
      r[karte] = [gefragt(g, /Master.s Plan/, 1) > 0, g.prompts.filter(p => p.pi === 0).every((p, i) => i < nr || !p.forced), g.ps[0].hand.includes(karte)];
    }
    return r;
  },
  // Great Offensive fragt Guardian Beast Hu / Cute Familiar, die wieder nach Great Offensive fragen: die Prüfung drehte sich endlos und legte den ganzen Server still
  kreis: async () => {
    const t0 = Date.now(), an = {};
    const abl = Array(6).fill('Bird');
    for (const [k, s] of [['Hu', { hand: ['Great Offensive'], discard: abl, heroes: [{ abil: [DM], sup: ['Guardian Beast Hu'] }, {}, {}] }], ['zwei Hu + Fireball', { hand: ['Great Offensive', 'Fireball'], discard: abl, heroes: [{ abil: [DM], sup: ['Guardian Beast Hu', 'Guardian Beast Hu', 'Cannon Tower'] }, {}, {}] }]]) {
      const g = await game(s, { heroes: [{}, {}, {}] }, { phase: 2 }); an[k] = (g.state[0].activatableCreatures || []).filter(c => /Hu$/.test(c.cardName || c.name)).map(c => !!c.canActivate);
    }
    return [an, Date.now() - t0 < 20000];
  },
  // Eine Surprise bleibt auch als Kettenglied keine Action: kein Bleed, kein Zugzähler, weder aufgelöst noch negiert
  surpriseKette: async () => {
    const r = [];
    for (const neg of [false, true]) {
      const g = await game({ hand: ['Fireball', 'Silence', ...(neg ? ["The Master's Plan"] : [])], heroes: [{ abil: [DM, DC, MA] }, {}, {}] }, { heroes: [{ hp: 300, maxHp: 400, abil: [MA, DC, SM], sur: 'Lunar Eclipse', sup: [MOON], st: BLUTET }, { abil: [DC] }, {}] }, { phase: 3 });
      g.ps[1]._actionsPlayedThisTurn = 0; g.on(/Fireball/, 'hero-1-0', { kind: 'target', always: true }); g.on(/Silence/, { cancelled: true }, { always: true });
      await g.play(0, 'Fireball', { hero: 0 }); r.push([gefragt(g, /Lunar/, 1), g.ps[1]._actionsPlayedThisTurn, g.log(/^bleed_damage/).length]);
    }
    return r;
  },
  // Gerrymander entscheidet auch bei „you may", das gleich als Ziel- oder Kartenwahl kommt: „Nein" sperrt, „Ja" ist Pflicht, nur einmal je Zug; auch die Sofortaktion von Coffee
  gerrymander: async () => {
    const r = [], geg = { heroes: [{ sup: [GE] }, {}, {}] };
    for (const ja of [true, false]) {
      const g = await game({ hand: ['Bird', 'Bird'], heroes: [{ name: MAYA, abil: [SM, MA, DC], hp: 300, maxHp: 400 }, {}, {}] }, geg, { phase: 3 });
      g.on(/Gerrymander/, ja ? { confirmed: true } : { cancelled: true }, { p: 1 }); g.on(/^Maya/, 'hero-0-0', { kind: 'target', always: true }); await g.play(0, 'Bird', { hero: 0, slot: 0 });
      r.push([gefragt(g, /Gerrymander/, 1), g.prompts.filter(p => p.pi === 0).map(p => p.cancellable !== false), g.hp(0, 0)]);
    }
    const g = await game({ hand: ['Coffee', 'Fireball'], heroes: [{ abil: [DM], st: { burned: { appliedTurn: 3 } } }, {}, {}] }, geg, { phase: 2 });
    g.on(/Coffee/, 'hero-0-0', { kind: 'target' }); g.on(/Gerrymander/, { cancelled: true }, { p: 1 }); await g.play(0, 'Coffee'); r.push([gefragt(g, /Gerrymander/, 1), g.prompts.some(p => p.kind === 'heroAction')]);
    // kein „may": die Zielwahl eines Spells
    const f = await game({ hand: ['Fireball'], heroes: [{ abil: [DM] }, {}, {}] }, geg, { phase: 3 }); f.on(/Fireball/, 'hero-1-1', { kind: 'target' }); await f.play(0, 'Fireball', { hero: 0 }); r.push(gefragt(f, /Gerrymander/));
    return r;
  },
};

(async () => {
  const nur = process.env.NUR && new RegExp(process.env.NUR), erg = {};
  for (const k of Object.keys(SZENEN)) {
    if (nur && !nur.test(k)) continue; errs.length = 0;
    try { erg[k] = await SZENEN[k](); if (errs.length) erg[k] = { fehler: errs.slice(0, 3).join(' | ').slice(0, 600) }; } catch (e) { erg[k] = { fehler: String(e && e.stack).slice(0, 600) }; }
  }
  out('ERGEBNIS ' + JSON.stringify(erg)); process.exit(0);
})();
