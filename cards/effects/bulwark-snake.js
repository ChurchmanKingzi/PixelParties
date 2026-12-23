// ═══════════════════════════════════════════
//  CARD EFFECT: "Bulwark Snake"
//  Creature (Normal, Summoning Magic + Support Magic Lv3, 200 HP) — PP MSTR
//
//  „Any damage the corresponding Hero would take from any source becomes 80 and cannot be reduced or negated in any way."
//
//  ── WIRKT ───────────────────────────────────────────────────────────────
//  Passiv, solange die Kreatur im Support liegt (die Engine ruft die Hooks nicht, solange sie negiert/gefroren/betäubt ist). „The corresponding Hero" = der Held, in dessen Support Zone sie steht
//  (Brettseite + Index der Zone — auch ein übernommener/abgegebener Held). Jede Schadensquelle zählt: Attack, Spell, Kreatur, Rückstoß, Status, Artefakt …; True Damage ebenfalls (`beforeTrueDamage`).
//  Nur echter Schaden (> 0): ein Treffer mit Schaden 0 bleibt 0.
//
//  ── „BECOMES 80" ─────────────────────────────────────────────────────────
//  Die Schlange hört als LETZTE zu (`hookPriority`): `ctx.becomeAmount(80, { endgueltig: true })` — der Betrag WIRD 80, alle gesammelten Boni UND Senkungen der Hook-Runde (Tempeste, Dichotomy,
//  Halbierungen …) fallen weg, spätere Erhöhungen prallen ab. Gilt in BEIDE Richtungen: über 80 wird gesenkt, unter 80 gehoben. Danach `ctx.lockReduction()`: Senkungen nach der Hook-Runde
//  (Cloudy, Einmal-Schilde, Spectral Armor …) greifen nicht.
//  ★ Spielgestalter 23.12.2026: „Effekte, die Schaden komplett negieren, sind ‚stärker' als Bulwark. Aber Schadensverringerung (z. B. Tempeste) wird überschrieben." Darum KEIN
//  `cannotBeNegated`: Castling, Accidental Dodge, Future Tech Escape Device, Strong/Bamboo Shield, Chuck, Carris, Damage Immune … verhindern auch diesen Schaden. Der Merker `_nurSenkungsfest`
//  sagt der Engine, dass ein „wird 0" nach der Hook-Runde (Bamboo Shield, Damage Immune, Carris, Gorinthian) trotz der Senkungssperre gilt.
//  Grenze: Schaden, der vom Treffer her „nicht verringerbar" ist (Ida, Club of Gobbo, Elixir of Strength, True Damage), wird von der Schlange nicht auf 80 gesenkt — nur gehoben.
// ═══════════════════════════════════════════

const CARD_NAME = 'Bulwark Snake';
const BETRAG = 80;
const BRUCH_MS = 200;
const ANIM_MS = 900;   // = PP_FX132.ENDE (app-fx-132.jsx); Aufbruch bei 200 ms, die HP sinken danach

/** Ist `hero` der zugehörige Held dieser Schlange? (Brettseite + Index der Support Zone) */
function istZugehoerig(engine, inst, hero) {
  if (!hero?.name || !inst || inst.zone !== 'support') return false;
  const seite = engine._findHeroOwner(hero);
  if (!(seite >= 0)) return false;
  return seite === engine.physicalSide(inst) && engine.gs.players[seite].heroes.indexOf(hero) === inst.heroIdx;
}

async function wirke(ctx) {
  const inst = ctx.card;
  const engine = ctx._engine;
  if (!istZugehoerig(engine, inst, ctx.target)) return;
  if (!((ctx.amount || 0) > 0)) return;                    // kein Schaden — nichts, was „zu 80" werden könnte
  const vorher = engine._projectedAmount(ctx) ?? ctx.amount;
  ctx.becomeAmount(BETRAG, { endgueltig: true });
  if (ctx.amount !== BETRAG) return;                       // schon unverringerbarer, höherer Schaden: die Engine weist die Senkung ab
  ctx.lockReduction();
  if (!ctx.cannotBeNegated) ctx.setFlag('_nurSenkungsfest', true);   // Senkungen prallen ab, vollständige Negation nicht
  engine.log('bulwark_snake', { hero: ctx.target.name, from: vorher, to: BETRAG });
  // Bild: nur wenn der Schaden WIRKLICH zu 80 wird — nicht bei Schaden = 80 und nicht bei True Damage über 80 (blieb oben, s. Abbruch oben).
  if (vorher !== BETRAG && !engine._inMctsSim) {
    const seite = engine._findHeroOwner(ctx.target);
    engine._broadcastEvent('play_zone_animation', {
      type: 'bulwark_shatter', owner: seite, heroIdx: engine.gs.players[seite].heroes.indexOf(ctx.target), zoneSlot: -1, duration: ANIM_MS,
    });
    await engine._delay(BRUCH_MS);   // die Schale bricht auf, DANN sinken die HP
  }
}

module.exports = {
  activeIn: ['support'],
  hookPriority: { beforeDamage: -100, beforeTrueDamage: -100 },   // nach allen anderen: Negationen (→ 0) gelten, Senkungen werden überschrieben
  hooks: {
    beforeDamage: async (ctx) => wirke(ctx),
    beforeTrueDamage: async (ctx) => wirke(ctx),   // True Damage lässt sich nicht senken, die Schlange hebt ihn aber auf 80
  },
};
