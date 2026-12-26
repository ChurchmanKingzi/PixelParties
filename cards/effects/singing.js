// ═══════════════════════════════════════════
//  CARD EFFECT: "Singing"
//  Ability — Free activation (Main Phase only)
//
//  Lv1 / Lv2 / Lv3: Once per turn, choose a
//  level X-or-lower Creature your OPPONENT
//  controls and use its active effect as if you
//  controlled it.
//
//  Cute Starlet Megu passive: when this Singing
//  is attached to a Megu Hero, the picker also
//  offers the player's OWN Creatures (same level
//  cap) — selecting one runs that Creature's
//  active effect an "additional time" (the
//  Creature's own HOPT is not consumed and may
//  even already be spent this turn). Standard
//  act-restriction filters (summoning sickness,
//  negation, freeze, stun, face-down) still
//  apply: Singing cannot make a Creature act
//  that couldn't act on its own.
//
//  Der geliehene Effekt läuft wie bei Lovely Teddy / Spirit of the
//  Forbidden Grimoire auf der ECHTEN Kreatur: nur für seine Dauer gilt
//  sie als vom Singing-Spieler kontrolliert (`engine._leiheKontrolle`,
//  „as if you controlled it"), ausgeführt über
//  `engine.reactivateCreatureEffect(…, { borrowed: true, abbrechbar: true })`.
//  Früher lief er auf einer Schatten-Instanz (`zone: 'borrow'`): alles,
//  was die Kreatur selbst betrifft, verpuffte („Sacrifice this
//  Creature" als Kosten), und Effekte, die sich selbst auf dem Brett
//  suchen, waren gar nicht wählbar.
//
//  Effekte, die eine AKTION kosten (`creatureActionCost`), sind nur
//  wählbar, wenn der singende Held sie bezahlen kann (in der Main Phase:
//  eine Zusatzaktion für Aktivierungen) — sie wird dann verbraucht.
//
//  Filter chain (must all hold for a Creature
//  to be borrowable):
//    • Opponent controls it (`controller ?? owner === oi`) — on either
//      side of the board.
//    • Face-up (no face-down surprise).
//    • CURRENT level ≤ activation level (`kreaturLevelJetzt`).
//    • Has `creatureEffect: true` and an
//      `onCreatureEffect` function.
//    • Not silenced by negated / nulled /
//      frozen / stunned counters (mirrors the
//      engine's own "creature effects suppressed"
//      gate at _engine.js:1081).
//    • Not summoning-sick (just-summoned
//      creatures can't HOPT, so they can't be
//      borrowed either).
//    • Borrowed creature's own HOPT not yet
//      claimed for the turn — borrowing a
//      creature that the opponent already
//      activated this turn would double-dip
//      and is explicitly disallowed.
//    • `canActivateCreatureEffect(fakeCtx)` —
//      re-evaluated against the borrower as
//      controller. If the borrower can't
//      satisfy the precondition (e.g. needs
//      something in *their* discard), the
//      creature is dimmed in the picker.
// ═══════════════════════════════════════════

const { loadCardEffect } = require('./_loader');
const { hasCardType }    = require('./_hooks');
const { heldenEffektWirkt } = require('./_gained-effects-shared');

const CARD_NAME = 'Singing';

/**
 * Die Kreatur gilt bis zum Aufruf der Rückgabe als von `pi` kontrolliert; ihre Brettseite bleibt. `_leiheKontrolle` deckt den Normalfall ab;
 * steht eine Kreatur dauerhaft auf der Seite ihres Kontrolleurs statt ihres Besitzers (Plant Golem & Co.), wird die Brettseite hier in `owner` festgehalten.
 */
function _leihen(engine, inst, pi) {
  if (engine.kontrolleurVon(inst) === pi) return () => {};
  const undo = engine._leiheKontrolle(inst, pi);
  if (undo) return undo;
  const alt = { owner: inst.owner, controller: inst.controller, stolenBy: inst.stolenBy, stolenFromOwner: inst.stolenFromOwner };
  inst.owner = engine.physicalSide(inst);
  inst.stolenBy = pi;
  inst.stolenFromOwner = alt.controller ?? alt.owner;
  inst.controller = pi;
  return engine.leiheMerken(inst, () => {
    for (const k of ['stolenBy', 'stolenFromOwner']) { if (alt[k] === undefined) delete inst[k]; else inst[k] = alt[k]; }
    inst.owner = alt.owner;
    inst.controller = alt.controller;
  });
}

/** Zusatzaktion, mit der der singende Held einen Effekt mit Aktionskosten bezahlt (Singing wirkt nur in der Main Phase) — `null`, wenn es keine gibt. */
function _aktionsGeber(engine, pi, held) {
  if (engine.areActionsBlocked(pi)) return null;
  return engine.findAdditionalActionForCategory(pi, 'ability_activation', held.heroIdx, held.heroOwner) || null;
}

/** Die eigenen Bedingungen der Kreatur, gelesen aus der Sicht des Singing-Spielers („as if you controlled it"). */
function _einsetzbar(engine, pi, inst, script, held) {
  if (engine.isCreatureEffectSuppressed(inst)) return false;       // negated / nulled / frozen / stunned …
  if (engine.isCreatureActiveEffectLocked(inst)) return false;     // W14b (Q152): Unwanted Audience sperrt den aktiven Effekt
  if (inst.counters?._effectLockedTurn === engine.gs.turn) return false;   // „in any way" gesperrt (Spirit of the Forbidden Grimoire)
  if (engine.kreaturKostetAktion(inst, script) && !_aktionsGeber(engine, pi, held)) return false;
  if (typeof script.canActivateCreatureEffect !== 'function') return true;
  const zurueck = _leihen(engine, inst, pi);
  try {
    return !!script.canActivateCreatureEffect(engine._createContext(inst, { event: 'singingProbe', _borrowedUse: true }));
  } catch { return false; } finally { zurueck(); }
}

/**
 * Alle Creatures, die `kontrolleur` KONTROLLIERT (gleich, auf welcher Brettseite sie liegen) und deren aktiven Effekt `pi` mit dieser Stufe benutzen darf.
 * Gerechnet wird mit der AKTUELLEN Stufe (`kreaturLevelJetzt`: Rocky Slime, Unwarranted Burst of Courage …), nicht mit der gedruckten.
 *
 * Gegnerische Creatures (Normalfall): ein Effekt, den der Gegner in diesem Zug schon benutzt hat, geht nicht noch einmal.
 * Eigene (`eigene`, Cute Starlet Megu): „an additional time" — das eigene Einmal-Limit zählt nicht; alles andere (Summoning Sickness, Negation, Frozen …) gilt weiter.
 */
function _benutzbareKreaturen(engine, gs, pi, kontrolleur, level, held, eigene) {
  const cardDB = engine._getCardDB();
  const results = [];
  const seiten = [kontrolleur, ...gs.players.map((_, i) => i).filter(i => i !== kontrolleur)];
  for (const feld of seiten) {
    const fps = gs.players[feld];
    for (let hi = 0; hi < (fps?.heroes || []).length; hi++) {
      const host = fps.heroes[hi];
      if (!host?.name) continue;
      for (let zi = 0; zi < (fps.supportZones?.[hi] || []).length; zi++) {
        if (((fps.supportZones[hi] || [])[zi] || []).length === 0) continue;
        const inst = engine.kreaturImPlatz(feld, hi, zi).inst;   // Darion: eine Moana-Kreatur kann im Equip-Stapel auch weiter hinten liegen
        if (!inst || inst.faceDown) continue;
        if (engine.kontrolleurVon(inst) !== kontrolleur) continue;

        const cd = engine.getEffectiveCardData(inst) || cardDB[inst.name];
        if (!cd || !hasCardType(cd, 'Creature') || typeof cd.level !== 'number') continue; // stufe-ok: Kreatur, kein Spell (geliehene Kreatur)
        const stufe = engine.kreaturLevelJetzt(inst);
        if (stufe > level) continue;

        const script = loadCardEffect(inst.counters?._effectOverride || inst.name);
        if (!script?.creatureEffect || typeof script.onCreatureEffect !== 'function') continue;

        // Summoning sickness — same rule the standard path enforces, Haste included (Spielgestalter 22.12.2026: „Creatures mit Haste sind wählbar").
        if (engine.beschwoerungsSchlaf(inst, pi)) continue;
        if (!eigene && gs.hoptUsed?.[`creature-effect:${inst.id}`] === gs.turn) continue;
        if (!_einsetzbar(engine, pi, inst, script, held)) continue;

        results.push({ inst, script, hostName: host.name, level: stufe, isOwn: eigene });
      }
    }
  }
  return results;
}

function _isMeguHosted(engine, seite, heroIdx) {
  return heldenEffektWirkt(engine, seite, heroIdx, 'Cute Starlet Megu');   // auch gewonnen (Dangerous Knowledge); negiert ruht der Effekt
}

function _getAllSingableCreatures(engine, gs, pi, heroIdx, level, feld = pi) {
  const held = { heroIdx, heroOwner: feld };
  const alle = _benutzbareKreaturen(engine, gs, pi, engine.opponentOf(pi), level, held, false);
  const waehlbar = new Set(engine.kreaturenNachSpott(alle.map(c => c.inst), pi, CARD_NAME));   // Doomed Town Guard: „can't choose other Creatures"
  const opponents = alle.filter(c => waehlbar.has(c.inst));
  if (!_isMeguHosted(engine, feld, heroIdx)) return opponents;
  return opponents.concat(_benutzbareKreaturen(engine, gs, pi, pi, level, held, true));
}

module.exports = {
  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  activeIn: ['ability'],
  freeActivation: true,
  // Singing only fires during a Main Phase. Borrowing a creature's
  // active effect during the Action Phase would conflate with main
  // actions and break the action-economy bookkeeping (and the user
  // explicitly chose Main-Phase-only).
  actionPhaseEligible: false,

  canFreeActivate(ctx, level) {
    const engine = ctx._engine;
    const gs     = engine.gs;
    const pi     = ctx.cardOwner;

    const isMainPhase = gs.currentPhase === 2 || gs.currentPhase === 4;
    if (!isMainPhase) return false;

    const feld = ctx.cardHeroOwner ?? pi;   // Styx 28.9.: Brettseite des Helden
    const hero = gs.players[feld]?.heroes?.[ctx.cardHeroIdx];
    if (!hero?.name || hero.hp <= 0) return false;

    return _getAllSingableCreatures(engine, gs, pi, ctx.cardHeroIdx, level, feld).length > 0;
  },

  async onFreeActivate(ctx, level) {
    const engine = ctx._engine;
    const gs     = engine.gs;
    const pi     = ctx.cardOwner;
    const feld   = ctx.cardHeroOwner ?? pi;   // Styx 28.9.: Brettseite des Helden
    const hero   = gs.players[feld]?.heroes?.[ctx.cardHeroIdx];
    if (!hero?.name) return false;

    const isMegu     = _isMeguHosted(engine, feld, ctx.cardHeroIdx);
    const candidates = _getAllSingableCreatures(engine, gs, pi, ctx.cardHeroIdx, level, feld);
    if (candidates.length === 0) return false;

    // ── Direct click: highlight eligible opponent Creatures, click
    // one to commit. `promptEffectTarget` with `autoConfirm: true`
    // skips the Confirm-button step — the first click that fills the
    // single-target slot dispatches `confirm_potion` automatically.
    //
    // The pending card-reveal + play-log slots are STASHED across
    // the click-pick so its auto-confirm doesn't burn them.
    // (`_firePendingCardReveal` runs from every confirmed prompt
    // resolution — without the stash, the player picking a creature
    // would already reveal Singing to the opponent before the
    // borrowed effect gets a chance to cancel.) After the pick, we
    // put them back so the borrowed effect's first confirmed prompt
    // OR the server's end-of-resolve path can fire them — both of
    // which only run when the borrow actually resolves. On full
    // cancellation the server sees `resolved === false` and clears
    // them as part of its standard free-activate rollback (HOPT
    // released, no animation on Singing, no opponent reveal).
    const targets = candidates.map(c => ({
      id: `equip-${engine.physicalSide(c.inst)}-${c.inst.heroIdx}-${c.inst.zoneSlot}`,
      type: 'equip',
      owner: engine.physicalSide(c.inst),
      heroIdx: c.inst.heroIdx,
      slotIdx: c.inst.zoneSlot,
      cardName: c.inst.name,
      cardInstance: c.inst,
    }));

    const stashedReveal = gs._pendingCardReveal;
    const stashedLog    = gs._pendingPlayLog;
    gs._pendingCardReveal = null;
    gs._pendingPlayLog    = null;

    let selectedIds;
    try {
      selectedIds = await engine.promptEffectTarget(pi, targets, {
        title: `${hero.name} — Singing Lv${level}`,
        description: isMegu
          ? "Click any eligible Creature to use its active effect (your own Creatures activate an additional time)."
          : "Click an opponent's Creature to use its effect as your own.",
        confirmLabel: 'Confirm',
        cancellable: true,
        maxPerType: { equip: 1 },
        maxTotal: 1,
        minRequired: 1,
        autoConfirm: true,
      });
    } finally {
      gs._pendingCardReveal = stashedReveal;
      gs._pendingPlayLog    = stashedLog;
    }

    if (!selectedIds || selectedIds.length === 0) return false;
    const targetId = selectedIds[0];
    const picked = candidates.find(c =>
      `equip-${engine.physicalSide(c.inst)}-${c.inst.heroIdx}-${c.inst.zoneSlot}` === targetId
    );
    if (!picked) return false;

    const { inst: realInst, script } = picked;

    // Defensive re-check — the original creature might have been
    // killed / negated / surprised face-down by something fired in
    // the prompt window (rare but cheap to verify).
    const stillThere = engine.cardInstances.find(c => c.id === realInst.id);
    if (!stillThere || stillThere.zone !== 'support' || stillThere.faceDown) return false;
    // „unaffected by that Ability" (Balloons im Zielfenster): Singing ist benutzt, aber wirkungslos (Spielgestalter 22.12.2026).
    if (engine.creatureHasEffectImmunity(stillThere)) {
      engine.log('singing_unaffected', { player: gs.players[pi].username, hero: hero.name, card: realInst.name });
      return true;
    }
    const held = { heroIdx: ctx.cardHeroIdx, heroOwner: feld };
    if (!_einsetzbar(engine, pi, stillThere, script, held)) return false;

    // Aktionskosten der Kreatur zahlt der singende Held (Lovely Teddy / Spy in the Enemy's Camp: ein eigener Held) — VOR dem Effekt, bei Abbruch zurück.
    let aktionInst = null;
    if (engine.kreaturKostetAktion(realInst, script)) {
      aktionInst = engine.consumeAdditionalAction(pi, _aktionsGeber(engine, pi, held));
      if (!aktionInst) return false;
    }

    engine.log(picked.isOwn ? 'singing_megu_own' : 'singing_borrow', {
      player: gs.players[pi].username, hero: hero.name,
      borrowed: realInst.name, level: picked.level, // stufe-ok: Kreatur, kein Spell (geliehene Kreatur)
      from: picked.hostName,
    });

    // ── Visual feedback for the opponent ──────────────────────────
    // The player has now COMMITTED to the borrow (clicked a creature
    // in the picker, no further cancel path). Push the prompt-stashed
    // Singing reveal out to the opponent immediately, then stream the
    // BORROWED creature's card so it's obvious which effect is about
    // to run, and pulse the borrowed creature's support slot so the
    // opponent's eye lands on the actual source on the board (not on
    // the borrower's Singing slot).
    //   • `_firePendingCardReveal` drains the existing queue (reveals
    //     Singing). Idempotent — fine to call even if nothing's queued.
    //   • Then queue the borrowed creature's reveal so the borrowed
    //     effect's first confirmed prompt (or the post-resolve fire
    //     below) can pop the card image.
    //   • `summon_effect` re-uses the existing yellow-glow flash the
    //     client renders on a support slot — same visual the engine
    //     already plays when a creature is summoned, repurposed here
    //     to mean "this creature is the source of an effect".
    engine._firePendingCardReveal();
    gs._pendingCardReveal = { cardName: realInst.name, ownerIdx: pi };
    gs._pendingPlayLog = {
      type: 'singing_borrowed_creature_activated',
      data: {
        player: gs.players[pi].username,
        card: realInst.name,
        hero: picked.hostName,
      },
    };
    engine._broadcastEvent('summon_effect', {
      nurGlanz: true,   // die Creature liegt schon: nur der Schein, kein Klang und keine Beschwörungsszene
      owner: engine.physicalSide(realInst),
      heroIdx: realInst.heroIdx,
      zoneSlot: realInst.zoneSlot,
      cardName: realInst.name,
    });
    await engine._delay(200);

    // ── Run the effect ─────────────────────────────────────────────
    // Eigene (Megu) wie gegnerische Kreaturen laufen über denselben Weg wie jede geliehene/geschenkte Nutzung (`reactivateCreatureEffect`):
    // echte Instanz, Kontrolle für die Dauer des Effekts beim Singing-Spieler, Kreatur als Quelle, `afterCreatureEffect`, Bleed.
    //   • `borrowed`: das eigene Einmal-Limit der Kreatur wird weder verlangt noch verbraucht („an additional time"; Singing hat sein eigenes).
    //   • `abbrechbar`: der Spieler darf die Zielwahl des Effekts noch abbrechen — dann nimmt der Server auch Singing zurück.
    // Davor das Reaktionsfenster auf die Aktivierung — dasselbe wie bei der regulären (server.js `doActivateCreatureEffect`): Spearman, Dark Deal, Gigantisaur Skull ….
    // Wird sie negiert, ist Singing verbraucht; das Einmal-Limit der geliehenen Kreatur bleibt unberührt, ein bezahlter Aktions-Geber ist verbraucht.
    let result;
    let negiert = false;
    const zurueck = _leihen(engine, realInst, pi);
    try {
      const kette = await engine.kreaturAktivierungsFenster(realInst, pi);
      negiert = !!kette?.negated;
      if (negiert) result = true;
      else {
        // `ignoreOwnCondition` nach einer Kette: die Bedingung war bei der Aktivierung erfüllt (wie beim regulären Weg, der danach nicht noch einmal fragt).
        result = await engine.reactivateCreatureEffect(realInst, pi, { borrowed: true, abbrechbar: true, ignoreOwnCondition: !!kette?.chainFormed });
        if (result === false && kette?.chainFormed && realInst.zone !== 'support') result = true;   // in der Kette verschwunden: Singing ist benutzt
      }
      if (engine.nimmOpferFizzle()) result = true;   // Kosten bezahlt, Wirkung verpufft: verbraucht (wie die normale Aktivierung)
    } catch (err) {
      console.error(`[Singing] borrowed onCreatureEffect threw for ${realInst.name}:`, err.message);
      result = false;
    } finally {
      engine.beendeDarkDeal(realInst);   // Dark Deal: die Kontrolle „für diesen Moment" endet mit dem Effekt
      zurueck();
      if (result === false && aktionInst) engine.restoreAdditionalAction(aktionInst);   // nur Abbruch: ein negierter Effekt hat seine Action verbraucht (Spielgestalter 25.12.2026)
    }
    // „You may spend an Action …": die Zusatzaktion ist ausgeführt (Flashbang, Zugzähler) — wie bei der regulären Aktivierung.
    if (result !== false && aktionInst) await engine.meldeEffektAktion({ actionType: 'creature_effect', playerIdx: pi, heroIdx: -1, cardName: realInst.name, zusatz: true, negiert });

    engine.sync();
    // Final flush: if the borrowed effect didn't raise any prompts
    // (passive / trigger-only effects), the queued borrowed-creature
    // card_reveal would otherwise stay pending until something else
    // pops the queue. Drain it now so the opponent reliably sees the
    // borrowed creature regardless of the effect's prompt shape.
    // Idempotent — no-op if already fired by a prompt resolution.
    engine._firePendingCardReveal();
    // Propagate the borrowed effect's cancel return: when the creature
    // effect returns `false` (player backed out of an internal prompt),
    // Singing's outer wrapper must also return `false` so the server's
    // free-activate handler rolls back — HOPT released, pending
    // card-reveal cleared (opponent doesn't see Singing), no
    // `ability_activated` flash on Singing's slot. Anything truthy /
    // undefined / void counts as "Singing committed" — matches the
    // server's `resolved !== false` convention.
    return result !== false;
  },
};
