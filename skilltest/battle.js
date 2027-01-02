'use strict';
// ═══════════════════════════════════════════════════════════════════
//  SKILL TEST — KAMPFSTART UND SPIELENDE
//
//  Aus den fertigen Basen der Vorbereitung wird ein echter Spielzustand
//  für N Spieler gebaut (Identitäten wie im normalen Spiel über
//  `setupGameState`, Brett aus der Vorbereitung), die Engine gestartet
//  und der Round-Treiber (rounds.js) angeworfen.
// ═══════════════════════════════════════════════════════════════════

const Rules = require('../public/skilltest-rules.js');
const { CONFIG } = require('./config');
const rounds = require('./rounds');
const ext = require('./engine-ext');
const { getCardDB } = require('../cards/effects/_card-db');
const { K: ELO_K, placementDelta } = require('../placement-elo');

/** Startspieler: wer die meisten Karten recycelt hat; bei Gleichstand der Zufall. */
function pickStarter(prep) {
  const best = Math.max(...prep.players.map(p => p.recycled));
  const cands = prep.players.map((p, i) => ({ p, i })).filter(x => x.p.recycled === best).map(x => x.i);
  return cands[Math.floor(Math.random() * cands.length)];
}

/** Besetzte Hero-Zonen (links→rechts); nur sie gehen ins Spiel, Lücken fallen zusammen. */
function usedColumns(ps) { return [0, 1, 2].filter(hi => ps.heroes[hi]); }

/** Pseudo-Deck je Sitz, damit `setupGameState` Identität/Farbe/Avatar wie gewohnt aufbaut. */
function pseudoDeck(ps, cards) {
  return {
    mainDeck: [], potionDeck: [], sideDeck: [], skins: {},
    heroes: usedColumns(ps).map(hi => {
      const c = cards[ps.heroes[hi]] || {};
      return { hero: ps.heroes[hi], ability1: c.startingAbility1 || null, ability2: c.startingAbility2 || null };
    }),
  };
}

/** Brett der Vorbereitung in den Spielzustand schreiben (Reihenfolge der Spalten = Hero-Reihenfolge). */
function applyBoards(gs, prep, cards) {
  const stacks = prep.players.map(ps => Rules.abilityStacks(ps));
  prep.players.forEach((ps, seat) => {
    const p = gs.players[seat];
    const cols = usedColumns(ps);
    const pick3 = (arr, fill) => { const out = cols.map(hi => arr[hi]); while (out.length < 3) out.push(fill()); return out; };
    p.abilityZones = cols.map(hi => stacks[seat][hi].map(s => [...s]));
    p.supportZones = pick3(ps.supportZones, () => [[], [], []]).map(col => col.map(z => [...z]));
    p.surpriseZones = pick3(ps.surpriseZones, () => null).map(z => (z ? [z] : []));
    p.hand = [...ps.hand];
    // Der eigene Recycler-Inhalt landet zu Spielbeginn in der eigenen Ablage (Wiederbelebung, Cute Phoenix …).
    p.discardPile = [...(ps.recycledCards || [])];
    p.mainDeck = []; p.potionDeck = []; p.sideDeck = [];
    p.gold = ps.recycled * CONFIG.RECYCLE_GOLD;
    // Heroes: Werte direkt aus der Kartendatenbank (wie setupGameState).
    p.heroes.forEach((h, j) => { const c = cards[h.name]; if (c) { h.hp = h.maxHp = c.hp || 0; h.atk = h.baseAtk = c.atk || 0; } });
    gs.areaZones[seat] = [...ps.areaZone];
  });
}

/** Zustände, die die Engine bei normal gespielten Karten selbst anlegt (aus dem Puzzle-Start übernommen). */
function applyPresetFixups(engine, cards) {
  const gs = engine.gs;
  for (const inst of engine.cardInstances) {
    if (inst.zone === 'support') {
      const cd = cards[inst.name];
      if (cd && cd.hp) { inst.counters = inst.counters || {}; inst.counters.maxHp = cd.hp; }
    }
    if (inst.zone !== 'support' || inst.heroIdx == null || inst.heroIdx < 0) continue;
    let scr = null;
    try { scr = engine._loadCardEffect ? engine._loadCardEffect(inst.name) : require('../cards/effects/_loader').loadCardEffect(inst.name); } catch { /* egal */ }
    if (!scr) continue;
    if (scr.unaffectedByOthers) { inst.counters = inst.counters || {}; inst.counters._cardinalImmune = true; }
    const statusName = scr.attachmentStatus, buffName = scr.attachmentBuff;
    if (!statusName && !buffName) continue;
    const owner = inst.controller ?? inst.owner;
    const hero = gs.players[owner] && gs.players[owner].heroes && gs.players[owner].heroes[inst.heroIdx];
    if (!hero || !hero.name || hero.hp <= 0) continue;
    if (statusName && !(hero.statuses && hero.statuses[statusName])) {
      hero.statuses = hero.statuses || {};
      hero.statuses[statusName] = { appliedTurn: 0, permanent: true, _fromAttachment: inst.name };
    }
    if (buffName && !(hero.buffs && hero.buffs[buffName])) {
      hero.buffs = hero.buffs || {};
      hero.buffs[buffName] = { permanent: true, _fromAttachment: inst.name };
    }
  }
  if (typeof engine.syncAlleAtkAuren === 'function') engine.syncAlleAtkAuren();
  for (const ps of gs.players) {
    ps.summonLocked = false; ps.handLocked = false; ps.damageLocked = false;
    ps.dealtDamageToOpponent = false; ps.potionLocked = false; ps.oppHandLocked = false;
    ps.supportSpellLocked = false; ps.supportSpellUsedThisTurn = false;
    ps.potionsUsedThisTurn = 0; ps.attacksPlayedThisTurn = 0; ps.spellsPlayedThisTurn = 0;
    ps.comboLockHeroIdx = null; ps.heroesActedThisTurn = []; ps.heroesAttackedThisTurn = [];
    ps._creaturesSummonedThisTurn = 0; ps.bonusActions = null; ps._bonusMainActions = 0;
    ps._actionsPlayedThisPhase = 0; ps.abilityGivenThisTurn = [false, false, false];
    ps._discardNamesAtTurnStart = new Set(ps.discardPile || []);
  }
}

/**
 * CPU-Sitze bekommen erst jetzt ihr Gesicht: Name (nur der reine Heldenname, ohne Titel) und Bild (die Oberfläche zeigt das
 * Portrait des mittleren Heroes, siehe `portraetHeld` im Client) gehören zum selben Hero. In Lobby und Vorbereitung hießen sie „CPU n“.
 * Namen bleiben eindeutig (Protokoll und Siegerliste suchen Spieler über den Namen): Doppelte bekommen „ 2“, „ 3“ …
 */
function nameBots(room, gs) {
  const { heroShortName } = require('./hero-name');
  const used = new Set(room.players.filter(p => !p.isBot).map(p => p.username));
  room.players.forEach((p, seat) => {
    if (!p.isBot) return;
    const heroes = (gs.players[seat] && gs.players[seat].heroes) || [];
    const hero = (heroes[1] && heroes[1].name) || (heroes.find(h => h && h.name) || {}).name;
    if (!hero) return;
    const base = heroShortName(hero);
    let name = base, k = 1;
    while (used.has(name)) name = base + ' ' + (++k);
    used.add(name);
    p.username = name;
    p.heroName = hero;
    gs.players[seat].username = name;
  });
}

/**
 * Pixel Academy (Kartenclub, academy/src/96-church.js → server.js `start_campaign_skilltest`): feste Namen und Bilder je Sitz
 * (`room.skillTest.campaign.seats[seat] = { name, avatar, cardback }`) — die Kinder heißen Leo, Luz, Nell statt nach ihrem Hero,
 * Rowan tritt als seine Figur an. Der Name des Menschen bleibt in `room.players` der Kontoname (Wiederverbinden, Verlassen).
 */
function applyCampaignSeats(room, gs) {
  const c = room.skillTest && room.skillTest.campaign;
  if (!c || !c.seats) return;
  room.players.forEach((p, seat) => {
    const f = c.seats[seat], ps = gs.players[seat];
    if (!f || !ps) return;
    if (f.name) { ps.username = f.name; if (p.isBot) p.username = f.name; }
    if (f.avatar) ps.avatar = f.avatar;
    if ('cardback' in f) ps.cardback = f.cardback || null;
  });
}

async function start(room, host, prep) {
  const cards = getCardDB();
  const n = room.players.length;
  const starter = pickStarter(prep);

  // 1) Identitäten & Grundzustand über das normale Setup (N-fähig), dann das Brett überschreiben.
  room._currentDecks = prep.players.map(ps => pseudoDeck(ps, cards));
  room._originalDecks = room._currentDecks.map(d => JSON.parse(JSON.stringify(d)));
  await host.setupGameState(room);
  const gs = room.gameState;
  gs.areaZones = Array.from({ length: n }, () => []);
  applyBoards(gs, prep, cards);
  nameBots(room, gs);
  applyCampaignSeats(room, gs);
  gs.turn = 0; gs.activePlayer = starter; gs.currentPhase = 0;
  gs.awaitingFirstChoice = false; gs.mulliganPending = false; delete gs.mulliganDecisions;
  gs.isSkillTest = true;                                     // Client: zufällige Kampfmusik des Modus (BGM_SETS, gs.bgmSet)
  const st = room.skillTest;
  st.phase = 'battle';
  st.pool = prep.pool;            // Ziehen und Mulligan im Kampf nehmen Karten „von außerhalb des Spiels“ aus dem Rest des Pools (engine-ext.js installDraws)
  st.starter = starter;
  gs.skillTest = {
    phase: 'battle', round: 0, firstStarter: starter, starter, order: [], turnSeat: null,
    exhaustedHeroes: {}, exhaustedCreatures: {}, passed: {}, eliminated: [], eliminatedRound: {}, eliminatedWith: {}, eliminatedGroup: {},
    turnsTaken: {}, busy: false, botSeats: room.players.map((p, i) => (p.isBot ? i : -1)).filter(i => i >= 0),
    deserters: [],   // Menschen, die lebend gegangen und bis zum Ende nicht zurück sind (Ranked: −K, siehe applyRankedElo)
    recycled: prep.players.map(p => p.recycled), startedAt: Date.now(),
    turnTimerSec: st.turnTimerDisabled ? 0 : st.turnTimerSec,
  };
  const skillGs = gs.skillTest;
  // CPU-Sitze spielen mit einem gelernten Spielstil (Persona aus der Liga), falls ein Profil existiert.
  try {
    const L = require('./learn/profile');
    const prof = L.get();
    skillGs.botWeights = {};
    const fromPrep = room.skillTest.botPersonas || {};
    for (const seat of skillGs.botSeats) {
      if (fromPrep[seat]) { skillGs.botWeights[seat] = fromPrep[seat]; continue; }
      if (room.skillTest.campaign) continue;   // Academy: die Persona wählt schon die Vorbereitung (schwächste, prep.js), sonst Standard

      const per = L.samplePersona(prof);
      if (per) skillGs.botWeights[seat] = require('./policy').shipped(per.weights);
    }
  } catch (e) { console.error('[skilltest] Profil:', e && e.message); }

  // 2) Engine
  // Im Lookahead (skilltest/mcts.js) endet eine simulierte Partie nur im Spielzustand: kein SC, keine Sendungen, kein Raumabbau.
  const onOver = (r, winnerIdx, reason) => {
    if (r.engine && r.engine._inMctsSim) { r.gameState.result = { winnerIdx, reason, simulated: true }; return undefined; }
    return finishGame(r, winnerIdx, reason, host);
  };
  const engine = new host.GameEngine(room, host.io, host.sendGameState, onOver, host.sendSpectatorGameState);
  room.engine = engine;
  ext.installBotSeats(engine, (pi) => cpuSpielt(skillGs, pi) || (skillGs.surrendered || []).includes(pi));   // wer aufgegeben hat, beantwortet auch keine Fragen mehr
  ext.installBotBrain(engine);
  ext.installDraws(engine);
  ext.installPlayerChoice(engine);
  ext.installTargetWatch(engine);
  ext.installReactions(engine);
  ext.installMulligan(engine);                  // Mulligan-Prompts der Bots (mulligan.js)
  ext.installPrompts(engine);                   // Auswahl-Abfragen bestimmter Zauber (prompts.js)
  ext.installElimination(engine);
  ext.installMeter(engine);
  ext.installTurnEnd(engine, host);
  ext.installSnapshotGuard(engine);
  ext.installRunawayBreaker(engine);
  engine._stOnTurn = (seat) => {
    if (engine._inMctsSim) return;                // Lookahead: keine Bot-Planung, keine Timer
    skillGs.turnDeadline = null;
    if (skillGs.botSeats.includes(seat)) host.scheduleBotTurn(room, seat); armTurnTimer(room, host);
  };
  engine.init();
  ext.relaxRules(engine);
  applyPresetFixups(engine, cards);
  // Dream Lander, die schon im Aufbau auf dem Brett stehen, beginnen mit angelegtem Hero (wie beim Ausspielen im Kampf, engine._stAutoAttachHero).
  for (const inst of engine.cardInstances.slice()) if (inst.zone === 'support') engine._stAutoAttachHero(inst);

  host.io.to('room:' + room.id).emit('game_started', host.sanitizeRoom(room));
  host.io.emit('rooms', host.getRoomList());

  // Wer schon in der Vorbereitung gegangen und nicht zurück ist (index.js onSeatLeft), fehlt auch im Kampf: die CPU übernimmt, vor den Fragen zum Spielbeginn.
  for (const [seat, seit] of Object.entries(st.weg || {})) if (!room.players[seat].socketId) seatAway(room, Number(seat), host, { seit });

  // 3) Spielbeginn-Hooks wie im normalen Spiel: vor der Starthand, dann Spielstart. Auch hier und bei den Zugbeginnen der ersten Round führt der Rundentreiber: Passen, Aufgeben und Weggang warten.
  skillGs.treiber = (skillGs.treiber || 0) + 1;
  await engine.runHooks('onBeforeHandDraw', {});
  engine._resetTerrorTracking && engine._resetTerrorTracking();
  await engine.runHooks('onGameStart', { _skipReactionCheck: true });
  for (let pi = 0; pi < n; pi++) {
    const ps = gs.players[pi];
    for (let i = 0; i < ps.hand.length; i++) engine._autoRevealOnEnterHand && engine._autoRevealOnEnterHand(pi, i, ps.hand[i]);
  }
  try { require('../cards/effects/calm-diatribe').ensureCalmProviders(engine); } catch { /* optional */ }

  startPromptWatchdog(room, host);

  // 4) Erste Round und erster Zug
  try { await rounds.startRound(engine, host); } finally { skillGs.treiber--; }
  if (!gs.result) await rounds.advance(engine, host, null);
  engine.sync();
  console.log(`[skilltest] Raum ${room.id}: Kampf beginnt (${n} Spieler, Startspieler ${room.players[starter].username})`);
}

/** Eigenschaft NICHT aufzählbar setzen: Timer-Handles dürfen nie in JSON-Kopien des Spielzustands (Kartenskripte klonen `gs`) landen. */
function hide(obj, key, value) {
  Object.defineProperty(obj, key, { value, writable: true, configurable: true, enumerable: false });
  return value;
}

/** Spielt gerade die CPU diesen Sitz? CPU-Sitze und gegangene Menschen immer, ein Mensch mit abgelaufener Zugzeit bis zum Ende dieses Zuges. */
function cpuSpielt(st, seat) { return st.botSeats.includes(seat) || st.zeitUm === seat; }

/** Wartet der Zug auf die Antwort eines anderen Spielers? */
function fremdeFrage(gs, seat) {
  const wer = (gs.effectPrompt || gs.potionTargeting || {}).ownerIdx;
  return Number.isInteger(wer) && wer !== seat;
}

// ── Turn-Timer ─────────────────────────────────────────────────────
function armTurnTimer(room, host) {
  const gs = room.gameState, st = gs && gs.skillTest;
  if (!st) return;
  if (st._timer) { clearTimeout(st._timer); st._timer = null; }
  if (!st.turnTimerSec || gs.result) return;
  const seat = gs.activePlayer;
  if (st.botSeats.includes(seat)) return;
  const token = (st._timerToken = (st._timerToken || 0) + 1);
  st.turnDeadline = Date.now() + st.turnTimerSec * 1000;
  const warte = (ms) => hide(st, '_timer', setTimeout(ablauf, ms));
  const ablauf = () => {
    if (gs.result || st._timerToken !== token || gs.activePlayer !== seat || (st.treiber || 0) > 0 || st.botSeats.includes(seat)) return;
    // Solange ein anderer Spieler antwortet, steht die Uhr (`installBotSeats` schiebt die Frist um seine Bedenkzeit hinaus).
    if (fremdeFrage(gs, seat)) { warte(1000); return; }
    const rest = st.turnDeadline - Date.now();
    if (rest > 0) { warte(rest + 500); return; }
    // Zeit abgelaufen: der Bot-Verstand übernimmt den Zug (sonst blockiert ein Spieler alle anderen) — samt der Fragen, die der Sitz bis zu seinem Ende noch bekommt.
    st.zeitUm = seat;
    sitzWeiterspielen(room, seat, host);
  };
  warte(st.turnTimerSec * 1000 + 500);
}

// ── Hängende Prompts ───────────────────────────────────────────────
// Wartet ein offener Prompt zu lange auf einen Menschen (Reaktionsfenster, Zielwahl …), blockiert er
// alle anderen. Bei aktivem Zug-Timer wird er nach Ablauf mit der Standardantwort der CPU beantwortet
// (freiwillige Prompts: ablehnen, Pflicht-Prompts: erste Option). Ohne Timer (Raum-Einstellung) wartet
// das Spiel beliebig lange.
function startPromptWatchdog(room, host) {
  const gs = room.gameState, st = gs.skillTest;
  const timed = !!st.turnTimerSec;                       // ohne Zug-Timer wartet das Spiel auf Menschen beliebig lange
  const limitMs = (timed ? Math.max(st.turnTimerSec, 45) : 120) * 1000;
  hide(st, '_watch', setInterval(() => {
    if (gs.result) return clearInterval(st._watch);
    // Letzte Sicherung: eine Aktion, die weit über das Limit hinaus hängt (aus welchem Grund auch immer),
    // wird aufgegeben, damit das Spiel weiterläuft.
    // Eine offene Frage ist kein Hänger: für sie gelten die Fristen unten.
    if ((st.busy || st.frei) && !gs.effectPrompt && !gs.potionTargeting) {
      const marke = (st.actToken || 0) + ':' + (st.freiMarke || 0) + (st.busy ? '' : ':frei' + st.freiNr);
      if (!st._busySeen || st._busySeen.token !== marke) st._busySeen = { token: marke, since: Date.now() };
      else if (!st.busy && Date.now() - st._busySeen.since > limitMs + 30000) {
        console.warn(`[skilltest] Raum ${room.id}: freie Karte von Sitz ${gs.activePlayer} aufgegeben (hängt)`);
        st.freiMarke = (st.freiMarke || 0) + 1; st.frei = 0; st._busySeen = null;
        sitzWeiterspielen(room, gs.activePlayer, host);
        return;
      } else if (Date.now() - st._busySeen.since > limitMs + 30000 && (timed || st.botSeats.includes(gs.activePlayer))) {
        console.warn(`[skilltest] Raum ${room.id}: Aktion von Sitz ${gs.activePlayer} aufgegeben (hängt > ${Math.round((limitMs + 30000) / 1000)} s)`);
        const seat = gs.activePlayer;
        st.freiMarke = (st.freiMarke || 0) + 1; st.frei = 0;
        st.actToken = (st.actToken || 0) + 1; st.busy = false; st.acting = null; st._busySeen = null; gs.effectPrompt = null;
        if (gs.potionTargeting) host.zielwahlAbbrechen(room);   // sonst nähme der Server von allen anderen Sitzen keine Aktion mehr an
        require('./rounds').passRound(room, seat, host).catch(() => {});
        return;
      }
    } else st._busySeen = null;
    // Offene Zielwahl (sie hat keine Nummer wie `effectPrompt`): dieselbe Frist, dann wählt die CPU.
    const pt = gs.potionTargeting;
    if (!pt) st._zielwahlSeit = null;
    else if (!st._zielwahlSeit || st._zielwahlSeit.pt !== pt) hide(st, '_zielwahlSeit', { pt, since: Date.now() });
    else if (Date.now() - st._zielwahlSeit.since >= limitMs && (timed || st.botSeats.includes(pt.ownerIdx))) {
      console.warn(`[skilltest] Zielwahl von Sitz ${pt.ownerIdx} abgelaufen — Standardantwort`);
      st._zielwahlSeit = null;
      zielwahlAlsCpu(room, pt.ownerIdx, host);
      return;
    }
    const ep = gs.effectPrompt;
    if (!ep) { st._promptSeen = null; return; }
    if (!st._promptSeen || st._promptSeen.id !== ep.promptId) { st._promptSeen = { id: ep.promptId, since: Date.now() }; return; }
    if (Date.now() - st._promptSeen.since < limitMs) return;
    if (!timed && !st.botSeats.includes(ep.ownerIdx)) return;   // Mensch ohne Timer: warten
    try {
      const owner = ep.ownerIdx;
      const resp = room.engine._getCpuGenericResponse(ep, owner);
      console.warn(`[skilltest] Prompt ${ep.type} von Sitz ${owner} abgelaufen — Standardantwort`);
      st._promptSeen = null;
      room.engine.resolveGenericPrompt(resp === undefined ? null : resp, ep.promptId);
    } catch (e) { console.error('[skilltest] Prompt-Watchdog:', e && e.message); }
  }, 2000));
  if (st._watch.unref) st._watch.unref();
}

// ── Spielende ──────────────────────────────────────────────────────

/** Plätze: Sieger 1., dann die Ausgeschiedenen in umgekehrter Reihenfolge (Gleichzeitige teilen sich den Platz). */
function placementsOf(gs, winnerIdx) {
  const st = gs.skillTest;
  const place = {};
  place[winnerIdx] = 1;
  let next = 2;
  // Endet die Partie, während noch mehrere im Spiel sind (Duel, Clash of Champions, Rundenlimit), teilen sich die übrigen Lebenden den Platz direkt hinter dem Sieger.
  const lebend = gs.players.map((_, s) => s).filter(s => s !== winnerIdx && !st.eliminated.includes(s));
  for (const s of lebend) place[s] = next;
  next += lebend.length;
  // Reihenfolge der Ausscheidens-Liste ist chronologisch; gleichzeitig = gleiche Gruppe (`eliminatedGroup`)
  const order = st.eliminated.filter(s => s !== winnerIdx).reverse();
  const groups = [];
  for (const seat of order) {
    const last = groups[groups.length - 1];
    if (last && (st.eliminatedGroup || {})[seat] != null && st.eliminatedGroup[last[0]] === st.eliminatedGroup[seat]) last.push(seat);
    else groups.push([seat]);
  }
  for (const g of groups) { for (const s of g) place[s] = next; next += g.length; }
  return place;
}

/** SC-Bestandteile eines Sitzes (für Anzeige und Summe). */
function scParts(gs, seat, winnerIdx, place) {
  const st = gs.skillTest, n = gs.players.length;
  const survivedRounds = st.eliminatedRound[seat] != null ? st.eliminatedRound[seat] : st.round;
  const outlasted = n - place[seat];                 // so viele Spieler haben diesem Platz den Vortritt gelassen
  return {
    rounds: survivedRounds, roundsSc: survivedRounds * CONFIG.SC_PER_ROUND,
    outlasted, outlastedSc: outlasted * CONFIG.SC_PER_OUTLASTED_PLAYER,
    winSc: seat === winnerIdx ? CONFIG.SC_WIN_BONUS : 0,
  };
}

function scFor(gs, seat, winnerIdx, place) {
  const p = scParts(gs, seat, winnerIdx, place);
  return p.roundsSc + p.outlastedSc + p.winSc;
}

/**
 * Ranked-Elo auf die NORMALE `elo` (placement-elo.js): Platzierung unter den Menschen, CPUs zählen nicht.
 * Ohne mindestens zwei Menschen keine Wertung (sonst ließe sich gegen CPUs Elo farmen). Wer lebend gegangen und nicht
 * zurückgekommen ist (`st.deserters`), bekommt −K, egal was die CPU auf seinem Sitz erreicht, und zählt beim Rang der
 * anderen nicht mit. → `[{ username, oldElo, newElo }]` oder `null` (nicht gewertet).
 */
async function applyRankedElo(room, gs, place, host) {
  if (room.type !== 'ranked') return null;
  const humans = [];
  room.players.forEach((p, seat) => { if (!p.isBot && p.userId) humans.push({ seat, p }); });
  if (humans.length < 2) return null;
  const deserters = new Set(gs.skillTest.deserters || []);
  const finishers = humans.filter(h => !deserters.has(h.seat));
  const changes = [];
  const gegner = await host.eloTisch(humans.map(h => h.p.userId));   // Elo-Schutz wie im Duell: gezählt wird nur gegen Mitspieler, gegen die er werten darf
  for (const h of humans) {
    const zaehlt = (o) => gegner.get(h.p.userId).has(o.p.userId), n = humans.filter(zaehlt).length;
    if (!n) continue;
    const rank = 1 + finishers.filter(o => zaehlt(o) && place[o.seat] < place[h.seat]).length;   // gleiche Platzierung → gleicher Rang
    const delta = deserters.has(h.seat) ? -ELO_K : placementDelta(rank, 1 + n);
    const before = await host.db.get('SELECT elo FROM users WHERE id = ?', [h.p.userId]);
    await host.db.run('UPDATE users SET elo = MAX(0, elo + ?), ranked_games = ranked_games + 1 WHERE id = ?', [delta, h.p.userId]);
    const after = await host.db.get('SELECT elo FROM users WHERE id = ?', [h.p.userId]);
    const oldElo = before && before.elo != null ? before.elo : 1000;
    const newElo = after && after.elo != null ? after.elo : Math.max(0, oldElo + delta);
    changes.push({ username: h.p.username, oldElo, newElo });
    // Auch an einen, der den Raum schon verlassen hat (`socketId` ist dann null): jede lebende Verbindung des Nutzers.
    for (const sock of host.io.sockets.sockets.values()) if (sock.data && sock.data.userId === h.p.userId) sock.emit('user_stats_updated', { elo: newElo });
  }
  if (!changes.length) return null;
  host.io.emit('leaderboard_updated');
  return changes;
}

async function finishGame(room, winnerIdx, reason, host) {
  const gs = room.gameState;
  if (!gs || gs.result) return;
  const st = gs.skillTest;
  const place = placementsOf(gs, winnerIdx);
  // Pixel Academy (`room.skillTest.campaign`): eine Übungsrunde im Kartenclub — keine SC, keine Elo, keine Freischaltungen.
  const campaign = !!room.skillTest.campaign;
  const sc = gs.players.map((_, seat) => (campaign ? 0 : scFor(gs, seat, winnerIdx, place)));
  const scDetail = gs.players.map((_, seat) => (campaign ? null : scParts(gs, seat, winnerIdx, place)));
  gs.result = { winnerIdx, reason, skillTest: { rounds: st.round, placements: place, sc, scDetail, ...(campaign ? { noSc: true, campaign: true } : {}) } };
  st.phase = 'over'; room.skillTest.phase = 'over';
  if (st._timer) clearTimeout(st._timer);
  if (st._watch) clearInterval(st._watch);
  if (room.engine) { room.engine._aborted = false; }
  const ms = room.skillTest && room.skillTest.mctsStats;
  console.log(`[skilltest] Raum ${room.id}: Ende nach ${st.round} Rounds, Sieger ${gs.players[winnerIdx] ? gs.players[winnerIdx].username : '–'} (${reason})${ms ? ` — Lookahead: ${ms.searches} Suchen, ${ms.rollouts} Rollouts, ${ms.ms} ms, ${ms.changed} Entscheidungen geändert` : ''}`);
  // Ranked: Elo nach Platzierung unter den Menschen, BEVOR der Endstand rausgeht — die Zeremonie zeigt `eloChanges`.
  if (!campaign) try {
    const eloChanges = await applyRankedElo(room, gs, place, host);
    if (eloChanges) { gs.result.isRanked = true; gs.result.eloChanges = eloChanges; }
  } catch (e) { console.error('[skilltest] Elo-Vergabe fehlgeschlagen:', e && e.message); }
  // SC an Menschen (Spieler-Vorgabe 6.10.): 1/Round + 5 je überlebtem Gegner + 5 für den Sieg.
  for (let seat = 0; seat < room.players.length; seat++) {
    const p = room.players[seat];
    if (campaign || p.isBot || !p.userId || !sc[seat]) continue;
    try { await host.db.run('UPDATE users SET sc = sc + ? WHERE id = ?', [sc[seat], p.userId]); }
    catch (e) { console.error('[skilltest] SC-Vergabe fehlgeschlagen:', e.message); }
  }
  // Ein Mensch (kein Bot) hat gewonnen: datumsabhaengige Freischaltungen (31.10.-Skin) pruefen.
  const wp = room.players[winnerIdx];
  if (!campaign && wp && !wp.isBot && wp.userId && host.onHumanWon) host.onHumanWon(wp.userId);
  for (let i = 0; i < gs.players.length; i++) host.sendGameState(room, i);
  host.sendSpectatorGameState(room);
  host.io.to('room:' + room.id).emit('st_game_over', { winnerIdx, reason, placements: place, sc, rounds: st.round });
  for (const p of room.players) host.activeGames.delete(p.userId);
  host.io.to('room:' + room.id).emit('room_update', host.sanitizeRoom(room));
  host.io.emit('rooms', host.getRoomList());
}

// ── Sitzwechsel im Kampf ───────────────────────────────────────────

/** Einen hängenden Prompt des Sitzes mit der CPU-Standardantwort auflösen; `ablehnen` (Aufgabe): was sich ablehnen lässt, wird abgelehnt — ein Ausgeschiedener spielt keine Reaction mehr. */
function answerPromptAsCpu(room, seat, { ablehnen = false } = {}) {
  const gs = room.gameState, ep = gs && gs.effectPrompt;
  if (!ep || ep.ownerIdx !== seat || !room.engine) return;
  try {
    const resp = ablehnen && ep.cancellable !== false ? { cancelled: true } : room.engine._getCpuGenericResponse(ep, seat);
    gs.skillTest._promptSeen = null;
    room.engine.resolveGenericPrompt(resp === undefined ? null : resp, ep.promptId);
  } catch (e) { console.error('[skilltest] Prompt-Übernahme:', e && e.message); }
}

/**
 * Eine offene Zielwahl des Sitzes auflösen. Zielwahlen aus einem Effekt beantwortet die CPU; eine Zielsitzung aus der Hand (Trank/Artifact, noch nicht
 * bestätigt) und, mit `abbrechen` (Aufgabe), jede abbrechbare Zielwahl wird zurückgenommen.
 */
async function zielwahlAlsCpu(room, seat, host, { abbrechen = false } = {}) {
  const gs = room.gameState, engine = room.engine, pt = gs && gs.potionTargeting;
  if (!pt || pt.ownerIdx !== seat || !engine) return;
  if (!pt.isEffectPrompt || (abbrechen && !engine._abbruchGesperrt?.(seat))) { host.zielwahlAbbrechen(room); return; }
  let ids = [];
  try { ids = await engine._getCpuTargetResponse((pt.validTargets || []).filter(t => t && !t.ineligible), pt.config || {}, seat); }
  catch (e) { console.error('[skilltest] Zielwahl-Übernahme:', e && e.message); }
  if (gs.potionTargeting !== pt) return;                 // inzwischen beantwortet
  if ((!Array.isArray(ids) || !ids.length) && !engine._abbruchGesperrt?.(seat)) { host.zielwahlAbbrechen(room); return; }
  engine.resolveEffectPrompt(Array.isArray(ids) ? ids : []);
  engine.sync();
}

/** So lange wartet das Spiel nach einem Verbindungsabbruch oder Neuladen auf den Menschen, bevor die CPU für ihn antwortet und spielt (Spielgestalter 1.1.2027). */
const WEG_FRIST_MS = () => parseInt(process.env.PP_ST_WEG_MS || '15000', 10);

function wegFristEnde(st, seat) {
  if (st._wegFrist?.[seat]) { clearTimeout(st._wegFrist[seat]); delete st._wegFrist[seat]; }
}

/** Die CPU übernimmt den Sitz: offene Fragen beantworten, am Zug weiterspielen. */
function uebernehmen(room, seat, host) {
  const gs = room.gameState, st = gs && gs.skillTest;
  if (!st || gs.result || !gs.players[seat]?.disconnected) return;
  if (!st.botSeats.includes(seat)) st.botSeats.push(seat);
  sitzWeiterspielen(room, seat, host);
}

/** Für den Sitz spielt jetzt die CPU (`cpuSpielt`): sie beantwortet seine offene Frage und führt den Zug fort. */
function sitzWeiterspielen(room, seat, host) {
  const gs = room.gameState, st = gs.skillTest;
  if (!cpuSpielt(st, seat)) { if (room.engine) room.engine.sync(); return; }
  answerPromptAsCpu(room, seat);
  zielwahlAlsCpu(room, seat, host);
  if (gs.activePlayer === seat && !(st.treiber > 0)) { if (rounds.beschaeftigt(st)) st._uebernahme = seat; else host.scheduleBotTurn(room, seat, { forced: true }); }   // `_uebernahme`: nach der laufenden Aktion geht es weiter (rounds.weiterNachAktion); während des Zugwechsels plant ihn der Rundentreiber
  if (room.engine) room.engine.sync();
}

/** Mensch weg: nach einem Verbindungsabbruch (`seit`, sonst jetzt) übernimmt die CPU erst nach `WEG_FRIST_MS`, bei `permanent` (verlassen, kommt nicht zurück) sofort. */
function seatAway(room, seat, host, { permanent = false, seit = null } = {}) {
  const gs = room.gameState, st = gs && gs.skillTest;
  if (!st || gs.result || seat < 0 || !gs.players[seat]) return;
  if (!st.eliminated.includes(seat) && !(st.surrendered || []).includes(seat) && !st.deserters.includes(seat)) st.deserters.push(seat);   // lebend gegangen (Ranked: zählt als Aufgabe)
  gs.players[seat].disconnected = true;
  if (permanent) {
    gs.players[seat].left = true;
    const uid = room.players[seat] && room.players[seat].userId;
    if (uid) host.activeGames.delete(uid);
    wegFristEnde(st, seat);
    return uebernehmen(room, seat, host);
  }
  const frist = WEG_FRIST_MS() - (seit ? Date.now() - seit : 0);
  if (frist <= 0) return uebernehmen(room, seat, host);
  if (!st._wegFrist) hide(st, '_wegFrist', {});
  if (!st._wegFrist[seat]) st._wegFrist[seat] = setTimeout(() => { delete st._wegFrist[seat]; uebernehmen(room, seat, host); }, frist);
  if (room.engine) room.engine.sync();
}

/** Mensch zurück: er spielt wieder selbst (außer er hat den Raum endgültig verlassen). */
function seatBack(room, seat, host) {
  const gs = room.gameState, st = gs && gs.skillTest;
  if (!st || gs.result || seat < 0 || !gs.players[seat]) return;
  if (room.players[seat].isBot || gs.players[seat].left) return;
  wegFristEnde(st, seat);
  const warBot = st.botSeats.includes(seat);
  st.botSeats = st.botSeats.filter(s => s !== seat);
  st.deserters = st.deserters.filter(s => s !== seat);
  gs.players[seat].disconnected = false;
  if (warBot && gs.activePlayer === seat && !(st.treiber > 0)) armTurnTimer(room, host);   // binnen der Frist zurück: seine Zugzeit lief weiter
  if (room.engine) room.engine.sync();
}

/** Aufgeben: der Sitz scheidet sofort aus (Helden fallen, Creatures handeln nicht mehr). */
async function surrender(room, seat, host) {
  const gs = room.gameState, st = gs && gs.skillTest;
  if (!st || gs.result || !gs.players[seat] || st.eliminated.includes(seat)) return;
  (st.surrendered = st.surrendered || []).push(seat);
  for (const h of gs.players[seat].heroes || []) if (h && h.name && (h.permaControlBy ?? seat) === seat) h.hp = 0;   // dauerhaft abgegebene (Mind Control) gehören dem, der sie führt, und bleiben stehen
  for (const { physOwner, heroIdx } of room.engine.heroesControlledBy(seat)) if (physOwner !== seat) await room.engine.actionReturnHeroControl(physOwner, heroIdx, { sourceName: 'Surrender' });   // geliehene Heroes gehen heim
  room.engine.log('skilltest_surrender', { seat, name: gs.players[seat].username });
  answerPromptAsCpu(room, seat, { ablehnen: true });
  await zielwahlAlsCpu(room, seat, host, { abbrechen: true });
  await room.engine.checkAllHeroesDead();
  if (gs.result) return;
  if (st.treiber > 0) { room.engine.sync(); return; }   // mitten im Zugwechsel: der Rundentreiber überspringt den Sitz selbst
  if (gs.activePlayer === seat && !rounds.beschaeftigt(st)) await rounds.passRound(room, seat, host);
  else { if (gs.activePlayer === seat) st._uebernahme = seat; room.engine.sync(); }
}

module.exports = { start, cpuSpielt, fremdeFrage, pickStarter, finishGame, placementsOf, armTurnTimer, seatAway, seatBack, surrender };
