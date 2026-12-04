// ═══════════════════════════════════════════
//  CPU-LEITPLANKE: Crystals (Lastkarten verschenken)
//
//  Gilt in jeder Partie, in der Lastkarten vorkommen (die selbst-
//  aufdeckenden Crystals, Grinning Cat, Letter of Misinformations), und
//  dann für BEIDE Seiten: das Crystal-Deck verschenkt sie, der Gegner
//  bekommt sie und soll sie nicht zurückholen.
//
//  Regel des Deckbaus (Spielgestalter): Gibt die CPU dem Gegner Handkarten,
//  gibt sie IMMER zuerst Lastkarten — Letter of Misinformations (solange
//  ihr Diebstahl in diesem Zug noch frei ist) und die Crystals, und unter
//  den Crystals den, der dem Gegner in DIESER Lage am meisten schadet:
//
//    Weakening Crystal       negiert die Effekte aller Helden des Halters —
//                            je wichtiger seine Helden-Effekte, desto schlimmer
//    Treacherous Crystal     der Schenker darf in seinen Zügen alle Kreaturen
//                            des Halters übernehmen — Brett + Kreaturen im Deck
//    Rusting Crystal         verdoppelt die Kosten seiner Artefakte — Artefakte
//                            in Hand und Deck (stapelt nicht mit sich selbst)
//    Mana Absorbing Crystal  +1 Stufe für Zauber in seiner Hand — Zauber in
//                            Hand und Deck (er kann ihn für 200 Schaden löschen)
//    Distracting Crystal     sperrt Effekte, die Karten aus Hand/Ablage ins
//                            Deck mischen — nur schlimm, wenn er solche hat
//    Grinning Cat            sperrt alle anderen Beschwörungen — Kreaturen in
//                            Hand und Deck
//
//  Unter Big Gwen Guard des Halters wirken die Crystals nicht (dann sind sie
//  nur tote Karten). Hat der Halter 15 Gold, kann er einen Crystal für 15 Gold
//  abwerfen — der Schaden ist dann gedeckelt, die Reihenfolge bleibt.
//
//  Bausteine:
//    lastWert(engine, halter, name)     Schaden einer Lastkarte in der Hand von
//                                       `halter` (>= 0; 0 = keine Lastkarte)
//    handwert(engine, pi, name)         Handkartenwert für den Evaluator (Crystals
//                                       negativ, Letter je nach Geschenkweg)
//    geschenkWert(engine, geber, name)  Wie gut ist es, `name` dem Gegner zu geben?
//                                       >= LAST_STUFE = Lastkarte (immer zuerst)
//    waehleGeschenke(engine, geber, kandidaten, {min, max})
//
//  Prompts, die Karten an den Gegner geben, tragen `giftToOpponent: true`
//  (Chatty Town Guard, Crystal Well, Hat of Madness, Santa Klaus, Saint
//  Nicolas, Live Show, The Root of all Presents, Transmission); Cool Presents
//  fragt `waehleGeschenke` über sein `cpuResponse('effectTarget')`.
//  Prompts, die Karten vom Gegner NEHMEN (Letter of Misinformations, Gather
//  Intel, Live Show), nehmen nie eine Lastkarte zurück.
// ═══════════════════════════════════════════

'use strict';

const { loadCardEffect } = require('./_loader');
const Kristalle = require('./_crystals-shared');

const WEAKENING = Kristalle.WEAKENING_CRYSTAL;
const TREACHEROUS = Kristalle.TREACHEROUS_CRYSTAL;
const RUSTING = Kristalle.RUSTING_CRYSTAL;
const MANA = Kristalle.MANA_ABSORBING_CRYSTAL;
const DISTRACTING = Kristalle.DISTRACTING_CRYSTAL;
const GRINNING_CAT = 'Grinning Cat';
const LETTER = 'Letter of Misinformations';
const CHATTY = 'Chatty Town Guard';
const CRYSTAL_WELL = 'Crystal Well';
const ROOT = 'The Root of all Presents';
const COOL_PRESENTS = 'Cool Presents';
const LIVE_SHOW = 'Live Show';
const GATHER_INTEL = 'Gather Intel';

const LASTKARTEN = new Set([WEAKENING, TREACHEROUS, RUSTING, MANA, DISTRACTING, GRINNING_CAT]);
/** Karten, mit denen ein Spieler selbst Handkarten verschenken kann (Deck-Erkennung „Geber-Deck"). */
const GEBER = new Set([CHATTY, CRYSTAL_WELL, ROOT, COOL_PRESENTS, LIVE_SHOW, 'Santa Klaus', 'Hat of Madness', 'Transmission', 'Mary Crestmas']);

/** Stufen von `geschenkWert`: Lastkarten liegen immer über jeder normalen Karte. */
const LAST_STUFE = 1000;
const TOTE_STUFE = 300;   // Crystal ohne Wirkung beim Empfänger (Big Gwen Guard): tote Karte, aber kein Verlust
const ABWURF_PREIS = 15;  // Crystals: „Pay 15 Gold to discard it"

const cardDB = (engine) => (typeof engine._getCardDB === 'function' ? engine._getCardDB() : {}) || {};
const istTyp = (cd, typ) => !!cd && (cd.cardType === typ || String(cd.cardType || '').split('/').includes(typ));

function istLastkarte(name) { return LASTKARTEN.has(name); }

// ── Erkennung ──────────────────────────────────────────────────────
function karteImSpiel(engine, namen) {
  for (const ps of engine.gs?.players || []) {
    for (const stapel of [ps?.mainDeck, ps?.hand, ps?.potionDeck, ps?.discardPile]) {
      for (const n of stapel || []) if (namen.has(n)) return true;
    }
  }
  return false;
}
const LAST_UND_BRIEF = new Set([...LASTKARTEN, LETTER]);

/** In jeder Partie mit Lastkarten — für beide Spieler (Schenken UND Nicht-Zurücknehmen). */
function gilt(engine) {
  return karteImSpiel(engine, LAST_UND_BRIEF);
}

// ── Lage beim Halter ───────────────────────────────────────────────
function lebendeHelden(engine, pi) {
  const ps = engine.gs.players[pi];
  return (ps?.heroes || []).map((h, hi) => ({ h, hi })).filter(({ h }) => h?.name && (h.hp == null || h.hp > 0));
}
function eigeneKreaturen(engine, pi) {
  return (engine.cardInstances || []).filter(c => c && c.zone === 'support' && (c.controller ?? c.owner) === pi);
}
/** Anteil der Karten eines Typs im Deck (0…1) und Anzahl in der Hand. */
function bestand(engine, pi, pruefe) {
  const ps = engine.gs.players[pi];
  const db = cardDB(engine);
  const deck = ps?.mainDeck || [];
  let imDeck = 0;
  for (const n of deck) if (pruefe(db[n], n)) imDeck++;
  let inHand = 0;
  for (const n of ps?.hand || []) if (pruefe(db[n], n)) inHand++;
  return { anteil: deck.length ? imDeck / deck.length : 0, inHand };
}

/** Wert eines Helden-Effekts, den Weakening Crystal negieren würde. */
function heldenEffektWert(engine, pi, hi, hero) {
  if (hero.statuses?.negated && !hero.statuses.negated._byWeakeningCrystal) return 0;   // ohnehin negiert
  try { if (engine.heroIgnoresHaltStatuses?.(pi, hi)) return 0; } catch { /* weiter */ }   // Karian
  if (hero.buffs?.negative_status_immune || hero.statuses?.negate_immune) return 0;
  try { if (engine.heroHasStatusImmunityAttachment?.(pi, hi)) return 0; } catch { /* weiter */ }
  const s = loadCardEffect(hero.name);
  if (!s) return 4;
  if (s.heroEffect) return 16;                                    // aktiver Helden-Effekt
  if (s.hooks && Object.keys(s.hooks).length) return 11;          // passiver Effekt
  return 4;
}

/**
 * Schaden einer Lastkarte in der Hand von `halter` (situativ, >= 0).
 * Rohwert ohne Abwurf-Deckel: `wirkung`; mit Deckel: `lastWert`.
 */
function wirkung(engine, halter, name) {
  if (!istLastkarte(name)) return 0;
  if (name !== GRINNING_CAT && Kristalle.selfRevealEffectsSuppressed(engine, halter)) return 0;
  const ps = engine.gs.players[halter];
  if (!ps) return 0;
  switch (name) {
    case WEAKENING: {
      let v = 4;
      for (const { h, hi } of lebendeHelden(engine, halter)) v += heldenEffektWert(engine, halter, hi, h);
      return v;
    }
    case TREACHEROUS: {
      let v = 4;
      for (const k of eigeneKreaturen(engine, halter)) {
        const hp = k.counters?.currentHp ?? k.currentHp ?? db_hp(engine, k.name);
        v += 10 + Math.min(10, (hp || 0) / 25);
      }
      v += bestand(engine, halter, cd => istTyp(cd, 'Creature')).anteil * 20;
      return v;
    }
    case RUSTING: {
      const b = bestand(engine, halter, (cd, n) => istTyp(cd, 'Artifact') && n !== RUSTING && !istLastkarte(n));
      return 3 + b.inHand * 6 + b.anteil * 25;
    }
    case MANA: {
      const b = bestand(engine, halter, cd => istTyp(cd, 'Spell'));
      return Math.min(24, 3 + b.inHand * 6 + b.anteil * 25);   // Ausweg: 200 Schaden an einem eigenen Helden
    }
    case DISTRACTING: {
      let n = 0;
      const pruefe = (name2) => { try { return !!loadCardEffect(name2)?.shufflesFromHandOrDiscardIntoDeck; } catch { return false; } };
      for (const x of [...(ps.hand || []), ...(ps.mainDeck || [])]) if (pruefe(x)) n++;
      for (const { h } of lebendeHelden(engine, halter)) if (pruefe(h.name)) n += 2;
      for (const inst of engine.cardInstances || []) {
        if (inst?.zone === 'ability' && (inst.controller ?? inst.owner) === halter && pruefe(inst.name)) n += 2;
      }
      return 3 + Math.min(20, n * 6);
    }
    case GRINNING_CAT: {
      const b = bestand(engine, halter, (cd, n) => istTyp(cd, 'Creature') && n !== GRINNING_CAT);
      return Math.min(18, 3 + b.inHand * 6 + b.anteil * 18);   // er kann die Katze selbst beschwören (Lv0)
    }
    default: return 0;
  }
}
function db_hp(engine, name) { return cardDB(engine)[name]?.hp || 0; }

function lastWert(engine, halter, name) {
  const w = wirkung(engine, halter, name);
  if (w <= 0) return 0;
  // Crystals lassen sich für 15 Gold abwerfen: hat der Halter das Gold, ist der Schaden gedeckelt — die Reihenfolge bleibt erhalten.
  const crystal = name !== GRINNING_CAT;
  if (crystal && (engine.gs.players[halter]?.gold || 0) >= ABWURF_PREIS) return 10 + w * 0.5;
  return w;
}

// ── Geschenkwege ───────────────────────────────────────────────────
function hatGeschenkweg(engine, pi) {
  const ps = engine.gs.players[pi];
  if (!ps) return false;
  for (const n of [...(ps.hand || []), ...(ps.mainDeck || [])]) if (GEBER.has(n)) return true;
  for (const c of engine.cardInstances || []) {
    if (c && (c.zone === 'support' || c.zone === 'area') && GEBER.has(c.name)) {
      if (c.name === CRYSTAL_WELL || (c.controller ?? c.owner) === pi) return true;   // Crystal Well: beide Spieler
    }
  }
  for (const { h } of lebendeHelden(engine, pi)) if (GEBER.has(h.name)) return true;
  return false;
}

/** Kann `pi` JETZT (in diesem Zug, ohne Aktion) eine Handkarte verschenken? */
function geschenkwegBereit(engine, pi) {
  const gs = engine.gs;
  if (gs.activePlayer !== pi) return false;
  const ps = gs.players[pi];
  if (!ps || ps.handLocked) return false;
  for (const inst of eigeneKreaturen(engine, pi)) {
    if (inst.name !== CHATTY && inst.name !== ROOT) continue;
    try { if (engine.creatureEffectStillAvailable(inst)) return true; } catch { /* weiter */ }
  }
  try {
    if ((engine.getActivatableAreas?.(pi) || []).some(a => a.areaName === CRYSTAL_WELL && a.canActivate)) return true;
  } catch { /* weiter */ }
  return false;
}

// ── Brief ──────────────────────────────────────────────────────────
/** Wert des Diebstahls, wenn `geber` den Letter JETZT verschenkt (0 = Effekt nicht frei). */
function briefWert(engine, geber) {
  const gs = engine.gs;
  const ps = gs.players[geber];
  const oi = engine.opponentOf(geber);
  const ops = gs.players[oi];
  if (!ps || !ops) return 0;
  if (gs.hoptUsed?.[`letter-of-misinformations:${geber}`] === gs.turn) return 0;
  if (ps.handLocked || ps._oppHandInteractionLockedTurn === gs.turn) return 0;
  try { if (engine.isBorisBlocked?.({ stealsOpponentCards: true }, geber)) return 0; } catch { /* weiter */ }
  const werte = (ops.hand || []).filter(n => n !== LETTER).map(n => handwertFuer(engine, geber, n)).filter(v => v > 0).sort((a, b) => b - a);
  return (werte[0] || 0) + (werte[1] || 0);
}

// ── Bewertung ──────────────────────────────────────────────────────
/** Evaluator-Wert über die Schnittstelle des Gehirns (inkl. dieser Leitplanke). */
function handwertFuer(engine, pi, name) {
  try {
    if (typeof engine._cpuEstimateHandValue === 'function') return engine._cpuEstimateHandValue(pi, name);
  } catch { /* Rückfall unten */ }
  const lw = handwert(engine, pi, name);
  return lw !== undefined ? lw : 15;
}

/**
 * Handkartenwert für den Evaluator: Lastkarten zählen NEGATIV beim Halter
 * (jede Seite), Letter of Misinformations ist nur mit Geschenkweg etwas wert
 * (sonst eine tote Karte, „no effect when you play it"). `undefined` = keine Meinung.
 */
function handwert(engine, pi, name) {
  if (istLastkarte(name)) return -lastWert(engine, pi, name);
  if (name === LETTER) return hatGeschenkweg(engine, pi) ? 12 : 1;
  return undefined;
}

/**
 * Wie gut ist es für `geber`, `name` dem Gegner zu geben? Lastkarten mit
 * Wirkung beim Empfänger und ein Letter mit freiem Diebstahl liegen auf
 * LAST_STUFE (immer zuerst), dazwischen nach Schaden beim Empfänger und
 * Entlastung des Gebers. Normale Karten: je weniger sie beiden Seiten wert
 * sind, desto besser (negativ).
 * `opts.ausHand` (Standard true): die Karte verlässt die eigene Hand.
 */
function geschenkWert(engine, geber, name, opts = {}) {
  const empf = engine.opponentOf(geber);
  const ausHand = opts.ausHand !== false;
  if (istLastkarte(name)) {
    const schaden = lastWert(engine, empf, name);
    const entlastung = ausHand ? lastWert(engine, geber, name) : 0;
    if (schaden > 0) return LAST_STUFE + schaden + entlastung * 0.5;
    return TOTE_STUFE + entlastung;
  }
  if (name === LETTER) {
    const b = briefWert(engine, geber);
    if (b > 0) return LAST_STUFE + b;
  }
  const eigen = ausHand ? Math.max(0, handwertFuer(engine, geber, name)) : 0;
  const fremd = Math.max(0, handwertFuer(engine, empf, name));
  return -(eigen + fremd);
}

/**
 * Wählt aus `kandidaten` ([{schluessel, name}]) die Geschenke: alle Last-
 * und toten Karten (bis `max`), aufgefüllt bis `min` mit den am wenigsten
 * wertvollen normalen Karten. Rückgabe: Liste der gewählten Kandidaten.
 */
function waehleGeschenke(engine, geber, kandidaten, { min = 1, max = 1, ausHand = true } = {}) {
  const bewertet = kandidaten.map((k, pos) => ({ ...k, pos, wert: geschenkWert(engine, geber, k.name, { ausHand }) }))
    .sort((a, b) => (b.wert - a.wert) || (a.pos - b.pos));
  const gewaehlt = [];
  for (const k of bewertet) {
    if (gewaehlt.length >= max) break;
    if (gewaehlt.length >= min && k.wert < TOTE_STUFE) break;
    gewaehlt.push(k);
  }
  return gewaehlt;
}

function besteLastImBlatt(engine, pi) {
  const ps = engine.gs.players[pi];
  let best = -Infinity;
  for (const n of ps?.hand || []) if (istLastkarte(n) || n === LETTER) best = Math.max(best, geschenkWert(engine, pi, n));
  return best;
}
/** Hat `pi` eine Lastkarte (oder einen Letter mit freiem Diebstahl) zum Verschenken auf der Hand? */
function hatLastGeschenk(engine, pi) { return besteLastImBlatt(engine, pi) >= TOTE_STUFE; }

// ── Prompts ────────────────────────────────────────────────────────
function istGeschenkPrompt(pd) {
  return !!pd && pd.giftToOpponent === true
    && ['pickHandCard', 'handPick', 'cardGallery'].includes(pd.type);
}
function istNehmPrompt(pd) {
  if (!pd) return false;
  if (pd.type === 'pickFromOppHand' && (pd.title === LETTER || pd.title === GATHER_INTEL)) return true;
  if (pd.title === LIVE_SHOW && pd._lsPhase === 'take') return true;
  return false;
}
function istIntelEntscheidung(pd) {
  return !!pd && pd.title === GATHER_INTEL && pd._giPhase === 'decide' && pd.type === 'optionPicker';
}

function geschenkAntwort(engine, pi, pd) {
  const ps = engine.gs.players[pi];
  if (pd.type === 'cardGallery') {
    const karten = pd.cards || [];
    if (!karten.length) return undefined;
    const [w] = waehleGeschenke(engine, pi, karten.map(k => ({ schluessel: k, name: k.name })), { min: 1, max: 1, ausHand: false });
    return w ? { cardName: w.schluessel.name, source: w.schluessel.source } : undefined;
  }
  const hand = ps?.hand || [];
  const erlaubt = (Array.isArray(pd.eligibleIndices) ? pd.eligibleIndices : hand.map((_, i) => i)).filter(i => hand[i] != null);
  if (!erlaubt.length) return undefined;
  const kand = erlaubt.map(i => ({ schluessel: i, name: hand[i] }));
  if (pd.type === 'pickHandCard') {
    const [w] = waehleGeschenke(engine, pi, kand, { min: 1, max: 1 });
    return w ? { handIndex: w.schluessel, cardName: w.name } : undefined;
  }
  // handPick (Live Show, The Root of all Presents): alle Lastkarten, mindestens `minSelect`.
  const min = Math.max(0, pd.minSelect ?? 1);
  const max = Math.max(min, pd.maxSelect ?? erlaubt.length);
  const gew = waehleGeschenke(engine, pi, kand, { min, max });
  return { selectedCards: gew.map(w => ({ handIndex: w.schluessel, cardName: w.name })) };
}

function nehmAntwort(engine, pi, pd) {
  const ops = engine.gs.players[engine.opponentOf(pi)];
  const hand = ops?.hand || [];
  const erlaubt = (Array.isArray(pd.eligibleIndices) && pd.eligibleIndices.length ? pd.eligibleIndices : hand.map((_, i) => i))
    .filter(i => hand[i] != null);
  const sortiert = erlaubt.map(i => ({ i, w: handwertFuer(engine, pi, hand[i]) })).sort((a, b) => (b.w - a.w) || (a.i - b.i));
  if (pd.type === 'blindHandPick') {   // Live Show: bis zu maxSelect, nur Karten mit Wert
    return { selectedIndices: sortiert.filter(x => x.w > 0).slice(0, pd.maxSelect || 0).map(x => x.i) };
  }
  const best = sortiert[0];
  const pflicht = pd.cancellable === false;
  if (!best || (!pflicht && best.w <= 0)) return { cancelled: true };   // Letter: lieber nichts als eine Lastkarte
  return { handIndex: best.i, cardName: hand[best.i] };
}

function antwort(engine, pi, pd) {
  if (istGeschenkPrompt(pd)) return geschenkAntwort(engine, pi, pd);
  if (istNehmPrompt(pd)) return nehmAntwort(engine, pi, pd);
  if (istIntelEntscheidung(pd)) {
    // Gather Intel des Gegners: er hat eine Karte aus UNSERER Hand gewählt — ist es eine Lastkarte, geben wir sie gern.
    const opts = (pd.options || []).map(o => String(o.id));
    if (istLastkarte(pd.showCard) && lastWert(engine, pi, pd.showCard) > 0 && opts.includes('give')) return { optionId: 'give' };
    return undefined;
  }
  return undefined;
}

function beansprucht(engine, pi, pd) {
  return istGeschenkPrompt(pd) || istNehmPrompt(pd)
    || (istIntelEntscheidung(pd) && istLastkarte(pd.showCard) && lastWert(engine, pi, pd.showCard) > 0);
}

// ── Veto / Vorrang ─────────────────────────────────────────────────
function veto(engine, pi, aktion) {
  if (aktion?.art !== 'artefakt') return false;
  const name = aktion.cardName;
  // Cool Presents nur mit etwas Verschenkenswertem (sonst verpufft die Karte für 0 Gold).
  if (name === COOL_PRESENTS) {
    const ps = engine.gs.players[pi];
    const andere = (ps?.hand || []).filter(n => n !== COOL_PRESENTS);
    return !andere.some(n => geschenkWert(engine, pi, n) >= TOTE_STUFE);
  }
  // Einen Crystal nicht für 15 Gold abwerfen, solange er sich in diesem Zug verschenken lässt.
  if (istLastkarte(name) && geschenkwegBereit(engine, pi) && geschenkWert(engine, pi, name) >= TOTE_STUFE) return true;
  return false;
}

function vorrang(engine, pi, aktion) {
  if (aktion?.art === 'kreaturEffekt' && aktion.cardName === CHATTY && hatLastGeschenk(engine, pi)) return 1;
  return 0;
}

module.exports = {
  name: 'kristalle',
  gilt,
  antwort,
  beansprucht,
  veto,
  vorrang,
  handwert,
  // Bausteine (Kartenskripte, Tests)
  LASTKARTEN,
  LAST_STUFE,
  TOTE_STUFE,
  istLastkarte,
  wirkung,
  lastWert,
  geschenkWert,
  waehleGeschenke,
  hatLastGeschenk,
  hatGeschenkweg,
  geschenkwegBereit,
  briefWert,
};
