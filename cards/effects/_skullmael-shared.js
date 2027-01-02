'use strict';
// Skeleton King Skullmael — DAUERWIRKUNG (Spielgestalter 22.12.2026): solange ein aus der Ablage beschworener, wirksamer Skullmael auf dem Brett liegt, dürfen alle „Skeleton"-Creatures
// desselben Kontrolleurs, die aus der Ablage beschworen wurden, im Zug ihrer Beschwörung handeln und sind nicht durch Necromancy negiert — auch die VOR ihm beschworenen.
// Geht er (oder wird er negiert), endet beides: die Necromancy-Negation gilt für ihren Rest wieder. Aufruf: Engine `runHooks` (Ankunft/Abgang) und `sync()`.
const { anyName } = require('./_alias-name');
const { isSkeletonCreature } = require('./_skeleton-shared');

const NAME = 'Skeleton King Skullmael';
const BUFF = 'necromancy_negated';

const ausAblage = (inst) => !!inst.counters?._summonedFromDiscard;
const seiteVon = (inst) => inst.controller ?? inst.owner;

/** Wirkt dieser Skullmael gerade? */
function wirkt(engine, inst) {
  return inst.name === NAME && inst.zone === 'support' && !inst.faceDown && ausAblage(inst) && engine.liegtInZone(inst) && !engine.isCreatureEffectSuppressed(inst);
}

function anlegen(engine, inst) {
  const c = inst.counters;
  const marke = { haste: !c._hasHaste, ...(typeof c._hasHaste === 'string' ? { eigene: c._hasHaste } : {}) };   // `eigene`: Marke der Karte selbst (Coreling, SnowItAll), kommt danach zurück
  c._hasHaste = true;
  const buff = c.buffs?.[BUFF];
  if (buff) {
    delete c.buffs[BUFF];   // engine-direkt-ok: Skullmael hebt die Necromancy-Negation auf, solange er liegt
    // eine zweite Negation (anderer Quelle) bleibt bestehen
    if (!Object.values(c.buffs).some(b => (b?.clearCountersOnExpire || []).includes('negated'))) delete c.negated;   // engine-direkt-ok: siehe oben
    marke.buff = buff;
  }
  c._skullmaelAura = marke;
  engine.log('skullmael_aura', { player: engine.gs.players[seiteVon(inst)]?.username, creature: inst.name, unsickened: true, unNegated: !!marke.buff });
}

function abnehmen(engine, inst) {
  const c = inst.counters, marke = c._skullmaelAura;
  delete c._skullmaelAura;
  if (marke.haste) delete c._hasHaste; else if (marke.eigene) c._hasHaste = marke.eigene;
  if (marke.buff && (marke.buff.expiresAtTurn == null || engine.gs.turn < marke.buff.expiresAtTurn)) {
    c.buffs = c.buffs || {};
    c.buffs[BUFF] = marke.buff;   // engine-direkt-ok: die Necromancy-Negation gilt für ihren Rest wieder
    c.negated = 1;                // engine-direkt-ok: siehe oben
  }
}

/** Wirkung mit dem Brett abgleichen. */
function abgleichen(engine) {
  if (!engine.cardInstances.some(c => c.zone === 'support' && (c.name === NAME || c.counters?._skullmaelAura))) return;
  const seiten = new Set(engine.cardInstances.filter(c => wirkt(engine, c)).map(seiteVon));
  for (const inst of engine.cardInstances) {
    if (inst.zone !== 'support' || !inst.counters) continue;
    const soll = seiten.has(seiteVon(inst)) && !inst.faceDown && inst.name !== NAME && ausAblage(inst) && anyName(inst, (n) => isSkeletonCreature(n, engine));
    if (soll && !inst.counters._skullmaelAura) anlegen(engine, inst);
    else if (!soll && inst.counters._skullmaelAura) abnehmen(engine, inst);
  }
}

module.exports = { abgleichen, NAME };
