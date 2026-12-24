'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Secret Spell Book"
//  Artifact (Normal, Kosten 2)
//
//  „Take permanent control of all cards on the board that are originally owned by you. You may place any Creatures, Spells and Artifacts affected by this effect
//   into the Support Zones of any Heroes you control. If you activate this card while your opponent controls no cards originally owned by you, draw 1 card instead."
//
//  ── VORGABE 11.10. ──────────────────────────────────────────────────────
//  Kosten jetzt 2 (vorher 3), Datenänderung in `data/cards.json`, dazu der Ziehsatz. Wichtig: „Spell Book zählt JEDE Art Karte. Ist z. B. ein Equipment in einer
//  gegnerischen Support Zone, kann auch dieses von Spell Book geholt werden! Die Ziel-Heroes müssen eligible sein (Frozen Heroes können keine Equips erhalten, tote
//  Heroes weder Equips noch Attachments, und manche Karten haben besondere Restriktionen)."
//
//  ── WELCHE KARTEN? („originally owned by you" / „controls") ──────────────
//  „Betroffen" ist jede Karte auf dem Brett, die ursprünglich MIR gehört (`originalOwner ?? owner === pi`, das Feld, das jede Übernahme unverändert lässt — dieselbe
//  Messlatte wie Liberation, Memory Blast) und die jemand ANDERES kontrolliert (`controller ?? owner !== pi`; das gilt auch für eine nur vorübergehend gestohlene Karte,
//  `stolenBy`). Karten, die ich schon kontrolliere — auch eine eigene Kreatur auf der Gegenseite, die ich über einen geliehenen Helden beschworen habe —, sind nicht betroffen.
//  Erfasst werden alle Karten in Support Zones (Kreaturen aller Arten, Ausrüstung, Anhängsel/Spells, sonstige Artefakte), Areas und **HELDEN** (Korrektur 11.10.: „Heroes
//  sollten inbegriffen sein! Es gibt (Paraseed Control) Wege, Heroes permanent zu stehlen"). Ebenso Abilities und Surprises (verschenkte Karten, Spielgestalter 23.12.2026), s. u. Karten, deren
//  Kontrolle sich nicht ändern lässt (Cardinal Beasts, „Control of this Creature cannot change", Omni-Immunität), sind keine Betroffenen.
//  „Your opponent controls no cards …" = es gibt keine Betroffenen (Karten ODER Helden).
//
//  ── HELDEN ──────────────────────────────────────────────────────────────
//  Ein Held steht immer in der Spalte seines urspruenglichen Besitzers — „originally owned by you" = er steht in MEINER Spalte. Betroffen ist er, wenn ihn jemand anderes kontrolliert:
//  dauerhaft (`permaControlBy`, Paraseed Control), durch Charme-Marken (`charmedBy`, Charme 3, Golden Apple, Little Lyta, Styx) oder durch `controlledBy` (FTCD, Controlled Attack) — auch ein
//  KO-Held. Die Kontrolle geht dauerhaft zurück: `engine.actionReturnHeroControl` löscht ALLE Kontrollmarken samt Support-Zonen-Sperre; der Held ist danach ein gewöhnlicher eigener Held
//  (kein Umsetzen, keine Platzfrage). Helden werden ZUERST zurückgeholt, damit sie bei den Platzfragen der Karten schon als „Helden, die du kontrollierst" zählen. Ein Held, den ICH
//  kontrolliere (auch in der Gegnerspalte), ist nicht betroffen.
//
//  ── ÜBERNAHME UND PLATZ ─────────────────────────────────────────────────
//  Kontrollwechsel auf die EIGENE Seite ist immer Pflicht („take permanent control of all"); das Umsetzen ist optional („you may place"):
//    • Kreatur (Creature-Typ): Zielzonen = alle FREIEN Support Zones aller Helden, die ich kontrolliere (auch Insel-Zonen, auch KO-Helden — wie Liberation/Dark Gear).
//      Umsetzen über `actionTransferCreature` (Tor-Schutz, Kontrollwechsel, Flug, Hooks, Seitenwechsel auf die Brettseite des Helden, `controller` = ich).
//    • Ausrüstung (Artifact, in der Zone als Equip gezählt): nur eigene Helden, die `heroCanBeEquipped` (LEBEND und NICHT Frozen, kein gesperrter Charme-Held), mit freier
//      Basis-Zone und erfüllter Kartenbeschränkung `canEquipToHero` (Crusader's-Familie: nur Cecilia, …) — `istAusruestTraeger`, derselbe Weg wie beim Spielen aus der Hand.
//    • Anhängsel/Spell/sonstige Support-Karte: nur LEBENDE eigene Helden (Frozen ist erlaubt) mit freier Basis-Zone und erfüllter Kartenbeschränkung.
//      Ausrüstung und Anhängsel wandern über `actionTransferAttachment` (Leave-/Enter-Hooks, Bonus vom alten Träger weg, Wirkung auf den neuen).
//    • Ein Platz wird je Karte abgefragt (`zonePick`); Abbruch = die Karte BLEIBT liegen, wird aber kontrolliert (`markiereSeitenfremd`: sie steht weiter bei ihrem alten
//      Träger, handelt aber für mich — wie eine über einen geliehenen Helden beschworene Kreatur). Gibt es keinen tauglichen Platz, entfällt die Frage.
//    • Karten, die schon auf MEINER Seite liegen (vorübergehend gestohlen: `stolenBy`), bekommen die Kontrolle dauerhaft zurück, ohne Platzfrage.
//    • Areas: wandern in meine Area Zone, wenn dort Platz ist (`areaLimitFor`); sonst bleiben sie liegen.
//
//  ── ABILITIES UND SURPRISES (Spielgestalter 23.12.2026) ─────────────────
//  Sie können nicht „liegen bleiben, aber mir gehören" — sie gehören zu ihrem Hero. „In passende Zonen (bei mehreren möglichen Zonen kann man wählen), sonst Discard": eine Ability wird
//  an einen lebenden eigenen Hero angelegt, der sie aufnehmen kann (`canAttachAbilityToHero`), eine Surprise kommt verdeckt in eine freie eigene Surprise Zone (`freieSurpriseZonen`);
//  ohne passende Zone geht die Karte in meine Ablage. Der Gegner sieht weiterhin nicht, welche Surprise es ist.
//
//  ── ERSATZEFFEKT ────────────────────────────────────────────────────────
//  Gibt es beim Aktivieren keine betroffene Karte, zieht der Spieler 1 Karte (`actionDrawCards`) — statt der Übernahme.
//
//  ── Boris-Sperre ────────────────────────────────────────────────────────
//  „Your opponent cannot activate effects that would take control of any targets you control": mit betroffenen Karten sperrt ein wirksamer Boris des Gegners die Karte
//  (`canActivate`, `resolve`). Ohne betroffene Karten bleibt sie spielbar (Ersatzeffekt: Ziehen) — darum NICHT die Skript-Flagge `takesControlOfTargets`, die die Karte
//  in `validateActionPlay` immer sperren würde, sondern dieselbe Prüfung (`isBorisBlocked`) mit einem Flaggen-Objekt, nur bei Bedarf.
//
//  ── Bild und Klang ──────────────────────────────────────────────────────
//  `play_zone_animation` `spellbook_pages` (Pixelart, ANIM_REGISTRY, Brett-Animation): von jeder betroffenen Karte flattern Buchseiten (weisse Blätter mit Zeilen, violett-goldene
//  Funken) zum Wirker; ohne Betroffene blättert sich über dem Deck ein Buch auf (Ziehen). Klänge in ZONE_ANIM_SFX; Log `secret_spell_book`.
// ═══════════════════════════════════════════

const { hasCardType, HOOKS } = require('./_hooks');
const { loadCardEffect } = require('./_loader');
const { flugVerdeckt } = require('./_secret-room-shared');
const { istAusruestTraeger, freieBasisZonen } = require('./_equip-shared');
const { ziehenGesperrt } = require('./_pfad-shared');

const CARD_NAME = 'Secret Spell Book';
const SEITEN_MS = 1100;          // Länge der Animation (deckt sich mit `spellbook_pages` im Client)
const UMZUG_MS = 420;            // Flug einer zurückgeholten Ability/Surprise in ihre neue Zone
const FLUG_MS = 560;             // bis die ersten Seiten angekommen sind (+ 100 ms Einbau-Versatz des Clients)

/** Sperrt ein wirksamer Boris des Gegners die Übernahme? („cannot activate effects that would take control of any targets you control") */
function borisSperrt(engine, pi) {
  return engine.isBorisBlocked({ takesControlOfTargets: true }, pi);
}

/** Art der Karte für die Platzregeln. */
function artVon(engine, inst) {
  if (inst.zone === 'area') return 'area';
  if (inst.zone === 'surprise' || engine.istBakhmSlotSurprise(inst)) return 'surprise';
  if (inst.zone === 'ability' || engine.istAbilityImSupport(inst)) return 'ability';
  const cd = engine.getEffectiveCardData(inst) || engine._getCardDB()[inst.name];
  if (cd && hasCardType(cd, 'Creature')) return 'creature';
  if (engine.isEquipInZone(inst.name, inst) && cd && hasCardType(cd, 'Artifact')) return 'equip';
  return 'attach';
}

/** Ist `inst` von der Übernahme betroffen? */
function istBetroffen(engine, pi, inst) {
  if (!inst || !['support', 'area', 'ability', 'surprise'].includes(inst.zone)) return false;
  const art = artVon(engine, inst);
  if (art === 'ability' || art === 'surprise') {
    if (engine.kartenBesitzerVon(inst) !== pi || inst.counters?.immovable || inst.counters?.zweiLeihe || inst._sparrowTrank) return false;
    const seite = engine.physicalSide(inst);
    const fuehrer = art === 'surprise' && inst.zone === 'support' ? engine.kontrolleurVon(inst) : engine.heroSideOf(seite, engine.gs.players[seite]?.heroes?.[inst.heroIdx]);
    return fuehrer !== pi && !(art === 'ability' && engine.abilityZoneGeschuetzt(inst));   // Abilities eines nur vorübergehend gesteuerten Heroes sind unberührbar
  }
  if (inst.faceDown) return false;   // verdeckt: keine Identität
  if ((inst.originalOwner ?? inst.owner) !== pi) return false;
  if ((inst.controller ?? inst.owner) === pi) return false;
  if (engine.isOmniImmune(inst, pi) || engine.controlIsLocked(inst)) return false;
  return true;
}

/** Helden in MEINER Spalte, die jemand anderes kontrolliert (dauerhaft, Charme-Marken oder `controlledBy`) — auch KO-Helden. */
function betroffeneHelden(engine, pi) {
  const out = [];
  const heroes = engine.gs.players[pi]?.heroes || [];
  for (let hi = 0; hi < heroes.length; hi++) {
    const hero = heroes[hi];
    if (!hero?.name) continue;
    const fremd = engine.heroSideOf(pi, hero) !== pi || (hero.controlledBy != null && hero.controlledBy !== pi);
    if (fremd) out.push({ heroIdx: hi, hero });
  }
  return out;
}

/** Alle betroffenen Karten, in fester Reihenfolge (Brettseite, Held, Zone). */
function betroffene(engine, pi) {
  const out = (engine.cardInstances || []).filter(i => istBetroffen(engine, pi, i));
  out.sort((a, b) => (engine.physicalSide(a) - engine.physicalSide(b)) || (a.heroIdx - b.heroIdx) || (a.zoneSlot - b.zoneSlot));
  return out;
}

/** Freie Zonen für Kreaturen: alle Helden, die `pi` kontrolliert (inkl. geliehener, KO-Helden, Insel-Zonen). */
function zonenFuerKreatur(engine, pi, inst) {
  const gs = engine.gs;
  const out = [];
  for (const { physOwner, heroIdx, hero } of engine.heroesControlledBy(pi)) {
    const slots = gs.players[physOwner]?.supportZones?.[heroIdx] || [];
    const anzahl = Math.max(3, slots.length);
    if (engine.isSupportZoneLocked(physOwner, heroIdx, { cardName: inst.name, via: 'move' })) continue;
    for (let si = 0; si < anzahl; si++) {
      if (engine.supportSlotBelegt(physOwner, heroIdx, si)) continue;
      out.push({ owner: physOwner, heroIdx, slotIdx: si, label: `${hero.hp <= 0 ? hero.name + ' (KO)' : hero.name} — ${si >= 3 ? 'Island ' + (si - 2) : 'Slot ' + (si + 1)}` });
    }
  }
  // ★ W63a (Al, 22.10.2026: Alices Effekt gilt fuer ALLE Platzierungs-Effekte; „erst die geteilte Zone, DANN die erste leere"): mit Alice-Teilung des Spielers
  // zaehlt auch die Zone einer GLEICHNAMIGEN Creature als „free" fuer die uebernommene Kreatur — geteilte zuerst.
  return require('./_alice-shared').mitGeteilten(engine, pi, inst.name, out, { nachKontrolle: true, livingHeroesOnly: false, nurBasis: true },
    z => !engine.isSupportZoneLocked(z.owner, z.heroIdx, { cardName: inst.name, via: 'move' }));
}

/** Freie Basis-Zonen für Ausrüstung bzw. Anhängsel: nur eigene Helden der eigenen Seite, mit den Regeln der Kartenart. */
function zonenFuerAnhang(engine, pi, inst, art) {
  const gs = engine.gs;
  const ps = gs.players[pi];
  const out = [];
  for (let hi = 0; hi < (ps?.heroes || []).length; hi++) {
    const hero = ps.heroes[hi];
    if (!hero?.name || hero.hp <= 0) continue;                                  // tote Helden: weder Equips noch Attachments
    if (engine.heroSideOf(pi, hero) !== pi) continue;                           // abgegebene Helden zählen nicht
    if (art === 'equip') {
      if (!istAusruestTraeger(engine, pi, hi, inst.name, pi, engine.ausruestOpts(inst).kartenBesitzer ?? pi)) continue;             // lebend, nicht Frozen, Basis-Zone frei, Kartenbeschränkung (W14b Q153: Besitzer der liegenden Karte)
    } else if (!engine.canEquipCardToHero(inst.name, pi, hi, engine.ausruestOpts(inst))) continue;         // Kartenbeschränkung gilt auch für Anhängsel
    if (engine.isSupportZoneLocked(pi, hi, { cardName: inst.name, via: 'move' })) continue;
    // Darion: eine Ausrüstung kommt bei einem Helden mit Equip-Stapel NUR in den Stapel (Pflicht-Platz).
    for (const si of freieBasisZonen(ps, hi, engine, pi, art === 'equip' ? inst.name : null, inst)) {
      out.push({ owner: pi, heroIdx: hi, slotIdx: si, label: `${hero.name} — Slot ${si + 1}` });
    }
  }
  return out;
}

function zonenFuer(engine, pi, inst, art) {
  return art === 'creature' ? zonenFuerKreatur(engine, pi, inst) : zonenFuerAnhang(engine, pi, inst, art);
}

/** Kontrolle OHNE Umsetzen: die Karte bleibt liegen, handelt aber für `pi`. */
function kontrolleInPlace(engine, pi, inst) {
  if (inst.stolenBy != null) { delete inst.stolenBy; delete inst.stolenFromOwner; }       // vorübergehender Diebstahl wird dauerhaft
  if (inst.counters) delete inst.counters.crossSideControlled;
  if (inst.owner === pi) { inst.controller = pi; return; }                                // liegt schon bei mir
  engine.markiereSeitenfremd(inst, pi);
}

/** Ein Platz je Karte wählen; `null` = liegen lassen. */
async function waehlePlatz(engine, pi, inst, zonen) {
  if (zonen.length === 0) return null;
  const res = await engine.promptGeneric(pi, {
    type: 'zonePick', zones: zonen, title: CARD_NAME, heroShortcut: false,
    description: `Place ${inst.name} into a free Support Zone of a Hero you control — or leave it where it is (you keep control).`,
    previewCardName: inst.name, cancellable: true,
  });
  if (!res || res.cancelled || typeof res.heroIdx !== 'number') return null;
  return zonen.find(z => z.heroIdx === res.heroIdx && z.slotIdx === res.slotIdx && (res.owner == null || z.owner === res.owner)) || null;
}

/** Die Karte aus ihrer Zone nehmen (Leave-Hooks wie beim Umlegen), der Aufrufer legt sie neu an. */
async function entnehmen(engine, pi, inst, toZone) {
  await engine.runHooks(HOOKS.ON_CARD_LEAVE_ZONE, {
    card: inst, leavingCard: inst, fromZone: inst.zone, fromHeroIdx: inst.heroIdx, fromZoneSlot: inst.zoneSlot ?? -1, fromOwner: engine.physicalSide(inst), toZone,
    source: CARD_NAME, sourceOwner: pi,
  });
  engine._removeCardFromState(inst);
  engine._untrackCard(inst.id);
}

/** Eine Ability zurückholen: an einen eigenen Hero, der sie aufnehmen kann (Wahl), sonst Ablage. */
async function holeAbility(engine, pi, inst, ergebnis) {
  const name = inst.name;
  // Leafagami Snake („don't remove them"): die Ability bleibt, wo sie ist.
  if (await engine.abilityEntfernungVerhindert(inst, 'deleted', { source: CARD_NAME, sourceName: CARD_NAME, sourceOwner: pi })) return;
  const helden = engine.heroesControlledBy(pi).filter(({ physOwner, heroIdx, hero }) => hero?.name && hero.hp > 0
    && engine.canAttachAbilityToHero(pi, name, heroIdx, { heroOwner: physOwner, byEffect: true, allowRestricted: true }));
  let ziel = helden[0] || null;
  if (helden.length > 1) {
    const ziele = helden.map(h => ({ id: `hero-${h.physOwner}-${h.heroIdx}`, type: 'hero', owner: h.physOwner, heroIdx: h.heroIdx, cardName: h.hero.name }));
    const wahl = await engine.promptEffectTarget(pi, ziele, {
      title: CARD_NAME, source: CARD_NAME, description: `Choose the Hero to attach your ${name} to.`, showCardLeft: name,
      confirmLabel: '📖 Attach!', cancellable: false, minRequired: 1, maxTotal: 1,
    });
    ziel = helden[Math.max(0, ziele.findIndex(z => z.id === wahl?.[0]))];
  }
  if (!istBetroffen(engine, pi, inst)) return;
  const ort = ziel ? await engine.abilityOrtWaehlen(pi, ziel.physOwner, ziel.heroIdx, name) : null;
  ergebnis.uebernommen.push(name);
  if (!ort || await engine.abilityAnlegenDurchResistanceBlockiert(pi, ziel.physOwner, ziel.heroIdx, CARD_NAME)) {
    await engine.sendBoardCardToDiscard(inst, { source: { name: CARD_NAME, owner: pi, controller: pi }, sourceName: CARD_NAME, sourceOwner: pi });
    return;
  }
  const seite = engine.physicalSide(inst);
  engine._broadcastEvent('play_pile_transfer', {
    owner: pi, fromOwner: seite, toOwner: ziel.physOwner, cardName: name, from: inst.zone, fromHeroIdx: inst.heroIdx, fromSlotIdx: inst.zoneSlot,
    to: ort.art, toHeroIdx: ziel.heroIdx, toSlotIdx: ort.slot, sfx: 'draw',
  });
  await entnehmen(engine, pi, inst, ort.art);
  engine.sync();
  await engine._delay(UMZUG_MS);
  const neu = engine.abilityOrtBelegen(ziel.physOwner, ziel.heroIdx, name, ort);
  neu.originalOwner = pi;
  await engine.abilityOrtHooks(neu, ort, { _skipReactionCheck: true });
  loadCardEffect(name)?.nachSpielerwechsel?.(engine, neu);   // Friendship: was sie dem neuen Besitzer in diesem Zug gewährt
  engine.log('ability_attached', { player: engine.gs.players[pi]?.username, card: name, hero: ziel.hero.name });
  ergebnis.umgesetzt.push(name);
  engine.sync();
}

/** Eine Surprise zurückholen: verdeckt in eine freie eigene Surprise Zone (Wahl), sonst Ablage. Der Gegner erfährt ihren Namen nur in der Ablage. */
async function holeSurprise(engine, pi, inst, ergebnis) {
  const name = inst.name;
  const zonen = engine.surprisesLockedFor(pi) ? [] : engine.freieSurpriseZonen(pi);
  const ziel = await engine.promptSurpriseZone(pi, name, zonen, { title: CARD_NAME, description: `Choose the Surprise Zone for your ${name}.` });
  if (!istBetroffen(engine, pi, inst)) return;
  if (!ziel) {
    ergebnis.uebernommen.push(name);
    await engine.surpriseInAblage(inst, { name: CARD_NAME, owner: pi, controller: pi }, { sourceName: CARD_NAME, sourceOwner: pi });
    return;
  }
  ergebnis.uebernommen.push(inst.faceDown === false ? name : 'a Surprise');
  flugVerdeckt(engine, pi, {
    owner: pi, fromOwner: engine.physicalSide(inst), toOwner: ziel.seite, cardName: name, from: inst.zone, fromHeroIdx: inst.heroIdx, fromSlotIdx: inst.zoneSlot,
    to: 'surprise', toHeroIdx: ziel.heroIdx, toSlotIdx: 0, sfx: 'draw',
  });
  await entnehmen(engine, pi, inst, 'surprise');
  engine.sync();
  await engine._delay(UMZUG_MS);
  engine.zoneEinsetzen(ziel.seite, ziel.heroIdx, null, name, { art: 'surprise', ersetzen: true });
  const neu = engine._trackCard(name, ziel.seite, 'surprise', ziel.heroIdx, 0);
  neu.faceDown = true;
  neu.originalOwner = pi;
  engine.sync();
  await engine.runHooks('onCardEnterZone', { enteringCard: neu, toZone: 'surprise', toHeroIdx: ziel.heroIdx, _skipReactionCheck: true });
}

/** Eine betroffene Karte übernehmen (und ggf. umsetzen). */
async function uebernimm(engine, pi, inst, ergebnis) {
  const name = inst.name;
  if (!istBetroffen(engine, pi, inst)) return;                                  // während der Abfragen kann sich das Brett geändert haben
  const kartenArt = artVon(engine, inst);
  if (kartenArt === 'ability') return holeAbility(engine, pi, inst, ergebnis);
  if (kartenArt === 'surprise') return holeSurprise(engine, pi, inst, ergebnis);
  if (inst.zone === 'area') {
    if (engine.spielerIstVonAreasAusgenommen(pi)) return;   // W82 (Shipwrecked): keine Area auf mein Brett bringen
    if (!engine.gs.areaZones) engine.gs.areaZones = [];
    if (!engine.gs.areaZones[pi]) engine.gs.areaZones[pi] = [];
    // Als Fix (Al 27.10.): auch keine Dublette — „up to 3 DIFFERENT Areas" (Spatial Crevice): liegt dieselbe Area schon in meiner Zone, bleibt die fremde liegen (`canPlaceAnotherArea` = Platz UND keine Dublette).
    if (engine.canPlaceAnotherArea(pi, name)) {
      const von = inst.owner;
      engine.zoneEntnehmen(von, null, null, name, { art: 'area' });
      inst.owner = pi; inst.controller = pi;
      engine.zoneEinsetzen(pi, null, null, name, { art: 'area' });
      engine.log('area_taken', { player: engine.gs.players[pi]?.username, area: name, from: engine.gs.players[von]?.username, by: CARD_NAME });
      ergebnis.uebernommen.push(name);
      engine.sync();
    }
    return;
  }
  // Defending the Gate / Cool Birthday Girl Monia: eine geschützte Karte bleibt ganz unberührt — auch kein Kontrollwechsel am Platz.
  if (await engine.supportKarteGeschuetzt(inst, CARD_NAME, pi)) return;
  const art = artVon(engine, inst);
  // W53a: Nicht-Kreatur-Tokens (W52a) und Tempelunas angehängte Fee werden nie umgesetzt (`actionTransferAttachment` lehnt sie ab) — die Platzfrage entfällt, die Kontrolle wechselt trotzdem.
  const festgesetzt = art !== 'creature' && (engine.isTokenCard(inst) || !!inst.counters?._keinEquip);
  const auswahl = (inst.owner === pi || festgesetzt) ? null : await waehlePlatz(engine, pi, inst, zonenFuer(engine, pi, inst, art));
  if (!istBetroffen(engine, pi, inst)) return;
  if (auswahl) {
    let ok = false;
    // frisch prüfen: zwischen Abfrage und Umzug kann der Platz weg sein
    if (art === 'creature') {
      if (!engine.supportSlotBelegt(auswahl.owner, auswahl.heroIdx, auswahl.slotIdx)
          || (auswahl.shared && require('./_alice-shared').canShareInto(engine, pi, auswahl.heroIdx, auswahl.slotIdx, name, auswahl.owner))) {   // W63a: belegt nur ok, wenn geteilt (Alice)
        const r = await engine.actionTransferCreature(inst, auswahl.owner, auswahl.heroIdx, auswahl.slotIdx, { sourceName: CARD_NAME, sourceOwner: pi, controller: pi });
        ok = !!r?.success;
      }
    } else if (!engine.supportSlotBelegt(auswahl.owner, auswahl.heroIdx, auswahl.slotIdx)
        || (art === 'equip' && engine.equipPflichtPlatz(auswahl.owner, auswahl.heroIdx, name) === auswahl.slotIdx)) {   // Darion: der Equip-Stapel ist „belegt" und nimmt trotzdem auf
      const r = await engine.actionTransferAttachment(inst, auswahl.owner, auswahl.heroIdx, auswahl.slotIdx, { sourceName: CARD_NAME, anleger: pi });
      ok = !!r?.success;
    }
    if (ok) { ergebnis.uebernommen.push(name); ergebnis.umgesetzt.push(name); return; }
  }
  const vorher = inst.controller ?? inst.owner;
  kontrolleInPlace(engine, pi, inst);
  if (art === 'creature') await engine.meldeKontrolle(inst, pi, vorher, CARD_NAME);
  engine.log('control_in_place', { player: engine.gs.players[pi]?.username, card: name, by: CARD_NAME });
  ergebnis.uebernommen.push(name);
}

module.exports = {
  isTargetingArtifact: false,
  // BEWUSST `false`: der Lader erkennt die Karte wegen des Ziehsatzes als „nur Hand-Zuwachs" und sperrte sie unter einer Hand-Sperre ganz. Die Übernahme ist aber der
  // Haupteffekt und geht auch dann; nur der Ersatzeffekt „draw 1" fizzelt still an der Hand-Sperre (`actionDrawCards`). Eine eigene Angabe schlägt die Erkennung.
  blockedByHandLock: false,
  // BEWUSST ohne `takesControlOfTargets: true`: die Flagge sperrt die Karte in `validateActionPlay` IMMER, wenn der Gegner einen wirksamen Boris hat — hier soll nur die
  // ÜBERNAHME gesperrt sein, der Ersatzeffekt „draw 1 card" ist keine Übernahme (siehe `boris()`).

  /** Ohne Betroffene ist „draw 1 card" die einzige Wirkung: unter Hand-/Ziehsperre nicht spielbar. Mit Betroffenen macht nur eine Boris-Sperre die Übernahme unmöglich. */
  canActivate(gs, pi, engine) {
    if (!engine) return true;
    if (betroffene(engine, pi).length === 0 && betroffeneHelden(engine, pi).length === 0) return !ziehenGesperrt(engine, pi, 1);
    return !borisSperrt(engine, pi);
  },

  async resolve(engine, pi) {
    const gs = engine.gs;
    const ps = gs.players[pi];
    if (!ps) return { cancelled: true };
    const ziele = betroffene(engine, pi);
    const helden = betroffeneHelden(engine, pi);
    if ((ziele.length > 0 || helden.length > 0) && borisSperrt(engine, pi)) return { cancelled: true };

    // Ursprung der Animation: der erste lebende eigene Held (Artefakte haben keinen Nutzer).
    const heroIdx = (ps.heroes || []).findIndex(h => h?.name && h.hp > 0);

    // ── Ersatzeffekt: keine betroffene Karte → 1 Karte ziehen ──
    if (ziele.length === 0 && helden.length === 0) {
      engine._broadcastEvent('play_zone_animation', {
        type: 'spellbook_pages', zoneType: 'board', owner: pi, heroIdx: -1, zoneSlot: -1, duration: SEITEN_MS,
        targets: [{ owner: pi, deck: true }], originOwner: pi, originDeck: true,
      });
      await engine._delay(FLUG_MS);
      await engine.actionDrawCards(pi, 1, { source: CARD_NAME });
      engine.log('secret_spell_book', { player: ps.username, taken: [], heroes: [], placed: [], drew: 1 });
      engine.sync();
      return { ok: true };
    }

    // ── Übernahme: Seiten flattern von jeder betroffenen Karte zum Wirker ──
    engine._broadcastEvent('play_zone_animation', {
      type: 'spellbook_pages', zoneType: 'board', owner: pi, heroIdx: -1, zoneSlot: -1, duration: SEITEN_MS,
      targets: [
        ...helden.map(h => ({ owner: pi, heroIdx: h.heroIdx, zoneSlot: -1, cardName: h.hero.name })),
        ...ziele.map(i => (i.zone === 'area'
          ? { owner: i.owner, heroIdx: -1, zoneType: 'area', cardName: i.name }
          : i.zone === 'surprise' ? { owner: engine.physicalSide(i), heroIdx: i.heroIdx, zoneType: 'surprise', cardName: '?' }
            : { owner: engine.physicalSide(i), heroIdx: i.heroIdx, zoneSlot: i.zone === 'ability' ? -1 : i.zoneSlot, cardName: i.faceDown ? '?' : i.name })),
      ],
      ...(heroIdx >= 0 ? { originOwner: pi, originHeroIdx: heroIdx, originZoneSlot: -1 } : { originOwner: pi, originDeck: true }),
    });
    await engine._delay(FLUG_MS);

    const ergebnis = { uebernommen: [], umgesetzt: [], helden: [] };
    // Helden zuerst: wer wieder mir gehört, zählt bei den Platzfragen der Karten als „Held, den ich kontrolliere".
    for (const h of helden) {
      if (await engine.actionReturnHeroControl(pi, h.heroIdx, { sourceName: CARD_NAME })) ergebnis.helden.push(h.hero.name);
    }
    engine.beginDestroyScope(ziele.length + helden.length);   // betrifft das Buch mehrere Karten: kein Enhanced Guard Dog
    try { for (const inst of ziele) await uebernimm(engine, pi, inst, ergebnis); } finally { engine.endDestroyScope(); }
    engine.log('secret_spell_book', { player: ps.username, taken: ergebnis.uebernommen, heroes: ergebnis.helden, placed: ergebnis.umgesetzt, drew: 0 });
    engine.sync();
    return { ok: true };
  },

  /** CPU: setzt jede Karte in die erste angebotene Zone (Kreaturen/Ausrüstung gehören aufs eigene Feld). */
  cpuResponse(engine, kind, promptData) {
    if (kind === 'effectTarget' && promptData?.config?.title === CARD_NAME) return promptData.validTargets?.[0] ? [promptData.validTargets[0].id] : undefined;
    if (kind !== 'generic' || promptData?.title !== CARD_NAME || promptData.type !== 'zonePick') return undefined;
    const z = (promptData.zones || [])[0];
    return z ? { owner: z.owner, heroIdx: z.heroIdx, slotIdx: z.slotIdx } : undefined;
  },
};
