'use strict';
// Future Tech Mecha Pilot Heinz: „The once per turn effects of Artifacts equipped to this Hero trigger a second time." — gilt auch für Ausrüstungen, deren „once per turn"-Effekt
// VON SELBST auslöst (Spielgestalter 22.12.2026: Whale Race Boat, The Brewer's Blade …). Per Klick aktivierte laufen über `zweiterEquipLauf` (server.js).
//
// VERTRAG: Das Ausrüstungs-Skript ruft nach dem VOLLZOGENEN ersten Lauf `await zweiterAutoLauf(engine, inst, stempel, lauf)` auf.
//   • `stempel` = [objekt, schlüssel]: die Einmal-pro-Zug-Marke, die für den zweiten Lauf kurz abgenommen wird (oder null). `hoptStempel(gs, key, pi)` baut sie für `claimHOPT`.
//   • `lauf` = derselbe Effekt noch einmal; geschachtelte Aufrufe während des zweiten Laufs tun nichts.
// Nicht dabei: harte Grenzen („This effect can only occur / You can only activate … once per turn": Explosivo's Sword, Rain Viola …), wie bei Future Tech Fists, Crocodile Race
// Boat (danach ist keine Action mehr erlaubt).
// Wirkungen, die sich nicht „noch einmal abspielen" lassen, dürfen in dem Zug ein zweites Mal genutzt werden (Spielgestalter 24.12.2026: „allgemein jede once-per-turn-Wirkung seiner Artifacts"): sie
// fragen `verdoppelt(engine, inst)` für ihren Einmal-Stempel — Cute Crown (zweite Ladung), Bow of the Hunt Goddess, Cool Tech Jetpack, Anti-Magnetic Armor.
const { loadCardEffect } = require('./_loader');

const HEINZ = 'Future Tech Mecha Pilot Heinz';
const hoptStempel = (gs, key, pi) => [gs.hoptUsed || (gs.hoptUsed = {}), `${key}:${pi}`];

/** Trägt ein wirksamer Heinz diese Ausrüstung? */
function verdoppelt(engine, inst) {
  if (!inst || inst.zone !== 'support' || inst.counters?._zweitlauf) return false;
  return loadCardEffect(HEINZ).verdoppeltAusruestung(engine, inst);
}

async function zweiterAutoLauf(engine, inst, stempel, lauf) {
  if (!verdoppelt(engine, inst)) return false;
  inst.counters = inst.counters || {};
  inst.counters._zweitlauf = true;
  const [obj, key] = stempel || [{}, 'x'];
  const alt = obj[key];
  try {
    await loadCardEffect(HEINZ).zeigeZweitenLauf(engine, inst);
    if (inst.zone !== 'support') return false;
    delete obj[key];
    await lauf();
    return true;
  } finally {
    if (alt !== undefined) obj[key] = alt;
    if (inst.counters) delete inst.counters._zweitlauf;
  }
}

module.exports = { zweiterAutoLauf, hoptStempel, verdoppelt };
