// ═══════════════════════════════════════════
//  CARD EFFECT: "Possessed Blade of Sinister Vengeance"
//  Artifact (Equipment, Cost 4X)
//
//  „This Artifact's Cost is multiplied by the number of Abilities currently attached to the Hero you equip it to.
//   Whenever the equipped Hero hits exactly 1 target with an Attack, increase its damage by 20 times the number of Abilities attached to the user."
//
//  ── AUSLEGUNG ───────────────────────────────────────────────────────────
//  • „Abilities attached" = jede einzelne Ability-KARTE des Helden in seinen Ability Zonen (ein Stapel zählt mit seiner Höhe) und — bei Helden, die das annehmen (Xal) —
//    die Ability-Stapel in den Support Zonen (`engine.abilityStapelListe`). Gleiche Zählweise wie bei Weapon Storm/Weapon Absorption.
//  • Preis: Grundpreis 4 × Zahl der Abilities des Helden, AN DEN die Karte gelegt wird (`equipCostMultiplier`, ausgewertet in `engine.artifactPlayCost`, also nach Rusting Crystal und
//    vor den Rabatten Shu'Chaku/Play Money/Tsu'Ki und Ferns Halbierung). Ein Held ohne Abilities bekommt die Klinge gratis. Der Client rechnet das über den Zielheld-Wert
//    (`handEquipHeroReductions`, hier negativ = teurer) — die Karte ist spielbar, sobald sie auf irgendeinem eigenen Helden bezahlbar ist. Kostenfeld der Karte: „4X" (`costLabel`).
//  • Schaden: wie Warhorse — trifft der getragene Held mit einer Attack GENAU 1 Ziel (`gs._spellDamageLog`-Länge 1), steigt der Schaden um 20 × Zahl der Abilities des NUTZERS zum
//    Zeitpunkt des Treffers (nicht des Ausrüstens). Mehrzielangriffe (auch wenn nur eines trifft) bekommen nichts. Held- und Kreaturenseite (`beforeDamage` / `beforeCreatureDamageBatch`).
//  • Ausrüsten: kein Seitenzwang (der Text sagt nicht „you control" — Hausvorgabe: Kartentext bindend), also auch an gegnerische Helden; dann zählen deren Abilities für den Preis.
// ═══════════════════════════════════════════

const BONUS_JE_ABILITY = 20;

/** Zahl der Ability-Karten, die an `heroIdx` (Brettseite `seite`) angelegt sind. */
function abilityKarten(engine, seite, heroIdx) {
  if (!engine || seite == null || heroIdx == null) return 0;
  return engine.abilityStapelListe(seite, heroIdx, { auchGeltende: true }).reduce((n, e) => n + (e.namen?.length || 0), 0);
}

module.exports = {
  activeIn: ['support'],

  /** Preisfaktor beim Ausrüsten: Zahl der Abilities des Zielhelden (0 = gratis). */
  equipCostMultiplier(gs, playerIdx, heroOwner, heroIdx, engine) {
    return abilityKarten(engine, heroOwner, heroIdx);
  },

  /** Schadensvorschau der Zielwahl: nur bei genau einem Ziel, nur Attacks. */
  estimateDamageBonus(engine, playerIdx, heroIdx, baseDamage, damageType, opts) {
    if (damageType !== 'attack' || !opts?.isSingleTarget) return baseDamage;
    return baseDamage + BONUS_JE_ABILITY * abilityKarten(engine, playerIdx, heroIdx);
  },

  hooks: {
    beforeDamage: (ctx) => {
      if (ctx.type !== 'attack') return;
      if (ctx.sourceHeroIdx !== ctx.cardHeroIdx) return;
      const engine = ctx._engine;
      const seite = ctx.cardHeroOwner ?? ctx.cardOwner;
      if (!engine.quelleIstHeld(ctx.source, seite, ctx.cardHeroIdx)) return;   // Styx: geliehener Held = Brettseite + Index

      const hero = ctx.attachedHero;
      if (!hero?.name || hero.hp <= 0) return;
      if (!engine.istEinzeltreffer({ folge: ctx._kettenFolge, nachWahl: true })) return;

      const n = abilityKarten(engine, seite, ctx.cardHeroIdx);
      if (n > 0) ctx.modifyAmount(BONUS_JE_ABILITY * n);
    },

    // Attacks mit True Damage (Surefire Shot, Clash of Champions): „cannot be reduced or negated" verbietet nur Senken, Erhöhungen gelten (`angriffsBoni`, wie The Master's Sword).
    beforeTrueDamage: (ctx) => {
      if (ctx.angriffsBoni) module.exports.hooks.beforeDamage(ctx);
    },

    // Kreaturenseite: ein Angriff auf eine Kreatur läuft über den Stapelpfad (wie Warhorse).
    beforeCreatureDamageBatch: (ctx) => {
      const hero = ctx.attachedHero;
      if (!hero?.name || hero.hp <= 0) return;
      const engine = ctx._engine;
      if (!engine.istEinzeltreffer({ folge: ctx.entries?.[0]?.kettenFolge, nachWahl: true })) return;
      const seite = ctx.cardHeroOwner ?? ctx.cardOwner;
      const n = abilityKarten(engine, seite, ctx.cardHeroIdx);
      if (n <= 0) return;
      for (const e of (ctx.entries || [])) {
        if (e.cancelled || e.isStatusDamage || e.type !== 'attack') continue;
        if (e.source?.heroIdx !== ctx.cardHeroIdx) continue;
        if (!engine.quelleIstHeld(e.source, seite, ctx.cardHeroIdx)) continue;
        e.modifyAmount(BONUS_JE_ABILITY * n);
      }
    },
  },
};
