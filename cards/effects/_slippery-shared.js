// ═══════════════════════════════════════════
//  ARCHETYPE HELPER: "Slippery"
//
//  Shared logic for the two clauses every Slippery
//  Creature shares:
//
//    1. Turn-start auto-slide — at the start of
//       each own turn, the Creature places itself
//       into a free Support Zone of an adjacent
//       Hero (if any). If there are multiple legal
//       destinations the engine's standard zone-
//       pick prompts the controller; if only one,
//       it auto-slides; if none, it stays put.
//
//    2. On-move trigger — when the Creature lands
//       in a different Hero's Support Zone via ANY
//       move source (Slippery Ice, Slippery Skates,
//       Slippery Pengu's rider, the auto-slide
//       above, or any future move card), its
//       per-Creature payoff fires. Distinguished
//       from the initial summon via the `_isMove`
//       flag on `onCardEnterZone`, which every
//       Slippery move source sets.
//
//  Adjacency follows the standard 3-Hero row:
//    Hero 0 ↔ Hero 1 ↔ Hero 2
//    (Heroes 0 and 2 are NOT adjacent.)
//
//  Move execution funnels through
//  `moveSlipperyCreature` here so every source
//  applies the same animation, suppresses the
//  source-slot damage-floater, and fires
//  `onCardEnterZone` with `_isMove: true` (no
//  `_onlyCard` filter — host-Hero reactors like
//  Ingo / Maya / Pes'zet still see the entry).
// ═══════════════════════════════════════════

const { kreaturZonenZahl } = require('./_hooks');
const { anyName } = require('./_alias-name');   // Shroomasaur: Zusatzname zählt für Namensfamilien
const ARCHETYPE = 'Slippery';

/** Hero indices adjacent to `heroIdx` in the 3-slot row. */
function adjacentHeroIndices(heroIdx) {
  const out = [];
  if (heroIdx > 0) out.push(heroIdx - 1);
  if (heroIdx < 2) out.push(heroIdx + 1);
  return out;
}

/**
 * Free Support Zones on adjacent Heroes for `inst`. Adjacency is by
 * column index (0↔1↔2); the columns of defeated and DELETED Heroes
 * count too: „place"/„move" needs no Hero (Nr. 117). Returns `{ heroIdx, slotIdx, label }`.
 */
function destinationsFor(engine, pi, inst, opts = {}) {
  // Styx 28.9.: Nachbarspalten auf der BRETTSEITE der Kreatur
  // (seitenfremd beschworen: B), nicht beim Kontrolleur `pi`.
  const seite = engine.physicalSide ? engine.physicalSide(inst) : pi;
  const ps = engine.gs.players[seite];
  if (!ps) return [];
  const out = [];
  for (const hi of adjacentHeroIndices(inst.heroIdx)) {
    if (!engine.spalteGibtEs(hi)) continue;   // Single Hero: keine äußeren Spalten
    // Zonensperre der Spalte (Tri Fecta/Tri Ad, Bonded Companion): dorthin darf nichts gelegt werden — sonst rutscht die Kreatur hinein und die Engine nimmt sie
    // danach (`_enforceSupportZoneLock`) auf die Hand zurück (wie in `slippery-ice.js`).
    if (engine.isSupportZoneLocked?.(seite, hi, { source: 'Slippery', cardName: inst.name, via: 'move', instId: inst.id })) continue;
    const hero = ps.heroes?.[hi];
    const zones = ps.supportZones?.[hi] || [[], [], []];
    const heroLabel = require('./_zonen-ziele-shared').spaltenName(hero, hi);
    for (let zi = 0; zi < kreaturZonenZahl(zones); zi++) {
      if ((zones[zi] || []).length === 0) {
        out.push({
          heroIdx: hi, slotIdx: zi,
          label: `${heroLabel} — Slot ${zi + 1}`,
        });
      } else if (teilbarZiel(engine, inst, hi, zi)) {
        // ★ W63a (Al, 22.10.2026: „Solange der Effekt aktiv ist, kann eine Creature in eine geteilte Zone bewegt werden"): mit Alice-Teilung des Kontrolleurs
        // ist auch die Zone einer GLEICHNAMIGEN Creature ein Ziel (die Creatures teilen sich dann die Zone).
        const tiefe = (zones[zi] || []).length;
        out.push({
          heroIdx: hi, slotIdx: zi, shared: true, stackDepth: tiefe,
          label: `${heroLabel} — Slot ${zi + 1} (×${tiefe})`,
        });
      }
    }
  }
  // Nur Plätze, auf die die Kreatur auch versetzt werden darf (dieselben Sperren wie `moveSlipperyCreature`; `opts.fremd` = ein fremder Effekt bewegt sie: Pengus Zusatz).
  const frei = out.filter(z => !engine.kreaturVersetzenGesperrt(inst, seite, z.heroIdx, z.slotIdx, {
    source: { name: opts.fremd || inst.name, owner: pi }, sourceOwner: pi, still: true,
  }));
  // Geteilte Zonen zuerst (Al: erst die geteilte Zone, DANN die erste leere) — die Standardvorauswahl.
  return frei.some(z => z.shared) ? [...frei.filter(z => z.shared), ...frei.filter(z => !z.shared)] : frei;
}

/**
 * ★ W63a: darf `inst` in die BELEGTE Zone (Held `hi`, Slot `zi`) der Brettseite der Kreatur ziehen, weil dort nur GLEICHNAMIGE Creatures liegen und ihr Kontrolleur
 * die Alice-Teilung hat (`_alice-shared.canShareInto`)? Bewegung triggert nie On-Summon (`_isMove`), die Instanz wird nur umgehaengt.
 */
function teilbarZiel(engine, inst, hi, zi) {
  if (!inst?.name) return false;
  const seite = engine.physicalSide ? engine.physicalSide(inst) : (inst.owner ?? 0);
  const ktrl = engine.kontrolleurVon ? engine.kontrolleurVon(inst) : (inst.controller ?? inst.owner);
  return require('./_alice-shared').canShareInto(engine, ktrl, hi, zi, inst, seite);
}

/**
 * Perform a Slippery move. Funnels all four sources (Ice, Skates,
 * turn-start auto-slide, Pengu's rider) through one path so
 * animations and the `_isMove: true` enter-zone flag are uniform.
 *
 * Returns true on success, false if the source slot was already
 * empty (race with another move) or the destination is full.
 *
 * Marks the moved inst with `_slipperyMovedTurn = gs.turn` if it is a
 * Slippery archetype Creature, so the Start Phase sub-mode picker can
 * exclude it for the rest of the turn (one inherent auto-slide per
 * Slippery per turn). External movers that conceptually grant a SEPARATE
 * move (Pengu's rider, etc.) pass `opts.skipSlipperyMovedMark: true` so
 * the target's own inherent turn-start move is preserved. Slippery Ice
 * and Slippery Skates have their own move paths and don't go through
 * this helper at all, so they're naturally unaffected.
 */
async function moveSlipperyCreature(engine, pi, inst, destHeroIdx, destSlot, opts = {}) {
  // Styx 28.9.: Zonen der Brettseite der Kreatur (seitenfremd: B).
  const seite = engine.physicalSide ? engine.physicalSide(inst) : pi;
  const ps = engine.gs.players[seite];
  if (!ps) return false;
  const srcHeroIdx = inst.heroIdx;
  const srcSlot = inst.zoneSlot;
  const srcArr = (ps.supportZones?.[srcHeroIdx] || [])[srcSlot] || [];
  const srcIdx = srcArr.indexOf(inst.name);
  if (srcIdx < 0) return false;
  if (((ps.supportZones?.[destHeroIdx] || [])[destSlot] || []).length > 0 && !teilbarZiel(engine, inst, destHeroIdx, destSlot)) return false;   // W63a: belegt nur ok, wenn geteilt (Alice)
  // Engine-direkt (2.12.2026): dieselben Sperren wie `actionMoveCard` (immovable, „cannot be moved to a different Support Zone", gesperrte Zielspalte, „unaffected by all Spells").
  if (engine.kreaturVersetzenGesperrt(inst, seite, destHeroIdx, destSlot, { source: { name: opts.fremd ? (opts.fremdName || 'Slippery Pengu') : inst.name, owner: pi }, sourceOwner: pi })) return false;
  // W71b (Al, 25.10.2026): das Versetzen einer ANDEREN Kreatur (Pengus Zusatz, `opts.fremd`) ist ein Effekt auf sie — Schutzfenster (Cool Rescuer Monia & Co.); das eigene Gleiten
  // einer Slippery-Kreatur am Zugbeginn ist ihr eigener Text (kein Fenster).
  if (opts.fremd && !(await engine.kreaturBetroffen(inst, 'move', { name: opts.fremdName || 'Slippery Pengu', owner: pi }, { sourceOwner: pi, detail: 'slide' }))) return false;

  // Suppress the diff-detector's spurious damage-floater on the
  // source slot as the Creature leaves it.
  engine._broadcastEvent('creature_zone_move', {
    owner: seite, heroIdx: srcHeroIdx, zoneSlot: srcSlot,
  });

  engine.zoneEntnehmen(ps, srcHeroIdx, srcSlot, inst.name, { index: srcIdx });
  engine._surfaceNestedUnder(inst);   // Monster Nest darunter taucht sofort wieder auf
  engine.mehrzonenRaeumen(inst);      // Land Sharks, Populated Island Turtle: ihre übrigen Zonen gehen mit

  engine._broadcastEvent('play_card_transfer', {
    sourceOwner: seite,
    sourceHeroIdx: srcHeroIdx,
    sourceZoneSlot: srcSlot,
    targetOwner: seite,
    targetHeroIdx: destHeroIdx,
    targetZoneSlot: destSlot,
    cardName: inst.name,
    duration: 500,
    particles: null,
  });
  engine.sync();
  await engine._delay(420);

  engine.zoneEinsetzen(ps, destHeroIdx, destSlot, inst.name);
  inst.heroIdx = destHeroIdx;
  inst.zoneSlot = destSlot;

  engine.sync();

  // Mark Slippery Creatures as "auto-slid this turn" so the Start
  // Phase picker excludes them from its eligible set. Non-Slippery
  // Creatures (e.g. a Pengu rider moving a non-Slippery target) are
  // untouched — they have no archetype turn-start clause to gate.
  // Callers granting a SEPARATE move (Pengu's rider) pass
  // `skipSlipperyMovedMark: true` so the target still gets its own
  // inherent turn-start move afterward.
  if (!opts.skipSlipperyMovedMark && anyName(inst, (n) => isSlipperyCard(n, engine))) {
    inst._slipperyMovedTurn = engine.gs.turn;
  }

  // Fire onCardEnterZone with `_isMove: true` so the Slippery
  // Creature's own on-move listener (and any future archetype-aware
  // reactor) can distinguish "moved here" from "summoned here". No
  // `_onlyCard` — host-Hero passives still react to the entry.
  await engine.runHooks('onCardEnterZone', {
    enteringCard: inst, toZone: 'support', toHeroIdx: destHeroIdx,
    _skipReactionCheck: true,
    _isMove: true,
  });

  return true;
}

/**
 * MCTS-driven CPU loop for any Slippery-style "pick a Creature and move
 * it to an adjacent free Support Zone" sub-mode. Used by the Start Phase
 * auto-slide AND Slippery Ice (and any future card with the same shape).
 *
 * Behavior:
 *   • At each step, enumerate ALL (creatureInst, destZone) pairs from
 *     `collect()` — a caller-supplied function returning an array of
 *     `{ inst, dests: [{heroIdx, slotIdx}, ...] }` entries.
 *   • If only one option exists (or we're already inside an outer MCTS
 *     rollout, where mctsPickFromOptions falls through anyway), just
 *     apply it without paying the snapshot/rollout cost.
 *   • Otherwise call `mctsPickFromOptions` so each option is scored by
 *     snapshot → apply → rolloutRestOfTurn → evaluateState. The MCTS
 *     score naturally rewards plans that don't clog adjacent zones
 *     (subsequent Slipperies still get to move) AND that route the
 *     highest-value Slippery (Whoolmoth's 120-damage payoff, Snowman's
 *     freeze, etc.) onto a productive column.
 *   • Loop until `collect()` returns empty.
 *
 * `opts.moveOpts` is forwarded to every `moveSlipperyCreature` call
 * (e.g. `skipSlipperyMovedMark` for Pengu's rider path).
 *
 * `opts.onNegiert(inst)`: das Verschieben scheiterte (negiert); der Aufrufer MUSS die Creature aus `collect` nehmen, dann geht es mit den übrigen
 * weiter. Ohne ihn endet die Schleife.
 *
 * `opts.phase` ('start' | 'ice') und `opts.offen()` (Ids der Creatures, die noch rutschen dürfen, auch gerade blockierte) fragen zuerst den
 * Rutsch-Planer der Deck-Leitplanke (`_cpu-leitplanken.js` › `rutschen`).
 *
 * `opts.onLiveMove(inst)` fires once per LIVE commit (not on the
 * snapshot-applies inside rollouts) so callers can track per-activation
 * state — Slippery Ice uses this to enforce "each Creature moves at
 * most once per Slippery Ice activation".
 */
async function _runMctsSlipperyLoop(engine, pi, collect, opts = {}) {
  const moveOpts   = opts.moveOpts || {};
  const onLiveMove = opts.onLiveMove || null;

  let mctsPick;
  try { ({ mctsPickFromOptions: mctsPick } = require('./_cpu')); }
  catch { mctsPick = null; }

  for (let iter = 0; iter < 64; iter++) {
    const list = collect();
    if (list.length === 0) return;

    // Flatten (inst, dest) pairs into a single option list.
    const options = [];
    for (const entry of list) {
      for (const dest of entry.dests) {
        options.push({
          instId: entry.inst.id,
          destHeroIdx: dest.heroIdx,
          destSlot: dest.slotIdx,
        });
      }
    }
    if (options.length === 0) return;

    // Deck-Leitplanke mit Rutsch-Planer (`_slippery-plan.js`): die wertvollste Bewegungsfolge, nach jeder Bewegung neu geplant.
    const plan = opts.phase && options.length > 1
      ? require('./_cpu-leitplanken').rutschen(engine, pi, { phase: opts.phase, offen: opts.offen ? opts.offen() : list.map(e => e.inst.id) }) : undefined;
    let best = plan && options.find(o => o.instId === plan.instId && o.destHeroIdx === plan.heroIdx);
    if (best) { /* geplant */ } else if (options.length === 1 || engine._inMctsSim || typeof mctsPick !== 'function') {
      // Nested rollout (mctsPickFromOptions würde ohnehin no-open) oder
      // _cpu nicht verfügbar. Verschachteltes MCTS bleibt hier bewusst
      // unterdrückt (exponentielle Suchzeiten, "nested sim must stay
      // atomic") — aber statt blind options[0] zu nehmen, wählt ein
      // GREEDY-Scorer die plausibelste Bewegung, damit äußere Rollouts
      // den Effektwert näherungsweise sehen statt ihn zu ignorieren:
      //   1. Kreaturen mit Placement-Trigger zuerst bewegen (der
      //      "when placed into one of your zones"-Re-Trigger ist der
      //      Hauptwert eines Slippery-Moves),
      //   2. sonst Board-Spread: Ziel-Held mit den wenigsten eigenen
      //      Kreaturen bevorzugen (Flächenschaden-Streuung).
      // Linear in |options|, keine Suche, keine Zustandsmutation.
      best = options[0];
      if (options.length > 1) {
        try {
          const { loadCardEffect } = require('./_loader');
          let bestScore = -Infinity;
          for (const opt of options) {
            const inst = engine.cardInstances.find(c => c.id === opt.instId);
            if (!inst) continue;
            let s = 0;
            const scr = loadCardEffect(inst.name);
            if (scr && (scr.onCardEnterZone || scr.onPlaced || scr.onSummon)) s += 100;
            const destCreatures = engine.cardInstances.filter(c =>
              c.owner === pi && c.zone === 'support' && c.heroIdx === opt.destHeroIdx).length;
            s += (3 - Math.min(3, destCreatures)) * 10;
            if (s > bestScore) { bestScore = s; best = opt; }
          }
        } catch { /* Fallback bleibt options[0] */ }
      }
    } else {
      best = await mctsPick(engine, options, async (eng, opt) => {
        const inst = eng.cardInstances.find(c => c.id === opt.instId);
        if (!inst) return false;
        const ok = await moveSlipperyCreature(
          eng, pi, inst, opt.destHeroIdx, opt.destSlot, moveOpts,
        );
        return ok !== false;
      });
      if (!best) best = options[0];
    }

    const inst = engine.cardInstances.find(c => c.id === best.instId);
    if (!inst) return;
    const ok = await moveSlipperyCreature(
      engine, pi, inst, best.destHeroIdx, best.destSlot, moveOpts,
    );
    if (!ok) { if (!opts.onNegiert) return; opts.onNegiert(inst); continue; }   // Verschieben negiert (Elusive Hind): der Aufrufer nimmt die Creature aus `collect`
    if (onLiveMove) onLiveMove(inst);
  }
}

/**
 * Filter applied to every candidate Slippery Creature before it shows
 * up in the Start Phase picker. Mirrors the gate that the per-Creature
 * payoff hooks themselves apply (faceDown / negated / frozen / stunned
 * / nulled all skip), plus the per-turn "already auto-slid" mark so the
 * picker doesn't list a Creature that Pengu's rider (or another move
 * source) already shoved this turn.
 */
function _slipperyEligibleNow(engine, inst) {
  if (!inst || inst.zone !== 'support') return false;
  if (inst.faceDown) return false;
  if (engine.isCreatureEffectSuppressed(inst, { honorNegStatusImmune: false })) return false;
  if (inst._slipperyMovedTurn === engine.gs.turn) return false;
  return true;
}

/**
 * Collect this turn's still-movable Slippery Creatures on `pi`'s side.
 * Re-evaluated each iteration of the sub-mode so newly-summoned
 * Slipperies AND newly-marked ones (Pengu/Snowman/etc. chains) refresh
 * the picker in real time.
 */
function _collectMovableSlipperies(engine, pi) {
  const out = [];
  for (const inst of engine.cardInstances) {
    if ((inst.controller ?? inst.owner) !== pi) continue;
    if (!anyName(inst, (n) => isSlipperyCard(n, engine))) continue;
    if (!_slipperyEligibleNow(engine, inst)) continue;
    const dests = destinationsFor(engine, pi, inst);
    if (dests.length === 0) continue;
    out.push({ inst, dests });
  }
  return out;
}

/**
 * Interactive Start Phase sub-mode driving every Slippery Creature's
 * auto-slide. Funnels through `engine.promptGeneric` with a custom
 * `slipperyMove` type so the client can render highlights + a
 * highlights (kein „Fertig“-Knopf: die Bewegung ist Pflicht).
 *
 * Player path:
 *   1. Highlight every eligible Slippery + show the picker panel.
 *   2. Click a Slippery → client locally selects it and highlights
 *      that Creature's destination zones.
 *   3. Click a destination zone (even when only 1 is legal — explicit
 *      confirm step per the spec) → response = { instId, destHeroIdx,
 *      destSlot }.
 *   4. Server moves the Creature, fires its on-move payoff (which may
 *      open its own nested prompts — Pengu's rider, Snowman freeze
 *      confirm, Whoolmoth damage target, Narw destroy + tutor, etc.),
 *      then re-collects and re-prompts.
 *   5. Loop until no eligible Slippery has any legal destination
 *      left. Spielgestalter 22.12.2026: die Bewegung ist PFLICHT, solange
 *      sie möglich ist; nur die Reihenfolge (und das Ziel) ist frei —
 *      wer eine Creature stehen lassen will, muss ihr vorher den Platz
 *      zustellen.
 *
 * CPU path: skip the prompt entirely and auto-pick the first
 * destination for each eligible Slippery in iteration order. The
 * positional value is small and stable; cheap heuristic is good
 * enough (MCTS can be wired later via cpuResponse if needed).
 *
 * Iteration cap is a defensive guard against pathological re-spawn
 * loops; in practice the picker terminates inside a handful of steps.
 */
async function _runSlipperySubMode(engine, pi) {
  // Snapshot the inst.ids of `pi`'s Slippery Creatures on the board at
  // sub-mode entry. ONLY these Slipperies are eligible to slip this
  // turn. Anything that comes into play DURING the sub-mode — e.g. a
  // new Slippery summoned via Polar's bonus Summoning-Magic Spell, or
  // a Slippery returned from discard by some future card — is excluded
  // and waits until next turn's Start Phase to auto-slide. This is the
  // explicit user rule: "Slippery Creatures newly brought out during
  // the Start Phase do NOT get to slip immediately during that Start
  // Phase."
  const initialIds = new Set();
  for (const inst of engine.cardInstances) {
    if ((inst.controller ?? inst.owner) !== pi) continue;
    if (inst.zone !== 'support') continue;
    if (!anyName(inst, (n) => isSlipperyCard(n, engine))) continue;
    initialIds.add(inst.id);
  }
  const collect = () =>
    _collectMovableSlipperies(engine, pi).filter(e => initialIds.has(e.inst.id));

  if (engine.isCpuPlayer(pi)) {
    const offen = () => engine.cardInstances.filter(c => initialIds.has(c.id) && _slipperyEligibleNow(engine, c)).map(c => c.id);
    await _runMctsSlipperyLoop(engine, pi, collect, { phase: 'start', offen, onNegiert: (inst) => { inst._slipperyMovedTurn = engine.gs.turn; } });
    return;
  }
  for (let iter = 0; iter < 64; iter++) {
    // Defensive — if a nested move's on-enter effect (Pengu's rider
    // moving Whoolmoth, Whoolmoth's same-column damage picker, etc.)
    // is still mid-prompt, don't open the next Slippery Movement
    // picker on top of it. Mirrors the End-Phase guard in
    // `runPhase(PHASES.END)`. Normal flow clears immediately.
    if (typeof engine._waitForPromptsToClear === 'function') {
      await engine._waitForPromptsToClear();
    }
    const list = collect();
    if (list.length === 0) return;
    const result = await engine.promptGeneric(pi, {
      type: 'slipperyMove',
      title: 'Slippery Movement',
      description: 'Move each of your Slippery Creatures, in any order!',
      pflicht: true,
      creatures: list.map(e => ({
        instId: e.inst.id,
        name: e.inst.name,
        heroIdx: e.inst.heroIdx,
        zoneSlot: e.inst.zoneSlot,
        dests: e.dests.map(d => ({ heroIdx: d.heroIdx, slotIdx: d.slotIdx })),
      })),
      cancellable: false,
    });
    // Pflicht: ohne (gültige) Antwort — Abbruch der Verbindung, alte Client-Fassung mit „Fertig" — zieht die erste mögliche Kreatur auf ihren ersten Platz.
    let entry = list.find(e => e.inst.id === result?.instId);
    let ziel = entry?.dests.find(d => d.heroIdx === result.destHeroIdx && d.slotIdx === result.destSlot);
    if (!ziel) { entry = list[0]; ziel = entry.dests[0]; }
    if (!(await moveSlipperyCreature(engine, pi, entry.inst, ziel.heroIdx, ziel.slotIdx))) entry.inst._slipperyMovedTurn = engine.gs.turn;   // abgewehrt/verhindert: nicht noch einmal fragen
  }
}

/**
 * Coordinator `onTurnStart` hook attached to every Slippery Creature.
 * Engine fires `onTurnStart` once per active support-zone hook source,
 * so with N Slipperies on a side this would naively open N prompts.
 * Instead, the first invocation per (player, turn) stamps a flag and
 * runs the unified sub-mode for ALL of that player's Slipperies;
 * subsequent invocations within the same turn no-op.
 *
 * The per-Creature filter (zone / faceDown / counters) is applied
 * inside the sub-mode collector — this outer guard just decides
 * whether to RUN the sub-mode at all. Even a frozen/stunned Slippery
 * still triggers the coordinator (it just won't be eligible inside),
 * so the player gets a chance to move their OTHER unstunned Slipperies.
 */
async function onSlipperyTurnStart(ctx) {
  if (!ctx.isMyTurn) return;
  const engine = ctx._engine;
  const pi = ctx.cardOwner;
  const gs = engine.gs;
  if (!gs._slipperySubModeTurn) gs._slipperySubModeTurn = {};
  if (gs._slipperySubModeTurn[pi] === gs.turn) return;
  gs._slipperySubModeTurn[pi] = gs.turn;
  await _runSlipperySubMode(engine, pi);
}

/**
 * Gate for a Slippery Creature's `onCardEnterZone` listener. Returns
 * true when the hook is for THIS Creature instance AND came from a
 * Slippery move (not the initial summon). Each Creature's listener
 * starts with: `if (!slipperyOnMoveGate(ctx)) return;`.
 */
function slipperyOnMoveGate(ctx) {
  if (!ctx) return false;
  if (ctx._isMove !== true) return false;
  if (!ctx.enteringCard || !ctx.card) return false;
  return ctx.enteringCard.id === ctx.card.id;
}

/**
 * Card-DB-backed test: is this card a Slippery-archetype CREATURE?
 * The cardType gate is load-bearing — Slippery Skates carries the
 * same archetype tag but is an Equipment Artifact, NOT a Creature,
 * so it must never appear in the turn-start mover. Future Slippery
 * Spells / Attacks / Artifacts are similarly excluded by this gate.
 */
function isSlipperyCard(cardName, engine) {
  if (!cardName) return false;
  const cd = engine._getCardDB()[cardName];
  if (!cd || cd.archetype !== ARCHETYPE) return false;
  return cd.cardType === 'Creature';
}

module.exports = {
  ARCHETYPE,
  adjacentHeroIndices,
  destinationsFor,
  teilbarZiel,
  moveSlipperyCreature,
  onSlipperyTurnStart,
  slipperyOnMoveGate,
  isSlipperyCard,
  _runMctsSlipperyLoop,
};
