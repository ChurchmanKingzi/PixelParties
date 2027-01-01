// ═══════════════════════════════════════════
//  CPU-LEITPLANKE: Stellan und die Slimes (Structure Deck „Slimy Infestation": Alice, Stellan, Barker; gilt für jedes Deck mit Stellan, vier Slime-Sorten und mindestens zwölf Creatures mit Level 0)
//
//  Mit dem Spielgestalter abgestimmt, 1.1.2027:
//   · Stellan ist der Motor: einmal je Zug legt er bei Schaden bis zu drei verschiedene Slimes aus der Hand oder einen aus dem Deck. Seine Plätze bleiben frei — Creatures der Action gehen zu
//     Alice und Barker.
//   · Performance wartet auf Stellan: erst mit zwei verschiedenen Slimes auf der Hand und freien Plätzen (50 Schaden lösen ihn aus). Martyry wirft immer Stellan in den Schaden.
//   · Räumt der Gegner die Slimes ab, verbrennt Fiery Slime den eigenen Stellan: er legt dann jeden Zug nach.
//   · Ab zwei Slimes legt Stellan aus der Hand, sonst einen aus dem Deck: Shiny, wenn dann drei verschiedene Creatures mit Level 0 liegen, sonst Fiery, Icy, Sparky.
//   · Rain of Arrows ist ab drei Creatures stark. Fiery Slime verbrennt zuerst Heroes — außer Burn-Immune und einen gegnerischen Stellan.
//   · Immer einen Slime Rancher draußen haben; sonst sucht die CPU einen neuen Slime. Cloudy und Shadowy sind gleich viel wert, wenn sie noch einen Slime legen können.
//   · Das Level der Slimes wird nie erhöht.
//   · Alice macht den Schaden: Martyry schützt auch sie, Resuscitation Potion gehört ihr. Gezogene Karten zählen nur bis zum Handlimit, und mit knappem Deck gar nicht.
// ═══════════════════════════════════════════

'use strict';

const { hasCardType } = require('./_hooks');
const { heldenSperreFrei } = require('./_hero-hopt-shared');
const Treffer = require('./_treffer-plan');

const STELLAN = 'Stellan, the Calm Cat', ALICE = 'Alice, the Puppeteer Girl', BARKER = 'Barker, the Monster Tamer';
const CLOUDY = 'Cloudy Slime', FIERY = 'Fiery Slime', ICY = 'Icy Slime', SHADOWY = 'Shadowy Slime', SHINY = 'Shiny Slime', SPARKY = 'Sparky Slime', SPLASHY = 'Splashy Slime', RANCHER = 'Slime Rancher';
const RAIN = 'Rain of Arrows', MARTYRY = 'Martyry', CHEESE = 'Cute Cheese', SENSOR = 'Cuteness Sensor', CAMERA = 'Cute Camera', GLOVE = 'Magnetic Glove', MAGPOT = 'Magnetic Potion', WHEELS = 'Wheels', RESUS = 'Resuscitation Potion', ELIXIR = 'Elixir of Quickness', JUICE = 'Juice';
const PERFORMANCE = 'Performance', ALCHEMY = 'Alchemy', LEADERSHIP = 'Leadership';
const SLIMES = [CLOUDY, FIERY, ICY, SHADOWY, SHINY, SPARKY, SPLASHY], NICHT_DOPPELT = [CLOUDY, SHADOWY, RANCHER];
/** Reihenfolge, in der Stellan mehrere Slimes legt: wer mitzählt (Splashy, Shiny) spät, Shadowy sperrt danach jede weitere Beschwörung. */
const LEGE = [FIERY, ICY, SPARKY, CLOUDY, SPLASHY, SHINY, SHADOWY];
const MAIN1 = 2, ACTION = 3, KOERPER = 20;

const spieler = (engine, pi) => engine.gs.players[pi];
const hand = (engine, pi) => spieler(engine, pi)?.hand || [];
const deck = (engine, pi) => spieler(engine, pi)?.mainDeck || [];
const ablage = (engine, pi) => spieler(engine, pi)?.discardPile || [];
const anzahl = (l, n) => (l || []).reduce((k, c) => k + (c === n ? 1 : 0), 0);
const db = (engine, n) => engine._getCardDB()[n];
const lebt = (h) => !!h?.name && h.hp > 0;
const handelt = (h) => lebt(h) && !['frozen', 'stunned', 'webbed', 'bound'].some(s => h.statuses?.[s]);
const idx = (engine, pi, n) => (spieler(engine, pi).heroes || []).findIndex(h => h?.name === n);
const heroVon = (engine, pi, n) => spieler(engine, pi).heroes?.[idx(engine, pi, n)];
const lebende = (engine, pi) => (spieler(engine, pi).heroes || []).map((_, i) => i).filter(i => lebt(spieler(engine, pi).heroes[i]));
const stufe = (engine, pi, hi, n) => (spieler(engine, pi).abilityZones?.[hi] || []).find(z => z?.[0] === n)?.length || 0;
const frei = (engine, pi, hi) => (hi < 0 ? 0 : (spieler(engine, pi).supportZones?.[hi] || []).slice(0, 3).filter(z => !(z || []).length).length);
const verbraucht = (engine, key) => engine.gs.hoptUsed?.[key] === engine.gs.turn;
const erstrunde = (engine, pi) => engine.gs.firstTurnProtectedPlayer === engine.opponentOf(pi);
const brett = (engine, pi) => (engine.cardInstances || []).filter(c => c && c.zone === 'support' && !c.faceDown && (c.controller ?? c.owner) === pi && engine.zaehltAlsCreature(c));
const wirkt = (c) => !['negated', 'nulled', 'frozen', 'stunned'].some(s => c.counters?.[s]);
const rancher = (engine, pi) => brett(engine, pi).some(c => c.name === RANCHER && wirkt(c));
const istCreature = (engine, n) => hasCardType(db(engine, n) || {}, 'Creature');
const istNull = (engine, n) => istCreature(engine, n) && (db(engine, n).level || 0) === 0;                                            // stufe-ok: gedruckte Stufe („original level of 0")
/** Verschiedene Creatures mit gedrucktem Level 0 auf dem eigenen Brett. */
const namenDa = (engine, pi) => new Set(brett(engine, pi).map(c => c.name).filter(n => istNull(engine, n)));

function gilt(engine, pi) {
  const ps = engine.gs?.players?.[pi];
  if (!ps || !(ps.heroes || []).some(h => h?.name === STELLAN)) return false;
  const l = [...(ps.mainDeck || []), ...(ps.hand || [])];
  return SLIMES.filter(n => l.includes(n)).length >= 4 && l.filter(n => istNull(engine, n)).length >= 12;
}

// ── Stellan ──────────────────────────────────────────────────────────────────

const stellanIdx = (engine, pi) => idx(engine, pi, STELLAN);
const stellanLebt = (engine, pi) => lebt(heroVon(engine, pi, STELLAN));
/** Kann Stellan in diesem Zug noch auslösen und hat Platz? */
const stellanFrei = (engine, pi) => stellanLebt(engine, pi) && !['frozen', 'stunned', 'negated'].some(s => heroVon(engine, pi, STELLAN).statuses?.[s]) && heldenSperreFrei(engine.gs, 'stellanTriggeredThisTurn', pi) && frei(engine, pi, stellanIdx(engine, pi)) > 0;
const slimesHand = (engine, pi) => [...new Set(hand(engine, pi).filter(n => istNull(engine, n)))];
/** Performance auf Stellan: zwei bis drei verschiedene Slimes auf der Hand und Platz für mindestens zwei. */
const stellanZuenden = (engine, pi) => stellanFrei(engine, pi) && heroVon(engine, pi, STELLAN).hp > 100 && frei(engine, pi, stellanIdx(engine, pi)) >= 2 && slimesHand(engine, pi).length >= 2;
/** Räumt der Gegner die Slimes ab? Dann lohnt es sich, den eigenen Stellan zu verbrennen. */
function stellanVerbrennen(engine, pi) {
  const h = heroVon(engine, pi, STELLAN);
  return lebt(h) && !h.statuses?.burned && h.hp >= 260 && ablage(engine, pi).filter(n => istNull(engine, n)).length >= 4 && brett(engine, pi).length <= 3;
}

// ── Was bringt ein Slime jetzt? ──────────────────────────────────────────────

const gegnerHeroes = (engine, pi) => Treffer.stand(engine, pi).filter(z => z.art === 'hero').map(z => ({ ...z, h: spieler(engine, z.owner).heroes[z.heroIdx] }));
/** Fiery Slime: Heroes, die sich noch verbrennen lassen (nicht Burn-immun, kein gegnerischer Stellan), das beste Ziel zuerst. */
const brennbar = (engine, pi) => gegnerHeroes(engine, pi).filter(z => !z.h.statuses?.burned && !z.h.statuses?.burn_immune && z.h.name !== STELLAN).map(z => ({ ...z, w: Math.min(z.hp, 240) / 240 * (52 + 16 * z.g) })).sort((a, b) => b.w - a.w);
/** Icy und Sparky Slime: der gefährlichste Hero, der noch handeln kann. */
const laehmbar = (engine, pi, art) => gegnerHeroes(engine, pi).filter(z => handelt(z.h) && !z.h.statuses?.immune && !(art === SPARKY && z.h.statuses?.negated)).map(z => ({ ...z, w: art === ICY ? 32 + 32 * z.g : 24 + 26 * z.g })).sort((a, b) => b.w - a.w);
const summe = (l, k) => l.slice(0, k).reduce((s, z) => s + z.w, 0);
/** Shadowy sperrt nach seinem Effekt jede weitere Beschwörung des Zuges: im eigenen Zug erst mit (oder nach) der Action, vorher nur, wenn Rain of Arrows die Action ist oder keine Creature wartet. */
const shadowyDarf = (engine, pi) => engine.gs.activePlayer !== pi || engine.gs.currentPhase >= ACTION || rainBereit(engine, pi) || !hand(engine, pi).some(n => istCreature(engine, n));
/** Was sind `k` gezogene Karten jetzt wert? Über das Handlimit hinaus und mit fast leerem Deck nichts (die erste Fassung zog sich in 5 von 32 Partien tot). */
function zugWert(engine, pi, k) {
  if (deck(engine, pi).length < 16 + k || spieler(engine, pi).handLocked) return 0;
  const platz = Math.max(0, Math.min(k, 8 - hand(engine, pi).length + (engine.gs.activePlayer === pi && engine.gs.currentPhase < ACTION ? 2 : 0)));
  return 15 * platz + 2 * (k - platz);
}
/** Wert des Effekts von `n`, wenn es jetzt aufs Brett kommt. `mit` = Namen, die gleichzeitig gelegt werden; `tiefe` begrenzt Cloudy → Cloudy. */
function slimeWert(engine, pi, n, { mit = [], tiefe = 0 } = {}) {
  const x = rancher(engine, pi) && !NICHT_DOPPELT.includes(n) ? 2 : 1, namen = new Set([...namenDa(engine, pi), ...mit, n]).size, schutz = erstrunde(engine, pi);
  switch (n) {
    case SHINY: { const w = zugWert(engine, pi, x * namen); return w > 0 && namen >= 3 ? w + 14 : w; }
    case SPLASHY: return x * namen * 7;
    case FIERY: { if (schutz) return 0; const l = brennbar(engine, pi); return l.length ? summe(l, x) : 12; }
    case ICY: case SPARKY: return schutz ? 0 : summe(laehmbar(engine, pi, n), x);
    case CLOUDY: {
      if (tiefe > 0 || verbraucht(engine, `cloudy-slime-summon:${pi}`)) return 0;
      const l = slimesHand(engine, pi).filter(m => m !== n && !mit.includes(m)), da = (spieler(engine, pi).heroes || []).reduce((s, _, i) => s + frei(engine, pi, i), 0);
      return l.length && da >= 2 ? KOERPER + 0.9 * Math.max(...l.map(m => slimeWert(engine, pi, m, { mit: [...mit, n], tiefe: 1 }))) : 0;
    }
    case SHADOWY: {
      if (tiefe > 0 || !shadowyDarf(engine, pi)) return 0;
      const l = [...new Set(ablage(engine, pi).filter(m => istNull(engine, m) && m !== n))];
      return l.length ? 8 + 0.7 * Math.max(...l.map(m => slimeWert(engine, pi, m, { mit: [...mit, n], tiefe: 1 }))) : 0;            // sperrt den Rest des Zuges (gemessen: früh und oft gespielt kostet er Siege)
    }
    case RANCHER: return rancher(engine, pi) ? 0 : 34 + 9 * Math.min(4, slimesHand(engine, pi).length);
    default: return 15;
  }
}
/** Stellans Wahl: { quelle, namen } — aus der Hand bis zu `max` verschiedene, sonst der beste aus dem Deck. */
function stellanWahl(engine, pi, handNamen, deckNamen, max) {
  const wahl = [];
  while (wahl.length < max) {
    const b = handNamen.filter(n => !wahl.includes(n)).map(n => ({ n, w: slimeWert(engine, pi, n, { mit: wahl }) })).sort((a, b2) => b2.w - a.w || LEGE.indexOf(a.n) - LEGE.indexOf(b2.n))[0];
    if (!b) break;
    wahl.push(b.n);
  }
  const wert = (l) => l.reduce((s, n) => s + KOERPER + slimeWert(engine, pi, n, { mit: l.filter(m => m !== n) }), 0);
  const d = deckNamen.map(n => ({ n, w: slimeWert(engine, pi, n) })).sort((a, b) => b.w - a.w || LEGE.indexOf(a.n) - LEGE.indexOf(b.n))[0];
  if (wahl.length && (!d || wahl.length >= 2 || wert(wahl) - 15 > KOERPER + d.w)) return { quelle: 'hand', namen: wahl.sort((a, b) => LEGE.indexOf(a) - LEGE.indexOf(b)) };   // aus dem Deck kostet es keine Handkarte
  return d ? { quelle: 'deck', namen: [d.n] } : null;
}

// ── Alice und Rain of Arrows ─────────────────────────────────────────────────

const munition = (engine, pi) => brett(engine, pi).filter(c => c.turnPlayed !== engine.gs.turn).length;
/** Wert von Rain of Arrows mit den Creatures, die jetzt liegen (ab drei stark). */
function rainWert(engine, pi) {
  const k = brett(engine, pi).length, l = Treffer.stand(engine, pi);
  if (!k || erstrunde(engine, pi) || !l.length) return 0;
  return Treffer.schlage(l, l.map((_, i) => [i, 30 * k])).w + (k >= 3 ? 45 : 0);
}
const rainBereit = (engine, pi) => { const i = idx(engine, pi, ALICE); try { return i >= 0 && handelt(spieler(engine, pi).heroes[i]) && hand(engine, pi).includes(RAIN) && !verbraucht(engine, `rain-of-arrows:${pi}`) && !!engine.heroMeetsLevelReq(pi, i, db(engine, RAIN)); } catch { return false; } };

// ── Abilities ────────────────────────────────────────────────────────────────

const kannAnlegen = (engine, pi, hi, n) => { try { return hi >= 0 && lebt(spieler(engine, pi).heroes[hi]) && !spieler(engine, pi).abilityGivenThisTurn?.[hi] && !!engine.canAttachAbilityToHero(pi, n, hi); } catch { return false; } };
const alchemist = (engine, pi) => lebende(engine, pi).find(i => stufe(engine, pi, i, ALCHEMY)) ?? -1;
/** An welchen Hero gehört diese Ability jetzt? -1 = noch nicht, `null` = keine Meinung. */
function abilityHeld(engine, pi, n) {
  const s = stellanIdx(engine, pi), a = alchemist(engine, pi), geht = (i) => i >= 0 && kannAnlegen(engine, pi, i, n);
  if (n === PERFORMANCE) {
    if (stellanZuenden(engine, pi) && geht(s) && [1, 2].some(k => (spieler(engine, pi).abilityZones?.[s] || []).some(z => z?.length === k))) return s;
    if (stellanLebt(engine, pi) && anzahl(hand(engine, pi), n) <= 2) return -1;                                                        // der Zünder für Stellan
    return geht(a) && stufe(engine, pi, a, ALCHEMY) < 3 && spieler(engine, pi).heroes[a].hp > 100 ? a : -1;
  }
  if (n === ALCHEMY) {
    if (a >= 0) return geht(a) && stufe(engine, pi, a, ALCHEMY) < 3 ? a : -1;
    return [idx(engine, pi, BARKER), idx(engine, pi, ALICE), ...lebende(engine, pi)].find(geht) ?? -1;
  }
  return null;
}
const deckKnapp = (engine, pi) => deck(engine, pi).length < 14;
const nochAnzulegen = (engine, pi) => [...new Set(hand(engine, pi))].some(n => hasCardType(db(engine, n) || {}, 'Ability') && (abilityHeld(engine, pi, n) ?? -1) >= 0);

// ── Hand und Suche ───────────────────────────────────────────────────────────

const legbar = (engine, pi) => ablage(engine, pi).some(n => istNull(engine, n));
/** Behalte-Wert einer Handkarte; `schon` = weitere Kopien davor. */
function handWert(engine, pi, n, schon = 0) {
  const st = stellanLebt(engine, pi), al = lebt(heroVon(engine, pi, ALICE)), gold = spieler(engine, pi).gold || 0;
  switch (n) {
    case SHINY: return 60 - 30 * schon; case CLOUDY: return 61 - 30 * schon; case SHADOWY: return (legbar(engine, pi) ? 47 : 40) - 30 * schon;
    case FIERY: return 58 - 28 * schon; case ICY: return 53 - 30 * schon; case SPARKY: return 50 - 30 * schon; case SPLASHY: return 44 - 30 * schon;
    case RANCHER: return (rancher(engine, pi) ? 22 : 74) - 56 * schon;
    case RAIN: return (al ? 72 : 8) - 20 * schon;                                                                                     // jeden Zug einer: die beste Action, sobald drei Creatures liegen
    case PERFORMANCE: return (st ? 66 : 18) - 22 * schon;
    case MARTYRY: return (st ? 46 : 6) - 24 * schon;
    case CAMERA: return 5;
    case JUICE: return 38 - 22 * schon;
    case CHEESE: return 62 - 26 * schon; case SENSOR: return deck(engine, pi).includes(CHEESE) ? 46 - 24 * schon : 4;
    case GLOVE: return (gold >= 4 ? 54 : 44) - 26 * schon; case WHEELS: return (gold >= 4 ? 56 : 46) - 28 * schon;
    case ALCHEMY: return (alchemist(engine, pi) < 0 ? 58 : 36) - 20 * schon;
    default: return hasCardType(db(engine, n) || {}, 'Potion') ? 60 : istCreature(engine, n) ? 45 - 20 * schon : 36 - 8 * schon;
  }
}
/** Handkarten vom entbehrlichsten bis zum wertvollsten: [{ i, n, w }]. */
function sortiert(engine, pi, erlaubt) {
  const gesehen = {};
  return hand(engine, pi).map((n, i) => ({ n, i, w: handWert(engine, pi, n, (gesehen[n] = (gesehen[n] ?? -1) + 1)) })).filter(x => !erlaubt || erlaubt.includes(x.i)).sort((a, b) => a.w - b.w || b.i - a.i);
}
const actionFehlt = (engine, pi) => engine.gs.currentPhase === MAIN1 && !hand(engine, pi).some(n => istCreature(engine, n)) && !(rainBereit(engine, pi) && brett(engine, pi).length);
function tausch(engine, pi, lv, erlaubt) {
  const grenze = (lv >= 3 ? 48 : 42) + (actionFehlt(engine, pi) ? 14 : 0);
  return sortiert(engine, pi, erlaubt).filter(x => x.w < grenze).slice(0, [1, 1, 3, 5][lv] || 1);
}
function suchWert(engine, pi, n) {
  const H = hand(engine, pi), da = anzahl(H, n);
  if (n === RANCHER) return !da && !rancher(engine, pi) ? 130 : 2;
  if (n === RAIN) return !da && lebt(heroVon(engine, pi, ALICE)) && brett(engine, pi).length >= 3 ? 105 : (da ? 14 : 58);
  if (n === PERFORMANCE) return stellanFrei(engine, pi) && slimesHand(engine, pi).length >= 2 && !da ? 96 : 20;
  if (istNull(engine, n)) return KOERPER + 12 + slimeWert(engine, pi, n) - 45 * da;                                                    // ein neuer Name: Stellan legt nur verschiedene
  if (n === CHEESE) return 40; if (n === ALCHEMY) return alchemist(engine, pi) < 0 && !da ? 44 : 5;
  return Math.min(36, handWert(engine, pi, n, da) - 20);
}
/** Nähme Alchemy das Gold, das gleich ein besseres Artefakt bezahlt? */
function goldBesser(engine, pi, st) {
  if (engine.gs.currentPhase !== MAIN1) return false;
  const gold = spieler(engine, pi).gold || 0, rest = gold - ([0, 8, 4, 0][st] || 0), H = hand(engine, pi);
  return [CHEESE, WHEELS, GLOVE].some(n => H.includes(n) && gold >= (db(engine, n)?.cost || 0) && rest < (db(engine, n)?.cost || 0) && !verbraucht(engine, `${n.toLowerCase().replace(/ /g, '-')}:${pi}`));
}

// ── Vertrag ──────────────────────────────────────────────────────────────────

/** Gibt es außer Stellan noch einen Hero mit Platz, der beschwören kann? */
const andererPlatz = (engine, pi, n) => lebende(engine, pi).some(i => { try { return i !== stellanIdx(engine, pi) && handelt(spieler(engine, pi).heroes[i]) && frei(engine, pi, i) > 0 && !!engine.heroMeetsLevelReq(pi, i, db(engine, n)); } catch { return false; } });

function veto(engine, pi, a) {
  const n = a?.cardName, s = stellanIdx(engine, pi);
  if (!spieler(engine, pi) || !n || s < 0) return false;
  switch (a.art) {
    case 'karte': {
      if (istCreature(engine, n)) {
        if (a.heroIdx === s) return andererPlatz(engine, pi, n);
        return n === SHADOWY && legbar(engine, pi) && frei(engine, pi, a.heroIdx) < 2 && lebende(engine, pi).some(i => i !== s && i !== a.heroIdx && frei(engine, pi, i) >= 2 && handelt(spieler(engine, pi).heroes[i]));   // sein zweiter Slime kommt zum selben Hero
      }
      return false;
    }
    case 'faehigkeitAnlegen': { const h = abilityHeld(engine, pi, n); return h !== null && a.heroIdx !== h; }
    case 'faehigkeit': return n === ALCHEMY ? goldBesser(engine, pi, stufe(engine, pi, a.heroIdx, n)) : n === LEADERSHIP && (nochAnzulegen(engine, pi) || !tausch(engine, pi, stufe(engine, pi, a.heroIdx, n) || 1).length);
    case 'artefakt': return n === WHEELS && (nochAnzulegen(engine, pi) || deckKnapp(engine, pi));
    case 'trank': return (n === RESUS && lebt(heroVon(engine, pi, ALICE)) && lebende(engine, pi).length > 1) || (n === ELIXIR && deckKnapp(engine, pi));   // der Trank gehört Alice
    default: return false;
  }
}

function vorrang(engine, pi, a) {
  const n = a?.cardName;
  if (stellanIdx(engine, pi) < 0) return 0;
  switch (a?.art) {
    case 'karte': {
      if (engine.gs.currentPhase !== ACTION) return 0;
      if (n === RAIN) { const w = rainWert(engine, pi); return w > 0 ? 2 + w / 100 : 0; }
      return SLIMES.includes(n) || n === RANCHER ? 2 + (KOERPER + slimeWert(engine, pi, n)) / 100 : 0;
    }
    case 'faehigkeitAnlegen': return n === PERFORMANCE && a.heroIdx === abilityHeld(engine, pi, n) ? 1 : 0;
    case 'faehigkeit': return n === LEADERSHIP ? 3 : n === ALCHEMY ? 5 : 0;
    case 'trank': return n === RESUS && !lebt(heroVon(engine, pi, ALICE)) && munition(engine, pi) >= 2 ? 8 : 0;
    case 'heldEffekt': return n === ALICE && munition(engine, pi) > 0 ? 6 : 0;
    case 'artefakt': return n === CHEESE ? 7 : n === WHEELS ? (hand(engine, pi).length <= 6 ? 6 : 0) : n === GLOVE ? 5 : n === SENSOR ? 4 : 0;
    default: return 0;
  }
}

const NEIN = { cancelled: true, confirmed: false }, JA = { confirmed: true };
function antwort(engine, pi, pd) {
  const typ = pd?.type, titel = pd?.title || '', H = hand(engine, pi), s = stellanIdx(engine, pi);
  if (s < 0) return undefined;
  if (typ === 'confirm') {
    if (/^Increase .* level by 1/i.test(pd.message || '') && /Slime$/.test(titel)) return NEIN;
    if (titel === SHINY || titel === CLOUDY || titel === BARKER) return JA;
    if (titel === SHADOWY) return shadowyDarf(engine, pi) ? JA : NEIN;
    if (titel === MARTYRY) {                                                                                                         // immer Stellan — und für Alice auch dann, wenn er heute schon ausgelöst hat: ohne sie macht das Brett keinen Schaden
      const h = heroVon(engine, pi, STELLAN), d = Number(pd.protMeta?.d) || 0;
      return lebt(h) && d < h.hp && (stellanFrei(engine, pi) || (new RegExp(ALICE).test(pd.message || '') && d >= 100)) ? JA : undefined;
    }
    return undefined;
  }
  if (typ === 'optionPicker' && titel === WHEELS) return (pd.options || []).some(o => o.id === 'draw4') ? { optionId: 'draw4' } : undefined;
  if (typ === 'handPick' && titel.startsWith('Leadership Lv')) {
    const l = tausch(engine, pi, Number(titel.slice(-1)) || 1, pd.eligibleIndices).slice(0, pd.maxSelect || 1);
    return l.length ? { selectedCards: l.map(x => ({ cardName: x.n, handIndex: x.i })) } : { cancelled: true };
  }
  if (typ === 'forceDiscard' && /^Wheels/.test(titel)) { const x = sortiert(engine, pi, pd.eligibleIndices)[0]; return x ? { cardName: x.n, handIndex: x.i } : undefined; }
  const karten = pd?.cards || [], namen = [...new Set(karten.map(c => c?.name).filter(Boolean))];
  const nimm = (name) => { const c = karten.find(x => x.name === name); return c ? { cardName: c.name, ...(c.source ? { source: c.source } : {}) } : undefined; };
  if (typ === 'cardGalleryMulti' && titel === STELLAN && namen.length) {
    const aus = (q) => [...new Set(karten.filter(c => c.source === q).map(c => c.name))], max = pd.sourceMax?.hand ?? pd.selectCount ?? 1;
    const w = stellanWahl(engine, pi, aus('hand'), aus('deck'), max);
    if (!w) return undefined;
    const i = w.namen.map(n => karten.findIndex(c => c.name === n && c.source === w.quelle)).filter(x => x >= 0);
    return { selectedCards: i.map(x => karten[x].name), selectedIndices: i, selectedSources: i.map(x => karten[x].source) };
  }
  if (typ === 'cardGallery' && namen.length) {
    if (titel === BARKER) return nimm(RANCHER) || nimm(namen.slice().sort((a, b) => slimeWert(engine, pi, b) - slimeWert(engine, pi, a))[0]);
    if (titel === CLOUDY || titel === SHADOWY) return nimm(namen.slice().sort((a, b) => slimeWert(engine, pi, b, { tiefe: 1 }) - slimeWert(engine, pi, a, { tiefe: 1 }))[0]);
    if ([CHEESE, GLOVE, MAGPOT].includes(titel)) return nimm(namen.slice().sort((a, b) => suchWert(engine, pi, b) - suchWert(engine, pi, a))[0]);
    if (titel === SENSOR) return nimm(CHEESE);
  }
  if (typ === 'zonePick' && titel === CLOUDY) {                                                                                       // „place" geht auch zu besiegten Heroes; Stellans Plätze bleiben frei
    const rang = (z) => (z.owner != null && z.owner !== pi ? -1 : z.heroIdx === s && stellanLebt(engine, pi) ? 0 : lebt(spieler(engine, pi).heroes[z.heroIdx]) ? 1 : 2), z = (pd.zones || []).slice().sort((a, b) => rang(b) - rang(a))[0];
    return z ? { heroIdx: z.heroIdx, slotIdx: z.slotIdx, ...(z.owner != null ? { owner: z.owner } : {}) } : undefined;
  }
  return undefined;
}

function ziel(engine, pi, { validTargets, config } = {}) {
  const titel = config?.title || config?.source || '', l = (validTargets || []).filter(x => x && !x.ineligible && !x.wirkungslos), s = stellanIdx(engine, pi);
  if (s < 0) return undefined;
  const id = (z) => { const t = z && l.find(x => Treffer.passt(x, z)); return t ? [t.id] : undefined; }, eigener = (hi) => { const t = l.find(x => x.type === 'hero' && x.owner === pi && x.heroIdx === hi); return t ? [t.id] : undefined; };
  const erstes = (liste) => id(liste.find(z => l.some(t => Treffer.passt(t, z))));
  const creature = () => erstes(Treffer.stand(engine, pi).filter(z => z.art === 'creature').sort((a, b) => b.e - a.e || b.hp - a.hp));
  if (titel === FIERY) return (stellanVerbrennen(engine, pi) && eigener(s)) || erstes(brennbar(engine, pi)) || creature();
  if (titel === ICY || titel === SPARKY) return erstes(laehmbar(engine, pi, titel)) || creature();
  if (titel === ALICE) { const z = Treffer.stand(engine, pi).filter(x => l.some(t => Treffer.passt(t, x))), b = Treffer.einzel(z, 50 * munition(engine, pi)); return b ? id(z[b.i]) : undefined; }
  if (titel === MARTYRY) return eigener(s);
  if (titel === RESUS) return eigener(idx(engine, pi, ALICE)) || eigener(s);
  return undefined;
}

/** Performance: bei Stellan auf Leadership, sonst auf Alchemy. */
function jokerPlatz(engine, pi, { cardName, heroIdx, kandidaten } = {}) {
  if (cardName !== PERFORMANCE) return undefined;
  const passt = (n) => (kandidaten || []).find(k => { const z = (spieler(engine, pi).abilityZones?.[heroIdx] || [])[k.zoneSlot]; return z?.[0] === n && z.length < 3; });
  return heroIdx === stellanIdx(engine, pi) ? passt(LEADERSHIP) : passt(ALCHEMY);
}

const abwurfWert = (engine, pi, n) => (stellanIdx(engine, pi) < 0 ? 0 : Math.round(handWert(engine, pi, n, anzahl(hand(engine, pi), n) - 1) - 48));

module.exports = {
  name: 'stellan',
  gilt, veto, vorrang, antwort, ziel, abwurfWert, jokerPlatz,
  beansprucht: (engine, pi, pd) => antwort(engine, pi, pd) !== undefined,
  // Bausteine (Tests)
  stellanFrei, stellanZuenden, stellanVerbrennen, stellanWahl, slimeWert, rainWert, abilityHeld, suchWert, handWert,
};
