// ═══════════════════════════════════════════
//  CARD EFFECT: "Accidental Dodge"
//  Attack (Reaction, Lv0, Fighting)
//
//  „Play this card immediately when a Hero that can use this Attack would be hit by an Attack or Spell with a level
//   lower than or equal to that Hero's Luck level. Negate any effects the Attack or Spell would have on that Hero."
//
//  Bauform: Schwester von Test Flight (Reaktion im Post-Target-Fenster, der GETROFFENE Held ist der Wirker, Schutz per
//  Effekt-Immunität) — mit drei Unterschieden:
//    • die Stufe der Quelle muss NIEDRIGER ODER GLEICH der LUCK-Stufe des Helden sein (nicht strikt niedriger, nicht Magic Arts);
//      Luck 0 deckt also Stufe-0-Quellen (Heldeneffekte, Stufe-0-Karten) ab;
//    • die Karte ist eine ATTACK (Fighting, Stufe 0): der Held muss sie wirken können (`_canHeroActivateSurprise`: lebend, nicht
//      gefroren/betäubt, Kontrollrechte für Attacken);
//    • „Negate any effects": Immunität des Helden gegen die GANZE Auflösung der Quelle (`grantEffectImmunity`, nie `effectNegated`),
//      andere Ziele bleiben betroffen.
//  „Would be hit" = Post-Target-Fenster (`isPostTargetReaction`): einmal je Quelle nach der Zielwahl, für Einzelziel UND Fläche; nur echte
//  Attack-/Spell-Karten (bzw. als solche zählende Effekte, `quellStufe`), eigene wie fremde.
//  Bild/Klang: `escape_dodge` (der Held weicht mit seiner Figur seitlich aus, Wind), wie Escape — aber mit `halten`: er bleibt draußen, bis die Quelle fertig aufgelöst ist
//  (Engine meldet `escape_dodge_end`), die Angriffsanimation trifft also die LEERE Zone, danach kehrt er zurück.
// ═══════════════════════════════════════════

const CARD_NAME = 'Accidental Dodge';
const SCHOOL = 'Luck';
const AUSWEICH_MS = 720;      // Länge der Animation `escape_dodge` (Client)

/** Stufe der Quelle, wenn sie eine echte Attack-/Spell-Karte ist; sonst null (keine Entscheidung). */
function quellStufe(engine, sourceCard, damageType) {
  // W30a (Al, 21.10.2026): Stempel `treatedAsAttack` (Effekt zählt als Attack eines Helden: Alluring Light, Clash of Champions …) = Fighting-Level des Helden statt gedruckter Kartenstufe.
  const stempel = engine._stempelStufe?.(sourceCard, damageType);
  if (stempel != null) return stempel;
  const src = sourceCard?.name ? engine._getCardDB()[sourceCard.name] : null;
  if (!src) return null;
  // W26a (Al, Welle 26): als Attack/Spell geltender Heldeneffekt (Alice, Broghan, Brackle, Arthor, Heragas, Kohta) = Stufe 0.
  // W27a (Al, 21.10.2026): ebenso als Attack geltende Gegenstandseffekte (Bamboo Staff, Crusader's, Javelin Throw, Sacrificial Dagger, Sword in a Bottle).
  if (src.cardType !== 'Attack' && src.cardType !== 'Spell') return engine._heldenEffektStufe?.(sourceCard.name, damageType, sourceCard) ?? null;
  return engine.spellStufeImFlug(src, sourceCard);   // 16.12.: bei Spells die wirksame Stufe (Castle of the Light Brigade & Co.)
}

/**
 * Darf der getroffene Held `hi` (Brettseite `seite`) Accidental Dodge gegen diese Stufe wirken? (Stufe der Quelle ≤ Luck-Stufe, Held kann die Karte wirken.)
 * W20c (Al 20.10.): „a Hero you control" — auch ein von `pi` übernommener Held der Gegenspalte (`seite` ≠ `pi`); Stufe aus SEINEN Ability Zones.
 */
function heldPasst(engine, pi, hi, stufe, seite, sourceCard) {
  const hero = engine.gs.players[seite]?.heroes?.[hi];
  if (!hero?.name || hero.hp <= 0) return false;
  if (engine.hasEffectImmunity(seite, hi, sourceCard)) return false;   // schon gegen diese Quelle geschützt (erste Kopie, Escape …): er würde nicht mehr getroffen
  const darf = seite === pi
    ? engine._canHeroActivateSurprise(pi, hi, CARD_NAME, { spellInHand: true })
    : engine._canHeroActivateSurprise(seite, hi, CARD_NAME, { spellInHand: true, reaktor: pi });
  if (!darf) return false;
  return stufe <= engine.effectiveSchoolLevelForCaster(SCHOOL, pi, hi, seite);
}

module.exports = {
  // Reaction-Karte: nie aktiv aus der Hand spielbar.
  canActivate: () => false,
  neverPlayable: true,
  activeIn: ['hand'],

  isPostTargetReaction: true,

  postTargetCondition(gs, pi, engine, targetedHeroes, sourceCard, opts) {
    const stufe = quellStufe(engine, sourceCard, opts?.damageType);
    if (stufe == null) return false;
    return (targetedHeroes || []).some(t => t.type === 'hero' && engine.zielSeite(t) === pi && heldPasst(engine, pi, t.heroIdx, stufe, t.owner, sourceCard));
  },

  /** Wirker: nur ein GETROFFENER eigener Held, dessen Luck-Stufe die der Quelle erreicht oder übertrifft. */
  reactionCasterAllowed(gs, pi, heroIdx, engine, info, seite = pi) {
    if (!info?.postTarget) return false;
    const stufe = quellStufe(engine, info.sourceCard, info.damageType);
    if (stufe == null) return false;
    const getroffen = (info.targetedHeroes || []).some(t => t.owner === seite && t.type === 'hero' && t.heroIdx === heroIdx && engine.zielSeite(t) === pi);
    return getroffen && heldPasst(engine, pi, heroIdx, stufe, seite, info.sourceCard);
  },

  async postTargetResolve(engine, pi, targetedHeroes, sourceCard, opts) {
    const gs = engine.gs;
    const hi = opts?.casterIdx;
    if (!Number.isInteger(hi)) return {};
    const seite = opts?.casterSeite ?? pi;   // W20c: Brettseite des Wirkers (übernommener Held)
    // Der Wirker ist der geschützte Held — und muss unter den Zielen stehen.
    const ziel = (targetedHeroes || []).find(t => t.owner === seite && t.type === 'hero' && t.heroIdx === hi);
    if (!ziel) return {};
    const hero = gs.players[seite]?.heroes?.[hi];

    engine._broadcastEvent('play_zone_animation', {
      type: 'escape_dodge', owner: seite, heroIdx: hi, zoneSlot: -1,
      halten: true,   // der Held bleibt draußen, bis die Quelle durch ist (`escape_dodge_end` aus `endeEffektImmunitaeten`): die Angriffsanimation trifft die leere Zone
    });
    await engine._delay(AUSWEICH_MS * 0.55);   // der Treffer geht erst vorbei, wenn der Held zur Seite gewichen ist

    engine.log('accidental_dodge', {
      player: gs.players[pi]?.username, hero: hero?.name || ziel.cardName,
      negated: sourceCard?.name || 'an Attack or Spell',
    });
    // Spielgestalter-Entscheidung 17.11.2026: die Immunität gilt für die GANZE Auflösung dieser einen Karte/dieses Effekts (auch über spätere Zielfenster derselben Karte, Ricochet/Duel/Divine Gift of Equality …) und endet mit ihr (`ueberFenster` → `endeEffektImmunitaeten`).
    engine.grantEffectImmunity(seite, hi, sourceCard, { ueberFenster: true, ausweichen: true });
    engine.sync();
    return {};
  },

  /**
   * CPU: gegen die EIGENEN Karten (Heilzauber auf den eigenen Helden, eigener Flächenschlag) wehrt sich der Bot nicht —
   * die Karte ist gratis, aber nicht jede Treffer-Gelegenheit ist ein Angriff.
   */
  cpuMeta: {
    reactionHeuristic(engine, promptData) {
      const ctx = promptData?._postTargetContext;
      if (!ctx) return true;
      return ctx.sourceOwner !== engine._cpuPlayerIdx;
    },
  },
};
