// ═══════════════════════════════════════════
//  GETEILT: Programmatisches Ausruesten + die Wetterorchester-Familie
//  (Thunder Trumpet, Rain Viola, Storm Piano, The Weather Orchestra)
//
//  ── Ausruesten aus Skripten (v628) ──────────────────────────────
//  Bisher baute jede Karte, die ein Artefakt „ohne Kosten" ausruestet
//  (Cool Repair, Gate to the Armory, Hel, Riffel …), den Vorgang selbst
//  nach: Pile-Splice, Zone-Push, `_trackCard`, Auftritt, `onPlay` +
//  `onCardEnterZone`. Hier steht er EINMAL:
//
//    equipDestinations(engine, pi, cardName, opts) → [{ heroIdx, slotIdx }]
//      freie Basisplaetze (0-2) lebender, nicht eingefrorener Helden, die
//      das Skript-Gate `canEquipToHero` (engine.canEquipCardToHero)
//      bestehen. `opts.sides` = Spielerindizes, die als Ziel zaehlen.
//    equipArtifactToHero(engine, pi, cardName, ownerOfHero, heroIdx, slotIdx, opts)
//      nimmt die Karte aus `opts.from` ('hand' | 'deck' | 'discard') des
//      Spielers `pi`, legt sie in die Zone des Helden `heroIdx` von
//      Spieler `ownerOfHero`, trackt, animiert, feuert die Hook-Kette.
//      Der Besitzer der Karte bleibt `pi` (`inst.owner`), auch wenn sie
//      beim Gegner liegt (Orchester: „Heroes on the board").
//
//  ── Trigger „when this Artifact equipped to a Hero you control is
//     sent to the discard pile" ─────────────────────────────────
//  `instrumentDiscardTrigger(ctx, cardName, hopt)` — die eine Auslegung
//  fuer die drei Instrumente: feuert auf `onCardLeaveZone` der EIGENEN
//  Instanz aus einer Support Zone mit Ziel Discard (auch beim Abbau
//  nach Heldentod: dort fehlt `toZone`, die Equips gehen aber in den
//  Discard), Controller des Helden = Besitzer der Karte, einmal pro Zug
//  je Kartenname (`claimHOPT`).
// ═══════════════════════════════════════════

const { hasCardType, heroCanBeEquipped } = require('./_hooks');

function isEquipArtifact(cd) {
  return !!cd && hasCardType(cd, 'Artifact') && (cd.subtype || '').toLowerCase() === 'equipment';
}

function equipDestinations(engine, pi, cardName, opts = {}) {
  const sides = opts.sides || [pi];
  const out = [];
  if (engine.anlegenGesperrt(pi, cardName)) return out;   // „You can only play 1 … per game" (Smug Coin), Boomerang: ANLEGEN gilt als „play" (Spielgestalter 25.12.2026)
  const platz = (side, hi) => {
    const ps = engine.gs.players[side];
    // Darion: bei einem Helden mit Equip-Stapel ist der Stapel der einzige Platz fuer ein Equip.
    const pflicht = engine.equipPflichtPlatz ? engine.equipPflichtPlatz(side, hi, cardName) : -1;
    if (pflicht >= 0) { out.push({ side, heroIdx: hi, slotIdx: pflicht }); return; }
    for (let si = 0; si < require('./_moana-shared').anlegeZonenZahl(engine, side, hi, cardName); si++) {   // mit Tempeste Moana auch Zusatzzonen
      if (((ps.supportZones[hi] || [])[si] || []).length === 0) out.push({ side, heroIdx: hi, slotIdx: si });
    }
  };
  for (const side of sides) {
    const ps = engine.gs.players[side];
    for (let hi = 0; hi < (ps?.heroes || []).length; hi++) {
      const hero = ps.heroes[hi];
      if (!hero?.name || hero.hp <= 0) continue;
      // W28a (Al, 21.10.2026: „'you control' = aktuelle Kontrolle, nicht Besitzer"): in der Form „a Hero you control" (nur die eigene Seite gefragt) ist ein an den
      // Gegner abgegebener eigener Held (Charme-Marke / dauerhafte Uebernahme) KEIN Ziel; die Orchester-Form („Heroes on the board", mehrere Seiten) bleibt.
      if (sides.length === 1 && side === pi && opts.uebernommene !== false && engine.heroSideOf && engine.heroSideOf(side, hero) !== pi) continue;
      // Als Vorgabe 29.9.: tot/Frozen/Uebernahme ohne `ausruesten` (Charme) sperrt.
      if (!heroCanBeEquipped(hero)) continue;
      if (!opts.ohneWahl && engine.heldUnwaehlbar(side, hi)) continue;   // Jack nach einem Hero-Kill; `ohneWahl`: „to this Hero" (Darion) wählt keinen
      if (!engine.canEquipCardToHero(cardName, side, hi)) continue;
      platz(side, hi);
    }
  }
  // Als Vorgabe 29.9.: „a Hero you control" (nur eigene Seite gefragt) —
  // dazu uebernommene Helden der Gegenseite mit Recht `ausruesten`.
  if (sides.length === 1 && sides[0] === pi && opts.uebernommene !== false) {
    for (const { physOwner, heroIdx } of (engine.fremdAusruestHelden?.(pi) || [])) {
      if (!opts.ohneWahl && engine.heldUnwaehlbar(physOwner, heroIdx)) continue;
      if (!engine.canEquipCardToHero(cardName, physOwner, heroIdx)) continue;
      platz(physOwner, heroIdx);
    }
  }
  return out;
}

/** `fn()` mit dem Stand, als läge `cardName` schon auf `platz` — für Fragen nach dem Platz weiterer Equips (Einmal-Grenzen je Hero, Darions Stapel). Synchron, danach alles wie vorher. */
function alsLaegeEs(engine, cardName, platz, fn) {
  const ps = engine.gs.players[platz.side], muster = engine.cardInstances[0];
  const zone = ps.supportZones[platz.heroIdx]?.[platz.slotIdx];
  if (!zone || !muster) return fn();
  const probe = new muster.constructor(cardName, platz.side, 'support', platz.heroIdx, platz.slotIdx);
  zone.push(cardName);   // engine-direkt-ok: reine Probe, im finally zurückgesetzt
  engine.cardInstances.push(probe);
  try { return fn(); }
  finally { zone.pop(); engine.cardInstances = engine.cardInstances.filter(c => c !== probe); }   // engine-direkt-ok: Rücksetzen der Probe
}

/** Je Hero ein Platz: gleichwertige freie Zonen desselben Heroes unterscheiden sich für die Zuordnung nicht. */
const jeHeld = (plaetze) => plaetze.filter((p, i) => plaetze.findIndex(q => q.side === p.side && q.heroIdx === p.heroIdx) === i);

/**
 * Kommen ALLE diese (verschieden benannten) Equips unter, jedes dort, wo es normalerweise angelegt werden darf (`engine.handEquipPlaetze`: „a Hero you control", Gegner-Heroes, gesperrte
 * Zonen, Zusatzzonen, Darions Stapel)? Sucht eine Zuordnung samt Reihenfolge — die Karten schließen sich über Einmal-Grenzen und den Platz gegenseitig aus.
 */
function kommenAlleUnter(engine, pi, namen) {
  if (namen.length === 0) return true;
  const wo = namen.map(n => jeHeld(engine.handEquipPlaetze(pi, n)));
  if (wo.some(p => p.length === 0)) return false;
  return namen.some((n, i) => {
    const rest = namen.filter((_, j) => j !== i);
    return rest.length === 0 || wo[i].some(p => alsLaegeEs(engine, n, p, () => kommenAlleUnter(engine, pi, rest)));
  });
}

/** Die Plätze für `cardName`, nach denen auch alle in `rest` noch unterkommen. */
function plaetzeMitRest(engine, pi, cardName, rest) {
  const alle = engine.handEquipPlaetze(pi, cardName);
  if (rest.length === 0) return alle;
  const gut = jeHeld(alle).filter(p => alsLaegeEs(engine, cardName, p, () => kommenAlleUnter(engine, pi, rest)));
  return alle.filter(p => gut.some(g => g.side === p.side && g.heroIdx === p.heroIdx));
}

async function equipArtifactToHero(engine, pi, cardName, ownerOfHero, heroIdx, slotIdx, opts = {}) {
  const gs = engine.gs;
  const ps = gs.players[pi];
  const hps = gs.players[ownerOfHero];
  if (!ps || !hps || engine.artifactAnlegenGesperrt(pi, cardName)) return null;
  const from = opts.from || 'hand';
  // ★ 12.11. (Vorgabe: Effekte, die Karten aus der Hand BENUTZEN, greifen auch auf Crestinas Extra-Hand zu): „aus der Hand“ = Hand zuerst, dann benutzbarer Vorrat.
  let vorratQ = null;
  const pool = from === 'deck' ? ps.mainDeck : from === 'discard' ? ps.discardPile : from === 'potionDeck' ? ps.potionDeck : from === 'genommen' ? [] : ps.hand;
  let idx = (pool || []).indexOf(cardName);
  if (from === 'hand' && idx < 0) {
    const q = engine._rxQuelleFuer(ps, cardName);
    if (q && q.ausVorrat) { vorratQ = q; idx = q.idx; }
  }
  if (from === 'genommen') idx = 0;   // der Aufrufer hat die Karte schon aus ihrem Stapel genommen (Kettenfenster davor, `_free-artifact-shared.js`)
  if (idx < 0) return null;
  // ★ Darion: Pflicht-Platz im Equip-Stapel des Helden (statt eines freien Platzes).
  const _stapelPlatz = engine.equipPflichtPlatz ? engine.equipPflichtPlatz(ownerOfHero, heroIdx, cardName) : -1;
  if (_stapelPlatz >= 0) slotIdx = _stapelPlatz;
  else if (((hps.supportZones[heroIdx] || [])[slotIdx] || []).length > 0) return null;
  // ★ Welle 14 (Al, Q5 aus W13b): Resistance blockt auch EIGENE Effekte auf den Träger — „Ausrüsten per Effekt" (dieser Helfer: Orchester, Lolek, Deepsea Treasure,
  // Free-Artifact-Karten) ist ein Nicht-Schaden-Effekt auf den Helden. Das normale Ausspielen einer Ausrüstung von der Hand (Standard-Spielaktion) läuft nicht hier.
  // Vor jeder Kartenbewegung gefragt: bei `true` bleibt die Karte, wo sie war (Aufrufer lesen `null` als "nicht ausgerüstet").
  // ★ W16a (Al, Frage 3): `opts.blockiert` = von Resistance abgefangen (Einmal-Einsatz des Aufrufers zählt als gewirkt, siehe `_lolek-shared.chooseAndEquip`).
  if (!opts.resistanzGeprueft && await engine.heroNonDamageEffectBlocked(ownerOfHero, heroIdx, 'equip', { sourceOwner: pi, source: opts.source })) { opts.blockiert = true; return null; }
  if (from === 'discard' && !(await engine._discardOutAllowed(pi, opts))) return null;
  if (vorratQ) engine._rxAbgang(ps, vorratQ); else if (from !== 'genommen') pool.splice(idx, 1);
  if (from === 'deck') { engine.shuffleDeck(pi, 'main'); engine._broadcastEvent('deck_search_add', { cardName, playerIdx: pi }); }   // im Deck gesucht: danach gemischt (Q176)
  engine.zoneEinsetzen(hps, heroIdx, slotIdx, cardName);
  // Als Vorgabe 29.9.: an einen UEBERNOMMENEN Helden wie beim Handweg —
  // Instanz auf der Brettseite, Karte gehoert `pi` (dient dem Kontrolleur).
  // Sonst (Orchester an einen echten Gegnerhelden) das alte Modell.
  // Ebenso, wenn die Karte GESPIELT wird (`opts.alsSpiel`: Experimentation, Sky Archeologist …): dann liegt sie wie von der Hand beim Gastgeber.
  const _kontrolliert = ownerOfHero !== pi && (!!opts.alsSpiel || !!engine.darfFremdAusruesten?.(pi, ownerOfHero, heroIdx));
  const inst = engine._trackCard(cardName, _kontrolliert ? ownerOfHero : pi, 'support', heroIdx, slotIdx);
  if (_kontrolliert) inst.originalOwner = pi;
  else if (ownerOfHero !== pi) inst.controller = ownerOfHero;
  inst.turnPlayed = gs.turn || 0;
  engine.einmalProSpielStempeln(pi, cardName);
  engine.log('equip_placed', {
    card: cardName, player: ps.username, hero: hps.heroes[heroIdx]?.name, from, source: opts.source || null,
  });
  engine.sync();
  engine._broadcastEvent('play_zone_animation', {
    type: opts.animationType || 'equip_flash', owner: ownerOfHero, heroIdx, zoneSlot: slotIdx,
  });
  await engine._delay(opts.animDelay ?? 350);
  await engine.runHooks('onPlay', {
    _onlyCard: inst, playedCard: inst, cardName, zone: 'support', heroIdx, zoneSlot: slotIdx,
  });
  // W51c (Al): AUSRUESTENDER ist `pi` (wer die Karte aus Hand/Deck/Ablage ausspielt), NICHT der Kontrolleur der Zone: liegt die Karte bei einem fremden Helden (Orchester: „Heroes on the
  // board"), ist `inst.controller` der Gastgeber — ohne `_equipAnleger` galt dann dieser als Anlegender (Afflicted Pests/LOCUST des Orchester-Spielers feuerten auf die EIGENE Aktion,
  // die des Gegners nicht).
  await engine.runHooks('onCardEnterZone', { enteringCard: inst, toZone: 'support', toHeroIdx: heroIdx, _isEffectEquip: true, _equipAnleger: pi });   // W16e (F03-21): per Effekt angelegt
  engine.sync();
  return inst;
}

/**
 * Gemeinsamer Ausloeser der drei Instrumente. Gibt `{ pi, heroIdx,
 * heroOwner }` zurueck (Kontrolleur, vorher ausgeruesteter Held und
 * dessen Brettseite), wenn der Effekt feuern darf — sonst null.
 *
 * Styx 28.9.: „you" ist der KONTROLLEUR der Karte (`effektiveSeiten`),
 * bei einem uebernommenen Helden also der Uebernehmende, nicht die
 * Brettseite. Held und Zone bleiben auf der Brettseite.
 */
function instrumentDiscardTrigger(ctx, cardName, hoptKey) {
  const inst = ctx.card;
  const leaving = ctx.leavingCard || ctx.card;
  if (!inst || !leaving || leaving.id !== inst.id) return null;   // nur die EIGENE Instanz
  if (ctx.fromZone !== 'support') return null;
  if ((ctx.toZone && ctx.toZone !== 'discard') || inst._returnToHand) return null;   // Heldentod-Abbau traegt kein toZone → Discard; auf die Hand umgeleitet: nie in der Ablage
  if (inst.faceDown || inst._negiertAbgang) return null;   // `_negiertAbgang`: Crash Landing hat das Artifact negiert
  const engine = ctx._engine;
  if (require('./wildur-the-shining-coolness').wildurUmgelenkt(engine, engine.kartenBesitzerVon(inst), inst.name, inst.id)) return null;   // auf den Coolness Stack gelegt, nicht „sent to the discard pile"
  const heroIdx = ctx.fromHeroIdx ?? inst.heroIdx;
  // Unter Moana ist das Instrument eine Creature: es gilt der Kontrolleur der CREATURE, auch wenn ihr Held inzwischen jemand anderem gehört (Spielgestalter 23.12.2026).
  const alsCreature = !!inst.counters?._moanaCreature;
  const seiten = engine.effektiveSeiten(inst);
  const du = alsCreature ? engine.kontrolleurVon(inst) : (seiten.controller ?? inst.owner);
  // Orchester-Muster (Karte gehört A, liegt am Hero von B): der Auslöser gehört dem Spieler, dessen Hero ausgerüstet war (Q95).
  const heroOwner = engine.physicalSide(inst);
  const held = engine.gs.players[heroOwner]?.heroes?.[heroIdx];
  if (!alsCreature && engine.heroSideOf(heroOwner, held) !== du) return null;   // „equipped to a Hero YOU control"
  if (!engine.claimHOPT(hoptKey, du)) return null;              // „once per turn" je Kartenname
  return { pi: du, heroIdx, heroOwner };
}

module.exports = { isEquipArtifact, equipDestinations, equipArtifactToHero, kommenAlleUnter, plaetzeMitRest, instrumentDiscardTrigger };
