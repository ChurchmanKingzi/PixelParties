// ═══════════════════════════════════════════
//  CARD EFFECT: "Neurotoxic Mut-Ant"
//  Creature (Summoning Magic Lv2) — 30 HP, PP MBS1, Mut-Ants
//
//  „You may once per turn deal 10 damage to any target on the board and Stun it for 1 turn. Until the start of your
//   next turn, damage to targets you control cannot be reduced or negated by your effects. If one of your Heroes is
//   "Formikael, the Mut-Ant King", also inflict 1 Stack of Poison to the target hit by this effect, and damage to your
//   opponent's targets cannot be reduced or negated by their effects instead of damage to yours by your effects."
//
//  • Die Richtung (eigene oder gegnerische Ziele) steht mit dem Aktivieren fest (Spielgestalter 24.12.2026: „nur
//    Schutz am Ziel"). Verboten ist der Schutz am Ziel (Schilde, Senkungen, Negationen, Ambers „wird 0");
//    Erstrunden-Schutz und „unaffected by …" bleiben. Engine: `hebeSchadensSchutzAuf`.
//  • Reihenfolge wie im Text: erst Treffer, Stun und ggf. Gift, dann die Schutz-Aufhebung.
//  • Wird der Treffer abgewehrt, gibt es weder Stun noch Gift.
// ═══════════════════════════════════════════

'use strict';

const shared = require('./_mut-ant-shared');

const CARD_NAME = 'Neurotoxic Mut-Ant';
const SCHADEN = 10;
const GALLE_MS = 800;

module.exports = {
  activeIn: ['support'],
  creatureEffect: true,
  requiresTarget: true,

  canActivateCreatureEffect() { return true; },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const koenig = shared.hatKoenig(engine, pi);
    const ziel = await shared.waehleZiel(ctx, {
      schaden: SCHADEN, titel: CARD_NAME,
      text: (n) => (koenig ? `Deal ${n} damage, Stun and Poison a target.` : `Deal ${n} damage to a target and Stun it.`),
      extra: { appliesStatus: 'stunned' },
    });
    if (!ziel) return false;
    shared.bild(engine, koenig ? 'mut_galle_gift' : 'mut_galle', ctx.card, [shared.zielPlatz(ziel)]);
    await engine._delay(GALLE_MS - 200);
    const res = await shared.trifft(ctx, ziel, SCHADEN);
    if (!res?.cancelled) {
      if (ziel.type === 'hero') {
        const hero = engine.gs.players[ziel.owner]?.heroes?.[ziel.heroIdx];
        if (hero?.name && hero.hp > 0) {
          await engine.addHeroStatus(ziel.owner, ziel.heroIdx, 'stunned', { duration: 1, appliedBy: pi });
          if (koenig && hero.hp > 0) await engine.addHeroStatus(ziel.owner, ziel.heroIdx, 'poisoned', { addStacks: 1, appliedBy: pi });
        }
      } else if (ziel.cardInstance?.zone === 'support') {
        await engine.applyCreatureStatus(ziel.cardInstance, 'stunned', { sourceOwner: pi, duration: 1, source: CARD_NAME });
        if (koenig && ziel.cardInstance.zone === 'support') {
          await engine.applyCreatureStatus(ziel.cardInstance, 'poisoned', { stacks: 1, addStacks: true, sourceOwner: pi, source: CARD_NAME });
        }
      }
    }
    engine.hebeSchadensSchutzAuf(koenig ? engine.opponentsOf(pi) : [pi], pi);
    engine.log('mut_ant_neurotoxic', { player: engine.gs.players[pi]?.username, target: ziel.cardName, king: koenig });
    engine.sync();
    return true;
  },

  cpuResponse(engine, kind, payload) {
    if (kind !== 'effectTarget' || !engine.isPuzzle || payload?.config?.title !== CARD_NAME) return undefined;
    return shared.cpuZiel(engine, payload, SCHADEN);
  },
};
