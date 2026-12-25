'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Inverted Levitation"
//  Spell (Reaction, Lv2, Magic Arts) — PP MBS1
//
//  „Play this card immediately when a Hero who can use this Spell and whose HP are lower than their max would take damage that would not defeat it.
//   That damage is applied as healing instead."
//
//  ── Fenster ───────────────────────────────────────────────────────────
//  Das Vor-Schaden-Fenster der Engine (`_checkPreDamageHandReactions`, `isPreDamageReaction`) — gehört dem Besitzer des getroffenen Helden. Der getroffene Held IST der Wirker
//  (`casterIsTarget`): er muss die Karte wirken können (Magic Arts Lv2, lebend, nicht Frozen/Stunned/Negated; Wisdom-Kosten über `_rxCastPlan`).
//  Bedingung (`preDamageCondition`): Schaden > 0, HP unter dem Maximum, und der (endgültige, nach allen Modifikatoren geprüfte) Schaden besiegt den Helden NICHT (Betrag < HP).
//
//  ── Wirkung ───────────────────────────────────────────────────────────
//  `preDamageResolve` gibt `{ healInstead: { source } }` zurück; `actionDealDamage` (Engine) bucht den Schaden dann NICHT, sondern heilt den Helden um denselben Betrag über die EINE
//  Heilung (`actionHealHero`: Heilsperren, Anti Grav Trap, Heilungs-Haken laufen dort; Maximum-HP-Deckel außer bei Nao). Der Treffer gilt als verhindert (`cancelled`: keine afterDamage-Haken, keine
//  Treffer-Zusätze — wie bei einer Negation). Heilquelle ist die Karte selbst samt ihrem Nutzer (Nao heilt über das Maximum), nicht die Schadensquelle: deren Held-Passive gelten nicht.
//  „Cannot be negated"-Schaden (True Damage): die Umkehr greift nicht (wie eine Negation); die Karte wird trotzdem angeboten (Hinweis in der Frage, `preDamageUseless`), die CPU lässt sie dann liegen.
//
//  ── Bild und Klang ──────────────────────────────────────────────────────
//  `play_inverted_levitation` `{ owner, heroIdx }` (Client `app-fx-121.jsx`, Pixelart): der Held schwebt sanft auf, wird in Vierteldrehungen auf den Kopf gedreht, hängt einen Moment,
//  rote Schadens-Zeichen färben sich grün und sinken als Heil-Kreuze in ihn ein, dann wird er behutsam abgesetzt und aufgerichtet. Die Heilung läuft, wenn er wieder steht (`WARTE_MS`).
//  Wie Anti Grav Trap, nur schonend (kein Aufprall, kein Wackeln). Log `inverted_levitation`.
// ═══════════════════════════════════════════

const CARD_NAME = 'Inverted Levitation';
const WARTE_MS = 2300;   // Held ist wieder abgesetzt und freigegeben (`T_FREI` in app-fx-121.jsx); danach läuft die Heilung

module.exports = {
  // Reaction-Karten werden nie proaktiv gespielt.
  canActivate: () => false,
  neverPlayable: true,
  activeIn: ['hand'],
  isPreDamageReaction: true,
  // der GETROFFENE Held wirkt die Karte („a Hero who can use this Spell")
  casterIsTarget: true,

  preDamageCondition(gs, ownerIdx, engine, target, heroIdx, source, amount) {
    if (!(amount > 0)) return false;
    if (target?.hp == null || !(target.hp > 0)) return false;
    const maxHp = target.maxHp || target.hp;
    if (!(target.hp < maxHp)) return false;      // „whose HP are lower than their max"
    if (amount >= target.hp) return false;       // „damage that would not defeat it"
    return true;
  },

  /** Unabwendbarer (nicht negierbarer) Schaden: die Umkehr greift nicht — nur Hinweis/CPU-Sperre. */
  preDamageUseless(flags) { return !!flags?.cannotBeNegated; },

  async preDamageResolve(engine, ownerIdx, target, heroIdx, source, amount) {
    const seite = engine._findHeroOwner(target);
    engine._broadcastEvent('play_inverted_levitation', { owner: seite, heroIdx });
    engine.log('inverted_levitation', { player: engine.gs.players[ownerIdx]?.username, hero: target?.name, amount, source: source?.name || null });
    await engine._delay(WARTE_MS);
    // Der Schaden wird in der Engine zur Heilung gleicher Höhe (Quelle: diese Karte).
    return { healInstead: { source: { name: CARD_NAME, owner: ownerIdx, heroIdx, heroOwner: seite } } };   // der Nutzer heilt (Nao: über das Maximum)
  },
};
