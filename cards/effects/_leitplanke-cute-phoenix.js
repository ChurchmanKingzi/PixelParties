// ═══════════════════════════════════════════
//  CPU-LEITPLANKE: Cute Phoenix über Cute Bird
//
//  Gilt für jedes Deck, das "Cute Bird" UND "Cute Phoenix" spielt. Cute
//  Phoenix ist die zentrale Siegbedingung; das Deck soll ihn so schnell wie
//  möglich auf das Brett bringen (Spielgestalter-Vorgabe, Ablauf je Zug):
//
//    Kann ich Cute Phoenix beschwören?  → Ja: tu es!
//    Nein: habe ich Cute Phoenix draußen? → Ja: etwas anderes tun.
//    Nein: habe ich Cute Bird draußen?    → Ja: töte ihn, falls möglich!
//    Nein: beschwöre ihn und töte ihn DANN, falls möglich!
//
//  Ziel: der erste Phoenix bequem im eigenen dritten Zug, mit guter Hand früher.
//
//  Cute Bird: „When this Creature is defeated, you may discard 2 cards from
//  your hand to immediately place a "Cute Phoenix" from your deck into the
//  same Support Zone." — sein Tod lohnt sich nur, wenn danach wirklich ein
//  Phoenix kommt (`vogelTodLohnt`): Phoenix im Deck, keiner unter eigener
//  Kontrolle, 2 Handkarten für die Kosten, der Held seiner Spalte lebt.
//
//  Umsetzung:
//    vorrang 'heldEffekt'    Cute Annoyance Mini (3), solange sie Bird (oder einen beschwörbaren
//                            Phoenix) holen und sofort beschwören kann — schon im ersten Zug
//    vorrang 'karte'         Cute Phoenix (3) vor allem; Cute Bird (2), wenn weder
//                            Phoenix noch Bird draußen sind; Gravedigger Slap (2),
//                            wenn er den eigenen Bird tötet und das sich lohnt
//    vorrang 'kreaturEffekt' Field Cannon (2), solange ein Bird zu töten ist
//    ziel                    freiwilliger eigener Schaden (Field Cannon, Gravedigger Slap,
//                            Skull Necklace, jede Wahl mit `baseDamage`): der eigene Bird,
//                            wenn der Treffer ihn tötet und sich lohnt — außer der Treffer
//                            würde stattdessen einen gegnerischen Helden besiegen (dann
//                            entscheiden die gelernten Werte)
//    zielAnpassen / antwort  erzwungene Wahl eigener Ziele: nur noch, wo die allgemeine Rangfolge (`_cpu-eigenschaden.js`,
//                            Spielgestalter 8.12.2026: Tod nützt → immun → Tod abwendbar → kleinster Wert) nicht greift
//                            (Prompt ohne Schadensangabe); sie kennt Bird (`todNuetzt`) und Phoenix (`todAbwendbar`) selbst.
//                            Sonst: Bird hinein, solange kein Phoenix draußen ist; Phoenix heraus
//    abwurfWert              Abwurf-Reihenfolge: Skull Necklace tötet den Bird (sofort bzw. als
//                            Zusatz-Kosten von Mini) oder wird wie Gravedigger Slap für ihn aufgehoben; Karten mit
//                            Abwurf-Effekt (Glass of Marbles, Cute Cat, Cute Dog) und Kreaturen
//                            ohne Kopie in der Ablage zuerst; Cute Dog nie als Kosten des Birds
//                            (er beschwört sich in die Zone, die der Phoenix braucht)
//    antwort                 Mini sucht Phoenix (beschwörbar) bzw. Bird und beschwört ihn sofort;
//                            höchstens EIN Phoenix wird je Partie gezielt aus dem Deck geholt
//                            (Mini, Cute Dog, Magnetic Potion), damit der Bird Ziele behält;
//                            Magnetic Potion holt Skull Necklace / Bird; Heinz wirft nichts ab,
//                            was der Plan braucht; Monia rettet einen eigenen Phoenix IMMER;
//                            Dog/Bunny beschwören sich nicht, solange der Bird-Phoenix seine
//                            Zone braucht (`engine._phoenixPlatz`, gesetzt von cute-bird.js)
//    veto / antwort          Deck nicht leerziehen: bei ≤ 25 Karten im Deck werfen Inventing, Frolake,
//                            Gigantisaur, Cute Dog und Heinz nur noch neue Kreaturen bzw. Karten mit
//                            Abwurf-Effekt ab; Elixir of Quickness, Populated Island Turtle und Cute Cat
//                            (mahlt 3) ruhen
//    vogelTodLohnt           Bird wird proaktiv nur getötet, wenn danach 2 Handkarten für den Phoenix bleiben
//    bewertung               gerade Handkartenzahl ≥ 2 (Futter für Phoenix/Bird) ist etwas wert
//    Phoenix auf der Hand    (Spielgestalter 8.12.2026: Mini warf mit Summoning Magic 3 den beschwörbaren Phoenix ab, um
//                            Bird zu holen) Liegt ein beschwörbarer Phoenix auf der Hand, hat er Vorrang: kein Mini-
//                            und kein Bird-Vorrang, Mini ruht, solange sie nur mit dem Phoenix bezahlen könnte, ihre
//                            Sofort-Beschwörung des Birds unterbleibt in dem Fall, und der Phoenix ist als Abwurf tabu
//                            (ABWURF_PHOENIX_HAND), außer es liegt eine zweite Kopie auf der Hand
//    Phoenix bald beschwörbar (Spielgestalter 14.12.2026) derselbe Abwurf-Schutz, wenn Summoning Magic 3 noch fehlt, aber bald
//                            erreichbar ist (`phoenixStufeBald`: Lücke mit SM/Performance der Hand schließbar, oder nur 1 Stufe
//                            fehlt und eine SM liegt im Deck); die Vorrang-Regeln (Mini/Bird) bleiben beim „jetzt beschwörbar"
//    Phoenix-Reserve         Liegt schon ein Phoenix in der Ablage, zählt ein weiterer dort nicht mehr: die letzte
//                            Kopie der Hand bleibt als Reserve (ABWURF_PHOENIX_RESERVE), falls der auf dem Brett fällt
//    handwert                Elixir of Quickness bei dünnem Deck: ruht ohnehin (veto) — dann nur noch Futter (8)
//    Schutz der Hand         (Messung 8.12.2026, Abwürfe nach Quelle) GESCHÜTZT sind der einzige beschwörbare Phoenix
//                            der Hand und Elixir of Quickness, solange er getrunken werden darf (Deck > 25). Eigene
//                            Aktionen mit Abwurf-Kosten (Kartentext „discard a/1/up to …": Inventing, Training, Mini,
//                            Cute Dog, Heinz …) warten, solange sie nur noch mit geschützten Karten bezahlt werden
//                            könnten; Minis Sofort-Beschwörung des Birds ebenso. Monia schützt fremde Ziele nicht,
//                            wenn sie dafür den einzigen beschwörbaren Phoenix abwerfen müsste.
//    antwort                 Phoenix-Wiederbelebung fast immer: nur nicht, wenn die zwei billigsten Handkarten
//                            nach gelernten Werten zusammen mehr als PHOENIX_WIEDERBELEBUNG_WERT wert sind
// ═══════════════════════════════════════════

'use strict';

const EigenSchaden = require('./_cpu-eigenschaden');
const Aufbau = require('./_leitplanke-cute-aufbau');   // Handreserve: Bird stirbt nur, wenn danach 2 Karten für Phoenix bleiben

const BIRD = 'Cute Bird';
const PHOENIX = 'Cute Phoenix';
const MINI = 'Cute Annoyance Mini';
const FIELD_CANNON = 'Field Cannon';
const GRAVEDIGGER = 'Gravedigger Slap';
const SKULL = 'Skull Necklace';
const GLASS = 'Glass of Marbles';
const CAT = 'Cute Cat';
const DOG = 'Cute Dog';
const BUNNY = 'Cute Bunny';
const HEINZ = 'Visionary Genius Heinz';
const MAGNET = 'Magnetic Potion';
const BOTTLED = 'Bottled Lightning';
const GRAVEDIGGER_JE_KREATUR = 40;
const SKULL_SCHADEN = 50;
const BIRD_KOSTEN = 2;

const VORRANG_PHOENIX = 3;
const VORRANG_BIRD = 2;
const VORRANG_TOETEN = 2;
const VORRANG_MINI = 3;

/** Höchstens so viele Phoenix holt die CPU je Partie GEZIELT aus dem Deck (der Bird braucht dort Ziele). */
const PHOENIX_SUCHE_MAX = 1;

// Abwurf-Zuschläge (Einheiten des Abwurf-Bewerters: Seltenheit 25/100, Behalte-Hinweis 150).
const ABWURF_BIRD_TOETEN = -80;   // Skull Necklace, der jetzt den eigenen Bird tötet
const ABWURF_AUFHEBEN = 45;       // Skull Necklace / Bird / beschwörbarer Phoenix für den Plan behalten
const ABWURF_EFFEKT = -15;        // Karte mit eigenem Abwurf-Effekt
const ABWURF_NEUE_KREATUR = -10;  // Kreatur ohne Kopie in der Ablage (Phoenix-/Gravedigger-Schaden)
const ABWURF_ZONE_BESETZT = 80;
const ABWURF_PHOENIX_RESERVE = 160;  // Phoenix schon in der Ablage: die letzte Kopie der Hand als Reserve behalten (≥ 150: auch freiwillige Abwürfe wie Frolake hören vor ihr auf)
const ABWURF_PHOENIX_HAND = 300;   // der einzige beschwörbare Phoenix auf der Hand: nie als Kosten, solange es andere Karten gibt
const ZIEH_TRANK_DUENN_WERT = 8;   // Elixir of Quickness, wenn er wegen dünnen Decks ruht   // Cute Dog als Kosten des Birds: er nähme dem Phoenix die Zone

// Deck-Ausdünnen (Spielgestalter-Vorgabe): Zieh-/Abwurf-Effekte nur, solange das eigene Deck ÜBER 25 Karten hat — oder
// wenn die abgeworfenen Karten NEUE Kreaturen für Phoenix' Zählung sind bzw. einen eigenen Abwurf-Effekt haben.
const DUENN_SCHWELLE = 25;
const ABWURF_EFFEKT_KARTEN = new Set([SKULL, GLASS, CAT, DOG]);
const TURTLE = 'Populated Island Turtle';
const GIGANTISAUR = 'Gigantisaur Triceras';
const ZIEH_TRAENKE = new Set(['Elixir of Quickness']);
const KOSTEN_ARTEN = new Set(['karte', 'faehigkeit', 'heldEffekt', 'kreaturEffekt']);

// Gerade Handkartenzahl ≥ 2 am Zugende als Phoenix-/Bird-Futter (je 2 Karten): weicher Anreiz im Evaluator.
const HAND_GERADE_BONUS = 12;
// Phoenix-Wiederbelebung (2 Handkarten): sehr hoher Wert — sie unterbleibt nur, wenn die zwei billigsten Handkarten
// nach den GELERNTEN Kartenwerten (Deck-Profil) zusammen noch mehr wert sind.
const PHOENIX_WIEDERBELEBUNG_WERT = 150;

const cardDB = (engine) => (typeof engine._getCardDB === 'function' ? engine._getCardDB() : {}) || {};
const istKreatur = (cd) => !!cd && String(cd.cardType || '').split('/').includes('Creature');

function gilt(engine, pi) {
  const ps = engine.gs?.players?.[pi];
  if (!ps) return false;
  const alle = [...(ps.mainDeck || []), ...(ps.hand || [])];
  return alle.includes(BIRD) && alle.includes(PHOENIX);
}

// ── Lage ──────────────────────────────────────────────────────────
function eigene(engine, pi, name) {
  return (engine.cardInstances || []).filter(c => c && c.zone === 'support' && c.name === name
    && (c.controller ?? c.owner) === pi && !c.faceDown);
}
function phoenixDraussen(engine, pi) {
  if (typeof engine.nurEinerSchonKontrolliert === 'function') {
    try { return !!engine.nurEinerSchonKontrolliert(pi, PHOENIX); } catch { /* unten */ }
  }
  return eigene(engine, pi, PHOENIX).length > 0;
}
function phoenixImDeck(engine, pi) { return (engine.gs.players[pi]?.mainDeck || []).includes(PHOENIX); }
function handOhneAufloesende(engine, pi) {
  const ps = engine.gs.players[pi];
  if (!ps) return 0;
  try { if (typeof engine._handIndizesOhneAufloesende === 'function') return engine._handIndizesOhneAufloesende(ps).length; } catch { /* unten */ }
  return (ps.hand || []).length;
}
function restHp(engine, inst) {
  return inst?.counters?.currentHp ?? cardDB(engine)[inst?.name]?.hp ?? 20;
}

/** Bringt der Tod dieses Birds jetzt einen Phoenix? `handAb`: Karten, die vorher noch die Hand verlassen. */
function vogelTodLohnt(engine, pi, inst, { handAb = 0 } = {}) {
  if (!inst || inst.name !== BIRD) return false;
  if (inst.counters?.negated || inst.counters?.nulled) return false;
  if (phoenixDraussen(engine, pi) || !phoenixImDeck(engine, pi)) return false;
  if (handOhneAufloesende(engine, pi) - handAb < BIRD_KOSTEN) return false;
  let feld = inst.owner;
  try { if (typeof engine.physicalSide === 'function') feld = engine.physicalSide(inst); } catch { /* Besitzer */ }
  const held = engine.gs.players[feld]?.heroes?.[inst.heroIdx];
  return !!held?.name && held.hp > 0;
}
/** Ein eigener Bird, dessen Tod jetzt einen Phoenix bringt (der mit der wenigsten Rest-HP), sonst null. */
function zuToetenderBird(engine, pi, opts) {
  const kandidaten = eigene(engine, pi, BIRD).filter(b => vogelTodLohnt(engine, pi, b, opts));
  kandidaten.sort((a, b) => restHp(engine, a) - restHp(engine, b));
  return kandidaten[0] || null;
}
/** Wie `zuToetenderBird`, aber freiwillig: nur, wenn im Zug des Gegners noch 2 Karten für die Wiederbelebung bleiben (oder Frolake auffüllt). */
function birdOpfer(engine, pi, { handAb = 0, aktion = false } = {}) {
  return Aufbau.toetenErlaubt(engine, pi, { handAb, aktion }) ? zuToetenderBird(engine, pi, { handAb }) : null;
}

/** Kann ein lebender eigener Held Cute Phoenix (Stufe) beschwören? */
function phoenixStufeErreichbar(engine, pi) {
  const cd = cardDB(engine)[PHOENIX];
  const ps = engine.gs.players[pi];
  if (!cd || !ps) return false;
  for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
    const h = ps.heroes[hi];
    if (!h?.name || !(h.hp > 0)) continue;
    try { if (engine.heroMeetsLevelReq?.(pi, hi, cd)) return true; } catch { /* weiter */ }
  }
  return false;
}

function gravediggerSchaden(engine, pi) {
  const db = cardDB(engine);
  const namen = new Set((engine.gs.players[pi]?.discardPile || []).filter(n => istKreatur(db[n])));
  return GRAVEDIGGER_JE_KREATUR * namen.size;
}

/** Bird-Weg offen: kein Phoenix unter eigener Kontrolle, aber noch einer im Deck. */
function birdWegOffen(engine, pi) { return !phoenixDraussen(engine, pi) && phoenixImDeck(engine, pi); }
function birdErreichbar(engine, pi) {
  const ps = engine.gs.players[pi];
  return eigene(engine, pi, BIRD).length > 0 || (ps?.hand || []).includes(BIRD) || (ps?.mainDeck || []).includes(BIRD);
}
const anzahl = (liste, name) => (liste || []).filter(n => n === name).length;

/** Darf noch ein Phoenix GEZIELT aus dem Deck geholt werden? Einer je Partie, und mindestens einer bleibt für den Bird. */
function phoenixSucheErlaubt(engine, pi) {
  const ps = engine.gs.players[pi];
  if (!ps) return false;
  return (ps._lpPhoenixGesucht || 0) < PHOENIX_SUCHE_MAX && anzahl(ps.mainDeck, PHOENIX) >= 2;
}
function phoenixGesucht(engine, pi) {
  const ps = engine.gs.players[pi];
  if (ps && !engine._inMctsSim) ps._lpPhoenixGesucht = (ps._lpPhoenixGesucht || 0) + 1;
}
/** Ein Phoenix auf der Hand, der beschworen werden kann, ist die Siegbedingung — sonst totes Gewicht. */
/** Liegt ein Phoenix auf der Hand, den ein eigener Held beschwören kann (und noch keiner draußen)? Dann kommt ER, nicht der Bird. */
function phoenixAufHand(engine, pi) {
  const hand = engine.gs.players[pi]?.hand || [];
  return hand.includes(PHOENIX) && !phoenixDraussen(engine, pi) && phoenixStufeErreichbar(engine, pi);
}
/**
 * Spielgestalter 14.12.2026: auch ein Phoenix, dessen Stufe (Summoning Magic 3) noch FEHLT, aber BALD erreichbar ist, bleibt auf der Hand.
 * Bald = ein lebender Held schließt die Lücke mit den Summoning-Magic-/Performance-Karten der Hand, oder ihm fehlt nur noch EINE Stufe und
 * eine Summoning Magic liegt noch im Deck.
 */
function phoenixStufeBald(engine, pi) {
  const ps = engine.gs.players[pi];
  const cd = cardDB(engine)[PHOENIX];
  if (!ps || !cd) return false;
  const schule = cd.spellSchool1 || 'Summoning Magic';
  const ziel = Number(cd.level) || 3;   // stufe-ok: Kreatur Phoenix
  const hand = ps.hand || [];
  const aufHand = hand.filter(n => n === schule || n === 'Performance').length;
  const imDeck = (ps.mainDeck || []).includes(schule);
  for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
    const h = ps.heroes[hi];
    if (!h?.name || !(h.hp > 0)) continue;
    let lvl = 0;
    try { lvl = Number(engine.heroSchoolLevel(schule, pi, hi)) || 0; } catch { lvl = 0; }
    const luecke = ziel - lvl;
    if (luecke <= 0) return true;
    const zonen = ps.abilityZones?.[hi] || [];
    if (lvl === 0 && !zonen.some(z => !z || z.length === 0) && zonen.length >= 3) continue;   // kein Platz für den ersten Stapel
    if (luecke <= aufHand || (luecke === 1 && imDeck)) return true;
  }
  return false;
}
/** Phoenix der Hand als Abwurf tabu: beschwörbar oder bald beschwörbar (`phoenixStufeBald`), solange keiner draußen ist. */
function phoenixHandBehalten(engine, pi) {
  const hand = engine.gs.players[pi]?.hand || [];
  return hand.includes(PHOENIX) && !phoenixDraussen(engine, pi) && (phoenixStufeErreichbar(engine, pi) || phoenixStufeBald(engine, pi));
}
/** Liegt schon ein Phoenix in der Ablage? Dann füttert ein weiterer nichts mehr — eine Kopie der Hand bleibt als Reserve. */
function reserveNoetig(engine, pi) { return (engine.gs.players[pi]?.discardPile || []).includes(PHOENIX); }

// ── Schutz der Hand ───────────────────────────────────────────────
/** Soll diese Handkarte nicht als Kosten gehen? Der einzige beschwörbare Phoenix; Quickness, solange er getrunken werden darf. */
function geschuetzt(engine, pi, name, { nurPhoenix = false } = {}) {
  if (name === PHOENIX) return anzahl(engine.gs.players[pi]?.hand, PHOENIX) === 1 && (phoenixHandBehalten(engine, pi) || reserveNoetig(engine, pi));
  if (!nurPhoenix && ZIEH_TRAENKE.has(name)) return !deckDuenn(engine, pi);
  return false;
}
/** Handkarten, mit denen gerade bezahlt werden könnte (ohne die Karte, die sich auflöst). */
function zahlerNamen(engine, pi) {
  const ps = engine.gs.players[pi];
  if (!ps) return [];
  let idx = null;
  try { if (typeof engine._handIndizesOhneAufloesende === 'function') idx = engine._handIndizesOhneAufloesende(ps); } catch { idx = null; }
  if (!Array.isArray(idx)) idx = (ps.hand || []).map((_, i) => i);
  return idx.map(i => ps.hand[i]).filter(Boolean);
}
function freieZahler(engine, pi, opts) { return zahlerNamen(engine, pi).filter(n => !geschuetzt(engine, pi, n, opts)).length; }
function geschuetzteAufHand(engine, pi, opts) { return zahlerNamen(engine, pi).some(n => geschuetzt(engine, pi, n, opts)); }

/** Kostet diese Aktion einen eigenen Abwurf (Kartentext „discard a/1/up to … card")? Bird und Phoenix zahlen erst beim Tod. */
const _wirftAb = new Map();
function wirftAb(engine, name) {
  if (!name || name === BIRD || name === PHOENIX) return false;
  if (_wirftAb.has(name)) return _wirftAb.get(name);
  const ja = /\bdiscard (a|an|\d+|one|two|three|up to|any number|as many)\b/i.test(String(cardDB(engine)[name]?.effect || ''));
  _wirftAb.set(name, ja);
  return ja;
}

function phoenixSuchenLohnt(engine, pi) {
  const hand = engine.gs.players[pi]?.hand || [];
  return !phoenixDraussen(engine, pi) && !hand.includes(PHOENIX) && phoenixStufeErreichbar(engine, pi) && phoenixSucheErlaubt(engine, pi);
}

/** Eigenes Deck bei höchstens 25 Karten: ab hier dünnt die CPU es nur noch für Phoenix-Futter aus. */
function deckDuenn(engine, pi) { return (engine.gs.players[pi]?.mainDeck || []).length <= DUENN_SCHWELLE; }
/** Zählt der Abwurf dieser Karte für Phoenix (neuer Kreaturen-Name in der Ablage) oder hat sie einen eigenen Abwurf-Effekt? */
function abwurfLohnt(engine, pi, name, schon = []) {
  if (ABWURF_EFFEKT_KARTEN.has(name)) return true;
  if (!istKreatur(cardDB(engine)[name])) return false;
  return !(engine.gs.players[pi]?.discardPile || []).includes(name) && !schon.includes(name);
}
function handWert(engine, pi, name) {
  try { const v = engine._cpuEstimateHandValue?.(pi, name); if (Number.isFinite(v)) return v; } catch { /* Standard */ }
  return 15;
}

function miniIndex(engine, pi) {
  const ps = engine.gs.players[pi];
  return (ps?.heroes || []).findIndex(h => h?.name === MINI && h.hp > 0);
}
function heldKannBeschwoeren(engine, pi, hi, name) {
  const cd = cardDB(engine)[name];
  if (!cd || hi < 0) return false;
  try { return !!engine.heroMeetsLevelReq?.(pi, hi, cd); } catch { return false; }
}

// ── Vorrang ───────────────────────────────────────────────────────
function vorrang(engine, pi, aktion) {
  const name = aktion?.cardName;
  if (aktion?.art === 'heldEffekt') {
    // Mini: 1 Karte für die Suche, 1 für die sofortige Beschwörung — Bird schon im ersten Zug.
    if (name !== MINI || phoenixDraussen(engine, pi) || handOhneAufloesende(engine, pi) < 2) return 0;
    if (phoenixAufHand(engine, pi)) return 0;   // der Phoenix der Hand kommt selbst — Mini nicht vorziehen
    const ps = engine.gs.players[pi];
    const hi = Number.isInteger(aktion.heroIdx) ? aktion.heroIdx : miniIndex(engine, pi);
    if (phoenixSuchenLohnt(engine, pi) && (ps.mainDeck || []).includes(PHOENIX) && heldKannBeschwoeren(engine, pi, hi, PHOENIX)) return VORRANG_MINI;
    if (birdWegOffen(engine, pi) && (ps.mainDeck || []).includes(BIRD) && !(ps.hand || []).includes(BIRD)
        && eigene(engine, pi, BIRD).length === 0 && heldKannBeschwoeren(engine, pi, hi, BIRD)) return VORRANG_MINI;
    return 0;
  }
  if (aktion?.art === 'karte') {
    if (name === PHOENIX && !phoenixDraussen(engine, pi)) return VORRANG_PHOENIX;
    if (name === BIRD && birdWegOffen(engine, pi) && !phoenixAufHand(engine, pi)
        && eigene(engine, pi, BIRD).length === 0
        && handOhneAufloesende(engine, pi) - 1 >= BIRD_KOSTEN) return VORRANG_BIRD;   // Bird selbst verlässt die Hand
    if (name === GRAVEDIGGER) {
      const bird = birdOpfer(engine, pi, { handAb: 1, aktion: true });   // der Slap selbst verlässt die Hand
      if (bird && gravediggerSchaden(engine, pi) >= restHp(engine, bird)) return VORRANG_TOETEN;
    }
    return 0;
  }
  if (aktion?.art === 'kreaturEffekt' && name === FIELD_CANNON && birdOpfer(engine, pi)) return VORRANG_TOETEN;
  return 0;
}

// ── Veto: Deck nicht leerziehen ───────────────────────────────────
function veto(engine, pi, aktion) {
  const name = aktion?.cardName;
  // Abwurf-Kosten nie mit geschützten Karten (einziger beschwörbarer Phoenix, trinkbarer Quickness) bezahlen: dann wartet die Aktion.
  if (KOSTEN_ARTEN.has(aktion?.art) && wirftAb(engine, name) && geschuetzteAufHand(engine, pi)) {
    const selbst = aktion.art === 'karte' && zahlerNamen(engine, pi).includes(name) && !geschuetzt(engine, pi, name) ? 1 : 0;   // die Karte selbst verlässt die Hand
    if (freieZahler(engine, pi) - selbst < 1) return true;
  }
  if (!deckDuenn(engine, pi)) return false;
  const hand = engine.gs.players[pi]?.hand || [];
  if (aktion?.art === 'trank') return ZIEH_TRAENKE.has(name);
  if (aktion?.art === 'karte') return name === CAT;   // Cute Cat mahlt 3 Karten
  if (aktion?.art === 'kreaturEffekt') {
    if (name === TURTLE) return true;
    if (name === GIGANTISAUR) return !hand.some(n => abwurfLohnt(engine, pi, n));
    return false;
  }
  if (aktion?.art === 'heldEffekt' && name === HEINZ) return !hand.some(n => abwurfLohnt(engine, pi, n));
  return false;
}

// ── Stellung: gerade Handkartenzahl ≥ 2 ───────────────────────────
// ── Handwert: ruhender Zieh-Trank ─────────────────────────────────
function handwert(engine, pi, name) {
  if (ZIEH_TRAENKE.has(name) && deckDuenn(engine, pi)) return ZIEH_TRANK_DUENN_WERT;
  return undefined;
}

function bewertung(engine, pi) {
  const n = (engine.gs.players[pi]?.hand || []).length;
  return n >= 2 && n % 2 === 0 ? HAND_GERADE_BONUS : 0;
}

// ── Zielwahl ──────────────────────────────────────────────────────
/** Schaden der Wahl: `baseDamage` (promptDamageTarget), `damage` (Gathering Storm), Skull Necklace 50, Gravedigger Slap. */
function schadenDerWahl(engine, pi, config) {
  if (Number.isFinite(config?.baseDamage) && config.baseDamage > 0) return config.baseDamage;
  if (Number.isFinite(config?.damage) && config.damage > 0) return config.damage;
  const titel = config?.title || config?.source;
  if (titel === SKULL) return SKULL_SCHADEN;
  if (titel === GRAVEDIGGER) return gravediggerSchaden(engine, pi);
  return 0;
}
function zielVon(validTargets, inst) {
  return (validTargets || []).find(x => x && (x.cardInstance?.id === inst.id
    || (x.cardName === inst.name && x.type !== 'hero' && x.heroIdx === inst.heroIdx && (x.slotIdx ?? x.zoneSlot) === inst.zoneSlot)));
}
function zielHp(engine, t) {
  if (!t) return 0;
  if (t.type === 'hero') return engine.gs.players[t.owner]?.heroes?.[t.heroIdx]?.hp || 0;
  const inst = t.cardInstance || (engine.cardInstances || []).find(c => c.zone === 'support' && c.heroIdx === t.heroIdx
    && c.zoneSlot === (t.slotIdx ?? t.zoneSlot) && engine.physicalSide?.(c) === t.owner);
  return inst ? restHp(engine, inst) : (cardDB(engine)[t.cardName]?.hp ?? 0);
}
/** Würde der Treffer stattdessen einen gegnerischen Helden besiegen? Dann ist der Bird nicht selbstverständlich. */
function gegnerHeldFaellt(engine, pi, validTargets, schaden) {
  return (validTargets || []).some(t => t && t.type === 'hero' && t.owner !== pi && (() => { const hp = zielHp(engine, t); return hp > 0 && hp <= schaden; })());
}
function logZiel(engine, titel) {
  if (!engine._inMctsSim && typeof engine.log === 'function') {
    try { engine.log('cpu_leitplanke', { leitplanke: 'cute-phoenix', karte: titel || null, ziel: BIRD }); } catch { /* Log ist Beiwerk */ }
  }
}

function ziel(engine, pi, { validTargets, config } = {}) {
  if (!Array.isArray(validTargets) || validTargets.length === 0) return undefined;
  if (config?.isHealing) return undefined;
  if ((config?.maxTotal ?? 1) > 1 || (config?.minRequired ?? 0) > 1) return undefined;   // nur Einzelziel-Wahlen
  const schaden = schadenDerWahl(engine, pi, config);
  if (schaden <= 0) return undefined;
  const titel = config?.title || config?.source;
  // Die Karte, die gerade aufgelöst wird, liegt evtl. noch in der Hand (`_handIndizesOhneAufloesende` rechnet sie heraus).
  const bird = birdOpfer(engine, pi, { aktion: titel === GRAVEDIGGER });
  if (!bird || schaden < restHp(engine, bird)) return undefined;
  const t = zielVon(validTargets, bird);
  if (!t || t.owner !== pi) return undefined;
  // Großer Bonus, kein Zwang: besiegt derselbe Treffer einen gegnerischen Helden, entscheiden Karte, Plan und gelernte Werte.
  if (gegnerHeldFaellt(engine, pi, validTargets, schaden)) return undefined;
  logZiel(engine, titel);
  return [t.id];
}

/** Erzwungene Wahl EIGENER Ziele (Gathering Storm u. ä.): Bird hinein, solange kein Phoenix draußen ist; Phoenix heraus. */
function zielAnpassen(engine, pi, { validTargets, config } = {}, picked) {
  if (!Array.isArray(picked) || picked.length === 0 || !Array.isArray(validTargets)) return undefined;
  if (config?.isHealing || config?.cancellable) return undefined;
  if (!validTargets.every(t => t && t.owner === pi)) return undefined;   // nur Wahlen unter eigenen Zielen
  if (EigenSchaden.gilt(engine, pi, validTargets, config)) return undefined;   // die allgemeine Rangfolge hat entschieden
  const schaden = schadenDerWahl(engine, pi, config);
  if (schaden <= 0) return undefined;
  const titel = config?.title || config?.source;
  let wahl = picked.slice();
  let geaendert = false;
  const frei = () => validTargets.filter(t => !wahl.includes(t.id));
  // Phoenix retten: nie in eine erzwungene Schadenswahl, solange es andere Ziele gibt.
  for (const ph of eigene(engine, pi, PHOENIX)) {
    const t = zielVon(validTargets, ph);
    if (!t || !wahl.includes(t.id)) continue;
    const ersatz = frei().filter(x => x.cardName !== PHOENIX).sort((a, b) => zielHp(engine, b) - zielHp(engine, a))[0];
    if (!ersatz) continue;
    wahl[wahl.indexOf(t.id)] = ersatz.id;
    geaendert = true;
  }
  // Bird hinein (sein Tod bringt den Phoenix; sonst ist er das billigste Opfer).
  if (!phoenixDraussen(engine, pi)) {
    const birds = eigene(engine, pi, BIRD).filter(b => !(b.counters?.negated || b.counters?.nulled))
      .sort((a, b) => (vogelTodLohnt(engine, pi, b) - vogelTodLohnt(engine, pi, a)) || (restHp(engine, a) - restHp(engine, b)));
    const bird = birds[0];
    const t = bird && zielVon(validTargets, bird);
    if (t && !wahl.includes(t.id)) {
      // Ersetzt wird zuerst ein Ziel, das der Treffer sonst töten würde, dann ein Held, sonst das letzte.
      const idx = (() => {
        const stirbt = wahl.findIndex(id => { const x = validTargets.find(v => v.id === id); return x && x.cardName !== BIRD && zielHp(engine, x) <= schaden; });
        if (stirbt >= 0) return stirbt;
        const held = wahl.map((id, i) => [validTargets.find(v => v.id === id), i]).filter(([x]) => x?.type === 'hero')
          .sort((a, b) => zielHp(engine, a[0]) - zielHp(engine, b[0]));
        return held.length ? held[0][1] : wahl.length - 1;
      })();
      wahl[idx] = t.id;
      geaendert = true;
      if (vogelTodLohnt(engine, pi, bird)) logZiel(engine, titel);
    }
  }
  return geaendert ? wahl : undefined;
}

/** Bottled Lightning (`chainTargetPick`, Schäden absteigend): Bird nimmt den letzten, kleinsten Treffer; Phoenix keinen. */
function kettenWahl(engine, pi, pd) {
  if (pd?.type !== 'chainTargetPick' || pd.title !== BOTTLED || Array.isArray(pd.steps)) return undefined;
  const ziele = pd.targets || [];
  const schaeden = pd.damages || [];
  if (ziele.length === 0 || schaeden.length === 0 || !ziele.every(t => t && t.owner === pi)) return undefined;
  if (schaeden.some(d => d > 0)) return undefined;   // allgemeine Rangfolge (`_cpu-eigenschaden.js`, `kettenWahl`)
  const n = Math.min(schaeden.length, ziele.length);
  const vogel = phoenixDraussen(engine, pi) ? null
    : eigene(engine, pi, BIRD).filter(b => !(b.counters?.negated || b.counters?.nulled)).map(b => zielVon(ziele, b)).find(Boolean);
  const phoenixZiele = new Set(eigene(engine, pi, PHOENIX).map(p => zielVon(ziele, p)?.id).filter(Boolean));
  if (!vogel && phoenixZiele.size === 0) return undefined;
  const rest = ziele.filter(t => t !== vogel && !phoenixZiele.has(t.id));
  const restN = Math.min(rest.length, vogel ? n - 1 : n);
  let vorn = [];
  if (restN > 0) {
    const proto = Object.getPrototypeOf(engine);
    const r = proto?._getCpuGenericResponse?.call(engine, { ...pd, targets: rest, damages: schaeden.slice(0, restN) }, pi);
    vorn = (r?.selectedTargets || []).slice(0, restN);
  }
  const auswahl = vogel ? [...vorn, vogel] : vorn;
  // Nicht genug andere Ziele: der Phoenix muss doch (ganz hinten, kleinster Treffer).
  for (const t of ziele) { if (auswahl.length >= n) break; if (!auswahl.includes(t)) auswahl.push(t); }
  if (vogel && vogelTodLohnt(engine, pi, vogel.cardInstance || eigene(engine, pi, BIRD)[0])) logZiel(engine, BOTTLED);
  return { selectedTargets: auswahl };
}

// ── Abwurf-Reihenfolge ────────────────────────────────────────────
/** Ist der Prompt der Zusatz-Abwurf von Mini, mit dem Cute Bird beschworen wird (die gesuchte Karte liegt zuletzt auf der Hand)? */
function istMiniBirdZusatz(engine, pi, pd) {
  if (pd?.costFor !== MINI || pd.costKind !== 'tutor') return false;
  const hand = engine.gs.players[pi]?.hand || [];
  const letzte = hand.length - 1;
  return hand[letzte] === BIRD && Array.isArray(pd.eligibleIndices) && !pd.eligibleIndices.includes(letzte);
}

function abwurfWert(engine, pi, name, pd) {
  const ps = engine.gs.players[pi];
  if (!ps || !name) return 0;
  const offen = birdWegOffen(engine, pi);
  const birdKosten = pd?.costFor === BIRD;
  const db = cardDB(engine);
  const neueKreatur = istKreatur(db[name]) && !(ps.discardPile || []).includes(name) ? ABWURF_NEUE_KREATUR : 0;
  if (name === SKULL) {
    if (offen && !birdKosten) {
      // Als Zusatz-Kosten von Mini trifft der Halsschmuck den gerade beschworenen Bird (der Abwurf-Effekt löst nach der Beschwörung aus).
      if (istMiniBirdZusatz(engine, pi, pd) && handOhneAufloesende(engine, pi) - 2 >= BIRD_KOSTEN && Aufbau.toetenErlaubt(engine, pi, { handAb: 2 })) return ABWURF_BIRD_TOETEN;
      if (birdOpfer(engine, pi, { handAb: 1 })) return ABWURF_BIRD_TOETEN;
      if (birdErreichbar(engine, pi)) return ABWURF_AUFHEBEN;
    }
    return ABWURF_EFFEKT;
  }
  if (name === BIRD) return offen && eigene(engine, pi, BIRD).length === 0 ? ABWURF_AUFHEBEN : neueKreatur;
  // Gravedigger Slap ist (mit Fighting 2) der schnellste Bird-Killer — nicht als Kosten verheizen, solange der Bird-Weg offen ist.
  if (name === GRAVEDIGGER) return offen && !birdKosten && birdErreichbar(engine, pi) ? ABWURF_AUFHEBEN : 0;
  if (name === PHOENIX) {
    // Kopien unter den WÄHLBAREN zählen: Monia wählt ihre 2 Kosten nacheinander, die erste Kopie liegt dann noch auf der Hand.
    const waehlbar = Array.isArray(pd?.eligibleIndices) ? pd.eligibleIndices.map(i => ps.hand[i]) : ps.hand;
    if (phoenixHandBehalten(engine, pi) && anzahl(waehlbar, PHOENIX) <= 1) return ABWURF_PHOENIX_HAND;
    // Spielgestalter 8.12.2026: liegt schon ein Phoenix in der Ablage, füttert ein weiterer dort nichts mehr (Phoenix zählt NAMEN) —
    // die letzte Kopie bleibt als Reserve auf der Hand, falls der auf dem Brett verloren geht. Weitere Kopien sind totes Gewicht.
    if (reserveNoetig(engine, pi) && anzahl(waehlbar, PHOENIX) <= 1) return ABWURF_PHOENIX_RESERVE;
    return phoenixStufeErreichbar(engine, pi) && !phoenixDraussen(engine, pi) ? ABWURF_AUFHEBEN : neueKreatur;
  }
  if (name === DOG) {
    if (birdKosten) return ABWURF_ZONE_BESETZT;
    const genutzt = ps._cuteDogDiscardSummonTurn === engine.gs.turn && ps._cuteDogDiscardSummonUsed;
    return genutzt ? neueKreatur : ABWURF_EFFEKT + neueKreatur;
  }
  if (name === GLASS || name === CAT) return ABWURF_EFFEKT + neueKreatur;
  return neueKreatur;
}

// ── Prompts ───────────────────────────────────────────────────────
/** Was soll Mini suchen? Phoenix, wenn er beschworen werden kann (einmal je Partie); sonst Bird, wenn noch keiner da ist. */
function miniZiel(engine, pi, namen) {
  if (phoenixDraussen(engine, pi)) return null;
  const hand = engine.gs.players[pi]?.hand || [];
  if (namen.includes(PHOENIX) && phoenixSuchenLohnt(engine, pi)) return PHOENIX;
  if (namen.includes(BIRD) && !hand.includes(BIRD) && eigene(engine, pi, BIRD).length === 0 && phoenixImDeck(engine, pi)) return BIRD;
  // Phoenix gesperrt (Limit, keine Stufe 3 — auf der Hand wäre er totes Gewicht): die Suche darf ihn nicht nehmen.
  if (namen.includes(PHOENIX)) {
    const ersatz = MINI_ERSATZ.filter(n => !(n === CAT && deckDuenn(engine, pi)));   // Cute Cat mahlt 3 — nicht bei dünnem Deck
    return ersatz.find(n => namen.includes(n)) || namen.find(n => n !== PHOENIX && !(n === CAT && deckDuenn(engine, pi))) || null;
  }
  return null;
}
const MINI_ERSATZ = [DOG, CAT, BUNNY, BIRD];
function istMiniSuche(pd) { return pd?.type === 'cardGallery' && pd.title === MINI && Array.isArray(pd.cards); }
function istMiniBeschwoerung(pd) { return pd?.type === 'confirm' && pd.title === MINI && (pd.showCard === PHOENIX || pd.showCard === BIRD); }

/** Cute Dog (bis zu 2 Lv3+-Karten): höchstens ein erlaubter Phoenix, sonst Field Cannon (tötet den Bird) und die Zieh-Kreaturen. */
const DOG_VORLIEBE = [FIELD_CANNON, 'Gigantisaur Triceras', 'Populated Island Turtle'];
function dogWahl(engine, pi, pd) {
  if (pd?.type !== 'cardGalleryMulti' || pd.title !== DOG || !Array.isArray(pd.cards)) return undefined;
  const namen = pd.cards.map(c => c?.name).filter(Boolean);
  if (!namen.includes(PHOENIX)) return undefined;
  const n = Math.max(1, pd.selectCount || pd.minSelect || 1);
  const hand = engine.gs.players[pi]?.hand || [];
  const wahl = [];
  if (phoenixSuchenLohnt(engine, pi)) wahl.push(PHOENIX);
  const rest = [...new Set(namen.filter(x => x !== PHOENIX))]
    .sort((a, b) => {
      const ra = DOG_VORLIEBE.indexOf(a), rb = DOG_VORLIEBE.indexOf(b);
      const ha = hand.includes(a) ? 1 : 0, hb = hand.includes(b) ? 1 : 0;
      return (ha - hb) || ((ra < 0 ? 99 : ra) - (rb < 0 ? 99 : rb)) || a.localeCompare(b);
    });
  for (const x of rest) { if (wahl.length >= n) break; wahl.push(x); }
  if (wahl.length < n && !wahl.includes(PHOENIX)) wahl.push(PHOENIX);   // keine andere Karte: dann doch
  if (wahl.includes(PHOENIX)) phoenixGesucht(engine, pi);
  return { selectedCards: wahl.slice(0, n) };
}

/** Magnetic Potion: Skull Necklace (tötet den Bird), sonst Bird, sonst ein erlaubter, beschwörbarer Phoenix. */
function magnetWahl(engine, pi, pd) {
  if (pd?.type !== 'cardGallery' || pd.title !== MAGNET || !Array.isArray(pd.cards)) return undefined;
  if (!birdWegOffen(engine, pi)) return undefined;
  const ps = engine.gs.players[pi];
  const hand = ps.hand || [];
  const da = (n) => pd.cards.find(c => c?.name === n);
  const birdDa = eigene(engine, pi, BIRD).length > 0 || hand.includes(BIRD);
  let wahl = null;
  if (!hand.includes(SKULL) && da(SKULL) && (birdDa || da(BIRD))) wahl = SKULL;
  else if (!birdDa && da(BIRD)) wahl = BIRD;
  else if (da(PHOENIX) && phoenixSuchenLohnt(engine, pi)) { wahl = PHOENIX; phoenixGesucht(engine, pi); }
  if (!wahl) return undefined;
  const k = da(wahl);
  return { cardName: k.name, source: k.source };
}

/** Heinz (alle Kopien EINES Namens abwerfen, ebenso viele ziehen): nie, was der Plan braucht; Skull Necklace, wenn er jetzt den Bird tötet. */
function heinzWahl(engine, pi, pd) {
  if (pd?.type !== 'handPick' || pd.title !== HEINZ || !pd.nameLockOnFirstSelect) return undefined;
  const ps = engine.gs.players[pi];
  const eligible = pd.eligibleIndices || [];
  const proName = new Map();
  for (const i of eligible) { const n = ps.hand?.[i]; if (n) proName.set(n, [...(proName.get(n) || []), i]); }
  if (proName.size === 0) return undefined;
  const maxN = pd.maxSelect || 4;
  let kandidaten = [...proName.entries()].map(([name, idx]) => ({ name, idx, wert: abwurfWert(engine, pi, name, pd) }));
  // Geschützte Karten (einziger beschwörbarer Phoenix, Phoenix-Reserve, trinkbarer Quickness) nie anbieten — und dann immer SELBST
  // antworten: die allgemeine Wahl der CPU kennt den Schutz nicht und nahm sonst den Phoenix.
  const schutz = kandidaten.some(k => geschuetzt(engine, pi, k.name));
  kandidaten = kandidaten.filter(k => !geschuetzt(engine, pi, k.name));
  if (kandidaten.length === 0) return { selectedCards: [] };
  // Heinz wirft ALLE gewählten Kopien ab: liegt schon ein Phoenix in der Ablage, bleibt eine Kopie als Reserve auf der Hand.
  let reserveGekuerzt = schutz;
  if (reserveNoetig(engine, pi)) {
    kandidaten = kandidaten.map(k => (k.name === PHOENIX && k.idx.length > 0 ? (reserveGekuerzt = true, { ...k, idx: k.idx.slice(0, -1), wert: 0 }) : k))
      .filter(k => k.idx.length > 0);
    if (kandidaten.length === 0) return { selectedCards: [] };
  }
  if (deckDuenn(engine, pi)) {
    // Nur Phoenix-Futter: Karten mit Abwurf-Effekt (alle Kopien), neue Kreaturen (eine Kopie — die zweite zählt nicht mehr).
    kandidaten = kandidaten.filter(k => abwurfLohnt(engine, pi, k.name) && k.wert < ABWURF_AUFHEBEN)
      .map(k => (ABWURF_EFFEKT_KARTEN.has(k.name) ? k : { ...k, idx: k.idx.slice(0, 1) }));
    if (kandidaten.length === 0) return { selectedCards: [] };
    const w = kandidaten.find(k => k.wert <= ABWURF_BIRD_TOETEN)
      || kandidaten.sort((a, b) => (b.idx.length - a.idx.length) || (a.wert - b.wert))[0];
    return { selectedCards: w.idx.slice(0, maxN).map(i => ({ handIndex: i, cardName: ps.hand[i] })) };
  }
  // Standard der Engine: der häufigste Name (erste Fundstelle). Nur eingreifen, wenn das eine Plankarte trifft oder Skull jetzt den Bird tötet.
  const standard = kandidaten.slice().sort((a, b) => b.idx.length - a.idx.length)[0];
  const toeten = kandidaten.find(k => k.wert <= ABWURF_BIRD_TOETEN);
  let wahl = null;
  if (toeten) wahl = toeten;
  else if (standard.wert >= ABWURF_AUFHEBEN) {
    wahl = kandidaten.filter(k => k.wert < ABWURF_AUFHEBEN).sort((a, b) => (b.idx.length - a.idx.length) || (a.wert - b.wert))[0] || null;
    if (!wahl) return { selectedCards: [] };
  } else if (reserveGekuerzt) wahl = standard;   // selbst antworten (der Standard der Engine nähme ggf. den Phoenix / alle Kopien)
  else return undefined;
  const idx = wahl.idx.slice(0, maxN);
  return { selectedCards: idx.map(i => ({ handIndex: i, cardName: ps.hand[i] })) };
}

/** Monia: einen eigenen Phoenix gegen den Effekt des Gegners IMMER retten (sofern die 2 Karten bezahlbar sind). */
function moniaWahl(engine, pi, pd) {
  const info = pd?._moniaInfo;
  if (pd?.type !== 'optionPicker' || !info || info.pi !== pi) return undefined;
  if (!(info.quelleOwner >= 0) || info.quelleOwner === pi) return undefined;
  if (!(info.posten || []).some(p => p && p.name === PHOENIX && p.eigen && p.gewinn > 0)) return undefined;
  if (!eigene(engine, pi, PHOENIX).length) return undefined;
  let plaetze = [];
  try { plaetze = require('./_monia-shared').kostenPlaetze(engine, pi) || []; } catch { return undefined; }
  if (plaetze.length < 2 || !(pd.options || []).some(o => String(o?.id) === 'save-all')) return undefined;
  return { optionId: 'save-all' };
}

/** Abwurf, für den nachgezogen wird (Inventing, Frolake, Gigantisaur, Cute Dog): bei dünnem Deck nur Phoenix-Futter / Abwurf-Effekte. */
function istDuennAbwurf(pd) {
  if (pd?.type !== 'forceDiscard' && pd?.type !== 'forceDiscardCancellable') return false;
  const t = String(pd.title || '');
  return pd.costFor === 'Inventing' || /^Inventing\b/.test(t) || t === 'Frolake' || pd.costFor === GIGANTISAUR || t === GIGANTISAUR || t === DOG;
}
function duennAbwurf(engine, pi, pd) {
  if (!istDuennAbwurf(pd) || !deckDuenn(engine, pi)) return undefined;
  const ps = engine.gs.players[pi];
  const hand = ps?.hand || [];
  let erlaubt = Array.isArray(pd.eligibleIndices) ? pd.eligibleIndices.slice() : hand.map((_, i) => i);
  if (ps?._resolvingCard) {
    const ri = hand.indexOf(ps._resolvingCard.name);
    if (ri >= 0) erlaubt = erlaubt.filter(i => i !== ri);
  }
  const kand = erlaubt.filter(i => hand[i] != null && abwurfLohnt(engine, pi, hand[i]))
    .map(i => ({ i, name: hand[i], w: abwurfWert(engine, pi, hand[i], pd) }))
    .filter(k => k.w < ABWURF_AUFHEBEN)
    .sort((a, b) => (a.w - b.w) || (handWert(engine, pi, a.name) - handWert(engine, pi, b.name)));
  if (kand.length === 0) return pd.type === 'forceDiscardCancellable' ? null : undefined;   // „Fertig" — nicht weiter ausdünnen
  return { cardName: kand[0].name, handIndex: kand[0].i };
}

/** Phoenix-Wiederbelebung: fast immer — außer die zwei billigsten Handkarten sind nach gelernten Werten mehr wert. */
function istWiederbelebung(pd) { return pd?.type === 'confirm' && pd.title === PHOENIX && /Revive/i.test(String(pd.confirmLabel || '')); }
function wiederbelebung(engine, pi) {
  const ps = engine.gs.players[pi];
  let idx = (ps?.hand || []).map((_, i) => i);
  try { if (typeof engine._handIndizesOhneAufloesende === 'function') idx = engine._handIndizesOhneAufloesende(ps); } catch { /* alle */ }
  if (idx.length < 2) return null;   // Nein (nicht `{ confirmed: false }`: wahrheitsfähig)
  const namen = idx.map(i => ps.hand[i]);
  const werte = namen.map(n => handWert(engine, pi, n));
  werte.sort((a, b) => a - b);
  const preis = werte[0] + werte[1];
  return preis < PHOENIX_WIEDERBELEBUNG_WERT ? { confirmed: true } : null;
}

/** Dog/Bunny: nicht in die Zone, die der Phoenix des gerade besiegten Birds braucht (`engine._phoenixPlatz`). */
function platzReserviert(engine, pi) { const p = engine._phoenixPlatz; return !!p && p.pi === pi; }
function istZonenDieb(pd) { return pd?.type === 'confirm' && (pd.title === DOG || pd.title === BUNNY); }

/** Monia (fremdes Ziel): nicht, wenn die 2 Kosten-Karten nur mit dem einzigen beschwörbaren Phoenix bzw. der Phoenix-Reserve zusammenkämen. */
function moniaVerzicht(engine, pi, pd) {
  const info = pd?._moniaInfo;
  if (pd?.type !== 'optionPicker' || !info || info.pi !== pi) return false;
  if (!phoenixHandBehalten(engine, pi) && !reserveNoetig(engine, pi)) return false;
  let plaetze = [];
  try { plaetze = require('./_monia-shared').kostenPlaetze(engine, pi) || []; } catch { return false; }
  const hand = engine.gs.players[pi]?.hand || [];
  const namen = plaetze.map(i => hand[i]);
  return namen.some(n => geschuetzt(engine, pi, n, { nurPhoenix: true }))
    && namen.filter(n => !geschuetzt(engine, pi, n, { nurPhoenix: true })).length < 2;
}

/** Freiwilliger weiterer Abwurf („bis zu 2", Inventing/Cute Dog): aufhören, wenn nur noch geschützte Karten wählbar sind. */
function nurGeschuetzteWaehlbar(engine, pi, pd) {
  if (pd?.type !== 'forceDiscardCancellable') return false;
  const ps = engine.gs.players[pi];
  if (!ps) return false;
  const ohne = new Set();
  try { if (typeof engine._handIndizesOhneAufloesende === 'function') { const ok = new Set(engine._handIndizesOhneAufloesende(ps)); (ps.hand || []).forEach((_, i) => { if (!ok.has(i)) ohne.add(i); }); } } catch { /* alle */ }
  const idx = (Array.isArray(pd.eligibleIndices) ? pd.eligibleIndices : (ps.hand || []).map((_, i) => i)).filter(i => !ohne.has(i) && ps.hand[i] != null);
  if (idx.length === 0) return false;
  return idx.every(i => geschuetzt(engine, pi, ps.hand[i]));
}

function antwort(engine, pi, pd) {
  if (istZonenDieb(pd) && platzReserviert(engine, pi)) return null;   // Nein (nicht `{ confirmed: false }`: wahrheitsfähig)
  if (moniaVerzicht(engine, pi, pd)) return null;
  if (nurGeschuetzteWaehlbar(engine, pi, pd)) return null;   // = Fertig
  if (istWiederbelebung(pd)) return wiederbelebung(engine, pi);
  { const d = duennAbwurf(engine, pi, pd); if (d !== undefined) return d; }
  if (istMiniSuche(pd)) {
    const wahl = miniZiel(engine, pi, pd.cards.map(c => c.name));
    if (!wahl) return undefined;
    if (wahl === PHOENIX) phoenixGesucht(engine, pi);
    const k = pd.cards.find(c => c.name === wahl);
    return { cardName: k.name, source: k.source };
  }
  if (istMiniBeschwoerung(pd)) {
    if (phoenixDraussen(engine, pi)) return undefined;
    // Bird sofort beschwören kostet eine Karte: nicht, wenn dafür nur noch der beschwörbare Phoenix bliebe (der Bird selbst zählt nicht).
    if (pd.showCard === BIRD && geschuetzteAufHand(engine, pi) && freieZahler(engine, pi) - 1 < 1) return null;   // Nein (nicht `{ confirmed: false }`: wahrheitsfähig)
    // Phoenix sofort; Bird ebenso (Gratis-Beschwörung — töten lässt er sich auch später).
    return { confirmed: true };
  }
  return dogWahl(engine, pi, pd) ?? magnetWahl(engine, pi, pd) ?? heinzWahl(engine, pi, pd)
    ?? moniaWahl(engine, pi, pd) ?? kettenWahl(engine, pi, pd);
}
function beansprucht(engine, pi, pd) {
  if (istZonenDieb(pd)) return platzReserviert(engine, pi);
  if (moniaVerzicht(engine, pi, pd)) return true;
  if (nurGeschuetzteWaehlbar(engine, pi, pd)) return true;
  if (istWiederbelebung(pd)) return true;
  if (istDuennAbwurf(pd) && deckDuenn(engine, pi)) return true;
  if (istMiniSuche(pd)) return !!miniZiel(engine, pi, pd.cards.map(c => c.name));
  if (istMiniBeschwoerung(pd)) return !phoenixDraussen(engine, pi);
  if (pd?.type === 'cardGalleryMulti' && pd.title === DOG) return (pd.cards || []).some(c => c?.name === PHOENIX);
  if (pd?.type === 'cardGallery' && pd.title === MAGNET) {
    // Ohne Nebenwirkung prüfen (magnetWahl zählt einen Phoenix-Griff mit).
    if (!birdWegOffen(engine, pi)) return false;
    const hand = engine.gs.players[pi]?.hand || [];
    const namen = (pd.cards || []).map(c => c?.name);
    const birdDa = eigene(engine, pi, BIRD).length > 0 || hand.includes(BIRD);
    return (!hand.includes(SKULL) && namen.includes(SKULL) && (birdDa || namen.includes(BIRD)))
      || (!birdDa && namen.includes(BIRD)) || (namen.includes(PHOENIX) && phoenixSuchenLohnt(engine, pi));
  }
  return moniaWahl(engine, pi, pd) !== undefined;
}

module.exports = {
  name: 'cute-phoenix',
  gilt,
  vorrang,
  ziel,
  zielAnpassen,
  abwurfWert,
  veto,
  handwert,
  bewertung,
  antwort,
  beansprucht,
  // Bausteine (Tests)
  vogelTodLohnt,
  zuToetenderBird,
  phoenixStufeErreichbar,
  phoenixSucheErlaubt,
  phoenixAufHand,
  deckDuenn,
};
