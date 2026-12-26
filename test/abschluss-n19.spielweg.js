'use strict';
// Hilfsprozess zu `abschluss-n19.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Krates gegen „a copy of it" (Cecilia) und „a Pawn of Kings" (Bishop of Kings [W]): passend ist nur diese Karte, nichts anderes aus dem Deck
  kratesKopie: async () => {
    const r = [];
    const g = await game({ discard: ['Magnetic Glove', 'Beer'], deck: ['Magnetic Glove', 'Fireball', 'Tea', 'Wheels'], heroes: [{ name: 'Cecilia, the Harrowing Crusader' }, {}, {}] }, { heroes: [{ name: 'Krates, the Smartass' }, {}, {}] }, { phase: 2 });
    await g.heroFx(0, 0); r.push(g.ps[1].hand, g.ps[0].hand.includes('Tea'), g.ps[0].deletedPile);
    const b = await game({ heroes: [{ sup: ['Bishop of Kings [W]', '', ''] }, {}, {}] }, { heroes: [{ name: 'Krates, the Smartass' }, {}, {}] }, { active: 1, phase: 2 });
    b.e.shuffleDeck = () => {}; b.ps[0].mainDeck = ['Heal', 'Pawn of Kings [B]', 'Bird', 'Skeleton Mage', 'Heal'];   // ohne Mischen: sonst zöge das Zugbeginn-Ziehen eine zufällige Karte
    await b.end(); r.push(b.ps[1].hand.filter(n => /Pawn|Bird|Skel/.test(n)), b.ps[0].hand.filter(n => /Bird|Skel/.test(n)));
    return r;
  },
  // Xalibur und eine Ability aus derselben Spalte verlassen sie auf einmal: Surprising Opportunity nimmt beide, Last Second Escape mischt beide zurück, Inheritance Ceremony zieht beide um
  xaliburZusammen: async () => {
    const r = [], sup = () => ['Xalibur', ['Fighting'], ''];
    const g = await game({ hand: ['Fireball', 'Surprising Opportunity'], heroes: [{ abil: [['Destruction Magic', 'Destruction Magic'], ['Decay Magic']] }, {}, {}] }, { heroes: [{ hp: 50, sup: sup() }, {}, {}] }, { phase: 3 });
    g.on(/Fireball/, 'hero-1-0', { kind: 'target' }); g.on(/Surprising Opp/, ['equip-1-0-0', 'equip-1-0-1'], { kind: 'target' }); await g.play(0, 'Fireball', { hero: 0 }); r.push(g.ps[0].hand.filter(n => n !== 'Quick Attack').sort());
    const l = await game({ hand: ['Fireball'], heroes: [{ abil: [['Destruction Magic', 'Destruction Magic']] }, {}, {}] }, { hand: ['Last Second Escape'], heroes: [{ hp: 100, abil: [['Magic Arts', 'Magic Arts', 'Magic Arts']], sup: sup() }, {}, {}] }, { phase: 3 });
    l.on(/Fireball/, 'hero-1-0', { kind: 'target' }); await l.play(0, 'Fireball', { hero: 0 }); r.push(l.ps[1].mainDeck.filter(n => /Xal|Figh/.test(n)).sort(), l.ps[1].discardPile);
    const i = await game({ hand: ['Inheritance Ceremony'], heroes: [{ abil: [['Support Magic', 'Support Magic', 'Support Magic'], ['Magic Arts', 'Magic Arts', 'Magic Arts'], ['Decay Magic', 'Decay Magic', 'Decay Magic']], sup: sup() }, {}, {}] }, {}, { phase: 3 });
    i.on(/Choose another Hero/, 'hero-0-1', { kind: 'target' }); i.on(/Move any number/, ['equip-0-0-0', 'equip-0-0-1'], { kind: 'target' }); await i.play(0, 'Inheritance Ceremony', { hero: 0 }); r.push(i.sup(0)[1], i.ps[0].heroes[1].atk);
    return r;
  },
  // Surprising Opportunity: liegt eine Ability doppelt in einer Support Zone, darf man beide Kopien nehmen
  zweiKopien: async () => {
    const g = await game({ hand: ['Fireball', 'Surprising Opportunity'], heroes: [{ abil: [['Destruction Magic', 'Destruction Magic'], ['Decay Magic']] }, {}, {}] }, { heroes: [{ hp: 50, sup: [['Fighting', 'Fighting'], '', ''] }, {}, {}] }, { phase: 3 });
    g.on(/Fireball/, 'hero-1-0', { kind: 'target' }); g.on(/Surprising Opp/, ['equip-1-0-0'], { kind: 'target' }); await g.play(0, 'Fireball', { hero: 0 }); return [g.ps[0].hand.filter(n => n === 'Fighting').length];
  },
  // Hand-Sperre („cannot draw or add cards to your hand"): Surprising Opportunity wird nicht angeboten, The Spawn Mother und Shu'Chaku holen nichts zurück
  handSperre: async () => {
    const r = [];
    for (const zu of [true, false]) {
      const g = await game({ hand: ['Fireball', 'Surprising Opportunity'], heroes: [{ abil: [['Destruction Magic', 'Destruction Magic'], ['Decay Magic']] }, {}, {}] }, { heroes: [{ hp: 50, sup: ['Xalibur', '', ''] }, {}, {}] }, { phase: 3 });
      g.ps[0].handLocked = zu; g.on(/Fireball/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Fireball', { hero: 0 }); r.push(g.find(/being defeated/).length, g.ps[0].hand.includes('Xalibur'));
      const h = await game({ heroes: [{ sup: ['The Spawn Mother', '', ''] }, { name: "Shu'Chaku, the Blood Moon Projection", sup: ['Xalibur', '', ''] }, {}] }, {}, { phase: 2 });
      h.ps[0].handLocked = zu; await h.settle(); r.push((h.state[0].activeHeroEffects || []).length, await h.heroFx(0, 1)); await h.phase(3); h.ps[0].handLocked = zu; r.push(await h.creature(0, 0, 0), h.ps[0].hand.filter(n => n !== 'Quick Attack').sort());
    }
    return r;
  },
  // No Retreat! antwortet auch auf Reactions, die Karten zurückmischen: Last Second Escape (nur mit Karten in den Support Zones) und Cosmic Manipulation
  noRetreatReaction: async () => {
    const r = [];
    for (const sup of [['Bird', '', ''], ['', '', '']]) {
      const g = await game({ hand: ['Fireball', 'No Retreat!'], heroes: [{ abil: [['Destruction Magic', 'Destruction Magic'], ['Decay Magic']] }, {}, {}] }, { hand: ['Last Second Escape'], heroes: [{ hp: 100, abil: [['Magic Arts', 'Magic Arts', 'Magic Arts']], sup }, {}, {}] }, { phase: 3 });
      g.on(/Fireball/, 'hero-1-0', { kind: 'target' }); await g.play(0, 'Fireball', { hero: 0 }); r.push(g.find(/^No Retreat/).length, g.hp(1, 0), g.sup(1)[0]);
    }
    const c = await game({ hand: ['Cosmic Manipulation'], deck: ['Ankhota, the Burier'], heroes: [{ abil: [['Magic Arts', 'Magic Arts'], ['Summoning Magic', 'Summoning Magic']], sup: ['Slave Trader', '', ''] }, {}, {}] }, { hand: ['No Retreat!'], heroes: [{ abil: [['Decay Magic']] }, {}, {}] }, { phase: 2 });
    c.ps[0].mainDeck.unshift(...c.ps[0].mainDeck.splice(c.ps[0].mainDeck.indexOf('Ankhota, the Burier'), 1)); await c.creature(0, 0, 0);
    r.push(c.find(/^Cosmic Man/).length, c.find(/^No Retreat/).length, c.find(/Shuffle \d/).length, c.ps[0].discardPile, c.ps[1].discardPile);
    return r;
  },
  // Ankhota löscht jede Creature, die das Brett verlässt, auch sich selbst: Kidnapping und Capture Net nehmen sie nicht auf die Hand
  ankhotaSelbst: async () => {
    const r = [];
    for (const [k, ziel] of [['Kidnapping', 0], ['Kidnapping', 1], ['Capture Net', 0]]) {
      const g = await game({ hand: [k], gold: 30, heroes: [{ abil: [['Decay Magic', 'Decay Magic']] }, {}, {}] }, { heroes: [{ sup: ['Ankhota, the Burier', 'Bird', ''] }, {}, {}] }, { phase: k === 'Kidnapping' ? 3 : 2 });
      g.on(/Creature/, `equip-1-0-${ziel}`, { kind: 'target' }); await g.play(0, k, { hero: 0 }); r.push([k, g.ps[0].hand.filter(n => n !== 'Quick Attack'), g.ps[1].deletedPile, g.sup(1)[0], g.hp(1, 0)]);
    }
    return r;
  },
  // Eraser Beam besiegt sein Ziel: die Fragen der Vor-Schaden-Reaktionen nennen keine interne Schadenszahl
  eraserFrage: async () => {
    const g = await game({ hand: ['Homerun!'], gold: 20, heroes: [{}, {}, {}] }, { hand: ['Eraser Beam'], gold: 60, heroes: [{ abil: [['Destruction Magic', 'Destruction Magic', 'Destruction Magic'], ['Magic Arts', 'Magic Arts', 'Magic Arts']] }, {}, {}] }, { active: 1, phase: 3 });
    g.on(/Eraser Beam/, 'hero-0-0', { kind: 'target' }); await g.play(1, 'Eraser Beam', { hero: 0 });
    const h = await game({ hand: ['Homerun!'], gold: 20, heroes: [{ hp: 100, maxHp: 100 }, {}, {}] }, { hand: ['Fireball'], heroes: [{ abil: [['Destruction Magic', 'Destruction Magic']] }, {}, {}] }, { active: 1, phase: 3 });
    h.on(/Fireball/, 'hero-0-0', { kind: 'target' }); await h.play(1, 'Fireball', { hero: 0 });
    return [g, h].map(x => x.find(/^Homerun/).map(p => p.msg));
  },
  // Elixir of Immortality belebt eine über einen übernommenen Hero (The Master's Orders) beschworene Creature an ihrem Platz auf der Gegnerseite wieder, unter derselben Kontrolle
  elixirSeitenfremd: async () => {
    const g = await game({ hand: ["The Master's Orders", 'Bird', 'Elixir of Immortality'], heroes: [{ abil: [['Decay Magic']] }, {}, {}] }, { hand: ['Fireball'], heroes: [{ abil: [['Summoning Magic']] }, { abil: [['Destruction Magic', 'Destruction Magic']] }, {}] }, { phase: 3 });
    g.on(/Orders/, 'hero-1-0', { kind: 'target' }); await g.play(0, "The Master's Orders", { hero: 0 }); await g.play(0, 'Elixir of Immortality'); await g.end(); await g.end(); await g.phase(3);
    await g.play(0, 'Bird', { hero: 0, heroOwner: 1, charmedOwner: 1, slot: 1 }); await g.end(); await g.phase(3); g.on(/Fireball/, 'equip-1-0-1', { kind: 'target' }); await g.play(1, 'Fireball', { hero: 1 });
    const i = g.e.cardInstances.find(c => c.zone === 'support' && c.name === 'Bird'); return [g.sup(1)[0], g.e.physicalSide(i), g.e.kontrolleurVon(i), i.counters.currentHp];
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
