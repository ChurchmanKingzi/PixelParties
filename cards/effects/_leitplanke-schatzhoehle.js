// ═══════════════════════════════════════════
//  CPU-LEITPLANKE: Bestien nach Lage einsetzen (Structure Deck „Guardians of the Treasure Cave"; gilt für jedes Deck mit Mao und Guardian Beasts)
//
//  Ergänzt `_leitplanke-guardian-beasts.js` (erst beschwören, dann füllen, dann zahlen; Parität). Mit dem Spielgestalter abgestimmt, 29.12.2026:
//   · Deepsea Idol ist matchup-abhängig: wertvoll gegen Decks mit Flächenschaden an Creatures, sonst wertlos. Die CPU darf dafür ins gegnerische Deck sehen (`_flaechen-gefahr.js`):
//     mit Gefahr hält sie 4 Gold für Idol zurück, ohne Gefahr mischt sie es weg.
//   · Rain of Arrows gegen eine weitere Bestie wird abgewogen; gegen viele gegnerische Creatures ist auch ein früher Rain wertvoll, selbst wenn die einzelnen Creatures wenig wert sind.
//   · Maos Ziel und die Suche nach Bestien nach Lage: Tu früh (Aufbau), Long fast immer vor She, Ji gegen schnelle Decks, Gou zum Entschleunigen, Hou für Schaden, Ma für größere Züge.
//   · Zhu ist ein „nice to have": nicht darauf hinspielen, aber zünden, wenn er bezahlbar ist.
// ═══════════════════════════════════════════

'use strict';

const { isGuardianBeastCreature } = require('./_guardian-beasts-shared');
const { hasCardType } = require('./_hooks');
const { flaechenGefahr } = require('./_flaechen-gefahr');
const Basis = require('./_leitplanke-guardian-beasts');

const MAO = 'Mao, the Vengeful Guardian';
const B = (n) => `Guardian Beast ${n}`;
const [GOU, HOU, HU, JI, LONG, MA, SHE, TU, YANG, ZHU] = ['Gou', 'Hou', 'Hu', 'Ji', 'Long', 'Ma', 'She', 'Tu', 'Yang', 'Zhu'].map(B);
const RAIN = 'Rain of Arrows', IDOL = 'Deepsea Idol', CHEESE = 'Cute Cheese', GLOVE = 'Magnetic Glove', MAGNET = 'Magnetic Potion', KREIS = 'The First Circle of Hell', GIFT = 'Divine Gift of the Guardian';
const ALCHEMY = 'Alchemy', LEADERSHIP = 'Leadership', DM = 'Destruction Magic';
const IDOL_KOSTEN = 4, MAIN1 = 2;

const spieler = (engine, pi) => engine.gs.players[pi];
const hand = (engine, pi) => spieler(engine, pi).hand || [];
const anzahl = (l, n) => (l || []).reduce((k, c) => k + (c === n ? 1 : 0), 0);
const lebt = (h) => !!h?.name && h.hp > 0;
const handelt = (h) => lebt(h) && !h.statuses?.frozen && !h.statuses?.stunned && !h.statuses?.negated && !h.statuses?.bound;
const stufe = (engine, pi, hi, name) => (spieler(engine, pi).abilityZones?.[hi] || []).find(z => z?.[0] === name)?.length || 0;
const stapel = (engine, pi) => ({ D: (spieler(engine, pi).discardPile || []).length, E: (spieler(engine, pi).deletedPile || []).length, Do: (spieler(engine, engine.opponentOf(pi)).discardPile || []).length, Eo: (spieler(engine, engine.opponentOf(pi)).deletedPile || []).length });

function creatures(engine, pi, eigen) {
  return engine.cardInstances.filter(c => c.zone === 'support' && !c.faceDown && ((c.controller ?? c.owner) === pi) === eigen && engine.zaehltAlsCreature(c));
}
const restHp = (engine, c) => c.counters?.currentHp ?? engine.getEffectiveCardData(c)?.hp ?? 50;
const gegnerHelden = (engine, pi) => engine.gs.players.flatMap((ps, s) => (ps.heroes || []).filter(h => lebt(h) && engine.heroSideOf(s, h) !== pi));

function gilt(engine, pi) {
  const ps = engine.gs?.players?.[pi];
  return !!ps && (ps.heroes || []).some(h => (h?.baseName || h?.name) === MAO) && Basis.gilt(engine, pi)
    && [...(ps.mainDeck || []), ...(ps.hand || []), ...(ps.discardPile || []), ...(ps.deletedPile || [])].filter(isGuardianBeastCreature).length >= 8;
}

/** Wie schnell schlägt der Gegner zu? Verlorene eigene Helden-HP je eigenem Zug (0 … 1). */
function druck(engine, pi) {
  const weg = (spieler(engine, pi).heroes || []).reduce((k, h) => k + (h?.name ? Math.max(0, (h.maxHp || 400) - Math.max(0, h.hp)) : 0), 0);
  return Math.min(1, weg / (160 * Math.max(1, Math.ceil((engine.gs.turn || 1) / 2))));
}

// ── Breiter Aufbau ───────────────────────────────────────────────────────────

/** „If this is the first Creature you summon …, additional Action" (Aggressive Town Guard, Harpyformer): gratis nur VOR allen anderen; die erste Bestie ist danach trotzdem gratis (sie zählt nur Bestien). */
const istOeffner = (engine, n) => !isGuardianBeastCreature(n) && /first Creature you summon/i.test(engine._getCardDB()[n]?.effect || '');
const ersteCreature = (engine, pi) => !(spieler(engine, pi)._creaturesSummonedThisTurn || 0);
/** Liegt ein Öffner auf der Hand, der jetzt noch gratis kommt? Dann wartet die Gratis-Bestie. */
function oeffnerZuerst(engine, pi) {
  if (!ersteCreature(engine, pi)) return false;
  const ps = spieler(engine, pi);
  return [...new Set(hand(engine, pi))].filter(n => istOeffner(engine, n)).some(n => (ps.heroes || []).some((h, i) => {
    try { return handelt(h) && engine.isCreatureSummonable(n, pi, i) && !!engine.hatBeschwoerZone(pi, n, { heroIdx: i }); } catch { return false; }
  }));
}

// ── Deepsea Idol ─────────────────────────────────────────────────────────────

const idolNuetzt = (engine, pi) => { const g = flaechenGefahr(engine, pi); return g.kopien >= 2 || g.dichte >= 0.03; };
/** Sollen 4 Gold für Deepsea Idol liegen bleiben? Je mehr Bestien zu verlieren und je dichter die Flächenkarten beim Gegner, desto eher; `ab`: ab wie vielen eigenen Creatures. */
const idolSparen = (engine, pi, ab) => { const n = creatures(engine, pi, true).length; return hand(engine, pi).includes(IDOL) && n >= ab && flaechenGefahr(engine, pi).dichte * n >= 0.13; };
/** Fehlt für die Aktion dieses Zuges noch die zweite Bestie (Ablage leer, Aktion offen)? Dann graben, ohne etwas abzulegen. */
function bestieFehlt(engine, pi) {
  const ps = spieler(engine, pi);
  return ablageOffen(engine, pi) && !hand(engine, pi).some(isGuardianBeastCreature) && (ps.heroes || []).some((h, i) => handelt(h) && (ps.supportZones?.[i] || []).slice(0, 3).some(z => !(z || []).length));
}
/** Main Phase 1, Aktion offen, eigene Ablage leer: jede abgelegte Karte (Cute Cheese, Magnetic Glove) kostet die Beschwörung der Action Phase. */
const ablageOffen = (engine, pi) => engine.gs.currentPhase === MAIN1 && engine.gs.activePlayer === pi && !(spieler(engine, pi).heroesActedThisTurn || []).length && !(spieler(engine, pi).discardPile || []).length;

// ── Rain of Arrows gegen eine Bestie ─────────────────────────────────────────

/** Was richtet Rain of Arrows jetzt an? Tote Creatures zählen auch, wenn sie einzeln wenig wert sind (das Brett bleibt klein). */
function rainWert(engine, pi, dazu = 0) {
  if (engine.gs.firstTurnProtectedPlayer === engine.opponentOf(pi) || engine.gs.hoptUsed?.[`rain-of-arrows:${pi}`] === engine.gs.turn) return 0;
  const d = 30 * (creatures(engine, pi, true).length + dazu);
  if (!d) return 0;
  let w = 0;
  const H = gegnerHelden(engine, pi).filter(h => !h.statuses?.shielded && !h.statuses?.immune);
  for (const h of H) w += h.hp <= d ? 220 + h.hp * 0.2 : d * 0.16;
  if (H.length && H.every(h => h.hp <= d) && H.length === gegnerHelden(engine, pi).length) return 5000;
  for (const c of creatures(engine, pi, false)) {
    let v = 40; try { v = engine.kreaturWert(c); } catch { /* Mittelwert */ }
    w += restHp(engine, c) <= d ? Math.max(32, v * 0.8) : 4;
  }
  return w;
}
/** Wert einer weiteren Bestie als Aktion: jede stärkt Alice und den nächsten Rain; am Anfang mehr als später. */
const bestienAktion = (engine, pi) => { const n = creatures(engine, pi, true).length; return n < 4 ? 80 : n < 6 ? 50 : 36; };
const rainWirker = (engine, pi) => (spieler(engine, pi).heroes || []).some((h, i) => handelt(h) && stufe(engine, pi, i, DM) >= 1);

/**
 * Rain of Arrows legt EINE Karte in die eigene Ablage: rettet (+) oder kippt (−) er damit die Parität zum nächsten Zugbeginn? 0, wenn noch eine Zahlung oder Ma folgt (die richten sie).
 * Eine volle Ablage kostet im nächsten Zug bis zu zwei Beschwörungen — nur mit Bestien auf der Hand zählt das voll.
 */
function rainParitaet(engine, pi) {
  if (nochZahler(engine, pi)) return 0;
  const { D, E } = stapel(engine, pi), kreis = Basis.kreisAktiv(engine, pi), vor = Basis.endeOk(D, E, kreis), nach = Basis.endeOk(D + 1, E, kreis);
  if (vor === nach) return 0;
  return (nach ? 1 : -1) * (hand(engine, pi).some(isGuardianBeastCreature) ? 46 : 26);
}
/** Kann in diesem Zug noch eine Bestie zahlen oder Ma füllen? */
const nochZahler = (engine, pi) => creatures(engine, pi, true).some(c => isGuardianBeastCreature(c.name) && ![YANG, ZHU].includes(c.name) && !engine.beschwoerungsSchlaf(c) && engine.creatureEffectStillAvailable(c));

// ── Welche Bestie passt zur Lage? ────────────────────────────────────────────

/**
 * Gewichte nach 480 gemessenen Partien (Siegquote, wenn die Bestie in den ersten beiden Zügen lag): Ma 46 %, Tu 44 %, Long 44 %, Ji 40 %, Zhu 38 %, Yang 37 %, She 35 %, Hou 32 %, Gou 31 %, Hu 31 % —
 * der Nachschub (Tu, von Ma bezahlt) und Longs dauerhafter Brand tragen den Aufbau; Hu hat am Anfang nichts zu bezahlen.
 */
function bestieWert(engine, pi, n) {
  const { D, Do, Eo } = stapel(engine, pi), F = D + Do, da = creatures(engine, pi, true), dr = druck(engine, pi), H = hand(engine, pi);
  const feind = gegnerHelden(engine, pi).length + creatures(engine, pi, false).length;
  const doppelt = da.filter(c => c.name === n).length;
  let w;
  switch (n) {
    case TU: w = (H.length <= 4 ? 62 : 46) + (F >= 5 ? 8 : 0); break;
    case HU: w = 28 + (F >= 4 ? 16 : 0) + (H.some(c => c !== HU && (isGuardianBeastCreature(c) || c === RAIN)) ? 8 : 0); break;
    case MA: w = 50 + (F < 6 ? 8 : 0) + (da.some(c => c.name === TU) || H.includes(TU) ? 6 : 0) - (doppelt ? 20 : 0); break;
    case HOU: w = 38 + Math.min(18, 5 * creatures(engine, pi, false).filter(c => restHp(engine, c) <= 50).length) + Math.min(10, F); break;
    case LONG: w = 55 - 18 * doppelt + (feind >= 3 ? 4 : -6); break;
    case SHE: w = 38 - 8 * doppelt; break;
    case JI: w = 42 + 24 * dr; break;
    case GOU: w = 28 + 18 * dr + Math.min(15, 3 * da.length); break;
    case YANG: w = Eo >= 3 ? 42 : 24; break;
    case ZHU: w = 30 + (zhuNah(engine, pi, true) ? 30 : 0) - 14 * doppelt; break;
    default: w = 30;
  }
  return w - 4 * doppelt;
}

/** Was soll eine Suche auf die Hand holen? */
function sucheWahl(engine, pi, namen) {
  const H = hand(engine, pi), da = creatures(engine, pi, true).length;
  const w = (n) => {
    if (istOeffner(engine, n)) return H.some(c => istOeffner(engine, c)) ? 16 : da < 6 ? 60 : 34;
    if (isGuardianBeastCreature(n)) return bestieWert(engine, pi, n) - 22 * anzahl(H, n) - (H.filter(isGuardianBeastCreature).length >= 3 ? 18 : 0);
    if (n === RAIN) return H.includes(RAIN) || !rainWirker(engine, pi) ? 5 : Math.min(120, rainWert(engine, pi) * 0.7);
    if (n === IDOL) return !H.includes(IDOL) && da >= 3 && idolNuetzt(engine, pi) ? 58 : 2;
    if (n === GIFT) return da >= 4 && idolNuetzt(engine, pi) ? 48 : 12;
    return 15;
  };
  return namen.map(n => ({ n, w: w(n) })).sort((a, b) => b.w - a.w)[0]?.n || null;
}

// ── Mao ──────────────────────────────────────────────────────────────────────

/** Wert, den Effekt der Bestie `inst` JETZT noch einmal zu nutzen (nach 5 gelöschten Karten). */
function maoWert(engine, pi, inst) {
  const { D, Do, Eo } = stapel(engine, pi), F = Math.max(0, D + Do - 5), H = hand(engine, pi);
  const helden = gegnerHelden(engine, pi), feinde = creatures(engine, pi, false), eigene = creatures(engine, pi, true);
  switch (inst.name) {
    case HOU: { const n = Math.min(F, helden.length + feinde.length); return Math.min(n, helden.length) * 11 + feinde.filter(c => restHp(engine, c) <= 50).slice(0, F).length * 34 + (helden.some(h => h.hp <= 50) && F ? 200 : 0); }
    case HU: return F < 5 ? 0 : D <= 5 && H.some(isGuardianBeastCreature) ? 72 : H.includes(RAIN) && rainWirker(engine, pi) ? Math.min(110, rainWert(engine, pi)) : 0;
    case TU: return 27 * Math.min(3, Math.floor(F / 3)) * (H.length >= 7 ? 0.5 : 1);
    case GOU: return Math.min(F, eigene.length + 2) * (6 + 8 * druck(engine, pi) + (idolNuetzt(engine, pi) ? 3 : 0));
    case MA: return zhuNah(engine, pi, true) ? 60 : 14;                                                                          // für größere Züge (Treibstoff)
    case JI: return F < 3 ? 0 : 44 + 26 * druck(engine, pi);
    case LONG: return 19 * Math.min(3, F, helden.filter(h => !h.statuses?.burned).length + feinde.filter(c => !c.counters?.burned).length);
    case SHE: return 13 * Math.min(3, F, helden.length + feinde.length);
    case YANG: return Eo >= 3 ? 50 : 4;
    default: return 0;
  }
}

// ── Zhu ──────────────────────────────────────────────────────────────────────

/** Liegt ein wacher, unverbrauchter Zhu, und sind je 8 Karten in beiden Ablagen da (`fast`: mit einem noch bereiten Ma)? */
function zhuNah(engine, pi, fast = false) {
  const inst = creatures(engine, pi, true).find(c => c.name === ZHU && !engine.beschwoerungsSchlaf(c));
  if (!inst || engine.oncePerGameEffectUsed(pi, require('./guardian-beast-zhu'), ZHU)) return false;
  const { D, Do } = stapel(engine, pi), ma = creatures(engine, pi, true).some(c => c.name === MA && !engine.beschwoerungsSchlaf(c) && engine.creatureEffectStillAvailable(c)) ? 3 : 0;
  const plus = fast ? ma + 3 : ma;
  if (D + plus < 8 || Do + plus < 8) return false;
  return new Set([...(spieler(engine, pi).discardPile || []), ...(spieler(engine, engine.opponentOf(pi)).discardPile || [])].filter(isGuardianBeastCreature)).size >= (plus ? 2 : 3);
}

// ── Hand ─────────────────────────────────────────────────────────────────────

function behalten(engine, pi, n) {
  const H = hand(engine, pi), da = anzahl(H, n), N = creatures(engine, pi, true).length;
  if (isGuardianBeastCreature(n)) return bestieWert(engine, pi, n) + 6 - 12 * (da - 1);
  if (istOeffner(engine, n)) return 60 - 24 * (H.filter(c => istOeffner(engine, c)).length - 1);                               // je Zug nur einer gratis
  switch (n) {
    case RAIN: return !rainWirker(engine, pi) ? 14 : (da > 1 ? 28 : 40 + 8 * Math.min(5, N));
    case IDOL: return !idolNuetzt(engine, pi) ? 1 : da > 1 ? 24 : 44 + 5 * Math.min(4, N);
    case GIFT: return spieler(engine, pi)._oncePerGameUsed?.has('divineGift') ? 1 : idolNuetzt(engine, pi) ? 78 : 38;
    case CHEESE: return da > 1 ? 34 : 52;
    case GLOVE: return (spieler(engine, pi).gold || 0) >= 6 ? 46 : 27;
    case ALCHEMY: case LEADERSHIP: return Math.max(...[0, 1, 2].map(i => (lebt(spieler(engine, pi).heroes?.[i]) && stufe(engine, pi, i, n) < 3 ? 40 : 10))) - 14 * (da - 1);
    case KREIS: return engine.cardInstances.some(c => c.zone === 'area' && c.name === KREIS) ? 5 : 30;
    default: return 45;
  }
}
const SCHWELLE = 38;   // so viel ist eine unbekannte Karte des Decks etwa wert

// ── Zugende ──────────────────────────────────────────────────────────────────

/** Stimmt die Parität am Zugende (mit den Abwürfen am Handlimit) erst, wenn noch EINE Karte in die Ablage geht? */
function eineKarteFehlt(engine, pi) {
  const { D, E } = stapel(engine, pi), kreis = Basis.kreisAktiv(engine, pi), ueber = Math.max(0, hand(engine, pi).length - 7);
  return !Basis.endeOk(D + ueber, E, kreis) && Basis.endeOk(D + ueber + 1, E, kreis);
}

// ── Vertrag ──────────────────────────────────────────────────────────────────

function veto(engine, pi, a) {
  const n = a?.cardName, ps = spieler(engine, pi);
  if (!ps || !n) return false;
  const gold = ps.gold || 0;
  switch (a.art) {
    case 'faehigkeit': {
      if (n !== ALCHEMY) return false;
      const k = [0, 8, 4, 0][stufe(engine, pi, a.heroIdx, ALCHEMY)] ?? 0;
      return k > 0 && gold - k < IDOL_KOSTEN && idolSparen(engine, pi, 2);
    }
    case 'artefakt': {
      if (n !== CHEESE && n !== GLOVE) return false;
      if (ablageOffen(engine, pi)) return true;                                                                                 // erst die Bestie der Action Phase, in Main Phase 2 suchen
      const k = engine._getCardDB()[n]?.cost || 0;
      return gold - k < IDOL_KOSTEN && idolSparen(engine, pi, 3);
    }
    case 'kreaturEffekt': return isGuardianBeastCreature(n) && ![MA, YANG, ZHU].includes(n) && zhuNah(engine, pi);                // Zhu zuerst: die anderen zehrten seine Kosten auf
    case 'heldEffekt': return n === MAO && zhuNah(engine, pi);
    case 'karte':
      if (a.zusatz && isGuardianBeastCreature(n)) return oeffnerZuerst(engine, pi);
      return n === RAIN && a.zusatz === false && rainWert(engine, pi) + rainParitaet(engine, pi) <= 0;               // kippte nur die Parität
    default: return false;
  }
}

function vorrang(engine, pi, a) {
  const n = a?.cardName;
  switch (a?.art) {
    case 'karte': {
      if (a.zusatz !== false && a.zusatz !== undefined) return istOeffner(engine, n) && ersteCreature(engine, pi) ? 20 : 0;
      if (istOeffner(engine, n)) return 1.2;                                                                                    // geht auch mit voller Ablage; Bestien zuerst
      if (n === RAIN) { const w = rainWert(engine, pi); return w >= 5000 ? 1000 : w && w + rainParitaet(engine, pi) > bestienAktion(engine, pi) ? 5 : 0; }
      return isGuardianBeastCreature(n) && !(spieler(engine, pi).discardPile || []).length ? 1 + bestieWert(engine, pi, n) / 100 : 0;
    }
    case 'kreaturEffekt': return n === ZHU ? 5 : 0;
    case 'artefaktZugschluss': {
      const cd = engine._getCardDB()[n];
      return cd && hasCardType(cd, 'Artifact') && !/equip|permanent|reaction/i.test(String(cd.subtype || '')) && eineKarteFehlt(engine, pi) && !veto(engine, pi, { art: 'artefakt', cardName: n }) ? 1 : 0;
    }
    default: return 0;
  }
}

function antwort(engine, pi, pd) {
  const t = pd?.type, titel = pd?.title || '', karten = pd?.cards || [];
  if (t === 'cardGallery' && (titel === CHEESE || titel === GLOVE || titel === MAGNET)) {
    const c = karten.find(x => x.name === sucheWahl(engine, pi, [...new Set(karten.map(k => k.name))]));
    return c ? { cardName: c.name, ...(c.source ? { source: c.source } : {}) } : undefined;
  }
  if (t === 'heroAction' && titel === HU) {
    const da = pd.eligibleCards || [], best = da.filter(isGuardianBeastCreature).sort((x, y) => bestieWert(engine, pi, y) - bestieWert(engine, pi, x))[0], w = da.includes(RAIN) ? rainWert(engine, pi) : 0;
    const rest = engine.gs.currentPhase === MAIN1 && !(spieler(engine, pi).heroesActedThisTurn || []).length;                      // dann folgt Rain mit der Aktion der Action Phase
    const n = best && (w < 5000) && (rest || w <= bestienAktion(engine, pi)) ? best : w > 0 ? RAIN : null;
    if (!n || (pd._bereitsVersucht || []).includes(n)) return undefined;
    return engine._cpuWaehleSofortaktion({ ...pd, eligibleCards: [n] }, pi);
  }
  if (t === 'optionPicker' && titel === MA && engine.gs.currentPhase === MAIN1 && hand(engine, pi).includes(RAIN) && rainWirker(engine, pi) && !(spieler(engine, pi).heroesActedThisTurn || []).length) {
    // Mit Karten in der Ablage folgt in der Action Phase Rain of Arrows (+1): Mas Menge so wählen, dass es danach aufgeht. Folgt noch eine Zahlung, richtet die es (Basis-Leitplanke).
    if (creatures(engine, pi, true).some(c => ![MA, YANG, ZHU].includes(c.name) && isGuardianBeastCreature(c.name) && !engine.beschwoerungsSchlaf(c) && engine.gs.hoptUsed?.[`creature-effect:${c.id}`] !== engine.gs.turn)) return undefined;
    const { D, E } = stapel(engine, pi), kreis = Basis.kreisAktiv(engine, pi), deck = (spieler(engine, pi).mainDeck || []).length;
    const mengen = (pd.options || []).map(o => +(/^n-(\d+)$/.exec(String(o.id))?.[1] || 0)).filter(k => k > 0 && (k <= 2 || deck >= 20)).sort((a, b) => b - a);
    const k = mengen.find(m => Basis.endeOk(D + m + 1, E, kreis));
    return k ? { optionId: `n-${k}` } : undefined;
  }
  if (t === 'handPick' && titel.startsWith('Leadership')) {
    const H = hand(engine, pi), l = (pd.eligibleIndices || H.map((_, i) => i)).map(i => ({ i, w: behalten(engine, pi, H[i]) })).sort((a, b) => a.w - b.w);
    const max = pd.maxSelect || 1, graben = bestieFehlt(engine, pi), weg = l.filter(x => x.w < (graben ? 75 : SCHWELLE)).slice(0, max);   // ohne Bestie für die Aktion: so tief wie möglich
    if (!weg.length && stufe3(titel) && l.length) weg.push(l[0]);                                                                  // Lv3 zieht eine Karte mehr
    return weg.length ? { selectedCards: weg.map(x => ({ cardName: H[x.i], handIndex: x.i })) } : { cancelled: true };
  }
  if (t === 'forceDiscard') {
    const H = hand(engine, pi), x = (pd.eligibleIndices || H.map((_, i) => i)).map(i => ({ i, n: H[i] })).filter(y => y.n != null).sort((p, q) => behalten(engine, pi, p.n) - behalten(engine, pi, q.n))[0];
    return x ? { cardName: x.n, handIndex: x.i } : undefined;
  }
  return undefined;
}
const stufe3 = (titel) => /Lv3$/.test(titel);

function ziel(engine, pi, { validTargets, config } = {}) {
  if (config?.title !== MAO) return undefined;
  const l = (validTargets || []).filter(t => !t.ineligible).map(t => {
    const inst = t.cardInstance || engine.cardInstances.find(c => c.zone === 'support' && c.owner === t.owner && c.heroIdx === t.heroIdx && c.zoneSlot === t.slotIdx);
    return { t, w: inst ? maoWert(engine, pi, inst) : -1 };
  }).filter(x => x.w >= 0).sort((a, b) => b.w - a.w);
  return l.length ? [l[0].t.id] : undefined;
}

module.exports = {
  name: 'schatzhoehle',
  gilt, veto, vorrang, antwort, ziel,
  beansprucht: (engine, pi, pd) => antwort(engine, pi, pd) !== undefined,
  // Bausteine (Tests)
  druck, istOeffner, oeffnerZuerst, bestieFehlt, ablageOffen, idolNuetzt, idolSparen, rainWert, rainParitaet, bestienAktion, bestieWert, sucheWahl, maoWert, zhuNah, behalten, eineKarteFehlt,
};
