'use strict';
// ═══════════════════════════════════════════
//  GETEILT: Stufe der QUELLE eines Attack-/Spell-/Creature-Effekts im „Held wurde gewählt"-Fenster
//  (Glass Wall: „level 1 or lower …", Creepy Clown in the Box: „a Creature with the same level as it").
//
//  Attack/Spell: die Karte (Spell im Flug: die wirksame Stufe zum Zeitpunkt der Aktivierung, `engine.spellStufeImFlug`); Creature-Effekt: die AKTUELLE Stufe der
//  Kreatur auf dem Brett (`engine.aktuelleStufe` mit `inst`; Spielgestalter 24.12.2026: „immer das aktuelle, bei allen Karten, die auf dem Brett ihr Level verändern"). Als Attack eines Helden
//  geltende Effekte (`treatedAsAttack`) tragen das Fighting-Level, als Spell geltende Heldeneffekte (Alice …) ihre erklärte Stufe. `null` = keine Karte, keine Stufe.
// ═══════════════════════════════════════════

const { isCreatureSource, resolveSourceCreature, hasNumericCreatureLevel } = require('./_hooks');

function quellStufe(engine, quelle) {
  const name = quelle?.cardName || quelle?.cardInstance?.name || quelle?.name;
  // W30a (Al, 21.10.2026): zählt der Effekt als Attack EINES HELDEN (Stempel `treatedAsAttack`: Infected Greatmaw, Bamboo Staff, Sacrificial Dagger, Alluring Light,
  // Clash of Champions), ist die Quellstufe das Fighting-Level dieses Helden — NICHT die gedruckte Stufe der Karte.
  const stempel = engine._stempelStufe?.(quelle, quelle?.damageType);
  if (stempel != null) return stempel;
  const cd = name ? engine._getCardDB()[name] : null;
  if (cd && isCreatureSource(engine, quelle)) {
    const inst = resolveSourceCreature(engine, quelle);
    if (inst && !hasNumericCreatureLevel(engine.getEffectiveCardData(inst) || cd)) return null;   // Artifact Creatures (Debt-O-Tron Models …) haben kein Level (Als Ruling 9.10.), auch nicht 0
    if (inst) return engine.aktuelleStufe(cd, inst.controller ?? inst.owner, { inst });
  }
  if (cd && typeof cd.level === 'number') return engine.spellStufeImFlug(cd, quelle);   // 16.12.: bei Spells die wirksame Stufe (Castle of the Light Brigade & Co.) — stufe-ok: nur Typprüfung; die Stufe läuft über spellStufeImFlug
  // W24b N2-08: ein Heldeneffekt, der „als Spell" gilt (Alice, `treatedAsSpell`, Q108), zählt mit der dort erklärten Stufe (Alice: 0).
  // W26a (Al, Welle 26): auch Broghan, Brackle, Arthor, Heragas, Kohta (als Attack geltend) zählen als Stufe 0 (`_heldenEffektStufe`).
  // W27a (Al, 21.10.2026): auch als Attack geltende Gegenstandseffekte (Bamboo Staff, Crusader's, Javelin Throw, Sword in a Bottle …) = Stufe 0.
  // W32a (Al, 22.10.2026): „Zählt als Attack/Spell eines Helden = Ability-Level dieses Helden" — Quellobjekt mitgeben (Held = Brettseite + Index der Quelle): Alice = Destruction-Level,
  // Broghan, Brackle, Arthor, Heragas, Kohta und die Gegenstandseffekte = Fighting-Level (nicht mehr fix 0).
  const lv = name ? (engine._spellLevelAlsQuelle?.(name, quelle?.damageType, quelle?.cardInstance || quelle) ?? engine._heldenEffektStufe?.(name, quelle?.damageType, quelle?.cardInstance || quelle)) : null;
  return Number.isFinite(lv) ? lv : null;
}


module.exports = { quellStufe };
