// ═══════════════════════════════════════════
//  CPU-LEITPLANKE: Sparkfly (Structure Deck „Flying Sparks": Enigma, Lilly, Alice; gilt für jedes Deck mit Sparkfly Queen, zwei Hive's Crown und sechs weiteren Sparkflies)
//
//  Mit dem Spielgestalter abgestimmt, 1.1.2027:
//   · „Queen rauszubringen, ist der wichtigste erste Schritt": alle Suchen (Architect, Cute Cheese, Premonition …) holen zuerst das fehlende Teil. Liegt die Queen auf der Hand, darf das Opfer
//     auch in diesem Zug beschworen worden sein — dann kommt sie noch im selben Zug.
//   · Opfer: Worker vor Architect vor Attendant, aber nicht absolut: bei fast leerer Hand Architect (sie zieht dann nach), gegen viel Creature-Removal Attendant.
//   · Kartentyp der Queen: IMMER Potion, wenn der Gegner welche im Deck hat (nachsehen ist erlaubt); Heroes, wenn sie auf einen Schlag weg sind; sonst Attack/Spell/Creature, wenn ihr Hero lebt und
//     sie wirken kann; sonst Artifact (nicht ohne Gold); Ability selten. Der Gegner sucht die Karten aus.
//   · Gestohlen wird, was wir spielen können, und was dem Gegner wichtig ist; Potions zuerst.
//   · Trade nur mit mindestens 20 Karten im Deck und nur, wenn das Gold jetzt gebraucht wird.
//   · Summoning Magic auf die Heroes verteilen statt eine zu maxen. Performance auf Infiltration oder Charme (Nutzen der Stufen je nach Gegner), Trade nur mit teuren Artifacts, Premonition nie.
//   · Charme 1 leiht am liebsten ein bezahlbares Alchemy, dann Leadership oder Singing.
//   · Das Stehlen leert auch das Deck des Gegners (gemessen: mehr als die Hälfte der Siege). Lilly zieht dabei jedes Mal mit — liegt unser Deck zurück, hört der Tausch eins zu eins rechtzeitig auf.
//   · Ein Attendant bleibt neben der Queen; Premonition sucht Hive's Crown, solange sie fehlt.
// ═══════════════════════════════════════════

'use strict';

const { hasCardType } = require('./_hooks');
const { loadCardEffect } = require('./_loader');
const Treffer = require('./_treffer-plan');
const Ertragsbuch = require('./_ertragsbuch');

const QUEEN = 'Sparkfly Queen', ARCHITECT = 'Sparkfly Architect', WORKER = 'Sparkfly Worker', ATTENDANT = 'Sparkfly Attendant', CROWN = "Hive's Crown", OPFER = [WORKER, ARCHITECT, ATTENDANT];
const GUARD = 'Aggressive Town Guard', SKA = 'Ska Harpyformer', CHEESE = 'Cute Cheese', CHEST = 'Treasure Chest', GLOVE = 'Magnetic Glove', MAGPOT = 'Magnetic Potion', WHEELS = 'Wheels', ELIXIR = 'Elixir of Quickness', RITUAL = 'Initiation Ritual', GEAR = 'Dark Gear', FIRE = 'Divine Gift of Fire';
const ENIGMA = 'Enigma, the Seller of Secrets', LILLY = 'Lilly, the Charming Infiltrator', ALICE = 'Alice, the Puppeteer Girl';
const SUMMONING = 'Summoning Magic', PERFORMANCE = 'Performance', INFIL = 'Infiltration', CHARME = 'Charme', TRADE = 'Trade', PREMONITION = 'Premonition', ALCHEMY = 'Alchemy', LEADERSHIP = 'Leadership', SINGING = 'Singing';
const MAIN1 = 2, ACTION = 3;

const spieler = (engine, pi) => engine.gs.players[pi];
const hand = (engine, pi) => spieler(engine, pi)?.hand || [];
const deck = (engine, pi) => spieler(engine, pi)?.mainDeck || [];
const gold = (engine, pi) => spieler(engine, pi)?.gold || 0;
const anzahl = (l, n) => (l || []).reduce((k, c) => k + (c === n ? 1 : 0), 0);
const db = (engine, n) => engine._getCardDB()[n];
const lebt = (h) => !!h?.name && h.hp > 0;
const handelt = (h) => lebt(h) && !['frozen', 'stunned', 'webbed', 'bound'].some(s => h.statuses?.[s]);
const idx = (engine, pi, n) => (spieler(engine, pi).heroes || []).findIndex(h => h?.name === n);
const lebende = (engine, pi) => (spieler(engine, pi).heroes || []).map((_, i) => i).filter(i => lebt(spieler(engine, pi).heroes[i]));
const stufe = (engine, pi, hi, n) => (spieler(engine, pi).abilityZones?.[hi] || []).find(z => z?.[0] === n)?.length || 0;
const frei = (engine, pi, hi) => (spieler(engine, pi).supportZones?.[hi] || []).slice(0, 3).filter(z => !(z || []).length).length;
const verbraucht = (engine, key) => engine.gs.hoptUsed?.[key] === engine.gs.turn;
const erstrunde = (engine, pi) => engine.gs.firstTurnProtectedPlayer === engine.opponentOf(pi);
const meine = (engine, pi) => (engine.cardInstances || []).filter(c => c && c.zone === 'support' && !c.faceDown && (c.controller ?? c.owner) === pi);
const liegt = (engine, pi, n) => meine(engine, pi).filter(c => c.name === n);
const queenDa = (engine, pi) => liegt(engine, pi, QUEEN)[0] || null;
const preis = (engine, n) => db(engine, n)?.cost || 0;
const stufeReicht = (engine, pi, hi, n) => { try { return !!engine.heroMeetsLevelReq(pi, hi, db(engine, n)); } catch { return false; } };

function gilt(engine, pi) {
  const ps = engine.gs?.players?.[pi];
  if (!ps) return false;
  const l = [...(ps.mainDeck || []), ...(ps.hand || [])];
  return l.includes(QUEEN) && anzahl(l, CROWN) >= 2 && l.filter(n => OPFER.includes(n)).length >= 6;
}

// ── Die Queen holen ──────────────────────────────────────────────────────────

/** Heroes, die `n` jetzt beschwören können, der beste zuerst: die meisten freien Plätze, dann die meisten HP. */
const beschwoerer = (engine, pi, n) => lebende(engine, pi).filter(i => handelt(spieler(engine, pi).heroes[i]) && frei(engine, pi, i) > 0 && stufeReicht(engine, pi, i, n))
  .sort((a, b) => frei(engine, pi, b) - frei(engine, pi, a) || spieler(engine, pi).heroes[b].hp - spieler(engine, pi).heroes[a].hp);
/** Was fehlt für die Queen? */
function plan(engine, pi) {
  const H = hand(engine, pi), t = engine.gs.turn, l = meine(engine, pi).filter(c => OPFER.includes(c.name)), alt = l.filter(c => c.turnPlayed !== t), q = H.includes(QUEEN);
  const krone = H.includes(CROWN), imDeck = deck(engine, pi).includes(QUEEN), nachlegen = engine.gs.currentPhase <= ACTION && OPFER.some(n => H.includes(n) && beschwoerer(engine, pi, n).length);
  return { da: !!queenDa(engine, pi), krone, q, imDeck, alt: alt.length, opfer: l.length, nachlegen, jetzt: krone && ((l.length > 0 && q) || (alt.length > 0 && imDeck)) };
}
/** Gratis-Creature („first Creature you summon this turn"), die vor der Queen kommen muss — die zählt auch als Beschwörung. */
const gratisZuerst = (engine, pi) => engine.gs.currentPhase === MAIN1 && [GUARD, SKA].some(n => hand(engine, pi).includes(n) && beschwoerer(engine, pi, n).some(hi => { try { return !!loadCardEffect(n).inherentAction?.(engine.gs, pi, hi, engine); } catch { return false; } }));

const _weg = new Map();
/** Entfernt diese Karte Creatures, ohne Schaden zu machen (Hand, Ablage, Kontrolle, „defeat")? Davor schützt das Geschenk des Attendants. */
function raeumt(engine, n) {
  if (!_weg.has(n)) { const c = db(engine, n) || {}; _weg.set(n, Ertragsbuch.istEntfernung(c) || /take (?:permanent )?control of [^.]*creature|choose an?[^.]* creature[^.]*(?:defeat|return|shuffle|delete|take (?:permanent )?control)/i.test(c.effect || '')); }
  return _weg.get(n);
}
const vielRemoval = (engine, pi) => [...deck(engine, engine.opponentOf(pi)), ...hand(engine, engine.opponentOf(pi))].filter(n => raeumt(engine, n)).length >= 6;
function opferWert(engine, pi, n) {
  const H = hand(engine, pi).length, gegner = hand(engine, engine.opponentOf(pi)).length;
  return ({ [WORKER]: 30, [ARCHITECT]: 20, [ATTENDANT]: 10 })[n] + (n === ARCHITECT && H <= 3 && gegner - H >= 2 ? 25 : 0) + (n === ATTENDANT && vielRemoval(engine, pi) ? 30 : 0);
}

// ── Kartentyp ansagen ────────────────────────────────────────────────────────

const TYPEN = { potion: (c) => c.cardType === 'Potion', hero: (c) => /Hero$/.test(c.cardType || ''), artifact: (c) => c.cardType === 'Artifact', ability: (c) => c.cardType === 'Ability', 'attack-spell-creature': (c) => ['Attack', 'Spell', 'Creature'].includes(c.cardType) };
const sparkflies = (engine, pi) => meine(engine, pi).filter(c => c.name === QUEEN || OPFER.includes(c.name)).length;
/** Der beste Kartentyp für die Queen (Kennung der Wahl). */
function typWahl(engine, pi) {
  const oi = engine.opponentOf(pi), l = deck(engine, oi).map(n => db(engine, n)).filter(Boolean), k = Math.max(1, sparkflies(engine, pi)), zahl = (t) => l.filter(TYPEN[t]).length, q = queenDa(engine, pi);
  if (zahl('potion')) return 'potion';
  const wirt = q && spieler(engine, pi).heroes?.[q.heroIdx], asc = l.filter(TYPEN['attack-spell-creature']);
  if (zahl('hero') && zahl('hero') <= k) return 'hero';                                                                               // auf einen Schlag los
  const nutzbar = handelt(wirt) ? asc.filter(c => (c.level || 0) <= 3 || stufeReicht(engine, pi, q.heroIdx, c.name)).length : 0;      // stufe-ok: gedruckte Stufe im gegnerischen Deck, ihr Hero wirkt sie um 3 verringert
  if (asc.length && nutzbar / asc.length >= 0.6) return 'attack-spell-creature';                                                      // der Gegner sucht aus: die meisten müssen brauchbar sein
  if (zahl('artifact') && gold(engine, pi) >= 4) return 'artifact';
  return zahl('artifact') ? 'artifact' : zahl('ability') ? 'ability' : zahl('hero') ? 'hero' : 'attack-spell-creature';
}

// ── Abilities ────────────────────────────────────────────────────────────────

const potionsDa = (engine, pi) => (spieler(engine, pi).potionDeck || []).length > 0;
/** Was bringt es, diese gegnerische Ability (Stufe `lv`) in diesem Zug zu leihen? `dauer` = im Schnitt, ohne aktuelles Gold */
function leihWert(engine, pi, n, lv, dauer = false) {
  const kosten = n === ALCHEMY ? [0, 8, 4, 0][lv] || 0 : 0, eigen = Math.max(0, ...lebende(engine, pi).map(i => stufe(engine, pi, i, n)));
  if (eigen >= lv) return 0;
  if (n === ALCHEMY) return !potionsDa(engine, pi) || (!dauer && gold(engine, pi) < kosten) ? 0 : 40 - 1.5 * kosten;
  if (n === LEADERSHIP) return [0, 6, 14, 24][lv] || 0;
  if (n === SINGING) return Math.max(0, ...(engine.cardInstances || []).filter(c => c.zone === 'support' && !c.faceDown && (c.controller ?? c.owner) !== pi && loadCardEffect(c.name)?.creatureEffect).map(c => Math.min(36, 10 + Treffer.creatureErtrag(engine, c))));
  if (n === PREMONITION || n === CHARME) return 0;
  if (n === TRADE) return goldFehlt(engine, pi, [0, 5, 10, 20][lv]) && deck(engine, pi).length >= 20 ? 10 : 0;
  return loadCardEffect(n)?.freeActivation ? 8 + 3 * lv : 0;
}
/** Nutzen der Charme-Stufen gegen diesen Gegner: jede Stufe tut etwas völlig anderes. */
function charmeWert(engine, pi) {
  const oi = engine.opponentOf(pi), z = (spieler(engine, oi).abilityZones || []), h = hand(engine, oi).length;
  const w1 = Math.max(0, ...lebende(engine, oi).flatMap(i => (z[i] || []).filter(s => s?.length).map(s => leihWert(engine, pi, s[0], s.length, true))));
  const w2 = h === 0 ? 4 : 26 + (idx(engine, pi, LILLY) >= 0 && lebt(spieler(engine, pi).heroes[idx(engine, pi, LILLY)]) ? 14 : 0) + (h <= 2 ? 6 : 0);   // er gibt uns eine Karte, Lilly zieht eine dazu
  const w3 = 8 + 22 * Math.max(0, ...lebende(engine, oi).map(i => Treffer.heldGefahr(engine, oi, i)));
  return [0, w1, w2, w3];
}
/** Gewinn, wenn dieser Stapel (Stufe `lv`) um eins steigt. */
function erhoehen(engine, pi, n, lv) {
  if (lv >= 3) return 0;
  if (n === INFIL) return lv === 1 ? 16 : 20;
  if (n === CHARME) { const w = charmeWert(engine, pi); return w[lv + 1] - w[lv]; }
  if (n === ALCHEMY) return potionsDa(engine, pi) ? 26 : 2;
  if (n === LEADERSHIP) return 9;
  if (n === TRADE) return hand(engine, pi).some(m => db(engine, m)?.cardType === 'Artifact' && preis(engine, m) >= 12) ? 18 : 0;
  return 0;                                                                                                                            // Premonition und Schulen: nie
}
const stapelVon = (engine, pi, hi) => (spieler(engine, pi).abilityZones?.[hi] || []).filter(z => z?.length);
const kannAnlegen = (engine, pi, hi, n) => { try { return hi >= 0 && lebt(spieler(engine, pi).heroes[hi]) && !spieler(engine, pi).abilityGivenThisTurn?.[hi] && !!engine.canAttachAbilityToHero(pi, n, hi); } catch { return false; } };
/** An welchen Hero gehört diese Ability jetzt? -1 = noch nicht, `null` = keine Meinung. */
function abilityHeld(engine, pi, n) {
  const alle = lebende(engine, pi), geht = alle.filter(i => kannAnlegen(engine, pi, i, n));
  if (n === SUMMONING) {
    const ohne = alle.filter(i => !stufe(engine, pi, i, n)), o = geht.filter(i => ohne.includes(i)).sort((a, b) => frei(engine, pi, b) - frei(engine, pi, a))[0];
    if (o != null) return o;
    return ohne.length || hand(engine, pi).length < 6 ? -1 : geht.sort((a, b) => stufe(engine, pi, a, n) - stufe(engine, pi, b, n))[0] ?? -1;   // alle können beschwören: nur noch, bevor sie am Handlimit verfällt
  }
  if (n === PERFORMANCE) {
    const b = geht.filter(i => spieler(engine, pi).heroes[i].hp > 100).map(i => ({ i, w: Math.max(0, ...stapelVon(engine, pi, i).map(z => erhoehen(engine, pi, z[0], z.length))) })).sort((x, y) => y.w - x.w)[0];
    return b && b.w >= 8 ? b.i : -1;
  }
  if ([INFIL, CHARME, ALCHEMY, LEADERSHIP, TRADE].includes(n)) {
    const da = geht.find(i => stufe(engine, pi, i, n) > 0);
    if (da != null) return erhoehen(engine, pi, n, stufe(engine, pi, da, n)) >= 5 ? da : -1;
    return geht.sort((a, b) => (stufe(engine, pi, b, SUMMONING) > 0) - (stufe(engine, pi, a, SUMMONING) > 0) || spieler(engine, pi).heroes[b].hp - spieler(engine, pi).heroes[a].hp)[0] ?? -1;   // der letzte Platz bleibt Heroes ohne Summoning Magic dafür frei
  }
  return n === PREMONITION ? -1 : null;
}

// ── Gold ─────────────────────────────────────────────────────────────────────

/** Artifacts auf der Hand, die wir jetzt wirklich spielen wollen (Kosten). */
function wunsch(engine, pi) {
  const p = plan(engine, pi), ab = [ALCHEMY].flatMap(n => lebende(engine, pi).filter(i => stufe(engine, pi, i, n) && !verbraucht(engine, `free-ability:${n}:${pi}`) && potionsDa(engine, pi)).map(i => [0, 8, 4, 0][stufe(engine, pi, i, n)] || 0));
  return [...new Set(hand(engine, pi))].map(n => ({ n, c: db(engine, n) || {} })).filter(({ n, c }) => c.cardType === 'Artifact' && c.subtype !== 'Reaction' && n !== RITUAL && preis(engine, n) > 0 && (n === CROWN ? !p.da && (p.opfer || p.nachlegen) : !loadCardEffect(n)?.cpuMeta?.reviveCard && !(n === WHEELS && hand(engine, pi).length >= 6))).map(({ n }) => preis(engine, n)).concat(ab).filter(k => k > 0);
}
/** Reicht das Gold nicht für alles, und brächten `mehr` Gold etwas davon ins Spiel? */
function goldFehlt(engine, pi, mehr) {
  const g = gold(engine, pi) + 10 * anzahl(hand(engine, pi), CHEST), l = wunsch(engine, pi).sort((a, b) => a - b);
  const geht = (k) => { let r = k, z = 0; for (const x of l) if (x <= r) { r -= x; z++; } return z; };
  return geht(g + mehr) > geht(g);
}

// ── Stehlen und behalten ─────────────────────────────────────────────────────

const fremd = (engine, pi, n, i) => { const c = i == null ? null : (engine.cardInstances || []).filter(x => x.zone === 'hand' && (x.controller ?? x.owner) === pi && x.name === n)[0]; return c ? (c.originalOwner ?? pi) !== pi : false; };
/** Kann irgendein lebender Hero diese Karte wirken (auf der Hand mit dem Rabatt der Queen)? */
function wirkbar(engine, pi, n, i) {
  return lebende(engine, pi).some(hi => {
    if (stufeReicht(engine, pi, hi, n)) return true;
    if (i == null) return false;
    try { return engine.aktuelleStufe(db(engine, n), pi, { handIdx: i, heroIdx: hi }) <= 0; } catch { return false; }
  });
}
/** Was ist eine fremde Karte für uns wert? */
function nutzWert(engine, pi, n, i = null) {
  const c = db(engine, n) || {};
  if (c.cardType === 'Potion') return 92;
  if (c.cardType === 'Artifact') {
    if (loadCardEffect(n)?.cpuMeta?.reviveCard) return lebende(engine, pi).length < (spieler(engine, pi).heroes || []).length ? 42 : 9;
    if (n === WHEELS && hand(engine, pi).length >= 6) return 18;                                                                       // die Hand ist ohnehin voll
    const k = preis(engine, n) - gold(engine, pi);
    return c.subtype === 'Reaction' ? 28 : k > 12 ? 12 : k > 0 ? 34 : 46 + Math.min(14, preis(engine, n));
  }
  if (c.cardType === 'Ability') { const h = n === SUMMONING || n === PERFORMANCE || [INFIL, CHARME, ALCHEMY, LEADERSHIP, TRADE, PREMONITION].includes(n) ? abilityHeld(engine, pi, n) : null; return h === null ? 22 : h < 0 ? 12 : ({ [ALCHEMY]: 74, [INFIL]: 62, [CHARME]: 50, [PERFORMANCE]: 52, [SUMMONING]: 50, [LEADERSHIP]: 46 })[n] || 24; }
  if (/Hero$/.test(c.cardType || '')) return 2;
  return wirkbar(engine, pi, n, i) ? (c.subtype === 'Surprise' || c.subtype === 'Reaction' ? 34 : 46 + 5 * Math.min(4, c.level || 0)) : 6;   // stufe-ok: grober Kartenwert nach gedruckter Stufe
}
/** Wie weh tut dem Gegner der Verlust? */
function verlustWert(engine, pi, n) {
  const oi = engine.opponentOf(pi), c = db(engine, n) || {}, rest = anzahl(deck(engine, oi), n) + anzahl(hand(engine, oi), n);
  const einzel = rest <= 1 ? 8 : 0;
  if (/Ascended/.test(c.cardType || '')) return 62;
  if (c.cardType === 'Potion') return 40;
  if (c.cardType === 'Artifact') return Math.min(34, 10 + 1.2 * preis(engine, n)) + einzel;
  if (c.cardType === 'Ability') return 12;
  return lebende(engine, oi).some(i => { try { return !!engine.heroMeetsLevelReq(oi, i, c); } catch { return false; } }) ? 14 + 9 * Math.min(4, c.level || 0) + einzel : 8;   // stufe-ok: grober Kartenwert nach gedruckter Stufe
}
const stehlWert = (engine, pi, n) => nutzWert(engine, pi, n) + 0.6 * verlustWert(engine, pi, n);

/** Behalte-Wert einer Handkarte; `schon` = weitere Kopien davor. */
function handWert(engine, pi, n, schon = 0, i = null) {
  if (fremd(engine, pi, n, i)) return nutzWert(engine, pi, n, i) - 8 * schon;
  const p = plan(engine, pi), c = db(engine, n) || {};
  switch (n) {
    case QUEEN: return p.da ? 5 : (p.imDeck ? (p.krone && !p.alt ? 60 : 32) : 78) - 50 * schon;
    case CROWN: return p.da ? 22 - 16 * schon : 88 - 70 * schon;
    case ARCHITECT: return (p.da ? 46 : p.krone && p.q ? 62 : 80) - 22 * schon;
    case WORKER: return (p.da ? 72 : 60) - 20 * schon;
    case ATTENDANT: return (!liegt(engine, pi, ATTENDANT).length ? (p.da ? 86 : 58) : 34) - 24 * schon;
    case GUARD: return 52 - 20 * schon; case SKA: return 50 - 20 * schon;
    case CHEESE: return 60 - 20 * schon; case CHEST: return 56; case GLOVE: return (gold(engine, pi) >= 10 ? 58 : 38) - 24 * schon; case WHEELS: return (hand(engine, pi).length >= 6 ? 18 : 54) - 24 * schon; case ELIXIR: return hand(engine, pi).length >= 7 ? 40 : 66;
    case SUMMONING: return lebende(engine, pi).filter(h => !stufe(engine, pi, h, n)).length > schon ? 50 : 11;
    case PERFORMANCE: return 46 - 18 * schon;
    case 'Juice': return 32 - 22 * schon; case 'Booby Trap': return 40 - 18 * schon; case 'Fireshield': return 20 - 12 * schon; case 'Deepsea Idol': return 26 - 16 * schon;
    case FIRE: return giftWeg(engine, pi) ? 2 : 84; case GEAR: return (gearZiel(engine, pi) ? 62 : 36) - 22 * schon; case RITUAL: return lebende(engine, pi).length < (spieler(engine, pi).heroes || []).length ? 34 : 14;
    default: return c.cardType === 'Potion' ? 70 : nutzWert(engine, pi, n, i) - 10 * schon;
  }
}
function sortiert(engine, pi, erlaubt) {
  const gesehen = {};
  return hand(engine, pi).map((n, i) => ({ n, i, w: handWert(engine, pi, n, (gesehen[n] = (gesehen[n] ?? -1) + 1), i) })).filter(x => !erlaubt || erlaubt.includes(x.i)).sort((a, b) => a.w - b.w || b.i - a.i);
}
const tausch = (engine, pi, lv, erlaubt) => sortiert(engine, pi, erlaubt).filter(x => x.w < 42).slice(0, [1, 1, 3, 5][lv] || 1);

/** Was sucht die CPU zuerst? `spaeter` = kommt erst im nächsten Zug auf die Hand (Premonition). */
function suchWert(engine, pi, n, spaeter = false) {
  const p = plan(engine, pi), H = hand(engine, pi), da = anzahl(H, n);
  if (!p.da) {
    if (n === CROWN) return p.krone ? 4 : 130;
    if (n === ARCHITECT && !da) return !p.opfer && !p.nachlegen ? (p.krone ? 118 : 140) : !p.krone && engine.gs.currentPhase === MAIN1 && !spaeter ? 128 : 50;            // sie sucht das fehlende Teil und ist selbst ein Opfer
    if (n === QUEEN) return p.q ? 1 : p.krone && !p.alt && (p.opfer || p.nachlegen) && !spaeter ? 126 : 20;                          // frisches Opfer: nur mit der Queen auf der Hand noch in diesem Zug
    if (n === WORKER) return !p.opfer && !p.nachlegen ? 100 : 46 - 14 * da;
    if (n === ATTENDANT) return !p.opfer && !p.nachlegen ? 90 : 30;
  } else {
    if (n === QUEEN || n === CROWN) return n === CROWN && !da ? 20 : 1;
    if (n === WORKER) return (verbraucht(engine, `sparkfly-worker-steal:${pi}`) && !spaeter ? 50 : 84) - 30 * da;
    if (n === ATTENDANT) return !liegt(engine, pi, n).length && !da ? 120 : 34;
    if (n === ARCHITECT) return 62 - 24 * da;
  }
  if (n === GUARD) return 54 - 24 * da; if (n === SKA) return 48 - 24 * da;
  if (n === SUMMONING) return !da && lebende(engine, pi).some(i => !stufe(engine, pi, i, n) && (spaeter || kannAnlegen(engine, pi, i, n))) ? 66 : 6;
  if (n === PERFORMANCE) return !da && abilityHeld(engine, pi, n) >= 0 ? 52 : 14;
  if (n === FIRE) return da || giftWeg(engine, pi) ? 0 : 92;                                                                           // gemessen: mit und ohne Leitplanke die Karte mit dem größten Einfluss
  if (n === GEAR) return !da && gearZiel(engine, pi) ? 72 : 24; if (n === 'Booby Trap') return 42 - 20 * da;
  return Math.min(40, handWert(engine, pi, n, da) - 16);
}

// ── Dark Gear, Divine Gift of Fire, Worker ───────────────────────────────────

const giftWeg = (engine, pi) => !!spieler(engine, pi)._oncePerGameUsed?.has?.('divineGift');
/** Dark Gear: die gegnerische Creature, die am meisten einbringt (Ertrag, Körper für Alice, minus Preis). `null` = lohnt nicht */
function gearZiel(engine, pi, erlaubt = () => true) {
  if (erstrunde(engine, pi) || meine(engine, pi).some(c => (c.originalOwner ?? c.owner) !== pi && engine.zaehltAlsCreature(c))) return null;
  return Treffer.stand(engine, pi).filter(z => z.art === 'creature' && erlaubt(z)).map(z => {
    const c = (engine.cardInstances || []).find(x => x.id === z.id), lv = db(engine, c?.name)?.level || 0;                            // stufe-ok: „original level" bestimmt den Preis
    return { z, kosten: 5 * lv, w: 24 + Math.min(80, z.e) + 4 * lv - 1.2 * 5 * lv };
  }).filter(x => x.kosten <= gold(engine, pi) && x.w >= 24).sort((a, b) => b.w - a.w)[0] || null;
}
/** Was nähme ein Worker höchstens mit, wenn die Queen liegt? */
const besteBeute = (engine, pi) => (erstrunde(engine, pi) ? 0 : Math.max(0, ...(engine.cardInstances || []).filter(c => c && ['support', 'ability', 'area', 'surprise', 'permanent'].includes(c.zone) && (c.controller ?? c.owner) === engine.opponentOf(pi)).map(c => { try { return Ertragsbuch.verlust(engine, c); } catch { return 0; } })));

// ── Vertrag ──────────────────────────────────────────────────────────────────

/** Lilly zieht für jede gestohlene Karte: kurz vor dem leeren Deck hört das Stehlen auf. */
const deckLeer = (engine, pi, k = 1) => deck(engine, pi).length <= 1 + k && lebt(spieler(engine, pi).heroes?.[idx(engine, pi, LILLY)]);
/** Wettlauf ums leere Deck: beide verlieren beim Stehlen gleich viele Karten. Liegen wir mit kleinem Deck hinten, hilft das nur dem Gegner. */
const rennenVerloren = (engine, pi, k) => deckLeer(engine, pi, k) || (lebt(spieler(engine, pi).heroes?.[idx(engine, pi, LILLY)]) && deck(engine, pi).length <= 10 && deck(engine, pi).length <= deck(engine, engine.opponentOf(pi)).length);
/** Hält dieses Artifact das Gold fest, das gleich Hive's Crown bezahlt? */
function kroneGold(engine, pi, kosten) { const p = plan(engine, pi), k = preis(engine, CROWN) || 4; return !p.da && p.krone && (p.opfer || p.nachlegen) && (p.q || p.imDeck) && gold(engine, pi) >= k && gold(engine, pi) - kosten < k; }
const munition = (engine, pi) => meine(engine, pi).filter(c => c.turnPlayed !== engine.gs.turn && engine.zaehltAlsCreature(c)).length;
/** Gegnerische Karte auf dem Brett, die der Worker am besten nimmt. */
const workerBeute = (engine, pi, ziele) => Ertragsbuch.bestesZiel(engine, pi, ziele);

function veto(engine, pi, a) {
  const n = a?.cardName;
  if (!spieler(engine, pi) || !n) return false;
  switch (a.art) {
    case 'karte': {
      if (!OPFER.includes(n) || a.heroIdx == null) return false;
      const b = beschwoerer(engine, pi, n);
      return b.includes(a.heroIdx) && frei(engine, pi, b[0]) > frei(engine, pi, a.heroIdx);                                            // zum Hero mit den meisten freien Plätzen
    }
    case 'faehigkeitAnlegen': { const h = abilityHeld(engine, pi, n); return h !== null && a.heroIdx !== h; }
    case 'faehigkeit': {
      const lv = stufe(engine, pi, a.heroIdx, n);
      if (n === TRADE) return deck(engine, pi).length < 20 || !goldFehlt(engine, pi, [0, 5, 10, 20][lv] || 5);
      if (n === INFIL) return lv >= 3 ? rennenVerloren(engine, pi, 1) : deckLeer(engine, pi);                                          // Stufe 1 und 2: der Gegner zieht mit, sein Deck schrumpft doppelt
      if (n === CHARME && lv === 2) return rennenVerloren(engine, pi, 1);
      if (n === ALCHEMY) return kroneGold(engine, pi, [0, 8, 4, 0][lv] || 0);
      return n === LEADERSHIP && !tausch(engine, pi, lv || 1).length;
    }
    case 'heldEffekt': return n === ENIGMA && rennenVerloren(engine, pi, 2);
    case 'artefakt':
      if (n === CROWN) return plan(engine, pi).da || gratisZuerst(engine, pi);
      if (n === CHEST) return false;
      if (n === GEAR) { const g = gearZiel(engine, pi); return !g || (g.kosten > 0 && kroneGold(engine, pi, g.kosten)); }
      if (n === CHEESE && !plan(engine, pi).opfer && !plan(engine, pi).nachlegen) return false;                                        // ohne Opfer nützt das Gold für die Krone nichts
      return kroneGold(engine, pi, preis(engine, n));
    case 'kreaturEffekt': return n === QUEEN && rennenVerloren(engine, pi, sparkflies(engine, pi));
    case 'trank': return n === ELIXIR && (deck(engine, pi).length < 8 || hand(engine, pi).length >= 7);
    default: return false;
  }
}

function vorrang(engine, pi, a) {
  const n = a?.cardName;
  switch (a?.art) {
    case 'karte': {
      if (engine.gs.currentPhase !== ACTION) return 0;
      const p = plan(engine, pi);
      if (!p.da) {
        if (n === ARCHITECT) return !p.opfer || !p.krone || !p.q ? 4 : 0;
        return OPFER.includes(n) && !p.opfer ? 3 + opferWert(engine, pi, n) / 100 : 0;
      }
      if (n === ATTENDANT && !liegt(engine, pi, n).length) return 4;                                                                   // mit ihm ist die Queen ganz immun (gemessen: je öfter sie handelt, desto mehr Siege, +27 Punkte)
      if (n === WORKER && !verbraucht(engine, `sparkfly-worker-steal:${pi}`) && besteBeute(engine, pi) >= 50) return 3;              // sonst darf ein gestohlener Spell die Action sein
      return 0;
    }
    case 'faehigkeitAnlegen': return a.heroIdx === abilityHeld(engine, pi, n) ? 1 : 0;
    case 'faehigkeit': return n === INFIL ? 8 : n === CHARME ? 7 : n === ALCHEMY ? 6 : n === TRADE ? 9 : n === LEADERSHIP ? 3 : 0;
    case 'heldEffekt': return n === ENIGMA ? 9 : n === ALICE && munition(engine, pi) > 0 ? 5 : 0;
    case 'kreaturEffekt': return n === QUEEN && !erstrunde(engine, pi) && !rennenVerloren(engine, pi, sparkflies(engine, pi)) ? 9 : 0;
    case 'artefakt': return n === CHEST ? 12 : n === CROWN ? (plan(engine, pi).jetzt ? 11 : 0) : n === GEAR ? (gearZiel(engine, pi) ? 10 : 0) : n === CHEESE ? 9 : n === GLOVE ? 8 : n === WHEELS ? (hand(engine, pi).length <= 6 ? 6 : 0) : 0;
    case 'trank': return n === MAGPOT ? 7 : n === ELIXIR ? 5 : 0;
    default: return 0;
  }
}

function antwort(engine, pi, pd) {
  const art = pd?.type, titel = pd?.title || '';
  if (art === 'confirm') return titel === TRADE ? { confirmed: deck(engine, pi).length >= 20 } : undefined;
  if (art === 'optionPicker') {
    const hat = (id) => (pd.options || []).some(o => o.id === id);
    if (titel === `${QUEEN} — Declare a Type`) { const t = typWahl(engine, pi); return hat(t) ? { optionId: t } : undefined; }
    if (titel === QUEEN) { const o = ['architect', 'main', 'worker'].find(hat); return o ? { optionId: o } : undefined; }             // erst nachziehen, solange die Hand klein ist
    return undefined;
  }
  if (art === 'handPick' && titel.startsWith('Leadership Lv')) {
    const l = tausch(engine, pi, Number(titel.slice(-1)) || 1, pd.eligibleIndices).slice(0, pd.maxSelect || 1);
    return l.length ? { selectedCards: l.map(x => ({ cardName: x.n, handIndex: x.i })) } : { cancelled: true };
  }
  if (art === 'forceDiscard') { const x = sortiert(engine, pi, pd.eligibleIndices)[0]; return x ? { cardName: x.n, handIndex: x.i } : undefined; }
  if (art !== 'cardGallery') return undefined;
  const karten = pd.cards || [], namen = [...new Set(karten.map(c => c?.name).filter(Boolean))];
  if (!namen.length) return undefined;
  const nimm = (name, quelle) => { const c = karten.find(x => x.name === name && (!quelle || x.source === quelle)) || karten.find(x => x.name === name); return c ? { cardName: c.name, ...(c.source ? { source: c.source } : {}) } : undefined; };
  const beste = (wert) => nimm(namen.slice().sort((x, y) => wert(y) - wert(x))[0]);
  if (titel === CROWN) return nimm(QUEEN, hand(engine, pi).length >= 4 ? 'hand' : 'deck');                                            // eine Queen auf der Hand ist sonst nur Ballast
  if (titel === ENIGMA || titel === INFIL) return beste(n => stehlWert(engine, pi, n));
  if (titel === ARCHITECT || titel === CHEESE || titel === GLOVE || titel === MAGPOT) return beste(n => suchWert(engine, pi, n));
  if (titel === PREMONITION) return beste(n => suchWert(engine, pi, n, true));
  return undefined;
}

function ziel(engine, pi, { validTargets, config } = {}) {
  const titel = String(config?.title || config?.source || ''), l = (validTargets || []).filter(x => x && !x.ineligible && !x.wirkungslos);
  if (/Charme Lv1$/.test(titel)) {
    const zone = (t) => spieler(engine, t.owner)?.[t.type === 'equip' ? 'supportZones' : 'abilityZones']?.[t.heroIdx]?.[t.slotIdx] || [];
    const b = l.map(t => ({ t, w: leihWert(engine, pi, t.cardName, zone(t).length || 1) - (t.cardName === ALCHEMY && kroneGold(engine, pi, [0, 8, 4, 0][zone(t).length] || 0) ? 99 : 0) })).sort((x, y) => y.w - x.w)[0];
    return b && b.w > 0 ? [b.t.id] : [];
  }
  if (titel === CROWN) { const b = l.filter(t => OPFER.includes(t.cardName)).sort((x, y) => opferWert(engine, pi, y.cardName) - opferWert(engine, pi, x.cardName))[0]; return b ? [b.id] : undefined; }
  if (titel === GEAR) { const g = gearZiel(engine, pi, (z) => l.some(t => Treffer.passt(t, z))), t = g && l.find(x => Treffer.passt(x, g.z)); return t ? [t.id] : undefined; }
  if (titel === WORKER) { const b = workerBeute(engine, pi, l); return b ? [b.t.id] : undefined; }
  if (titel === ALICE) { const z = Treffer.stand(engine, pi).filter(x => l.some(t => Treffer.passt(t, x))), b = Treffer.einzel(z.map(x => (x.art === 'creature' ? { ...x, e: 0.7 * x.e, nutzen: 0.7 * x.nutzen } : x)), 50 * munition(engine, pi)), t = b && l.find(x => Treffer.passt(x, z[b.i])); return t ? [t.id] : undefined; }
  return undefined;
}

/** Performance: auf den Stapel mit dem größten Gewinn. */
function jokerPlatz(engine, pi, { cardName, heroIdx, kandidaten } = {}) {
  if (cardName !== PERFORMANCE) return undefined;
  return (kandidaten || []).map(k => { const z = (spieler(engine, pi).abilityZones?.[heroIdx] || [])[k.zoneSlot]; return { k, w: z?.length ? erhoehen(engine, pi, z[0], z.length) : -1 }; }).filter(x => x.w > 0).sort((a, b) => b.w - a.w)[0]?.k;
}

const abwurfWert = (engine, pi, n) => Math.round(handWert(engine, pi, n, Math.max(0, anzahl(hand(engine, pi), n) - 1), hand(engine, pi).indexOf(n)) - 46);

module.exports = {
  name: 'sparkfly',
  gilt, veto, vorrang, antwort, ziel, abwurfWert, jokerPlatz,
  beansprucht: (engine, pi, pd) => antwort(engine, pi, pd) !== undefined,
  // Bausteine (Tests)
  plan, opferWert, typWahl, charmeWert, leihWert, erhoehen, abilityHeld, goldFehlt, stehlWert, handWert, suchWert, kroneGold, gearZiel, besteBeute,
};
