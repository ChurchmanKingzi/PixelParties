// ═══════════════════════════════════════════
//  CPU-LEITPLANKE: Demon's Gate (Structure Deck „Gates to Hell": Nicolas, Mizune, Semi; gilt für jedes Deck mit mindestens drei Toren und vier Spells, die es wirken kann)
//
//  Mit dem Spielgestalter abgestimmt, 31.12.2026:
//   · Mizune kommt so schnell wie möglich auf Summoning Magic 3, danach ein zweiter Hero. Performance verstärkt zuerst Summoning Magic.
//   · Ska Harpyformer kommt zu dem Hero mit der wenigsten Summoning Magic, nie zum Haupt-Beschwörer.
//   · Mizune wirft offene Pure Advantage Camel ab (drei Karten). Defending the Gate bleibt liegen, außer in der Not oder wenn der Gegner die Tore ohnehin in Ruhe lässt.
//   · Ein bereites Tor: Flame Avalanche ist die Standard-Aktion. Mehrere Tore: Chain Lightning und Phoenix Tackle, Avalanche nur, wenn sonst kein Spell da ist (die Sperre kostet dann nichts).
//   · Cute Cheese holt Tore, solange eines beschwörbar ist, ganz am Anfang auch Ska. Magnetic Potion sucht nach Lage.
//   · Nur zwei Potions je Zug: Pressed Skill zuerst, wenn es einen Hero freischaltet; dann Monster in a Bottle (nur für ein Tor), Magnetic Potion, Acid Vial, Rest.
//   · Divine Gift of the Guardian nur für Tore. Adventurousness nie, solange die Action etwas Besseres bringt.
// ═══════════════════════════════════════════

'use strict';

const Treffer = require('./_treffer-plan');
const { untertypErlaubt } = require('./_kreatur-wirker-shared');
const { loadCardEffect } = require('./_loader');

const TOR = "Demon's Gate", MIZUNE = 'Silent Water Mizune';
const TACKLE = 'Phoenix Tackle', CHAIN = 'Chain Lightning', AVALANCHE = 'Flame Avalanche';
const SKA = 'Ska Harpyformer', KAMEL = 'Pure Advantage Camel', WACHE = 'Defending the Gate', GIFT = 'Divine Gift of the Guardian';
const SM = 'Summoning Magic', PERFORMANCE = 'Performance', ALCHEMY = 'Alchemy', ABENTEUER = 'Adventurousness';
const PRESSED = 'Pressed Skill', BOTTLE = 'Monster in a Bottle', MAGPOT = 'Magnetic Potion', ACID = 'Acid Vial', QUICK = 'Elixir of Quickness', LAMP = 'Magic Lamp', ELIXIR = 'Elixir of Immortality', RESUS = 'Resuscitation Potion', BOMB = 'Fire Bomb';
const CHEESE = 'Cute Cheese', GLOVE = 'Magnetic Glove', WHEELS = 'Wheels', GEAR = 'Dark Gear', YEET = 'The Yeeting', JUICE = 'Juice', ANKH = 'Golden Ankh';
const MAIN1 = 2, MAIN2 = 4;

const spieler = (engine, pi) => engine.gs.players[pi];
const hand = (engine, pi) => spieler(engine, pi)?.hand || [];
const deck = (engine, pi) => spieler(engine, pi)?.mainDeck || [];
const anzahl = (l, n) => (l || []).reduce((k, c) => k + (c === n ? 1 : 0), 0);
const db = (engine, n) => engine._getCardDB()[n];
const lebt = (h) => !!h?.name && h.hp > 0;
const handelt = (h) => lebt(h) && !['frozen', 'stunned', 'webbed', 'bound'].some(s => h.statuses?.[s]);
const lebende = (engine, pi) => (spieler(engine, pi).heroes || []).map((h, i) => i).filter(i => lebt(spieler(engine, pi).heroes[i]));
const stufe = (engine, pi, hi, n) => (spieler(engine, pi).abilityZones?.[hi] || []).find(z => z?.[0] === n)?.length || 0;
const frei = (engine, pi, hi) => (spieler(engine, pi).supportZones?.[hi] || []).slice(0, 3).filter(z => !(z || []).length).length;
const brett = (engine, pi) => (engine.cardInstances || []).filter(c => c && c.zone === 'support' && !c.faceDown && (c.controller ?? c.owner) === pi);
const tore = (engine, pi) => brett(engine, pi).filter(c => c.name === TOR);
const wirkt = (c) => !(c.counters?.negated || c.counters?.nulled || c.counters?.frozen || c.counters?.stunned);
const hpVon = (engine, c) => c.counters?.currentHp ?? db(engine, c.name)?.hp ?? 50;
const verbraucht = (engine, key) => engine.gs.hoptUsed?.[key] === engine.gs.turn;
const einmal = new Map();
/** Wirkt das Tor diesen Spell (Destruction oder Decay Magic, erlaubter Untertyp)? */
function torSpell(engine, n) {
  if (!einmal.has(n)) {
    const cd = db(engine, n), s = [cd?.spellSchool1, cd?.spellSchool2];
    einmal.set(n, cd?.cardType === 'Spell' && s.some(x => x === 'Destruction Magic' || x === 'Decay Magic') && untertypErlaubt(cd, loadCardEffect(n)));
  }
  return einmal.get(n);
}

function gilt(engine, pi) {
  const ps = engine.gs?.players?.[pi];
  if (!ps) return false;
  const l = [...(ps.mainDeck || []), ...(ps.hand || [])];
  return anzahl(l, TOR) >= 3 && l.filter(n => torSpell(engine, n)).length >= 4;
}

// ── Beschwörer ───────────────────────────────────────────────────────────────

/** Der Haupt-Beschwörer: Mizune, solange sie lebt und Platz hat (oder noch lernt), sonst der Hero mit der höchsten Summoning Magic und freier Zone. */
function haupt(engine, pi) {
  const ps = spieler(engine, pi), l = lebende(engine, pi), m = l.find(i => ps.heroes[i].name === MIZUNE);
  if (m != null && frei(engine, pi, m) > 0) return m;
  return l.filter(i => frei(engine, pi, i) > 0).sort((a, b) => stufe(engine, pi, b, SM) - stufe(engine, pi, a, SM) || frei(engine, pi, b) - frei(engine, pi, a) || ps.heroes[b].hp - ps.heroes[a].hp)[0] ?? m ?? -1;
}
function kann(engine, pi, hi, n) {
  const cd = db(engine, n);
  if (!cd || !handelt(spieler(engine, pi).heroes[hi]) || frei(engine, pi, hi) < 1) return false;
  try { return !!engine.heroMeetsLevelReq(pi, hi, cd); } catch { return false; }
}
/** Heroes, die jetzt ein Tor beschwören könnten, der beste zuerst. */
const torWirte = (engine, pi) => { const h = haupt(engine, pi); return lebende(engine, pi).filter(i => kann(engine, pi, i, TOR)).sort((a, b) => (b === h ? 1 : 0) - (a === h ? 1 : 0) || frei(engine, pi, b) - frei(engine, pi, a)); };
const anlegenFrei = (engine, pi, hi) => !spieler(engine, pi).abilityGivenThisTurn?.[hi] && (() => { try { return !!engine.canAttachAbilityToHero(pi, SM, hi); } catch { return false; } })();
/** Kommt der Haupt-Beschwörer in diesem Zug noch auf Stufe 3 (aus der Hand, mit `plus` zusätzlichen Stufen)? */
function reicht(engine, pi, plus = 0) {
  if (torWirte(engine, pi).length) return true;
  const h = haupt(engine, pi);
  if (h < 0 || frei(engine, pi, h) < 1) return false;
  const st = stufe(engine, pi, h, SM), ausHand = anlegenFrei(engine, pi, h) && (hand(engine, pi).includes(SM) || (st > 0 && hand(engine, pi).includes(PERFORMANCE))) ? 1 : 0;
  return st + ausHand + plus >= 3;
}
/** Fehlt dem Haupt-Beschwörer noch Summoning Magic, die in der Hand liegt? Dann bleibt sie für ihn liegen, statt an einen anderen Hero zu gehen. */
function fuerHaupt(engine, pi) {
  const h = haupt(engine, pi), fehlt = h < 0 ? 0 : 3 - stufe(engine, pi, h, SM);
  return fehlt > 0 && anzahl(hand(engine, pi), SM) + anzahl(hand(engine, pi), PERFORMANCE) <= fehlt;
}
/** Hero für eine Kopie Summoning Magic (-1 = noch nicht). */
function smTraeger(engine, pi) {
  const l = lebende(engine, pi).filter(i => stufe(engine, pi, i, SM) < 3 && anlegenFrei(engine, pi, i)), h = haupt(engine, pi);
  if (l.includes(h)) return h;
  if (h >= 0 && stufe(engine, pi, h, SM) < 3 && fuerHaupt(engine, pi)) return -1;
  return l.sort((a, b) => (frei(engine, pi, b) ? 1 : 0) - (frei(engine, pi, a) ? 1 : 0) || stufe(engine, pi, b, SM) - stufe(engine, pi, a, SM) || frei(engine, pi, b) - frei(engine, pi, a))[0] ?? -1;
}
/** Hero für Creatures, die kein Tor sind: wenigste Summoning Magic, nie der Haupt-Beschwörer (-1 = lieber gar nicht). */
function nebenWirt(engine, pi, n) {
  const h = haupt(engine, pi), ps = spieler(engine, pi);
  return lebende(engine, pi).filter(i => i !== h && ps.heroes[i].name !== MIZUNE && kann(engine, pi, i, n))
    .sort((a, b) => stufe(engine, pi, a, SM) - stufe(engine, pi, b, SM) || frei(engine, pi, b) - frei(engine, pi, a) || ps.heroes[b].hp - ps.heroes[a].hp)[0] ?? -1;
}
const jetztBeschwoerbar = (engine, pi) => torWirte(engine, pi).length > 0;

// ── Die Spells der Tore ──────────────────────────────────────────────────────

const bereite = (engine, pi) => tore(engine, pi).filter(c => wirkt(c) && !(engine.beschwoerungsSchlaf?.(c)) && !verbraucht(engine, `creature-effect:${c.id}`));
/** Was ist ein Treffer von `schaden` auf dieses Ziel wert? */
function wert(z, schaden, letzter) {
  const s = Math.min(schaden, z.hp);
  if (z.art === 'hero') return s >= z.hp ? (letzter ? 2000 : 150 + 90 * z.g) + 0.15 * s : 0.2 * s * (0.7 + 0.7 * z.g);
  return s >= z.hp ? (z.e >= 15 ? 30 + Math.min(90, z.e) : 8) + z.nutzen : 0.02 * s;
}
function stand(engine, pi) {
  const oi = engine.opponentOf(pi), ps = spieler(engine, oi), nutzen = Treffer.nutzenJeCreature(engine, oi);
  const heroes = (ps.heroes || []).map((h, i) => ({ h, i })).filter(x => lebt(x.h) && !x.h.statuses?.shielded && !x.h.statuses?.immune_damage).map(x => ({ art: 'hero', owner: oi, heroIdx: x.i, hp: x.h.hp, g: Treffer.heldGefahr(engine, oi, x.i) }));
  const kreaturen = brett(engine, oi).filter(c => engine.zaehltAlsCreature(c) && !engine.isOmniImmune?.(c, pi)).map(c => ({ art: 'creature', owner: c.owner, heroIdx: c.heroIdx, slotIdx: c.zoneSlot, hp: hpVon(engine, c), e: Treffer.creatureErtrag(engine, c), nutzen }));
  return [...heroes, ...kreaturen];
}
/** `ziele` nach den Treffern `[[Index, Schaden], …]`: Wert und neuer Stand. */
function schlage(ziele, treffer) {
  const neu = ziele.map(z => ({ ...z }));
  let w = 0;
  for (const [i, s] of treffer) {
    const z = neu[i];
    if (!z || z.hp <= 0) continue;
    w += wert(z, s, z.art === 'hero' && neu.filter(x => x.art === 'hero' && x.hp > 0).length === 1);
    z.hp -= Math.min(s, z.hp);   // engine-direkt-ok: lokale Kopie für die Schadensrechnung, nicht der Spielzustand
  }
  return { w, ziele: neu };
}
/** Einzeltreffer: das beste Ziel. */
function einzel(ziele, schaden) {
  let best = null;
  ziele.forEach((z, i) => { if (z.hp > 0) { const r = schlage(ziele, [[i, schaden]]); if (!best || r.w > best.w) best = { ...r, i }; } });
  return best;
}
/** Chain Lightning: der Gegner verteilt 200/150/100, seine Heroes zuerst — er nimmt die für uns schlechteste Verteilung. */
function kette(ziele) {
  const h = ziele.map((z, i) => ({ z, i })).filter(x => x.z.hp > 0), reihe = [...h.filter(x => x.z.art === 'hero'), ...h.filter(x => x.z.art !== 'hero').sort((a, b) => wert(a.z, 100) - wert(b.z, 100))].slice(0, 3).map(x => x.i);
  const plaetze = reihe.length < 3 || h.filter(x => x.z.art === 'hero').length === 3 ? [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]] : [[0, 1, 2]];
  let min = null;
  for (const p of plaetze) { const t = [200, 150, 100].map((s, k) => [reihe[p[k]], s]).filter(x => x[0] != null), r = schlage(ziele, t); if (!min || r.w < min.w) min = r; }
  return min;
}
const lawineGeht = (engine, pi) => !spieler(engine, pi).dealtDamageToOpponent;
/**
 * Der beste Einsatz der bereiten Tore: { spell, wert } des NÄCHSTEN Gusses oder null.
 * Avalanche steht immer allein (sie sperrt jeden anderen Schaden des Zuges); sonst werden Tackle und Chain (und ein Acid Vial auf der Hand) über alle Tore verteilt.
 */
function zauberPlan(engine, pi) {
  const l = bereite(engine, pi), H = hand(engine, pi);
  if (!l.length || engine.gs.firstTurnProtectedPlayer === engine.opponentOf(pi) || spieler(engine, pi).damageLocked) return null;
  const hps = l.map(c => hpVon(engine, c)).sort((a, b) => b - a), start = stand(engine, pi), vorrat = { [TACKLE]: anzahl(H, TACKLE), [CHAIN]: anzahl(H, CHAIN) };
  const suche = (ziele, rest, v, wunden) => {
    if (!rest) return { wert: 0, spell: null };
    let best = { wert: 0, spell: null };
    for (const s of [CHAIN, TACKLE]) {
      if (!v[s] || !ziele.some(z => z.hp > 0)) continue;
      const r = s === CHAIN ? kette(ziele) : einzel(ziele, 300);
      if (!r) continue;
      const preis = s === TACKLE ? (wunden[0] > 150 ? 12 : 95) : 0, weiter = suche(r.ziele, rest - 1, { ...v, [s]: v[s] - 1 }, s === TACKLE ? wunden.slice(1) : wunden.slice(0, -1)), w = r.w - preis + weiter.wert;
      if (w > best.wert) best = { wert: w, spell: s };
    }
    return best;
  };
  let best = suche(start, l.length, vorrat, hps);
  if (H.includes(AVALANCHE) && lawineGeht(engine, pi)) {
    const w = schlage(start, start.map((_, i) => [i, 150])).w + (l.length === 1 ? 30 : 0);
    if (w > best.wert) best = { wert: w, spell: AVALANCHE };
  }
  return best.spell ? best : null;
}
/** Welches Tor wirkt als Nächstes? Phoenix Tackle nimmt das mit den meisten HP (150 Rückstoß), alles andere das schwächste. */
function naechstesTor(engine, pi, plan) {
  const l = bereite(engine, pi).sort((a, b) => hpVon(engine, a) - hpVon(engine, b) || a.id - b.id);
  return plan?.spell === TACKLE ? l[l.length - 1] : l[0];
}

// ── Mizune ───────────────────────────────────────────────────────────────────

/** Hat der Gegner die Tore zwei seiner Züge lang nicht angerührt? Dann ist Defending the Gate entbehrlich. */
const inRuhe = (engine, pi) => tore(engine, pi).some(c => engine.gs.turn - (c.turnPlayed || 0) >= 4 && hpVon(engine, c) >= (db(engine, TOR)?.hp || 250));
/** Wie gern wirft Mizune diese Surprise ab? (0 = gar nicht) */
function abwurfZiel(engine, pi, t) {
  const n = t.cardName, H = hand(engine, pi), not = H.length <= 1;
  if (n === KAMEL) return t.wasFaceUp ? 10 : not ? 3 : 0;
  if (n === WACHE) {
    if (H.includes(WACHE)) return 6;                                                                                               // die nächste Kopie rückt sofort nach
    const torDa = tore(engine, pi).length > 0 || (reicht(engine, pi) && H.includes(TOR));
    return !torDa && H.length <= 3 ? 4 : not ? 2 : inRuhe(engine, pi) ? 5 : 0;
  }
  return 4;
}
const eigeneSurprises = (engine, pi) => (engine.cardInstances || []).filter(c => c && (c.controller ?? c.owner) === pi && (c.zone === 'surprise' || (c.zone === 'support' && (db(engine, c.name)?.subtype || '').toLowerCase() === 'surprise')))
  .map(c => ({ cardName: c.name, wasFaceUp: !c.faceDown, cardInstance: c }));
const mizuneIdx = (engine, pi) => (spieler(engine, pi).heroes || []).findIndex(h => h?.name === MIZUNE);
/** Mizune kann und will in diesem Zug noch abwerfen. */
function mizuneOffen(engine, pi) {
  const i = mizuneIdx(engine, pi), h = spieler(engine, pi).heroes?.[i];
  return i >= 0 && handelt(h) && !h.statuses?.negated && !verbraucht(engine, engine.heroHoptKey(MIZUNE, pi)) && !spieler(engine, pi).handLocked && eigeneSurprises(engine, pi).some(t => abwurfZiel(engine, pi, t) > 0);
}

// ── Werte ────────────────────────────────────────────────────────────────────

const skaFrei = (engine, pi) => hand(engine, pi).includes(SKA) && (spieler(engine, pi)._creaturesSummonedThisTurn || 0) === 0 && deck(engine, pi).includes(PERFORMANCE) && nebenWirt(engine, pi, SKA) >= 0;
const torInReichweite = (engine, pi) => hand(engine, pi).includes(TOR) || (anzahl(spieler(engine, pi).discardPile, TOR) > 0 && hand(engine, pi).includes(BOTTLE));
const besiegbar = (engine, pi, s) => (spieler(engine, engine.opponentOf(pi)).heroes || []).some(h => lebt(h) && h.hp <= s && !h.statuses?.shielded);
const spellZahl = (engine, pi) => hand(engine, pi).filter(n => torSpell(engine, n)).length;

/** Behalte-Wert einer Handkarte; `schon` = weitere Kopien davor. */
function handWert(engine, pi, n, schon = 0) {
  const ps = spieler(engine, pi), H = hand(engine, pi), T = tore(engine, pi).length, kommt = H.includes(TOR) && reicht(engine, pi) ? 1 : 0, h = haupt(engine, pi), sm = h < 0 ? 0 : stufe(engine, pi, h, SM);
  const grund = () => {
    switch (n) {
      case TOR: return T >= 3 ? 55 : T ? 82 : 96;
      case CHAIN: return T + kommt ? 78 : 58;
      case AVALANCHE: return T + kommt === 1 ? 80 : T + kommt ? 66 : 56;
      case TACKLE: return T + kommt ? 70 : 50;
      case SM: return sm < 3 ? 90 : 34;
      case PERFORMANCE: return sm < 3 ? 80 : 30;
      case BOTTLE: return anzahl(ps.discardPile, TOR) || H.includes(TOR) ? 88 : 60;
      case PRESSED: return sm < 3 ? 86 : 26;
      case MAGPOT: return 88;
      case QUICK: case LAMP: return 84;
      case ACID: return besiegbar(engine, pi, 150) ? 90 : 62;
      case ELIXIR: return 70;
      case RESUS: return lebende(engine, pi).length < 3 ? 80 : 38;
      case BOMB: return 26;
      case CHEESE: return deck(engine, pi).includes(TOR) ? 84 : 40;
      case GLOVE: case WHEELS: return 66;
      case SKA: return sm < 3 ? 76 : 28;
      case KAMEL: return 44;
      case WACHE: return eigeneSurprises(engine, pi).some(t => t.cardName === WACHE) ? 36 : T + kommt ? 76 : 52;
      case GIFT: return T + kommt ? 64 : 40;
      case ANKH: return lebende(engine, pi).length < 3 ? 60 : 30;
      case GEAR: return 40;
      case YEET: return 30;
      case JUICE: return 32;
      default: return 34;
    }
  };
  return grund() - (torSpell(engine, n) ? (schon + 1 > T + kommt ? 14 : 6) : n === TOR ? 10 : 20) * schon;
}
/** Was fehlt am dringendsten? (Magnetic Potion, Magnetic Glove) */
function suchWert(engine, pi, n) {
  const H = hand(engine, pi), T = tore(engine, pi).length, da = anzahl(H, n), geht = reicht(engine, pi), beute = spellZahl(engine, pi), kopf = haupt(engine, pi), sm = kopf < 0 ? 0 : stufe(engine, pi, kopf, SM);
  if (n === TOR) return da ? (T || !H.includes(BOTTLE) ? 40 : 55) : (T ? (beute > T ? 84 : 62) : geht ? 120 : sm >= 2 ? 92 : 74) - (T >= 3 ? 50 : 0);
  if (n === SM) return sm < 3 && !da ? (sm === 2 && H.includes(TOR) ? 110 : 88) : 20;
  if (torSpell(engine, n)) {
    if (da || !T) return T ? 45 : 30;
    const basis = beute < T ? 100 : beute === T ? 66 : 40;
    return basis + (n === AVALANCHE ? (T === 1 ? 6 : -8) : n === CHAIN ? 4 : besiegbar(engine, pi, 300) ? 8 : 0);
  }
  if (n === BOTTLE) return !da && geht && (H.includes(TOR) || anzahl(spieler(engine, pi).discardPile, TOR)) ? 95 : 30;
  if (n === ACID) return besiegbar(engine, pi, 150) ? 105 : 35;
  if (n === WACHE) return da || eigeneSurprises(engine, pi).some(t => t.cardName === WACHE) ? 10 : T ? 72 : 30;
  if (n === RESUS || n === ANKH) return lebende(engine, pi).length < 3 ? 70 : 10;
  if (n === PRESSED) return sm === 2 && !geht ? 86 : 20;
  return Math.min(48, handWert(engine, pi, n, da) - 34);
}

// ── Potions ──────────────────────────────────────────────────────────────────

/** Schaltet Pressed Skill JETZT einen Beschwörer frei, den es sonst in diesem Zug nicht gäbe? */
const schaltetFrei = (engine, pi) => !reicht(engine, pi) && reicht(engine, pi, 1);
const flascheGeht = (engine, pi) => jetztBeschwoerbar(engine, pi) && (hand(engine, pi).includes(TOR) || anzahl(spieler(engine, pi).discardPile, TOR) > 0);
/** Rang einer Potion in diesem Moment (0 = jetzt nicht). */
function trankRang(engine, pi, n) {
  const H = hand(engine, pi), ps = spieler(engine, pi), kopf = haupt(engine, pi), alchemie = engine.gs.currentPhase === MAIN1 && (ps.potionDeck || []).length && !verbraucht(engine, `free-ability:${ALCHEMY}:${pi}`)
    && lebende(engine, pi).some(i => { const s = stufe(engine, pi, i, ALCHEMY); return s && (ps.gold || 0) >= [0, 8, 4, 0][s]; });
  switch (n) {
    case PRESSED: return schaltetFrei(engine, pi) ? 12 : kopf >= 0 && stufe(engine, pi, kopf, SM) < 3 ? (alchemie ? 0 : 5) : alchemie ? 0 : 2;
    case BOTTLE: return flascheGeht(engine, pi) && !skaFrei(engine, pi) ? 11 : 0;
    case MAGPOT: return 10;
    case ACID: return zauberPlan(engine, pi)?.spell === AVALANCHE && !besiegbar(engine, pi, 150) ? 0 : besiegbar(engine, pi, 150) ? 10.5 : H.length >= 6 ? 8 : 7;
    case QUICK: return deck(engine, pi).length < 8 ? 0 : 7.5;
    case LAMP: return deck(engine, pi).length < 8 ? 0 : 7.2;
    case ELIXIR: return 6;
    case RESUS: return lebende(engine, pi).length < 3 ? 6.5 : 0;
    default: return alchemie ? 0 : 1;
  }
}

// ── Vertrag ──────────────────────────────────────────────────────────────────

function veto(engine, pi, a) {
  const n = a?.cardName, ps = spieler(engine, pi);
  if (!ps || !n) return false;
  switch (a.art) {
    case 'karte': {
      if (n === TOR) { const w = torWirte(engine, pi)[0]; return w != null && a.heroIdx !== w; }
      if (n === SKA || n === KAMEL) { const w = nebenWirt(engine, pi, n); return w < 0 || a.heroIdx !== w; }
      if (n === ABENTEUER) return hand(engine, pi).includes(TOR) && jetztBeschwoerbar(engine, pi);
      return false;
    }
    case 'trank': return !(trankRang(engine, pi, n) > 0) && [PRESSED, BOTTLE, ACID, QUICK, LAMP, RESUS, BOMB].includes(n);
    case 'faehigkeitAnlegen': {
      if (n === SM) return a.heroIdx !== smTraeger(engine, pi);
      if (n !== PERFORMANCE) return false;
      const h = haupt(engine, pi), s = (i) => { const k = stufe(engine, pi, i, SM); return k > 0 && k < 3; };
      if (a.heroIdx === h && s(h)) return hand(engine, pi).includes(SM);                                                           // erst die echte Kopie, Performance kostet 50 HP
      return h >= 0 && stufe(engine, pi, h, SM) < 3 ? true : !s(a.heroIdx) || (ps.heroes[a.heroIdx]?.hp || 0) <= 100;
    }
    case 'kreaturEffekt': {
      if (n === TOR) {
        if (engine.gs.currentPhase === MAIN1 && mizuneOffen(engine, pi)) return true;                                              // erst ziehen, dann wählen
        const plan = zauberPlan(engine, pi);
        return !!plan && !!a.inst && naechstesTor(engine, pi, plan)?.id !== a.inst.id;
      }
      if (n === KAMEL) return mizuneOffen(engine, pi);                                                                             // offen bringt es Mizune drei Karten
      if (n === SKA) { const h = haupt(engine, pi); return h >= 0 && stufe(engine, pi, h, SM) < 3 && !anlegenFrei(engine, pi, h) ? fuerHaupt(engine, pi) : smTraeger(engine, pi) < 0; }
      return false;
    }
    case 'heldEffekt': return n === MIZUNE && !eigeneSurprises(engine, pi).some(t => abwurfZiel(engine, pi, t) > 0);
    case 'ueberraschung': {
      const m = mizuneIdx(engine, pi);
      return n === KAMEL && a.heroIdx === m && hand(engine, pi).includes(WACHE);                                                   // Mizunes Platz gehört Defending the Gate
    }
    default: return false;
  }
}

function vorrang(engine, pi, a) {
  const n = a?.cardName;
  switch (a?.art) {
    case 'karte': return n === TOR ? 9 : n === SKA ? (a.zusatz ? 5 : haupt(engine, pi) >= 0 && stufe(engine, pi, haupt(engine, pi), SM) < 3 && deck(engine, pi).includes(PERFORMANCE) ? 3 : 0) : 0;
    case 'trank': return trankRang(engine, pi, n);
    case 'artefakt': return n === CHEESE ? 8 : n === GLOVE ? 6 : n === WHEELS ? (deck(engine, pi).length >= 10 ? 7 : 0) : 0;
    case 'faehigkeit': return n === ALCHEMY && (spieler(engine, pi).potionDeck || []).length ? 3 : 0;
    case 'kreaturEffekt': return n === TOR ? (zauberPlan(engine, pi) ? 5 : 0) : n === SKA ? 4 : 0;
    case 'heldEffekt': case 'heldEffektPflicht': return n === MIZUNE && mizuneOffen(engine, pi) ? 5 : 0;
    default: return 0;
  }
}

function antwort(engine, pi, pd) {
  const t = pd?.type, titel = pd?.title || '', namen = [...new Set((pd?.cards || []).map(c => c?.name).filter(Boolean))];
  const nimm = (name) => { const c = pd.cards.find(x => x.name === name); return c ? { cardName: c.name, ...(c.source ? { source: c.source } : {}) } : undefined; };
  const beste = (l, w) => l.slice().sort((a, b) => w(b) - w(a))[0];
  if (t === 'handPick' && titel === TOR) {
    const plan = zauberPlan(engine, pi), H = hand(engine, pi), i = plan ? (pd.eligibleIndices || []).find(k => H[k] === plan.spell) : undefined;
    return i != null ? { selectedCards: [{ cardName: H[i], handIndex: i }] } : undefined;
  }
  if (t === 'cardGallery' && namen.length) {
    if (titel === CHEESE) {
      if (namen.includes(TOR) && reicht(engine, pi)) return nimm(TOR);
      const frueh = namen.includes(SKA) && !hand(engine, pi).includes(SKA) && deck(engine, pi).includes(PERFORMANCE) && !hand(engine, pi).includes(PERFORMANCE) && (spieler(engine, pi)._creaturesSummonedThisTurn || 0) === 0;
      return nimm([...(frueh ? [SKA] : []), TOR, SKA, KAMEL].find(n => namen.includes(n)) || namen[0]);
    }
    if (titel === MAGPOT || titel === GLOVE) return nimm(beste(namen, n => suchWert(engine, pi, n)));
    if (titel === BOTTLE && namen.includes(TOR)) return nimm((pd.cards.find(c => c.name === TOR && c.source === 'discard') || pd.cards.find(c => c.name === TOR)).name);
    if ((titel === PRESSED || titel === SKA) && namen.includes(SM)) return nimm(SM);
  }
  if (t === 'zonePick' && titel === BOTTLE && pd._cpuKreatur === TOR) {
    const reihe = torWirte(engine, pi), z = (pd.zones || []).filter(x => (x.owner ?? pi) === pi).sort((a, b) => reihe.indexOf(a.heroIdx) - reihe.indexOf(b.heroIdx))[0];
    return z ? { heroIdx: z.heroIdx, slotIdx: z.slotIdx, ...(z.owner != null ? { owner: z.owner } : {}) } : undefined;
  }
  if (t === 'abilityAttachTarget' && titel === PRESSED) {
    const l = pd.eligibleHeroIdxs || [], h = haupt(engine, pi);
    const w = l.includes(h) && stufe(engine, pi, h, SM) < 3 ? h : l.slice().sort((a, b) => stufe(engine, pi, b, SM) - stufe(engine, pi, a, SM)).find(i => stufe(engine, pi, i, SM) < 3);
    return w != null ? { heroIdx: w } : undefined;
  }
  if (t === 'optionPicker' && titel === SKA) {
    const w = smTraeger(engine, pi), o = (pd.options || []).find(x => x.label === spieler(engine, pi).heroes[w]?.name);
    return o ? { optionId: o.id } : undefined;
  }
  if (t === 'cardGalleryMulti' && titel === LAMP) {                                                                                 // der Gegner behält eine: nur Karten, mit denen er wenig anfängt
    const oi = engine.opponentOf(pi), zerstoerer = lebende(engine, oi).some(i => stufe(engine, oi, i, 'Destruction Magic') >= 1);
    const l = namen.filter(n => [TOR, WACHE, SM, KAMEL].includes(n) || (torSpell(engine, n) && !zerstoerer)).sort((a, b) => suchWert(engine, pi, b) - suchWert(engine, pi, a));
    return l.length >= 3 ? { selectedCards: l.slice(0, 3) } : undefined;
  }
  if (t === 'confirm' && titel === GIFT && !pd._nutzlos) return tore(engine, pi).length ? { confirmed: true } : { cancelled: true, confirmed: false };
  if (t === 'confirm' && titel === WACHE) return tore(engine, pi).length ? { confirmed: true } : undefined;
  return undefined;
}

function ziel(engine, pi, { validTargets, config } = {}) {
  const titel = config?.title || config?.source || config?.previewCardName || '', l = (validTargets || []).filter(t => t && !t.ineligible);
  if (titel === MIZUNE) {
    const b = l.map(t => ({ t, w: abwurfZiel(engine, pi, t) })).sort((x, y) => y.w - x.w)[0];
    return b && b.w > 0 ? [b.t.id] : undefined;
  }
  if (titel === TACKLE || titel === ACID) {
    const ziele = stand(engine, pi).filter(z => l.some(t => passt(t, z))), b = einzel(ziele, titel === TACKLE ? 300 : 150), t = b && l.find(x => passt(x, ziele[b.i]));
    return t ? [t.id] : undefined;
  }
  return undefined;
}
const passt = (t, z) => t.owner === z.owner && t.heroIdx === z.heroIdx && (z.art === 'hero' ? t.type === 'hero' : t.type !== 'hero' && (t.slotIdx ?? t.zoneSlot) === z.slotIdx);

function jokerPlatz(engine, pi, { cardName, heroIdx, kandidaten } = {}) {
  if (cardName !== PERFORMANCE) return undefined;
  return (kandidaten || []).find(k => { const z = (spieler(engine, pi).abilityZones?.[heroIdx] || [])[k.zoneSlot]; return z?.[0] === SM && z.length < 3; });
}

const abwurfWert = (engine, pi, n) => Math.round(handWert(engine, pi, n, anzahl(hand(engine, pi), n) - 1) - 48);

module.exports = {
  name: 'hoellentor',
  gilt, veto, vorrang, antwort, ziel, abwurfWert, jokerPlatz,
  beansprucht: (engine, pi, pd) => antwort(engine, pi, pd) !== undefined,
  // Bausteine (Tests)
  haupt, smTraeger, nebenWirt, zauberPlan, naechstesTor, abwurfZiel, trankRang, suchWert, handWert, reicht,
};
