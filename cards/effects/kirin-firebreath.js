// ═══════════════════════════════════════════
//  CARD EFFECT: "Kirin Firebreath"
//  Spell (Destruction Magic Lv0, Normal)
//  Archetype: Rebelliokai
//
//  Effect:
//    Delete 1 "Rebelliokai Courtly Kirin" from
//    your discard pile to play this card. Choose
//    a target and deal 50 damage to it as many
//    times as you have "Rebelliokai" Creatures
//    with different names in your discard pile.
//
//  ★ W4b (Al, Welle 4): ÜBERHOLT — die Kosten werden jetzt VOR dem Reaktionsfenster bezahlt (`payActivationCost`, siehe unten)
//  und bleiben bei Ganz-Negierung bezahlt; die Zielwahl danach ist nicht mehr abbrechbar. Der Rest dieses Absatzes beschreibt den alten Ablauf.
//
//  House clarifications (per user spec):
//    • Cost (delete Courtly Kirin) is paid AFTER
//      the first target is selected, BEFORE damage
//      is calculated. The chain-reaction window is
//      the player's last cancellation point — once
//      the first target is locked in, the cost
//      becomes mandatory and the strikes resolve.
//    • The deleted Kirin does NOT count toward the
//      strike scaling (count snapshots after cost
//      is paid).
//    • The player picks a NEW target for each
//      individual 50-damage strike. Each strike is
//      its own damage instance — per-hit reactions
//      (Anti Magic Shield, Fireshield, …) negate
//      ONLY their own strike; the rest continue.
//      A whole-Spell negation (`_spellNegatedByEffect`)
//      breaks the loop early.
//
//  Wiring:
//    • `spellPlayCondition` gates play on a
//      Courtly Kirin sitting in the controller's
//      discard pile.
//    • Cost lives inside `onPlay` (no
//      `payActivationCost`). The chain-reaction
//      window precedes onPlay; if the Spell is
//      negated mid-chain, onPlay never fires and
//      no Kirin is deleted.
//    • `payRebelliokaiCost` does the visible
//      discard→deleted transit (sync + chained
//      flying-card animation + 560 ms wait + push
//      to deletedPile). Must `await` so the count
//      below sees the post-cost discard pile.
//    • Damage type 'destruction_spell' — Anti
//      Magic Shield / Smug Coin / Fireshield each
//      see one independent strike per loop tick.
// ═══════════════════════════════════════════

const {
  countDifferentRebelliokaiInDiscard,
  payRebelliokaiCost,
  zaehltNachKosten,
} = require('./_rebelliokai-shared');
const { ablageAusgangGesperrt } = require('./_pfad-shared');
const { ablagePlatz } = require('./_future-tech-shared');   // auch eine Prototypes, die gerade so heißt, bezahlt die Kosten
const { zweitwurfSchlaege } = require('./_second-target-shared');

const CARD_NAME    = 'Kirin Firebreath';
const COST_NAME    = 'Rebelliokai Courtly Kirin';
const STRIKE_DMG   = 50;
const STRIKE_DELAY = 280; // ms between strikes — readable but snappy

module.exports = {
  // W80a: erwartete Schlagzahl fuer die CPU-Bilanz (Monia: Mehrfachtreffer). Die Kosten sind beim Angebot schon bezahlt, der Zaehler also der echte.
  cpuMeta: { erwarteteSchlaege: (engine, pi) => countDifferentRebelliokaiInDiscard(engine.gs.players[pi], engine) },
  // ★ Als Ruling (Al 26.10., Flame Avalanche: „Wenn du andere Schadenskarten unspielbar machst, müssen das Vial und Rockfall auch sein!"): die Karte richtet NUR Schaden an Zielen an (das Löschen ist nur Kostenpunkt) —
  // unter der Schadenssperre (`ps.damageLocked`) unspielbar (Karte bleibt auf der Hand, keine Aktion/Kosten; Sperr-Stutzen `engine._cardBlockedBySearchLock`).
  blockedByDamageLock: true,
  // ★★ v1181 — ENTKOPPELTE ZAUBERBILDER (Al 17.9.): Wird der Zauber
  // NEGIERT, laeuft sein Effekt-Rumpf nie — die Engine spielt dann diese
  // Bilder, damit der abgewehrte Zauber trotzdem zu sehen ist. Im
  // normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: { impact: { type: 'fireball' }, impactMs: 260 },

  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  spellPlayCondition(gs, pi, engine) {
    const ps = gs.players[pi];
    // „Delete … from your discard pile": unter Knight of Kings [B] nicht zahlbar (A06-08).
    // Ablage-Ausgangssperre (Staff of the Teleporter, nicht bezahlte Eye-of-Ren-Sperre — beide hart): `payRebelliokaiCost` zahlt synchron — die Kosten wären unzahlbar (Spielgestalter-Entscheidung 18.11.2026:
    // ein gesperrter Weg ist nicht wählbar; hier ist es der einzige Weg → Karte nicht spielbar, statt wirkungslos auf der Hand zu bleiben).
    if (engine && ablageAusgangGesperrt(engine, pi)) return false;
    if (engine && !zaehltNachKosten(engine, pi, COST_NAME)) return false;   // kein einziger Schlag
    return ablagePlatz(gs, pi, COST_NAME) >= 0;
  },

  // ★ W4b (Al, Welle 4): die Kosten („Delete 1 … from your discard pile to play this card") werden VOR dem Reaktionsfenster
  // bezahlt (`payActivationCost`) und bleiben bei Ganz-Negierung bezahlt (Silence, The Master's Plan …). Das ersetzt die
  // frühere Hausregel „Kosten nach der ersten Zielwahl": die Zielwahl läuft unverändert in `onPlay` (gleiche Reihenfolge der
  // Ziele), ist aber NICHT mehr abbrechbar, weil die Karte schon verbraucht ist (CARD_API.md, „Zielende Karten sind immer
  // abbrechbar": Ausnahme nach dem Zusagepunkt). `false` = Kosten nicht zahlbar (Stapel-Sperre, Karte fehlt) → Karte bleibt auf der Hand.
  // Fallback: lief `payActivationCost` nicht (Sofort-Guss von Attacks, anderer Weg), zahlt `onPlay` wie früher selbst.
  async payActivationCost(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const ps = engine.gs.players[pi];
    if (!ps || ablagePlatz(engine.gs, pi, COST_NAME) < 0) return false;
    if (!(await payRebelliokaiCost(engine, pi, COST_NAME, { source: CARD_NAME }))) return false;
    if (ctx.card) ctx.card._kostenBezahlt = true;
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs     = engine.gs;
      const pi     = ctx.cardOwner;
      const ps     = gs.players[pi];
      if (!ps) return;
      const vorab = !!ctx.card?._kostenBezahlt;   // W4b: Kosten schon vor dem Reaktionsfenster bezahlt?
      if (ctx.card) delete ctx.card._kostenBezahlt;

      // ── Step 1: pick the FIRST target (commitment point) ──
      // This is the player's last chance to back out — promptDamageTarget
      // returns null on cancel. If they cancel, refund the Spell so the
      // Action isn't burned and Courtly Kirin stays in discard.
      const firstTarget = await ctx.promptDamageTarget({
        side:        'any',
        types:       ['hero', 'creature'],
        damageType:  'destruction_spell',
        baseDamage:  STRIKE_DMG,
        title:       CARD_NAME,
        description: gs._zweitzielWurf
          ? `Choose the second target. It takes ${STRIKE_DMG} damage once.`
          : `Choose your first target. You will deal ${STRIKE_DMG} damage as many times as you have "Rebelliokai" Creatures with different names in your discard pile (after paying the cost).`,
        confirmLabel: `🔥 Strike #1 (${STRIKE_DMG})`,
        confirmClass: 'btn-danger',
        cancellable: !vorab,   // W4b: Kosten schon gezahlt → nicht mehr abbrechbar
      });
      if (!firstTarget) {
        if (!vorab) gs._spellCancelled = true;   // Kosten bezahlt: Karte ist verbraucht (negiert / kein Ziel)
        return;
      }

      // ── Step 2: pay the cost (commits the player past return) ──
      // Re-check the cost is still in discard — a parallel reaction
      // (rare) could have moved it during the prompt. Defensive bail.
      if (!vorab) {
        if (ablagePlatz(gs, pi, COST_NAME) < 0) {
          gs._spellCancelled = true;
          return;
        }
        if (!(await payRebelliokaiCost(engine, pi, COST_NAME, { source: CARD_NAME }))) {
          gs._spellCancelled = true;   // Kosten nicht zahlbar (Stapel-Sperre) → nichts passiert (A06-08)
          return;
        }
      }

      // ── Step 3: snap N AFTER cost (deleted Kirin doesn't count) ──
      // ★ W77b (Al, zu W76a-Frage 13): im Zweitwurf auf das zweite Ziel (Bartas, Grisgar, Andras) schlägt der Spell genau EINMAL zu, nicht N-mal (`zweitwurfSchlaege`).
      const nVoll = countDifferentRebelliokaiInDiscard(ps, engine);
      const N = zweitwurfSchlaege(gs, nVoll);
      if (nVoll <= 0) {
        // Cost paid, no strikes. Spell resolves silently.
        engine.log('kirin_firebreath_fizzle', {
          player: ps.username, reason: 'no_rebelliokai_in_discard',
        });
        return;
      }

      // ── Step 4: deliver N strikes, one target per strike ──
      // strike 0 already has its target (firstTarget). Strikes 1..N-1
      // re-prompt for a new target each time. Per-strike target prompts
      // are non-cancellable — once the cost is paid, the player must
      // see the spell through.
      let strikesLanded = 0;
      const targetsPicked = [firstTarget];
      for (let i = 0; i < N; i++) {
        // Whole-Spell negation breaks the loop. Per-strike negation
        // (Anti Magic Shield etc.) is handled inside the damage call
        // and only suppresses ITS strike — execution continues.
        if (gs._spellNegatedByEffect) break;
        // ★ Ruling 2.12.2026: jeder Schlag ist eine eigene Treffer-Instanz — trifft der Spell denselben Resistance-Helden mehrmals (mit
        // Nicht-Schaden-Beigabe, z. B. Elixir of Cold), kostet jeder Schlag einen eigenen Block (Engine `neueTrefferInstanz`).
        if (i > 0) engine.neueTrefferInstanz();

        let target = (i === 0) ? firstTarget : null;
        if (target == null) {
          target = await ctx.promptDamageTarget({
            side:        'any',
            types:       ['hero', 'creature'],
            damageType:  'destruction_spell',
            baseDamage:  STRIKE_DMG,
            title:       CARD_NAME,
            description: `Choose target for strike #${i + 1} of ${N}.`,
            confirmLabel: `🔥 Strike #${i + 1} (${STRIKE_DMG})`,
            confirmClass: 'btn-danger',
            cancellable: false,   // pflichtwahl: der erste Schlag ist schon gefallen
          });
          // promptDamageTarget returns null when no targets exist (every
          // hero / creature is dead). Bail out of the remaining strikes.
          if (!target) break;
          targetsPicked.push(target);
        }

        // Per-strike animation + sync. The fireball animation lands on
        // the target's specific zone slot (or the hero card for hero
        // targets) so each strike reads as its own VFX hit.
        engine._broadcastEvent('play_zone_animation', {
          type:     'fireball',
          owner:    target.owner,
          heroIdx:  target.heroIdx,
          zoneSlot: target.type === 'hero' ? -1 : (target.slotIdx ?? -1),
        });
        await engine._delay(STRIKE_DELAY);

        // Standard damage routing. Each strike runs its own damage
        // batch → after-damage hooks → reaction window. Anti Magic
        // Shield, Fireshield, etc. each see this one strike in
        // isolation.
        if (target.type === 'hero') {
          const hero = gs.players[target.owner]?.heroes?.[target.heroIdx];
          if (hero && hero.hp > 0) {
            await ctx.dealDamage(hero, STRIKE_DMG, 'destruction_spell');
            strikesLanded++;
          }
        } else if (target.cardInstance) {
          const inst = engine.cardInstances.find(c => c.id === target.cardInstance.id);
          if (inst && inst.zone === 'support') {
            await engine.actionDealCreatureDamage(
              { name: CARD_NAME, owner: pi, heroIdx: ctx.cardHeroIdx, heroOwner: ctx.cardHeroOwner ?? pi },   // Als Befund 29.9.: Brettseite des Wirkers
              inst, STRIKE_DMG, 'destruction_spell',
              { sourceOwner: pi, canBeNegated: true },
            );
            strikesLanded++;
          }
        }
      }

      engine.log('kirin_firebreath', {
        player:  ps.username,
        strikes: N,
        landed:  strikesLanded,
        targets: targetsPicked.map(t => t.cardName || `hero-${t.heroIdx}`),
      });
      engine.sync();
    },
  },
};
