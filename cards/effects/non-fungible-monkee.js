// ═══════════════════════════════════════════
//  CARD EFFECT: "Non-Fungible Monkee"
//  Artifact (Equipment, 8 Gold)
//
//  "Whenever a "Monkee" Creature is placed into one of your Heroes'
//   Support Zones or leaves the board, you gain 4 Gold."
//
//  ── Zwei Ausloeser, unterschiedliche Reichweite (Als Ruling 8.8.) ──
//   • EINTRITT: nur auf der EIGENEN Seite ("one of YOUR Heroes'
//     Support Zones").
//   • VERLASSEN: **alle** Monkees, auch gegnerische. Al ausdruecklich:
//     „leaves the board zaehlt ALLE Monkees".
//
//  Was eine "Monkee"-Kreatur ist, steht in `_monkee-shared.js` — die
//  Namensregel ist dort die einzige Auslegungsstelle. Diese Karte selbst
//  ist ein ARTEFAKT und faellt damit durch die Kreatur-Pruefung; sie
//  loest sich also nicht selbst aus.
//
//  ── Der Gewinn ist ein Effekt-Gewinn ──
//  `actionGainGold` ohne `_isResourceGain` — die vier Gold zaehlen also
//  als „gained through an effect" und koennen ihrerseits Cheeky, Nimble
//  und Resilient Monkee ausloesen. Genau das ist der Motor des
//  Archetyps. Begrenzt wird die Kette allein durch deren
//  Once-per-turn-Klauseln.
//
//  Ein Zonenwechsel (`_isMove`) zwischen eigenen Zonen ist weder ein
//  Platzieren noch ein Verlassen des Bretts. Ein übernommener Monkee, der
//  in eine meiner Zonen kommt, zählt als platziert (Nr. 113).
// ═══════════════════════════════════════════

const { isMonkeeCreature } = require('./_monkee-shared');

const CARD_NAME = 'Non-Fungible Monkee';
const REWARD = 4;

/** Gold gutschreiben und protokollieren. */
async function zahleAus(engine, ownerIdx, anlass, monkee) {
  // Auftritt links am Feld (Als Regel 21.8.): die Karte AKTIVIERT sich
  // hier an einem sichtbaren Spielereignis — anders als ein dauerhaft
  // laufendes Passivum, das nur einen Wert nachrechnet. Steht in der
  // gemeinsamen Auszahlung, damit BEIDE Ausloeser ihn bekommen und
  // keiner der beiden Wege ihn vergessen kann.
  // Siehe CARD_API.md, Abschnitt „Auftritt bei passiven Effekten".
  engine._broadcastEvent('card_reveal', {
    cardName: CARD_NAME, playerIdx: ownerIdx, sfx: 'ability_activate',
  });
  await engine._delay(420);

  engine._broadcastEvent('play_gold_coins', { owner: ownerIdx });
  await engine.actionGainGold(ownerIdx, REWARD);
  engine.log('non_fungible_monkee', {
    player: engine.gs.players[ownerIdx]?.username,
    trigger: anlass, monkee, gold: REWARD,
  });
}

/**
 * „leaves the board": ausgezahlt wird erst, wenn die Monkee wirklich weg ist und im Stapel liegt. Sonst schoss eine sterbende Cheeky Monkee mit dem Gold ihres eigenen Todes, und
 * Resilient Monkee lag noch nicht in der Ablage, aus der sie auf dieses Gold kommen darf. Bleibt sie doch stehen (gerettet), wartet der Eintrag auf ihren wirklichen Abgang.
 */
function nachAbgang(ctx, inst) {
  const engine = ctx._engine, ich = ctx.card, besitzer = ctx.cardOwner, zug = engine.gs.turn;
  engine.nachAbgangEinmal(inst, `nfm:${ich.id}`, async () => {
    const liegt = engine.cardInstances.includes(ich) && ich.zone === 'support';
    if (!liegt && engine.gs.turn !== zug) return;
    await zahleAus(engine, liegt ? engine.kontrolleurVon(ich) : besitzer, 'left_board', inst.name);
  });
}

module.exports = {
  activeIn: ['support'],

  hooks: {
    /** Ein Monkee betritt eine EIGENE Support Zone. */
    onCardEnterZone: async (ctx) => {
      const engine = ctx._engine;
      if (ctx.toZone !== 'support') return;
      // Umzug: zählt nur, wenn die Creature aus einer Zone des Gegners kommt (Betrayal, Capture, Animal Training: übernommen; Spielgestalter 25.12.2026, Nr. 113).
      if (ctx._isMove && (ctx._vonHerr == null || ctx._vonHerr === ctx.cardOwner)) return;
      const inst = ctx.enteringCard;
      if (!inst) return;
      if (!isMonkeeCreature(engine, inst)) return;
      // "one of YOUR Heroes' Support Zones" — wer den Hero der Zone kontrolliert.
      if (engine.zonenHerr(inst) !== ctx.cardOwner) return;
      await zahleAus(engine, ctx.cardOwner, 'placed', inst.name);
    },

    /** Ein Monkee verlaesst das Brett — egal auf welcher Seite. */
    onCardLeaveZone: async (ctx) => {
      const engine = ctx._engine;
      if (ctx.fromZone !== 'support') return;
      if (ctx.toZone === 'support') return;      // reiner Zonenwechsel
      const inst = ctx.leavingCard || ctx.card;
      if (!inst) return;
      if (!isMonkeeCreature(engine, inst)) return;
      nachAbgang(ctx, inst);
    },

    /**
     * Ein Monkee stirbt DURCH SCHADEN. Dieser Tod feuert `onCardLeaveZone`
     * nur fuer die sterbende Karte selbst (`_onlyCard`) - diese Karte hoert
     * dort nichts (A04-cute-23). Zerstoeren/Verschieben melden den Abgang
     * weiter ueber `onCardLeaveZone`; ihr `onCreatureDeath` (ohne
     * `todStapel` im Todes-Info) darf hier nicht ein zweites Mal zahlen.
     */
    onCreatureDeath: async (ctx) => {
      const engine = ctx._engine;
      const tod = ctx.creature;
      if (!tod || !('todStapel' in tod)) return;   // nur der Schadens-Tod
      const inst = (engine.cardInstances || []).find(c => c.id === tod.instId);
      if (!inst) return;
      if (!isMonkeeCreature(engine, inst)) return;
      nachAbgang(ctx, inst);
    },
  },
};
