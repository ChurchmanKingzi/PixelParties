'use strict';
// ═══════════════════════════════════════════════════════════════════
//  GEBORGTE ABILITIES — „Zwei, the Lucky Thief"
//
//  „You may once per turn choose an Ability from a Hero your opponent controls. Place it on top of an Ability of one of your Heroes. It is treated as a
//   copy of that Ability. This counts as attaching an Ability to that Hero. At the end of your opponent's next turn, return the Ability to your opponent's
//   Hero. If the opponent's Hero is defeated or its Ability is already at level 3, delete it instead."
//
//  ── Modell ─────────────────────────────────────────────────────────
//  • Die geraubte Karte liegt NICHT in einem Stapel, sondern nur als DATENSATZ in `gs._zweiLeihen` (überlebt Snapshot/Restore, hängt an keiner Karteninstanz:
//    Zwei kann im selben Zug fallen, die Rückgabe läuft trotzdem). Aus dem Stapel des Gegners wird die OBERSTE Kopie still herausgenommen (Leave-Hooks laufen:
//    Fighting nimmt seinen ATK-Bonus zurück …).
//  • Auf der eigenen Seite liegt als TRÄGER eine Instanz „Performance" (`counters.zweiLeihe` = der Datensatz): Performance IST „eine Kopie der Ability darunter" —
//    Stufe +1, Joker für Zauberschulen, kopiert onPlay/onCardLeaveZone der Basis (Fighting-ATK …), darf auf JEDE Ability < Level 3 (auch Divinity) und zeigt
//    im Client das Bild der Ability darunter. Der Anlegeschaden von Performance entfällt (`performance.js` liest die Marke).
//  • „Counts as attaching": Anlege-Hooks laufen NORMAL (Creativity zieht, Kit, Orphy, Luck …), aber das Anlegen der Karte pro Held und Zug wird nicht verbraucht
//    (Anlegen per Effekt, `skipAbilityGivenCheck`-Art) — Resistance fängt es ab.
//  • Fällig am ENDE des nächsten TATSÄCHLICH gespielten Zuges des Gegners (`gs.turn > armedOnTurn`, ein übersprungener Zug hat kein Ende). Ablauf: Träger
//    still entfernen; lebt der Held des Gegners und nimmt sein Stapel die Ability noch auf (`abilityZielOrt`: Stufe < 3 …) → zurück an ihren Platz (KEIN Anlegen:
//    `_verwahrungRueckkehr`), sonst in den Geloescht-Stapel ihres Besitzers.
//  • Verlässt der Träger das Brett früher (zerstört, abgeworfen …), geht die ECHTE Karte an ihren Besitzer (Ablage/Gelöscht/Hand/Deck dessen, dem sie gehört);
//    `actionMoveCard` ruft dafür `traegerAbgang` (Engine-Haken). Karten, die eine Ability von Hand vom Brett nehmen (Fire Bomb, Weird Doll, Jenny, Tengu Windstorm …), fragen
//    `engine.sparrowTrankInstanz` / `sparrowKopieLoeschen(inst, { ziel })` — die liefern auch Träger und landen in `vomBrett`; Massenlöschungen fragen `engine.echteKarte(inst)`.
// ═══════════════════════════════════════════════════════════════════
const { ZONES, HOOKS } = require('./_hooks');

const KEY = '_zweiLeihen';
const CARD_NAME = 'Zwei, the Lucky Thief';
const TRAEGER = 'Performance';

function liste(gs) {
  if (!gs) return [];
  if (!Array.isArray(gs[KEY])) gs[KEY] = [];
  return gs[KEY];
}

/** Ist diese Instanz ein Zwei-Träger? */
function istTraeger(inst) {
  return !!inst?.counters?.zweiLeihe;
}

/** Eine Karte, die nur als Ability GILT (Cloak of Edge in ihrer Support Zone): kein Stapel, genau diese Instanz. */
function nurGeltend(engine, ziel) {
  return !!ziel?.cardInstance && !ziel.istEchteAbility && engine.countsAsAbilityInZone(ziel.cardInstance.name, ziel.cardInstance);
}

/** Rückgabeplatz einer nur als Ability geltenden Karte: ihre alte Support Zone, sonst eine andere freie Grundzone — `null`, wenn der Hero sie nicht mehr tragen kann. */
function geltendOrt(engine, seite, heroIdx, name, wunsch) {
  const skript = require('./_loader').loadCardEffect(name);
  if (skript?.canEquipToHero?.(engine.gs, seite, heroIdx, engine) === false) return null;
  if (engine.isSupportZoneLocked(seite, heroIdx, { cardName: name, via: 'equip' })) return null;
  const pflicht = engine.equipPflichtPlatz(seite, heroIdx, name);
  if (pflicht >= 0) return { art: 'support', slot: pflicht };
  const slot = [wunsch, ...Array(require('./_hooks').grundZonen(engine.gs.players[seite], heroIdx)).keys()].find(z => z >= 0 && z < require('./_hooks').grundZonen(engine.gs.players[seite], heroIdx) && !engine.supportSlotBelegt(seite, heroIdx, z));
  return slot == null ? null : { art: 'support', slot };
}

/** Die oberste Kopie des Stapels dieses Ziels (`getAbilityTargets`-Eintrag) als Instanz. */
function obersteKopie(engine, ziel) {
  const ps = engine.gs.players[ziel.owner];
  if (!ps) return null;
  if (nurGeltend(engine, ziel)) return ziel.cardInstance;
  const art = ziel.zoneKind === 'support' ? 'support' : 'ability';
  const zonen = art === 'support' ? ps.supportZones : ps.abilityZones;
  const slot = zonen?.[ziel.heroIdx]?.[ziel.slotIdx] || [];
  const oben = slot[slot.length - 1];
  if (!oben) return null;
  const zone = art === 'support' ? ZONES.SUPPORT : ZONES.ABILITY;
  const kopien = engine.cardInstances.filter(c => c.zone === zone && c.owner === ziel.owner && c.heroIdx === ziel.heroIdx
    && c.zoneSlot === ziel.slotIdx && c.name === oben && !c.faceDown);
  return kopien[kopien.length - 1] || null;
}

/** Darf diese Ability-Kopie des Gegners geraubt werden (Zwischenprüfung ohne Nebenwirkung)? */
function raubbar(engine, ziel) {
  if (!ziel || (ziel.type !== 'ability' && !ziel.istEchteAbility && !nurGeltend(engine, ziel))) return false;
  const hero = engine.gs.players[ziel.owner]?.heroes?.[ziel.heroIdx];
  if (!hero?.name || hero.hp <= 0) return false;
  const inst = obersteKopie(engine, ziel);
  if (!inst || istTraeger(inst)) return false;            // eine selbst geborgte Kopie bleibt, wo sie ist
  if (inst.counters?.immovable) return false;
  if (engine.abilityZoneGeschuetzt(inst)) return false;   // Love-Shot-Errata: Abilities eines temporär gesteuerten Helden sind unberührbar
  return true;
}

/** Stapel an Helden, die `pi` KONTROLLIERT, auf die ein Träger passt (Held lebt, Stapel 1–2 hoch, Zone nimmt „Performance"; Abilities zeitweise geliehener Helden sind unberührbar). */
function eigeneStapel(engine, pi) {
  const out = [];
  for (const t of engine.getControlledAbilityTargets(pi)) {
    if (t.type !== 'ability' && !t.istEchteAbility) continue;
    const hero = engine.gs.players[t.owner]?.heroes?.[t.heroIdx];
    if (!hero?.name || hero.hp <= 0) continue;
    if (t.level >= 3) continue;   // stufe-ok: Ability-Stapelstufe
    if (engine.abilityZoneGeschuetzt(obersteKopie(engine, t))) continue;
    const ort = engine.abilityZielOrt(t.owner, t.heroIdx, TRAEGER, t.zoneKind === 'support' ? { wunschSupport: t.slotIdx, wunschArt: 'support' } : { wunschZone: t.slotIdx });
    if (!ort || ort.art !== (t.zoneKind === 'support' ? 'support' : 'ability') || ort.slot !== t.slotIdx) continue;
    out.push(t);
  }
  return out;
}

/** Instanz und Datensatz → still aus dem Zustand nehmen (Leave-Hooks laufen wie bei `actionMoveCard`). */
async function still_entfernen(engine, inst, { toZone = 'limbo', source = CARD_NAME, sourceOwner } = {}) {
  const fromZone = inst.zone, fromHeroIdx = inst.heroIdx;
  await engine.runHooks(HOOKS.ON_CARD_LEAVE_ZONE, {
    card: inst, leavingCard: inst,
    fromZone, fromHeroIdx, fromZoneSlot: inst.zoneSlot ?? -1,
    fromOwner: fromZone === ZONES.SUPPORT ? engine.physicalSide(inst) : inst.owner,
    toZone, source, ...(typeof sourceOwner === 'number' ? { sourceOwner } : {}),
  });
  engine._removeCardFromState(inst);
  engine._untrackCard(inst.id);
}

/**
 * DAS AUSLEIHEN. `quelle` = Ziel des Gegners (`getAbilityTargets`), `ziel` = eigener Stapel (`eigeneStapel`).
 * @returns {Promise<boolean|'blockiert'>} true = ausgeliehen, 'blockiert' = Resistance, false = nichts geschehen
 */
async function ausleihen(engine, pi, quelle, ziel) {
  const gs = engine.gs;
  const opp = quelle.owner;
  const inst = obersteKopie(engine, quelle);
  if (!inst || istTraeger(inst) || !raubbar(engine, quelle)) return false;
  const hero = gs.players[ziel.owner]?.heroes?.[ziel.heroIdx];
  if (!hero?.name || hero.hp <= 0) return false;
  const art = ziel.zoneKind === 'support' ? 'support' : 'ability';
  const ort = engine.abilityZielOrt(ziel.owner, ziel.heroIdx, TRAEGER, art === 'support' ? { wunschSupport: ziel.slotIdx, wunschArt: 'support' } : { wunschZone: ziel.slotIdx });
  if (!ort || ort.art !== art || ort.slot !== ziel.slotIdx) return false;
  // „This counts as attaching an Ability to that Hero": Resistance fängt ein Anlegen per Effekt ab.
  if (await engine.abilityAnlegenDurchResistanceBlockiert(pi, ziel.owner, ziel.heroIdx, CARD_NAME)) return 'blockiert';
  // Leafagami Snake: „When Abilities would be removed from Heroes you control, don't remove them" — der Raub prallt ab.
  if (await engine.abilityEntfernungVerhindert(inst, ZONES.DELETED, { source: CARD_NAME, sourceOwner: pi })) return false;
  if (inst.zone !== (quelle.zoneKind === 'support' ? ZONES.SUPPORT : ZONES.ABILITY)) return false;

  const name = inst.name;
  const zoneKind = quelle.zoneKind === 'support' ? 'support' : 'ability';
  const quellZonen = zoneKind === 'support' ? gs.players[opp].supportZones : gs.players[opp].abilityZones;
  const basis = ((quellZonen?.[quelle.heroIdx] || [])[quelle.slotIdx] || [])[0] || name;
  const stapelBesitzer = inst.originalOwner ?? inst.owner;
  const heroName = gs.players[opp]?.heroes?.[quelle.heroIdx]?.name || null;

  // Flug der Karte (Pixelart-Animation am Ziel, `von` = Quelle) VOR der Bewegung: der Client braucht beide Zonen noch.
  engine._broadcastEvent('play_zone_animation', {
    type: 'zwei_klau', owner: ziel.owner, heroIdx: ziel.heroIdx, zoneSlot: ziel.slotIdx,
    ...(art === 'ability' ? { zoneType: 'ability' } : {}),
    von: { owner: opp, heroIdx: quelle.heroIdx, zoneSlot: quelle.slotIdx, ...(zoneKind === 'ability' ? { zoneType: 'ability' } : {}) },
    karte: name, besitzer: stapelBesitzer, duration: 1100,
  });
  await engine._delay(380);

  await still_entfernen(engine, inst, { sourceOwner: pi });
  engine.sync();
  await engine._delay(180);

  // Träger anlegen + Datensatz.
  const eintrag = {
    id: `${gs.turn}:${Date.now().toString(36)}:${Math.random().toString(36).slice(2, 7)}`,
    name, basis, stapelBesitzer, seite: opp, heroIdx: quelle.heroIdx, zoneKind, slotIdx: quelle.slotIdx, heroName,
    zugspieler: engine.opponentOf(pi), armedOnTurn: gs.turn, traegerId: null, nehmer: pi,
    ...(nurGeltend(engine, quelle) ? { gilt: true } : {}),
    ...(inst._sparrowTrank ? { sparrowTrank: inst._sparrowTrank } : {}),   // Sparrow: die Kopie ist in Wahrheit eine Potion und bleibt es
  };
  liste(gs).push(eintrag);
  const opfer = gs.players[opp]?.heroes?.[quelle.heroIdx];
  if (opfer) { (opfer._zweiOpfer ||= []).push(eintrag.id); eintrag.gestempelt = true; }   // die Rückgabe geht an DIESEN Hero: Quetzahuitl, der seinen Platz einnimmt, ist ein anderer
  const traeger = engine.abilityOrtBelegen(ziel.owner, ziel.heroIdx, TRAEGER, ort);
  traeger.counters.zweiLeihe = eintrag;   // VOR den Hooks: `performance.js` überspringt dann den Anlegeschaden
  eintrag.traegerId = traeger.id;
  engine.sync();
  engine.log('zwei_leiht', { player: gs.players[pi]?.username, card: name, from: heroName, hero: hero.name });
  await engine.abilityOrtHooks(traeger, ort, { _skipReactionCheck: true });
  engine.sync();
  return true;
}

function _traegerFinden(engine, e) {
  return engine.cardInstances.find(c => c.id === e.traegerId && (c.zone === ZONES.ABILITY || c.zone === ZONES.SUPPORT)) || null;
}

/** Rückgabe/Löschung EINES fälligen Eintrags. */
async function zurueckgeben(engine, e) {
  const gs = engine.gs;
  const traeger = _traegerFinden(engine, e);
  const ps = gs.players[e.seite];
  const hero = ps?.heroes?.[e.heroIdx];
  const derselbe = !e.gestempelt || !!hero?._zweiOpfer?.includes(e.id);
  if (hero?._zweiOpfer) { hero._zweiOpfer = hero._zweiOpfer.filter(id => id !== e.id); if (!hero._zweiOpfer.length) delete hero._zweiOpfer; }
  const lebt = derselbe && !!hero?.name && hero.hp > 0;
  // Zielort der Rückgabe: derselbe Platz, sonst irgendein Platz, der die Ability aufnimmt (Stapel < Level 3 …).
  let ort = null;
  if (lebt) ort = e.gilt ? geltendOrt(engine, e.seite, e.heroIdx, e.name, e.slotIdx) : engine.abilityZielOrt(e.seite, e.heroIdx, e.name, e.zoneKind === 'support' ? { wunschSupport: e.slotIdx, wunschArt: 'support', ohneAufstufSperre: true } : { wunschZone: e.slotIdx, ohneAufstufSperre: true });
  const loeschen = !lebt || !ort;

  // Bild + Träger weg.
  if (traeger) {
    const tSeite = traeger.zone === ZONES.SUPPORT ? engine.physicalSide(traeger) : traeger.owner;
    const tArt = traeger.zone === ZONES.SUPPORT ? 'support' : 'ability';
    if (loeschen) {
      engine._broadcastEvent('play_pile_transfer', {
        owner: tSeite, cardName: e.sparrowTrank || e.name, from: tArt, to: 'deleted',
        fromHeroIdx: traeger.heroIdx, fromSlotIdx: traeger.zoneSlot,
        ...(e.stapelBesitzer !== tSeite ? { fromOwner: tSeite, toOwner: e.stapelBesitzer } : {}),
      });
      await engine._delay(120);
    } else {
      engine._broadcastEvent('play_zone_animation', {
        type: 'zwei_klau', phase: 'return', owner: e.seite, heroIdx: e.heroIdx, zoneSlot: ort.slot,
        ...(ort.art === 'ability' ? { zoneType: 'ability' } : {}),
        von: { owner: tSeite, heroIdx: traeger.heroIdx, zoneSlot: traeger.zoneSlot, ...(tArt === 'ability' ? { zoneType: 'ability' } : {}) },
        karte: e.name, besitzer: e.stapelBesitzer, duration: 1100,
      });
      await engine._delay(380);
    }
    await still_entfernen(engine, traeger, { sourceOwner: e.stapelBesitzer });
    engine.sync();
  }

  if (loeschen) {
    engine.legeInStapel(e.stapelBesitzer, 'deleted', e.sparrowTrank || e.name, { quelle: CARD_NAME });
    engine.log('zwei_loescht', { card: e.name, reason: lebt ? 'stack_full' : 'hero_defeated' });
    engine.sync();
    return;
  }
  await engine._delay(180);
  const inst = engine.abilityOrtBelegen(e.seite, e.heroIdx, e.name, ort);
  if (e.stapelBesitzer !== e.seite) inst.originalOwner = e.stapelBesitzer;
  if (e.sparrowTrank) inst._sparrowTrank = e.sparrowTrank;
  engine.sync();
  engine.log('zwei_zurueck', { card: e.name, hero: hero.name });
  if (e.gilt) await engine.runHooks('onCardEnterZone', { enteringCard: inst, toZone: 'support', toHeroIdx: inst.heroIdx, _skipReactionCheck: true, _isMove: true, _verwahrungRueckkehr: true });
  else await engine.abilityOrtHooks(inst, ort, { _skipReactionCheck: true, _bypassDeadHeroFilter: true, _verwahrungRueckkehr: true });   // kein Anlegen: keine „attached"-Auslöser
  engine.sync();
}

/** Ist der bestohlene Hero gerade durch Teleportation Powder aus dem Spiel? */
const opferEntrueckt = (gs, e) => (gs._teleportPending || []).some(a => a.hero?._zweiOpfer?.includes(e.id));

/**
 * Ein entrückter Hero ist wieder da (Teleportation Powder): Leihen, deren Rückgabe inzwischen fällig war, gehen jetzt an ihn zurück (Spielgestalter 31.12.2026: er war weder besiegt
 * noch auf Level 3). `hero` = der zurückgekehrte Hero.
 */
async function nachRueckkehr(engine, hero) {
  const gs = engine.gs, ids = hero?._zweiOpfer || [];
  const dran = liste(gs).filter(e => ids.includes(e.id) && e.wartet);
  if (!dran.length) return;
  gs[KEY] = liste(gs).filter(e => !dran.includes(e));
  for (const e of dran) {
    try { await zurueckgeben(engine, e); }
    catch (err) { console.error(`[Zwei] Rückgabe ${e.name}:`, err.message); }
  }
}

/** Am Zugende aufrufen (`_switchTurnInner`, nur bei einem echten Zug). */
async function faelligAbarbeiten(engine) {
  const gs = engine.gs;
  if (gs.result) return;
  const alle = liste(gs);
  const faellig = alle.filter(e => e.zugspieler === gs.activePlayer && gs.turn > e.armedOnTurn);
  for (const e of faellig) if (opferEntrueckt(gs, e)) e.wartet = true;
  const dran = faellig.filter(e => !e.wartet);   // der bestohlene Hero ist gerade aus dem Spiel (Teleportation Powder): die Rückgabe wartet auf ihn (`nachRueckkehr`)
  if (!dran.length) return;
  gs[KEY] = alle.filter(e => !dran.includes(e));   // verbrauchen, bevor etwas passiert
  for (const e of dran) {
    if (gs.result) return;
    try { await zurueckgeben(engine, e); }
    catch (err) { console.error(`[Zwei] Rückgabe ${e.name}:`, err.message); }
  }
}

/**
 * Engine-Haken (`actionMoveCard`): der TRÄGER verlässt das Brett vor der Zeit. Die Engine hat „Performance" schon in die Zielzone gelegt — hier wird die
 * Fehlbuchung durch die ECHTE Karte ersetzt, und zwar bei ihrem BESITZER (Ablage/Gelöscht/Deck/Hand dessen, dem sie gehört). `vorher` = Besitzer des Trägers.
 */
function traegerAbgang(engine, inst, toZone, e) {
  const gs = engine.gs;
  gs[KEY] = liste(gs).filter(x => x.id !== e.id);
  const pileName = toZone === ZONES.DISCARD ? 'discard' : toZone === ZONES.DELETED ? 'deleted' : toZone === ZONES.DECK ? 'deck' : toZone === ZONES.HAND ? 'hand' : null;
  if (!pileName) return;
  // Die Fehlbuchung „Performance" wieder herausnehmen (Stapel/Hand des Trägerbesitzers) …
  for (const pi of [inst.owner, inst.originalOwner].filter((v, i, a) => v != null && a.indexOf(v) === i)) {
    if (engine.takeFromPileSync(pi, pileName, TRAEGER, { last: true, _verwahrungFreigabe: true, _bypassDiscardLock: true, source: CARD_NAME })) break;
  }
  // … und die echte Karte zu ihrem Besitzer legen. Eine Potion (Sparrow) wird immer gelöscht, wohin auch immer die Ability ginge.
  if (e.sparrowTrank) engine.legeInStapel(e.stapelBesitzer, 'deleted', e.sparrowTrank, { quelle: CARD_NAME, still: true });
  else if (pileName === 'hand') engine.handZugangSync(e.stapelBesitzer, e.name, { source: CARD_NAME });
  else engine.legeInStapel(e.stapelBesitzer, pileName, e.name, { quelle: CARD_NAME, still: true, ...(pileName === 'deck' ? { mischen: true } : {}) });
  engine.log('zwei_traeger_weg', { card: e.name, to: pileName });
}

/**
 * Der TRÄGER verlässt das Brett über einen Eigenbau-Weg nach `ziel` ('discard' | 'deleted' | 'hand' | 'deck'): Leave-Hooks, Flug, und die ECHTE Karte geht zu ihrem Besitzer.
 * `oben` (nur 'deck'): true = auf das Deck, false = darunter, sonst gemischt.
 */
async function vomBrett(engine, inst, ziel, { source = CARD_NAME, sourceOwner, oben } = {}) {
  const e = inst?.counters?.zweiLeihe;
  if (!e) return false;
  const gs = engine.gs, besitzer = e.stapelBesitzer, name = e.sparrowTrank || e.name;
  const seite = inst.zone === ZONES.SUPPORT ? engine.physicalSide(inst) : inst.owner;
  const art = inst.zone === ZONES.SUPPORT ? 'support' : 'ability';
  // Vampire on Fire: das Tor VOR dem Flug fragen; ersetzt, fliegt die Karte in den Gelöscht-Stapel statt auf die Hand (wie Jenny).
  const ersetzt = ziel === 'hand' && !e.sparrowTrank && await engine.zugangVorab(besitzer, name, { source, platz: { seite, heroIdx: inst.heroIdx, slot: inst.zoneSlot, art } });
  const wohin = e.sparrowTrank ? 'deleted' : ziel;   // eine Potion (Sparrow) wird immer gelöscht
  const handBasis = engine._handIndizesOhneAufloesende(gs.players[besitzer]).length;
  gs[KEY] = liste(gs).filter(x => x.id !== e.id);
  engine._broadcastEvent('play_pile_transfer', {
    owner: seite, cardName: name, from: art, to: ersetzt ? 'deleted' : wohin,
    ...(wohin === 'hand' && !ersetzt ? { toHandIdx: handBasis, finalHandSize: handBasis + 1 } : {}),
    fromHeroIdx: inst.heroIdx, fromSlotIdx: inst.zoneSlot, ...(besitzer !== seite ? { fromOwner: seite, toOwner: besitzer } : {}),
  });
  await still_entfernen(engine, inst, { toZone: wohin, source, sourceOwner });
  if (wohin === 'hand') await engine.handZugangFenster(gs.players[besitzer], name, { von: 'brett', source, ...(ersetzt ? { flugVorab: true } : {}) });
  else if (wohin === 'deck' && typeof oben === 'boolean') engine.insDeckZurueck(gs.players[besitzer], name, { oben, still: true });
  else engine.legeInStapel(besitzer, wohin, name, { quelle: source, still: true, ...(wohin === 'deck' ? { mischen: true } : {}) });
  engine.log('zwei_traeger_weg', { card: name, to: wohin });
  engine.sync();
  return true;
}

module.exports = {
  vomBrett, CARD_NAME, KEY, TRAEGER, liste, istTraeger, obersteKopie, raubbar, eigeneStapel, ausleihen, faelligAbarbeiten, nachRueckkehr, zurueckgeben, traegerAbgang,
};
