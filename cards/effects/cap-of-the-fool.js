// ═══════════════════════════════════════════
//  CARD EFFECT: "Cap of The Fool"
//  Artifact (Equipment) — „Talismans of Fate" (PP MBS1)
//
//  "Once per turn, if you have no cards in your hand, you may draw up to half as many cards as there are
//  Artifacts equipped to Heroes you control (rounded up). If you draw more than 2 cards with this effect, you
//  must choose up to 2 Artifacts equipped to Heroes you control (as many as possible) and send them to the
//  discard pile. You can only control 1 "Cap of The Fool" at a time."
//
//  Die Kappe darf sich selbst wählen (Spielgestalter 28.12.2026). Gezählt werden die wirklich gezogenen Karten.
// ═══════════════════════════════════════════

const T = require('./_talisman-shared');

const CARD_NAME = 'Cap of The Fool';
const ABWURF_AB = 3;   // „more than 2 cards"
const ABWURF_ZAHL = 2;

const hoechstens = (engine, pi) => Math.ceil(T.angelegteArtefakte(engine, pi).length / 2);

module.exports = {
  ...T.aktivierbar(0),
  ...T.nurEinmal(CARD_NAME),

  canActivateEquipEffect(ctx) {
    const engine = ctx._engine, pi = ctx.cardOwner, ps = engine.gs.players[pi];
    return T.handBedingung(ctx, 0) && !!ps && (ps.mainDeck || []).length > 0 && !ps.handLocked && !ps.drawLocked && hoechstens(engine, pi) > 0;
  },

  async onEquipEffect(ctx) {
    const engine = ctx._engine, pi = ctx.cardOwner, inst = ctx.card;
    const max = hoechstens(engine, pi);
    if (max <= 0) return false;
    let zahl = max;
    if (max > 1) {
      const wahl = await engine.promptGeneric(pi, {
        type: 'optionPicker', title: CARD_NAME, message: `How many cards do you want to draw? (More than 2: send 2 equipped Artifacts to the discard pile.)`,
        options: Array.from({ length: max }, (_, i) => ({ id: String(i + 1), label: `Draw ${i + 1}`, description: i + 1 >= ABWURF_AB ? 'Then send 2 equipped Artifacts to the discard pile.' : '', color: '#58c8f0' })),
        cancellable: true,
      });
      if (wahl?.optionId == null) return false;
      zahl = Math.max(1, Math.min(max, Number(wahl.optionId) || 1));
    }
    await T.zeige(engine, 'cap', { from: T.ort(engine, inst), n: zahl }, 700);
    const gezogen = await engine.actionDrawCards(pi, zahl, { source: CARD_NAME });
    const n = (gezogen || []).length;
    engine.log('talisman', { player: engine.gs.players[pi].username, card: CARD_NAME, what: `drew ${n} card${n === 1 ? '' : 's'}` });
    if (n >= ABWURF_AB) {
      const vorhanden = T.angelegteArtefakte(engine, pi).length;
      const k = Math.min(ABWURF_ZAHL, vorhanden);
      const wahl = await T.waehleArtefakte(engine, pi, {
        cardName: CARD_NAME, min: k, max: k, confirmLabel: '📤 Send',
        description: `Choose ${k} Artifact${k === 1 ? '' : 's'} equipped to your Heroes to send to the discard pile.`,
      });
      await T.sende(engine, pi, wahl || [], CARD_NAME);
    }
    engine.sync();
    return true;
  },

  // ★ CPU-Lücke (siehe `_cpu-leitplanken.js`): wer Rails für ein Deck mit dieser Karte baut, muss sie behandeln.
  cpuLuecke: 'Reine Daumenregel (höchstens 2 Karten): welche Artifacts sie opfern darf und wann viele Karten lohnen, muss eine Leitplanke sagen.',

  // CPU: höchstens 2 ziehen, solange weniger als 5 Artifacts liegen (sonst kostet das Ziehen mehr als es bringt).
  cpuResponse(engine, art, daten) {
    if (art !== 'generic' || daten?.type !== 'optionPicker') return undefined;
    const optionen = daten.options || [];
    const viel = T.angelegteArtefakte(engine, engine._cpuPlayerIdx).length >= 5;
    const k = Math.min(optionen.length, viel ? optionen.length : 2);
    return { optionId: String(k) };
  },
};
