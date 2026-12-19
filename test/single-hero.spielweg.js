'use strict';
// Hilfsprozess zu `single-hero.test.js` (kein eigener Test): Modus „Single Hero“ über die echten Wege aus server.js (Simulationsmodus ohne Serverstart).
// Eigener Prozess, weil der geladene Server Zeitgeber offen hält. Gibt eine Zeile `ERGEBNIS {…}` aus.
const path = require('path');
process.env.PP_ST_SIM = '1';
if (!process.env.NODE_ENV) process.env.NODE_ENV = 'production';
const log = console.log;
console.log = () => {};
console.warn = () => {};
const srv = require(path.join(__dirname, '..', 'server.js'));
const SH = require(path.join(__dirname, '..', 'public', 'single-hero.js'));

const raum = (decks, singleHero) => ({
  id: 'sh-' + Math.random().toString(36).slice(2, 8), host: 'a', hostId: 'a', type: 'unranked', format: 1, winsNeeded: 1, setScore: [0, 0],
  players: [{ username: 'A', userId: 'cpu-train-a', socketId: null, deckId: 'x' }, { username: 'B', userId: 'cpu-train-b', socketId: null, deckId: 'y' }],
  spectators: [], status: 'waiting', gameState: null, singleHero,
  _currentDecks: decks.map(d => JSON.parse(JSON.stringify({ mainDeck: d.mainDeck, heroes: d.heroes, potionDeck: d.potionDeck || [], sideDeck: d.sideDeck || [], skins: {} }))),
});

(async () => {
  const alle = srv.loadSampleDecks();
  const sauber = alle.filter(d => d.mainDeck.length === 60 && !SH.bannedInDeck(d).length);
  const gebannt = alle.find(d => SH.bannedInDeck(d).length);
  const a = sauber.find(d => d.name === 'Heal Burn') || sauber[0], b = sauber.find(d => d.name === 'Big Stomp!') || sauber[1];
  const out = { sauber: sauber.length, gebannt: gebannt ? gebannt.name : null };

  // Aufbau: nur die Mitte geladen
  const r = raum([a, b], true);
  await srv.skillTestHandlers.setupGameState(r);
  out.flag = r.gameState.singleHero;
  out.helden = r.gameState.players.map(ps => ps.heroes.map(h => h.name || null));
  out.faehigkeiten = r.gameState.players.map(ps => ps.abilityZones.map(z => z.flat().length));
  out.mitteHeld = [a.heroes[1].hero, b.heroes[1].hero];
  out.hp = r.gameState.players.map(ps => ps.heroes.map(h => h.hp));

  // Gebanntes Deck startet nicht (beide Plätze), im Normalmodus schon
  if (gebannt) {
    for (const sitz of [0, 1]) {
      const rr = raum(sitz === 0 ? [gebannt, a] : [a, gebannt], true);
      try { await srv.skillTestHandlers.setupGameState(rr); out['gebannt' + sitz] = 'kein Fehler'; } catch (e) { out['gebannt' + sitz] = e.singleHeroBanned ? { seat: e.singleHeroBanned.seat, cards: e.singleHeroBanned.cards } : 'anderer Fehler: ' + e.message; }
    }
    const rn = raum([gebannt, a], false);
    await srv.skillTestHandlers.setupGameState(rn);
    out.normalHelden = rn.gameState.players[0].heroes.map(h => h.name || null).length;
    out.normalFlag = rn.gameState.singleHero;
  }

  // Eine komplette CPU-Partie
  const rec = await Promise.race([srv.runHeadlessTrainingGame(a, b, 0, { singleHero: true }), new Promise(res => setTimeout(() => res('ZEIT'), 150000))]);
  out.partie = typeof rec === 'string' ? rec : { outcome: rec.outcome, reason: rec.reason };
  log('ERGEBNIS ' + JSON.stringify(out));
  process.exit(0);
})().catch(e => { log('ERGEBNIS ' + JSON.stringify({ fehler: String(e && e.stack || e) })); process.exit(1); });
