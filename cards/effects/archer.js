// ═══════════════════════════════════════════
//  CARD EFFECT: "Archer"
//  Creature (Summoning Magic Lv0) — Arrows archetype
//
//  ① Alternative summon: if the controller owns no
//    Creatures and has at least one "Arrow"
//    Artifact in hand, Archer plays as an additional
//    Action — discarding one of those Arrows is the
//    cost. Standard normal-summon path stays
//    available the moment either condition no
//    longer holds (already controls a Creature, or
//    no Arrow in hand).
//  ② Triggered active: up to 3 times per turn,
//    when Archer's controller plays an Arrow
//    Artifact (chain-builds or otherwise),
//    Archer may choose a target and deal 40
//    damage to it. Counter is per-Archer, so
//    multiple copies on the board each get their
//    own 3 uses, and chaining 3 Arrows onto one
//    Attack lets a single Archer fire all three
//    times — once per Arrow add (the trigger
//    listens on `onReactionActivated`, which
//    fires per chain-add of each reaction card).
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');
const { loadCardEffect } = require('./_loader');
const ZusatzaktionKosten = require('./_zusatzaktion-kosten-shared');   // Angebot in der Action Phase + CPU-Lernkanal

const CARD_NAME    = 'Archer';
const MAX_USES     = 3;
const SHOT_DAMAGE  = 40;

/** True iff `pi` currently controls at least one Creature. */
function controlsAnyCreature(engine, pi) {
  const cardDB = engine._getCardDB();
  for (const inst of engine.cardInstances) {
    if (inst.zone !== 'support' || inst.faceDown) continue;
    if ((inst.controller ?? inst.owner) !== pi) continue;
    const cd = engine.getEffectiveCardData(inst) || cardDB[inst.name];
    if (cd && hasCardType(cd, 'Creature')) return true;
  }
  return false;
}

/**
 * „Arrow" Artifact: eine Pfeil-Reaktion (`isArrow`) MIT „Arrow" im Namen. Magic Topaz benutzt nur denselben Reaktions-Vertrag und zaehlt nicht — weder als
 * Abwurf noch fuer den Schuss (Spielgestalter 23.12.2026; wie `geschossenePfeile` in `_arrows-shared.js`).
 */
function istPfeil(name) {
  return !!loadCardEffect(name)?.isArrow && String(name).includes('Arrow');
}

/** Returns the hand indices (in `ps.hand`) that hold Arrow Artifacts. */
function getArrowIndicesInHand(ps) {
  const out = [];
  const hand = ps?.hand || [];
  for (let i = 0; i < hand.length; i++) {
    if (istPfeil(hand[i])) out.push(i);
  }
  return out;
}

const { usesLeft, spendUse } = require('./_charges');
// Schluessel des einheitlichen Rundenzaehlers (v417).
const USE_KEY = 'archerShot';
module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'electric_strike' }, impactMs: 260,
  },

  // Ladungsanzeige oben rechts (Als Vorgabe 16.8.): nur LESEN,
  // niemals den Zaehler anfassen — laeuft bei jedem Zustandsversand.
  chargesPerTurn: 3,
  chargeKey: USE_KEY,
  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  activeIn: ['support'],
  // ★ Spielgestalter 14.12.2026: das Pfeil-Angebot bleibt auch als erste Aktion der Action Phase (`beforeSummon`).
  freiwilligeZusatzaktion: true,
  kostenVorFenster: true,   // W4b: der Preis fällt vor dem Reaktionsfenster und bleibt bezahlt, wenn die Beschwörung negiert wird

  /**
   * Inherent additional Action gate. Returns true iff Archer's
   * controller currently owns no Creatures AND has at least one Arrow
   * Artifact in hand. When true, the engine routes Archer's play as a
   * free additional action and `beforeSummon` charges the Arrow
   * discard cost.
   */
  inherentAction(gs, pi, heroIdx, engine) {
    const ps = gs.players[pi];
    if (!ps) return false;
    if (controlsAnyCreature(engine, pi)) return false;
    return getArrowIndicesInHand(ps).length > 0;
  },

  /**
   * Pre-placement cost for the alt path. Direct in-hand discard
   * (`forceDiscardCancellable`): Arrow cards highlight, every other
   * card dims, click a highlighted Arrow to discard it. Cancel aborts
   * the alt summon — the card returns to hand and the player keeps
   * their Action slot. Standard non-inherent summons skip this step
   * entirely (return true).
   */
  async beforeSummon(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const ps = engine.gs.players[pi];
    // ★ Spielgestalter 14.12.2026 („das Angebot muss bleiben, solange die Kosten bezahlbar und die Bedingungen erfüllt sind"): als erste Aktion
    // der Action Phase nimmt die Beschwörung die Hauptaktion („Hauptaktion zuerst", `ctx.isInherentAction` ist dann falsch). Ist der Pfeil-Weg
    // offen, fragt Archer trotzdem: „Ja" wirft den Pfeil ab und die Hauptaktion bleibt frei (`freiwilligeZusatzaktion`), „Nein" = normale
    // Beschwörung mit der Hauptaktion, kein Abwurf. Bezahlt eine Gewährung/Bonusaktion oder sperrt Duigno Zusatzaktionen: keine Frage.
    let alsZusatz = false;
    if (!ctx.isInherentAction) {
      if (ctx._isNormalSummon !== true || !ps) return true;
      if (controlsAnyCreature(engine, pi) || getArrowIndicesInHand(ps).length === 0) return true;
      if (!ZusatzaktionKosten.hauptaktionsFall(engine, pi, ctx.cardHeroIdx, CARD_NAME)) return true;
      const ja = await ZusatzaktionKosten.anbieten(engine, pi, ctx.cardHeroIdx, {
        karte: CARD_NAME,
        message: 'Discard an "Arrow" Artifact to summon Archer as an additional Action? Otherwise it uses this Hero\'s Action.',
        confirmLabel: '⚡ Discard an Arrow (additional Action)',
        kosten: { art: 'abwurf', anzahl: 1 },
      });
      if (!ja) return true;              // Normal: die Hauptaktion ist schon verbucht
      alsZusatz = true;
    }
    if (!ps) return false;

    const eligibleIndices = getArrowIndicesInHand(ps);
    if (eligibleIndices.length === 0) return false;

    const result = await engine.promptGeneric(pi, {
      type: 'forceDiscardCancellable',
      title: CARD_NAME,
      description: 'Discard an "Arrow" Artifact to summon Archer as an additional Action.',
      instruction: 'Click a highlighted Arrow Artifact in your hand.',
      eligibleIndices,
      cancellable: true,
    });
    if (!result || result.cancelled || result.cardName == null) return false;
    // Defensive: only Arrows should pass eligibility, but verify the
    // returned card name still is one.
    if (!istPfeil(result.cardName)) return false;

    const ok = /* v1324: Boris darf auch Abwurf-KOSTEN ignorieren — der Effekt laeuft dann ohne Abwurf */ (await engine.borisVerzicht(pi, 1, { source: CARD_NAME })) || await engine.actionDiscardHandCard(pi, result.cardName, result.handIndex, {
      source: CARD_NAME,
    });
    if (!ok) return false;

    engine.log('archer_alt_summon', {
      player: ps.username, arrow: result.cardName,
    });
    if (alsZusatz) engine.gs._summonModeUpgradedToInherent = pi;   // server.js gibt die Hauptaktion zurück
    return true;
  },

  hooks: {
    // ── KEINE eigene Ruecksetzung mehr (v417) ────────────────────
    // Hier stand ein `onTurnStart`, das den Zaehler NUR beim eigenen
    // Rundenbeginn loeschte. Damit galten die 3 Schuesse fuer den
    // eigenen UND den Gegnerzug zusammen — Als Regel sagt aber: 3-mal
    // in meiner Runde, dann FRISCHE 3-mal in der Gegnerrunde. Der
    // gemeinsame Zaehler stempelt die Runde mit und setzt sich von
    // selbst zurueck; ein Hook, den man vergessen kann, entfaellt.

    /**
     * Per-Arrow trigger. The engine fires `onReactionActivated` once
     * per reaction added to the chain — so chaining 3 Arrows onto a
     * single Attack hits this hook three times, and Archer's "up to
     * 3 times per turn" cap lets a single Archer answer all three
     * adds (subject to the counter).
     *
     * Damage fires DURING the chain-build window (between the Arrow
     * being added and the next reaction window iteration). The
     * `_skipReactionCheck` on the damage call prevents the bonus shot
     * from opening a NESTED reaction window, which would let the
     * opponent counter Archer's shot in the middle of building the
     * outer chain.
     */
    onReactionActivated: async (ctx) => {
      const reactionName = ctx.reactionCardName;
      const reactionOwner = ctx.reactionOwner;
      if (!reactionName || reactionOwner == null) return;
      // Only trigger off OUR own Arrows — Archer doesn't fire on opp's plays.
      if (reactionOwner !== ctx.cardOwner) return;

      if (!istPfeil(reactionName)) return;

      const inst = ctx.card;
      if (!inst) return;
      const gs = ctx._engine?.gs;
      const frei = usesLeft(inst, gs, { key: USE_KEY, max: MAX_USES });
      if (frei <= 0) return;
      const used = MAX_USES - frei;

      const engine = ctx._engine;
      const target = await ctx.promptDamageTarget({
        side: 'any',
        types: ['hero', 'creature'],
        damageType: 'other',
        baseDamage: SHOT_DAMAGE,
        title: CARD_NAME,
        description: `Choose a target and deal ${SHOT_DAMAGE} damage. (${used + 1}/${MAX_USES} this turn)`,
        confirmLabel: `🏹 ${SHOT_DAMAGE} Damage!`,
        confirmClass: 'btn-danger',
        cancellable: true,
      });
      if (!target) return;

      // Erst verbuchen, wenn der Spieler ein Ziel bestaetigt hat.
      spendUse(inst, gs, { key: USE_KEY, max: MAX_USES });

      const targetSlot = target.type === 'equip' ? target.slotIdx : -1;
      // Pfeil-Animation statt Blitz (app-fx-52, `archerPfeil`): ein Holzpfeil fliegt von der Zone des Archers zum Ziel; der Schaden folgt nach dem Flug (Einschlag).
      // ★ VERMERK: Creatures haben noch keine Sprites — die Quelle ist die Support-Zone des Archers. Sobald es animierte Creature-Sprites gibt, den Start auf deren Sprite umstellen.
      // Clients ohne Pfeil (Animationen aus, Retro) bekommen den alten Blitz als `ersatz`; spielt niemand den Pfeil, laeuft der alte Blitz mit kurzer Wartezeit.
      const blitz = ['play_zone_animation', { type: 'electric_strike', owner: target.owner, heroIdx: target.heroIdx, zoneSlot: targetSlot }, 0];
      const pfeilGespielt = await require('./_arrows-shared').archerPfeil(engine, inst, target, blitz);
      if (!pfeilGespielt) {
        engine._broadcastEvent(blitz[0], blitz[1]);
        await engine._delay(400);
      }

      const source = { name: CARD_NAME, owner: ctx.cardOwner, heroIdx: inst.heroIdx };
      // Der Schuss ist ein eigener Effekt, nicht Teil des Attacks: Defending the Gate gegen den Attack (oder dessen Ablehnung) gilt fuer ihn nicht mit.
      await engine.mitEigenemTorFenster(async () => {
      if (target.type === 'hero') {
        const hero = engine.gs.players[target.owner]?.heroes?.[target.heroIdx];
        if (hero && hero.hp > 0) {
          await engine.actionDealDamage(source, hero, SHOT_DAMAGE, 'creature', {
            _skipReactionCheck: true,
          });
        }
      } else if (target.type === 'equip' && target.cardInstance) {
        await engine.actionDealCreatureDamage(
          source, target.cardInstance, SHOT_DAMAGE, 'creature',
          { sourceOwner: ctx.cardOwner, _skipReactionCheck: true }
        );
      }
      });

      engine.log('archer_shot', {
        player: engine.gs.players[ctx.cardOwner]?.username,
        arrow: reactionName,
        target: target.cardName,
        damage: SHOT_DAMAGE,
        usesThisTurn: MAX_USES - usesLeft(inst, gs, { key: USE_KEY, max: MAX_USES }),
      });
      engine.sync();
    },
  },
};
