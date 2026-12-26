// ═══════════════════════════════════════════
//  „CHOOSE A HERO" UND CREATURES, DIE AUCH ALS HERO ZÄHLEN (White Sacrificial Bull)
//
//  Entscheidung 152, Spielgestalter 26.12.2026: der Bull ist bei „choose a Hero" wählbar, wo der Effekt an ihm etwas bewirkt — Schaden, Heilung, Status, HP, Niederlage, Kontrolle; nicht, wo es um
//  Abilities, Ausrüstung, den Attack-Wert oder Actions eines Heroes geht (Memory Wipe, Doomed Pirate, Elixir of Strength …), denn davon hat er nichts.
//
//    · Karten mit `ctx.promptDamageTarget`/`promptMultiTarget({ types: ['hero'], heldKreaturen: true })` bekommen ihn als Ziel `type: 'equip'` mit `cardInstance`; Vorprüfung
//      `engine.gegnerZielWaehlbar(ctx, ['hero', 'heldKreatur'])`.
//    · Karten mit eigener Zielliste hängen `bullen(engine, seite)` an und lösen die Wahl mit `bullVon(engine, id)` auf.
//  Er wird behandelt wie jede Creature (eigene Schadens-, Heil- und Statuswege samt Schutz).
// ═══════════════════════════════════════════

'use strict';

/** Zielobjekte der Creatures, die auch als Hero zählen und die `seite` (Spieler oder Liste, Standard: alle) kontrolliert. */
function bullen(engine, seite = null) {
  if (!engine?.heldKreaturenZiele) return [];
  return engine.heldKreaturenZiele(seite ?? engine.gs.players.map((_, i) => i)).map(inst => engine.kreaturZiel(inst));
}

/** Die gewählte Creature (`ziel` = ID oder Zielobjekt), solange sie noch als Hero zählt, sonst `null` (dann ist ein Hero gewählt). */
function bullVon(engine, ziel) {
  const id = typeof ziel === 'string' ? ziel : ziel?.id;
  return bullen(engine).find(t => t.id === id)?.cardInstance || null;
}

/** Ort für `play_zone_animation`. */
const ort = (engine, inst) => ({ owner: engine.physicalSide(inst), heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot });

module.exports = { bullen, bullVon, ort };
