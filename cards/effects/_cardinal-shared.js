// ═══════════════════════════════════════════
//  Shared Cardinal Beast helpers
// ═══════════════════════════════════════════

const { namenIn } = require('./_alias-name');   // Shroomasaur: Zusatzname zählt

const CARDINAL_NAMES = [
  'Cardinal Beast Baihu',
  'Cardinal Beast Qinglong',
  'Cardinal Beast Xuanwu',
  'Cardinal Beast Zhuque',
];

// O(1) lookup companion to CARDINAL_NAMES. Used by hot-path guards
// (damage pipeline, deepsea targeting, CPU evaluators) — the array
// is kept too for callers that iterate (Cardinal-win check).
const CARDINAL_NAMES_SET = new Set(CARDINAL_NAMES);

/**
 * Name-based fallback for the engine's absolute-immunity shield on
 * Cardinal Beasts. Each Beast's `onPlay` also stamps
 * `inst.counters._cardinalImmune` via `_setCardinalImmune`, but the
 * name check catches summon paths that skip onPlay (tutor re-clones,
 * ascension swaps, etc.) so the "immune to everything" guarantee
 * holds however the Beast got onto the board.
 */
function isCardinalBeastByName(name) {
  return !!name && CARDINAL_NAMES_SET.has(name);
}

/**
 * Spielgestalter-Entscheidung 16.11.2026 (Omikron): „unaffected by all cards and effects" ist ein EFFEKT der Karte — solange die Kreatur NEGIERT ist
 * (Omikrons Illusion eines Cardinal Beast: „its effects are negated until the start of your next turn"), gilt die Immunität nicht (Schaden, Zerstören,
 * Bewegen, Status, Opfer …). Beim Namens-Rückfall fragt man deshalb hier statt `isCardinalBeastByName`:
 *   • Echte, normal beschworene Cardinal Beasts tragen den Zähler `_cardinalImmune` (onPlay) und sind gegen JEDE Negation immun (`actionNegateCreature`,
 *     Aura-Negation) — sie sind nie negiert, ihre Immunität gilt immer (unverändert).
 *   • Ohne Zähler (Omikrons Illusion: kein onPlay; Puzzle-Aufbau) gilt der Name nur, solange die Kreatur nicht negiert ist; nach Ablauf der Negation
 *     ist die Illusion wieder immun wie ein echtes Cardinal Beast.
 */
function cardinalNameImmun(engine, inst) {
  if (!inst || !isCardinalBeastByName(inst.name)) return false;
  if (inst.counters?._cardinalImmune) return true;
  return !engine.isCreatureEffectSuppressed(inst, { honorNegStatusImmune: false });
}

/**
 * Spielgestalter-Entscheidung 27.12.2026: Slippery Skates und Slippery Ice dürfen Cardinal Beasts trotz „unaffected by all cards and effects" verschieben — nur so
 * verteilt eine Beato ihre vier Beasts auf mehrere Heroes (sie hat drei Support Zones). Gilt nur für das EIGENE Beast; jede andere Immunität bleibt, auch gegen
 * andere Versetzer (Guard Change, Slippery Pengu …).
 */
const RUTSCHEN = new Set(['Slippery Skates', 'Slippery Ice']);
function beastDarfRutschen(engine, inst, quelle, quellBesitzer) {
  return RUTSCHEN.has(quelle) && isCardinalBeastByName(inst?.name) && quellBesitzer != null && quellBesitzer === (inst.controller ?? inst.owner);
}

/**
 * Set immune flag on the Cardinal Beast creature instance.
 */
function _setCardinalImmune(ctx) {
  const inst = ctx.card;
  if (inst && CARDINAL_NAMES.includes(inst.name)) {
    inst.counters._cardinalImmune = true;   // engine-direkt-ok: Selbstwirkung — „unaffected by all cards and effects" der eigenen Kreatur
  }
}

/** Vier Creatures mit vier verschiedenen Cardinal-Namen? `liste` = die Namen je Creature; jede Creature steht für einen. */
function vierVerschiedene(liste, offen = CARDINAL_NAMES) {
  if (offen.length === 0) return true;
  return liste.some((namen, i) => namen.includes(offen[0]) && vierVerschiedene(liste.filter((_, j) => j !== i), offen.slice(1)));
}

/** Hooks jedes Cardinal Beast, die den Sieg prüfen: Eintritt eines weiteren und ein neuer Zusatzname (Shroomasaur). */
const cardinalSiegHooks = {
  onCardEnterZone: async (ctx) => {
    if (ctx.enteringCard?.name?.startsWith('Cardinal Beast')) await _checkCardinalWin(ctx);
  },
  onNameChanged: async (ctx) => {
    if (isCardinalBeastByName(ctx.name)) await _checkCardinalWin(ctx);
  },
};

/**
 * Check if a player controls all 4 Cardinal Beasts → instant win.
 * Called from onCardEnterZone — guarded to fire only once.
 */
async function _checkCardinalWin(ctx) {
  const engine = ctx._engine;
  const gs = engine.gs;
  if (gs._cardinalWinTriggered) return;

  // Kontrolle statt Seite (Styx 28.9.): „If you control 4 …" — jede
  // oben liegende Cardinal-Karte zaehlt fuer den Kontrolleur ihrer
  // Instanz, nicht fuer die Brettseite (seitenfremd beschworen/gestohlen).
  // Je Spieler die Cardinal-Namen jeder Creature: Shroomasaur trägt zu seinem Namen den eines Cardinal Beast und zählt als dieses.
  const kontrolle = [[], []];
  for (let side = 0; side < gs.players.length; side++) {
    const sps = gs.players[side];
    if (!sps) continue;
    for (let hi = 0; hi < (sps.heroes || []).length; hi++) {
      for (let zi = 0; zi < (sps.supportZones?.[hi] || []).length; zi++) {
        const slot = (sps.supportZones[hi] || [])[zi] || [];
        if (slot.length === 0) continue;
        const inst = (engine.cardInstances || []).find(c => c.zone === 'support'
          && c.name === slot[0] && c.heroIdx === hi && c.zoneSlot === zi
          && engine.physicalSide(c) === side);
        const namen = inst ? namenIn(inst, CARDINAL_NAMES) : CARDINAL_NAMES.filter(n => n === slot[0]);
        if (namen.length === 0) continue;
        if (inst?.faceDown) continue;   // verdeckt: keine Identität
        // Eine negierte Illusion (Omikron: „its effects are negated …") zaehlt nicht als Cardinal Beast fuer den Sieg.
        if (inst && engine.isCreatureEffectSuppressed(inst, { honorNegStatusImmune: false })) continue;
        const wer = inst ? (inst.controller ?? inst.owner) : side;
        kontrolle[wer]?.push(namen);
      }
    }
  }

  for (let pi = 0; pi < gs.players.length; pi++) {
    const ps = gs.players[pi];
    if (!ps) continue;
    if (vierVerschiedene(kontrolle[pi] || [])) {
      gs._cardinalWinTriggered = true;
      engine.log('cardinal_win', { player: ps.username });
      engine._broadcastEvent('cardinal_beast_win', { owner: pi });
      engine.sync();

      // Wait for celebration animation before ending game. Use engine._delay
      // so fast-mode (self-play) skips the 3.5s real-time wait.
      await engine._delay(3500);

      if (engine.onGameOver) {
        await engine.onGameOver(engine.room, pi, 'cardinal_beast');
      }
      return;
    }
  }
}

module.exports = { _setCardinalImmune, _checkCardinalWin, cardinalSiegHooks, CARDINAL_NAMES, CARDINAL_NAMES_SET, isCardinalBeastByName, cardinalNameImmun, beastDarfRutschen };
