'use strict';
// ═══════════════════════════════════════════
//  GETEILT: Einfrieren (v1317)
//
//  Aus Iceage herausgeloest, damit Iceage, Cold-Hearted Yuki-Onna und
//  Heart of Ice DIESELBE Auslegung benutzen:
//    • `gegnerZiele(engine, oi)` — „all targets your opponent controls":
//      lebende Helden + Kreaturen (keine Ausruestung, keine Abilities).
//    • `einfrieren(engine, ziel, { dauer, appliedBy, source })` — Helden
//      ueber `addHeroStatus`, Kreaturen ueber `applyCreatureStatus`, beide
//      mit Urheber. Immunitaeten (freeze_immune, immune …) greifen dort.
//    • `frostVerlaengern(ziel, plus)` — „Frozen for N additional turns":
//      Helden `statuses.frozen.duration`, Kreaturen `counters.frozenDuration`
//      (fehlend = 1, wie im Abbau am Zugende).
//    • `eisblockAnimation(engine, oi, ziele)` — ALLE Ziele gleichzeitig
//      (Als Regel 22.9.), `ice_encase` samt Klang.
// ═══════════════════════════════════════════

function gegnerZiele(engine, oi) {
  const gs = engine.gs;
  const out = [];
  // Kontrolle statt Seite (Styx 28.9.): ein Held, den der Spieler selbst
  // gerade kontrolliert, steht physisch beim Gegner, ist aber kein
  // gegnerisches Ziel — und umgekehrt. `owner` bleibt die physische Seite.
  for (let p = 0; p < (gs.players || []).length; p++) {
    const helden = gs.players[p]?.heroes || [];
    for (let hi = 0; hi < helden.length; hi++) {
      const h = helden[hi];
      if (!h?.name || h.hp <= 0 || engine.heroSideOf(p, h) !== oi) continue;
      out.push({ type: 'hero', owner: p, heroIdx: hi, name: h.name });
    }
  }
  for (const inst of engine.cardInstances) {
    if ((inst.controller ?? inst.owner) !== oi || inst.zone !== 'support') continue;
    if (engine.isEquipInZone(inst.name, inst)) continue;
    const cd = engine.getEffectiveCardData(inst);
    if (!cd || !engine.isChoosableAsCreature(inst, cd)) continue;   // "all targets": Tokens/Artifact Creatures zaehlen (Als Sweep 9.10.)
    // `owner` = physische Seite (fuer Animationen): gestohlene Kreaturen
    // bleiben beim Besitzer stehen, dauerhaft versetzte beim Kontrolleur.
    const seite = inst.stolenBy != null ? inst.owner : (inst.controller ?? inst.owner);
    out.push({ type: 'creature', owner: seite, inst, heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot, name: inst.name });
  }
  return out;
}

// `festesZiel`: das Ziel steht fest (Vergeltung gegen den Angreifer, Heart of Ice) —
// Submerged/Stealth & Co. („solange es andere Ziele gibt") schuetzen dann nicht (Als Ruling 9.10.).
async function einfrieren(engine, ziel, { dauer = 1, appliedBy = -1, source = null, festesZiel = false } = {}) {
  const gs = engine.gs;
  if (ziel.type === 'hero') {
    const h = gs.players[ziel.owner]?.heroes?.[ziel.heroIdx];
    if (!h?.name || h.hp <= 0) return false;
    await engine.addHeroStatus(ziel.owner, ziel.heroIdx, 'frozen', { duration: dauer, appliedBy, source, ...(festesZiel ? { festesZiel: true } : {}) });
    return !!h.statuses?.frozen;
  }
  if (!ziel.inst || ziel.inst.zone !== 'support') return false;
  const ok = await engine.applyCreatureStatus(ziel.inst, 'frozen', { sourceOwner: appliedBy, duration: dauer, source });
  return ok !== false && !!ziel.inst.counters?.frozen;
}

function istGefroren(engine, ziel) {
  if (ziel.type === 'hero') return !!engine.gs.players[ziel.owner]?.heroes?.[ziel.heroIdx]?.statuses?.frozen;
  return !!(ziel.inst && ziel.inst.zone === 'support' && ziel.inst.counters?.frozen);
}

function frostVerlaengern(engine, ziel, plus) {
  if (ziel.type === 'hero') {
    const fr = engine.gs.players[ziel.owner]?.heroes?.[ziel.heroIdx]?.statuses?.frozen;
    if (!fr) return false;
    if (typeof fr === 'object') fr.duration = (fr.duration || 1) + plus;
    else {
      const neu = engine.gs.players[ziel.owner].heroes[ziel.heroIdx].statuses.frozen = { duration: 1 + plus };   // engine-direkt-ok: Form-Normalisierung eines liegenden Frosts (Altform `true`) beim Verlängern
      engine._heldenStatusVerursacher(neu, {});   // v1399: laufende Effektquelle
    }
    return true;
  }
  const c = ziel.inst?.counters;
  if (!c?.frozen) return false;
  c.frozenDuration = (c.frozenDuration || 1) + plus;
  return true;
}

/**
 * ALLE Gefrorenen auf dem Brett, beide Seiten — Helden (lebend) und Kreaturen (Support Zones, aufgedeckt, nicht Ausruestung):
 * `[{ type: 'hero'|'creature', owner (physische Seite), heroIdx, slotIdx (-1 beim Helden), obj (Held bzw. Instanz), name }]`.
 * Frost Breaker und The Melting.
 */
function alleGefrorenen(engine) {
  const gs = engine.gs;
  const out = [];
  for (let p = 0; p < (gs.players || []).length; p++) {
    const helden = gs.players[p]?.heroes || [];
    for (let hi = 0; hi < helden.length; hi++) {
      const h = helden[hi];
      if (h?.name && h.hp > 0 && h.statuses?.frozen) out.push({ type: 'hero', owner: p, heroIdx: hi, slotIdx: -1, obj: h, name: h.name });
    }
  }
  for (const inst of engine.cardInstances) {
    if (inst.zone !== 'support' || inst.faceDown || !inst.counters?.frozen) continue;
    if (engine.isEquipInZone(inst.name, inst)) continue;
    const cd = engine.getEffectiveCardData(inst);
    if (!cd || !engine.isChoosableAsCreature(inst, cd)) continue;
    const seite = inst.stolenBy != null ? inst.owner : (inst.controller ?? inst.owner);
    out.push({ type: 'creature', owner: seite, heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot, obj: inst, name: inst.name });
  }
  return out;
}

function eisblockAnimation(engine, ziele) {
  for (const z of ziele) {
    engine._broadcastEvent('play_zone_animation', {
      type: 'ice_encase', owner: z.owner, heroIdx: z.heroIdx, zoneSlot: z.type === 'hero' ? -1 : z.slotIdx,
    });
  }
}

module.exports = { gegnerZiele, einfrieren, istGefroren, frostVerlaengern, eisblockAnimation, alleGefrorenen };
