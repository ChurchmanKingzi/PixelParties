// ═══════════════════════════════════════════
//  CPU-LEITPLANKE: Klaus, the Cult Leader (Structure Deck „Join our Cult!": Tharx, Klaus, Ingo; gilt für jedes Deck mit Klaus, mindestens zehn Decay-Spells ab Level 2 und acht Creatures bis Level 2)
//
//  Mit dem Spielgestalter abgestimmt, 1.1.2027:
//   · Der ganze Plan: „Cast with Klaus, then place a Creature" — das Platzieren fragt nicht nach Summoning Magic. Decay Magic und Performance gehören Klaus bis Stufe 3; erst danach erhöht
//     Performance Ingos Summoning Magic.
//   · Action: immer ein Decay-Spell mit Klaus, wenn dabei eine Creature liegen bleibt (Forbidden Zone auch allein) — sonst eine Creature, möglichst nicht auf Klaus' letzte freie Zone. Fehlt beides,
//     gräbt die CPU danach: Zug für Zug ohne Action ist das Teuerste.
//   · The Master's Plan stoppt Action-Karten, Zusatzaktionen und Such-/Zieh-Effekte, keine Abilities. Crimson Web gehört zu Klaus und löst immer aus. Beide legen im Zug des Gegners eine Creature:
//     darum bleiben immer eine Reaction und ein bis zwei Creatures auf der Hand.
//   · Wheels: vier ziehen, zwei löschen. Magnetic Glove holt die Karte für die Action, wenn sie fehlt, sonst zuerst Alchemy, solange keine da ist.
//   · Golden Ankh weckt Klaus nur, wenn er sofort etwas wirken kann, und Tharx, wenn er mehrere Karten zieht.
// ═══════════════════════════════════════════

'use strict';

const { hasCardType } = require('./_hooks');
const { loadCardEffect } = require('./_loader');
const Treffer = require('./_treffer-plan');

const KLAUS = 'Klaus, the Cult Leader', THARX = 'Tharx, the Never-Losing General', INGO = 'Ingo, Investor of Evil';
const PLAN = "The Master's Plan", WEB = 'Crimson Web', ZONE = 'Forbidden Zone', FORGET = 'Divine Gift of Forgetting', GRAB = 'Icy Grave';
const JIGGLES = 'Mr. Jiggles', HARE = 'Haressassin', COSMIC = 'Cosmic Skeleton', WHEELS = 'Wheels', GLOVE = 'Magnetic Glove', MAGPOT = 'Magnetic Potion', CHEESE = 'Cute Cheese', ANKH = 'Golden Ankh', ACID = 'Acid Vial', JUICE = 'Juice';
const DECAY = 'Decay Magic', PERFORMANCE = 'Performance', SM = 'Summoning Magic', ALCHEMY = 'Alchemy', LEADERSHIP = 'Leadership';
const SCHUETZEN = [JIGGLES, HARE, COSMIC], SCHULEN = [DECAY, 'Destruction Magic', 'Magic Arts', 'Support Magic'];
const MAIN1 = 2, ACTION = 3;

const spieler = (engine, pi) => engine.gs.players[pi];
const hand = (engine, pi) => spieler(engine, pi)?.hand || [];
const deck = (engine, pi) => spieler(engine, pi)?.mainDeck || [];
const anzahl = (l, n) => (l || []).reduce((k, c) => k + (c === n ? 1 : 0), 0);
const db = (engine, n) => engine._getCardDB()[n];
const level = (engine, n) => db(engine, n)?.level || 0;                                                                               // stufe-ok: gedruckte Stufe, nur Planung; die Engine prüft beim Wirken die echte
const lebt = (h) => !!h?.name && h.hp > 0;
const handelt = (h) => lebt(h) && !['frozen', 'stunned', 'webbed', 'bound'].some(s => h.statuses?.[s]);
const idx = (engine, pi, n) => (spieler(engine, pi).heroes || []).findIndex(h => h?.name === n);
const heroVon = (engine, pi, n) => spieler(engine, pi).heroes?.[idx(engine, pi, n)];
const lebende = (engine, pi) => (spieler(engine, pi).heroes || []).map((_, i) => i).filter(i => lebt(spieler(engine, pi).heroes[i]));
const stufe = (engine, pi, hi, n) => (spieler(engine, pi).abilityZones?.[hi] || []).find(z => z?.[0] === n)?.length || 0;
const frei = (engine, pi, hi) => (spieler(engine, pi).supportZones?.[hi] || []).slice(0, 3).filter(z => !(z || []).length).length;
const verbraucht = (engine, key) => engine.gs.hoptUsed?.[key] === engine.gs.turn;
const erstrunde = (engine, pi) => engine.gs.firstTurnProtectedPlayer === engine.opponentOf(pi);
const brett = (engine, pi) => (engine.cardInstances || []).filter(c => c && c.zone === 'support' && !c.faceDown && (c.controller ?? c.owner) === pi && engine.zaehltAlsCreature(c));
const istCreature = (engine, n) => hasCardType(db(engine, n) || {}, 'Creature');
const istDecay = (engine, n) => { const c = db(engine, n); return !!c && hasCardType(c, 'Spell') && [c.spellSchool1, c.spellSchool2].includes(DECAY); };
/** Decay-Spells, die man selbst als Action wirkt (keine Reactions, keine Surprises). */
const istGuss = (engine, n) => istDecay(engine, n) && !/reaction|surprise/i.test(db(engine, n).subtype || '');
const istReaction = (engine, n) => istDecay(engine, n) && /reaction/i.test(db(engine, n).subtype || '');

function gilt(engine, pi) {
  const ps = engine.gs?.players?.[pi];
  if (!ps || !(ps.heroes || []).some(h => h?.name === KLAUS)) return false;
  const l = [...(ps.mainDeck || []), ...(ps.hand || [])];
  return l.filter(n => istDecay(engine, n) && level(engine, n) >= 2).length >= 10 && l.filter(n => istCreature(engine, n) && level(engine, n) <= 2).length >= 8;
}

// ── Klaus wirkt und platziert ────────────────────────────────────────────────

const klausIdx = (engine, pi) => idx(engine, pi, KLAUS);
const klausLebt = (engine, pi) => lebt(heroVon(engine, pi, KLAUS));
const klausDecay = (engine, pi) => stufe(engine, pi, klausIdx(engine, pi), DECAY);
/** Creatures der Hand, die Klaus nach einem Spell dieses Levels platzieren könnte. */
const platzierbare = (engine, pi, lv) => (klausLebt(engine, pi) && frei(engine, pi, klausIdx(engine, pi)) > 0 ? hand(engine, pi).filter(n => istCreature(engine, n) && level(engine, n) < lv) : []);
function wirkbar(engine, pi, hi, n) {
  const ps = spieler(engine, pi), s = loadCardEffect(n);
  if (!istGuss(engine, n) || ps._oncePerGameUsed?.has?.(s?.oncePerGameKey || n)) return false;
  try { return !!engine.heroMeetsLevelReq(pi, hi, db(engine, n)) && !(typeof s?.spellPlayCondition === 'function' && s.spellPlayCondition(engine.gs, pi, engine) === false); } catch { return false; }
}
/** Angelegte Abilities des Gegners, die Divine Gift of Forgetting zurückmischt (alles über den Startabilities). */
function angelegt(engine, oi) {
  const ps = spieler(engine, oi);
  return (ps.heroes || []).reduce((s, h, i) => {
    if (!lebt(h)) return s;
    const c = db(engine, h.name) || {}, start = [c.startingAbility1, c.startingAbility2].filter(Boolean).length;
    return s + Math.max(0, (ps.abilityZones?.[i] || []).reduce((k, z) => k + (z?.length || 0), 0) - start);
  }, 0);
}
/** Wert eines Decay-Spells als Action (0 = nichts zu holen). */
function gussWert(engine, pi, n) {
  if (erstrunde(engine, pi)) return 0;
  const l = Treffer.stand(engine, pi), oi = engine.opponentOf(pi);
  let w;
  switch (n) {
    case ZONE: w = l.length ? 70 + 6 * l.length + (l.every(z => z.art !== 'hero' || z.hp <= 50) ? 200 : 0) : 0; break;
    case FORGET: w = 18 * angelegt(engine, oi) + (angelegt(engine, oi) >= 3 ? 20 : 0); break;
    case GRAB: { const z = eisZiel(engine, pi); w = z ? 50 + 45 * z.g : 0; break; }
    default: w = 45 + 8 * level(engine, n);
  }
  return w > 0 ? w + (platzierbare(engine, pi, level(engine, n)).length ? 45 : 0) : 0;
}
/** Der beste Decay-Spell, den Klaus jetzt wirken kann: { n, w } oder null. */
function klausGuss(engine, pi, H = hand(engine, pi)) {
  const k = klausIdx(engine, pi);
  return [...new Set(H)].filter(n => wirkbar(engine, pi, k, n)).map(n => ({ n, w: gussWert(engine, pi, n) })).filter(x => x.w > 0).sort((a, b) => b.w - a.w)[0] || null;
}
/**
 * Läge nach diesem Spell keine Creature, obwohl eine beschwörbare auf der Hand wartet? Dann ist die Creature die bessere Action (gemessen, 960 Partien: Icy Grave allein −8 Punkte Siegquote,
 * mit Creature +14, eine beschworene Creature 0 bis +7). Forbidden Zone lohnt sich auch allein.
 */
const allein = (engine, pi, n) => n !== ZONE && !platzierbare(engine, pi, level(engine, n)).length && hand(engine, pi).some(x => istCreature(engine, x) && beschwoerbar(engine, pi, x));
/** Icy Grave: der gefährlichste Hero, der noch handeln kann. */
function eisZiel(engine, pi) {
  const ps = spieler(engine, engine.opponentOf(pi));
  return Treffer.stand(engine, pi).filter(z => z.art === 'hero' && handelt(ps.heroes[z.heroIdx]) && !ps.heroes[z.heroIdx].statuses?.immune).sort((a, b) => b.g - a.g || b.hp - a.hp)[0] || null;
}

// ── Abilities ────────────────────────────────────────────────────────────────

const kannAnlegen = (engine, pi, hi, n) => { try { return hi >= 0 && lebt(spieler(engine, pi).heroes[hi]) && !spieler(engine, pi).abilityGivenThisTurn?.[hi] && !!engine.canAttachAbilityToHero(pi, n, hi); } catch { return false; } };
/** Fehlt Klaus noch Decay Magic, die auch nicht schon auf der Hand liegt? Dann ist Performance dafür reserviert. */
const klausFehlt = (engine, pi) => (klausLebt(engine, pi) ? Math.max(0, 3 - klausDecay(engine, pi)) : 0);
/** An welchen Hero gehört diese Ability jetzt? -1 = noch nicht, `null` = keine Meinung. */
function abilityHeld(engine, pi, n) {
  const k = klausIdx(engine, pi), t = idx(engine, pi, THARX), g = idx(engine, pi, INGO), H = hand(engine, pi), fehlt = klausFehlt(engine, pi), L = lebende(engine, pi), geht = (i) => i >= 0 && kannAnlegen(engine, pi, i, n);
  if (n === DECAY) {
    if (fehlt) { if (geht(k)) return k; if (anzahl(H, DECAY) <= fehlt) return -1; }                                                    // die nächste Kopie ist für Klaus' nächsten Zug
    const rest = L.filter(i => i !== k && geht(i) && stufe(engine, pi, i, DECAY) < 3);
    return rest.sort((a, b) => (b === g ? 1 : 0) - (a === g ? 1 : 0) || stufe(engine, pi, b, DECAY) - stufe(engine, pi, a, DECAY))[0] ?? -1;   // Ingo: Cosmic Skeleton wirkt dort dann auch
  }
  if (n === PERFORMANCE) {
    const jetzt = fehlt && (H.includes(DECAY) || spieler(engine, pi).abilityGivenThisTurn?.[k]) && actionFehlt(engine, pi) && H.some(x => istCreature(engine, x) && level(engine, x) === 2) ? ingoPlatz(engine, pi, geht) : -1;
    if (jetzt >= 0) return jetzt;                                                                                                     // Klaus ist für diesen Zug versorgt, und sonst fiele die Action aus
    if (fehlt) return !H.includes(DECAY) && klausDecay(engine, pi) >= 1 && geht(k) && spieler(engine, pi).heroes[k].hp > 100 ? k : anzahl(H, DECAY) + anzahl(H, PERFORMANCE) > fehlt ? ingoPlatz(engine, pi, geht) : -1;
    return ingoPlatz(engine, pi, geht);
  }
  if (n === ALCHEMY) {
    const da = L.find(i => stufe(engine, pi, i, ALCHEMY));
    if (da != null) return stufe(engine, pi, da, ALCHEMY) < 3 && geht(da) ? da : -1;
    return [t, g, ...L.filter(i => i !== k)].find(i => geht(i)) ?? (fehlt && (H.includes(DECAY) || H.includes(PERFORMANCE)) ? -1 : geht(k) ? k : -1);
  }
  if (n === LEADERSHIP) return t >= 0 && lebt(spieler(engine, pi).heroes[t]) ? (geht(t) && stufe(engine, pi, t, n) < 3 && !(H.includes(ALCHEMY) && !L.some(i => stufe(engine, pi, i, ALCHEMY))) ? t : -1) : null;
  if (n === SM) return g >= 0 && geht(g) && stufe(engine, pi, g, SM) < 2 ? g : null;
  return null;
}
const ingoPlatz = (engine, pi, geht) => { const g = idx(engine, pi, INGO); return geht(g) && spieler(engine, pi).heroes[g].hp > 100 && stufe(engine, pi, g, SM) === 1 ? g : -1; };
const nochAnzulegen = (engine, pi) => [...new Set(hand(engine, pi))].some(n => hasCardType(db(engine, n) || {}, 'Ability') && (abilityHeld(engine, pi, n) ?? -1) >= 0);

// ── The Master's Plan ────────────────────────────────────────────────────────

const SUCHE_ZIEHEN = /\bdraw (?:up to )?(?:\d|a|cards|that many)|\badd (?:it|them|that|\w+ of them)[^.]* to your hand|\bfrom your deck\b/i;
/** Lohnt es sich, diese Karte des Gegners zu stoppen? */
function planLohnt(engine, pi, n) {
  const c = db(engine, n);
  if (!c || hasCardType(c, 'Ability')) return false;
  if (['Attack', 'Spell', 'Creature'].some(a => hasCardType(c, a))) return true;
  return SUCHE_ZIEHEN.test(c.effect || '');
}

// ── Golden Ankh ──────────────────────────────────────────────────────────────

const zieht = (engine, pi) => brett(engine, pi).filter(c => c.turnPlayed !== engine.gs.turn).length;
/** Wen weckt Golden Ankh? (-1 = warten) */
function ankhHeld(engine, pi) {
  const k = klausIdx(engine, pi), t = idx(engine, pi, THARX), ps = spieler(engine, pi), tot = (i) => i >= 0 && !lebt(ps.heroes[i]) && engine.canReviveHero(ps.heroes[i]);
  if (engine.gs.currentPhase === MAIN1 && tot(k) && !erstrunde(engine, pi)) {
    const lv = klausDecay(engine, pi), l = hand(engine, pi).filter(n => istGuss(engine, n) && level(engine, n) <= lv && !ps._oncePerGameUsed?.has?.(loadCardEffect(n)?.oncePerGameKey || n));
    if (l.some(n => gussWert(engine, pi, n) >= 60) && !lebende(engine, pi).some(i => l.some(n => wirkbar(engine, pi, i, n)) && handelt(ps.heroes[i]))) return k;
  }
  return tot(t) && zieht(engine, pi) >= 2 && !verbraucht(engine, engine.heroHoptKey(THARX, pi)) ? t : -1;
}

// ── Hand und Suche ───────────────────────────────────────────────────────────

/** Kann irgendein Hero diese Creature jetzt mit seiner Action beschwören? */
const beschwoerbar = (engine, pi, n) => lebende(engine, pi).some(i => beschwoeren(engine, pi, i, n));
/** Wert der `k`-ten Creature der Hand: die erste ist Klaus' Ladung, die zweite nur mit einer Reaction im Rücken so viel wert. */
function creatureWert(engine, pi, n, k) {
  const bereit = klausLebt(engine, pi) && klausDecay(engine, pi) >= 3 && ((spieler(engine, pi).surpriseZones?.[klausIdx(engine, pi)] || []).length > 0 || hand(engine, pi).some(x => istReaction(engine, x)));
  return [90, bereit ? 80 : 56, 40, 24, 12][Math.min(4, k)] + (beschwoerbar(engine, pi, n) ? 7 : 0);
}
/** Welche Creature legt Klaus zuerst? (Alle drei sind grob gleich gut; eine Cosmic Skeleton wirkt nur neben einer Zauberschule.) */
const creatureRang = (n) => (n === JIGGLES ? 3 : n === HARE ? 2 : n === COSMIC ? 1 : 0);
/** Behalte-Wert einer Handkarte. `schon` = weitere Kopien davor, `creatures` = Creatures der Hand, die vorgehen. */
function handWert(engine, pi, n, schon = 0, creatures = schon) {
  const lv = klausDecay(engine, pi), kl = klausLebt(engine, pi), fehlt = klausFehlt(engine, pi), alch = lebende(engine, pi).some(i => stufe(engine, pi, i, ALCHEMY)), S = spieler(engine, pi).surpriseZones?.[klausIdx(engine, pi)] || [], g = idx(engine, pi, INGO);
  if (istCreature(engine, n)) return creatureWert(engine, pi, n, creatures);
  if (istReaction(engine, n)) return (!kl && !lebende(engine, pi).some(i => stufe(engine, pi, i, DECAY) >= 3) ? 6 : lv >= 2 ? 88 : 62) - 46 * schon;
  switch (n) {
    case WEB: return (!kl ? 5 : S.length ? 34 : 78) - 24 * schon;
    case ZONE: return 90 - 16 * schon;
    case FORGET: return spieler(engine, pi)._oncePerGameUsed?.has?.(loadCardEffect(n)?.oncePerGameKey || n) ? 0 : 38 + 7 * Math.min(6, angelegt(engine, engine.opponentOf(pi)));
    case DECAY: return (schon < fehlt ? 90 : 20) - 6 * schon;
    case PERFORMANCE: return (schon + anzahl(hand(engine, pi), DECAY) < fehlt ? 76 : g >= 0 && lebt(spieler(engine, pi).heroes[g]) && stufe(engine, pi, g, SM) < 2 && !schon ? 44 : 16);
    case ALCHEMY: return (alch ? 40 : 84) - 26 * schon;
    case LEADERSHIP: { const t = idx(engine, pi, THARX); return (t >= 0 && lebt(spieler(engine, pi).heroes[t]) && stufe(engine, pi, t, n) < 3 ? 48 : 12) - 30 * schon; }
    case WHEELS: return 56 - 26 * schon - (hand(engine, pi).includes(GLOVE) ? 8 : 0);
    case GLOVE: return 62 - 24 * schon;
    case CHEESE: return 54 - 24 * schon;
    case ANKH: return (ankhHeld(engine, pi) >= 0 ? 70 : lebende(engine, pi).length < (spieler(engine, pi).heroes || []).length ? 34 : 18) - 14 * schon;
    case JUICE: return 38 - 20 * schon;
    default: return istGuss(engine, n) ? 66 - 18 * schon : hasCardType(db(engine, n) || {}, 'Potion') ? 60 : 38 - 8 * schon;
  }
}
/** Handkarten vom entbehrlichsten bis zum wertvollsten: [{ i, n, w }]. */
function sortiert(engine, pi, erlaubt) {
  const H = hand(engine, pi), gesehen = {}, reihe = H.map((n, i) => ({ n, i })).filter(x => istCreature(engine, x.n)).sort((a, b) => creatureRang(b.n) - creatureRang(a.n) || a.i - b.i).map(x => x.i);
  const b = reihe.findIndex(i => beschwoerbar(engine, pi, H[i]));                                                                       // eine, die auch als Action aufs Brett kann, geht vor
  if (b > 0) reihe.unshift(...reihe.splice(b, 1));
  return H.map((n, i) => ({ n, i })).map(x => ({ ...x, w: handWert(engine, pi, x.n, (gesehen[x.n] = (gesehen[x.n] ?? -1) + 1), Math.max(0, reihe.indexOf(x.i))) })).filter(x => !erlaubt || erlaubt.includes(x.i)).sort((a, b) => a.w - b.w || b.i - a.i);
}
/** Fehlt für diesen Zug noch die Karte der Action? */
const actionFehlt = (engine, pi) => engine.gs.currentPhase === MAIN1 && !klausGuss(engine, pi) && !hand(engine, pi).some(n => istCreature(engine, n) && lebende(engine, pi).some(i => { try { return engine.heroMeetsLevelReq(pi, i, db(engine, n)) && frei(engine, pi, i) > 0; } catch { return false; } }));
/** Was mischt Leadership der Stufe `lv` zurück? Fehlt die Karte für die Action, wird tiefer gegraben. */
function tausch(engine, pi, lv, erlaubt) {
  const grenze = (lv >= 3 ? 47 : 42) + (actionFehlt(engine, pi) ? 18 : 0);
  return sortiert(engine, pi, erlaubt).filter(x => x.w < grenze).slice(0, [1, 1, 3, 5][lv] || 1);
}

function suchWert(engine, pi, n) {
  const H = hand(engine, pi), da = anzahl(H, n), lv = klausDecay(engine, pi), kl = klausLebt(engine, pi), main1 = engine.gs.currentPhase === MAIN1, creatures = H.filter(x => istCreature(engine, x)).length;
  if (actionFehlt(engine, pi)) {                                                                                                       // ein Zug ohne Action kostet am meisten (gemessen −13 Punkte), erst danach kommt Alchemy
    if (istGuss(engine, n) && handelt(heroVon(engine, pi, KLAUS)) && wirkbar(engine, pi, klausIdx(engine, pi), n)) { const w = gussWert(engine, pi, n); if (w > 0) return 110 + 0.1 * w; }
    if (istCreature(engine, n) && beschwoerbar(engine, pi, n)) return 106 + creatureRang(n);
  }
  const guss = main1 && istCreature(engine, n) ? klausGuss(engine, pi) : null;
  if (guss && !platzierbare(engine, pi, level(engine, guss.n)).length && level(engine, n) < level(engine, guss.n) && frei(engine, pi, klausIdx(engine, pi)) > 0) return 104 + creatureRang(n);   // die Ladung für Klaus' Spell
  if (n === ALCHEMY) return !da && !lebende(engine, pi).some(i => stufe(engine, pi, i, ALCHEMY)) ? 100 : 12;
  if (n === DECAY || n === PERFORMANCE) return kl && klausFehlt(engine, pi) > anzahl(H, DECAY) + anzahl(H, PERFORMANCE) ? (kannAnlegen(engine, pi, klausIdx(engine, pi), DECAY) ? 92 : 64) - (n === PERFORMANCE ? 6 : 0) : 10;
  if (istGuss(engine, n)) return kl && wirkbar(engine, pi, klausIdx(engine, pi), n) && handelt(heroVon(engine, pi, KLAUS)) ? (main1 && !klausGuss(engine, pi) ? 74 + 0.12 * gussWert(engine, pi, n) : 40) - 20 * da : kl && level(engine, n) <= lv + 1 ? 30 - 15 * da : 8;
  if (istCreature(engine, n)) return creatures ? (creatures < 2 ? 60 : 24) + creatureRang(n) - 4 * da : 82 + creatureRang(n);
  if (istReaction(engine, n)) return kl && lv >= 3 && !da ? 78 : 26 - 10 * da;
  if (n === WEB) return kl && lv >= 3 && !(spieler(engine, pi).surpriseZones?.[klausIdx(engine, pi)] || []).length && !da ? 72 : 12;
  return Math.min(50, handWert(engine, pi, n, da) - 10);
}

/** Kommen in diesem Zug noch Karten ohne Leadership (Tharx, Alchemy)? Dann mischt sie erst danach. */
function ziehtNoch(engine, pi) {
  const t = idx(engine, pi, THARX), ps = spieler(engine, pi);
  if (engine.gs.currentPhase !== MAIN1) return false;                                                                                 // danach wartet niemand mehr
  if (t >= 0 && handelt(ps.heroes[t]) && !ps.heroes[t].statuses?.negated && !verbraucht(engine, engine.heroHoptKey(THARX, pi)) && zieht(engine, pi) > 0) return true;
  return (ps.potionDeck || []).length > 0 && lebende(engine, pi).some(i => { const s = stufe(engine, pi, i, ALCHEMY); return s > 0 && handelt(ps.heroes[i]) && (ps.gold || 0) >= [0, 8, 4, 0][s] && !goldBesser(engine, pi, s) && !verbraucht(engine, `free-ability:${ALCHEMY}:${pi}`); });
}

// ── Vertrag ──────────────────────────────────────────────────────────────────

/** Nähme Alchemy das Gold, das gleich ein besseres Artefakt bezahlt? (Cute Cheese für die Action, sonst Wheels und Magnetic Glove.) */
function goldBesser(engine, pi, st) {
  if (engine.gs.currentPhase !== MAIN1) return false;
  const gold = spieler(engine, pi).gold || 0, rest = gold - ([0, 8, 4, 0][st] || 0), H = hand(engine, pi), braucht = (n) => H.includes(n) && gold >= (db(engine, n)?.cost || 0) && rest < (db(engine, n)?.cost || 0) && !verbraucht(engine, `${n.toLowerCase().replace(/ /g, '-')}:${pi}`);
  return (braucht(CHEESE) && (actionFehlt(engine, pi) || H.filter(x => istCreature(engine, x)).length < 2)) || braucht(WHEELS) || braucht(GLOVE);
}
const beschwoeren = (engine, pi, i, n) => { try { return handelt(spieler(engine, pi).heroes[i]) && frei(engine, pi, i) > 0 && !!engine.heroMeetsLevelReq(pi, i, db(engine, n)); } catch { return false; } };
const cosmicWirkt = (engine, pi, i) => SCHULEN.some(s => stufe(engine, pi, i, s) > 0);

function veto(engine, pi, a) {
  const n = a?.cardName, k = klausIdx(engine, pi), ps = spieler(engine, pi);
  if (!ps || !n || k < 0) return false;
  switch (a.art) {
    case 'karte': {
      if (istGuss(engine, n)) return a.heroIdx !== k && handelt(ps.heroes[k]) && wirkbar(engine, pi, k, n);                            // sonst legt niemand eine Creature
      if (istCreature(engine, n)) {
        const andere = lebende(engine, pi).filter(i => i !== a.heroIdx && beschwoeren(engine, pi, i, n));
        if (n === COSMIC && !cosmicWirkt(engine, pi, a.heroIdx) && andere.some(i => cosmicWirkt(engine, pi, i))) return true;
        return a.heroIdx === k && frei(engine, pi, k) <= 1 && andere.length > 0;                                                       // Klaus' letzte Zone gehört dem Platzieren
      }
      return false;
    }
    case 'faehigkeitAnlegen': { const h = abilityHeld(engine, pi, n); return h !== null && a.heroIdx !== h; }
    case 'faehigkeit': return n === ALCHEMY ? goldBesser(engine, pi, stufe(engine, pi, a.heroIdx, n)) : n === LEADERSHIP && (nochAnzulegen(engine, pi) || ziehtNoch(engine, pi) || !tausch(engine, pi, stufe(engine, pi, a.heroIdx, n) || 1).length);
    case 'ueberraschung': return n === WEB && a.heroIdx !== k && lebt(ps.heroes[k]);
    case 'artefakt': return (n === ANKH && ankhHeld(engine, pi) < 0) || ([WHEELS, GLOVE, CHEESE].includes(n) && nochAnzulegen(engine, pi));                                 // erst anlegen: danach steht fest, was Klaus wirken kann
    default: return false;
  }
}

function vorrang(engine, pi, a) {
  const n = a?.cardName, k = klausIdx(engine, pi), ps = spieler(engine, pi);
  if (k < 0) return 0;
  switch (a?.art) {
    case 'karte': {
      if (engine.gs.currentPhase !== ACTION) return 0;
      if (istGuss(engine, n)) { const w = wirkbar(engine, pi, a.heroIdx, n) ? gussWert(engine, pi, n) : 0; return w > 0 ? (allein(engine, pi, n) ? 0.5 : a.heroIdx === k ? 4 : 2) + w / 100 : 0; }
      if (SCHUETZEN.includes(n)) return 1 + 0.1 * creatureRang(n) - (n === COSMIC && !cosmicWirkt(engine, pi, a.heroIdx) ? 0.6 : 0);
      return 0;
    }
    case 'faehigkeitAnlegen': return a.heroIdx === abilityHeld(engine, pi, n) ? 1 : 0;
    case 'faehigkeit': return n === LEADERSHIP ? 3 : n === ALCHEMY ? 5 : 0;
    case 'heldEffekt': return n === THARX && zieht(engine, pi) > 0 ? 6 : 0;
    case 'kreaturEffekt': return SCHUETZEN.includes(n) ? 4 : 0;
    case 'ueberraschung': return n === WEB && a.heroIdx === k && lebt(ps.heroes[k]) ? 3 : 0;
    case 'artefakt': {
      if (n === ANKH) return ankhHeld(engine, pi) >= 0 ? 9 : 0;
      if (n === CHEESE) return 7;
      if (n === WHEELS) return hand(engine, pi).length <= 6 ? 6 : 0;
      return n === GLOVE ? 5 : 0;
    }
    default: return 0;
  }
}

const NEIN = { cancelled: true, confirmed: false }, JA = { confirmed: true };
function antwort(engine, pi, pd) {
  const typ = pd?.type, titel = pd?.title || '', H = hand(engine, pi), k = klausIdx(engine, pi);
  if (k < 0) return undefined;
  if (typ === 'confirm') {
    if (titel === PLAN) return planLohnt(engine, pi, engine.chain?.length ? engine.chain[engine.chain.length - 1].cardName : pd.showCard) ? JA : NEIN;
    if (titel === WEB) return pd._nutzlos ? NEIN : JA;
    return undefined;
  }
  if (typ === 'optionPicker') {
    if (titel === WHEELS) return (pd.options || []).some(o => o.id === 'draw4') ? { optionId: 'draw4' } : undefined;
    if (titel === PLAN || istReaction(engine, titel)) { const o = (pd.options || []).find(x => x.label === KLAUS); return o ? { optionId: o.id } : undefined; }
    return undefined;
  }
  if (typ === 'handPick' && titel.startsWith('Leadership Lv')) {
    const l = tausch(engine, pi, Number(titel.slice(-1)) || 1, pd.eligibleIndices).slice(0, pd.maxSelect || 1);
    return l.length ? { selectedCards: l.map(x => ({ cardName: x.n, handIndex: x.i })) } : { cancelled: true };
  }
  if (typ === 'forceDiscard' && /^Wheels/.test(titel)) { const x = sortiert(engine, pi, pd.eligibleIndices)[0]; return x ? { cardName: x.n, handIndex: x.i } : undefined; }
  const namen = [...new Set((pd?.cards || []).map(c => c?.name).filter(Boolean))];
  const nimm = (name) => { const c = pd.cards.find(x => x.name === name); return c ? { cardName: c.name, ...(c.source ? { source: c.source } : {}) } : undefined; };
  if (typ === 'cardGallery' && namen.length) {
    if (titel === KLAUS) return nimm(namen.slice().sort((a, b) => creatureRang(b) - creatureRang(a) || level(engine, b) - level(engine, a))[0]);
    if (titel === GLOVE || titel === MAGPOT || titel === CHEESE) return nimm(namen.slice().sort((a, b) => suchWert(engine, pi, b) - suchWert(engine, pi, a))[0]);
  }
  return undefined;
}

function ziel(engine, pi, { validTargets, config } = {}) {
  const titel = config?.title || config?.source || '', l = (validTargets || []).filter(x => x && !x.ineligible && !x.wirkungslos);
  const stand = () => Treffer.stand(engine, pi).filter(z => l.some(t => Treffer.passt(t, z)));
  const id = (z) => { const t = z && l.find(x => Treffer.passt(x, z)); return t ? [t.id] : undefined; };
  if (titel === HARE || titel === COSMIC || titel === ACID) { const z = stand(), b = Treffer.einzel(z, 150); return b ? id(z[b.i]) : undefined; }
  if (titel === JIGGLES) {
    const z = stand();
    let best = null;
    for (let i = 0; i < z.length; i++) for (let j = i; j < z.length; j++) { const w = Treffer.schlage(z, i === j ? [[i, 100]] : [[i, 100], [j, 100]]).w; if (!best || w > best.w) best = { w, l: i === j ? [i] : [i, j] }; }
    return best ? best.l.flatMap(i => id(z[i]) || []) : undefined;
  }
  if (titel === GRAB) return id(stand().find(z => { const e = eisZiel(engine, pi); return e && z.art === 'hero' && z.heroIdx === e.heroIdx; }));
  if (titel === ANKH) { const h = ankhHeld(engine, pi), t = l.find(x => x.type === 'hero' && x.owner === pi && x.heroIdx === h); return t ? [t.id] : undefined; }
  return undefined;
}

/** Performance: bei Klaus auf Decay Magic, bei Ingo auf Summoning Magic. */
function jokerPlatz(engine, pi, { cardName, heroIdx, kandidaten } = {}) {
  if (cardName !== PERFORMANCE) return undefined;
  const n = heroIdx === klausIdx(engine, pi) ? DECAY : heroIdx === idx(engine, pi, INGO) ? SM : null;
  return n ? (kandidaten || []).find(c => { const z = (spieler(engine, pi).abilityZones?.[heroIdx] || [])[c.zoneSlot]; return z?.[0] === n && z.length < 3; }) : undefined;
}

const abwurfWert = (engine, pi, n) => (klausIdx(engine, pi) < 0 ? 0 : Math.round(handWert(engine, pi, n, anzahl(hand(engine, pi), n) - 1, hand(engine, pi).filter(x => istCreature(engine, x)).length - 1) - 48));

module.exports = {
  name: 'klaus',
  gilt, veto, vorrang, antwort, ziel, abwurfWert, jokerPlatz,
  beansprucht: (engine, pi, pd) => antwort(engine, pi, pd) !== undefined,
  // Bausteine (Tests)
  klausGuss, gussWert, abilityHeld, planLohnt, ankhHeld, handWert, suchWert, tausch, eisZiel,
};
