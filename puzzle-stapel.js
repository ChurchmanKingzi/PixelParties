'use strict';
// ═══════════════════════════════════════════════════════════════════
//  ★ PUZZLE-DATEN: EIN STAPEL JE ABILITY UND HELD (2.12.2026)
//
//  Regel im Spiel (`engine.abilityZielZone` / `abilityZielOrt`, `cards/effects/_engine.js`): Hat ein Held eine Ability schon, kommt
//  jede weitere Kopie auf GENAU diesen Stapel (Level + 1, hoechstens 3) — nie in eine eigene Zone, auch nicht ueber Support Zonen
//  hinweg (Xal, Xalibur). Zwei gleichnamige Startfaehigkeiten liegen ebenso als EIN Stapel (Level 2).
//
//  Im Puzzle-Format ist `players[i].abilityZones[heldIdx]` eine Liste von Zonen, jede ein Stapel (Liste von Namen). Der Editor liess
//  bisher „oberste Kopie in eine leere Zone ziehen" zu; so entstanden Puzzles mit `[['Creativity'], ['Creativity'], []]` — im Spiel
//  zaehlte die Ability dann als Level 1 (`abilityStapelEintrag` findet nur den ersten Stapel) und belegte eine Zone zu viel.
//
//  `abilityStapelZusammenlegen` legt solche Stapel beim Laden (`createPuzzleGame`) und beim Export (`export_puzzle`) zusammen:
//  Ziel ist der ERSTE Stapel des Namens (echte Ability Zonen vor Support Zonen), die spaeteren werden in Reihenfolge angehaengt
//  (eine Performance obenauf wandert mit). Mehr als 3 Kopien kann es im Spiel nicht geben: der Ueberschuss bleibt liegen und wird
//  gemeldet (`ueberschuss`). Ausnahmen gibt es keine — auch Performance (`customPlacement`) eroeffnet nie einen eigenen Stapel.
// ═══════════════════════════════════════════════════════════════════

const MAX_STUFE = 3;

/**
 * @param {object} pz  Puzzle-Daten (`{ players: [{ abilityZones, supportZones, heroes }, …] }`), wird AN ORT UND STELLE geaendert.
 * @param {object} [opts]
 *   @param {(name:string)=>boolean} [opts.istAbility]  erkennt Abilities in Support Zonen (ohne: Support Zonen bleiben unberuehrt)
 * @returns {Array<{seite:number, heldIdx:number, held:string|null, ability:string, von:string, nach:string, ueberschuss:number}>}
 */
function abilityStapelZusammenlegen(pz, opts = {}) {
  const istAbility = typeof opts.istAbility === 'function' ? opts.istAbility : null;
  const aenderungen = [];
  (pz?.players || []).forEach((p, seite) => {
    if (!p || !Array.isArray(p.abilityZones)) return;
    p.abilityZones.forEach((zonen, heldIdx) => {
      if (!Array.isArray(zonen)) return;
      const stapel = [];
      zonen.forEach((slot, z) => { if (Array.isArray(slot) && slot.length > 0) stapel.push({ art: 'ability', z, liste: zonen, ort: 'Ability Zone ' + z }); });
      const sup = istAbility && Array.isArray(p.supportZones?.[heldIdx]) ? p.supportZones[heldIdx] : [];
      sup.forEach((slot, z) => {
        if (Array.isArray(slot) && slot.length > 0 && istAbility(slot[0])) stapel.push({ art: 'support', z, liste: sup, ort: 'Support Zone ' + z });
      });
      const erster = new Map();
      for (const s of stapel) {
        const quelle = s.liste[s.z];
        const name = quelle[0];
        const ziel = erster.get(name);
        if (!ziel) { erster.set(name, s); continue; }
        const zielStapel = ziel.liste[ziel.z];
        while (quelle.length > 0 && zielStapel.length < MAX_STUFE) zielStapel.push(quelle.shift());
        aenderungen.push({
          seite, heldIdx, held: p.heroes?.[heldIdx]?.name || null, ability: name, von: s.ort, nach: ziel.ort, ueberschuss: quelle.length,
        });
      }
    });
  });
  return aenderungen;
}

module.exports = { abilityStapelZusammenlegen };
