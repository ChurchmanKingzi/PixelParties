// ═══════════════════════════════════════════
//  CARD EFFECT: "Cute Bunny"
//  Creature (Summoning Magic Lv 0, 20 HP — Cute archetype)
//
//  Two effects, both triggered by a "2+ cards
//  leaving the controller's hand at the same
//  time" event:
//
//  1. HAND-SUMMON (while Bunny is in HAND) —
//     when 2+ cards leave the controller's hand
//     in a single batch, Bunny may immediately
//     summon herself from hand as an additional
//     Action.
//
//  2. DRAW-ON-BATCH (while Bunny is in SUPPORT)
//     — same trigger condition, BUT only when
//     the batch was driven "through an effect":
//     draw 1 card. Der Regel-Abwurf am Zugende
//     (Handlimit) meldet sich mit
//     `_handLimitRegel: true`: er ist kein Effekt
//     und zieht nichts — die BESCHWÖRUNG aus der
//     Hand (1.) bietet er aber an (Spielgestalter
//     22.12.2026; ihr Text verlangt keinen Effekt).
//
//  Wiring notes:
//    • Engine carries the per-batch and per-
//      player discard count via `ctx.count` and
//      `ctx.countByPlayer` on `onForcedDiscardBatchEnd`
//      (added to actionPromptForceDiscard).
//    • Bunny listens active-in `['hand', 'support']`
//      and dispatches by `ctx.card.zone`.
//    • Multiple Bunnies in hand each prompt to
//      summon; multiple Bunnies in support each
//      draw 1. Per-card effect — no global cap.
//    • If Bunny was one of the discarded cards
//      (now in discard, not hand), her hand
//      listener is no longer active, so she
//      doesn't try to summon from a discard
//      she's already in.
// ═══════════════════════════════════════════

const { canHeroSummon } = require('./_summon-eligibility');

const CARD_NAME = 'Cute Bunny';
const BATCH_THRESHOLD = 2;

// ─── HELPERS ─────────────────────────────

/**
 * Heroes that can host a fresh Cute Bunny summon RIGHT NOW. Same
 * shape as the helper in cute-dog.js — alive, not Frozen / Stunned,
 * has a free Support slot, meets the Lv0 Summoning Magic requirement
 * (which every Hero trivially passes), controller not summon-locked.
 */
function getHostHeroes(engine, pi) {
  const ps = engine.gs.players[pi];
  if (!ps) return [];
  if (engine.getSummonBlockedFor(pi, CARD_NAME)) return [];   // auch Teil-Sperren (Greatmaw Remora, Grinning Cat auf der Hand)
  const cardDB = engine._getCardDB();
  const cd = cardDB[CARD_NAME];
  if (!cd) return [];
  const out = [];
  // Kontrolle statt Seite (Styx 28.9.): alle Helden, die `pi` kontrolliert
  // — auch uebernommene der Gegenspalte. Eintrag: { owner, heroIdx }.
  for (const { physOwner, heroIdx: hi, hero: h } of engine.heroesControlledBy(pi)) {
    if (!h?.name || h.hp <= 0) continue;
    if (!require('./_summon-eligibility').heroAgiert(h)) continue;   // Welle 11 (Al, R5): „summon" erfordert einen aktionsfähigen Beschwörer (nicht Frozen/Stunned/Webbed/Bound/Negated) — `heroAgiert`.
    // W63a (Al, 22.10.2026: Alices Effekt gilt fuer ALLE Beschwoerungs-Effekte): freie Zone ODER — mit Alice-Teilung — die Zone eines gleichnamigen Cute Bunny.
    if (!engine.hatBeschwoerZone(pi, CARD_NAME, { seite: physOwner, heroIdx: hi, nurBasis: true, namedHeroesOnly: true })) continue;
    if (!canHeroSummon(engine, pi, hi, cd, { alsAktion: true, physOwner })) continue;   // „as an additional Action": auch Aktionssperren (Duigno, Mission ohne Ladung, Chalice, durch Cute Familiar gesperrter Hero)
    out.push({ owner: physOwner, heroIdx: hi });
  }
  return out;
}

// ─── CARD MODULE ─────────────────────────

module.exports = {
  // 'hand' — listens for the batch-end hook to offer the hand-summon.
  // 'support' — same hook fires the draw-1 effect once Bunny is on field.
  activeIn: ['hand', 'support'],
  reactFromCreation: true,   // 11.11.: Hook-Trigger aus der Hand gilt auch aus Crestinas Vorrat (Extra-Hand)

  hooks: {
    onForcedDiscardBatchEnd: async (ctx) => {
      const engine = ctx._engine;
      const pi = ctx.cardOwner;
      const ps = engine.gs.players[pi];
      if (!ps) return;

      // Only react when MY hand contributed ≥ BATCH_THRESHOLD cards
      // to this batch. Use the per-player count when available so
      // nested batches across players don't false-trigger.
      const myCount = (ctx.countByPlayer && typeof ctx.countByPlayer[pi] === 'number')
        ? ctx.countByPlayer[pi]
        : (ctx.playerIdx === pi ? (ctx.count || 0) : 0);
      if (myCount < BATCH_THRESHOLD) return;

      const zone = ctx.card?.zone;

      // ── Effect 2: while in support, draw 1 ───────────────────────
      // No cancel option — passive draw. „through an effect": der Regel-Abwurf am Zugende zählt nicht.
      if (zone === 'support') {
        if (ctx._handLimitRegel) return;
        if (engine.istTodgeweiht(ctx.card)) return;   // im selben Schlag besiegt (Hole in the Sky …): sie liegt regeltechnisch nicht mehr auf dem Brett — egal, in welcher Zone sie stand
        await ctx.drawCards(pi, 1);
        engine.log('cute_bunny_draw', { player: ps.username, batchCount: myCount });
        engine.sync();
        return;
      }

      // ── Effect 1: while in hand, may summon from hand ────────────
      if (zone !== 'hand' && zone !== 'creationZone') return;   // Hand oder Crestinas Vorrat

      // Bunny must still be in our hand (i.e., we weren't one of the
      // discarded cards). The activeIn filter usually catches this —
      // a discarded Bunny's instance has zone='discard' and wouldn't
      // pass the listener filter — but defend against race conditions.
      if (!engine._rxQuelleFuer(ps, CARD_NAME)) return;
      // Eine Frage je Kopie auf der Hand: gespielte Karten lassen ihre alte Hand-Instanz zurück, die sonst mitfragt.
      if (zone === 'hand') {
        const horchende = engine.cardInstances.filter(c => c.name === ctx.card.name && c.zone === 'hand' && (c.controller ?? c.owner) === pi);
        if (horchende.indexOf(ctx.card) >= (ps.hand || []).filter(n => n === ctx.card.name).length) return;
      }

      const hosts = getHostHeroes(engine, pi);
      if (hosts.length === 0) return;

      const confirmed = await engine.promptGeneric(pi, {
        type: 'confirm',
        title: CARD_NAME,
        message: `Summon ${CARD_NAME} from your hand as an additional Action?`,
        confirmLabel: '🐰 Summon!',
        cancelLabel: 'No',
        cancellable: true,
        gerrymanderEligible: true, // True "you may" — opt-in summon.
      });
      if (!confirmed) return;

      // Pick destination zone
      let zones = [];
      for (const { owner, heroIdx: hi } of hosts) {   // Kontrolle statt Seite (Styx 28.9.)
        const hps = engine.gs.players[owner];
        // W63a: freie Zonen UND (Alice-Teilung) die Zone eines gleichnamigen Cute Bunny — `engine.beschwoerZonenFuer`
        for (const zz of engine.beschwoerZonenFuer(pi, CARD_NAME, { seite: owner, heroIdx: hi, nurBasis: true, namedHeroesOnly: true })) {
          zones.push({ owner, heroIdx: hi, slotIdx: zz.slotIdx, label: `${hps.heroes[hi].name} — Support ${zz.slotIdx + 1}${zz.shared ? ` (×${zz.stackDepth})` : ''}`, ...(zz.shared ? { shared: true, stackDepth: zz.stackDepth } : {}) });
        }
      }
      zones = require('./_alice-shared').geteiltZuerst(zones);   // W63a (Al): erst die geteilte Zone, DANN die erste leere
      if (zones.length === 0) return;

      let chosen;
      if (zones.length === 1) {
        chosen = zones[0];
      } else {
        const picked = await engine.promptGeneric(pi, {
          type: 'zonePick',
          zones,
          title: CARD_NAME,
          description: `Choose a Support Zone to summon ${CARD_NAME} into.`,
          cancellable: true,
        });
        if (!picked || picked.cancelled) return;
        // Antwort ohne `owner` = eigene Seite (Kontrolle statt Seite, Styx 28.9.).
        chosen = zones.find(z => z.owner === (picked.owner ?? pi) && z.heroIdx === picked.heroIdx && z.slotIdx === picked.slotIdx)
          || zones.find(z => z.heroIdx === picked.heroIdx && z.slotIdx === picked.slotIdx) || zones[0];
      }

      // Pop one Bunny copy from hand & untrack the listener instance
      // so we don't leave an orphan in the hand zone after summoning
      // a fresh tracked instance into support.
      const q = engine._rxQuelleFuer(ps, CARD_NAME);
      if (!q) return;
      engine.rxNimm(ps, q);

      const oldInst = ctx.card;
      if (!q.ausVorrat && oldInst && oldInst.zone === 'hand') {   // (die Vorrats-Instanz raeumt `rxNimm` ab)
        engine._untrackCard(oldInst.id);
      }

      const res = await engine.summonCreatureWithHooks(
        CARD_NAME, chosen.owner, chosen.heroIdx, chosen.slotIdx,
        { source: CARD_NAME, fromHand: true, alsZusatzaktion: true,   // "as an additional Action" ist eine Aktion (A04-cute-24)
          ...(chosen.owner !== pi ? { controller: pi } : {}) }   // Kontrolle statt Seite (Styx 28.9.)
      );
      if (!res) {   // nicht beschworen: zurück in die Hand (negiert durch Off Duty liegt sie schon an ihrem Ziel)
        engine.handkarteZurueck(pi, CARD_NAME, q, { ohneInstanz: false });
        engine.sync();
        return;
      }

      engine.log('cute_bunny_hand_summon', {
        player: ps.username, heroIdx: chosen.heroIdx, batchCount: myCount,
      });
      engine.sync();
    },
  },
};
