// ═══════════════════════════════════════════
//  CARD EFFECT: "Mask of The High Priestess"
//  Artifact (Equipment) — „Talismans of Fate" (PP MBS1)
//
//  "While you have exactly 2 cards in your hand, you may once per turn send any number of Artifacts equipped to
//  Heroes you control to the discard pile to then choose an Equipment Artifact with a Cost up to twice that high
//  from your deck, reveal it and add it to your hand. You can only activate this effect of "Mask of The High
//  Priestess" once per turn."
//
//  Spielgestalter 28.12.2026: 0 ist erlaubt, wenn ein Equipment mit Kosten 0 im Deck liegt; vorab wird geprüft, welche Zahlen überhaupt
//  zu einem Fund führen. Die Maske darf sich selbst schicken. Hart einmal pro Zug (je Spieler, für alle Kopien).
// ═══════════════════════════════════════════

const T = require('./_talisman-shared');
const { getCardDB } = require('./_card-db');

const CARD_NAME = 'Mask of The High Priestess';
const HART = 'mask-of-the-high-priestess';

/** Equipment-Artifacts im Deck mit ihren Kosten (nur Namen, die die Deck-Suche herausgeben darf). */
function kandidaten(engine, pi) {
  const db = getCardDB();
  const out = new Map();
  for (const n of engine.gs.players[pi]?.mainDeck || []) {
    const c = db[n];
    if (c && c.cardType === 'Artifact' && String(c.subtype || '').toLowerCase() === 'equipment') out.set(n, c.cost || 0);
  }
  return out;
}

/** Legitime Zahlen zu sendender Artifacts: 0..N, sobald damit mindestens ein Equipment bezahlbar ist (Kosten ≤ 2×Zahl). */
function legitim(engine, pi) {
  const n = T.angelegteArtefakte(engine, pi).length;
  const kosten = [...kandidaten(engine, pi).values()];
  if (!kosten.length) return null;
  const min = Math.ceil(Math.min(...kosten) / 2);
  return min <= n ? { min, max: n } : null;
}

module.exports = {
  // ★ CPU-Lücke (siehe `_cpu-leitplanken.js`): wer Rails für ein Deck mit dieser Karte baut, muss sie behandeln.
  cpuLuecke: 'Zahl und gesuchtes Artifact wählt die CPU allgemein — ohne Plan, welches Equipment das Deck gerade braucht.',

  ...T.aktivierbar(2),
  hartEinmalProZug: true,

  canActivateEquipEffect(ctx) {
    const engine = ctx._engine, pi = ctx.cardOwner;
    if (engine.gs.hoptUsed?.[`${HART}:${pi}`] === engine.gs.turn) return false;
    if (!T.handBedingung(ctx, 2)) return false;
    if (engine._isSearchBlocked(pi, {}, 'deck') || !engine.pileOutAllowed(pi, 'deck', { sourceOwner: pi })) return false;
    return !!legitim(engine, pi);
  },

  async onEquipEffect(ctx) {
    const engine = ctx._engine, pi = ctx.cardOwner, inst = ctx.card, ps = engine.gs.players[pi];
    const g = legitim(engine, pi);
    if (!g) return false;
    const wahl = await T.waehleArtefakte(engine, pi, {
      cardName: CARD_NAME, min: g.min, max: g.max, cancellable: true, confirmLabel: '🔮 Send',
      description: `Send ${g.min}–${g.max} Artifacts equipped to your Heroes to the discard pile, then search an Equipment with a Cost up to twice that many.`,
    });
    if (wahl === null) return false;
    // Ohne Karten fragt `promptEffectTarget` nichts — dann trotzdem die Zusage.
    if (g.max === 0 && !(await ctx.promptConfirmEffect({ title: CARD_NAME, message: 'Search an Equipment Artifact with a Cost of 0?' }))) return false;
    if (!engine.claimHOPT(HART, pi)) return false;
    await T.zeige(engine, 'mask', { from: T.ort(engine, inst), targets: wahl.map(i => T.ort(engine, i)) }, 800);
    const geschickt = await T.sende(engine, pi, wahl, CARD_NAME);
    const grenze = geschickt * 2;
    const liste = [...kandidaten(engine, pi)].filter(([, k]) => k <= grenze);
    if (liste.length) {
      const gewaehlt = await engine.promptGeneric(pi, {
        type: 'cardGallery', searchToHand: true, searchPile: 'deck', title: CARD_NAME,
        cards: liste.map(([name]) => ({ name, source: 'deck' })),
        description: `Choose an Equipment Artifact with a Cost of up to ${grenze}.`, cancellable: false,
      });
      const name = gewaehlt?.cardName && liste.some(([n]) => n === gewaehlt.cardName) ? gewaehlt.cardName : liste[0][0];
      await engine.addFromPileToHand(pi, 'deck', name, { source: CARD_NAME, reveal: true, shuffle: true });
      engine.log('talisman', { player: ps.username, card: CARD_NAME, what: `sent ${geschickt} and searched ${name}` });
    }
    engine.sync();
    return true;
  },
};
