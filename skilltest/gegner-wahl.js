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
const NUR_BEDINGUNG = ['Instant Cryo Stasis', 'Memory Wipe', 'Shattering Strike', 'Skeleton Reaper'];

const lebende = (gs, pi) => gs.players.map((_, i) => i).filter(i => i !== pi && require('../cards/effects/_opp').sitzLebt(gs, i));

/**
 * „Ist die Karte überhaupt spielbar?" fragt die Engine, BEVOR der Gegner gewählt ist (Ausgrauen, Server-Tore). Die Bedingungen der `FRAGT`-Karten gelten darum, wenn sie gegen irgendeinen
 * Gegner erfüllt sind; steht der Gegner fest (Fokus, Antwort), zählt nur er. Hüllt die Skripte einmal ein; im Duell (`gs.skillTest` leer) läuft unverändert das Original.
 */
const BEDINGUNGEN = ['canActivate', 'spellPlayCondition', 'canSummon', 'canActivateCreatureEffect', 'canActivateHeroEffect', 'canFreeActivate', 'canActivateAction', 'hasLegalTargetForOffer', 'canPlayWithHero'];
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
        if (!gs || !gs.skillTest || !Number.isInteger(pi) || gs._stAntwort || Number.isInteger(gs.stFocus?.[pi])) return orig.call(this, a, b, ...rest);
        const fokus = gs.stFocus || (gs.stFocus = {});
        try {
          let r = false;
          for (const s of lebende(gs, pi)) { fokus[pi] = s; r = orig.call(this, a, b, ...rest); if (r) return r; }
          return r;
        } finally { delete fokus[pi]; }
      };
    }
  }
}

/** Der Fokus einer Karte endet mit ihr bzw. ihrem Zug (spätere Auslöser meinen wieder den nächsten Sitz). */
function fokusEnde(engine) {
  const gs = engine.gs;
  for (const pi of Object.keys(engine._stKartenFokus || {})) if (gs.stFocus) delete gs.stFocus[pi];
  engine._stKartenFokus = null;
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
  if (gs.activePlayer !== pi) return;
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

/** Gegner, gegen die die Karte überhaupt spielbar ist (ihre eigene Bedingung mit diesem Gegner als Fokus). */
function spielbarGegen(engine, pi, name, sitze, params) {
  const gs = engine.gs, script = loadCardEffect(name);
  const prueft = script && (script.canActivate || script.spellPlayCondition || brettBedingung(engine, pi, script, params));
  if (typeof prueft !== 'function') return sitze;
  const vorher = gs.stFocus?.[pi];
  const passt = sitze.filter(s => {
    (gs.stFocus || (gs.stFocus = {}))[pi] = s;
    try { return !!prueft.call(script, gs, pi, engine); } catch { return true; }
  });
  if (vorher === undefined) delete gs.stFocus[pi]; else gs.stFocus[pi] = vorher;
  return passt.length ? passt : sitze;
}

/**
 * Vor jedem Spielweg (Handkarte, aktiver Effekt, Ability). Räumt den Fokus der vorigen Karte ab und fragt, wo nötig, nach dem Gegner.
 * @returns {Promise<boolean>} false = der Spieler hat die Wahl abgebrochen, nichts ist geschehen
 */
async function vorKarte(engine, pi, name, params = {}) {
  const gs = engine.gs;
  if (!gs?.skillTest || gs.result) return true;
  if (gs.activePlayer !== pi) return true;
  if (gs.stFocus) delete gs.stFocus[pi];
  if (!name || !FRAGT.has(name)) return true;
  let sitze = lebende(gs, pi);
  if (sitze.length > 1) sitze = spielbarGegen(engine, pi, name, sitze, params);
  if (sitze.length === 0) return true;
  let sitz = sitze[0];
  if (sitze.length > 1) {
    const res = await engine.promptGeneric(pi, {
      type: 'playerPicker', title: name, description: 'Choose the opponent this card is played against.', allowedPlayers: sitze, cancellable: true, gerrymanderEligible: false,
    });
    if (!res || res.cancelled) return !!engine.isCpuPlayer(pi);
    if (sitze.includes(res.playerIdx)) sitz = res.playerIdx;
  }
  setzen(engine, pi, sitz);
  return true;
}

module.exports = { FRAGT, bedingungenHuellen, vorKarte, merkeZiel, fokusEnde };
