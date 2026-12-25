'use strict';
// Hilfsprozess zu `abschluss-mt.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Entscheidung 136: Telekinesis, Baby Spider, Sabrina und Cute Spider aktivieren auch Cybug LADYBUG, RHINOCEROS (beliebiges Ziel) und SCARAB (nur mit eigenem besiegtem Hero); die Löschkosten sind immer zu bezahlen
  cybugFrei: async () => {
    const r = {}, F = { LADYBUG: 'Magic Amethyst', RHINOCEROS: 'Excavator Bucket', SCARAB: 'Golden Ankh' };
    const Z = { LADYBUG: [['ability-1-0-0'], (g) => g.ps[1].abilityZones[0][0].length], RHINOCEROS: [['equip-1-0-0'], (g) => g.sup(1)[0][0]], AREA: [null, (g) => g.gs.areaZones[1].length], SCARAB: [['hero-0-2'], (g) => g.hp(0, 2)] };
    const wege = {
      Telekinesis: [(s, h) => ({ hand: ['Telekinesis', ...h], heroes: [{ abil: [MA] }, { sur: s, abil: [SM] }] }), (g) => g.play(0, 'Telekinesis', { hero: 0 })],
      Baby: [(s, h) => ({ hand: h, heroes: [{ sup: ['Baby Spider'] }, { sur: s, abil: [SM] }] }), (g) => g.creature(0, 0, 0)],
      Sabrina: [(s, h) => ({ hand: h, deck: [s], heroes: [{ name: 'Sabrina, the Psychic Witch', sup: ['The Root of all Evil'] }, {}] }), (g) => g.heroFx(0, 0)],
      Cute: [(s, h) => ({ hand: [s], deck: h, heroes: [{ sup: ['Cute Spider'], abil: [SM] }, {}] }), (g) => g.run(g.e.actionPromptForceDiscard(0, 1, { source: 'x' }))],
    };
    for (const [w, [seite, los]] of Object.entries(wege)) for (const fall of ['LADYBUG', 'RHINOCEROS', 'AREA', 'SCARAB', 'ohne Kosten', 'keiner besiegt']) {
      if (w !== 'Telekinesis' && /ohne|keiner|AREA/.test(fall)) continue;
      const art = { AREA: 'RHINOCEROS', 'ohne Kosten': 'LADYBUG', 'keiner besiegt': 'SCARAB' }[fall] || fall, s = `Cybug ${art}`, p = seite(s, fall === 'ohne Kosten' ? [] : [F[art]]);
      p.heroes = [...p.heroes, art === 'SCARAB' && fall !== 'keiner besiegt' ? { hp: 0 } : {}];
      const g = await game(p, { area: 'Wowhalla, the Hall of the Cool', heroes: [{ abil: [KF], sup: [BIRD] }] }, { phase: 2 });
      const [ids, wert] = Z[fall] || Z[art], vor = wert(g);
      g.on(new RegExp(s), (pt) => (ids ? ids : [pt.validTargets.find(t => t.type === 'area').id]), { kind: 'target', always: true });
      const ok = await los(g); r[`${w}/${fall}`] = [ok !== false, vor, wert(g), g.ps[0].deletedPile.includes(F[art]), g.ps[0].supportZones.flat(2).includes(s), g.inv?.length || 0, errs.length];
    }
    return r;
  },
  // Entscheidung 136: Cybug RHINOCEROS darf ohne Auslöser auch eigene Karten nehmen
  cybugEigene: async () => {
    const g = await game({ hand: ['Telekinesis', 'Excavator Bucket'], heroes: [{ abil: [MA], sup: ['Slippery Skates'] }, { sur: 'Cybug RHINOCEROS', abil: [SM] }] }, {}, { phase: 2 });
    let liste = null; g.on(/RHINOCEROS/, (pt) => { liste = pt.validTargets.map(t => t.id); return ['equip-0-0-0']; }, { kind: 'target' }); await g.play(0, 'Telekinesis', { hero: 0 });
    return [liste, g.sup(0)[0][0], g.ps[0].discardPile.includes('Slippery Skates')];
  },
  // Entscheidung 137: Resistance schützt die Abilities nicht vor Crusader's Arm-Cannon
  armCannon: async () => {
    const r = [];
    for (const [res, abil] of [['ohne', [['Fighting'], ['Creativity'], ['Luck']]], ['Resistance 1', [['Fighting'], ['Creativity'], ['Resistance']]]]) {
      const g = await game({ heroes: [{ name: 'Cecilia, the Harrowing Crusader', sup: ["Crusader's Arm-Cannon"] }] }, { heroes: [{ hp: 900, maxHp: 900, abil }] }, { phase: 2 });
      g.on(/Arm-Cannon/, ['hero-1-0'], { kind: 'target' }); await g.equip(0, 0, 0); r.push([res, g.hp(1, 0), g.ps[1].abilityZones[0].flat().length]);
    }
    return r;
  },
  // Entscheidung 138: Exorcism und Inheritance Ceremony lösen Swarm Trap und Party Crasher nur aus, wenn keine Karte mitgewählt wurde; gibt es nichts mitzuwählen, wie bisher
  mitgewaehlt: async () => {
    const r = {};
    for (const [k, abil] of [['Flesh-Eating Swarm Trap', DE], ['Party Crasher', KF]]) for (const n of ['Exorcism', 'Inheritance Ceremony']) for (const wahl of ['Karte', 'keine']) {
      const g = await game({ hand: [n, BIRD], heroes: [{ abil: [DM, SU], sup: n === 'Exorcism' ? [] : ['Slippery Skates'] }, { hp: 300, maxHp: 400, sup: n === 'Exorcism' ? ['Curse'] : [], st: { burned: { permanent: true } } }, { hp: 300, maxHp: 400 }] }, { hand: [k], heroes: [{ abil: [abil] }] }, { phase: 3 });
      g.on(new RegExp(k), 'yes', { p: 1, kind: 'confirm', always: true });
      let n0 = 0; g.on(/./, (pt) => (n0++ === 0 ? ['hero-0-1'] : wahl === 'Karte' ? [pt.validTargets.find(t => t.type === 'equip' && !t.ineligible).id] : []), { p: 0, kind: 'target', always: true }); g.on(/negative status/, { optionId: 'keep' }, { always: true });
      await g.play(0, n, { hero: 0 }); r[`${k.slice(0, 5)}/${n}/${wahl}`] = [g.prompts.filter(p => p.pi === 1 && p.title === k && p.kind === 'confirm').length, g.hp(0, 1), g.ps[0].hand.includes(n), g.sup(0)[1][0], errs.length];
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
