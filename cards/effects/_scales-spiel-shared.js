// ═══════════════════════════════════════════
//  SCALES OF JUSTICE — „play it from your discard pile as if it was part of your hand"
//
//  Dieses Modul rechnet nur: welche Ablagekarten kann der Spieler JETZT wirklich spielen (Stufe/Kosten doppelt) und wohin?
//  Ausgespielt wird über die ganz normalen Spielwege des Servers (`waageSpieleAusfuehren` in server.js): die Wahl landet in `gs._waageSpiele`,
//  der Server legt die Karte als Leihgabe (`_waageLeihe`) auf die Hand und ruft denselben Handler wie beim Handspiel — inklusive Aktions-Ökonomie.
//  Die Prüfungen hier spiegeln die Tore dieser Handler; eine Karte, die der Handler doch ablehnt, geht sofort zurück in die Ablage.
//
//  Ein „Weg" = { art, heroIdx?, zoneSlot?, seite?, aktion? }. `aktion: true` = kostet die Action des Zuges (aus der Main Phase 1 geht es dafür in die
//  Action Phase). Spielgestalter 28.12.2026: ist die Action schon weg, stehen solche Karten nicht zur Wahl — außer sie zählen als zusätzliche Action.
// ═══════════════════════════════════════════

const { loadCardEffect } = require('./_loader');
const { getCardDB } = require('./_card-db');

const MAIN1 = 2, ACTION = 3, MAIN2 = 4;
const AKTIONSKARTEN = new Set(['Attack', 'Spell', 'Creature']);

const unterarten = (cd) => String(cd.subtype || '').toLowerCase().split('/').map(t => t.trim());
const hauptphase = (gs) => gs.currentPhase === MAIN1 || gs.currentPhase === MAIN2;

/** Die Karte liegt für die Dauer von `fn` als Leihgabe am Handende und nicht mehr in der Ablage (reine Probe: kein sync, keine Haken, danach wie zuvor). */
function alsLeihgabe(engine, pi, name, fn) {
  const ps = engine.gs.players[pi];
  const idx = ps.hand.length;
  const alt = ps._waageLeihe;
  const ablage = ps.discardPile, platz = (ablage || []).lastIndexOf(name);
  // Was parallel zur Ablage geführt wird, geht mit: der Zug-Stempel je Eintrag („was not sent there this turn", Teal Fishing Rod) und die Stufenmarken (Rocky Slime).
  const stempel = ps._ablageStamps, marken = engine.gs._stufenMarken && structuredClone(engine.gs._stufenMarken);
  if (platz >= 0) {
    ps.discardPile = ablage.filter((_, i) => i !== platz);   // engine-direkt-ok: reine Probe, der echte Stapel kommt unten unverändert zurück
    if (Array.isArray(stempel)) ps._ablageStamps = stempel.slice(0, ablage.length).filter((_, i) => i !== platz);
  }
  ps.hand.push(name);   // engine-direkt-ok: reine Probe, wird sofort zurückgenommen
  ps._waageLeihe = { ...(alt || {}), [idx]: { name, turn: engine.gs.turn } };
  try { return fn(idx); } finally {
    ps.hand.pop();   // engine-direkt-ok: siehe oben
    if (platz >= 0) { ps.discardPile = ablage; if (stempel) ps._ablageStamps = stempel; else delete ps._ablageStamps; }
    if (marken) {
      engine.gs._stufenMarken = marken;
      for (const feld of ['_handLevelOffsets', '_handLevelOffsetsMarke']) if (ps[feld]) delete ps[feld][idx];
    }
    if (alt) ps._waageLeihe = alt; else delete ps._waageLeihe;
  }
}

/** Gemeinsame Tore der Karten-Sperren (Trank/Potion). */
function kartensperren(engine, pi, name, cd, script) {
  const gs = engine.gs, ps = gs.players[pi];
  if (script.blockedByHandLock && ps.handLocked) return true;
  if (script.blockedByDrawLock && ps.drawLocked) return true;
  if (engine._cardBlockedBySearchLock?.(script, cd, ps, pi)) return true;
  if (script.blockedByPileLock && engine.isPileLockedFor(pi)) return true;
  if (script.blockedBySummonLock && ps.summonLocked) return true;
  return false;
}

// ─────────────────────────── Attack / Spell / Creature ───────────────────────────

/** Ein Held und (bei Creatures) eine Zone: läuft das Spiel jetzt, und kostet es die Action? */
function aktionsWeg(engine, pi, name, cd, idx, held, zoneSlot) {
  const gs = engine.gs;
  const { physOwner, heroIdx } = held;
  const charmedOwner = physOwner !== pi ? physOwner : undefined;
  const pruefe = () => engine.validateActionPlay(pi, name, idx, heroIdx, [cd.cardType], { zoneSlot, charmedOwner, probe: true });
  const sofort = () => {
    const v = pruefe();
    if (!v) return false;
    if (v.isInherentAction || unterarten(cd).includes('reaction')) return true;
    return !!engine.findAdditionalActionForCard(pi, name, heroIdx, physOwner);
  };
  if (sofort()) return { aktion: false };
  if (gs.currentPhase !== MAIN1) return null;
  if (engine.mainActionSpent(pi, heroIdx)) return null;
  gs.currentPhase = ACTION;
  try { return pruefe() ? { aktion: true } : null; }
  finally { gs.currentPhase = MAIN1; }
}

function zauberWege(engine, pi, name, cd, idx) {
  const out = [];
  for (const held of engine.heroesControlledBy(pi)) {
    if (!(held.hero.hp > 0)) continue;
    const w = aktionsWeg(engine, pi, name, cd, idx, held);
    if (w) out.push({ art: 'spell', heroIdx: held.heroIdx, seite: held.physOwner, ...w });
  }
  return out;
}

function kreaturWege(engine, pi, name, cd, idx) {
  const gs = engine.gs, ps = gs.players[pi];
  if (ps.summonLocked || engine.getSummonBlocked(pi).includes(name)) return [];
  const out = [];
  for (const held of engine.heroesControlledBy(pi)) {
    const { physOwner, heroIdx } = held;
    if (!(held.hero.hp > 0) || !engine.isCreatureSummonable(name, physOwner, heroIdx, { beschwoerer: pi })) continue;
    const zonen = gs.players[physOwner].supportZones?.[heroIdx] || [];
    for (let z = 0; z < zonen.length; z++) {
      // Auch der Platz eines Bewohners, wenn die Karte ihn aus der Hand nehmen dürfte (Deepsea-Tausch, Archer of Teocuilatl, 500 Piranhas, Alices geteilte Zone).
      if (!engine._platzStufeOk(pi, name, heroIdx, physOwner, engine.handPlatzArt(pi, name, heroIdx, z, physOwner))) continue;
      const w = aktionsWeg(engine, pi, name, cd, idx, held, z);
      if (w) out.push({ art: 'creature', heroIdx, zoneSlot: z, seite: physOwner, ...w });
    }
  }
  return out;
}

// ─────────────────────────── Surprise, Ability, Potion, Artifact, Aufstieg ───────────────────────────

function surpriseWege(engine, pi, script) {
  if (!hauptphase(engine.gs) || !script?.isSurprise || engine.surprisesLockedFor(pi)) return [];
  const ps = engine.gs.players[pi];
  return (ps.heroes || []).map((h, heroIdx) => ({ h, heroIdx }))
    .filter(({ h, heroIdx }) => h?.name && h.hp > 0 && engine.surpriseKontrolleur(pi, heroIdx) === pi && !(ps.surpriseZones?.[heroIdx] || []).length)
    .map(({ heroIdx }) => ({ art: 'surprise', heroIdx, seite: pi }));
}

function abilityWege(engine, pi, name, cd, script) {
  const gs = engine.gs, ps = gs.players[pi];
  if (!hauptphase(gs)) return [];
  const out = [];
  for (let heroIdx = 0; heroIdx < (ps.heroes || []).length; heroIdx++) {
    const hero = ps.heroes[heroIdx];
    if (!hero?.name || hero.hp <= 0 || engine.heroSideOf(pi, hero) !== pi) continue;
    if (script?.ascendedHeroOnly && getCardDB()[hero.name]?.cardType !== 'Ascended Hero') continue;
    if (engine.heldUnwaehlbar(pi, heroIdx)) continue;
    if (ps.abilityGivenThisTurn?.[heroIdx] && !((ps._bonusAbilityAttachments?.[heroIdx] || 0) > 0)) continue;
    if (script?.canAttachToHero && !script.canAttachToHero(gs, pi, heroIdx, engine)) continue;
    // Gewählt wird nur der Held: ein vorhandener Stapel nimmt die Ability auf, sonst die linkeste freie Ability Zone.
    const zoneSlot = [0, 1, 2].find(z => engine.abilityZielZone(pi, heroIdx, name, { wunschZone: z }) === z);
    if (zoneSlot !== undefined) out.push({ art: 'ability', heroIdx, zoneSlot, seite: pi });
  }
  return out;
}

function trankWege(engine, pi, name, cd, script) {
  const gs = engine.gs, ps = gs.players[pi];
  if (!hauptphase(gs) || gs.potionTargeting || !script?.isPotion || engine.arePotionsLockedFor(pi)) return [];
  if (kartensperren(engine, pi, name, cd, script)) return [];
  try { if (script.canActivate && !script.canActivate(gs, pi, engine)) return []; } catch { return []; }
  return [{ art: 'potion' }];
}

function artefaktWege(engine, pi, name, cd, script, idx) {
  const gs = engine.gs, ps = gs.players[pi];
  if (!hauptphase(gs) || gs.potionTargeting || script?.neverPlayable) return [];
  if (ps._artifactLockTurn === gs.turn || engine.isBorisBlocked(script, pi)) return [];
  if (ps.itemLocked && (ps.hand || []).length < 2) return [];   // Item Lock: die Leihgabe UND eine Karte zum Löschen
  const frei = require('./_free-artifact-shared');
  const art = frei.spielweg(engine, pi, name, { stapel: 'hand', handIdx: idx, mitKosten: true });
  if (art === 'artifact') return [{ art: 'artifact' }];
  const bezahlbar = (heroIdx, seite) => engine.canAffordGold(pi, engine.artifactPlayCost(pi, name, idx, { heroIdx, heroOwner: seite }).cost || 0, name);
  if (art === 'equip') {
    return engine.handEquipPlaetze(pi, name).filter(p => bezahlbar(p.heroIdx, p.side))
      .map(p => ({ art: 'equip', heroIdx: p.heroIdx, zoneSlot: p.slotIdx, seite: p.side }));
  }
  if (art === 'creature') {
    return frei.artefaktKreaturZonen(engine, pi, name).filter(z => bezahlbar(z.heroIdx, z.owner ?? pi))
      .map(z => ({ art: 'equip', heroIdx: z.heroIdx, zoneSlot: z.slotIdx, seite: z.owner ?? pi }));
  }
  return [];
}

/** „Ascend" ist ein Ausspielen: Ascended Heroes (und Hero-Formen) auf einen passenden eigenen bzw. kontrollierten Helden. */
function aufstiegWege(engine, pi, name, cd, script) {
  const gs = engine.gs;
  if (!hauptphase(gs) || engine.namenGesperrt(pi, name)) return [];
  if (cd.cardType === 'Ascended Hero' && engine.aufstiegGesperrt(pi)) return [];
  const out = [];
  for (const { physOwner, heroIdx, hero } of engine.heroesControlledBy(pi)) {
    if (hero.hp <= 0 && !script?.ascendsFromDefeat) continue;
    if (physOwner !== pi && engine.heroImmunGegenEigene(physOwner, heroIdx, pi)) continue;
    const passt = engine.getAscendedFormsFor(hero.name).includes(name);
    let offen = false;
    try {
      if (passt && engine._heroHasAscensionSkip(physOwner, heroIdx) && !engine.isAscensionConditionUnskippable(name)) offen = true;
      else if (typeof script?.ascensionCondition === 'function') offen = !!script.ascensionCondition(gs, pi, heroIdx, engine, physOwner);
      else offen = !!hero.ascensionReady && (hero.ascensionTarget === name || (hero.ascensionTargets || []).includes(name));
    } catch { offen = false; }
    if (offen) out.push({ art: 'ascend', heroIdx, seite: physOwner });
  }
  return out;
}

// ─────────────────────────── Zusammen ───────────────────────────

/** Alle Wege, auf denen `pi` die Ablagekarte `name` als Leihgabe JETZT spielen kann. */
function wege(engine, pi, name) {
  const cd = getCardDB()[name];
  const ps = engine.gs.players[pi];
  if (!cd || !ps || cd.cardType === 'Token') return [];
  const script = loadCardEffect(name);
  if (script?.neverPlayable) return [];
  if (engine.isHandPlayLocked(pi, name) || engine.einmalProSpielVerbraucht(pi, name)) return [];
  const sub = unterarten(cd);
  if (sub.includes('reaction') && !script?.proactivePlay) return [];
  try {
    return alsLeihgabe(engine, pi, name, (idx) => {
      if (cd.cardType === 'Ascended Hero' || (cd.cardType === 'Hero' && script?.plainHeroForm)) return aufstiegWege(engine, pi, name, cd, script);
      if (cd.cardType === 'Hero') return [];
      if (sub.includes('surprise')) return surpriseWege(engine, pi, script);   // auch die Artifact-Surprise (Shield of Wisdom) wird verdeckt gesetzt
      if (cd.cardType === 'Ability') return abilityWege(engine, pi, name, cd, script);
      if (cd.cardType === 'Potion') return trankWege(engine, pi, name, cd, script);
      if (cd.cardType === 'Artifact') return artefaktWege(engine, pi, name, cd, script, idx);
      if (!AKTIONSKARTEN.has(cd.cardType)) return [];
      return cd.cardType === 'Creature' ? kreaturWege(engine, pi, name, cd, idx) : zauberWege(engine, pi, name, cd, idx);
    });
  } catch (err) {
    console.error(`[Scales] Spielprobe ${name}:`, err.message);
    return [];
  }
}

/** Kann `pi` überhaupt Karten aus seiner Ablage nehmen? */
function ablageOffen(engine, pi) {
  return !engine.isDiscardOutHardLocked(pi) && !!engine.pileOutAllowed(pi, 'discard', { sourceOwner: pi });
}

/** Namen der Ablagekarten, die jetzt spielbar sind. */
function kandidaten(engine, pi) {
  const ps = engine.gs.players[pi];
  if (!ps || !ablageOffen(engine, pi)) return [];
  return [...new Set(ps.discardPile || [])].filter(n => wege(engine, pi, n).length > 0);
}

/** Gibt es wenigstens eine? (Aktivierungs-Prüfung: bricht beim ersten Treffer ab.) */
function etwasSpielbar(engine, pi) {
  const ps = engine.gs.players[pi];
  return !!ps && ablageOffen(engine, pi) && [...new Set(ps.discardPile || [])].some(n => wege(engine, pi, n).length > 0);
}

module.exports = { wege, kandidaten, etwasSpielbar };
