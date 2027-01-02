'use strict';
// Hilfsprozess zu `skilltest-sitze.test.js` (kein eigener Test): mehr als zwei Spieler. Der Gegner sitzt bei S2, S1 und S3 sind unbeteiligt — nichts darf am „nächsten Sitz" hängen.
process.env.PP_ST_WEG_MS = '400';   // Frist nach einem Verbindungsabbruch (battle.js)
const { st, x3, out, errs, sleep, FERTIG } = require('./partie-skilltest.spielweg.js');
const battle = require('../skilltest/battle.js'), rounds = require('../skilltest/rounds.js');
const [DE, MA, DC, FI, SU, SM] = ['Destruction Magic', 'Magic Arts', 'Decay Magic', 'Fighting', 'Support Magic', 'Summoning Magic'].map(x3);
const H = (o = {}) => ({ hp: 900, ...o });
/** N Sitze mit drei Heroes; `je[s]` = { hand, heroes: [..], area … } überschreibt. Startspieler S0. */
async function tisch(n, je = {}, wach = true) {
  const g = await st(Array.from({ length: n }, (_, s) => ({ gold: 60, ...(je[s] || {}), heroes: [0, 1, 2].map(k => H(je[s]?.heroes?.[k])) })), { starter: 0 });
  if (wach) for (const i of g.e.cardInstances) i.turnPlayed = -5;
  return g;
}
const hp = (g, s) => g.ps[s].heroes.map(h => h.hp);
/** Zielwahl von `pi`: diese IDs (soweit wählbar); Spielerwahl: `wen`; Ja/Nein: nur Karten aus `ja`. */
const regel = (pi, ids, wen, ja = []) => f => {
  if (f.art === 'ziel' && f.pi === pi) return ids.filter(i => f.pt.validTargets.some(t => t.id === i && !t.ineligible));
  if (f.art === 'playerPicker') return { playerIdx: wen };
  if (f.art === 'confirm') return ja.some(n => (f.ep.title || '').startsWith(n)) ? { confirmed: true } : { cancelled: true };
  return undefined;
};

const SZENEN = {
  // Nr. 1: Aufgeben, Weggang, Passen bei einer Frage am Rundenende startet den Rundentreiber nicht ein zweites Mal
  treiber: async () => {
    const r = {};
    for (const wie of ['auf', 'passen']) {
      const g = await tisch(3, { 1: { area: 'The Salt Dunes' }, 0: { hand: ['Bird', 'Beer'] }, 2: { hand: ['Bird', 'Beer'] } });
      const zuege = []; const log = g.e.log.bind(g.e); g.e.log = (t, d) => { if (['skilltest_pass', 'skilltest_round'].includes(t)) zuege.push(t === 'skilltest_pass' ? d.seat : 'R' + d.round); return log(t, d); };
      let los = false, abgewiesen = null;
      const frage = f => { if (!los && f.pi === 0 && g.stt.round === 1) { los = true; if (wie === 'auf') battle.surrender(g.room, 0, g.host); else rounds.passRound(g.room, 0, g.host).then(x => { abgewiesen = x; }); } return undefined; };
      await g.pass(0, frage); await g.pass(1, frage); await g.pass(2, frage);
      for (let k = 0; k < 3 && g.stt.round < 3; k++) await g.pass(g.gs.activePlayer, frage);
      r[wie] = [los, abgewiesen, zuege.join(' '), g.stt.treiber]; g.zu();
    }
    return r;
  },
  // Nr. 3: Blood Rock trifft den Spieler am Zug, auch wenn der Besitzer ausgeschieden ist; niemand wählt
  bloodRock: async () => {
    const g = await tisch(3, { 1: { area: 'Blood Rock' } }), fragen = []; await g.aufgeben(1); await g.runde(1, f => { fragen.push(f.art); return undefined; });
    const r = [0, 1, 2].map(s => hp(g, s)[0]); g.zu(); return [r, fragen];
  },
  // Nr. 4, 5, 32: die End Phase gibt es, „first turn" gilt jedem Sitz in Runde 1, Betäubung endet an Karian
  ersterZug: async () => {
    const r = {};
    for (const n of ['Willy, the Valiant Leprechaun', 'Night, the Herald of Chess']) { const g = await tisch(4, { 2: { heroes: [{ name: n }, {}, {}] } }); const f0 = g.startfragen.filter(x => x[2] === n).map(x => x[1]), f1 = []; await g.runde(1, f => { if (f.ep?.title === n) f1.push(f.pi); return undefined; }); r[n.split(',')[0]] = [f0.length, f1.length]; g.zu(); }
    const k = await tisch(3, { 2: { heroes: [{ name: 'Grand Inquisitor Karian' }, {}, {}] } }), h = k.ps[2].heroes[0]; await k.e.addHeroStatus(2, 0, 'frozen', { duration: 1, appliedBy: 0 }); await k.runde(3);
    r.Karian = Object.keys(h).filter(x => /karian/i.test(x) && h[x] && Object.keys(h[x]).some(s => h[x][s])).length + (h.statuses.frozen ? 1 : 0); k.zu(); return r;
  },
  // Nr. 2: Sperren, Schirm, Spott und Schutz gelten gegen jeden Gegner
  sperren: async () => {
    const g = await tisch(4, { 0: { heroes: [{ sup: ['Arcane Eyes', 'Tuscan Mystic', 'Gerrymander'] }, { sup: ['Censpartan War Counselor', 'Thebinxan War Counselor'] }, {}] } }), e = g.e; await e.runHooks('onCardEnterZone', { enteringCard: g.inst(0, 1, 1), toZone: 'support', _skipReactionCheck: true });
    const alle = f => [1, 2, 3].map(f); const r = { eyes: alle(s => e.surprisesLockedFor(s)), hand: alle(s => e.handsRevealedTo(0, s)), mystic: alle(s => e.arePotionsLockedFor(s)), gerry: alle(s => e._gerryGegner(s)), schirm: [0, 1, 2, 3].map(s => e.kreaturWahlGesperrt(g.inst(0, 1, 1), s)) };
    await e.ohneGegnerReaktion(0, async () => { r.reaktion = [0, 1, 2, 3].map(s => e._reaktionGesperrt(s)); }); g.zu(); return r;
  },
  // Nr. 31: der Spott von Deepsea Horror Clown gilt dem nächsten Zug jedes Gegners
  clown: async () => {
    const g = await tisch(4, { 0: { hand: ['Deepsea Horror Clown'], heroes: [{ abil: [SM, SM, SM], sup: ['Bird'] }, {}, {}] }, 2: { hand: ['Fireball'], heroes: [{ abil: [DE] }, {}, {}] } });
    const c = g.e._trackCard('Deepsea Horror Clown', 0, 'support', 0, 1); g.ps[0].supportZones[0][1] = ['Deepsea Horror Clown']; await g.e.runHooks('onPlay', { _onlyCard: c, playedCard: c, cardName: c.name, zone: 'support', heroIdx: 0, zoneSlot: 1, _skipReactionCheck: true });
    await g.pass(0); await g.pass(1); let z = null; await g.play(2, 'Fireball', { heroIdx: 0 }, f => { if (f.art === 'ziel' && f.pi === 2 && !z) z = f.pt.validTargets.filter(t => !t.ineligible).map(t => t.id); return undefined; }); g.zu(); return z;
  },
  // Nr. 6: das Antwortfenster für Beschwörungen durch Effekte geht auf, wer auch immer die Antwort hält
  platzierung: async () => { const g = await tisch(4, { 2: { hand: ["The Master's Plan"], heroes: [{ abil: [MA, DC] }, {}, {}] } }); const r = [0, 1, 2, 3].map(s => g.e._placementReactorHeld(s)); g.zu(); return r; },
  // Nr. 22: auch der Gegner gegenüber ist Ziel
  ziele: async () => {
    const r = {};
    for (const n of ['Instant Cryo Stasis', 'Shattering Strike', 'Memory Wipe', 'Capture Net', 'Book of Doom', 'Sword in a Bottle', 'Berserk', 'Aligning Goals']) {
      const g = await tisch(4, { 0: { hand: [n], heroes: [{ abil: [DC, FI, SU] }, {}, {}] }, 2: { heroes: [{ abil: [['Leadership']], sup: ['Haressassin'] }, {}, {}] } }); const z = new Set();
      await g.play(0, n, { heroIdx: 0 }, f => { if (f.art === 'playerPicker') return { playerIdx: 2 }; if (f.art === 'ziel' && f.pi === 0) for (const t of f.pt.validTargets) if (!t.ineligible) z.add(t.owner); return undefined; }); r[n] = z.has(2); g.zu();
    }
    return r;
  },
  // Nr. 23, 33: Auslöser treffen den, der sie ausgelöst hat (S2), nicht den nächsten Sitz
  ausloeser: async () => {
    const r = {};
    for (const n of ['Exploding Skull', 'Ghoul Guard', 'Salt Worm']) {
      const g = await tisch(4, { 0: { hand: [], heroes: [{ sup: [n] }, {}, {}] }, 1: { hand: ['Beer', 'Beer'] }, 2: { hand: ['Fireball', 'Bird', 'Bird'], heroes: [{ abil: [DE] }, {}, {}] }, 3: { hand: ['Beer', 'Beer'] } });
      if (n !== 'Salt Worm') g.inst(0, 0, 0).counters.currentHp = 10; else { g.inst(0, 0, 0).counters.currentHp = 400; g.inst(0, 0, 0).counters.maxHp = 400; }
      await g.pass(0); await g.pass(1); await g.play(2, 'Fireball', { heroIdx: 0 }, regel(2, ['equip-0-0-0']));
      r[n] = n === 'Salt Worm' ? [1, 2, 3].map(s => g.ps[s].hand.length).concat(g.ps[0].hand.length) : [1, 2, 3].map(s => n === 'Ghoul Guard' ? g.ps[s].heroes.filter(h => h.statuses?.bleeding).length : 900 - hp(g, s)[0]); g.zu();
    }
    const g = await tisch(4, { 1: { heroes: [{ sup: ['Bird'] }, {}, {}] }, 0: { hand: ['Fireball'], heroes: [{ abil: [DE] }, {}, {}] }, 2: { hand: ['Corpse Explosion'], heroes: [{ abil: [DE] }, {}, {}] } }); g.inst(1, 0, 0).counters.currentHp = 10;
    await g.play(0, 'Fireball', { heroIdx: 0 }, regel(0, ['equip-1-0-0'], 0, ['Corpse Explosion'])); r['Corpse Explosion'] = [0, 1, 2, 3].map(s => 900 - hp(g, s)[0]); g.zu(); return r;
  },
  // Nr. 24, 25, 29: Mind Control über den Tisch, der geführte Hero gibt eigene Züge, Aufgeben gibt ihn zurück
  uebernahme: async () => {
    const g = await tisch(3, { 0: { hand: ['Mind Control', 'Fireball', 'Fireball'], heroes: [{ abil: [MA, DC, DE] }, {}, {}] }, 2: { heroes: [{ abil: [DE] }, {}, {}] } }); g.ps[0].heroes[1].hp = 0; g.ps[0].heroes[2].hp = 0;
    await g.play(0, 'Mind Control', { heroIdx: 0 }, regel(0, ['hero-2-0'], 2)); const r = [g.ps[2].heroes[0].permaControlBy ?? null]; await g.runde(1);
    while (g.gs.activePlayer !== 0) await g.pass();
    const frei = (g.e.getHeroPlayableCards(0).charmed[0] || []).includes('Fireball');
    await g.play(0, 'Fireball', { heroIdx: 0 }, regel(0, ['hero-1-1'], 1)); r.push(rounds.seatHasActor(g.e, 0), Object.keys(g.stt.exhaustedHeroes).join(), frei);
    await g.aufgeben(0); r.push(g.stt.eliminated.slice(), g.ps[2].heroes[0].permaControlBy ?? null); g.zu(); return r;
  },
  // Nr. 26, 28, 52: White Sacrificial Bull, Platzierung nach Sofortsieg, zwei Paare in einer Runde
  ende: async () => {
    const r = {}; const g = await tisch(3, { 1: { heroes: [{ sup: ['White Sacrificial Bull'] }, {}, {}] } }); for (const h of g.ps[1].heroes) h.hp = 0; await g.e.checkAllHeroesDead(); r.bull = g.stt.eliminated.length; g.zu();
    const p = (eliminated, gruppe, n) => battle.placementsOf({ players: Array(n).fill({}), skillTest: { eliminated, eliminatedGroup: gruppe, eliminatedRound: {}, eliminatedWith: {} } }, 0);
    r.sofort = p([3], { 3: 0 }, 4); r.paare = p([1, 2, 3, 4], { 1: 0, 2: 0, 3: 2, 4: 2 }, 5); return r;
  },
  // Nr. 31, 35, 51: Fristen zählen Rounds
  fristen: async () => {
    const g = await tisch(4, { 2: { heroes: [{ name: 'Lizbeth, the Reaper of the Light' }, {}, {}] }, 3: { heroes: [{ abil: [FI] }, {}, {}] } }), F = require('../cards/effects/_zug-fristen.js'); const atk = [];
    for (let k = 0; k < 4; k++) { atk.push(g.ps[2].heroes[0].atk); await g.pass(); }
    const r = { lizbeth: atk.map((a, i) => a > atk[0] ? i : null).filter(x => x != null), zuege: [1, 3, 5].map(t => F.echteEigeneZuegeBis(g.e, 2, t)), naechster: [F.naechsteZugNr(g.e, g.gs.activePlayer) - g.gs.turn, F.naechsteZugNr(g.e, (g.gs.activePlayer + 1) % 4) - g.gs.turn] }; g.zu(); return r;
  },
  // Regelfrage 4: Surprises mit „a target your opponent controls" meinen den Angreifer (S2), nicht den ganzen Tisch
  angreifer: async () => {
    const r = {};
    for (const n of ['Cybug ANTS', 'Reflection', 'Creepy Clown in the Box']) {
      const g = await tisch(4, { 0: { hand: ['Future Tech Gun', 'Cute Familiar'], heroes: [{ sur: n, abil: [MA, SM, SU] }, {}, {}] }, 2: { hand: ['Icebolt', 'Fireball'], heroes: [{ abil: [DE], sup: ['Bird'] }, {}, {}] } }); const sitze = new Set(), spell = n === 'Cybug ANTS' ? 'Fireball' : 'Icebolt';
      await g.pass(0); await g.pass(1); await g.play(2, spell, { heroIdx: 0 }, f => {
        if (f.pi === 0 && f.art === 'ziel') for (const t of f.pt.validTargets) sitze.add(t.owner);
        if (f.pi === 0 && f.ep?.zones) for (const z of f.ep.zones) sitze.add(z.owner ?? z.ownerIdx);
        return regel(2, ['hero-0-0'], null, [n])(f);
      }); r[n] = [...sitze].filter(s => s !== 0); g.zu();   // 0: die Wahl der eigenen Support Zone
    }
    return r;
  },
  // Regelfrage 5: fallen die Letzten gleichzeitig, gewinnt der Wirker der Karte
  gleichstand: async () => {
    const r = [];
    for (let k = 0; k < 6; k++) { const g = await tisch(3); for (const q of g.ps) for (const h of q.heroes) h.hp = 0; g.e._kartenWirker = () => 2; let w = null; g.e.onGameOver = (_r, s) => { w = s; }; await g.e.checkAllHeroesDead(); r.push(w); g.zu(); }
    return r;
  },
  // Regelfrage 6: Saint Nicolas (S1) — S0 trifft S2: S2 bekommt die Potion; ohne getroffenen Gegner wählt S0
  nicolas: async () => {
    const r = {};
    for (const [n, z] of [['Acid Vial', 'hero-2-0'], ['Healing Potion', 'hero-0-0']]) {
      const g = await tisch(4, { 1: { heroes: [{ name: 'Saint Nicolas' }, {}, {}] }, 0: { hand: [n] } }); g.ps[0].heroes[0].hp = 100; let gefragt = 0;
      await g.play(0, n, {}, f => { if (f.art === 'playerPicker') { gefragt++; return { playerIdx: 3 }; } return regel(0, [z])(f); }); r[n] = [gefragt, [0, 1, 2, 3].map(s => g.ps[s].hand.filter(c => c === n).length)]; g.zu();
    }
    return r;
  },
  // Runde 7, Regelfrage 3: mehrere Halter — der Betroffene (S2) zuerst, dann reihum, nie nach Sitznummer [gefragte Sitze]
  reihenfolge: async () => {
    const r = {};
    for (const [n, karte, je, ziel] of [
      ['Looting', 'Fireball', { hand: ['Looting'], discard: ['Cute Crown'], heroes: [{ hp: 50, abil: [SU, DC, MA] }, { abil: [SU, DC, MA] }, {}] }, 'hero-2-0'],
      ['Cool Rescuer Monia', 'Fireball', { hand: ['Bird', 'Bird', 'Bird'], heroes: [{ sup: ['Haressassin'] }, { name: 'Cool Rescuer Monia' }, {}] }, 'equip-2-0-0']]) {
      const g = await tisch(4, { 0: { hand: [karte], heroes: [{ abil: [DE] }, {}, {}] }, 1: je, 2: je, 3: je }), gefragt = [];
      await g.play(0, karte, { heroIdx: 0 }, f => { if (f.ep && (f.ep.title || '').startsWith(n)) { if (gefragt[gefragt.length - 1] !== f.pi) gefragt.push(f.pi); return { cancelled: true }; } return regel(0, [ziel], 2)(f); }); r[n] = gefragt;
    }
    return r;
  },
  // Regelfrage 13: Looting nimmt aus jeder Ablage am Tisch
  looting: async () => {
    const g = await tisch(4, { 0: { hand: ['Fireball'], heroes: [{ abil: [DE] }, {}, {}] }, 1: { hand: ['Looting'], heroes: [{ abil: [SU, DC, MA] }, {}, {}], discard: ['Cute Crown'] }, 2: { heroes: [{ hp: 50 }, {}, {}] }, 3: { discard: ['Cloak of Edge'] } }); let liste = null;
    await g.play(0, 'Fireball', { heroIdx: 0 }, f => { if (f.ep?.type === 'cardGallery' && f.ep.title === 'Looting') { liste = f.ep.cards.map(c => `${c.name}/${c.source}`); return { cardName: 'Cloak of Edge', source: 'discard_opp_3' }; } return regel(0, ['hero-2-0'], null, ['Looting'])(f); });
    const r = [liste, g.ps[3].discardPile.includes('Cloak of Edge'), g.ps[1].supportZones[0].flat().includes('Cloak of Edge')]; g.zu(); return r;
  },
  // Regelfrage 7: nach einem Verbindungsabbruch übernimmt die CPU erst nach der Frist (hier 400 ms), wer endgültig geht, sofort
  wegFrist: async () => {
    const g = await tisch(3), st8 = () => g.stt.botSeats.includes(1), r = [];
    battle.seatAway(g.room, 1, g.host); r.push(st8()); await sleep(150); battle.seatBack(g.room, 1, g.host); await sleep(500); r.push(st8(), g.ps[1].disconnected);
    battle.seatAway(g.room, 1, g.host); await sleep(700); r.push(st8()); battle.seatBack(g.room, 1, g.host); r.push(st8());
    battle.seatAway(g.room, 1, g.host, { permanent: true }); r.push(st8()); g.zu(); return r;
  },
};

(async () => {
  const nur = process.argv[2], E = {};
  for (const [n, f] of Object.entries(SZENEN)) { if (nur && n !== nur) continue; errs.length = 0; try { E[n] = await f(); if (errs.length) E[n] = { fehler: errs.join(' | ').slice(0, 500), war: E[n] }; } catch (e) { E[n] = { fehler: e.stack.slice(0, 600) }; } }
  void sleep; out('ERGEBNIS ' + JSON.stringify(E)); FERTIG();
})();
