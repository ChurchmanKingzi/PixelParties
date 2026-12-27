// ═══════════════════════════════════════════
//  CPU-LEITPLANKE: Greatmaws mit Nero Zira (Structure Deck „Mawstruck": Ingo, Nero Zira, Monia; gilt für jedes Deck mit Zira und Infected Greatmaw)
//
//  Spielplan (mit dem Spielgestalter abgestimmt, 27.12.2026):
//   · Jede gelegte Creature gibt Zira dauerhaft +30 Attack (bis fünfmal je Zug) und Ingo 4 Gold: erst alles legen, dann zuschlagen.
//   · Der Schaden kommt aus Opfern: Infected Greatmaw so früh wie möglich, jeden Zug opfern, alle Sacrificial Daggers auf Zira.
//   · Greatmaw Shark vor Infected; die Daggers warten bei SEINEM Opfer und schlagen erst bei Infecteds Opfer zu (dann mit +100 Attack).
//   · Field Standard, sobald Infected zugeschlagen hat und noch etwas zu opfern da ist.
//   · Ein Harpyformer ist nur als ERSTE Creature des Zuges gratis; Greatmaw Remora zuletzt (sperrt danach alles außer Greatmaws).
//   · Rocket Fist geht nur mit einem Kill vor eine Creature — und auch dann nicht blind (nicht, wenn Infected oder ein Dagger ihn ohnehin schafft).
//   · Mit Zira steht und fällt das Deck; Golden Ankh ist seine Sicherheitsleine (Spielgestalter 27.12.2026): Im Tod behält er Attack und Creatures, nur die Daggers gehen verloren.
//     Ein Ankh bleibt darum immer auf der Hand und das Gold dafür da; ist Zira besiegt, kommt der Ankh VOR dem Legen (sonst gibt es keine +30), dann schlägt Zira zu.
//   · Tränke sind ein Bonus: nur erreichbar, wenn Charme beim Gegner Alchemy leihen kann.
// ═══════════════════════════════════════════

'use strict';

const { isGreatmawCreature, controlsNonRemoraGreatmaw, buildGreatmawSacSpec } = require('./_greatmaw-shared');
const { hasCardType } = require('./_hooks');
const P = require('./_greatmaw-plan');

const ZIRA = 'Nero Zira, the Mastermind', ZIRA_KEY = 'neroZiraAtk';
const INFECTED = 'Infected Greatmaw', SHARK = 'Greatmaw Shark', REMORA = 'Greatmaw Remora', CHOIR = 'Harpyformer Choir', SKA = 'Ska Harpyformer', CAMEL = 'Pure Advantage Camel';
const DAGGER = 'Sacrificial Dagger', STANDARD = 'Field Standard', ANKH = 'Golden Ankh', FIST = 'Rocket Fist', CHEESE = 'Cute Cheese', WHEELS = 'Wheels', MAGPOTION = 'Magnetic Potion', COOLNESS = 'Trial of Coolness', QUICKNESS = 'Elixir of Quickness', GLOVE = 'Magnetic Glove', JOURNAL = 'Alchemic Journal';
const SM = 'Summoning Magic', PERF = 'Performance', LEAD = 'Leadership', INVENTING = 'Inventing', RESUS = 'Resuscitation Potion', YEET = 'The Yeeting', TEA = 'Tea', IDOL = 'Deepsea Idol', GIFT = 'Divine Gift of the Guardian';
const MAIN1 = 2, MAIN2 = 4;
const DECK_RESERVE = 10;
const TAUSCH = 50;   // Behalte-Wert, unter dem Leadership und Inventing eine Handkarte eintauschen

const spieler = (engine, pi) => engine.gs.players[pi];
const hand = (engine, pi) => spieler(engine, pi).hand || [];
const deck = (engine, pi) => spieler(engine, pi).mainDeck || [];
const anzahl = (l, n) => (l || []).reduce((k, c) => k + (c === n ? 1 : 0), 0);
const lebt = (h) => !!h?.name && h.hp > 0;
const handelt = (h) => lebt(h) && !h.statuses?.frozen && !h.statuses?.stunned && !h.statuses?.negated;
const ziraIdx = (engine, pi) => (spieler(engine, pi).heroes || []).findIndex(h => h?.name === ZIRA);
const zira = (engine, pi) => spieler(engine, pi).heroes?.[ziraIdx(engine, pi)];
const freie = (engine, pi, hi) => (spieler(engine, pi).supportZones?.[hi] || [[], [], []]).slice(0, 3).filter(z => !(z || []).length).length;
const freieGesamt = (engine, pi) => (spieler(engine, pi).heroes || []).reduce((k, h, i) => k + (lebt(h) ? freie(engine, pi, i) : 0), 0);
/** Aus der Hand beschwörbar: Creatures ohne Surprises (Camel wird nur verdeckt gesetzt). */
const istCreature = (engine, n) => { const cd = engine._getCardDB()[n]; return !!cd && hasCardType(cd, 'Creature') && (cd.subtype || '').toLowerCase() !== 'surprise'; };
const eigene = (engine, pi, n) => engine.cardInstances.filter(c => c.zone === 'support' && !c.faceDown && c.name === n && (c.controller ?? c.owner) === pi);
const aktionFrei = (engine, pi) => { try { return engine.gs.currentPhase < MAIN2 && !engine.mainActionSpent(pi); } catch { return engine.gs.currentPhase < MAIN2; } };

function gilt(engine, pi) {
  const ps = engine.gs?.players?.[pi];
  return !!ps && (ps.heroes || []).some(h => h?.name === ZIRA) && [...(ps.mainDeck || []), ...(ps.hand || [])].includes(INFECTED);
}

/** Heroes, die Creature `n` jetzt beschwören könnten. */
function wirte(engine, pi, n) {
  const cd = engine._getCardDB()[n], ps = spieler(engine, pi);
  return (ps.heroes || []).map((_, i) => i).filter(i => {
    if (!handelt(ps.heroes[i]) || !freie(engine, pi, i)) return false;
    try { return !!engine.heroMeetsLevelReq(pi, i, cd); } catch { return false; }
  });
}
const legbar = (engine, pi, n) => hand(engine, pi).includes(n) && wirte(engine, pi, n).length > 0;

// ── Opfer ────────────────────────────────────────────────────────────────────

// Wer zuerst geopfert wird: verbrauchte Harpyformers und Fremdes, dann Remora, Camel (zieht jeden Zug), Shark; Infected zuletzt.
const OPFERRANG = { [CHOIR]: 1, [SKA]: 1, [REMORA]: 3, [CAMEL]: 5, [SHARK]: 7, [INFECTED]: 9 };
const rang = (n) => OPFERRANG[n] ?? 2;
/** Creatures, die ein Greatmaw jetzt opfern darf (ohne `ohneId`), billigste zuerst. */
function opfer(engine, pi, ohneId = null) {
  const spec = buildGreatmawSacSpec(engine, pi);
  let l = [];
  try { l = engine.getSacrificableCreatures(pi); } catch { return []; }
  return l.filter(c => spec.filter(c)).map(c => c.inst || c.cardInstance).filter(c => c && c.id !== ohneId).sort((a, b) => rang(a.name) - rang(b.name));
}
/** Darf diese Creature ihren Effekt diesen Zug noch nutzen? Frisch gelegte schlafen bis zum nächsten Zug, gelähmte und negierte zählen nicht. */
const bereit = (engine, c) => { try { return !engine.beschwoerungsSchlaf(c) && !engine.isCreatureEffectSuppressed(c) && !!engine.creatureEffectStillAvailable(c); } catch { return false; } };
/** Infecteds, die diesen Zug noch zuschlagen können. */
const schlagbereit = (engine, pi) => eigene(engine, pi, INFECTED).filter(c => bereit(engine, c));
/** Daggers an lebenden Heroes, die diesen Zug noch nicht zugeschlagen haben. */
const daggers = (engine, pi) => eigene(engine, pi, DAGGER).filter(c => lebt(engine.gs.players[engine.physicalSide(c)]?.heroes?.[c.heroIdx]) && engine.gs.hoptUsed?.[`sacrificial_dagger:${c.id}:${pi}`] !== engine.gs.turn);
const geschuetzt = (engine, pi) => engine.gs.firstTurnProtectedPlayer === engine.opponentOf(pi);
/** Heroes, die der Gegner gerade führt (ein per Charme übernommener ist keiner). */
const gegner = (engine, pi) => engine.heroesControlledBy(engine.opponentOf(pi)).map(x => x.hero);
/** Stärkster eigener Hero, der zuschlagen kann. */
function schlaeger(engine, pi) {
  const l = (spieler(engine, pi).heroes || []).map((h, i) => ({ h, i })).filter(x => handelt(x.h)).sort((a, b) => (b.h.atk || 0) - (a.h.atk || 0));
  return l[0] || null;
}
const besiegbar = (engine, pi, atk) => gegner(engine, pi).filter(h => lebt(h) && h.hp <= atk);
/** Welche Opfer lohnen sich für einen Schlag? Harpyformers und Co. immer, Shark nur mit Dagger oder Kill, ein anderes Infected nur für einen Kill. */
function lohnend(engine, pi, ohneId) {
  const atk = schlaeger(engine, pi)?.h.atk || 0, kill = besiegbar(engine, pi, atk).length > 0;
  if (atk < 100 && !kill && (lebt(zira(engine, pi)) || opfer(engine, pi, ohneId).length < 3)) return [];     // Zira ist gelähmt oder besiegt: für 40 Schaden opfert niemand, der Vorrat wartet auf den Ankh
  if (!gegner(engine, pi).some(lebt)) return [];
  const nurHeute = !!zira(engine, pi)?._forceKillAtTurnEnd;                                                 // per Ankh zurück: jeder Schlag zählt
  return opfer(engine, pi, ohneId).filter(c => c.name === INFECTED ? (kill || nurHeute) && !bereit(engine, c) : c.name === SHARK ? kill || nurHeute || daggers(engine, pi).length > 0 : true);
}
function sharkLohnt(engine, pi) {
  const s = eigene(engine, pi, SHARK).find(c => bereit(engine, c));
  if (!s || geschuetzt(engine, pi)) return false;
  const inf = schlagbereit(engine, pi);
  if (inf.length) return opfer(engine, pi).filter(c => !inf.includes(c)).length >= 2;                          // eins für ihn, eins für Infected
  return daggers(engine, pi).length > 0 && opfer(engine, pi).some(c => c.name !== INFECTED);                 // ohne Infected löst sein Opfer die Daggers aus
}
/** Kann in diesem Zug noch eine Creature dazukommen? Dann wartet der Schlag (jede gibt Zira +30). */
function legtNoch(engine, pi) {
  if (engine.gs.currentPhase >= MAIN2 || !aktionFrei(engine, pi)) return false;
  return hand(engine, pi).some(n => istCreature(engine, n) && legbar(engine, pi, n));
}

// ── Rocket Fist, Golden Ankh, Field Standard ─────────────────────────────────

/** Ein Kill, den nur Rocket Fist schafft — und der mehr wert ist als eine Creature. */
function fistLohnt(engine, pi, hi) {
  if (geschuetzt(engine, pi)) return false;
  const h = spieler(engine, pi).heroes?.[hi] || schlaeger(engine, pi)?.h, tot = besiegbar(engine, pi, h?.atk || 0);
  if (!tot.length) return false;
  const uebrig = gegner(engine, pi).filter(lebt).length;
  if (uebrig <= 1) return true;                                                                              // gewinnt die Partie
  const schlaege = schlagbereit(engine, pi).length && lohnend(engine, pi, schlagbereit(engine, pi)[0].id).length ? 1 + daggers(engine, pi).length : 0;
  if (schlaege >= tot.length) return false;                                                                  // das erledigen die Opfer umsonst
  return !(!eigene(engine, pi, INFECTED).length && legbar(engine, pi, INFECTED) && uebrig > 2);              // erst der Motor, dann der erste Kill
}
const actionCreature = (engine, pi) => hand(engine, pi).some(n => istCreature(engine, n) && legbar(engine, pi, n));
/** Könnte Zira diesen Zug zuschlagen, wenn er lebte? Ein waches Infected samt Opfer, oder Rocket Fist als Aktion. */
function schlagMoeglich(engine, pi) {
  const Z = ziraIdx(engine, pi), H = hand(engine, pi);
  const wach = eigene(engine, pi, INFECTED).filter(c => bereit(engine, c) && (c.heroIdx === Z || lebt(spieler(engine, pi).heroes[c.heroIdx])));
  if (gegner(engine, pi).some(lebt) && wach.some(c => opfer(engine, pi, c.id).length || legbar(engine, pi, REMORA))) return true;            // Remora darf noch im selben Zug geopfert werden
  return aktionFrei(engine, pi) && H.includes(FIST) && (!actionCreature(engine, pi) || besiegbar(engine, pi, spieler(engine, pi).heroes[Z].atk || 0).length > 0);
}
/** Nur Zira könnte Infected noch tragen: ein Ankh legt ihn (Creatures überleben seinen Tod), der zweite lässt ihn im nächsten Zug zuschlagen. */
function ankhFuerInfected(engine, pi) {
  const H = hand(engine, pi), Z = ziraIdx(engine, pi);
  return aktionFrei(engine, pi) && anzahl(H, ANKH) > 1 && (spieler(engine, pi).gold || 0) >= 14 && H.includes(INFECTED) && !eigene(engine, pi, INFECTED).length && !wirte(engine, pi, INFECTED).length
    && freie(engine, pi, Z) > 0 && (spieler(engine, pi).abilityZones?.[Z] || []).some(z => z?.[0] === SM);
}
/** Zira ist besiegt, kann mit Golden Ankh aber diesen Zug noch einmal mit voller Attack zuschlagen. */
function ankhLohnt(engine, pi) {
  const z = zira(engine, pi);
  if (!z || lebt(z) || (z.atk || 0) < 100 || geschuetzt(engine, pi) || !engine.canReviveHero(z)) return false;
  return schlagMoeglich(engine, pi) || ankhFuerInfected(engine, pi);
}
/** Der Ankh ist bezahlbar und steht jetzt an — alles andere wartet. */
const ankhJetzt = (engine, pi) => hand(engine, pi).includes(ANKH) && (spieler(engine, pi).gold || 0) >= 10 && ankhLohnt(engine, pi);
/** Bliebe nach einem Kauf für `preis` genug Gold für den Ankh, den Zira diesen Zug braucht? */
const goldFuerAnkh = (engine, pi, preis) => !(hand(engine, pi).includes(ANKH) && ankhLohnt(engine, pi) && (spieler(engine, pi).gold || 0) - preis < 10);
function standardLohnt(engine, pi) {
  const inf = eigene(engine, pi, INFECTED).filter(c => lebt(engine.gs.players[engine.physicalSide(c)]?.heroes?.[c.heroIdx]) && engine.gs.hoptUsed?.[`creature-effect:${c.id}`] === engine.gs.turn);
  return !geschuetzt(engine, pi) && inf.some(c => lohnend(engine, pi, c.id).length > schlagbereit(engine, pi).length);
}

// ── Suche und Hand ───────────────────────────────────────────────────────────

function bedarf(engine, pi, n) {
  const H = hand(engine, pi), motor = eigene(engine, pi, INFECTED).length > 0;
  if (n === INFECTED) return H.includes(n) ? 20 : motor ? 62 : 120;
  if (n === REMORA) return H.includes(n) || !wirte(engine, pi, n).length ? 24 : motor || H.includes(INFECTED) ? 86 : 30;
  if (n === SHARK) return H.includes(n) || eigene(engine, pi, SHARK).length ? 10 : motor ? 78 : 46;
  if (n === CHOIR || n === SKA) return H.includes(CHOIR) || H.includes(SKA) ? 28 : n === CHOIR ? 82 : 80;     // die erste Creature jedes Zuges ist gratis
  if (n === CAMEL) return H.includes(n) ? 30 : 74;
  if (H.includes(n)) return 6;
  if (n === ANKH) return lebt(zira(engine, pi)) ? 40 : (zira(engine, pi)?.atk || 0) >= 100 ? 125 : 30;        // ohne Zira kein Schaden
  if (n === DAGGER) return motor || H.includes(INFECTED) ? 90 : 60;
  if (n === FIST) return besiegbar(engine, pi, schlaeger(engine, pi)?.h.atk || 0).length ? 100 : 26;
  return n === WHEELS ? 84 : n === CHEESE ? 70 : n === QUICKNESS ? 88 : 12;
}
/** Behalte-Wert einer Handkarte; niedrig = zuerst abwerfen oder zurückmischen. */
function behalten(engine, pi, n) {
  const H = hand(engine, pi), da = anzahl(H, n), motor = eigene(engine, pi, INFECTED).length > 0, tot = (spieler(engine, pi).heroes || []).some(h => h?.name && !(h.hp > 0));
  switch (n) {
    case INFECTED: return da > 1 && motor ? 40 : 96 - 20 * (da - 1);
    case REMORA: return (motor || H.includes(INFECTED) ? 80 : 46) - 12 * (da - 1);
    case SHARK: return eigene(engine, pi, SHARK).length || da > 1 ? 34 : 68;
    case CHOIR: case SKA: return 74 - 14 * (anzahl(H, CHOIR) + anzahl(H, SKA) - 1);
    case CAMEL: return 66 - 6 * (da - 1);
    case DAGGER: return lebt(zira(engine, pi)) ? 84 - 14 * (da - 1) : 22;
    case WHEELS: return 88 - 45 * (da - 1);
    case CHEESE: return 72 - 30 * (da - 1);
    case QUICKNESS: return 90;
    case MAGPOTION: return 80;
    case GLOVE: case JOURNAL: return 76 - 30 * (da - 1);
    case SM: return 48 - 14 * (da - 1);
    case LEAD: return 50 - 16 * (da - 1);
    case PERF: return 44 - 14 * (da - 1);
    case FIST: return (besiegbar(engine, pi, schlaeger(engine, pi)?.h.atk || 0).length ? 82 : 42) - 20 * (da - 1);
    case STANDARD: return motor ? 52 - 30 * (da - 1) : 18;
    case ANKH: return lebt(zira(engine, pi)) ? 64 - 34 * (da - 1) : 94 - 14 * (da - 1);                       // die Sicherheitsleine: einer bleibt immer
    case COOLNESS: return lebt(zira(engine, pi)) ? 86 - 60 * (da - 1) : 20;
    case RESUS: return tot ? 85 : 40;
    case GIFT: return 26 - 14 * (da - 1);
    case IDOL: return 24;
    case YEET: return 20 - 10 * (da - 1);
    case TEA: return 14 - 6 * (da - 1);
    default: return 38 - 8 * (da - 1);
  }
}
const nachWert = (engine, pi, ix) => (ix || hand(engine, pi).map((_, i) => i)).map(i => ({ i, n: hand(engine, pi)[i] })).filter(x => x.n != null).map(x => ({ ...x, w: behalten(engine, pi, x.n) })).sort((a, b) => a.w - b.w);

// ── Opfer-Planer (`_greatmaw-plan.js`) ───────────────────────────────────────

/** Das Abbild des Planers zum jetzigen Stand. */
function lage(engine, pi) {
  const gs = engine.gs, ps = spieler(engine, pi), Z = ziraIdx(engine, pi), z = ps.heroes?.[Z], vorrat = {};
  for (const n of hand(engine, pi)) if (istCreature(engine, n) || [DAGGER, STANDARD, ANKH, FIST].includes(n)) vorrat[n] = (vorrat[n] || 0) + 1;
  const kann = {};
  for (const n of Object.keys(vorrat)) if (istCreature(engine, n)) { const cd = engine._getCardDB()[n]; kann[n] = [0, 1, 2].map(i => { if (!handelt(ps.heroes?.[i]) || ps.heroes[i].statuses?.bound) return false; try { return !!engine.heroMeetsLevelReq(pi, i, cd); } catch { return false; } }); }
  const opferbar = new Set(opfer(engine, pi).map(c => c.id)), steht = handelt(z), stark = schlaeger(engine, pi);
  const cr = engine.cardInstances.filter(c => c.zone === 'support' && !c.faceDown && engine.physicalSide(c) === pi && (c.controller ?? c.owner) === pi && (() => { const cd = engine.getEffectiveCardData(c) || engine._getCardDB()[c.name]; return !!cd && hasCardType(cd, 'Creature'); })())
    .map(c => ({ id: c.id, n: c.name, h: c.heroIdx, alt: opferbar.has(c.id) && c.name !== REMORA, wach: (c.name === INFECTED || c.name === SHARK) && bereit(engine, c), benutzt: c.name === INFECTED && gs.hoptUsed?.[`creature-effect:${c.id}`] === gs.turn }));
  let boni = 0; try { boni = require('./_charges').usesLeft(z, gs, { key: ZIRA_KEY, max: 5 }); } catch { boni = 5; }
  return {
    cr, hand: vorrat, kann, frei: [0, 1, 2].map(i => freie(engine, pi, i)), z: Z, zira: lebt(z), atk: steht ? z.atk || 0 : stark?.h.atk || 0, ziraAtk: z?.atk || 0, boni, ingo: (ps.heroes || []).some(h => lebt(h) && /^Ingo/.test(h.name)),
    gold: ps.gold || 0, dagger: steht ? daggers(engine, pi).length : 0, akt: aktionFrei(engine, pi), gelegt: ps._creaturesSummonedThisTurn || 0, nurGreatmaw: !!ps.summonLockExceptGreatmaw, fist: steht,
    belebbar: !!z && !lebt(z) && engine.canReviveHero(z), nurHeute: !!z?._forceKillAtTurnEnd, sharkWeg: gs.hoptUsed?.[`greatmaw_shark_effect:${pi}`] === gs.turn, standard: gs.hoptUsed?.[`field-standard:${pi}`] === gs.turn,
    hps: gegner(engine, pi).map(h => (geschuetzt(engine, pi) || !lebt(h) || h.statuses?.immune ? 0 : h.hp)), v: 0, erst: null,
  };
}
const plane = (engine, pi, opts = {}) => P.plane(lage(engine, pi), { breite: engine._inMctsSim ? 8 : 80, ...opts });
/** Der erste Schritt des besten Zuges, je Brettstand gemerkt. */
function schritt(engine, pi) {
  const gs = engine.gs, key = `${gs.turn}|${gs.currentPhase}|${pi}|${hand(engine, pi).join()}|${spieler(engine, pi).gold}|${Object.keys(gs.hoptUsed || {}).length}|${engine.cardInstances.filter(c => c.zone === 'support').map(c => c.id).join()}|${gs.players.map(p => (p.heroes || []).map(h => `${h?.hp || 0}/${h?.atk || 0}`).join('.')).join('|')}|${aktionFrei(engine, pi) ? 1 : 0}`;
  if (engine._lpGmPlan?.key !== key) engine._lpGmPlan = { key, erst: plane(engine, pi).erst };
  return engine._lpGmPlan.erst;
}
/** Spielt diese Seite nach dem Planer? (`PP_LEITPLANKEN_AUS/_AB=greatmaw-plan` schaltet nur ihn ab.) */
const planer = (engine, pi) => require('./_cpu-leitplanken').aktive(engine, pi).some(l => l.name === 'greatmaw-plan');

// ── Vertrag ──────────────────────────────────────────────────────────────────

/** Veto des Planers: true/false, `undefined` = dafür hat er keine Meinung. */
function planVeto(engine, pi, a) {
  const n = a.cardName, e = schritt(engine, pi);
  switch (a.art) {
    case 'karte':
      if (n === FIST) return e?.q !== 'fist';
      if (!istCreature(engine, n)) return undefined;
      return !(e && (e.q === 'gratis' || e.q === 'akt') && e.karte === n && (e.q === 'gratis') === !!a.zusatz && (a.heroIdx == null || a.heroIdx === e.h));
    case 'artefakt': return n === DAGGER ? e?.q !== 'dagger' : n === ANKH && !lebt(zira(engine, pi)) ? e?.q !== 'ankh' : n === STANDARD ? e?.q !== 'standard' : undefined;
    case 'kreaturEffekt': return n === INFECTED ? e?.q !== 'inf' : n === SHARK ? e?.q !== 'shark' : undefined;
    default: return undefined;
  }
}

function veto(engine, pi, a) {
  const n = a?.cardName, ps = spieler(engine, pi);
  if (!ps || !n) return false;
  if (planer(engine, pi)) { const p = planVeto(engine, pi, a); if (p !== undefined) return p; }
  const Z = ziraIdx(engine, pi), H = hand(engine, pi);
  switch (a.art) {
    case 'karte': {
      if (n === FIST) return actionCreature(engine, pi) && !fistLohnt(engine, pi, a.heroIdx);
      if (n === COOLNESS) return !lebt(ps.heroes[Z]) || a.heroIdx === Z || (!eigene(engine, pi, INFECTED).length && legbar(engine, pi, INFECTED));   // für Zira, nach dem Motor
      if (!istCreature(engine, n)) return false;
      if (engine.gs.currentPhase === MAIN1 && ankhJetzt(engine, pi)) return true;                            // erst Zira wiederbeleben, dann zählt jede Creature
      const harpy = H.includes(CHOIR) || H.includes(SKA), erste = !(ps._creaturesSummonedThisTurn || 0);
      if (erste && harpy && n !== CHOIR && n !== SKA && (legbar(engine, pi, CHOIR) || legbar(engine, pi, SKA)) && freieGesamt(engine, pi) > 1) return true;   // die Gratis-Beschwörung zuerst
      if (n !== INFECTED && freieGesamt(engine, pi) <= 1 && !eigene(engine, pi, INFECTED).length && legbar(engine, pi, INFECTED)) return true;             // der letzte Platz gehört dem Motor
      if (n === REMORA) {
        const frei = controlsNonRemoraGreatmaw(engine, pi);
        if (frei && a.zusatz && aktionFrei(engine, pi) && !legbar(engine, pi, INFECTED) && !legbar(engine, pi, SHARK) && H.some(c => c !== REMORA && istCreature(engine, c) && legbar(engine, pi, c))) return true;   // die Sperre erst nach der Aktion
        if (!frei) return H.some(c => c !== REMORA && istCreature(engine, c) && legbar(engine, pi, c));      // als Aktion nur ohne Alternative
      }
      const daggerHand = anzahl(H, DAGGER);
      if (a.heroIdx === Z && daggerHand && freie(engine, pi, Z) <= Math.min(2, daggerHand)) return wirte(engine, pi, n).some(i => i !== Z);                // Ziras Zonen gehören den Daggers
      return false;
    }
    case 'ausruesten': return n === DAGGER && a.heroIdx !== Z && lebt(ps.heroes[Z]);
    case 'artefakt':
      if (n === STANDARD) return !standardLohnt(engine, pi);
      if (n === ANKH) return !ankhLohnt(engine, pi) && !(anzahl(H, ANKH) > 1 && lebt(ps.heroes[Z]));          // der letzte bleibt für Zira
      if (n !== CHEESE && !goldFuerAnkh(engine, pi, engine._getCardDB()[n]?.cost || 0)) return true;
      if (n === DAGGER) {
        if (!lebt(ps.heroes[Z])) return !(ps.heroes || []).some(h => lebt(h) && (h.atk || 0) >= 100);        // an 40 Attack ist er verschenkt
        if (ps.heroes[Z]._forceKillAtTurnEnd) return !schlagMoeglich(engine, pi);                            // nur für diesen Zug zurück
        return !freie(engine, pi, Z);
      }
      if (n === WHEELS) return deck(engine, pi).length < DECK_RESERVE;
      if (n === YEET) {   // die 150 Schaden trägt der gesündeste Hero — das darf nie Zira sein
        const l = ps.heroes.map((h, i) => ({ h, i })).filter(x => lebt(x.h)).sort((x, y) => y.h.hp - x.h.hp);
        return !l.length || l[0].i === Z || l[0].h.hp <= 250;
      }
      return false;
    case 'faehigkeit': return (n === LEAD || n === INVENTING) && !nachWert(engine, pi).some(x => x.w < TAUSCH);
    case 'kreaturEffekt': {
      const id = a.inst?.id;
      if (n === INFECTED) {
        if (geschuetzt(engine, pi) || !lohnend(engine, pi, id).length) return true;
        if (sharkLohnt(engine, pi)) return true;                                                             // erst +100 Attack
        return legtNoch(engine, pi);
      }
      if (n === SHARK) return !sharkLohnt(engine, pi) || legtNoch(engine, pi);
      if (n === SKA) return anzahl(H, PERF) < 1;
      return false;
    }
    default: return false;
  }
}

function vorrang(engine, pi, a) {
  const n = a?.cardName;
  if (planer(engine, pi)) {
    const e = schritt(engine, pi), q = e?.q;
    if (a?.art === 'karte' && (n === FIST || istCreature(engine, n))) return (n === FIST ? q === 'fist' : (q === 'akt' || q === 'gratis') && e.karte === n) ? 20 : 0;
    if (a?.art === 'artefakt' && (n === DAGGER || n === ANKH || n === STANDARD)) return q === { [DAGGER]: 'dagger', [ANKH]: 'ankh', [STANDARD]: 'standard' }[n] ? 6 : 0;
  }
  switch (a?.art) {
    case 'karte': {
      if (n === FIST) return fistLohnt(engine, pi, a.heroIdx) ? 20 : 0;
      if (n === COOLNESS) return lebt(zira(engine, pi)) ? 14 : 0;
      if (!istCreature(engine, n)) return 0;
      const motor = eigene(engine, pi, INFECTED).length;
      if (a.zusatz && (n === CHOIR || n === SKA)) return n === CHOIR ? 18 : 17;
      if (n === INFECTED) return motor ? 11 : 15;
      if (n === SHARK) return motor && !eigene(engine, pi, SHARK).length ? 12 : 6;
      if (n === REMORA) return controlsNonRemoraGreatmaw(engine, pi) ? 13 : 2;
      return 9;
    }
    case 'artefakt':
      if (n === DAGGER) return lebt(zira(engine, pi)) ? 9 : 0;
      if (n === CHEESE || n === GLOVE || n === JOURNAL) return 8;
      if (n === WHEELS) return 7;
      if (n === ANKH) return ankhLohnt(engine, pi) ? 20 : 0;
      return n === STANDARD && standardLohnt(engine, pi) ? 5 : 0;
    case 'kreaturEffekt': return n === INFECTED ? 5 : n === SHARK ? 6 : 0;
    case 'faehigkeit': return n === LEAD ? 1 : 0;
    default: return 0;
  }
}

function antwort(engine, pi, pd) {
  const t = pd?.type, titel = pd?.title || '';
  if (t === 'cardGallery' && [CHEESE, GLOVE, MAGPOTION].includes(titel)) {
    const c = [...(pd.cards || [])].sort((x, y) => bedarf(engine, pi, y.name) - bedarf(engine, pi, x.name))[0];
    return c ? { cardName: c.name, ...(c.source ? { source: c.source } : {}) } : undefined;
  }
  if (t === 'handPick' && /^Leadership/.test(titel)) {   // Reservekarten gegen neue tauschen, nie Creatures oder Zieher
    const l = nachWert(engine, pi, pd.eligibleIndices).filter(x => x.w < TAUSCH).slice(0, pd.maxSelect || 1);
    return l.length ? { selectedCards: l.map(x => ({ cardName: x.n, handIndex: x.i })) } : { cancelled: true };
  }
  if (t === 'forceDiscardCancellable' && /^Inventing/.test(titel)) {
    const x = nachWert(engine, pi, pd.eligibleIndices)[0];
    return x && x.w < TAUSCH ? { cardName: x.n, handIndex: x.i } : { cancelled: true };
  }
  if (t === 'forceDiscard') {
    const x = nachWert(engine, pi, pd.eligibleIndices)[0];
    return x ? { cardName: x.n, handIndex: x.i } : undefined;
  }
  return undefined;
}

function ziel(engine, pi, { validTargets, config } = {}) {
  const l = validTargets || [], titel = config?.title || '';
  const inst = (t) => t.cardInstance || engine.cardInstances.find(c => c.zone === 'support' && c.heroIdx === t.heroIdx && c.zoneSlot === t.slotIdx && engine.physicalSide(c) === t.owner);
  if (titel === `${INFECTED} — Sacrifice` || titel === `${SHARK} — Sacrifice`) {
    engine._lpOpferVon = titel.startsWith(SHARK) ? SHARK : INFECTED;
    engine._lpGmDagger = undefined;
    if (planer(engine, pi)) {
      const e = plane(engine, pi, { erste: titel.startsWith(SHARK) ? 'shark' : 'inf' }).erst, p = e && l.find(x => inst(x)?.id === e.opfer);
      if (p) { engine._lpGmDagger = e.dag; return [p.id]; }
    }
    // Das Infected, das gleich noch zuschlagen soll, opfert Shark nie.
    const t = [...l].sort((x, y) => rang(inst(x)?.name) + (bereit(engine, inst(x)) ? 0.5 : 0) - rang(inst(y)?.name) - (bereit(engine, inst(y)) ? 0.5 : 0))[0];
    return t ? [t.id] : undefined;
  }
  if ((titel === INFECTED || titel === SHARK) && l.length && l.every(t => t.type === 'hero' && t.owner === pi) && (config?.greenSelect)) {
    engine._lpOpferVon = titel;
    const t = [...l].filter(x => handelt(engine.gs.players[x.owner].heroes[x.heroIdx])).sort((x, y) => (engine.gs.players[y.owner].heroes[y.heroIdx].atk || 0) - (engine.gs.players[x.owner].heroes[x.heroIdx].atk || 0))[0];
    return t ? [t.id] : undefined;
  }
  if (titel === DAGGER && planer(engine, pi) && engine._lpGmDagger !== undefined) return engine._lpGmDagger ? undefined : [];   // der Planer lässt sie warten oder schlagen
  if (titel === DAGGER && engine._lpOpferVon === SHARK && schlagbereit(engine, pi).some(c => opfer(engine, pi, c.id).length)) return [];   // warten: gleich opfert Infected, dann mit +100
  if (titel === ANKH || titel === COOLNESS) {
    const t = l.find(x => x.owner === pi && x.heroIdx === ziraIdx(engine, pi));
    return t ? [t.id] : undefined;
  }
  return undefined;
}

module.exports = {
  name: 'greatmaw',
  gilt, veto, vorrang, antwort, ziel,
  beansprucht: (engine, pi, pd) => antwort(engine, pi, pd) !== undefined,
  // Bausteine (Tests)
  lage, plane, schritt, opfer, lohnend, schlagMoeglich, schlagbereit, daggers, sharkLohnt, fistLohnt, ankhLohnt, standardLohnt, legtNoch, bedarf, behalten,
};
/** Marke im Verteiler: solange sie gilt, plant `_greatmaw-plan.js` die Züge (einzeln abschaltbar, für Messungen). */
module.exports.planMarke = { name: 'greatmaw-plan', gilt };
