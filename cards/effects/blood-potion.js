// ═══════════════════════════════════════════
//  CARD EFFECT: "Blood Potion"
//  Potion (Normal) — PP MBS1, `_blut-shared.js`
//
//  "Sacrifice a Creature you control to draw 1 card. If you did not summon that Creature this turn, draw 3 cards
//   instead."
//
//  „you did not summon … this turn": nicht in diesem Zug aufs Feld gekommen — oder eine fremde Karte, die du
//  übernommen hast.
// ═══════════════════════════════════════════

const B = require('./_blut-shared');

const CARD_NAME = 'Blood Potion';
const selbstBeschworen = (engine, inst, pi) => inst.turnPlayed === engine.gs.turn && (inst.originalOwner ?? inst.owner) === pi;

module.exports = {
  isPotion: true,

  canActivate(gs, pi, engine) {
    return !engine || B.opferZiele(engine, pi, CARD_NAME).length > 0;
  },

  getValidTargets(gs, pi, engine) {
    return B.opferZiele(engine, pi, CARD_NAME);
  },

  targetingConfig: {
    title: CARD_NAME,
    description: 'Sacrifice a Creature you control: draw 3 cards — or only 1 if you summoned it this turn.',
    confirmLabel: '🩸 Sacrifice',
    confirmClass: 'btn-danger',
    cancellable: true,
    exclusiveTypes: true,
    maxPerType: { equip: 1 },
    maxTotal: 1,
  },

  validateSelection(selectedIds) {
    return selectedIds && selectedIds.length === 1;
  },

  cpuResponse(engine, art, daten) {
    if (art !== 'effectTarget') return undefined;
    const ziele = (daten.validTargets || []).filter(t => !t.ineligible);
    const alt = (t) => (t.cardInstance?.turnPlayed === engine.gs.turn ? 1 : 0);
    const wahl = [...ziele].sort((a, b) => alt(a) - alt(b) || (b.cardName === 'Ritual Animal') - (a.cardName === 'Ritual Animal'))[0];
    return wahl ? [wahl.id] : undefined;
  },

  async resolve(engine, pi, selectedIds, validTargets) {
    const t = (validTargets || []).find(z => z.id === selectedIds?.[0]);
    const inst = t?.cardInstance || (t && engine.kreaturAnBrett(t.owner, t.heroIdx, t.slotIdx));
    if (!inst) return;
    const frisch = selbstBeschworen(engine, inst, pi);
    await B.zeige(engine, 'trank', { from: B.ortInst(engine, inst), to: [B.ortInst(engine, inst)] }, 450);
    if (!await B.opfere(engine, pi, inst, CARD_NAME)) return;
    const n = frisch ? 1 : 3;
    engine.log('blood_potion', { player: engine.gs.players[pi]?.username, creature: t.cardName, cards: n });
    await engine.actionDrawCards(pi, n);
    engine.sync();
  },
};
