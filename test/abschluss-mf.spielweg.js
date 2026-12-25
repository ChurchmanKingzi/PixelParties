'use strict';
// Hilfsprozess zu `abschluss-mf.test.js` (kein eigener Test): Funde der Abschlussprüfung,  „Trials and Tribulations" in echten Partien. Eine Zeile `ERGEBNIS {…}`; eigener Prozess, weil der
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
  // Reality Crack bringt Board of Kings: kein Opfer, und Reality Crack geht in die Ablage (es kam auf die Hand zurück); auch Temple of Sacrifice verlangt dann nichts
  crackBrett: async () => {
    const r = [], P = 'Pawn of Kings [B]';
    for (const [area, sup] of [['Board of Kings', BIRD], ['Board of Kings', P], ['Temple of Sacrifice', BIRD]]) { const g = await game({ hand: ['Reality Crack'], deck: [area], heroes: [{ abil: [MA], sup: [sup] }] }, {}, { phase: 2 });
      await g.play(0, 'Reality Crack', { hero: 0 }); r.push([g.gs.areaZones[0], g.ps[0].hand.includes('Reality Crack'), g.ps[0].discardPile.includes('Reality Crack'), g.sup(0)[0][0], zahl(g, /acrifice/)]); }
    return r;
  },
  // Hat die Ancient Guardian Statue den Spell freigestellt, kostet seine eigene Zusatzaktions-Klausel nichts: Quest of the Chosen One lässt die Abilities liegen, Gate to the Armory beendet den Zug nicht, Board of Kings verlangt kein Opfer
  vonAussenFrei: async () => {
    const r = [], S = 'Ancient Guardian Statue';
    for (const k of ['Quest of the Chosen One', 'Gate to the Armory', 'Board of Kings']) { const g = await game({ hand: [k], deck: ['Beer'], heroes: [{ abil: [MA, SU, SM], sup: ['Pawn of Kings [B]', S] }] }, {}, { phase: 2 });
      const st = g.inst(0, 0, 1), i = g.ps[0].hand.indexOf(k), stufe = g.e.aktuelleStufe(g.e._getCardDB()[k], 0, { handIdx: i }); Object.assign(g.ps[0], { _handStatueLink: { [i]: st.id }, _handZusatzaktion: { [i]: { source: S, instId: st.id } }, _handLevelOffsets: { [i]: -stufe } }); await g.settle();
      const a = await g.play(0, k, { hero: 0 }); r.push([k, a, g.gs.turn, g.ps[0].abilityZones[0].flat().length, g.sup(0)[0][0], g.prompts.map(p => p.title)]); }
    return r;
  },
  // The Sixth Circle of Hell übernimmt keinen Hero, solange der Gegner Boris hat; ohne Boris schon
  sechsterKreis: async () => {
    const r = [];
    for (const n of ['Boris, the Guardian of Blackport', NIC]) { const g = await game({ area: 'The Sixth Circle of Hell', heroes: [{ sup: ['Hammer Skeleton'] }] }, { heroes: [{ name: n }] }, { phase: 2 }); await g.creature(0, 0, 0); r.push([g.gs.areaZones[0].length, g.ps[1].heroes.some(h => h.charmedBy === 0), zahl(g, /Sixth Circle/)]); }
    return r;
  },
  // Board of Kings: die Deckung ist nicht rekursiv (Pawn–Knight–Rook: nur der Pawn ist wählbar), und ein Pollution Token deckt niemanden
  deckung: async () => {
    const r = [], K = (n) => n + ' of Kings [B]';
    for (const sup of [[K('Pawn'), K('Knight'), K('Rook')], [K('Knight'), K('Rook')], ['Pollution Token', 'Coreling'], [BIRD, 'Coreling']]) { const g = await game({ heroes: [{ sup: ['Skeleton Archer'] }] }, { area: 'Board of Kings', heroes: [{ sup }] }, { phase: 2 });
      let z = null; g.on(/Skeleton Archer/, (pt) => { z = pt.validTargets.filter(t => !t.ineligible && t.owner === 1 && t.type !== 'hero').map(t => t.cardName); return null; }, { kind: 'target' }); await g.creature(0, 0, 0); r.push(z); }
    return r;
  },
  // Pollution Tokens und Puppets zählen nicht als Creature: Polymorph ist damit keine Zusatzaktion, Anti Intruder System findet kein Ziel
  tokenKeineCreature: async () => {
    const r = [];
    for (const s of ['Pollution Token', BIRD]) { const g = await game({ hand: ['Polymorph'], heroes: [{ abil: [MA, DE, SU] }] }, { heroes: [{ sup: [s] }] }, { phase: 2 }); r.push([s, await g.play(0, 'Polymorph', { hero: 0 })]); }
    return r;
  },
  // Mit Skulltop Castle geholte Karten sind keine Mischkosten (The Cosmic Depths grau, Cosmic Manipulation und Staff of the Teleporter bieten sie nicht an)
  skulltopMischen: async () => {
    const r = [], marke = (g, i) => { g.ps[0]._skulltopHand = { [i]: true }; };
    let g = await game({ hand: ['Heal'], area: 'The Cosmic Depths', deck: [BIRD, 'Coreling'], heroes: [{ abil: [SM] }] }, {}, { phase: 2 }); g.ps[0].hand = ['Heal']; marke(g, 0); r.push(await g.area(0, 0, 'The Cosmic Depths'), g.sup(0)[0]);
    g = await game({ hand: ['Staff of the Teleporter', 'Heal', BIRD] }, {}, { phase: 2, mut: (g) => marke(g, 1) }); let idx; g.on(/Staff of the/, (ep) => { idx = ep.eligibleIndices; return { cancelled: true }; }); await g.play(0, 'Staff of the Teleporter'); r.push(idx);
    return r;
  },
  // The Cosmic Depths: auch eine Creature auf der Hand macht die Area benutzbar — zurückgemischt ist sie suchbar
  tiefenHand: async () => {
    const g = await game({ hand: ['Skeleton Archer'], area: 'The Cosmic Depths', deck: ['Quick Attack'], heroes: [{ abil: [SM] }] }, {}, { phase: 2 }); return [await g.area(0, 0, 'The Cosmic Depths'), g.sup(0)[0][0], g.ps[0].hand.length];
  },
  // Ritual Chamber: Stufe 3 holt auch Ifrit, Brachion und Artifact Creatures; unter einer Ablage-Sperre (Knight of Kings [B]) stehen 3 und 5 nicht zur Wahl
  ritual: async () => {
    const r = [], lauf = async (discard, P, n) => { const g = await game({ area: 'Ritual Chamber', discard }, P, { phase: 2, mut: (g) => { g.e.cardInstances.find(c => c.name === 'Ritual Chamber').counters.sacrifice = n; } });
      let o; g.on(/Ritual/, (ep) => { o = ep.options.map(x => x.id).join(''); return { cancelled: true }; }, { kind: 'optionPicker' }); await g.area(0, 0, 'Ritual Chamber'); return o; };
    for (const n of ['Ifrit', 'Gigantisaur Brachion', 'Robird', BIRD]) r.push(await lauf([n], {}, 5));
    r.push(await lauf([BIRD], { area: 'Board of Kings', heroes: [{ sup: ['Knight of Kings [B]', 'Rook of Kings [B]'] }] }, 5)); return r;
  },
  // Ziehsperre oder leeres Deck: The Bonegrinder, Chaorc Corpse Cannibal und Pillar of Light fragen nicht nach einem Zug, der nicht stattfindet
  keinZug: async () => {
    const r = [];
    for (const m of ['', 'sperre', 'leer']) { const mut = (g) => { if (m === 'sperre') g.ps[0].drawLocked = true; if (m === 'leer') g.ps[0].mainDeck.length = 0; };
      let g = await game({ area: 'The Bonegrinder', gold: 30, hand: ['MOE Bomb'], heroes: [{ sup: ['Skeleton Archer'] }] }, {}, { phase: 2 }); mut(g); await g.play(0, 'MOE Bomb'); r.push(zahl(g, /Bonegrinder/));
      g = await game({ hand: ['Pillar of Light'], heroes: [{ abil: [MA, SU, DE] }] }, { deck: [BIRD] }, { phase: 2 }); mut(g); g.on(/Pillar/, BIRD, { kind: 'cardNamePicker' }); await g.play(0, 'Pillar of Light', { hero: 0 }); r.push(zahl(g, /Draw a card/)); }
    return r;
  },
  // Barrel Home: der Spieler am Zug legt zuerst ab
  fassFolge: async () => {
    const r = [], V = { heroes: [{ abil: [DE, MA, SU], sup: [BIRD, BIRD, BIRD] }] };
    for (const pi of [0, 1]) { const g = await game(pi ? V : { hand: ['Barrel Home'], ...V }, pi ? { hand: ['Barrel Home'], ...V } : V, { phase: 3, active: pi }); await g.play(pi, 'Barrel Home', { hero: 0 }); r.push(g.prompts.map(p => p.pi)); }
    return r;
  },
  // Kents Kredit gilt auch für War Council Gathering Place, den Preis von Pyramid of Schemers und Tool Freezer
  kredit: async () => {
    const r = [], KENT = 'Kent, the Indebted Apprentice', C = 'Cykyran War Counselor', PY = 'Pyramid of Schemers';
    let g = await game({ hand: [C], gold: 1, area: 'War Council Gathering Place', heroes: [{ name: KENT, abil: [SM] }] }, {}, { phase: 3 }); await g.play(0, C, { hero: 0 }); r.push(zahl(g, /War Council/));
    g = await game({ hand: [PY], gold: 5, heroes: [{ name: KENT, abil: [MA, SM, DE] }] }, {}, { phase: 3 }); g.ps[0].gold = 5; g.on(/Pyramid/, (ep) => { r.push(ep.sliderMax); return { optionId: '0' }; }); await g.play(0, PY, { hero: 0 });
    g = await game({ hand: ['Staff of the Teleporter'], gold: 20 }, { hand: ['Tool Freezer'], gold: 0, heroes: [{ name: KENT }] }, { phase: 2 }); await g.play(0, 'Staff of the Teleporter'); r.push(zahl(g, /Tool Freezer/)); return r;
  },
  // Gigalopolis lässt sich nicht entfernen: Mountain Boars, Excavator Bucket, Spirit of the Barbarian Sword und Feral haben mit ihr allein keine Area als Preis oder Ziel
  gigalopolis: async () => {
    const r = [];
    for (const area of ['Gigalopolis, the Mega-City', 'Slippery Ice']) { const P = { area };
      let g = await game({ hand: ['Mountain Boars'], heroes: [{ abil: [SM] }] }, P, { phase: 2 }); r.push(await g.play(0, 'Mountain Boars', { hero: 0 }));
      g = await game({ heroes: [{ sup: ['Excavator Bucket'] }] }, P, { phase: 2 }); r.push(!!await g.equip(0, 0, 0), g.gs.areaZones[1].length);
      g = await game({ heroes: [{ name: 'Feral, the Fortress Breaker' }] }, P, { phase: 2 }); r.push(!!await g.heroFx(0, 0), g.gs.areaZones[1].length); }
    return r;
  },
  // Sperre der Gegnerhand (Slow, Spreading Rumor): der Hand-Teil jedes Effekts entfällt — Skeleton Skull Bat, Magic Amber und I Found You! sind grau, Trap Sabotage, Thieving Strike, Draw und Champion lassen die Hand in Ruhe
  handsperre: async () => {
    const r = [], B = { hand: [BIRD, 'Heal', 'Booby Trap'], heroes: [{ sur: 'Booby Trap' }] }, zu = (g) => { g.ps[0].oppHandLocked = true; g.ps[0]._oppHandInteractionLockedTurn = g.gs.turn; };
    for (const an of [0, 1]) {
      const lauf = async (a, o, fn) => { const g = await game(a, B, { phase: 3, ...o }); if (an) zu(g); await fn(g); return g.ps[1].hand.length; };
      r.push(await lauf({ heroes: [{ sup: ['Skeleton Skull Bat'] }] }, { phase: 2 }, g => g.creature(0, 0, 0)), await lauf({ hand: ['Magic Amber'] }, { phase: 2 }, g => g.play(0, 'Magic Amber')));
      for (const k of ['I Found You!', 'Trap Sabotage', 'Thieving Strike', 'Strong Ox Headbutt', 'Transdimensional Stab', 'Trial of Annoyance']) r.push(await lauf({ hand: [k], heroes: [{ atk: 60, abil: [KF, DE, MA] }] }, k === 'Thieving Strike' ? { mut: (g) => { g.ps[0].abilityZones[0][2] = ['Thieving']; } } : {}, g => g.play(0, k, { hero: 0 })));
      const g = await game({ hand: ['Draw'], heroes: [{ abil: [DE] }] }, B, { phase: 3 }); if (an) zu(g); await g.play(0, 'Draw', { hero: 0 }); r.push(g.ps[1].hand.slice(0, 3).join());
    }
    return r;
  },
  // Cleansing of the Land: die geholte Area wird wirklich gespielt — der Gegner darf reagieren, Wisdom und Smuggler's Pier (5 Gold) werden bezahlt, sie zählt als Spell
  cleansing: async () => {
    const r = [], C = 'Cleansing of the Land', lauf = async (area, a, b = {}, o = {}) => { const g = await game({ hand: [C, ...(a.hand || [])], deck: [area], heroes: [{ abil: a.abil || [MA] }] }, { area: 'Slippery Ice', ...b }, { phase: 2, mut: (g) => { if (o.gold != null) g.ps[0].gold = o.gold; } }); if (o.on) o.on(g); await g.play(0, C, { hero: 0 }); return g; };
    let g = await lauf('Wowhalla, the Hall of the Cool', { hand: [BIRD, BIRD, BIRD], abil: [['Magic Arts'], x3('Wisdom')] }); r.push(g.gs.areaZones[0], g.ps[0].hand.length, g.ps[0].spellsPlayedThisTurn);
    g = await lauf('Barrel Home', { abil: [MA, DE] }, { hand: ['Silence'], heroes: [{ abil: [DE] }] }, { on: (g) => g.on(/Cleansing of the Land was/, 'no', { p: 1 }) }); r.push(g.gs.areaZones[0], g.ps[0].discardPile.includes('Barrel Home'));
    for (const gold of [12, 0]) { g = await lauf("Smuggler's Pier", {}, {}, { gold }); r.push(g.ps[0].gold, g.gs.areaZones[0], g.ps[0].hand.filter(n => n === "Smuggler's Pier").length); }
    return r;
  },
  // Gate to the Armory: dieselbe Karte in Deck und Ablage steht zweimal zur Wahl; aus der Ablage geholt meldet sich Bamboo Shield (ebenso bei Chaorc Friendly Fireballer der Bamboo Staff)
  ruestkammer: async () => {
    const r = []; let g = await game({ hand: ['Gate to the Armory'], deck: ['Bamboo Shield'], discard: ['Bamboo Shield'], heroes: [{ abil: [MA] }] }, {}, { phase: 3 });
    g.on(/Gate.*Choose an Artifact/, (ep) => { r.push(ep.cards.map(c => c.source)); return { cardName: 'Bamboo Shield', source: 'discard' }; }); g.on(/Gate.*Play Gate/, 'no'); await g.play(0, 'Gate to the Armory', { hero: 0 });
    r.push(g.ps[0].discardPile.includes('Bamboo Shield'), g.ps[0].mainDeck.includes('Bamboo Shield'), zahl(g, /returned to your hand/)); return r;
  },
  // Staff of Illusions und Divine Gift of the Deepsea: liegt die Creature in Deck und Hand, steht jede Quelle zur Wahl
  zweiQuellen: async () => {
    const r = []; let g = await game({ hand: ['Staff of Illusions', BIRD], deck: [BIRD], gold: 60 }, {}, { phase: 2 });
    g.on(/Staff of Illusions \| Choose a level/, (ep) => { r.push(ep.cards.map(c => c.name + '/' + c.source)); return { cardName: BIRD, source: 'hand' }; }); await g.play(0, 'Staff of Illusions'); r.push(g.ps[0].hand.includes(BIRD), g.ps[0].mainDeck.includes(BIRD), g.sup(0)[0][0]);
    g = await game({ hand: ['Divine Gift of the Deepsea', BIRD], deck: [BIRD], heroes: [{ abil: [SM], sup: ['Coreling'] }] }, {}, { phase: 3 }); g.on(/Deepsea.*deck or hand/, (ep) => { r.push(ep.cards.map(c => c.name + '/' + c.source)); return { cardName: BIRD, source: 'hand' }; }); await g.play(0, 'Divine Gift of the Deepsea', { hero: 0 }); r.push(g.ps[0].hand.includes(BIRD), g.sup(0)[0][0]); return r;
  },
  // Cool Rescue: die vom Coolness Stack genommene Karte gilt als auf die Hand hinzugefügt (Skeleton Demon des Gegners antwortet)
  coolRescue: async () => {
    const r = []; for (const sup of [[], ['Skeleton Demon']]) { const g = await mitStapel([BIRD], { hand: ['Cool Rescue'], heroes: [{ abil: [MA, SU, DE] }] }, { heroes: [{ sup }] }, { phase: 3 }); await g.play(0, 'Cool Rescue', { hero: 0 }); r.push([g.ps[0].hand.includes(BIRD), zahl(g, /Skeleton Demon/)]); } return r;
  },
  // Erste Runde: beim geschützten Gegner wird nichts platziert, gelöscht oder weggemischt (Doom Prophecy, Arrival from the Cosmic Depths, Divine Gift of Forgetting, Rain of Death, Detection)
  ersteRunde: async () => {
    const r = [], CD = ['Doom Clock', 'Gatherer from the Cosmic Depths', 'Analyzer from the Cosmic Depths'];
    for (const k of ['Doom Prophecy', 'Arrival from the Cosmic Depths', 'Divine Gift of Forgetting', 'Rain of Death', 'Detection']) { const g = await game({ hand: [k], deck: CD, heroes: [{ abil: k === 'Rain of Death' ? [DE, DM, SU] : [DE, SM, MA] }] }, { heroes: [{ abil: [['Thieving']], sur: 'Booby Trap' }] }, { phase: 3, mut: (g) => { g.gs.firstTurnProtectedPlayer = 1; } });
      g.on(/Into which/, { optionId: 'opp' }); const v = JSON.stringify([g.sup(1), g.ps[1].abilityZones, g.ps[1].surpriseZones, g.gs.areaZones[1]]); const a = await g.play(0, k, { hero: 0 }); r.push([k, a, JSON.stringify([g.sup(1), g.ps[1].abilityZones, g.ps[1].surpriseZones, g.gs.areaZones[1]]) === v]); }
    return r;
  },
  // Je Wirker geprüft: Reunion (Support-Magic-Stufe reicht), Search for the Leader, Trial of Coolness und Inheritance Ceremony (nicht der Nutzer selbst) leuchten nur beim passenden Hero
  jeWirker: async () => {
    const r = [], S1 = ['Support Magic'], leuchtet = (g) => (g.state[0].heroPlayableCards?.own || {}), an = (g, k) => [0, 1, 2].filter(i => (leuchtet(g)[i] || []).includes(k)), tot = { hp: 0, maxHp: 400 }, voll = [KF, x3('Trapping'), x3('Thieving')];
    let g = await game({ hand: ['Reunion'], discard: ['Haressassin'], heroes: [{ abil: [S1] }, { abil: [SU] }] }, {}, { phase: 3 }); await g.settle(); r.push(an(g, 'Reunion'), await g.play(0, 'Reunion', { hero: 0 }));
    g = await game({ hand: ['Search for the Leader', 'Leadership'], heroes: [{ abil: [MA] }, { abil: voll }, { abil: voll }] }, { heroes: [{ abil: voll }, { abil: voll }, { abil: voll }] }, { phase: 2 }); await g.settle(); r.push(an(g, 'Search for the Leader'));
    g = await game({ hand: ['Trial of Coolness'], heroes: [{ abil: [MA, SU, DE] }, tot, tot] }, {}, { phase: 3 }); await g.settle(); r.push(an(g, 'Trial of Coolness'));
    g = await game({ hand: ['Inheritance Ceremony'], heroes: [{ hp: 1, maxHp: 400, abil: [MA, SU, DE] }, { hp: 300, maxHp: 400, abil: [MA, SU, DE] }, tot] }, {}, { phase: 3 }); await g.settle(); r.push(an(g, 'Inheritance Ceremony'));
    return r;
  },
  // Ohne Frozen Ziel, ohne andere Handkarte bzw. nur gegen Starting Abilities: Ice Sculpture Garden, Tanuki Escape und Divine Gift of Forgetting sind nicht spielbar
  nutzlos: async () => {
    const r = [], TA = 'Tanuki Escape', T = ['Rebelliokai Timid Tanuki', 'Rebelliokai Courtly Kirin'];
    for (const st of [null, { frozen: { duration: 2 } }]) { const g = await game({ hand: ['Ice Sculpture Garden'], heroes: [{ abil: [DE, MA, SU] }] }, { heroes: [{ st }] }, { phase: 3 }); r.push(await g.play(0, 'Ice Sculpture Garden', { hero: 0 })); }
    for (const hand of [[TA], [TA, BIRD]]) { const g = await game({ hand, discard: T, heroes: [{ abil: [MA, SU, DE] }] }, {}, { phase: 3 }); g.ps[0].hand = [...hand]; r.push(await g.play(0, TA, { hero: 0 })); }
    for (const abil of [null, [['Thieving']]]) { const g = await game({ hand: ['Divine Gift of Forgetting'], heroes: [{ abil: [DE, MA, SU] }] }, abil ? { heroes: [{ abil }] } : {}, { phase: 3 }); r.push(await g.play(0, 'Divine Gift of Forgetting', { hero: 0 })); }
    return r;
  },
  // Senkt Divine Gift of Magic genau eine Handkopie, nehmen Victory Phoenix Cannon (Folgezauber) und Reality Crack diese Kopie, nicht die erste
  gesenkteKopie: async () => {
    const r = [], V = 'Victory Phoenix Cannon', senke = (i, n) => (g) => { g.ps[0]._handLevelOffsets = { [i]: n }; };
    let g = await game({ hand: [V, V, V], heroes: [{ hp: 900, maxHp: 900, abil: [DM] }] }, {}, { phase: 3, mut: senke(2, -3) }); await g.play(0, V, { hero: 0, handIndex: 0 }); r.push(g.ps[0].hand.length, g.ps[0]._handLevelOffsets || {});
    g = await game({ hand: ['Reality Crack', WOW, WOW], heroes: [{ abil: [['Magic Arts']] }] }, {}, { phase: 2, mut: senke(2, -3) }); await g.play(0, 'Reality Crack', { hero: 0 }); r.push(g.sup(0).flat().filter(x => x === 'Pollution Token').length, g.ps[0]._handLevelOffsets || {}); return r;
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
