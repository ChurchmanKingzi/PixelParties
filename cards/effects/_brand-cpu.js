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

module.exports = { gegnerBrandFaktor, eigenerBrandNeutral, brandZiehenRest, brandFlaechenVorrat, brandFlaechenWirker };
