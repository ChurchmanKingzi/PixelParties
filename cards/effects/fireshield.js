// ═══════════════════════════════════════════
//  CARD EFFECT: "Fireshield"
//  Spell (Reaction) — Destruction Magic Lv1
//  When a hero takes damage from opponent's
//  Attack/Spell/Creature effect and survives,
//  deal half damage back as recoil (full at
//  Destruction Magic Lv3).
//
//  Recoil routing: a Creature attacker takes the
//  recoil ITSELF (not its host Hero); a Hero
//  attacker (Spell/Attack) takes it on the Hero.
//  Source→creature resolution is the shared
//  `_hooks` helper (same one Booby Trap uses) so
//  the routing never diverges between cards.
// ═══════════════════════════════════════════

const { resolveSourceCreature, isCreatureSource, resolveAttacker, isAttackSpellOrCreatureSource } = require('./_hooks');

module.exports = {
  isAfterDamageReaction: true,
  // ★ v1155: „a Hero you control that CAN USE IT takes damage" — der
  // getroffene Held selbst wirkt. Seit das Nach-Schadens-Fenster die
  // allgemeine Wirkerregel nutzt (jeder castfaehige Held, bei 2+ mit
  // Auswahl), haelt dieses Flag Fireshield beim Zielhelden.
  casterIsTarget: true,

  /**
   * Triggers on opponent combat damage (Attack/Spell/Creature effect)
   * when there's a valid recoil target left alive: the attacking
   * Creature itself, or — for Hero-cast Spells/Attacks — the Hero.
   */
  afterDamageCondition(gs, pi, engine, target, targetHeroIdx, source, amount, type) {
    if (source?.owner == null || source.owner < 0) return false;
    // Only opponent damage: der SPIELER hinter der Quelle — bei einer geliehenen Creature ist `owner` die Brettseite (Tree of Golden Apples).
    const verursacher = engine.quellSpieler(source);
    if (verursacher === pi || !gs.players[verursacher]) return false;

    if (isCreatureSource(engine, source)) {
      // Creature attacker — only if its live instance is still on the
      // board to receive the recoil.
      return !!resolveSourceCreature(engine, source);
    }

    // Hero source (Spell / Attack): need a living attacker Hero.
    // W24b N2-02: „Attack, Spell or Creature effect" — ein gewoehnlicher Heldeneffekt (Siphem, Schadenstyp 'hero') loest NICHT aus;
    // als Attack/Spell geltende Heldeneffekte (Broghan 'attack', Alice '*_spell') schon (Helfer `isAttackSpellOrCreatureSource`, wie Frost Rune).
    if (!isAttackSpellOrCreatureSource(engine, { ...source, cardName: source.name, damageType: type })) return false;
    return !!resolveAttacker(engine, source)?.held;   // Brettseite des Handelnden (übernommener Hero)
  },

  /** Magic Mirror: derselbe Schaden, zurück auf den Hero, der das Fireshield gespielt hat (halb, mit Destruction Magic 3 des Nutzers voll). */
  spiegelKopie(engine, pi, { heroIdx, heroOwner, sourceInfo, kontext }) {
    const nutzer = engine.gs.players[heroOwner]?.heroes?.[heroIdx];
    if (!nutzer || !(kontext?.schaden > 0)) return null;
    return this.afterDamageResolve(engine, pi, nutzer, heroIdx, { name: 'Fireshield', owner: sourceInfo.owner, heroIdx: sourceInfo.heroIdx, ...(sourceInfo.heroOwner != null ? { heroOwner: sourceInfo.heroOwner } : {}) }, kontext.schaden);
  },

  async afterDamageResolve(engine, pi, target, targetHeroIdx, source, amount, type) {
    engine.rxKontext('Fireshield', pi, { schaden: amount });
    const gs = engine.gs;
    const ps = gs.players[pi];

    // Count Destruction Magic level on the damaged hero (with Performance)
    // W20c: ein uebernommener Zielheld der Gegenspalte steht auf der Brettseite `seite` (Schulen aus SEINEN Ability Zones).
    const seite = engine._findHeroOwner(target);
    const dmLevel = engine.heroSchoolLevel('Destruction Magic', seite, targetHeroIdx);   // W4a: harte Negierung -> Stufe 0

    const recoil = dmLevel >= 3 ? amount : Math.ceil(amount / 2);

    // Fire corona animation on the Fireshield user
    engine._broadcastEvent('fireshield_corona', { owner: seite, heroIdx: targetHeroIdx });
    await engine._delay(600);

    // Der Rückstoß ist Schaden durch einen Spell: das Nach-Schaden-Fenster öffnet auch dafür (Punch in the Box, ein gegnerisches Fireshield; wie Punch in the Box selbst).
    engine._inAfterDamageReaction = false;
    if (isCreatureSource(engine, source)) {
      // Creature attacker — recoil hits the CREATURE itself, never its
      // host Hero. (No live creature → attacker already gone, no
      // recoil; condition normally prevents reaching here.)
      const rc = resolveSourceCreature(engine, source);
      if (rc) {
        await engine.actionDealCreatureDamage(
          { name: 'Fireshield', owner: pi, heroIdx: targetHeroIdx, ...(seite !== pi ? { heroOwner: seite } : {}) },
          rc, recoil, 'other',
          { sourceOwner: pi, canBeNegated: true },
        );
      }
      engine.log('fireshield_recoil', {
        player: ps.username, hero: target.name,
        attacker: rc?.name || source?.name || '?',
        recoil, fullDamage: dmLevel >= 3, vsCreature: true,
      });
    } else {
      // Hero source — recoil the attacking Hero.
      const srcHero = resolveAttacker(engine, source)?.held;   // Brettseite des Handelnden (übernommener Hero)
      if (srcHero && srcHero.hp > 0) {
        await engine.actionDealDamage(
          { name: 'Fireshield', owner: pi, heroIdx: targetHeroIdx, ...(seite !== pi ? { heroOwner: seite } : {}) },
          srcHero, recoil, 'other',
          { festesZiel: true },   // Rueckstoss trifft immer den Angreifer
        );
      }
      engine.log('fireshield_recoil', {
        player: ps.username, hero: target.name,
        attacker: srcHero?.name || '?', recoil, fullDamage: dmLevel >= 3,
      });
    }

    engine.sync();
  },
};
