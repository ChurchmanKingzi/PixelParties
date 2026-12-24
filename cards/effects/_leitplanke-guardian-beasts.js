// ═══════════════════════════════════════════
//  CPU-LEITPLANKE: Guardian Beasts (Mao-Deck „Guardians of the Treasure
//  Cave" und jedes andere Deck mit Guardian Beasts oder Mao)
//
//  Regeln des Deckbauers, umgesetzt nach Plan B (Spielgestalter-
//  Entscheidung 4.12.2026: „Leer zu Zugbeginn"):
//
//   1. EIGENE ABLAGE ZUERST. Löschkosten (alle Bestien, Mao) werden aus der
//      eigenen Ablage bezahlt, bevor die Ablage des Gegners angefasst wird.
//      Erst auffüllen (Ma, Artefakte, Zauber), dann bezahlen.
//   2. ERST BESCHWÖREN, DANN FÜLLEN. Bestien lassen sich nur mit leerer
//      eigener Ablage beschwören. Solange noch eine Bestie aus der Hand
//      beschworen werden kann, legt die CPU nichts in die eigene Ablage
//      (Artefakte, Ma), zahlt keine Löschkosten (Ausnahme Hu: dessen
//      Zusatzaktion beschwört weitere Bestien) und beschwört Bestien in der
//      Action Phase und mit Zusatzaktionen vor allem anderen.
//   3. PARITÄT (The First Circle of Hell). Die eigene Ablage soll zu Beginn
//      des nächsten eigenen Zuges LEER sein, damit wieder beschworen werden
//      kann. Mit First Circle (Zugende: gerader Löschstapel → zurück in die
//      Ablage; Zugbeginn: ungerade Ablage → komplett gelöscht) heißt das am
//      Zugende (D = eigene Ablage, E = eigener Löschstapel):
//        D ungerade                     → ok (wird zu Zugbeginn gelöscht)
//        D = 0 und E = 0 oder ungerade  → ok (nichts kehrt zurück)
//        sonst                          → die Ablage ist zu Zugbeginn voll
//      Ohne First Circle: ok nur bei D = 0. Die CPU steuert das über die
//      Aufteilung jeder Löschzahlung (eigene/gegnerische Karten), die Menge
//      variabler Kosten und Mas Mill-Menge. Was der Gegner in seinem Zug in
//      die Ablage bringt (gestorbene Bestien), kann sie nicht vorhersehen.
//
//  Nicht als Karte geladen (Unterstrich); eingehängt in `_cpu-leitplanken.js`.
// ═══════════════════════════════════════════

'use strict';

const { loadCardEffect } = require('./_loader');
const { PHASES } = require('./_hooks');
const { isGuardianBeastCreature, PER_TURN_FLAG, buildAllBoardTargets } = require('./_guardian-beasts-shared');

const NAME = 'guardian-beasts';
const MAO = 'Mao, the Vengeful Guardian';
const COOLDIN = 'Cooldin, King of Coolness';
const MA = 'Guardian Beast Ma';
const HU = 'Guardian Beast Hu';
const YANG = 'Guardian Beast Yang';
const TU = 'Guardian Beast Tu';
const KREIS = 'The First Circle of Hell';

// Bestien OHNE Löschkosten — sie füllen Ablagen (Ma: beide, Yang: die des Gegners).
const FUELLER = new Set([MA, YANG]);
// Wert-Abschlag der Bewertung, wenn die Ablage zu Beginn des nächsten Zuges voll wäre
// (≈ eine Bestie, die dann nicht beschworen werden kann).
const PARITAET_STRAFE = 25;

function istMao(name) { return name === MAO; }
function spielerHeldName(h) { return h?.baseName || h?.name; }

/** Spielt `pi` Guardian Beasts? Mao als Held oder eine Bestie in Deck, Hand, Ablagen oder auf dem Brett. */
function gilt(engine, pi) {
  const ps = engine?.gs?.players?.[pi];
  if (!ps) return false;
  if ((ps.heroes || []).some(h => istMao(spielerHeldName(h)))) return true;
  for (const stapel of [ps.mainDeck, ps.hand, ps.discardPile, ps.deletedPile]) {
    if ((stapel || []).some(isGuardianBeastCreature)) return true;
  }
  for (const zonen of (ps.supportZones || [])) {
    for (const slot of (zonen || [])) if ((slot || []).some(isGuardianBeastCreature)) return true;
  }
  return false;
}

// ── Paritätsrechnung ──────────────────────────────────────────────────

/** Liegt ein First Circle im Spiel, der für `pi` gilt? */
function kreisAktiv(engine, pi) {
  const da = (engine.cardInstances || []).some(c => c && c.zone === 'area' && c.name === KREIS && !c.faceDown);
  if (!da) return false;
  try { if (engine.spielerIstVonAreasAusgenommen?.(pi)) return false; } catch { /* Ausnahme unbekannt → gilt */ }
  return true;
}

/** Ist die eigene Ablage zu Beginn des nächsten eigenen Zuges leer, wenn der Zug mit (D, E) endet? */
function endeOk(D, E, kreis) {
  if (!kreis) return D === 0;
  if (D % 2 === 1) return true;
  return D === 0 && (E === 0 || E % 2 === 1);
}

function stapelGroessen(engine, pi) {
  const ps = engine.gs.players[pi];
  const oi = engine.opponentOf(pi);
  return {
    D: (ps?.discardPile || []).length,
    E: (ps?.deletedPile || []).length,
    Do: (engine.gs.players[oi]?.discardPile || []).length,
  };
}

/** Bewertungsbeitrag für `pi` (aus `The First Circle of Hell` → `cpuMeta.activeAreaPenalty`). */
function paritaetsWert(engine, pi) {
  const { D, E } = stapelGroessen(engine, pi);
  return endeOk(D, E, kreisAktiv(engine, pi)) ? 0 : -PARITAET_STRAFE;
}

// ── Lage im Zug ────────────────────────────────────────────────────────

function eigeneKreaturen(engine, pi) {
  return (engine.cardInstances || []).filter(c => c && c.zone === 'support' && !c.faceDown
    && (c.controller ?? c.owner) === pi);
}

function kreaturBlockiert(inst) {
  const k = inst.counters || {};
  return !!(k.negated || k.nulled || k.frozen || k.stunned);
}

/** Kann die eigene Kreatur `inst` ihren aktiven Effekt in diesem Zug (noch) nutzen? `mitGate`: auch das Karten-Gate (Kosten jetzt bezahlbar). */
function effektBereit(engine, inst, mitGate) {
  const gs = engine.gs;
  if (engine.beschwoerungsSchlaf?.(inst) ?? (inst.turnPlayed === gs.turn && !inst.counters?._hasHaste)) return false;   // Beschwörungsübelkeit
  if (kreaturBlockiert(inst)) return false;
  if (gs.hoptUsed?.[`creature-effect:${inst.id}`] === gs.turn) return false;
  if (!mitGate) return !!loadCardEffect(inst.counters?._effectOverride || inst.name)?.creatureEffect;
  try { return !!engine.creatureEffectStillAvailable(inst); } catch { return false; }
}

/** Index eines lebenden, handlungsfähigen Mao, dessen Effekt in diesem Zug noch frei ist (sonst -1). */
function maoIndex(engine, pi) {
  const gs = engine.gs;
  const heroes = gs.players[pi]?.heroes || [];
  for (let hi = 0; hi < heroes.length; hi++) {
    const h = heroes[hi];
    if (!h?.name || h.hp <= 0) continue;
    if (!istMao(h.name) && !(h.gainedEffectNames || []).includes(MAO)) continue;
    if (h.statuses?.frozen || h.statuses?.stunned || h.statuses?.negated) continue;
    if (gs.hoptUsed?.[`hero-effect:${h.name}:${pi}:${hi}`] === gs.turn) continue;
    return hi;
  }
  return -1;
}

/** Kann Mao JETZT feuern (Karten-Gate: frisch beschworene Bestie, 5 Karten in den Ablagen)? */
function maoJetztBereit(engine, pi) {
  const hi = maoIndex(engine, pi);
  if (hi < 0) return false;
  try {
    const inst = (engine.cardInstances || []).find(c => c.owner === pi && c.zone === 'hero' && c.heroIdx === hi);
    if (!inst) return false;
    return !!loadCardEffect(MAO).canActivateHeroEffect(engine._createContext(inst, { event: 'canHeroEffectCheck' }));
  } catch { return false; }
}

/** Gibt es in diesem Zug noch eine Löschzahlung (Bestie mit Kosten oder Mao)? `ohneInst`: diese Instanz nicht mitzählen. */
function zahlungAusstehend(engine, pi, { ohneInst = null, mitGate = false } = {}) {
  for (const inst of eigeneKreaturen(engine, pi)) {
    if (inst === ohneInst || inst.id === ohneInst?.id) continue;
    if (!isGuardianBeastCreature(inst.name) || FUELLER.has(inst.name)) continue;
    if (effektBereit(engine, inst, mitGate)) return true;
  }
  return mitGate ? maoJetztBereit(engine, pi) : maoHatZiel(engine, pi);
}

/** Mao ist frei UND eine in diesem Zug beschworene, nicht blockierte Bestie liegt (ohne Kosten-Gate). */
function maoHatZiel(engine, pi) {
  if (maoIndex(engine, pi) < 0) return false;
  return eigeneKreaturen(engine, pi).some(c => isGuardianBeastCreature(c.name) && c.turnPlayed === engine.gs.turn && !kreaturBlockiert(c));
}

/** Mindestkosten der übrigen bereiten Zahler (Reserve, die Tu nicht verbrauchen soll). */
function reserveFuerAndere(engine, pi, ohneName) {
  const MIN = { 'Guardian Beast Ji': 3, [HU]: 5, 'Guardian Beast Zhu': 8 };
  let summe = 0;
  let einmalOhne = false;
  for (const inst of eigeneKreaturen(engine, pi)) {
    if (!isGuardianBeastCreature(inst.name) || FUELLER.has(inst.name)) continue;
    if (!effektBereit(engine, inst, false)) continue;
    if (inst.name === ohneName && !einmalOhne) { einmalOhne = true; continue; }
    summe += MIN[inst.name] || 1;
  }
  if (ohneName !== MAO && maoHatZiel(engine, pi)) summe += 5;
  return summe;
}

/** Wirft der Spieler in DIESEM Zug noch eine Bestie aus der Hand (mit leerer Ablage)? */
function beschwoerungAusstehend(engine, pi) {
  const gs = engine.gs;
  const ps = gs.players[pi];
  if (!ps || gs.activePlayer !== pi) return false;
  if ((ps.discardPile || []).length > 0) return false;
  const namen = new Set((ps.hand || []).filter(isGuardianBeastCreature));
  try {
    if (engine.isCreationZoneUsable?.(pi)) for (const n of (ps.creationZone || [])) if (isGuardianBeastCreature(n)) namen.add(n);
  } catch { /* Vorrat unbekannt */ }
  if (namen.size === 0) return false;
  const frei = !ps[PER_TURN_FLAG];
  const aktionOffen = gs.currentPhase === PHASES.MAIN1 && (ps.heroesActedThisTurn || []).length === 0;
  for (const name of namen) {
    for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
      const h = ps.heroes[hi];
      if (!h?.name || h.hp <= 0) continue;
      if (h.statuses?.frozen || h.statuses?.stunned) continue;
      try {
        if (!engine.isCreatureSummonable(name, pi, hi)) continue;
        if (!engine.hatBeschwoerZone(pi, name, { heroIdx: hi })) continue;
      } catch { continue; }
      if (frei || aktionOffen) return true;
      try { if (engine.findAdditionalActionForCard(pi, name, hi)) return true; } catch { /* keine Zusatzaktion */ }
    }
  }
  return false;
}

/** Bringt ein Spell/Attack der Hand in der Action Phase noch eine Karte in die eigene Ablage? (Grob: Area-/Reaktions-Karten nicht.) */
function spaetereFuellungMoeglich(engine, pi) {
  const gs = engine.gs;
  const ps = gs.players[pi];
  if (gs.currentPhase !== PHASES.MAIN1 || (ps?.heroesActedThisTurn || []).length > 0) return false;
  const db = engine._getCardDB();
  return (ps.hand || []).some(n => {
    const cd = db[n];
    if (!cd || (cd.cardType !== 'Spell' && cd.cardType !== 'Attack')) return false;
    const sub = String(cd.subtype || '').toLowerCase();
    return !/area|reaction|surprise/.test(sub);
  });
}

/** Wieviele Karten soll Ma von jedem Deck millen (ohne Rücksicht auf die Parität)? */
function maSicher(engine, pi, cap) {
  const deck = (engine.gs.players[pi]?.mainDeck || []).length;
  const n = deck >= 20 ? 3 : deck >= 12 ? 2 : 1;
  return Math.max(1, Math.min(cap, n));
}

/** Mill-Menge für Ma (1..cap) — mit `null`, wenn Ma besser gar nicht feuert. */
function maMenge(engine, pi, cap) {
  const sicher = maSicher(engine, pi, cap);
  // Folgt noch eine Zahlung, richtet ihre Aufteilung die Parität — dann so viel Treibstoff wie sicher.
  if (zahlungAusstehend(engine, pi, { ohneInst: null })) return sicher;
  const { D, E } = stapelGroessen(engine, pi);
  const deck = (engine.gs.players[pi]?.mainDeck || []).length;
  const kreis = kreisAktiv(engine, pi);
  for (let n = sicher; n >= 1; n--) {
    if (endeOk(D + Math.min(n, deck), E, kreis)) return n;
  }
  return null;
}

/** Ist Mas Effekt jetzt bereit und sinnvoll (füllt, bevor bezahlt wird)? */
function maBereit(engine, pi) {
  if (beschwoerungAusstehend(engine, pi)) return false;
  const inst = eigeneKreaturen(engine, pi).find(c => c.name === MA && effektBereit(engine, c, true));
  if (!inst) return false;
  return maMenge(engine, pi, 3) != null;
}

// ── Löschzahlung (Galerie aus beiden Ablagen) ─────────────────────────

/** Galerie von `promptAndDeleteFromBothDiscards` (beide Ablagen, `pileSide`, Mengen über `validCounts`)? */
function istLoeschGalerie(promptData) {
  if (promptData?.type !== 'cardGalleryMulti') return false;
  if (promptData.requiredUniqueNames || promptData.requiredUniqueCount) return false;   // Zhu: eigene Ablage-Wahl je Stapel
  const cards = promptData.cards;
  if (!Array.isArray(cards) || cards.length === 0) return false;
  if (!Array.isArray(promptData.validCounts) || promptData.validCounts.length === 0) return false;
  return cards.every(c => c && c.pileSide && /^dp-\d+-\d+$/.test(c.entryId || ''));
}

/** Gegnerische Ziele (Helden + offene Kreaturen) für Bestien, die „gleich viele Ziele" wählen. */
function feindZiele(engine, pi, { ohneVerbrannte = false } = {}) {
  const oi = engine.opponentOf(pi);
  let ziele = [];
  try { ziele = buildAllBoardTargets(engine) || []; } catch { ziele = []; }
  return ziele.filter(t => {
    if (t.owner !== oi) return false;
    if (!ohneVerbrannte) return true;
    if (t.type === 'hero') return !engine.gs.players[t.owner]?.heroes?.[t.heroIdx]?.statuses?.burned;
    return !t.cardInstance?.counters?.burned;
  }).length;
}

/**
 * Bevorzugte Löschmenge und die zulässigen Ausweichmengen (für die Parität),
 * je Zahler. `gueltig` aufsteigend sortiert.
 */
function mengenPlan(engine, pi, titel, gueltig, gesamt) {
  const max = gueltig[gueltig.length - 1];
  const min = gueltig[0];
  const naechste = (n) => gueltig.filter(c => c <= n).pop() ?? min;
  // Treibstoff, der nach dieser Zahlung für die übrigen bereiten Zahler (andere Bestien, Mao) übrig bleiben soll.
  const verfuegbar = gesamt - reserveFuerAndere(engine, pi, titel);
  let bevorzugt;
  let ausweich = [];
  switch (titel) {
    case 'Guardian Beast Long':
      bevorzugt = naechste(Math.max(min, Math.min(verfuegbar, feindZiele(engine, pi, { ohneVerbrannte: true }))));
      ausweich = [bevorzugt - 1];
      break;
    case 'Guardian Beast She':
    case 'Guardian Beast Hou':
      bevorzugt = naechste(Math.max(min, Math.min(verfuegbar, feindZiele(engine, pi))));
      ausweich = [bevorzugt - 1];
      break;
    case 'Guardian Beast Gou':
      bevorzugt = naechste(Math.max(min, Math.min(verfuegbar, max)));
      ausweich = [bevorzugt - 1];
      break;
    case TU: {
      bevorzugt = gueltig.filter(c => c <= verfuegbar).pop() ?? min;
      const i = gueltig.indexOf(bevorzugt);
      ausweich = [gueltig[i - 1], gueltig[i + 1]];
      break;
    }
    default:
      bevorzugt = min;   // feste Kosten (Ji, Hu, Mao) — oder unbekannter Zahler: so billig wie möglich
  }
  return [bevorzugt, ...ausweich.filter(c => gueltig.includes(c) && c !== bevorzugt)];
}

/** Wahl von Menge `c` und Anteil `j` aus der eigenen Ablage: Parität zuerst, dann Menge, dann eigene zuerst. */
function waehleZahlung(D, Do, E, mengen, kreis) {
  for (const c of mengen) {
    if (c > D + Do) continue;
    for (let j = Math.min(c, D); j >= Math.max(0, c - Do); j--) {
      if (endeOk(D - j, E + j, kreis)) return { c, j, ok: true };
    }
  }
  const c = mengen.find(m => m <= D + Do);
  if (c == null) return null;
  return { c, j: Math.min(c, D), ok: false };
}

function loeschAntwort(engine, pi, promptData) {
  const cards = promptData.cards;
  const oi = engine.opponentOf(pi);
  const eigene = [];
  const fremde = [];
  cards.forEach((c, i) => {
    const owner = parseInt(/^dp-(\d+)-/.exec(c.entryId)[1], 10);
    (owner === pi ? eigene : fremde).push({ i, name: c.name });
  });
  const gueltig = promptData.validCounts.filter(n => Number.isInteger(n) && n > 0).sort((a, b) => a - b);
  if (!gueltig.length) return undefined;
  const { E } = stapelGroessen(engine, pi);
  const D = eigene.length;
  const Do = fremde.length;
  const mengen = mengenPlan(engine, pi, promptData.title, gueltig, D + Do);
  const wahl = waehleZahlung(D, Do, E, mengen, kreisAktiv(engine, pi));
  if (!wahl) return undefined;
  // Gegnerische Karten: die für den Gegner wertvollsten zuerst (nimmt ihm Rückhol-Ziele).
  const wertFuerGegner = (name) => {
    try { const v = engine._cpuEstimateHandValue?.(oi, name); if (Number.isFinite(v)) return v; } catch { /* Schätzung optional */ }
    const cd = engine._getCardDB()[name];
    return cd && typeof engine.aktuelleStufe === 'function' ? engine.aktuelleStufe(cd, oi, { pileSide: 'discard' }) : 0;   // gegnerische Ablage: aktuelle Stufe
  };
  fremde.sort((a, b) => wertFuerGegner(b.name) - wertFuerGegner(a.name));
  const gewaehlt = [...eigene.slice(0, wahl.j), ...fremde.slice(0, wahl.c - wahl.j)];
  return { selectedIndices: gewaehlt.map(e => e.i), selectedCards: gewaehlt.map(e => e.name) };
}

// ── Mas Mill-Menge ────────────────────────────────────────────────────

function istMaWahl(promptData) {
  return promptData?.type === 'optionPicker' && promptData.title === MA
    && (promptData.options || []).some(o => /^n-\d+$/.test(String(o.id)));
}

function maAntwort(engine, pi, promptData) {
  const mengen = (promptData.options || []).map(o => /^n-(\d+)$/.exec(String(o.id))).filter(Boolean).map(m => parseInt(m[1], 10));
  if (!mengen.length) return undefined;
  const cap = Math.max(...mengen);
  const n = maMenge(engine, pi, cap) ?? maSicher(engine, pi, cap);
  const id = `n-${Math.min(cap, Math.max(1, n))}`;
  return mengen.includes(parseInt(id.slice(2), 10)) ? { optionId: id } : undefined;
}

// ── Vertrag ───────────────────────────────────────────────────────────

function antwort(engine, pi, promptData) {
  if (istLoeschGalerie(promptData)) return loeschAntwort(engine, pi, promptData);
  if (istMaWahl(promptData)) return maAntwort(engine, pi, promptData);
  return undefined;
}

function beansprucht(engine, pi, promptData) {
  return istLoeschGalerie(promptData) || istMaWahl(promptData);
}

/** Legt dieses Artefakt beim Ausspielen eine Karte in die eigene Ablage? (Ausrüstung/Permanents bleiben liegen.) */
function artefaktFuelltAblage(cd) {
  if (!cd || cd.cardType !== 'Artifact') return false;
  return !/equip|permanent|reaction/.test(String(cd.subtype || '').toLowerCase());
}

function veto(engine, pi, aktion) {
  const db = engine._getCardDB();
  switch (aktion?.art) {
    case 'artefakt':
      return artefaktFuelltAblage(db[aktion.cardName]) && beschwoerungAusstehend(engine, pi);
    case 'karte': {
      // Nur Zusatzaktionen: die Grund-Aktion der Action Phase gehört ohnehin der Bestie (Vorrang).
      if (!aktion.zusatz || isGuardianBeastCreature(aktion.cardName)) return false;
      const cd = db[aktion.cardName];
      if (!cd || (cd.cardType !== 'Spell' && cd.cardType !== 'Attack')) return false;
      if (/area/.test(String(cd.subtype || '').toLowerCase())) return false;
      return beschwoerungAusstehend(engine, pi);
    }
    case 'kreaturEffekt': {
      const name = aktion.inst?.counters?._effectOverride || aktion.cardName;
      if (!isGuardianBeastCreature(name)) return false;
      if (name === YANG) return false;
      if (name === MA) return beschwoerungAusstehend(engine, pi) || maMenge(engine, pi, 3) == null;
      // Zahler: erst beschwören, dann füllen, dann zahlen.
      if (beschwoerungAusstehend(engine, pi)) return name !== HU;
      if (maBereit(engine, pi)) return true;
      if (name !== TU && name !== HU && spaetereFuellungMoeglich(engine, pi)) return true;
      return false;
    }
    case 'heldEffekt': {
      const hero = engine.gs.players[pi]?.heroes?.[aktion.heroIdx];
      const n = hero?.name;
      if (istMao(n) || (hero?.gainedEffectNames || []).includes(MAO)) {
        return beschwoerungAusstehend(engine, pi) || maBereit(engine, pi) || spaetereFuellungMoeglich(engine, pi);
      }
      if (n === COOLDIN) {
        // Cooldin beendet den Zug: erst alles andere des Plans.
        if (beschwoerungAusstehend(engine, pi) || maBereit(engine, pi) || maoJetztBereit(engine, pi)) return true;
        const gs = engine.gs;
        return gs.currentPhase === PHASES.MAIN1 && (gs.players[pi]?.heroesActedThisTurn || []).length === 0
          && zahlungAusstehend(engine, pi, { mitGate: true });
      }
      return false;
    }
    default:
      return false;
  }
}

function vorrang(engine, pi, aktion) {
  switch (aktion?.art) {
    case 'karte':
      return (isGuardianBeastCreature(aktion.cardName) && (engine.gs.players[pi]?.discardPile || []).length === 0) ? 1 : 0;
    case 'kreaturEffekt': {
      const name = aktion.inst?.counters?._effectOverride || aktion.cardName;
      return (name === MA && !beschwoerungAusstehend(engine, pi) && maMenge(engine, pi, 3) != null) ? 1 : 0;
    }
    case 'heldEffekt': {
      const hero = engine.gs.players[pi]?.heroes?.[aktion.heroIdx];
      return (istMao(hero?.name) || (hero?.gainedEffectNames || []).includes(MAO)) ? 1 : 0;
    }
    default:
      return 0;
  }
}

module.exports = {
  name: NAME,
  gilt, antwort, beansprucht, veto, vorrang,
  // für die Bewertung (First Circle) und Tests
  paritaetsWert, endeOk, kreisAktiv, waehleZahlung, beschwoerungAusstehend, maMenge,
};
