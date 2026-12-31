// ═══════════════════════════════════════════
//  CPU-LEITPLANKE: Steam Dwarfs (Structure Deck „Steam Dwarf Mines": Magenta, Layn, Alice; gilt für jedes Deck mit mindestens drei Steam Dwarf Dragon Pilot und acht weiteren Steam Dwarfs)
//
//  Mit dem Spielgestalter abgestimmt, 31.12.2026:
//   · So viele Dragon Pilots wie möglich, und zwar VOR allem, was Karten abwirft. Vorher schießt Alice und die Opfer nutzen ihre Effekte. Geopfert wird das Entbehrlichste, nie ein Pilot,
//     ein Exterminator nur, wenn er fast tot ist.
//   · Engineer wartet auf 150 HP und tauscht sich gegen Dragon Pilot, sonst gegen Exterminator.
//   · Action: Exterminator zuerst, dann Engineer, Miner, Diver, Brewer.
//   · Bottled Flame/Lightning, sobald Dragon Pilots oder Steam Dwarfs liegen — und in der Kette abwerfen, bis der Gegner aufgibt (jeder Abwurf: +10 HP je Steam Dwarf, 100 Schaden je Pilot).
//   · Magenta jeden Zug, aber nach der Action: Glass of Marbles abwerfen, Mystery Box aus dem Deck. Eine Mystery Box auf der Hand mischt Leadership zurück ins Deck.
//   · Leadership bis Stufe 3, danach bleibt Performance für Ska Harpyformer auf der Hand (ihr Abwurf löst alles aus).
//   · Diver sucht, solange er es bezahlen kann: Pilot, dann Engineer, dann was fehlt.
//   · Golden Ankh in der Regel für Alice. 100-Schaden-Schüsse dürfen wertvolle Creatures treffen, Exterminator (bis 200) nur sehr wertvolle oder solche mit viel HP.
// ═══════════════════════════════════════════

'use strict';

const { hasCardType } = require('./_hooks');
const { loadCardEffect } = require('./_loader');
const Treffer = require('./_treffer-plan');

const PILOT = 'Steam Dwarf Dragon Pilot', EXTERMINATOR = 'Steam Dwarf Exterminator', ENGINEER = 'Steam Dwarf Engineer', MINER = 'Steam Dwarf Miner', DIVER = 'Steam Dwarf Diver', BREWER = 'Steam Dwarf Brewer';
const MAGENTA = 'Cute Nerd Magenta', LAYN = 'Layn, Defender of Deri', ALICE = 'Alice, the Puppeteer Girl';
const SKA = 'Ska Harpyformer', GUARD = 'Aggressive Town Guard', CHEESE = 'Cute Cheese', GLASS = 'Glass of Marbles', BOX = 'Mystery Box', JUICE = 'Juice', ANKH = 'Golden Ankh', FIRE = 'Divine Gift of Fire';
const FLAME = 'Bottled Flame', LIGHTNING = 'Bottled Lightning', RESUS = 'Resuscitation Potion', BORIS = 'Boris, the Guardian of Blackport';
const LEADERSHIP = 'Leadership', PERFORMANCE = 'Performance', SM = 'Summoning Magic', CREATIVITY = 'Creativity';
const DWARFS = [EXTERMINATOR, ENGINEER, MINER, DIVER, BREWER], FREI = [SKA, GUARD], BOTTLED = [FLAME, LIGHTNING];
const MAIN1 = 2, ACTION = 3, MAIN2 = 4, PILOT_HP = 150, OPFER_HP = 300, NIE = 40;

const spieler = (engine, pi) => engine.gs.players[pi];
const hand = (engine, pi) => spieler(engine, pi)?.hand || [];
const deck = (engine, pi) => spieler(engine, pi)?.mainDeck || [];
const anzahl = (l, n) => (l || []).reduce((k, c) => k + (c === n ? 1 : 0), 0);
const db = (engine, n) => engine._getCardDB()[n];
const lebt = (h) => !!h?.name && h.hp > 0;
const handelt = (h) => lebt(h) && !['frozen', 'stunned', 'webbed', 'bound'].some(s => h.statuses?.[s]);
const idx = (engine, pi, n) => (spieler(engine, pi).heroes || []).findIndex(h => h?.name === n);
const heroVon = (engine, pi, n) => spieler(engine, pi).heroes?.[idx(engine, pi, n)];
const lebende = (engine, pi) => (spieler(engine, pi).heroes || []).map((_, i) => i).filter(i => lebt(spieler(engine, pi).heroes[i]));
const stufe = (engine, pi, hi, n) => (spieler(engine, pi).abilityZones?.[hi] || []).find(z => z?.[0] === n)?.length || 0;
const frei = (engine, pi, hi) => (spieler(engine, pi).supportZones?.[hi] || []).slice(0, 3).filter(z => !(z || []).length).length;
const verbraucht = (engine, key) => engine.gs.hoptUsed?.[key] === engine.gs.turn;
const erstrunde = (engine, pi) => engine.gs.firstTurnProtectedPlayer === engine.opponentOf(pi);
const wirkt = (c) => !['negated', 'nulled', 'frozen', 'stunned'].some(s => c.counters?.[s]);
const brett = (engine, pi) => (engine.cardInstances || []).filter(c => c && c.zone === 'support' && !c.faceDown && (c.controller ?? c.owner) === pi && engine.zaehltAlsCreature(c));
const liegt = (engine, pi, n) => brett(engine, pi).filter(c => c.name === n && wirkt(c));
const alt = (engine, c) => c.turnPlayed !== engine.gs.turn;
const maxHp = (engine, c) => c.counters?.maxHp ?? db(engine, c.name)?.hp ?? 50;
const hp = (engine, c) => c.counters?.currentHp ?? maxHp(engine, c);
/** Kann diese Creature ihren aktiven Effekt in diesem Zug noch nutzen? */
const bereit = (engine, c) => { try { return alt(engine, c) && wirkt(c) && !!engine.creatureEffectStillAvailable(c); } catch { return false; } };

function gilt(engine, pi) {
  const ps = engine.gs?.players?.[pi];
  if (!ps) return false;
  const l = [...(ps.mainDeck || []), ...(ps.hand || [])];
  return anzahl(l, PILOT) >= 3 && l.filter(n => DWARFS.includes(n)).length >= 8;
}

// ── Alice ────────────────────────────────────────────────────────────────────

/** Creatures, die für ihren Schuss zählen. */
const munition = (engine, pi) => brett(engine, pi).filter(c => alt(engine, c)).length;
const schussFrei = (engine, pi) => idx(engine, pi, ALICE) >= 0 && !erstrunde(engine, pi) && !verbraucht(engine, engine.heroHoptKey(ALICE, pi)) && munition(engine, pi) > 0;
/** Will Alice noch schießen? Bis dahin bleiben ihre Creatures liegen (nur Main Phase 1; danach wartet niemand mehr auf sie). */
function aliceOffen(engine, pi) {
  const h = heroVon(engine, pi, ALICE);
  return engine.gs.currentPhase === MAIN1 && handelt(h) && !['negated', 'nulled', 'magic_silenced', 'frightened', 'berserked', 'polymorphed'].some(s => h.statuses?.[s]) && schussFrei(engine, pi);
}
/** Wen weckt Golden Ankh? (-1 = warten) */
function ankhHeld(engine, pi) {
  const a = idx(engine, pi, ALICE), h = spieler(engine, pi).heroes?.[a];
  return a >= 0 && !lebt(h) && schussFrei(engine, pi) && munition(engine, pi) >= 2 && engine.canReviveHero(h) ? a : -1;
}

// ── Dragon Pilot und seine Opfer ─────────────────────────────────────────────

/** Ist gerade noch eine Gratis-Beschwörung offen (Ska, Town Guard: nur als ERSTE Creature des Zuges)? */
const freieErste = (engine, pi) => engine.gs.currentPhase !== ACTION && !(spieler(engine, pi)._creaturesSummonedThisTurn > 0) && hand(engine, pi).some(n => FREI.includes(n)) && lebende(engine, pi).some(i => handelt(spieler(engine, pi).heroes[i]) && frei(engine, pi, i) > 0);
/** Was verlieren wir an diesem Opfer? */
function opferWert(engine, pi, c) {
  switch (c.name) {
    case PILOT: return 10 * NIE;
    case EXTERMINATOR: return hp(engine, c) <= 50 ? 14 : NIE;
    case MINER: return 5 + 5 * Math.floor(maxHp(engine, c) / 100);
    case ENGINEER: return deck(engine, pi).includes(PILOT) ? 9 : 5;
    case DIVER: return maxHp(engine, c) > 200 ? 9 : 4;
    case BREWER: return 5;
    case SKA: return hand(engine, pi).includes(PERFORMANCE) && bereit(engine, c) ? 6 : 2;
    case GUARD: return 3;
    default: return 6 + 3 * (db(engine, c.name)?.level || 0);                                                                          // stufe-ok: gedruckte Stufe der eigenen Creature, nur Schätzwert
  }
}
/** Der billigste Satz Opfer aus `kandidaten` (`{ c, m }`: Creature, Max-HP): mindestens `min` Stück, zusammen `summe` Max-HP. */
function besterSatz(engine, pi, kandidaten, { min = 2, summe = OPFER_HP } = {}) {
  const eng = plaetze(engine, pi) === 0, amLeben = (c) => lebt(spieler(engine, pi).heroes?.[c.heroIdx]);                                // alles voll: Opfer bei lebenden Heroes schaffen Platz für die Action
  const l = kandidaten.map(x => ({ ...x, w: opferWert(engine, pi, x.c) })).map(x => ({ ...x, w: x.w < NIE && eng && !amLeben(x.c) ? x.w + 4 : x.w })).filter(x => x.w < NIE).sort((a, b) => a.w - b.w).slice(0, 10);
  let best = null;
  for (let bits = 1; bits < 1 << l.length; bits++) {
    let n = 0, m = 0, w = 0;
    for (let i = 0; i < l.length; i++) if (bits >> i & 1) { n++; m += l[i].m; w += l[i].w + 3 + l[i].m / 400; }                       // jede Creature mehr kostet auch 50 Schaden von Alice
    if (n >= min && m >= summe && (!best || w < best.w)) best = { w, satz: l.filter((_, i) => bits >> i & 1) };
  }
  return best;
}
function opferSatz(engine, pi) {
  const l = (engine.getSacrificableCreatures(pi) || []).filter(x => alt(engine, x.inst) && x.hasLevel !== false && (x.level || 0) <= 1);   // stufe-ok: Kreatur, kein Spell (Opfer-Kreaturen)
  return besterSatz(engine, pi, l.map(x => ({ c: x.inst, m: x.maxHp })))?.satz.map(x => x.c) || null;
}
/** Freie Plätze bei Heroes, die einen Dwarf beschwören können. */
const plaetze = (engine, pi) => lebende(engine, pi).reduce((s, i) => { try { return s + (handelt(spieler(engine, pi).heroes[i]) && engine.heroMeetsLevelReq(pi, i, db(engine, EXTERMINATOR)) ? frei(engine, pi, i) : 0); } catch { return s; } }, 0);
function kannBeschwoeren(engine, pi, n) {
  const cd = db(engine, n);
  return lebende(engine, pi).some(i => { try { return handelt(spieler(engine, pi).heroes[i]) && !!engine.heroMeetsLevelReq(pi, i, cd) && (n === PILOT || frei(engine, pi, i) > 0); } catch { return false; } });
}
/** Wogegen tauscht sich dieser Engineer jetzt? (null = warten) */
function engineerZiel(engine, pi, c) {
  const h = hp(engine, c), D = deck(engine, pi);
  if (D.includes(PILOT)) { if (h >= PILOT_HP) return PILOT; if (h >= 120) return null; }                                             // fast so weit: die nächsten Abwürfe reichen
  return D.includes(EXTERMINATOR) ? EXTERMINATOR : null;
}
const engineerPilot = (engine, pi) => liegt(engine, pi, ENGINEER).some(c => bereit(engine, c) && engineerZiel(engine, pi, c) === PILOT);
/** Kommt in diesem Zug noch ein Dragon Pilot? Bis dahin wird nichts abgeworfen und nichts gemischt. */
const pilotKommt = (engine, pi) => engineerPilot(engine, pi) || (hand(engine, pi).includes(PILOT) && kannBeschwoeren(engine, pi, PILOT) && !!opferSatz(engine, pi));

// ── Abwürfe ──────────────────────────────────────────────────────────────────

const nutzer = (engine, pi) => ({ piloten: liegt(engine, pi, PILOT).length, dwarfs: DWARFS.reduce((s, n) => s + liegt(engine, pi, n).length, 0) });
const glassOffen = (engine, pi) => hand(engine, pi).includes(GLASS) && !verbraucht(engine, `glass-of-marbles:${pi}`);
const boxOffen = (engine, pi) => deck(engine, pi).includes(BOX) && !verbraucht(engine, `mystery-box:${pi}`);
/** Liegt eine Creature für die Action auf der Hand? */
const actionDa = (engine, pi) => DWARFS.some(n => hand(engine, pi).includes(n)) && kannBeschwoeren(engine, pi, EXTERMINATOR);
function magentaJetzt(engine, pi) {
  const h = heroVon(engine, pi, MAGENTA);
  if (!handelt(h) || h.statuses?.negated || verbraucht(engine, engine.heroHoptKey(MAGENTA, pi)) || !hand(engine, pi).length || !deck(engine, pi).length) return false;
  if (pilotKommt(engine, pi) || (engine.gs.currentPhase === MAIN1 && (freieErste(engine, pi) || actionDa(engine, pi)))) return false;    // nach der Action zählt der Abwurf auch für den neuen Dwarf; ohne Action-Karte hilft das Nachziehen sofort
  const { piloten, dwarfs } = nutzer(engine, pi);
  return glassOffen(engine, pi) || boxOffen(engine, pi) || piloten + dwarfs > 0;
}
/** Lohnt sich die Abwurfkette? */
function ketteLohnt(engine, pi) {
  const oi = engine.opponentOf(pi), ich = hand(engine, pi).filter(n => !BOTTLED.includes(n)).length, er = (spieler(engine, oi).hand || []).length, { piloten, dwarfs } = nutzer(engine, pi);
  if (erstrunde(engine, pi) || borisStoert(engine, pi)) return false;
  if (er === 0) return true;                                                                                                         // der Gegner kann nicht abwerfen: er nimmt den Effekt sofort
  return ich >= er ? piloten + dwarfs > 0 || er <= 2 : piloten > 0 && ich >= 2;
}
const borisStoert = (engine, pi) => { try { const b = loadCardEffect(BORIS); return !!b?.borisActive?.(engine, engine.opponentOf(pi)) && !b.borisActive(engine, pi); } catch { return false; } };
const ketteKommt = (engine, pi) => hand(engine, pi).some(n => BOTTLED.includes(n)) && ketteLohnt(engine, pi);

// ── Abilities ────────────────────────────────────────────────────────────────

const kannAnlegen = (engine, pi, hi, n) => { try { return hi >= 0 && lebt(spieler(engine, pi).heroes[hi]) && !spieler(engine, pi).abilityGivenThisTurn?.[hi] && !!engine.canAttachAbilityToHero(pi, n, hi); } catch { return false; } };
/** Wer führt Leadership? Layn, sonst der Hero mit dem höchsten Stapel. */
function fuehrer(engine, pi) {
  const l = idx(engine, pi, LAYN);
  if (l >= 0 && lebt(spieler(engine, pi).heroes[l])) return l;
  return lebende(engine, pi).sort((a, b) => stufe(engine, pi, b, LEADERSHIP) - stufe(engine, pi, a, LEADERSHIP))[0] ?? -1;
}
/** Kann noch irgendein anderer Hero Steam Dwarfs beschwören und unterbringen? */
const andereBeschwoeren = (engine, pi, f) => lebende(engine, pi).some(i => i !== f && handelt(spieler(engine, pi).heroes[i]) && stufe(engine, pi, i, SM) > 0 && frei(engine, pi, i) > 0);
/** Layn braucht zuerst Summoning Magic: sonst kann niemand mehr einen Dwarf beschwören. */
const smZuerst = (engine, pi, f) => f >= 0 && !stufe(engine, pi, f, SM) && [...hand(engine, pi), ...(skaBereit(engine, pi) ? deck(engine, pi) : [])].includes(SM) && !andereBeschwoeren(engine, pi, f);
const skaBereit = (engine, pi) => liegt(engine, pi, SKA).some(c => bereit(engine, c));
const skaDa = (engine, pi) => liegt(engine, pi, SKA).length > 0 || hand(engine, pi).includes(SKA);
/** An welchen Hero gehört diese Ability jetzt? (-1 = noch nicht) */
function abilityHeld(engine, pi, n) {
  const f = fuehrer(engine, pi), m = idx(engine, pi, MAGENTA), H = hand(engine, pi), F = f >= 0 ? stufe(engine, pi, f, LEADERSHIP) : 3, L = lebende(engine, pi), leer = (i) => H.includes(SM) && kannAnlegen(engine, pi, i, SM) && !stufe(engine, pi, i, SM);
  const zuerst = smZuerst(engine, pi, f) && kannAnlegen(engine, pi, f, SM);
  if (n === LEADERSHIP) return F < 3 && !zuerst && kannAnlegen(engine, pi, f, n) ? f : [m, ...L.filter(i => i !== f && i !== m)].find(i => i >= 0 && !leer(i) && kannAnlegen(engine, pi, i, n)) ?? -1;
  if (n === PERFORMANCE) {
    const besser = H.includes(LEADERSHIP) || (skaBereit(engine, pi) && deck(engine, pi).includes(LEADERSHIP));                        // kostet Layn keine HP
    if (F >= 1 && F < 3) return !besser && !zuerst && kannAnlegen(engine, pi, f, n) && spieler(engine, pi).heroes[f].hp > 100 ? f : -1;
    if (skaDa(engine, pi) && anzahl(H, n) <= 2) return -1;
    return m >= 0 && kannAnlegen(engine, pi, m, n) && spieler(engine, pi).heroes[m].hp > 150 && [1, 2].includes(stufe(engine, pi, m, CREATIVITY)) ? m : -1;
  }
  if (n === SM) {
    if (zuerst) return f;
    const ohne = [m, ...L.filter(i => i !== m && i !== f)].find(i => i >= 0 && leer(i));
    if (ohne != null) return ohne;
    if (f >= 0 && leer(f) && !(F < 3 && (H.includes(LEADERSHIP) || H.includes(PERFORMANCE)))) return f;
    return m >= 0 && kannAnlegen(engine, pi, m, n) ? m : -1;                                                                         // nur noch für Creativity
  }
  return [m, ...L].find(i => i >= 0 && kannAnlegen(engine, pi, i, n)) ?? -1;
}
/** Ska Harpyformer: welche Ability aus dem Deck an welchen Hero? */
function skaPlan(engine, pi) {
  const D = deck(engine, pi), f = fuehrer(engine, pi), m = idx(engine, pi, MAGENTA);
  if (D.includes(SM) && smZuerst(engine, pi, f) && kannAnlegen(engine, pi, f, SM)) return { n: SM, hi: f };
  if (D.includes(LEADERSHIP) && f >= 0 && stufe(engine, pi, f, LEADERSHIP) < 3 && kannAnlegen(engine, pi, f, LEADERSHIP)) return { n: LEADERSHIP, hi: f };
  for (const hi of [m, ...lebende(engine, pi)]) if (hi >= 0 && D.includes(SM) && !stufe(engine, pi, hi, SM) && kannAnlegen(engine, pi, hi, SM)) return { n: SM, hi };
  for (const n of [SM, LEADERSHIP]) for (const hi of [m, ...lebende(engine, pi)]) if (hi >= 0 && D.includes(n) && kannAnlegen(engine, pi, hi, n)) return { n, hi };
  return null;
}
const nochAnzulegen = (engine, pi) => [...new Set(hand(engine, pi))].some(n => hasCardType(db(engine, n) || {}, 'Ability') && abilityHeld(engine, pi, n) >= 0);

// ── Hand und Suche ───────────────────────────────────────────────────────────

/** Behalte-Wert einer Handkarte; `schon` = weitere Kopien auf der Hand. */
function handWert(engine, pi, n, schon = 0) {
  const f = fuehrer(engine, pi), F = f >= 0 ? stufe(engine, pi, f, LEADERSHIP) : 3, D = deck(engine, pi), a = heroVon(engine, pi, ALICE);
  switch (n) {
    case EXTERMINATOR: return 82 - 12 * schon;
    case PILOT: return 64 - 24 * schon;
    case ENGINEER: return (D.includes(PILOT) ? 66 : 50) - 24 * schon;
    case MINER: return 60 - 16 * schon;
    case DIVER: return 55 - 16 * schon;
    case BREWER: return 36 - 20 * schon;
    case SKA: return 50 - 22 * schon;
    case GUARD: return 47 - 22 * schon;
    case CHEESE: return 58 - 30 * schon;
    case GLASS: return (lebt(heroVon(engine, pi, MAGENTA)) || hand(engine, pi).some(x => BOTTLED.includes(x)) ? 48 : 6) - 30 * schon;
    case BOX: return 2;
    case SM: return (lebende(engine, pi).some(i => !stufe(engine, pi, i, SM)) ? 56 : 14) - 28 * schon;
    case LEADERSHIP: return (F < 3 ? 64 : 15) - 16 * schon;
    case PERFORMANCE: return (F < 3 ? 60 : skaDa(engine, pi) ? 50 : 26) - 18 * schon;
    case JUICE: return 40 - 26 * schon;
    case ANKH: return (a && !lebt(a) ? 56 : 30) - 24 * schon;
    case FIRE: return 70;
    case FLAME: case LIGHTNING: case RESUS: return 62;
    default: return 36 - 6 * schon;
  }
}
/** Handkarten vom entbehrlichsten bis zum wertvollsten: [{ i, n, w }]. */
function sortiert(engine, pi, erlaubt) {
  const H = hand(engine, pi), gesehen = {};
  return H.map((n, i) => ({ n, i })).map(x => ({ ...x, w: handWert(engine, pi, x.n, (gesehen[x.n] = (gesehen[x.n] ?? -1) + 1)) })).filter(x => !erlaubt || erlaubt.includes(x.i)).sort((a, b) => a.w - b.w || b.i - a.i);
}
/** Dieselbe Reihenfolge, wenn die Karte durch einen Effekt ABGEWORFEN wird: Glass of Marbles zieht dann zwei. */
const abwurfReihe = (engine, pi, erlaubt) => sortiert(engine, pi, erlaubt).map(x => (x.n === GLASS && glassOffen(engine, pi) ? { ...x, w: -100 } : x)).sort((a, b) => a.w - b.w);
/** Was mischt Leadership der Stufe `lv` zurück? Alles unter dem Wert einer durchschnittlichen neuen Karte (Stufe 3 zieht eine mehr); fehlt die Creature für die Action, wird tiefer gegraben. */
const tausch = (engine, pi, lv, erlaubt) => sortiert(engine, pi, erlaubt).filter(x => x.w < (lv >= 3 ? 45 : 38) + (engine.gs.currentPhase === MAIN1 && !actionDa(engine, pi) ? 12 : 0)).slice(0, [1, 1, 3, 5][lv] || 1);

/** Suchwert für Cute Cheese (Creatures) und Diver (jede Karte). */
function suchWert(engine, pi, n) {
  const H = hand(engine, pi), da = anzahl(H, n), main1 = engine.gs.currentPhase === MAIN1, action = main1 && !actionDa(engine, pi);
  if (n === PILOT) return !da && opferSatz(engine, pi) ? 100 : da ? 20 : 58;
  if (n === EXTERMINATOR) return (action ? 96 : 74) - 30 * da;
  if (n === ENGINEER) return (deck(engine, pi).includes(PILOT) ? (action ? 90 : 68) : 40) - 40 * da;
  if (FREI.includes(n)) return main1 && !(spieler(engine, pi)._creaturesSummonedThisTurn > 0) && !H.some(x => FREI.includes(x)) ? (n === SKA && deck(engine, pi).includes(PERFORMANCE) ? 86 : 84) : 34 - 10 * da;
  if (n === ANKH) return ankhHeld(engine, pi) >= 0 && !da ? 82 : 20;
  if (n === LEADERSHIP) { const f = fuehrer(engine, pi); return f >= 0 && stufe(engine, pi, f, n) < 3 && !da ? 70 : 10; }
  if (n === FIRE) return feuerLohnt(engine, pi) ? 80 : 20;
  return Math.min(60, handWert(engine, pi, n, da) - 6);
}
function feuerLohnt(engine, pi) {
  const l = (spieler(engine, engine.opponentOf(pi)).heroes || []).filter(lebt);
  return !erstrunde(engine, pi) && l.filter(h => !h.statuses?.burned && !h.statuses?.immune).length >= Math.min(2, l.length);
}

// ── Steam-Dwarf-Effekte ──────────────────────────────────────────────────────

/** Brewer: wem bringt sein Max-HP-Wert am meisten? { c, w } */
function brauZiel(engine, pi, b) {
  const m = maxHp(engine, b), w = (c) => { const g = m - hp(engine, c), nutz = c.name === EXTERMINATOR ? Math.max(0, Math.min(200, m) - hp(engine, c)) + 0.3 * g : c.name === MINER ? 1.1 * g : c.name === DIVER ? 1.2 * g : c.name === PILOT ? g : 0.6 * g; return m >= maxHp(engine, c) ? nutz : -1; };
  return brett(engine, pi).filter(c => c.id !== b.id).map(c => ({ c, w: w(c) })).sort((x, y) => y.w - x.w)[0] || null;
}
/** Wartet der Exterminator noch auf Abwürfe? Jeder macht seinen Schuss um 10 stärker (höchstens 200). */
const schussWartet = (engine, pi, c) => hp(engine, c) < 200 && (magentaJetzt(engine, pi) || (engine.gs.currentPhase === MAIN1 && (ketteKommt(engine, pi) || (lebt(heroVon(engine, pi, MAGENTA)) && handelt(heroVon(engine, pi, MAGENTA)) && !verbraucht(engine, engine.heroHoptKey(MAGENTA, pi)) && hand(engine, pi).length > 0))));

// ── Vertrag ──────────────────────────────────────────────────────────────────

function veto(engine, pi, a) {
  const n = a?.cardName, phase = engine.gs.currentPhase;
  if (!spieler(engine, pi) || !n) return false;
  switch (a.art) {
    case 'karte': {
      if (n === PILOT) {
        if (phase === ACTION) return true;                                                                                            // die Action gehört einem Steam Dwarf
        const s = opferSatz(engine, pi);
        return !s || freieErste(engine, pi) || (phase === MAIN1 && (aliceOffen(engine, pi) || s.some(c => c.name === GUARD && bereit(engine, c))));
      }
      if (n === FIRE) return !feuerLohnt(engine, pi);
      if (FREI.includes(n) && phase !== ACTION && actionDa(engine, pi) && plaetze(engine, pi) <= 1 && !opferSatz(engine, pi)) return true;   // der letzte Platz gehört dem Dwarf der Action
      if (n === GUARD) return a.zusatz && hand(engine, pi).includes(SKA) && deck(engine, pi).includes(PERFORMANCE) && (spieler(engine, pi).heroes[a.heroIdx]?.hp || 0) > 100;
      return false;
    }
    case 'faehigkeitAnlegen': return a.heroIdx !== abilityHeld(engine, pi, n);
    case 'faehigkeit': return n === LEADERSHIP && (pilotKommt(engine, pi) || nochAnzulegen(engine, pi) || freieErste(engine, pi) || !tausch(engine, pi, stufe(engine, pi, a.heroIdx, n) || 1).length);
    case 'heldEffekt': return n === MAGENTA && !magentaJetzt(engine, pi);
    case 'trank': return BOTTLED.includes(n) && (phase !== MAIN2 || pilotKommt(engine, pi) || !ketteLohnt(engine, pi));
    case 'artefakt': return n === ANKH && ankhHeld(engine, pi) < 0;
    case 'kreaturEffekt': {
      const c = a.inst;
      if (!c) return false;
      if (n === ENGINEER) return !engineerZiel(engine, pi, c) || freieErste(engine, pi) || aliceOffen(engine, pi);
      if (n === DIVER) return hand(engine, pi).includes(PILOT) && (opferSatz(engine, pi) || []).includes(c);
      if (n === BREWER) return (brauZiel(engine, pi, c)?.w || 0) < 30 || liegt(engine, pi, DIVER).some(d => bereit(engine, d));
      if (n === SKA) return pilotKommt(engine, pi) || !skaPlan(engine, pi);
      if (n === EXTERMINATOR) return schussWartet(engine, pi, c);
      return false;
    }
    default: return false;
  }
}

function vorrang(engine, pi, a) {
  const n = a?.cardName, phase = engine.gs.currentPhase;
  switch (a?.art) {
    case 'karte': {
      if (n === PILOT) return phase !== ACTION && opferSatz(engine, pi) ? 9 : 0;
      if (n === FIRE) return feuerLohnt(engine, pi) ? 6 : 0;
      if (phase !== ACTION) return FREI.includes(n) ? 5 : 0;
      switch (n) {
        case EXTERMINATOR: return 9;
        case ENGINEER: return deck(engine, pi).includes(PILOT) ? 7 : 3;
        case MINER: return 6; case DIVER: return 5; case BREWER: return 4; case SKA: return 2; case GUARD: return 2;
        default: return 0;
      }
    }
    case 'artefakt': return n === CHEESE ? 7 : n === ANKH && ankhHeld(engine, pi) >= 0 ? 8 : 0;
    case 'trank': return n === FLAME ? 6 : n === LIGHTNING ? 5 : 0;
    case 'faehigkeit': return n === LEADERSHIP ? 4 : 0;
    case 'faehigkeitAnlegen': return a.heroIdx === abilityHeld(engine, pi, n) ? 1 : 0;
    case 'heldEffekt': return n === ALICE && munition(engine, pi) > 0 ? 6 : n === MAGENTA && magentaJetzt(engine, pi) ? 4 : 0;
    case 'kreaturEffekt': return n === ENGINEER ? 8 : n === DIVER ? 5 : [SKA, BREWER, EXTERMINATOR, GUARD].includes(n) ? 4 : 0;
    default: return 0;
  }
}

const JA = { confirmed: true };
function antwort(engine, pi, pd) {
  const typ = pd?.type, titel = pd?.title || '', H = hand(engine, pi);
  if (typ === 'confirm') return titel === PILOT ? JA : undefined;
  if (typ === 'handPick' && titel.startsWith('Leadership Lv')) {
    const l = tausch(engine, pi, Number(titel.slice(-1)) || 1, pd.eligibleIndices).slice(0, pd.maxSelect || 1);
    return l.length ? { selectedCards: l.map(x => ({ cardName: x.n, handIndex: x.i })) } : { cancelled: true };
  }
  if (typ === 'forceDiscardCancellable' && pd.alternatingChain) {
    if (borisStoert(engine, pi)) return undefined;
    const l = abwurfReihe(engine, pi, pd.eligibleIndices), er = (spieler(engine, engine.opponentOf(pi)).hand || []).length, { piloten, dwarfs } = nutzer(engine, pi);
    if (!l.length || (piloten + dwarfs === 0 && l.length < er)) return undefined;                                                     // aussichtslos und ohne Ertrag: das Gehirn entscheidet
    return { cardName: l[0].n, handIndex: l[0].i };
  }
  if (typ === 'forceDiscardCancellable' && titel === SKA) { const i = H.indexOf(PERFORMANCE); return i >= 0 ? { cardName: PERFORMANCE, handIndex: i } : undefined; }
  if (typ === 'forceDiscard' && titel === MAGENTA) { const x = abwurfReihe(engine, pi, pd.eligibleIndices)[0]; return x ? { cardName: x.n, handIndex: x.i } : undefined; }
  const namen = [...new Set((pd?.cards || []).map(c => c?.name).filter(Boolean))];
  const nimm = (name) => { const c = pd.cards.find(x => x.name === name); return c ? { cardName: c.name, ...(c.source ? { source: c.source } : {}) } : undefined; };
  const beste = (l) => nimm(l.slice().sort((x, y) => suchWert(engine, pi, y) - suchWert(engine, pi, x))[0]);
  if (typ === 'cardGallery' && namen.length) {
    if (titel === MAGENTA) return nimm(namen.includes(BOX) && boxOffen(engine, pi) ? BOX : namen.filter(n => n !== BOX).sort((x, y) => handWert(engine, pi, x, anzahl(H, x)) - handWert(engine, pi, y, anzahl(H, y)))[0] || namen[0]);
    if (titel === CHEESE) return beste(namen);
    if (titel === DIVER) return nimm(namen.includes(PILOT) && !H.includes(PILOT) ? PILOT : namen.includes(ENGINEER) && namen.includes(PILOT) && !H.includes(ENGINEER) ? ENGINEER : null) || beste(namen.filter(n => n !== PILOT).length ? namen.filter(n => n !== PILOT) : namen);
    if (titel === ENGINEER) return nimm([PILOT, EXTERMINATOR].find(n => namen.includes(n))) || beste(namen);
    if (titel === SKA) { const p = [skaPlan(engine, pi)?.n, LEADERSHIP, SM].find(n => namen.includes(n)); return p ? nimm(p) : undefined; }
  }
  if (typ === 'optionPicker' && titel === SKA) {
    const p = skaPlan(engine, pi), o = p && (pd.options || []).find(x => x.label === spieler(engine, pi).heroes[p.hi]?.name);
    return o ? { optionId: o.id } : undefined;
  }
  return undefined;
}

function ziel(engine, pi, { validTargets, config } = {}) {
  const titel = config?.title || config?.source || '', l = (validTargets || []).filter(x => x && !x.ineligible && !x.wirkungslos);
  if (titel === PILOT && l.some(x => x.istOpfer)) {
    const s = besterSatz(engine, pi, l.filter(x => x.cardInstance && x.istOpfer).map(x => ({ c: x.cardInstance, m: x._meta?.maxHp ?? maxHp(engine, x.cardInstance), id: x.id })), { min: config.minRequired ?? 2, summe: config.minSumMaxHp ?? 0 });
    return s ? s.satz.map(x => x.id) : [];                                                                                             // [] = Abbruch: kein Opfer, das den Piloten wert ist
  }
  const schlag = (s, nur = () => true) => { const z = Treffer.stand(engine, pi).filter(x => nur(x) && l.some(t => Treffer.passt(t, x))), b = Treffer.einzel(z, s), t = b && l.find(x => Treffer.passt(x, z[b.i])); return t ? [t.id] : undefined; };
  if (titel === PILOT) return schlag(100);
  if (titel === ALICE) return schlag(50 * munition(engine, pi));
  if (titel === EXTERMINATOR) { const s = config?.baseDamage || 150; return schlag(s, x => x.art === 'hero' || x.e >= 55 || (x.e >= 15 && x.hp > 100)) || schlag(s); }
  if (titel === BREWER) {
    const b = liegt(engine, pi, BREWER).find(c => bereit(engine, c)) || liegt(engine, pi, BREWER)[0], z = b && brauZiel(engine, pi, b), t = z && l.find(x => x.cardInstance?.id === z.c.id);
    return t ? [t.id] : undefined;
  }
  if (titel === ANKH || titel === RESUS) { const a = idx(engine, pi, ALICE), t = l.find(x => x.type === 'hero' && x.owner === pi && x.heroIdx === a); return t ? [t.id] : undefined; }
  return undefined;
}

/** Performance: beim Anführer auf Leadership, bei Magenta auf Creativity. */
function jokerPlatz(engine, pi, { cardName, heroIdx, kandidaten } = {}) {
  if (cardName !== PERFORMANCE) return undefined;
  const n = heroIdx === fuehrer(engine, pi) && stufe(engine, pi, heroIdx, LEADERSHIP) < 3 ? LEADERSHIP : heroIdx === idx(engine, pi, MAGENTA) ? CREATIVITY : null;
  return n ? (kandidaten || []).find(k => { const z = (spieler(engine, pi).abilityZones?.[heroIdx] || [])[k.zoneSlot]; return z?.[0] === n && z.length < 3; }) : undefined;
}

/** Abwurf-Zuschlag (Handlimit, fremde Kosten): beim Handlimit löst Glass of Marbles nicht aus. */
const abwurfWert = (engine, pi, n, pd) => Math.round((n === GLASS && glassOffen(engine, pi) && !/^Hand Limit/.test(pd?.title || '') ? -100 : handWert(engine, pi, n, anzahl(hand(engine, pi), n) - 1)) - 48);

module.exports = {
  name: 'steamdwarfs',
  gilt, veto, vorrang, antwort, ziel, abwurfWert, jokerPlatz,
  beansprucht: (engine, pi, pd) => antwort(engine, pi, pd) !== undefined,
  // Bausteine (Tests)
  aliceOffen, ankhHeld, opferSatz, pilotKommt, engineerZiel, magentaJetzt, ketteLohnt, abilityHeld, skaPlan, handWert, suchWert, tausch, brauZiel,
};
