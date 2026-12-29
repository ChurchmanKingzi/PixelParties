'use strict';
// ═══════════════════════════════════════════════════════════════════
//  GETEILTE EQUIP-ZONE — gemeinsamer Baustein fuer „Darion, the Blood-Crazy Groundskeeper"
//
//  „All Artifacts equipped to this Hero share 1 Support Zone."  — ALLE Equips des Helden teilen sich EINE Zone, nicht optional: ab dem zweiten Equip wird der
//  Spieler gar nicht erst nach einer Zone gefragt.
//
//  ── Modell (wie Alices Stapel) ─────────────────────────────────────
//  `ps.supportZones[heroIdx][slot] = [equipA, equipB, …]` — ein Name je Karte, dazu EINE Instanz je Equip an demselben (heroIdx, zoneSlot).
//  Anders als bei Alice haben die Namen NICHT dieselbe Zeile: der Stapel haelt verschiedene Artefakte, es gibt keine Hoechstzahl.
//  Alles, was „die" Karte eines Platzes meint (`slot[0]`), sieht also nur das unterste Equip — die zentralen Aufzaehlungen (Ziele, Aktivierung,
//  Anzeige) arbeiten deshalb je INSTANZ (`equipsAt`).
//
//  ── Wann gilt es ────────────────────────────────────────────────────
//  `teilenAktiv`: der Held lebt und sein Effekt ist nicht stummgeschaltet (Frozen/Stunned/Negated). Ein bereits liegender Stapel bleibt liegen (die Karten
//  wandern nicht auseinander), aber neue Equips nehmen den Platz nur bei aktivem Effekt. Equips auf der Zone eines ANDEREN Helden sind nicht betroffen.
//  `stapelPlatz`: der Platz des Helden, in dem schon ein Equip liegt (erster Treffer). Gibt es keinen, waehlt der Spieler die Zone wie gewohnt — das
//  erste Equip eroeffnet den Stapel.
// ═══════════════════════════════════════════════════════════════════

const { istEquipKartenname } = require('./_equip-shared');
const { hasCardType } = require('./_hooks');

/**
 * Gehoert diese Instanz zum Equip-Stapel? Wie `engine.istEquipArtifact`, aber auch ein Equipment, das zusaetzlich als Kreatur zaehlt
 * (Tempeste Moana: cardType „Artifact/Creature", Subtyp bleibt „Equipment") — es liegt weiter im Stapel und ist eines seiner Equips.
 */
function istStapelEquip(engine, inst) {
  if (engine.istEquipArtifact(inst)) return true;
  if (!inst || inst.zone !== 'support' || inst.counters?._keinEquip || inst.counters?._gainedEffectOnly) return false;
  const cd = engine.getEffectiveCardData?.(inst) || engine._getCardDB()[inst.name];
  return !!cd && hasCardType(cd, 'Artifact') && (cd.subtype || '').toLowerCase() === 'equipment';
}

/** Teilt dieser Held seine Equips? (Held lebt, Skript-Flag `equipsShareZone`, Effekt nicht stumm) */
function teilenAktiv(engine, seite, heroIdx) {
  const hero = engine.gs?.players?.[seite]?.heroes?.[heroIdx];
  if (!hero?.name || hero.hp <= 0) return false;
  let sc = null;
  try { sc = engine.heroScript(seite, heroIdx); } catch { return false; }
  if (!sc?.equipsShareZone) return false;
  try { if (engine._isHeroEffectSilenced(seite, heroIdx)) return false; } catch { /* im Zweifel aktiv */ }
  return true;
}

/** Die Equip-Instanzen auf EINEM Platz (Brettseite `seite`), in Stapelreihenfolge (unterste zuerst). */
function equipsAt(engine, seite, heroIdx, slot) {
  const out = [];
  for (const inst of engine.cardInstances || []) {
    if (inst.zone !== 'support' || inst.heroIdx !== heroIdx || inst.zoneSlot !== slot) continue;
    if (inst.faceDown) continue;
    if (engine.physicalSide(inst) !== seite) continue;
    if (!istStapelEquip(engine, inst)) continue;
    out.push(inst);
  }
  return out;
}

/** Der Platz, in dem dieser Held schon Equips liegen hat (Basis-Zonen 0–2), sonst -1. */
function stapelPlatz(engine, seite, heroIdx) {
  for (let s = 0; s < require('./_hooks').grundZonen(engine.gs.players[seite], heroIdx); s++) {
    if (equipsAt(engine, seite, heroIdx, s).length > 0) return s;
  }
  return -1;
}

/**
 * Muss `cardName` (ein Equip) bei diesem Helden in den bestehenden Stapel? → der Platz, sonst -1.
 * Gilt NUR, wenn das Teilen aktiv ist, die Karte ein Equip ist und schon ein Stapelplatz existiert.
 */
function pflichtPlatzFuer(engine, seite, heroIdx, cardName) {
  if (!cardName || !teilenAktiv(engine, seite, heroIdx)) return -1;
  if (!istEquipKartenname(cardName)) return -1;
  return stapelPlatz(engine, seite, heroIdx);
}

/** Wie viele Equips liegen im Stapel dieses Helden? */
function stapelTiefe(engine, seite, heroIdx) {
  const s = stapelPlatz(engine, seite, heroIdx);
  return s < 0 ? 0 : equipsAt(engine, seite, heroIdx, s).length;
}

/**
 * Beschreibung einer Equip-Instanz fuer die Auswahl-Abfrage (`instancePick`) und fuer das Brett (`supportStacks`): Name, Kartentyp, Preis,
 * Counter/Status — keine HP (ein Equip hat keine).
 */
function beschreibe(engine, inst) {
  const cd = engine.getEffectiveCardData?.(inst) || engine._getCardDB()[inst.name];
  return {
    instId: inst.id,
    name: inst.name,
    cardType: cd?.cardType || 'Artifact',
    isEquip: true,
    cost: cd?.cost ?? null,
    hp: null, maxHp: null,
    counters: { ...(inst.counters || {}) },
    statuses: { ...(inst.statuses || {}) },
    summonedThisTurn: inst.turnPlayed === engine.gs.turn,
  };
}

/** Hat dieser Held einen Equip-Stapel, der WEITERE Equips aufnimmt? (Teilen aktiv + schon ein Equip liegt) — zaehlt wie eine freie Zone. */
function hatStapelPlatz(engine, seite, heroIdx) {
  return teilenAktiv(engine, seite, heroIdx) && stapelPlatz(engine, seite, heroIdx) >= 0;
}

/**
 * Die Plaetze, in die `cardName` bei diesem Helden gelegt werden kann: der Equip-Stapel (Pflicht, wenn vorhanden), sonst die freien Basis-Zonen
 * (versiegelte zaehlen als belegt). Fuer Skripte, die ihre Zonenliste selbst bauen.
 */
function freieEquipZonen(engine, seite, heroIdx, cardName) {
  const pflicht = pflichtPlatzFuer(engine, seite, heroIdx, cardName);
  if (pflicht >= 0) return [pflicht];
  return require('./_moana-shared').anlegePlaetze(engine, seite, heroIdx, cardName);   // mit Tempeste Moana auch Zusatzzonen
}

/**
 * ★ „Any number of Artifacts" in einem Equip-Stapel (Disarm …): ein Stapel ist in der Zielwahl EIN Platz; welche seiner Karten gemeint sind, fragt dieser Baustein nach —
 * Karte fuer Karte per `instancePick` (Bild-Galerie), ab der zweiten mit dem Knopf „Done". `mindestens` Karten muessen gewaehlt werden (dann ohne Knopf).
 * Gibt die gewaehlten Instanzen in Wahlreihenfolge zurueck. Eine Antwort ohne brauchbare Karte zaehlt als „Done" (bzw. nimmt bei Pflicht die oberste).
 */
// `beschreibeFn`: wie eine Karte in der Liste erscheint (Standard: Equip; Alices Kreaturen-Stapel uebergeben `describeInstance` aus _alice-shared).
async function waehleMehrere(engine, pi, insts, { title, description, mindestens = 1, hoechstens = Infinity, doneLabel = '✓ Done', beschreibeFn = beschreibe } = {}) {
  const rest = [...insts];
  const gewaehlt = [];
  while (rest.length > 0 && gewaehlt.length < hoechstens) {
    const pflicht = gewaehlt.length < mindestens;
    const antwort = await engine.promptGeneric(pi, {
      type: 'instancePick',
      title: title || 'Equipped Artifacts',
      description: description || 'These Artifacts share one Support Zone — choose which one you mean.',
      instances: rest.map(i => beschreibeFn(engine, i)),
      ...(pflicht ? {} : { doneLabel }),
      cancellable: false,
    });
    const inst = antwort && antwort.instId ? rest.find(i => i.id === antwort.instId) : null;
    if (!inst) {
      if (pflicht) { gewaehlt.push(rest.pop()); continue; }
      break;
    }
    gewaehlt.push(inst);
    rest.splice(rest.indexOf(inst), 1);
  }
  return gewaehlt;
}

/**
 * ★ Skripte, die ihre Zielliste JE KARTE aufbauen (eine Zeile pro Instanz, eigene Filter wie `immovable`, `darfAn`, Preis …), liefern fuer einen Equip-Stapel mehrere Ziele mit DERSELBEN ID.
 * Die Engine fragt dann bei der Wahl nach „welches Equip?" (`_disambiguateStackedTargets`) und kennt die Filter des Skripts nicht — sie bot alle Karten des Platzes an.
 * Diese Funktion fasst Ziele mit gleicher ID zu EINEM zusammen (das erste) und vermerkt die vom Skript zugelassenen Karten in `_erlaubteInstanzen`; auch dann, wenn nur EINE der Karten des Platzes zugelassen ist.
 */
function gruppiereZiele(ziele) {
  const proId = new Map();
  const out = [];
  for (const z of ziele) {
    const inst = z && z.type === 'equip' ? (z.cardInstance || z._cardInstance) : null;
    if (!inst) { out.push(z); continue; }
    // Gleiche ID UND gleiche Kontrolle: seitenfremd gelegte Karten (Plant Golem …) koennen die ID einer Karte auf der anderen Brettseite tragen — das ist KEIN Stapel.
    const schluessel = z.id + '|' + (inst.controller ?? inst.owner);
    const g = proId.get(schluessel);
    if (!g) { proId.set(schluessel, { ziel: z, ids: [inst.id] }); out.push(z); }
    else g.ids.push(inst.id);
  }
  for (const g of proId.values()) g.ziel._erlaubteInstanzen = g.ids;   // auch bei EINER zugelassenen Karte: die übrigen des Stapels (Cloak of Edge zählt als Ability) stehen nicht zur Wahl
  return out;
}

/** Die Karten, die ein Ziel aus `getArtifactTargets` meint: alle zugelassenen des Stapels, sonst die eine. */
function zielInstanzen(engine, z) {
  const eine = z.cardInstance || z._cardInstance;
  if (!z._erlaubteInstanzen) return eine ? [eine] : [];
  return z._erlaubteInstanzen.map(id => engine.cardInstances.find(c => c.id === id)).filter(Boolean);
}

/**
 * ★ Ziele aus `getArtifactTargets` nach einer Bedingung JE KARTE sieben (`pruef(inst)`). Nie nur `z.cardInstance` prüfen: das ist bei einem Stapel bloß die unterste Karte —
 * Scepter of The Empress warf so mit sich selbst den ganzen Platz aus der Wahl.
 */
function siebeZiele(engine, ziele, pruef) {
  return ziele.flatMap(z => {
    const insts = zielInstanzen(engine, z).filter(pruef);
    if (!insts.length) return [];
    return [{ ...z, cardInstance: insts[0], ...(z._cardInstance ? { _cardInstance: insts[0] } : {}), cardName: insts[0].name, ...(z._erlaubteInstanzen ? { _erlaubteInstanzen: insts.map(i => i.id) } : {}) }];
  });
}

/**
 * Eine Karte per ZONENWAHL (`zonePick`) aussuchen: `insts` = die möglichen Karten, `wahl` = Antwort mit heroIdx/slotIdx/owner. Liegen am gewählten Platz mehrere davon (Darions Stapel), wird
 * nachgefragt — nie einfach die erste nehmen. @returns Instanz oder null
 */
async function karteAmPlatz(engine, pi, insts, wahl, { title, description } = {}) {
  const dort = insts.filter(i => i.heroIdx === wahl.heroIdx && i.zoneSlot === wahl.slotIdx && engine.physicalSide(i) === (wahl.owner ?? engine.physicalSide(i)));
  if (dort.length < 2) return dort[0] || null;
  return (await waehleMehrere(engine, pi, dort, { title, description, mindestens: 1, hoechstens: 1 }))[0] || null;
}

/** Zahl der KARTEN hinter diesen Zielen (ein Stapel zählt jede). */
const kartenZahl = (engine, ziele) => ziele.reduce((n, z) => n + zielInstanzen(engine, z).length, 0);

/**
 * „Choose exactly N Artifacts" (Preis): genau `anzahl` Karten, auch mehrere aus einem Stapel. Bleibt nach der Wahl etwas offen (aus dem Stapel weniger genommen als nötig), wird
 * für den Rest noch einmal gefragt. `config`: Einstellungen der Zielwahl ohne Zahlen. @returns Instanzen; `null` = abgebrochen
 */
async function waehleGenau(engine, pi, ziele, anzahl, config) {
  const gewaehlt = [];
  while (gewaehlt.length < anzahl) {
    const offen = siebeZiele(engine, ziele, i => !gewaehlt.includes(i)), rest = anzahl - gewaehlt.length;
    let plaetze = 0, summe = 0;   // so wenige Plätze können reichen
    for (const n of offen.map(z => zielInstanzen(engine, z).length).sort((a, b) => b - a)) if (summe < rest) { summe += n; plaetze++; }
    if (summe < rest) return null;
    const wahl = await engine.promptEffectTarget(pi, offen, { ...config, maxTotal: rest, minRequired: plaetze, genauNoetig: true });
    if (!Array.isArray(wahl) || !wahl.length) return null;
    const neu = wahl.map(id => offen.find(z => z.id === id)).flatMap(z => engine.gewaehlteInstanzen(z)).filter(i => !gewaehlt.includes(i));
    if (!neu.length) return null;
    gewaehlt.push(...neu.slice(0, rest));
  }
  return gewaehlt;
}

/**
 * ★ ZUSAMMENFUEHREN (Al, 25.10.2026): Verliert Darion seinen Effekt (Frozen/Stunned/Negated, Rueckverwandlung ...), behaelt er seinen Stapel, neue Equips landen aber in anderen Zonen.
 * Sobald das Teilen wieder gilt, kommen ALLE Equips des Helden in den GROESSTEN Stapel (bei Gleichstand den AELTESTEN: den, dessen aelteste Karte frueher gelegt wurde) —
 * sichtbar: jede Karte fliegt (`play_card_transfer`) aus ihrem Platz in den gemeinsamen. Reines Umlagern am selben Helden: keine Leave-/Enter-Hooks, kein „Equip gained"-Fenster.
 *
 * `zusammenfuehrenBedarf`: die Helden (Brettseite + Index), bei denen das Teilen aktiv ist und Equips in mehr als einem Basis-Platz liegen. Billig genug fuer jeden `sync()`.
 */
function zusammenfuehrenBedarf(engine) {
  const out = [];
  const players = engine.gs?.players || [];
  for (let seite = 0; seite < players.length; seite++) {
    const ps = players[seite];
    for (let hi = 0; hi < (ps?.heroes || []).length; hi++) {
      const zonen = ps.supportZones?.[hi];
      if (!zonen) continue;
      let belegt = 0;
      for (let s = 0; s < require('./_hooks').grundZonen(ps, hi); s++) if ((zonen[s] || []).length > 0) belegt++;
      if (belegt < 2) continue;
      if (!teilenAktiv(engine, seite, hi)) continue;
      let mitEquips = 0;
      for (let s = 0; s < require('./_hooks').grundZonen(ps, hi); s++) if (equipsAt(engine, seite, hi, s).length > 0) mitEquips++;
      if (mitEquips >= 2) out.push({ seite, heroIdx: hi });
    }
  }
  return out;
}

/** Alter eines Platzes: die Legenummer seiner aeltesten Karte (kleiner = aelter); ohne Stempel gilt die Reihenfolge in `cardInstances`. */
function platzAlter(engine, insts) {
  let min = Infinity;
  for (const inst of insts) {
    const n = engine._stapelNrMap?.get(inst) ?? (engine.cardInstances.indexOf(inst) - 1e9);
    if (n < min) min = n;
  }
  return min;
}

async function zusammenfuehren(engine, seite, heroIdx) {
  if (!teilenAktiv(engine, seite, heroIdx)) return false;
  const ps = engine.gs.players[seite];
  const plaetze = [];
  for (let s = 0; s < require('./_hooks').grundZonen(ps, heroIdx); s++) {
    const insts = equipsAt(engine, seite, heroIdx, s);
    if (insts.length > 0) plaetze.push({ s, insts, alter: platzAlter(engine, insts) });
  }
  if (plaetze.length < 2) return false;
  const rang = [...plaetze].sort((a, b) => (b.insts.length - a.insts.length) || (a.alter - b.alter));
  const ziel = rang[0].s;
  engine.log('equip_stapel_zusammen', { player: ps.username, hero: ps.heroes[heroIdx]?.name, slot: ziel });
  const quellen = plaetze.filter(p => p.s !== ziel).sort((a, b) => a.alter - b.alter);
  for (const q of quellen) {
    for (const inst of [...q.insts]) {
      if (inst.zone !== 'support' || inst.zoneSlot !== q.s) continue;
      const von = ps.supportZones[heroIdx][q.s];
      engine.entferneNameAmPlatz(von, inst);
      engine.sync();
      engine._broadcastEvent('play_card_transfer', {
        sourceOwner: seite, sourceHeroIdx: heroIdx, sourceZoneSlot: q.s,
        targetOwner: seite, targetHeroIdx: heroIdx, targetZoneSlot: ziel,
        cardName: inst.name, duration: 600,
      });
      await engine._delay(700);
      engine.zoneEinsetzen(ps, heroIdx, ziel, inst.name);
      inst.zoneSlot = ziel;
      engine._stempleStapelNr(inst);   // oben auf den Stapel
      engine.sync();
    }
  }
  return true;
}

module.exports = { karteAmPlatz, zielInstanzen, siebeZiele, kartenZahl, waehleGenau, zusammenfuehrenBedarf, zusammenfuehren, gruppiereZiele, waehleMehrere, teilenAktiv, equipsAt, stapelPlatz, pflichtPlatzFuer, stapelTiefe, beschreibe, hatStapelPlatz, freieEquipZonen };
