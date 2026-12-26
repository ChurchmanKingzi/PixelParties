'use strict';
// ═══════════════════════════════════════════
//  Baustein: Angriffs-Szenen aus dem Werbefilm „Deepsea gegen Toras" (Spielgestalter 24.12.2026), Bilder in public/app-fx-146.jsx.
//  `szene(engine, ereignis, daten, ms)` sendet das Ereignis und wartet bis zum Einschlag; danach wirkt die Karte.
//  Die Wartezeiten müssen mit `T` in app-fx-146 übereinstimmen (`test/film-animationen.test.js`). Kann ein Client die Szene nicht zeigen, spielt er zum selben Zeitpunkt die früheren Bilder.
// ═══════════════════════════════════════════
const WICKEL_MS = 620, WOLF_MS = 860, HARPYIE_MS = 1180, TENTAKEL_MS = 760, DOOM_MS = 520, KRAFT_MS = 560, ESSENZ_MS = 1000;

/** Zone eines gewählten Ziels (Held oder Creature). */
const zielZone = (t) => ({ owner: t.owner, heroIdx: t.heroIdx, zoneSlot: t.type === 'hero' ? -1 : (t.slotIdx ?? -1) });

/** Zone einer Karte auf dem Brett (Brettseite, nicht Kontrolleur) oder `null`, wenn sie in keiner Support Zone liegt. */
function kartenZone(engine, inst) {
  if (!inst || inst.zone !== 'support' || inst.zoneSlot == null || inst.zoneSlot < 0) return null;
  return { owner: engine.physicalSide ? engine.physicalSide(inst) : inst.owner, heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot };
}

async function szene(engine, ereignis, daten, ms) {
  engine._broadcastEvent(ereignis, daten);
  if (ms > 0) await engine._delay(ms);
}

module.exports = { szene, zielZone, kartenZone, WICKEL_MS, WOLF_MS, HARPYIE_MS, TENTAKEL_MS, DOOM_MS, KRAFT_MS, ESSENZ_MS };
