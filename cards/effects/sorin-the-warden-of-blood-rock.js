// ═══════════════════════════════════════════
//  CARD EFFECT: "Sorin, the Warden of Blood Rock"
//  Hero
//
//  "This Hero can use level 3 or lower Attacks
//  regardless of their level. This Hero cannot
//  affect targets with Attacks, except if they
//  are Bleeding."
//
//  Als Ruling 5 (4.9.): jedes Ziel waehlbar, der
//  Angriff verpufft aber gegen nicht-blutende.
//
//  Umsetzung (v712)
//  ────────────────
//  • Level-Freigabe: `canBypassLevelReqForCard`
//    (Helden-Vertrag) fuer Attacks bis Level 3.
//  • Verpuffen: `beforeDamage` (Heldenziel) setzt
//    den eigenen Attack-Schaden gegen ein nicht
//    blutendes Ziel auf 0; `beforeCreatureDamage-
//    Batch` streicht den Eintrag. Angriffs-Rider
//    fremder Karten (Status durch den Attack-
//    Zauber selbst) bleiben eine bekannte Luecke.
// ═══════════════════════════════════════════

const CARD_NAME = 'Sorin, the Warden of Blood Rock';
const MAX_FREE_ATTACK_LEVEL = 3;

function isOwnAttackSource(ctx, source) {
  // Styx 28.9.: Brettseite + Index (uebernommen: `heroOwner` = Brettseite,
  // der Vergleich mit dem Kontrolleur schlug dort fehl).
  return ctx._engine.quelleIstHeld(source, ctx.cardHeroOwner ?? ctx.cardOriginalOwner, ctx.card.heroIdx);
}

module.exports = {
  activeIn: ['hero'],

  canBypassLevelReqForCard(gs, playerIdx, heroIdx, cardData, engine, opts) {
    if (!cardData || cardData.cardType !== 'Attack') return false;   // Attacks sind ein eigener cardType
    // aktuelle Stufe (Kappa Sword Slash, Ultimate Destroyer Punch senken sich selbst): die der geprüften Kopie, sonst die niedrigste auf der Hand
    const spieler = engine?.heroSideOf(playerIdx, gs.players[playerIdx]?.heroes?.[heroIdx]);
    const stufe = opts?.level ?? (engine ? engine.aktuelleStufeFuerFilter(cardData, { playerIdx: spieler, heroIdx }) : cardData.level || 0);   // stufe-ok: opts.level = aktuelle Stufe der geprüften Kopie; Rückfall ohne Engine
    return stufe <= MAX_FREE_ATTACK_LEVEL;
  },

  // Auch alles, was nicht Schaden ist (Status, Kontrolle, Zerstören, Besiegen …): Engine-Tor `angriffBeruehrtNicht`.
  attackAffectsTarget: (_engine, ziel) => !!(ziel.statuses?.bleeding || ziel.counters?.bleeding),

  hooks: {
    beforeDamage: (ctx) => {
      if (ctx.type !== 'attack' || !isOwnAttackSource(ctx, ctx.source)) return;
      const t = ctx.target;
      if (!t || t.hp === undefined) return;
      if (t.statuses?.bleeding) return;
      ctx.setAmount(0);
      ctx._engine.log('sorin_attack_fizzle', { player: ctx._engine.gs.players[ctx.cardOwner]?.username, target: t.name });
    },
    beforeCreatureDamageBatch: (ctx) => {
      for (const e of (ctx.entries || [])) {
        if (e.type !== 'attack' || !isOwnAttackSource(ctx, e.source)) continue;
        if (e.inst?.counters?.bleeding) continue;
        e.amount = 0;
        e.cancelled = true;
        ctx._engine.log('sorin_attack_fizzle', { player: ctx._engine.gs.players[ctx.cardOwner]?.username, target: e.inst?.name });
      }
    },
  },
};
