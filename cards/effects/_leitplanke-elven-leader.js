// ═══════════════════════════════════════════
//  CPU-LEITPLANKE: Elven Leader zuletzt (nach allen Beschwörungen)
//
//  Gilt für jedes Deck, das "Elven Leader" spielt. Leader: „You may once per
//  turn choose a target and deal 50 damage to it. Repeat this effect as many
//  times as you control Creatures other than this one." — sein Effekt wird
//  mit jeder eigenen Kreatur stärker. Vorgabe des Spielgestalters:
//
//    Elven Leader erst einsetzen, wenn so viele Kreaturen wie möglich liegen:
//    NACH allen eigenen Beschwörungen dieses Zuges (Aggressive Town Guard,
//    Elven Archer, Elven Druid, Psychic Scout …), aber VOR Effekten, die
//    eigene Kreaturen opfern.
//
//  Umsetzung:
//    veto 'kreaturEffekt'  Elven Leader wartet,
//                          · in Main Phase 1, solange eine Kreatur der Hand noch in der
//                            Action Phase beschworen werden kann,
//                          · in jeder Main Phase, solange eine Zusatz-Beschwörung offen ist:
//                            Kreatur der Hand, deren Beschwörung gerade als Zusatzaktion zählt
//                            (`inherentAction`), Elven Druid (Elven-Kreatur aus dem Deck),
//                            Psychic Scout (Lv-0-Kreatur der Hand) — jeweils nur mit freier Zone.
//                          Beschwörungen, die selbst opfern, zählen nicht (sie halten die
//                          Zahl nicht hoch und würden sonst gegenseitig warten).
//    veto (alle Arten)     Solange ein eigener Leader in dieser Main Phase feuern kann, wartet jede
//                          Aktion, die eigene Kreaturen opfert (Kartentext „sacrifice a …", „by
//                          sacrificing"; auch Fähigkeiten wie Occultism). In der Action Phase nicht —
//                          dort kann der Leader ohnehin nicht feuern, und die Aktion ginge verloren.
//    vorrang               Die offenen Zusatz-Beschwörungen (damit sie wirklich kommen) und
//                          danach der Leader selbst (am Wert-Gate vorbei).
//    ziel                  Maya, the Nature Fairy (+50 HP bei jeder Beschwörung) wählt einen eigenen
//                          Elven Leader, solange einer unter 150 HP hat (Vorgabe: „bis er 150 hat").
//                          Bei mehreren den mit den meisten HP unter der Marke — erst einen fertig
//                          machen. Ohne solchen Leader entscheiden Karte, Plan und gelernte Werte.
// ═══════════════════════════════════════════

'use strict';

const LEADER = 'Elven Leader';
const DRUID = 'Elven Druid';
const SCOUT = 'Psychic Scout';
const RIDER = 'Elven Rider';

const MAYA = 'Maya, the Nature Fairy';
const MAYA_ZIEL_HP = 150;

const VORRANG_BESCHWOERUNG = 2;
const VORRANG_LEADER = 1;

const MAIN1 = 2, MAIN2 = 4;

const cardDB = (engine) => (typeof engine._getCardDB === 'function' ? engine._getCardDB() : {}) || {};
const istKreatur = (cd) => !!cd && String(cd.cardType || '').split('/').includes('Creature');
const istElven = (name) => /\bElven\b/.test(String(name || ''));

let _loader = null;
function skript(name) {
  try { _loader ||= require('./_loader'); return _loader.loadCardEffect(name) || null; } catch { return null; }
}

function gilt(engine, pi) {
  const ps = engine.gs?.players?.[pi];
  if (!ps) return false;
  if ([...(ps.mainDeck || []), ...(ps.hand || [])].includes(LEADER)) return true;
  // Auch wenn alle Leader schon liegen (Maya-Ziel, Opfer-Sperre).
  return (engine.cardInstances || []).some(c => c && c.zone === 'support' && !c.faceDown && c.name === LEADER && (c.controller ?? c.owner) === pi);
}

// ── Opfer-Erkennung (Kartentext) ──────────────────────────────────
const _opfert = new Map();
/** Opfert diese Karte/dieser Effekt beim Einsatz eigene Kreaturen? („sacrifice a Creature …", „by sacrificing …"; nicht „when you would sacrifice …") */
function opfert(engine, name) {
  if (!name) return false;
  if (_opfert.has(name)) return _opfert.get(name);
  const text = String(cardDB(engine)[name]?.effect || '');
  let ja = /\bby sacrificing\b/i.test(text);
  if (!ja) {
    const re = /\bsacrifice (a|an|another|this|all|up to|\d+|one|two|three)\b[^.]{0,60}\b(Creature|Creatures|target|targets)\b/gi;
    let m;
    while ((m = re.exec(text))) {
      const davor = text.slice(Math.max(0, m.index - 16), m.index).toLowerCase();
      if (/would |when you |whenever you |if you /.test(davor)) continue;
      ja = true;
      break;
    }
  }
  _opfert.set(name, ja);
  return ja;
}

// ── Lage ──────────────────────────────────────────────────────────
function eigeneLeader(engine, pi) {
  return (engine.cardInstances || []).filter(c => c && c.zone === 'support' && c.name === LEADER
    && (c.controller ?? c.owner) === pi && !c.faceDown);
}
/** Kann dieser Leader in diesem Zug noch feuern (keine Beschwörungskrankheit, Effekt frei)? */
function leaderBereit(engine, inst) {
  const gs = engine.gs;
  if (engine.beschwoerungsSchlaf?.(inst) ?? (inst.turnPlayed === gs.turn && !inst.counters?._hasHaste)) return false;
  try { if (typeof engine.creatureEffectStillAvailable === 'function') return !!engine.creatureEffectStillAvailable(inst); } catch { return false; }
  return true;
}
function bereiteLeader(engine, pi) {
  const ph = engine.gs.currentPhase;
  if (ph !== MAIN1 && ph !== MAIN2) return [];
  return eigeneLeader(engine, pi).filter(l => leaderBereit(engine, l));
}

function heldBereit(engine, pi, hi) {
  const h = engine.gs.players[pi]?.heroes?.[hi];
  return !!h?.name && h.hp > 0 && !h.statuses?.frozen && !h.statuses?.stunned;
}
/** Kann Held `hi` von `pi` die Kreatur `name` jetzt beschwören (Stufe, Karten-Bedingung, freie Zone)? */
function heldKannBeschwoeren(engine, pi, hi, name) {
  const cd = cardDB(engine)[name];
  if (!istKreatur(cd) || !heldBereit(engine, pi, hi)) return false;
  try { if (engine.heroMeetsLevelReq && !engine.heroMeetsLevelReq(pi, hi, cd)) return false; } catch { return false; }
  try { if (engine.isCreatureSummonable && !engine.isCreatureSummonable(name, pi, hi)) return false; } catch { return false; }
  try {
    if (typeof engine.beschwoerZonenFuer === 'function') {
      return engine.beschwoerZonenFuer(pi, name, { seite: pi, heroIdx: hi, nurBasis: true, namedHeroesOnly: true }).length > 0;
    }
  } catch { return false; }
  return (engine.gs.players[pi]?.supportZones?.[hi] || []).some(s => !s || s.length === 0);
}
function irgendeinHeldKann(engine, pi, name) {
  return (engine.gs.players[pi]?.heroes || []).some((_, hi) => heldKannBeschwoeren(engine, pi, hi, name));
}
/** Normale Beschwörung aus der Hand (Kreatur, kein Opfer, nicht „nur durch eigenen Effekt"). */
function handBeschwoerbar(engine, pi, name) {
  if (name === RIDER || opfert(engine, name)) return false;
  return irgendeinHeldKann(engine, pi, name);
}

/** Kreaturen der Hand, deren Beschwörung gerade als Zusatzaktion zählt (Aggressive Town Guard, Elven Archer …). */
function offeneZusatzKarten(engine, pi) {
  const ps = engine.gs.players[pi];
  if (!ps || ps.summonLocked) return [];
  const out = [];
  for (const name of new Set(ps.hand || [])) {
    if (name === RIDER || opfert(engine, name)) continue;
    const sc = skript(name);
    if (typeof sc?.inherentAction !== 'function') continue;
    const heroes = ps.heroes || [];
    for (let hi = 0; hi < heroes.length; hi++) {
      let zusatz = false;
      try { zusatz = !!sc.inherentAction(engine.gs, pi, hi, engine); } catch { zusatz = false; }
      if (zusatz && heldKannBeschwoeren(engine, pi, hi, name)) { out.push(name); break; }
    }
  }
  return out;
}
/** Eigene Kreaturen, deren Effekt jetzt noch eine Kreatur beschwört (Elven Druid, Psychic Scout). */
function offeneBeschwoerEffekte(engine, pi) {
  const ps = engine.gs.players[pi];
  if (!ps || ps.summonLocked) return [];
  const db = cardDB(engine);
  const out = [];
  for (const inst of engine.cardInstances || []) {
    if (!inst || inst.zone !== 'support' || (inst.controller ?? inst.owner) !== pi || inst.faceDown) continue;
    if (inst.name !== DRUID && inst.name !== SCOUT) continue;
    if (!leaderBereit(engine, inst)) continue;   // gleiche Prüfung: Krankheit, Sperre, Karten-Gate
    const hi = inst.heroIdx;
    let ok = false;
    if (inst.name === DRUID) {
      ok = (ps.mainDeck || []).some(n => istElven(n) && n !== DRUID && n !== RIDER && istKreatur(db[n]) && heldKannBeschwoeren(engine, pi, hi, n));
    } else {
      // Stufen-Regel: „level 0" heißt die AKTUELLE Stufe der Handkopie (wie `psychic-scout.js`)
      ok = (ps.hand || []).some((n, hIdx) => istKreatur(db[n]) && engine.aktuelleStufe(db[n], pi, { handIdx: hIdx }) === 0 && n !== RIDER && !opfert(engine, n) && heldKannBeschwoeren(engine, pi, hi, n));
    }
    if (ok) out.push(inst);
  }
  return out;
}
/** Steht in diesem Zug noch eine Beschwörung aus, die der Leader abwarten soll? */
function beschwoerungOffen(engine, pi) {
  const ps = engine.gs.players[pi];
  if (offeneZusatzKarten(engine, pi).length > 0 || offeneBeschwoerEffekte(engine, pi).length > 0) return true;
  // Main Phase 1: die Action Phase kommt noch — eine Kreatur der Hand kann dort beschworen werden.
  if (engine.gs.currentPhase === MAIN1 && !ps?.summonLocked) {
    return [...new Set(ps?.hand || [])].some(n => handBeschwoerbar(engine, pi, n));
  }
  return false;
}

// ── Veto / Vorrang ────────────────────────────────────────────────
function veto(engine, pi, aktion) {
  const name = aktion?.cardName;
  if (aktion?.art === 'kreaturEffekt' && name === LEADER) return beschwoerungOffen(engine, pi);
  // Opfern eigener Kreaturen erst, wenn kein eigener Leader mehr feuern kann.
  if (name !== LEADER && opfert(engine, name) && bereiteLeader(engine, pi).length > 0) return true;
  return false;
}

function vorrang(engine, pi, aktion) {
  if (bereiteLeader(engine, pi).length === 0) return 0;
  const name = aktion?.cardName;
  if (aktion?.art === 'karte' && offeneZusatzKarten(engine, pi).includes(name)) return VORRANG_BESCHWOERUNG;
  if (aktion?.art === 'kreaturEffekt') {
    if ((name === DRUID || name === SCOUT) && offeneBeschwoerEffekte(engine, pi).some(i => !aktion.inst || i.id === aktion.inst.id)) return VORRANG_BESCHWOERUNG;
    if (name === LEADER && !beschwoerungOffen(engine, pi)) return VORRANG_LEADER;
  }
  return 0;
}

// ── Maya: HP auf den Leader ───────────────────────────────────────
function leaderHp(engine, inst) {
  return inst?.counters?.currentHp ?? cardDB(engine)[inst?.name]?.hp ?? 0;
}
function zielVon(validTargets, inst) {
  return (validTargets || []).find(x => x && x.type !== 'hero' && (x.cardInstance?.id === inst.id
    || (!x.cardInstance && x.cardName === inst.name && x.heroIdx === inst.heroIdx && (x.slotIdx ?? x.zoneSlot) === inst.zoneSlot)));
}
function ziel(engine, pi, { validTargets, config } = {}) {
  if (!Array.isArray(validTargets) || validTargets.length === 0) return undefined;
  // Die Schüsse selbst verteilt der gemeinsame Trefferplan (erst was besiegt werden kann, dann nach Gefahr).
  if ((config?.title || config?.source) === LEADER) { const m = /(\d+) hits? remaining/i.exec(config.description || ''); return require('./_treffer-plan').naechstes(engine, pi, validTargets, m ? +m[1] : 1); }
  if ((config?.title || config?.source) !== MAYA) return undefined;
  const kandidaten = eigeneLeader(engine, pi)
    .map(l => ({ l, hp: leaderHp(engine, l), t: zielVon(validTargets, l) }))
    .filter(k => k.t && k.t.owner === pi && k.hp > 0 && k.hp < MAYA_ZIEL_HP)
    .sort((a, b) => b.hp - a.hp);
  if (kandidaten.length === 0) return undefined;
  if (!engine._inMctsSim && typeof engine.log === 'function') {
    try { engine.log('cpu_leitplanke', { leitplanke: 'elven-leader', karte: MAYA, ziel: LEADER }); } catch { /* Log ist Beiwerk */ }
  }
  return [kandidaten[0].t.id];
}

module.exports = {
  name: 'elven-leader',
  gilt,
  veto,
  vorrang,
  ziel,
  // Bausteine (Tests)
  opfert,
  beschwoerungOffen,
  offeneZusatzKarten,
  offeneBeschwoerEffekte,
};
