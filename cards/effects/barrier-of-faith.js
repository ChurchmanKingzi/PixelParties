// ═══════════════════════════════════════════
//  CARD EFFECT: "Barrier of Faith"
//  Spell (Reaction, Lv1, Support Magic)
//
//  „Play this card immediately when a Hero you control would be
//   affected by a card or effect. Choose 3/2/1 Abilities from that Hero
//   and send them to the discard pile to negate any effects that card
//   or effect would have on the Hero, including damage."
//
//  Bauform (Schwester von Future Tech Escape Device)
//  ────────────────────────────────────────────────
//  • Post-Target-Fenster (`isPostTargetReaction`): feuert einmal je
//    Quelle, nachdem die Ziele feststehen — der einzige Moment, in dem
//    „would be affected" fuer JEDE Art von Wirkung greift, nicht nur
//    fuer Schaden. „a card or effect": keine Typ-Einschraenkung der
//    Quelle (anders als das Escape Device mit Attack/Spell).
//  • Der Schutz ist die Effekt-Immunitaet EINES Helden gegen die
//    laufende Aufloesung (`grantEffectImmunity`, v543): Schaden,
//    Status und alles, was ueber `addHeroStatus` laeuft. Andere Ziele
//    der Karte bleiben betroffen.
//  • 3/2/1 = Zahl der Abilities nach dem SUPPORT-MAGIC-LEVEL des
//    Casters (Lv1 → 3, Lv2 → 2, Lv3+ → 1); bei mehreren moeglichen
//    Wirkern waehlt der Spieler im Fenster der Engine. Die Abilities kommen von „that Hero" — dem
//    geschuetzten; er braucht mindestens so viele Ability-KARTEN.
//  • Auswahl per Brett-Schleife (`_ability-cost-shared`, nur
//    Abilities, exakt N Stueck, nicht abbrechbar).
// ═══════════════════════════════════════════

const { sendables, abilityCardCount, sendCardsLoop, cpuSendFallback } = require('./_ability-cost-shared');

const CARD_NAME = 'Barrier of Faith';
const SCHOOL = 'Support Magic';

/** 3/2/1 nach dem Support-Magic-Level des Casters. */
function costFor(level) {
  return level >= 3 ? 1 : (level === 2 ? 2 : 3);
}

/** Zahl der Abilities (3/2/1) nach der Support-Magic-Stufe DIESES Wirkers, inkl. Ability-Stapeln in Support Zones (Xal, Xalibur). */
function kostenVon(engine, pi, heroIdx, seite) {
  return costFor(engine.effectiveSchoolLevelForCaster(SCHOOL, pi, heroIdx, seite));
}

// W20c: „a Hero you control" = Kontrolle (eigene Spalte ohne die abgegebenen Helden, plus uebernommene der Gegenspalte); die Adresse
// bleibt physisch (`t.owner` = Brettseite). Schon geschützte Heroes nimmt das Fenster selbst heraus.
function ownHeroTargets(engine, pi, targetedHeroes, quelle = null) {
  return (targetedHeroes || []).filter(t => t.type === 'hero' && engine.zielSeite(t) === pi
    && !engine.hasEffectImmunity(t.owner, t.heroIdx, quelle));   // schon geschützt (erste Kopie, Escape …): er würde nicht mehr betroffen, eine zweite Karte wäre verschenkt
}

/** Zahl der Ability-KARTEN, die dieser Hero abgeben kann. */
const abgebbar = (engine, t) => abilityCardCount(sendables(engine, t.owner, t.heroIdx).abilities);

module.exports = {
  // ★★ v1181 — ENTKOPPELTE ZAUBERBILDER (Al 17.9.): Wird der Zauber
  // NEGIERT, laeuft sein Effekt-Rumpf nie — die Engine spielt dann diese
  // Bilder, damit der abgewehrte Zauber trotzdem zu sehen ist. Im
  // normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: { impact: { type: 'barrier_of_faith' }, impactMs: 260 },

  canActivate: () => false,
  neverPlayable: true,
  activeIn: ['hand'],
  isPostTargetReaction: true,
  // Spielgestalter-Entscheidung 17.11.2026: „would be AFFECTED" — wird auch ohne Zielwahl angeboten (`heroAffectWindow`).
  affectFenster: true,

  postTargetCondition(gs, pi, engine, targetedHeroes, sourceCard /*, opts */) {
    const eigene = ownHeroTargets(engine, pi, targetedHeroes, sourceCard);
    if (eigene.length === 0) return false;
    // Mindestens ein betroffener Held hat genug Ability-Karten fuer mindestens einen Wirker.
    const wirker = engine.reaktionsWirkerFuer(pi, CARD_NAME, module.exports, { spellInHand: true });
    return wirker.some(({ seite, heroIdx }) => { const n = kostenVon(engine, pi, heroIdx, seite); return eigene.some(t => abgebbar(engine, t) >= n); });
  },

  /** Wirkerwahl der Engine (Als Vorgabe 6.9.: kein automatischer Vorzug der hoechsten Stufe): nur Wirker, fuer deren Kosten ein betroffener Held aufkommt. */
  reactionCasterAllowed(gs, pi, heroIdx, engine, info, seite = pi) {
    if (!info?.postTarget) return true;
    const n = kostenVon(engine, pi, heroIdx, seite);
    return ownHeroTargets(engine, pi, info.targetedHeroes, info.sourceCard).some(t => abgebbar(engine, t) >= n);
  },
  /** Zeile am Knopf der Wirkerwahl: die Stufe des Wirkers bestimmt die Kosten. */
  wirkerHinweis(engine, pi, heroIdx, seite) {
    const n = kostenVon(engine, pi, heroIdx, seite);
    return `Send ${n} Abilit${n === 1 ? 'y' : 'ies'}.`;
  },

  async postTargetResolve(engine, pi, targetedHeroes, sourceCard, opts) {
    const gs = engine.gs;
    const ps = gs.players[pi];
    // Wirker und Wisdom hat das Fenster schon abgewickelt (`casterIdx`/`casterSeite`).
    if (!Number.isInteger(opts?.casterIdx) || opts.casterIdx < 0) return {};
    const n = kostenVon(engine, pi, opts.casterIdx, opts.casterSeite ?? pi);

    // WER wird geschuetzt? („that Hero" — er zahlt die Abilities.)
    const kandidaten = ownHeroTargets(engine, pi, targetedHeroes, sourceCard).filter(t => abgebbar(engine, t) >= n);
    if (kandidaten.length === 0) return {};
    let ziel = kandidaten[0];
    if (kandidaten.length > 1) {
      const erlaubt = new Set(kandidaten.map(t => `${t.owner}:${t.heroIdx}`));
      const auswahl = [...new Set(kandidaten.map(t => t.owner))]
        .flatMap(o => engine.getHeroTargets(o)).filter(t => erlaubt.has(`${t.owner}:${t.heroIdx}`));   // W20c: Adresse physisch
      if (auswahl.length > 1) {
        const wahl = await engine.promptEffectTarget(pi, auswahl, {
          title: CARD_NAME,
          description: `Choose which of your Heroes the barrier protects — it sends ${n} of its Abilities to the discard pile and ignores every effect of this card.`,
          confirmLabel: '✨ Protect!',
          confirmClass: 'btn-success',
          greenSelect: true,
          cancellable: false,   // pflichtwahl: die Reaktion ist schon gespielt
          maxTotal: 1,
        });
        const id = Array.isArray(wahl) ? wahl[0] : wahl;
        const g = auswahl.find(t => t.id === id);
        if (g) ziel = kandidaten.find(t => t.owner === g.owner && t.heroIdx === g.heroIdx) || ziel;
      }
    }

    const hero = engine.gs.players[ziel.owner]?.heroes?.[ziel.heroIdx];
    const res = await sendCardsLoop(engine, pi, ziel.heroIdx, {
      cardName: CARD_NAME, kinds: ['ability'], min: n, max: n, amount: 0,
      ...(ziel.owner !== pi ? { heroOwner: ziel.owner } : {}),   // W20c: Brettseite des geschuetzten (uebernommenen) Helden
      confirmLabel: '✨ Send',
      describe: (sent, _a, remaining) => `Send ${remaining} more Abilit${remaining === 1 ? 'y' : 'ies'} attached to ${hero?.name || 'the Hero'} to the discard pile (${sent}/${n} sent).`,
    });
    if (res.aborted || res.sent < n) return {};
    engine._broadcastEvent('play_zone_animation', {
      type: 'barrier_of_faith', owner: ziel.owner, heroIdx: ziel.heroIdx, zoneSlot: -1,
    });
    await engine._delay(480);
    engine.log('barrier_of_faith', {
      player: ps.username, hero: hero?.name || ziel.cardName, sent: n,
      negated: sourceCard?.name || 'a card or effect',
    });
    // Spielgestalter-Entscheidung 17.11.2026: die Immunität gilt für die GANZE Auflösung dieser einen Karte/dieses Effekts (auch über spätere Zielfenster derselben Karte, Ricochet/Duel/Divine Gift of Equality …) und endet mit ihr (`ueberFenster` → `endeEffektImmunitaeten`).
    engine.grantEffectImmunity(ziel.owner, ziel.heroIdx, sourceCard, { ueberFenster: true });
    engine.sync();
    return {};
  },

  /**
   * CPU — OB: nur gegen einen toedlichen Treffer (der Reaktions-Kanal
   * darf uebersteuern). WAS: Lernkanal, sonst Fremdschul-Abilities vor
   * Support Magic.
   */
  cpuMeta: {
    reactionHeuristic(engine /*, promptData */) {
      return engine._rxDamageCtx?.tag === 'lethal';
    },
  },
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'effectTarget') return undefined;
    return cpuSendFallback(engine, promptData, { school: SCHOOL });
  },
};
