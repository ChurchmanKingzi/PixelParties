'use strict';
// Hilfsprozess zu `santa-reihenfolge.test.js` (kein eigener Test): Spielgestalter 26.12.2026 — Santa Klaus übergibt seine zwei Karten, nachdem die Attack/der Spell gezeigt wurde und BEVOR sie auflöst; Saint Nicolas seine Potion ebenso, bei jeder Action.
const { game, out, errs } = require('./partie.spielweg.js');
const x3 = (s) => [s, s, s];
const S = 'Santa Klaus', BIRD = 'Bird', DM = x3('Destruction Magic'), DE = x3('Decay Magic'), MA = x3('Magic Arts'), SU = x3('Support Magic'), KF = x3('Fighting');
const HAND = [BIRD, 'Heal', 'Beer'];

/** Ablauf der Karte: gezeigt / gabe / wirkt (erstes Bild oder erster Schaden/Zug der Karte), ohne Wiederholungen. Mitgeschrieben wird, was wirklich beim Client ankommt. */
function spur(g) {
  const l = [], dazu = (x) => { if (l.at(-1) !== x) l.push(x); };
  const io = g.e.io, to = io.to.bind(io);
  io.to = (sid) => { const r = to(sid); return { ...r, emit(ev, d) {
    if (/^(play_projectile_animation|play_ram_animation|boulder_fall|fireshield_corona|deck_shuffle)$/.test(ev) || (ev === 'play_zone_animation')) dazu('wirkt');
    if (ev === 'play_pile_transfer' && d?.from === 'hand' && d?.to === 'hand') dazu('gabe');
    return r.emit(ev, d); } }; };
  const zeige = g.e._firePendingCardReveal;
  g.e._firePendingCardReveal = function () { if (this.gs._pendingCardReveal && !this.gs._holdCardReveal) dazu('gezeigt'); return zeige.call(this); };
  const log = g.e.log;
  g.e.log = function (t, d) { if (t === 'damage' || t === 'draw') dazu('wirkt'); return log.call(this, t, d); };
  return l;
}
const lauf = async (a, b, o, tun) => { const g = await game(a, b, o), l = spur(g); await tun(g); await g.settle(); return [l, g.ps[0].hand.length, g.ps[1].hand.length]; };
const eigene = (karte, abil, ziel) => lauf({ hand: [karte, ...HAND], heroes: [{ name: S, abil }] }, { hand: [] }, { phase: 3 }, (g) => { if (ziel) g.on(new RegExp(karte), ['hero-1-0'], { kind: 'target' }); return g.play(0, karte, { hero: 0 }); });

/** Eine Action mit Saint Nicolas: Reihenfolge von Gabe und Wirkung (Bild, Schaden, Gold, gelandete Creature), Potions seiner Hand, Karten beim Gegner. */
const P = 'Healing Potion', P2 = 'Poison Vial', SM = x3('Summoning Magic');
const nic = async ({ hand, discard, deck, area, ...held }, phase, tun, geg = { hand: [] }, ohneGold = false) => {
  const g = await game({ hand, discard, deck, area, heroes: [{ name: 'Saint Nicolas', ...held }] }, geg, { phase }), l = [], dazu = (x) => { if (l.at(-1) !== x) l.push(x); };
  const log = g.e.log; g.e.log = function (t, d) { if (t === 'hand_transfer') dazu('gabe'); if (/^(damage|gold_gain|creature_summoned|creature_placed)$/.test(t) && !(ohneGold && t === 'gold_gain')) dazu('wirkt'); return log.call(this, t, d); };
  const io = g.e.io, to = io.to.bind(io); io.to = (sid) => { const r = to(sid); return { ...r, emit(ev, d) { if (/^(play_projectile_animation|play_ram_animation|summon_effect|play_adventure_gold)$/.test(ev) || (ev === 'play_zone_animation' && d?.type !== 'coffee_steam')) dazu('wirkt'); return r.emit(ev, d); } }; };
  await tun(g); await g.settle(); return [l, g.ps[0].hand.filter(c => c === P || c === P2).length, g.ps[1].hand.length];
};

/** Santa Klaus beschwört: Reihenfolge von Gabe und Landung, seine Hand, Hand des Gegners, seine Support Zones. */
const F4 = ['Heal', 'Beer', 'Archer', 'Quick Attack'];
const KAMEL = (g) => { g.on(/Camel/, true); return g.play(1, 'Elixir of Quickness'); }, GEGNER = { hand: ['Elixir of Quickness'], deck: ['Heal', 'Heal', 'Heal', 'Heal'] };
const san = async ({ hand, discard, deck, ...held }, phase, tun, geg = { hand: [] }, opt = {}) => {
  const g = await game({ hand, discard, deck, heroes: [{ name: 'Santa Klaus', ...held }, null, null] }, geg, { phase, ...opt }), l = [], dazu = (x) => { l.push(x); };
  const log = g.e.log; g.e.log = function (t, d) { if (t === 'hand_transfer') dazu('gabe'); if (t === 'creature_summoned' && l.at(-1) !== 'landet') dazu('landet'); return log.call(this, t, d); };
  const io = g.e.io, to = io.to.bind(io); io.to = (sid) => { const r = to(sid); return { ...r, emit(ev, d) { if (/^(summon_effect|play_ram_animation|biomancy_bloom)$/.test(ev) && l.at(-1) !== 'landet') dazu('landet'); return r.emit(ev, d); } }; };
  await tun(g); await g.settle(); return [l, g.ps[0].hand.length, g.ps[1].hand.length, g.sup(0)[0].filter(Boolean)];
};

const SZENEN = {
  spell: () => eigene('Fireball', [DM], true),
  attack: () => eigene('Quick Attack', [KF], true),
  ohneZiel: () => eigene('Armageddon', [DM]),
  ziehen: () => eigene('Supply Chain', [MA, SU]),
  abbruch: async () => {
    const r = [];
    for (const wo of ['Karten', 'Ziel']) r.push(await lauf({ hand: ['Fireball', ...HAND], heroes: [{ name: S, abil: [DM] }] }, { hand: [] }, { phase: 3 }, (g) => { if (wo === 'Karten') g.on(/^Santa Klaus \|/, { cancelled: true }); else g.on(/Fireball/, () => null, { kind: 'target' }); return g.play(0, 'Fireball', { hero: 0 }); }));
    return r;
  },
  negiert: () => lauf({ hand: ['Fireball', ...HAND], heroes: [{ name: S, abil: [DM] }] }, { hand: ["The Master's Plan"], heroes: [{ abil: [MA, SU, DE] }] }, { phase: 3 }, (g) => { g.on(/Fireball/, ['hero-1-0'], { kind: 'target' }); return g.play(0, 'Fireball', { hero: 0 }); }).then(r => r.slice(1)),
  // Reaction des Santa des Gegners: erst die Gabe, dann Fireshields Schaden am Angreifer
  reaction: async () => {
    const g = await game({ hand: ['Quick Attack'], heroes: [{ abil: [KF] }] }, { hand: ['Fireshield', ...HAND], heroes: [{ name: S, abil: [DM] }] }, { phase: 3 }), l = [];
    const log = g.e.log; g.e.log = function (t, d) { if (t === 'hand_transfer') l.push('gabe'); if (t === 'damage' && /Gon/.test(d?.target || '')) l.push('schaden'); return log.call(this, t, d); };
    g.on(/Quick/, ['hero-1-0'], { kind: 'target' }); await g.play(0, 'Quick Attack', { hero: 0 }); return l;
  },
  // Learning: jeder der beiden Spells zahlt vor seiner eigenen Wirkung
  learning: async () => {
    const g = await game({ hand: ['Rockfall', 'Fireball', BIRD, 'Heal', 'Beer', 'Tea', 'Slow'], heroes: [{ name: S, abil: [DM, x3('Learning')] }] }, { hand: [] }, { phase: 3 }), l = [];
    const log = g.e.log; g.e.log = function (t, d) { if (t === 'hand_transfer') l.push('gabe'); if (t === 'damage') l.push('schaden'); return log.call(this, t, d); };
    g.on(/^Santa Klaus \|/, (ep) => ({ selectedCards: ep.eligibleIndices.filter(i => g.ps[0].hand[i] !== 'Fireball').slice(0, 2).map(i => ({ handIndex: i, cardName: g.ps[0].hand[i] })) }), { always: true });
    g.on(/Fireball|Rockfall/, ['hero-1-0'], { kind: 'target', always: true }); await g.play(0, 'Rockfall', { hero: 0 }); return [l, g.ps[1].hand.length];
  },
  // Die gewählte Karte ist bis zur Übergabe weg (Reaction des Santa-Spielers in derselben Kette …): er wählt Ersatz
  ersatz: async () => {
    const g = await game({ hand: ['Fireball', ...HAND, 'Tea'], heroes: [{ name: S, abil: [DM] }] }, { hand: [] }, { phase: 3 });
    g.on(/Fireball/, () => { g.e.takeFromPileSync(g.ps[0], 'hand', g.ps[0].hand.indexOf(BIRD)); return ['hero-1-0']; }, { kind: 'target' });
    await g.play(0, 'Fireball', { hero: 0 }); return [g.find(/^Santa Klaus \|/).length, g.ps[1].hand.length, g.ps[1].hand.includes(BIRD)];
  },

  // ── Saint Nicolas ──
  nicSpell: () => nic({ hand: ['Fireball', P, P2], abil: [DM] }, 3, (g) => { g.on(/Fireball/, ['hero-1-0'], { kind: 'target' }); return g.play(0, 'Fireball', { hero: 0 }); }),
  nicAttack: () => nic({ hand: ['Quick Attack', P, P2], abil: [KF] }, 3, (g) => { g.on(/Quick/, ['hero-1-0'], { kind: 'target' }); return g.play(0, 'Quick Attack', { hero: 0 }); }),
  nicCreature: () => nic({ hand: [P, BIRD, P2], abil: [SM] }, 3, (g) => g.play(0, BIRD, { hero: 0, slot: 0 })),
  nicAbility: () => nic({ hand: [P, P2], abil: [x3('Adventurousness')] }, 3, (g) => g.ability(0, 0, 0)),
  nicNecromancy: () => nic({ hand: [P, P2], discard: [BIRD], abil: [SM, ['Necromancy']] }, 2, (g) => g.freeAbility(0, 0, 1)),
  // Karten, die ihre Creature selbst beschwören: Resilient Monkee (aufs erhaltene Gold hin), Pyramid of Schemers, Elven Druid
  nicSelbst: async () => [
    await nic({ hand: [P, P2], discard: ['Resilient Monkee'], abil: [SM] }, 2, (g) => g.run(g.e.actionGainGold(0, 6, { name: 'x', owner: 0 })), undefined, true),
    await nic({ hand: [P, P2], discard: [BIRD], area: 'Pyramid of Schemers', abil: [SM] }, 2, (g) => g.area(0, 0, 'Pyramid of Schemers')),
    await nic({ hand: [P, P2], deck: ['Elven Forager'], sup: ['Elven Druid'], abil: [SM] }, 2, (g) => g.creature(0, 0, 0)),
  ],
  nicCoffee: () => nic({ hand: ['Coffee', BIRD, P], abil: [DM, SM], st: { burned: { appliedTurn: 4, appliedBy: 1 } } }, 2, (g) => { g.on(/./, (ep) => ep.eligibleCards?.includes(BIRD) ? { cardName: BIRD, heroIdx: 0, zoneSlot: 0, handIndex: g.ps[0].hand.indexOf(BIRD) } : { cancelled: true }, { kind: 'heroAction' }); return g.play(0, 'Coffee'); }),
  // Abbruch: der Potionwahl, der Zielwahl, der Opferwahl einer Creature — nichts geht über den Tisch
  nicAbbruch: async () => [
    await nic({ hand: ['Fireball', P, P2], abil: [DM] }, 3, (g) => { g.on(/^Saint Nicolas/, { cancelled: true }); return g.play(0, 'Fireball', { hero: 0 }); }),
    await nic({ hand: ['Fireball', P, P2], abil: [DM] }, 3, (g) => { g.on(/Fireball/, () => null, { kind: 'target' }); return g.play(0, 'Fireball', { hero: 0 }); }),
    await nic({ hand: ['Blue-Ice Dragon', P, P2], abil: [SM], sup: [BIRD, BIRD] }, 3, (g) => { g.on(/Blue-Ice/, () => null, { kind: 'target', always: true }); return g.play(0, 'Blue-Ice Dragon', { hero: 0, slot: 2 }); }),
  ],
  nicNegiert: () => nic({ hand: ['Fireball', P, P2], abil: [DM] }, 3, (g) => { g.on(/Fireball/, ['hero-1-0'], { kind: 'target' }); return g.play(0, 'Fireball', { hero: 0 }); }, { hand: ["The Master's Plan"], heroes: [{ abil: [MA, SU, DE] }] }).then(r => r.slice(1)),

  // ── Santa Klaus: „or summons a Creature" ── [Reihenfolge, Karten seiner Hand, Karten des Gegners, seine Support Zones]
  sanHand: () => san({ hand: [BIRD, ...F4], abil: [SM] }, 3, (g) => g.play(0, BIRD, { hero: 0, slot: 0 })),
  sanMonkee: () => san({ hand: F4, discard: ['Resilient Monkee'], abil: [SM] }, 2, (g) => g.run(g.e.actionGainGold(0, 6, { name: 'x', owner: 0 }))),
  sanDruid: () => san({ hand: F4, deck: ['Elven Forager'], sup: ['Elven Druid'], abil: [SM] }, 2, (g) => g.creature(0, 0, 0)),
  sanNecromancy: () => san({ hand: F4, discard: [BIRD], abil: [SM, ['Necromancy']] }, 2, (g) => g.freeAbility(0, 0, 1)),
  sanCoffee: () => san({ hand: ['Coffee', BIRD, ...F4], abil: [DM, SM], st: { burned: { appliedTurn: 4, appliedBy: 1 } } }, 2, (g) => { g.on(/./, (ep) => ep.eligibleCards?.includes(BIRD) ? { cardName: BIRD, heroIdx: 0, zoneSlot: 0, handIndex: g.ps[0].hand.indexOf(BIRD) } : { cancelled: true }, { kind: 'heroAction' }); return g.play(0, 'Coffee'); }),
  sanPrimordium: () => san({ hand: ['Monster in a Bottle', BIRD, ...F4], discard: ['Tamed Primordium'], abil: [SM] }, 2, (g) => { g.on(/^Monster/, (ep) => ({ cardName: 'Tamed Primordium', source: 'discard' }), { kind: 'cardGallery' }); g.on(/^Tamed/, true, { kind: 'confirm' }); return g.play(0, 'Monster in a Bottle'); }),
  sanBiomancy: () => san({ hand: ['Healing Potion', ...F4], abil: [['Biomancy']] }, 2, (g) => { g.ps[0].heroes[0].hp -= 50; g.on(/Healing/, ['hero-0-0'], { kind: 'target', always: true }); g.on(/Biomancy/, true); return g.play(0, 'Healing Potion'); }),
  // seine Surprise-Creature (sie „place"t sich in seine Zone), seine Attack/sein Spell „into the user's Support Zone": Spell UND Beschwörung
  sanSurprise: () => san({ hand: F4, sur: 'Pure Advantage Camel', abil: [SM] }, 2, KAMEL, GEGNER, { active: 1 }),
  sanRevival: () => san({ hand: ['Forceful Revival', ...F4, 'Heal', 'Heal'], discard: [BIRD], abil: [KF] }, 3, (g) => g.play(0, 'Forceful Revival', { hero: 0 })),
  // Monster in a Bottle („summon … as an additional Action") zählt, die Potion selbst ist keine Reserve; Drill Sergeant („place … into a free Support Zone of the corresponding Hero") zählt nicht
  sanFremd: async () => [
    await san({ hand: ['Monster in a Bottle', BIRD, ...F4], abil: [SM] }, 2, (g) => g.play(0, 'Monster in a Bottle')),
    await san({ hand: ['Monster in a Bottle', BIRD], abil: [SM] }, 2, async (g) => { g.ps[0].hand = ['Monster in a Bottle', BIRD, 'Heal']; await g.play(0, 'Monster in a Bottle'); }),
    await san({ hand: [BIRD, ...F4], sup: ['Drill Sergeant'], abil: [SM] }, 2, (g) => g.creature(0, 0, 0)),
  ],
  // zu wenig Karten: er kann nicht beschwören (die Creature selbst zählt auf der Hand nicht); Abbruch der Kartenwahl oder der Opferwahl kostet nichts
  sanTor: async () => [
    await san({ hand: [BIRD], abil: [SM] }, 3, (g) => g.play(0, BIRD, { hero: 0, slot: 0 })),
    await san({ hand: [], discard: [BIRD], abil: [SM, ['Necromancy']] }, 2, (g) => g.freeAbility(0, 0, 1)),
    await san({ hand: [], discard: ['Resilient Monkee'], abil: [SM] }, 2, (g) => g.run(g.e.actionGainGold(0, 6, { name: 'x', owner: 0 }))),
    await san({ hand: [], sur: 'Pure Advantage Camel', abil: [SM] }, 2, KAMEL, GEGNER, { active: 1 }),
    await san({ hand: [BIRD, ...F4], abil: [SM] }, 3, (g) => { g.on(/^Santa Klaus \|/, { cancelled: true }); return g.play(0, BIRD, { hero: 0, slot: 0 }); }),
    await san({ hand: ['Blue-Ice Dragon', ...F4], abil: [SM], sup: [BIRD, BIRD] }, 3, (g) => { g.on(/Blue-Ice/, () => null, { kind: 'target', always: true }); return g.play(0, 'Blue-Ice Dragon', { hero: 0, slot: 2 }); }),
  ],
  // negiert ist trotzdem beschworen; ein negierter Santa zahlt nicht
  sanNegiert: () => san({ hand: [BIRD, ...F4], abil: [SM] }, 3, (g) => g.play(0, BIRD, { hero: 0, slot: 0 }), { hand: ['Off Duty'], heroes: [{ abil: [MA, SU, DE] }] }).then(r => r.slice(1)),
  sanStill: () => san({ hand: [BIRD, ...F4], abil: [SM], st: { negated: { appliedTurn: 4, appliedBy: 1 } } }, 3, (g) => g.play(0, BIRD, { hero: 0, slot: 0 })),
};

(async () => {
  const nur = process.argv.slice(2), R = {};
  for (const [k, f] of Object.entries(SZENEN)) {
    if (nur.length && !nur.includes(k)) continue;
    errs.length = 0;
    try { R[k] = await f(); if (errs.length) R[k] = { fehler: errs.slice(0, 2).join(' | ').slice(0, 600) }; } catch (err) { R[k] = { fehler: String(err && err.stack).slice(0, 600) }; }
    if (nur.length) out(k, JSON.stringify(R[k]));
  }
  out('ERGEBNIS ' + JSON.stringify(R));
  process.exit(0);
})();
