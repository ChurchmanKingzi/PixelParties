// ═══════════════════════════════════════════
//  SHARED HELPER: KREATUREN, DIE MEHRERE SUPPORT ZONES BELEGEN
//  („Populated Island Turtle", „Land Sharks")
//
//  Die Kreatur selbst sitzt in EINEM Platz — dem, den der normale
//  Beschwoerungsweg waehlt. Die uebrigen Plaetze des Gastgeber-Helden
//  bekommen den Platzhalternamen `_ZoneBlocked`. Der:
//
//   • blockt weitere Platzierungen, weil die Frei-Pruefung in
//     `safePlaceInSupport` nur `slot.length === 0` kennt;
//   • ist fuer jede Zielsuche unsichtbar, weil `cardDB['_ZoneBlocked']`
//     undefined liefert und damit jeder `hasCardType`-Filter greift;
//   • wird beim Verlassen der Kreatur wieder abgeraeumt.
//
//  ── WARUM HIER UND NICHT IN DER KARTE (v784) ───────────────────────
//  Die Mechanik stand bis dahin vollstaendig in
//  `populated-island-turtle.js` — mit dem dortigen Vermerk vom 17.8.,
//  die Abkuerzung sei „eine offene Schuld, keine gerechtfertigte
//  Vereinfachung". Mit „Land Sharks" ist es die zweite Karte dieser
//  Bauform; doppelt gepflegte Zonenlogik waere der schlechtere Weg.
//  Beide Karten teilen sich jetzt diesen Code, die Turtle inbegriffen.
//
//  ── INSELZONEN (v787, Als Vorgabe 5.9.) ────────────────────────────
//  „Flying Island in the Sky" haengt einem Helden zusaetzliche
//  Support Zones HINTEN an das Array an (`islandZoneCount` zaehlt sie).
//  Diese Zonen nehmen ausdruecklich Kreaturen auf — eine
//  Mehrzonen-Kreatur darf sie also mitbenutzen.
//
//  Daraus folgen drei Dinge:
//   • Gezaehlt wird ueber die TATSAECHLICHE Zonenzahl des Helden, nicht
//     ueber die feste 3. Ein Held mit 5 Zonen und 3 freien taugt.
//   • Die Bedingung ist „mindestens N FREIE Zonen", nicht mehr „alle
//     Zonen frei". Sonst waere die Karte an einem Helden mit Insel
//     unbeschwoerbar, obwohl er MEHR Platz hat als noetig.
//   • Faellt eine belegte Inselzone weg, wird die Kreatur auf die
//     verbliebenen freien Zonen UMGESCHICHTET; geht das nicht, wandert
//     sie in die Ablage (`handleIslandRemoval`). Sie stirbt dabei
//     NICHT — Als Vorgabe.
//
//  ── VERBLEIBENDE KANTE (unveraendert uebernommen) ──────────────────
//  Ein Leser, der `supportZones[hi][si][0]` ROH auswertet, ohne die
//  Karte in der Datenbank nachzuschlagen, saehe die
//  Platzhalter-Zeichenkette. Nachgemessen (5.9.): einen solchen Leser
//  gibt es im Projekt nicht — der Client zeichnet `_ZoneBlocked` sogar
//  ausdruecklich als gesperrtes Feld.
// ═══════════════════════════════════════════

const ZONE_BLOCKED = '_ZoneBlocked';
const ZONES_PRO_HELD = 3;          // Grundausstattung; Inseln kommen dazu
const BELEGT_STANDARD = 3;         // wie viele Zonen die Karte einnimmt
const BELEGT_ALLE = Infinity;      // Boulder in a Bottle: ALLE freien Zonen des Helden, auch später frei werdende (`alleZonenNachziehen`)

/** Tatsaechliche Zonenzahl dieses Helden — Grundzonen PLUS Inselzonen. */
function zonenAnzahl(ps, heroIdx) {
  return (ps?.supportZones?.[heroIdx] || []).length;
}

/**
 * Indizes der FREIEN Zonen dieses Helden.
 *
 * Frei heisst: leer, ein eigener Platzhalter, oder der Platz, in dem die
 * eigene Instanz gerade sitzt. Letzteres deckt zwei Faelle ab — die
 * Beschwoerungs-Nachpruefung (die Instanz steht schon irgendwo) und das
 * Umschichten (sie darf auf ihre eigenen Zonen zurueckgreifen).
 */
function freieZonen(engine, pi, heroIdx, cardName, selfInstId, opts = {}) {
  const ps = engine.gs?.players?.[pi];
  if (!ps) return [];
  const sup = ps.supportZones?.[heroIdx] || [];
  const bis = opts.bis != null ? Math.min(opts.bis, sup.length) : sup.length;
  const frei = [];
  if (selfInstId && imStapel(engine, engine.cardInstances.find(c => c.id === selfInstId))) selfInstId = null;   // Alice: die Zonen bleiben der Kopie, die liegen bleibt
  for (let z = 0; z < bis; z++) {
    const slot = sup[z] || [];
    if (slot.length === 0) { frei.push(z); continue; }
    if (slot.length === 1 && slot[0] === ZONE_BLOCKED && selfInstId) { frei.push(z); continue; }
    // Die Kreatur, die diesen Platz gerade räumt (Opfer in Zahlung, `mitAbgang`: Monster Nest, Shapeshift …), zählt nicht mehr.
    if (engine._opferInZahlungIds?.size && engine.cardInstances.some(c => c.zone === 'support' && c.heroIdx === heroIdx && c.zoneSlot === z
      && engine._opferInZahlungIds.has(c.id) && engine.physicalSide(c) === pi)) { frei.push(z); continue; }
    if (!selfInstId || slot[0] !== cardName) continue;
    const inst = engine.cardInstances.find(c =>
      c.zone === 'support' && engine.physicalSide(c) === pi
      && c.heroIdx === heroIdx && c.zoneSlot === z
      && c.id === selfInstId);
    if (inst) frei.push(z);
  }
  return frei;
}

/** Reichen die freien Zonen dieses Helden fuer die Karte? */
function genugZonenFrei(engine, pi, heroIdx, cardName, selfInstId, benoetigt) {
  return freieZonen(engine, pi, heroIdx, cardName, selfInstId).length >= benoetigt;
}

/** Alice, the Transfer Student: liegt an diesem Helden schon eine Kopie, deren Zone(n) `pi` mit der neuen teilt? Dann braucht sie keine freie Zone (Spielgestalter 24.12.2026). */
function teiltZonen(engine, pi, seite, heroIdx, cardName) {
  const { canShareInto } = require('./_alice-shared');
  return (engine.gs.players[seite]?.supportZones?.[heroIdx] || []).some((_, z) => canShareInto(engine, pi, heroIdx, z, cardName, seite));
}

/** Liegt `inst` mit einer weiteren (noch nicht besiegten) Kreatur in derselben Zone (Alice-Stapel)? */
function imStapel(engine, inst) {
  return !!inst && engine.cardInstances.some(c => c.id !== inst.id && c.zone === 'support' && !c.faceDown && !c._deathResolved && c.heroIdx === inst.heroIdx
    && c.zoneSlot === inst.zoneSlot && belegung(c) > 0 && engine.physicalSide(c) === engine.physicalSide(inst));
}

/**
 * Eine LEERE Zone dieses Helden taugt für die Karte nur, wenn dort genug freie Zonen liegen; reicht es nicht, bleibt allein die geteilte Zone (`teiltZonen`).
 * Wahr für jede Karte, die keine festen Zonen braucht. Gefragt von `safePlaceInSupport` und den Zonenlisten.
 */
function leereZoneReicht(engine, seite, heroIdx, cardName) {
  const n = Number(cardName && require('./_loader').loadCardEffect(cardName)?.multiZone) || 0;
  return n < 2 || genugZonenFrei(engine, seite, heroIdx, cardName, null, n);
}

/**
 * `canSummon` fuer eine Mehrzonen-Kreatur — beide Fragen, die die
 * Engine stellt:
 *
 *  • Pro Held (`cardHeroIdx >= 0`): sind DESSEN drei Plaetze frei?
 *  • Kartenweit (`cardHeroIdx === -1`, aus `getSummonBlocked`): gibt es
 *    ueberhaupt einen tauglichen Helden? Steuert die Ausgrauung auf
 *    der Hand.
 */
function canSummonMultiZone(ctx, cardName, benoetigt = BELEGT_STANDARD) {
  const engine = ctx._engine;
  const pi = ctx.cardOwner;
  const heroIdx = ctx.cardHeroIdx;
  const ps = engine.gs?.players?.[pi];
  if (!ps) return false;

  if (typeof heroIdx === 'number' && heroIdx >= 0) {
    const seite = ctx.cardHeroOwner ?? engine.heldSeiteFuer(pi, heroIdx);   // Brettseite des Helden (Golden Apple, Mind Control …: die Zonen des ÜBERNOMMENEN Helden zählen)
    return genugZonenFrei(engine, seite, heroIdx, cardName, ctx.card?.id, benoetigt) || teiltZonen(engine, pi, seite, heroIdx, cardName);
  }

  const cardData = engine._getCardDB()[ctx.cardName];
  if (!cardData) return true;
  return engine.irgendeinHeld(pi, (hi, seite, hero) => hero.hp > 0 && !hero.statuses?.frozen && !hero.statuses?.stunned
    && (seite === pi || engine.kontrollRechte(seite, hi).beschwoeren)
    && engine.heroMeetsLevelReq(seite, hi, cardData, seite !== pi ? { levelSourcePi: pi } : {})
    && (genugZonenFrei(engine, seite, hi, cardName, null, benoetigt) || teiltZonen(engine, pi, seite, hi, cardName)));
}

/**
 * Nach der Beschwoerung: die uebrigen Plaetze des Gastgebers mit dem
 * Platzhalter belegen. Nur fuer die eigene Beschwoerung aufrufen —
 * der Aufrufer prueft `ctx.playedCard?.id === ctx.card.id`.
 */
function claimZones(ctx, logTyp, benoetigt = belegung(ctx.card) || BELEGT_STANDARD) {
  const engine = ctx._engine;
  // Styx 28.9.: Spalte der Kreatur = Brettseite (seitenfremd beschworen).
  const ps = engine.gs.players[ctx.cardHeroOwner ?? ctx.cardOwner];
  if (!ps) return false;
  const heroIdx = ctx.cardHeroIdx;
  const eigenerPlatz = ctx.card.zoneSlot;
  if (imStapel(engine, ctx.card)) return false;   // Alice: sie teilt die schon belegten Zonen
  const sup = ps.supportZones?.[heroIdx];
  if (!sup) return false;
  // Ueber die TATSAECHLICHE Zonenzahl laufen (Inselzonen haengen hinten
  // dran) und nur so viele belegen, wie die Karte braucht — an einem
  // Helden mit 5 Zonen bleiben zwei frei.
  let gesetzt = 0;
  let belegt = 1;                                  // der eigene Platz zaehlt mit
  for (let z = 0; z < sup.length && belegt < benoetigt; z++) {
    if (z === eigenerPlatz) continue;
    if ((sup[z] || []).length === 0) { sup[z] = [ZONE_BLOCKED]; gesetzt++; belegt++; }   // engine-direkt-ok: Sperrmarke der eigenen Mehrzonen-Kreatur (keine Karte, kein Zoneneintritt)
  }
  // Nichts zu tun (schon belegt, oder ein Nachzuegler-Durchlauf) — dann
  // auch keine Logzeile und kein Versand. Sonst schriebe der
  // Nachhol-Durchlauf beim Spielstart jedes Mal eine zweite Zeile.
  if (gesetzt === 0) return false;
  if (logTyp) {
    engine.log(logTyp, { player: ps.username, heroIdx, anchorSlot: eigenerPlatz });
  }
  engine.sync();
  return true;
}

/** Wie viele Zonen belegt diese Karte (Anker eingerechnet)? 0 = keine Mehrzonen-Kreatur. `multiZone` („braucht N Zonen") oder `belegtZonen` (Boulder in a Bottle: `BELEGT_ALLE`, jede freie Zone). */
function belegung(inst) {
  const script = inst ? require('./_loader').loadCardEffect(inst.counters?._effectOverride || inst.name) : null;
  const n = Number(script?.multiZone || script?.belegtZonen) || 0;
  return n >= 2 ? n : 0;
}

function mehrzonenAm(engine, seite, heroIdx, ohneId = null) {
  const plaetze = new Set();   // Kopien in EINER Zone (Alice) belegen ihre Zonen gemeinsam: je Platz zählt eine
  return engine.cardInstances.filter(c => c.zone === 'support' && !c.faceDown && !c._deathResolved && c.heroIdx === heroIdx && c.id !== ohneId && c.zoneSlot >= 0
    && engine.physicalSide(c) === seite && belegung(c) > 0 && !plaetze.has(c.zoneSlot) && plaetze.add(c.zoneSlot));
}

/**
 * Hat eine Mehrzonen-Kreatur weniger Zonen als ihr zustehen (Barrel Home hat welche geschlossen, eine andere Karte zog hinein), belegt sie frei gewordene Zonen ihres Helden wieder — bis zu
 * ihrer Zahl. Aufruf beim Zonen-Umbau und mit `alleZonenNachziehen`. @returns {number} neu belegte Zonen
 */
function nachbelegen(engine, seite, heroIdx) {
  const soll = mehrzonenAm(engine, seite, heroIdx).reduce((a, c) => a + (belegung(c) === BELEGT_ALLE ? 0 : belegung(c) - 1), 0);
  if (!soll) return 0;
  const ps = engine.gs.players[seite];
  const marken = (ps.supportZones?.[heroIdx] || []).filter(z => z?.length === 1 && z[0] === ZONE_BLOCKED).length;
  return besetzePlatzhalter(ps, heroIdx, -1, soll - marken);
}

/**
 * ★ Playtest 22.12.2026 — BELEGEN und RÄUMEN gehören zum SPIELFELD, nicht zum Effekt der Kreatur: eine negierte/gefrorene Kreatur belegt ihre Zonen trotzdem (Ruling), und stirbt sie
 * negiert (oder als Opfer), müssen die Zonen frei werden. Die Hooks der Karte schweigen dann — darum ruft `runHooks` diese zwei Funktionen selbst (Einsatz/Zoneneintritt und `onCardLeaveZone`).
 * Beim Räumen gehen nur die Marken DIESER Kreatur (Zuordnung von links nach rechts, wie beim Belegen); steht keine weitere Mehrzonen-Kreatur am Helden, alle.
 */
function belegeZonen(engine, inst) {
  const n = belegung(inst);
  if (!n || inst.zone !== 'support' || inst.faceDown || !(inst.zoneSlot >= 0)) return;
  const seite = engine.physicalSide(inst);
  const ps = engine.gs.players[seite];
  const sup = ps?.supportZones?.[inst.heroIdx];
  if (!sup || imStapel(engine, inst)) return;
  const marken = sup.filter(z => z?.length === 1 && z[0] === ZONE_BLOCKED).length;
  const anderer = mehrzonenAm(engine, seite, inst.heroIdx, inst.id).reduce((a, c) => a + belegung(c) - 1, 0);
  if (besetzePlatzhalter(ps, inst.heroIdx, inst.zoneSlot, Math.min(n - 1, n - 1 + anderer - marken)) > 0) engine.sync();
}

function raeumeZonen(engine, inst, { seite, heroIdx, slot }) {
  const n = belegung(inst);
  const sup = n ? engine.gs.players[seite]?.supportZones?.[heroIdx] : null;
  if (!sup) return;
  let marken = [];
  for (let z = 0; z < sup.length; z++) if (sup[z]?.length === 1 && sup[z][0] === ZONE_BLOCKED) marken.push(z);
  if (marken.length === 0) return;
  const reihe = mehrzonenAm(engine, seite, heroIdx, inst.id).map(c => ({ slot: c.zoneSlot, n: belegung(c) - 1 }));
  if (reihe.some(r => r.slot === slot)) return;   // Alice: solange noch eine Kopie in der Zone liegt, bleiben die gemeinsamen Zonen belegt
  if (reihe.some(r => r.n === BELEGT_ALLE)) return;   // der Boulder am selben Helden hält jede freie Zone
  let meine = marken;
  if (n === BELEGT_ALLE) meine = marken.slice(reihe.reduce((a, r) => a + r.n, 0));   // die Zonen der übrigen Mehrzonen-Kreaturen bleiben gesperrt
  else if (reihe.length > 0) {
    reihe.push({ slot: slot ?? -1, n: n - 1, ich: true });
    reihe.sort((a, b) => a.slot - b.slot);
    for (const r of reihe) { const weg = marken.splice(0, r.n); if (r.ich) meine = weg; }
  }
  for (const z of meine) sup[z] = [];   // engine-direkt-ok: eigene Sperrmarken räumen
  engine.sync();
}

/**
 * Zonen eines Heros, die nur GESPERRT sind (Boulder in a Bottle, die weiteren Zonen von Land Sharks/Turtle) — dort liegt keine Karte. Fällt so eine Zone weg oder braucht sie eine andere
 * Karte beim Umbau (Barrel Home, Gigalopolis: `_zonen-welt-shared.js`), zählt sie als frei; die Kreatur belegt eben, was übrig ist (Spielgestalter 24.12.2026: Land Sharks und Turtle
 * „bleiben am Leben" und belegen „nur noch die vorhandenen Zonen"). Reihenfolge: erst die des Boulders, dann die der übrigen, je von rechts.
 */
function gesperrteZonen(engine, seite, heroIdx) {
  const marken = (engine.gs.players[seite]?.supportZones?.[heroIdx] || []).flatMap((s, z) => (s?.length === 1 && s[0] === ZONE_BLOCKED ? [z] : []));
  const fest = mehrzonenAm(engine, seite, heroIdx).reduce((a, c) => a + (belegung(c) === BELEGT_ALLE ? 0 : belegung(c) - 1), 0);
  return [...marken.slice(fest).reverse(), ...marken.slice(0, fest).reverse()];
}

/**
 * ★ Spielgestalter 23.12.2026 („Ja, die frisch befreite Zone wird vom Boulder gesperrt"): solange der Boulder liegt, belegt er auch jede Zone seines Helden, die ERST SPÄTER frei wird —
 * Creature, Equip oder Anhängsel weg (besiegt, geopfert, Hand, umgezogen), neue Inselzone. Aufruf aus `engine._runPostChainActions` und zu Phasenbeginn, sobald nichts mehr auflöst: der Abgang samt Rückkehr in
 * dieselbe Zone (Wiederbelebung, „instead", Monster Nest darunter) ist dann fertig. Zustandslos, also egal, auf welchem Weg die Zone frei wurde.
 */
function alleZonenNachziehen(engine) {
  const gs = engine.gs;
  if (engine._inReactionCheck || gs.surprisePending || (gs._spellResolutionDepth || 0) > 0 || gs.players.some(p => p?._resolvingCard)) return;   // es löst noch etwas auf
  let gesetzt = 0;
  for (const c of engine.cardInstances) if (c.zone === 'support' && belegung(c) > 0) gesetzt += nachbelegen(engine, engine.physicalSide(c), c.heroIdx);   // Land Sharks, Turtle: wieder bis zu drei Zonen
  for (const c of engine.cardInstances) {
    if (c.zone !== 'support' || c.faceDown || !(c.zoneSlot >= 0) || belegung(c) !== BELEGT_ALLE) continue;
    const seite = engine.physicalSide(c), ps = gs.players[seite], sup = ps?.supportZones?.[c.heroIdx];
    if (!sup) continue;
    for (let z = 0; z < sup.length; z++) {
      if (z === c.zoneSlot || (sup[z] || []).length > 0) continue;
      engine._broadcastEvent('play_zone_animation', { type: 'falling_boulder', owner: seite, heroIdx: c.heroIdx, zoneSlot: z });
    }
    gesetzt += besetzePlatzhalter(ps, c.heroIdx, c.zoneSlot, BELEGT_ALLE);
  }
  if (gesetzt > 0) engine.sync();
}

/**
 * ★ EINE INSELZONE FAELLT WEG (v787, Als Vorgabe 5.9.).
 *
 * Aufzurufen aus `removeIslandZones`, NACHDEM der Abschnitt feststeht
 * und BEVOR die Kreaturen darin besiegt werden. Fuer jede
 * Mehrzonen-Kreatur, deren belegte Zonen in den wegfallenden Abschnitt
 * ragen:
 *
 *   • Reichen die verbleibenden Zonen (ab 0 bis `abIdx`) noch fuer sie,
 *     wird sie dorthin UMGESCHICHTET — Anker und Platzhalter neu
 *     gesetzt, Instanz behaelt HP, Counter und ID.
 *   • Sonst geht sie in die ABLAGE ihres Besitzers. Sie stirbt NICHT:
 *     kein Todespfad, keine on-kill-Effekte. Das ist die ausdrueckliche
 *     Vorgabe und weicht bewusst vom Inseltext ab („any Creatures in
 *     those Support Zones are defeated"), der die gewoehnliche
 *     Ein-Zonen-Kreatur meint.
 *
 * Erkannt werden Mehrzonen-Kreaturen an `multiZone` in ihrem Skript —
 * der Zahl der Zonen, die sie einnehmen.
 */
async function handleIslandRemoval(engine, pi, heroIdx, abIdx, platzDerInsel = null) {
  const ps = engine.gs?.players?.[pi];
  if (!ps) return;
  const sup = ps.supportZones?.[heroIdx];
  if (!sup) return;

  for (const inst of mehrzonenAm(engine, pi, heroIdx)) {
    if (belegung(inst) === BELEGT_ALLE) continue;
    // Barrel Home versiegelte Zonen fehlen der Kreatur ohnehin: sie belegt dann eben nur die vorhandenen (Spielgestalter 24.12.2026).
    // Der Platz der Insel selbst ist gleich frei und zählt mit; belegt wird er, sobald sie weg ist (`nachbelegen`).
    const benoetigt = Math.max(1, belegung(inst) - sup.slice(0, abIdx).filter((z, i) => z?.[0] === '_ZoneBarrel' || i === platzDerInsel).length);
    const kopien = engine.cardInstances.filter(c => c.zone === 'support' && !c.faceDown && c.heroIdx === heroIdx && c.zoneSlot === inst.zoneSlot && belegung(c) > 0 && engine.physicalSide(c) === pi);   // Alice-Stapel: alle ziehen mit

    // Welche Zonen gehoeren dieser Kreatur gerade?
    const eigene = [];
    for (let z = 0; z < sup.length; z++) {
      const slot = sup[z] || [];
      if (z === inst.zoneSlot && slot[0] === inst.name) { eigene.push(z); continue; }
      if (slot.length === 1 && slot[0] === ZONE_BLOCKED) eigene.push(z);
    }
    // Nicht betroffen, wenn nichts davon im wegfallenden Abschnitt liegt.
    if (!eigene.some(z => z >= abIdx)) continue;

    // Eigene Zonen freigeben, damit sie bei der Suche als frei gelten.
    for (const z of eigene) sup[z] = [];   // engine-direkt-ok: eigene Sperrmarken/Platz der Mehrzonen-Kreatur freigeben (Neuplatzierung folgt)

    const frei = [];
    for (let z = 0; z < Math.min(abIdx, sup.length); z++) {
      if ((sup[z] || []).length === 0) frei.push(z);
    }

    if (frei.length >= benoetigt) {
      const ziel = frei.slice(0, benoetigt);
      sup[ziel[0]] = kopien.map(c => c.name);
      for (const c of kopien) c.zoneSlot = ziel[0];
      for (let i = 1; i < ziel.length; i++) sup[ziel[i]] = [ZONE_BLOCKED];
      engine.log('multizone_reseated', {
        player: ps.username, card: inst.name, hero: ps.heroes?.[heroIdx]?.name,
        slot: ziel[0],
      });
    } else {
      engine.cardInstances = engine.cardInstances.filter(c => !kopien.includes(c));
      for (const c of kopien) {
        const zielPs = engine.gs.players[c.originalOwner ?? c.owner];
        if (zielPs) engine.legeInStapel(zielPs, c._swagdriRouteToDelete ? 'deleted' : 'discard', c.name);   // W18a (Swagdri, A04-30): von Swagdri ausgespielt → gelöscht statt Ablage
      }
      engine.log('multizone_no_room', {
        player: ps.username, card: inst.name, hero: ps.heroes?.[heroIdx]?.name,
      });
    }
  }
  engine.sync();
}

/**
 * Fertige Hook-Paare fuer eine Mehrzonen-Kreatur. Die Karte streut sie
 * in ihre eigenen `hooks` und behaelt daneben ihre eigenen Effekte.
 */
function multiZoneHooks(cardName, opts = {}) {
  return {
    onPlay: async (ctx) => {
      if (ctx.playedCard?.id !== ctx.card.id) return;
      if (ctx.cardZone !== 'support') return;
      claimZones(ctx, opts.claimLog);
    },
    /**
     * ★ VORAB PLATZIERT (v786, Als Befund 5.9.).
     *
     * Der Puzzle-Lader legt Karten direkt in die Support Zones und
     * ueberspringt `onPlay` vollstaendig — eine so gesetzte
     * Mehrzonen-Kreatur belegte deshalb nur ihren eigenen Platz.
     * `onGameStart` laeuft im Puzzle-Startpfad NACH dem Aufbau des
     * Bretts und traegt die Platzhalter nach.
     *
     * Dieselbe Bauform wie bei vorab ausgeruesteten Artefakten
     * (Sacred Hammer, Club of Gobbo) — und generisch statt als weiterer
     * By-Name-Sonderfall in der langen Nachhol-Kette des Laders.
     *
     * Unbedenklich im normalen Spiel: dort steht bei Spielbeginn keine
     * Kreatur auf dem Brett, der Durchlauf findet nichts vor.
     * Idempotent ohnehin — `claimZones` schreibt nur in LEERE Plaetze,
     * ein von Hand daneben gesetztes Kaertchen bleibt also stehen.
     */
    onGameStart: async (ctx) => {
      if (ctx.card?.zone !== 'support') return;
      if (!(ctx.card.zoneSlot >= 0)) return;
      claimZones(ctx, opts.claimLog);
    },
    // Geräumt wird von der Engine (`raeumeZonen`, aus `runHooks`) — auch wenn die Kreatur negiert ist.
  };
}

/**
 * ★ KONTROLLWECHSEL (`actionTransferCreature`: Diplomacy, Dark Gear, Capture, Betrayal, Enemy of my Enemy …): die Kreatur wechselt mit ALLEN ihren Zonen. Am Ziel-Helden `ps`/`heroIdx`
 * werden `anzahl` weitere freie Zonen (außer dem Ankerplatz) mit dem Platzhalter belegt — der Aufrufer hat vorher geprüft, dass sie frei sind (`engine.mehrzonenPlatzFehlt`).
 */
function besetzePlatzhalter(ps, heroIdx, ankerSlot, anzahl) {
  const sup = ps?.supportZones?.[heroIdx];
  if (!sup) return 0;
  let gesetzt = 0;
  for (let z = 0; z < sup.length && gesetzt < anzahl; z++) {
    if (z === ankerSlot) continue;
    if ((sup[z] || []).length === 0) { sup[z] = [ZONE_BLOCKED]; gesetzt++; }   // engine-direkt-ok: Sperrmarke der eigenen Mehrzonen-Kreatur
  }
  return gesetzt;
}

module.exports = {
  ZONE_BLOCKED,
  ZONES_PRO_HELD,
  BELEGT_STANDARD,
  BELEGT_ALLE,
  alleZonenNachziehen,
  zonenAnzahl,
  freieZonen,
  genugZonenFrei,
  canSummonMultiZone,
  claimZones,
  belegung,
  belegeZonen,
  raeumeZonen,
  gesperrteZonen,
  nachbelegen,
  teiltZonen,
  imStapel,
  leereZoneReicht,
  besetzePlatzhalter,
  handleIslandRemoval,
  multiZoneHooks,
};
