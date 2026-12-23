// ═══════════════════════════════════════════
//  CARD EFFECT: "Stealth"   (Ability)
//
//  „N) This Hero cannot be chosen by your opponent's level N or lower
//   Attacks/Spells while you control other Heroes that can be chosen."
//
//  ── Umsetzung ─────────────────────────────────────────────────
//  · Vertrag `blocksTargeting(gs, engine, info)` — bisher nur fuer
//    Support-Karten (Jetpack), seit v634 fragt `heroBlocksTargeting`
//    auch die Ability-Zonen. Die Ziel-Picker markieren den Helden dann
//    als `ineligible` (ausgegraut, nicht waehlbar).
//  · Stealth-Level = Zahl der Stealth-Belegungen des Helden
//    (`countAbilitiesForSchool`). Geblockt werden nur Attacks/Spells des
//    GEGNERS mit effektivem Level <= Stealth-Level; Kreaturen- und
//    Artefakt-Effekte bleiben frei.
//  · Anti-Lock (Als Regel, deckt sich mit „while you control other
//    Heroes that can be chosen"): der Schutz greift nur, wenn der
//    Besitzer mindestens einen ANDEREN lebenden Helden hat, der von
//    dieser Quelle gewaehlt werden kann — nicht Untargetable/Invisible
//    und nicht selbst durch Stealth gegen diese Quelle geschuetzt. Sind
//    alle uebrigen Helden ebenfalls unwaehlbar, faellt der Schutz von
//    ALLEN Stealth-Helden ab (zwei Stealth-Helden sehen einander als
//    geschuetzt → beide werden waehlbar).
//  · Nur WAEHLEN, nicht TREFFEN (v1327): im Schadenspfad (`info.hit`)
//    greift Stealth nicht — Flaechenschaden trifft den Helden.
//  · Kein Status, kein Zaehler: der Client leitet das Abzeichen direkt
//    aus der Ability-Zone ab — nichts, was der Puzzle-Editor getrennt
//    vergeben koennte.
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');

const ABILITY = 'Stealth';

function stealthLevel(engine, pi, heroIdx) {
  // W7a (M02-05, Al): Stealth ist ein Ability-Passiv und ruht bei Frost/Betäubung/„Abilities negiert" (leichte Negation nicht).
  if (engine._isHeroAbilityPassiveSilenced(pi, heroIdx)) return 0;
  return engine.heroSchoolLevel(ABILITY, pi, heroIdx);   // W4a: harte Negierung -> Stufe 0
}

/**
 * Styx 28.9.: Kontrolleur des Helden (Spalte `seite`). „you/your
 * opponent" auf der Ability gilt relativ zu ihm, nicht zur Brettseite.
 */
function kontrolleur(engine, seite, heroIdx) {
  const h = engine.gs.players[seite]?.heroes?.[heroIdx];
  return typeof engine.heroSideOf === 'function' ? engine.heroSideOf(seite, h) : seite;
}

/** Ist diese Quelle ein gegnerischer Attack/Spell, den Stealth-Level `lvl` abdeckt? */
function coveredBy(engine, lvl, info, ctrl) {
  if (lvl <= 0) return false;
  // W27a (Al, 21.10.2026): als Attack geltende Heldeneffekte (Broghan & Co.) und Gegenstandseffekte (Bamboo Staff, Crusader's …) sind IMMER Level 0.
  if (info.treatedAsLevel != null) {
    if (info.chooserIdx === ctrl || info.chooserIdx == null) return false; // eigene Karten
    return info.treatedAsLevel <= lvl;
  }
  const cd = info.sourceData;
  if (!cd || !(hasCardType(cd, 'Attack') || hasCardType(cd, 'Spell'))) return false;
  if (info.chooserIdx === ctrl || info.chooserIdx == null) return false; // eigene Karten
  // Stufen-Regel 16.12.: die gewirkte Karte zählt mit ihrer AKTUELLEN Stufe beim Wirken — auch mit den Senkungen, die am Wirker (Forbidden Grimoire, Ethan) oder an der
  // Handkopie hängen (Merkzettel `gs._gewirkteStufe`); ohne Merkzettel die Stufe im Flug (Spell) bzw. die der Seite (Attack).
  const srcLevel = hasCardType(cd, 'Spell')
    ? engine.spellStufeImFlug(cd, { owner: info.chooserIdx })
    : engine.gewirkteSpellStufe(cd.name, cd, info.chooserIdx);
  return (srcLevel ?? 0) <= lvl;
}

/**
 * Kontrolliert der Kontrolleur einen ANDEREN Helden, den diese Quelle
 * waehlen kann? Styx 28.9.: „you control" = alle Helden des Kontrolleurs
 * (auch geliehene), nicht die Helden der Brettseite.
 */
function otherChoosableHero(engine, info, ctrl) {
  const liste = typeof engine.heroesControlledBy === 'function'
    ? engine.heroesControlledBy(ctrl)
    : (engine.gs.players[info.heroOwner]?.heroes || []).map((hero, heroIdx) => ({ physOwner: info.heroOwner, heroIdx, hero }));
  // „Heroes that can be chosen" — von DIESER Quelle. Kennt der Zielwaehler
  // ihre legalen Ziele (`info.allTargets`, v871), entscheidet die Liste: ein
  // Held, den sie gar nicht anbietet (Spalten-Filter, `condition`), ist kein
  // Ausweichziel, und der Stealth-Held bleibt waehlbar (Als Ruling 9.10.).
  const legale = Array.isArray(info.allTargets) ? info.allTargets : null;
  for (const { physOwner, heroIdx: hi, hero: h } of liste) {
    if (physOwner === info.heroOwner && hi === info.heroIdx) continue;
    if (!h?.name || h.hp <= 0) continue;
    if (legale && !legale.some(t => t?.type === 'hero' && !t.ineligible && t.owner === physOwner && t.heroIdx === hi)) continue;
    if (h.statuses?.untargetable || h.statuses?.invisible) continue;
    if (coveredBy(engine, stealthLevel(engine, physOwner, hi), info, ctrl)) continue; // selbst per Stealth geschuetzt
    return true;
  }
  return false;
}

module.exports = {
  activeIn: ['ability'],

  blocksTargeting(gs, engine, info) {
    if (info._truthSeeingEye || info.ignoreUntargetable) return false;
    // ★ v1327: „cannot be CHOSEN" — kein „or hit". Seit v1193 fragt auch
    // der Schadenspfad diesen Vertrag, und Stealth liess seitdem
    // Flaechenschaden abprallen (entgegen Kartentext und der v634-
    // Absicht „blockt dort bewusst nicht"). Der Treffer traegt jetzt
    // `info.hit`.
    if (info.hit) return false;
    // Held und Zone auf der Brettseite, „Gegner" relativ zum Kontrolleur.
    const ctrl = kontrolleur(engine, info.heroOwner, info.heroIdx);
    const lvl = stealthLevel(engine, info.heroOwner, info.heroIdx);
    if (!coveredBy(engine, lvl, info, ctrl)) return false;
    return otherChoosableHero(engine, info, ctrl);
  },

  stealthLevel,
};
