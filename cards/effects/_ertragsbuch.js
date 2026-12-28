// ═══════════════════════════════════════════
//  CPU: ERTRAGSBUCH — was hat ein Spieler von jeder seiner liegenden Karten?
//
//  Spielgestalter 28.12.2026 (Tengu Windstorm): „eine wertvolle Creature, eine wertvolle Ability, aber auch ein Attachment oder eine Area. Hierfür müsste die CPU eine
//  Tally führen, wie viel Value ein Gegner aus jeder gegebenen Karte bekommt; ein ‚Gathering Storm' wäre zum Beispiel extrem wertvoll."
//
//    buch (je Spieler und Kartenname)  Schaden, gezogene und gesuchte Karten, Aktivierungen — gefüllt vom Gehirn (`_cpu.js`: Log und Schadens-Hooks), nur im echten Spiel, nie in
//                                      Rollouts; es lebt auf der Engine, nicht im Spielstand.
//    verlust(engine, inst)             Was verliert der Kontrolleur, wenn DIESE Karte das Brett verlässt? Grundwert der Kartenart + erwarteter Ertrag der nächsten Züge. Skala wie
//                                      `kreaturWert`: eine kleine Creature ~40, eine tragende Karte 100 und mehr.
//
//  Eine Karte ohne Eintrag (frisch gelegt) schätzt `textErtrag` aus ihrem Text; was sie wirklich leistet, zählt danach mit.
//  Nutzer: `tengu-windstorm.js`; für jede Karte gedacht, die „any card on the board" entfernt.
// ═══════════════════════════════════════════

'use strict';

const { baseCardName, hasCardType } = require('./_hooks');

const ZUEGE = 2.5;                                  // so viele weitere Züge zählt ein laufender Ertrag
const SCHADEN = 0.3, KARTE = 20, SUCHE = 26, NUTZUNG = 14, WIRKEN = 24;

function eintrag(engine, pi, name, anlegen = false) {
  if (pi == null || pi < 0 || !name) return null;
  const n = baseCardName(name);
  if (!engine._ertragsbuch) { if (!anlegen) return null; engine._ertragsbuch = []; }
  const seite = engine._ertragsbuch[pi] || (anlegen ? (engine._ertragsbuch[pi] = Object.create(null)) : null);
  if (!seite) return null;
  return seite[n] || (anlegen ? (seite[n] = { schaden: 0, karten: 0, suchen: 0, nutzungen: 0, seit: engine.gs?.turn || 1 }) : null);
}

/** Vom Gehirn bei jedem Log-Eintrag gerufen (nicht in Rollouts). */
function ausLog(engine, type, d) {
  if (engine._inMctsSim || !d) return;
  const wer = d.player ?? d.activator;
  const pi = wer == null ? -1 : (engine.gs?.players || []).findIndex(p => p?.username === wer);
  if (pi < 0) return;
  switch (type) {
    case 'draw': if (d.source) eintrag(engine, pi, d.source, true).karten++; break;
    case 'deck_search': if (d.by) eintrag(engine, pi, d.by, true).suchen++; break;
    case 'ability_activated': case 'creature_effect_activated': case 'permanent_activated': if (d.card) eintrag(engine, pi, d.card, true).nutzungen++; break;
    case 'area_effect_activated': if (d.area) eintrag(engine, pi, d.area, true).nutzungen++; break;
    default:
  }
}

/** Schaden einer Karte an der Gegenseite (nicht in Rollouts). */
function ausSchaden(engine, source, betrag, zielSeite) {
  if (engine._inMctsSim || !source?.name || !(betrag > 0)) return;
  const pi = source.controller ?? source.owner ?? -1;
  if (pi < 0 || zielSeite === pi) return;
  eintrag(engine, pi, source.name, true).schaden += betrag;
}

/** Ertrag je Zug laut Kartentext: „deal N damage" / „draw N cards", das sich jede Runde wiederholt (Gathering Storm: 3 × 70). */
function textErtrag(cd) {
  const t = String(cd?.effect || '');
  if (!/(each|every) (of (your|their) )?turns?|once per turn|(start|end) of (each|every|your)/i.test(t)) return 0;
  const s = /(\d+) damage/i.exec(t), z = /choose (\d) targets/i.exec(t), k = /draw (?:up to )?(\d|a) card/i.exec(t);
  return (s ? Math.min(150, +s[1]) * (z ? +z[1] : /all (targets|heroes)/i.test(t) ? 3 : 1) * SCHADEN : 0) + (k ? (k[1] === 'a' ? 1 : +k[1]) * KARTE : 0);
}

/** Gemessener Ertrag je eigenem Zug, geteilt durch die liegenden Kopien; `null` = noch nichts gebucht. */
function gebucht(engine, pi, inst) {
  const e = eintrag(engine, pi, inst.name);
  if (!e) return null;
  const kopien = Math.max(1, engine.cardInstances.filter(c => c.name === inst.name && c.zone === inst.zone && (c.controller ?? c.owner) === pi).length);
  const zuege = Math.max(1, Math.ceil(((engine.gs.turn || 1) - Math.min(e.seit, inst.turnPlayed ?? e.seit) + 1) / 2));
  const w = e.schaden * SCHADEN + e.karten * KARTE + e.suchen * SUCHE;
  return (w || e.nutzungen * NUTZUNG) / zuege / kopien;
}

const lebt = (h) => !!h?.name && h.hp > 0;

/** Eine Ability verliert ihre OBERSTE Kopie: wie viel des bisher Gewirkten geht mit der niedrigeren Stufe verloren? */
function abilityVerlust(engine, pi, inst) {
  const ps = engine.gs.players[pi], held = ps?.heroes?.[inst.heroIdx];
  if (!lebt(held)) return 4;
  const stapel = (ps.abilityZones?.[inst.heroIdx] || []).find(z => z?.[0] === inst.name)?.length || 1;
  const sonst = Math.max(0, ...(ps.heroes || []).map((h, i) => (i !== inst.heroIdx && lebt(h) ? (ps.abilityZones?.[i] || []).find(z => z?.[0] === inst.name)?.length || 0 : 0)));
  const grund = 16 + 8 * stapel, danach = Math.max(sonst, stapel - 1), nutz = engine._schoolUse?.[pi]?.[inst.name], zuege = Math.max(1, Math.ceil((engine.gs.turn || 1) / 2));
  if (nutz?.casts) {
    const weg = (nutz.levels || []).filter(l => l > danach).length / Math.max(1, (nutz.levels || []).length);        // Stufen, die ohne diese Kopie niemand mehr wirkt
    return grund + ZUEGE * WIRKEN * (nutz.casts / zuege) * (weg + 0.1);
  }
  const g = gebucht(engine, pi, inst);
  return grund + (g ? ZUEGE * g * (sonst >= stapel ? 0.3 : 1) / stapel : 0);
}

/** Was verliert der Kontrolleur von `inst`, wenn die Karte das Brett verlässt? */
function verlust(engine, inst) {
  if (!inst || inst.counters?.immovable) return 0;
  const pi = inst.controller ?? inst.owner;
  let cd = null; try { cd = engine.getEffectiveCardData(inst); } catch { /* Kartendaten */ }
  cd = cd || engine._getCardDB()[inst.name] || {};
  const kosten = Math.min(30, cd.cost || 0);
  if (inst.zone === 'surprise' || inst.faceDown) return 40;
  if (hasCardType(cd, 'Ability')) return abilityVerlust(engine, pi, inst);
  let grund;
  if (inst.zone === 'support' && engine.zaehltAlsCreature(inst)) { let w = 60; try { w = engine.kreaturWert(inst); } catch { /* Mittelwert */ } grund = 0.6 * w; }
  else if (inst.zone === 'support') grund = hasCardType(cd, 'Artifact') ? 26 + 1.5 * kosten : 45 + 8 * (cd.level || 0);   // stufe-ok: liegendes Attachment, kein Wirken
  else if (inst.zone === 'area') grund = 45 + kosten;
  else if (inst.zone === 'permanent') grund = 40 + kosten;
  else return 15;
  const g = gebucht(engine, pi, inst), t = textErtrag(cd), alt = (engine.gs.turn || 1) - (inst.turnPlayed ?? 0) >= 4;
  return grund + ZUEGE * (g == null ? (alt ? 0.3 : 0.7) * t : alt ? g : Math.max(g, 0.7 * t));
}

/** Das wertvollste gegnerische Ziel einer Zielliste (`{ id, owner, _cardInstance | cardInstance }`): `{ t, w }` oder `null`. */
function bestesZiel(engine, pi, ziele) {
  let best = null;
  for (const t of ziele || []) {
    const inst = t._cardInstance || t.cardInstance;
    if (!inst || t.ineligible || (inst.controller ?? inst.owner) === pi) continue;
    const w = verlust(engine, inst);
    if (!best || w > best.w) best = { t, w };
  }
  return best;
}

module.exports = { ausLog, ausSchaden, textErtrag, gebucht, verlust, bestesZiel };
