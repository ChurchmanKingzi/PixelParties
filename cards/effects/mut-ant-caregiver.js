// ═══════════════════════════════════════════
//  CARD EFFECT: "Mut-Ant Caregiver"
//  Creature (Summoning Magic Lv1) — 30 HP, PP MBS1, Mut-Ants
//
//  „When you summon this Creature, you may immediately summon a "Mut-Ant King's Egg" from your hand or deck as an
//   additional Action, if possible. You may once per turn place 1 Incubation Counter onto a "Mut-Ant King's Egg"
//   you control."
//
//  • Jede Beschwörung zählt (auch „place"). Das Ei darf JEDER eigene Hero beschwören, der es kann (Spielgestalter
//    24.12.2026); „1 per game" prüft das Ei selbst.
// ═══════════════════════════════════════════

'use strict';

const shared = require('./_mut-ant-shared');

const CARD_NAME = 'Mut-Ant Caregiver';
const FUETTERN_MS = 650;

async function eiBeschwoeren(ctx) {
  const engine = ctx._engine;
  const pi = ctx.cardOwner;
  const cd = engine._getCardDB()[shared.EGG];
  const { collectHandAndDeck, summonZonesFor, pickZone, pickFromHandOrDeck } = require('./_of-kings-shared');
  if (!cd || engine._eintrittsLimitErreicht(shared.EGG, pi)) return false;
  const zonen = summonZonesFor(engine, pi, cd, { alsAktion: true, alleHelden: true });
  const quellen = collectHandAndDeck(engine, pi, c => c.name === shared.EGG);
  if (!zonen.length || !quellen.length) return false;
  const wahl = await pickFromHandOrDeck(engine, pi, quellen, {
    title: CARD_NAME, description: `Summon a "${shared.EGG}" from your hand or deck as an additional Action?`,
    confirmLabel: '🥚 Summon!', cancellable: true,
  });
  if (!wahl) return false;
  const zone = await pickZone(engine, pi, zonen, CARD_NAME, `Summon ${shared.EGG} with which Hero?`);
  if (!zone) return false;
  await engine.summonFromPile(pi, wahl.source, wahl.name, zone.heroIdx, zone.slotIdx, {
    source: CARD_NAME, sourceOwner: pi, alsZusatzaktion: true,
    ...(zone.owner != null && zone.owner !== pi ? { heldSeite: zone.owner } : {}),
  });
  engine.sync();
  return true;
}

module.exports = {
  activeIn: ['support'],
  creatureEffect: true,

  hooks: {
    onPlay: async (ctx) => {
      if (ctx._isMove || ctx._monstrosityCopy) return;
      if (!(await eiBeschwoeren(ctx))) return ctx._engine.summonEffektFizzelt?.(ctx.card, ctx.cardName, { stumm: true });
    },
  },

  canActivateCreatureEffect(ctx) { return shared.eier(ctx._engine, ctx.cardOwner).length > 0; },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const eier = shared.eier(engine, pi);
    if (!eier.length) return false;
    let ei = eier[0];
    if (eier.length > 1) {
      const { pickZone } = require('./_of-kings-shared');
      const zone = await pickZone(engine, pi, eier.map(e => ({ heroIdx: e.heroIdx, slotIdx: e.zoneSlot, owner: engine.physicalSide(e) })),
        CARD_NAME, `Feed which ${shared.EGG}?`);
      if (!zone) return false;
      ei = eier.find(e => e.heroIdx === zone.heroIdx && e.zoneSlot === zone.slotIdx && engine.physicalSide(e) === (zone.owner ?? pi)) || ei;
    }
    shared.bild(engine, 'mut_honig', ctx.card, [shared.kartenPlatz(engine, ei)]);
    await engine._delay(FUETTERN_MS - 100);
    shared.legeBrut(engine, ei, 1, CARD_NAME);
    return true;
  },

  cpuResponse(engine, kind, payload) {
    if (kind !== 'generic' || payload?.title !== CARD_NAME) return undefined;
    return require('./_of-kings-shared').ofKingsCpuAnswer(engine, kind, payload);
  },
};
