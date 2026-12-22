// ═══════════════════════════════════════════
//  CARD EFFECT: "Analyzer from the Cosmic Depths"
//  Creature (Summoning Magic Lv1, Normal, 50 HP)
//  Cosmic Depths archetype.
//
//  PASSIVE: Whenever your opponent draws or adds
//  cards to their hand via an effect, place 1
//  Change Counter onto this Creature. The
//  resource-phase auto-draw is excluded — see
//  the `_isResourceDraw` flag plumbing in
//  _engine.js.
//
//  ACTIVE 1 (once/turn): Move any number of
//  Change Counters from this Creature to ANOTHER
//  card on the board. Either side; heroes or
//  creatures.
//
//  ACTIVE 2 (once/turn): Remove up to 6 Change
//  Counters from this Creature to place 1 Invader
//  Token into EITHER player's free Support Zone
//  for every 2 counters removed (so 2/4/6 counters
//  → 1/2/3 Tokens). Dead Heroes' Support Zones
//  count too — Tokens are "placed," and "place"
//  targets any Hero's Support Zone per the
//  universal rule.
//
//  Both actives have INDEPENDENT once-per-turn
//  slots — the engine's per-instance creature-
//  effect HOPT is bypassed via
//  `_skipCreatureEffectHopt`, and we track each
//  ability's HOPT under its own gs.hoptUsed key.
// ═══════════════════════════════════════════

const { kreaturZonenZahl } = require('./_hooks');
const {
  addChangeCounters, removeChangeCounters, moveChangeCounters,
  getChangeCounters, allBoardTargets, targetToPromptEntry, geteilteSlotsBeiderSeiten,
} = require('./_cosmic-shared');

const CARD_NAME = 'Analyzer from the Cosmic Depths';
const INVADER_TOKEN = 'Invader Token';
const HOPT_MOVE  = 'analyzer-move';
const HOPT_SPAWN = 'analyzer-spawn';

/**
 * Meldet die eigenen Einmal-pro-Zug-Sperren dieser Karte, damit
 * Wiederholungs-Effekte (Field Standard) sie mitlösen können.
 *
 * Beide Schlüssel sind INSTANZGENAU (`<key>:<instId>`) — das Lösen wirkt
 * also nur auf genau diese Karte. Genau darin liegt der Unterschied zu
 * harten, SPIELERWEITEN Sperren wie der von Greatmaw Shark: die dürfen
 * nicht gelöst werden, weil das alle Kopien freischalten würde.
 *
 * Als Ruling (1.8.): der Analyzer darf beide Teil-Effekte zurückbekommen.
 */
function creatureEffectHoptKeys(engine, inst) {
  const id = inst?.id;
  return id == null ? [] : [`${HOPT_MOVE}:${id}`, `${HOPT_SPAWN}:${id}`];
}

function hoptUsed(gs, key, instId) {
  return gs.hoptUsed?.[`${key}:${instId}`] === gs.turn;
}
function stampHopt(gs, key, instId) {
  if (!gs.hoptUsed) gs.hoptUsed = {};
  gs.hoptUsed[`${key}:${instId}`] = gs.turn;
}

/**
 * All free Support Zones on either player's heroes — dead Heroes
 * included (Tokens are "placed," and "place" targets any Hero's
 * Support Zone per the universal rule, including KO'd Heroes). Only
 * an entirely-empty Hero slot (no Hero card placed at all) is
 * skipped. Mirrors `allFreeSupportSlotsBothSides` in invader-from-
 * the-cosmic-depths.js.
 */
function allFreeSupportSlotsBothSides(engine) {
  const out = [];
  for (let pi = 0; pi < engine.playerCount(); pi++) {
    const ps = engine.gs.players[pi];
    if (!ps) continue;
    for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
      const h = ps.heroes[hi];
      if (!h?.name) continue;
      const zones = ps.supportZones?.[hi] || [[], [], []];
      for (let zi = 0; zi < kreaturZonenZahl(zones); zi++) {
        if ((zones[zi] || []).length === 0) {
          out.push({ owner: pi, heroIdx: hi, slotIdx: zi, heroName: h.name });
        }
      }
    }
  }
  // W64a (Al, 23.10.2026): bei aktiver Alice-Teilung stoesst ein Invader Token zur Zone eines Invader Tokens dazu — geteilte Zonen VORN.
  return [...geteilteSlotsBeiderSeiten(engine, INVADER_TOKEN), ...out];
}

/** Welche der beiden Optionen sind gerade benutzbar (je Option eigenes Einmal-Limit, Counter, Ziele/freie Zonen)? */
function verfuegbareModi(ctx) {
  const inst = ctx.card;
  const engine = ctx._engine;
  const gs = engine.gs;
  const have = getChangeCounters(inst);
  const moveAvail = (ctx._borrowedUse || !hoptUsed(gs, HOPT_MOVE, inst.id)) && have > 0
    && allBoardTargets(engine).some(t => !(t.kind === 'creature' && t.ref?.id === inst.id));
  // Infighting (`ctx._infighting`): nur das Verschieben der Counter wählt eine Creature als Ziel — „Invader Tokens" (freie Zonen) fällt weg
  const spawnAvail = !ctx._infighting && (ctx._borrowedUse || !hoptUsed(gs, HOPT_SPAWN, inst.id))
    && have >= 2 && allFreeSupportSlotsBothSides(engine).length > 0;
  return { moveAvail, spawnAvail };
}

/**
 * ★ Spielgestalter-Entscheidung 16.11.2026 — der Modus wird VOR dem Kettenfenster gewählt (Skript-Vertrag `waehleModus`, gerufen von `doActivateCreatureEffect`): jeder Modus hat sein
 * EIGENES Einmal-Limit, eine Negation der Aktivierung (Kette oder Zielfenster) muss also wissen, WELCHER Modus verbraucht wird (`stempelNegierteAktivierung` unten). Liefert die Modus-Kennung
 * ('move' | 'spawn') oder `null` (Abbruch durch den Spieler / nichts verfügbar). Ohne Vorwahl (geliehene Verwendung: Grimoire, Kohta) wählt `onCreatureEffect` wie bisher selbst.
 */
async function waehleModus(ctx) {
  const engine = ctx._engine;
  const inst = ctx.card;
  const pi = inst.controller ?? inst.owner;
  const { moveAvail, spawnAvail } = verfuegbareModi(ctx);
  if (!moveAvail && !spawnAvail) return null;
  // If exactly one is available, skip the picker and go straight to it.
  if (moveAvail && !spawnAvail) return 'move';
  if (spawnAvail && !moveAvail) return 'spawn';
  const opts = [];
  opts.push({ id: 'move',  label: 'Move Change Counters to another card' });
  opts.push({ id: 'spawn', label: 'Spend Counters → Invader Tokens (either side)' });
  const pick = await engine.promptGeneric(pi, {
    type: 'optionPicker',
    title: CARD_NAME,
    description: 'Choose which once-per-turn ability to activate.',
    options: opts,
    cancellable: true,
    // Sub-ability picker — Move vs Spawn are distinct effects.
    // The count pickers below are parameters, NOT distinct
    // effects, so they intentionally lack this flag.
    gerrymanderEligible: true,
  });
  if (!pick || pick.cancelled) return null;
  return pick.optionId;
}

// ── ACTIVE 1: Move counters ────────────────────────────────────────
async function runMove(engine, inst, ctx) {
  const gs = engine.gs;
  const pi = inst.controller ?? inst.owner;
  const have = getChangeCounters(inst);
  if (have <= 0) return false;

  // How many to move?
  const countOptions = [];
  for (let n = 1; n <= have; n++) {
    countOptions.push({ id: String(n), label: `${n} counter${n === 1 ? '' : 's'}` });
  }
  // Infighting: der Infighting-Spieler waehlt das Ziel (Weiche in `promptEffectTarget`) UND bestimmt, wie viele Counter verschoben werden
  const zaehlerWahl = ctx._infighting ? ctx._infighting.waehler : pi;
  const countPick = await engine.promptGeneric(zaehlerWahl, {
    type: 'optionPicker',
    title: CARD_NAME,
    description: `Move how many Change Counters from ${CARD_NAME}? (You have ${have}.)`,
    options: countOptions,
    cancellable: true,
  });
  if (!countPick || countPick.cancelled) return false;
  const n = parseInt(countPick.optionId, 10);
  if (!Number.isInteger(n) || n < 1 || n > have) return false;

  // Pick destination — any board card except this Analyzer.
  const allTargets = allBoardTargets(engine).filter(t => !(t.kind === 'creature' && t.ref?.id === inst.id));
  if (allTargets.length === 0) return false;
  const targetEntries = allTargets.map(targetToPromptEntry);

  const picked = await engine.promptEffectTarget(pi, targetEntries, {
    maxTotal: 1,   // Einfachauswahl: ein Klick TAUSCHT das Ziel
    title: CARD_NAME,
    description: `Move ${n} Change Counter${n === 1 ? '' : 's'} onto which card?`,
    confirmLabel: '🌌 Move!',
    confirmClass: 'btn-info',
    cancellable: true,
    exclusiveTypes: false,
    maxPerType: { hero: 1, equip: 1 },
  });
  if (!picked || picked.length === 0) return false;
  const tgt = allTargets.find(t => targetToPromptEntry(t).id === picked[0]);
  if (!tgt) return false;
  // Darion: alle Equips eines Stapels teilen die Ziel-ID — `allTargets.find` trifft immer die erste Karte. Die Rueckfrage der Engine
  // („welches Equip?") schreibt die Wahl auf den Eintrag der Zielliste (`targetEntries`); von dort kommt die gewaehlte Karte.
  const eintrag = targetEntries.find(e => e.id === picked[0]);
  const ziel = (eintrag && eintrag.type === 'equip' && eintrag.cardInstance) ? eintrag.cardInstance : tgt.ref;

  moveChangeCounters(engine, inst, ziel, n);
  if (!ctx._borrowedUse) stampHopt(gs, HOPT_MOVE, inst.id);   // W13 (Al, Rueckfrage 9): geliehene Verwendung verbraucht den Stempel NICHT
  ctx._skipCreatureEffectHopt = true; // engine HOPT bypassed; script-level wins
  return true;
}

// ── ACTIVE 2: Remove ≤6 counters → place Invader Tokens ──────────────
async function runSpawn(engine, inst, ctx) {
  const gs = engine.gs;
  const pi = inst.controller ?? inst.owner;
  const have = getChangeCounters(inst);
  if (have < 2) return false; // Need at least 2 counters for 1 Token

  // Build option list — only counts that produce a valid Token output.
  // Capped by both 6-counter ceiling AND by current free slots on
  // either side (per "either player's free Support Zone").
  const freeSlots = allFreeSupportSlotsBothSides(engine);
  if (freeSlots.length === 0) return false;

  const maxByCounters = Math.min(have, 6);
  const maxByTokens = freeSlots.some(sl => sl.shared) ? Math.floor(maxByCounters / 2) : Math.min(Math.floor(maxByCounters / 2), freeSlots.length);
  if (maxByTokens < 1) return false;

  const opts = [];
  for (let tokens = 1; tokens <= maxByTokens; tokens++) {
    const cost = tokens * 2;
    opts.push({
      id: String(tokens),
      label: `Spawn ${tokens} Invader Token${tokens === 1 ? '' : 's'} (cost ${cost})`,
    });
  }
  const pick = await engine.promptGeneric(pi, {
    type: 'optionPicker',
    title: CARD_NAME,
    description: `Remove 2 Counters per Invader Token (max 6 / 3 Tokens). Free Support Zones: ${freeSlots.length}.`,
    options: opts,
    cancellable: true,
  });
  if (!pick || pick.cancelled) return false;
  const tokens = parseInt(pick.optionId, 10);
  if (!Number.isInteger(tokens) || tokens < 1 || tokens > maxByTokens) return false;

  // Pay the cost.
  const cost = tokens * 2;
  removeChangeCounters(engine, inst, cost);

  // Place Tokens — pick which slot per token, drawn from the
  // combined both-sides slot pool. `allowEitherSide: true` makes the
  // client highlight free zones on BOTH boards, matching Invader's
  // on-summon token placer.
  const promptCtx = engine._createContext(inst, {});
  for (let i = 0; i < tokens; i++) {
    const slots = allFreeSupportSlotsBothSides(engine);
    if (slots.length === 0) break;

    let chosen;
    if (slots.length === 1) {
      chosen = slots[0];
    } else {
      const zones = slots.map(s => ({
        owner: s.owner, heroIdx: s.heroIdx, slotIdx: s.slotIdx,
        label: `${s.owner === pi ? '(You) ' : '(Opp) '}${s.heroName} — Slot ${s.slotIdx + 1}${s.shared ? ` (×${s.stackDepth})` : ''}`,
        ...(s.shared ? { shared: true, stackDepth: s.stackDepth } : {}),
      }));
      const zp = await promptCtx.promptZonePick(zones, {
        title: CARD_NAME,
        description: `Place Invader Token #${i + 1} into which Support Zone?`,
        cancellable: false,
        allowEitherSide: true,
      });
      if (!zp) break;
      chosen = { owner: zp.owner ?? pi, heroIdx: zp.heroIdx, slotIdx: zp.slotIdx };
    }

    // Silent place — Invader Token has its own onTurnEnd; no place-side
    // hooks needed. The Token sits in `chosen.owner`'s zone.
    const placeRes = engine.summonCreature(INVADER_TOKEN, chosen.owner, chosen.heroIdx, chosen.slotIdx, {
      source: CARD_NAME,
    });
    if (!placeRes) continue;
    engine._broadcastEvent('play_zone_animation', {
      type: 'cosmic_token_drop',
      owner: chosen.owner, heroIdx: chosen.heroIdx, zoneSlot: chosen.slotIdx,
    });
    await engine._delay(220);
    // ★ W16b (A02-deepsea-11): ein gelegter Token betritt die Support Zone — Eintritts-Fenster wie bei jeder Platzierung (Ruling 3.10./Welle 9 Q10:
    // „place" zählt für Trigger und Reaktionen; Aquatic Arrows, Cybug RHINOCEROS …). Pollution-/Mummy-Token feuern denselben Hook.
    await engine.runHooks('onCardEnterZone', {
      enteringCard: placeRes.inst, toZone: 'support', toHeroIdx: chosen.heroIdx,
      _bypassDeadHeroFilter: true, _isPlacement: true,
    });
  }

  engine.log('analyzer_spawn', {
    player: gs.players[pi]?.username, tokens, cost,
  });
  if (!ctx._borrowedUse) stampHopt(gs, HOPT_SPAWN, inst.id);   // W13 (Al, Rueckfrage 9)
  ctx._skipCreatureEffectHopt = true;
  return true;
}

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'cosmic_token_drop' }, impactMs: 260,
  },

  creatureEffectHoptKeys,
  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  activeIn: ['support'],
  creatureEffect: true,

  // Gerrymander redirect (sub-ability picker only) — flip `spawn` to
  // `move`. Spawn lets the activator drop Invader Tokens on EITHER
  // side; the activator will naturally pick our side, so forcing move
  // keeps the counters strictly defensive (the activator has to pin
  // them to a single non-Analyzer card instead of weaponising them).
  cpuGerrymanderResponse(/* engine, gerryOwnerPi, promptData */) {
    return { optionId: 'move' };
  },

  // CPU eval declaration — Analyzer accumulates Change Counters and
  // can spend them (move them onto allies, or remove pairs to spawn
  // Invader Tokens on opp's side). Counts as a counter-consumer so
  // the eval values its side's counters at the higher rate.
  cpuMeta: {
    counterConsumer: true,
  },

  // Engine HOPT is bypassed inside each ability's resolve via
  // _skipCreatureEffectHopt. We expose creatureEffect=true so the engine
  // surfaces the activate-button, but the actual gating below.
  // ★ W12 (Al, Q5): eine GELIEHENE/WIEDERHOLTE Verwendung (Spirit of the Forbidden Grimoire, Kohta: `ctx._borrowedUse`) ignoriert das
  // eigene Einmal-Limit je Option — auch mit beiden Optionen schon benutzt darf sie noch einmal laufen (Counter-/Platz-Voraussetzungen bleiben).
  canActivateCreatureEffect(ctx) {
    const { moveAvail, spawnAvail } = verfuegbareModi(ctx);
    return moveAvail || spawnAvail;
  },

  waehleModus,

  /**
   * ★ Spielgestalter-Entscheidung 16.11.2026: wird die Aktivierung NEGIERT (Kette oder nach der Zielwahl), ist der gewählte Modus verbraucht — dieselbe Buchung wie im Erfolgsweg
   * (`stampHopt`). Die Engine-Sperre bleibt hier immer offen (`_skipCreatureEffectHopt`): die Modi sperren sich selbst. Rückgabe `false` = keine Engine-Rundensperre.
   */
  stempelNegierteAktivierung(engine, inst, { modus } = {}) {
    if (modus === 'move') stampHopt(engine.gs, HOPT_MOVE, inst.id);
    else if (modus === 'spawn') stampHopt(engine.gs, HOPT_SPAWN, inst.id);
    return false;
  },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const inst = ctx.card;
    const { moveAvail, spawnAvail } = verfuegbareModi(ctx);

    if (!moveAvail && !spawnAvail) return false;

    // Modus: vorgewählt (`ctx.modus`, regulärer Weg über `waehleModus`) oder — geliehene Verwendung — hier gewählt.
    const pickedAbility = ctx.modus || await waehleModus(ctx);
    if (!pickedAbility) return false;
    if ((pickedAbility === 'move' && !moveAvail) || (pickedAbility === 'spawn' && !spawnAvail)) return false;   // zwischen Vorwahl und Auflösung nicht mehr benutzbar

    if (pickedAbility === 'move')  return await runMove(engine, inst, ctx);
    if (pickedAbility === 'spawn') return await runSpawn(engine, inst, ctx);
    return false;
  },

  // ── PASSIVE TRIGGER ─────────────────────────────────────────────
  //
  // 1 Change Counter per draw / hand-add EFFECT — NOT per card. Listening
  // to `beforeDrawBatch` fires once per `actionDrawCards` /
  // `actionDrawFromPotionDeck` invocation regardless of how many cards
  // come out, so Elixir of Quickness (3 draws) yields 1 counter, matching
  // the user-facing rule. Resource-phase auto-draws don't fire this hook
  // (the engine gates the runHooks call on phase), so no extra filter is
  // needed. `onCardAddedToHand` / `onCardAddedFromDiscardToHand` fire
  // once per card-add call — almost every search / recovery effect adds
  // exactly one card per call (Magnetic Potion, Hell Fox, Bamboo Staff,
  // etc.), so per-call ≈ per-effect for those paths.
  hooks: {
    beforeDrawBatch: (ctx) => {
      if (ctx.playerIdx === ctx.cardOwner) return;
      if ((ctx.amount || 0) <= 0) return;
      addChangeCounters(ctx._engine, ctx.card, 1);
    },
    onCardAddedToHand: (ctx) => {
      if (ctx.playerIdx === ctx.cardOwner) return;
      addChangeCounters(ctx._engine, ctx.card, 1);
    },
    onCardAddedFromDiscardToHand: (ctx) => {
      if (ctx.playerIdx === ctx.cardOwner) return;
      addChangeCounters(ctx._engine, ctx.card, 1);
    },
    // ★ Welle 9 (Al, 15.10.2026, A02-deepsea-21): „Ja, das soll zählen" — auch die Rückgabe vom Brett auf die Hand des Gegners per Effekt
    // (Deepsea-Bounce, Shapeshift, Castle, Encounter, Monstrosity …) ist „adds cards to their hand". Ein Counter je Rückgabe-Ereignis
    // (`onCardsReturnedToHand`), nicht je Karte. Tokens verschwinden beim Verlassen und landen nie auf der Hand → zählen nicht.
    // Gezählt wird, wenn die Hand des GEGNERS (`ownerIdx`) Karten erhält; die eigene Rückgabe zählt nicht.
    onCardsReturnedToHand: (ctx) => {
      if (ctx.ownerIdx === ctx.cardOwner) return;
      if (ctx.zugangGemeldet) return;   // dieselbe Karte kam schon über `onCardAddedToHand` (Capture Net …)
      const insts = ctx.returnedInsts || [];
      if ((ctx.returnedCards || []).length === 0) return;
      if (insts.length > 0 && insts.every(i => ctx._engine.isTokenCard(i))) return;
      addChangeCounters(ctx._engine, ctx.card, 1);
    },
  },
};
