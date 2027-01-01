'use strict';
// ═══════════════════════════════════════════════════════════════════
//  SKILL TEST — ROUNDS & TURNS
//
//  Ein Spiel besteht aus ROUNDS. In jeder Round sind die Spieler reihum
//  dran; ein Turn ist GENAU EINE Aktion mit EINEM Akteur (Hero oder
//  Creature mit aktivem Effekt). Danach geht es zum nächsten Spieler,
//  der noch einen Akteur hat. Die Round endet, wenn niemand mehr agieren
//  kann; dann werden alle Akteure wieder frisch.
//
//  Reihenfolge: fest nach Sitzen, aber wer zuerst dran ist, rotiert
//  rückwärts (A-B-C-D → D-A-B-C → C-D-A-B …). Runde 1 beginnt der
//  Spieler mit den meisten recycelten Karten.
//
//  Der Treiber sitzt NEBEN der Engine: `startGame`/`startTurn`/
//  `switchTurn` werden nie aufgerufen; stattdessen ruft er die
//  Einzelteile der Engine selbst (siehe engine._stReset…/_stRun…).
//  `gs.turn` ist an die ROUND gekoppelt (`roundTurn`) — dadurch gilt jedes „einmal pro Turn"
//  der Karten automatisch „einmal pro Round". Es zählt 2 je Round (1, 3, 5 …): Kartentexte rechnen in
//  Spielerzügen („bis zum Ende des nächsten gegnerischen Zuges" = gs.turn + 2). Mit einem Zähler, der je
//  Round nur 1 weiterrückt, hielte jede solche Frist eine volle Round zu lang; mit 2 je Round trifft „+2" die
//  nächste Round, und alle befristeten Effekte betreffen genau den Rest der laufenden Round.
//
//  Zustand (JSON-sicher) in `gs.skillTest`:
//    round, starter, order[], exhaustedHeroes{ "seat:hi": true },
//    exhaustedCreatures{ instId: true }, passed{ seat: true },
//    eliminated[], placements, startedAt …
// ═══════════════════════════════════════════════════════════════════

const { CONFIG } = require('./config');

const PHASE_RESOURCE = 1;
const PHASE_ACTION = 3;
const PHASE_END = 5;

const stOf = (engine) => engine.gs.skillTest;

// So viele frische Rounds in Folge ohne jeden Akteur, bis die Partie als Patt endet
const EMPTY_ROUNDS_LIMIT = 3;
/** `gs.turn` einer Round: 2 je Round (siehe Kopfkommentar). Round 1 → 1, damit Erstzug-Regeln („Turn 1") weiter greifen. */
const roundTurn = (round) => Math.max(0, 2 * round - 1);
const seatCount = (engine) => engine.gs.players.length;

// ── Reihenfolge ────────────────────────────────────────────────────
function roundOrder(n, starter) { return Array.from({ length: n }, (_, k) => (starter + k) % n); }
/** Nächster Rundenbeginner: eine Position zurück (A-B-C-D → D-A-B-C). */
function nextStarter(n, prev) { return (prev - 1 + n) % n; }

// ── Akteure ────────────────────────────────────────────────────────
const heroKey = (seat, hi) => seat + ':' + hi;
const heroAlive = (h) => !!(h && h.name && h.hp > 0);

/** Lebende, nicht erschöpfte Heroes dieses Sitzes, die handeln können. */
function heroActors(engine, seat) {
  return freeHeroes(engine, seat).filter(x => x.physOwner === seat).map(x => x.heroIdx);
}

/** Alle Heroes, die dieser Sitz gerade KONTROLLIERT und die noch handeln können: eigene (ohne verliehene) und übernommene. */
function freeHeroes(engine, seat) {
  const st = stOf(engine);
  return engine.heroesControlledBy(seat).filter(({ physOwner, heroIdx, hero }) => heroAlive(hero) && !st.exhaustedHeroes[heroKey(physOwner, heroIdx)]
    && (!engine.canHeroPerformAction || engine.canHeroPerformAction(physOwner, heroIdx)) && !isIncapacitated(hero));
}

/** Zustände, in denen ein Hero keine Aktion ausführen kann. */
function isIncapacitated(h) {
  const s = h.statuses || {};
  return !!(s.frozen || s.stunned || s.webbed || s.bound);
}

/**
 * Creatures mit aktivem Effekt, die jetzt (für diesen Sitz) aktivierbar sind. Eine Creature, deren Effekt gerade nicht geht (kein legales Ziel,
 * Kartenbedingung nicht erfüllt, gesperrt …), ist KEIN Akteur: `getActivatableCreatures` führt sie mit `canActivate: false` auf, damit die
 * Oberfläche sie ausgegraut zeigt — für einen Zug zählt sie nicht.
 */
function creatureActors(engine, seat) {
  const st = stOf(engine);
  if ((st.surrendered || []).includes(seat)) return [];   // wer aufgegeben hat, handelt nicht mehr
  let list = [];
  try { list = engine.getActivatableCreatures(seat) || []; } catch (e) { list = []; }
  return list.filter(c => c.canActivate !== false && !st.exhaustedCreatures[c.instId ?? c.id]);
}

/**
 * Aktive Effekte der eigenen Heroes (gedruckter Effekt, z. B. Broghan), die jetzt nutzbar sind. Sie kosten den Zug, aber nicht den Hero —
 * ein Sitz, dessen Heroes alle gehandelt haben, hat mit einem ungenutzten Hero-Effekt also noch eine Aktion (er verfiele sonst bis zur
 * nächsten Round). Ausrüstungs-Effekte und geliehene Heroes zählen nicht.
 */
function heroEffectActors(engine, seat) {
  const st = stOf(engine);
  if ((st.surrendered || []).includes(seat)) return [];
  let list = [];
  try { list = engine.getActiveHeroEffects(seat) || []; } catch (e) { list = []; }
  return list.filter(e => !e.equippedCard && e.charmedOwner == null);
}

/**
 * Hat dieser Sitz noch eine mögliche Aktion (Hero, Creature mit nutzbarem Effekt, Hero-Effekt)? Die Creature- und Effekt-Listen setzen voraus,
 * dass der Sitz gerade `activePlayer` ist — der Aufrufer stellt das sicher.
 */
function hasActor(engine, seat) {
  return freeHeroes(engine, seat).length > 0 || creatureActors(engine, seat).length > 0 || heroEffectActors(engine, seat).length > 0;
}

function withActive(engine, seat, fn) {
  const gs = engine.gs;
  const prev = gs.activePlayer;
  gs.activePlayer = seat;
  try { return fn(); } finally { gs.activePlayer = prev; }
}

/**
 * Kann dieser Sitz in dieser Round noch handeln? Wer nichts mehr tun kann (alle Heroes erschöpft oder handlungsunfähig und keine Creature mit
 * nutzbarem Effekt), bekommt keinen Zug mehr — er müsste ihn sonst nur absitzen. Geprüft wird in der Action Phase: Creatures, deren Effekt eine
 * Aktion kostet (Spawn Mother …), stehen nur dort in der Liste; nach einem freien Effekt steht die Engine sonst noch in der Main Phase.
 */
function seatHasActor(engine, seat) {
  const st = stOf(engine);
  if (st.passed[seat] || (st.surrendered || []).includes(seat)) return false;   // wer aufgegeben hat, bekommt nie einen Zug, auch nicht mit einem wiederbelebten oder übernommenen Hero
  const gs = engine.gs, prevPhase = gs.currentPhase;
  gs.currentPhase = PHASE_ACTION;
  try { return withActive(engine, seat, () => hasActor(engine, seat)); } finally { gs.currentPhase = prevPhase; }
}

// ── Eliminierung ───────────────────────────────────────────────────
function seatAlive(engine, seat) {
  return require('../cards/effects/_opp').sitzLebt(engine.gs, seat);
}
function livingSeats(engine) {
  return engine.gs.players.map((_, i) => i).filter(i => seatAlive(engine, i));
}

// ── Round-Ablauf ───────────────────────────────────────────────────

/** Neue Round beginnen: Zähler, Akteure frisch, Zugbeginn-Effekte je Sitz (in Round-Reihenfolge). */
async function startRound(engine, host) {
  const gs = engine.gs, st = stOf(engine), n = seatCount(engine);
  st.round += 1;
  gs.turn = roundTurn(st.round);
  st.starter = st.round === 1 ? st.firstStarter : nextStarter(n, st.starter);
  st.order = roundOrder(n, st.starter);
  st.exhaustedHeroes = {};
  st.exhaustedCreatures = {};
  st.passed = {};
  st.heroEco = {};            // je Held und Round: Aktionszähler (siehe ecoEnter) — Zusatzaktionen gelten pro Round und pro Held
  st.actionPhaseOpen = {};    // Sitze, deren Action Phase in dieser Round schon begonnen hat (Phasenbeginn-Effekte nur einmal je Round)
  engine.log && engine.log('skilltest_round', { round: st.round, order: st.order });

  // `startTurn` setzt (im Skill-Test) alle Per-Turn-Zähler zurück, tickt Status-Schaden des
  // aktiven Spielers und feuert ON_TURN_START — ohne Resource-/Main-/Action-Kette.
  if (st.round === 1) {
    // Spielbeginn: Karten, die jetzt eine Wahl brauchen (Golden Abomination: welcher Gegner wird bestohlen), fragen hier —
    // vor allen Zügen und vor dem Start-Gold-Tick.
    gs.activePlayer = st.order[0];
    try { await engine.runHooks('onSkillTestStart', { _skipReactionCheck: true }); } catch (e) { console.error('[skilltest] onSkillTestStart:', e && e.message); }
  }
  for (const seat of st.order) {
    if (gs.result) return;
    gs.activePlayer = seat;
    await engine.startTurn();
    zugendeEinloesen(engine, seat);
    if (st.round === 1 && CONFIG.START_GOLD_TICK) {
      // Resource-Tick am Spielbeginn (+4 plus Boni wie Wealth/Semi) — nur Round 1. Er läuft in der Resource Phase des
      // Sitzes (Karten wie The Golden Abomination lenken Gold nur dort um).
      gs.currentPhase = PHASE_RESOURCE;
      try { await engine.actionGainGold(seat, CONFIG.START_GOLD_TICK, { _isResourceGain: true }); }
      finally { gs.currentPhase = PHASE_ACTION; }
    }
  }
}

/** Round beenden: Zugende-Abwicklung je Sitz (Status-Ablauf, ON_TURN_END …) ohne Spielerwechsel. */
async function endRound(engine) {
  const gs = engine.gs, st = stOf(engine);
  const { HOOKS } = require('../cards/effects/_hooks');
  const origSwitch = Object.getPrototypeOf(engine).switchTurn;
  for (const seat of st.order) {
    if (gs.result) return;
    gs.activePlayer = seat;
    try {
      if (st.actionPhaseOpen && st.actionPhaseOpen[seat]) {
        // Ende der Action Phase dieses Sitzes: Zusatzaktions-Gewährungen verfallen, Marken werden geräumt.
        await engine.runHooks(HOOKS.ON_PHASE_END, { phase: 'Action Phase', phaseIndex: 3 });
        st.actionPhaseOpen[seat] = false;
      }
      // Die End Phase des Sitzes: Karten lesen die Phase aus `gs.currentPhase` (Willy, Hot Skull Potato), Karian legt Frost/Betäubung zu ihrem Beginn zum Ablaufen zurück.
      gs.currentPhase = PHASE_END;
      await engine.runHooks(HOOKS.ON_PHASE_START, { phase: 'End Phase', phaseIndex: PHASE_END });
      await engine.processStatusExpiry('END');
      await engine.runHooks(HOOKS.ON_PHASE_END, { phase: 'End Phase', phaseIndex: PHASE_END });
      if (engine._flushSurpriseDrawChecks) await engine._flushSurpriseDrawChecks();
      await engine._processForceKills();
      if (engine._handStufenZaehler) await engine._handStufenZaehler(seat);
      engine._turnEndHooksDoneForTurn = null;          // sonst überspringt der Wächter alle Sitze nach dem ersten
      await origSwitch.call(engine);                   // ON_TURN_END usw.; kehrt im Skill Test vor dem Wechsel zurück
    } catch (e) { console.error('[skilltest] Rundenende (Sitz ' + seat + '):', e && e.message); }
  }
}

/** Im Protokoll vermerken (einmal je Sitz und Round), dass ein Sitz übersprungen wird, weil er nichts mehr tun kann (nicht: weil er gepasst hat). */
function noteNoActions(engine, seat) {
  const st = stOf(engine);
  if (st.passed[seat] || !seatAlive(engine, seat) || (st.eliminated || []).includes(seat) || (st.surrendered || []).includes(seat)) return;
  const noted = st.noActionsNoted || (st.noActionsNoted = {});
  if (noted[seat] === st.round) return;
  noted[seat] = st.round;
  engine.log && engine.log('skilltest_no_actions', { seat, round: st.round });
}

/** Den nächsten Sitz bestimmen, der noch einen Akteur hat (nach `afterSeat` in der Round-Reihenfolge). */
function pickNextSeat(engine, afterSeat) {
  const st = stOf(engine), order = st.order;
  const startPos = afterSeat == null ? 0 : (order.indexOf(afterSeat) + 1);
  for (let k = 0; k < order.length; k++) {
    const seat = order[(startPos + k) % order.length];
    if (seatHasActor(engine, seat)) return seat;
    noteNoActions(engine, seat);
  }
  return null;
}

/**
 * "Hierhin schauen": die Anzeige der Clients folgt dem Geschehen. `actor` handelt (Zugbeginn: der Spieler am Zug),
 * `target` ist der Spieler, dessen Ziele getroffen werden (null: keiner). Jeder Client zeigt im Hauptfeld das Brett
 * des Ziels, wenn es nicht das eigene ist, sonst das des Handelnden (siehe GameBoard, `stInfo.watch`).
 * `n` zählt hoch, damit auch derselbe Blick zweimal in Folge neu zieht.
 */
function setWatch(engine, actor, target) {
  const st = engine && engine.gs && engine.gs.skillTest;
  if (!st) return;
  st.watch = { n: ((st.watch && st.watch.n) || 0) + 1, actor, target: target == null ? null : target };
}

/** Den Zug des Sitzes eröffnen (Per-Turn-Flags, Aktionsphase). */
async function beginTurn(engine, seat) {
  const gs = engine.gs, st = stOf(engine);
  gs.activePlayer = seat;
  gs.currentPhase = PHASE_ACTION;
  require('./gegner-wahl').fokusEnde(engine);
  if (gs.stFocus) delete gs.stFocus[seat];      // der Fokus-Gegner gilt nur für den einen Zug
  st.turnSeat = seat;
  delete st.zeitUm;                             // der nächste Zug hat wieder seine eigene Zeit
  st.turnStartedAt = Date.now();
  setWatch(engine, seat, null);                 // Anzeige: der Spieler am Zug
  const ps = gs.players[seat];
  ps.heroesActedThisTurn = actedHeroesOf(st, seat);   // Round-Stand: wer in dieser Round schon gehandelt hat
  ps._actionsPlayedThisPhase = 0;                      // neutral; im Zug zählt der Held (ecoEnter)
  // Was im Normalspiel „pro Turn" ist, gilt hier pro Round: der Beginn der Action Phase (Phasenbeginn-Effekte,
  // Reaktionsfenster „wenn die Action Phase des Gegners beginnt", Zusatzaktions-Vergabe) läuft nur beim
  // ERSTEN Zug des Sitzes in dieser Round; spätere Züge derselben Round sind weitere Aktionen derselben Action Phase.
  try { await engine.runHooks('onSkillTestZug', { _skipReactionCheck: true }); } catch (e) { console.error('[skilltest] onSkillTestZug:', e && e.message); }   // „during your turn"-Passive neu rechnen (Lizbeth)
  if (!st.actionPhaseOpen[seat]) {
    st.actionPhaseOpen[seat] = true;
    ps.bonusActions = null;
    ps._bonusMainActions = 0;
    ps.comboLockHeroIdx = null;
    if (ps.comboLockHeroOwner !== undefined) delete ps.comboLockHeroOwner;
    try { await engine.runPhase(PHASE_ACTION); } catch (e) { console.error('[skilltest] runPhase(ACTION):', e.message); }
  }
  gs.currentPhase = PHASE_ACTION;
  try { gs.unactivatableArtifacts = engine.getUnactivatableArtifacts(seat); } catch { /* optional */ }
}

/**
 * Nach einem Zug (oder zu Beginn): zum nächsten Sitz weiterschalten, ggf. Round beenden und
 * eine neue starten. Gibt zurück, ob das Spiel weiterläuft.
 */
async function advance(engine, host, afterSeat) {
  const st = stOf(engine);
  if (!engine._inMctsSim && st._timer) { clearTimeout(st._timer); st._timer = null; }   // der Zug ist vorbei: sein Timer gilt nicht für Fragen am Rundenende oder den nächsten Zug
  delete st.zeitUm;
  st.treiber = (st.treiber || 0) + 1;
  let am = null;
  try { am = await advanceKern(engine, host, afterSeat); } finally { st.treiber--; }
  if (am == null) return false;
  if (typeof engine._stOnTurn === 'function') engine._stOnTurn(am);
  engine.sync();
  return true;
}

/**
 * Läuft gerade eine Aktion, eine freie Karte (Potion, Artifact, Ability …, `freieAktion`) ODER der Rundentreiber (Zugwechsel, Rundenende, Rundenanfang)?
 * Solange nimmt niemand einen Zug; Aufgeben, Weggang und Passen lösen ihn nicht ein zweites Mal aus.
 */
function beschaeftigt(st) { return !!st.busy || (st.frei || 0) > 0 || (st.treiber || 0) > 0; }

/**
 * Ein Karteneffekt hat „immediately end your turn" vorgemerkt (`_terrorForceEndTurn`: Terror, Armageddon, Gangster Angel …). Im Duell führt ihn server.js aus, sobald alles ruht (500 ms später) — hier
 * wäre der Zug dann schon beim nächsten Sitz. Darum endet die ROUND des Sitzes mit der laufenden Aktion; gerufen, wenn sie aufgelöst ist.
 */
function zugendeEinloesen(engine, pi) {
  const gs = engine.gs, st = stOf(engine), fuer = gs._terrorForceEndTurn;
  if (fuer == null) return;
  const quelle = gs._terrorForceEndSource || { owner: fuer };
  delete gs._terrorForceEndTurn; delete gs._terrorForceEndSource;
  if (fuer !== pi || gs.result) return;      // gilt nur dem Sitz am Zug (wie im Duell)
  if (engine._blackstacheBlocksTurnEnd(pi, quelle)) { engine.log('turn_end_blocked', { player: gs.players[pi]?.username, source: quelle.name || null, via: 'terrorForceEndTurn' }); return; }
  st.passed[pi] = true;
}

/** Der Ablauf selbst; gibt den Sitz zurück, der jetzt am Zug ist (`null`: Partie vorbei). */
async function advanceKern(engine, host, afterSeat) {
  const gs = engine.gs, st = stOf(engine);
  for (let guard = 0; guard < 200; guard++) {
    if (gs.result) return null;
    const seat = pickNextSeat(engine, afterSeat);
    if (seat != null) {
      await beginTurn(engine, seat);
      if (gs.result) return null;
      zugendeEinloesen(engine, seat);
      if ((st.surrendered || []).includes(seat) || st.passed[seat]) { afterSeat = seat; continue; }   // hat bei einer Frage am Zugbeginn aufgegeben
      return seat;
    }
    // Niemand kann mehr agieren → Round vorbei.
    await endRound(engine);
    if (gs.result) return null;
    // Ist überhaupt noch jemand im Rennen, der in der nächsten Round handeln könnte?
    await startRound(engine, host);
    afterSeat = null;
    if (gs.result) return null;
    // Sicherheitsnetz gegen Endlos-Partien (z. B. ein Sperr-Effekt, der den letzten Gegner dauerhaft schützt): nach MAX_ROUNDS entscheiden die
    // meisten Heroes/HP. Echte Partien enden nach rund 6 Rounds (selten über 40).
    if (CONFIG.MAX_ROUNDS && st.round > CONFIG.MAX_ROUNDS) {
      engine.onGameOver(engine.room, resolveStalemateWinner(engine), 'round_limit');
      return null;
    }
    // Falls auch in der frischen Round niemand handeln kann (alle Sitze ohne Akteure), abbrechen — aber erst nach ein paar leeren Rounds:
    // Betäubung, Frost und Co. enden mit der Round, und Creatures ohne nutzbaren Effekt zählen nicht mehr als Akteur (siehe creatureActors).
    if (!st.order.some(s => seatHasActor(engine, s))) {
      st.emptyRounds = (st.emptyRounds || 0) + 1;
      if (st.emptyRounds >= EMPTY_ROUNDS_LIMIT) {
        if (!gs.result) engine.onGameOver(engine.room, resolveStalemateWinner(engine), 'no_actors');
        return null;
      }
    } else st.emptyRounds = 0;
  }
  // Immer wieder Züge, die schon bei ihrem Beginn enden: als Patt werten statt still stehen zu bleiben.
  if (!gs.result) engine.onGameOver(engine.room, resolveStalemateWinner(engine), 'no_actors');
  return null;
}

/** Niemand kann mehr handeln: wer die meisten lebenden Heroes/HP hat, gewinnt. */
function resolveStalemateWinner(engine) {
  const living = livingSeats(engine);
  if (living.length === 1) return living[0];
  if (!living.length) {                                   // alle gleichzeitig gefallen: wer zuletzt ausschied, gewinnt
    const out = engine.gs.skillTest.eliminated;
    return out.length ? out[out.length - 1] : 0;
  }
  let best = -1, bestHp = -1;
  for (const s of living) {
    const hp = engine.gs.players[s].heroes.reduce((a, h) => a + (heroAlive(h) ? h.hp : 0), 0);
    if (hp > bestHp) { bestHp = hp; best = s; }
  }
  return best;
}

// ═══════════════════════════════════════════════════════════════════
//  PHASE JE EREIGNIS
//
//  Die Engine kennt Main Phase (freie Effekte) und Action Phase (Haupt-Aktion);
//  die Kartenskripte sind auf diese Trennung geschrieben. Im Skill Test gibt es
//  keine Phasenwechsel durch den Spieler — der Server stellt stattdessen vor
//  JEDEM Ereignis die Phase ein, die zu ihm gehört (Ruhephase: Action Phase).
//  Die Listen für die Oberfläche (was ist spielbar?) gelten dagegen für beide
//  (siehe `gs.skillTest` in den Aufzählern der Engine).
// ═══════════════════════════════════════════════════════════════════
const PHASE_MAIN = 2;

const MAIN_EVENTS = new Set([
  'play_artifact', 'use_potion', 'confirm_potion', 'use_artifact_effect', 'activate_free_ability', 'activate_equip_effect',
  'activate_discard_effect', 'activate_permanent', 'activate_area_effect', 'play_surprise', 'play_ability',
  'summon_ushabti', 'play_from_coolness_stack', 'activate_hand_card', 'trigger_treacherous_crystal', 'ascend_hero',
]);

/** Welche Phase braucht dieses Ereignis? (3 = Action, 2 = Main) */
function requiredPhase(room, pi, event, params) {
  const engine = room.engine, gs = room.gameState;
  if (MAIN_EVENTS.has(event)) return PHASE_MAIN;
  try {
    if (event === 'play_spell' || event === 'play_creature') {
      const c = engine._getCardDB()[params && params.cardName];
      if (c && (c.subtype || '').toLowerCase() === 'surprise') return PHASE_MAIN;   // Surprises nur in Main Phasen
      return PHASE_ACTION;
    }
    if (event === 'activate_ability') return PHASE_ACTION;
    if (event === 'activate_hero_effect') {
      const owner = params && params.charmedOwner != null ? params.charmedOwner : pi;
      const hero = gs.players[owner] && gs.players[owner].heroes[params && params.heroIdx];
      const script = hero && engine.heroScript(hero);
      return script && script.heroEffectActionCost ? PHASE_ACTION : PHASE_MAIN;
    }
    if (event === 'activate_creature_effect') {
      const owner = params && params.charmedOwner != null ? params.charmedOwner : pi;
      const inst = engine.cardInstances.find(c => c.owner === owner && c.zone === 'support' && c.heroIdx === params.heroIdx && c.zoneSlot === params.zoneSlot);
      const script = inst && require('../cards/effects/_loader').loadCardEffect((inst.counters && inst.counters._effectOverride) || inst.name);
      return script && script.creatureActionCost ? PHASE_ACTION : PHASE_MAIN;
    }
  } catch { /* im Zweifel Action Phase */ }
  return PHASE_ACTION;
}

/** Vor einem Spielereignis die passende Phase einstellen (nicht, solange eine Aktion läuft). */
function setPhaseFor(room, pi, event, params) {
  const gs = room.gameState, st = gs && gs.skillTest;
  if (!st || beschaeftigt(st) || gs.result || gs.activePlayer !== pi) return;
  gs.currentPhase = requiredPhase(room, pi, event, params);
}

// ═══════════════════════════════════════════════════════════════════
//  AKTIONEN: Zugwächter um die normalen do*-Handler des Servers
//
//  Die Handler (doPlaySpell …) bleiben unverändert. Dieser Wächter prüft, ob
//  der Spieler dran ist, lässt den Handler laufen und misst danach, ob eine
//  Aktion VERBRAUCHT wurde (Hooks, heroesActedThisTurn, HOPT). Dann wird der
//  Akteur erschöpft und der Zug geht weiter.
//
//    play_spell / play_creature / activate_ability   Haupt-Aktion → Hero erschöpft
//                                                    (Zusatz-/Inherent-Aktion: Zug weg, Hero nicht erschöpft)
//    activate_hero_effect                            Zug weg, Hero NICHT erschöpft
//    activate_creature_effect                        Zug weg, Creature erschöpft
// ═══════════════════════════════════════════════════════════════════
const CONSUMING_KINDS = new Set(['play_spell', 'play_creature', 'activate_ability', 'activate_hero_effect', 'activate_creature_effect']);
const METER_HOOKS = new Set(['onAnyActionResolved', 'onActiveEffectUsed', 'afterCreatureEffect']);

function snapshotHopt(gs) { return { ...(gs.hoptUsed || {}) }; }
function changedHopt(gs, before) {
  const out = [];
  for (const [k, v] of Object.entries(gs.hoptUsed || {})) if (before[k] !== v) out.push(k);
  return out;
}

function creatureInstOf(engine, pi, params) {
  if (params.instId != null) return engine.cardInstances.find(c => c.id === params.instId) || null;
  const owner = params.charmedOwner != null ? params.charmedOwner : pi;
  return engine.cardInstances.find(c => c.owner === owner && c.zone === 'support'
    && c.heroIdx === params.heroIdx && c.zoneSlot === params.zoneSlot) || null;
}

// ── Aktionshaushalt je Held ─────────────────────────────────────────
// Die Engine zählt Aktionen je SPIELER und Turn (`_actionsPlayedThisPhase`, `heroesActedThisTurn`): Aktion 1 der Action Phase,
// danach das Zweite-Aktion-Fenster der Zusatzaktions-Gewährungen („Aktion 2"). Im Skill Test hat jeder HELD seine eigene
// Action Phase pro Round: Hauptaktion (erschöpft ihn) und danach höchstens eine zweite Aktion (Gewährung). Damit alle
// Engine-/Server-/Kartenprüfungen unverändert greifen, werden die beiden Zähler für die Dauer einer Aktion auf den Stand
// des handelnden Helden gestellt und danach zurück auf den neutralen Round-Stand.

/** Indizes der Helden dieses Sitzes, die in dieser Round ihre Hauptaktion verbraucht haben. */
function actedHeroesOf(st, seat) {
  const out = [];
  for (const k of Object.keys(st.exhaustedHeroes || {})) {
    const [s, h] = k.split(':');
    if (Number(s) === seat) out.push(Number(h));
  }
  return out;
}

/** Zähler auf den handelnden Helden stellen. Gibt die Daten fürs Zurückstellen zurück. */
function ecoEnter(st, ps, pi, kind, params) {
  const hi = (kind === 'activate_creature_effect' || !params || params.heroIdx == null) ? null : params.heroIdx;
  const key = hi == null ? null : heroKey(params.charmedOwner ?? pi, hi);   // Brettseite des Heroes (übernommene haben ihre eigene Hauptaktion)
  const eco = key ? (st.heroEco[key] || (st.heroEco[key] = { played: 0, playedTurn: 0 })) : null;
  ps._actionsPlayedThisPhase = eco ? eco.played : 0;
  ps._actionsPlayedThisTurn = eco ? eco.playedTurn : 0;        // zählt (anders als die Phase) auch Main-Phase-Aktionen
  ps.heroesActedThisTurn = key && st.exhaustedHeroes[key] ? [hi] : [];
  return { hi, key, eco };
}

/** Zähler des Helden sichern, dann zurück auf den neutralen Round-Stand. */
function ecoLeave(st, ps, pi, ctx) {
  if (ctx.eco) { ctx.eco.played = ps._actionsPlayedThisPhase || 0; ctx.eco.playedTurn = ps._actionsPlayedThisTurn || 0; }
  ps._actionsPlayedThisPhase = 0; ps._actionsPlayedThisTurn = 0;
  // Neutraler Round-Stand: alle Helden, die in dieser Round gehandelt haben (der Zug des Helden steht dann in exhaustedHeroes).
  const union = new Set(actedHeroesOf(st, pi));
  for (const h of (ps.heroesActedThisTurn || [])) if (h !== ctx.hi || !ctx.key || ctx.key === heroKey(pi, h)) union.add(h);
  ps.heroesActedThisTurn = [...union];
}

/** Wer handelt gerade? { seat, hi } für einen Helden, { seat, hi, slot, creature } für eine Kreatur (Brettseite). */
function actingOf(engine, pi, kind, params) {
  try {
    const owner = params && params.charmedOwner != null ? params.charmedOwner : pi;
    if (kind === 'activate_creature_effect') {
      const inst = creatureInstOf(engine, pi, params || {});
      return inst ? { seat: inst.owner, hi: inst.heroIdx, slot: inst.zoneSlot, creature: true } : null;
    }
    return params && params.heroIdx != null ? { seat: owner, hi: params.heroIdx } : null;
  } catch { return null; }
}

/** Läuft ein Handler fertig und gibt dann den Zug weiter, falls eine Aktion verbraucht wurde. */
async function act(room, pi, kind, params, fn, host) {
  const gs = room.gameState, engine = room.engine, st = gs && gs.skillTest;
  if (!st) return fn();
  if (st.phase !== 'battle' || gs.result) return false;
  if ((st.treiber || 0) > 0) return false;   // Zugwechsel läuft
  if (!CONSUMING_KINDS.has(kind)) { const r = await fn(); if (engine._stFlushReactions) engine._stFlushReactions(); return r; }
  if (gs.activePlayer !== pi || beschaeftigt(st)) return false;

  const runde = st.round;
  gs.currentPhase = requiredPhase(room, pi, kind, params);
  st.busy = true;
  st.acting = actingOf(engine, pi, kind, params);       // leuchtet auf den Brettern, bis die Aktion vorbei ist; danach ergraut er (erschöpft)
  st._delays = 0; engine._stPromptCounts = {};      // Schrittbudget und Wiederholungszähler dieser Aktion (siehe installRunawayBreaker / policy.chooseTargets)
  const token = (st.actToken = (st.actToken || 0) + 1);
  const ps = gs.players[pi];
  const eco = ecoEnter(st, ps, pi, kind, params);
  const actedBefore = (ps.heroesActedThisTurn || []).length;
  const hoptBefore = snapshotHopt(gs);
  const meter = engine._stMeter = { active: true, events: [] };
  let ok = false;
  // Diagnose: hängt eine Aktion (z. B. wartet ein Prompt auf einen Menschen), steht hier, worauf.
  const wd = setTimeout(() => {
    const pend = engine._pendingPrompt || engine._pendingGenericPrompt || gs.effectPrompt || null;
    console.warn(`[skilltest] Aktion ${kind} von Sitz ${pi} hängt seit 8 s; wartet auf:`, JSON.stringify(pend && { type: pend.type, owner: pend.ownerIdx ?? pend.playerIdx, title: pend.title }) || 'unbekannt',
      'chain:', !!gs._chainResolvingLock, 'spellDepth:', gs._spellResolutionDepth || 0);
  }, 8000);
  try { ok = await fn(); }
  catch (err) { if (!engine._inMctsSim) console.error(`[skilltest] ${kind} threw:`, err && err.stack || err); }
  clearTimeout(wd);
  if (engine._stFlushReactions) engine._stFlushReactions();      // Reaktionen dieser Aktion bewerten (Lernkanal)
  if (st.actToken !== token) { ecoLeave(st, ps, pi, eco); return ok; }     // vom Wächter aufgegeben (siehe battle.js startPromptWatchdog)
  meter.active = false;
  st.acting = null;

  const acted = (ps.heroesActedThisTurn || []).slice(actedBefore);
  const actedHeroes = acted.slice();
  if (gs.result) { st.busy = false; ecoLeave(st, ps, pi, eco); return ok; }
  const hopt = changedHopt(gs, hoptBefore);
  const ev = (n) => meter.events.some(e => e.name === n);
  let consumed = false;
  if (kind === 'play_spell' || kind === 'play_creature' || kind === 'activate_ability') {
    consumed = acted.length > 0 || meter.events.some(e => e.name === 'onAnyActionResolved' && !(e.data && e.data.isFree)) || ev('onActiveEffectUsed');
  } else if (kind === 'activate_hero_effect') {
    consumed = ev('onActiveEffectUsed') || acted.length > 0 || hopt.some(k => k.startsWith('hero-effect:'));
  } else if (kind === 'activate_creature_effect') {
    consumed = ev('afterCreatureEffect') || acted.length > 0 || hopt.some(k => k.startsWith('creature-effect:'));
  }
  const seite = params && params.charmedOwner != null ? params.charmedOwner : pi;
  if (consumed) for (const hi of acted) st.exhaustedHeroes[heroKey(params && hi === params.heroIdx ? seite : pi, hi)] = true;
  ecoLeave(st, ps, pi, eco);
  if (consumed && kind === 'activate_creature_effect') {
    const inst = creatureInstOf(engine, pi, params || {});
    if (inst) st.exhaustedCreatures[inst.id] = true;
  }
  await nachKette(engine);
  if (st.actToken !== token) return ok;
  st.busy = false;
  if (!consumed) { await weiterNachAktion(room, pi, host); return ok; }
  delete st._uebernahme;
  if (gs.result) return ok;
  zugendeEinloesen(engine, pi);
  st.turnsTaken[pi] = (st.turnsTaken[pi] || 0) + 1;
  engine.log && engine.log('skilltest_turn', { seat: pi, kind, round: st.round });
  if (gs.activePlayer === pi && st.round === runde) await advance(engine, host, pi);
  return ok;
}

/** Aufgeschobenes der Karte („after that …", Gate to the Armory: Zugende) gehört noch zu ihr: vor dem Zugwechsel auflösen. Im Lookahead nicht (wie bisher). */
async function nachKette(engine) {
  if (engine._inMctsSim || engine.gs.result) return;
  try { await engine._runPostChainActions(); } catch (e) { console.error('[skilltest] Nach-Ketten-Aktionen:', e && e.message); }
}

/**
 * Nach einer Aktion, die den Zug nicht verbraucht (freie Karte, abgebrochene Karte): Der Sitz bleibt am Zug — außer ein Effekt hat ihn beendet, der Spieler hat aufgegeben oder ist
 * dabei ausgeschieden und hat keinen Akteur mehr. Ist er mittendrin gegangen oder war seine Zeit um (`_uebernahme`), spielt jetzt die CPU weiter.
 */
async function weiterNachAktion(room, pi, host) {
  const gs = room.gameState, engine = room.engine, st = gs.skillTest;
  if (gs.result || gs.activePlayer !== pi || beschaeftigt(st)) return;
  if (!gs.potionTargeting) require('./gegner-wahl').fokusEnde(engine);   // „your opponent" der nächsten Karte ist wieder offen; wartet noch die Zielwahl der Karte, gilt er weiter
  const uebernommen = st._uebernahme === pi;
  delete st._uebernahme;
  zugendeEinloesen(engine, pi);
  if ((st.surrendered || []).includes(pi)) { await passRound(room, pi, host); return; }
  if (st.passed[pi] || ((st.eliminated || []).includes(pi) && !seatHasActor(engine, pi))) {
    if (st.passed[pi]) st.turnsTaken[pi] = (st.turnsTaken[pi] || 0) + 1;
    await advance(engine, host, pi);
    return;
  }
  engine.sync();   // der letzte Zustand trug noch `busy`: „END MY ROUND" blieb sonst grau
  if (uebernommen) host.scheduleBotTurn(room, pi, { forced: true });
}

/**
 * Freie Karten und Effekte (Potion, Artifact, Ability, Surprise, Area …) verbrauchen den Zug nicht, aber solange eine läuft (samt Antworten der anderen), ist der Sitz beschäftigt. server.js legt
 * diesen Rahmen um alle freien Spielwege; in einer laufenden Aktion (`busy`) ist er ein Durchgriff. Eine eröffnete, noch nicht bestätigte Zielwahl (Potion) zählt nicht: sie lässt sich zurücknehmen.
 */
async function freieAktion(room, pi, fn, host) {
  const gs = room.gameState, engine = room.engine, st = gs && gs.skillTest;
  if (!st || st.phase !== 'battle' || gs.result || st.busy) return fn();
  if ((st.treiber || 0) > 0) return false;   // Zugwechsel läuft
  const marke = st.freiMarke || 0;
  if (!st.frei) { st.freiNr = (st.freiNr || 0) + 1; st._delays = 0; engine._stPromptCounts = {}; }   // wie in `act`: Schrittbudget und Wiederholungszähler gelten je Karte
  st.frei = (st.frei || 0) + 1;
  try {
    const r = await fn();
    if (st.frei === 1) { if (engine._stFlushReactions) engine._stFlushReactions(); await nachKette(engine); }
    return r;
  } finally {
    if ((st.freiMarke || 0) === marke) {     // sonst hat sie der Wächter schon aufgegeben (battle.js startPromptWatchdog)
      st.frei--;
      if (!st.frei) await weiterNachAktion(room, pi, host).catch(e => console.error('[skilltest] nach freier Karte:', e && e.stack || e));
    }
  }
}

/** „Attack" ist im Modus keine Handkarte: ein Klick spielt die echte Karte kurz ein und räumt sie danach weg. */
async function playBaseAttack(room, pi, heroIdx, host) {
  const gs = room.gameState, engine = room.engine, ps = gs.players[pi];
  if (gs.activePlayer !== pi || gs.potionTargeting || (gs.skillTest && beschaeftigt(gs.skillTest))) return false;
  ps.hand.push('Attack');
  if (gs.skillTest) gs.skillTest.virtualAttack = pi;    // die Karte gibt es nur für den Server; die Oberfläche bekommt sie nie zu sehen (server.js sendGameState)
  const handIndex = ps.hand.length - 1;
  const params = { cardName: 'Attack', handIndex, heroIdx };
  const discardBefore = ps.discardPile.length;
  let ok = false;
  try { ok = await act(room, pi, 'play_spell', params, () => host.doPlaySpell(room, pi, params), host); }
  finally {
    if (gs.skillTest) delete gs.skillTest.virtualAttack;
    // Die virtuelle Karte darf nirgends zurückbleiben (Hand, Ablage, Instanzen).
    const h = ps.hand.lastIndexOf('Attack');
    if (h >= 0) ps.hand.splice(h, 1);
    for (let i = ps.discardPile.length - 1; i >= discardBefore - 1 && i >= 0; i--) {
      if (ps.discardPile[i] === 'Attack') { ps.discardPile.splice(i, 1); break; }
    }
    const idx = engine.cardInstances.findIndex(c => c.name === 'Attack' && c.owner === pi && (c.zone === 'discard' || c.zone === 'hand'));
    if (idx >= 0) engine.cardInstances.splice(idx, 1);
    engine.sync();
  }
  return ok;
}

/** Spieler beendet seine Round: alle seine übrigen Akteure verfallen bis zur nächsten Round. */
async function passRound(room, pi, host) {
  const gs = room.gameState, engine = room.engine, st = gs.skillTest;
  if (!st || st.phase !== 'battle' || gs.result || gs.activePlayer !== pi || beschaeftigt(st)) return false;
  if (gs.potionTargeting && host && host.zielwahlAbbrechen) host.zielwahlAbbrechen(room);   // eröffnete, nicht bestätigte Karte: zurück auf die Hand
  st.passed[pi] = true;
  engine.log && engine.log('skilltest_pass', { seat: pi, round: st.round });
  await advance(engine, host, pi);
  return true;
}

/**
 * Klick auf eine eigene Kreatur OHNE aktiven Effekt: sie gilt als benutzt (ergraut bis zur nächsten Round) und der Zug geht weiter —
 * wie jede andere Aktion, nur ohne Wirkung. Kreaturen mit aktivem Effekt laufen über `activate_creature_effect`.
 */
async function skipWithCreature(room, pi, params, host) {
  const gs = room.gameState, engine = room.engine, st = gs.skillTest;
  if (!st || st.phase !== 'battle' || gs.result || gs.activePlayer !== pi || gs.potionTargeting || beschaeftigt(st)) return false;
  const { heroIdx, zoneSlot, charmedOwner } = params || {};
  if (charmedOwner != null || !Number.isInteger(heroIdx) || !Number.isInteger(zoneSlot)) return false;
  const inst = engine.cardInstances.find(c => c.zone === 'support' && c.owner === pi && (c.controller ?? c.owner) === pi && c.heroIdx === heroIdx && c.zoneSlot === zoneSlot);
  if (!inst) return false;
  const cd = engine._getCardDB()[inst.name];
  if (!cd || cd.cardType !== 'Creature') return false;
  let script = null;
  try { script = require('../cards/effects/_loader').loadCardEffect((inst.counters && inst.counters._effectOverride) || inst.name); } catch { script = null; }
  if (script && script.onCreatureEffect) return false;                   // hat einen aktiven Effekt: den spielt man, statt auszusetzen
  if (st.exhaustedCreatures[inst.id]) return false;                      // schon benutzt
  st.exhaustedCreatures[inst.id] = true;
  st.turnsTaken[pi] = (st.turnsTaken[pi] || 0) + 1;
  engine.log && engine.log('skilltest_turn', { seat: pi, kind: 'creature_skip', round: st.round });
  await advance(engine, host, pi);
  return true;
}

module.exports = {
  act, freieAktion, zugendeEinloesen, beschaeftigt, playBaseAttack, actedHeroesOf, passRound, skipWithCreature, setWatch, CONSUMING_KINDS, METER_HOOKS, requiredPhase, setPhaseFor,
  roundOrder, nextStarter, heroKey, heroAlive, heroActors, creatureActors, heroEffectActors, hasActor, seatHasActor,
  seatAlive, livingSeats, withActive,
  startRound, endRound, beginTurn, advance, pickNextSeat, isIncapacitated, roundTurn,
  PHASE_ACTION,
};
