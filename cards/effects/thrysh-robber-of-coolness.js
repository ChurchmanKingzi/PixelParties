// ═══════════════════════════════════════════
//  CREATURE: "Thrysh, Robber of Coolness"
//  Lvl 2 base, 100 HP. Level (in hand and on the
//  board) is reduced by the size of your Coolness
//  Stack.
//
//  Once per turn (per Thrysh): search your deck OR
//  Coolness Stack for an Equip Artifact that can be
//  played from the top of your Coolness Stack, and
//  equip it.
//   • Deck pick: equip lands directly on a chosen
//     Hero/Zone — no Stack visit.
//   • Stack pick (anywhere in the Stack): splice it
//     to the top, then trigger its normal Stack
//     resolver.
// ═══════════════════════════════════════════

const { loadCardEffect } = require('./_loader');
const { ausruestPlaetze, artefaktGesperrt, waehleUndRuesteAus } = require('./_coolness-shared');

const CARD_NAME = 'Thrysh, Robber of Coolness';
const EINMAL = require('./_coolness-shared').einmalProZug('thryshRobbedThisTurn');

/**
 * Collect deck + Stack Equip Artifacts that declare
 * `playableFromCoolnessStack`. Per the user's design intent the
 * "search for an Artifact" is narrowed to Equip-Artifacts only — the
 * only Artifacts in the set that satisfy this filter today are
 * Modnir/Swellpnir.
 */
function _collectCandidates(engine, pi) {
  const ps = engine.gs.players[pi];
  if (!ps || artefaktGesperrt(engine, pi)) return [];
  const cardDB = engine._getCardDB();
  const out = [];
  const isPlayable = (name) => {
    const cd = cardDB[name];
    if (cd?.cardType !== 'Artifact') return false;
    const script = loadCardEffect(name);
    return script?.isEquip === true && script?.playableFromCoolnessStack === true && ausruestPlaetze(engine, pi, name).length > 0;   // Darion: der Equip-Stapel zählt als Platz
  };
  // Per-source dedup so the player gets one entry per distinct name
  // per source. A name in BOTH deck AND Stack must surface both
  // entries — they play differently (deck = direct equip, Stack =
  // pop the Stack first), so the player picks intentionally.
  const deckSeen = new Set();
  if (engine.pileOutAllowed(pi, 'deck', {})) for (const name of [...(ps.mainDeck || [])].sort((a, b) => a.localeCompare(b))) {   // nie in Deckreihenfolge zeigen (nach einem Abbruch wird nicht gemischt)
    if (!deckSeen.has(name) && isPlayable(name)) { deckSeen.add(name); out.push({ name, source: 'deck' }); }
  }
  const stackSeen = new Set();
  // Anywhere in the Stack — not just the top. Lower picks get
  // spliced to the top before resolving (see Stack path below).
  for (const name of (ps.coolnessStack || [])) {
    if (!stackSeen.has(name) && isPlayable(name)) { stackSeen.add(name); out.push({ name, source: 'stack' }); }
  }
  return out;
}

module.exports = {
  activeIn: ['support', 'hand'],
  // Creatures with active effects use the `creatureEffect` API, NOT
  // the Ability `actionCost` flag — without this the engine never
  // surfaces an activate button on the board.
  creatureEffect: true,
  requiresTarget: true,

  /**
   * Engine reads `reduceCardLevel` to recompute the effective level
   * for gate-checks (hand level filter and board summon checks).
   */
  reduceCardLevel(cardData, engine, ownerIdx, inst) {
    if (cardData?.name !== CARD_NAME) return 0;
    if (!require('./_hooks').selbstsenkungZaehlt(engine, inst, CARD_NAME, ownerIdx)) return 0;   // v1293: mehrere Kopien senken einander nicht doppelt (wie Phatnir)
    return engine.getCoolnessStackSize(ownerIdx);
  },
  /** Dieselbe Senkung für `kreaturLevelJetzt` (Kreatur auf dem Brett). */
  brettStufenSenkung: (engine, pi) => engine.getCoolnessStackSize(pi),

  creatureEffectHoptKeys: EINMAL.schluessel,   // Field Standard löst diese Sperre mit

  canActivateCreatureEffect(ctx) {
    if (EINMAL.benutzt(ctx)) return false;   // W12 (Q5): geliehene Verwendung ignoriert den Stempel
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    // No equip-able destination → can't equip anywhere → block
    // activation entirely. Per the user's spec: dead/Frozen-only
    // Heroes or no-free-zones means Thrysh can't fire.
    return _collectCandidates(engine, pi).length > 0;
  },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    if (EINMAL.benutzt(ctx)) return false;

    const candidates = _collectCandidates(engine, pi);
    if (candidates.length === 0) return false;

    // ── Stage 1: pick which Equip to rob ──
    const choice = await engine.promptGeneric(pi, {
      type: 'cardGallery', cards: candidates,
      title: CARD_NAME,
      description: 'Choose an Equip Artifact to play from your Deck or Coolness Stack.',
      confirmLabel: '🎒 Rob!',
      confirmClass: 'btn-info',
      cancellable: true,
    });
    if (!choice?.cardName) return false;
    // Match BOTH name AND source — the same card can appear in deck
    // AND on the Stack, and the gallery passes back which one the
    // player clicked. Without the source check, `find` always
    // returned the first candidate (deck) regardless of which copy
    // was selected, so a Stack pick wrongly equipped from the deck.
    const picked = candidates.find(c => c.name === choice.cardName && c.source === choice.source)
                || candidates.find(c => c.name === choice.cardName);
    if (!picked) return false;

    // ── Stage 2: Platz wählen und spielen (Deck und Stack gleich, die Karte darf überall im Stack liegen). Abbruch verbraucht nichts. ──
    const gespielt = await waehleUndRuesteAus(engine, pi, picked.name, {
      source: CARD_NAME, ausDeck: picked.source === 'deck',
      vorher: () => {
        EINMAL.stempeln(ctx);   // W13 (Al, Rueckfrage 9): geliehen = Stempel bleibt
      },
    });
    return !!gespielt;
  },
};
