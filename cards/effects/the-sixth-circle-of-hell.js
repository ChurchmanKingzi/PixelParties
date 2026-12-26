// ═══════════════════════════════════════════
//  CARD EFFECT: "The Sixth Circle of Hell"
//  Spell (Destruction Magic Lv1, Area) — Archetyp Hell Circles
//
//  „When this card is deleted by an effect and you have not played a deleted Area yet this turn,
//   you may immediately delete all Areas you control and play this deleted Spell as an additional
//   Action. When this card on your side of the board is sent to the discard pile or deleted, you
//   may choose a Hero your opponent controls and take control of it for the rest of the turn. If
//   you do, that Hero is unaffected by your other cards and effects until the end of the turn."
//
//  • Uebernahme ueber den geteilten Ablauf `temporaereKontrolle` (`_charm-shared.js`) mit der
//    Golden-Apple-Marke `onlyFromController` („unaffected by YOUR other cards"); keine
//    Support-Zonen-Sperre (der Text nennt nur den Helden). Rueckgabe am Zugende ist generisch.
// ═══════════════════════════════════════════

const {
  verlaesstBrett, loeschenUndSpielen, cpuBejahen,
} = require('./_hell-circles-shared');
const { temporaereKontrolle, uebernehmbareHelden } = require('./_charm-shared');
const { borisBlockt } = require('./_temp-control-shared');

const CARD_NAME = 'The Sixth Circle of Hell';
const { bullen, bullVon } = require('./_held-kreatur-shared');   // White Sacrificial Bull (Entscheidung 152)

module.exports = {
  activeIn: ['hand', 'area'],
  ...cpuBejahen,

  onDeletedFromAnywhere: (engine, pi) => loeschenUndSpielen(engine, pi, CARD_NAME),

  hooks: {
    onPlay: async (ctx) => {
      if (ctx.cardZone !== 'hand' || ctx.playedCard?.id !== ctx.card.id) return;
      await ctx._engine.placeArea(ctx.cardOwner, ctx.card);
    },

    onCardLeaveZone: async (ctx) => {
      if (!verlaesstBrett(ctx)) return;
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const oi = engine.opponentOf(pi);
      if (gs.firstTurnProtectedPlayer === oi) return;
      if (engine.spielerIstVonAreasAusgenommen(pi)) return;   // W82 (Shipwrecked): Area-Effekte aktivieren ist gesperrt
      const kandidaten = uebernehmbareHelden(gs, oi).filter(h => !engine.heldIstVonAreasAusgenommen(h.owner, h.heroIdx));   // W82 (Shipwrecked): Helden des Gegners, die von Areas ausgenommen sind, sind kein Ziel
      const stiere = bullen(engine, oi);
      if (kandidaten.length + stiere.length === 0) return;

      // Boris: „cannot activate effects that would take control of any targets you control“ — kein Angebot, er zeigt sich dabei
      if (borisBlockt(engine, pi)) { await engine.borisGreiftEin(pi, { art: 'control', quelle: CARD_NAME }); return; }

      await engine.showTriggeredEffect(CARD_NAME, { playerIdx: pi });
      const ziele = [...kandidaten.map(h => ({
        id: `hero-${h.owner}-${h.heroIdx}`, type: 'hero', owner: h.owner, heroIdx: h.heroIdx, cardName: h.heroName,
      })), ...stiere];
      const gewaehlt = await engine.promptEffectTarget(pi, ziele, {
        maxTotal: 1,
        title: CARD_NAME,
        description: 'You may choose a Hero your opponent controls and take control of it for the rest of the turn.',
        confirmLabel: '😈 Take Control!',
        confirmClass: 'btn-danger',
        cancellable: true,
        greenSelect: true,
        exclusiveTypes: true,
        maxPerType: { hero: 1 },
      });
      if (!gewaehlt || gewaehlt.length === 0) return;
      const ziel = ziele.find(t => t.id === gewaehlt[0]);
      if (!ziel) return;
      const bull = bullVon(engine, ziel);
      engine._broadcastEvent('play_zone_animation', { type: 'hell_charm', owner: ziel.owner, heroIdx: ziel.heroIdx, zoneSlot: bull ? bull.zoneSlot : -1 });
      await engine._delay(600);
      if (bull) {
        const ok = await engine.actionStealCreatureGefragt(pi, bull, { sourceName: CARD_NAME, omniImmune: true });
        engine.log('sixth_circle_control', { player: gs.players[pi]?.username, target: ziel.cardName, ok: !!ok });
        engine.sync();
        return;
      }
      const erg = await temporaereKontrolle(engine, {
        controllerPi: pi, ownerPi: ziel.owner, heroIdx: ziel.heroIdx,
        sourceName: CARD_NAME, marker: 'onlyFromController', supportZonesLocked: false,
      });
      engine.log('sixth_circle_control', { player: gs.players[pi]?.username, target: ziel.cardName, ok: erg.ok });
      engine.sync();
    },
  },
};
