'use strict';
// ═══ GESCHLOSSENES MODUL: Academy-Skills (Server) ═══
// Spielgestalter (academy/writing/QUESTS.md, „Rahmen“ und „Überblick Skills“): Am Ende ihrer Quest gibt eine Figur Rowan einen Skill;
// genau einer ist ausgerüstet. Die Academy schickt ihn beim Duellstart als `skillFx` mit (academy/src/skills.js → game-bridge.js →
// public/app-academy.jsx → socket `start_campaign_duel`), nur in Duellen nach den normalen Regeln (nie im Friday Night Draft, in der
// Rallye, im Skill Test, in Rätseln, in Ziel-Duellen, beim Deck-Tausch). Getränk und Skill wirken zusammen. Rowan ist immer Spieler 0.
//
// Schnittstelle (server.js benutzt nur diese):
//   fromClient(raw, opts)  skillFx des Clients prüfen → { id, card } oder null (opts.goal / opts.opponentDeck: dann nie)
//   setup(gs, skill)       nach setupGameState, vor startGameEngine: Ausgangswerte (HP, Gold, Mulligans) und gs.academySkill
//   firstPlayer(skill)     0, wenn der Skill Rowan anfangen lässt (Head Start), sonst null
//   openingHand(gs, pi)    Größe der Anfangshand (Mise en Place: 7 statt 5)
//   install(engine)        in afterInit: hängt die Wirkungen an runHooks (nie in einer MCTS-Simulation)
//   magnusTop(deck)        die fünf häufigsten Karten eines Decks (Scouting Report; dieselbe Rechnung wie academy/src/skills.js)
//   NAMES                  id → { name, keepsake }
// Spielzustand (nur hier geschrieben): gs.academySkill = { id, card, turns: [eigene Züge Rowan, Gegner], used: { … } }.
// Wirkungen laufen über die Engine-Tore (actionDrawCards, actionGainGold, actionDealDamage …), damit Reaktionen, Sperren und
// Minderungen normal greifen. Die CPU hat nie einen Skill; Wahlen (Ashton, Leona, Pippa, Viktor) fragt der Server den Spieler; Magnus wählt der Client vor der Partie (skillFx.card), der Server prüft sie gegen magnusTop.
const { HOOKS, hasNumericCreatureLevel, isSummonablePileCreature } = require('./cards/effects/_hooks');

const SIDE = 0, FOE = 1;
// NUR IN DER KAMPAGNE (Spielgestalter 10.12.2026): Skills (und Getränke) greifen ausschließlich in Pixel-Academy-Duellen, nie online,
// gegen andere Spieler oder in anderen CPU-Partien. Der Server setzt gs.academyDuel = true nur im Academy-Zweig von createCpuBattle
// (start_campaign_duel mit academy); ohne diese Marke tut jede Funktion hier nichts, egal was in gs.academySkill steht.
const aktiv = (gs) => !!(gs && gs.academyDuel === true && gs.academySkill && NAMES[gs.academySkill.id]);
const NAMES = {
  anni: ['Good Dog', 'Anni’s red-pen warning'], ashton: ['Read the Replays', 'Ashton’s silver knife'], baylee: ['Plant Your Feet', 'Baylee’s advice'],
  branden: ['Too Much', 'Branden’s turn sheet'], cas: ['Commentary Box', 'Cas’s lapel mic'], dmitri: ['Waking Hour', 'Dmitri’s thermos'],
  eberhart: ['On the Beat', 'Eberhart’s training plan'], ed: ['Dare Ya', 'Ed’s knife'], eloise: ['Only a Painting', 'Eloise’s portrait'],
  fiona: ['The Wheel Turns', 'Fiona’s sweater'], freddie: ['Well Swum', 'Freddie’s drawing'], freya: ['Cold Open', 'Freya’s tin cup'],
  georgie: ['Hatchling', 'Georgie’s dragon drawing'], gideon: ['Adjourned', 'Gideon’s left glove'], hedda: ['Deep Roots', 'Hedda’s banner'],
  inya: ['Hop Wide', 'Inya’s bunny charm'], jessica: ['Old Money', 'Jessica’s brooch'], junho: ['Hotfix', 'Junho’s note'],
  leona: ['Borrowed Brilliance', 'Leona’s case report'], livvie: ['Earned', 'Livvie’s receipt'], magnus: ['Scouting Report', 'Magnus’s playbill'],
  maisie: ['Overdraft', 'Maisie’s fuse'], marit: ['Encore', 'Marit’s kiss'], mikoto: ['Rehearsed', 'Mikoto’s list'], nathan: ['Straight In', 'Nathan’s notebook'],
  noor: ['Called Turn', 'Noor’s ruling'], pippa: ['Split', 'Pippa’s photo'], rafa: ['Mise en Place', 'Rafa’s recipe'], rana: ['Match Point', 'Rana’s second-place chip'],
  sammy: ['Denied', 'Sammy’s invitation'], sunny: ['Head Start', 'Sunny’s stopwatch'], teobalt: ['On the List', 'Teobalt’s duty roster'],
  tobias: ['Light Fingers', 'Enzo’s key'], tomi: ['Toll', 'Tomi’s IOU'], trixie: ['Chain Reaction', 'Lantern, the butterfly'],
  victoria: ['All the Pretty Things', 'Victoria’s ribbon'], viktor: ['Shifting Sands', 'Viktor’s contour study'],
};
const IDS = Object.keys(NAMES);

/** skillFx des Clients → { id, card } oder null. In Ziel-Duellen und mit fremdem Gegnerdeck (Deck-Tausch, Rallye) gilt kein Skill. */
function fromClient(raw, opts = {}) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  if (opts.goal || opts.opponentDeck) return null;
  const id = typeof raw.id === 'string' ? raw.id : '';
  if (!NAMES[id]) return null;
  const card = (typeof raw.card === 'string' && raw.card.length <= 80 && /^[^<>]+$/.test(raw.card)) ? raw.card : null;
  return { id, card: (id === 'teobalt' || id === 'magnus') ? card : null };
}

/** Die fünf häufigsten Karten eines Decks (Main Deck), bei Gleichstand alphabetisch. */
function magnusTop(deck) {
  const n = {};
  for (const c of deck || []) if (typeof c === 'string' && c) n[c] = (n[c] || 0) + 1;
  return Object.keys(n).sort((a, b) => (n[b] - n[a]) || (a < b ? -1 : a > b ? 1 : 0)).slice(0, 5);
}

/** Ausgangswerte vor dem Start der Engine (Deep Roots, Dare Ya, Rehearsed) und der Zustand des Moduls. */
function setup(gs, skill) {
  if (!gs || gs.academyDuel !== true || !skill || !NAMES[skill.id]) return;
  gs.academySkill = { id: skill.id, card: skill.card || null, turns: [0, 0], used: {} };
  const me = gs.players && gs.players[SIDE];
  if (!me) return;
  if (skill.id === 'hedda') {           // Deep Roots: Heroes beginnen mit +60 HP (Startwerte vor dem ersten Zug)
    for (const h of me.heroes || []) {
      if (!h || !h.name) continue;
      h.maxHp = (h.maxHp || h.hp || 0) + 60; // engine-direkt-ok: Ausgangswerte vor Spielbeginn (wie die Deckwerte selbst)
      h.hp = (h.hp || 0) + 60;               // engine-direkt-ok: Ausgangswerte vor Spielbeginn
    }
  }
  if (skill.id === 'ed') me.gold = 6;    // Dare Ya: mit 6 Gold beginnen
  if (skill.id === 'mikoto') {           // Rehearsed: ein zweiter Mulligan (zählt zu einem Getränk-Mulligan dazu)
    const m = gs.mulliganExtra || (gs.mulliganExtra = [0, 0]);
    m[SIDE] = (m[SIDE] || 0) + 1;
  }
}

/** Head Start: Rowan beginnt (vor Getränk „Chaser“ und dem Ziel des Duells; Ziel-Duelle haben ohnehin keinen Skill). */
function firstPlayer(skill) { return skill && skill.id === 'sunny' ? SIDE : null; }

/** Größe der Anfangshand. */
function openingHand(gs, pi) {
  const k = aktiv(gs) && gs.academySkill;
  return (k && k.id === 'rafa' && pi === SIDE) ? 7 : 5;
}

// ── Laufzeit ────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
// Eine Scheinkarte als Quelle: Abfragen, Logzeilen und Schadensquellen tragen den Namen des Skills. Sie liegt in keiner Zone
// (die Engine listet sie nicht als Karte; Effekte, die „Karten“ zählen, sehen sie nie).
function quelle(engine) {
  const k = engine.gs.academySkill, nm = (NAMES[k.id] || [k.id])[0];
  if (!engine._academySkillInst || engine._academySkillInst.name !== nm) {
    engine._academySkillInst = { id: 'academy-skill-' + k.id, name: nm, owner: SIDE, controller: SIDE, originalOwner: SIDE,
      zone: 'academySkill', heroIdx: -1, zoneSlot: -1, counters: {}, getHook: () => null, loadScript: () => null, isAcademySkill: true };
  }
  return engine._academySkillInst;
}
const ctxFor = (engine, hookCtx) => engine._createContext(quelle(engine), hookCtx || {});
const userOf = (engine, pi) => (engine.gs.players[pi] || {}).username || '';
/** Kurze Ansage beim Spieler (Andenken + Name, wie „Encore — Marit’s kiss“) und eine Logzeile. */
function ansage(engine, detail) {
  const k = engine.gs.academySkill, [nm, keep] = NAMES[k.id] || [k.id, ''];
  engine.log('academy_skill', { player: userOf(engine, SIDE), skill: nm, keepsake: keep, detail: detail || null });
  try { engine._broadcastEvent('hero_announcement', { text: nm.toUpperCase() + (keep ? ' — ' + keep : '') }, { toPlayers: [SIDE] }); } catch (e) {}
}
const logOnly = (engine, detail) => { const k = engine.gs.academySkill; engine.log('academy_skill', { player: userOf(engine, SIDE), skill: (NAMES[k.id] || [k.id])[0], detail: detail || null }); };

// Wirkungen je Skill: { vor: { hook: fn }, nach: { hook: fn } } mit fn(engine, hookCtx, k). „vor“ läuft vor den Kartenzuhörern,
// „nach“ danach. Die Hooks und ihre Felder: cards/effects/_hooks.js, Engine-Aufrufe von runHooks.
const FX = {};


// ── kleine Helfer ──
const db = (engine) => engine._getCardDB();
const typOf = (engine, name) => (db(engine)[name] || {}).cardType || '';
const lebend = (engine, pi) => (engine.gs.players[pi].heroes || []).map((h, hi) => ({ h, hi })).filter(x => x.h && x.h.name && x.h.hp > 0);
const besitzerHeld = (engine, hero) => (typeof engine._findHeroOwner === 'function' ? engine._findHeroOwner(hero) : engine.gs.players.findIndex(ps => (ps.heroes || []).includes(hero)));
const seiteVon = (engine, inst) => { try { const s = engine.effektiveSeiten(inst); return s.controller ?? inst.controller ?? inst.owner; } catch (e) { return inst.controller ?? inst.owner; } };
// „your Creature" / „you summon" — EINE Auslegung für alle Skills:
//   istKreatur       eine Creature auf dem Brett nach ihren wirksamen Kartendaten: auch Tokens (Mummy, Invader), Artifact Creatures (Robird) und erweckte Karten; keine Puppets, nichts Verdecktes
//   istEigeneKreatur du KONTROLLIERST sie (nicht: du hast sie gespielt, oder sie liegt auf deiner Seite)
//   vonMirBeschworen der BESCHWÖRER bist du, egal auf wessen Seite sie landet (Elusive Hind, Plant Golem …): `engine.kartenSpieler`
// „target" (Called Turn) ist mehr: `engine.istTarget`, also auch Puppets.
const istKreatur = (engine, inst) => !!inst && inst.zone === 'support' && engine.zaehltAlsCreature(inst);
const istEigeneKreatur = (engine, inst) => istKreatur(engine, inst) && seiteVon(engine, inst) === SIDE;
/** Eine Creature, die du bei ihrem Tod kontrolliertest (`onCreatureDeath`: Todesdatensatz statt Instanz). */
const eigeneTote = (engine, h) => {
  const c = h.creature; if (!c || (c.controller ?? c.owner) !== SIDE) return null;
  const sk = require('./cards/effects/_loader').loadCardEffect(c.name);
  return sk && sk.choosableAsCreature ? null : c;   // Puppets
};
const vonMirBeschworen = (engine, h) => engine.kartenSpieler(h) === SIDE;
const schadenQuelle = (engine) => { const k = engine.gs.academySkill; return { name: (NAMES[k.id] || [k.id])[0], owner: SIDE, controller: SIDE, heroIdx: -1, academySkill: true }; };
const ziehe = async (engine, n, was) => { logOnly(engine, was || ('draw ' + n)); return engine.actionDrawCards(SIDE, n, { source: (NAMES[engine.gs.academySkill.id] || [''])[0] }); };
const plus = (h, d) => { if (h.amount === undefined) return; if (d > 0 && h.cannotBeIncreased) return; if (d < 0 && h.cannotBeReduced) return; h._flat = (h._flat || 0) + d; };
/** Zone für die zweite Kopie (Hop Wide): „is SUMMONED with it", also nur bei einem Hero, der sie selbst beschwören könnte (Spielgestalter 2.1.2027; „place" bräuchte das nicht), zuerst am Hero der ersten (`held` = { seite, heroIdx }). */
function platzFuer(engine, name, held) {
  const zonen = require('./cards/effects/_summon-eligibility').eligibleSummonZones(engine, SIDE, name, { nachKontrolle: true, quelle: 'deck' });
  return zonen.find(z => (z.owner ?? SIDE) === held.seite && z.heroIdx === held.heroIdx) || zonen[0] || null;
}
const heldVon = (engine, inst) => ({ seite: engine.physicalSide(inst), heroIdx: inst.heroIdx });
/** Du hast eine Creature aufs Brett gebracht: beschworen ODER platziert („place“ ist Beschwörung, CLAUDE.md), auch Tokens; nicht das Verschieben auf dem Brett und nichts Verdecktes. */
const eigeneBeschwoerung = (engine, h) => {
  const c = h.enteringCard;
  if (!c || h.toZone !== 'support' || h.fromZone === 'support' || h._verwahrungRueckkehr || h._isMove) return null;
  return istKreatur(engine, c) && vonMirBeschworen(engine, h) ? c : null;
};
const hpPlus = async (engine, inst, n) => { await engine.increaseMaxHp(inst, n, { source: schadenQuelle(engine), sourceOwner: SIDE }); };

// Zählt die begonnenen eigenen Züge je Seite (übersprungene Züge beginnen nicht und zählen nicht).
const zugBeginn = (engine, ctx, k) => { const p = engine.gs.activePlayer; if (p === SIDE || p === FOE) k.turns[p] = (k.turns[p] || 0) + 1; };

// ── Gold ──
FX.livvie = { vor: { [HOOKS.ON_RESOURCE_GAIN]: (engine, h) => {   // Earned: +3 Gold in jeder eigenen Resource Phase
  if (h.playerIdx !== SIDE || !h._isResourceGain) return;
  plus(h, 3); logOnly(engine, '+3 Gold');
} } };
FX.tomi = { vor: { [HOOKS.ON_RESOURCE_GAIN]: (engine, h) => {     // Toll: der Gegner bekommt in jeder seiner Resource Phases 2 Gold weniger
  if (h.playerIdx !== FOE || !h._isResourceGain) return;
  plus(h, -2); logOnly(engine, '-2 Gold');
} } };
FX.maisie = {                                                      // Overdraft: ≤ 0 Gold zu Beginn der Resource Phase → +6; am Zugende positives Gold → 0
  vor: { [HOOKS.ON_TURN_END]: async (engine) => {
    if (engine.gs.activePlayer !== SIDE) return;
    const g = engine.gs.players[SIDE].gold || 0;
    if (g > 0) { logOnly(engine, 'gold ' + g + ' → 0'); await engine.actionSetGold(SIDE, 0, { sourceName: 'Overdraft' }); }
  } },
  nach: { [HOOKS.ON_PHASE_START]: async (engine, h) => {
    if (engine.gs.activePlayer !== SIDE || h.phase !== 'RESOURCE') return;
    if ((engine.gs.players[SIDE].gold || 0) > 0) return;
    logOnly(engine, '+6 Gold'); await engine.actionGainGold(SIDE, 6, {});
  } },
};
// Ed (Dare Ya), Hedda (Deep Roots), Mikoto (Rehearsed), Rafa (Mise en Place), Sunny (Head Start): Ausgangswerte, siehe setup/openingHand/firstPlayer.

// ── Kosten (Jessica, Eberhart) ── install umwickelt die Preisrechnungen der Engine: `artifactPlayCost` (Handspiel, CPU, über sie auch `stufenArtefaktPreis`/`mengenKosten`:
// Dark Gear, Book of Doom …, der Rabatt geht dort EINMAL vom Gesamtpreis ab) und `_rxArtefaktPreis` (Reaction Artifacts). Karten mit eigener Rechnung (Lolek, Darion, Bow of the Hunt
// Goddess, Future Tech Copy Device) fragen `engine._artefaktDauerRabatt`.
/** Nachlass auf ein Artifact, das gerade `preis` kostet. */
function artefaktNachlass(engine, pi, name, preis) {
  const k = engine.gs.academySkill, cd = db(engine)[name] || {};
  if (!k || pi !== SIDE || cd.cardType !== 'Artifact' || !(preis > 0)) return 0;
  if (k.id === 'jessica') return Math.min(2, preis);                                     // Old Money: Artifacts −2 (mindestens 0)
  if (k.id === 'eberhart' && String(cd.subtype || '').toLowerCase() === 'equipment')      // On the Beat: zuletzt, nie unter die Hälfte des Aufdrucks, nie teurer
    return preis - Math.min(preis, Math.max(preis - 5, Math.ceil((cd.cost || 0) / 2)));
  return 0;
}
function kostenSchnitt(engine, pi, name, r, opts) {
  const k = engine.gs.academySkill;
  if (!k || pi !== SIDE || !r) return r;
  const faktor = r.faktor || 1, einfach = r.cost / faktor;   // Scales of Justice verdoppelt den Preis NACH allen Rabatten
  let sk = null; try { sk = require('./cards/effects/_loader').loadCardEffect(name); } catch (e) { sk = null; }
  // Preis je Ziel bzw. Stufe (`manualGoldCost`): hier steht nur der Grundpreis EINER Einheit, der volle Nachlass gilt für die Summe (`stufenArtefaktPreis`).
  const mengenpreis = !!(sk && sk.manualGoldCost);
  const cut = mengenpreis && k.id === 'jessica' ? ((db(engine)[name] || {}).cardType === 'Artifact' ? 2 : 0) : artefaktNachlass(engine, pi, name, einfach);
  if (!(cut > 0)) return r;
  if (k.id === 'eberhart' && opts && opts.heroIdx != null) { r.heroEquipReduction += cut; r.heroNetReduction += cut * faktor; } else r.handReduction += cut;
  r.costReduction += cut; r.cost = Math.max(0, einfach - cut) * faktor;
  return r;
}
/** Für die Anzeige der Handkosten (server.js handCostReductions): Rabatt, der nicht am Zielhelden hängt. */
function handCostCut(engine, pi, name) {
  const k = engine && aktiv(engine.gs) && engine.gs.academySkill;
  if (!k || pi !== SIDE || k.id !== 'jessica') return 0;
  const cd = db(engine)[name] || {};
  if (cd.cardType !== 'Artifact') return 0;
  try { if (require('./cards/effects/_loader').loadCardEffect(name)?.manualGoldCost) return 0; } catch (e) {}
  return Math.min(2, cd.cost || 0);
}

// ── Creatures ──
FX.anni = { nach: { [HOOKS.ON_CARD_ENTER_ZONE]: async (engine, h) => {   // Good Dog: beschworene Creatures +10 HP
  const c = eigeneBeschwoerung(engine, h); if (!c) return;
  await hpPlus(engine, c, 10); logOnly(engine, c.name + ' +10 HP');
} } };
FX.baylee = { nach: { [HOOKS.ON_CARD_ENTER_ZONE]: async (engine, h, k) => {   // Plant Your Feet: die erste beschworene Creature +100 HP
  const c = eigeneBeschwoerung(engine, h); if (!c || k.used.baylee) return;
  k.used.baylee = true; await hpPlus(engine, c, 100); ansage(engine, c.name + ' +100 HP');
} } };
FX.inya = { nach: { [HOOKS.ON_CARD_ENTER_ZONE]: async (engine, h, k) => {     // Hop Wide: die erste Creature der Stufe ≤ 1 bringt eine Kopie aus dem Deck mit
  const c = eigeneBeschwoerung(engine, h); if (!c || k.used.inya) return;
  const cd = engine.getEffectiveCardData(c) || db(engine)[c.name];
  if (!hasNumericCreatureLevel(cd) || cd.level > 1) return;   // Artifact Creatures haben keine Stufe
  k.used.inya = true;
  if ((engine.gs.players[SIDE].mainDeck || []).indexOf(c.name) < 0) return;
  const z = platzFuer(engine, c.name, heldVon(engine, c)); if (!z) return;
  ansage(engine, c.name);
  await engine.summonFromPile(SIDE, 'deck', c.name, z.heroIdx, z.slotIdx, { source: 'Hop Wide', alsZusatzaktion: true, hookExtras: { _academySkill: true }, ...((z.owner ?? SIDE) !== SIDE ? { heldSeite: z.owner } : {}) });
} } };
FX.georgie = { nach: { [HOOKS.ON_CREATURE_DEATH]: async (engine, h) => {     // Hatchling: eigene Creature stirbt im eigenen Zug → 1 Karte
  const c = eigeneTote(engine, h); if (!c || engine.gs.activePlayer !== SIDE) return;
  await ziehe(engine, 1, c.name + ' died: draw 1');
} } };
FX.trixie = { nach: { [HOOKS.ON_CREATURE_DEATH]: async (engine, h) => {      // Chain Reaction: eigene Creature besiegt → zufälliger Gegner-Hero 50 Schaden
  const c = eigeneTote(engine, h); if (!c) return;
  const ziele = lebend(engine, FOE); if (!ziele.length) return;
  const z = ziele[Math.floor(Math.random() * ziele.length)];
  logOnly(engine, c.name + ' → ' + z.h.name + ' 50');
  await engine.actionDealDamage(schadenQuelle(engine), z.h, 50, 'other', { sourceOwner: SIDE });
} } };
// Encore (Marit): eine Extraleben-Marke (wie Trial of Coolness) an jeder eigenen Creature, solange der Skill nicht verbraucht ist; die erste,
// die fällt, kehrt in ihre Zone zurück (Engine `_wiederbelebungNachTod`, umwickelt in install: halbe HP, keine Eile, nur einmal).
const ENCORE = 'Encore';
const encoreMarke = (m) => !!(m && m.by === ENCORE && m.academySkill);
/** Die Marken sitzen genau an den Creatures, die DU gerade kontrollierst: nach jedem Eintritt und Kontrollwechsel und unmittelbar vor jedem Schaden und jeder Zerstörung (install). */
function encoreAbgleich(engine) {
  const k = aktiv(engine.gs) && engine.gs.academySkill; if (!k || k.id !== 'marit') return;
  for (const c of engine.cardInstances) {
    if (!c || !c.counters) continue;
    const st = Array.isArray(c.counters._extraLifeStack) ? c.counters._extraLifeStack : [], i = st.findIndex(encoreMarke);
    const soll = !k.used.marit && !c._deathResolved && istEigeneKreatur(engine, c);
    if (soll && i < 0) engine.addExtraLife(c.counters, { by: ENCORE, academySkill: true });
    else if (!soll && i >= 0) {
      st.splice(i, 1);
      if (st.length) c.counters._extraLife = st[st.length - 1]; else { delete c.counters._extraLifeStack; delete c.counters._extraLife; }
    }
  }
}
FX.marit = { nach: Object.fromEntries([HOOKS.ON_CARD_ENTER_ZONE, 'onTakeControl', 'onControlReturned'].map(hk => [hk, (engine) => encoreAbgleich(engine)])) };
FX.pippa = { nach: { [HOOKS.AFTER_CREATURE_DAMAGE_BATCH]: async (engine, h, k) => {   // Split: eine Kopie einer verletzten, überlebenden Creature dazulegen
  if (k.used.pippa) return;
  for (const e of h.entries || []) {
    const c = e && e.inst; if (!c || e.cancelled || !(e.realDealt > 0 || e.amount > 0)) continue;
    if (!istEigeneKreatur(engine, c) || !((c.counters && c.counters.currentHp) > 0)) continue;
    // „place": nur angeboten, was ein fremder Effekt auch platzieren darf (Artifact Creatures nie, sie haben eigene Spielbedingungen; `platzAus`: Sperren, „only control 1", Kosten).
    if (!isSummonablePileCreature(db(engine)[c.name], c.name)) continue;
    const ps = engine.gs.players[SIDE], { seite, heroIdx } = heldVon(engine, c);
    const platz = (aus) => ((aus === 'hand' ? ps.hand : ps.mainDeck) || []).indexOf(c.name) < 0 ? null
      : (engine.beschwoerZonenFuer(SIDE, c.name, { livingHeroesOnly: true, seite, heroIdx, platzAus: aus }) || [])[0] || null;
    const zonen = { hand: platz('hand'), deck: platz('deck') };
    const karten = ['hand', 'deck'].filter(aus => zonen[aus]).map(source => ({ name: c.name, source }));
    if (!karten.length) continue;
    const wahl = await engine.promptGeneric(SIDE, { type: 'cardGallery', cards: karten, title: 'Split — Pippa’s photo',
      description: c.name + ' survived. You may place a copy of it from your hand or deck into ' + ((engine.gs.players[seite].heroes[heroIdx] || {}).name || 'its Hero') + '’s Support Zone.',
      confirmLabel: 'Place', cancellable: true });
    if (!wahl || wahl.cancelled || !wahl.cardName) return;
    const von = zonen[wahl.source] ? wahl.source : karten[0].source, z = zonen[von];
    k.used.pippa = true; ansage(engine, c.name + ' (' + von + ')');
    // Liegt danach nichts da (Pflichtkosten abgebrochen), ist der Skill nicht verbraucht.
    if (!(await engine.placeFromPile(SIDE, von, c.name, z.heroIdx, z.slotIdx, { source: 'Split', ...(seite !== SIDE ? { heldSeite: seite } : {}) }))) k.used.pippa = false;
    return;
  }
} } };

// ── Heroes ──
FX.freddie = { nach: { [HOOKS.ON_HERO_KO]: async (engine, h) => {          // Well Swum: eigener Hero besiegt → 2 Karten
  const hero = h.hero; if (!hero || hero.hp > 0 || besitzerHeld(engine, hero) !== SIDE) return;
  await ziehe(engine, 2, hero.name + ' defeated: draw 2');
} } };
FX.eloise = { vor: { [HOOKS.ON_HERO_KO]: (engine, h, k) => {               // Only a Painting: der letzte stehende Hero überlebt einmal mit 1 HP
  const hero = h.hero; if (!hero || k.used.eloise || hero.hp > 0 || besitzerHeld(engine, hero) !== SIDE) return;
  if (lebend(engine, SIDE).some(x => x.h !== hero)) return;
  k.used.eloise = true;
  hero.hp = 1;   // wie Guardian Angel: ein Held mit HP > 0 nach den KO-Hooks ist nicht besiegt (_heldKoAbwickeln)
  h.cancelled = true;   // die Niederlage findet nicht statt — keine Zuhörer für einen Tod, den es nicht gibt
  ansage(engine, hero.name + ' survives with 1 HP');
  engine.sync();
} } };
const matchPoint = (engine, h) => {                                          // Match Point: der letzte Gegner-Hero nimmt 50 % mehr Schaden
  const t = h.target; if (!t || !t.name || h.amount === undefined || h.cannotBeIncreased) return;
  if (besitzerHeld(engine, t) !== FOE) return;
  const l = lebend(engine, FOE); if (l.length !== 1 || l[0].h !== t) return;
  h._mul = (h._mul == null ? 1 : h._mul) * 1.5; logOnly(engine, t.name + ' ×1.5');
};
FX.rana = { vor: { [HOOKS.BEFORE_DAMAGE]: matchPoint, [HOOKS.BEFORE_TRUE_DAMAGE]: matchPoint } };   // „cannot be reduced or negated" (Rockfall) verbietet nur Senken

// ── Status ──
FX.branden = { vor: {                                                       // Too Much: Burn auf Gegnerzielen +10 je Tick
  [HOOKS.BEFORE_DAMAGE]: (engine, h) => {
    if (!h.source || h.source.name !== 'Burn' || !h.target || besitzerHeld(engine, h.target) !== FOE) return;
    plus(h, 10);
  },
  [HOOKS.BEFORE_CREATURE_DAMAGE_BATCH]: (engine, h) => {
    for (const e of h.entries || []) {
      if (!e || !e.inst || !e.source || e.source.name !== 'Burn' || seiteVon(engine, e.inst) !== FOE) continue;
      if (typeof e.modifyAmount === 'function') e.modifyAmount(10); else e.amount = (e.amount || 0) + 10;
    }
  },
} };
FX.dmitri = { nach: { [HOOKS.ON_STATUS_REMOVED]: async (engine, h) => {   // Waking Hour: Stun/Freeze endet an eigenem Hero → 1 Karte
  const n = h.statusName || h.status; if (n !== 'stunned' && n !== 'frozen') return;
  if (h.heroOwner !== SIDE || !h.target || !h.target.name || !(h.target.hp > 0)) return;
  await ziehe(engine, 1, h.target.name + ' woke up: draw 1');
} } };
FX.freya = { nach: { [HOOKS.ON_STATUS_APPLIED]: (engine, h, k) => {       // Cold Open: der erste eigene Freeze hält einen Zug länger, bei ALLEN Zielen dieser Karte (Spielgestalter 2.1.2027)
  const wurf = engine._currentEffectSource || null;   // ein Objekt je gespielter Karte bzw. Effekt
  if ((k.used.freya && !(wurf && wurf === engine._coldOpenWurf)) || (h.statusName || h.status) !== 'frozen' || !h.target) return;
  const o = h.opts || {}, quelle = o.sourceOwner ?? (o.source && (o.source.controller ?? o.source.owner)) ?? (engine._currentEffectSource && engine._currentEffectSource.owner);
  if (quelle !== SIDE) return;
  const st = h.target.statuses && h.target.statuses.frozen;
  const z = !st && h.target.zone === 'support' && h.target.counters && h.target.counters.frozen ? h.target.counters : null;   // Creature: die Dauer steht an ihren Countern
  if (!st && !z) return;
  k.used.freya = true; engine._coldOpenWurf = wurf;
  if (st) st.duration = (st.duration || 1) + 1; else z.frozenDuration = (z.frozenDuration || 1) + 1;
  ansage(engine, (h.target.name || '') + ' stays frozen a turn longer');
  engine.sync();
} } };

// ── Karten ziehen und Hand ──
FX.fiona = { nach: { [HOOKS.ON_DISCARD]: async (engine, h, k) => {        // The Wheel Turns: einmal je Zug nach dem Abwerfen 1 Karte
  if (h.playerIdx !== SIDE || !h._fromHand) return;
  if (k.used.fiona === engine.gs.turn) return;
  k.used.fiona = engine.gs.turn;
  await ziehe(engine, 1, 'discarded: draw 1');
} } };
FX.junho = { nach: { [HOOKS.ON_DRAW]: async (engine, h, k) => {           // Hotfix: einmal je Partie eine doppelt gezogene Karte zurückmischen und neu ziehen
  if (k.used.junho || h.playerIdx !== SIDE) return;
  const name = h.drawnCardName || h.cardName; if (!name) return;
  const hand = engine.gs.players[SIDE].hand || [];
  if (hand.filter(n => n === name).length < 2) return;
  k.used.junho = true;
  const idx = hand.lastIndexOf(name);
  const weg = await engine.takeFromPile(SIDE, 'hand', idx, { source: 'Hotfix' }); if (!weg) return;
  // zurück in das Deck, aus dem sie kam, und von dort neu ziehen (Potion Deck: Alchemy, Alchemic Journal); eine Potion aus dem Main Deck geht wie bei jedem „back into your deck" ins Potion Deck
  const ausTrank = !!h._isPotionDraw;
  if (ausTrank) engine.legeInStapel(SIDE, 'potionDeck', [name], { still: true, mischen: true });
  else engine.insDeckZurueck(SIDE, [name], { still: true, mischen: true });
  ansage(engine, name + ' shuffled back');
  engine.sync();
  await engine[ausTrank ? 'actionDrawFromPotionDeck' : 'actionDrawCards'](SIDE, 1, { source: 'Hotfix' });
} } };
FX.nathan = { nach: { [HOOKS.ON_DRAW]: async (engine, h, k) => {          // Straight In: die erste gezogene Creature sofort beschwören (ohne Action)
  if (k.used.nathan || h.playerIdx !== SIDE) return;
  const name = h.drawnCardName || h.cardName; if (!name || typOf(engine, name) !== 'Creature') return;
  k.used.nathan = true;
  if ((engine.gs.players[SIDE].hand || []).indexOf(name) < 0) return;
  // „summon … if possible": ein handlungsfähiger Hero mit der nötigen Stufe, keine Sperre (CARD_API Q25/Q44), auch ein übernommener
  const { eligibleSummonZones, kopieFuerHeld } = require('./cards/effects/_summon-eligibility');
  const z = eligibleSummonZones(engine, SIDE, name, { nachKontrolle: true })[0]; if (!z) { logOnly(engine, name + ': not possible'); return; }
  ansage(engine, name);
  const kopie = kopieFuerHeld(engine, SIDE, name, z);
  await engine.summonFromPile(SIDE, 'hand', name, z.heroIdx, z.slotIdx, { source: 'Straight In', alsZusatzaktion: true, hookExtras: { _academySkill: true },
    ...(kopie >= 0 ? { handIdx: kopie } : {}), ...(z.owner !== SIDE ? { heldSeite: z.owner } : {}) });
} } };
FX.victoria = {                                                            // All the Pretty Things: 4 verschiedene Kartentypen gespielt → am Zugende 2 Karten
  vor: { [HOOKS.ON_TURN_END]: async (engine, h, k) => {
    if (engine.gs.activePlayer !== SIDE) return;
    const n = (k.typen && k.typen.turn === engine.gs.turn) ? k.typen.set.length : 0;
    if (n >= 4) await ziehe(engine, 2, n + ' card types: draw 2');
  } },
  nach: {},
};
{
  const { kartenSpielBeobachter } = require('./cards/effects/_card-played-shared');
  const TYPEN = new Set(['Creature', 'Spell', 'Attack', 'Artifact', 'Potion', 'Ability']);
  const beob = kartenSpielBeobachter(async (ctx, name, spieler) => {
    const engine = ctx._engine, k = engine.gs.academySkill;
    if (spieler !== SIDE || engine.gs.activePlayer !== SIDE) return;
    const t = typOf(engine, name); if (!TYPEN.has(t)) return;
    if (!k.typen || k.typen.turn !== engine.gs.turn) k.typen = { turn: engine.gs.turn, set: [] };
    if (k.typen.set.indexOf(t) < 0) k.typen.set.push(t);
  });
  for (const hk of Object.keys(beob)) FX.victoria.nach[hk] = (engine, h) => beob[hk](ctxFor(engine, h));
}
FX.teobalt = { nach: { [HOOKS.ON_TURN_START]: async (engine, h, k) => {   // On the List: die gewählte Karte zu Beginn des zweiten Zugs aus dem Deck auf die Hand
  if (engine.gs.activePlayer !== SIDE || k.turns[SIDE] !== 2 || k.used.teobalt || !k.card) return;
  k.used.teobalt = true;
  if ((engine.gs.players[SIDE].mainDeck || []).indexOf(k.card) < 0) return;
  ansage(engine, k.card);
  await engine.actionAddCardFromDeckToHand(SIDE, k.card, { source: 'On the List', shuffle: true });
} } };
FX.tobias = { nach: { [HOOKS.ON_TURN_START]: async (engine, h, k) => {    // Light Fingers: zu Beginn des zweiten Zugs eine zufällige Karte aus der Gegnerhand
  if (engine.gs.activePlayer !== SIDE || k.turns[SIDE] !== 2 || k.used.tobias) return;
  k.used.tobias = true;
  const hand = engine.gs.players[FOE].hand || []; if (!hand.length) return;
  ansage(engine);
  await engine.actionStealFromHand(SIDE, { count: 1, sourceName: 'Light Fingers', preselectedIndices: [Math.floor(Math.random() * hand.length)] });
} } };
// Shifting Sands: in jeder eigenen Resource Phase VOR dem normalen Ziehen die obersten 2 Karten oben/unten (Spielgestalter 10.12.2026).
// onPhaseStart läuft einmal je Phase vor dem Ziehen (auch wenn Fun-Fun Circus Director die Phase wiederholt).
FX.viktor = { nach: { [HOOKS.ON_PHASE_START]: async (engine, h) => {
  if (engine.gs.activePlayer !== SIDE || !h || h.phase !== 'RESOURCE') return;
  const ps = engine.gs.players[SIDE]; if (!(ps.mainDeck || []).length) return;
  const n = Math.min(2, ps.mainDeck.length);
  const karten = await engine.takeTop(ps, n, { source: 'Shifting Sands' });
  const namen = (karten || []).map(c => typeof c === 'string' ? c : (c && c.name)).filter(Boolean);
  if (!namen.length) return;
  const g = await engine.promptDeckReorder(SIDE, SIDE, namen, { title: 'Shifting Sands — Viktor’s contour study', splitMarker: true,
    splitLabel: 'Cards after this marker go to the BOTTOM',
    description: 'The top ' + namen.length + ' cards of your deck. Cards BEFORE the marker go back on TOP (position 1 is drawn next), cards AFTER it go to the BOTTOM.',
    confirmLabel: 'Place' }) || { top: namen, bottom: [] };
  engine.legeInStapel(ps, 'deck', g.top || [], { oben: true, still: true });
  engine.legeInStapel(ps, 'deck', g.bottom || [], { still: true });
  logOnly(engine, 'top ' + (g.top || []).length + ', bottom ' + (g.bottom || []).length);
  engine.sync();
} } };

// ── Gegner ──
FX.ashton = { nach: { [HOOKS.ON_GAME_START]: async (engine, h, k) => {    // Read the Replays: nach dem Mulligan die obersten 5 des Gegners oben/unten sortieren
  if (k.used.ashton) return; k.used.ashton = true;
  const ops = engine.gs.players[FOE]; if (!(ops.mainDeck || []).length) return;
  const n = Math.min(5, ops.mainDeck.length);
  const karten = await engine.takeTop(ops, n, { source: 'Read the Replays' });
  const namen = (karten || []).map(c => typeof c === 'string' ? c : (c && c.name)).filter(Boolean);
  if (!namen.length) return;
  ansage(engine);
  const g = await engine.promptDeckReorder(SIDE, FOE, namen, { title: 'Read the Replays — Ashton’s silver knife', splitMarker: true,
    splitLabel: 'Cards after this marker go to the BOTTOM',
    description: 'The top ' + namen.length + ' cards of ' + userOf(engine, FOE) + '’s deck. Cards BEFORE the marker go back on TOP (position 1 is drawn next), cards AFTER it go to the BOTTOM.',
    confirmLabel: 'Place' }) || { top: namen, bottom: [] };
  engine.legeInStapel(ops, 'deck', g.top || [], { oben: true, still: true });
  engine.legeInStapel(ops, 'deck', g.bottom || [], { still: true });
  engine.sync();
} } };
FX.leona = { nach: { [HOOKS.ON_TURN_START]: async (engine, h, k) => {     // Borrowed Brilliance: zu Beginn des ersten Zugs Enigma mit einer Karte (ohne Erste-Runden-Schutz)
  if (engine.gs.activePlayer !== SIDE || k.turns[SIDE] !== 1 || k.used.leona) return;
  k.used.leona = true;
  const ps = engine.gs.players[SIDE], ops = engine.gs.players[FOE];
  if (!ops || !(ops.mainDeck || []).length || ps.handLocked || (engine.handZugangGesperrt && engine.handZugangGesperrt(SIDE))) return;
  const peek = ops.mainDeck.slice(0, Math.min(5, ops.mainDeck.length));
  ansage(engine);
  const wahl = await engine.promptGeneric(SIDE, { type: 'cardGallery', cards: peek.map(name => ({ name, source: 'deck' })), title: 'Borrowed Brilliance — Leona’s case report',
    description: 'Choose a card from the top ' + peek.length + ' of ' + ops.username + '’s deck to add to your hand.', confirmLabel: 'Take', confirmClass: 'btn-info', cancellable: false });
  const rest = peek.slice();
  if (wahl && wahl.cardName && rest.indexOf(wahl.cardName) >= 0) {
    const name = wahl.cardName; rest.splice(rest.indexOf(name), 1);
    engine._broadcastEvent('play_pile_transfer', { fromOwner: FOE, toOwner: SIDE, cardName: name, from: 'deck', to: 'hand', toHandIdx: ps.hand.length });
    await engine._delay(700);
    await engine.takeFromPile(ops, 'deck', name, { source: 'Borrowed Brilliance' });
    await engine.handZugang(ps, name, { von: 'fremdesDeck', source: 'Borrowed Brilliance' });
    engine._tagHandCardOrigin(SIDE, name, FOE);
    await engine.runHooks('onCardTakenFromOpponent', { takerPi: SIDE, fromZone: 'deck', cardName: name });
    engine.sync();
  }
  if (rest.length < 2) return;   // eine übrige Karte bleibt einfach oben
  const weg = [];
  for (const name of rest) if (await engine.takeFromPile(ops, 'deck', name, { source: 'Borrowed Brilliance' })) weg.push(name);
  const { top } = await engine.promptDeckReorder(FOE, FOE, weg, { title: 'Borrowed Brilliance', publicFlights: true,
    description: ps.username + ' took a card. Put the remaining ' + weg.length + ' cards back on top of your deck in any order.' }) || { top: weg };
  engine.legeInStapel(ops, 'deck', (top && top.length === weg.length) ? top : weg, { oben: true, still: true });
  ops.deckTopVisible = ((top && top.length === weg.length) ? top : weg).slice();
  engine.sync();
} } };
FX.magnus = { vor: { [HOOKS.ON_BEFORE_HAND_DRAW]: async (engine, h, k) => {   // Scouting Report: die Hälfte der Kopien einer der fünf häufigsten Gegnerkarten millen
  if (k.used.magnus || !k.card) return; k.used.magnus = true;
  const deck = engine.gs.players[FOE].mainDeck || [];
  if (magnusTop(deck).indexOf(k.card) < 0) return;
  const n = Math.floor(deck.filter(c => c === k.card).length / 2); if (n < 1) return;
  ansage(engine, n + '× ' + k.card);
  await engine.actionMillCards(FOE, n, { targetCardNames: Array(n).fill(k.card), source: 'Scouting Report', centerReveal: false });
} } };
// Scharf ab dem Ende seines vierten Zugs: der nächste, der kommt, ist der fünfte, auch wenn Rowans Zug dazwischen ausfällt (Guardian Beast Zhu).
FX.gideon = { nach: { [HOOKS.ON_TURN_END]: (engine, h, k) => {            // Adjourned: der Gegner überspringt seinen fünften Zug
  if (k.used.gideon || (k.turns[FOE] || 0) !== 4) return;
  k.used.gideon = true;
  engine.gs.players[FOE]._skipNextTurn = true;   // derselbe Weg wie Guardian Beast Zhu (_switchTurnInner)
  ansage(engine, userOf(engine, FOE) + ' skips their fifth turn');
} } };
FX.noor = {                                                                 // Called Turn: zu Beginn des achten eigenen Zugs 100 Schaden an jedes Gegnerziel
  nach: {
    [HOOKS.ON_GAME_START]: (engine) => { try { engine._broadcastEvent('hero_announcement', { text: 'CALLED TURN — TURN 8' }, { toPlayers: [SIDE] }); } catch (e) {} },
    [HOOKS.ON_TURN_START]: async (engine, h, k) => {
      if (engine.gs.activePlayer !== SIDE || k.turns[SIDE] !== 8 || k.used.noor) return;
      k.used.noor = true; ansage(engine, '100 damage to every enemy target');
      const q = schadenQuelle(engine);
      const kreaturen = engine.cardInstances.filter(c => c && c.zone === 'support' && !c.faceDown && engine.istTarget(c) && seiteVon(engine, c) === FOE
        && ((c.counters && (c.counters.currentHp ?? c.counters.maxHp)) ?? (engine.getEffectiveCardData(c) || {}).hp ?? 0) > 0);   // unverletzte Creatures tragen kein currentHp
      if (kreaturen.length) await engine.processCreatureDamageBatch(kreaturen.map(inst => ({ inst, amount: 100, type: 'other', source: q, sourceOwner: SIDE, canBeNegated: true })));
      for (const x of lebend(engine, FOE)) { if (engine.gs.result) break; await engine.actionDealDamage(q, x.h, 100, 'other', { sourceOwner: SIDE }); }
    },
  },
};
// Denied (Sammy): der erste Spell des Gegners wird annulliert, auch eine Reaction aus der Hand — drei Engine-Wege werden in install umwickelt — und ein als Surprise ausgelöster (hier; wie Boots of Hermes).
FX.sammy = { vor: { [HOOKS.ON_SURPRISE_ACTIVATED]: (engine, h, k) => {
  const name = h.surpriseCardName;
  if (k.used.sammy || (h.surpriseController ?? h.surpriseOwner) !== FOE || typOf(engine, name) !== 'Spell' || h._surpriseNegated) return;
  k.used.sammy = true; h._surpriseNegated = true; h._surpriseNegatedBy = 'Denied';
  ansage(engine, name + ' is negated');
} } };
// Commentary Box (Cas): server.js zeigt Rowan die Gegnerhand (seesHand), ohne sie „aufzudecken“ (kein Arcane-Eyes-Zustand).
function seesHand(gs, observer, owner) { const k = aktiv(gs) && gs.academySkill; return !!k && k.id === 'cas' && observer === SIDE && owner === FOE; }

function install(engine) {
  if (!engine || engine._academySkillsInstalled || typeof engine.runHooks !== 'function') return;
  if (!aktiv(engine.gs)) return;
  const k0 = engine.gs.academySkill;
  engine._academySkillsInstalled = true;
  const echt = (e) => !e._inMctsSim && !e._fastMode && !(e.gs && e.gs.result);
  // Kosten (Old Money, On the Beat) gelten immer, auch in den Vorausrechnungen der CPU: sie sind eine Regel, kein Ereignis.
  if (k0.id === 'jessica' || k0.id === 'eberhart') {
    const origKosten = engine.artifactPlayCost, origRx = engine._rxArtefaktPreis;
    engine.artifactPlayCost = function (pi, name, handIdx, opts = {}) { return kostenSchnitt(this, pi, name, origKosten.call(this, pi, name, handIdx, opts), opts); };
    engine._rxArtefaktPreis = function (ps, name, basis) { const p = origRx.call(this, ps, name, basis); return p - artefaktNachlass(this, this.gs.players.indexOf(ps), name, p); };
    engine._artefaktDauerRabatt = function (pi, name, preis) { return artefaktNachlass(this, pi, name, preis); };
  }
  // Denied: der erste Spell, den der Gegner aus der Hand wirkt, ist annulliert (wie von einer Reaction negiert: Karte in die Ablage,
  // Heldenkosten zurück, doPlaySpell im Server rechnet den Rest).
  if (k0.id === 'sammy') {
    const origKette = engine.executeCardWithChain;
    engine.executeCardWithChain = async function (info) {
      const k = aktiv(this.gs) && this.gs.academySkill;
      if (k && !k.used.sammy && info && info.cardType === 'Spell' && info.owner === FOE && !info.fromBoard && !info.isPlacement && echt(this)) {
        k.used.sammy = true;
        ansage(this, info.cardName + ' is negated');
        try { this._broadcastEvent('play_zone_animation', { type: 'negation', owner: FOE, heroIdx: info.heroIdx ?? -1, zoneSlot: -1 }); } catch (e) {}
        try { await this.runHooks(HOOKS.ON_EFFECT_NEGATED, { cardName: info.cardName, owner: FOE, negatedBy: 'Denied', _skipReactionCheck: true }); } catch (e) {}
        return { negated: true, chainFormed: true, fizzled: false, negatedToDeleted: false, resolveResult: null };
      }
      return origKette.call(this, info);
    };
    // … und antwortet er zuerst mit einer Reaction: als Glied einer Kette (wird beim Auflösen negiert) …
    const faellig = (e) => { const k = aktiv(e.gs) && e.gs.academySkill; return k && !k.used.sammy && echt(e) ? k : null; };
    const origAufloesen = engine._resolveReactionChain;
    engine._resolveReactionChain = async function (chain) {
      const k = faellig(this);
      const i = k ? chain.findIndex(l => l && !l.isInitialCard && !l._zentral && l.cardType === 'Spell' && l.owner === FOE && !l.fromHero && !l.fromCreature && !l.fromSurprise) : -1;
      if (i >= 0) {
        k.used.sammy = true;
        this.negateChainLink(chain, i);
        if (chain[i].negated) { chain[i].negatedBy = SIDE; chain[i].negatedByCard = 'Denied'; ansage(this, chain[i].cardName + ' is negated'); }
      }
      return origAufloesen.call(this, chain);
    };
    // … oder aus einem Hand-Fenster ohne Kette (MOE Shield …): dasselbe Ergebnis wie eine negierende Gegenreaktion.
    const origFenster = engine._zentralesKettenfenster;
    engine._zentralesKettenfenster = async function (ownerIdx, cardName, cardType, extra) {
      const k = faellig(this);
      if (k && cardType === 'Spell' && ownerIdx === FOE) {
        k.used.sammy = true;
        ansage(this, cardName + ' is negated');
        await this._meldeNegation({ negatedOwner: FOE, negatorOwner: SIDE, cardName, kind: 'reaction', negatedByCard: 'Denied' });
        return { negated: true, negatedBy: 'Denied' };
      }
      return origFenster.call(this, ownerIdx, cardName, cardType, extra);
    };
  }
  // Encore: die Rückkehr läuft über das Extraleben der Engine; hier nur einmal, mit halben HP und ohne Eile; danach fallen alle Marken.
  if (k0.id === 'marit') {
    for (const weg of ['actionDestroyCard', 'processCreatureDamageBatch']) {
      const origWeg = engine[weg];
      engine[weg] = function (...a) { if (echt(this)) encoreAbgleich(this); return origWeg.apply(this, a); };
    }
    const origWb = engine._wiederbelebungNachTod;
    engine._wiederbelebungNachTod = async function (wb) {
      const k = aktiv(this.gs) && this.gs.academySkill;
      if (!wb || wb.by !== ENCORE || !k) return origWb.call(this, wb);
      if (k.used.marit) return false;
      k.used.marit = true; encoreAbgleich(this);
      ansage(this, wb.name + ' returns');
      const r = await origWb.call(this, Object.assign({}, wb, { bypassSummoningSickness: false }));
      const inst = this.cardInstances.slice().reverse().find(c => c && c.zone === 'support' && c.name === wb.name && c.heroIdx === wb.heroIdx && c.zoneSlot === wb.zoneSlot && this.physicalSide(c) === wb.owner);
      if (r && inst && inst.counters) {
        const max = inst.counters.maxHp || (db(this)[wb.name] || {}).hp || 0, halb = Math.ceil(max / 2);
        if (halb > 0 && (inst.counters.currentHp ?? max) > halb) await this.actionSetCreatureHp(inst, { hp: halb }, schadenQuelle(this), { sourceOwner: SIDE, torGeprueft: true });
        this.sync();
      }
      return r;
    };
  }
  const orig = engine.runHooks;
  const laufend = [];   // [hookName, hookCtx] in Arbeit: runHooks ruft sich für manche Hooks mit demselben Kontext selbst auf
  engine.runHooks = async function (name, hookCtx = {}) {
    const k = aktiv(this.gs) && this.gs.academySkill, fx = k && FX[k.id];
    const vor = fx && fx.vor && fx.vor[name], nach = fx && fx.nach && fx.nach[name];
    const zaehlen = name === HOOKS.ON_TURN_START;
    if ((!vor && !nach && !zaehlen) || !hookCtx || typeof hookCtx !== 'object' || this._inMctsSim || this._fastMode
        || (this.gs && this.gs.result) || laufend.some(([n, c]) => n === name && c === hookCtx)) return orig.call(this, name, hookCtx);
    laufend.push([name, hookCtx]);
    try {
      if (zaehlen) zugBeginn(this, hookCtx, k);
      if (vor) { try { await vor(this, hookCtx, k); } catch (e) { console.error('[Academy-Skill]', k.id, name, 'vor:', e.message); } }
      const r = await orig.call(this, name, hookCtx);
      if (nach && !(this.gs && this.gs.result)) { try { await nach(this, hookCtx, k); } catch (e) { console.error('[Academy-Skill]', k.id, name, 'nach:', e.message); } }
      return r;
    } finally { const i = laufend.findIndex(([n, c]) => n === name && c === hookCtx); if (i >= 0) laufend.splice(i, 1); }
  };
}

module.exports = { IDS, seesHand, handCostCut, NAMES: Object.fromEntries(IDS.map(id => [id, { name: NAMES[id][0], keepsake: NAMES[id][1] }])), fromClient, setup, firstPlayer, openingHand, install, magnusTop, FX };
