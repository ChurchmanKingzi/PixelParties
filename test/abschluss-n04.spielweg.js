'use strict';
// Hilfsprozess zu `abschluss-n04.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Vacarn löscht auch geopferte und zerstörte Skeletons: The Bonegrinder fragt dann nicht (vorher gab es über ihn zusätzlich eine Karte)
  vacarnBonegrinder: async () => {
    const r = [];
    for (const held of ['Vacarn, the Dark Goblin Necromancer', 'Zamorin, the Spice Rajah']) for (const art of ['Opfer', 'Zerstörung', 'Schaden']) {
      const g = await game({ area: 'The Bonegrinder', hand: [], heroes: [{ name: held, sup: ['Treasure Skeleton', 'Burning Skeleton'] }] }, { heroes: [{ sup: ['Skeleton Reaper'] }] }, art === 'Schaden' ? { active: 1 } : {});
      if (art === 'Opfer') await g.run(g.e.opfereKreatur(g.inst(0, 0, 0), { name: 'x', owner: 0, heroIdx: 0 }, {}));
      else if (art === 'Zerstörung') await g.run(g.e.actionDestroyCard({ name: 'x', owner: 1 }, g.inst(0, 0, 0)));
      else { g.on(/^Skeleton Reaper/, 'equip-0-0-0', { kind: 'target' }); g.on(/^Skeleton Reaper/, null, { kind: 'target' }); await g.creature(1, 0, 0); }
      await g.settle(); r.push([held.slice(0, 6), art, zahl(g, /Bonegrinder/), g.ps[0].discardPile, g.ps[0].deletedPile]);
    }
    return r;
  },
  // Guardian Beast Shu: Pawn of Kings [B] und [W] sind Kopien voneinander — die andere Fassung im Deck wird mitgezogen
  shuFassungen: async () => {
    const vier = ['Fireball', 'Icebolt', 'Quick Attack', 'Heat Wave'];
    const g = await game({ hand: [], discard: vier, deck: ['Pawn of Kings [B]', 'Fireball'], heroes: [{ sup: ['Guardian Beast Shu', 'Pawn of Kings [W]'] }] }, {});
    g.on(/Shu/, 'equip-0-0-1', { kind: 'target' }); g.on(/Shu/, { selectedIndices: [0, 1, 2, 3] }, { kind: 'cardGalleryMulti' }); g.on(/Shu/, { selectedIndices: [0] }, { kind: 'cardGalleryMulti' });
    return [await g.creature(0, 0, 0), g.ps[0].hand.filter(c => /Pawn/.test(c)), g.ps[0].deletedPile.length];
  },
  // Sculpture Guards: eine zweite Kopie wird im selben Schlag für das zweite Frozen-Ziel angeboten
  guardsZweiteKopie: async () => {
    const g = await game({ hand: ['Sculpture Guards', 'Sculpture Guards'], heroes: [{ sup: [BIRD] }] }, { hand: ['Fireball'], heroes: [{ abil: [DM] }] }, { active: 1, phase: 3 });
    await g.run(g.e.addHeroStatus(0, 0, 'frozen', { appliedBy: 0, duration: 1 })); await g.run(g.e.applyCreatureStatus(g.inst(0, 0, 0), 'frozen', { sourceOwner: 0, duration: 1, source: 'x' })); await g.settle();
    g.on(/Fireball/, ['hero-0-0', 'equip-0-0-0']); await g.play(1, 'Fireball', { hero: 0 });
    return [g.hp(0, 0), g.sup(0)[0][0], g.hp(0, 0, 0), g.ps[0].hand.filter(c => c === 'Sculpture Guards').length];
  },
  // Skeleton Bard: wirkt der wiederholte Skeleton Priest seinen Spell, trifft Booby Trap den Priest (den Anwender) und nicht den Bard
  bardPriest: async () => {
    const g = await game({ discard: ['Burning Finger'], heroes: [{ sup: ['Skeleton Bard', 'Skeleton Priest'] }] }, { heroes: [{ sur: 'Booby Trap', abil: [['Destruction Magic', 'Destruction Magic']] }] });
    await g.creature(0, 0, 0); return [g.sup(0)[0].slice(0, 2), g.hp(1, 0)];
  },
  // Skeleton Bard: eine negierte Aktivierung bzw. Zugabe verbraucht das gemeinsame „once per turn" aller Bards, eine abgebrochene nicht
  bardLimit: async () => {
    const r = [], frei = (g) => g.state[0].activatableCreatures.filter(c => /Bard/.test(c.cardName) && c.canActivate).length;
    for (const [extra, gegner] of [['Treasure Skeleton', 'Spearman'], ['Skeleton Archer', 'Winged Skeleton'], ['Skeleton Archer', null]]) {
      const g = await game({ heroes: [{ sup: ['Skeleton Bard', extra, 'Skeleton Bard'] }] }, { heroes: [{ sup: gegner ? [gegner] : [] }] });
      g.on(/Archer/, gegner ? 'equip-1-0-0' : null, { kind: 'target' }); await g.creature(0, 0, 0); r.push([extra, gegner, frei(g)]);
    }
    return r;
  },
  // Sleeping Beauty: auch ihr gemeinsames „once per turn" ist nach einer negierten Aktivierung verbraucht
  beautyLimit: async () => {
    const g = await game({ hand: [BIRD, BIRD], heroes: [{ name: 'Visionary Genius Heinz', sup: ['Sleeping Beauty', 'Sleeping Beauty'] }] }, { heroes: [{ sup: ['Spearman'] }] });
    for (const s of [0, 1]) Object.assign(g.inst(0, 0, s).counters, { _linkedHeroOwner: 0, _linkedHeroIdx: 0 });
    const frei = () => g.state[0].activatableCreatures.filter(c => /Beauty/.test(c.cardName) && c.canActivate).length;
    await g.heroFx(0, 0); const vor = frei(); await g.creature(0, 0, 0); return [vor, zahl(g, /Spearman/), frei()];
  },
  // Sculpture Theft: auch die einzige eingefrorene Creature wird gewählt — Winged Skeleton darf sie zurückrufen
  theftEinzelziel: async () => {
    const g = await game({ hand: ['Treasure Skeleton'], heroes: [{ abil: [DE, MA, SM], sup: ['Mischief Militia - SnowItAll', 'Winged Skeleton'] }] }, { hand: ['Sculpture Theft'], heroes: [{ abil: [DE, MA, SM] }] });
    await g.creature(0, 0, 0); return [zahl(g, /Winged Skeleton/), g.ps[0].hand.filter(c => c === 'Treasure Skeleton').length, g.ps[1].hand.filter(c => c === 'Treasure Skeleton').length];
  },
  // Chilly Wizard: zieht er mit Slippery Ice um (oder tauscht Teleport die Heroes), geht sein Frozen auf den Hero der neuen Zone über
  wizardUmzug: async () => {
    const g = await game({ area: 'Slippery Ice', heroes: [{ sup: ['Mischief Militia - Chilly Wizard'] }, {}] }, {}), frost = () => g.ps[0].heroes.map(h => !!h.statuses?.frozen);
    await g.run(g.e.applyCreatureStatus(g.inst(0, 0, 0), 'frozen', { sourceOwner: 1, duration: 2, source: 'x' })); await g.settle();
    const vor = frost(); await g.area(0, 0, 'Slippery Ice'); return [vor, g.sup(0).map(z => z.some(Boolean)), frost()];
  },
  // Loyal Bone Dog wird abgeworfen: The Bonegrinder darf ihn löschen und eine Karte ziehen lassen
  boneDogAbwurf: async () => {
    const g = await game({ area: 'The Bonegrinder', hand: ['Loyal Bone Dog'], heroes: [{ sup: ['Treasure Skeleton'] }] }, { heroes: [{ sup: ['Skeleton Reaper'] }] }, { active: 1 });
    g.on(/^Skeleton Reaper/, 'equip-0-0-0', { kind: 'target' }); g.on(/^Skeleton Reaper/, null, { kind: 'target' }); await g.creature(1, 0, 0);
    return [zahl(g, /Bonegrinder \| Loyal Bone Dog/), g.ps[0].discardPile, g.ps[0].deletedPile, g.sup(0)[0][0]];
  },
  // Skeleton Demon zählt jede aufgenommene Karte (Shu: eine aus dem Deck, eine aus der Ablage = 100) und nennt bei einer Rückgabe die Karte, die sie auslöst
  demonZaehlt: async () => {
    const r = [], vier = ['Fireball', 'Icebolt', 'Quick Attack', 'Heat Wave'];
    const g = await game({ discard: [...vier, ...vier, BIRD], deck: ['Fireball', BIRD], heroes: [{ sup: ['Guardian Beast Shu', '', BIRD] }] }, { heroes: [{ sup: ['Skeleton Demon'] }] });
    g.on(/Shu/, 'equip-0-0-2', { kind: 'target' }); g.on(/Shu/, (ep) => ({ selectedIndices: ep.cards.map((c, i) => [c, i]).filter(([c]) => c.name !== BIRD).map(([, i]) => i).slice(0, 8) }), { kind: 'cardGalleryMulti' }); g.on(/Shu/, { selectedIndices: [0, 1] }, { kind: 'cardGalleryMulti' });
    await g.creature(0, 0, 0); r.push(g.find(/Skeleton Demon/).map(p => p.msg), g.ps[0].hand.filter(c => c === BIRD).length);
    const w = await game({ heroes: [{ sup: ['Skeleton Archer', 'Skeleton Demon'] }] }, { heroes: [{ sup: ['Winged Skeleton'] }] });
    w.on(/Archer/, 'equip-1-0-0', { kind: 'target' }); await w.creature(0, 0, 0); r.push(w.find(/Skeleton Demon/).map(p => p.msg)); return r;
  },
  // Mischief Invasion: Chilly Wizard darf auch bei vollen eigenen Support Zones direkt in eine gegnerische, und zählt neben einer Creature für den letzten eigenen Platz
  invasionWizard: async () => {
    const r = [], voll = [BIRD, BIRD, BIRD], W = 'Mischief Militia - Chilly Wizard', abil = [DE, SM], frost = async (g, n) => { for (let i = 0; i < n; i++) await g.run(g.e.addHeroStatus(1, i, 'frozen', { appliedBy: 0, duration: 1 })); await g.settle(); };
    let g = await game({ hand: ['Mischief Invasion', W], heroes: [{ abil, sup: voll }, { sup: voll }, { sup: voll }] }, {}, { phase: 3 }); await frost(g, 1);
    g.on(/Invasion/, (ep) => ep.zones.find(z => z.owner === 1 && z.heroIdx === 2), { kind: 'zonePick' }); r.push(await g.play(0, 'Mischief Invasion', { hero: 0 }), g.sup(1)[2][0]);
    const w = g.inst(1, 2, 0); r.push(w && [w.controller, w.originalOwner], g.ps[0].hand.includes(W), g.inv);
    g = await game({ hand: ['Mischief Invasion', W, 'Mischief Militia - Heli Troopers'], heroes: [{ abil, sup: [BIRD, BIRD] }, { sup: voll }, { sup: voll }] }, {}, { phase: 3 }); await frost(g, 2);
    await g.play(0, 'Mischief Invasion', { hero: 0 }); r.push(g.find(/Invasion/)[0]?.ep?.maxSelect); return r;
  },
  // Guardian Beast Hu: eine Zahlung, nach der keine Aktion mehr möglich wäre, wird mit Hinweis neu gefragt, statt still zu verpuffen
  huZahlung: async () => {
    const vier = ['Fireball', 'Icebolt', 'Quick Attack', 'Heat Wave'];
    const g = await game({ rawDeck: [BIRD, BIRD], hand: ['Guardian Beast Tu'], discard: [BIRD, BIRD, BIRD], heroes: [{ sup: ['Guardian Beast Hu'] }] }, { discard: [...vier, ...vier] }, { start: false }); await g.run(g.e.startTurn()); g.ps[0].hand = ['Guardian Beast Tu']; await g.settle();
    g.on(/Hu/, (ep) => ({ selectedIndices: ep.cards.map((c, i) => [c, i]).filter(([c]) => c.name !== BIRD).map(([, i]) => i).slice(0, 5) }), { kind: 'cardGalleryMulti' }); g.on(/Hu/, { cancelled: true }, { kind: 'cardGalleryMulti' });
    await g.creature(0, 0, 0); return g.find(/Hu \|/).map(p => /choose again/.test(p.msg));
  },
  // Raise the Minions!: Skeleton King Skullmael („only control 1") wird höchstens einmal angeboten
  raiseSkullmael: async () => {
    const g = await game({ hand: ['Raise the Minions!'], discard: ['Skeleton King Skullmael', 'Skeleton King Skullmael', 'Burning Skeleton'], heroes: [{ abil: [SM] }] }, {}, { phase: 3 }), r = [];
    g.on(/Raise/, (ep) => { r.push(ep.cards.map(c => [c.name, c.count || 1]), ep.selectCount); return { selectedCards: ['Skeleton King Skullmael', 'Burning Skeleton'] }; }, { kind: 'cardGalleryMulti' });
    await g.play(0, 'Raise the Minions!', { hero: 0 }); return [...r, g.sup(0)[0], g.ps[0].discardPile];
  },
  // Colored Snow: ein Nein gilt für die ganze Karte, sie fragt nicht je eingefrorenem Ziel erneut
  coloredSnowNein: async () => {
    const g = await game({ hand: ['The White Army'], heroes: [{ abil: [DE, MA, SM], sup: [BIRD, BIRD, BIRD] }, { sup: [BIRD, BIRD, BIRD] }] }, { potions: ['Elixir of Strength'], heroes: [{ sup: ['Mischief Militia - Colored Snow'] }] });
    g.on(/Colored/, 'no', { always: true }); g.on(/White/, ['equip-0-0-0', 'equip-0-0-1', 'equip-0-0-2']); await g.play(0, 'The White Army', { hero: 0 }); return [zahl(g, /Colored Snow/), g.ps[1].potionDeck?.length];
  },
  // Die Surprise-Frage nennt die Creature als Anwender, wenn sie den Spell selbst wirkt (Skeleton Priest)
  surpriseAnwender: async () => {
    const g = await game({ discard: ['Burning Finger'], heroes: [{ sup: ['', 'Skeleton Priest'] }] }, { heroes: [{ sur: 'Booby Trap', abil: [['Destruction Magic', 'Destruction Magic']] }] });
    await g.creature(0, 0, 1); return g.find(/Booby/).map(p => (p.msg || '').split(' is targeting')[0]);
  },
  // Thaw Blader taut eine Creature nicht auf, wenn Sculpture Guards seinen Schaden negiert
  bladerGuards: async () => {
    const r = [];
    for (const hand of [['Sculpture Guards'], []]) { const g = await game({ hand, heroes: [{ sup: [BIRD] }] }, { heroes: [{ sup: ['Mischief Militia - Thaw Blader'] }] }, { active: 1 });
      await g.run(g.e.applyCreatureStatus(g.inst(0, 0, 0), 'frozen', { sourceOwner: 0, duration: 1, source: 'x' })); await g.settle();
      g.on(/Thaw/, 'equip-0-0-0'); await g.creature(1, 0, 0); r.push([g.hp(0, 0, 0), !!g.inst(0, 0, 0)?.counters.frozen]); }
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
