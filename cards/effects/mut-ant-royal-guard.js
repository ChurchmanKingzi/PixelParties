// ═══════════════════════════════════════════
//  CARD EFFECT: "Mut-Ant Royal Guard"
//  Creature (Surprise) — Summoning Magic Lv3, 50 HP, PP MBS1, Mut-Ants
//
//  „Activate this Surprise when a "Mut-Ant" Hero or Creature you control would take any damage. Reduce that damage
//   by 50 and place this Creature into one of the user's free Support Zones. You may once per turn deal 10 damage to
//   a target."
//
//  • „any damage": auch Eigenschaden, Gift/Brand-Ticks und True Damage (`firesOnEveryDamage`). Unreduzierbaren
//    Schaden senkt er nicht, betritt aber trotzdem das Brett (Warnungsprinzip).
//  • Aufstellung in eine freie Zone des Nutzers macht die Engine (Creature-Surprise, wie Pure Advantage Camel).
// ═══════════════════════════════════════════

'use strict';

const shared = require('./_mut-ant-shared');

const CARD_NAME = 'Mut-Ant Royal Guard';
const SENKUNG = 50;
const SCHADEN = 10;
const SCHILD_MS = 600;
const KLAUE_MS = 450;

/** Gehört das Ziel (Held oder Kreatur) zu den Mut-Ants, die `ownerIdx` kontrolliert? */
function eigenerMutAnt(engine, ownerIdx, t) {
  if (!t) return false;
  if (t.kind === 'hero') {
    const h = engine.gs.players[t.owner]?.heroes?.[t.heroIdx];
    return shared.istMutAnt(engine, h?.name) && engine.heroSideOf(t.owner, h) === ownerIdx;
  }
  const inst = t.inst;
  return shared.istMutAnt(engine, inst?.name) && (inst.controller ?? inst.owner) === ownerIdx;
}

module.exports = {
  isSurprise: true,
  firesOnAnyDamageTarget: true,
  firesOnEveryDamage: true,
  activeIn: ['support'],
  creatureEffect: true,
  requiresTarget: true,

  surpriseTrigger: (gs, ownerIdx, heroIdx, sourceInfo, engine) =>
    (sourceInfo?.damageAmount || 0) > 0 && eigenerMutAnt(engine, ownerIdx, sourceInfo?.damageTarget),

  /** Ohne eintreffenden Schaden bleibt nur das Platzieren: Cute Spider löscht die Karte danach (nichts geschieht, Entscheidung 236, Spielgestalter 26.12.2026), sonst braucht der Nutzer eine freie Support Zone. */
  canTelekinesisActivate: (engine, pi, nutzer, opts = {}) => !opts.ausAblage && require('./_biomancy-shared').platzFuerNutzer(engine, nutzer),

  onSurpriseActivate: async (ctx, sourceInfo) => {
    const engine = ctx._engine;
    const t = sourceInfo?.damageTarget;
    if (t) {
      const ziel = t.kind === 'hero' ? { owner: t.owner, heroIdx: t.heroIdx, zoneSlot: -1 }
        : { owner: engine.physicalSide(t.inst), heroIdx: t.heroIdx, zoneSlot: t.slotIdx };
      shared.bild(engine, 'mut_schild', { owner: ctx.cardHeroOwner ?? ctx.cardOwner, heroIdx: ctx.cardHeroIdx, zoneSlot: -1 }, [ziel]);
      await engine._delay(SCHILD_MS - 150);
    }
    return { damageReduced: SENKUNG };
  },

  canActivateCreatureEffect() { return true; },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const ziel = await shared.waehleZiel(ctx, { schaden: SCHADEN, titel: CARD_NAME, text: (n) => `Deal ${n} damage to a target.` });
    if (!ziel) return false;
    shared.bild(engine, 'mut_klaue', ctx.card, [shared.zielPlatz(ziel)]);
    await engine._delay(KLAUE_MS - 150);
    await shared.trifft(ctx, ziel, SCHADEN);
    engine.sync();
    return true;
  },

  cpuResponse(engine, kind, payload) {
    if (kind !== 'effectTarget' || !engine.isPuzzle || payload?.config?.title !== CARD_NAME) return undefined;
    return shared.cpuZiel(engine, payload, SCHADEN);
  },

  _test: { eigenerMutAnt },
};
