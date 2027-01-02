// ═══════════════════════════════════════════
//  CARD EFFECT: "Infected Greatmaw"
//  Creature (Summoning Magic, Lv1, Normal) — 50 HP
//  Archetype: Greatmaw
//
//  "You may once per turn sacrifice another Creature you control that
//   was not summoned this turn to choose a target and deal damage
//   equal to the Attack stat of one of your Heroes to it. That is
//   treated as that Hero hitting the target with an Attack."
//
//  • Once-per-turn = the engine's default per-instance `creatureEffect`
//    soft HOPT (two Infected Greatmaws each get one use).
//  • "another Creature" — `resolveSacrificeCost` auto-excludes the
//    activating Creature's own instance, so Infected can't tribute
//    itself. The "not summoned this turn" restriction (+ the Greatmaw
//    Siren / Remora relaxations) come from `buildGreatmawSacSpec`.
//  • Flow (per design): choose Hero → choose target → pay the
//    sacrifice → THEN the Reaction window. The sacrifice is paid in
//    `promptDamageTarget`'s `onTargetChosen` hook — AFTER the target
//    is chosen, BEFORE the redirect / surprise / post-target windows
//    open — so the opponent can never commit Reactions / resources to
//    an effect the player then backs out of.
//  • "Treated as that Hero hitting the target with an Attack" —
//    `attackerSourceOverride` makes the reaction windows AND the
//    damage attribute the hit to the CHOSEN Hero, so retaliation
//    (Booby Trap, Fireshield, …) punishes that Hero, not Infected.
//  • ★ W29a (Al, 21.10.2026): der Treffer zaehlt als Attack des gewaehlten
//    Helden, und seine STUFE ist gleich dessen FIGHTING-LEVEL (ohne
//    Fighting = Level 0): „Lv gleich dem Fighting-Level des Heroes". Die
//    Quellobjekte (`attackerSourceOverride` fuer Zielwahl und Reaktions-
//    fenster, `source` fuer den Treffer) tragen den Stempel
//    `treatedAsAttack: { level }` — dynamisch (Getter), also immer das
//    aktuelle Fighting-Level; Leser: Stealth, Jetpack, Glass Wall, Test
//    Flight, Escape Device, Alliance, Dive Down ueber
//    `engine._heldenEffektStufe` bzw. `info.treatedAsLevel`.
// ═══════════════════════════════════════════

const { buildGreatmawSacSpec } = require('./_greatmaw-shared');

const CARD_NAME = 'Infected Greatmaw';

/** Living Heroes `pi` controls — eligible ATK sources.
 *  Kontrolle statt Seite (Styx 28.9.): `physOwner` fuer IDs/Zugriffe. */
function livingHeroes(engine, pi) {
  return engine.heroesControlledBy(pi)
    .filter(e => e.hero.hp > 0 && !engine.heldUnwaehlbar(e.physOwner, e.heroIdx))   // Jack nach einem Hero-Kill (Entscheidung 170)
    // W32a (Al, 22.10.2026): „treated as that Hero hitting the target with an Attack" — nur Helden, die ANGREIFEN können (nicht Frozen/Stunned/Webbed/Negated/gesperrt).
    .filter(e => engine.heroKannAngreifen(e.physOwner, e.heroIdx, pi))
    .map(e => ({ physOwner: e.physOwner, heroIdx: e.heroIdx, hero: e.hero }));
}

/** W29a: Stempel „zaehlt als Attack dieses Helden" mit Level = aktuelles Fighting-Level (inkl. Fighting in Support Zones; negiert = 0). */
function attackStempel(engine, owner, heroIdx) {
  return { get level() { return engine.effectiveSchoolLevelForCaster('Fighting', owner, heroIdx, owner) || 0; } };
}

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'explosion' }, impactMs: 260,
  },

  activeIn: ['support'],
  creatureEffect: true,
  requiresTarget: true,

  cpuMeta: {
    // ── ATK-Umsetzer ────────────────────────────────────────────────
    // Verwandelt 1×/Zug je Instanz die ATK eines eigenen Helden in
    // Schaden. Datengrundlage des Angriffswert-Terms in evaluateState:
    // ohne mindestens einen deklarierten Umsetzer (oder eine
    // Attack-Karte auf der Hand) ist ATK dort wertlos — genau richtig,
    // weil ein Held ohne Ausschütter seine ATK nie zu Schaden macht.
    atkConversionsPerTurn: 1,

    // ── Wincondition-Boden (Designer-Vorgabe) ───────────────────────
    // Der einzige wiederholbare Ausschütter des Decks. Gemessen
    // (1268 Spiele) WR nach Aktivierungen: 0-2 → 12-13%, 3 → 28%,
    // 4 → 48%, 5+ → 45%; Schnitt lag bei 2.23 Aktivierungen/Spiel.
    // Gelernter Wert 57.9 — schon der höchste im Deck, aber nicht
    // deutlich genug, um im Gratis-Pfad und in der Tutor-Wahl zu
    // gewinnen. Wirkt nur nach oben.
    cardValueFloor: 70,
  },

  canActivateCreatureEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    // Need a Hero to source the damage and a legal tribute (self is
    // auto-excluded by resolveSacrificeCost → satisfies "another").
    if (livingHeroes(engine, pi).length === 0) return false;
    const spec = buildGreatmawSacSpec(engine, pi);
    return engine.canSatisfySacrifice(pi, spec, ctx.card?.id);
  },

  // W40a (Al, 22.10.2026, Punkt 3): `wdh` = Wiederholung durch Idej Sword - Kunagi („perform that Attack again") — derselbe Held schlägt erneut; die KOSTEN fallen erneut an (ein weiteres Opfer:
  // ohne zahlbares Opfer findet die Wiederholung nicht statt und kostet nichts); der Einmal-pro-Zug-Stempel der Engine bleibt unberührt.
  async onCreatureEffect(ctx, wdh) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const ps = gs.players[pi];
    if (!ps) return false;

    // ── Step 1: choose one of your Heroes (the "attacker") ──
    const heroes = livingHeroes(engine, pi);
    if (heroes.length === 0) return false;

    let attacker;
    if (wdh) {
      attacker = heroes.find(h => h.physOwner === wdh.physOwner && h.heroIdx === wdh.heroIdx);
      if (!attacker) return false;
    } else if (heroes.length === 1) {
      attacker = heroes[0];
      // „choose … one of your Heroes" mit nur einem Hero: keine Frage, aber gewählt — Party Crasher darf antworten (wie bei der Frage unten; Spielgestalter 24.12.2026)
      if (await engine._anlegeWahlNegiert(pi, attacker.physOwner, attacker.heroIdx, ctx.card)) return false;
    } else {
      const targets = heroes.map(h => ({
        id: `hero-${h.physOwner}-${h.heroIdx}`,
        type: 'hero', owner: h.physOwner, heroIdx: h.heroIdx, cardName: h.hero.name,
      }));
      const picked = await ctx.promptTarget(targets, {
        title: CARD_NAME,
        description: 'Choose one of your Heroes. The target takes damage equal to that Hero’s Attack.',
        confirmLabel: '🦷 Choose Hero!',
        confirmClass: 'btn-info',
        cancellable: true,
        greenSelect: true,
        exclusiveTypes: true,
        maxPerType: { hero: 1 },
        _skipRedirectCheck: true, _skipSurpriseCheck: true, // dieser Hero schlägt zu, er wird nicht getroffen — seine Surprise („when the user is hit") meldet sich nicht
      });
      if (!picked || picked.length === 0) return false;
      attacker = heroes.find(h => `hero-${h.physOwner}-${h.heroIdx}` === picked[0]);
      if (!attacker) return false;
    }
    const attackerHeroIdx = attacker.heroIdx;
    const attackerOwner = attacker.physOwner;

    // Sacrifice spec — paid inside `onTargetChosen` below.
    const spec = (zahler) => buildGreatmawSacSpec(engine, zahler, {
      title: `${CARD_NAME} — Sacrifice`,
      description: 'Sacrifice another Creature you control to fuel the strike.',
      confirmLabel: '🗡️ Sacrifice!',
    });

    // ── Step 2: choose the target ──
    // The sacrifice is paid via `onTargetChosen` — AFTER the target is
    // picked, BEFORE the reaction windows. `attackerSourceOverride`
    // makes redirect / surprise / post-target reactions (and the
    // retaliation they drive) see the chosen Hero as the attacker.
    if (wdh && !engine.canSatisfySacrifice(engine.aktivierungsZahler(ctx), spec(engine.aktivierungsZahler(ctx)), ctx.card?.id)) return false;   // W40a: kein weiteres Opfer → keine Wiederholung, nichts bezahlt
    let paid = false;
    const atkPreview = Math.max(0, attacker.hero.atk || 0);
    // ★ R-12 (Al 26.10.): `heldenEffektZielwahl` trennt Negierung im Zielfenster (Surprise, Hand-Reaktion, Schutz-/Redirect-Fenster) vom Abbruch des Spielers (W36a, wie Broghan & Co.).
    const { target, negiert } = await engine.heldenEffektZielwahl(ctx, {
      side: 'any',
      types: ['hero', 'creature'],
      damageType: 'attack',
      baseDamage: atkPreview,
      title: CARD_NAME,
      description: `Deal ${attacker.hero.name}’s Attack (${atkPreview}) to a target as ${attacker.hero.name}’s Attack.`,
      confirmLabel: `💥 Strike! (${atkPreview})`,
      confirmClass: 'btn-danger',
      cancellable: true,
      noSpellCancel: true, // Infected is a Creature effect, not a Spell
      attackerSourceOverride: {
        name: attacker.hero.name, owner: pi, controller: pi,
        heroIdx: attackerHeroIdx, zone: 'hand', _heroAttackSource: true,
        treatedAsAttack: attackStempel(engine, attackerOwner, attackerHeroIdx),   // W29a: Stufe = Fighting-Level des Helden
        // Uebernommener Held: physische Seite wie beim Charme-Angriff.
        ...(attackerOwner !== pi ? { heroOwner: attackerOwner } : {}),
      },
      onTargetChosen: async () => {
        // Idempotent — a dead-target retarget re-enters promptDamageTarget.
        if (paid) return true;
        paid = await engine.alsAktivierungsZahler(ctx, (zahler, zCtx) => engine.resolveSacrificeCost(zCtx, spec(zahler)));
        return paid;
      },
    });

    if (!target) {
      // Null = the player cancelled, OR the effect was negated by a
      // post-sacrifice reaction (Booby Trap killed the attacker, etc.).
      // If the sacrifice was already paid, the use IS spent (claim HOPT
      // by returning true); a pre-sacrifice cancel returns false.
      // R-12 (Al 26.10.): ein NEGIERTER Treffer (Opfer bezahlt) zählt als gespielte Attack des gewählten Helden (W36a, wie Broghan & Co.).
      if (negiert && paid) await engine.zaehleAlsArt('attack', { pi, heroIdx: attackerHeroIdx, heroOwner: attackerOwner, name: CARD_NAME });
      return paid;
    }

    // ── Step 3: deal the damage as that Hero's Attack ──
    // The sacrifice + surprise window already resolved inside
    // promptDamageTarget; actionDealDamage skips the re-check via
    // `_surpriseCheckedHeroes`. Re-read the Hero live — a reaction
    // could have changed its ATK or killed it.
    const hero = gs.players[attackerOwner]?.heroes?.[attackerHeroIdx];
    if (!hero || hero.hp <= 0) {
      engine.log('infected_greatmaw_fizzle', { player: ps.username, reason: 'hero_gone' });
      engine.sync();
      return true; // cost paid — effect fizzles but the use is spent
    }
    let damage = Math.max(0, hero.atk || 0);
    // "Treated as that Hero hitting the target with an Attack" — the
    // damage source is the Hero, type 'attack', so afterDamage-style
    // retaliation (Fireshield) routes to the Hero, not Infected.
    const source = { name: hero.name, owner: pi, heroIdx: attackerHeroIdx, treatedAsAttack: attackStempel(engine, attackerOwner, attackerHeroIdx) };   // W29a: Stufe = Fighting-Level
    // Uebernommener Held: `heroOwner` = physische Seite (Konvention
    // der Charme-Angriffe in der Engine), `owner` bleibt der Spieler.
    if (attackerOwner !== pi) { source.controller = pi; source.heroOwner = attackerOwner; }

    // Re-resolve the live target — a reaction could have moved or
    // killed it between the pick and here.
    let tHero = null, tInst = null;
    if (target.type === 'hero') {
      tHero = gs.players[target.owner]?.heroes?.[target.heroIdx];
      if (!tHero || tHero.hp <= 0) { engine.sync(); return true; }
    } else if (target.cardInstance) {
      tInst = engine.cardInstances.find(c => c.id === target.cardInstance.id);
      if (!tInst || tInst.zone !== 'support') { engine.sync(); return true; }
    } else {
      engine.sync();
      return true;
    }

    // ── Ram animation ──
    // The chosen Hero physically charges the target and returns — the
    // same visual The Yeeting / Phoenix Tackle use, reinforcing that
    // this hit is "that Hero attacking".
    const tgtHeroIdx = tInst ? tInst.heroIdx : target.heroIdx;
    engine._broadcastEvent('play_ram_animation', {
      sourceOwner: attackerOwner, sourceHeroIdx: attackerHeroIdx,
      targetOwner: target.owner, targetHeroIdx: tgtHeroIdx,
      targetZoneSlot: tInst ? tInst.zoneSlot : undefined,
      cardName: hero.name, duration: 1200,
    });
    await engine._delay(150); // Hero reaches the target at ~12% of 1200ms

    // Impact at the moment of contact.
    engine._broadcastEvent('play_zone_animation', {
      type: 'explosion', owner: target.owner,
      heroIdx: tgtHeroIdx, zoneSlot: tInst ? tInst.zoneSlot : -1,
    });
    await engine._delay(200);

    // Damage, dealt as that Hero's Attack.
    // W32a (Al, 22.10.2026): der Treffer zählt als Attack des gewählten Helden — Attack-Reaktionen (Magic Topaz, Arrows …) über die virtuelle Attack-Kette.
    await engine.alsAttackKette({ name: CARD_NAME, pi, heroIdx: attackerHeroIdx, heroOwner: attackerOwner, ziele: [target], wiederhole: () => module.exports.onCreatureEffect(ctx, { physOwner: attackerOwner, heroIdx: attackerHeroIdx }), resolve: async () => {
    damage = Math.max(0, hero.atk || 0);   // nach den Pfeilen (Spielgestalter 1.1.2027)
    if (tHero) {
      await engine.actionDealDamage(source, tHero, damage, 'attack');
    } else if (tInst) {
      await engine.actionDealCreatureDamage(
        source, tInst, damage, 'attack',
        { sourceOwner: pi, canBeNegated: true },
      );
    }
    return true;
    } });

    engine.log('infected_greatmaw', {
      player: ps.username, hero: hero.name, damage,
      target: target.cardName || target.type,
    });
    engine.sync();
    return true;
  },
};
