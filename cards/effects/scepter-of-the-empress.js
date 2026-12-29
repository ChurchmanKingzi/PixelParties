// ═══════════════════════════════════════════
//  CARD EFFECT: "Scepter of The Empress"
//  Artifact (Equipment) — „Talismans of Fate" (PP MBS1)
//
//  "While you have exactly 3 cards in your hand, you may once per turn activate the once per turn effect of
//  another Artifact equipped to a Hero you control with a Cost of X or less an additional time. X is the number
//  of Artifacts with different names equipped to Heroes you control. For that activation only, ignore any
//  restriction that would require you to have a specific number of cards in your hand. You can only control 1
//  "Scepter of The Empress" at a time."
//
//  Die zweite Aktivierung verbraucht die eigene Sperre des Ziels nicht (wie Future Tech Mecha Pilot Heinz). Karten mit „You can only
//  activate … once per turn" (`hartEinmalProZug`: Mask of The High Priestess, Future Tech Fists) stehen nicht zur Wahl.
//  Die Handzahl-Bedingung des Ziels entfällt (`ctx.ohneHandZahl`); „gleich viele / verschieden viele Karten wie der Gegner" (Scales)
//  ist keine bestimmte Zahl und gilt weiter.
// ═══════════════════════════════════════════

const T = require('./_talisman-shared');
const { loadCardEffect } = require('./_loader');
const { getCardDB } = require('./_card-db');

const CARD_NAME = 'Scepter of The Empress';

const skriptVon = (inst) => loadCardEffect(inst.counters?._effectOverride || inst.name);

/** X: verschiedene Namen unter den angelegten Artifacts. */
const wert = (engine, pi) => new Set(T.angelegteArtefakte(engine, pi).map(i => i.name)).size;

function kontext(engine, ziel, pi) {
  return engine._createContext(ziel, { event: 'canEquipEffectCheck', aktivierender: pi, ohneHandZahl: true, zweitesMal: true });
}

function kandidaten(engine, pi, selbst) {
  const x = wert(engine, pi);
  return T.angelegteArtefakte(engine, pi).filter(i => {
    if (i.id === selbst?.id) return false;
    const s = skriptVon(i);
    if (!s?.equipEffect || !s.onEquipEffect || s.hartEinmalProZug) return false;
    const cd = engine.getEffectiveCardData(i) || getCardDB()[i.name];
    if ((cd?.cost || 0) > x) return false;
    if (engine.istKroneNegiert(i) || i.counters?.negated || i.counters?._effectLockedTurn === engine.gs.turn) return false;
    const seite = engine.physicalSide(i);
    const held = engine.gs.players[seite]?.heroes?.[i.heroIdx];
    if (!held?.name || held.hp <= 0) return false;
    if (!s.bypassHostStatusFilter && (held.statuses?.frozen || held.statuses?.stunned || held.statuses?.webbed)) return false;
    try { return !s.canActivateEquipEffect || !!s.canActivateEquipEffect(kontext(engine, i, pi)); } catch { return false; }
  });
}

module.exports = {
  // ★ CPU-Lücke (siehe `_cpu-leitplanken.js`): wer Rails für ein Deck mit dieser Karte baut, muss sie behandeln.
  cpuLuecke: 'Welchen Effekt sie ein zweites Mal auslöst, wählt die CPU mit der allgemeinen Zielwahl — ohne Bewertung des Effekts.',

  ...T.aktivierbar(3),
  ...T.nurEinmal(CARD_NAME),

  canActivateEquipEffect(ctx) {
    return T.handBedingung(ctx, 3) && kandidaten(ctx._engine, ctx.cardOwner, ctx.card).length > 0;
  },

  async onEquipEffect(ctx) {
    const engine = ctx._engine, pi = ctx.cardOwner, inst = ctx.card;
    const liste = kandidaten(engine, pi, inst);
    if (!liste.length) return false;
    const ids = new Set(liste.map(i => i.id));
    const ziele = require('./_equip-stack-shared').siebeZiele(engine, T.artefaktZiele(engine, pi), i => ids.has(i.id));   // je Karte: bei Darion teilen sie sich eine Zone
    const wahl = await engine.promptEffectTarget(pi, ziele, {
      title: CARD_NAME, description: 'Activate the once per turn effect of which Artifact an additional time?', confirmLabel: '👑 Activate',
      confirmClass: 'btn-success', maxTotal: 1, minRequired: 1, cancellable: true, autoConfirm: true, _skipSurpriseCheck: true,
    });
    const z = ziele.find(t => t.id === wahl?.[0]);
    if (!z) return false;
    const ziel = engine.stapelWahlFuer(z);
    await T.zeige(engine, 'scepter', { from: T.ort(engine, inst), targets: [T.ort(engine, ziel)] }, 700);
    const zctx = kontext(engine, ziel, pi);
    engine.log('talisman', { player: engine.gs.players[pi].username, card: CARD_NAME, what: `activated ${ziel.name} again` });
    const ergebnis = await engine._alsAkteur(zctx, () => skriptVon(ziel).onEquipEffect(zctx));
    engine.sync();
    return ergebnis !== false;
  },
};
