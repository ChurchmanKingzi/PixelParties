// ═══════════════════════════════════════════
//  CARD EFFECT: "Beato, the Butterfly Witch"
//  Hero — This Hero can use all level 1
//  Spells and Creatures.
//
//  Ascension: Track unique spell schools used
//  (Destruction, Decay, Magic Arts, Support,
//  Summoning). Display as colored orbs.
//  When all 5 collected → eligible to Ascend
//  into "Beato, the Eternal Butterfly".
//
//  Beato CANNOT be cheat-ascended.
// ═══════════════════════════════════════════

const { frostStumm, baseCardName } = require('./_hooks');   // Frost unter Chilly Dog negiert nicht
const REQUIRED_SCHOOLS = [
  { school: 'Destruction Magic', color: '#ff4444' },
  { school: 'Decay Magic',      color: '#aa44ff' },
  { school: 'Magic Arts',       color: '#4488ff' },
  { school: 'Support Magic',    color: '#ffdd44' },
  { school: 'Summoning Magic',  color: '#44ff88' },
];

const CARD_NAME = 'Beato, the Butterfly Witch';
const ASCENSION_TARGET = 'Beato, the Eternal Butterfly';

/** Initialize orbs on a hero object. */
function initOrbs(hero) {
  hero.ascensionOrbs = REQUIRED_SCHOOLS.map(s => ({
    school: s.school,
    color: s.color,
    collected: false,
  }));
  hero.ascensionReady = false;
  hero.ascensionTarget = ASCENSION_TARGET;
}

/** Try to collect a school orb. Returns true if a new orb was collected. */
function tryCollectSchool(hero, schoolName) {
  if (!hero.ascensionOrbs) return false;
  const orb = hero.ascensionOrbs.find(o => o.school === schoolName && !o.collected);
  if (!orb) return false;
  orb.collected = true;
  // Check if all orbs collected
  if (hero.ascensionOrbs.every(o => o.collected)) {
    hero.ascensionReady = true;
  }
  return true;
}

module.exports = {
  activeIn: ['hero'],
  heroEffect: true,

  // Base Beato can use any level-1 Spell/Creature regardless of school
  // stacks. For CPU decision-making, treat her as if every spell school
  // were at effective level 1 — so she ranks as a plausible caster for
  // any level-1 Spell even without real ability stacks on her.
  virtualSpellSchoolLevel: 1,

  // CPU ascension targeting: a card "progresses" Beato's ascension if it's
  // a Spell or Creature whose school matches an uncollected orb.
  ascensionNeedsCard(_cardName, cardData, engine, pi, hi) {
    const hero = engine.gs.players[pi]?.heroes?.[hi];
    if (!hero?.ascensionOrbs || hero.ascensionReady) return false;
    const ct = cardData?.cardType;
    if (ct !== 'Spell' && ct !== 'Creature') return false;
    const s1 = cardData.spellSchool1;
    const s2 = cardData.spellSchool2;
    for (const orb of hero.ascensionOrbs) {
      if (orb.collected) continue;
      if (orb.school === s1 || orb.school === s2) return true;
    }
    return false;
  },

  // CPU evaluator: 0..1 progress toward Ascension. Uses orb count.
  ascensionProgress(engine, pi, hi) {
    const hero = engine.gs.players[pi]?.heroes?.[hi];
    if (!hero?.ascensionOrbs) return 0;
    const total = hero.ascensionOrbs.length;
    if (total === 0) return 0;
    const collected = hero.ascensionOrbs.filter(o => o.collected).length;
    return collected / total;
  },

  // Passive setup in onGameStart must fire even if this hero starts
  // frozen / stunned / negated (e.g. a puzzle where she begins
  // incapacitated). Without this, her bypassLevelReq field and orb
  // tracking would never get set and would remain missing even after
  // the status is cleansed.
  bypassStatusFilter: true,

  /** Beato cannot be cheat-ascended — must earn all 5 orbs. */
  cheatAscensionBlocked: true,

  /**
   * Bypass level requirements for level-1 Spells and Creatures.
   * Checked by the engine's generic bypassLevelReq flag system.
   */
  bypassLevelReq(_gs, _pi, _heroIdx, cardData, _engine) {
    // Stufen-Regel (16.12.2026): „level 1" = AKTUELLE Stufe (die Engine prüft `hero.bypassLevelReq` gegen die gesenkte Stufe; dieser Hook folgt derselben Regel).
    const stufe = _engine?.aktuelleStufe ? _engine.aktuelleStufe(cardData, _pi, { heroIdx: _heroIdx }) : (cardData.level || 0);   // stufe-ok: Rückfall ohne Engine
    if (stufe !== 1) return false;
    const t = cardData.cardType;
    return t === 'Spell' || t === 'Creature';
  },

  hooks: {
    /** Set up orb tracking + level bypass flag at game start. */
    onGameStart: (ctx) => {
      const ps = ctx.gameState.players[ctx.cardOriginalOwner];
      const hero = ps?.heroes?.[ctx.cardHeroIdx];
      if (!hero) return;
      // Level 1 bypass flag (for client-side rendering)
      hero.bypassLevelReq = { maxLevel: 1, types: ['Spell', 'Creature'] };
      // Ascension orb tracking — nur für die Witch selbst (oder ihre angenommene Gestalt): wer nur ihren Effekt gewinnt (Dangerous Knowledge), steigt nicht „from Beato" auf.
      if (baseCardName(hero.name) === CARD_NAME) initOrbs(hero);
    },

    /**
     * Geliehen (??? the Shapeshifter): Lv-1-Freigabe und Orbs gehen mit der
     * Gestalt (H01-heroes-02). Die Aufstiegsmarke setzt der Shapeshifter
     * nach der Rueckverwandlung selbst neu.
     */
    onIdentityLost: (ctx) => {
      const hero = ctx.gameState.players[ctx.cardOriginalOwner]?.heroes?.[ctx.cardHeroIdx];
      if (!hero) return;
      if (require('./_gained-effects-shared').hatEffekt(hero, ASCENSION_TARGET)) hero.bypassLevelReq = { maxLevel: 99, types: ['Spell', 'Creature'] };   // die größere Freiheit bleibt
      else delete hero.bypassLevelReq;
      delete hero.ascensionOrbs;
      if (hero.ascensionTarget === ASCENSION_TARGET) {
        delete hero.ascensionTarget;
        delete hero.ascensionReady;
      }
    },

    /**
     * Track spell schools after a spell resolves successfully.
     * Only counts if:
     *  - Beato herself cast it (casterIdx + heroIdx match)
     *  - The spell was NOT negated by a surprise/reaction
     *  - Beato is not currently incapacitated (since bypassStatusFilter
     *    was enabled to let onGameStart fire while frozen, we must
     *    manually re-apply the filter to orb-tracking hooks)
     */
    afterSpellResolved: (ctx) => {
      // Match caster to this Beato instance
      // Styx 28.9.: Brettseite des Wirkers (`heroOwner`), nicht der Wirker —
      // uebernommen wirkt der Kontrolleur ueber Beatos Spalte.
      if ((ctx.heroOwner ?? ctx.casterIdx) !== (ctx.cardHeroOwner ?? ctx.cardOriginalOwner)) return;
      if (ctx.heroIdx !== ctx.cardHeroIdx) return;
      // Check negation flag
      if (ctx._engine.gs._spellNegatedByEffect) return;
      const hero = ctx.attachedHero;
      if (!hero?.ascensionOrbs || hero.ascensionReady) return;
      // Guard against incapacitation (undoes the module-wide bypassStatusFilter)
      if (frostStumm(ctx._engine, hero) || hero.statuses?.stunned || hero.statuses?.negated) return;
      // Get spell school from the resolved spell/attack
      const cd = ctx.spellCardData;
      if (!cd) return;
      // Only count Spells and Creatures (attacks excluded from orb tracking)
      if (cd.cardType !== 'Spell') return;
      let changed = false;
      if (cd.spellSchool1) changed = tryCollectSchool(hero, cd.spellSchool1) || changed;
      if (cd.spellSchool2) changed = tryCollectSchool(hero, cd.spellSchool2) || changed;
      if (changed) ctx._engine.sync();
    },

    /**
     * Creatures: „after USING all 5 Spell Schools" — gezählt wird jede Beschwörung, die Beato als Action ausführt (Haupt- UND Zusatzaktion, z. B. Aggressive Town Guard)
     * oder als Reaction; eine per Effekt platzierte bzw. ins Feld geholte Creature zählt nicht (Spielgestalter 23.12.2026).
     */
    onReactionResolved: (ctx) => module.exports.hooks.onAnyActionResolved(ctx),
    onAnyActionResolved: (ctx) => {
      if (ctx.actionType !== 'creature' || ctx.platzieren) return;
      if (ctx.heroIdx !== ctx.cardHeroIdx) return;
      if ((ctx.heroOwner ?? ctx.playerIdx) !== (ctx.cardHeroOwner ?? ctx.cardOriginalOwner)) return;
      const hero = ctx.attachedHero;
      if (!hero?.ascensionOrbs || hero.ascensionReady) return;
      // Guard against incapacitation (undoes the module-wide bypassStatusFilter)
      if (frostStumm(ctx._engine, hero) || hero.statuses?.stunned || hero.statuses?.negated) return;
      // Look up creature's spell school
      const cardDB = ctx._engine._getCardDB();
      const cd = cardDB[ctx.playedCardName];
      if (!cd || cd.cardType !== 'Creature') return;
      let changed = false;
      if (cd.spellSchool1) changed = tryCollectSchool(hero, cd.spellSchool1) || changed;
      if (cd.spellSchool2) changed = tryCollectSchool(hero, cd.spellSchool2) || changed;
      if (changed) ctx._engine.sync();
    },
  },
};

// ── CPU-Mulligan-Sonderregel (Hook aus shouldMulliganStartingHand) ────
// Beatos gesamter Spielplan hängt an der Schulen-Sammlung (5 Schulen →
// Ascension → Eternal Butterfly → Cardinal Beasts). Messung über 100
// Trainingsspiele: 66 % Win-Rate MIT Ascension vs. 21 % ohne — eine
// Starthand ohne Schulen-Diversität ist praktisch ein verlorenes Spiel,
// selbst wenn sie nach der generischen Spielbarkeits-Zählung "gut"
// aussieht. Kriterium: distinct Spell-Schulen über alle Lv1-castbaren
// Spells UND Creatures der Hand (Beato sammelt beide, siehe
// onCardEnterZone-Hook oben; die Witch castet nur Level 1).
//   ≤1 Schule  → 'mulligan'  (Plan nicht startbar)
//   ≥3 Schulen → 'keep'      (Plan läuft — generische Zählung überstimmen)
//   sonst      → null        (generische Regel entscheidet)
module.exports.cpuMulliganAdvice = function (engine, pi, hand) {
  try {
    const cardDB = engine._getCardDB();
    const schools = new Set();
    const handListe = hand || [];
    for (let hIdx = 0; hIdx < handListe.length; hIdx++) {
      const name = handListe[hIdx];
      const cd = cardDB[name];
      if (!cd) continue;
      if (cd.cardType !== 'Spell' && cd.cardType !== 'Creature') continue;
      // Stufen-Regel: die AKTUELLE Stufe der Handkopie (Stufen ohne Zahl bleiben „unbekannt" und zählen mit)
      const lvl = (typeof cd.level === 'number' || Number.isFinite(parseInt(cd.level, 10))) ? engine.aktuelleStufe(cd, pi, { handIdx: hIdx }) : NaN;   // stufe-ok: nur Prüfung, ob eine Stufe existiert
      if (Number.isFinite(lvl) && lvl > 1) continue; // Witch castet nur Lv1
      if (cd.spellSchool1) schools.add(cd.spellSchool1);
      if (cd.spellSchool2) schools.add(cd.spellSchool2);
    }
    if (schools.size <= 1) return 'mulligan';
    if (schools.size >= 3) return 'keep';
    return null;
  } catch {
    return null; // Fehler → generische Regel, niemals das Spiel blockieren
  }
};
