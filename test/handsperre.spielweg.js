'use strict';
// Hilfsprozess zu `handsperre.test.js` (kein eigener Test): Hand-Spielsperre (Knight of Kings [W], You are the Chosen One!!!) gegen Karteneffekte (Spielgestalter 24.12.2026: verbietet JEDEN Einsatz aus der Hand, auch „place"). Eine Zeile `ERGEBNIS {…}`;
// eigener Prozess, weil der geladene Server Zeitgeber offen hält.
const { game, out, errs } = require('./partie.spielweg.js');
const IFRIT = ['Ifrit'];
const x3 = (s) => [s, s, s], BIRD = 'Bird', KW = 'Knight of Kings [W]', KB = 'Knight of Kings [B]', QB = 'Queen of Kings [B]', BOARD = 'Board of Kings';
const SM = { abil: [x3('Summoning Magic')] }, MA = { abil: [x3('Magic Arts')] };
const sup = (g, p = 0) => g.sup(p).flat().filter(Boolean);
const zu = (g, allow = 'of-kings') => { g.ps[0]._handPlayLock = { turn: g.gs.turn, allow }; };
/** Dieselbe Partie ohne und mit Sperre: [Hand, eigene Support Zones]; `extra(g)` hängt einen Wert an. */
const beide = async (cfg, akt, { opp = {}, phase = 2, extra } = {}) => {
  const r = [];
  for (const s of [false, true]) { const g = await game(cfg(), typeof opp === 'function' ? opp() : opp, { phase }); if (s) zu(g); await akt(g); await g.settle(); r.push([g.ps[0].hand.slice().sort(), sup(g), ...(extra ? [extra(g)] : [])]); }
  return r;
};

const SZENEN = {
  // Effekte, die eine Creature aus der Hand beschwören oder platzieren
  kreaturen: async () => {
    const r = {};
    for (const k of ['Psychic Scout', 'Drill Sergeant', 'Mischief Militia - SnowItAll']) r[k] = await beide(() => ({ hand: [BIRD, 'Heal'], heroes: [{ sup: [k], ...SM }] }), (g) => g.creature(0, 0, 0));
    r.Damus = await beide(() => ({ hand: IFRIT, heroes: [{ name: 'Damus, the Prophet of Apocalypse' }] }), (g) => g.heroFx(0, 0));
    r['Creepy Villager'] = await beide(() => ({ hand: ['Dark Deepsea God'], heroes: [{ sup: ['Creepy Villager'], ...SM }] }), (g) => g.creature(0, 0, 0));
    return r;
  },
  // „hand or deck": nur noch das Deck
  handOderDeck: async () => {
    const r = [];
    for (const s of [false, true]) { const g = await game({ hand: ['Staff of Illusions', BIRD], deck: ['Cute Bird'], gold: 50, heroes: [SM] }, {}, { phase: 2 }); if (s) { zu(g); g.e._handSperreAktiv = ((o) => function (ps, n) { return n !== 'Staff of Illusions' && o.call(this, ps, n); })(g.e._handSperreAktiv); }
      let wahl = null; g.on(/Staff/, (p) => { wahl = p.cards.map(c => c.name).filter(n => [BIRD, 'Cute Bird'].includes(n)); return { cancelled: true }; }, { kind: 'cardGallery' }); await g.play(0, 'Staff of Illusions'); r.push(wahl); }
    return r;
  },
  // Zauber, Attachments, Fähigkeiten und Ausrüstung aus der Hand per Effekt
  zauber: async () => {
    const r = {};
    r["Demon's Gate"] = await beide(() => ({ hand: ['Fireball'], heroes: [{ sup: ["Demon's Gate"] }] }), (g) => g.creature(0, 0, 0), { extra: (g) => g.hp(1, 0) });
    r['Skeleton Wizard'] = await beide(() => ({ hand: ['Create Illusion', 'Disarm', 'Betrayal', 'Brainstorming'], deck: ['Bird'], heroes: [{ sup: ['Skeleton Wizard'] }] }), (g) => g.creature(0, 0, 0), { extra: (g) => g.prompts.map(p => p.kind) });
    r.Training = await beide(() => ({ hand: ['Fighting', 'Magic Arts'], heroes: [{ abil: [['Training']] }] }), (g) => g.freeAbility(0, 0, 0), { extra: (g) => g.prompts.filter(p => p.kind === 'abilityAttach').map(p => p.ep.eligibleCards) });
    return r;
  },
  // Guss mit einem verzauberten Helden des Gegners (Love Shot liest dieselbe Liste)
  verzaubert: async () => {
    const r = [];
    for (const s of [false, true]) { const g = await game({ hand: ['Fireball'] }, { heroes: [{ abil: [x3('Destruction Magic')] }] }, { phase: 3 }); const h = g.ps[1].heroes[0]; h.statuses = h.statuses || {}; h.statuses.charmed = { appliedBy: 0 }; h.charmedBy = 0; h.charmedFromOwner = 1; h.controlledBy = 0; if (s) zu(g); r.push(g.e.getHeroPlayableCards(0, { charmedIgnoresActionCost: true }).charmed[0] || []); }
    return r;
  },
  // Kein Einsatz: abwerfen, löschen und zurückmischen bleibt erlaubt; aus dem Deck Gespieltes auch
  erlaubt: async () => {
    const r = {};
    r.Abwurf = await beide(() => ({ hand: ['Heal'] }), (g) => g.run(g.e.actionPromptForceDiscard(0, 1, { title: 'Test', source: 'Test', selfInflicted: true })), { extra: (g) => g.ps[0].discardPile.length });
    r.Dante = await beide(() => ({ hand: ['Fireball', 'Heal'], heroes: [{ name: 'Dante, the Wanderer of Hell' }] }), (g) => g.heroFx(0, 0), { extra: (g) => g.ps[0].deletedPile.length > 0 });
    return r;
  },
  // mit Board of Kings darf ein Effekt weiter „of Kings"-Karten aus der Hand bringen, andere nicht
  ofKings: async () => {
    const g = await game({ area: BOARD, hand: [BIRD, 'Pawn of Kings [W]', 'Pawn of Kings [B]'], heroes: [SM] }, {}, { phase: 3 }); zu(g, 'of-kings');
    return ['Pawn of Kings [W]', 'Pawn of Kings [B]', BIRD].map(n => [n, g.e.handEinsatzGesperrt(0, n), g.e.handUndVorratListe(0).includes(n)]);
  },
  // Queen of Kings [B] nimmt den Namen „Knight of Kings" erst auf dem Board an: beschworen wurde eine Queen
  queenZaehltNicht: async () => {
    const r = {};
    for (const k of [QB, KB]) { const g = await game({ hand: [k], heroes: [SM, SM] }, { heroes: [{ sup: ['Rook of Kings [B]'] }] }, { phase: 3 }); g.on(/Knight/, 'normal', { kind: 'optionPicker' }); await g.play(0, k); r[k] = [sup(g), Object.keys(g.gs.hoptUsed || {}).includes('ofkings-summoned:Knight of Kings:0')]; }
    return r;
  },
};
(async () => {
  const nur = process.argv.slice(2); const E = {};
  for (const [k, f] of Object.entries(SZENEN)) {
    if (nur.length && !nur.includes(k)) continue;
    errs.length = 0;
    try { E[k] = await f(); if (errs.length) E[k] = { fehler: errs.slice(0, 2).join(' | ').slice(0, 600), wert: E[k] }; } catch (err) { E[k] = { fehler: String(err && err.stack).slice(0, 600) }; }
    out(k, JSON.stringify(E[k]));
  }
  out('ERGEBNIS ' + JSON.stringify(E)); process.exit(0);
})();
