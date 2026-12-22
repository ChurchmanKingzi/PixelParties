// ═══════════════════════════════════════════
//  CARD EFFECT: "Lunatic Cycle - Gibbous Moon"
//  Artifact (Equipment, Cost 12, Lunatic)
//
//  Play condition: ≥1 "Lunatic Cycle - Half Moon"
//  on the board (either side).
//  Equip to a Hero you control → that Hero is
//  unaffected by negative status effects.
//
//  Uses the standard `negative_status_immune`
//  buff (engine enforces it in addHeroStatus).
//  Granted permanent on play / game-start, and
//  cleared when this equip leaves — but only if
//  no OTHER Gibbous Moon still hosts the buff on
//  that Hero, and only if WE were its source (so
//  a Divine-Gift-of-Coolness immunity isn't
//  stripped).
// ═══════════════════════════════════════════

const { lunaticCycleCountByName } = require('./_lunatic-shared');
const { getNegativeStatuses } = require('./_hooks');

const CARD_NAME = 'Lunatic Cycle - Gibbous Moon';
const PREREQ = 'Lunatic Cycle - Half Moon';
const BUFF = 'negative_status_immune';

async function grant(ctx) {
  const engine = ctx._engine;
  // Styx 28.9.: Held auf der Brettseite; Quelle ist der Kontrolleur.
  const pi = ctx.cardHeroOwner ?? ctx.cardOwner;
  const hi = ctx.card.heroIdx;
  const hero = engine.gs.players[pi]?.heroes?.[hi];
  if (!hero?.name || hero.hp <= 0) return;
  if (hero.buffs?.[BUFF]) return; // already immune (any source)
  // v1067: Quelle ist Pflicht (siehe _affected-shared). Hier der eigene
  // Held — die Klausel loest damit korrekt KEINEN Gegner-Trigger aus.
  await engine.actionAddBuff(hero, pi, hi, BUFF, { source: CARD_NAME, sourceOwner: ctx.cardOwner, permanent: true });
  // Mirror Divine Gift of Coolness: clear any negatives already on it.
  try {
    await engine.cleanseHeroStatuses(hero, pi, hi, getNegativeStatuses(), CARD_NAME, { sourceOwner: ctx.cardOwner, _wInst: ctx.card?.id });   // Engine-direkt 1.12.2026: Quelle
  } catch { /* cleanse is best-effort */ }
}

module.exports = {
  // Ausdrückliche Seitenbindung des Kartentexts („… a Hero you control“): CARD_API `equipOwnSideOnly`. `canEquipToHero` allein bindet nicht mehr an die eigene Seite.
  equipOwnSideOnly: true,
  isEquip: true,
  activeIn: ['support'],

  canEquipToHero(gs, playerIdx, heroIdx, engine) {
    return lunaticCycleCountByName(engine, PREREQ) >= 1;
  },

  hooks: {
    onPlay: (ctx) => grant(ctx),
    onGameStart: (ctx) => grant(ctx),
    onCardLeaveZone: (ctx) => {
      if (ctx.fromZone !== 'support') return;
      if ((ctx.fromOwner !== ctx.cardOwner && ctx.fromOwner !== ctx.cardHeroOwner)   // Styx 28.9.: Brettseite
        || ctx.fromHeroIdx !== ctx.card.heroIdx
        || ctx.fromZoneSlot !== ctx.card.zoneSlot) return;
      const engine = ctx._engine;
      const pi = ctx.cardHeroOwner ?? ctx.cardOwner;   // Styx 28.9.: Brettseite des Helden
      const hi = ctx.card.heroIdx;
      const hero = engine.gs.players[pi]?.heroes?.[hi];
      if (!hero) return;
      // Another Gibbous Moon still on this Hero? Keep the buff.
      const another = (engine.cardInstances || []).some(c =>
        c && c.id !== ctx.card.id && c.name === CARD_NAME
        && c.zone === 'support' && !c.faceDown && c.owner === pi && c.heroIdx === hi);
      if (another) return;
      // Only strip the buff if WE were its source.
      if (hero.buffs?.[BUFF]?.source === CARD_NAME) {
        delete hero.buffs[BUFF];   // engine-direkt-ok: Aufräumen — der eigene Buff fällt mit der Ausrüstung (kein Effekt auf den Helden)
        engine.sync();
      }
    },
  },
};
