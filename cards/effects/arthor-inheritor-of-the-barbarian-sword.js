// ═══════════════════════════════════════════
//  CARD EFFECT: "Arthor, Inheritor of the Barbarian Sword"
//  Ascended Hero — 550 HP, 80 ATK — BANNED
//  Ascension bonus: Fighting 3 OR Summoning Magic 3 (W71a, Al: ODER, nicht UND -
//  `performAscensionBonus` laesst den Spieler EINE Alternative waehlen)
//
//  Ascension condition (base Arthor + both equips):
//  "Legendary Sword of a Barbarian King" AND
//  "Summoning Circle" must be equipped.
//  Not cheat-ascendable.
//
//  Hero Effect (once per turn, Main Phase):
//  Deal 300 damage to any target.
//  This is treated as an Attack — triggers
//  afterSpellResolved with Attack card data so
//  Legendary Sword's summon grant, Vampiric Sword
//  heals, and other Attack-reactive effects work.
// ═══════════════════════════════════════════

const CARD_NAME = 'Arthor, Inheritor of the Barbarian Sword';
const DAMAGE    = 300;

// Minimal fake card data for afterSpellResolved
const FAKE_ATTACK_DATA = {
  name: CARD_NAME,
  cardType: 'Attack',
  subtype: 'Normal',
  level: 0,
};

module.exports = {
  // W26a (Al, Welle 26): als Attack geltender Heldeneffekt ohne Karte — Stufen-Bedingungen ("level X or lower": Glass Wall, Test Flight, Future Tech Escape Device …) lesen die Quellstufe.
  // W32a (Al, 22.10.2026): „Zählt als Attack/Spell eines Helden = Ability-Level dieses Helden": die Quellstufe ist das FIGHTING-LEVEL Arthors (nicht mehr fix 0) — Engine: `_heldenEffektStufe`.
  treatedAsAttack: { ability: 'Fighting' },
  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  activeIn: ['hero'],
  heroEffect: true,
  // Rein schaedlich: 300 Schaden auf ein beliebiges Ziel, gilt als Attack.
  // Unter dem Spielstart-Schutz nicht nutzbar (Als Ruling 8.8.).
  heroEffectHarmfulOnly: true,

  // Als Vorgabe 29.9.: `heroOwner` = Brettseite eines geliehenen Helden
  // (Abilities in SEINE Zonen, Quelle Deck/Hand von `pi`).
  async onAscensionBonus(engine, pi, heroIdx, heroOwner) {
    await engine.performAscensionBonus(pi, heroIdx, ['Fighting', 'Summoning Magic'], heroOwner);
  },

  canActivateHeroEffect(ctx) {
    // ★ W34a (Al, 22.10.2026): ein Effekt, der als Attack zählt, unterliegt den Attack-Zählern und -Sperren (Berserk-Limit, Knife Throw, Rioting Village, Mirjam, Muras …) — `heroKannAngreifen`.
    if (!ctx._engine.heroKannAngreifen(ctx.cardHeroOwner ?? ctx.cardOwner, ctx.cardHeroIdx, ctx.cardOwner, { name: 'Arthor, Inheritor of the Barbarian Sword' })) return false;
    return true; // HOPT handled by engine; hero must be alive (engine checks)
  },

  // W40a (Al, 22.10.2026): `wdh` = Wiederholung durch Idej Sword - Kunagi ("perform that Attack again"): derselbe Schlag, neues Ziel, ohne Einmal-Stempel.
  async onHeroEffect(ctx, wdh) {
    const engine  = ctx._engine;
    const gs      = engine.gs;
    const pi      = ctx.cardOwner;
    const heroIdx = ctx.cardHeroIdx;
    const ps      = gs.players[pi];
    // Styx 28.9.: Arthor steht ggf. auf der Brettseite des Gegners.
    const feld    = ctx.cardHeroOwner ?? pi;
    const hero    = ctx.attachedHero ?? gs.players[feld]?.heroes?.[heroIdx];
    if (!hero?.name || hero.hp <= 0) return false;

    const { clearArmedArrows } = require('./_arrows-shared');

    // Set up damage log (needed for afterSpellResolved target tracking)
    const protokollZurueck = engine.eigenesZielprotokoll(ctx.card.name);

    // Prompt for any target
    // ★ W36a (Al, 22.10.2026): „Negierter Treffer: ja, definitiv" — wird der Treffer im Zielfenster NEGIERT (Invisibility Cloak, Schutzkarten …), ist der Effekt für die Runde verbraucht (Einmal-Stempel bleibt, Rückgabe `true`) und zählt als gespielte Attack (Muster Alice); ein Abbruch des Spielers bleibt ein Abbruch.
    const { target, negiert } = await engine.heldenEffektZielwahl(ctx, {
      side: 'any',
      types: ['hero', 'creature'],
      damageType: 'attack',
      baseDamage: DAMAGE,
      title: CARD_NAME,
      description: `Deal ${DAMAGE} damage to any target. (Treated as an Attack)`,
      confirmLabel: `⚔️ ${DAMAGE} Damage!`,
      confirmClass: 'btn-danger',
      cancellable: true,
    });

    if (negiert) {
      protokollZurueck();
      await engine.zaehleAlsArt('attack', { pi, heroIdx, heroOwner: feld, name: CARD_NAME });
      engine.sync();
      return true;
    }
    if (!target) {
      protokollZurueck();
      return false;
    }

    const tgtOwner   = target.owner;
    const tgtHeroIdx = target.heroIdx;
    const tgtSlot    = target.type === 'hero' ? -1 : target.slotIdx;

    // ── Wrap the damage in a virtual Attack-typed reaction chain ──
    // Arrows (Bomb Arrow, Flame Arrow, Poisoned Arrow, …) and any
    // other Attack-listening reaction hook on `chain.find(l =>
    // l.isInitialCard).cardType === 'Attack'`. Without this wrapper
    // the chain link the engine builds for the hero-effect path is
    // typed `'Hero'` and Arrows never see the attack. Routing the
    // damage step through `executeCardWithChain({ cardType: 'Attack',
    // resolve: <damage> })` opens a real Attack reaction window
    // BEFORE damage applies — Arrows can join, arm the attacker, and
    // the existing `applyArrowsBeforeDamage` / `applyArrowsAfterDamage`
    // pipeline kicks in for the actual hit.
    // ★ W34a (Al, 22.10.2026, Punkt 3): ein Treffer-Ereignis = ein Zählschritt der Attack-Zähler (wie `alsAttackKette`, das Arthor mit eigener Kette ersetzt).
    await engine.zaehleAlsArt('attack', { pi, heroIdx, heroOwner: feld, name: CARD_NAME });
    // Befund 30.11.: der Treffer läuft als Wurf dieses Helden (`engine.mitAlsArtWurf`, wie in `alsAttackKette`) — Cheering Rabbit erkennt daran seinen ersten Attack (`laufenderWurf`).
    const attackResult = await engine.mitAlsArtWurf({ name: CARD_NAME, pi, heroIdx, heroOwner: feld }, () => engine.executeCardWithChain({
      cardName: CARD_NAME,
      owner: pi,
      cardType: 'Attack',
      heroIdx,
      casterOwner: feld,   // Styx 28.9.: Seite des Wirkers
      fromBoard: true,
      zaehltAlsArt: 'attack',
      resolve: async () => {
        engine._broadcastEvent('red_lightning_rain', {
          owner: tgtOwner, heroIdx: tgtHeroIdx, zoneSlot: tgtSlot,
        });
        await engine._delay(500);

        // je Einsatz eine NEUE Quelle: an der bleibenden Heldeninstanz bliebe „Attack schon gemeldet" stehen, ab dem zweiten Einsatz hörte sie niemand mehr
        const quelle = { name: CARD_NAME, owner: pi, controller: pi, heroIdx, ...(feld !== pi ? { heroOwner: feld } : {}) };
        if (target.type === 'hero') {
          const tgtHero = gs.players[tgtOwner]?.heroes?.[tgtHeroIdx];
          if (tgtHero && tgtHero.hp > 0) {
            await engine.actionDealDamage(quelle, tgtHero, DAMAGE, 'attack');
          }
        } else if (target.cardInstance) {
          await engine.actionDealCreatureDamage(
            quelle,
            target.cardInstance, DAMAGE, 'attack',
            { sourceOwner: pi, canBeNegated: true },
          );
        }
        return true;
      },
    }));

    // Negated by a Surprise / counter-reaction → still spend the HOPT
    // (engine handles), but skip damage-side cleanup.
    // ★ v1328: auch gefizzelt (Arthor waehrend der Kette handlungsunfaehig).
    if (attackResult?.negated || attackResult?.fizzled) {
      protokollZurueck();
      await clearArmedArrows(engine, pi);
      return true;
    }

    // Collect unique targets
    const uniqueTargets = [];
    const seenIds = new Set();
    for (const t of (gs._spellDamageLog || [])) {
      if (!seenIds.has(t.id)) { seenIds.add(t.id); uniqueTargets.push(t); }
    }
    protokollZurueck();

    // Fire afterSpellResolved as an Attack so reactive equips trigger
    // (Vampiric Sword's lifesteal, Legendary Sword's summon grant, …).
    // W39a: derselbe Abschluss wie bei allen Effekten, die als Attack zählen (`alsAttackKette`): Stufe = Fighting-Level, `_alsEffekt` (kein gewirkter Spell), `heroOwner` = Brettseite.
    if (!attackResult?.negated && !attackResult?.fizzled) await engine.meldeAttackAufgeloest({ name: CARD_NAME, pi, heroIdx, heroOwner: feld, ziele: uniqueTargets, wiederhole: () => module.exports.onHeroEffect(ctx, true) });

    // Drop any arrows armed for this attack — server.js auto-clears
    // for normal Spell/Attack plays via doPlaySpell, but the hero-
    // effect path doesn't go through there, so we clean up manually.
    // Idempotent: no-op if no arrows were armed.
    await clearArmedArrows(engine, pi);

    engine.log('arthor_ascended_strike', {
      player: ps.username, target: target.cardName, damage: DAMAGE,
    });
    engine.sync();
    return true;
  },
};
