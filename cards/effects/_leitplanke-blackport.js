// ═══════════════════════════════════════════
//  CPU-LEITPLANKE: Arthor steigt auf und schlägt mit The Spawn Mother im Takt (Structure Deck „Shadows over Blackport"; gilt für jedes Deck mit Arthor und seiner Aufstiegsform)
//
//  Mit dem Spielgestalter abgestimmt, 28.12.2026:
//   · Bills Start: Summoning Circle auf Arthor (nur eine Kopie im Deck), das Schwert auf den anderen Hero; Slippery Fridge legt beides zusammen, dann der Aufstieg (Summoning Magic 3).
//   · Der Takt danach: Aktion = Spawn Mother zurück auf die Hand, Main Phase 2 = Arthors Schlag (300), das Schwert legt sie gratis neu (100 auf alle gegnerischen Heroes). Liegt sie schon
//     auf der Hand, schlägt er gleich. Dafür bleibt bei Arthor eine Zone frei: kein zweites Schwert, keine andere Creature.
//   · Jenny vor dem Schlag; sie holt nur zurück, was niemand braucht (nie Arthors Summoning Magic oder Fighting).
//   · Divine Gift of Sacrifice: Bill relativ früh für Arthor opfern, aber nicht, solange beide noch voll sind (es gibt immer Bills volle Max-HP).
//   · Sleeping Beauty nur, wenn ein zweiter Schlag wirklich etwas bringt (Zusatz-Kill, kein geschütztes Ziel) und Arthor ihren Tod (300) übersteht.
//   · Forceful Revival holt die Mother aus der Ablage in den Takt zurück — nur im Notfall, weil teuer.
// ═══════════════════════════════════════════

'use strict';

const { loadCardEffect } = require('./_loader');
const { hasCardType } = require('./_hooks');

const KING = 'Arthor, the King of Blackport', ERBE = 'Arthor, Inheritor of the Barbarian Sword', BILL = 'Bill, the Angry Auctioneer', JENNY = 'Jenny, the Class Fairy';
const SCHWERT = 'Legendary Sword of a Barbarian King', CIRCLE = 'Summoning Circle', FRIDGE = 'Slippery Fridge', MOTHER = 'The Spawn Mother', BEAUTY = 'Sleeping Beauty', VINEPIRE = 'Vinepire';
const GATHERING = 'Graveyard Gathering', CHEESE = 'Nerdy Cheese', VOICE = 'Voice in your Head', GIFT = 'Divine Gift of Sacrifice', TRIAL = 'Trial of Coolness', DISGUISE = 'Perfect Disguise', ANKH = 'Golden Ankh';
const REVIVAL = 'Forceful Revival', RIVER = 'Jump in the River', BOOMERANG = 'Boomerang', CHEST = 'Treasure Chest', JUICE = 'Juice';
const SM = 'Summoning Magic', FI = 'Fighting', MA = 'Magic Arts', DECAY = 'Decay Magic', TRADE = 'Trade', WEALTH = 'Wealth';
const SCHLAG = 300, FLAECHE = 100, MAIN1 = 2, ACTION = 3;

const spieler = (engine, pi) => engine.gs.players[pi];
const hand = (engine, pi) => spieler(engine, pi).hand || [];
const deck = (engine, pi) => spieler(engine, pi).mainDeck || [];
const ablage = (engine, pi) => spieler(engine, pi).discardPile || [];
const anzahl = (l, n) => (l || []).reduce((k, c) => k + (c === n ? 1 : 0), 0);
const lebt = (h) => !!h?.name && h.hp > 0;
const handelt = (h) => lebt(h) && !h.statuses?.frozen && !h.statuses?.stunned && !h.statuses?.negated;
const gegner = (engine, pi) => engine.opponentOf(pi);
const db = (engine, n) => engine._getCardDB()[n];
const verbraucht = (engine, key) => engine.gs.hoptUsed?.[key] === engine.gs.turn;
const arthorIdx = (engine, pi) => (spieler(engine, pi).heroes || []).findIndex(h => h?.name === KING || h?.name === ERBE);
const idx = (engine, pi, name) => (spieler(engine, pi).heroes || []).findIndex(h => h?.name === name);
const stufe = (engine, pi, hi, name) => (spieler(engine, pi).abilityZones?.[hi] || []).find(z => z?.[0] === name)?.length || 0;
const zonen = (engine, pi, hi) => (spieler(engine, pi).supportZones?.[hi] || [[], [], []]).slice(0, 3);
const freieZonen = (engine, pi, hi) => zonen(engine, pi, hi).filter(z => !(z || []).length).length;
const traegt = (engine, pi, hi, n) => zonen(engine, pi, hi).some(z => (z || []).includes(n));
const freieAbility = (engine, pi, hi) => { const z = spieler(engine, pi).abilityZones?.[hi] || []; return [0, 1, 2].filter(i => !(z[i] || []).length).length; };
const kannAnlegen = (engine, pi, n, hi) => { try { return hi >= 0 && !spieler(engine, pi).abilityGivenThisTurn?.[hi] && stufe(engine, pi, hi, n) < 3 && !!engine.canAttachAbilityToHero(pi, n, hi); } catch { return false; } };

function gilt(engine, pi) {
  const ps = engine.gs?.players?.[pi];
  return !!ps && (ps.heroes || []).some(h => h?.name === KING || h?.name === ERBE) && [...(ps.mainDeck || []), ...(ps.hand || []), ...(ps.discardPile || []), ...(ps.heroes || []).map(h => h?.name)].includes(ERBE);
}

/** Wie steht es um Arthor? */
function lage(engine, pi) {
  const ps = spieler(engine, pi), A = arthorIdx(engine, pi), h = ps.heroes?.[A], lebend = lebt(h);
  const auf = lebend && h.name === ERBE, king = lebend && h.name === KING;
  const fehlt = king ? [CIRCLE, SCHWERT].filter(n => !traegt(engine, pi, A, n)) : [];
  const erbe = hand(engine, pi).includes(ERBE);
  return { A, h, lebend, auf, king, fehlt, erbe, bereit: king && !fehlt.length && erbe };
}
/** Liegt `n` bei einem anderen eigenen Hero, von dem Slippery Fridge es zu Arthor bringen kann? */
const beiAnderem = (engine, pi, n, A) => [0, 1, 2].some(i => i !== A && traegt(engine, pi, i, n));

// ── Der Takt ─────────────────────────────────────────────────────────────────

function schlagOffen(engine, pi) {
  const l = lage(engine, pi), g = gegner(engine, pi);
  if (!l.auf || !handelt(l.h) || verbraucht(engine, `hero-effect:${ERBE}:${pi}:${l.A}`) || engine.gs.firstTurnProtectedPlayer === g) return false;
  try { return !!engine.heroKannAngreifen(pi, l.A, pi, { name: ERBE }); } catch { return true; }
}
const flaecheOffen = (engine, pi) => !verbraucht(engine, `spawn-mother-aoe:${pi}`);
/** Legt das Schwert beim nächsten Schlag die Mother von der Hand (Zone, Stufe 3)? */
function mutterFolgt(engine, pi) {
  const l = lage(engine, pi);
  return l.auf && hand(engine, pi).includes(MOTHER) && traegt(engine, pi, l.A, SCHWERT) && stufe(engine, pi, l.A, SM) >= 3 && freieZonen(engine, pi, l.A) > 0;
}
/** Eine wache Mother, die mit der Aktion auf die Hand zurück kann und danach über das Schwert wieder ins Feld kommt. */
function mutterZurueck(engine, pi) {
  const l = lage(engine, pi), ps = spieler(engine, pi);
  if (!l.auf || !schlagOffen(engine, pi) || !flaecheOffen(engine, pi) || !traegt(engine, pi, l.A, SCHWERT) || stufe(engine, pi, l.A, SM) < 3) return null;
  if (mutterFolgt(engine, pi)) return null;                                                                                       // schon auf der Hand mit freier Zone: gleich schlagen
  if ((ps.heroesActedThisTurn || []).length || engine.gs.currentPhase > ACTION || engine.areActionsBlocked?.(pi)) return null;
  return engine.cardInstances.find(c => c.name === MOTHER && c.zone === 'support' && !c.faceDown && c.owner === pi && (c.controller ?? c.owner) === pi
    && (c.heroIdx === l.A || freieZonen(engine, pi, l.A) > 0) && !engine.beschwoerungsSchlaf(c) && engine.creatureEffectStillAvailable(c)) || null;
}

// ── Schlagziele ──────────────────────────────────────────────────────────────

const geschuetzt = (h) => !!(h.statuses?.shielded || h.statuses?.immune);
function gegnerHelden(engine, pi) {
  const out = [];
  engine.gs.players.forEach((ps, s) => (ps.heroes || []).forEach((h, hi) => { if (lebt(h) && engine.heroSideOf(s, h) !== pi) out.push({ s, hi, rest: h.hp, schild: !!h.statuses?.shielded, tabu: !!h.statuses?.immune }); }));
  return out;
}
/** Wert eines 300er-Schlags auf ein Ziel mit `hp`, wenn danach noch `folge` Schaden auf alle gegnerischen Heroes fällt. */
function heldWert(hp, folge) {
  if (hp <= folge) return 20;                                                                                                    // fällt ohnehin
  if (hp <= SCHLAG + folge) return 400 + Math.min(200, hp / 3);
  return 150 + 60 * SCHLAG / hp;
}
/** Eine Runde Schläge auf die gegnerischen Heroes, gierig: { kills, wert } — für die Frage, was ein zweiter Schlag bringt. */
function runde(helden, schlaege, folge) {
  const L = helden.map(x => ({ ...x }));
  let wert = 0, kills = 0;
  for (let k = 0; k < schlaege; k++) {
    const z = L.filter(x => x.rest > 0 && !x.tabu).map(x => ({ x, w: x.schild ? 30 : heldWert(x.rest, folge) })).sort((a, b) => b.w - a.w)[0];
    if (!z) break;
    if (z.x.schild) z.x.schild = false; else { wert += Math.min(SCHLAG, z.x.rest); z.x.rest -= SCHLAG; }
  }
  for (const x of L) if (x.rest > 0 && !x.tabu && !x.schild) { wert += Math.min(folge, x.rest); x.rest -= folge; }
  for (const x of L) if (x.rest <= 0) kills++;
  return { kills, wert };
}
const imTakt = (engine, pi) => hand(engine, pi).includes(MOTHER) || engine.cardInstances.some(c => c.name === MOTHER && c.zone === 'support' && (c.controller ?? c.owner) === pi);
/** Was bringt ein zweiter Schlag im Zug? Kills zählen, Schaden auf Geschützte nicht. */
function zweiterSchlag(engine, pi) {
  const H = gegnerHelden(engine, pi), f = imTakt(engine, pi) ? FLAECHE : 0, a = runde(H, 1, f), b = runde(H, 2, f);
  return { kills: b.kills - a.kills, wert: b.wert - a.wert };
}
/** Lohnt Sleeping Beauty (an Arthor gebunden)? Zusatz-Kill und Schaden gegen die 300, die ihr Tod ihn kostet. */
function beautyWert(engine, pi) {
  const l = lage(engine, pi);
  if (!l.lebend || !(l.auf || l.bereit)) return 0;
  const hp = l.h.hp + (l.auf ? 0 : 150);
  if (hp <= SCHLAG) return 0;                                                                                                    // ihr Tod wäre auch seiner
  const z = zweiterSchlag(engine, pi), risiko = hp <= SCHLAG + 150 ? 110 : hp <= 600 ? 60 : 30;
  return Math.max(0, z.kills * 160 + z.wert * 0.25 - risiko);
}
function schlagZiel(engine, pi, ziele) {
  const folge = mutterFolgt(engine, pi) && flaecheOffen(engine, pi) ? FLAECHE : 0;
  const wert = (t) => {
    if (t.type === 'hero') {
      const h = engine.gs.players[t.owner]?.heroes?.[t.heroIdx];
      if (!lebt(h) || engine.heroSideOf(t.owner, h) === pi) return -1;
      if (h.statuses?.immune) return 0;
      return h.statuses?.shielded ? 25 : heldWert(h.hp, folge);
    }
    const c = t.cardInstance || engine.cardInstances.find(x => x.zone === 'support' && x.owner === t.owner && x.heroIdx === t.heroIdx && x.zoneSlot === t.slotIdx);
    if (!c || (c.controller ?? c.owner) === pi) return -1;
    let w = 40; try { w = engine.kreaturWert(c); } catch { /* Mittelwert */ }
    const hp = c.counters?.currentHp ?? db(engine, c.name)?.hp ?? 50;
    return hp <= SCHLAG ? w : w * 0.3;
  };
  const best = (ziele || []).map(t => ({ t, w: wert(t) })).filter(x => x.w >= 0).sort((a, b) => b.w - a.w)[0];
  return best ? [best.t.id] : undefined;
}
/** Beendet ein sofortiger Schlag die Partie? */
const schlagGewinnt = (engine, pi) => { const H = gegnerHelden(engine, pi); return H.length === 1 && !H[0].tabu && !H[0].schild && H[0].rest <= SCHLAG; };

// ── Jenny ────────────────────────────────────────────────────────────────────

/** Muss diese Ability liegen bleiben? */
function bleibt(engine, pi, hi, n) {
  const l = lage(engine, pi), H = hand(engine, pi);
  if (hi === l.A && l.lebend && (n === SM || n === FI)) return true;
  if (n === DECAY && !einmalWeg(engine, pi, 'divineGift') && (H.includes(GIFT) || deck(engine, pi).includes(GIFT))) return hi === l.A || !stufe(engine, pi, l.A, DECAY);   // für Divine Gift
  if (n === MA && l.king && !l.erbe) return ![0, 1, 2].some(i => i < hi && stufe(engine, pi, i, MA) > 0);                        // für Graveyard Gathering
  if (n === SM && H.includes(TRIAL)) return ![0, 1, 2].some(i => i < hi && i !== l.A && stufe(engine, pi, i, SM) > 0);
  return false;
}
const KRAM = new Set(['Diplomacy', 'Friendship', TRADE, WEALTH, DECAY, MA]);
/** Fehlt für den Aufstieg noch etwas, das weder auf der Hand ist noch mit Slippery Fridge oder einer Suche zu holen? */
function teilFehlt(engine, pi) {
  const l = lage(engine, pi), H = hand(engine, pi);
  if (!l.king) return false;
  return (!l.erbe && !H.includes(GATHERING)) || l.fehlt.some(n => !H.includes(n) && !(H.includes(FRIDGE) && beiAnderem(engine, pi, n, l.A)));
}
/** Welche Ability-Stapel holt Jenny? So viele, wie am Zugende Kram zum Abwerfen da ist — die gezogenen Karten bleiben. */
function jennyWahl(engine, pi, ziele) {
  const H = hand(engine, pi), gut = H.filter(n => behalten(engine, pi, n) >= 30).length;
  let platz = Math.min(teilFehlt(engine, pi) ? 8 : 8 - gut, deck(engine, pi).length - 8);                                      // ohne Aufstieg geht nichts: dann so tief graben wie möglich
  const rang = (n) => (n === 'Diplomacy' || n === 'Friendship' ? 0 : n === TRADE ? 1 : KRAM.has(n) ? 2 : 3);
  const wahl = [];
  for (const t of (ziele || []).filter(t => t.type === 'ability' && t.owner === pi && !bleibt(engine, pi, t.heroIdx, t.cardName)).sort((a, b) => rang(a.cardName) - rang(b.cardName))) {
    const k = stufe(engine, pi, t.heroIdx, t.cardName) || 1;
    if (platz <= 0) break;
    wahl.push(t.id); platz -= k;
  }
  return wahl;
}
const jennyLohnt = (engine, pi) => {
  const ziele = [0, 1, 2].flatMap(hi => (spieler(engine, pi).abilityZones?.[hi] || []).map((z, si) => (z?.length && lebt(spieler(engine, pi).heroes?.[hi]) ? { type: 'ability', id: `${hi}-${si}`, owner: pi, heroIdx: hi, cardName: z[0] } : null)).filter(Boolean));
  return jennyWahl(engine, pi, ziele).length > 0;
};

// ── Divine Gift, Schutz, Artefakte ───────────────────────────────────────────

/** Wen opfern? Bill, sobald er oder Arthor nicht mehr voll ist; Jenny nur im Notfall. -1 = niemanden. */
function opfer(engine, pi) {
  const l = lage(engine, pi), ps = spieler(engine, pi), B = idx(engine, pi, BILL), J = idx(engine, pi, JENNY);
  if (!l.lebend) return -1;
  const b = ps.heroes[B], j = ps.heroes[J], max = (h) => h.maxHp || h.hp;
  if (lebt(b)) {
    if (l.king && l.fehlt.some(n => traegt(engine, pi, B, n))) return -1;                                                        // er trägt noch ein Teil
    if (!lebt(j)) return l.h.hp <= 350 || b.hp <= 200 ? B : -1;                                                                  // sonst stünde Arthor ohne Ablenkung da
    return b.hp < max(b) || l.h.hp < max(l.h) ? B : -1;
  }
  return lebt(j) && l.h.hp <= 250 && !(l.king && l.fehlt.some(n => traegt(engine, pi, J, n))) ? J : -1;
}
const opferGut = (engine, pi) => opfer(engine, pi) >= 0;
const einmalWeg = (engine, pi, key) => !!spieler(engine, pi)._oncePerGameUsed?.has(key);
const fridgeGut = (engine, pi) => { const l = lage(engine, pi); return l.king && l.fehlt.some(n => beiAnderem(engine, pi, n, l.A)) && freieZonen(engine, pi, l.A) > 0; };
/** Welchen Magic-Arts-Spell soll Nerdy Cheese holen? (Er löscht eine Kopie und sucht eine zweite.) */
function cheeseWahl(engine, pi) {
  const l = lage(engine, pi), H = hand(engine, pi), D = deck(engine, pi);
  if (l.king && !l.erbe && !H.includes(GATHERING) && anzahl(D, GATHERING) >= 2 && D.includes(ERBE)) return GATHERING;
  if (l.auf && !H.includes(VOICE) && anzahl(D, VOICE) >= 2) return VOICE;
  return null;
}
/** Was soll Boomerang holen? `null` = nichts Wichtiges. */
function boomerangWahl(engine, pi, namen = ablage(engine, pi)) {
  const l = lage(engine, pi), H = hand(engine, pi), ps = spieler(engine, pi);
  const fehlt = l.fehlt.filter(n => !H.includes(n) && !beiAnderem(engine, pi, n, l.A));
  const reihe = [...fehlt, ...(fridgeGut(engine, pi) && !H.includes(FRIDGE) ? [FRIDGE] : []), ...(ankhGut(engine, pi) && !H.includes(ANKH) ? [ANKH] : []),
    ...(cheeseWahl(engine, pi) && !H.includes(CHEESE) ? [CHEESE] : []), ...((ps.gold || 0) < 10 ? [CHEST] : [])];
  return reihe.find(n => namen.includes(n)) || null;
}
/** Golden Ankh nur für Arthors Aufstiegsform: ein Schlag mehr. */
function ankhGut(engine, pi) { const h = spieler(engine, pi).heroes?.[arthorIdx(engine, pi)]; return h?.name === ERBE && !(h.hp > 0); }
function vinepireGut(engine, pi, hi) {
  const l = lage(engine, pi);
  return hi === l.A && l.auf && l.h.hp <= 350 && !imTakt(engine, pi) && freieZonen(engine, pi, l.A) > 0;
}
/** Forceful Revival: die Mother nur, wenn keine mehr im Takt ist; Sleeping Beauty (darf sofort wirken), wenn der zweite Schlag heute noch etwas bringt. */
function revivalWahl(engine, pi, namen) {
  const l = lage(engine, pi);
  if (!l.auf) return null;
  if (namen.includes(MOTHER) && !imTakt(engine, pi)) return MOTHER;
  const z = zweiterSchlag(engine, pi);
  if (namen.includes(BEAUTY) && !verbraucht(engine, `sleeping-beauty-hard:${pi}`) && l.h.hp > SCHLAG && (z.kills > 0 || beautyWert(engine, pi) > 0)) return BEAUTY;
  return null;
}
const revivalNamen = (engine, pi) => { const f = Math.max(0, ...[0, 1, 2].filter(i => lebt(spieler(engine, pi).heroes?.[i])).map(i => stufe(engine, pi, i, FI))); return ablage(engine, pi).filter(n => (n === MOTHER && f >= 3) || ((n === BEAUTY || n === VINEPIRE) && f >= 1)); };

// ── Hand ─────────────────────────────────────────────────────────────────────

function behalten(engine, pi, n) {
  const l = lage(engine, pi), H = hand(engine, pi), da = anzahl(H, n), nte = (...w) => w[Math.min(da, w.length) - 1] ?? w[0];
  const sucht = l.king && !l.erbe;
  switch (n) {
    case ERBE: return l.king ? nte(100, 12) : 3;
    case GATHERING: return sucht ? nte(85, 20) : 4;
    case CHEESE: return cheeseWahl(engine, pi) ? nte(sucht ? 70 : 34, 12) : 6;
    case FRIDGE: return fridgeGut(engine, pi) ? nte(88, 10) : 7;
    case SCHWERT: return l.fehlt.includes(n) && !beiAnderem(engine, pi, n, l.A) ? nte(86, 8) : l.fehlt.includes(n) ? 45 : 5;
    case CIRCLE: return l.fehlt.includes(n) ? 95 : 5;
    case MOTHER: return l.lebend ? nte(92, 48, 24) : 20;
    case VOICE: return l.auf ? nte(56, 24) : nte(36, 14);
    case BEAUTY: return beautyWert(engine, pi) > 0 ? nte(64, 22) : nte(33, 14);
    case VINEPIRE: return nte(26, 10);
    case TRIAL: return 66;
    case GIFT: return einmalWeg(engine, pi, 'divineGift') ? 1 : nte(68, 4);
    case RIVER: return l.lebend && stufe(engine, pi, l.A, FI) >= 1 ? nte(60, 32) : nte(37, 18);
    case DISGUISE: return einmalWeg(engine, pi, 'perfectDisguise') ? 1 : 52;
    case CHEST: return 40; case ANKH: return nte(31, 12); case BOOMERANG: return nte(28, 10); case JUICE: return nte(23, 11);
    case REVIVAL: return revivalWahl(engine, pi, revivalNamen(engine, pi)) ? 50 : nte(25, 9);
    case SM: return l.king && anzahl(deck(engine, pi), SM) < 3 ? 60 : nte(24, 19, 9);
    case FI: return l.lebend && stufe(engine, pi, l.A, FI) < 2 ? nte(50, 38, 14) : 15;
    default: return KRAM.has(n) ? 16 - H.indexOf(n) * 0.1 : 30;
  }
}

// ── Vertrag ──────────────────────────────────────────────────────────────────

function veto(engine, pi, a) {
  const n = a?.cardName, ps = spieler(engine, pi);
  if (!ps || !n) return false;
  const l = lage(engine, pi), H = hand(engine, pi), ph = engine.gs.currentPhase;
  switch (a.art) {
    case 'heldEffekt':
      if (n === ERBE) return ph === MAIN1 && !schlagGewinnt(engine, pi) && !!mutterZurueck(engine, pi);                          // erst die Mother auf die Hand, dann schlagen
      return n === JENNY && !jennyLohnt(engine, pi);
    case 'faehigkeitAnlegen': {
      if (n === FI && l.lebend && a.heroIdx !== l.A) return kannAnlegen(engine, pi, FI, l.A);
      if (n === SM && l.king && anzahl(deck(engine, pi), SM) < 3) return a.heroIdx !== l.A && kannAnlegen(engine, pi, SM, l.A);
      if (a.heroIdx !== l.A || !l.lebend || n === FI || n === SM) return false;
      const platz = (stufe(engine, pi, l.A, SM) ? 0 : 1) + (stufe(engine, pi, l.A, FI) ? 0 : 1);                                 // für Summoning Magic und Fighting frei halten
      return freieAbility(engine, pi, l.A) <= platz && !stufe(engine, pi, l.A, n);
    }
    case 'faehigkeit': return n === TRADE && !(l.king && (ps.gold || 0) < 4 && (fridgeGut(engine, pi) && H.includes(FRIDGE)));   // 5 Karten vom Deck sind teurer als 5 Gold
    case 'karte':
      if (n === MOTHER) return a.heroIdx !== l.A || !l.auf || schlagOffen(engine, pi) || !flaecheOffen(engine, pi);              // das Schwert legt sie gratis
      if (n === BEAUTY) return a.heroIdx === l.A || !(beautyWert(engine, pi) > 0);
      if (n === VINEPIRE) return !vinepireGut(engine, pi, a.heroIdx);
      if (n === GATHERING) return !l.king || l.erbe;
      if (n === VOICE) return H.length >= 6;
      if (n === GIFT) return !opferGut(engine, pi) || opfer(engine, pi) === l.A;
      if (n === TRIAL) return !l.lebend || a.heroIdx === l.A;
      if (n === REVIVAL) return !revivalWahl(engine, pi, revivalNamen(engine, pi));
      return false;
    case 'artefakt':
      if (n === FRIDGE) return !fridgeGut(engine, pi);
      if (n === CHEESE) return !cheeseWahl(engine, pi);
      if (n === ANKH) return !ankhGut(engine, pi) || ph !== MAIN1;
      if (n === DISGUISE) return !(l.auf || l.bereit);
      if (n === SCHWERT || n === CIRCLE) return !l.fehlt.includes(n);
      if (n === BOOMERANG) return !boomerangWahl(engine, pi) || (ph === MAIN1 && H.some(c => c !== BOOMERANG && !artefaktUnnuetz(engine, pi, c)));
      return false;
    case 'ausruesten': return (n === SCHWERT || n === CIRCLE) && a.heroIdx !== l.A;
    default: return false;
  }
}
/** Liegt in der Hand noch ein Artefakt, das Boomerang (danach Artefakt-Sperre) blockieren würde? */
function artefaktUnnuetz(engine, pi, n) {
  const cd = db(engine, n);
  if (!cd || !hasCardType(cd, 'Artifact') || String(cd.subtype || '').toLowerCase() === 'reaction' || (cd.cost || 0) > (spieler(engine, pi).gold || 0)) return true;
  return veto(engine, pi, { art: 'artefakt', cardName: n });
}

function vorrang(engine, pi, a) {
  const n = a?.cardName, l = lage(engine, pi);
  switch (a?.art) {
    case 'heldEffekt': return n === JENNY ? 10 : n === ERBE && schlagOffen(engine, pi) ? 5 : 0;
    case 'kreaturAktion': return n === MOTHER && mutterZurueck(engine, pi)?.id === a.inst?.id ? 900 : 0;
    case 'kreaturEffekt': return n === BEAUTY ? 5 : 0;
    case 'karte': {
      if (n === GATHERING) return l.king && !l.erbe ? 80 : 0;
      if (n === VOICE) return hand(engine, pi).length <= 5 ? 50 : 0;
      if (n === GIFT) return opferGut(engine, pi) ? 40 : 0;
      if (n === TRIAL) return l.auf || l.bereit ? 300 : 0;
      if (n === BEAUTY) { const w = beautyWert(engine, pi); return w > 0 ? 10 + w : 0; }
      if (n === REVIVAL) return 60;
      return n === MOTHER ? 100 : 0;
    }
    case 'artefakt': return { [CHEST]: 20, [FRIDGE]: 18, [SCHWERT]: 16, [CIRCLE]: 16, [CHEESE]: 14, [ANKH]: 15, [DISGUISE]: 8, [BOOMERANG]: 2 }[n] || 0;
    default: return 0;
  }
}

function antwort(engine, pi, pd) {
  const t = pd?.type, titel = pd?.title || '', karten = pd?.cards || [];
  const gib = (n) => { const c = n && karten.find(x => x.name === n); return c ? { cardName: c.name, ...(c.source ? { source: c.source } : {}) } : undefined; };
  if (titel === BILL && t === 'cardGalleryMulti') { const l = [CIRCLE, SCHWERT].filter(n => karten.some(c => c.name === n)); return l.length === 2 ? { selectedCards: l } : undefined; }
  if (titel === 'Ascension Bonus' && t === 'optionPicker') {
    const o = (pd.options || []).find(x => x.label === SM || String(x.label || '').includes(SM));
    return o && stufe(engine, pi, arthorIdx(engine, pi), SM) < 3 ? { optionId: String(o.id) } : undefined;
  }
  if (titel === JENNY && t === 'optionPicker') { const o = (pd.options || []).at(-1); return o ? { optionId: String(o.id) } : undefined; }
  if (titel === MOTHER && t === 'optionPicker') {
    const wert = (eigen) => engine.cardInstances.filter(c => c.zone === 'support' && !c.faceDown && c.name !== MOTHER && ((c.controller ?? c.owner) === pi) === eigen && engine.istTarget(c) && (c.counters?.currentHp ?? 999) <= FLAECHE)
      .reduce((k, c) => { let w = 40; try { w = engine.kreaturWert(c); } catch { /* Mittelwert */ } return k + w; }, 0);
    const eigene = (spieler(engine, pi).heroes || []).filter(lebt).reduce((k, h) => k + (h.hp <= FLAECHE ? 500 : geschuetzt(h) ? 0 : 45), 0);
    return { optionId: wert(false) > wert(true) + eigene ? 'all' : 'opp' };
  }
  if (titel === CHEESE && t === 'cardGallery') return gib(cheeseWahl(engine, pi));
  if (titel === BOOMERANG && t === 'cardGallery') return gib(boomerangWahl(engine, pi, karten.map(c => c.name)));
  if (titel === REVIVAL && t === 'cardGallery') return gib(revivalWahl(engine, pi, karten.map(c => c.name)));
  if (t === 'heroAction' && /^Summon /.test(titel) && String(pd.description || '').includes(SCHWERT)) {
    const l = lage(engine, pi), da = pd.eligibleCards || [];
    const n = da.includes(MOTHER) && flaecheOffen(engine, pi) ? MOTHER : da.includes(VINEPIRE) && vinepireGut(engine, pi, l.A) ? VINEPIRE : null;
    const slot = zonen(engine, pi, l.A).findIndex(z => !(z || []).length);
    return n && slot >= 0 && !(pd._bereitsVersucht || []).includes(n) ? { cardName: n, handIndex: hand(engine, pi).indexOf(n), zoneSlot: slot } : { cancelled: true };
  }
  if (t === 'forceDiscard') {
    const H = hand(engine, pi), x = (pd.eligibleIndices || H.map((_, i) => i)).map(i => ({ i, n: H[i] })).filter(y => y.n != null).sort((p, q) => behalten(engine, pi, p.n) - behalten(engine, pi, q.n))[0];
    return x ? { cardName: x.n, handIndex: x.i } : undefined;
  }
  return undefined;
}

function ziel(engine, pi, { validTargets, config } = {}) {
  const titel = config?.title || '', A = arthorIdx(engine, pi), Z = validTargets || [];
  const eigen = (hi) => { const t = hi >= 0 && Z.find(x => x.type === 'hero' && x.owner === pi && x.heroIdx === hi); return t ? [t.id] : undefined; };
  if (titel === ERBE) return schlagZiel(engine, pi, Z);
  if (titel === JENNY) return jennyWahl(engine, pi, Z);
  if (titel === GIFT) return /sacrifice\.$/.test(config.description || '') ? eigen(opfer(engine, pi)) : eigen(A);
  if (titel === BEAUTY || titel === TRIAL || titel === DISGUISE || titel === ANKH) return eigen(A);
  if (titel === BILL) return eigen(A);
  return undefined;
}

module.exports = {
  name: 'blackport',
  gilt, veto, vorrang, antwort, ziel,
  beansprucht: (engine, pi, pd) => antwort(engine, pi, pd) !== undefined,
  // Bausteine (Tests)
  lage, mutterZurueck, mutterFolgt, zweiterSchlag, beautyWert, schlagZiel, jennyWahl, opfer, cheeseWahl, boomerangWahl, revivalWahl, behalten, runde,
};
