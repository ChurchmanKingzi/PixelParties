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
//  ★ Spielgestalter 23.12.2026: „Bulwark gewinnt, Negation unmöglich!" Vertrag `schadenAmHeldenUnnegierbar`: die Engine (`_bollwerkAktiv`) macht jeden Treffer schon VOR der Hook-Runde
//  unverringerbar und unnegierbar (Strong/Bamboo Shield, Chuck, Carris, Damage Immune, Storm Piano … prallen ab). ÜBERHOLT ist der Teil über
//  Effekt-Immunitäten (Spielgestalter 25.12.2026, Nr. 92): „negate all effects … on that Hero" (Castling, Accidental Dodge, Escape Device, Homerun! …) negiert die ganze Karte auf diesem Hero, also
//  auch diesen Schaden. Wird die ganze Karte negiert (Silence) oder der Schaden umgeleitet, trifft er den Helden gar nicht erst.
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
  ctx.setFlag('cannotBeNegated', true);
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
  schadenAmHeldenUnnegierbar: true,
  hookPriority: { beforeDamage: -100, beforeTrueDamage: -100 },   // nach allen anderen: ihr Wort (80) ist das letzte
  hooks: {
    beforeDamage: async (ctx) => wirke(ctx),
    beforeTrueDamage: async (ctx) => wirke(ctx),   // True Damage lässt sich nicht senken, die Schlange hebt ihn aber auf 80
  },
};
