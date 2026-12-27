// ═══════════════════════════════════════════
//  CPU-LEITPLANKE: Soul Shards aus der Ablage (Structure Deck „Parts of the Soul": Magenta, Thep, Alice; gilt für jedes Deck mit ≥ 4 verschiedenen Soul Shards)
//
//  Spielplan (mit dem Spielgestalter abgestimmt, 27.12.2026):
//   · Jeden Zug zwei Rückholer: Necromancy (einmal je Zug für alle Heroes zusammen) und Thep; Khet und Ka hängen je eine weitere Creature an. Welche Shards, in welcher
//     Reihenfolge und bei welchem Hero, rechnet `plane` durch (Wert der Effekte, nicht ihre Zahl). Necromancy braucht die Stufe UND Summoning Magic desselben Heroes, Thep nichts —
//     er darf aber nur holen, was schon vor dem Zug in der Ablage lag, und braucht eine freie Zone.
//   · Magenta: Glass of Marbles und Mystery Box sind sehr gute, aber nicht automatisch die besten Karten — ein fehlendes Sekhem oder (früh) Ren in der Ablage kann mehr wert sein.
//   · Sandy Blob ist die wichtigste Aktion und liegt VOR der Kette. Gold (Adventurousness) nur, wenn es gebraucht wird. Creatures ohne Effekt sind Körper für Alice, solange sie lebt.
//   · Book of Doom darf eigene Shards treffen (Zone frei, Shard zurück in die Ablage) — erst NACH Alices Aktivierung.
//   · Summoning Magic bis 3, Necromancy nur bis 2. Shut hört auf, wenn das Deck unter 10 fiele und der Gegner noch mehr als 10 Karten hat (steht in der Karte).
//   · Golden Ankh holt Alice für einen vollen Schlag zurück, wenn genug Creatures liegen.
// ═══════════════════════════════════════════

'use strict';

const { isSoulShard } = require('./_soul-shards-shared');
const { hasCardType } = require('./_hooks');

const [IB, KA, KHET, REN, SEKHEM, SHUT] = ['Ib', 'Ka', 'Khet', 'Ren', 'Sekhem', 'Shut'].map(n => `Soul Shard ${n}`);
const BLOB = 'Sandy Blob', MAGENTA = 'Cute Nerd Magenta', THEP = 'Thep, the Court Scribe', ALICE = 'Alice, the Puppeteer Girl';
const NECRO = 'Necromancy', SM = 'Summoning Magic', ADV = 'Adventurousness', GLASS = 'Glass of Marbles', BOX = 'Mystery Box', DOOM = 'Book of Doom', CHEST = 'Treasure Chest', CHEESE = 'Cute Cheese', ANKH = 'Golden Ankh', RESUS = 'Resuscitation Potion';
const MAIN1 = 2, MAIN2 = 4;

const spieler = (engine, pi) => engine.gs.players[pi];
const hand = (engine, pi) => spieler(engine, pi).hand || [];
const deck = (engine, pi) => spieler(engine, pi).mainDeck || [];
const ablage = (engine, pi) => spieler(engine, pi).discardPile || [];
const anzahl = (l, n) => (l || []).reduce((k, c) => k + (c === n ? 1 : 0), 0);
const lebt = (h) => !!h?.name && h.hp > 0;
const handelt = (h) => lebt(h) && !h.statuses?.frozen && !h.statuses?.stunned && !h.statuses?.negated;
const idx = (engine, pi, name) => (spieler(engine, pi).heroes || []).findIndex(h => h?.name === name);
const held = (engine, pi, name) => spieler(engine, pi).heroes?.[idx(engine, pi, name)];
const freie = (engine, pi, hi) => (spieler(engine, pi).supportZones?.[hi] || [[], [], []]).slice(0, 3).filter(z => !(z || []).length).length;
const stufe = (engine, pi, hi, name) => (spieler(engine, pi).abilityZones?.[hi] || []).find(z => z?.[0] === name)?.length || 0;
const istCreature = (engine, n) => { const cd = engine._getCardDB()[n]; return !!cd && hasCardType(cd, 'Creature') && (cd.subtype || '').toLowerCase() !== 'surprise'; };
const eigene = (engine, pi) => engine.cardInstances.filter(c => c.zone === 'support' && !c.faceDown && (c.controller ?? c.owner) === pi && (() => { const cd = engine.getEffectiveCardData(c) || engine._getCardDB()[c.name]; return !!cd && hasCardType(cd, 'Creature'); })());
const aktionFrei = (engine, pi) => { try { return engine.gs.currentPhase < MAIN2 && !engine.mainActionSpent(pi); } catch { return engine.gs.currentPhase < MAIN2; } };
const gegner = (engine, pi) => engine.heroesControlledBy(engine.opponentOf(pi)).filter(x => lebt(x.hero));
const heldFrei = (engine, pi, name) => { const hi = idx(engine, pi, name), u = engine.gs.hoptUsed || {}, t = engine.gs.turn; return hi >= 0 && handelt(held(engine, pi, name)) && u[`hero-effect:${name}:${pi}:${hi}`] !== t && u[`hero-effect:${name}:${pi}`] !== t; };
const blobAktiv = (engine, pi) => eigene(engine, pi).filter(c => c.name === BLOB && !engine.isCreatureEffectSuppressed(c)).length;

function gilt(engine, pi) {
  const ps = engine.gs?.players?.[pi];
  return !!ps && new Set([...(ps.mainDeck || []), ...(ps.hand || [])].filter(n => isSoulShard(n))).size >= 4;
}

/** Heroes, die Creature `n` aus der Hand beschwören könnten. */
function wirte(engine, pi, n, pile = null) {
  const cd = engine._getCardDB()[n], ps = spieler(engine, pi);
  return (ps.heroes || []).map((_, i) => i).filter(i => {
    if (!handelt(ps.heroes[i]) || !freie(engine, pi, i)) return false;
    try { return !!engine.heroMeetsLevelReq(pi, i, cd, pile ? { pileSide: pile } : undefined); } catch { return false; }
  });
}
/** Schaden, den Alice jetzt (bzw. wiederbelebt) macht: 50 je Creature, die nicht diesen Zug kam. */
const aliceSchaden = (engine, pi) => 50 * eigene(engine, pi).filter(c => c.turnPlayed !== engine.gs.turn).length;

// ── Wert von Schaden und Effekten ────────────────────────────────────────────

/** Bester Nutzen von `d` Schaden an einem gegnerischen Hero (Liste der HP). */
function schadenWert(hps, d) {
  let best = 0;
  for (const hp of hps) if (hp > 0) best = Math.max(best, hp <= d ? hp * 0.4 + 95 + (hps.filter(x => x > 0).length === 1 ? 5000 : 0) : d * (0.42 + 0.12 * (1 - Math.min(1, (hp - d) / 400))));
  return best;
}
function triff(hps, d) {
  let i = -1, w = -1;
  hps.forEach((hp, k) => { if (hp > 0) { const x = schadenWert([hp], d); if (x > w) { w = x; i = k; } } });
  if (i < 0) return 0;
  const v = schadenWert(hps, d); hps[i] = Math.max(0, hps[i] - d);
  return v;
}

// ── Ketten-Planer ────────────────────────────────────────────────────────────

/** Abbild für die Kette dieses Zuges. */
function lage(engine, pi, { ohne = [] } = {}) {
  const gs = engine.gs, ps = spieler(engine, pi), D = ablage(engine, pi), E = eigene(engine, pi), T = idx(engine, pi, THEP);
  let alt = []; try { alt = engine.ablageAlteEintraege(pi); } catch { alt = []; }
  const disc = {}, altZ = {}; D.forEach((n, i) => { if (istCreature(engine, n)) { disc[n] = (disc[n] || 0) + 1; if (alt[i]) altZ[n] = (altZ[n] || 0) + 1; } });
  const dk = {}; for (const n of deck(engine, pi)) if (istCreature(engine, n)) dk[n] = (dk[n] || 0) + 1;
  const namen = [...new Set([...Object.keys(disc), ...Object.keys(dk)])], st = {}, kann = {};
  for (const n of namen) {
    st[n] = 0; try { st[n] = engine.kreaturStufeIn(pi, n, disc[n] ? 'discard' : 'deck'); } catch { /* 0 */ }
    const cd = engine._getCardDB()[n];
    kann[n] = [0, 1, 2].map(i => { if (!handelt(ps.heroes?.[i])) return false; try { return !!engine.heroMeetsLevelReq(pi, i, cd, { pileSide: disc[n] ? 'discard' : 'deck' }); } catch { return false; } });
  }
  const benutzt = new Set(Object.keys(ps._soulShardSummonedThisTurn || {}).filter(n => ps._soulShardSummonedThisTurn[n]));
  return {
    disc, alt: altZ, dk, st, kann, benutzt, frei: [0, 1, 2].map(i => (lebt(ps.heroes?.[i]) ? freie(engine, pi, i) : 0)),
    brett: new Set(E.filter(c => isSoulShard(c.name)).map(c => c.name)), schuss: ohne.includes('blob') ? 0 : 3 * blobAktiv(engine, pi), blobs: E.filter(c => c.name === BLOB).length,
    sm: [0, 1, 2].map(i => stufe(engine, pi, i, SM)), fehlt: [0, 1, 2].map(i => (lebt(ps.heroes?.[i]) ? Math.max(0, (ps.heroes[i].maxHp || 0) - ps.heroes[i].hp) : 0)),
    necro: gs.hoptUsed?.[`free-ability:${NECRO}:${pi}`] === gs.turn || ohne.includes('necro') ? [0, 0, 0] : [0, 1, 2].map(i => (handelt(ps.heroes?.[i]) ? stufe(engine, pi, i, NECRO) : 0)),
    thep: heldFrei(engine, pi, THEP) && !ohne.includes('thep') ? T : -1, hps: gegner(engine, pi).map(x => (gs.firstTurnProtectedPlayer === engine.opponentOf(pi) ? 0 : x.hero.hp)),
    alice: lebt(held(engine, pi, ALICE)), frueh: gs.turn <= 6, handN: hand(engine, pi).length, deckN: deck(engine, pi).length, geg: (gs.players[engine.opponentOf(pi)].mainDeck || []).length, v: 0, weg: [],
  };
}
const klon = (s) => ({ ...s, disc: { ...s.disc }, alt: { ...s.alt }, dk: { ...s.dk }, benutzt: new Set(s.benutzt), frei: s.frei.slice(), brett: new Set(s.brett), hps: s.hps.slice(), necro: s.necro.slice(), fehlt: s.fehlt.slice(), weg: s.weg.slice() });

/** Beschwört `n` bei Hero `hi` über `via` und liefert alle Folgezustände (Khet und Ka verzweigen). `tief`: Rest der Verschachtelung. */
function rufe(s, n, hi, via, tief) {
  const k = klon(s);
  if (via === 'ka') k.dk[n]--; else { k.disc[n]--; if (k.alt[n] > (k.disc[n] || 0)) k.alt[n] = k.disc[n]; }
  k.frei[hi]--; k.weg.push({ via, n, hi });
  const shard = isSoulShard(n);
  if (shard) { k.benutzt.add(n); if (!k.brett.has(n)) { k.brett.add(n); k.v += 5; } }
  k.v += k.alice ? 17 : 6;                                                                                   // ein Körper mehr für Alices nächsten Schlag
  if (n === BLOB) { k.v += k.blobs ? 14 : 30; k.blobs++; if (via === 'khet') { k.schuss += 3; k.v += 10; } return [k]; }
  if (!shard || via === 'ka') return [k];                                                                   // aus dem Deck (und negiert): kein Effekt
  const schuss = (z) => { if (z.schuss > 0 && z.hps.some(h => h > 0)) { z.schuss--; z.v += triff(z.hps, 50); } return z; };
  switch (n) {
    case SEKHEM: k.v += triff(k.hps, 50 * k.brett.size); return [schuss(k)];
    case REN: k.v += k.frueh ? 74 : k.handN <= 2 ? 66 : 52; return [schuss(k)];
    case SHUT: if (!shutLohnt(k.deckN, k.geg)) return [k]; k.v += k.frueh ? 50 : 34; k.deckN -= 5; return [schuss(k)];
    case IB: { const heil = Math.min(k.fehlt[hi], 40 * Object.keys(k.disc).filter(x => k.disc[x] > 0).length); if (!heil) return [k]; k.v += heil * 0.3; k.fehlt[hi] -= heil; return [schuss(k)]; }
    case KHET: {
      const out = [];
      if (tief > 0) for (const m of Object.keys(k.disc)) { if (k.disc[m] > 0 && !k.benutzt.has(m)) for (let h = 0; h < 3; h++) if (k.kann[m]?.[h] && k.frei[h] > 0) out.push(...rufe(k, m, h, 'khet', tief - 1)); }
      return out.length ? out.map(schuss) : [k];
    }
    case KA: {
      const cap = Math.max(0, k.sm[hi] - 1), out = [];
      if (tief > 0) for (const m of Object.keys(k.dk)) { if (k.dk[m] > 0 && !k.benutzt.has(m) && k.st[m] <= cap) for (let h = 0; h < 3; h++) if (k.kann[m]?.[h] && k.frei[h] > 0) out.push(...rufe(k, m, h, 'ka', tief - 1)); }
      return out.length ? out.map(schuss) : [k];
    }
    default: return [k];
  }
}
/** Wert der Stellung danach: Thep soll nächsten Zug etwas holen können und Platz haben. */
function nachher(s) {
  let w = 0;
  const T = s.thepIdx;
  if (T >= 0) {
    const l = Object.keys(s.disc).filter(n => s.disc[n] > 0 && isSoulShard(n));
    w += l.length ? 16 + (l.includes(SEKHEM) ? 8 : 0) + (l.includes(KHET) ? 4 : 0) : 0;
    if (s.frei[T] < 1) w -= 24;
  }
  return w;
}
/** Beste Kette: { wert, weg: [{ via, n, hi }, …] }. `erste` erzwingt die erste Quelle ('necro' | 'thep' | 'khet' | 'ka'). */
function plane(engine, pi, { erste = null, ohne = [], blobs = 0 } = {}) {
  const s0 = lage(engine, pi, { ohne });
  s0.thepIdx = lebt(held(engine, pi, THEP)) ? idx(engine, pi, THEP) : -1; s0.schuss += 3 * blobs;
  const eng = engine._inMctsSim, tief = eng ? 1 : 2;
  let best = { wert: nachher(s0), weg: [] };
  const quellen = (s, nur) => {
    const out = [];
    if ((!nur || nur === 'necro') && s.necro.some(x => x > 0)) for (const n of Object.keys(s.disc)) for (let h = 0; h < 3; h++) {
      if (s.disc[n] > 0 && !s.benutzt.has(n) && s.necro[h] > 0 && s.st[n] <= s.necro[h] && s.kann[n][h] && s.frei[h] > 0) { const z = klon(s); z.necro = [0, 0, 0]; out.push(...rufe(z, n, h, 'necro', tief)); }
    }
    if ((!nur || nur === 'thep') && s.thep >= 0) for (const n of Object.keys(s.alt)) if (s.alt[n] > 0 && s.disc[n] > 0 && isSoulShard(n) && !s.benutzt.has(n) && s.frei[s.thep] > 0) { const z = klon(s); z.thep = -1; out.push(...rufe(z, n, s.thep, 'thep', tief)); }
    if (nur === 'khet') for (const n of Object.keys(s.disc)) for (let h = 0; h < 3; h++) if (s.disc[n] > 0 && !s.benutzt.has(n) && s.kann[n][h] && s.frei[h] > 0) out.push(...rufe(s, n, h, 'khet', tief - 1));
    if (nur === 'ka') for (const n of Object.keys(s.dk)) for (let h = 0; h < 3; h++) if (s.dk[n] > 0 && !s.benutzt.has(n) && s.kann[n][h] && s.frei[h] > 0) out.push(...rufe(s, n, h, 'ka', 0));
    return out;
  };
  let strahl = quellen(s0, erste);
  if (erste && strahl.length) best = { wert: -Infinity, weg: [] };
  for (let i = 0; i < 3 && strahl.length; i++) {
    for (const z of strahl) { const w = z.v + nachher(z); if (w > best.wert) best = { wert: w, weg: z.weg }; }
    strahl = strahl.sort((a, b) => b.v - a.v).slice(0, eng ? 6 : 60).flatMap(z => quellen(z, null));
  }
  return best;
}
const shutLohnt = (eigenes, gegnerisch) => !(eigenes - 5 < 10 && gegnerisch > 10);

/** Plan je Brettstand gemerkt: Veto und Vorrang werden oft gefragt. */
function kette(engine, pi) {
  const gs = engine.gs, key = `${gs.turn}|${pi}|${ablage(engine, pi).join()}|${hand(engine, pi).length}|${Object.keys(gs.hoptUsed || {}).length}|${engine.cardInstances.filter(c => c.zone === 'support').map(c => c.id).join()}|${gegner(engine, pi).map(x => x.hero.hp).join()}`;
  if (engine._lpSoul?.key !== key) engine._lpSoul = { key, plan: plane(engine, pi) };
  return engine._lpSoul.plan;
}

// ── Ablage füllen, Hand, Suche ───────────────────────────────────────────────

/** Wie gern hätten wir Karte `n` in der Ablage? */
function ablageBedarf(engine, pi, n) {
  const D = ablage(engine, pi), da = anzahl(D, n), frueh = engine.gs.turn <= 6, H = hand(engine, pi).length, T = lebt(held(engine, pi, THEP));
  if (n === BOX) return 0;                                                                                   // zählt nur aus dem Deck (`magentaWert`)
  if (n === GLASS) return 0;
  if (!isSoulShard(n)) return n === BLOB ? (da ? 4 : 16) : 0;
  const N = Math.max(0, ...[0, 1, 2].map(i => (handelt(spieler(engine, pi).heroes?.[i]) ? Math.min(stufe(engine, pi, i, NECRO), stufe(engine, pi, i, SM)) : 0)));
  const holbar = (x) => T || (x === SEKHEM || x === KHET ? N >= 2 : N >= 1);
  let w = n === SEKHEM ? 100 : n === REN ? (frueh ? 98 : H <= 2 ? 84 : 66) : n === KHET ? 80 : n === KA ? 78 : n === SHUT ? (shutLohnt(deck(engine, pi).length, (spieler(engine, engine.opponentOf(pi)).mainDeck || []).length) ? (frueh ? 66 : 48) : 14)
    : 34 + 0.16 * Math.max(0, ...(spieler(engine, pi).heroes || []).map(h => (lebt(h) ? (h.maxHp || 0) - h.hp : 0)));
  if (!holbar(n)) w *= 0.35;
  if (da) w *= da > 1 ? 0.15 : 0.35;
  // Necromancy ist diesen Zug noch frei und fände sonst nichts: ein sofort holbares Shard ist mehr wert.
  const jetzt = engine.gs.hoptUsed?.[`free-ability:${NECRO}:${pi}`] !== engine.gs.turn && N >= 1, findet = D.some(c => isSoulShard(c) && (N >= 2 || (c !== SEKHEM && c !== KHET)));
  if (jetzt && !findet && (N >= 2 || (n !== SEKHEM && n !== KHET))) w += 26;
  return w;
}
/** Wert, Karte `n` aus dem DECK in die Ablage zu legen. */
function millWert(engine, pi, n) {
  if (n === BOX) return engine.gs.hoptUsed?.[`mystery-box:${pi}`] === engine.gs.turn ? 0 : hand(engine, pi).length <= 2 ? 92 : hand(engine, pi).length <= 5 ? 78 : 56;   // zwei Karten
  return ablageBedarf(engine, pi, n);
}
/** Behalte-Wert auf der Hand; niedrig = zuerst abwerfen. */
function behalten(engine, pi, n) {
  const H = hand(engine, pi), ps = spieler(engine, pi), da = anzahl(H, n), A = idx(engine, pi, ALICE), aLebt = lebt(held(engine, pi, ALICE));
  switch (n) {
    case GLASS: return lebt(held(engine, pi, MAGENTA)) ? 58 - 26 * (da - 1) : 16;
    case BOX: return 1;
    case BLOB: return 96 - 24 * (da - 1);
    case NECRO: return aLebt ? (stufe(engine, pi, A, NECRO) < 2 ? 88 - 30 * (da - 1) : 8) : 40;
    case SM: return aLebt && stufe(engine, pi, A, SM) < 2 ? 86 - 28 * (da - 1) : 46 - 16 * (da - 1);
    case ADV: return (ps.heroes || []).some((h, i) => h?.name !== ALICE && lebt(h) && stufe(engine, pi, i, ADV) < 2) ? 38 - 14 * (da - 1) : 6;
    case ANKH: return aLebt ? 44 - 26 * (da - 1) : aliceSchaden(engine, pi) >= 100 ? 92 : 48;
    case RESUS: return (ps.heroes || []).some(h => h?.name && !(h.hp > 0)) ? 90 : 40;
    case CHEST: return 34; case DOOM: return 56 - 30 * (da - 1); case CHEESE: return 60 - 20 * (da - 1);
    default: return isSoulShard(n) ? 30 : istCreature(engine, n) ? 44 : 36;
  }
}
/** Gewinn, die Handkarte `n` abzuwerfen (Magentas Kosten, erzwungener Abwurf). */
function abwurfGewinn(engine, pi, n) {
  const glass = n === GLASS && engine.gs.hoptUsed?.[`glass-of-marbles:${pi}`] !== engine.gs.turn ? 100 + (hand(engine, pi).length <= 3 ? 14 : 0) : 0;   // zieht zwei Karten
  return glass + ablageBedarf(engine, pi, n) - behalten(engine, pi, n);
}
const besterAbwurf = (engine, pi, ix) => (ix || hand(engine, pi).map((_, i) => i)).map(i => ({ i, n: hand(engine, pi)[i] })).filter(x => x.n != null).map(x => ({ ...x, w: abwurfGewinn(engine, pi, x.n) })).sort((a, b) => b.w - a.w)[0];

function bedarf(engine, pi, n) {
  const H = hand(engine, pi), A = idx(engine, pi, ALICE), aLebt = lebt(held(engine, pi, ALICE));
  if (n === BLOB) return H.includes(n) ? 24 : blobAktiv(engine, pi) ? 58 : 112;
  if (n === SM) return aLebt && stufe(engine, pi, A, SM) < 2 && !H.includes(n) ? 88 : 30;
  if (n === NECRO) return aLebt && stufe(engine, pi, A, NECRO) < 2 && !H.includes(n) ? (stufe(engine, pi, A, NECRO) ? 74 : 94) : 8;
  if (n === ANKH) return !aLebt && aliceSchaden(engine, pi) >= 150 && !H.includes(n) ? 104 : 14;
  if (n === GLASS) return H.includes(n) ? 10 : 52;
  if (n === DOOM) return H.includes(n) ? 8 : (spieler(engine, pi).gold || 0) >= 16 ? 64 : 34;
  if (isSoulShard(n)) return (lebt(held(engine, pi, MAGENTA)) ? 0.6 : 0.3) * ablageBedarf(engine, pi, n);
  return 12;
}

// ── Book of Doom ─────────────────────────────────────────────────────────────

const aliceFertig = (engine, pi) => !heldFrei(engine, pi, ALICE) || aliceSchaden(engine, pi) === 0;
/** Ziele für Book of Doom samt Wert; eigene Shards nur nach Alice und nur, wenn die Zonen eng werden. */
function doomZiele(engine, pi, l) {
  const inst = (t) => t.cardInstance || engine.cardInstances.find(c => c.zone === 'support' && c.heroIdx === t.heroIdx && c.zoneSlot === t.slotIdx && engine.physicalSide(c) === t.owner);
  const T = idx(engine, pi, THEP), eng = [0, 1, 2].reduce((k, i) => k + (lebt(spieler(engine, pi).heroes?.[i]) ? freie(engine, pi, i) : 0), 0) <= 2;
  let thepVoll = lebt(held(engine, pi, THEP)) && freie(engine, pi, T) === 0, offen = 3;
  const out = [];
  for (const t of l) {
    if (t.type === 'hero') { const h = engine.gs.players[t.owner]?.heroes?.[t.heroIdx]; if (engine.heroSideOf(t.owner, h) !== pi && lebt(h)) out.push({ id: t.id, w: schadenWert([h.hp], 50) - (h.hp <= 50 ? 0 : 4) }); continue; }
    const c = inst(t); if (!c) continue;
    const hp = c.counters?.currentHp ?? engine._getCardDB()[c.name]?.hp ?? 0;
    if ((c.controller ?? c.owner) !== pi) { let v = 40; try { v = engine.kreaturWert(c); } catch { /* Mittelwert */ } out.push({ id: t.id, w: hp <= 50 ? v * 0.8 : v * 0.3 * 50 / hp }); continue; }
    if (!isSoulShard(c.name) || hp > 50 || !aliceFertig(engine, pi) || offen <= 0) continue;
    const beiThep = c.heroIdx === T && thepVoll;
    if (!beiThep && !eng) continue;
    out.push({ id: t.id, w: (beiThep ? 44 : 16) + ablageBedarf(engine, pi, c.name) * 0.25 - (lebt(held(engine, pi, ALICE)) ? 17 : 0) });
    offen--; if (beiThep) thepVoll = false;
  }
  return out.sort((a, b) => b.w - a.w);
}

// ── Vertrag ──────────────────────────────────────────────────────────────────

/** Sandy Blob kommt gleich mit der Aktion: die Kette wartet auf ihn. */
const blobKommt = (engine, pi) => engine.gs.currentPhase < MAIN2 && aktionFrei(engine, pi) && hand(engine, pi).includes(BLOB) && wirte(engine, pi, BLOB).length > 0;
/** Gold wird gebraucht: es fehlt für das, was auf der Hand liegt, oder die Kasse ist leer. */
function goldNoetig(engine, pi) {
  const g = spieler(engine, pi).gold || 0, H = hand(engine, pi);
  if (g >= 30) return false;
  return g < (H.includes(ANKH) ? 10 : 0) + (H.includes(DOOM) ? 16 : 0) + (H.includes(CHEESE) ? 4 : 0) + 8;
}
function veto(engine, pi, a) {
  const n = a?.cardName, ps = spieler(engine, pi), H = hand(engine, pi), T = idx(engine, pi, THEP), A = idx(engine, pi, ALICE), aLebt = lebt(held(engine, pi, ALICE));
  if (!ps || !n) return false;
  switch (a.art) {
    case 'karte': {
      const legbar = H.some(c => istCreature(engine, c) && wirte(engine, pi, c).length);
      if (n === ADV) return blobKommt(engine, pi) || (!goldNoetig(engine, pi) && legbar);
      if (!istCreature(engine, n)) return false;
      if (a.heroIdx === T && freie(engine, pi, T) <= 1 && wirte(engine, pi, n).some(i => i !== T)) return true;   // Theps letzte Zone gehört seinem Effekt
      return false;
    }
    case 'faehigkeitAnlegen': {
      const plaetze = (hi) => (ps.abilityZones?.[hi] || []).filter(z => !(z || []).length).length;
      if (n === NECRO) return stufe(engine, pi, a.heroIdx, NECRO) >= 2 || (aLebt && A >= 0 && a.heroIdx !== A && stufe(engine, pi, A, NECRO) < 2);   // nur bei Alice trifft sie auf Summoning Magic
      if (n === SM && aLebt && A >= 0) {
        if (a.heroIdx === A) return stufe(engine, pi, A, SM) >= 2 && held(engine, pi, ALICE).hp <= 150;     // angeschlagen: lieber ein zweiter Beschwörer
        return stufe(engine, pi, A, SM) < 2 && !ps.abilityGivenThisTurn?.[A];
      }
      if (n === ADV && aLebt && a.heroIdx === A) return plaetze(A) < 2 && (stufe(engine, pi, A, NECRO) < 1 || stufe(engine, pi, A, SM) < 1);
      return false;
    }
    case 'faehigkeit': return n === NECRO && (blobKommt(engine, pi) || kette(engine, pi).weg[0]?.via !== 'necro');
    case 'heldEffekt':
      if (n === THEP) return blobKommt(engine, pi) || kette(engine, pi).weg[0]?.via !== 'thep';
      if (n === MAGENTA) { const x = besterAbwurf(engine, pi), m = Math.max(0, ...[...new Set(deck(engine, pi))].map(c => millWert(engine, pi, c))); return !x || x.w + m < 20; }
      return false;
    case 'artefakt':
      if (n === BOX) return true;                                                                             // von der Hand gespielt wirkungslos: Futter für Magenta
      if (n === DOOM) return !aliceFertig(engine, pi) && eigene(engine, pi).some(c => isSoulShard(c.name));
      if (n === ANKH) return aLebt || !ankhLohnt(engine, pi);
      return false;
    default: return false;
  }
}
const ankhLohnt = (engine, pi) => { const h = held(engine, pi, ALICE); return !!h && !lebt(h) && engine.canReviveHero(h) && aliceSchaden(engine, pi) >= 100 && engine.gs.firstTurnProtectedPlayer !== engine.opponentOf(pi); };

function vorrang(engine, pi, a) {
  const n = a?.cardName;
  switch (a?.art) {
    case 'karte':
      if (n === ADV) return goldNoetig(engine, pi) ? 12 : 1;
      if (n === BLOB) return 20;
      if (!istCreature(engine, n)) return 0;
      return isSoulShard(n) ? Math.max(2, (lebt(held(engine, pi, ALICE)) ? 11 : 4) - ablageBedarf(engine, pi, n) / 16) : 9;   // Körper für Alice; begehrte Shards besser über Magenta in die Ablage
    case 'artefakt': return n === CHEST ? 9 : n === ANKH ? (ankhLohnt(engine, pi) ? 10 : 0) : n === CHEESE ? 8 : n === DOOM ? 4 : 0;
    case 'heldEffekt': return n === MAGENTA ? 9 : n === THEP ? 5 : n === ALICE ? 3 : 0;
    case 'faehigkeit': return n === NECRO ? 5 : 0;
    default: return 0;
  }
}

const erstesZiel = (engine, pi, erste, ohne) => plane(engine, pi, { erste, ohne }).weg[0];
function antwort(engine, pi, pd) {
  const t = pd?.type, titel = pd?.title || '', namen = (pd?.cards || []).map(c => c.name);
  const karte = (n) => { const c = (pd.cards || []).find(x => x.name === n); return c ? { cardName: c.name, ...(c.source ? { source: c.source } : {}) } : undefined; };
  if (t === 'cardGallery') {
    if (titel === NECRO) { engine._lpSoulQ = ['necro']; return karte(erstesZiel(engine, pi, 'necro', [])?.n); }
    if (titel === THEP) { engine._lpSoulQ = ['thep']; return karte(erstesZiel(engine, pi, 'thep', [])?.n); }
    if (titel === KHET || titel === KA) { const z = erstesZiel(engine, pi, titel === KA ? 'ka' : 'khet', engine._lpSoulQ || []); engine._lpSoulOrt = z; return namen.includes(z?.n) ? karte(z.n) : undefined; }
    if (titel === MAGENTA) return karte([...namen].sort((x, y) => millWert(engine, pi, y) - millWert(engine, pi, x))[0]);
    if (titel === CHEESE) return karte([...namen].sort((x, y) => bedarf(engine, pi, y) - bedarf(engine, pi, x))[0]);
    if (titel === REN) {
      const w = namen.map(n => ({ n, h: bedarf(engine, pi, n), d: ablageBedarf(engine, pi, n) * 0.9 })).sort((x, y) => Math.max(y.h, y.d) - Math.max(x.h, x.d))[0];
      engine._lpSoulRen = w && (w.h >= w.d ? 'hand' : 'discard');
      return w && karte(w.n);
    }
    return undefined;
  }
  if (t === 'optionPicker' && titel === REN && engine._lpSoulRen && (pd.options || []).some(o => o.id === engine._lpSoulRen)) return { optionId: engine._lpSoulRen };
  if (t === 'zonePick' && (titel === KHET || titel === KA) && engine._lpSoulOrt) {
    const z = (pd.zones || []).find(x => x.heroIdx === engine._lpSoulOrt.hi && (x.owner ?? pi) === pi);
    return z ? { heroIdx: z.heroIdx, slotIdx: z.slotIdx, ...(z.owner != null ? { owner: z.owner } : {}) } : undefined;
  }
  if (t === 'forceDiscard') { const x = besterAbwurf(engine, pi, pd.eligibleIndices); return x ? { cardName: x.n, handIndex: x.i } : undefined; }
  return undefined;
}

function ziel(engine, pi, { validTargets, config } = {}) {
  const l = validTargets || [], titel = config?.title || '';
  if (titel === ANKH) { const t = l.find(x => x.owner === pi && x.heroIdx === idx(engine, pi, ALICE)); return t ? [t.id] : undefined; }
  if (titel !== DOOM) return undefined;
  const max = Math.min(config.maxTotal ?? 99, l.length), g = spieler(engine, pi).gold || 0, schwelle = g >= 40 ? 6 : 12;
  const reserve = hand(engine, pi).includes(ANKH) && !lebt(held(engine, pi, ALICE)) ? 10 : 0, platz = Math.max(1, Math.min(max, Math.floor((g - reserve) / 4)));
  return doomZiele(engine, pi, l).filter(x => x.w >= schwelle).slice(0, platz).map(x => x.id);
}

module.exports = {
  name: 'soulshards',
  gilt, veto, vorrang, antwort, ziel,
  beansprucht: (engine, pi, pd) => antwort(engine, pi, pd) !== undefined,
  // Bausteine (Tests)
  plane, ablageBedarf, millWert, abwurfGewinn, bedarf, behalten, doomZiele, goldNoetig, shutLohnt, blobKommt, ankhLohnt,
};
