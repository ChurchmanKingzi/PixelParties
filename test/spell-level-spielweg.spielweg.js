'use strict';
// Hilfsprozess zu `spell-level-spielweg.test.js` (kein eigener Test): spielt Spells über die echten Handler aus server.js (`skillTestHandlers.doPlaySpell`,
// Simulationsmodus ohne Serverstart) — mit echtem Zielfenster, echten Reaktions-/Surprise-Fenstern und echter Auflösung — und gibt den Stand als eine Zeile
// `ERGEBNIS {…}` aus. Eigener Prozess, weil der geladene Server Zeitgeber offen hält.
// Stufen-Regel (Spielgestalter 16.12.2026): Castle of the Light Brigade senkt Support Magic überall, Ethan nur in der Hand. Geprüft wird, was die Reaktionen
// (Glass Wall, Test Flight, Accidental Dodge, Future Tech Escape Device, Anti Magic Shield) und die Spieler-Effekte im echten Ablauf wirklich sehen.
const path = require('path');
process.env.PP_ST_SIM = '1';
if (!process.env.NODE_ENV) process.env.NODE_ENV = 'production';
const log = console.log;
console.log = () => {};
console.warn = () => {};
const H = require(path.join(__dirname, '..', 'server.js')).skillTestHandlers;
const { GameEngine } = require(path.join(__dirname, '..', 'cards', 'effects', '_engine.js'));
const CASTLE = 'Castle of the Light Brigade';
const ETHAN = 'Ethan, the Prodigy';

/**
 * Spieler 0 wirkt (Hand `handA`, Fähigkeiten `abilA`), Spieler 1 reagiert (Hand `handB`, Surprise `surpriseB` auf Held 0, Fähigkeiten `abilB`).
 * `fragen` sammelt jede Frage der Engine; `antwort(pi, cfg)` entscheidet (Standard: Reaktionsfenster und Glass-Wall-Fragen mit Ja).
 */
/** `maxHp: 500` = verletzte Heroes (400/500): Heilungen brauchen ein legales Ziel (Entscheidung 178). */
function neu({ maxHp = 400, db = null, heldA = null, heldenB = null, handA = [], handB = [], abilA = {}, abilB = {}, surpriseB = null, discardB = [], deckA = ['Quick Attack', 'Quick Attack'], hpB = 400, phase = 3, antwort = null } = {}) {
  const leer = () => [[], [], []];
  const held = (name, hp = 400) => ({ name, hp, maxHp, atk: 50, baseAtk: 50, statuses: {}, buffs: {} });
  const faehig = (a) => [0, 1, 2].map(h => [a[h] || [], [], []]);
  const spieler = (username, hand, ab, deck, discard, hp) => ({
    username, socketId: null, hand: [...hand], heroes: [held(username + ' Held 1', hp), held(username + ' Held 2', hp), held(username + ' Held 3', hp)], heroesActedThisTurn: [],
    abilityZones: faehig(ab), supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [...deck], discardPile: [...discard], deletedPile: [], potionDeck: [], gold: 10,
  });
  const gs = { turn: 3, activePlayer: 0, currentPhase: phase, log: [], hoptUsed: {}, areaZones: [[], []],
    players: [spieler('A', handA, abilA, deckA, [], 400), spieler('B', handB, abilB, ['Quick Attack', 'Quick Attack'], discardB, hpB)] };
  const room = { id: 'sl', players: [{ username: 'A', socketId: null }, { username: 'B', socketId: null }], spectators: [], gameState: gs, status: 'playing', type: 'unranked' };
  const io = { to: () => ({ emit() {} }), emit() {} };
  const e = new GameEngine(room, io, () => {});
  e.io = io; e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = () => {};
  e.isPuzzle = true; e._cpuPlayerIdx = -1;
  room.engine = e;
  // Kartendaten NUR dieser Engine ändern (jede Engine liest ihre eigene Kopie von data/cards.json): eine Schwelle muss mit einem echten, einfachen Spell gekreuzt werden, den es so nicht gibt.
  if (db) for (const [n, felder] of Object.entries(db)) Object.assign(e._getCardDB()[n], felder);
  e._aktionsfolgeNeu();
  if (heldenB) heldenB.forEach((n, i) => { gs.players[1].heroes[i].name = n; e._trackCard(n, 1, 'hero', i).zone = 'hero'; });
  if (heldA) { gs.players[0].heroes[0].name = heldA; e._trackCard(heldA, 0, 'hero', 0).zone = 'hero'; }
  for (const [pi, ab] of [[0, abilA], [1, abilB]]) for (const h of [0, 1, 2]) for (const n of (ab[h] || [])) e._trackCard(n, pi, 'ability', h, 0);
  const fragen = [];
  const t = { room, e, gs, fragen, ps: gs.players[0], pb: gs.players[1] };
  t.antwort = antwort || ((pi, cfg) => {
    if (cfg?.type === 'confirm') return { confirmed: true };
    if (cfg?.type === 'optionPicker') { const o = (cfg.options || [])[0]; return o ? { optionId: o.id } : null; }   // z. B. „welcher Held wirkt die Reaktion" — der erste
    return null;
  });
  e.promptGeneric = async (pi, cfg) => { fragen.push({ pi, titel: cfg?.title, typ: cfg?.type, fenster: !!cfg?._handReactionWindow, gw: cfg?._gwPhase || null }); return t.antwort(pi, cfg); };
  // Zielwahlen des Wirkers (Spieler 0): immer den ersten Gegnerhelden, sonst das erste angebotene Ziel.
  e._promptEffectTargetKern = async (pi, valid) => { const z = (valid || []).find(v => v && v.owner !== pi) || (valid || [])[0]; return z ? [z.id] : null; };
  t.castle = (seite = 0) => { gs.areaZones[seite].push(CASTLE); const i = e._trackCard(CASTLE, seite, 'area', -1, -1); i.zone = 'area'; return i; };
  t.ethan = (seite = 0, slot = 2) => { gs.players[seite].supportZones[0][slot] = [ETHAN]; const i = e._trackCard(ETHAN, seite, 'support', 0, slot); i.zone = 'support'; return i; };
  t.surprise = (name, heroIdx = 0) => { gs.players[1].surpriseZones[heroIdx] = [name]; const i = e._trackCard(name, 1, 'surprise', heroIdx, -1); i.faceDown = true; return i; };
  return t;
}

const hps = (t) => t.gs.players[1].heroes.map(h => h.hp);
const MODS = { ohne: () => {}, castle: (t) => t.castle(1), ethan: (t) => t.ethan(0), beide: (t) => { t.castle(1); t.ethan(0); } };
const KRISTALL = (t) => { t.ps.hand.push('Mana Absorbing Crystal'); t.e._trackCard('Mana Absorbing Crystal', 0, 'hand', -1, -1); };

module.exports = { neu, hps, MODS, KRISTALL, H, log, CASTLE, ETHAN };

const ED = { handA: ['Energy Drain'], abilA: { 0: ['Destruction Magic', 'Destruction Magic', 'Support Magic', 'Support Magic'] } };   // Energy Drain: Lv2, Flächenschaden auf alle Helden des Gegners (Support Magic: Castle senkt sie)

/** Spielt Energy Drain (Spieler 0, 50 Schaden je Gegnerheld) unter der Modulation `mod`; `einricht(t)` stellt die Reaktion des Spielers 1 auf. */
async function energyDrain(mod, einricht, extra = {}) {
  const t = neu({ maxHp: 500, ...ED, ...extra });
  MODS[mod](t);
  t.ps.heroes[0].hp = 100;
  einricht(t);
  const gespielt = await H.doPlaySpell(t.room, 0, { cardName: 'Energy Drain', handIndex: 0, heroIdx: 0 });
  await t.e._runPostChainActions();
  return { gespielt, hpB: hps(t), hpA: t.ps.heroes[0].hp, fragen: t.fragen.map(f => f.titel + (f.fenster ? '[Fenster]' : '') + (f.gw ? '[' + f.gw + ']' : '')), handB: [...t.pb.hand], ablageB: [...t.pb.discardPile], zoneB: t.pb.surpriseZones[0].slice(), ablageA: [...t.ps.discardPile] };
}

async function heilen(mod, einricht) {
  const t = neu({ maxHp: 500, db: { Heal: { level: 2 } }, handA: ['Heal'], abilA: { 0: ['Support Magic', 'Support Magic'] } });
  MODS[mod](t);
  t.pb.heroes[0].hp = 100;
  einricht(t);
  const gespielt = await H.doPlaySpell(t.room, 0, { cardName: 'Heal', handIndex: 0, heroIdx: 0 });
  await t.e._runPostChainActions();
  return { gespielt, hpB: hps(t), hpA: t.ps.heroes[0].hp, fragen: t.fragen.map(f => f.titel + (f.fenster ? '[Fenster]' : '') + (f.gw ? '[' + f.gw + ']' : '')), handB: [...t.pb.hand], ablageB: [...t.pb.discardPile], zoneB: t.pb.surpriseZones[0].slice(), ablageA: [...t.ps.discardPile] };
}

/** Stellt eine Kreatur auf Held 0, Zone `slot` von Spieler 0. */
function kreatur(t, name, slot = 0) {
  t.ps.supportZones[0][slot] = [name];
  const i = t.e._trackCard(name, 0, 'support', 0, slot); i.zone = 'support'; i.turnPlayed = 0;
  return i;
}
const zustand = (t, extra = {}) => ({ hpB: hps(t), hpA: t.ps.heroes.map(h => h.hp), fragen: t.fragen.map(f => f.titel + (f.typ ? '/' + f.typ : '')), handA: [...t.ps.hand], ablageA: [...t.ps.discardPile], geloeschtA: [...t.ps.deletedPile], deckA: [...t.ps.mainDeck], ...extra });
const gallerieErste = (pi, cfg) => (cfg?.type === 'cardGallery' ? { cardName: (cfg.cards || [])[0]?.name, source: (cfg.cards || [])[0]?.source } : undefined);
/** Standardantwort: Galerien → erste Karte, handPick → erster erlaubter Platz, Optionen → erste, Bestätigungen → ja. */
const antwortStandard = (angebote, t) => (pi, cfg) => {
  if (angebote) angebote.push({ typ: cfg?.type, titel: cfg?.title, karten: (cfg?.cards || []).map(c => c.name), erlaubt: cfg?.eligibleIndices });
  if (cfg?.type === 'confirm') return { confirmed: true };
  if (cfg?.type === 'optionPicker') { const o = (cfg.options || [])[0]; return o ? { optionId: o.id } : null; }
  const g = gallerieErste(pi, cfg); if (g) return g;
  if (cfg?.type === 'handPick') { const i = (cfg.eligibleIndices || [])[0]; return i == null ? { cancelled: true } : { selectedCards: [{ handIndex: i, cardName: t.gs.players[pi].hand[i] }] }; }
  if (cfg?.type === 'cardGalleryMulti') return { selectedCards: (cfg.cards || []).slice(0, cfg.selectCount || 1).map(c => c.name) };
  return null;
};

/** Zweitwurf-Helden (Bartas, Grisgar): Held 0 spielt `spell`; gezählt wird, ob der Zweitwurf angeboten wurde und wie viele Helden getroffen sind. */
async function zweitwurf({ held, spell, schule, stufe, mod, db }) {
  const t = neu({ maxHp: 500, db, heldenB: ['Sabrina, the Psychic Witch', 'Alex, Trainer of Heroes', 'Arnold, the Maximum Lotl'], heldA: held, handA: [spell], abilA: { 0: Array(stufe).fill(schule).concat(['Support Magic']) } });
  MODS[mod](t);
  const angebote = []; t.antwort = antwortStandard(angebote, t);
  const gespielt = await H.doPlaySpell(t.room, 0, { cardName: spell, handIndex: 0, heroIdx: 0 });
  await t.e._runPostChainActions();
  return zustand(t, { gespielt, angebote, zweitwurfAngebote: t.fragen.filter(f => f.titel === held && f.typ === 'confirm').length });
}

/** Zählt, wie oft das Skript von `name` seinen `onPlay` wirklich ausführt (echter Guss), ohne es zu verändern. */
function lausche(name) {
  const m = require(path.join(__dirname, '..', 'cards', 'effects', name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.js'));
  const zaehler = { n: 0, orig: m.hooks.onPlay };
  m.hooks.onPlay = async function (...a) { zaehler.n++; return zaehler.orig.apply(this, a); };
  zaehler.ende = () => { m.hooks.onPlay = zaehler.orig; };
  return zaehler;
}
const MISSION = 'Heal';   // im Testprozess auf Lv4 gesetzt (Normal, Support Magic): Castle macht sie zu Lv3 — Mission of the Light Brigade selbst ist nach Chaos Magic/Time Distortion nicht spielbar (nur als erste Aktion)

async function wizard(mod, kristall) {
  const t = neu({ maxHp: 500, phase: 2, handA: ['Butterfly Cloud'] });
  kreatur(t, 'Skeleton Wizard', 0);
  MODS[mod](t); if (kristall) KRISTALL(t);   // der Kristall liegt NACH der Zielkarte (Handplatz 1): +1 nur auf Spells in der Hand
  const angebote = []; t.antwort = antwortStandard(angebote, t);
  const gespielt = await H.doActivateCreatureEffect(t.room, 0, { heroIdx: 0, zoneSlot: 0 });
  await t.e._runPostChainActions();
  return zustand(t, { gespielt, angebote });
}

const SZENEN = {
  // ── Saya / Tarleinn (echter Guss: der Server schreibt den Merkzettel der gewirkten Stufe): Healing Melody (Support Magic, Lv2) ──
  saya: async (mod) => {
    const t = neu({ maxHp: 500, heldA: 'Saya, the Plant Princess', handA: ['Healing Melody'], abilA: { 0: ['Support Magic', 'Support Magic'] } });
    MODS[mod](t);
    const angebote = []; t.antwort = antwortStandard(angebote, t);
    t.antwort = ((alt) => (pi, cfg) => (cfg?.type === 'confirm' && /^Saya/.test(cfg.title || '') ? (angebote.push({ typ: 'sayaAngebot' }), { confirmed: false }) : alt(pi, cfg)))(t.antwort);
    const gespielt = await H.doPlaySpell(t.room, 0, { cardName: 'Healing Melody', handIndex: 0, heroIdx: 0 });
    await t.e._runPostChainActions();
    return zustand(t, { gespielt, angebote, sayaAngebote: angebote.filter(a => a.typ === 'sayaAngebot').length });
  },
  tarleinn: async (mod) => {
    const t = neu({ maxHp: 500, heldA: 'Tarleinn the Traveler', handA: ['Healing Melody'], abilA: { 0: ['Support Magic', 'Support Magic'] } }); t.ps.heroes[0].hp = 100;   // auch nach der Melodie noch verletzt
    t.ps.abilityZones[0][1] = ['Destruction Magic']; t.e._trackCard('Destruction Magic', 0, 'ability', 0, 1);
    MODS[mod](t);
    let beschr = null;
    t.e.promptEffectTarget = async (pi, ziele, cfg) => { if (/^Heal a target/.test(cfg?.description || '')) beschr = cfg.description; return []; };
    t.antwort = antwortStandard(null, t);
    const gespielt = await H.doPlaySpell(t.room, 0, { cardName: 'Healing Melody', handIndex: 0, heroIdx: 0 });
    await t.e._runPostChainActions();
    return zustand(t, { gespielt, angebote: [], beschreibung: beschr });
  },
  // ── Chaos Magic (echter Guss): „reveal until a level-3-or-lower NORMAL Spell" — Lv4-Support-Spells im Deck qualifizieren erst mit Castle (aktuell 3) ──
  chaosMagic: async (mod) => {
    const t = neu({ maxHp: 500, db: { Heal: { level: 4 } }, handA: ['Chaos Magic', 'Heal', 'Heal'], deckA: [MISSION, MISSION, MISSION, MISSION, MISSION, MISSION] });
    MODS[mod](t);
    const spy = lausche(MISSION);
    const angebote = []; t.antwort = antwortStandard(angebote, t);
    const gespielt = await H.doPlaySpell(t.room, 0, { cardName: 'Chaos Magic', handIndex: 0, heroIdx: 0 });
    await t.e._runPostChainActions();
    spy.ende();
    return zustand(t, { gespielt, angebote, gewirkt: spy.n });
  },
  // ── Time Distortion (echter Guss): „choose a level 3 or lower Normal/Area/Attachment Spell among the top 3" und wirke ihn als Zusatzaktion ──
  timeDistortion: async (mod) => {
    const t = neu({ maxHp: 500, db: { Heal: { level: 4 } }, handA: ['Time Distortion'], abilA: { 0: ['Magic Arts'] }, deckA: [MISSION, 'Memory Wipe', 'Cure', 'Cure'] });
    MODS[mod](t);
    const spy = lausche(MISSION);
    const angebote = []; t.antwort = antwortStandard(angebote, t);
    const gespielt = await H.doPlaySpell(t.room, 0, { cardName: 'Time Distortion', handIndex: 0, heroIdx: 0 });
    await t.e._runPostChainActions();
    spy.ende();
    return zustand(t, { gespielt, angebote, gewirkt: spy.n });
  },
  // ── Timeless King Zi (echter Heldeneffekt): Trio mit Stufensumme ≤ 6 aus dem Deck, zwei löschen, den dritten (Wahl des Gegners) sofort wirken ──
  zi: async (mod) => {
    const t = neu({ maxHp: 500, phase: 3, deckA: ['Castling', 'Guardian Angel', 'Heal', 'Quick Attack'] });
    t.ps.heroes[0].name = 'Timeless King Zi'; t.e._trackCard('Timeless King Zi', 0, 'hero', 0).zone = 'hero';
    MODS[mod](t); t.ps.heroes[1].hp = 100;
    const spy = lausche('Heal');
    const angebote = [];
    t.antwort = (pi, cfg) => {
      angebote.push({ typ: cfg?.type, titel: cfg?.title, karten: (cfg?.cards || []).map(c => c.name + ':' + c.level) });
      if (cfg?.type === 'cardGalleryMulti') return { selectedCards: ['Castling', 'Guardian Angel', 'Heal'] };
      if (cfg?.type === 'birthdayPresentPick') return { cardName: 'Heal' };
      return antwortStandard(null, t)(pi, cfg);
    };
    const gespielt = await H.doActivateHeroEffect(t.room, 0, { heroIdx: 0 });
    await t.e._runPostChainActions();
    spy.ende();
    return zustand(t, { gespielt, angebote, gewirkt: spy.n });
  },
  // ── Bartas („ORIGINAL level is lower than this Hero's Destruction Magic level"): Rockfall (Destruction, Lv2; im Testprozess zusätzlich Support Magic, damit Castle ihn auf aktuell 1 senkt) ──
  bartasDM2: (mod) => zweitwurf({ held: 'Bomb Berserker Bartas', spell: 'Rockfall', schule: 'Destruction Magic', stufe: 2, mod, db: { Rockfall: { spellSchool2: 'Support Magic' } } }),
  bartasDM3: (mod) => zweitwurf({ held: 'Bomb Berserker Bartas', spell: 'Rockfall', schule: 'Destruction Magic', stufe: 3, mod, db: { Rockfall: { spellSchool2: 'Support Magic' } } }),
  // ── Grisgar (Text sagt nur „level is lower" = AKTUELLE Stufe): Icy Grave (Decay Magic, Lv2, ein Ziel; im Testprozess zusätzlich Support Magic, damit Castle ihn auf aktuell 1 senkt) ──
  grisgarDM2: (mod) => zweitwurf({ held: 'Grisgar, Emissary of the Demon Lord', spell: 'Icy Grave', schule: 'Decay Magic', stufe: 2, mod, db: { 'Icy Grave': { spellSchool2: 'Support Magic' } } }),
  grisgarDM3: (mod) => zweitwurf({ held: 'Grisgar, Emissary of the Demon Lord', spell: 'Icy Grave', schule: 'Decay Magic', stufe: 3, mod, db: { 'Icy Grave': { spellSchool2: 'Support Magic' } } }),
  // ── Aurora Borealis (echter Guss): „up to 1/2/3 Spells", der dritte als Sofort-Guss, wenn seine AKTUELLE Stufe zur Support-Magic-Stufe passt ──
  aurora: async (mod) => {
    const t = neu({ maxHp: 500, handA: ['Aurora Borealis'], deckA: ['Healing Melody', 'Cure', 'Meditation', 'Heal'], abilA: { 0: ['Magic Arts', 'Magic Arts', 'Magic Arts', 'Support Magic'] } });
    MODS[mod](t); t.ps.heroes[0].hp = 100; t.ps.heroes[1].hp = 100;
    const angebote = []; t.antwort = antwortStandard(angebote, t);
    const gespielt = await H.doPlaySpell(t.room, 0, { cardName: 'Aurora Borealis', handIndex: 0, heroIdx: 0 });
    await t.e._runPostChainActions();
    return zustand(t, { gespielt, angebote });
  },
  // ── Sabrina (echter Heldeneffekt, Main Phase): „Surprise des Decks mit Stufe ≤ Stufe der geopferten Kreatur" ──
  sabrina: async (mod) => {
    require('../cards/effects/aquatic-shield').canTelekinesisActivate = () => true;   // einzige Lv2-Support-Surprise; Sabrina bietet sie sonst nicht mehr an (ohne Wirkung, Entscheidung 236), hier geht es nur um die Stufe
    const t = neu({ maxHp: 500, phase: 2, deckA: ['Aquatic Shield', 'Booby Trap'] });
    t.ps.heroes[0].name = 'Sabrina, the Psychic Witch'; t.e._trackCard('Sabrina, the Psychic Witch', 0, 'hero', 0);
    kreatur(t, 'Albrecht, the Nerd', 0);   // Stufe 1
    MODS[mod](t);
    t.e.promptEffectTarget = async (pi, ziele) => [ziele[0].id];
    const angebote = []; t.antwort = antwortStandard(angebote, t);
    const gespielt = await H.doActivateHeroEffect(t.room, 0, { heroIdx: 0 });
    await t.e._runPostChainActions();
    return zustand(t, { gespielt, angebote });
  },
  // ── Skeleton Priest (echter Kreatureneffekt): „level 1 or lower Normal Destruction Magic Spell from your discard pile" — Energy Drain (Lv2, Destruction/Support) in der Ablage ──
  skeletonPriest: async (mod) => {
    const t = neu({ maxHp: 500, phase: 2 });
    t.ps.discardPile.push('Energy Drain');
    kreatur(t, 'Skeleton Priest', 0).counters.currentHp = 1;   // der Priester ist „der Nutzer": verletzt heilt Energy Drain ihn (bis 50 HP) und trifft dann jeden Gegnerhelden mit der Hälfte
    MODS[mod](t); if (mod === 'ethan' || mod === 'beide') KRISTALL(t);   // Ethan/Kristall wirken in der Ablage nicht
    const spy = lausche('Energy Drain');
    const angebote = []; t.antwort = antwortStandard(angebote, t);
    const gespielt = await H.doActivateCreatureEffect(t.room, 0, { heroIdx: 0, zoneSlot: 0 });
    await t.e._runPostChainActions();
    spy.ende();
    return zustand(t, { gespielt, angebote, gewirkt: spy.n });
  },
  // ── Skeleton Wizard (echter Kreatureneffekt): „level 1 or lower Magic Arts Spell from your hand" — Butterfly Cloud (Lv2, nur Magic Arts) in der Hand ──
  skeletonWizard: (mod) => wizard(mod, false),
  skeletonWizardKristall: (mod) => wizard(mod, true),

  // Glass Wall löst nur bei GEWÄHLTEN Zielen aus (kein Flächenzauber): Heal (Support Magic) auf Lv2 gesetzt — nur im Testprozess —, damit Castle (−1) die Schwelle „Stufe 1 oder niedriger" kreuzt.
  glassWall: (mod) => heilen(mod, (t) => { t.surprise('Glass Wall', 0); t.pb.abilityZones[0][0].push('Magic Arts'); t.e._trackCard('Magic Arts', 1, 'ability', 0, 0); }),
  // Mana Absorbing Crystal in der Hand des Wirkers (+1): die Stufe im Flug ist die zum Zeitpunkt der Aktivierung → Castle/Ethan (−1) heben sich mit dem Kristall auf, Glass Wall (Magic Arts 1) darf nicht
  glassWallKristall: (mod) => heilen(mod, (t) => { KRISTALL(t); t.surprise('Glass Wall', 0); t.pb.abilityZones[0][0].push('Magic Arts'); t.e._trackCard('Magic Arts', 1, 'ability', 0, 0); }),
  testFlight: (mod) => energyDrain(mod, (t) => { t.pb.hand.push('Test Flight'); t.e._trackCard('Test Flight', 1, 'hand', -1, -1); for (let k = 0; k < 2; k++) t.e._trackCard('Magic Arts', 1, 'ability', 0, 0); t.pb.abilityZones[0][0].push('Magic Arts', 'Magic Arts'); }),
  accidentalDodge: (mod) => energyDrain(mod, (t) => { t.pb.hand.push('Accidental Dodge'); t.pb.abilityZones[0][0].push('Luck', 'Fighting'); t.e._trackCard('Luck', 1, 'ability', 0, 0); t.e._trackCard('Fighting', 1, 'ability', 0, 0); }),
  escapeDevice: (mod) => energyDrain(mod, (t) => { t.pb.hand.push('Future Tech Escape Device'); t.pb.discardPile.push('Future Tech Escape Device'); }),
  antiMagicShield: (mod) => energyDrain(mod, (t) => { t.pb.hand.push('Anti Magic Shield'); t.pb.abilityZones[0][0].push('Magic Arts'); t.e._trackCard('Magic Arts', 1, 'ability', 0, 0); }),   // Magic Arts 1: reicht gegen Lv1, nicht gegen Lv2
};
module.exports.SZENEN = SZENEN;
const MODS_JE = { skeletonWizardKristall: ['ohne', 'ethan'], glassWallKristall: ['ohne', 'castle', 'ethan', 'beide'] };   // sonst alle vier: ohne | castle (Castle auf der Gegenseite) | ethan (Ethan auf der eigenen Seite) | beide

if (require.main === module) (async () => {
  const out = {};
  const nur = process.argv[2];
  for (const [name, f] of Object.entries(SZENEN)) {
    if (nur && nur !== name) continue;
    for (const mod of (MODS_JE[name] || ['ohne', 'castle', 'ethan', 'beide'])) out[name + '_' + mod] = await f(mod);
  }
  log('ERGEBNIS ' + JSON.stringify(out));
  process.exit(0);
})().catch((err) => { log('FEHLER ' + (err && err.stack)); process.exit(1); });
