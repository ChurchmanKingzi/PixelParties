'use strict';
// Hilfsprozess zu `gloomy-village.test.js` (kein eigener Test): spielt Gloomy Village über den echten `doPlaySpell` aus server.js (Simulationsmodus) und löst das Zugende
// über die echten Zugende-Haken der Engine aus (`runHooks('onTurnEnd', …)`, wie `_switchTurnInner`). Gibt den Stand als eine Zeile `ERGEBNIS {…}` aus. Eigener Prozess, weil der
// geladene Server Zeitgeber offen hält.
const { neu, H, log } = require('./spell-level-spielweg.spielweg.js');
const AREA = 'Gloomy Village';

function szene({ board = {}, hand = {}, aktiv = 0, antwort = null, kristalle = true } = {}) {
  const t = neu({ handA: hand[0] || [], handB: hand[1] || [], abilA: { 0: ['Decay Magic'] }, phase: 3 });
  t.events = [];
  t.e._broadcastEvent = (n, d) => t.events.push({ n, ...d });
  t.gs.activePlayer = aktiv;
  // Gloomy Village liegt in der Area Zone von Spieler 0
  t.gs.areaZones[0].push(AREA); const a = t.e._trackCard(AREA, 0, 'area', -1, -1); a.zone = 'area';
  const stelle = (pi, liste) => liste.forEach(([name, hi, si]) => { t.gs.players[pi].supportZones[hi][si] = [name]; const i = t.e._trackCard(name, pi, 'support', hi, si); i.turnPlayed = t.gs.turn; });
  stelle(0, board[0] || []); stelle(1, board[1] || []);
  // Opferwahl: die ersten `minRequired` angebotenen Ziele (Hand-Ersatz zuerst, wenn `handZuerst`); Rest wie in `neu`
  const alt = t.e._promptEffectTargetKern;
  t.e._promptEffectTargetKern = async (pi, valid, cfg) => {
    const opf = (valid || []).filter(v => v.type === 'equip' || v.type === 'hand');
    if (opf.length && opf.length === (valid || []).length) {
      const reihe = opf.slice().sort((x, y) => (t.handZuerst ? (y.type === 'hand') - (x.type === 'hand') : 0));
      return reihe.slice(0, cfg?.minRequired || 1).map(z => z.id);
    }
    return alt(pi, valid, cfg);
  };
  if (antwort) { const a0 = t.antwort; t.antwort = (pi, cfg) => antwort(t, pi, cfg, a0); }
  return t;
}
const kreaturen = (t, pi) => { const o = []; t.gs.players[pi].supportZones.forEach((h, hi) => h.forEach((z, si) => { if (z.length) o.push(z[0] + '@' + hi + si); })); return o; };
const zustand = (t, extra = {}) => ({
  brettA: kreaturen(t, 0), brettB: kreaturen(t, 1), ablageA: [...t.ps.discardPile], ablageB: [...t.pb.discardPile], handA: [...t.ps.hand], goldA: t.ps.gold,
  geopfertA: t.ps._creaturesSacrificedThisTurn || 0, geopfertB: t.pb._creaturesSacrificedThisTurn || 0,
  schlurf: t.events.filter(e => e.n === 'play_gloomy_schlurf').map(e => ({ n: e.cardName, o: e.owner, h: e.heroIdx, z: e.zoneSlot, d: e.discardOwner })),
  fragen: t.fragen.map(f => f.titel + '/' + f.typ), ...extra,
});
const zugEnde = async (t) => { await t.e.runHooks('onTurnEnd', { turn: t.gs.turn, activePlayer: t.gs.activePlayer }); await t.e._runPostChainActions?.(); };
const VIER = [['Bird', 0, 0], ['Royal Corgi', 0, 1], ['Mimic', 0, 2], ['Sky Shaman', 1, 0]];

const SZENEN = {
  // Zugende von Spieler 0 mit 4 Kreaturen: 2 werden geopfert (zählt als Opfer), 2 bleiben
  vierKreaturen: async () => { const t = szene({ board: { 0: VIER } }); await zugEnde(t); return zustand(t); },
  // genau 2: nichts
  zweiKreaturen: async () => { const t = szene({ board: { 0: VIER.slice(0, 2) } }); await zugEnde(t); return zustand(t); },
  // der Zugspieler ist Spieler 1: seine Kreaturen werden geopfert, die von Spieler 0 nicht
  zugSpielerB: async () => { const t = szene({ board: { 0: VIER, 1: VIER.slice(0, 3) }, aktiv: 1 }); await zugEnde(t); return zustand(t); },
  // Chosen Sacrifice in der Hand springt ein (ersetzt eine Brett-Kreatur), danach wird weiter gewählt
  chosenSacrifice: async () => {
    const t = szene({ board: { 0: VIER }, hand: { 0: ['Chosen Sacrifice'] } });
    t.handZuerst = true;
    t.e._trackCard('Chosen Sacrifice', 0, 'hand', -1, -1);   // Hand-Ersatz: die Handkarte braucht ihre Instanz
    await zugEnde(t);
    return zustand(t);
  },
  // Diver Helmet: Kreaturen im Helden-Zonenbereich sind unaffected — nur die Kreaturen des anderen Helden werden geopfert
  diverHelmet: async () => {
    const t = szene({ board: { 0: [['Bird', 0, 0], ['Royal Corgi', 0, 1], ['Mimic', 1, 0], ['Sky Shaman', 1, 1]] } });
    t.gs.players[0].supportZones[0][2] = ['Diver Helmet']; const h = t.e._trackCard('Diver Helmet', 0, 'support', 0, 2); h.turnPlayed = 0;
    await zugEnde(t);
    return zustand(t);
  },
  // zwei Gloomy Village: das zweite Zugende-Fenster findet nichts mehr
  zweiAreas: async () => {
    const t = szene({ board: { 0: VIER } });
    t.gs.areaZones[0].push(AREA); const a = t.e._trackCard(AREA, 0, 'area', -1, -1); a.zone = 'area';
    await zugEnde(t);
    return zustand(t);
  },
  // die Area liegt nicht mehr (Karte in der Hand/Ablage): keine Wirkung
  ohneArea: async () => { const t = szene({ board: { 0: VIER } }); t.gs.areaZones[0].length = 0; t.e.cardInstances.filter(c => c.name === AREA).forEach(c => { c.zone = 'discard'; }); await zugEnde(t); return zustand(t); },
  // Die Karte wird gewirkt (echtes doPlaySpell) und legt sich in die Area Zone
  gewirkt: async () => {
    const t = neu({ handA: [AREA], abilA: { 0: ['Decay Magic'] }, phase: 3 });
    const r = await H.doPlaySpell(t.room, 0, { cardName: AREA, handIndex: 0, heroIdx: 0 });
    await t.e._runPostChainActions();
    return { gespielt: r, area: [...t.gs.areaZones[0]], handA: [...t.ps.hand] };
  },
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
