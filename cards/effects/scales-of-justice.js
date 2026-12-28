// ═══════════════════════════════════════════
//  CARD EFFECT: "Scales of Justice"
//  Artifact (Equipment, Cost 8) — „Talismans of Fate" (PP MBS1)
//
//  "While the number of cards in your hand is different from that in your opponent's hand, you may once per turn choose a player to
//  either draw 1 card or discard 1 card (your choice). While you have the same number of cards in your hand as your opponent, you may
//  once per turn choose a card from your discard pile and play it from there as if it was part of your hand, but its level and/or Cost
//  is doubled for that activation."
//
//  Spielgestalter 28.12.2026: beide Teile haben ihre EIGENE Einmal-Sperre (`eigeneSperren`); der Abwerfende wählt die Karte; spielbar
//  ist alles, was man von sich aus spielt (keine Reactions ohne `proactivePlay`); Stufe 0 bleibt 0.
//  Die gewählte Ablagekarte kommt als LEIHGABE auf die Hand (`_waageLeihe`): sie zählt nicht zur Handzahl, lässt sich nicht abwerfen,
//  Stufe/Kosten doppelt (`_talisman-shared.stufe`, `artifactPlayCost`), und geht zum Zugende zurück, wenn sie nicht gespielt wurde.
// ═══════════════════════════════════════════

const T = require('./_talisman-shared');
const { loadCardEffect } = require('./_loader');
const { getCardDB } = require('./_card-db');

const CARD_NAME = 'Scales of Justice';

const gegner = (engine, pi) => engine.opponentOf(pi);
const gleichviele = (engine, pi) => T.handZahl(engine, pi) === T.handZahl(engine, gegner(engine, pi));
const sperre = (inst, teil) => `scales-${teil}:${inst.id}`;
const frei = (ctx, teil) => !!ctx.zweitesMal || ctx._engine.gs.hoptUsed?.[sperre(ctx.card, teil)] !== ctx._engine.gs.turn;
function stempeln(ctx, teil) {
  const gs = ctx._engine.gs;
  if (ctx.zweitesMal) return;
  (gs.hoptUsed || (gs.hoptUsed = {}))[sperre(ctx.card, teil)] = gs.turn;
}

// ─────────────────────────── Ziehen / Abwerfen ───────────────────────────

function wahlen(engine, pi) {
  const gs = engine.gs;
  const out = [];
  for (const [wer, ziel] of [['You', pi], ['Your opponent', gegner(engine, pi)]]) {
    const ps = gs.players[ziel];
    if (!ps) continue;
    const kann = (ps.mainDeck || []).length > 0 && !ps.handLocked && !ps.drawLocked;
    if (kann) out.push({ id: `draw-${ziel}`, label: `${wer}: draw 1`, description: `${ps.username} draws 1 card.`, color: '#58e088' });
    const zahl = T.handZahl(engine, ziel);
    if (zahl > 0 && !(ziel !== pi && gs.firstTurnProtectedPlayer === ziel)) {
      out.push({ id: `discard-${ziel}`, label: `${wer}: discard 1`, description: `${ps.username} chooses 1 card to discard.`, color: '#e87040' });
    }
  }
  return out;
}

// ─────────────────────────── Aus der Ablage spielen ───────────────────────────

/** Könnte `pi` diese Ablagekarte als Leihgabe JETZT überhaupt spielen (mit doppelter Stufe / doppelten Kosten)? Probe, ohne Zustand zu ändern. */
function spielbar(engine, pi, name) {
  const cd = getCardDB()[name];
  if (!cd) return false;
  const script = loadCardEffect(name);
  if (script?.neverPlayable) return false;
  if (String(cd.subtype || '').toLowerCase() === 'reaction' && !script?.proactivePlay) return false;
  if (cd.cardType === 'Hero' || cd.cardType === 'Token') return false;
  const ps = engine.gs.players[pi];
  const idx = ps.hand.length;
  const alt = ps._waageLeihe;
  ps.hand.push(name);   // engine-direkt-ok: reine Probe, wird sofort zurückgenommen (kein sync, keine Haken)
  ps._waageLeihe = { ...(alt || {}), [idx]: { name, turn: engine.gs.turn } };
  try {
    if (cd.cardType === 'Artifact') return (ps.gold || 0) >= engine.artifactPlayCost(pi, name, idx).cost;
    if (cd.cardType === 'Attack' || cd.cardType === 'Spell' || cd.cardType === 'Creature') {
      return engine.heroesControlledBy(pi).some(h => h.hero.hp > 0 && engine.heroMeetsLevelReq(h.physOwner, h.heroIdx, cd, { handIdx: idx }));
    }
    return true;
  } catch { return false; } finally {
    ps.hand.pop();   // engine-direkt-ok: siehe oben
    if (alt) ps._waageLeihe = alt; else delete ps._waageLeihe;
  }
}

function ablageKandidaten(engine, pi) {
  const ps = engine.gs.players[pi];
  if (!ps || engine.isDiscardOutHardLocked(pi) || !engine.pileOutAllowed(pi, 'discard', { sourceOwner: pi })) return [];
  return [...new Set(ps.discardPile || [])].filter(n => spielbar(engine, pi, n));
}

module.exports = {
  ...T.aktivierbar(null),
  eigeneSperren: true,

  canActivateEquipEffect(ctx) {
    const engine = ctx._engine, pi = ctx.cardOwner;
    return gleichviele(engine, pi)
      ? frei(ctx, 'ablage') && ablageKandidaten(engine, pi).length > 0
      : frei(ctx, 'wahl') && wahlen(engine, pi).length > 0;
  },

  async onEquipEffect(ctx) {
    const engine = ctx._engine, pi = ctx.cardOwner, inst = ctx.card, gs = engine.gs, ps = gs.players[pi];

    if (!gleichviele(engine, pi)) {
      if (!frei(ctx, 'wahl')) return false;
      const optionen = wahlen(engine, pi);
      if (!optionen.length) return false;
      const wahl = await engine.promptGeneric(pi, { type: 'optionPicker', title: CARD_NAME, message: 'Choose a player to draw or discard 1 card.', options: optionen, cancellable: true });
      if (!optionen.some(o => o.id === wahl?.optionId)) return false;
      const [art, z] = wahl.optionId.split('-');
      const ziel = Number(z);
      stempeln(ctx, 'wahl');
      await T.zeige(engine, 'scales', { from: T.ort(engine, inst), pl: ziel, art }, 800);
      if (art === 'draw') await engine.actionDrawCards(ziel, 1, { source: CARD_NAME });
      else await engine.actionPromptForceDiscard(ziel, 1, { source: CARD_NAME, sourceOwner: pi, selfInflicted: ziel === pi });
      engine.log('talisman', { player: ps.username, card: CARD_NAME, what: `made ${gs.players[ziel].username} ${art === 'draw' ? 'draw' : 'discard'} 1 card` });
      engine.sync();
      return true;
    }

    if (!frei(ctx, 'ablage')) return false;
    const liste = ablageKandidaten(engine, pi);
    if (!liste.length) return false;
    const gewaehlt = await engine.promptGeneric(pi, {
      type: 'cardGallery', searchPile: 'discard', title: CARD_NAME, cards: liste.map(name => ({ name, source: 'discard' })),
      description: 'Choose a card to play from your discard pile. Its level and/or Cost is doubled for this turn.', cancellable: true,
    });
    const name = gewaehlt?.cardName;
    if (!liste.includes(name)) return false;
    stempeln(ctx, 'ablage');
    await T.zeige(engine, 'scales', { from: T.ort(engine, inst), pl: pi, art: 'play' }, 800);
    const genommen = await engine.takeFromPile(pi, 'discard', name, { source: CARD_NAME, sourceOwner: pi });
    if (!genommen) return true;
    // Kein Karten-Zugang, nur Durchgang: „play it from there as if it was part of your hand". Den Flug Ablage → Hand zeichnet der Client selbst.
    engine.handZugangSync(pi, name, { von: 'transit', source: CARD_NAME,
      nachZugang: (idx) => { (ps._waageLeihe || (ps._waageLeihe = {}))[idx] = { name, turn: gs.turn }; },
    });
    engine.log('talisman', { player: ps.username, card: CARD_NAME, what: `borrowed ${name} from the discard pile` });
    engine.sync();
    return true;
  },

  // CPU: Gegner abwerfen lassen, wenn er mehr hat; sonst selbst ziehen.
  cpuResponse(engine, art, daten) {
    if (art !== 'generic' || daten?.type !== 'optionPicker') return undefined;
    const pi = engine._cpuPlayerIdx;
    const ids = (daten.options || []).map(o => o.id);
    const opp = engine.opponentOf(pi);
    const wunsch = [`discard-${opp}`, `draw-${pi}`];
    const id = wunsch.find(w => ids.includes(w)) || ids.find(i => i.startsWith('draw-'));
    return id ? { optionId: id } : undefined;
  },

  // CPU: die Leihgabe aus der Ablage lässt sie liegen (sie wüsste nicht, was sie damit tun soll).
  cpuCanActivateEquip(engine, cpuIdx) { return !gleichviele(engine, cpuIdx); },
};
