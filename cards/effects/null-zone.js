// ═══════════════════════════════════════════
//  CARD EFFECT: "Null Zone"
//  Spell (Magic Arts Lv1, Normal)
//  Pollution archetype.
//
//  Place 2 Pollution Tokens into your free Support
//  Zones to use this Spell.
//  Until the end of your next turn:
//    • All Creatures on the board gain the "Nulled"
//      status — their effects are negated while the
//      status is active.
//    • All Heroes gain the "Nulled" status — they
//      can still use Attacks, Creatures, and
//      Abilities, but NOT Spells.
//  "Nulled" is a cleansable negative status: Juice,
//  Tea, Coffee, and anything else in the status-
//  cleanse family strip it via the shared negative-
//  statuses registry.
//
//  Inherent additional Action: playable from hand
//  during the Main Phases as well as the Action
//  Phase, and never consumes the turn's Action —
//  same pattern as Spontaneous Reappearance.
// ═══════════════════════════════════════════

const { placePollutionTokens, countFreeZones, payTokenCost, kostenSchonBezahlt } = require('./_pollution-shared');
const { hasCardType, isCreatureNegated } = require('./_hooks');

/** Eine Creature nullen: beim Wirken und — über das Fenster im Spielstand — jede, die während der Laufzeit ins Spiel kommt (Engine: vor ihrem Einsatz-Effekt). */
async function creatureTreffen(engine, inst, { expiresAtTurn, expiresForPlayer, sourceOwner }) {
  engine._broadcastEvent('play_zone_animation', {
    type: 'null_zone_spiral', owner: engine.physicalSide(inst), heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot,
  });
  await engine.actionNegateCreature(inst, 'Null Zone', {
    gwSourceOwner: sourceOwner,   // W17b: Golden Wings – nur der Gegner ist ausgenommen
    expiresAtTurn,
    expiresForPlayer,
    statusKey: 'nulled',
    cleansable: true,   // „This counts as a negative status effect."
  });
}

module.exports = {
  creatureTreffen,
  // ★★ v1186 (Als Regel 18.9.): AoE OHNE SCHADEN. Die
  // Autoerkennung des Loaders haengt an der Schadensklammer —
  // diese Karte teilt keinen Schaden aus (negiert die Effekte ALLER Kreaturen), waere
  // also fuer Engine und CPU-Pilot keine AoE-Karte gewesen.
  // Deshalb von Hand deklariert (Waechter `check-aoe-text`).
  hitsMultipleTargets: true,

  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'null_zone_spiral' }, impactMs: 260,
  },

  activeIn: ['hand'],
  placesPollutionTokens: true,
  // Free action in both phases — no action cost, no phase advance.
  inherentAction: true,

  spellPlayCondition(gs, pi) {
    return countFreeZones(gs, pi) >= 2;
  },

  // ★ W4b (Al, Welle 4): die Token-Kosten („… to use this Spell") werden VOR dem Reaktionsfenster bezahlt und
  // bleiben bei Ganz-Negierung bezahlt (Helfer in `_pollution-shared.js`).
  async payActivationCost(ctx) {
    await payTokenCost(ctx, 2, 'Null Zone');
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = ctx.gameState;
      const pi = ctx.cardOwner;
      const cardDB = engine._getCardDB();

      // ── Pay cost ── (Normalweg: schon in `payActivationCost` bezahlt; sonst Fallback)
      if (!kostenSchonBezahlt(ctx)) await placePollutionTokens(engine, pi, 2, 'Null Zone', { promptCtx: ctx });

      let verschont = null;   // Redirecting Aura: Heroes, die der Spell nicht mehr trifft
      // ── ★ W15a (Al, R01-10 + Q156): Fläche ohne Schaden — „hit by"-Surprises und Hand-Reaktionen über alle Ziele des Bretts, nach der Kostenzahlung ──
      {
        const ziele = [];
        for (const p of engine.seitenFolge()) {
          (gs.players[p]?.heroes || []).forEach((h, hi) => { if (h?.name && h.hp > 0) ziele.push({ type: 'hero', owner: p, heroIdx: hi }); });
        }
        for (const inst of engine.instanzenNachSeiten()) {
          if (inst.zone !== 'support' || inst.faceDown) continue;
          const cd = inst.counters?._cardDataOverride || cardDB[inst.name];
          if (!cd || !hasCardType(cd, 'Creature')) continue;
          ziele.push({ type: 'creature', owner: engine.physicalSide(inst), heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot, cardName: inst.name });
        }
        const sr = await engine.statusHitSurpriseWindow(ctx.card, ziele.filter(z => z.type === 'hero'), 'magic_arts_spell', { ziele });
        if (sr?.effectNegated) return;
        verschont = sr?.verschont;
      }

      // ── Apply effects ──
      // Expiry: "end of your next turn" = Beginn des ersten Zuges NACH dem
      // naechsten eigenen Zug (T + 3, Zug des Gegners) — wie Disruption Ray;
      // der naechste eigene Zug (T + 2) steht noch voll unter Null Zone.
      const expiresAtTurn = gs.activePlayer === pi ? gs.turn + 3 : gs.turn + 2;   // im Zug des Gegners gewirkt (Magic Mirror): die Zugnummer verschiebt sich um eins
      const expiresForPlayer = engine.opponentOf(pi);
      // „Until the end of your next turn, negate the effects of all Creatures and Heroes cannot use any Spells" gilt auch für alles, was ab jetzt ins Spiel kommt — auch mitten in dieser
      // Auflösung (Cactus Creature als Antwort): das Fenster steht darum schon vor dem ersten Treffer im Spielstand (`amzFensterAufKreaturAnwenden`, `amzFensterAufHeldAnwenden`).
      const fenster = { expiresAtTurn, expiresForPlayer, sourceOwner: pi, status: 'nulled' };
      (gs._amzFenster || (gs._amzFenster = [])).push(fenster);

      // Apply the Nulled status to every Creature on the board. We use
      // actionNegateCreature with statusKey='nulled' so the counter
      // surfaces as the "Nulled" cleansable status rather than the
      // default "Negated" (which is reserved for Dark Gear et al.).
      // Every targeted creature also gets the purple cosmic spiral.
      const laeuftLaenger = (alt) => !alt || (alt.expiresAtTurn ?? Infinity) >= expiresAtTurn;   // vorhandene Frist reicht mindestens so weit
      let creaturesNulled = 0;
      const kreaturen = engine.instanzenNachSeiten().filter(c => c.zone === 'support');
      await engine.mitSchutzVorab(kreaturen, 'Null Zone', async () => {   // Queen of Kings [B]: der Schutz gilt nach dem Stand vor dem Schlag
      for (const inst of kreaturen) {
        if (inst.zone !== 'support') continue;
        if (inst.faceDown) continue;
        const cd = inst.counters?._cardDataOverride || cardDB[inst.name]; // token-override-aware (Biomancy Token — Als AoE-Report)
        if (!cd || !hasCardType(cd, 'Creature')) continue;
        // ★ Z2 (A01-19): nur bei bereits vorhandenem `nulled` ueberspringen. Eine anderweitig (kurz) negierte Kreatur
        // bekommt zusaetzlich `nulled` mit eigenem Buff (eigener Zaehler) — sonst liefe ihre kurze Negation zum Zugende
        // ab und Null Zone („all Creatures", bis Ende des naechsten eigenen Zuges) haette sie nicht erfasst.
        // Eine schon genullte bekommt die längere Frist (zweite Null Zone, nachdem ein Hero geheilt wurde).
        if (inst.counters?.nulled && laeuftLaenger(inst.counters.buffs?.null_zone_negated)) continue;
        await creatureTreffen(engine, inst, fenster);
        creaturesNulled++;
      }
      });

      // Apply the Nulled status to every alive Hero on both sides.
      // The status itself carries expiresAtTurn/expiresForPlayer, and
      // _processBuffExpiry now also expires hero statuses with those
      // fields, so no extra bookkeeping is needed. Each affected hero
      // also gets the purple cosmic spiral.
      let heroesNulled = 0;
      for (const playerIdx of engine.seitenFolge()) {
        const ps = gs.players[playerIdx];
        if (!ps) continue;
        for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
          const hero = ps.heroes[hi];
          if (!hero?.name || hero.hp <= 0) continue;
          if ((hero.statuses?.nulled && laeuftLaenger(hero.statuses.nulled)) || verschont?.has(`${playerIdx}:${hi}`)) continue;
          engine._broadcastEvent('play_zone_animation', {
            type: 'null_zone_spiral', owner: playerIdx, heroIdx: hi, zoneSlot: -1,
          });
          await engine.addHeroStatus(playerIdx, hi, 'nulled', {
            appliedBy: pi,
            expiresAtTurn,
            expiresForPlayer,
          });
          heroesNulled++;
        }
      }
      // Breather so the client has time to render the full swarm of spirals
      await engine._delay(900);

      engine.log('null_zone', {
        player: gs.players[pi].username,
        creaturesNulled, heroesNulled,
        expiresTurn: expiresAtTurn,
      });
      engine.sync();
    },
  },
};
