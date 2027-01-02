'use strict';
// ═══════════════════════════════════════════
//  SKILL TEST — WER IST „YOUR OPPONENT"?
//
//  Am Tisch sitzen bis zu acht Spieler, die Kartentexte kennen nur „your opponent". `engine.opponentOf(pi)` meint darum den FOKUS des Spielers (`gs.stFocus[pi]`,
//  cards/effects/_opp.js), ohne Fokus den nächsten lebenden Sitz. Gesetzt wird er je Karte neu:
//    • Die Karte wählt Ziele am ganzen Tisch (Strong Ox Headbutt, Thieving Strike …): Fokus ist der Besitzer des gewählten Ziels — er wirft auch ab, zählt, opfert
//      (`merkeZiel`, gerufen aus `installTargetWatch`).
//    • Die Karte meint „den Gegner", ohne dass ihre Zielwahl ihn bestimmt (Arcane Lamp, Cool Presents, Deepsea Pirate …: `FRAGT`): bei mehreren lebenden Gegnern
//      fragt sie vorher, gegen wen (`vorKarte`, gerufen vor jedem Spielweg in server.js). Bots entscheiden über die Policy (`choosePlayer`).
//    • Eine Karte oder ein Effekt läuft IN einer anderen Karte (Zusatz-, Sofort-, Ersatzaktion, Beschwörung durch einen Effekt, gratis gespieltes Artifact, geliehene Ability …): `alsKarte` fragt genauso
//      und stellt danach den Gegner der äußeren Karte wieder her. Gehüllt sind die gemeinsamen Spielwege der Engine (`install`); was daran vorbei direkt das Skript ruft, fängt dessen Rumpf ab (`rumpfHuellen`).
//    • Wer auf die Karte eines anderen antwortet (Reaction, Surprise), meint dessen Spieler: `antwort-gegner.js`, geht dem Fokus vor.
//    • Flächen und Sonderfälle fragen selbst (`_stChooseAoePlayer`, `_stChooseOpponent`: Chain Lightning, Cardinal Beast Qinglong …).
//    • Dauer-Auslöser („your opponent" ohne Zielwahl: Bomb Mite, Mimic, Tree of Golden Apples) fragen den Besitzer bei jedem
//      Auslösen (`engine.mitGewaehltemGegner`, Spielgestalter 1.1.2027). Auslöser „at the start/end of your opponent's turn" (Gathering Storm, Moonlight Butterfly) meinen
//      JEDEN Gegner, und zwar den, dessen Zug gerade beginnt oder endet (`gs.activePlayer`).
//  Der Fokus einer Karte endet mit ihr (rounds.weiterNachAktion), spätestens mit dem Zug; wer dann nicht fragt, meint den nächsten Sitz.
//
//  NEUE KARTE, die „your opponent" sagt und ihn nicht über ein Ziel am ganzen Tisch bestimmt: hier in `FRAGT` eintragen.
// ═══════════════════════════════════════════

const { loadCardEffect } = require('../cards/effects/_loader');

/** Karten (aus der Hand, aktive Effekte, Abilities), die vorher fragen, gegen welchen Gegner sie sich richten. */
const FRAGT = new Set([
  // aus der Hand
  'Accusation', 'At the Source of the Light', 'Detection', 'Flashbang', 'Overflowing Chalice', 'Spreading Rumor',
  'Alluring Light', 'Arcane Lamp', 'Betrayal', 'Boulder in a Bottle', 'Clash of Champions', 'Cool Presents',
  'Cute Conversion', 'Dark Gear', 'Deepsea Pirate', 'Deepsea Zombie', 'Divine Gift of Forgetting', 'Duel', 'Elusive Hind', 'Forbidden Zone',
  'Gather Intel', 'Golden Apple', 'Guard Duty', 'Hook-Up Haunting', 'Hot Skull Potato', 'Howling in the Night', 'I Found You!', 'Iceage',
  'Kidnapping', 'Laser Volley', 'Live Show', 'Love Shot', 'Magic Amber', 'Magic Amethyst', 'Magic Ruby',
  'Medusa\'s Curse', 'Memory Blast', 'Mind Control', 'Mine! Mine! Mine!', 'Missing People', 'Plant Golem', 'Poisoned Meat', 'Poisoned Well', 'Powder Keg',
  'Rain of Death', 'Rain of Spores', 'Secret Entrance', 'Slow', 'Smoke Vial', 'Snow Cannon', 'Spell Shackle',
  'Tail Slap', 'Teleportation Powder', 'The Spawn Mother', 'Transmission', 'Trial of Annoyance', 'Trial of Dominance', 'Ultimate Destroyer Punch',
  // aktive Effekte von Creatures und Heroes
  'Informant', 'Thebinxan War Counselor', 'Chatty Town Guard', 'Gangster Angel', 'Skeleton Skull Bat', 'Spirit of the Heart Bow', 'The Root of all Presents', 'Cardinal Beast Baihu', 'Bad Birthday Girl Cecilia',
  'Champion, the Stormbringer',
  // … darunter: ein Ziel, das die Karte selbst nur beim EINEN Gegner sucht
  'Aligning Goals', 'Alliance', 'Controlled Attack', 'Ricochet', 'Lovely Teddy', 'Censpartan War Counselor', 'Zwei, the Lucky Thief',
  // Abilities
  'Charme', 'Diplomacy', 'Singing', 'Thieving',
]);

/** Karten, deren Zielwahl schon den ganzen Tisch zeigt und die nur ihre Spielbarkeit am EINEN Gegner prüfen: keine Frage vorab, aber dieselbe Hülle (`bedingungenHuellen`). */
const NUR_BEDINGUNG = ['Instant Cryo Stasis', 'Memory Wipe', 'Shattering Strike', 'Skeleton Reaper',
  'Polymorph', 'Hole in the Sky', 'Market Crash'];   // … nur die Bedingung ihrer Zusatzaktion meint „your opponent"

/** `FRAGT`-Creatures, deren „your opponent" nur im aktiven Effekt steht: beim Beschwören keine Frage … */
const NUR_AKTIV = new Set(['Informant', 'Thebinxan War Counselor', 'Chatty Town Guard', 'Gangster Angel', 'Skeleton Skull Bat', 'Spirit of the Heart Bow', 'The Root of all Presents', 'Cardinal Beast Baihu', 'Lovely Teddy',
  'Censpartan War Counselor']);
/** … und solche, deren aktiver Effekt keinen Gegner meint. */
const NUR_BESCHWOEREN = new Set(['Plant Golem', 'The Spawn Mother']);
/** Fragt `name` auf diesem Weg (`art`: 'beschwoeren' | 'aktiv' | undefined) nach dem Gegner? */
const fragt = (name, art) => FRAGT.has(name) && !(art === 'beschwoeren' && NUR_AKTIV.has(name)) && !(art === 'aktiv' && NUR_BESCHWOEREN.has(name));

const lebende = (gs, pi) => gs.players.map((_, i) => i).filter(i => i !== pi && require('../cards/effects/_opp').sitzLebt(gs, i));

/**
 * „Ist die Karte überhaupt spielbar?" fragt die Engine, BEVOR der Gegner gewählt ist (Ausgrauen, Server-Tore). Die Bedingungen der `FRAGT`-Karten gelten darum, wenn sie gegen irgendeinen
 * Gegner erfüllt sind; steht der Gegner fest (Fokus, Antwort), zählt nur er. Hüllt die Skripte einmal ein; im Duell (`gs.skillTest` leer) läuft unverändert das Original.
 */
const BEDINGUNGEN = ['canActivate', 'spellPlayCondition', 'canSummon', 'canActivateCreatureEffect', 'canActivateHeroEffect', 'canFreeActivate', 'canActivateAction', 'hasLegalTargetForOffer', 'canPlayWithHero', 'inherentAction'];
function bedingungenHuellen() {
  for (const name of [...FRAGT, ...NUR_BEDINGUNG]) {
    const script = loadCardEffect(name);
    if (!script || script._stGehuellt) continue;
    Object.defineProperty(script, '_stGehuellt', { value: true });
    for (const k of BEDINGUNGEN) {
      const orig = script[k];
      if (typeof orig !== 'function') continue;
      script[k] = function (a, b, ...rest) {
        const gs = a && a._engine ? a._engine.gs : a, pi = a && a._engine ? a.cardOwner : b;
        const antwort = gs?._stAntwort;   // in einer Antwort steht der Gegner fest, außer `pi` spielt darin gerade eine eigene Karte (`alsKarte`)
        if (!gs || !gs.skillTest || !Number.isInteger(pi) || (antwort && (antwort.offen !== pi || Number.isInteger(antwort.wahl[pi]))) || Number.isInteger(gs.stFocus?.[pi])) return orig.call(this, a, b, ...rest);
        const fokus = gs.stFocus || (gs.stFocus = {});
        delete gs._stAntwort;
        try {
          let r = false;
          for (const s of lebende(gs, pi)) { fokus[pi] = s; r = orig.call(this, a, b, ...rest); if (r) return r; }
          return r;
        } finally { delete fokus[pi]; if (antwort) gs._stAntwort = antwort; }
      };
    }
    if (FRAGT.has(name)) rumpfHuellen(script, name);
  }
}

/**
 * Fangnetz: Läuft der Rumpf einer `FRAGT`-Karte an, ohne dass für sie gefragt wurde (Skeleton Priest, Singing, Charme, Secret Lab Entrance, Performance … rufen das Skript direkt), fragt er selbst.
 * Gehüllt wie die Bedingungen; im Duell läuft unverändert das Original.
 */
function rumpfHuellen(script, name) {
  const huelle = (ort, k, art, wer) => {
    const orig = ort?.[k];
    if (typeof orig !== 'function' || !fragt(name, art)) return;
    ort[k] = function (...a) {
      const [engine, pi] = wer(a);
      if (!engine?.gs?.skillTest || !engine.alsKarte || !Number.isInteger(pi) || engine.gs._stWahl?.[pi]?.name === name) return orig.apply(this, a);
      return alsKarte(engine, pi, name, () => orig.apply(this, a), { art });
    };
  };
  const ausCtx = ([ctx]) => [ctx?._engine, ctx?.cardOwner];
  huelle(script, 'resolve', undefined, a => a);
  for (const k of ['onActivate', 'onFreeActivate', 'onHeroEffect']) huelle(script, k, undefined, ausCtx);
  huelle(script, 'onCreatureEffect', 'aktiv', ausCtx);
  huelle(script.hooks, 'onPlay', 'beschwoeren', ([ctx]) => (ctx?.playedCard && ctx.playedCard.id !== ctx.card?.id ? [] : ausCtx([ctx])));
}

/** Der Fokus einer Karte endet mit ihr bzw. ihrem Zug (spätere Auslöser meinen wieder den nächsten Sitz). */
function fokusEnde(engine) {
  const gs = engine.gs;
  for (const pi of Object.keys(engine._stKartenFokus || {})) if (gs.stFocus) delete gs.stFocus[pi];
  engine._stKartenFokus = null;
  delete gs._stWahl;
}

function setzen(engine, pi, sitz) {
  const gs = engine.gs;
  (gs.stFocus || (gs.stFocus = {}))[pi] = sitz;
  (engine._stKartenFokus || (engine._stKartenFokus = {}))[pi] = true;
}

/** `pi` hat ein Ziel von Spieler `sitz` gewählt: „your opponent" dieser Karte ist er. */
function merkeZiel(engine, pi, sitz) {
  const gs = engine.gs;
  if (!gs?.skillTest || !Number.isInteger(sitz) || sitz === pi || !gs.players[sitz]) return;
  if (gs._stAntwort) { require('./antwort-gegner').wahlMerken(gs, pi, sitz); return; }   // in einer Antwort: gilt nur für sie
  if (gs.activePlayer !== pi && gs._stImSpiel !== pi) return;
  setzen(engine, pi, sitz);
}

/** Dieselbe Frage für den aktiven Effekt einer Creature oder eines Heroes: seine Bedingungen nehmen den Kontext der Instanz. */
function brettBedingung(engine, pi, script, params) {
  const f = script.canActivateCreatureEffect || script.canActivateHeroEffect;
  const zone = script.canActivateCreatureEffect ? 'support' : 'hero';
  const inst = f && engine.cardInstances.find(c => (params.instId != null ? c.id === params.instId
    : c.zone === zone && c.heroIdx === params.heroIdx && (zone === 'hero' || c.zoneSlot === params.zoneSlot) && engine.physicalSide(c) === (params.charmedOwner ?? pi)));
  if (!inst) return null;
  return () => { const ctx = engine._createContext(inst, { event: 'gegnerWahl' }); return f.call(script, ctx) && (!script.hasLegalTargetForOffer || script.hasLegalTargetForOffer(ctx)); };
}

/**
 * Hat der Hero seine Aktion schon verbraucht, geht „This counts as an additional Action, if your opponent …" (I Found You!, Kidnapping, Missing People, Secret Entrance) nur noch gegen Gegner, die das erfüllen.
 * → Prüfung für den gerade im Fokus stehenden Gegner oder null (Hero noch frisch, Karte ohne solche Bedingung).
 */
function nurAlsZusatzaktion(engine, pi, name, script, params) {
  const gs = engine.gs, hi = params.heroIdx, seite = params.charmedOwner ?? pi;
  if (typeof script?.inherentAction !== 'function' || params.instId != null || !Number.isInteger(hi) || !gs.skillTest.exhaustedHeroes?.[seite + ':' + hi]) return null;
  const cd = engine._getCardDB()[name], hero = gs.players[seite]?.heroes?.[hi];
  return () => engine.cardHasInherentAction(pi, hi, cd, { heroOwner: seite, ...(seite !== pi ? { charmedOwner: seite } : {}) }) || !!engine.findAdditionalActionForCard(pi, name, hi)
    || (cd?.cardType === 'Attack' && !!hero?.statuses?.berserked && hero._berserkChargeUsedTurn !== gs.turn);
}

/** Gegner, gegen die die Karte überhaupt spielbar ist (ihre eigene Bedingung mit diesem Gegner als Fokus). */
function spielbarGegen(engine, pi, name, sitze, params) {
  const gs = engine.gs, script = loadCardEffect(name);
  const amGegner = typeof script?.ortsZonen === 'function' && typeof script.gegnerZone === 'function' ? () => script.ortsZonen(engine, pi, name).length > 0 : null;   // legt sich beim Gegner ab (Plant Golem): er braucht Platz
  const prueft = script && (script.canActivate || script.spellPlayCondition || (params.instId == null && amGegner) || brettBedingung(engine, pi, script, params));
  const erschoepft = nurAlsZusatzaktion(engine, pi, name, script, params);
  if (typeof prueft !== 'function' && !erschoepft) return sitze;
  const vorher = gs.stFocus?.[pi];
  const passt = sitze.filter(s => {
    (gs.stFocus || (gs.stFocus = {}))[pi] = s;
    try { return (typeof prueft !== 'function' || !!prueft.call(script, gs, pi, engine)) && (!erschoepft || erschoepft()); } catch { return true; }
  });
  if (vorher === undefined) delete gs.stFocus[pi]; else gs.stFocus[pi] = vorher;
  return passt.length ? passt : sitze;
}

/**
 * Den Gegner der Karte `name` bestimmen und merken (`gs._stWahl[pi]` = { name, sitz, frisch }). `frisch`: noch nicht an den Spielweg der Engine übergeben, der dieselbe Karte ausführt — er fragt dann nicht erneut.
 * @returns {Promise<boolean>} false = der Spieler hat die Wahl abgebrochen
 */
async function waehlen(engine, pi, name, params, { art, gegner, abbrechbar, frisch }) {
  const gs = engine.gs, wahl = gs._stWahl || (gs._stWahl = {});
  if (!name) { delete wahl[pi]; return true; }
  wahl[pi] = { name, sitz: null, frisch: !!frisch };
  if (!fragt(name, art)) return true;
  let sitze = lebende(gs, pi);
  if (sitze.includes(gegner)) sitze = [gegner];
  if (sitze.length > 1) sitze = spielbarGegen(engine, pi, name, sitze, params);
  if (sitze.length === 0) return true;
  let sitz = sitze[0];
  if (sitze.length > 1) {
    const res = await engine.promptGeneric(pi, {
      type: 'playerPicker', title: name, description: 'Choose the opponent this card is played against.', allowedPlayers: sitze, cancellable: abbrechbar, gerrymanderEligible: false,
    });
    if (abbrechbar && (!res || res.cancelled)) return !!engine.isCpuPlayer(pi);
    if (sitze.includes(res?.playerIdx)) sitz = res.playerIdx;
  }
  setzen(engine, pi, sitz);
  require('./antwort-gegner').wahlMerken(gs, pi, sitz);
  if (gs._stWahl?.[pi]) gs._stWahl[pi].sitz = sitz;
  return true;
}

/**
 * Vor jedem Spielweg (Handkarte, aktiver Effekt, Ability). Räumt den Fokus der vorigen Karte ab und fragt, wo nötig, nach dem Gegner.
 * @returns {Promise<boolean>} false = der Spieler hat die Wahl abgebrochen, nichts ist geschehen
 */
async function vorKarte(engine, pi, name, params = {}, art) {
  const gs = engine.gs;
  if (!gs?.skillTest || gs.result) return true;
  if (gs._stWahl) delete gs._stWahl[pi];
  if (gs.activePlayer !== pi) return true;
  if (gs.stFocus) delete gs.stFocus[pi];
  // Creatures landen auch beim Handspiel teils über `summonCreatureWithHooks` (Powder Keg): dort nicht noch einmal fragen
  return waehlen(engine, pi, name, params, { art, abbrechbar: true, frisch: /Creature/.test(engine._getCardDB()[name]?.cardType + ' ' + engine._getCardDB()[name]?.subtype) });
}

/**
 * `fn` ist das Spielen der Karte (oder die Nutzung des Effekts) `name` durch `pi` INNERHALB einer anderen Karte. Ihr „your opponent" wird eigens bestimmt; danach gilt wieder der Gegner der äußeren.
 * `name` leer: nur der Rahmen (die Auswahl einer Zusatzaktion: was spielbar ist, hängt nicht am Gegner der äußeren Karte).
 * @param {{ gegner?: number, art?: string, abgebrochen?: *, haelt?: boolean, params?: object }} [o]  `gegner`: schon angesagt (Ghostly Warning), fragt nur, wenn er nicht mehr im Spiel ist ·
 *   `abgebrochen`: Rückgabe, wenn der Spieler die Wahl abbricht (fehlt: nicht abbrechbar) · `haelt`: den Spielweg der Engine gibt erst `fn` weiter
 */
async function alsKarte(engine, pi, name, fn, o = {}) {
  const gs = engine.gs;
  if (!gs?.skillTest || gs.result || !gs.players[pi]) return fn();
  const da = gs._stWahl?.[pi];
  if (name && da?.frisch && da.name === name) { if (!o.haelt) da.frisch = false; return fn(); }
  const vorher = { fokus: gs.stFocus?.[pi], wahl: da, antwort: gs._stAntwort, imSpiel: gs._stImSpiel };
  const feld = (ort, k, v) => { if (v === undefined) delete ort[k]; else ort[k] = v; };
  if (gs.stFocus) delete gs.stFocus[pi];
  if (vorher.antwort) {   // mitten in einer Antwort: die Karte ist selbst keine, ihr Gegner ist offen
    const { fest, ...rest } = vorher.antwort;   // eslint-disable-line no-unused-vars
    gs._stAntwort = { ...rest, wahl: { ...rest.wahl }, offen: pi };
    delete gs._stAntwort.wahl[pi];
  }
  gs._stImSpiel = pi;
  try {
    if (!(await waehlen(engine, pi, name, o.params || {}, { art: o.art, gegner: o.gegner, abbrechbar: 'abgebrochen' in o, frisch: o.haelt }))) return o.abgebrochen;
    return await fn();
  } finally {
    feld(gs.stFocus || (gs.stFocus = {}), pi, vorher.fokus);
    feld(gs._stWahl || (gs._stWahl = {}), pi, vorher.wahl);
    feld(gs, '_stAntwort', vorher.antwort);
    feld(gs, '_stImSpiel', vorher.imSpiel);
  }
}

/** Die gemeinsamen Spielwege der Engine für Karten in Karten (nur diese eine Instanz; im Duell sind `alsKarte`/`angesagterGegner` Durchgriffe). */
function install(engine) {
  engine.alsKarte = function (pi, name, fn, o) { return alsKarte(this, pi, name, fn, o); };
  engine.angesagterGegner = function (pi, name) { const w = this.gs._stWahl?.[pi]; return w?.name === name ? w.sitz : null; };
  const huelle = (k, fn) => {
    const orig = engine[k];
    if (typeof orig !== 'function') throw new Error(`gegner-wahl: Spielweg ${k} fehlt`);
    engine[k] = function (...a) { return fn.call(this, a, () => orig.apply(this, a)); };
  };
  for (const k of ['performImmediateAction', 'performImmediateActionAnyHero']) huelle(k, function ([pi], weiter) { return alsKarte(this, pi, null, weiter); });
  huelle('_sofortaktionAusfuehren', function ([pi, heroIdx, hero, r, config], weiter) {
    const seite = Number.isInteger(config?.heroOwner) ? config.heroOwner : pi;
    const name = r?.heroEffectActivation ? (r.effectName || hero?.name) : r?.abilityActivation ? this.abilityStapelAn(seite, heroIdx, r.zoneKind === 'support' ? 'support' : 'ability', r.zoneIdx)?.[0] : r?.cardName;
    const art = !r?.heroEffectActivation && !r?.abilityActivation && /Creature/.test(this._getCardDB()[name]?.cardType) ? 'beschwoeren' : undefined;
    return alsKarte(this, pi, name || null, weiter, { art, haelt: true, abgebrochen: { retry: true }, params: { heroIdx, charmedOwner: seite } });
  });
  huelle('_castSpellImmediately', function ([pi, , name], weiter) { return alsKarte(this, pi, name, weiter); });
  huelle('resolveHeroEffectActivation', function ([pi, heroIdx, chosen, o], weiter) {
    if (this.gs._stWahl?.[pi]?.name === chosen?.name) return weiter();   // `doActivateHeroEffect` hat schon gefragt
    return alsKarte(this, pi, chosen?.name || null, weiter, { params: { heroIdx, charmedOwner: o?.charmedOwner } });
  });
  huelle('summonCreatureWithHooks', function ([name, seite, , , o], weiter) {
    if (o?._teilaktion || o?._handGezaehlt) return weiter();   // zweite Stufe desselben Aufrufs
    // Legt sich beim Gegner ab (Powder Keg): gespielt hat sie `_equipAnleger`, er hat den Gegner schon gewählt — nicht noch einmal den Getroffenen fragen, der sie dort führt.
    if (Number.isInteger(o?.hookExtras?._equipAnleger) && o.hookExtras._equipAnleger !== (o?.controller ?? seite)) return alsKarte(this, o.controller ?? seite, null, weiter);
    return alsKarte(this, o?.controller ?? seite, name, weiter, { art: 'beschwoeren' });
  });
}

module.exports = { FRAGT, bedingungenHuellen, vorKarte, alsKarte, install, merkeZiel, fokusEnde };
