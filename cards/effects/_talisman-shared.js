// ═══════════════════════════════════════════
//  SHARED: „Talismans of Fate" (PP MBS1)
//
//  Zwölf Equipment-Artifacts. Fast alle wirken nur bei einer BESTIMMTEN Handkartenzahl
//  („While you have exactly N cards in your hand"). Gezählt wird `handSizeWithoutResolving`
//  (die gerade auflösende Karte und eine Leihgabe der Scales zählen nicht).
//
//  Hier liegt, was die Engine selbst fragt:
//   • `stufe(…)`         Stufen-Verdopplung der Scales-Leihgabe und Zuschlag/Senkung der Garland of Strength
//   • `ringeErlauben(…)` Rings of The Lovers: Voraussetzungen eines Partner-Helden gelten mit
//   • `kronen…`          Crown of The Emperor: ruhen lassen und wecken (ATK/HP-Boni von Equips und Abilities)
//   • `leiheZurueck(…)`  nicht gespielte Scales-Leihgabe zum Zugende zurück in die Ablage
//
//  Regeln (Spielgestalter 28.12.2026):
//   • Crown: jede offene gegnerische Karte (Hero, Creature, Ability, Equipment, Attachment, Area, Permanent);
//     als Statuseffekt zählt es nur bei Heroes und Creatures (auch Karten, die als Creature zählen).
//   • Rings: der Partner muss die Karte JETZT benutzen/beschwören können (Frozen/Stunned/Bound zählen);
//     Wisdom-Kosten des Partners fallen für den Nutzer nicht an.
//   • Garland: ALLES an ihr (auch die Senkungen) gilt nur bei genau 8 Handkarten ihres Kontrolleurs.
// ═══════════════════════════════════════════

'use strict';

const { loadCardEffect } = require('./_loader');
const { hasCardType, isArtifactCreature, ZONES } = require('./_hooks');
const { istAngelegtesArtefakt } = require('./_equip-shared');

const ARCHETYP = 'Talismans of Fate';
const RINGS = 'Rings of The Lovers';
const GARLAND = 'Garland of Strength';
const GARLAND_HAND = 8;
const RINGE_HAND = 6;

const ACTION_TYPES = new Set(['Attack', 'Spell', 'Creature']);
const istActionKarte = (cd) => !!cd && ACTION_TYPES.has(cd.cardType) && !isArtifactCreature(cd);

// ─────────────────────────── Grundfragen ───────────────────────────

/** Kontrolleur einer angelegten Karte = Kontrolleur ihres Wirtshelden. */
function herr(engine, inst) {
  const seite = engine.physicalSide(inst);
  return inst.heroIdx >= 0 ? engine.kontrolleurVonHeld(seite, inst.heroIdx) : (inst.controller ?? inst.owner);
}

const handZahl = (engine, pi) => engine.handSizeWithoutResolving(pi);

/** „While you have exactly N cards in your hand". `ctx.ohneHandZahl`: Scepter of The Empress hebt nur diese Bedingung auf. */
function handBedingung(ctx, n) {
  return !!ctx?.ohneHandZahl || handZahl(ctx._engine, ctx.cardOwner) === n;
}

/** Liegt `inst` als wirksame (nicht verdeckte, nicht negierte) Karte `name` an einem Helden von `pi`? */
function wirksam(engine, inst, name) {
  return !!inst && inst.zone === ZONES.SUPPORT && !inst.faceDown
    && (inst.counters?._effectOverride || inst.name) === name
    && !engine.istKroneNegiert(inst) && !inst.counters?.negated && !engine.isCardPassiveDormant(inst);
}

/** Alle wirksamen Instanzen der Karte `name` im Spiel. */
function liegende(engine, name) {
  return engine.cardInstances.filter(i => wirksam(engine, i, name));
}

// ─────────────────────────── Stufen (Scales, Garland) ───────────────────────────

/** Wirksame Garlands (Kontrolleur hat genau 8 Handkarten). */
function aktiveGirlanden(engine) {
  return liegende(engine, GARLAND).filter(i => handZahl(engine, herr(engine, i)) === GARLAND_HAND);
}

/** Senkungen der Handkopie `idx`, die gerade gelten: je Senkung muss ihre Garland liegen und aktiv sein (Scepter-Aktivierung: ohne die Handzahl). */
function senkungen(engine, ps, idx) {
  const e = ps?._girlandeSenk?.[idx];
  if (!e || e.turn !== engine.gs.turn || ps.hand?.[idx] !== e.name) return 0;
  let n = 0;
  for (const q of e.quellen || []) {
    const g = engine.cardInstances.find(c => c.id === q.id);
    if (g && wirksam(engine, g, GARLAND) && (q.frei || handZahl(engine, herr(engine, g)) === GARLAND_HAND)) n++;
  }
  return n;
}

/** Ist die Handkopie `idx` eine Leihgabe der Scales of Justice? */
function istLeihe(engine, ps, idx) {
  const l = ps?._waageLeihe?.[idx];
  return !!l && l.turn === engine.gs.turn && ps.hand?.[idx] === l.name;
}

/**
 * Garland of Strength: +1 je wirksamer Girlande auf Karten in beiden Händen. Kommt VOR allen Senkungen dazu (Spielgestalter 1.1.2027: „erst +1, dann senken" — Burning Finger mit Forbidden
 * Grimoire: 1 + 1 − 2 = 0), darum am Anfang von `_spielRohStufe` und `effectiveCardLevel`; `stufe` (unten) rechnet am Ende.
 */
function zuschlag(engine, cardData) {
  return istActionKarte(cardData) ? aktiveGirlanden(engine).length : 0;
}

/**
 * Stufe einer HANDKARTE nach den Talismanen: Senkungen der Girlande, Verdopplung der Scales-Leihgabe (der Aufschlag +1 steckt schon in `raw`, s. `zuschlag`). Ohne `handIdx` (Spielbarkeits-Prüfung nach Namen) zählt die günstigste Kopie —
 * dieselbe Lesart wie bei den übrigen Hand-Abzügen.
 * @param {number} raw  bisher gerechnete Stufe
 */
function stufe(engine, playerIdx, cardData, handIdx, raw) {
  if (!istActionKarte(cardData)) return raw;
  const ps = engine.gs.players[playerIdx];
  if (!ps) return raw;
  const name = cardData.name;
  if (!ps._waageLeihe && !ps._girlandeSenk && !engine.cardInstances.some(c => c.name === GARLAND && c.zone === ZONES.SUPPORT)) return raw;
  const fuer = (idx) => {
    let v = raw;
    if (idx != null) v -= senkungen(engine, ps, idx);
    v = Math.max(0, v);
    return idx != null && istLeihe(engine, ps, idx) ? v * 2 : v;   // Scales: „its level … is doubled for that activation" — der aktuelle Stand, wie beim Preis
  };
  if (handIdx != null) return fuer(ps.hand?.[handIdx] === name ? handIdx : null);
  const kopien = [];
  (ps.hand || []).forEach((n, i) => { if (n === name) kopien.push(i); });
  return kopien.length ? Math.min(...kopien.map(fuer)) : fuer(null);
}

// ─────────────────────────── Rings of The Lovers ───────────────────────────

/** Trägt ein Hero von `pi` wirksame Rings, und hat `pi` genau 6 Handkarten? */
function ringeAktiv(engine, pi) {
  if (handZahl(engine, pi) !== RINGE_HAND) return false;
  return liegende(engine, RINGS).some(i => herr(engine, i) === pi);
}

/** Kann der Partner-Held die Karte JETZT überhaupt ausführen (Zustände)? */
function partnerHandlungsfaehig(hero, cardData, trotzStatus) {
  const s = hero.statuses || {};
  if (hero.hp > 0 && trotzStatus()) return true;   // Petrification Break: der betäubte Partner könnte sie benutzen (Spielgestalter 31.12.2026)
  if (hero.hp <= 0 || s.frozen || s.stunned || s.webbed || s.bound || s.polymorphed) return false;
  if (cardData.cardType === 'Creature') return !s.berserked;
  if (cardData.cardType === 'Spell') return !(s.magic_silenced || s.frightened || s.nulled || s.berserked);
  return true;
}

/** Hat die Karte eine Helden-Voraussetzung („can only be used/summoned by …")? */
const heldBeschraenkt = (cardData) => /can only be (used|summoned|performed|cast|played) by (a|an)\b/i.test(cardData?.effect || '');

/**
 * Rings: Darf der Held (Spalte `seite`, `heroIdx`) die Karte benutzen/beschwören, weil ein ANDERER lebender Held desselben
 * Kontrollierenden es gerade könnte?
 */
function ringeErlauben(engine, seite, heroIdx, cardData, opts = {}) {
  if (engine._ringeFragt || !istActionKarte(cardData)) return false;
  const held = engine.gs.players[seite]?.heroes?.[heroIdx];
  if (!held?.name || held.hp <= 0) return false;
  const pi = engine.heroSideOf(seite, held);
  if (!ringeAktiv(engine, pi)) return false;
  engine._ringeFragt = true;
  try {
    return engine.heroesControlledBy(pi).some(({ physOwner, heroIdx: hi, hero }) => {
      if ((physOwner === seite && hi === heroIdx) || !hero?.name 
        || !partnerHandlungsfaehig(hero, cardData, () => !!loadCardEffect(cardData.name)?.canPlayDespiteStatuses?.(engine.gs, pi, hi, cardData, engine))) return false;
      const lq = opts.levelSourcePi ?? (physOwner !== pi ? pi : undefined);
      if (!engine._heroMeetsLevelReqRoh(physOwner, hi, cardData, { ...opts, levelSourcePi: lq, _ohneRinge: true })) return false;
      const wisdom = cardData.cardType === 'Spell' ? engine.getWisdomDiscardCost(physOwner, hi, cardData, opts.handIdx, lq, { vorratIdx: opts.vorratIdx }) : 0;
      if (wisdom > handZahl(engine, pi)) return false;
      const script = loadCardEffect(cardData.name);
      if (script?.canPlayWithHero && !script.canPlayWithHero(engine.gs, pi, hi, cardData, engine)) return false;
      const hs = engine.heroScript(hero);
      if (hs?.canPlayCard && !engine.isHeroPassiveDormant(physOwner, hi) && !hs.canPlayCard(engine.gs, physOwner, hi, cardData, engine)) return false;
      return true;
    });
  } catch (err) {
    console.error('[rings of the lovers]', err.message);
    return false;
  } finally {
    engine._ringeFragt = false;
  }
}

/** `canPlayWithHero` der Karte sagt Nein — erfüllt ein Partner die Helden-Voraussetzung? Nur bei Karten MIT einer solchen. */
function ringeKartenBedingung(engine, seite, heroIdx, cardData) {
  return heldBeschraenkt(cardData) && ringeErlauben(engine, seite, heroIdx, cardData);
}

// ─────────────────────────── Crown of The Emperor ───────────────────────────

/** Gestempelte Boni (ATK/HP) zurücknehmen, als verließe die Karte ihren Platz — dieselben Haken wie beim Umhängen. */
async function ruhenLassen(engine, inst) {
  const seite = engine.physicalSide(inst);
  const ort = inst.zone === ZONES.ABILITY ? 'ability' : 'support';
  await engine.runHooks('onCardLeaveZone', {
    _onlyCard: inst, card: inst, leavingCard: inst, fromZone: ort, fromOwner: seite, fromHeroIdx: inst.heroIdx, fromZoneSlot: inst.zoneSlot,
    toZone: ort, isTransfer: true, _skipReactionCheck: true, _equipLostGemeldet: true, _kroneRuhe: true,   // die Karte bleibt LIEGEN: „if this card leaves the board" (Xalibur) gilt nicht
  });
  if (ort === 'support' && !engine.istAbilityImSupport(inst)) {
    await engine.fireEquipLost(inst, { fromOwner: seite, fromHeroIdx: inst.heroIdx, fromZoneSlot: inst.zoneSlot, toZone: 'support', reason: 'other' });
    if (inst.counters._atkTraeger) engine.actionRevokeAtkAmTraeger(inst);
  }
  if (inst.counters.atkGranted) inst.counters.atkGranted = 0;
  inst.counters._kroneRuht = true;
}

/**
 * Dauerwirkungen, die nicht per Haken laufen, neu abgleichen, wenn eine Area negiert wird oder wieder gilt: Zonen-Welt (Barrel Home), ATK-Auren (Rioting Village)
 * und das Handlimit (Big Gwen: ohne ihre Ausnahme muss sofort abgeworfen werden).
 */
async function areaWirkungGeaendert(engine, besitzer, negiert) {
  await require('./_zonen-welt-shared').abgleichen(engine);
  engine.syncAlleAtkAuren();
  if (negiert && Number.isInteger(besitzer)) await engine._checkReactiveHandLimits(besitzer);
}

/** Zu Beginn des nächsten Zuges: Marken räumen und Boni wieder geben (Einsatz-Haken mit `_isMove`, also ohne „when you play this"-Effekte). */
async function wecken(engine) {
  let area = false;
  const wirte = new Set();
  for (const inst of [...engine.cardInstances]) {
    const c = inst.counters;
    if (c?._kroneNegiert == null || engine.istKroneNegiert(inst)) continue;
    delete c._kroneNegiert;
    if (inst.zone === ZONES.AREA) area = true;
    if (!c._kroneRuht) continue;
    delete c._kroneRuht;
    if (inst.zone !== ZONES.SUPPORT && inst.zone !== ZONES.ABILITY) continue;
    const daten = { _onlyCard: inst, playedCard: inst, enteringCard: inst, card: inst, cardName: inst.name, zone: inst.zone, toZone: inst.zone,
      heroIdx: inst.heroIdx, toHeroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot, _skipReactionCheck: true, _isMove: true, isMove: true,
      ...(inst.zone === ZONES.ABILITY || engine.istAbilityImSupport(inst) ? { _verwahrungRueckkehr: true } : {}) };   // kein neues Anlegen: Performance schadet nicht noch einmal
    await engine.runHooks('onPlay', { ...daten });
    if (inst.zone === ZONES.SUPPORT) wirte.add(`${engine.physicalSide(inst)}:${inst.heroIdx}`);
    if (inst.zone === ZONES.SUPPORT && !engine.istAbilityImSupport(inst)) await engine.runHooks('onEquipGained', { ...daten, equipCard: inst, equipHeroIdx: inst.heroIdx });
    // Anhängsel, die einen Status oder eine Dauerwirkung am Hero halten (Curse, Shrink, Invisibility, Polymorph …), legen sie über denselben Vertrag wieder an wie nach einem Umzug.
    const seite = engine.physicalSide(inst), umzug = inst.zone === ZONES.SUPPORT && loadCardEffect(inst.name)?.attachmentMovedToHost;
    if (umzug) await umzug.call(loadCardEffect(inst.name), engine, inst, { fromOwner: seite, fromHeroIdx: inst.heroIdx, toOwner: seite, toHeroIdx: inst.heroIdx });
    // Ohne diesen Vertrag legt der Eintritts-Haken den Status an (Decisive Defeat, Forbidden Curse of Aging); `_ohneStatusFenster`: die Karte liegt längst, Reflection lenkt sie nicht um.
    else if (inst.zone === ZONES.SUPPORT && loadCardEffect(inst.name)?.attachmentStatus) await engine.runHooks('onCardEnterZone', { ...daten, _teleportBewegung: true, _ohneStatusFenster: true });
  }
  for (const w of wirte) await engine.syncSupportAbilities(...w.split(':').map(Number));   // Xalibur gilt wieder: die Abilities in den Support Zones auch
  if (area) await areaWirkungGeaendert(engine, null, false);
}

// ─────────────────────────── Scales-Leihgabe ───────────────────────────

/** Nicht gespielte Leihgaben gehen zum Zugende dorthin zurück, woher sie kamen (kein Abwurf, keine Haken). */
function leiheZurueck(engine) {
  for (let pi = 0; pi < engine.gs.players.length; pi++) {
    const ps = engine.gs.players[pi];
    if (!ps?._waageLeihe) continue;
    const plaetze = Object.keys(ps._waageLeihe).map(Number).filter(i => ps.hand?.[i] === ps._waageLeihe[i].name).sort((a, b) => b - a);
    for (const idx of plaetze) {
      const name = ps.hand[idx];
      const inst = engine._findHandInstanceAt(pi, idx);
      ps.hand.splice(idx, 1);   // engine-direkt-ok: Rücknahme der Scales-Leihgabe, kein Abwurf (keine Haken)
      if (inst) engine._untrackCard(inst);
      ps.discardPile.push(name);   // engine-direkt-ok: siehe oben
      engine._broadcastEvent('play_pile_transfer', { owner: pi, cardName: name, from: 'hand', to: 'discard', fromHandIdx: idx });
      engine.log('talisman', { player: ps.username, card: 'Scales of Justice', what: `${name} went back to the discard pile` });
    }
    delete ps._waageLeihe;
  }
}

// ─────────────────────────── Bausteine der Kartenskripte ───────────────────────────

/** Alle „Artifacts equipped to Heroes you control" (auch an übernommenen Helden; Cloak of Edge ist angelegt eine Ability und zählt nicht). */
function angelegteArtefakte(engine, pi) {
  return engine.cardInstances.filter(i => istAngelegtesArtefakt(engine, i) && herr(engine, i) === pi);
}

/** Ziel-Einträge (Brettklick) zu den angelegten Artifacts von `pi`, ohne die in `ohne`. */
function artefaktZiele(engine, pi, ohne = []) {
  const weg = new Set(ohne.map(i => i.id));
  const erlaubt = new Set(angelegteArtefakte(engine, pi).filter(i => !weg.has(i.id)).map(i => i.id));
  const out = [];
  for (let seite = 0; seite < engine.gs.players.length; seite++) {
    for (const t of engine.getArtifactTargets(seite)) {
      const ids = (t._erlaubteInstanzen || (t.cardInstance ? [t.cardInstance.id] : [])).filter(id => erlaubt.has(id));
      if (!ids.length) continue;
      const inst = t.cardInstance && ids.includes(t.cardInstance.id) ? t.cardInstance : engine.cardInstances.find(c => c.id === ids[0]);
      out.push({ ...t, cardInstance: inst, cardName: inst.name, ...(t._erlaubteInstanzen ? { _erlaubteInstanzen: ids } : {}) });
    }
  }
  return out;
}

/**
 * Wählt zwischen `min` und `max` angelegte Artifacts von `pi` (Brettklick).
 * @returns {Promise<Array|null>} Instanzen; `null` = abgebrochen (nur mit `cancellable`)
 */
async function waehleArtefakte(engine, pi, { cardName, min, max, description, confirmLabel, cancellable = false }) {
  if (max <= 0) return [];
  const { zielInstanzen, siebeZiele } = require('./_equip-stack-shared');
  const ziele = artefaktZiele(engine, pi);
  const insts = [];
  // Die Zielwahl zählt PLÄTZE, der Text KARTEN: Darions Zone hält mehrere. Verlangt wird darum nur die kleinste Zahl Plätze, die reichen kann; fehlt danach etwas, wird weiter gefragt.
  while (insts.length < max) {
    const offen = siebeZiele(engine, ziele, i => !insts.includes(i));
    if (!offen.length) break;
    let plaetze = 0, summe = insts.length;
    for (const n of offen.map(z => zielInstanzen(engine, z).length).sort((a, b) => b - a)) if (summe < min) { summe += n; plaetze++; }
    const wahl = await engine.promptEffectTarget(pi, offen, {
      title: cardName, description, confirmLabel: confirmLabel || '📤 Send', confirmClass: 'btn-danger', previewCardName: cardName,
      maxTotal: max - insts.length, minRequired: plaetze, cancellable, _skipSurpriseCheck: true,
    });
    if (wahl == null && cancellable) return null;
    const neu = (wahl || []).map(id => offen.find(t => t.id === id)).filter(Boolean).flatMap(z => engine.stapelWahlAlle(z)).filter(i => !insts.includes(i));
    insts.push(...neu);
    if (insts.length >= min || !neu.length) break;
  }
  // Zwang („as many as possible"): kam zu wenig zurück (Automat), auffüllen.
  for (const inst of ziele.flatMap(z => zielInstanzen(engine, z))) {
    if (insts.length >= min) break;
    if (!insts.includes(inst)) insts.push(inst);
  }
  return insts.slice(0, max);
}

/** Schickt die Karten GEMEINSAM in die Ablage; zählt, was wirklich ging (unbewegliche und geschützte bleiben). */
async function sende(engine, pi, insts, cardName) {
  if (!insts.length) return 0;
  let weg = 0;
  await engine.gemeinsamerAbgang(insts, async () => {
    for (const inst of insts) {
      if (await engine.sendBoardCardToDiscard(inst, { source: cardName, sourceOwner: pi })) weg++;
    }
  });
  return weg;
}

/** Wo `inst` liegt, für die Animation. */
function ort(engine, inst) {
  return { owner: engine.physicalSide(inst), heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot };
}

/** Bild und Ton eines Talisman-Effekts (app-fx-110). `ms`: wie lange der Server wartet, bis die Wirkung greift. */
async function zeige(engine, typ, daten = {}, ms = 600) {
  if (engine._inMctsSim || engine._fastMode) return;
  engine._broadcastEvent('play_talisman_fx', { typ, ...daten });
  await engine._delay(ms);
}

/** „You can only control 1 "X" at a time": gezählt nach dem Kontrolleur des Trägers. */
function kontrolliertSchonEine(engine, pi, name, ausser = null) {
  return engine.kopienAnKontrolliertenHelden(pi, i => i !== ausser && (i.counters?._effectOverride || i.name) === name) > 0;
}

/** Die beiden Skript-Verträge für „only control 1" (Hand-Ausrüsten und jeder andere Ausrüst-Weg). */
function nurEinmal(name) {
  return {
    /** Spielbar, solange IRGENDEIN Hero (auch ein gegnerischer) sie noch tragen darf; welcher, prüft `canEquipToHero`. */
    canPlayWithHero(gs, pi, heroIdx, cardData, engine) {
      return !engine || gs.players.some((ps, seite) => (ps?.heroes || []).some((h, hi) => h?.name && h.hp > 0
        && !kontrolliertSchonEine(engine, engine.kontrolleurVonHeld(seite, hi), name)));
    },
    canEquipToHero(gs, playerIdx, heroIdx, engine, opts = {}) {
      return !engine || !kontrolliertSchonEine(engine, heroIdx != null ? engine.kontrolleurVonHeld(playerIdx, heroIdx) : playerIdx, name, opts.ausser);
    },
  };
}

/** Aktivierbare Ausrüstung: die gemeinsame Form. `zahl` = verlangte Handkartenzahl (`null`: keine). */
function aktivierbar(zahl) {
  return {
    isEquip: true,
    activeIn: ['support'],
    equipEffect: true,
    zahlInDerHand: zahl,
  };
}

module.exports = {
  angelegteArtefakte, artefaktZiele, waehleArtefakte, sende, ort, zeige, nurEinmal, aktivierbar, kontrolliertSchonEine,
  zuschlag, ARCHETYP, RINGS, GARLAND, GARLAND_HAND,
  istActionKarte, herr, handZahl, handBedingung, wirksam, liegende,
  stufe, senkungen, istLeihe, aktiveGirlanden,
  ringeAktiv, ringeErlauben, ringeKartenBedingung, heldBeschraenkt,
  ruhenLassen, wecken, leiheZurueck, areaWirkungGeaendert,
};
