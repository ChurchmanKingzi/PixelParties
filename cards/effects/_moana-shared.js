'use strict';
// ═══════════════════════════════════════════
//  SHARED HELPER: Tempeste Moana — wann ihr Effekt wirkt, was mit ihren
//  „erweckten“ Creatures geschieht, wenn er endet, und die Kreaturen-
//  Zusatzzonen (Flying Island in the Sky, Gigalopolis)
//
//  Spielgestalter 22.12.2026: „Wenn Tempeste Moana im Spiel ist, können Equips
//  und Attachments auch als Creatures gelten. In dem Fall dürfen sie in die
//  Island-Zonen, sollen aber, sobald Moana nicht mehr aktiv ist, automatisch in
//  ‚normale' Zonen auf demselben Hero verschoben werden, wenn möglich, und sonst
//  in den Discard wandern."
//
//  • Anlegen: eine Zusatzzone (Platz ab 3) steht einem Equip/Attachment offen,
//    solange ein Moana-Effekt aktiv ist UND die Karte dadurch wirklich als
//    Creature zählt — sie liegt schon als solche (`_moanaCreature`) oder gehört
//    zu den ersten beiden dieses Zuges (`gs._moanaZaehler`). Beim UMHÄNGEN gilt
//    nur das Erste: es ist kein Anlegen, das Moana mitzählt. Wer eine Zone für
//    ein Equip/Attachment sucht, fragt `anlegeZonenZahl` / `anlegePlaetze`;
//    `safePlaceInSupport` prüft es noch einmal. Grundzonen kommen zuerst.
//  • Ende des Effekts (Spielgestalter 22.12.2026, zweite Vorgabe): Sind ALLE
//    Instanzen von Moanas Effekt ausgeschaltet, werden alle dadurch erweckten
//    Creatures wieder gewöhnliche Equips/Attachments (`zurueckverwandeln`: HP,
//    Status, Buffs und Level als Creature fallen weg; keine Niederlage, keine
//    Haken). Sie MERKEN sich aber ihren Creature-Stand (`counters._moanaSchlaf`:
//    HP, max HP, Level), solange sie auf dem Brett liegen: wirkt wieder irgendein
//    Moana-Effekt, erwachen sie von selbst (`erwecken`) — mit den HP von vorher.
//    Das ist kein Anlegen: keine Beschwörung, zählt nicht zu den 2 des Zuges.
//  • Danach das Räumen der Zusatzzonen. Beides reiht `anmelden(engine)` (bei
//    jedem `sync` und jedem Leerlauf) als Nach-Ketten-Aktion ein — nie mitten in
//    einer Auflösung: ein Flächenschlag trifft Moana und ihre Creatures zugleich,
//    und Pseudonia darf den Effekt der gefallenen Moana noch übernehmen.
//  • „Aktiv" heißt: der Träger des Effekts lebt und sein Heldeneffekt ist nicht
//    stumm (Frozen, Stunned, Negated … — `_isHeroEffectSilenced`), dieselbe
//    Bedingung, unter der Moanas Haken selbst läuft. EINE wirkende Instanz
//    genügt: eine zweite Moana, Night/Pseudonia mit geerbtem Effekt, eine als
//    Ausrüstung angelegte Moana. Seite und Kontrolle sind egal („any Hero").
// ═══════════════════════════════════════════

const { ZONES, STATUS_EFFECTS, hasCardType, grundZonen } = require('./_hooks');

const MOANA = 'Tempeste Moana, the Rain Singer';
const MAX_PRO_ZUG = 2;
const CREATURE_HP = 50;

/** Ist diese Karte (laut Kartenwerk) ein Equipment-Artefakt / Attachment-Zauber? */
function istEquipOderAnhaengsel(cd) {
  if (!cd) return false;
  const st = (cd.subtype || '').toLowerCase();
  return (hasCardType(cd, 'Artifact') && st === 'equipment') || (hasCardType(cd, 'Spell') && st === 'attachment');
}

/** Ist gerade irgendein Moana-Effekt aktiv (eigener Held, gewonnener Effekt, als Ausrüstung angelegter Held)? */
function moanaAktiv(engine) {
  return engine.cardInstances.some(c => {
    if ((c.counters?._effectOverride || c.name) !== MOANA || !(c.heroIdx >= 0)) return false;
    if (c.zone !== ZONES.HERO
        && !(c.zone === ZONES.SUPPORT && (c.counters?.treatAsEquip || c.counters?._gainedEffectOnly) && !c.counters?._suppressEquipHooks)) return false;
    const seite = c.controller ?? c.owner;
    const held = engine.gs.players[seite]?.heroes?.[c.heroIdx];
    return !!held?.name && held.hp > 0 && !engine._isHeroEffectSilenced(seite, c.heroIdx);
  });
}

/** Wie viele Karten macht Moana in diesem Zug noch zu Creatures? */
function restImZug(engine) {
  const z = engine.gs[`_moanaZaehler${require('./_opp').zugFeld(engine.gs)}`];
  return MAX_PRO_ZUG - (z && z.turn === engine.gs.turn ? z.n : 0);
}

/** Dürfte ein neu angelegtes Equip/Attachment JETZT in eine Zusatzzone (irgendeines Helden)? Auch für die Anzeige (`moanaInselOffen`). */
function neueKarteDarf(engine) {
  return restImZug(engine) > 0 && moanaAktiv(engine);
}

/**
 * Zahl der Support Zones dieses Helden, die `cardName` als Platz offenstehen: 3, mit Moana auch die Zusatzzonen.
 * `opts.inst`: die Karte liegt schon (Umhängen).
 */
function anlegeZonenZahl(engine, seite, heroIdx, cardName, opts = {}) {
  const zahl = (engine?.gs?.players?.[seite]?.supportZones?.[heroIdx] || []).length;
  const BASIS = grundZonen(engine?.gs?.players?.[seite], heroIdx);   // samt vollwertigen Zusatzzonen (Declare the Winner)
  if (zahl <= BASIS || !cardName) return BASIS;
  const cd = engine._getCardDB()[cardName];
  if (!istEquipOderAnhaengsel(cd)) return BASIS;
  // Darion: seine Equips teilen sich EINEN Platz unter den Grundzonen.
  if (hasCardType(cd, 'Artifact') && require('./_equip-stack-shared').teilenAktiv(engine, seite, heroIdx)) return BASIS;
  if (opts.inst ? !opts.inst.counters?._moanaCreature : restImZug(engine) <= 0) return BASIS;
  return moanaAktiv(engine) ? zahl : BASIS;
}

/** Alle freien (nicht versiegelten) Plätze dieses Helden für ein Equip/Attachment, Grundzonen zuerst. */
function anlegePlaetze(engine, seite, heroIdx, cardName, opts = {}) {
  const n = anlegeZonenZahl(engine, seite, heroIdx, cardName, opts);
  const out = [];
  for (let z = 0; z < n; z++) if (!engine.supportSlotBelegt(seite, heroIdx, z)) out.push(z);
  return out;
}

/** Je Held dieser Seite: nimmt seine Zusatzzone eine jetzt angelegte Ausrüstung auf? (Anzeige/Ziehen im Client; Attachments melden ihre Plätze über `attachmentHosts`.) */
function moanaInselOffen(engine, seite) {
  const ps = engine?.gs?.players?.[seite], zonen = ps?.supportZones || [];
  if (!zonen.some((z, hi) => (z || []).length > grundZonen(ps, hi)) || !neueKarteDarf(engine)) return null;
  return zonen.map((z, hi) => (z || []).length > grundZonen(ps, hi) && !require('./_equip-stack-shared').teilenAktiv(engine, seite, hi));
}

/** Karten in Zusatzzonen, die dort nicht (mehr) liegen dürfen: Equip/Attachment, das nicht durch einen aktiven Moana-Effekt als Creature zählt. */
function zuRaeumen(engine) {
  const spieler = engine.gs?.players || [];
  if (!spieler.some(ps => (ps?.supportZones || []).some((z, hi) => (z || []).length > grundZonen(ps, hi)))) return [];
  const db = engine._getCardDB();
  let aktiv = null;
  return engine.cardInstances.filter(c => {
    if (c.zone !== ZONES.SUPPORT || !(c.zoneSlot >= grundZonen(spieler[engine.physicalSide(c)], c.heroIdx)) || c.faceDown || !istEquipOderAnhaengsel(db[c.name])) return false;
    if (c.counters?._dying) return false;
    if (!c.counters?._moanaCreature) return !hasCardType(engine.getEffectiveCardData(c) || db[c.name], 'Creature');   // Tokens mit Zaubernamen u. Ä. sind eigene Creatures
    if (aktiv === null) aktiv = moanaAktiv(engine);
    return !aktiv;
  });
}

/** Erweckte Creatures (auf jedem Platz), die keine mehr sind, weil kein Moana-Effekt mehr wirkt. */
function zuVerwandeln(engine) {
  const liste = engine.cardInstances.filter(c => c.zone === ZONES.SUPPORT && c.counters?._moanaCreature && !c.counters._dying);
  return liste.length > 0 && !moanaAktiv(engine) ? liste : [];
}

/** Aus erweckten Creatures werden wieder gewöhnliche Equips/Attachments: alles, was nur eine Creature hat, fällt weg. */
async function zurueckverwandeln(engine) {
  const liste = zuVerwandeln(engine);
  for (const inst of liste) {
    const c = inst.counters;
    for (const key of Object.keys(STATUS_EFFECTS)) {
      if (!c[key]) continue;
      engine._kreaturStatusLoeschen(inst, key);   // engine-direkt-ok: die Karte ist keine Creature mehr, ihre Creature-Status enden mit
      delete c[key + 'Unhealable'];
    }
    for (const buff of Object.keys(c.buffs || {})) {
      if (buff !== 'anti_magic_enchanted') await engine.actionRemoveCreatureBuff(inst, buff, { forceClear: true });   // Anti Magic Enchantment liegt auf dem ARTEFAKT
    }
    c._moanaSchlaf = { currentHp: c.currentHp, maxHp: c.maxHp, level: c.level };   // stufe-ok: Kreaturen-Level-Zähler auf dem Brett, kein Spell
    // Als Ausrüstung/Anhängsel gehört sie wieder zu ihrem Helden; erwacht sie erneut, hat sie ihren Kontrolleur zurück.
    const seite = engine.physicalSide(inst), ktrl = engine.kontrolleurVon(inst);
    if (inst.stolenBy == null && ktrl !== seite) { c._moanaSchlaf.kontrolleur = ktrl; inst.owner = seite; inst.controller = seite; delete c.crossSideControlled; }
    delete c._moanaCreature;
    if (c._cardDataOverride?.name === inst.name) delete c._cardDataOverride;   // eine inzwischen geliehene Identität (Copy Device) bleibt
    delete c.currentHp;
    delete c.maxHp;
    delete c.level;   // stufe-ok: Kreaturen-Level-Zähler auf dem Brett, kein Spell
    engine.log('moana_creature_ende', { card: inst.name });
  }
  if (liste.length > 0) engine.sync();
}

/** Schlafende Creatures, die ein (wieder) wirkender Moana-Effekt weckt. Wer das Brett verlassen hat, hat seinen Stand verloren. */
function zuErwecken(engine) {
  const liste = [];
  for (const inst of engine.cardInstances) {
    if (!inst.counters?._moanaSchlaf) continue;
    if (inst.zone !== ZONES.SUPPORT) delete inst.counters._moanaSchlaf;
    else if (!inst.counters._cardDataOverride && !inst.counters._dying) liste.push(inst);
  }
  return liste.length > 0 && moanaAktiv(engine) ? liste : [];
}

/** Wo das erweckte Equip/Attachment gerade liegt (Grundlage für `umzugBeginnen`). */
function merkePlatz(engine, inst) {
  inst.counters._moanaPlatz = { seite: engine.physicalSide(inst), owner: inst.owner, controller: inst.controller, cross: inst.counters.crossSideControlled ?? null, heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot };
}

/**
 * Ein erwecktes Equip/Attachment hat als Creature den Platz gewechselt (Capture, Slippery Skates, Guard Change …): es bleibt ein Equip. Meldet den Abgang am ALTEN Platz
 * (ATK-Bonus, Surprise-Schutz … werden zurückgenommen) und liefert eine Funktion, die es nach dem Eintritts-Ereignis am neuen Träger wieder anlegt (`onPlay` mit `_isMove`).
 * Umhäng-Wege (`_equipAnleger`: Inheritance Ceremony, Loot …) tun beides selbst. Aufruf nur aus `engine.runHooks('onCardEnterZone')`.
 */
async function umzugBeginnen(engine, inst, hookCtx) {
  const c = inst.counters;
  const alt = c._moanaPlatz;
  merkePlatz(engine, inst);
  const neu = c._moanaPlatz;
  if (!alt || !hookCtx._isMove || hookCtx._equipAnleger !== undefined) return null;
  if (alt.seite === neu.seite && alt.heroIdx === neu.heroIdx && alt.zoneSlot === neu.zoneSlot) return null;
  const stelle = (p) => {
    inst.owner = p.owner; inst.controller = p.controller; inst.heroIdx = p.heroIdx; inst.zoneSlot = p.zoneSlot;
    if (p.cross == null) delete c.crossSideControlled; else c.crossSideControlled = p.cross;
  };
  stelle(alt);
  try {
    await engine.runHooks('onCardLeaveZone', {
      _onlyCard: inst, card: inst, leavingCard: inst,
      fromZone: 'support', fromOwner: alt.seite, fromHeroIdx: alt.heroIdx, fromZoneSlot: alt.zoneSlot,
      toZone: 'support', isTransfer: true, _skipReactionCheck: true, _equipLostGemeldet: true,
    });
    if (c._atkTraeger) engine.actionRevokeAtkAmTraeger(inst);
    if (c.atkGranted) c.atkGranted = 0;
    await engine.fireEquipLost(inst, {
      fromOwner: alt.seite, fromHeroIdx: alt.heroIdx, fromZoneSlot: alt.zoneSlot,
      toOwner: neu.seite, toHeroIdx: neu.heroIdx, toZoneSlot: neu.zoneSlot, isMove: true, reason: alt.seite !== neu.seite ? 'transferred' : 'moved',
    });
  } finally { stelle(neu); }
  return async () => {
    if (inst.zone !== ZONES.SUPPORT || inst.heroIdx !== neu.heroIdx || inst.zoneSlot !== neu.zoneSlot) return;
    await engine.runHooks('onPlay', {
      _onlyCard: inst, playedCard: inst, card: inst, cardName: inst.name, zone: 'support',
      heroIdx: neu.heroIdx, zoneSlot: neu.zoneSlot, _skipReactionCheck: true, _isMove: true,
    });
    const sk = require('./_loader').loadCardEffect(inst.name);
    if (typeof sk?.attachmentMovedToHost === 'function') {
      await sk.attachmentMovedToHost(engine, inst, { fromOwner: alt.seite, fromHeroIdx: alt.heroIdx, toOwner: neu.seite, toHeroIdx: neu.heroIdx });
    }
    engine.sync();
  };
}

/** Die Karte zählt ab jetzt als Creature (Erwachen beim Anlegen und Wiedererwachen). */
function alsCreature(engine, inst, stand = {}) {
  const c = inst.counters || (inst.counters = {});
  const cd = engine._getCardDB()[inst.name];
  // Spielgestalter 23.12.2026: die erweckte Karte hat wie jede Creature ihren EIGENEN Kontrolleur — wer sie gerade führt (am übernommenen Helden: der Übernehmer). Danach folgt sie
  // nicht mehr dem Helden, sondern wechselt nur wie eine Creature.
  const ktrl = stand.kontrolleur ?? engine.effektiveSeiten(inst).controller;
  c._moanaCreature = true;
  c._cardDataOverride = { ...cd, cardType: `${cd.cardType}/Creature`, hp: CREATURE_HP, level: 0 };
  c.maxHp = stand.maxHp ?? CREATURE_HP;   // engine-direkt-ok: Startwerte (Artifact/Spell zählt ab jetzt als Kreatur mit 50 HP bzw. dem gemerkten Stand)
  c.currentHp = stand.currentHp ?? c.maxHp;   // engine-direkt-ok: wie oben
  if (stand.level) c.level = stand.level;   // stufe-ok: Kreaturen-Level-Zähler auf dem Brett, kein Spell
  delete c._moanaSchlaf;
  if (inst.zone === ZONES.SUPPORT) merkePlatz(engine, inst);
  if (inst.stolenBy == null && inst.zone === ZONES.SUPPORT && Number.isInteger(ktrl) && ktrl >= 0 && ktrl !== engine.physicalSide(inst)) {
    inst.owner = engine.physicalSide(inst);
    inst.controller = ktrl;
    c.crossSideControlled = ktrl;
  }
}

/**
 * Kartendaten, mit denen eine von „Ushabti of the Great Pharaoh" eingelagerte Karte beschworen wird: eine echte Creature wie gedruckt; ein Artifact/Spell, das nur durch Moana eine
 * Creature war, als Creature ohne Level — solange Moanas Effekt wirkt, sonst null (dann ist es keine Creature mehr und bleibt liegen).
 */
function ushabtiKartendaten(engine, inst) {
  const cd = engine._getCardDB()[inst?.name];
  if (!cd || hasCardType(cd, 'Creature')) return cd || null;
  if (!istEquipOderAnhaengsel(cd) || !moanaAktiv(engine)) return null;
  return { ...cd, cardType: 'Creature', hp: CREATURE_HP, level: 0, cost: 0, spellSchool1: null, spellSchool2: null };
}

/** Schlafende Creatures erwachen mit ihrem gemerkten Stand (keine Beschwörung, keine Haken). */
function erwecken(engine) {
  const liste = zuErwecken(engine);
  for (const inst of liste) {
    alsCreature(engine, inst, inst.counters._moanaSchlaf);
    engine.log('moana_creature_wieder', { card: inst.name });
  }
  if (liste.length > 0) engine.sync();
}

/**
 * Erweckte Ausrüstungen, deren Effekte negiert sind (Animal Training, Dark Gear …): auch ihr ATK-/HP-Bonus ruht, solange die Negierung läuft (Spielgestalter 25.12.2026), und kommt danach
 * zurück. Liefert die Karten, deren Stand (`_moanaRuht`) nicht zur Negierung passt.
 */
function zuRuhen(engine) {
  return engine.cardInstances.filter(c => c.zone === ZONES.SUPPORT && (c.counters?._moanaCreature || c.counters?._moanaRuht) && !c.counters._dying
    && !!c.counters.negated !== !!c.counters._moanaRuht && hasCardType(engine._getCardDB()[c.name], 'Artifact'));
}

/** Bonus zurücknehmen bzw. wieder geben — mit denselben Haken wie beim Umhängen (`umzugBeginnen`), nur am selben Platz. */
async function ruheAbgleichen(engine) {
  for (const inst of zuRuhen(engine)) {
    const c = inst.counters, seite = engine.physicalSide(inst);
    if (c.negated) {
      const negiert = c.negated;
      delete c.negated;   // engine-direkt-ok: nur für die Dauer des eigenen Abgangs-Hakens (eine negierte Karte hört ihn sonst nicht)
      try {
        await engine.runHooks('onCardLeaveZone', {
          _onlyCard: inst, card: inst, leavingCard: inst,
          fromZone: 'support', fromOwner: seite, fromHeroIdx: inst.heroIdx, fromZoneSlot: inst.zoneSlot,
          toZone: 'support', isTransfer: true, _skipReactionCheck: true, _equipLostGemeldet: true,
        });
        if (c._atkTraeger) engine.actionRevokeAtkAmTraeger(inst);
        c.atkGranted = 0;
      } finally { c.negated = negiert; }   // engine-direkt-ok: siehe oben
      c._moanaRuht = true;
    } else {
      delete c._moanaRuht;
      await engine.runHooks('onPlay', {
        _onlyCard: inst, playedCard: inst, card: inst, cardName: inst.name, zone: 'support',
        heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot, _skipReactionCheck: true, _isMove: true,
      });
    }
    engine.log('moana_bonus_ruht', { card: inst.name, ruht: !!c._moanaRuht });
    engine.sync();
  }
}

/** Räumt die Zusatzzonen: gleicher Held, erste freie Grundzone (Darion: sein Equip-Stapel), sonst Ablage (keine Niederlage). */
async function raeumen(engine) {
  await zurueckverwandeln(engine);
  erwecken(engine);
  await ruheAbgleichen(engine);
  const liste = zuRaeumen(engine).sort((a, b) => a.zoneSlot - b.zoneSlot);
  for (const inst of liste) {
    if (inst.zone !== ZONES.SUPPORT || !(inst.zoneSlot >= grundZonen(engine.gs.players[engine.physicalSide(inst)], inst.heroIdx))) continue;
    const seite = engine.physicalSide(inst), hi = inst.heroIdx, von = inst.zoneSlot;
    const zonen = engine.gs.players[seite]?.supportZones?.[hi];
    const held = engine.gs.players[seite]?.heroes?.[hi]?.name;
    if (!zonen) continue;
    const pflicht = engine.equipPflichtPlatz(seite, hi, inst.name);
    const gesperrt = engine.isSupportZoneLocked(seite, hi, { cardName: inst.name, via: 'move', instId: inst.id });
    let nach = pflicht;
    for (let z = 0; nach < 0 && !gesperrt && z < grundZonen(engine.gs.players[seite], hi); z++) if (!engine.supportSlotBelegt(seite, hi, z)) nach = z;
    if (nach >= 0 && (zonen[von] || []).includes(inst.name)) {
      // Umzug am selben Helden wie beim Zusammenlegen des Equip-Stapels (Darion): sichtbarer Flug, aber kein Abgang und keine Beschwörung (keine Haken).
      engine.log('moana_insel_umzug', { card: inst.name, hero: held, von, nach });
      engine._broadcastEvent('creature_zone_move', { owner: seite, heroIdx: hi, zoneSlot: von });
      engine.entferneNameAmPlatz(zonen[von], inst);
      engine.sync();
      engine._broadcastEvent('play_card_transfer', {
        sourceOwner: seite, sourceHeroIdx: hi, sourceZoneSlot: von,
        targetOwner: seite, targetHeroIdx: hi, targetZoneSlot: nach,
        cardName: inst.name, duration: 600, particles: null,
      });
      await engine._delay(650);
      engine.zoneEinsetzen(engine.gs.players[seite], hi, nach, inst.name);
      inst.zoneSlot = nach;
      if (pflicht >= 0) engine._stempleStapelNr(inst);
    } else {
      engine.log('moana_insel_ablage', { card: inst.name, hero: held });
      await engine.actionMoveCard(inst, ZONES.DISCARD, -1, -1, { source: MOANA, sourceName: MOANA, ohneNiederlage: true, skipProtection: true });
    }
    engine.sync();
  }
}

/** Reiht das Räumen ein, wenn etwas zu räumen ist (höchstens einmal zugleich). */
function anmelden(engine) {
  if (engine._moanaRaeumenFn && (engine._postChainActions || []).includes(engine._moanaRaeumenFn)) return;
  if (engine._moanaRaeumtGerade || (zuVerwandeln(engine).length === 0 && zuErwecken(engine).length === 0 && zuRuhen(engine).length === 0 && zuRaeumen(engine).length === 0)) return;
  const fn = async () => {
    engine._moanaRaeumtGerade = true;
    try { await raeumen(engine); } finally { engine._moanaRaeumtGerade = false; }
  };
  engine._moanaRaeumenFn = fn;
  engine.queuePostChainAction(fn);
}

module.exports = { umzugBeginnen, MOANA, MAX_PRO_ZUG, istEquipOderAnhaengsel, ushabtiKartendaten, moanaAktiv, restImZug, neueKarteDarf, anlegeZonenZahl, anlegePlaetze, moanaInselOffen, zuVerwandeln, zurueckverwandeln, alsCreature, zuErwecken, erwecken, zuRaeumen, raeumen, anmelden };
