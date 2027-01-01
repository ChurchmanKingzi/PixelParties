'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Cold-Hearted Yuki-Onna"  (v1317)
//  Creature — Summoning Magic Lv0
//
//  "When you summon this Creature, send any number of "Heart of Ice"
//   Artifacts equipped to Heroes you control to your discard pile to
//   trigger the following effects in sequence, depending on the number
//   sent.
//   1+: Freeze all targets your opponent controls for 1 turn.
//   2+: Deal 100 damage to all targets your opponent controls.
//   4+: All Frozen targets your opponent controls are Frozen for 2
//       additional turns."
//
//  • Auswahl der Hearts ueber die Zielwahl (mehrere, abbrechbar — Abbruch
//    oder 0 Hearts = kein Effekt). Nur Hearts an EIGENEN Helden.
//  • Die Stufen laufen der Reihe nach: erst Frost, dann Schaden (100,
//    Creature-Effekt, `aoeHit`), dann Frost-Verlaengerung (+2) auf allem,
//    was DANACH noch gefroren ist.
//  • Animationen auf allen Zielen gleichzeitig (Als Regel 22.9.).
// ═══════════════════════════════════════════
const { gegnerZiele, einfrieren, istGefroren, frostVerlaengern, eisblockAnimation } = require('./_frost-shared');

const CARD_NAME = 'Cold-Hearted Yuki-Onna';
const HEART = 'Heart of Ice';

function eigeneHearts(engine, pi) {
  // Kontrolle statt Seite (Styx 28.9.) — „equipped to Heroes you control":
  // massgeblich ist, wer den TRAEGER kontrolliert, nicht die Spalte.
  return engine.cardInstances.filter(c => {
    if (c.name !== HEART || c.zone !== 'support') return false;
    const seite = engine.physicalSide(c);
    const held = engine.gs.players[seite]?.heroes?.[c.heroIdx];
    return !!held?.name && engine.heroSideOf(seite, held) === pi;
  });
}

module.exports = {
  activeIn: ['support'],
  hitsMultipleTargets: true,

  hooks: {
    onPlay: async (ctx) => {
      if (ctx.playedCard?.id !== ctx.card.id) return;
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const oi = engine.opponentOf(pi);
      const hearts = eigeneHearts(engine, pi);
      if (hearts.length === 0) return ctx._engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });   // W11/R4: wirkt nicht → Blob stumm

      // Darion: mehrere Hearts in EINEM Equip-Stapel sind ein Ziel (gleiche Ziel-ID); die Rueckfrage der Engine („welche Karte?", Karte fuer Karte bis „Done")
      // bietet nur die Hearts dieses Platzes an (`_erlaubteInstanzen`) und liefert die Wahl ueber `gewaehlteInstanzen`.
      const ziele = [];
      for (const h of hearts) {
        const id = `equip-${engine.physicalSide(h)}-${h.heroIdx}-${h.zoneSlot}`;
        const da = ziele.find(z => z.id === id);
        if (da) { da._erlaubteInstanzen.push(h.id); continue; }
        ziele.push({
          id, type: 'equip',
          owner: engine.physicalSide(h), heroIdx: h.heroIdx, slotIdx: h.zoneSlot, cardName: HEART, cardInstance: h,
          _erlaubteInstanzen: [h.id],
        });
      }
      const ids = await engine.promptEffectTarget(pi, ziele, {
        title: CARD_NAME, source: CARD_NAME,
        description: 'Send any number of "Heart of Ice" to your discard pile. 1+: Freeze all enemy targets. 2+: 100 damage to all enemy targets. 4+: Frozen enemy targets stay Frozen 2 more turns.',
        confirmLabel: '❄️ Shatter!', confirmClass: 'btn-danger',
        cancellable: true, minRequired: 1, maxTotal: hearts.length,
        _skipRedirectCheck: true, _skipPostTargetReactions: true,
      });
      const gewaehlt = [...new Set(ids || [])].flatMap(id => engine.gewaehlteInstanzen(ziele.find(z => z.id === id)));
      if (gewaehlt.length === 0) return ctx._engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });   // W11/R4: wirkt nicht → Blob stumm

      let n = 0;
      await engine.gemeinsamerAbgang(gewaehlt, async () => { for (const heart of gewaehlt) {   // Trident-Spirit: eine Frage für alle
        if (heart.zone !== 'support') continue;
        const ok = await engine.sendBoardCardToDiscard(heart, { source: CARD_NAME, sourceOwner: pi });
        if (ok !== false) n++;
      } });
      engine.log('yuki_onna', { player: gs.players[pi]?.username, hearts: n });
      if (n === 0) { engine.sync(); return; }
      await engine.showTriggeredEffect(CARD_NAME, { playerIdx: pi });

      // ★ v1318 (Als Vorgabe 23.9.): eigener Blizzard ueber dem GEGNER-Feld,
      // dessen Heftigkeit mit der Zahl der Hearts waechst (1 … 4+). Der
      // Client haelt ihn laenger, je heftiger er ist; die Stufen setzen ein,
      // waehrend er noch tobt.
      const heftigkeit = Math.min(n, 4);
      engine._broadcastEvent('yuki_blizzard', { ownerIdx: pi, targetIdx: oi, intensity: heftigkeit });
      await engine._delay(650 + 150 * heftigkeit);

      // 1+: alles einfrieren
      let feinde = gegnerZiele(engine, oi);
      // ★ Als Ruling (Al 26.10.): Gruppen-Status eines Kreatureneffekts öffnet das Reaktionsfenster der AoE-Prinzipien — „hit by"-Surprises der getroffenen Helden
      // (Booby/Toxic Trap …) und die Post-Target-Reaktionen über ALLE Ziele (Rook of Kings [B], Divine Gift of Rain, Castling …) VOR dem Frost. Negiert eine
      // Reaktion den Effekt, entfallen auch die Folgestufen (100 Schaden, Frost verlängern): „that effect" ist als Ganzes negiert.
      if (feinde.length > 0) {
        const sr = await engine.statusHitSurpriseWindow(ctx.card, feinde.filter(z => z.type === 'hero'), 'creature', { ziele: feinde });
        if (sr?.effectNegated) { engine.sync(); return; }
      }
      eisblockAnimation(engine, feinde);
      await engine._delay(300);
      await engine.batchStatusWindow('frozen', async () => {   // EIN Reaktionsfenster nach dem ganzen Effekt (The Melting)
        for (const z of feinde) await einfrieren(engine, z, { dauer: 1, appliedBy: pi, source: CARD_NAME });
      });
      engine.sync();
      await engine._delay(350);

      // 2+: 100 Schaden an allem
      if (n >= 2 && !gs.result) {
        await ctx.aoeHit({
          damage: 100, damageType: 'creature', side: 'enemy', types: ['hero', 'creature'],
          animationType: 'ice_encase',
        });
        await engine._delay(250);
      }

      // 4+: was jetzt gefroren ist, bleibt 2 Zuege laenger
      if (n >= 4 && !gs.result) {
        feinde = gegnerZiele(engine, oi).filter(z => istGefroren(engine, z));
        eisblockAnimation(engine, feinde);
        for (const z of feinde) await frostVerlaengern(engine, z, 2, { sourceOwner: pi, source: ctx.card || { name: CARD_NAME, owner: pi } });
        engine.log('yuki_onna_extend', { player: gs.players[pi]?.username, targets: feinde.length });
        engine.sync();
        await engine._delay(300);
      }
    },
  },

  // CPU: alle Hearts einsetzen.
  cpuResponse(engine, kind, p) {
    if (kind === 'effectTarget' && p?.config?.title === CARD_NAME) {
      return (p.validTargets || []).filter(t => !t.ineligible).map(t => t.id);
    }
    return undefined;
  },

  _test: { eigeneHearts },
};
