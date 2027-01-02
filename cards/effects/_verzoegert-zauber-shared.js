'use strict';
// ═══════════════════════════════════════════════════════════════════
//  VERZOEGERTE ZAUBER — gemeinsamer Baustein fuer Ghostly Warning und Atta, Speaker of Desires
//
//  „At the end of your next turn, if that Hero is not defeated and that Spell is still deleted, that Hero immediately performs that Spell as an
//   additional Action, regardless of its level, in spite of any negative status effects and even if you could not perform any Actions that turn."  (Ghostly Warning)
//  „At the end of your opponent's next turn, if this Hero is not defeated and that Spell is still deleted, this Hero immediately uses it as an
//   additional Action, regardless of its level, in spite of any negative status effects and even if you could not perform any Actions that turn."  (Atta)
//
//  Ein Zauber wird gelöscht und kommt am Ende eines kuenftigen Zuges zurueck — Ghostly Warning / Atta VERZOEGERN den Zauber nur.
//
//  ★ Spielgestalter-Entscheidung 18.11.2026 — AKTIONSSPERRE: die Rueckkehr wird von KEINER Aktionssperre blockiert (Overflowing Chalice, Kents Negativ-Gold-Sperre,
//  `_playerActionLockedTurn`, `ps.actionLocked` — alles, was `engine.areActionsBlocked(pi)` liefert). Darum liest `ausfuehren` sie absichtlich NICHT, und der Guss geht
//  ueber `_castSpellImmediately` OHNE `opts.pruefen` (das `kannSofortWirken` → `validateActionPlay` → `areActionsBlocked` aufriefe) und `performKettenfenster`
//  (liest keine Sperre). Wer diesen Baustein erweitert, darf hier kein Sperren-Tor einbauen. Ein bereits vorgemerkter Zauber bleibt vorgemerkt, auch wenn der Spieler
//  danach gesperrt wird. Umgekehrt gilt die Sperre fuer das VORMERKEN: Ghostly Warning (`reactionCondition`) und Atta (`onCardsRevealed`) loeschen/negieren nur, solange
//  der Spieler NICHT aktionsgesperrt ist. (Zauber, die der zurueckgekehrte Zauber selbst als eigene Zusatzaktion wirkt — Time Distortion, Chaos Magic … —
//  unterliegen weiter ihren normalen Regeln inkl. Aktionssperre: die Ausnahme gilt nur fuer die Rueckkehr selbst.)
//
//  ── Modell (Hand of Death) ─────────────────────────────────────────
//  • Die Vormerkung ist ein reiner DATENSATZ in `gs._verzoegerteZauber` (kein Closure, ueberlebt snapshot/restore, haengt an keiner Karteninstanz:
//    Ghostly Warning liegt dann laengst in der Ablage, Atta kann gefroren/negiert sein).
//  • Faellig am ENDE eines TATSAECHLICH gespielten Zuges des Spielers `zugspieler`, sobald `gs.turn > armedOnTurn` („next turn": der Zug, in dem die
//    Vormerkung entstand, zaehlt nicht). Ein uebersprungener Zug hat kein Ende (W68a, `_zug-fristen.js`): `_switchTurnInner` ruft uns dort nicht auf.
//    Der Eintrag wird VOR dem Wirken verbraucht.
//  • Bedingungen werden erst JETZT geprueft („if that Hero is not defeated and that Spell is still deleted"): der Held lebt (derselbe Held im selben Slot),
//    der Zauber liegt in diesem Moment im Geloescht-Stapel seines Besitzers — gleich, ob er dazwischen den Stapel verlassen hat und wieder dort liegt.
//  • Wirken: der Zauber wird still aus dem Geloescht-Stapel genommen und ueber `_castSpellImmediately` gewirkt (Wegwerf-Pool, `alsZusatzaktion`,
//    OHNE Stufen-/Status-/Phasenpruefung, OHNE Wisdom-Abwuerfe). Das Wirken ist PFLICHT: `zwangBeginnen` macht jede Zielwahl und
//    Abfrage des Zaubers unabbrechbar. Gelingt der Guss nicht (kein legales Ziel), geht die Karte still zurueck in den Geloescht-Stapel.
//    Ist die eigene Spielbedingung des Spells nicht erfuellt (`spellPlayCondition`/`canPlayWithHero`), wird er gar nicht erst gewirkt und bleibt geloescht.
// ═══════════════════════════════════════════════════════════════════

const { loadCardEffect } = require('./_loader');
const { spielfrageNichtAusHand } = require('./_hand-resolve');
const { ausGeloeschtEntnehmen, inGeloeschtZurueck } = require('./_hell-circles-shared');

const KEY = '_verzoegerteZauber';

/**
 * Einen verzoegerten Zauber vormerken.
 * @param {object} engine
 * @param {object} e  { kind, quelle, zugspieler, spellName, pileOwnerPi, castPi, wirkerSeite, heroIdx }
 */
function vormerken(engine, e) {
  const gs = engine.gs;
  if (!Array.isArray(gs[KEY])) gs[KEY] = [];
  const hero = gs.players[e.wirkerSeite]?.heroes?.[e.heroIdx];
  gs[KEY].push({
    kind: e.kind, quelle: e.quelle || null,
    zugspieler: e.zugspieler, armedOnTurn: gs.turn,
    spellName: e.spellName, pileOwnerPi: e.pileOwnerPi ?? e.castPi,
    castPi: e.castPi, wirkerSeite: e.wirkerSeite, heroIdx: e.heroIdx, heroName: hero?.name || null,
    ...(Number.isInteger(e.gegner) ? { gegner: e.gegner } : {}),   // Skill Test: gegen wen der Spell angesagt war
  });
  engine.log('spell_delayed', { kind: e.kind, spell: e.spellName, hero: hero?.name || null, firesAtEndOfTurnOf: e.zugspieler, armedOnTurn: gs.turn });
}

/** Eintraege, die jetzt (Ende des laufenden Zuges) faellig sind. */
function faellige(gs) {
  const liste = gs[KEY];
  if (!Array.isArray(liste) || !liste.length) return [];
  return liste.filter(e => e.zugspieler === gs.activePlayer && gs.turn > e.armedOnTurn);
}

/** Am Zugende aufrufen (`_switchTurnInner`, nur bei einem echten Zug). */
async function faelligAbarbeiten(engine) {
  const gs = engine.gs;
  if (gs.result) return;
  const dran = faellige(gs);
  if (!dran.length) return;
  gs[KEY] = gs[KEY].filter(e => !dran.includes(e));   // verbrauchen, bevor etwas passiert
  for (const e of dran) {
    if (gs.result) return;
    try { await ausfuehren(engine, e); }
    catch (err) {
      console.error(`[Verzoegerter Zauber] ${e.spellName}:`, err.message);
      engine.log('delayed_spell_error', { spell: e.spellName, reason: String(err.message || '').slice(0, 200) });
    }
  }
}

/**
 * Die eigene Spielbedingung des Spells („You cannot play … on 2 consecutive turns", „can only be used by a Hero that …", ein mögliches Ziel, zahlbare Kosten) gilt auch hier: aufgehoben sind nur Stufe,
 * negative Status und Aktionssperren (Spielgestalter 14.12.2026: jeder Effekt-Guss achtet die Bedingungen des Spells).
 */
function eigeneBedingungErfuellt(engine, script, wirkerPi, e) {
  const gs = engine.gs, cd = engine._getCardDB()[e.spellName];
  try {   // die Karte liegt nicht auf der Hand und braucht keine eigene offene Action
    return spielfrageNichtAusHand(gs.players[wirkerPi], () => engine.spielbedingungErfuellt(script, wirkerPi, true)
      && (typeof script.canPlayWithHero !== 'function' || !!script.canPlayWithHero(gs, wirkerPi, e.heroIdx, cd, engine)));
  } catch (err) { console.error(`[Verzoegerter Zauber] Bedingung ${e.spellName}:`, err.message); }
  return true;
}

async function ausfuehren(engine, e) {
  const gs = engine.gs;
  const hero = gs.players[e.wirkerSeite]?.heroes?.[e.heroIdx];
  // ★ Spielgestalter 23.12.2026: „that Hero immediately performs that Spell" — wurde der Hero inzwischen übernommen, wirkt ihn sein NEUER Kontrolleur (Karte bleibt die ihres Besitzers).
  const wirkerPi = engine.heroSideOf(e.wirkerSeite, hero);
  const castPs = gs.players[wirkerPi];
  const log = (grund) => engine.log('delayed_spell_skipped', { kind: e.kind, spell: e.spellName, reason: grund });
  // „if that Hero is not defeated" — W85b: ein Aufstieg/Abstieg aendert den NAMEN der Heldenstelle, der Held ist aber derselbe und nicht besiegt (vorher: Zauber verfiel mit `hero_gone`).
  // Ein ANDERER Held in der Stelle (Quetzahuitl ersetzt den sterbenden Helden) ist dagegen nicht „that Hero": gleicher Name, oder einer der beiden Namen ist ein Ascended Hero.
  const db = engine._getCardDB();
  const gleicherHeld = !e.heroName || hero?.name === e.heroName || db[hero?.name]?.cardType === 'Ascended Hero' || db[e.heroName]?.cardType === 'Ascended Hero';
  if (!castPs || !hero?.name || hero.hp <= 0 || !gleicherHeld) return log('hero_gone');
  // „and that Spell is still deleted" — jetzt, im Geloescht-Stapel des Besitzers
  // (Besitzer des Stapels: der eingetragene, sonst der Zaubernde — eine gestohlene Karte landet im Stapel ihres BESITZERS.)
  const pileOwnerPi = [e.pileOwnerPi, e.castPi].find(i => i != null && (gs.players[i]?.deletedPile || []).includes(e.spellName));
  if (pileOwnerPi == null) return log('not_deleted_anymore');
  const script = loadCardEffect(e.spellName);
  if (!script?.hooks?.onPlay) return log('not_performable');   // Reaktionen/Surprises haben keinen Wirkungsrumpf — der Zauber bleibt gelöscht
  // Skill Test: gegen den Gegner, gegen den der Spell angesagt war; ist er inzwischen ausgeschieden, wählt der Wirker neu
  return engine.alsKarte(wirkerPi, e.spellName, () => wirken(engine, e, { wirkerPi, castPs, hero, log, pileOwnerPi, script }), { gegner: e.gegner, haelt: true });
}

async function wirken(engine, e, { wirkerPi, castPs, hero, log, pileOwnerPi, script }) {
  const gs = engine.gs;
  if (!eigeneBedingungErfuellt(engine, script, wirkerPi, e)) {
    await engine.zeigeFizzle(e.spellName, { playerIdx: wirkerPi, grund: 'cannot_cast_now' });
    return log('own_condition_not_met');
  }
  if (!(await ausGeloeschtEntnehmen(engine, pileOwnerPi, e.spellName, e.quelle))) return log('take_failed');

  // Bild: der verzoegerte Zauber kehrt zurueck — Ghostly Warning: der Geist gibt ihn frei; Atta: die Buecher schlagen auf (`play_zone_animation`, Hero als Anker).
  engine._broadcastEvent('play_zone_animation', { type: e.kind === 'atta' ? 'atta_books' : 'ghostly_warning', owner: e.wirkerSeite, heroIdx: e.heroIdx, zoneSlot: -1, phase: 'return' });
  engine.sync();
  await engine._delay(700);
  engine.log('delayed_spell_cast', { kind: e.kind, player: castPs.username, hero: hero.name, spell: e.spellName });

  let res = null;
  const pool = [e.spellName];   // die EINE entnommene Kopie: liegt sie nach dem Guss noch hier, ist sie nirgendwo sonst angekommen
  engine.zwangBeginnen(wirkerPi);   // Pflicht: kein Abbrechen
  const _verzVorher = gs._verzoegertWirkt;
  const _trotzVorher = gs._verzoegertTrotz;
  gs._verzoegertTrotz = { name: e.spellName, pi: wirkerPi, seite: e.wirkerSeite, heroIdx: e.heroIdx };   // „in spite of any negative status effects": auch Blinded und Androphobia (`_blindAusgenommen`)
  gs._verzoegertWirkt = wirkerPi;   // W85c: Sofort-Güsse INNERHALB (Chaos Magic) prüfen weder „am Zug" noch die Phase des Wirkers
  try {
    res = await engine._castSpellImmediately(wirkerPi, e.heroIdx, e.spellName, {
      fromZone: 'hand', pool, poolIndex: 0, by: e.quelle || e.spellName,
      alsZusatzaktion: true, heroOwner: e.wirkerSeite, ohneWisdom: true, kartenBesitzer: pileOwnerPi,
    });
  } finally { engine.zwangBeenden(); if (_trotzVorher === undefined) delete gs._verzoegertTrotz; else gs._verzoegertTrotz = _trotzVorher; if (_verzVorher === undefined) delete gs._verzoegertWirkt; else gs._verzoegertWirkt = _verzVorher; }
  const gewirkt = !!res && !res.cancelled;
  if (!gewirkt) {
    // Der Guss kam nicht zustande (kein legales Ziel, Fehler): die Karte geht still zurück in den Gelöscht-Stapel. Gefragt ist die entnommene Kopie, nicht der Name — eine zweite Kopie im Stapel ist eine andere Karte.
    if (pool.length) inGeloeschtZurueck(engine, pileOwnerPi, e.spellName);
    log('cast_failed');
  }
  engine.sync();
}

module.exports = { vormerken, faelligAbarbeiten, faellige, KEY };
