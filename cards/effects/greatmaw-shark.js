// ═══════════════════════════════════════════
//  CARD EFFECT: "Greatmaw Shark"
//  Creature (Summoning Magic, Lv1, Normal) — 80 HP
//  Archetype: Greatmaw
//
//  "You may once per turn sacrifice a Creature you control that was
//   not summoned this turn to increase the Attack stat of a Hero you
//   control by 100 until the end of the turn. You can only use this
//   effect of "Greatmaw Shark" once per turn."
//
//  The doubled "once per turn" is a HARD once-per-turn shared across
//  every Greatmaw Shark the player controls — even with 2+ Sharks,
//  only one Shark may fire, once. Wired with a shared `claimHOPT`
//  key `greatmaw_shark_effect:<pi>` (the engine's own per-instance
//  `creature-effect:<id>` HOPT still applies on top).
//
//  The sacrifice cost — including the "not summoned this turn"
//  restriction and the Greatmaw Siren / Remora relaxations — is built
//  by `_greatmaw-shared.buildGreatmawSacSpec` and resolved through the
//  engine's `resolveSacrificeCost`. The +100 ATK is granted via
//  `engine.grantTempHeroAtk` — recorded on the HERO, not on Shark —
//  so it lasts the full turn even if Shark is itself sacrificed
//  afterwards (e.g. fed to Infected Greatmaw). `_processBuffExpiry`
//  revokes it at the start of the opponent's next turn.
// ═══════════════════════════════════════════

const { buildGreatmawSacSpec } = require('./_greatmaw-shared');

const CARD_NAME = 'Greatmaw Shark';
const ATK_BONUS = 100;

// Shared HARD once-per-turn across every Greatmaw Shark a player
// controls. NOTE: `engine.claimHOPT(key, pi)` stores the claim under
// `${key}:${pi}` — it appends the player index itself. So the claim
// passes the BARE key and the peek appends ":<pi>" to match.
const SHARK_HOPT_KEY = 'greatmaw_shark_effect';
const sharkHoptUsed = (engine, pi) =>
  engine.gs.hoptUsed?.[`${SHARK_HOPT_KEY}:${pi}`] === engine.gs.turn;

// HINWEIS (1.8.): Hier stand kurzzeitig ein `creatureEffectHoptKeys`,
// damit Field Standard die Hai-Sperre mitlöst. Das war FALSCH — der
// Schlüssel gilt SPIELERWEIT über alle Kopien. Ihn zu löschen hätte bei
// zwei Haien auf dem Feld beide freigeschaltet und damit genau die
// Regel ausgehebelt, die er schützt ("nur EIN Hai-Effekt pro Runde").
// Field Standard behandelt harte Sperren jetzt richtig: solche
// Kreaturen sind schlicht keine legalen Ziele.

/** Living Heroes `pi` controls — eligible buff targets.
 *  Kontrolle statt Seite (Styx 28.9.): `physOwner` fuer IDs/Zugriffe. */
function livingHeroes(engine, pi) {
  return engine.heroesControlledBy(pi)
    .filter(e => e.hero.hp > 0 && !engine.heldUnwaehlbar(e.physOwner, e.heroIdx))   // Jack nach einem Hero-Kill (Entscheidung 170)
    .map(e => ({ physOwner: e.physOwner, heroIdx: e.heroIdx, hero: e.hero }));
}

module.exports = {
  activeIn: ['support'],
  creatureEffect: true,
  requiresTarget: true,

  canActivateCreatureEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    // Shared HARD once-per-turn — any Shark already fired this turn.
    if (sharkHoptUsed(engine, pi)) return false;
    // Need a Hero to buff and a legal tribute.
    if (livingHeroes(engine, pi).length === 0) return false;
    const spec = buildGreatmawSacSpec(engine, pi);
    return engine.canSatisfySacrifice(pi, spec, null);   // „a Creature you control“: auch sich selbst (`selbstErlaubt`, wie Green Dragoneer)
  },

  /** „You can only use this effect of "Greatmaw Shark" once per turn“: auch eine NEGIERTE Aktivierung verbraucht das gemeinsame Limit aller Sharks. `true` = zusätzlich die Rundensperre der Kopie. */
  stempelNegierteAktivierung(engine, inst, { pi } = {}) {
    engine.claimHOPT(SHARK_HOPT_KEY, pi ?? inst.controller ?? inst.owner);
    return true;
  },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const ps = gs.players[pi];
    if (!ps) return false;

    // Defensive shared-HOPT recheck (another Shark could have fired in
    // an interleaved reaction window).
    if (sharkHoptUsed(engine, pi)) return false;

    // ── Step 1: choose which Hero you control to buff ──
    const heroes = livingHeroes(engine, pi);
    if (heroes.length === 0) return false;

    // ── Preis (Opfer): fällig mit der bestätigten Wahl des Heroes, vor den Reaktionen darauf (Party Crasher) — eine Negation lässt ihn bezahlt ──
    // Cancelling the picker returns false here → HOPT stays unclaimed.
    let paid = false;
    const opfern = async (h) => {
      if (!paid) paid = !!await engine.alsAktivierungsZahler(ctx, (zahler, zCtx) => engine.resolveSacrificeCost(zCtx, buildGreatmawSacSpec(engine, zahler, {
        selbstErlaubt: true,
        title: `${CARD_NAME} — Sacrifice`,
        description: `Sacrifice a Creature you control to give ${h?.hero.name} +${ATK_BONUS} Attack.`,
        confirmLabel: '🗡️ Sacrifice!',
      })));
      return paid;
    };
    const stand = engine.negationsStand();
    const zuId = (id) => heroes.find(h => `hero-${h.physOwner}-${h.heroIdx}` === id);

    let chosen;
    if (heroes.length === 1) {
      chosen = heroes[0];
    } else {
      const targets = heroes.map(h => ({
        id: `hero-${h.physOwner}-${h.heroIdx}`,
        type: 'hero', owner: h.physOwner, heroIdx: h.heroIdx, cardName: h.hero.name,
      }));
      const picked = await ctx.promptTarget(targets, {
        title: CARD_NAME,
        description: `Choose a Hero you control to gain +${ATK_BONUS} Attack until the end of the turn.`,
        confirmLabel: `🦈 Empower! (+${ATK_BONUS})`,
        confirmClass: 'btn-success',
        cancellable: true,
        greenSelect: true,
        exclusiveTypes: true,
        maxPerType: { hero: 1 },
        nachZielwahl: (ids) => opfern(zuId(ids[0])),
      });
      if (!picked || picked.length === 0) return engine.ohneZielBenutzt(paid, stand);
      chosen = zuId(picked[0]);
      if (!chosen) return paid;
    }

    // ── Step 2: pay the sacrifice cost (nur ein Hero: ohne Wahl) ──
    if (!await opfern(chosen)) return false;

    // ── Step 3: grant the ATK until the end of the turn ──
    // grantTempHeroAtk records the grant ON THE HERO (not on Shark),
    // so it survives Shark itself being sacrificed mid-turn — e.g.
    // fed to Infected Greatmaw. `_processBuffExpiry` revokes it at the
    // start of the opponent's next turn ("rest of this turn").
    const hero = gs.players[chosen.physOwner]?.heroes?.[chosen.heroIdx];
    if (!hero || hero.hp <= 0) return false;
    engine.grantTempHeroAtk(chosen.physOwner, chosen.heroIdx, ATK_BONUS, {
      expiresAtTurn: gs.turn + 1,
      expiresForPlayer: engine.opponentOf(gs.activePlayer),
      source: CARD_NAME,
    });

    // ── Step 4: claim the shared hard-once-per-turn ──
    // claimHOPT stores under `${key}:${pi}` — pass the bare key.
    engine.claimHOPT(SHARK_HOPT_KEY, pi);

    engine.log('greatmaw_shark', {
      player: ps.username, hero: hero.name, amount: ATK_BONUS,
    });
    engine.sync();
    return true;
  },
};
