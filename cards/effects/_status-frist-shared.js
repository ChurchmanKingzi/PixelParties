// ═══════════════════════════════════════════
//  SHARED: Fristen weitergegebener Status an CREATURES (Tea, Cactus Creature, Reflection)
//
//  Am Hero steht die Frist im Status selbst (`expiresAtTurn`, `duration`), an einer Creature ist der Status nur ein Zähler; seine Frist
//  hängt an einem Buff mit `clearCountersOnExpire`. Wer einen Status an eine Creature weitergibt, meldet sie hier an, sonst endet er nie.
// ═══════════════════════════════════════════

/** Dauer/Ablauf eines Kreaturen-Status: Begleitzähler `<status>Duration` bzw. der Buff, der den Zähler beim Ablauf löscht (`actionNegateCreature`). */
function kreaturStatusDaten(inst, key) {
  const d = {};
  if (inst.counters[key + 'Duration'] > 1) d.duration = inst.counters[key + 'Duration'];
  if (inst.counters[key + 'UntilDamaged']) d.untilDamaged = true;
  if (key === 'stunned') { if (inst.counters._petrified || inst.counters._baihuPetrify) d._petrified = true; if (inst.counters.stunnedAppliedByCard) d.appliedByCard = inst.counters.stunnedAppliedByCard; }
  for (const b of Object.values(inst.counters.buffs || {})) {
    if (!b?.clearCountersOnExpire?.includes(key) || typeof b.expiresAtTurn !== 'number') continue;
    if (d.expiresAtTurn !== undefined && d.expiresAtTurn >= b.expiresAtTurn) continue;
    d.expiresAtTurn = b.expiresAtTurn; d.expiresForPlayer = b.expiresForPlayer;
    if (b.fristBeginn) d.fristBeginn = true; else delete d.fristBeginn;
  }
  return d;
}

// Diese Kreaturen-Status zählen die Runden selbst herunter bzw. bleiben, bis sie geheilt werden; alle übrigen brauchen am Ziel einen eigenen Ablauf.
const KREATUR_LAEUFT_SELBST = ['frozen', 'stunned', 'burned', 'poisoned', 'bleeding'];

/** Ablauf eines weitergegebenen Status an einer Kreatur anmelden (Buff ohne eigene Wirkung, der beim Ablauf die Zähler löscht). Ohne mitgebrachte Frist: Ende des nächsten eigenen Zugs ihres Kontrolleurs, je Dauer. */
function kreaturAblauf(engine, inst, key, daten, { dauerZaehlt = false } = {}) {
  if (KREATUR_LAEUFT_SELBST.includes(key) || daten.permanent || !inst.counters?.[key]) return;
  const gs = engine.gs;
  const ctrl = inst.controller ?? inst.owner;
  const bis = typeof daten.expiresAtTurn === 'number'
    ? { expiresAtTurn: daten.expiresAtTurn, expiresForPlayer: daten.expiresForPlayer, ...(daten.fristBeginn ? { fristBeginn: true } : {}) }
    : { expiresAtTurn: gs.turn + (gs.activePlayer === ctrl ? 1 : 2) + 2 * (Math.max(1, key === 'negated' && !dauerZaehlt ? 1 : (daten.duration || 1)) - 1), expiresForPlayer: engine.opponentOf(ctrl) };
  if (!inst.counters.buffs) inst.counters.buffs = {};
  inst.counters.buffs[`frist_${key}`] = {   // engine-direkt-ok: Buchführung des Ablaufs, der Status selbst ging durch `applyCreatureStatus`
    ...bis, source: 'status',
    clearCountersOnExpire: [key, ...['Cleansable', 'Duration', 'AppliedBy', 'AppliedByHero', 'AppliedByInst', 'AppliedByCard', 'AppliedTurn'].map(x => key + x)],
  };
}

module.exports = { kreaturStatusDaten, kreaturAblauf };
