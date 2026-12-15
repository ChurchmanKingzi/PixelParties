// ═══════════════════════════════════════════
//  CARD EFFECT: "Klaus' Mom"
//  Creature (Summoning Magic Lv1, 50 HP)
//
//  "You may once per turn choose a Decay Magic Spell from your deck or
//   discard pile and add it to your hand."
//
//  • Aktivierbarer Creature-Effekt (Einmal pro Zug: Engine-Sperre je Instanz;
//    `false` = Abbruch, Sperre kommt zurück).
//  • Eine Galerie mit allen Decay-Magic-Zaubern aus Deck UND Ablage (je Name und Quelle ein
//    Eintrag — gleiche Zauber in beiden Stapeln sind getrennt wählbar). Abbrechbar.
//  • Such-Template Bauform ② (`_search-shared`): jede Quelle, die eine Sperre (Such-Sperre,
//    Stapel-Sperren, Hand-Sperre) trifft, fällt aus der Liste; bleibt keine, wird der Effekt
//    nicht angeboten.
//  • Deck: der kanonische Tutor `actionAddCardFromDeckToHand` (Krates & Co., Flug, Aufdecken
//    für den Gegner, Mischen). Ablage: Stapel-Schicht `takeFromPile` + `handZugang` (`von: 'ablage'`).
//  • „Decay Magic Spell": Karte vom Typ Spell, deren Schule 1 oder 2 Decay Magic ist.
// ═══════════════════════════════════════════

const { hasCardType, hasSpellSchool } = require('./_hooks');

const CARD_NAME = "Klaus' Mom";
const SCHULE = 'Decay Magic';

const istDecayZauber = (cd) => !!cd && hasCardType(cd, 'Spell') && hasSpellSchool(cd, SCHULE);
const SUCH_SPEC = { label: 'Decay Magic Spell', filter: (cd) => istDecayZauber(cd) };

/** Galerie-Einträge: erst das Deck, dann die Ablage — nur Quellen, die frei sind. */
function kandidaten(engine, pi) {
  const ps = engine.gs.players[pi];
  if (!ps || ps.handLocked) return [];
  const db = engine._getCardDB();
  const deckFrei = !engine._isSearchBlocked(pi, {}, 'deck') && engine.pileOutAllowed(pi, 'deck', { sourceOwner: pi });
  const ablageFrei = !engine._isSearchBlocked(pi, {}, 'discard') && engine.pileOutAllowed(pi, 'discard', { sourceOwner: pi })
    && !engine.isDiscardOutHardLocked(pi);
  const out = [];
  for (const [quelle, frei, liste] of [['deck', deckFrei, ps.mainDeck], ['discard', ablageFrei, ps.discardPile]]) {
    if (!frei) continue;
    const zaehler = {};
    for (const n of (liste || [])) if (istDecayZauber(db[n])) zaehler[n] = (zaehler[n] || 0) + 1;
    for (const [name, count] of Object.entries(zaehler)) out.push({ name, source: quelle, count });
  }
  out.sort((a, b) => a.name.localeCompare(b.name) || (a.source === 'deck' ? -1 : 1));
  return out;
}

module.exports = {
  activeIn: ['support'],
  creatureEffect: true,

  canActivateCreatureEffect(ctx) {
    return kandidaten(ctx._engine, ctx.cardOwner).length > 0;
  },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const ps = engine.gs.players[pi];
    if (!ps) return false;

    const liste = kandidaten(engine, pi);
    if (liste.length === 0) return false;
    const gibtDeck = liste.some(e => e.source === 'deck');
    const picked = await engine.promptGeneric(pi, {
      type: 'cardGallery', cards: liste,
      title: CARD_NAME, source: CARD_NAME,
      description: 'Choose a Decay Magic Spell from your deck or discard pile to add to your hand.',
      confirmLabel: '📖 Take!', confirmClass: 'btn-success',
      cancellable: true,
      searchToHand: true, searchPile: gibtDeck ? 'deck' : 'discard',
    });
    if (!picked || picked.cancelled || !picked.cardName) return false;
    const name = picked.cardName;
    // Die Galerie meldet nur den Namen zurück; liegt der Zauber in beiden Stapeln, zählt die gewählte Quelle (sonst das Deck).
    const eintrag = liste.find(e => e.name === name && e.source === picked.source) || liste.find(e => e.name === name);
    if (!eintrag) return false;

    if (eintrag.source === 'deck') {
      const res = await engine.actionAddCardFromDeckToHand(pi, name, {
        source: CARD_NAME, shuffle: true, searchSpec: SUCH_SPEC,
      });
      if (!res) return false;
      engine.log('klaus_mom_tutor', { player: ps.username, card: name, from: 'deck' });
      engine.sync();
      return true;
    }

    // ── Ablage → Hand ──
    if (ps.handLocked || !engine.pileOutAllowed(pi, 'discard', { sourceOwner: pi })) return false;
    if (!(ps.discardPile || []).includes(name)) return false;
    // Reihenfolge wie beim Deck-Weg (die Hand rückt schon WÄHREND des Flugs auf): Flug ansagen, solange der Client den Zauber noch oben auf der Ablage sieht,
    // dann den Zustand ändern (Ablage kürzer, Hand länger — der Client hält den Landeplatz bis zur Ankunft frei) und erst danach die Flugzeit abwarten.
    const toHandIdx = ps.hand.length;
    engine._broadcastEvent('play_pile_transfer', {
      owner: pi, cardName: name, from: 'discard', to: 'hand',
      toHandIdx, finalHandSize: toHandIdx + 1,
    });
    const genommen = await engine.takeFromPile(ps, 'discard', name, { source: CARD_NAME, toHand: true });
    if (!genommen) { engine.sync(); return false; }
    await engine.handZugang(ps, name, { von: 'ablage', source: CARD_NAME });
    engine.sync();
    await engine._delay(650);
    engine.log('klaus_mom_tutor', { player: ps.username, card: name, from: 'discard' });
    engine.sync();
    return true;
  },

  // CPU: der Zauber mit dem höchsten Level (stärkster Decay-Zauber).
  cpuResponse(engine, kind, p) {
    if (kind !== 'generic' || p?.title !== CARD_NAME || p.type !== 'cardGallery') return undefined;
    const db = engine._getCardDB();
    const pi = engine._cpuPlayerIdx;
    const stufe = (c) => engine.aktuelleStufe(db[c.name], pi, { pileSide: c.source === 'discard' ? 'discard' : 'deck' });   // aktuelle Stufe je Fundort (Castle of the Light Brigade …)
    const best = [...(p.cards || [])].sort((a, b) => stufe(b) - stufe(a))[0];
    return best ? { cardName: best.name, source: best.source } : undefined;
  },
};
