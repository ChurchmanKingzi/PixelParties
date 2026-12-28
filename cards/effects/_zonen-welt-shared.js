'use strict';
// ═══════════════════════════════════════════
//  GETEILT: ZONEN-WELT — „Gigalopolis, the Mega-City" (+1 Support Zone) und „Barrel Home" (−1 Support Zone)         (Welle 6b)
//
//  Beide Areas ändern die Support Zonen ALLER Helden beider Seiten. Der Zustand wird deshalb nicht von den Karten, sondern HIER aus dem Brett abgeleitet und
//  idempotent abgeglichen (`abgleichen`): G = Zahl der Gigalopolis, B = Zahl der Barrel Homes in irgendeiner Area Zone.
//
//    • Gigalopolis: je Held EINE zusätzliche Support Zone, die nur Kreaturen aufnimmt — eine Inselzone (`islandZoneCount`), wie die von Flying Island in the Sky. Sie ist
//      die ERSTE Inselzone (Index 3): Flying-Island-Zonen kommen dahinter, `removeIslandZones` (rechtes Ende) trifft sie also nie. Bei ungerader Inselzahl liegt die Extra-Zone
//      LINKS (Client: `left = ceil(ic / 2)`; mit einer Zone: 1 | 2 | 3 | 4, die Ability Zones 1-3 über den Support Zonen 2-4).
//    • Barrel Home: „1 fewer Support Zone". Die ERSTE Fass-Wirkung hebt die Gigalopolis-Zone auf (wird entfernt, solange ein Fass liegt — „der Gigalopolis-Zone wird immer zuerst
//      entzogen"); jedes weitere Fass versiegelt eine GRUNDZONE (Platzhalter `_ZoneBarrel`: zählt für jede Frei-Prüfung als belegt, nimmt nichts auf, der Client zeichnet ein Fass).
//      Flying-Island-Zonen werden nie ZUERST entzogen — sind aber alle Grundzonen versiegelt und kommt noch ein Fass, werden auch sie versiegelt (rechts zuerst; Al, 27.10.). Gezählt wird also:
//      Inseln (Gigalopolis) = max(0, G − B); Siegel = min(Zahl aller Zonen des Helden, max(0, B − G)); Reihenfolge der Siegel: Grundzonen 3-2-1, dann Inselzonen von rechts. Fällt eine
//      versiegelte Inselzone mit ihrer Flying Island weg (`removeIslandZones` → Abgleich), schrumpft die Zahl der Siegel von selbst.
//
//  ── WAS GESCHIEHT MIT KARTEN IN EINER ZU SCHLIESSENDEN ZONE? ──────────────
//  Eine Kreatur zieht in eine freie Zone um (Inselzonen zuerst, damit Grundzonen für Ausrüstung frei bleiben). Gibt es keine, MUSS der Kontrolleur des Helden eine Karte aus seinen
//  Support Zonen in die Ablage schicken (Pflichtwahl, `promptEffectTarget`), danach zieht der Rest um. Die Karte geht OHNE Niederlage in die Ablage (`opts.ohneNiederlage` von
//  `actionMoveCard`: keine Todes-Hooks, aber `onCardLeaveZone` & Co.). Nichts davon ist „defeated".
//  Gezählt werden KARTEN, nicht gesperrte Zonen: eine nur gesperrte Zone (Boulder in a Bottle, die weiteren Zonen von Land Sharks/Populated Island Turtle) gilt als frei (`istFrei`).
//  Die Mehrzonen-Kreatur bleibt liegen und belegt, was übrig ist; öffnen sich wieder Zonen, belegt sie erneut bis zu drei (`nachbelegen`, Spielgestalter 24.12.2026).
//
//  ── Zustand ────────────────────────────────────────────────────────────
//  `ps._weltZonen[heldIdx] = { giga: <Zahl der von Gigalopolis angelegten Inselzonen>, siegel: [<Grundzonen-Indizes mit Fass-Platzhalter>] }`.
//  Abgleich: beim Ein-/Austritt einer der beiden Areas, am Zugbeginn (neue Helden) und beim Spielstart (vorab gelegte Areas im Puzzle/Skilltest). Reentrant-sicher
//  (`engine._weltZonenLaeuft`): ein Hook, der mitten im Abgleich einen neuen Abgleich auslöst, merkt ihn nur vor.
// ═══════════════════════════════════════════

const { ZONES, hasCardType, grundZonen } = require('./_hooks');
const { ZONE_BLOCKED, gesperrteZonen, nachbelegen } = require('./_multizone-shared');

const GIGA = 'Gigalopolis, the Mega-City';
const FASS = 'Barrel Home';
const SIEGEL = '_ZoneBarrel';
const KAPUTT_MAX = 6;

function zaehle(engine, name, ausser) {
  return engine.cardInstances.filter(c => c.zone === 'area' && c.name === name && c !== ausser && !engine.istKroneNegiert?.(c)).length;   // Crown of The Emperor: negiert = ohne Wirkung
}

function zustand(ps, hi) {
  if (!Array.isArray(ps._weltZonen)) ps._weltZonen = [];
  if (!ps._weltZonen[hi]) ps._weltZonen[hi] = { giga: 0, siegel: [] };
  return ps._weltZonen[hi];
}

/** Karten (Instanzen) in einer Support Zone dieses Helden auf dieser Brettseite. */
function instanzenIn(engine, pi, hi, z) {
  return engine.cardInstances.filter(c => (c.zone === ZONES.SUPPORT || c.zone === ZONES.NESTED) && c.heroIdx === hi && c.zoneSlot === z && engine.physicalSide(c) === pi);
}

/** Alle Karten (Instanzen) in den Support Zonen dieses Helden, die in die Ablage geschickt werden können (nicht die unverrückbare Divine Gift of Coolness). */
function alleKarten(engine, pi, hi) {
  return engine.cardInstances.filter(c => c.zone === ZONES.SUPPORT && c.heroIdx === hi && c.zoneSlot >= 0 && !c.counters?.immovable && engine.physicalSide(c) === pi);
}

function istKreatur(engine, inst) {
  const cd = engine.getEffectiveCardData(inst) || engine._getCardDB()[inst.name];
  return !!cd && hasCardType(cd, 'Creature');
}

/** Leer — oder nur gesperrt (keine Karte: Boulder in a Bottle, Land Sharks, Populated Island Turtle). */
function istFrei(engine, pi, hi, z) {
  return (engine.gs.players[pi].supportZones[hi][z] || []).length === 0 || gesperrteZonen(engine, pi, hi).includes(z);
}

/** Darf der Inhalt von Zone `z` umziehen? Kreaturen (auch der Anker einer Mehrzonen-Kreatur); kein Fass, keine Ausrüstung. */
function umziehbar(engine, pi, hi, z) {
  const slot = (engine.gs.players[pi].supportZones[hi] || [])[z] || [];
  if (slot.length === 0 || slot[0] === ZONE_BLOCKED || slot.some(n => n === SIEGEL)) return false;
  const insts = instanzenIn(engine, pi, hi, z);
  if (insts.length !== slot.length) return false;
  return insts.every(c => istKreatur(engine, c) && c.zone === ZONES.SUPPORT);
}

function zoneVerschieben(engine, pi, hi, von, nach) {
  const sup = engine.gs.players[pi].supportZones[hi];
  const insts = instanzenIn(engine, pi, hi, von);
  sup[nach] = sup[von];   // engine-direkt-ok: Zonen-Welt baut die ZONENSTRUKTUR um (Siegel-Platzhalter, Inselzonen, Umzug ganzer Zonen samt Instanzen) — keine Kartenbewegung
  sup[von] = [];
  for (const c of insts) c.zoneSlot = nach;
  engine.log('zonen_welt_umzug', { hero: engine.gs.players[pi].heroes?.[hi]?.name, von, nach });
}

/** Freie Zone ≠ `ausser`, die den Inhalt aufnehmen darf (Inselzonen nur Kreaturen — hier immer Kreaturen). Inselzonen zuerst. */
function freieZielZone(engine, pi, hi, ausser) {
  const sup = engine.gs.players[pi].supportZones[hi], BASIS = grundZonen(engine.gs.players[pi], hi);
  const reihe = [...sup.keys()].sort((a, b) => (b >= BASIS) - (a >= BASIS) || a - b).filter(z => z !== ausser);
  return reihe.find(z => (sup[z] || []).length === 0) ?? gesperrteZonen(engine, pi, hi).find(z => z !== ausser) ?? null;   // erst wirklich leere Zonen, dann nur gesperrte
}

/** Index-Verschiebung der Instanzen, wenn eine Zone eingefügt (+1) / entfernt (−1) wird. */
function indizesVerschieben(engine, pi, hi, ab, delta) {
  for (const c of engine.cardInstances) {
    if ((c.zone === ZONES.SUPPORT || c.zone === ZONES.NESTED) && c.heroIdx === hi && c.zoneSlot >= ab && engine.physicalSide(c) === pi) c.zoneSlot += delta;
  }
}

function gigaZoneAnlegen(engine, pi, hi) {
  const ps = engine.gs.players[pi];
  if (!ps.islandZoneCount) ps.islandZoneCount = [0, 0, 0];
  const sup = ps.supportZones[hi], BASIS = grundZonen(ps, hi);
  sup.splice(BASIS, 0, []);   // engine-direkt-ok: Zonen-Welt baut die ZONENSTRUKTUR um (Siegel-Platzhalter, Inselzonen, Umzug ganzer Zonen samt Instanzen) — keine Kartenbewegung
  ps.islandZoneCount[hi] = (ps.islandZoneCount[hi] || 0) + 1;
  indizesVerschieben(engine, pi, hi, BASIS, +1);   // die bisherige Zone 3 und alles dahinter rückt um eins nach rechts
  engine.log('zonen_welt_giga_zone', { hero: ps.heroes?.[hi]?.name, zonen: sup.length });
}

/** Vollwertige Zusatzzonen (Declare the Winner) gleich hinter den Grundzonen einfügen; Inselzonen und ihr Inhalt rücken nach rechts. */
function vollZonenAnlegen(engine, pi, hi, anzahl) {
  const ps = engine.gs.players[pi], ab = grundZonen(ps, hi);
  ps.supportZones[hi].splice(ab, 0, ...Array.from({ length: anzahl }, () => []));   // engine-direkt-ok: neue leere Zonen — keine Kartenbewegung
  indizesVerschieben(engine, pi, hi, ab, anzahl);
  const st = zustand(ps, hi);
  st.siegel = st.siegel.map(z => (z >= ab ? z + anzahl : z));
  if (!Array.isArray(ps._vollZonen)) ps._vollZonen = [0, 0, 0];
  ps._vollZonen[hi] = (ps._vollZonen[hi] || 0) + anzahl;
}

/** Wert einer Karte für die automatische Wahl (niedrig = zuerst weg): Ausrüstung vor Kreaturen, schwache Kreaturen vor starken. */
function kartenWert(engine, inst) {
  const cd = engine.getEffectiveCardData(inst) || engine._getCardDB()[inst.name] || {};
  if (!istKreatur(engine, inst)) return (cd.cost || 0);
  return 100 + (cd.level || 0) * 10 + (cd.hp || 0) / 50 + (cd.atk || 0) / 50;   // stufe-ok: CPU-Kartenwert, Kreatur
}

/**
 * „Its controller must send a card from its Support Zones to the discard pile." — der Kontrolleur des Helden wählt (Pflicht), die Karte geht OHNE Niederlage in die Ablage.
 * @param {Set<number>} [nurZonen] nur Karten aus diesen Zonen wählbar
 * @returns {Promise<boolean>} false, wenn nichts gesendet werden konnte
 */
async function karteSenden(engine, pi, hi, nurZonen, grund = FASS) {
  const hero = engine.gs.players[pi].heroes?.[hi];
  let karten = alleKarten(engine, pi, hi);
  if (nurZonen) karten = karten.filter(c => nurZonen.has(c.zoneSlot));
  if (karten.length === 0) return false;
  let gewaehlt = null;
  if (karten.length === 1 || engine._inMctsSim || engine._fastMode) {
    gewaehlt = karten.slice().sort((a, b) => kartenWert(engine, a) - kartenWert(engine, b))[0];
  } else {
    const ktrl = engine.heroSideOf(pi, hero);
    const ziele = karten.map(c => engine.kreaturZiel(c));
    const ids = await engine.promptEffectTarget(ktrl, ziele, {
      title: grund, source: grund,
      description: `${hero?.name || 'A Hero'} has more cards in its Support Zones than Support Zones. Choose a card to send to the discard pile.`,
      confirmLabel: 'Send to discard', confirmClass: 'btn-danger',
      cancellable: false, allowNonCreatureEquips: true, maxSelect: 1, maxTotal: 1,   // pflichtwahl: der Text zwingt zur Wahl („must send a card")
    });
    const id = Array.isArray(ids) ? ids[0] : ids;
    const z = ziele.find(t => t.id === id);
    gewaehlt = z ? z.cardInstance : karten.slice().sort((a, b) => kartenWert(engine, a) - kartenWert(engine, b))[0];
  }
  if (!gewaehlt) return false;
  engine.log('barrel_home_discard', { hero: hero?.name, card: gewaehlt.name, by: grund });
  await engine.actionMoveCard(gewaehlt, ZONES.DISCARD, -1, -1, { source: grund, sourceName: grund, ohneNiederlage: true });
  engine.sync();
  return gewaehlt.zone !== ZONES.SUPPORT;
}

/** Schließt die Gigalopolis-Zone (Index 3): Inhalt umziehen oder (Pflicht) eine Karte senden, dann Zone entfernen. */
async function gigaZoneSchliessen(engine, pi, hi) {
  const ps = engine.gs.players[pi];
  const z = grundZonen(ps, hi);
  for (let versuch = 0; versuch < KAPUTT_MAX; versuch++) {
    const sup = ps.supportZones[hi];
    if (sup.length <= z) break;
    if (istFrei(engine, pi, hi, z)) { sup[z] = []; break; }   // engine-direkt-ok: leer bzw. nur Sperrmarke
    const ziel = umziehbar(engine, pi, hi, z) ? freieZielZone(engine, pi, hi, z) : null;
    if (ziel != null) { zoneVerschieben(engine, pi, hi, z, ziel); engine.sync(); break; }
    if (!(await karteSenden(engine, pi, hi, null, GIGA))) return false;
  }
  const sup = ps.supportZones[hi];
  if (sup.length > z && (sup[z] || []).length > 0) return false;
  if (sup.length > z) {
    sup.splice(z, 1);   // engine-direkt-ok: Zonen-Welt baut die ZONENSTRUKTUR um (Siegel-Platzhalter, Inselzonen, Umzug ganzer Zonen samt Instanzen) — keine Kartenbewegung
    indizesVerschieben(engine, pi, hi, z + 1, -1);
    ps.islandZoneCount[hi] = Math.max(0, (ps.islandZoneCount[hi] || 0) - 1);
  }
  engine.log('zonen_welt_giga_zu', { hero: ps.heroes?.[hi]?.name, zonen: ps.supportZones[hi].length });
  return true;
}

/**
 * Versiegelt EINE Zone (Fass-Platzhalter). Liefert den Index oder null.
 * Reihenfolge: erst die GRUNDZONEN (rechts zuerst), erst wenn alle versiegelt sind die INSELZONEN (Flying Island in the Sky; rechts zuerst) — Inselzonen werden nie
 * bevorzugt versiegelt, aber auch sie schließen, wenn nichts anderes mehr übrig ist (Al, 27.10.).
 */
async function siegelSetzen(engine, pi, hi) {
  const ps = engine.gs.players[pi];
  for (let versuch = 0; versuch < KAPUTT_MAX; versuch++) {
    const sup = ps.supportZones[hi], BASIS = grundZonen(ps, hi);
    const offen = (z) => (sup[z] || [])[0] !== SIEGEL;
    let kand = [...Array(BASIS).keys()].reverse().filter(z => z < sup.length && offen(z));
    const inselRunde = kand.length === 0;
    if (inselRunde) for (let z = sup.length - 1; z >= BASIS; z--) if (offen(z)) kand.push(z);
    if (kand.length === 0) return null;
    const leer = kand.find(z => (sup[z] || []).length === 0) ?? gesperrteZonen(engine, pi, hi).find(z => kand.includes(z));
    if (leer != null) {
      sup[leer] = [SIEGEL];   // engine-direkt-ok: Zonen-Welt baut die ZONENSTRUKTUR um (Siegel-Platzhalter, Inselzonen, Umzug ganzer Zonen samt Instanzen) — keine Kartenbewegung
      engine.log('zonen_welt_siegel', { hero: ps.heroes?.[hi]?.name, zone: leer, insel: leer >= BASIS });
      return leer;
    }
    // Alle Kandidaten belegt (Grundrunde): eine Kreatur in eine freie Inselzone umsetzen …
    let frei = null;
    if (!inselRunde) for (let z = BASIS; z < sup.length; z++) if (offen(z) && istFrei(engine, pi, hi, z)) { frei = z; break; }
    if (frei != null) {
      const quelle = kand.find(z => umziehbar(engine, pi, hi, z));
      if (quelle != null) {
        zoneVerschieben(engine, pi, hi, quelle, frei);
        sup[quelle] = [SIEGEL];   // engine-direkt-ok: Zonen-Welt baut die ZONENSTRUKTUR um (Siegel-Platzhalter, Inselzonen, Umzug ganzer Zonen samt Instanzen) — keine Kartenbewegung
        engine.log('zonen_welt_siegel', { hero: ps.heroes?.[hi]?.name, zone: quelle, insel: false });
        engine.sync();
        return quelle;
      }
    }
    // … sonst MUSS eine Karte gehen. Ohne umziehbare Kreatur hilft nur eine Karte aus den Kandidatenzonen selbst (in der Inselrunde sind das alle Karten des Helden).
    const hilft = frei != null && kand.some(z => umziehbar(engine, pi, hi, z));
    const gesendet = await karteSenden(engine, pi, hi, hilft ? null : new Set(kand));
    if (!gesendet) return null;
  }
  return null;
}

async function heldAbgleichen(engine, pi, hi, G, B) {
  const ps = engine.gs.players[pi];
  const hero = ps?.heroes?.[hi];
  if (!hero?.name || !Array.isArray(ps.supportZones?.[hi])) return;
  const st = zustand(ps, hi);
  // ★ W82 (Shipwrecked, Diver Helmet): ein Held, der „unaffected by Areas" ist, hat weder die Extra-Zone von Gigalopolis noch das Fass von Barrel Home.
  const ausgenommen = engine.heldIstVonAreasAusgenommen(pi, hi);
  const wunschGiga = ausgenommen ? 0 : Math.max(0, G - B);
  const wunschSiegel = ausgenommen ? 0 : Math.min(ps.supportZones[hi].length, Math.max(0, B - G));   // Grundzonen zuerst, dann Inselzonen (Flying Island)

  // Siegel prüfen (eine Zone, die nicht mehr den Platzhalter trägt, ist keins mehr)
  st.siegel = st.siegel.filter(z => (ps.supportZones[hi][z] || [])[0] === SIEGEL);

  // 1. Siegel lösen, die nicht mehr gebraucht werden
  while (st.siegel.length > wunschSiegel) {
    const z = st.siegel.pop();
    ps.supportZones[hi][z] = [];   // engine-direkt-ok: Zonen-Welt baut die ZONENSTRUKTUR um (Siegel-Platzhalter, Inselzonen, Umzug ganzer Zonen samt Instanzen) — keine Kartenbewegung
    engine.log('zonen_welt_siegel_auf', { hero: hero.name, zone: z });
  }
  // 2. Gigalopolis-Zonen
  while (st.giga < wunschGiga) { gigaZoneAnlegen(engine, pi, hi); st.giga++; }
  while (st.giga > wunschGiga) {
    if (!(await gigaZoneSchliessen(engine, pi, hi))) break;
    st.giga--;
  }
  // 3. Siegel setzen
  while (st.siegel.length < wunschSiegel) {
    const z = await siegelSetzen(engine, pi, hi);
    if (z == null) break;
    st.siegel.push(z);
  }
  nachbelegen(engine, pi, hi);   // Land Sharks, Populated Island Turtle: wieder bis zu drei freie Zonen
}

/**
 * Gleicht die Support Zonen aller Helden mit den liegenden Areas ab. Idempotent.
 * @param {object} [opts] `ausser`: die Area-Instanz, die gerade das Brett verlässt (sie zählt nicht mehr mit); `ausserSchiff`: die Shipwrecked-Instanz, die gerade geht (W82);
 * `ausserHelm`: der Diver Helmet, der gerade geht
 */
async function abgleichen(engine, opts = {}) {
  if (!engine?.gs?.players) return;
  // Ohne Gigalopolis, Barrel Home und ohne Altzustand gibt es nichts abzugleichen (z. B. wenn eine Flying Island das Brett verlässt).
  if (!zaehle(engine, GIGA, opts.ausser) && !zaehle(engine, FASS, opts.ausser)
      && !engine.gs.players.some(p => (p?._weltZonen || []).some(z => z && (z.giga || (z.siegel || []).length)))) return;
  if (opts.ausser) engine._weltZonenAusser = opts.ausser;
  if (opts.ausserHelm) engine._helmAusser = opts.ausserHelm;   // ein Diver Helmet, der gerade geht, schützt nicht mehr
  if (opts.ausserSchiff) engine._shipwreckedAusser = opts.ausserSchiff;   // W82: eine Shipwrecked, die gerade geht, zaehlt fuer die Ausnahme nicht mehr
  if (engine._weltZonenLaeuft) { engine._weltZonenNochmal = true; return; }
  engine._weltZonenLaeuft = true;
  try {
    for (let runde = 0; runde < 4; runde++) {
      engine._weltZonenNochmal = false;
      const G = zaehle(engine, GIGA, engine._weltZonenAusser);
      const B = zaehle(engine, FASS, engine._weltZonenAusser);
      for (const pi of engine.seitenFolge()) {   // der Zugspieler zuerst (Entscheidung 61)
        const ps = engine.gs.players[pi];
        for (let hi = 0; hi < (ps?.heroes || []).length; hi++) await heldAbgleichen(engine, pi, hi, G, B);
      }
      if (!engine._weltZonenNochmal) break;
    }
  } finally {
    engine._weltZonenLaeuft = false;
    engine._weltZonenAusser = null;
    engine._shipwreckedAusser = null;
    engine._helmAusser = null;
  }
  engine.sync();
}

/**
 * Enhanced Guard Dog gegen Barrel Home, das `pi` gerade spielt: jeder Held ohne leere Zone verlöre eine Karte. Trifft das bei einem Gegner genau einen Helden, öffnet sich dessen Fenster.
 * Nur beim echten Ausspielen („after you play this card"), nicht wenn ein anderer Effekt die Area ins Spiel bringt. true = negiert.
 */
async function ablageNegiert(engine, pi) {
  const gs = engine.gs;
  if (gs._resolvingPlayStack?.at(-1) !== FASS) return false;
  const verlust = new Map();
  gs.players.forEach((ps, seite) => (ps?.heroes || []).forEach((hero, hi) => {
    const zonen = ps.supportZones?.[hi];
    if (!hero?.name || !Array.isArray(zonen) || engine.heldIstVonAreasAusgenommen(seite, hi)) return;
    if (zonen.some((_z, z) => istFrei(engine, seite, hi, z)) || alleKarten(engine, seite, hi).length === 0) return;
    const wer = engine.heroSideOf(seite, hero);
    verlust.set(wer, [...(verlust.get(wer) || []), alleKarten(engine, seite, hi)]);
  }));
  for (const [wer, helden] of verlust) {
    if (wer === pi || helden.length !== 1) continue;
    const einzige = helden[0].length === 1 ? helden[0][0] : null;
    if (await engine._checkDestroyReactions(wer, einzige?.name || 'a card from your Support Zones', { name: FASS, owner: pi }, { sourceOwner: pi, victimZone: ZONES.SUPPORT, victimInst: einzige })) return true;
  }
  return false;
}

module.exports = { GIGA, FASS, SIEGEL, abgleichen, vollZonenAnlegen, zaehle, ablageNegiert };
