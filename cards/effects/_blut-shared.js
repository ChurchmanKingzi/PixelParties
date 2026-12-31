// ═══════════════════════════════════════════
//  SHARED: Blut-Karten (PP MBS1) — Saint Gwen, Blood Potion, Ritual Animal, Gwen's Altar
//
//  Opfern: Kandidaten aus `getSacrificableCreatures` (Cardinal Beasts, Tokens-Verbote …), als Ziele zum Anklicken.
//  „not summoned this turn" = `inst.turnPlayed !== gs.turn` (überall so).
// ═══════════════════════════════════════════

/** Opferkandidaten als Brett-Ziele. `filter(inst)` engt ein. */
function opferZiele(engine, pi, quelle, filter = null) {
  return engine.getSacrificableCreatures(pi, { quelle })
    .filter(c => !filter || filter(c.inst))
    .map(c => {
      const seite = engine.physicalSide(c.inst);
      return { id: `equip-${seite}-${c.inst.heroIdx}-${c.inst.zoneSlot}`, type: 'equip', owner: seite, heroIdx: c.inst.heroIdx,
        slotIdx: c.inst.zoneSlot, cardName: c.inst.name, cardInstance: c.inst };
    });
}

/** Opfert die gewählte Creature (ein Opfer-Ereignis); true, wenn sie wirklich weg ist. */
async function opfere(engine, pi, inst, quelle, heroIdx) {
  return !!(await engine.opferEreignis(pi, () => engine.opfereKreatur(inst, { name: quelle, owner: pi, ...(heroIdx >= 0 ? { heroIdx } : {}) })));
}

/** Zonen-Bild (`app-fx-155.jsx`). Sim/Schnelllauf: keins. */
async function zeige(engine, was, daten, ms) {
  if (engine._inMctsSim || engine._fastMode) return;
  engine._broadcastEvent('play_blut_fx', { was, ...daten });
  if (ms) await engine._delay(ms);
}

const ortHeld = (owner, heroIdx) => ({ owner, heroIdx, zoneSlot: -1 });
const ortInst = (engine, inst) => ({ owner: engine.physicalSide(inst), heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot });

module.exports = { opferZiele, opfere, zeige, ortHeld, ortInst };
