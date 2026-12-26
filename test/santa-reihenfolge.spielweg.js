'use strict';
// Hilfsprozess zu `santa-reihenfolge.test.js` (kein eigener Test): Spielgestalter 26.12.2026 — Santa Klaus übergibt seine zwei Karten, nachdem die Attack/der Spell gezeigt wurde und BEVOR sie auflöst.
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
