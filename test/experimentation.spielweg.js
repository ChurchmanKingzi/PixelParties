'use strict';
// Hilfsprozess zu `experimentation.test.js` (kein eigener Test): spielt Experimentation über den echten `doPlaySpell` aus server.js (Simulationsmodus, kein Serverstart) und gibt
// den Stand als eine Zeile `ERGEBNIS {…}` aus. Eigener Prozess, weil der geladene Server Zeitgeber offen hält.
const { neu, H, log } = require('./spell-level-spielweg.spielweg.js');

const MA = { 0: ['Magic Arts'] };   // Held 0 mit Magic Arts 1 (Zusatzaktion), sonst ohne

function szene({ deck, abil = MA, antwort = null } = {}) {
  const t = neu({ handA: ['Experimentation'], deckA: deck, abilA: abil, phase: 3 });
  t.events = [];
  t.e._broadcastEvent = (n, d) => t.events.push({ n, ...d });
  const alt = t.antwort;
  t.antwort = (pi, cfg) => (antwort ? antwort(t, pi, cfg, alt) : alt(pi, cfg));
  return t;
}
const zustand = (t, extra = {}) => ({
  deckA: [...t.ps.mainDeck], handA: [...t.ps.hand], ablageA: [...t.ps.discardPile], goldA: t.ps.gold,
  fragen: t.fragen.map(f => f.titel + '/' + f.typ), hopt: t.gs.hoptUsed['experimentation:0'] ?? null, zug: t.gs.turn,
  ausruestung: t.e.cardInstances.filter(c => c.name === 'Diver Helmet').map(c => ({ zone: c.zone, owner: c.owner, hi: c.heroIdx, slot: c.zoneSlot })),
  mitte: t.events.filter(e => ['mill_center_reveal', 'mill_center_flip', 'mill_center_release', 'play_experimentation'].includes(e.n)).map(e => e.n + ':' + (e.kind || e.cardNames?.[0] || e.cardName) + ':' + (e.dest || '') + (e.faceDown ? ':verdeckt' : '')),
  spielbar: require('../cards/effects/experimentation.js').spellPlayCondition(t.gs, 0, t.e), ...extra,
});
const spielen = async (t) => { const r = await H.doPlaySpell(t.room, 0, { cardName: 'Experimentation', handIndex: 0, heroIdx: 0 }); await t.e._runPostChainActions(); return r; };
const oben = (tt, pi, cfg, alt) => (cfg?.type === 'confirm' && cfg?._topOrBottom ? { confirmed: true } : alt(pi, cfg));
const unten = (tt, pi, cfg, alt) => (cfg?.type === 'confirm' && cfg?._topOrBottom ? null : alt(pi, cfg));

const SZENEN = {
  // Normal-Artifact (Treasure Chest: +10 Gold): sofort gratis gespielt, ohne Rückfrage, Ablage; nicht auf die Hand
  artefaktNormal: async () => { const t = szene({ deck: ['Treasure Chest', 'Quick Attack'] }); const r = await spielen(t); return zustand(t, { gespielt: r }); },
  // Equipment (Diver Helmet): sofort an einen Helden (Platzwahl beantwortet)
  artefaktEquip: async () => {
    const t = szene({ deck: ['Diver Helmet', 'Quick Attack'], antwort: (tt, pi, cfg, alt) => (cfg?.type === 'zonePick' ? { owner: 0, heroIdx: 1, slotIdx: 0 } : alt(pi, cfg)) });
    const r = await spielen(t); return zustand(t, { gespielt: r });
  },
  // Kein Artifact: oben / unten (Wahl)
  keinArtefaktOben: async () => { const t = szene({ deck: ['Quick Attack', 'Treasure Chest'], antwort: oben }); await spielen(t); return zustand(t); },
  keinArtefaktUnten: async () => { const t = szene({ deck: ['Quick Attack', 'Treasure Chest'], antwort: unten }); await spielen(t); return zustand(t); },
  // Artifact, das nicht spielbar ist (Reaction ohne proactivePlay): wie ein Nicht-Artifact → oben/unten
  unspielbaresArtefakt: async () => { const t = szene({ deck: ['Boots of Hermes', 'Treasure Chest'], antwort: unten }); await spielen(t); return zustand(t); },
  // Equipment-Platzwahl abgebrochen → wie unspielbar: oben/unten, nichts ausgerüstet
  equipAbgebrochen: async () => { const t = szene({ deck: ['Diver Helmet', 'Quick Attack'], antwort: (tt, pi, cfg, alt) => (cfg?.type === 'zonePick' ? { cancelled: true } : unten(tt, pi, cfg, alt)) }); await spielen(t); return zustand(t); },
  // Zusatzaktion je Held: Magic Arts ≥ 1
  zusatzaktion: async () => {
    const sk = require('../cards/effects/experimentation.js');
    const mit = szene({ deck: ['Quick Attack'] }), ohne = szene({ deck: ['Quick Attack'], abil: {} });
    return { mitMA: sk.inherentAction(mit.gs, 0, 0, mit.e), anderer: sk.inherentAction(mit.gs, 0, 1, mit.e), ohneMA: sk.inherentAction(ohne.gs, 0, 0, ohne.e), ohneHeld: sk.inherentAction(mit.gs, 0, -1, mit.e) };
  },
  // leeres Deck: nicht spielbar
  leeresDeck: async () => { const t = szene({ deck: [] }); return { spielbar: require('../cards/effects/experimentation.js').spellPlayCondition(t.gs, 0, t.e) }; },
};
module.exports = { SZENEN };

if (require.main === module) {
  (async () => {
    const nur = process.argv[2], out = {};
    for (const [name, f] of Object.entries(SZENEN)) { if (nur && nur !== name) continue; try { out[name] = await f(); } catch (e) { out[name] = { fehler: String((e && e.stack) || e) }; } }
    log('ERGEBNIS ' + JSON.stringify(out));
    process.exit(0);
  })();
}
