// ═══════════════════════════════════════════
//  CARD EFFECT: "Salt Worm"
//  Creature (Normal), Lv2, 100 HP, Decay Magic / Summoning Magic
//  Archetyp "Salt"
//
//  "Whenever this Creature takes damage and is not defeated by it,
//   choose a random card from your opponent's hand and add it to
//   your hand OR discard a card from your hand to fully heal this
//   Creature's HP."
//
//  Ausloeser: `afterCreatureDamageBatch` — die Kreatur steht mit
//  Schaden > 0 im Batch und lebt noch (ein Tod meldet den Batch nicht
//  mehr an sie). Kein Once-per-turn („Whenever"): jeder Treffer loest
//  aus, bei einer Flaechenwirkung einmal je Batch.
//  Die Wirkung laeuft AUFGESCHOBEN (`_deferredReactionSummons`, wie
//  Stellin): erst loest der ganze Treffer auf, dann klaut/heilt der Wurm.
//
//  Wahl (Pflicht, kein „may"): Klauen ODER Abwerfen+Heilen. Nur die
//  moeglichen Wege werden angeboten — geht nur Klauen, geschieht es
//  ohne Rueckfrage; geht nur Abwerfen (Gegnerhand leer/gesperrt), ist
//  das Abwerfen ablehnbar (es kostet eine Karte).
//   · Klauen: zufaellige stehlbare Gegnerkarte (`preselectedIndices`
//     an `actionStealFromHand` — Erstrunden-Schutz, Hand-Sperre,
//     Ambush-Fenster und Flug liegen dort).
//   · Abwerfen: eine eigene Handkarte (`handPick`), dann volle Heilung — mit Animation `play_salt_worm_heal`
//     (`public/app-fx-98.jsx`: Salzkristalle regnen, Heilblitz); die HP springen nach HEIL_NACH_MS (= HEIL_MS dort).
// ═══════════════════════════════════════════

const { gegnerHandGesperrt } = require('./_gegnerhand-sperre');   // Slow, Spreading Rumor, At the Source of the Light

const CARD_NAME = 'Salt Worm';
const OPT_STEAL = 'steal';
const OPT_HEAL = 'heal';
const ANIM_MS = 1200;       // = GESAMT_MS_SALZ in public/app-fx-98.jsx (Salzregen, Heilblitz)
const HEIL_NACH_MS = 520;   // = HEIL_MS dort: die HP springen auf voll, wenn der Blitz aufleuchtet

function maxHpVon(engine, inst) {
  const c = inst.counters || {};
  return c.maxHp ?? engine.getEffectiveCardData?.(inst)?.hp ?? engine._getCardDB()[inst.name]?.hp ?? 0;
}

/** Zufaellig stehlbare Handplaetze des Gegners (leer: Klauen geht nicht). */
function stehlbareIndizes(engine, pi) {
  const gs = engine.gs;
  const oi = engine.opponentOf(pi);
  const ops = gs.players[oi];
  if (!ops) return [];
  if (gs.firstTurnProtectedPlayer === oi) return [];
  if (engine.handZugangGesperrt(pi) || gegnerHandGesperrt(gs, pi)) return [];
  if (engine.borisHidesOpponentSide(pi)) return [];   // Boris: seine Karten kommen nicht auf unsere Hand — es bleibt nur das Abwerfen
  return engine._handIndizesOhneAufloesende(ops);
}

function kannHeilen(engine, pi, inst) {
  const ps = engine.gs.players[pi];
  if ((ps?.hand || []).length === 0) return false;
  return engine.creatureCurrentHp(inst) < maxHpVon(engine, inst);
}

async function klauen(engine, pi) {
  const frei = stehlbareIndizes(engine, pi);
  if (frei.length === 0) return false;
  const idx = frei[Math.floor(Math.random() * frei.length)];
  const r = await engine.actionStealFromHand(pi, { count: 1, preselectedIndices: [idx], sourceName: CARD_NAME });
  engine.log('salt_worm_steal', { player: engine.gs.players[pi]?.username, stolen: (r?.stolen || []).length });
  return !!(r && (r.stolen || []).length > 0);
}

async function abwerfenUndHeilen(engine, pi, inst, heroIdx, pflicht = false) {
  const ps = engine.gs.players[pi];
  const hand = ps.hand || [];
  if (hand.length === 0) return false;
  const wahl = await engine.promptGeneric(pi, {
    type: 'handPick', title: CARD_NAME,
    description: `Discard a card from your hand to fully heal ${CARD_NAME}.`,
    eligibleIndices: hand.map((_, i) => i),
    minSelect: 1, maxSelect: 1, cancellable: !pflicht, confirmLabel: '✨ Discard & Heal!',
  });
  const pick = wahl?.selectedCards?.[0];
  if (!pick || ps.hand[pick.handIndex] !== pick.cardName) return false;
  // Boris: „You may once per turn ignore any effect that would force you to discard cards (including as a cost)" — die Karte bleibt, geheilt wird trotzdem.
  if (!(await engine.borisVerzicht(pi, 1, { source: CARD_NAME }))) {
    if (!(await engine.actionDiscardHandCard(pi, pick.cardName, pick.handIndex, { source: CARD_NAME, sourceOwner: pi }))) return false;
  }
  if (inst.zone === 'support' && engine.creatureCurrentHp(inst) > 0) {
    const maxHp = maxHpVon(engine, inst);
    engine._broadcastEvent('play_salt_worm_heal', {
      to: { owner: inst.owner, heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot },
      ms: ANIM_MS,
    });
    await engine._delay(HEIL_NACH_MS);
    await engine.actionHealCreature({ name: CARD_NAME, owner: pi, controller: pi, heroIdx }, inst, maxHp);
    engine.log('salt_worm_heal', { player: ps.username, hp: maxHp });
    engine.sync();
    await engine._delay(Math.max(0, ANIM_MS - HEIL_NACH_MS));
  }
  engine.sync();
  return true;
}

async function loeseAus(ctx, inst) {
  const engine = ctx._engine;
  const pi = inst.controller ?? ctx.cardOwner;
  if (inst.zone !== 'support' || engine.creatureCurrentHp(inst) <= 0) return;
  if (engine.isCreatureEffectSuppressed(inst)) return;   // ein anderer Auslöser desselben Schlags (Salt Grappler) hat sie inzwischen betäubt/eingefroren (Entscheidung 156, Spielgestalter 26.12.2026)
  const kannKlauen = stehlbareIndizes(engine, pi).length > 0;
  const kannHeilenJetzt = kannHeilen(engine, pi, inst);
  if (!kannKlauen && !kannHeilenJetzt) return;

  let art;
  if (kannKlauen && !kannHeilenJetzt) {
    art = OPT_STEAL;
  } else {
    const options = [];
    if (kannKlauen) options.push({ id: OPT_STEAL, label: "Add a random card from your opponent's hand to your hand" });
    options.push({ id: OPT_HEAL, label: 'Discard a card from your hand to fully heal this Creature' });
    const w = await engine.promptGeneric(pi, {
      type: 'optionPicker', title: CARD_NAME,
      description: 'This Creature took damage and survived. Choose 1 effect:',
      options,
      gerrymanderEligible: true,
      cancellable: !kannKlauen,   // Pflichtwahl; nur wenn Abwerfen die einzige Moeglichkeit ist, darf man verzichten
    });
    if (!w || w.cancelled || !w.optionId) return;
    art = w.optionId;
  }
  if (art === OPT_STEAL) await klauen(engine, pi);
  else if (art === OPT_HEAL) await abwerfenUndHeilen(engine, pi, inst, inst.heroIdx, kannKlauen);   // Pflichtwahl: einer der beiden Effekte geschieht
  engine.sync();
}

module.exports = {
  activeIn: ['support'],

  cpuResponse(engine, kind, promptData) {
    if (kind !== 'generic') return undefined;
    if (promptData?.type === 'optionPicker') {
      const ids = (promptData.options || []).map(o => o?.id);
      if (ids.includes(OPT_STEAL)) return { optionId: OPT_STEAL };
      if (ids.includes(OPT_HEAL)) return { optionId: OPT_HEAL };
    }
    return undefined;
  },

  hooks: {
    /** Dieser Wurm nahm Schaden und lebt noch: klauen ODER abwerfen + voll heilen (aufgeschoben, nach dem ganzen Treffer). */
    afterCreatureDamageBatch: (ctx) => {
      const inst = ctx.card;
      if (!inst || inst.zone !== 'support') return;
      if ((inst.counters?.currentHp || 0) <= 0) return;
      const getroffen = (ctx.entries || []).find(e => e?.inst && !e.cancelled && e.inst.id === inst.id && (e.amount || 0) > 0);
      if (!getroffen) return;
      ctx._engine._deferredReactionSummons.push(async () => {
        const engine = ctx._engine, pi = inst.controller ?? ctx.cardOwner;
        const wer = Number.isInteger(getroffen.sourceOwner) ? getroffen.sourceOwner : engine.quellSpieler(getroffen.source);   // „your opponent" = wer den Schaden gemacht hat
        try { await engine.gegenGegner(pi, wer, () => loeseAus(ctx, inst), CARD_NAME, 'Steal a card from which opponent?'); }
        catch (err) { console.error('[Salt Worm] effect threw:', err.message); }
      });
    },
  },
};
