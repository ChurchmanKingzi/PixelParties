'use strict';
const { anyName, zusatzNamen } = require('./_alias-name');   // Shroomasaur: Zusatzname zählt für Namensfamilien
const { isSeat } = require('./_opp');   // N-Spieler: gültiger Sitzindex
// ═══════════════════════════════════════════════════════════════════
//  GETEILT: der „of Kings"-Archetyp (Schach) — v818
//
//  EINE Auslegungsstelle fuer alles, was die 16 Karten gemeinsam
//  brauchen (Als Rulings 6.9.):
//
//  • FAMILIE: „Queen of Kings [B]" und „Queen of Kings [W]" sind DIESELBE
//    Karte mit verschiedenen Effekten. `[B]`/`[W]` ist nur ein Hinweis
//    in der Datenbank. Namensbezuege („a "Pawn of Kings"") sind
//    Teilstring-Treffer (Als Regel 8.8.) und treffen damit beide Farben
//    von selbst; die Kopienzaehlung im Deckbuilder laeuft ueber
//    `familyName` (app-shared.jsx), die Bildzuordnung ueber
//    `variantOf` (server.js: `X [B]` → `X.png`, `X [W]` → `X.1.png`).
//  • „Board of Kings is on the board": ein Board BEIDER Seiten zaehlt.
//  • ADJAZENZ (Board of Kings): alle 9 Support Zones einer Seite als
//    EINE Reihe — Zone 3 von Held 1 ist Nachbar von Zone 1 von Held 2.
//  • DECKUNG (Board of Kings): NICHT rekursiv. Ein niedrigerer Nachbar
//    deckt, wenn der Effekt ihn selbst treffen koennte — der eigene
//    Schutz des Boards wird dabei ignoriert.
//  • LEVEL auf dem Brett = gedrucktes Level + `inst.counters.level`
//    (Delta, Rocky-Slime-Konvention).
//  • Queen [B] zaehlt auf dem Brett auch als Knight/Bishop/Rook; Queen
//    [W] nur, solange ein Board of Kings liegt. Das gilt fuer die
//    Zaehlungen dieser Familie (Als Ruling 6.9., Frage 18).
// ═══════════════════════════════════════════════════════════════════
const { hasCardType, isArtifactCreature, kreaturZonenZahl } = require('./_hooks');

const OF_KINGS = 'of Kings';
const BOARD  = 'Board of Kings';
const PAWN   = 'Pawn of Kings';
const KNIGHT = 'Knight of Kings';
const BISHOP = 'Bishop of Kings';
const ROOK   = 'Rook of Kings';
const QUEEN  = 'Queen of Kings';
const KASPEROV = 'Kasperov, the King of Kings';

// v875: Die Regel „[B]/[W] sind Kosmetik" gilt fuer den GANZEN Bestand,
// nicht nur fuer diesen Archetyp — sie steht deshalb in `_hooks`. Die
// beiden Namen hier bleiben als Fassade bestehen (die Kings-Skripte
// lesen sie), zeigen aber auf denselben Code.
const { baseCardName, cardVariantTag } = require('./_hooks');
const VARIANT_RE = /\s*\[(B|W)\]$/;

/** „Queen of Kings [W]" → „Queen of Kings". */
const familyName = baseCardName;

/** 'B' | 'W' | null */
const variantOf = cardVariantTag;

function isOfKingsName(name) {
  return typeof name === 'string' && name.includes(OF_KINGS);
}

/** Karte, deren NAME oder EFFEKTTEXT „of Kings" enthaelt (Knight [W]). */
function mentionsOfKings(cd) {
  if (!cd) return false;
  return anyName(cd, (n) => isOfKingsName(n)) || String(cd.effect || '').includes(OF_KINGS);
}

function isOfKingsCreatureData(cd) {
  return !!cd && hasCardType(cd, 'Creature') && anyName(cd, (n) => isOfKingsName(n));
}

function boardOfKingsOnBoard(engine) {
  const az = engine?.gs?.areaZones || [];
  return az.some(z => Array.isArray(z) && z.includes(BOARD));
}

function boardOfKingsInstances(engine) {
  return (engine.cardInstances || []).filter(i => i.name === BOARD && i.zone === 'area');
}

function _cd(engine, inst) {
  return (engine.getEffectiveCardData && engine.getEffectiveCardData(inst))
    || engine._getCardDB()[inst.name] || null;
}

/** Creatures (auch Tokens, die als Creature zählen) in Support Zones, die `pi` kontrolliert. */
function controlledCreatures(engine, pi) {
  const out = [];
  for (const inst of engine.cardInstances || []) {
    if (inst.zone !== 'support' || inst.faceDown) continue;
    if ((inst.controller ?? inst.owner) !== pi) continue;
    if (!engine.zaehltAlsCreature(inst)) continue;   // Puppets und Pollution Tokens sind keine Creatures
    out.push(inst);
  }
  return out;
}

/** Zahl der „of Kings" Creatures, die `pi` kontrolliert — samt Hulijing in einer solchen Gestalt (zählen, nicht opfern: dafür `ofKingsCreatures`). */
function zahlOfKings(engine, pi) {
  return engine.creaturesMitHeld().filter(i => i.zone === 'support' && !i.faceDown && (i.controller ?? i.owner) === pi && engine.zaehltAlsCreature(i) && anyName(i, (n) => isOfKingsName(n))).length;
}

function ofKingsCreatures(engine, pi) {
  return controlledCreatures(engine, pi).filter(i => anyName(i, (n) => isOfKingsName(n)));
}

/**
 * Zaehlt diese Instanz als `baseName` (z.B. 'Knight of Kings')?
 * Queen [B]: immer, solange ihre Effekte nicht stummgeschaltet sind.
 * Queen [W]: nur mit Board of Kings auf dem Brett.
 */
function instCountsAsName(engine, inst, baseName) {
  if (!inst?.name) return false;
  if (inst.name.includes(baseName)) return true;
  // W73c (Shroomasaur): ein ZUSATZNAME zählt als Name (die Queen-Sonderregel ist die WIRKUNG der Queen — der Zusatzname gibt sie nicht).
  if (zusatzNamen(inst).some(n => n.includes(baseName))) return true;
  if (!inst.name.startsWith(QUEEN)) return false;
  if (![KNIGHT, BISHOP, ROOK].includes(baseName)) return false;
  if (inst.zone !== 'support') return false;
  if (typeof engine.isCreatureEffectSuppressed === 'function'
      && engine.isCreatureEffectSuppressed(inst)) return false;
  const v = variantOf(inst.name);
  if (v === 'B') return true;
  if (v === 'W') return boardOfKingsOnBoard(engine);
  return false;
}

function controlsNamed(engine, pi, baseName) {
  return controlledCreatures(engine, pi).some(i => instCountsAsName(engine, i, baseName));
}

/** Aktuelles Level einer Brettkarte. */
const boardLevel = (engine, inst) => engine.kreaturLevelJetzt(inst);

/**
 * Nachbarzonen in der EINEN Reihe aller Support Zones dieser Brettseite (Zusatzzonen von Flying Island in the Sky zählen mit:
 * Zone 5 von Hero 1 ist dann Nachbar von Zone 1 von Hero 2).
 */
function adjacentSlots(engine, seite, heroIdx, slot) {
  const zonen = engine.gs.players[seite]?.supportZones || [];
  const reihe = [];
  for (let hi = 0; hi < Math.max(3, zonen.length); hi++) {
    for (let z = 0; z < kreaturZonenZahl(zonen[hi]); z++) reihe.push({ heroIdx: hi, slot: z });
  }
  const r = reihe.findIndex(p => p.heroIdx === heroIdx && p.slot === slot);
  return r < 0 ? [] : [reihe[r - 1], reihe[r + 1]].filter(Boolean);
}

/** Oberste sichtbare Support-Instanz dieses Platzes (keine verdeckte Nest-Schicht), die `pi` kontrolliert; `seite` = Brettseite. */
function instAtSlot(engine, pi, heroIdx, slot, seite = pi) {
  for (const inst of engine.cardInstances || []) {
    if (inst.zone !== 'support' || inst.faceDown) continue;
    if ((inst.controller ?? inst.owner) !== pi) continue;
    if (inst.heroIdx !== heroIdx || inst.zoneSlot !== slot || engine.physicalSide(inst) !== seite) continue;
    return inst;
  }
  return null;
}

function sourceOwnerOf(source, engine) {
  if (!source || typeof source !== 'object') return null;
  const o = source.controller ?? source.owner;
  return (isSeat(engine, o)) ? o : null;
}

/**
 * Koennte `source` diese Kreatur ueberhaupt treffen — OHNE Board of
 * Kings? (Deckungsregel, nicht rekursiv.) Nur die statischen
 * Immunitaeten zaehlen: Omni-Immunitaet, `_oppEffectImmune`-Zaehler,
 * „untargetable by opponent" gegen diesen Quellbesitzer, laufende
 * Effekt-Immunitaet.
 */
function protectorAffectable(engine, inst, source) {
  // Nicht rekursiv: die Deckung durch Board of Kings zählt hier nicht mit (`isOmniImmune` fragt sie sonst über `isOppEffectImmuneFrom`).
  const vorher = engine._ohneBoardDeckung;
  engine._ohneBoardDeckung = true;
  try { if (engine.isOmniImmune?.(inst, source)) return false; }   // W17b: Golden Wings quellenbewusst
  finally { engine._ohneBoardDeckung = vorher; }
  const so = sourceOwnerOf(source, engine);
  if (engine.instHatName(inst, 'Sparkfly Queen') || inst.counters?._sparkflyAttendantAura) require('./_sparkfly-shared').refreshAttendantAura(engine, inst.controller ?? inst.owner);   // W5b-Z3
  if (inst.counters?._oppEffectImmune && so != null && so !== (inst.controller ?? inst.owner)) return false;
  if (inst.counters?.untargetable_by_opponent && so != null
      && inst.counters.untargetable_by_opponent_pi === so) return false;
  if (engine.creatureHasEffectImmunity?.(inst)) return false;
  // „that can be chosen or affected": ein Nachbar, den niemand wählen darf (Thicket, Perfect Disguise), deckt nur gegen Flächenwirkungen, die ihn trotzdem treffen.
  const c = inst.counters || {};
  if ((c.untargetable_all || (c.softUntargetable_by_opponent && so != null && c.softUntargetable_by_opponent_pi === so)) && engine.istEinzeltreffer()) return false;
  return true;
}

/**
 * BOARD OF KINGS — ist diese Kreatur gerade gedeckt?
 * „Creatures you control can't be chosen and are unaffected by your
 *  opponent's cards and effects while there is at least 1 Creature with
 *  a lower level in an adjacent Support Zone to them that can be chosen
 *  or affected by that card or effect."
 *
 * `sourceOwner` statt Quellobjekt, weil die Zielsammler nur den
 * Wirkenden kennen; `source` (optional) verfeinert die Deckungsfrage.
 */
function coveredByBoardOfKings(engine, inst, sourceOwner, source) {
  if (!inst || inst.zone !== 'support') return false;
  const controller = inst.controller ?? inst.owner;
  if (sourceOwner == null || sourceOwner === controller) return false;
  // Die Deckung ist die eigene Wirkung des Boards — ein negiertes (Crown of The Emperor) deckt nicht. „Board of Kings is on the board" anderer Karten bleibt erfüllt.
  if (engine._ohneBoardDeckung || !boardOfKingsInstances(engine).some(i => !engine.istKroneNegiert?.(i))) return false;
  if (engine.karteIstVonAreasAusgenommen?.(inst)) return false;   // W82 (Shipwrecked): ein von Areas ausgenommenes Ziel bekommt die Deckung der Area nicht
  // „a lower level": Artifact Creatures haben kein Level (Als Ruling 9.10.) — weder
  // koennen sie geschuetzt sein noch als Schuetzer mit niedrigerer Stufe dienen.
  if (isArtifactCreature(_cd(engine, inst))) return false;
  const myLevel = boardLevel(engine, inst);
  const seite = engine.physicalSide(inst);
  for (const adj of adjacentSlots(engine, seite, inst.heroIdx, inst.zoneSlot)) {
    const n = instAtSlot(engine, controller, adj.heroIdx, adj.slot, seite);
    if (!n) continue;
    if (!engine.zaehltAlsCreature(n) || isArtifactCreature(_cd(engine, n))) continue;
    if (boardLevel(engine, n) >= myLevel) continue;
    if (!protectorAffectable(engine, n, source || { owner: sourceOwner })) continue;
    return true;
  }
  return false;
}

/**
 * `reduceCardLevel`-Fabrik: „This card's level in your hand is reduced
 * by the number of "of Kings" Creatures you control." Bauform Chaorc
 * Ruin Mourner — nur die Kopie mit der kleinsten ID traegt bei, sonst
 * multipliziert die Engine die Reduktion je Handkopie.
 */
function reduceLevelByOfKingsFactory(cardName) {
  return function reduceCardLevel(cardData, engine, ownerIdx, inst, _heroIdx, evalOpts) {
    if (!cardData || cardData.name !== cardName) return 0;
    if (evalOpts?.pileSide || (evalOpts?.inst && !['hand', 'creationZone'].includes(evalOpts.inst.zone))) return 0;   // nur „in your hand": nicht im Stapel, nicht für eine Karte auf dem Brett
    const owned = (engine.cardInstances || []).filter(c =>
      c.name === cardName && c.zone === 'hand'
      && (c.controller ?? c.owner) === ownerIdx && !c.faceDown);
    if (owned.length === 0) return 0;
    const lowestId = owned.map(c => c.id).sort()[0];
    if (inst?.id !== lowestId) return 0;
    return zahlOfKings(engine, ownerIdx);
  };
}

function summonedThisTurn(engine, inst) {
  return inst?.turnPlayed === (engine.gs.turn || 0);
}

function freeZonesOfHero(engine, pi, heroIdx, cardName = null, sharer = pi) {
  const out = [];
  // v1349: versiegelte Plaetze (Madame Guillotine) zaehlen als belegt.
  for (let z = 0; z < kreaturZonenZahl(engine.gs.players[pi]?.supportZones?.[heroIdx]); z++) if (!engine.supportSlotBelegt(pi, heroIdx, z)) out.push(z);
  // ★ W62a: mit `cardName` zaehlt — bei Alice-Teilung des Beschwoerers `sharer` — auch die Zone einer GLEICHNAMIGEN Creature.
  // ★ W63a (Al, 22.10.2026: „erst die geteilte Zone, DANN die erste leere"): die geteilten Zonen stehen VOR den freien.
  if (cardName) {
    const { canShareInto } = require('./_alice-shared');
    const geteilt = [];
    for (let z = 0; z < kreaturZonenZahl(engine.gs.players[pi]?.supportZones?.[heroIdx]); z++) if (!out.includes(z) && canShareInto(engine, sharer, heroIdx, z, cardName, pi)) geteilt.push(z);
    return [...geteilt, ...out];
  }
  return out;
}

/** Freie Zonen ALLER Spalten (auch tote/leere Helden — Platzieren). */
function freeZonesAll(engine, pi) {
  const out = [];
  for (let hi = 0; hi < 3; hi++) for (const z of freeZonesOfHero(engine, pi, hi)) out.push({ heroIdx: hi, slotIdx: z });
  return out;
}

/** Galerie-Eintraege aus Hand UND Deck (eindeutig je Name+Quelle). `opts.platz` = { seite?, heroIdx? }: die Karte wird PLATZIERT — nur, was dort platziert werden darf (`engine.platzierbar`). */
function collectHandAndDeck(engine, pi, filter, opts = {}) {
  const ps = engine.gs.players[pi];
  if (!ps) return [];
  const cardDB = engine._getCardDB();
  const seen = new Set();
  const out = [];
  const take = (name, source) => {
    const cd = cardDB[name];
    if (!cd || !filter(cd)) return;
    const key = `${source}:${name}`;
    if (seen.has(key)) return;
    seen.add(key);
    if (opts.platz && !engine.platzierbar(name, pi, { ...opts.platz, quelle: source })) return;   // Platzier-Regel (`engine.platzierbar`): Beschränkungen und Pflichtkosten der Creature gelten
    out.push({ name, source });
  };
  // ★ 12.11. (Al: „Effekte, die Karten aus der Hand benutzen, auch aus der Extra-Hand“): Hand + Crestinas Vorrat.
  if (opts.hand !== false) for (const n of engine.handUndVorratListe(pi)) take(n, 'hand');
  if (opts.deck !== false && (typeof engine.pileOutAllowed !== 'function' || engine.pileOutAllowed(pi, 'deck', { sourceOwner: pi }))) {   // Knight of Kings [B]: auch in einem Fenster des Gegners bewegt `pi`
    for (const n of (ps.mainDeck || [])) take(n, 'deck');
  }
  return out;
}

/**
 * Entnahme/Rueckgabe laufen seit v820 ueber die Stapel-Schicht der
 * Engine (`takeFromPile` / `returnToPile`) — hier nur duenne Zuegel,
 * damit die 16 Karten eine Aufrufform behalten. Kein Splice hier.
 */
async function takeFromPile(engine, pi, source, name) {
  // 12.11.: liegt die „Handkarte“ nur in Crestinas Vorrat, kommt sie von dort.
  if (source === 'hand' && !(engine.gs.players[pi]?.hand || []).includes(name)) {
    const q = engine._rxQuelleFuer(engine.gs.players[pi], name);
    if (q && q.ausVorrat) { engine.rxNimm(engine.gs.players[pi], q); return q.idx; }
  }
  const taken = await engine.takeFromPile(pi, source, name, { sourceOwner: pi, shuffle: source === 'deck' });
  return taken ? taken.idx : -1;
}
function returnToPile(engine, pi, source, name) {
  engine.returnToPile(pi, source, name);
}

/**
 * Hand-oder-Deck-Wahl mit Galerie. Gibt `{ name, source }` oder null.
 * Eine einzige Option wird automatisch genommen, wenn `opts.auto`.
 */
async function pickFromHandOrDeck(engine, pi, entries, promptOpts = {}) {
  if (!entries.length) return null;
  if (entries.length === 1 && promptOpts.auto) return entries[0];
  const res = await engine.promptGeneric(pi, {
    type: 'cardGallery',
    cards: entries.map(e => ({ name: e.name, source: e.source })),
    title: promptOpts.title,
    description: promptOpts.description,
    confirmLabel: promptOpts.confirmLabel || '♟ Choose',
    cancellable: promptOpts.cancellable !== false,
    showCard: promptOpts.showCard,
  });
  if (!res || res.cancelled || !res.cardName) return null;
  return entries.find(e => e.name === res.cardName && (!res.source || e.source === res.source))
    || entries.find(e => e.name === res.cardName) || null;
}

/**
 * Kreatur aus Hand oder Deck PLATZIEREN (regardless of level, keine
 * Aktion, auch zu toten/Frozen/Stunned/Negated Helden) — Stapel-Schicht
 * `engine.placeFromPile` (v820): Sperren, Flug vom Deck, Rueckgabe bei
 * Fehlschlag liegen dort.
 */
/** `seite` = Brettseite der Zone (die ersetzte Creature kann bei einem Helden der Gegenseite gelegen haben). */
async function placeFromHandOrDeck(engine, pi, entry, heroIdx, slotIdx, sourceName, seite = pi) {
  return engine.placeFromPile(pi, entry.source, entry.name, heroIdx, slotIdx, { source: sourceName, sourceOwner: pi, ...(seite !== pi ? { heldSeite: seite } : {}) });
}

/**
 * Kreatur aus Hand oder Deck BESCHWOEREN (echte Beschwoerung; Held +
 * Zone hat der Aufrufer geprueft) — Stapel-Schicht `engine.summonFromPile`.
 */
async function summonFromHandOrDeck(engine, pi, entry, heroIdx, slotIdx, sourceName, hookExtras = {}, extra = {}) {
  return engine.summonFromPile(pi, entry.source, entry.name, heroIdx, slotIdx, {
    source: sourceName, sourceOwner: pi, hookExtras: { _ofKingsSummon: true, ...hookExtras },
    alsZusatzaktion: !!extra.alsZusatzaktion,   // v1349
    // Styx 28.9.: Zone eines geliehenen Helden (Brettseite), Kreatur gehoert `pi`.
    ...(extra.heldSeite != null && extra.heldSeite !== pi ? { heldSeite: extra.heldSeite } : {}),
  });
}

/**
 * Helden, mit denen `cd` regulaer beschworen werden koennte, samt freier Zonen.
 * `opts.alsAktion` (v1344): die Beschwoerung ist eine (Zusatz-)Aktion —
 * dann greifen auch die Aktionssperren (Kasperov [W], Tamed Primordium).
 * `opts.alleHelden`: „with any Hero you control" — auch übernommene Heroes der Gegenspalte (deren Zonen tragen `owner`).
 */
function summonZonesFor(engine, pi, cd, opts = {}) {
  if (opts.alleHelden) {
    const { alleHelden, ...rest } = opts;
    return engine.gs.players.flatMap((_, seite) => summonZonesFor(engine, pi, cd, seite === pi ? rest : { ...rest, physOwner: seite }));
  }
  const { canHeroSummon } = require('./_summon-eligibility');
  const out = [];
  // Styx 28.9.: `opts.physOwner` = Spalte eines geliehenen Helden; die
  // Zonen tragen dann `owner` (Zonenwahl auf der Gegenseite).
  const seite = opts.physOwner ?? pi;
  const heroes = engine.gs.players[seite]?.heroes || [];
  for (let hi = 0; hi < heroes.length; hi++) {
    if (!canHeroSummon(engine, pi, hi, cd, opts)) continue;
    for (const z of freeZonesOfHero(engine, seite, hi, cd?.name, pi)) {   // W62a: + geteilte Zone (Alice)
      out.push(seite !== pi ? { heroIdx: hi, slotIdx: z, owner: seite } : { heroIdx: hi, slotIdx: z });
    }
  }
  return geteiltVorn(engine, pi, out, cd?.name, seite);
}

/**
 * ★ W63a (Al, 22.10.2026: „erst die geteilte Zone, sofern Alices Effekt aktiv ist, DANN die erste leere"): stellt in einer Zonenliste
 * `[{ heroIdx, slotIdx, owner? }]` die GETEILTEN Zonen (belegt, nur gleichnamige Creatures, `canShareInto` fuer `pi`) nach vorn und markiert
 * sie mit `shared: true`; sonst bleibt die Reihenfolge. `seite` = Brettseite, wenn der Eintrag kein `owner` traegt.
 */
function geteiltVorn(engine, pi, zones, cardName, seite = pi) {
  if (!cardName || !zones.length) return zones;
  const { canShareInto } = require('./_alice-shared');
  const markiert = zones.map(z => {
    const feld = z.owner ?? seite;
    const belegt = (engine.gs.players[feld]?.supportZones?.[z.heroIdx]?.[z.slotIdx] || []).length > 0;
    return belegt && canShareInto(engine, pi, z.heroIdx, z.slotIdx, cardName, feld) ? { ...z, shared: true } : z;
  });
  return markiert.some(z => z.shared) ? [...markiert.filter(z => z.shared), ...markiert.filter(z => !z.shared)] : markiert;
}

async function pickZone(engine, pi, zones, title, description, { pflicht = false } = {}) {
  if (!zones.length) return null;
  if (zones.length === 1) return zones[0];
  // Styx 28.9.: Zonen mit `owner` liegen auf dieser Brettseite.
  const heroesOf = (z) => engine.gs.players[z.owner ?? pi]?.heroes || [];
  const pick = await engine.promptGeneric(pi, {
    type: 'zonePick', title, description,
    zones: zones.map(z => ({
      heroIdx: z.heroIdx, slotIdx: z.slotIdx, ...(z.owner != null ? { owner: z.owner } : {}),
      label: `${heroesOf(z)[z.heroIdx]?.name || `Column ${z.heroIdx + 1}`} — Slot ${z.slotIdx + 1}`,
    })),
    cancellable: !pflicht,   // pflichtwahl: Castling („summon …, if possible")
  });
  if (!pick || pick.cancelled || pick.heroIdx == null || pick.slotIdx == null) return pflicht ? zones[0] : null;
  const treffer = zones.find(z => z.heroIdx === pick.heroIdx && z.slotIdx === pick.slotIdx
    && (z.owner ?? pi) === (pick.owner ?? z.owner ?? pi));
  return treffer ? { ...treffer } : { heroIdx: pick.heroIdx, slotIdx: pick.slotIdx };
}

/**
 * CPU-Standardantwort fuer die Prompts dieser Familie (v828). Die Engine
 * bricht ABBRECHBARE Prompts fuer die CPU grundsaetzlich ab (plan-lose
 * Fenster, Barker-Bugklasse) — Galerie, Zonenwahl und Ja/Nein muessen
 * deshalb je Karte beantwortet werden. Jedes of-Kings-Skript ruft diese
 * Funktion am Ende seiner `cpuResponse`.
 */
function ofKingsCpuAnswer(engine, kind, payload) {
  if (kind !== 'generic' || !payload) return undefined;
  if (payload.type === 'confirm') return true;
  if (payload.type === 'cardGallery') {
    const cards = payload.cards || [];
    if (cards.length === 0) return null;
    // Hand vor Deck (Deck-Karten bleiben Nachschub), sonst erste.
    const pick = cards.find(c => c.source === 'hand') || cards[0];
    return { cardName: pick.name, source: pick.source };
  }
  if (payload.type === 'zonePick') {
    const zones = payload.zones || [];
    if (zones.length === 0) return null;
    return { heroIdx: zones[0].heroIdx, slotIdx: zones[0].slotIdx };
  }
  if (payload.type === 'optionPicker') {
    const opt = (payload.options || []).find(o => o.id !== 'cancel');
    return opt ? { optionId: opt.id } : null;
  }
  return undefined;
}

/** Hauptaktions-Slot dieses Helden frei (Action Phase, noch keine Aktion)? */
function mainActionSlotFree(engine, pi, heroIdx, seite = engine.heldSeiteFuer(pi, heroIdx)) {   // `seite` = Brettseite des Wirkers (übernommener Hero)
  const gs = engine.gs;
  const ps = gs.players[pi];
  if (!ps || gs.currentPhase !== 3) return false;
  const acted = (ps.heroesActedThisTurn || []).length > 0;
  if (!acted) return true;
  // ★ Spielgestalter 14.12.2026 („second Action"): Bonus-Platz nur über `engine.bonusPlatzFuer` (zweite Aktion offen, nicht unter Duigno/Mission gesperrt).
  return engine.bonusPlatzFuer(pi, heroIdx, seite);
}

module.exports = {
  OF_KINGS, BOARD, PAWN, KNIGHT, BISHOP, ROOK, QUEEN, KASPEROV,
  familyName, variantOf, isOfKingsName, mentionsOfKings, isOfKingsCreatureData,
  boardOfKingsOnBoard, boardOfKingsInstances,
  controlledCreatures, ofKingsCreatures, zahlOfKings, instCountsAsName, controlsNamed,
  boardLevel, adjacentSlots, instAtSlot, sourceOwnerOf,
  protectorAffectable, coveredByBoardOfKings,
  reduceLevelByOfKingsFactory, summonedThisTurn,
  freeZonesOfHero, freeZonesAll, collectHandAndDeck, takeFromPile, returnToPile,
  pickFromHandOrDeck, placeFromHandOrDeck, summonFromHandOrDeck, summonZonesFor, geteiltVorn, pickZone,
  mainActionSlotFree, ofKingsCpuAnswer,
};
