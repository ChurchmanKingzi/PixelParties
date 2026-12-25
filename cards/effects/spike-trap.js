// COST-DISCARD-CHANNEL: n/a — der GEGNER darf abwerfen, nicht der Spieler (v1041)
// ═══════════════════════════════════════════
//  CARD EFFECT: "Spike Trap"
//  Spell (Surprise, Lv2, Decay Magic)
//
//  Activate when the user is chosen by an Attack
//  or Spell. Negate that Attack/Spell and inflict
//  200 damage to the attacker. Opponent may
//  discard 2 cards to negate this Surprise.
//
//  ★ W47a (Al, 22.10.2026: „Ja, soll Spell-Schaden sein"): der
//  Rückschlag ist SPELL-Schaden (Schadenstyp `decay_spell` — Schule
//  der Karte, wie Zombified Assault/Forbidden Zone), nicht mehr
//  `'other'`. Alles Weitere ergibt sich aus dem Typ: Spell-Immunität
//  und Zielschutz-Regeln, Anti Magic, Spell-Leser (Fireshield, Escape,
//  Corpse Explosion …) und die Schadensfenster sehen ihn wie jeden
//  Spell-Treffer; die alte Immunität gegen `'other'`-Schaden gilt
//  nicht mehr.
// ═══════════════════════════════════════════

const { resolveAttacker } = require('./_hooks');

const CARD_NAME = 'Spike Trap';
const SPIKE_DAMAGE = 200;
const COUNTER_DISCARD_COST = 2;

module.exports = {
  // „Negate that Spell/Attack/effect" = die gewirkte Karte löst NIE auf (`negatesWholeCard`, Engine: `_merkeGanzeNegation`; nur Hammer Throws Item Lock liest es noch —
  // Einmal-Stempel bleiben verbraucht, Spielgestalter-Entscheidung 16.11.2026). Teil-Negierungen („… on that Hero", Schaden) tragen das Flag nicht.
  negatesWholeCard: true,

  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'red_cut' }, impactMs: 260,
  },

  isSurprise: true,

  /**
   * Trigger gate: source must be an Attack or Spell against this
   * hero, and the opponent attacker must still be alive (no point
   * retaliating against a dead body).
   *
   * "Attack or Spell" is satisfied EITHER by the source card itself
   * being an Attack / Spell, OR by the runtime damage tag being
   * `'attack'` or a `_spell`-suffixed type. The latter covers Hero
   * effects whose card text says "treated as a Spell" (Alice the
   * Puppeteer Girl etc.) — their source card is a Hero, but the
   * damage they deal is tagged with a spell type and Spike Trap
   * should react accordingly.
   */
  surpriseTrigger(gs, ownerIdx, heroIdx, sourceInfo, engine) {
    if (!sourceInfo) return false;
    const cd = engine._getCardDB()[sourceInfo.cardName];
    const cardTypeOk = cd && (cd.cardType === 'Attack' || cd.cardType === 'Spell');
    const dmgType = sourceInfo.damageType;
    const damageTypeOk = dmgType === 'attack' || /_spell$/.test(dmgType || '');
    if (!cardTypeOk && !damageTypeOk) return false;
    return !!resolveAttacker(engine, sourceInfo);   // Skeleton Priest, Demon's Gate …: der Angreifer ist die wirkende Creature, nie der Hero über ihr
  },

  async onSurpriseActivate(ctx, sourceInfo) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const ownerPi = ctx.cardOwner;
    const oppPi = engine.opponentOf(ownerPi);
    const opp = gs.players[oppPi];

    // ── Telekinesis / Sabrina / Cute Spider („as if a target … of your choice had met its activation condition") ──
    // Es gibt keinen Ausloeser: „the attacker" haengt an der Aktivierungsbedingung, also waehlt der Spieler ein beliebiges Ziel
    // (Telekinesis-Text). Zu negieren gibt es nichts. Vorher las die Karte `sourceInfo.owner/heroIdx`, die diese Wege nicht setzen —
    // die Falle wurde verbraucht und fizzelte ohne Schaden. Muster wie Booby Trap.
    let telekineseZiel = null;
    if (sourceInfo?.telekinesis) {
      telekineseZiel = await ctx.promptDamageTarget({
        side: 'any',
        types: ['hero', 'creature'],
        damageType: 'decay_spell',
        baseDamage: SPIKE_DAMAGE,
        title: CARD_NAME,
        description: `Deal ${SPIKE_DAMAGE} damage to any target.`,
        confirmLabel: '💥 200 Damage!',
        confirmClass: 'btn-danger',
        cancellable: false,   // pflichtwahl: die Surprise ist schon aufgedeckt
        noSpellCancel: true,
      });
      if (!telekineseZiel) return null;
    }

    // Opp counter-window: discard 2 to negate Spike Trap. Only offered
    // when opp actually has 2 cards in hand — otherwise skip the
    // prompt entirely (no point asking for an impossible cost).
    // R02-07: die Karte, die der Gegner GERADE spielt (bleibt waehrend der
    // Aufloesung in `ps.hand`, `_resolvingCard`), ist keine Handkarte mehr
    // und taugt nicht als Abwurfkosten (Konvention v1405).
    if (opp && engine._handOhneAufloesendeKarte(opp).length >= COUNTER_DISCARD_COST) {

      // Use a confirm prompt first ("pay 2 discard to negate?"); only
      // open the discard picker if they accept. forceDiscard prompts
      // on opp would be jarring if the answer is just "no".
      const confirmed = await engine.promptGeneric(oppPi, {
        type: 'confirm',
        title: CARD_NAME,
        message: `Discard ${COUNTER_DISCARD_COST} cards from your hand to negate ${CARD_NAME}?`,
        showCard: CARD_NAME,
        confirmLabel: '🗑️ Discard 2',
        cancelLabel: 'No',
        cancellable: true,
      });

      if (confirmed === true || confirmed?.confirmed === true) {
        // Sequential 2-card forced discards wrapped in a single batch
        // so the per-card on-discard reactors (Glass of Marbles, Skull
        // Necklace, etc.) wait until BOTH counter-discards have
        // landed in the pile before resolving. Each iteration shrinks
        // the eligible set so the same slot can't be picked twice.
        // Boris erlässt den ganzen Abwurf (beide Karten) mit EINER Antwort, vor der ersten Wahl.
        // Ambush the Scout: das Fenster öffnet, sobald der Zielspieler „ich werfe ab" gewählt hat — er negiert damit die Spike Trap, ohne die Karten zu verlieren.
        if (await engine.checkHandInteractionReaction(oppPi, 'discard', { byPi: ownerPi, count: COUNTER_DISCARD_COST, sourceName: CARD_NAME, verschachtelt: true, freiwillig: true })) {
          engine.log('spike_trap_countered', { player: opp.username, by: CARD_NAME });
          engine.sync();
          return null;
        }
        const discarded = await engine.borisVerzicht(oppPi, COUNTER_DISCARD_COST, { source: CARD_NAME }) ? COUNTER_DISCARD_COST : await engine.withDiscardBatch(oppPi, { source: CARD_NAME }, async () => {
          let n = 0;
          for (let step = 0; step < COUNTER_DISCARD_COST; step++) {
            const eligible = [];
            for (let i = 0; i < (opp.hand?.length || 0); i++) {
              if (!engine._istAufloesendeHandkarte(opp, i)) eligible.push(i);
            }
            if (eligible.length === 0) break;
            const result = await engine.promptGeneric(oppPi, {
              type: 'forceDiscard',
              title: CARD_NAME,
              description: `Discard ${COUNTER_DISCARD_COST - n} more card${COUNTER_DISCARD_COST - n > 1 ? 's' : ''} to negate ${CARD_NAME}.`,
              instruction: 'Click a card in your hand to discard it.',
              eligibleIndices: eligible,
              cancellable: false,
            });
            if (!result || result.cardName == null) break;
            const ok = await engine.actionDiscardHandCard(
              oppPi, result.cardName, result.handIndex,
              { source: CARD_NAME },
            );
            if (!ok) break;
            n++;
          }
          return n;
        });
        if (discarded >= COUNTER_DISCARD_COST) {
          engine.log('spike_trap_countered', {
            player: opp.username, by: CARD_NAME,
          });
          engine.sync();
          return null; // Spike Trap fizzles — no damage, no negation.
        }
        // Couldn't actually pay the full cost (hand emptied mid-flow,
        // race condition). Treat as "no counter" — Spike Trap fires.
      }
    }

    const source = { name: CARD_NAME, owner: ownerPi, heroIdx: ctx.cardHeroIdx, heroOwner: ctx.cardHeroOwner };
    if (telekineseZiel) {
      const t = telekineseZiel;
      engine._broadcastEvent('play_zone_animation', {
        type: 'red_cut', owner: t.owner, heroIdx: t.heroIdx, zoneSlot: t.type === 'hero' ? -1 : t.slotIdx,
      });
      await engine._delay(400);
      if (t.type === 'hero') {
        const h = gs.players[t.owner]?.heroes?.[t.heroIdx];
        if (h?.name && h.hp > 0) await engine.actionDealDamage(source, h, SPIKE_DAMAGE, 'decay_spell', { _skipReactionCheck: true });
      } else if (t.cardInstance) {
        await engine.actionDealCreatureDamage(source, t.cardInstance, SPIKE_DAMAGE, 'decay_spell', { sourceOwner: ownerPi, canBeNegated: true });
      }
      engine.log('spike_trap_fired', { player: gs.players[ownerPi]?.username, target: t.cardName || gs.players[t.owner]?.heroes?.[t.heroIdx]?.name, damage: SPIKE_DAMAGE, telekinesis: true });
      engine.sync();
      return null;   // kein Ausloeser, nichts zu negieren
    }

    // Counter declined / not affordable: deal 200 to the attacker and
    // negate the triggering Attack/Spell.
    const angreifer = resolveAttacker(engine, sourceInfo);
    if (angreifer) {
      const k = angreifer.kreatur;
      engine._broadcastEvent('play_zone_animation', {
        type: 'red_cut', owner: k ? engine.physicalSide(k) : angreifer.owner,
        heroIdx: k ? k.heroIdx : angreifer.heroIdx, zoneSlot: k ? k.zoneSlot : -1,
      });
      await engine._delay(400);
      if (k) await engine.actionDealCreatureDamage(source, k, SPIKE_DAMAGE, 'decay_spell', { sourceOwner: ownerPi, canBeNegated: true });
      else await engine.actionDealDamage(source, angreifer.held, SPIKE_DAMAGE, 'decay_spell', {   // W47a: Spell-Schaden (vorher 'other')
        _skipReactionCheck: true,
        festesZiel: true,   // Vergeltung trifft immer den Angreifer (Als Ruling 9.10.)
      });
    }

    engine.log('spike_trap_fired', {
      player: gs.players[ownerPi]?.username,
      attacker: sourceInfo.cardName,
      damage: SPIKE_DAMAGE,
    });
    engine.sync();
    return { effectNegated: true };
  },
};
