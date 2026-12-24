'use strict';
// ═══════════════════════════════════════════
//  CPU-Bausteine für Brand-Decks (Spielgestalter 23.12.2026, Burning Inferno)
//
//  Das Deck gewinnt, indem es die GEGNER verbrennt und dann Goff (mit Gon: doppelter Brandschaden an Gegnerzielen) und
//  Heat Wave (150 Schaden an schon Verbrannten) ausspielt. Im Moment des Heat Wave sollen möglichst wenige EIGENE Ziele
//  brennen (sie nehmen die 150 ebenfalls). Diese Helfer lesen nur Karten-Verträge, keine Kartennamen:
//    • `cpuMeta.gegnerBrandFaktor(engine, inst)` an einer Support-Karte → Faktor für den Brandschaden an Gegnerzielen (Goff: 2 mit Gon).
//    • `cpuMeta.brandTickNeutral` an einer Support-Karte → eigene Brand-Ticks kosten den Kontrolleur nichts (Luna Kiai).
//    • `cpuMeta.brandZiehen` an einem Helden mit `chargeKey`/`chargesPerTurn` → zieht je neu verbranntem Ziel (Luna Pele).
//    • `cpuMeta.brandFlaeche` an einem Spell → trifft schon Verbrannte und verschont seinen Wirker (Heat Wave).
//  Jonglieren (Spielgestalter 24.12.2026: „Es soll also mit Burns jonglieren" — zufügen, ernten, wieder heilen; Reihenfolge in `_leitplanke-brand.js`):
//    • `cpuMeta.brandErnte: { artefakt | effekt | gratisBeschwoerung: true }` → Karte, die brennende Ziele belohnt (Heart of the Mountain, Candlestick Squire, Luna Kiai).
//    • `cpuMeta.brandHeiler: { beschwoerung | effekt | artefakt: true, auchKreaturen?, nurAlte? }` → heilt eigene Brände (Waitress, Candlestick Squire, Coffee).
//    • `cpuMeta.brandSeite: true` an einem Spell → verbrennt alle Ziele eines gewählten Spielers (Divine Gift of Fire).
//    • `cpuMeta.eigenBrandSchaden: 0.5` an einer Support-Karte → eigene Verbrannte nehmen nur diesen Anteil (Dichotomy of Luna and Tempeste).
// ═══════════════════════════════════════════
const { loadCardEffect } = require('./_loader');

const offen = (inst) => inst && inst.zone === 'support' && !inst.faceDown;
const kontrolle = (inst) => inst.controller ?? inst.owner;

/** Höchster Faktor, mit dem Brandschaden an Gegnerzielen von `pi` wirkt (1 = normal). */
function gegnerBrandFaktor(engine, pi) {
  let f = 1;
  for (const inst of engine.cardInstances || []) {
    if (!offen(inst) || kontrolle(inst) !== pi) continue;
    const fn = loadCardEffect(inst.name)?.cpuMeta?.gegnerBrandFaktor;
    if (typeof fn !== 'function') continue;
    try { const v = Number(fn(engine, inst)); if (v > f) f = v; } catch { /* Vertrag optional */ }
  }
  return f;
}

/** Kostet ein eigener Brand-Tick `pi` nichts (Luna Kiai auf dem Brett)? */
function eigenerBrandNeutral(engine, pi) {
  for (const inst of engine.cardInstances || []) {
    if (!offen(inst) || kontrolle(inst) !== pi) continue;
    if (loadCardEffect(inst.name)?.cpuMeta?.brandTickNeutral) return true;
  }
  return false;
}

/** Wie viele Karten zieht `pi` in diesem Zug noch für neu verbrannte Ziele (Summe der Ladungen aller `brandZiehen`-Helden)? */
function brandZiehenRest(engine, pi) {
  const gs = engine.gs;
  let rest = 0;
  try {
    const { usesLeft } = require('./_charges');
    for (let p = 0; p < (gs.players || []).length; p++) {
      for (const h of (gs.players[p]?.heroes || [])) {
        if (!h?.name || h.hp <= 0) continue;
        if (engine.heroSideOf && engine.heroSideOf(p, h) !== pi) continue;
        if (!engine.heroSideOf && p !== pi) continue;
        const sc = loadCardEffect(h.name);
        if (!sc?.cpuMeta?.brandZiehen || !sc.chargeKey) continue;
        rest += usesLeft(h, gs, { key: sc.chargeKey, max: sc.chargesPerTurn || 1 });
      }
    }
  } catch { return 0; }
  return rest;
}

/** Brand-Flächen-Spells (`cpuMeta.brandFlaeche`) auf der Hand und im Deck von `pi`. */
function brandFlaechenVorrat(engine, pi) {
  const ps = engine.gs.players[pi];
  const zaehle = (liste) => (liste || []).filter(n => loadCardEffect(n)?.cpuMeta?.brandFlaeche).length;
  return { hand: zaehle(ps?.hand), deck: zaehle(ps?.mainDeck) };
}

/** Wer wirkt den nächsten Brand-Flächen-Spell? Die lebenden eigenen Helden mit der höchsten Destruction Magic (mind. 1). */
function brandFlaechenWirker(engine, pi) {
  const ps = engine.gs.players[pi];
  let best = 0, wer = [];
  (ps?.heroes || []).forEach((h, hi) => {
    if (!h?.name || h.hp <= 0) return;
    let lv = 0;
    try { lv = engine.heroSchoolLevel('Destruction Magic', pi, hi) || 0; } catch { lv = 0; }   // stufe-ok: Ability-Stufe des Helden, keine Kartenstufe
    if (lv > best) { best = lv; wer = [hi]; } else if (lv === best && lv > 0) wer.push(hi);
  });
  return best > 0 ? wer : [];
}

// ── Jonglieren: Brände zählen, ernten, heilen ────────────────────────────────────────────────────

const ZIEH_KAPPE = 4;   // Heart of the Mountain, Candlestick Squire: „max 4"
const metaVon = (name) => loadCardEffect(name)?.cpuMeta || null;

/** Alle brennenden Ziele auf dem Brett (beide Seiten, Helden und offene Support-Karten) — so zählen Heart of the Mountain und Candlestick Squire. */
function brennendeZiele(engine) {
  let n = 0;
  for (const ps of (engine.gs.players || [])) for (const h of (ps?.heroes || [])) if (h?.name && h.hp > 0 && h.statuses?.burned) n++;
  for (const inst of engine.cardInstances || []) if (offen(inst) && inst.counters?.burned) n++;
  return n;
}

const eigeneHelden = (engine, pi) => (typeof engine.heroesControlledBy === 'function'
  ? engine.heroesControlledBy(pi)
  : (engine.gs.players[pi]?.heroes || []).map((hero, heroIdx) => ({ physOwner: pi, heroIdx, hero }))
).filter(x => x.hero?.name && x.hero.hp > 0);

/** Eigene Helden, deren Brand sich heilen lässt. `nurAlte`: nur Brände aus früheren Zügen (Coffee). */
function heilbareHelden(engine, pi, { nurAlte = false } = {}) {
  return eigeneHelden(engine, pi).filter(({ physOwner, heroIdx, hero }) => {
    const b = hero.statuses?.burned;
    if (!b || b.unhealable) return false;
    if (nurAlte && !(b.appliedTurn < engine.gs.turn)) return false;
    try { return !engine._heroStatusRemovalBlocked?.(physOwner, heroIdx, 'burned'); } catch { return true; }
  });
}

/** Eigene brennende Kreaturen, deren Brand sich heilen lässt. */
function heilbareKreaturen(engine, pi) {
  return (engine.cardInstances || []).filter(i => offen(i) && kontrolle(i) === pi && i.counters?.burned
    && (typeof engine.getRemovableCreatureStatuses !== 'function' || engine.getRemovableCreatureStatuses(i).includes('burned')));
}

const handlungsfaehig = (engine, x) => !(x.hero.statuses?.frozen || x.hero.statuses?.stunned || x.hero.statuses?.bound)
  && (typeof engine.canHeroPerformAction !== 'function' || engine.canHeroPerformAction(x.physOwner, x.heroIdx));

/** Eigene Helden, die die Handkarte `name` jetzt einsetzen können (Stufe, handlungsfähig; Creature: freie Support Zone). */
function einsetzbarVon(engine, pi, name) {
  const cd = engine._getCardDB()[name];
  const ps = engine.gs.players[pi];
  if (!cd || !ps) return [];
  if (cd.cardType === 'Creature' && ps.summonLocked) return [];
  return eigeneHelden(engine, pi).filter(x => {
    if (x.physOwner !== pi || !handlungsfaehig(engine, x) || !engine.heroMeetsLevelReq(pi, x.heroIdx, cd)) return false;
    if (cd.cardType !== 'Creature') return true;
    const zonen = ps.supportZones?.[x.heroIdx] || [];
    return [0, 1, 2].some(z => (zonen[z] || []).length === 0);
  });
}

/** Aktiver Effekt einer eigenen Kreatur in diesem Zug noch frei (ohne das Karten-Gate: ein Heiler ohne brennendes Ziel zählt mit)? */
const effektFrei = (engine, inst) => !(inst.turnPlayed === engine.gs.turn && !inst.counters?._hasHaste)
  && engine.gs.hoptUsed?.[`creature-effect:${inst.id}`] !== engine.gs.turn;

/** Wie viele eigene Brände kann `pi` in DIESEM Zug noch heilen (Kreaturen aus der Hand mit Gratis-Beschwörung + Kreatur-Effekte; Artefakte zählen nicht, Coffee heilt nur alte Brände)? */
function heilKapazitaet(engine, pi) {
  const ps = engine.gs.players[pi];
  if (!ps || engine.gs.activePlayer !== pi) return 0;
  let n = 0;
  const jeName = new Map();
  for (const c of (ps.hand || [])) if (metaVon(c)?.brandHeiler?.beschwoerung) jeName.set(c, (jeName.get(c) || 0) + 1);
  let plaetze = 0;
  if (jeName.size) for (const x of eigeneHelden(engine, pi)) if (x.physOwner === pi) for (let z = 0; z < 3; z++) if (!((ps.supportZones?.[x.heroIdx]?.[z] || []).length)) plaetze++;
  for (const [c, k] of jeName) if (einsetzbarVon(engine, pi, c).length) n += k;
  n = Math.min(n, plaetze);
  for (const inst of engine.cardInstances || []) if (offen(inst) && kontrolle(inst) === pi && metaVon(inst.name)?.brandHeiler?.effekt && effektFrei(engine, inst)) n++;
  return n;
}

/** Anteil des Schadens, den eigene Verbrannte nehmen (Dichotomy of Luna and Tempeste: 0,5; ihr Halbieren stapelt nicht). */
function eigenBrandSchaden(engine, pi) {
  let f = 1;
  for (const inst of engine.cardInstances || []) {
    if (!offen(inst) || kontrolle(inst) !== pi) continue;
    const v = Number(metaVon(inst.name)?.eigenBrandSchaden);
    if (v > 0 && v < f) f = v;
  }
  return f;
}

/** Ziele von Spieler `seite` (≠ `pi`), die jetzt neu verbrannt werden könnten: { helden, kreaturen, lebend } — geschützt in der ersten Runde = 0. */
function verbrennbareGegner(engine, pi, seite) {
  const gs = engine.gs;
  const ps = gs.players[seite];
  const helden = (ps?.heroes || []).filter(h => h?.name && h.hp > 0);
  if (!ps || gs.firstTurnProtectedPlayer === seite) return { helden: 0, kreaturen: 0, lebend: helden.length };
  const frei = helden.filter(h => !h.statuses?.burned && !h.statuses?.immune && !h.statuses?.burn_immune).length;
  const db = engine._getCardDB();
  const kreaturen = (engine.cardInstances || []).filter(i => offen(i) && kontrolle(i) === seite && !i.counters?.burned && db[i.name]?.cardType === 'Creature'
    && (typeof engine.canApplyCreatureStatus !== 'function' || engine.canApplyCreatureStatus(i, 'burned'))).length;
  return { helden: frei, kreaturen, lebend: helden.length };
}

/** Ein Held von `pi`, der jetzt einen Brand-Flächen-Spell der Hand wirken kann, den dessen eigene Abwägung (`cpuPlayVeto`) auch zulässt — sonst -1. */
function flaechenSpellBereit(engine, pi, { ohneAbwaegung = false } = {}) {
  const hand = [...new Set(engine.gs.players[pi]?.hand || [])].filter(n => metaVon(n)?.brandFlaeche);
  for (const n of hand) for (const x of einsetzbarVon(engine, pi, n)) {
    if (ohneAbwaegung || !loadCardEffect(n).cpuPlayVeto?.(engine, pi, x.heroIdx, { additional: false })) return x.heroIdx;
  }
  return -1;
}

module.exports = {
  gegnerBrandFaktor, eigenerBrandNeutral, brandZiehenRest, brandFlaechenVorrat, brandFlaechenWirker,
  ZIEH_KAPPE, brennendeZiele, eigeneHelden, heilbareHelden, heilbareKreaturen, einsetzbarVon, effektFrei, heilKapazitaet, eigenBrandSchaden, verbrennbareGegner, flaechenSpellBereit,
};
