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
//    entfernungsWahl(…)                Die gemeinsame Zielwahl aller Karten, die etwas vom Brett entfernen (Spielgestalter 28.12.2026: „Wende die Tally auch auf andere Removal-Karten
//                                      wie Yeeting an"). Erkannt am Kartentext (`istEntfernung`), das Gehirn fragt sie vor MCTS-Plan und gelernten Vorlieben; Leitplanken und ein eigenes
//                                      `cpuResponse` der Karte gehen vor. Karten mit eigener Wahl (The Yeeting, Overheat, Mine! Mine! Mine!, Kidnapping …) rechnen selbst mit `verlust`.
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
const COOLDIN = 'Cooldin, King of Coolness';
/** Schulen: ohne die letzte Kopie im Team sind alle Karten dieser Schule ab Stufe 1 unspielbar. */
const SCHULEN = new Set(['Destruction Magic', 'Decay Magic', 'Magic Arts', 'Support Magic', 'Summoning Magic', 'Fighting']);

/** Wie viele Karten seiner Hand und seines Decks kann er ohne diese Stufe nicht mehr wirken? (Die CPU darf das Deck des Gegners kennen.) 0 = keine, 1 = alle */
function schulBedarf(engine, pi, schule, danach, stapel) {
  const ps = engine.gs.players[pi], l = [...(ps?.hand || []), ...(ps?.mainDeck || [])];
  if (!l.length) return 0;
  const db = engine._getCardDB(), weg = l.filter(n => { const c = db[n]; return c && (c.spellSchool1 === schule || c.spellSchool2 === schule) && (c.level || 0) > danach && (c.level || 0) <= stapel; }).length;   // stufe-ok: gedruckte Stufe, nur Schätzwert für fremde Karten
  return weg / l.length;
}
/** Laufender Ertrag einer Ability auf dieser Stufe laut ihrem Skript (`supportYield`: Gold, Karten, Potions, Schaden je Zug). */
function abilityErtrag(name, stufe) {
  if (stufe < 1) return 0;
  try {
    const y = require('./_loader').loadCardEffect(name)?.supportYield?.(stufe) || {};
    return KARTE * ((y.drawsPerTurn || 0) + (y.potionDrawsPerTurn || 0)) + 2 * (y.goldPerTurn || 0) + SCHADEN * (y.damagePerTurn || 0);
  } catch { return 0; }
}
/**
 * Eine Ability verliert ihre OBERSTE Kopie: wie viel geht mit der niedrigeren Stufe verloren? Schulen: was bisher auf den wegfallenden Stufen gewirkt wurde ODER was er danach nicht mehr wirken
 * kann (Entscheidung zu Fire Bomb, 1.1.2027). Übrige Abilities: gemessener Nutzen oder der Unterschied ihres laufenden Ertrags (Wealth, Alchemy, Leadership 3 …).
 */
function abilityVerlust(engine, pi, inst) {
  const ps = engine.gs.players[pi], held = ps?.heroes?.[inst.heroIdx];
  if (!lebt(held)) return 4;
  const zonen = ps.abilityZones?.[inst.heroIdx] || [], platz = zonen[inst.zoneSlot]?.includes?.(inst.name) ? zonen[inst.zoneSlot] : zonen.find(z => z?.[0] === inst.name), name = platz?.[0] || inst.name;   // Performance zählt als die Ability, auf der sie liegt
  const stapel = platz?.length || 1;
  const sonst = Math.max(0, ...(ps.heroes || []).map((h, i) => (i !== inst.heroIdx && lebt(h) ? (ps.abilityZones?.[i] || []).find(z => z?.[0] === name)?.length || 0 : 0)));
  const danach = Math.max(sonst, stapel - 1), grund = 16 + 8 * stapel + (!danach && SCHULEN.has(name) ? 14 : 0), nutz = engine._schoolUse?.[pi]?.[name], zuege = Math.max(1, Math.ceil((engine.gs.turn || 1) / 2));
  if (SCHULEN.has(name)) {
    const weg = nutz?.casts ? (nutz.levels || []).filter(l => l > danach).length / Math.max(1, (nutz.levels || []).length) : 0;       // Stufen, die ohne diese Kopie niemand mehr wirkt
    return grund + Math.max(nutz?.casts ? ZUEGE * WIRKEN * (nutz.casts / zuege) * (weg + 0.1) : 0, danach < stapel ? Math.min(75, 260 * schulBedarf(engine, pi, name, danach, stapel)) : 0);
  }
  const g = gebucht(engine, pi, name === inst.name ? inst : { ...inst, name }), y = Math.max(0, abilityErtrag(name, stapel) - abilityErtrag(name, stapel - 1));
  return grund + ZUEGE * Math.max(g ? g * (sonst >= stapel ? 0.3 : 1) / stapel : 0, y);
}

/** Was verliert der Kontrolleur von `inst`, wenn die Karte das Brett verlässt? */
function verlust(engine, inst) {
  if (!inst || inst.counters?.immovable || inst.name === 'Pollution Token') return 0;                                              // der belegte Platz schadet dem Gegner, er soll liegen bleiben
  const pi = inst.controller ?? inst.owner;
  let cd = null; try { cd = engine.getEffectiveCardData(inst); } catch { /* Kartendaten */ }
  cd = cd || engine._getCardDB()[inst.name] || {};
  const kosten = Math.min(30, cd.cost || 0);
  if (inst.zone === 'surprise' || inst.faceDown) return 40;
  if (hasCardType(cd, 'Ability')) return abilityVerlust(engine, pi, inst);
  let grund;
  if (inst.zone === 'support' && engine.zaehltAlsCreature(inst)) { let w = 60; try { w = engine.kreaturWert(inst); } catch { /* Mittelwert */ } grund = 0.6 * w; }
  else if (inst.zone === 'support') grund = hasCardType(cd, 'Artifact') ? 26 + 1.5 * kosten : 45 + 8 * (cd.level || 0);   // stufe-ok: liegendes Attachment, kein Wirken
  else if (inst.zone === 'area') grund = (45 + kosten) * ((engine.gs.players[pi]?.heroes || []).some(h => lebt(h) && h.name === COOLDIN) ? 0.4 : 1);   // Cooldin sucht sich gratis die nächste
  else if (inst.zone === 'permanent') grund = 40 + kosten;
  else return 15;
  const g = gebucht(engine, pi, inst), t = textErtrag(cd), alt = (engine.gs.turn || 1) - (inst.turnPlayed ?? 0) >= 4;
  return grund + ZUEGE * (g == null ? (alt ? 0.3 : 0.7) * t : alt ? g : Math.max(g, 0.7 * t));
}

/** Die Karteninstanz eines Ziels (`_cardInstance` / `cardInstance`, sonst über den Platz; bei einem Ability-Stapel die oberste Kopie). */
function zielInst(engine, t) {
  const inst = t?._cardInstance || t?.cardInstance;
  if (inst) return inst;
  const zone = t?.type === 'ability' ? 'ability' : t?.type === 'equip' || t?.type === 'creature' ? 'support' : t?.type === 'surprise' ? 'surprise' : null;
  if (!zone) return t?.type === 'area' ? engine.cardInstances.find(c => c.zone === 'area' && c.owner === t.owner && c.name === t.cardName) || null : null;
  return engine.cardInstances.filter(c => c.zone === zone && engine.physicalSide(c) === t.owner && c.heroIdx === t.heroIdx && (t.slotIdx == null || c.zoneSlot === t.slotIdx) && (!t.cardName || c.name === t.cardName)).pop() || null;
}

/** Gegnerische Ziele einer Zielliste, wertvollstes zuerst: `[{ t, inst, w }]`. */
function rangliste(engine, pi, ziele) {
  const l = [];
  for (const t of ziele || []) {
    if (!t || t.ineligible || t.wirkungslos || t.type === 'hero') continue;
    const inst = zielInst(engine, t);
    if (!inst || engine.gs.firstTurnProtectedPlayer === (inst.controller ?? inst.owner) || engine.isOmniImmune?.(inst, pi)) continue;   // die Wirkung verpuffte
    if ((inst.controller ?? inst.owner) !== pi) l.push({ t, inst, w: verlust(engine, inst) });
  }
  return l.sort((a, b) => b.w - a.w);
}
/** Das wertvollste gegnerische Ziel einer Zielliste: `{ t, inst, w }` oder `null`. */
const bestesZiel = (engine, pi, ziele) => rangliste(engine, pi, ziele)[0] || null;

// ── Gemeinsame Zielwahl ──────────────────────────────────────────────────────

const KARTE_TXT = '(?:card|creature|artifact|ability|abilitie|area|spell|surprise)s?';
const WEG_TXT = /\b(?:defeat (?:it|them)|destroy|delet|send|sends|remove|shuffled? |to (?:the|your|their|its) (?:discard|hand)|to your hand|owner's (?:hand|deck)|(?:top|bottom)[^.]* deck)/i;
const _entfernt = new Map();
/** „Choose any/a/up to N … card(s) … and send/destroy/defeat/return …": entfernt die Karte (laut Text) gewählte Karten vom Brett? */
function istEntfernung(cd) {
  if (!cd?.name) return false;
  if (!_entfernt.has(cd.name)) {
    const wahl = new RegExp(`choose (?:any number of|any|an?|up to \\d|\\d|a different)(?: other)?[^.]{0,40}?\\b${KARTE_TXT}\\b[^.]*`, 'gi');
    const t = String(cd.effect || '').replace(/"[^"]*"/g, '"X"');
    _entfernt.set(cd.name, (t.match(wahl) || []).some(s => WEG_TXT.test(s) && !/from your (?:hand|deck|discard)/i.test(s) && !/\bdamage\b/i.test(s)));
  }
  return _entfernt.get(cd.name);
}

const MINDEST = 12;                                // eine freiwillige Wahl darunter lohnt nicht (Ability eines besiegten Hero, Pollution Token)
/**
 * Zielwahl für einen Entfernungs-Prompt: `[ids]`, `[]` = ablehnen, `undefined` = nicht zuständig (Schaden, Status, Heilung, Heroes zur Wahl, nur eigene Ziele).
 * Mehrfachwahl („any number of Artifacts OR an Ability", `exclusiveTypes`/`maxPerType`): die Gruppe mit der größten Summe.
 */
function entfernungsWahl(engine, pi, ziele, config = {}) {
  if (!Array.isArray(ziele) || !ziele.length || config.isHealing || config.isHeal || config.appliesStatus || config.selfDamage || config._abilityCost || config.baseDamage > 0 || config.side === 'own' || config.side === 'my') return undefined;
  const cd = engine._getCardDB()[config.source || config.title];
  if (!istEntfernung(cd) || ziele.some(t => t?.type === 'hero')) return undefined;
  const l = rangliste(engine, pi, ziele).filter(x => x.w > 0);
  if (!l.length) return undefined;
  const max = Math.max(1, config.maxTotal || config.maxSelect || 1), frei = config.cancellable !== false;
  const nebenkosten = /Pollution Token/.test(cd.effect || '');                                                                    // Sun Beam: je Karte ein Pollution Token
  const gruppen = config.exclusiveTypes ? [...new Set(l.map(x => x.t.type))].map(a => l.filter(x => x.t.type === a).slice(0, config.maxPerType?.[a] ?? max)) : [l];
  const wahl = gruppen.map(g => g.slice(0, max).filter((x, i) => x.w >= (i && nebenkosten ? 45 : frei || i ? MINDEST : 0))).map(g => ({ g, w: g.reduce((k, x) => k + x.w, 0) })).sort((a, b) => b.w - a.w)[0].g;
  if (wahl.length < (config.minRequired || 1)) return frei && !wahl.length ? [] : undefined;
  return wahl.map(x => x.t.id);
}

module.exports = { ausLog, ausSchaden, textErtrag, gebucht, schulBedarf, abilityErtrag, verlust, zielInst, rangliste, bestesZiel, istEntfernung, entfernungsWahl };
