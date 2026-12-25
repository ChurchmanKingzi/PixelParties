// ═══════════════════════════════════════════
//  CARD EFFECT: "Greatmaw Remora"
//  Creature (Summoning Magic, Lv2, Normal) — 50 HP
//  Archetype: Greatmaw   (Banned)
//
//  "If you control at least 1 "Greatmaw" Creature, except "Greatmaw
//   Remora", you may summon this Creature from your hand as an
//   additional Action, but if you do, you cannot summon Creatures for
//   the rest of the turn afterwards, except "Greatmaw" Creatures. This
//   Creature can be sacrificed the turn it was summoned for the
//   effects of a "Greatmaw" Creature. When this Creature is
//   sacrificed, delete it."
//
//  ── Wiring ──────────────────────────────────────────────────────
//  • Free additional-Action summon → `inherentAction` returns true
//    while you control another (non-Remora) Greatmaw Creature, so the
//    engine plays Remora without consuming an Action.
//  • The summon-lock penalty is applied in `onPlay`. Per the design:
//      - If a real Action is still available, the player is PROMPTED
//        to either keep the free summon (→ except-Greatmaw lock) or
//        spend one of their Actions instead (→ no lock).
//      - If no real Action is available (the inherent path is the
//        only way Remora could be on the board), the lock applies
//        automatically.
//  • "Can be sacrificed the turn it was summoned for the effects of a
//    Greatmaw Creature" → `selfSacrificeableForGreatmaw: true`, read
//    generically by `_greatmaw-shared.greatmawSacFilter`.
//  • "When this Creature is sacrificed, delete it" → `onCreatureSacrificed`
//    flags the instance, `onCardLeaveZone` flips the discard-bound move
//    to the deleted pile via the engine's `_redirectToDeleted` hook.
//    Negiert, gefroren oder betäubt ruht auch dieser Satz (der Text sagt
//    nicht „cannot be negated"): die Remora geht dann in die Ablage.
// ═══════════════════════════════════════════

const { controlsNonRemoraGreatmaw, isGreatmawCreature } = require('./_greatmaw-shared');
const ZusatzaktionKosten = require('./_zusatzaktion-kosten-shared');   // Angebot in der Action Phase + CPU-Lernkanal

/** Bezahlungsquellen, bei denen die Sperre NICHT anfällt, außer der Spieler wählt die Zusatzaktion. */
const OHNE_KOSTEN_QUELLEN = new Set(['haupt', 'bonus', 'gewaehrung', 'effekt']);

const CARD_NAME = 'Greatmaw Remora';

module.exports = {
  moatIgnoriert: true,   // Jungle Moat: `onPlay` ist hier kein Einsatz-Effekt (Beschwörungsort, Beschränkung oder Dauerwirkung)
  activeIn: ['support'],
  selfSacrificeableForGreatmaw: true,  // read by _greatmaw-shared's sac filter
  bypassStatusFilterOnPlay: true,      // die Beschwörungssperre ist der Preis der Zusatzaktion: sie fällt auch unter The Creepy Clown of Heaven an

  cpuMeta: {
    // ── Der onPlay-Prompt KOSTET, wenn man ihn bejaht ───────────────
    // Er fragt "willst du eine deiner Aktionen ausgeben, statt die
    // Gratis-Zusatzaktion zu nehmen?". Ohne diese Deklaration bejaht
    // der generische Reaktions-Zweig ("fire ASAP") ihn automatisch,
    // weil der Prompt `showCard` trägt — die CPU verbrannte damit bei
    // jedem Remora die einzige Aktion des Zuges für eine Beschwörung,
    // die sie ohnehin gratis bekam. Das Ablehnen ist hier auch
    // inhaltlich fast immer richtig: der vermiedene Lock betrifft nur
    // Nicht-Greatmaw-Beschwörungen, und die Harpyformer sind nach
    // einem Remora ohnehin nicht mehr "erste Kreatur des Zuges",
    // kosten also genau die Aktion, die man gerade bezahlt hätte.
    confirmCostsResource: true,

    // ── Nachhut: Remora schließt spätere Plays aus ──────────────────
    // "you cannot summon Creatures for the rest of the turn afterwards,
    // except Greatmaw Creatures" ist dieselbe Form wie bei jeder
    // anderen cpuDeferUntilLast-Karte. Remora gehört damit HINTER die
    // Harpyformer (deren Gratis-Aktion nur als erste Kreatur des Zuges
    // greift) und hinter die Greatmaw-Kreatur, die seine
    // Gratis-Bedingung überhaupt erst erfüllt.
    cpuDeferUntilLast: true,

    // ── Enabler-Boden (Designer-Vorgabe) ────────────────────────────
    // Remora ist der Gratis-Körper-Motor: jeder Körper ist +30 ATK für
    // Nero Zira, +4 Gold für Ingo, Opfermaterial NOCH IM
    // BESCHWÖRUNGSZUG (einzige Karte im Deck, die das darf) und damit
    // ein Infected-Greatmaw-Schlag. Sein Beitrag erscheint in der
    // Regression aber am Play der NUTZNIESSER-Karte — dieselbe
    // Kredit-Diebstahl-Signatur, die Deepsea Primordium auf den Boden
    // drückte. Gemessen (1268 Spiele): WR nach Remora-Plays
    // 0→21.3%, 2→27.0%, 3→38.5%, 4→55.6%; gelernter Wert stand bei 27.9.
    // Wirkt nur nach OBEN, das Lernen darf ihn überholen.
    cardValueFloor: 65,
  },

  // Free additional-Action summon while you control another Greatmaw
  // Creature. Engine evaluates this with (gs, pi, heroIdx, engine).
  inherentAction: (gs, pi, heroIdx, engine) => {
    try { return controlsNonRemoraGreatmaw(engine, pi); }
    catch { return false; }
  },

  // ★ Spielgestalter 14.12.2026 („das Angebot muss bleiben, solange die Kosten bezahlbar und die Bedingungen erfüllt sind"): als erste Aktion der
  // Action Phase nimmt die Beschwörung die Hauptaktion („Hauptaktion zuerst", `ctx.isInherentAction` falsch) — früher bot `onPlay` dann trotzdem
  // „Free (lock)" an bzw. sperrte von selbst, obwohl die Hauptaktion bezahlt hatte. Die Wahl fällt jetzt HIER, vor der Beschwörung: „Ja" =
  // Zusatzaktion mit Sperre, die Hauptaktion bleibt frei (`freiwilligeZusatzaktion`); „Nein" = normale Beschwörung ohne Sperre. Bezahlt in der
  // Action Phase eine Gewährung/Bonusaktion oder sperrt Duigno Zusatzaktionen: keine Frage, keine Sperre. Marke `_remoraWahl` (von `onPlay` gelesen).
  freiwilligeZusatzaktion: true,
  async beforeSummon(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const ps = gs.players[pi];
    if (ps) delete ps._remoraWahl;
    if (!ps || ctx.isInherentAction || ctx._isNormalSummon !== true || (gs.currentPhase !== 3 && !engine.fremdBezahlt(pi, CARD_NAME))) return true;
    const b = engine.spielBezahlung?.(pi, CARD_NAME);
    if (!b || !OHNE_KOSTEN_QUELLEN.has(b.quelle)) return true;
    if (!controlsNonRemoraGreatmaw(engine, pi)) return true;
    let ja = false;
    if (ZusatzaktionKosten.hauptaktionsFall(engine, pi, ctx.cardHeroIdx, CARD_NAME)) {
      const betroffen = (ps.hand || []).filter(n => n !== CARD_NAME
        && /Creature/.test(String(engine._getCardDB()[n]?.cardType || '')) && !isGreatmawCreature(n, engine)).length;
      ja = await ZusatzaktionKosten.anbieten(engine, pi, ctx.cardHeroIdx, {
        karte: CARD_NAME,
        message: 'Summon Greatmaw Remora as an additional Action? If you do, you cannot summon non-"Greatmaw" Creatures for the rest of this turn. Otherwise it uses this Hero\'s Action.',
        confirmLabel: '🦈 Additional Action (lock non-Greatmaw)',
        kosten: { art: 'nachteil', was: 'beschwoersperre', betroffen },
      });
      if (ja) gs._summonModeUpgradedToInherent = pi;   // server.js gibt die Hauptaktion zurück
    }
    ps._remoraWahl = { turn: gs.turn, ja };
    return true;
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;
      const ps = gs.players[pi];
      if (!ps) return;

      // Action Phase: schon in `beforeSummon` entschieden (Zusatzaktion mit Sperre oder Hauptaktion/Gewährung ohne Sperre).
      const wahl = ps._remoraWahl;
      if (wahl && ctx._isNormalSummon && wahl.turn === gs.turn) {
        delete ps._remoraWahl;
        if (wahl.ja) {
          ctx.lockSummonsExceptGreatmaw();
          engine.log('greatmaw_remora_summon_lock', { player: ps.username });
          engine.sync();
        }
        return;
      }

      // Nur die EIGENE Zusatzaktion „summon this Creature from your hand“ trägt die Sperre: durch einen anderen Effekt beschworen/platziert (Reincarnation, Create Illusion …) — keine Frage, keine Sperre.
      if (ctx._isNormalSummon !== true || ctx._alsZusatzaktion) return;

      // The penalty only applies when Remora was summoned via its free
      // additional-Action path — i.e. you control another Greatmaw
      // Creature (the same predicate `inherentAction` gated on). A
      // plain Action summon (no other Greatmaw on board) → no penalty.
      if (!controlsNonRemoraGreatmaw(engine, pi, ctx.card?.id)) return;

      const applyLock = () => {
        ctx.lockSummonsExceptGreatmaw();
        engine.log('greatmaw_remora_summon_lock', { player: ps.username });
      };

      // No real Action available → the inherent path is the only way
      // Remora could be here → auto-free, lock applies, no prompt.
      if (!engine.hasSpendableActionFor(pi, heroIdx, CARD_NAME)) {
        applyLock();
        return;
      }

      // A real Action is available → let the player choose. Confirm =
      // spend an Action (no lock); cancel / escape = free summon
      // (lock) — the no-surprise default.
      const spendAction = await engine.promptGeneric(pi, {
        type: 'confirm',
        title: CARD_NAME,
        message: 'Greatmaw Remora can be summoned as a free additional Action '
          + '(you control another "Greatmaw" Creature). If it is, you cannot summon '
          + 'non-"Greatmaw" Creatures for the rest of this turn.\n\n'
          + 'Spend one of your Actions on it instead to avoid that lock?',
        showCard: CARD_NAME,
        gerrymanderEligible: false,   // Aktionsart bzw. Rückfrage vor dem eigenen Spiel, kein „may"-Effekt (Als Vorgabe 5.10.)
        confirmLabel: '✋ Spend an Action',
        cancelLabel: '🦈 Free (lock non-Greatmaw)',
        cancellable: true,
      });

      if (spendAction && engine.consumeRealActionFor(pi, heroIdx, CARD_NAME)) {
        engine.log('greatmaw_remora_paid_action', { player: ps.username });
      } else {
        // Chose the free summon, OR chose to pay but no Action could
        // be consumed — either way the lock applies.
        applyLock();
      }
      engine.sync();
    },

    // "When this Creature is sacrificed, delete it." ON_CREATURE_SACRIFICED
    // fires (with the live instance) BEFORE the destroy/move — flag the
    // instance so onCardLeaveZone can redirect the corpse.
    onCreatureSacrificed: async (ctx) => {
      if (!ctx.creature || !ctx.card || ctx.creature.id !== ctx.card.id) return;
      ctx.card.counters = ctx.card.counters || {};
      ctx.card.counters._greatmawRemoraSacrificed = 1;
    },

    // Flip the sacrifice's discard-bound move to the deleted pile.
    // `_redirectToDeleted` is the engine's generic discard→deleted
    // redirect hook (see actionMoveCard).
    onCardLeaveZone: async (ctx) => {
      const leaving = ctx.leavingCard;
      if (!leaving || !ctx.card || leaving.id !== ctx.card.id) return;
      if (ctx.fromZone !== 'support') return;
      if (leaving.counters?._greatmawRemoraSacrificed && leaving.counters._sacrificedTurn != null) {   // der Opfer-Stempel fehlt, wenn das Opfer gerettet wurde
        leaving._redirectToDeleted = true;
      }
    },
  },
};
