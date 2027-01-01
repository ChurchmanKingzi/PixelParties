// ═══════════════════════════════════════════
//  SHARED: „Fern, the Liberated Fairy" — Anlegen / Zurücklegen
//
//  „You may once per turn equip this Hero to another Hero you control as an
//   Artifact OR unequip it and place it back into its original Hero Zone. …
//   When this equipped Artifact would be sent to the discard pile, place this
//   Hero back into its original Hero Zone."
//
//  BAUFORM (Vorbild Initiation Ritual / Tempeluna):
//  • Angelegt liegt Fern als Karte (`counters.treatAsEquip`) in einer Support
//    Zone des Wirts. Die Marke `_fernAusgeruestet` + `_fernHeimIdx` hält den
//    Heimat-Platz fest.
//  • Der Heimat-Heldenplatz wird GELEERT (name '' , hp 0 …) — genau wie der
//    verwaiste Platz bei Initiation Ritual. Ferns Werte (HP, Status, Buffs,
//    Aufstiegsstand …) liegen als Abbild in `hero._fernVakant.snap` und
//    kommen beim Zurücklegen unverändert zurück.
//  • Ein Heldenplatz ohne Namen ist für die Engine „kein Held da": seine
//    Abilities und Ausrüstungen ruhen (`runHooks`-Tor), fallen aber NICHT
//    ab. Anhängsel (Spell-Attachments wie Gathering Storm) laufen dank der
//    Marke `_fernVakant` weiter (Ausnahme im selben Tor), Kreaturen/Token
//    sowieso (eigene Ausnahme dort).
//  • „would be sent to the discard pile": `_actionMoveCardKern` (Zerstören,
//    Ablegen …) und `handleHeroDeathCleanup` (Wirt besiegt) fragen
//    `zurueck`, bevor die Karte in die Ablage geht.
//  • GEWONNENER Effekt (Pseudonia, Night, Dangerous Knowledge, Initiation Ritual; Spielgestalter 31.12.2026): der Erbe legt SICH SELBST an und
//    nimmt sich wieder ab. In der Support Zone liegt SEINE Karte, die als Ausrüstung nur Ferns Effekt trägt (`counters._effectOverride`).
// ═══════════════════════════════════════════

const CARD_NAME = 'Fern, the Liberated Fairy';

/** Ist diese Instanz der ANGELEGTE Fern? */
function istAusgeruestet(inst) {
  return !!inst?.counters?._fernAusgeruestet;
}

/** Freie Plätze, in die Fern bei Wirt `hostIdx` (Brettseite `pi`) passt (Darion: nur der Equip-Stapel). */
function freiePlaetze(engine, pi, hostIdx, name = CARD_NAME) {
  const ps = engine.gs.players[pi];
  const pflicht = engine.equipPflichtPlatz(pi, hostIdx, name);
  if (pflicht >= 0) return [pflicht];
  const out = [];
  for (let si = 0; si < require('./_hooks').grundZonen(ps, hostIdx); si++) {
    if (((ps?.supportZones?.[hostIdx] || [])[si] || []).length === 0) out.push(si);
  }
  return out;
}

/** Die Karte, die sich anlegt: Fern oder der Hero, der ihren Effekt gewonnen hat. */
function kartenName(hero) {
  if (!hero?.name || hero.name === CARD_NAME) return CARD_NAME;
  return hero._shapeshiftBase || (hero._umbenannt?.name === hero.name && hero._umbenannt.karte) || hero.name;
}

/** Lebende Helden, die `pi` KONTROLLIERT und die sich ausrüsten lassen (auch übernommene Gegnerhelden; `seite` = Brettseite), bei denen Fern sich anlegen kann. */
function moeglicheWirte(engine, pi, heimIdx, heimSeite = pi) {
  const out = [], name = kartenName(engine.gs.players[heimSeite]?.heroes?.[heimIdx]);
  if (engine.artifactAnlegenGesperrt(pi) || engine.namenGesperrt(pi, name)) return out;   // „equip this Hero … as an Artifact": nicht nach Boomerang (Entscheidung 169)
  for (const { owner: seite, heroIdx: hi, cardName } of engine.getControlledHeroTargets(pi)) {   // „Hero you control"
    if (seite === heimSeite && hi === heimIdx) continue;
    if (engine.heldUnwaehlbar(seite, hi)) continue;   // Jack nach einem Hero-Kill
    if (seite !== pi && !engine.darfFremdAusruesten(pi, seite, hi)) continue;
    const frei = freiePlaetze(engine, seite, hi, name);
    if (frei.length === 0) continue;
    out.push({ seite, heroIdx: hi, heroName: cardName, slot: frei[0], frei });
  }
  return out;
}

/**
 * Summe der gebuchten ATK-/max-HP-Boni der Karten in dieser Heldenspalte. Mit `vorher` nur die damals gezählten Karten: was noch liegt, zählt mit seinem heutigen Stand (ein Stapel schiebt die
 * Stufen um), dynamische ATK-Karten (Ancient Tech Infinite Energy Core …) mit dem damaligen — sie gleichen sich selbst ab.
 */
function spaltenBoni(engine, seite, heroIdx, vorher = null) {
  const r = { atk: 0, hp: 0, je: {} };
  for (const c of engine.cardInstances) {
    if (c.heroIdx !== heroIdx || engine.physicalSide(c) !== seite || (c.zone !== 'ability' && c.zone !== 'support') || (vorher && !vorher.je[c.id])) continue;
    const atk = vorher && c.counters?._atkDyn ? vorher.je[c.id].atk : (c.counters?.atkGranted || 0), hp = c.counters?.hpGranted || 0;
    r.je[c.id] = { atk, hp }; r.atk += atk; r.hp += hp;   // engine-direkt-ok: nur eine Summe, kein Wert eines Heroes
  }
  return r;
}

/**
 * Fern (Heldenplatz `heimSeite`/`heimIdx`, dauerhaft kontrolliert von `pi`) legt sich an den Wirt `hostIdx` auf Brettseite `hostSeite` (Platz `slot`). Der Aufrufer hat Wirt/Platz geprüft.
 * @returns {Promise<object|null>} die Ausrüstungs-Instanz (oder null)
 */
async function ausruesten(engine, pi, heimIdx, hostIdx, slot, hostSeite = pi, heimSeite = pi) {
  const gs = engine.gs;
  const ps = gs.players[heimSeite];
  const fern = ps?.heroes?.[heimIdx];
  const hps = gs.players[hostSeite];
  const host = hps?.heroes?.[hostIdx];
  if (!fern?.name || fern.hp <= 0 || !host?.name || host.hp <= 0) return null;
  const name = kartenName(fern);

  // Flug Heldenfeld → Support Zone des Wirts (Zustand ändert sich erst danach, wie bei Initiation Ritual).
  engine._broadcastEvent('play_card_transfer', {
    sourceOwner: heimSeite, sourceHeroIdx: heimIdx, sourceZoneSlot: -1,
    targetOwner: hostSeite, targetHeroIdx: hostIdx, targetZoneSlot: slot,
    cardName: fern.name, duration: 1400, particles: 'holy_revival',
  });
  await engine._delay(1200);
  if (!fern.name || fern.hp <= 0 || !host.name || host.hp <= 0) return null;   // während des Flugs besiegt/gelöscht
  if (!freiePlaetze(engine, hostSeite, hostIdx, name).includes(slot)) return null;

  // Abbild, dann den Heimat-Platz leeren (wie Initiation Ritual: der Platz bleibt verwaist, solange Fern Ausrüstung ist).
  const snap = Object.assign({}, fern);
  const boni = spaltenBoni(engine, heimSeite, heimIdx);
  fern.name = '';
  fern.hp = 0;   // engine-direkt-ok: Heldenplatz räumen (Fern wird zur Ausrüstung), kein Wert eines Helden im Spiel
  fern.maxHp = 0;   // engine-direkt-ok: wie oben
  fern.atk = 0;   // engine-direkt-ok: wie oben
  fern.baseAtk = 0;   // engine-direkt-ok: wie oben
  fern.statuses = {}; delete fern._ruhendeStatus;
  fern.buffs = {};
  fern._fernVakant = { snap, hostIdx, boni };

  engine.zoneEinsetzen(hps, hostIdx, slot, name);   // dazulegen: bei Darion liegen dort schon seine Artifacts
  engine.sync();
  const inst = engine._trackCard(name, hostSeite, 'support', hostIdx, slot);
  inst.counters = inst.counters || {};
  if (name !== CARD_NAME) inst.counters._effectOverride = CARD_NAME;   // als Artifact wirkt der Erbe nur wie Fern
  inst.counters.treatAsEquip = true;   // Equipment-Artifact für die ganze Engine (zerstörbar) + Hooks aus der Support Zone
  inst.counters._fernAusgeruestet = true;
  inst.counters._fernHeimIdx = heimIdx;
  inst.counters._fernHeimSeite = heimSeite;   // „its original Hero Zone" bleibt dieselbe, auch wenn ein Dieb die Ausrüstung umhängt (Treasure Theft)
  setzeKontrolleur(engine, inst, pi);

  engine._broadcastEvent('play_zone_animation', {
    type: 'gold_sparkle', owner: hostSeite, heroIdx: hostIdx, zoneSlot: -1,
  });
  await engine.runHooks('onCardEnterZone', {
    enteringCard: inst, toZone: 'support', toHeroIdx: hostIdx,
    _skipReactionCheck: true,
    _anhaengselAnleger: pi,   // Equip-Fenster (Afflicted Pests, LOCUST, Anti Magic Enchantment …) wie bei Initiation Ritual
  });
  if (inst.zone === 'support') await engine._checkSurpriseOnPlacement(pi, inst, 'support');
  engine.log('fern_liberated_equip', { player: gs.players[pi].username, host: host.name, slot });
  engine.sync();
  return inst;
}

/**
 * Spielgestalter 23.12.2026: Der angelegte Fern bleibt unter der Kontrolle SEINES Beherrschers, nicht des Wirts — nur er darf ihn von Hand lösen (wechselt der Wirt den Kontrolleur, legt sich Fern ab: `abgleichen`, Nr. 120)
 * (`equipEffektNachKartenkontrolle` im Skript), und unter ihm steht Fern nach der Heimkehr wieder. Sein Schutz gilt dagegen immer dem Wirt.
 * Gemerkt wird das an der Karte selbst (`engine.kontrolleurVon(inst)`: `controller`, auf fremder Brettseite dazu `counters.crossSideControlled`).
 */
function setzeKontrolleur(engine, inst, pi) {
  delete inst.counters.crossSideControlled;
  inst.controller = pi;
  engine.markiereSeitenfremd(inst, pi);
  inst.originalOwner = inst.counters._fernHeimSeite;   // ein Held gehört immer dem Spieler seiner Spalte
}

/**
 * Nach dem Umhängen (`actionTransferAttachment`): Nur wer ihn von einem Hero nimmt, den ein anderer kontrolliert, übernimmt Fern (Treasure Theft, Loot the Princess, LOCUST …).
 * Umhängen zwischen Heroes desselben Spielers (Slippery Fridge, Arms Trade, Inheritance Ceremony) ändert seinen Kontrolleur nicht.
 */
function nachUmhaengen(engine, inst, vorher, quellKontrolle, zielKontrolle) {
  setzeKontrolleur(engine, inst, quellKontrolle !== zielKontrolle ? zielKontrolle : vorher);
}

/** Der Heimplatz `seite`/`heimIdx` steht leer und seine dauerhafte Übernahme endet (Mind Control verlässt ihn …): der angelegte Fern gehört wieder seinem Besitzer. */
function kontrolleZurueck(engine, seite, heimIdx) {
  const inst = engine.cardInstances.find(c => istAusgeruestet(c) && c.zone === 'support' && c.counters._fernHeimSeite === seite && c.counters._fernHeimIdx === heimIdx);
  if (!inst || engine.kontrolleurVon(inst) === seite) return false;
  setzeKontrolleur(engine, inst, seite);
  engine.sync();
  return true;
}

/**
 * Der angelegte Fern geht zurück in seine Heldenzone („unequip" oder „would be sent to the discard pile").
 * @param opts.grund   `_equipGrund` für `onEquipLost` ('unequipped' | 'hostDefeated' | 'discard')
 * @param opts.ohneFlug  true: kein Flug (Heldentod-Aufräumen)
 * @returns {Promise<boolean>} false = kein Zurücklegen möglich (Heimplatz belegt/verschwunden) — der Aufrufer legt dann wie gewohnt ab
 */
async function zurueck(engine, inst, opts = {}) {
  if (!istAusgeruestet(inst) || inst.zone !== 'support') return false;
  const gs = engine.gs;
  const pi = inst.counters._fernHeimSeite ?? inst.owner;
  const seite = inst.heroOwner ?? engine.physicalSide(inst);   // Brettseite des Wirts (gestohlen: beim Gegner; während der Aktivierung am übernommenen Helden kippt der Server `owner`, `heroOwner` bleibt)
  const ps = gs.players[pi];
  const heimIdx = inst.counters._fernHeimIdx;
  const heim = ps?.heroes?.[heimIdx];
  const snap = heim?._fernVakant?.snap, boni = heim?._fernVakant?.boni;
  if (!heim || heim.name || !snap) {
    // Heimplatz belegt oder verschwunden: Fern ist kein Rückweg mehr offen → normale Ablage.
    if (heim?._fernVakant) delete heim._fernVakant;
    delete inst.counters._fernAusgeruestet;
    return false;
  }
  const hostIdx = inst.heroIdx;
  const slot = inst.zoneSlot;
  const kontrolleur = engine.kontrolleurVon(inst);   // vor den Abgangs-Haken gelesen

  // Die Karte verlässt die Ausrüstung: alle Equip-Beobachter hören den Abgang (wie bei jeder Ausrüstung).
  await engine.runHooks('onCardLeaveZone', {
    _onlyCard: inst, card: inst, leavingCard: inst,
    fromZone: 'support', toZone: 'hero', fromHeroIdx: hostIdx, fromOwner: inst.owner, fromZoneSlot: slot ?? -1,
    _equipGrund: opts.grund || 'unequipped',
    _bypassDeadHeroFilter: true,
  });
  // Ein Abgangs-Haken kann die Karte inzwischen umgeleitet haben.
  if (inst.zone !== 'support' || !istAusgeruestet(inst)) return false;

  if (!opts.ohneFlug) {
    engine._broadcastEvent('play_card_transfer', {
      sourceOwner: seite, sourceHeroIdx: hostIdx, sourceZoneSlot: slot,
      targetOwner: pi, targetHeroIdx: heimIdx, targetZoneSlot: -1,
      cardName: inst.name, duration: 1400, particles: 'holy_revival',
    });
    await engine._delay(1200);
    if (heim.name) return false;   // der Platz wurde im Flug belegt
  }

  // Aus der Support Zone nehmen …
  const arr = (gs.players[seite]?.supportZones?.[hostIdx] || [])[slot] || [];
  engine.entferneNameAmPlatz(arr, inst);
  engine._untrackCard(inst.id);

  // … und den Helden mit allen gemerkten Werten zurückholen (gleiches Objekt: Verweise anderer Stellen bleiben gültig).
  for (const k of Object.keys(heim)) delete heim[k];
  Object.assign(heim, snap);
  // Bonuskarten (Fighting, Toughness, Lunatic Cycle …), die in der Zwischenzeit aus ihrer Spalte entfernt wurden: ihre Rücknahme traf den leeren Platz, hier wird sie nachgeholt.
  if (boni) {
    const jetzt = spaltenBoni(engine, pi, heimIdx, boni);
    if (boni.atk > jetzt.atk) engine._applyHeroAtkDelta(heim, pi, heimIdx, jetzt.atk - boni.atk);   // engine-direkt-ok: Rücknahme eines gebuchten Kartenbonus, kein ATK-Verlust durch einen Effekt
    if (boni.hp > jetzt.hp) engine.decreaseMaxHp(heim, boni.hp - jetzt.hp, { alsoReduceCurrent: true });
  }
  if (engine.heroSideOf(pi, heim) !== kontrolleur) {
    if (kontrolleur === pi) await engine.actionReturnHeroControl(pi, heimIdx, { sourceName: CARD_NAME });
    else await engine.actionTakeHeroPermanently(kontrolleur, pi, heimIdx, { sourceName: CARD_NAME, ohneSchutz: true });
  }
  engine._broadcastEvent('play_zone_animation', {
    type: 'gold_sparkle', owner: pi, heroIdx: heimIdx, zoneSlot: -1,
  });
  require('./the-sun-sword').abgleichen(engine);
  await engine._processBuffExpiry({ nurHeld: heim });   // was in der Zwischenzeit ausgelaufen wäre, endet jetzt
  engine.log('fern_liberated_unequip', { player: gs.players[kontrolleur]?.username, hero: heim.name, grund: opts.grund || 'unequipped' });
  engine.sync();
  return true;
}

/**
 * Der angelegte Fern, dessen Heimplatz `seite`/`heimIdx` ist, kommt in seine Heldenzone zurück, weil ein Effekt den HERO dort verlangt (Rückgabe von Open Invitation, Abstieg durch
 * ???, the Throne Robber). @returns {Promise<boolean>} true = er liegt wieder dort
 */
async function heimholen(engine, seite, heimIdx) {
  const inst = engine.cardInstances.find(c => istAusgeruestet(c) && c.zone === 'support' && c.counters._fernHeimSeite === seite && c.counters._fernHeimIdx === heimIdx);
  return !!inst && await zurueck(engine, inst, { grund: 'unequipped' });
}

/**
 * ★ Nr. 120: Gehört der Hero, an dem Fern liegt, nicht mehr Ferns Spieler (Übernahme, Ende einer Leihe, Rückgabe …), legt sie sich sofort selbst ab und steht wieder in ihrer Hero Zone.
 * Läuft bei jedem gemeldeten Kontrollwechsel (`runHooks`: onTakeControl/onControlReturned), bei Love Shot (ohne Meldung) und wenn Fern selbst den Kontrolleur wechselt.
 */
async function abgleichen(engine) {
  for (const inst of engine.cardInstances.filter(c => istAusgeruestet(c) && c.zone === 'support')) {
    const seite = engine.physicalSide(inst);
    const wirt = engine.gs.players[seite]?.heroes?.[inst.heroIdx];
    if (wirt?.name && inst.zone === 'support' && engine.heroSideOf(seite, wirt) !== engine.kontrolleurVon(inst)) await zurueck(engine, inst, { grund: 'unequipped' });
  }
}

/** Führt `pi` einen angelegten, lebenden Fern? Er bleibt sein Hero: der Spieler hat nicht verloren (Nr. 120). */
function haeltAmLeben(engine, pi) {
  return engine.cardInstances.some(c => istAusgeruestet(c) && c.zone === 'support' && engine.kontrolleurVon(c) === pi
    && (engine.gs.players[c.counters._fernHeimSeite]?.heroes?.[c.counters._fernHeimIdx]?._fernVakant?.snap?.hp ?? 0) > 0);
}

module.exports = { abgleichen, haeltAmLeben, CARD_NAME, istAusgeruestet, heimholen, freiePlaetze, moeglicheWirte, ausruesten, zurueck, nachUmhaengen, kontrolleZurueck };
