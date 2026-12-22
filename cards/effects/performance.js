// ═══════════════════════════════════════════
//  CARD EFFECT: "Performance"
//  Ability — attaches on top of ANY existing
//  Ability with level <3. Increases that
//  Ability's level by 1. Visually transforms
//  into a copy of the Ability below it.
//  When played: the Hero takes 50 damage.
//
//  Performance copies the ability below it,
//  so it delegates to the copied ability's
//  onPlay and onCardLeaveZone hooks. This
//  makes stat bonuses (Fighting ATK, Toughness
//  HP, etc.) apply and reverse correctly.
// ═══════════════════════════════════════════

const { loadCardEffect } = require('./_loader');

const ATTACH_DAMAGE = 50;   // „Deal 50 damage to the Hero you attach this Ability to"

/**
 * Darf die Kopie an den Hook `art` ('onPlay' | 'onCardLeaveZone') der kopierten Ability delegieren? Bei nicht stummem Träger immer; bei
 * stummem nur, wenn die echte Ability in diesem Zustand selbst feuern würde (gleiche Flags wie der `runHooks`-Filter).
 */
function basisLaeuft(ctx, baseScript, art) {
  const seite = ctx.cardHeroOwner ?? ctx.cardOwner;
  if (!ctx._engine._isHeroAbilityPassiveSilenced(seite, ctx.cardHeroIdx)) return true;
  if (baseScript?.bypassStatusFilter) return true;
  return art === 'onPlay' ? !!baseScript?.bypassStatusFilterOnPlay : !!baseScript?.bypassStatusFilterOnLeave;
}

/** Performance wird zur Kopie der Ability darunter: deren `onPlay` läuft an dieser Karte. */
async function kopieAnlegen(ctx) {
  // Performance copies the ability below it — delegate to that ability's onPlay.
  // This makes Performance trigger stat bonuses (Fighting ATK, Toughness HP, etc.)
  // just like a real copy of that ability would.
  const zone = ctx._engine.abilityStapelVon(ctx.card);   // Styx 28.9.: Brettseite; 24.10.: auch ein Stapel in einer Support Zone (Xal)
  if (zone.length < 2) return; // No ability below (shouldn't happen with customPlacement)
  // ── Kopierziel auflösen: erste NICHT-Performance-Karte im Slot ──
  // zone[0] kann selbst 'Performance' sein (z. B. wenn ein Effekt die
  // Basis-Ability aus dem Slot entfernt hat und die Performances
  // nachgerutscht sind). Naiv zone[0] zu laden hieße dann: Performance
  // delegiert an ihr eigenes onPlay → Endlos-Rekursion mit 50 Schaden
  // pro Ebene, bis der Damage-Cap der Engine zieht (live beobachtet,
  // Stack: performance.js:89 → :89 → :89 …). Regelrichtig ist ohnehin:
  // Performance kopiert die zugrundeliegende ECHTE Ability — eine
  // andere Performance ist selbst nur Kopie.
  const baseAbilityName = zone.find(n => n !== 'Performance');
  if (!baseAbilityName) return; // Slot besteht nur aus Performances → nichts zu kopieren
  ctx.card.counters.copiedAbility = baseAbilityName; // Remember for onCardLeaveZone

  // ── Rekursionsguard (Sicherheitsnetz) ──
  // Schützt zusätzlich gegen INDIREKTE Delegations-Zyklen (Ability A
  // delegiert an B, B zurück an A) über den geteilten Hook-Kontext.
  ctx._performanceDelegationDepth = (ctx._performanceDelegationDepth || 0) + 1;
  try {
    if (ctx._performanceDelegationDepth > 3) {
      console.warn(`[Performance] Delegations-Tiefe > 3 (→ "${baseAbilityName}") — Rekursionsguard bricht ab`);
      return;
    }
    const baseScript = loadCardEffect(baseAbilityName);
    if (baseScript?.hooks?.onPlay && basisLaeuft(ctx, baseScript, 'onPlay')) {
      await baseScript.hooks.onPlay(ctx);
    }
  } finally {
    ctx._performanceDelegationDepth--;
  }
}

module.exports = {
  activeIn: ['ability'],

  // When stacked on an ability, Performance counts as that ability's
  // spell school for spell-school requirement checks.
  isWildcardAbility: true,

  // Spielgestalter 21.12.2026: Der Anlegeschaden („Deal 50 damage to the Hero you attach this Ability to") ist der Preis des Anlegens und fällt
  // in JEDEM Heldenzustand an — vorher schluckte die Stummschaltung eines betäubten/gefrorenen/negierten Trägers (`runHooks`-Filter,
  // `_isHeroAbilityPassiveSilenced`) das ganze `onPlay` samt Schaden. Ebenso läuft die Rücknahme beim Abgang (Fighting-ATK der Kopie) immer.
  // Die Kopie-Wirkung selbst folgt der kopierten Ability: an sie wird bei stummem Träger nur delegiert, wenn deren eigenes Skript in diesem
  // Zustand liefe (`bypassStatusFilter` bzw. `bypassStatusFilterOnPlay`/`…OnLeave`, siehe `basisLaeuft`).
  bypassStatusFilterOnPlay: true,
  bypassStatusFilterOnLeave: true,

  cpuMeta: {
    // Schaden, den der Träger beim ANLEGEN nimmt („Deal 50 damage to the Hero you attach this Ability to"). Die CPU legt Abilities ohne
    // Auswertung der Folgen an (`attachAbilities`) und liest hier: tödlicher Anlegeschaden (HP <= Schaden) ist nie erlaubt, und der
    // Schaden muss sich lohnen (Nutzen > 0, sonst bleibt die Karte auf der Hand). Zahl oder `(engine, pi, heroIdx) => Zahl`.
    attachDamage: ATTACH_DAMAGE,
    // CPU ability-placement bias: prefer Heroes that already have a
    // Divinity stack (1-2 deep — full Lv3 zones aren't legal for
    // Performance per its customPlacement gate). When such heroes
    // exist, the planner restricts Performance placements to them
    // and snaps the slot to the matching Divinity zone. Falls
    // through (no bias) when no qualifying Hero exists.
    cpuPlacementBias(engine, pi) {
      const ps = engine.gs.players[pi];
      const heroes = ps.heroes || [];
      const allowedHeroes = new Set();
      const slotByHero = new Map();
      const supportSlotByHero = new Map();   // 24.10.: Divinity-Stapel in einer Support Zone (Xal, Xalibur)
      for (let hi = 0; hi < heroes.length; hi++) {
        const hero = heroes[hi];
        if (!hero?.name || hero.hp <= 0) continue;
        if (hero.hp <= ATTACH_DAMAGE) continue;   // würde den Anlegeschaden nicht überleben: kein Vorzugsziel (sonst bliebe sonst gar kein Kandidat)
        if (ps.abilityGivenThisTurn?.[hi]) continue;
        const abZones = ps.abilityZones?.[hi] || [];
        for (let z = 0; z < 3; z++) {
          const zoneArr = abZones[z] || [];
          if (zoneArr.length === 0 || zoneArr.length >= 3) continue;
          if (zoneArr[0] !== 'Divinity') continue;
          allowedHeroes.add(hi);
          slotByHero.set(hi, z);
          break;
        }
        if (allowedHeroes.has(hi) || !engine.heroAcceptsAbilitiesInSupport(pi, hi)) continue;
        const sup = ps.supportZones?.[hi] || [];
        for (let z = 0; z < sup.length; z++) {
          const zoneArr = sup[z] || [];
          if (zoneArr.length === 0 || zoneArr.length >= 3 || zoneArr[0] !== 'Divinity') continue;
          if (engine.abilitySupportZielZone(pi, hi, 'Performance', z) !== z) continue;
          allowedHeroes.add(hi);
          supportSlotByHero.set(hi, z);
          break;
        }
      }
      if (allowedHeroes.size === 0) return null;
      return { allowedHeroes, slotByHero, supportSlotByHero };
    },
  },

  // Custom placement rules — overrides standard ability placement.
  // Performance can ONLY go onto occupied ability zones with <3 cards.
  // It CANNOT go into empty zones, and it works on ANY ability type.
  customPlacement: {
    /**
     * Check if this card can be placed in a specific zone.
     * @param {Array} zone - The ability zone array (e.g. ["Destruction Magic", "Destruction Magic"])
     * @returns {boolean}
     */
    canPlace: (zone) => {
      return zone.length > 0 && zone.length < 3;
    },
  },

  hooks: {
    onPlay: async (ctx) => {
      // Textreihenfolge: erst wird die Karte zur Kopie (Toughness: +HP), DANN 50 Schaden am Helden.
      await kopieAnlegen(ctx);
      // Deal 50 damage to the hero this was attached to
      // v1352 (Als Ruling): kehrt Performance aus der Verwahrung zurueck
      // (Madame Guillotine), ist das KEIN Anlegen — kein Schaden. Die
      // Kopie-Wirkung darunter (Fighting-ATK usw.) laeuft trotzdem.
      // Zwei, the Lucky Thief: ein geborgter Träger (`counters.zweiLeihe`) ist eine Kopie OHNE Anlegeschaden.
      const hero = (ctx._verwahrungRueckkehr || ctx.card?.counters?.zweiLeihe) ? null : ctx.attachedHero;
      if (hero) {
        await ctx.dealDamage(hero, 50, undefined, { festesZiel: true });   // „the Hero you attach this Ability to": Preis des Anlegens (Als Ruling 9.10.)
      }
    },

    /**
     * Rundeneinkommen: Performance auf Wealth ist eine Kopie und bringt ihre +4 Gold wie jede andere Kopie (Wealth zaehlt seine
     * Stufen ueber je EINEN `onResourceGain`-Hook je Kopie — die Performance-Instanz trug den Hook nicht, Stufe 2/3 blieb auf
     * Stufe 1/2). Delegiert an den Hook der kopierten Ability, falls sie einen hat (sonst nichts).
     */
    onResourceGain: async (ctx) => {
      const stapel = ctx._engine.abilityStapelVon(ctx.card);
      const basis = stapel.find(n => n !== 'Performance');
      if (!basis) return;
      const baseScript = loadCardEffect(basis);
      if (baseScript?.hooks?.onResourceGain) {
        await baseScript.hooks.onResourceGain(ctx);
      }
    },

    onCardLeaveZone: async (ctx) => {
      // Only react when an ability card leaves (not creatures dying in support zones)
      if (ctx.fromZone !== 'ability') return;
      // When Performance leaves, reverse the copied ability's effects.
      // Delegate to the copied ability's onCardLeaveZone hook so that
      // stat bonuses (Fighting ATK, Toughness HP, etc.) are properly removed.
      const copiedAbility = ctx.card.counters.copiedAbility;
      if (!copiedAbility) return;
      // Altbestände können 'Performance' als copiedAbility tragen (vor dem
      // Auflösungs-Fix gespeichert) — Selbst-Delegation hier genauso
      // rekursiv wie in onPlay, daher identischer Guard.
      if (copiedAbility === 'Performance') return;
      ctx._performanceDelegationDepth = (ctx._performanceDelegationDepth || 0) + 1;
      try {
        if (ctx._performanceDelegationDepth > 3) {
          console.warn(`[Performance] Delegations-Tiefe > 3 (leaveZone → "${copiedAbility}") — Rekursionsguard bricht ab`);
          return;
        }
        const baseScript = loadCardEffect(copiedAbility);
        if (baseScript?.hooks?.onCardLeaveZone && basisLaeuft(ctx, baseScript, 'onCardLeaveZone')) {
          await baseScript.hooks.onCardLeaveZone(ctx);
        }
      } finally {
        ctx._performanceDelegationDepth--;
      }
    },
  },
};
