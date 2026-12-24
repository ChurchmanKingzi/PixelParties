// ═══════════════════════════════════════════
//  CARD EFFECT: "Challenge"
//  Attack (Fighting Lv1, Reaction)
//
//  Cannot be played proactively. Activates via
//  the target redirect system — fires when a
//  target the player controls is chosen by a
//  single-target Attack, Spell, or Creature
//  effect.
//
//  The player selects one of their eligible
//  Heroes (Fighting Lv1, also a valid target
//  for the effect) to become the new target.
//  The entire effect resolves against the
//  Challenge user instead.
//
//  Runs through the chain visualization system.
//
//  Cards/effects with cannotBeRedirected: true
//  are immune to this card.
// ═══════════════════════════════════════════

// ─── HELPERS ─────────────────────────────

/**
 * ★ v1378 (Befund an Martyry, gleiches Muster): allgemeine Engine-Pruefung
 * fuer Reaktionen aus der Hand statt hartkodierter „Fighting"-Zaehlung —
 * so gelten Stufensenkungen, Overrides, Statussperren und Co. auch hier.
 */
function heroCanUseChallenge(engine, pi, heroIdx) {
  if (!engine?._canHeroActivateSurprise) return false;
  return engine._canHeroActivateSurprise(pi, heroIdx, 'Challenge', { spellInHand: true });
}

/**
 * Find heroes that can use Challenge AND are valid targets for the effect.
 * Excludes the currently selected target (no point redirecting to same target).
 */
// W20c (Al 20.10.: alle Reactions ueber jeden kontrollierten Helden): `{ seite, hi }` — `seite` = Brettseite des Helden (eigene Spalte
// oder uebernommener Held der Gegenspalte); der Held ist zugleich der Wirker UND das neue Ziel.
function getEligibleRedirectHeroes(gs, pi, selected, validTargets, engine) {
  const ps = gs.players[pi];
  const eligible = [];
  const kandidaten = [];
  for (let hi = 0; hi < (ps.heroes || []).length; hi++) kandidaten.push({ seite: pi, hi });
  for (const f of (engine?.fremdeReaktionsWirker ? engine.fremdeReaktionsWirker(pi, module.exports) : [])) kandidaten.push({ seite: f.seite, hi: f.heroIdx });
  for (const { seite, hi } of kandidaten) {
    const darf = seite === pi
      ? heroCanUseChallenge(engine, pi, hi)
      : engine._canHeroActivateSurprise(seite, hi, 'Challenge', { spellInHand: true, reaktor: pi });
    if (!darf) continue;

    // Must NOT be the already-selected target
    if (selected.type === 'hero' && selected.owner === seite && selected.heroIdx === hi) continue;

    // Must be a valid target for the original effect — ausgegraute Ziele (`ineligible`, z. B. Overheat: nur Artefakte waehlbar) sind nie Umleitungsziel (CARD_API: zaehlen nicht als Ausweichziel)
    const isValidTarget = validTargets.some(t =>
      t.type === 'hero' && t.owner === seite && t.heroIdx === hi && !t.ineligible
    );
    if (!isValidTarget) continue;

    eligible.push({ seite, hi });
  }
  return eligible;
}

// ─── MODULE EXPORTS ──────────────────────

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'anger_mark' }, impactMs: 260,
  },

  // Mark as a target redirect card for the engine's redirect scanner
  isTargetRedirect: true,

  /**
   * Prevent normal play — only activates via redirect system.
   */
  spellPlayCondition() {
    return false;
  },

  /**
   * Check if Challenge can activate for this targeting event.
   * @param {object} gs - Game state
   * @param {number} pi - Target owner (player being targeted)
   * @param {object} selected - The selected target
   * @param {Array} validTargets - All valid targets for the effect
   * @param {object} config - Targeting config from promptDamageTarget
   * @param {object} engine - Engine instance
   * @returns {boolean}
   */
  canRedirect(gs, pi, selected, validTargets, config, engine, sourceCard) {
    // v670 (Sweep): „chosen by an Attack, Spell or Creature effect" —
    // Helden-, Artefakt-, Trank- und Ability-Effekte als Quelle loesen
    // NICHT aus (Alleria-Muster).
    const kind = engine?.sourceEffectKind ? engine.sourceEffectKind(sourceCard) : null;
    if (kind !== 'attack' && kind !== 'spell' && kind !== 'creature') return false;
    // Must be targeting something the player controls
    // Kontrolle statt Seite (Styx 28.9.): „a target you control".
    if ((engine?.zielSeite ? engine.zielSeite(selected) : selected.owner) !== pi) return false;

    // Must have at least one eligible redirect hero
    return getEligibleRedirectHeroes(gs, pi, selected, validTargets, engine).length > 0;
  },

  /**
   * Spielgestalter-Entscheidung 16.11.2026: Umleiter sind kettbar. Die Engine ruft ZUERST `redirectWaehlen` (nur die Wahl des Helden, der die Challenge annimmt; keine Nebenwirkung), spielt dann
   * die Karte (Ablage) und lässt den Gegner mit einer Reaktion antworten (Cute Camera, Front Soldier, Reverse Trap). Erst wenn die Karte nicht negiert wurde, läuft `onRedirect` (Bilder, Log, neues
   * Ziel). Wird Challenge negiert, bleibt das Ziel, wie es war; die Karte ist verbraucht.
   * @returns {{ redirectTo: object }|null}
   */
  redirectWaehlen: async (engine, pi, selected, validTargets, config, sourceCard) => {
    const gs = engine.gs;
    const eligible = getEligibleRedirectHeroes(gs, pi, selected, validTargets, engine);
    if (eligible.length === 0) return null;

    // ── Select Hero to take the hit ──
    let selectedHeroIdx;
    let heroSeite = pi;   // W20c: Brettseite des Challenge-Helden
    if (eligible.length === 1) {
      ({ hi: selectedHeroIdx, seite: heroSeite } = eligible[0]);
    } else {
      const heroTargets = eligible.map(({ seite, hi }) => ({
        id: `hero-${seite}-${hi}`,
        type: 'hero',
        owner: seite,
        heroIdx: hi,
        cardName: gs.players[seite].heroes[hi].name,
      }));

      const picked = await engine.promptEffectTarget(pi, heroTargets, {
        maxTotal: 1,   // Einfachauswahl: ein Klick TAUSCHT das Ziel
        title: 'Challenge',
        description: 'Select a Hero to take the Challenge.',
        confirmLabel: '⚔️ Challenge!',
        confirmClass: 'btn-danger',
        cancellable: true,
        exclusiveTypes: true,
        maxPerType: { hero: 1 },
        greenSelect: true,
      });

      if (!picked || picked.length === 0) return null; // Cancelled
      const target = heroTargets.find(t => t.id === picked[0]);
      if (!target) return null;
      selectedHeroIdx = target.heroIdx;
      heroSeite = target.owner;
    }

    const challengeHero = gs.players[heroSeite]?.heroes?.[selectedHeroIdx];
    if (!challengeHero?.name) return null;

    // ── Build the redirect target ──
    // Find the matching target in validTargets for the Challenge hero
    const redirectTarget = validTargets.find(t =>
      t.type === 'hero' && t.owner === heroSeite && t.heroIdx === selectedHeroIdx
    );
    if (!redirectTarget) return null;

    return { redirectTo: redirectTarget, heroSeite, heroIdx: selectedHeroIdx };
  },

  /**
   * Execute the redirect: chain visualization + animation (nach dem Gegenreaktions-Fenster der Engine).
   * @returns {{ redirectTo: object }|null}
   */
  onRedirect: async (engine, pi, selected, validTargets, config, sourceCard, plan) => {
    const gs = engine.gs;
    const ps = gs.players[pi];
    const heroSeite = plan.heroSeite;
    const selectedHeroIdx = plan.heroIdx;
    const challengeHero = gs.players[heroSeite]?.heroes?.[selectedHeroIdx];
    if (!challengeHero?.name) return null;

    // ── Chain visualization ──
    const attackerName = config.title || sourceCard?.name || 'Effect';
    const chain = [
      {
        id: 'redirect-source',
        cardName: attackerName,
        owner: sourceCard?.controller ?? sourceCard?.owner ?? (engine.opponentOf(pi)),
        cardType: config.damageType === 'attack' ? 'Attack' : 'Spell',
        isInitialCard: true,
        negated: false,
        chainClosed: false,
      },
      {
        id: 'redirect-challenge',
        cardName: 'Challenge',
        owner: pi,
        cardType: 'Attack',
        isInitialCard: false,
        negated: false,
        chainClosed: false,
      },
    ];
    engine._broadcastChainUpdate(chain);
    await engine._delay(800);

    // Show chain resolving
    engine._broadcastEvent('reaction_chain_resolving_start', { chain });
    await engine._delay(400);
    engine._broadcastEvent('reaction_chain_link_resolving', { index: 1, cardName: 'Challenge' });
    await engine._delay(600);
    engine._broadcastEvent('reaction_chain_done', {});

    // ── Play 💢 on the attacker and the Challenge hero ──
    // If the source is a creature (support zone), show on the creature's slot, not the hero
    const attackerOwner = sourceCard?.controller ?? sourceCard?.owner ?? (engine.opponentOf(pi));
    const attackerHeroIdx = sourceCard?.heroIdx ?? 0;
    const attackerZoneSlot = sourceCard?.zone === 'support' ? (sourceCard?.zoneSlot ?? -1) : -1;
    engine._broadcastEvent('play_zone_animation', {
      type: 'anger_mark', owner: attackerOwner, heroIdx: attackerHeroIdx, zoneSlot: attackerZoneSlot,
    });
    engine._broadcastEvent('play_zone_animation', {
      type: 'anger_mark', owner: heroSeite, heroIdx: selectedHeroIdx, zoneSlot: -1,
    });
    await engine._delay(600);

    engine.log('challenge', {
      player: ps.username,
      challengeHero: challengeHero.name,
      originalTarget: selected.cardName,
      attacker: attackerName,
    });
    engine.sync();

    // Der Held rast mit Beginn der Angriffsanimation vor das Ziel, bekommt sie dort ab und fliegt danach zurück (`_schutz-regie.js`).
    return { redirectTo: plan.redirectTo, davor: { seite: heroSeite, heroIdx: selectedHeroIdx } };
  },
};
