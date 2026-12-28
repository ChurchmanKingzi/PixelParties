// ═══════════════════════════════════════════
//  CARD EFFECT: "The Wheel of Fortune"
//  Artifact (Equipment) — „Talismans of Fate" (PP MBS1)
//
//  "While you have exactly 10 cards in your hand, you may once per turn send all Artifacts equipped to Heroes you
//  control to the discard pile to choose any target on the board and deal damage to it equal to 50 times the
//  number of Artifacts sent this way."
//
//  Das Rad zählt selbst mit; gezählt wird nur, was wirklich in die Ablage ging.
// ═══════════════════════════════════════════

const T = require('./_talisman-shared');

const CARD_NAME = 'The Wheel of Fortune';
const JE_KARTE = 50;

module.exports = {
  ...T.aktivierbar(10),

  canActivateEquipEffect(ctx) {
    const engine = ctx._engine;
    return T.handBedingung(ctx, 10) && T.angelegteArtefakte(engine, ctx.cardOwner).length > 0;
  },

  async onEquipEffect(ctx) {
    const engine = ctx._engine, pi = ctx.cardOwner, inst = ctx.card, gs = engine.gs;
    const alle = T.angelegteArtefakte(engine, pi);
    if (!alle.length) return false;
    const ja = await ctx.promptConfirmEffect({ title: CARD_NAME, message: `Send all ${alle.length} equipped Artifacts to the discard pile? (${alle.length * JE_KARTE} damage)` });
    if (!ja) return false;
    const orte = alle.map(i => T.ort(engine, i));
    await T.zeige(engine, 'wheel', { from: T.ort(engine, inst), targets: orte, n: alle.length }, 1100);
    const von = T.ort(engine, inst);
    const weg = await T.sende(engine, pi, alle, CARD_NAME);
    if (weg <= 0) return true;
    const schaden = weg * JE_KARTE;
    const ziel = await ctx.promptDamageTarget({
      side: 'any', types: ['hero', 'creature'], damageType: 'artifact', baseDamage: schaden, title: CARD_NAME,
      description: `Deal ${schaden} damage to any target on the board.`, confirmLabel: `Strike! (${schaden})`, confirmClass: 'btn-danger', cancellable: false,
    });
    if (ziel) {
      const istHeld = ziel.type === 'hero';
      await T.zeige(engine, 'wheel_hit', { from: von, targets: [{ owner: ziel.owner, heroIdx: ziel.heroIdx, zoneSlot: istHeld ? -1 : ziel.slotIdx }], n: weg }, 500);
      const quelle = { name: CARD_NAME, owner: pi, controller: pi, heroIdx: -1 };
      if (istHeld) {
        const held = gs.players[ziel.owner]?.heroes?.[ziel.heroIdx];
        if (held && held.hp > 0) await engine.actionDealDamage(quelle, held, schaden, 'artifact');
      } else if (ziel.cardInstance) {
        await engine.actionDealCreatureDamage(quelle, ziel.cardInstance, schaden, 'artifact', { sourceOwner: pi, canBeNegated: true });
      }
    }
    engine.log('talisman', { player: gs.players[pi].username, card: CARD_NAME, what: `sent ${weg} Artifacts for ${schaden} damage` });
    engine.sync();
    return true;
  },

  // ★ CPU-Lücke (siehe `_cpu-leitplanken.js`): wer Rails für ein Deck mit dieser Karte baut, muss sie behandeln.
  cpuLuecke: 'Reine Daumenregel (ab 4 angelegten Artifacts): ob der Schaden den Verlust der Ausrüstung wert ist oder die Karten aus der Ablage wiederkommen sollen, entscheidet niemand.',

  // CPU: erst ab 4 Artifacts (200 Schaden) das eigene Feld räumen.
  cpuCanActivateEquip(engine, cpuIdx) {
    return T.angelegteArtefakte(engine, cpuIdx).length >= 4;
  },
};
