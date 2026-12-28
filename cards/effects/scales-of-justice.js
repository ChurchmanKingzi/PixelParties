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
//  Aus der Ablage: Galerie nur der jetzt spielbaren Karten, die Wahl wird DIREKT ausgespielt (Spielgestalter 28.12.2026). Attack/Spell/Creature kosten dabei
//  die Action des Zuges wie aus der Hand. Für den Moment des Ausspielens ist die Karte eine Leihgabe (`_waageLeihe`: zählt nicht zur Handzahl,
//  Stufe/Kosten doppelt); wird sie nicht gespielt, geht sie sofort zurück. Wege und Prüfungen: `_scales-spiel-shared.js`.
// ═══════════════════════════════════════════

const T = require('./_talisman-shared');
const S = require('./_scales-spiel-shared');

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

const heldName = (engine, w) => engine.gs.players[w.seite]?.heroes?.[w.heroIdx]?.name || 'Hero';
/** Wege mit Support Zone (Creature, Ausrüstung) wählt man auf dem Brett, alle anderen nach Held. */
const aufDemBrett = (w) => w.art === 'creature' || w.art === 'equip';

/** Wohin? Ein Weg: sofort. Mehrere: Zonen- bzw. Heldenwahl. `null` = abgebrochen. */
async function waehleWeg(engine, pi, name, wege) {
  if (wege.length === 1) return wege[0];
  const aktion = (w) => (w.aktion ? ' Uses your Action.' : '');
  if (wege.every(aufDemBrett)) {
    const antwort = await engine.promptGeneric(pi, {
      type: 'zonePick', title: CARD_NAME, description: `Play ${name} into which zone?${wege.every(w => w.aktion) ? ' Uses your Action.' : ''}`,
      zones: wege.map(w => ({ owner: w.seite, heroIdx: w.heroIdx, slotIdx: w.zoneSlot, label: `${heldName(engine, w)} · Slot ${w.zoneSlot + 1}` })),
      cancellable: true, heroShortcut: false,
    });
    if (!antwort || antwort.cancelled) return null;
    return wege.find(w => w.heroIdx === antwort.heroIdx && w.zoneSlot === antwort.slotIdx && w.seite === (antwort.owner ?? pi)) || null;
  }
  const antwort = await engine.promptGeneric(pi, {
    type: 'optionPicker', title: CARD_NAME, message: `Which Hero plays ${name}?`,
    options: wege.map((w, i) => ({ id: `weg-${i}`, label: heldName(engine, w), description: `${name}.${aktion(w)}`, color: '#e8c060' })), cancellable: true,
  });
  const m = /^weg-(\d+)$/.exec(antwort?.optionId || '');
  return m ? wege[Number(m[1])] || null : null;
}

module.exports = {
  ...T.aktivierbar(null),
  eigeneSperren: true,

  canActivateEquipEffect(ctx) {
    const engine = ctx._engine, pi = ctx.cardOwner;
    return gleichviele(engine, pi)
      ? frei(ctx, 'ablage') && S.etwasSpielbar(engine, pi)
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

    // Galerie nur der Ablagekarten, die JETZT wirklich spielbar sind; die Wahl wird direkt ausgespielt.
    if (!frei(ctx, 'ablage')) return false;
    const liste = S.kandidaten(engine, pi);
    if (!liste.length) return false;
    const gewaehlt = await engine.promptGeneric(pi, {
      type: 'cardGallery', searchPile: 'discard', title: CARD_NAME, cards: liste.map(name => ({ name, source: 'discard' })),
      description: 'Choose a card to play from your discard pile. Its level and/or Cost is doubled.', cancellable: true,
    });
    const name = gewaehlt?.cardName;
    if (!liste.includes(name)) return false;
    const weg = await waehleWeg(engine, pi, name, S.wege(engine, pi, name));
    if (!weg) return false;
    stempeln(ctx, 'ablage');
    await T.zeige(engine, 'scales', { from: T.ort(engine, inst), pl: pi, art: 'play' }, 800);
    // Ausgespielt wird NACH dieser Aktivierung über den normalen Spielweg (server.js `waageSpieleAusfuehren`).
    (gs._waageSpiele || (gs._waageSpiele = [])).push({ ...weg, pi, name, sperre: ctx.zweitesMal ? null : sperre(inst, 'ablage') });
    engine.log('talisman', { player: ps.username, card: CARD_NAME, what: `plays ${name} from the discard pile` });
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

  // ★ CPU-Lücke (siehe `_cpu-leitplanken.js`): wer Rails für ein Deck mit dieser Karte baut, muss sie behandeln.
  cpuLuecke: 'Die CPU spielt NIE aus der Ablage (Kartenwahl: `_scales-spiel-shared.kandidaten`, Ziel: `wege`); Ziehen/Abwerfen wählt sie nach Daumenregel und hält nicht bewusst gleich viele Handkarten.',

  cpuCanActivateEquip(engine, cpuIdx) { return !gleichviele(engine, cpuIdx); },
};
