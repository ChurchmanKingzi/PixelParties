'use strict';
// ═══ GESCHLOSSENES MODUL: Tutorial-Duell der Pixel Academy (Server) ═══
// Spielgestalter 22.12.2026: Auf der Fähre fordert Nathan Rowan heraus; das Duell ist das Tutorial der Kampagne. Starthand, Nachzüge und
// Nathans erster Zug sind festgelegt, Rowan beginnt, es gibt keinen Mulligan. Der Spieler folgt Rowans innerem Monolog Schritt für Schritt;
// jeder andere Spielzug wird abgewiesen, bis der letzte geführte Schritt getan ist. Danach ist es ein gewöhnliches Duell, das man gewinnen
// oder verlieren kann. Rowan ist immer Spieler 0, Nathan Spieler 1.
//
// Die Texte (Rowans Gedanken, Hervorhebungen) stehen im Client: public/app-academy-tutorial.jsx, je Schritt unter derselben Kennung.
//
// Schnittstelle (server.js benutzt nur diese):
//   fromClient(raw)            Kennung des Clients prüfen → 'ferry_nathan' oder null
//   prepareDecks(id, my, foe)  vor setupGameState: Paulies Karte in Nathans Deck legen (foe wird verändert)
//   setup(gs, id)              nach setupGameState: Decks legen und gs.academyTutorial anlegen → true, wenn das Tutorial läuft
//   active(gs)                 läuft ein Tutorial-Duell?
//   view(room)                 Stand für den Client { id, step, n, of } (schaltet erledigte Schritte weiter)
//   gate(room, ev, params)     darf Rowan das gerade? → null (ja) oder die Kennung des laufenden Schritts (nein)
//   driver(room, fallback, h)  CPU-Treiber: Nathans erster Zug nach Plan, danach `fallback`
//   STEPS                      Kennungen der Schritte in Reihenfolge
// Spielzustand (nur hier geschrieben): gs.academyTutorial = { id, i, did: {…} }.

const ME = 0, FOE = 1;
const NICOLAS = 0, TARLEINN = 1, SEMI = 2, MIZUNE = 2;
const IDS = ['ferry_nathan'];
const DM = 'Destruction Magic', EYE = 'The White Eye', GEAR = 'Dark Gear', ISLE = "Tarleinn's Floating Island", TRAP = 'Booby Trap';
const STORM = 'Gathering Storm', MAGNET = 'Magnetic Potion', MANA = 'Elixir of Mana', HATCH = 'Wire Hatchling', SM = 'Summoning Magic';
const HEROES = ['Nicolas, the Hidden Alchemist', 'Tarleinn the Traveler', 'Treasure Huntress Semi'];

// Oberste Karten: fünf Starthandkarten, der Zug der ersten Runde (Floating Island), der Zug der zweiten (Booby Trap).
const MY_TOP = [DM, DM, EYE, GEAR, 'Magic Arrows', ISLE, TRAP];
const MY_POTIONS = [MAGNET, MANA];
const FOE_TOP = [SM, HATCH, 'War Chest', 'Minocrete War Counselor', 'Harpyformer Choir', 'Censpartan War Counselor'];

const P = { MAIN1: 2, ACTION: 3, MAIN2: 4 };
const has = (list, name) => (list || []).includes(name);
const stack = (ps, hi, name) => (ps.abilityZones?.[hi] || []).reduce((n, z) => Math.max(n, (z || [])[0] === name ? z.length : 0), 0);
const supports = (ps, hi, name) => (ps.supportZones?.[hi] || []).some(z => has(z, name));
const asked = (gs) => !!(gs.potionTargeting || gs.effectPrompt);
const foeCreature = (gs) => (gs.players[FOE].supportZones || []).some(h => (h || []).some(z => has(z, HATCH)));
const ability = (gs, p, name) => has((gs.players[ME].abilityZones?.[p.heroIdx] || [])[p.zoneIdx], name);
// Alchemy fragt nach („Spend 4 Gold …?“): Ja und Nein sind erlaubt, ein Nein lässt den Schritt offen.
const brew = (e, p, gs) => (e === 'activate_free_ability' && ability(gs, p, 'Alchemy')) || (e === 'effect_prompt_response' && gs.effectPrompt?.title === 'Alchemy');
const phaseTo = (p, soll) => p.targetPhase === undefined || p.targetPhase === soll;

// Je Schritt: ok(ev, p, gs) = erlaubter Spielzug (Antworten auf Rückfragen sind eigene Ereignisse), done(gs, did) = erledigt.
// Was der Schritt nicht nennt, weist `gate` ab. `did` merkt Antworten, die man dem Spielfeld hinterher nicht ansieht.
const LIST = [
  { id: 'attach1', ok: (e, p) => e === 'play_ability' && p.cardName === DM && p.heroIdx === TARLEINN && mine(p),
    done: (gs) => stack(gs.players[ME], TARLEINN, DM) >= 2 },
  { id: 'alchemy1', ok: brew,
    done: (gs) => has(gs.players[ME].hand, MAGNET) },
  { id: 'action1', ok: (e, p) => e === 'advance_phase' && phaseTo(p, P.ACTION), done: (gs) => gs.currentPhase >= P.ACTION },
  { id: 'adventure', ok: (e, p, gs) => e === 'activate_ability' && ability(gs, p, 'Adventurousness'), done: (gs) => gs.currentPhase >= P.MAIN2 },
  { id: 'end1', ok: (e) => e === 'advance_phase', done: (gs) => gs.turn >= 2 },
  { id: 'foe1', ok: () => false, done: (gs) => gs.turn >= 3 && gs.activePlayer === ME && gs.currentPhase === P.MAIN1 },
  { id: 'trap', ok: (e, p) => e === 'play_surprise' && p.cardName === TRAP && p.heroIdx === TARLEINN && mine(p),
    done: (gs) => (gs.players[ME].surpriseZones?.[TARLEINN] || []).length > 0 },
  { id: 'alchemy2', ok: brew, done: (gs) => has(gs.players[ME].hand, MANA) },
  { id: 'magnet', ok: (e, p) => (e === 'use_potion' && p.cardName === MAGNET) || (e === 'effect_prompt_response' && p.response?.cardName === STORM),
    done: (gs) => has(gs.players[ME].hand, STORM) },
  { id: 'attach2', ok: (e, p) => e === 'play_ability' && p.cardName === DM && p.heroIdx === TARLEINN && mine(p),
    done: (gs) => stack(gs.players[ME], TARLEINN, DM) >= 3 },
  { id: 'eye', ok: (e, p) => e === 'play_artifact' && p.cardName === EYE && p.heroIdx === TARLEINN && mine(p),
    done: (gs) => supports(gs.players[ME], TARLEINN, EYE) },
  { id: 'isle', ok: (e, p) => e === 'play_spell' && p.cardName === ISLE && p.heroIdx === TARLEINN,
    done: (gs) => gs.potionTargeting?.ownerIdx === ME },
  { id: 'decline', ok: (e) => e === 'cancel_potion', note: 'declined', done: (gs, did) => !!did.declined && !asked(gs) },
  { id: 'action2', ok: (e, p) => e === 'advance_phase' && phaseTo(p, P.ACTION), done: (gs) => gs.currentPhase >= P.ACTION },
  { id: 'storm', ok: (e, p) => e === 'play_spell' && p.cardName === STORM && p.heroIdx === TARLEINN,
    done: (gs) => supports(gs.players[ME], TARLEINN, STORM) && gs.potionTargeting?.ownerIdx === ME },
  { id: 'heal', ok: (e, p) => e === 'confirm_potion' && Array.isArray(p.selectedIds) && p.selectedIds.length === 1 && p.selectedIds[0] === `hero-${ME}-${TARLEINN}`,
    note: 'healed', done: (gs, did) => !!did.healed && gs.effectPrompt?.ownerIdx === ME },
  { id: 'draw', ok: (e, p) => e === 'effect_prompt_response' && !!p.response && !p.response.cancelled && p.response.confirmed !== false,
    note: 'drawn', done: (gs, did) => !!did.drawn && !asked(gs) && gs.currentPhase >= P.MAIN2 },
  // Freiwillig: Dark Gear auf Nathans Creature — der Spieler darf ab hier alles, auch einfach den Zug beenden.
  { id: 'gear', ok: () => true, done: (gs) => gs.activePlayer !== ME || !foeCreature(gs) || (!has(gs.players[ME].hand, GEAR) && !asked(gs)) },
  { id: 'free', ok: () => true, done: () => false },
];
const STEPS = LIST.map(s => s.id);
function mine(p) { return p.heroOwner === undefined || p.heroOwner === null || p.heroOwner === ME; }

// Ereignisse, die das Spiel weiterbringen und deshalb geführt sind. Alles andere (Handsortierung, Zielvorschau, Aufgeben, Verlassen) bleibt frei.
const GUIDED = new Set(['advance_phase', 'play_ability', 'play_surprise', 'activate_ability', 'activate_free_ability', 'activate_hero_effect',
  'activate_area_effect', 'activate_creature_effect', 'activate_discard_effect', 'activate_equip_effect', 'activate_permanent', 'activate_hand_card',
  'play_creature', 'play_spell', 'play_artifact', 'use_potion', 'use_artifact_effect', 'confirm_potion', 'cancel_potion', 'effect_prompt_response', 'ascend_hero']);

const fromClient = (raw) => (typeof raw === 'string' && IDS.includes(raw) ? raw : null);
const active = (gs) => !!(gs && gs.academyDuel === true && gs.academyTutorial);

/** Die Wire Hatchling gehört Nathans kleinem Bruder Paulie, der sie ihm als Glücksbringer mitgegeben hat (ferry_prologue): sie ersetzt eine
 *  Harpyformer Choir, nur in diesem Duell. Danach liegt sie im Deckel seiner Box, „where it's safe“. */
function prepareDecks(id, my, foe) {
  if (!id || !foe) return;
  const m = foe.mainDeck || [], i = m.indexOf('Harpyformer Choir');
  if (!m.includes(HATCH) && i >= 0) m[i] = HATCH;
}

/** `names` in dieser Reihenfolge nach oben holen; fehlt eine Karte, bleibt der Stapel, wie er ist (false). */
function toTop(deck, names) {
  const rest = deck.slice(), top = [];
  for (const n of names) { const i = rest.indexOf(n); if (i < 0) return false; top.push(rest.splice(i, 1)[0]); }
  deck.splice(0, deck.length, ...top, ...rest);
  return true;
}

function setup(gs, id) {
  if (!gs || gs.academyDuel !== true || !fromClient(id)) return false;
  const me = gs.players[ME], foe = gs.players[FOE];
  const fits = HEROES.every((n, i) => me.heroes?.[i]?.name === n) && foe.heroes?.[MIZUNE]?.name === 'Silent Water Mizune';
  if (!fits || !toTop(me.mainDeck, MY_TOP) || !toTop(me.potionDeck, MY_POTIONS) || !toTop(foe.mainDeck, FOE_TOP)) {
    console.warn('[Academy-Tutorial] Decks passen nicht zum Drehbuch — das Duell läuft ohne Führung.');
    return false;
  }
  gs.academyTutorial = { id, i: 0, did: {} };
  return true;
}

function advance(gs) {
  const t = gs.academyTutorial;
  while (t.i < LIST.length - 1 && LIST[t.i].done(gs, t.did)) t.i++;
  return LIST[t.i];
}

function view(room) {
  const gs = room?.gameState, engine = room?.engine;
  if (!active(gs)) return null;
  // Simulationen der CPU rechnen auf demselben Zustand: dort nie weiterschalten.
  const s = (engine && (engine._inMctsSim || engine._fastMode)) ? LIST[gs.academyTutorial.i] : advance(gs);
  return { id: gs.academyTutorial.id, step: s.id, n: gs.academyTutorial.i + 1, of: LIST.length };
}

function gate(room, ev, params) {
  const gs = room?.gameState;
  if (!active(gs) || gs.result || !GUIDED.has(ev)) return null;
  const s = advance(gs), p = params || {};
  let ok = false;
  try { ok = !!s.ok(ev, p, gs); } catch { ok = false; }
  if (!ok) return s.id;
  if (s.note) gs.academyTutorial.did[s.note] = true;
  return null;
}

/** Nathans erster Zug: Summoning Magic an Mizune, Wire Hatchling beschwören, Tarleinns HP halbieren, Zug beenden. */
async function planned(room, engine, h) {
  const gs = engine.gs, ps = gs.players[FOE], wait = (ms) => new Promise(r => setTimeout(r, ms));
  const show = () => { for (let i = 0; i < 2; i++) h.sendGameState(room, i); h.sendSpectatorGameState(room); };
  await wait(1100);
  const slot = (ps.abilityZones[MIZUNE] || []).findIndex(z => (z || [])[0] === SM);
  await h.doPlayAbility(room, FOE, { cardName: SM, handIndex: ps.hand.indexOf(SM), heroIdx: MIZUNE, zoneSlot: slot });
  show(); await wait(1200);
  await engine.advancePhase(FOE);
  show(); await wait(900);
  const orig = engine.promptEffectTarget;
  engine.promptEffectTarget = async function (pi, targets, config) {
    const t = pi === FOE && (targets || []).find(x => x && x.type === 'hero' && x.owner === ME && x.heroIdx === TARLEINN && !x.ineligible);
    return t ? [t.id] : orig.call(this, pi, targets, config);
  };
  try { await h.doPlayCreature(room, FOE, { cardName: HATCH, handIndex: ps.hand.indexOf(HATCH), heroIdx: MIZUNE, zoneSlot: 0 }); }
  finally { engine.promptEffectTarget = orig; }
  show(); await wait(1200);
  for (let k = 0; k < 4 && !gs.result && gs.turn === 2 && gs.activePlayer === FOE; k++) { await engine.advancePhase(FOE); show(); await wait(500); }
}

function driver(room, fallback, h) {
  return async function academyTutorialTurn(engine) {
    if (active(engine.gs) && engine.gs.turn === 2 && engine.gs.activePlayer === FOE && !engine._inMctsSim) return planned(room, engine, h);
    return fallback(engine);
  };
}

module.exports = { fromClient, prepareDecks, setup, active, view, gate, driver, STEPS, MY_TOP, FOE_TOP };
