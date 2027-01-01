'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Disease Fairy Leprochaun"
//  Creature (Summoning Magic, Lv 2, 50 HP)
//
//  „At the beginning of each of your turns, place 1 Leprochaun Token into a free Support Zone of each Hero you control, if possible.
//   Leprochaun Tokens are Creatures with level 1, 50 HP and this effect: "When this Creature is defeated, inflict 1 Stack of Poison to all targets on the board.""
//
//  ── AUSLEGUNG ───────────────────────────────────────────────────────────
//  • Zu Beginn JEDES eigenen Zuges (`onTurnStart`, nur wenn der Zugspieler der Kontrolleur ist) bekommt jeder lebende Held, den du kontrollierst (`heroesControlledBy`: Charme/Übernahme
//    zählen, auch Helden auf der Gegenseite), EINEN Leprochaun Token in seine erste freie Support Zone. „Frei" = leer und nicht versiegelt (`supportSlotBelegt`); gibt es keine, bleibt der
//    Held ohne Token („if possible"). Die Tokens liegen in den Zonen des jeweiligen Helden und gehören dem Kontrolleur der Fee.
//  • Ein Token ist ein Platzieren, kein Beschwören (kein Hand-Spiel): es feuert `onCardEnterZone` wie bei jedem gelegten Token (Invader-/Mummy-Token).
//  • Den Tod der Tokens regelt `leprochaun-token.js` (Gift auf alle Ziele des Bretts). Daten des Tokens: `data/cards.json` „Leprochaun Token" (Creature-Token, Lv 1, 50 HP).
//
//  ── Bild und Klang ─────────────────────────────────────────────────────
//  Der Token landet mit der Standard-Beschwörungsanimation (Client); dazu `leprochaun_drop` — kleine grüne Giftfunken fallen in die Zone. Banner „Disease Fairy Leprochaun".
// ═══════════════════════════════════════════

const { kreaturZonenZahl } = require('./_hooks');
const CARD_NAME = 'Disease Fairy Leprochaun';
const TOKEN = 'Leprochaun Token';

/** Freie Support Zones des Helden `hi` auf Brettseite `side`. */
function freieZonen(engine, side, hi) {
  if (engine.isSupportZoneLocked(side, hi, { cardName: TOKEN, via: 'place' })) return [];   // Tri Fecta & Co. nehmen nichts auf
  const out = [];
  for (let z = 0; z < kreaturZonenZahl(engine.gs.players[side]?.supportZones?.[hi]); z++) if (!engine.supportSlotBelegt(side, hi, z)) out.push(z);
  return out;
}

module.exports = {
  activeIn: ['support'],

  hooks: {
    onTurnStart: async (ctx) => {
      const engine = ctx._engine;
      const ich = ctx.card;
      if (!ich || ich.zone !== 'support') return;
      const pi = ich.controller ?? ich.owner;
      if (ctx.activePlayer !== pi) return;                                   // nur zu Beginn der EIGENEN Züge

      const plaetze = [];
      for (const { physOwner, heroIdx: hi, hero } of engine.heroesControlledBy(pi)) {
        if (!hero?.name) continue;   // auch gefallene Helden (Spielgestalter 22.12.2026: „place“ braucht keinen lebenden Helden)
        if (freieZonen(engine, physOwner, hi).length > 0) plaetze.push({ side: physOwner, heroIdx: hi });
      }
      if (plaetze.length === 0) return;

      await engine.showTriggeredEffect(CARD_NAME, { playerIdx: pi });
      let gelegt = 0;
      for (const p of plaetze) {
        p.slot = await engine.platzAmHeldWaehlen(pi, p.side, p.heroIdx, freieZonen(engine, p.side, p.heroIdx), TOKEN, CARD_NAME);
        if (p.slot < 0) continue;       // inzwischen belegt (Hook eines vorigen Tokens)
        const res = engine.summonCreature(TOKEN, p.side, p.heroIdx, p.slot, { source: CARD_NAME, ...(p.side !== pi ? { controller: pi } : {}) });
        if (!res) continue;
        gelegt++;
        engine._broadcastEvent('play_zone_animation', { type: 'leprochaun_drop', owner: p.side, heroIdx: p.heroIdx, zoneSlot: p.slot, duration: 700 });
        await engine._delay(250);
        await engine.runHooks('onCardEnterZone', {
          enteringCard: res.inst, toZone: 'support', toHeroIdx: p.heroIdx,
          _bypassDeadHeroFilter: true, _isPlacement: true,
        });
      }
      engine.log('leprochaun_tokens_placed', { player: engine.gs.players[pi]?.username, placed: gelegt });
      engine.sync();
    },
  },
};
