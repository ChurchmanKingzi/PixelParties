// ═══════════════════════════════════════════
//  CPU-LEITPLANKE: Loyals (Structure Deck „Man's Best Friends": Ingo, Orthos, Alice; gilt für jedes Deck mit mindestens acht Loyal Creatures)
//
//  Mit dem Spielgestalter abgestimmt, 29.12.2026:
//   · Book of Doom ist eine Schlüsselkarte: Solange Loyal Terrier liegt, besiegt die CPU damit ihre EIGENEN anderen Loyals — jeder Tod sind 50 Schaden je Terrier, dazu wird ein Platz für
//     neue Beschwörungseffekte frei (`doomPlan` rechnet eigene und gegnerische Ziele gemeinsam, zuerst auf besiegte Heroes).
//   · Erst schießt Alice, dann erst verlässt IRGENDEINE eigene Creature das Brett (Book of Doom, Rottweiler).
//   · Alice lässt sich nicht am Leben halten: Golden Ankh holt sie für ihren Schuss zurück.
//   · Orthos' zweite Beschwörung geht vor: seine Plätze bleiben für zwei Loyals frei, die übrigen Loyals kommen zu den anderen Heroes.
//   · Rottweiler holt Pinpom (Tempo), Hountriever (Karten) oder Terrier (Schaden), Suchkarten holen, was gerade fehlt (`suchWert`).
//   · Performance und Alchemy nie auf Alice, solange ein anderer Hero sie nutzen kann (50 Schaden, und sie fällt zuerst).
// ═══════════════════════════════════════════

'use strict';

const { isLoyalCreature } = require('./_loyal-shared');
const { loadCardEffect } = require('./_loader');
const Ertragsbuch = require('./_ertragsbuch');

const ALICE = 'Alice, the Puppeteer Girl', ORTHOS = 'Orthos, the Loyal Guard Dog';
const HOUNT = 'Loyal Hountriever', PINPOM = 'Loyal Pinpom', TERRIER = 'Loyal Terrier', ROTT = 'Loyal Rottweiler', SHEPHERD = 'Loyal Shepherd', LABRA = 'Loyal Labradoodle', BONE = 'Loyal Bone Dog';
const DOOM = 'Book of Doom', ANKH = 'Golden Ankh', RESUS = 'Resuscitation Potion', GEAR = 'Dark Gear', GLOVE = 'Magnetic Glove', CHEESE = 'Cute Cheese', MAGPOT = 'Magnetic Potion', LAMP = 'Magic Lamp', BOTTLE = 'Monster in a Bottle', WHEELS = 'Wheels';
const ALCHEMY = 'Alchemy', PERFORMANCE = 'Performance';
const MAIN1 = 2, MAIN2 = 4, ANKH_PREIS = 10;

const spieler = (engine, pi) => engine.gs.players[pi];
const hand = (engine, pi) => spieler(engine, pi)?.hand || [];
const anzahl = (l, n) => (l || []).reduce((k, c) => k + (c === n ? 1 : 0), 0);
const db = (engine, n) => engine._getCardDB()[n];
const lebt = (h) => !!h?.name && h.hp > 0;
const loyal = (engine, n) => isLoyalCreature(n, engine);
const loyalHand = (engine, pi) => hand(engine, pi).filter(n => loyal(engine, n));
const wirkt = (c) => !(c.counters?.negated || c.counters?.nulled || c.counters?.magic_silenced || c.counters?.frozen || c.counters?.stunned);
const brett = (engine, pi) => (engine.cardInstances || []).filter(c => c && c.zone === 'support' && !c.faceDown && (c.controller ?? c.owner) === pi && engine.zaehltAlsCreature(c));
const liegt = (engine, pi, n) => brett(engine, pi).filter(c => c.name === n && wirkt(c));
const hp = (engine, c) => c.counters?.currentHp ?? db(engine, c.name)?.hp ?? 50;
const heldIdx = (engine, pi, n) => (spieler(engine, pi).heroes || []).findIndex(h => h?.name === n);
const frei = (engine, pi, hi) => (spieler(engine, pi).supportZones?.[hi] || []).slice(0, 3).filter(z => !(z || []).length).length;
const lebende = (engine, pi) => (spieler(engine, pi).heroes || []).map((h, i) => i).filter(i => lebt(spieler(engine, pi).heroes[i]));
const handlungsfaehig = (h) => lebt(h) && !['frozen', 'stunned', 'negated', 'webbed', 'bound'].some(s => h.statuses?.[s]);
const verbraucht = (engine, key) => engine.gs.hoptUsed?.[key] === engine.gs.turn;
const abilityStufe = (engine, pi, hi, n) => (spieler(engine, pi).abilityZones?.[hi] || []).find(z => z?.[0] === n)?.length || 0;

function gilt(engine, pi) {
  const ps = engine.gs?.players?.[pi];
  return !!ps && [...(ps.mainDeck || []), ...(ps.hand || [])].filter(n => loyal(engine, n)).length >= 8;
}

// ── Alice ────────────────────────────────────────────────────────────────────

/** Creatures, die für ihren Schuss zählen (nicht in diesem Zug beschworen). */
const munition = (engine, pi) => brett(engine, pi).filter(c => c.turnPlayed !== engine.gs.turn).length;
const kannZaubern = (h) => !['nulled', 'magic_silenced', 'frightened', 'berserked', 'polymorphed'].some(s => h?.statuses?.[s]);
/** Will Alice in diesem Zug noch schießen? Bis dahin bleiben alle eigenen Creatures liegen (nur Main Phase 1; danach wartet niemand mehr auf sie). */
function aliceOffen(engine, pi) {
  const i = heldIdx(engine, pi, ALICE), h = spieler(engine, pi).heroes?.[i];
  return i >= 0 && engine.gs.currentPhase === MAIN1 && handlungsfaehig(h) && kannZaubern(h) && !verbraucht(engine, engine.heroHoptKey(ALICE, pi))
    && engine.gs.firstTurnProtectedPlayer !== engine.opponentOf(pi) && munition(engine, pi) > 0;
}
/** Wen weckt Golden Ankh? Alice für einen Schuss ab 100, sonst Orthos, wenn die lebenden Heroes keinen Platz für die Loyals der Hand haben. -1 = niemanden. */
function ankhHeld(engine, pi) {
  if (engine.gs.currentPhase !== MAIN1) return -1;
  const ps = spieler(engine, pi), a = heldIdx(engine, pi, ALICE), o = heldIdx(engine, pi, ORTHOS);
  const tot = (i) => i >= 0 && !(ps.heroes[i].hp > 0) && engine.canReviveHero(ps.heroes[i]);
  if (tot(a) && munition(engine, pi) >= 2 && !verbraucht(engine, engine.heroHoptKey(ALICE, pi)) && engine.gs.firstTurnProtectedPlayer !== engine.opponentOf(pi)) return a;
  if (tot(o) && frei(engine, pi, o) >= 2 && loyalHand(engine, pi).length >= 2 && !lebende(engine, pi).some(i => frei(engine, pi, i) > 0)) return o;
  return -1;
}
/** Gold, das für einen fälligen Golden Ankh liegen bleibt (das nächste Einkommen schon abgezogen). */
function ankhRuecklage(engine, pi) {
  const a = heldIdx(engine, pi, ALICE), ps = spieler(engine, pi);
  if (a < 0 || lebt(ps.heroes[a]) || !hand(engine, pi).includes(ANKH) || brett(engine, pi).length < 2) return 0;
  const einkommen = 4 + 4 * Math.max(0, ...lebende(engine, pi).map(i => abilityStufe(engine, pi, i, 'Wealth')));
  return Math.max(0, ANKH_PREIS - einkommen);
}

// ── Beschwören ───────────────────────────────────────────────────────────────

const orthosFrei = (engine, pi) => { const o = heldIdx(engine, pi, ORTHOS); return o >= 0 && handlungsfaehig(spieler(engine, pi).heroes[o]) && !verbraucht(engine, `orthos_chain:${pi}:${pi}`) ? o : -1; };
const pinpomFrei = (engine, pi) => !verbraucht(engine, `loyal_pinpom_chain:${pi}`);
/** Wie dringend soll dieser Loyal als Nächster aufs Brett? (`rest`: weitere Loyals, die danach noch auf der Hand sind) */
function loyalWert(engine, pi, n, rest) {
  const t = liegt(engine, pi, TERRIER).length, doom = hand(engine, pi).includes(DOOM);
  switch (n) {
    case HOUNT: return liegt(engine, pi, HOUNT).length ? 3 : 10;                                                                     // zuerst: jeder weitere Loyal zieht eine Karte
    case PINPOM: return pinpomFrei(engine, pi) && rest >= 1 ? 9 : 4;
    case TERRIER: return t === 0 ? (doom ? 9.5 : 8) : t === 1 ? 6 : 4;
    case ROTT: return 6.5;
    case SHEPHERD: return 5.5;
    case LABRA: return t || doom ? 2 : 5;                                                                                            // senkt auch den Schaden von Book of Doom an den eigenen Loyals
    case BONE: return 1;                                                                                                             // schützt besser von der Hand aus
    default: return 5;
  }
}

// ── Book of Doom ─────────────────────────────────────────────────────────────

const GOLD_JE_ZIEL = 5, TREFFER = 16, HERO_BESIEGT = 110;
/** Was verliert die CPU mit diesem eigenen Loyal? */
function opferPreis(engine, pi, c) {
  const a = heldIdx(engine, pi, ALICE), aliceKommt = a >= 0 && (lebt(spieler(engine, pi).heroes[a]) || hand(engine, pi).includes(ANKH));
  return (aliceKommt ? 20 : 10) + (c.name === HOUNT ? 14 : c.name === ROTT ? 10 : c.name === LABRA ? 6 : 0);
}
/** Loyals der Hand, die in diesem Zug noch kommen könnten, für die aber kein Platz frei ist. */
function wartende(engine, pi) {
  const l = loyalHand(engine, pi).length, platz = lebende(engine, pi).reduce((k, i) => k + frei(engine, pi, i), 0);
  if (engine.gs.currentPhase !== MAIN1 || !l) return 0;
  return Math.max(0, Math.min(l, 1 + (orthosFrei(engine, pi) >= 0 ? 1 : 0) + (pinpomFrei(engine, pi) && loyalHand(engine, pi).includes(PINPOM) ? 1 : 0)) - platz);
}
const unantastbar = (engine, pi, t) => engine.gs.firstTurnProtectedPlayer === t.owner || (t.type === 'hero' ? !!spieler(engine, t.owner).heroes?.[t.heroIdx]?.statuses?.shielded : !!engine.isOmniImmune?.(t.cardInstance, pi));
/**
 * Beste Zielwahl für Book of Doom: { ids, wert, opfer, fokus } oder null. Jeder eigene Loyal (außer Terrier) kostet einen Treffer und bringt je liegendem Terrier 50 Schaden auf ein
 * beliebiges Ziel; die übrigen Treffer gehen direkt an den Gegner. `ziele` wie im Zielwähler, `max` = bezahlbare Ziele.
 */
function doomPlan(engine, pi, ziele, max) {
  const T = liegt(engine, pi, TERRIER).length, labra = liegt(engine, pi, LABRA).length > 0, schaden = labra ? 50 - 20 * brett(engine, pi).filter(c => loyal(engine, c.name)).length : 50;
  const kontrolle = (t) => (t.type === 'hero' ? t.owner : (t.cardInstance?.controller ?? t.cardInstance?.owner ?? t.owner));
  const plaetze = wartende(engine, pi), lebend = new Set(lebende(engine, pi));
  const eigene = T > 0 && !aliceOffen(engine, pi) ? (ziele || []).filter(t => t.type !== 'hero' && t.cardInstance && kontrolle(t) === pi && t.cardInstance.name !== TERRIER && loyal(engine, t.cardInstance.name) && hp(engine, t.cardInstance) <= schaden)
    .map(t => ({ t, preis: opferPreis(engine, pi, t.cardInstance), platz: lebend.has(t.heroIdx) })).sort((a, b) => (a.preis - (a.platz && plaetze ? 22 : 0)) - (b.preis - (b.platz && plaetze ? 22 : 0))) : [];
  const gegner = (ziele || []).filter(t => kontrolle(t) !== pi && !unantastbar(engine, pi, t));
  const heroes = gegner.filter(t => t.type === 'hero' && spieler(engine, t.owner).heroes?.[t.heroIdx]?.hp > 0).map(t => ({ t, hp: spieler(engine, t.owner).heroes[t.heroIdx].hp })).sort((a, b) => a.hp - b.hp);
  const creatures = gegner.filter(t => t.type !== 'hero' && t.cardInstance).map(t => ({ t, w: hp(engine, t.cardInstance) <= 50 ? 0.7 * Ertragsbuch.verlust(engine, t.cardInstance) : 6 })).sort((a, b) => b.w - a.w);
  let best = null;
  for (let m = 0; m <= Math.min(eigene.length, max); m++) {
    let direkt = max - m, schuesse = T * m, wert = 0, fokus = null;
    const ids = [], getroffen = new Set();
    eigene.slice(0, m).forEach((e, i) => { ids.push(e.t.id); wert += (e.platz && i < plaetze ? 22 : 0) - e.preis - GOLD_JE_ZIEL; });
    for (const h of heroes) {                                                                                                        // Heroes, die mit den verfügbaren Treffern fallen
      const noetig = Math.ceil(h.hp / 50), d = direkt > 0 ? 1 : 0;
      if (noetig > d + schuesse) continue;
      if (d) { direkt--; ids.push(h.t.id); wert -= GOLD_JE_ZIEL; }
      schuesse -= noetig - d; wert += HERO_BESIEGT + TREFFER * noetig; getroffen.add(h.t.id);
      if (noetig > d && !fokus) fokus = `${h.t.owner}-${h.t.heroIdx}`;
    }
    const rest = [...heroes.map(h => ({ t: h.t, w: TREFFER })), ...creatures].filter(x => !getroffen.has(x.t.id)).sort((a, b) => b.w - a.w);
    for (const x of rest) { if (direkt <= 0 || x.w - GOLD_JE_ZIEL <= 0) break; direkt--; ids.push(x.t.id); getroffen.add(x.t.id); wert += x.w - GOLD_JE_ZIEL; }
    for (const x of rest.filter(r => !getroffen.has(r.t.id))) { if (schuesse <= 0 || x.w <= TREFFER) break; schuesse--; wert += x.w; }
    wert += schuesse * (heroes.length ? TREFFER : 0);
    if (ids.length && (!best || wert > best.wert)) best = { ids, wert, opfer: m, fokus };
  }
  return best;
}
function doomJetzt(engine, pi) {
  let ziele = [], max = 0;
  try { ziele = loadCardEffect(DOOM).getValidTargets(engine.gs, pi, engine).filter(t => !t?.ineligible && !t?.wirkungslos); } catch { return null; }
  const frisch = Math.max(0, (spieler(engine, pi).gold || 0) - ankhRuecklage(engine, pi));
  try { max = engine.mengenKosten(pi, DOOM, hand(engine, pi).indexOf(DOOM)).maxTotal; } catch { max = Math.floor(frisch / 4); }
  max = Math.min(max, Math.floor(frisch / 4));
  return max > 0 ? doomPlan(engine, pi, ziele, max) : null;
}

/** Gold, das für Book of Doom liegen bleibt, solange es auf Alices Schuss wartet (Glove, Wheels und Beer gäben es sonst vorher aus). */
function doomRuecklage(engine, pi) {
  if (!hand(engine, pi).includes(DOOM) || !aliceOffen(engine, pi) || verbraucht(engine, `book-of-doom:${pi}`) || !liegt(engine, pi, TERRIER).length) return 0;
  const fleisch = brett(engine, pi).filter(c => c.name !== TERRIER && loyal(engine, c.name)).length;
  return fleisch >= 2 ? 4 * Math.min(4, fleisch) : 0;
}

/** Ziel für 50 Schaden eines Terriers: Todesstoß, geplanter Hero, wertvolle Creature, sonst der schwächste Hero. */
function terrierZiel(engine, pi, ziele) {
  const f = engine._lpLoyalFokus?.zug === engine.gs.turn ? engine._lpLoyalFokus.held : null;
  const wert = (t) => {
    if (unantastbar(engine, pi, t)) return -1;
    if (t.type !== 'hero') return t.cardInstance && hp(engine, t.cardInstance) <= 50 ? 0.7 * Ertragsbuch.verlust(engine, t.cardInstance) : 6;
    const h = spieler(engine, t.owner).heroes?.[t.heroIdx];
    if (!lebt(h)) return -1;
    return (h.hp <= 50 ? HERO_BESIEGT : 0) + TREFFER + 8 * (1 - h.hp / Math.max(h.hp, h.maxHp || 400)) + (f === `${t.owner}-${t.heroIdx}` ? 80 : 0);
  };
  const l = (ziele || []).filter(t => t && t.owner !== pi).map(t => ({ t, w: wert(t) })).sort((a, b) => b.w - a.w);
  return l[0] && l[0].w > 0 ? [l[0].t.id] : undefined;
}

// ── Suchen ───────────────────────────────────────────────────────────────────

/** Bestes Dark-Gear-Ziel: Wert der wertvollsten bezahlbaren gegnerischen Creature (0 = keins). */
function gearWert(engine, pi) {
  const oi = engine.opponentOf(pi), gold = spieler(engine, pi).gold || 0;
  if (brett(engine, pi).some(c => (c.originalOwner ?? c.owner) !== pi) || !lebende(engine, pi).some(i => frei(engine, pi, i) > 0)) return 0;
  return Math.max(0, ...brett(engine, oi).filter(c => 5 * (db(engine, c.name)?.level || 0) <= gold && !engine.isOmniImmune?.(c, pi)).map(c => Ertragsbuch.verlust(engine, c)));   // stufe-ok: Dark Gear zählt die gedruckte Stufe
}
/** Was fehlt gerade am meisten? (Skala 0–100; `schon`: Kopien, die davon bereits auf der Hand sind) */
function suchWert(engine, pi, n, schon = anzahl(hand(engine, pi), n)) {
  const ps = spieler(engine, pi), a = heldIdx(engine, pi, ALICE), gold = ps.gold || 0, T = liegt(engine, pi, TERRIER).length, H = hand(engine, pi), l = loyalHand(engine, pi).length, main1 = engine.gs.currentPhase <= MAIN1;
  const fleisch = brett(engine, pi).filter(c => c.name !== TERRIER && loyal(engine, c.name)).length, knapp = l === 0 && main1 ? 18 : 0;
  const grund = () => {
    switch (n) {
      case ANKH: return a < 0 ? 20 : !lebt(ps.heroes[a]) ? (munition(engine, pi) >= 2 ? (gold >= ANKH_PREIS && main1 ? 100 : 72) : 40) : ps.heroes[a].hp <= 200 ? 45 : 24;
      case DOOM: return T >= 1 && fleisch >= 2 ? 82 + 6 * Math.min(2, T - 1) + (lebende(engine, pi).some(i => frei(engine, pi, i) > 0) ? 0 : 8) : T >= 1 || H.includes(TERRIER) ? 60 : 38;
      case TERRIER: return (T === 0 ? 62 + (H.includes(DOOM) ? 14 : 0) : 44) + knapp;
      case HOUNT: return (liegt(engine, pi, HOUNT).length ? 26 : l >= 1 && main1 ? 70 : 60) + knapp;
      case PINPOM: return (l >= 1 && pinpomFrei(engine, pi) ? 66 : 44) + knapp;
      case ROTT: return 52 + knapp;
      case SHEPHERD: return 34 + knapp;
      case LABRA: return 28 + knapp;
      case BONE: return 26 + knapp;
      case GEAR: return Math.min(90, 0.9 * gearWert(engine, pi));
      case WHEELS: return gold >= 14 && H.length <= 4 ? 60 : 32;
      case CHEESE: return 46;
      case GLOVE: return 24;
      case ALCHEMY: return lebende(engine, pi).some(i => i !== a && abilityStufe(engine, pi, i, ALCHEMY) === 0) && engine.gs.turn <= 6 ? 50 : 26;
      case 'Divine Gift of the Guardian': return brett(engine, pi).length >= 4 ? 40 : 22;
      default: return 18;
    }
  };
  return grund() - 25 * schon;
}
function rottweilerWahl(engine, pi, namen) {
  const l = loyalHand(engine, pi).length, T = liegt(engine, pi, TERRIER).length, doom = hand(engine, pi).includes(DOOM);
  const w = (n) => (n === PINPOM ? (l >= 1 && pinpomFrei(engine, pi) && lebende(engine, pi).some(i => frei(engine, pi, i) > 0) ? 10 : 3) : n === HOUNT ? (liegt(engine, pi, HOUNT).length ? 2 : 8) : n === TERRIER ? (T === 0 ? (doom ? 11 : 9) : T === 1 ? 7 : 4)
    : n === SHEPHERD ? 5 : n === ROTT ? 3.5 : n === LABRA ? 2.5 : 1);
  return namen.slice().sort((a, b) => w(b) - w(a))[0];
}

// ── Vertrag ──────────────────────────────────────────────────────────────────

function veto(engine, pi, a) {
  const n = a?.cardName;
  switch (a?.art) {
    case 'artefakt':
      if (n === DOOM) { const p = doomJetzt(engine, pi); return aliceOffen(engine, pi) || !p || p.wert < 20; }
      if (n === ANKH) return ankhHeld(engine, pi) < 0;
      if (n === GEAR && !lebende(engine, pi).some(i => frei(engine, pi, i) > 0)) return true;
      return (db(engine, n)?.cost || 0) > (spieler(engine, pi).gold || 0) - doomRuecklage(engine, pi);
    case 'kreaturEffekt': return n === ROTT && aliceOffen(engine, pi);
    case 'faehigkeitAnlegen': {
      if (n !== PERFORMANCE && n !== ALCHEMY) return false;
      const i = heldIdx(engine, pi, ALICE);
      if (a.heroIdx !== i) return n === PERFORMANCE && (spieler(engine, pi).heroes[a.heroIdx]?.hp || 0) <= 100;
      return n === PERFORMANCE || lebende(engine, pi).some(hi => hi !== i && abilityStufe(engine, pi, hi, ALCHEMY) < 3);
    }
    default: return false;
  }
}

function vorrang(engine, pi, a) {
  const n = a?.cardName;
  switch (a?.art) {
    case 'heldEffekt': return n === ALICE && aliceOffen(engine, pi) ? 10 : 0;
    case 'artefakt':
      if (n === ANKH) return ankhHeld(engine, pi) >= 0 ? 6 : 0;
      if (n === DOOM) { if (aliceOffen(engine, pi)) return 0; const p = doomJetzt(engine, pi); return p && p.wert >= 20 ? 5 : 0; }
      if (n === CHEESE) return engine.gs.currentPhase === MAIN1 && loyalHand(engine, pi).length < 3 ? 3 : 0;
      if (n === WHEELS) return hand(engine, pi).length <= 4 && (spieler(engine, pi).gold || 0) - ankhRuecklage(engine, pi) >= 10 ? 2 : 0;
      return 0;
    case 'kreaturEffekt': return n === ROTT && !aliceOffen(engine, pi) ? 3 : 0;
    case 'karte': {
      if (!loyal(engine, n)) return 0;
      const o = orthosFrei(engine, pi), l = loyalHand(engine, pi).length, kette = o >= 0 && l >= 2 && frei(engine, pi, o) >= 2, hi = a.heroIdx;
      const platz = kette ? (hi === o ? 1 : 0) : hi === heldIdx(engine, pi, ORTHOS) ? 0 : hi === heldIdx(engine, pi, ALICE) ? 0.7 : 0.6;   // ohne zweite Beschwörung bleiben Orthos' Plätze frei; Alices Plätze gehen mit ihr verloren
      return 1 + platz + loyalWert(engine, pi, n, l - 1) / 25;
    }
    default: return 0;
  }
}

function antwort(engine, pi, pd) {
  const t = pd?.type, titel = pd?.title || '', namen = (pd?.cards || []).map(c => c?.name).filter(Boolean);
  const nimm = (name) => { const c = pd.cards.find(x => x.name === name); return c ? { cardName: c.name, ...(c.source ? { source: c.source } : {}) } : undefined; };
  if (t === 'cardGallery' && namen.length) {
    if (titel === ORTHOS || titel === PINPOM) { const rest = loyalHand(engine, pi).length - 1; return nimm(namen.slice().sort((a, b) => loyalWert(engine, pi, b, rest) - loyalWert(engine, pi, a, rest))[0]); }
    if (titel === ROTT) return nimm(rottweilerWahl(engine, pi, namen));
    if (titel === CHEESE || titel === GLOVE || titel === MAGPOT) return nimm(namen.slice().sort((a, b) => suchWert(engine, pi, b) - suchWert(engine, pi, a))[0]);
    if (titel === BOTTLE && namen.some(x => loyal(engine, x))) {
      const rest = loyalHand(engine, pi).length, c = pd.cards.filter(x => loyal(engine, x.name)).sort((a, b) => (loyalWert(engine, pi, b.name, rest) + (b.source === 'discard' ? 1.5 : 0)) - (loyalWert(engine, pi, a.name, rest) + (a.source === 'discard' ? 1.5 : 0)))[0];
      return { cardName: c.name, source: c.source };
    }
  }
  if (t === 'cardGalleryMulti' && titel === LAMP) {                                                                                  // der Gegner behält eine der drei: nur Loyals, mit denen er wenig anfängt
    const l = [...new Set(namen)].filter(x => loyal(engine, x)).sort((a, b) => suchWert(engine, pi, b) - suchWert(engine, pi, a)).slice(0, 3);
    return l.length === 3 ? { selectedCards: l } : undefined;
  }
  if (t === 'confirm' && titel === BONE) return new RegExp(`by ${ROTT}!`).test(pd.message || '') ? null : { confirmed: true };        // Rottweilers Platz muss frei werden
  return undefined;
}

function ziel(engine, pi, { validTargets, config } = {}) {
  const titel = config?.title || config?.source || config?.previewCardName || '';
  if (titel === DOOM) {
    const p = doomPlan(engine, pi, validTargets, Math.min(config.maxTotal ?? 99, Math.floor(Math.max(0, (spieler(engine, pi).gold || 0) - ankhRuecklage(engine, pi)) / 4)));
    if (!p) return undefined;
    if (!engine._inMctsSim) engine._lpLoyalFokus = { zug: engine.gs.turn, held: p.fokus };
    return p.ids;
  }
  if (titel === TERRIER) return terrierZiel(engine, pi, validTargets);
  if (titel === ANKH || titel === RESUS) {
    const hi = titel === ANKH ? ankhHeld(engine, pi) : heldIdx(engine, pi, ALICE), t = (validTargets || []).find(x => x.type === 'hero' && x.owner === pi && x.heroIdx === hi);
    return t ? [t.id] : undefined;
  }
  if (titel.startsWith(`${PINPOM} — Summon`)) {
    const o = heldIdx(engine, pi, ORTHOS), a = heldIdx(engine, pi, ALICE), w = (t) => (t.heroIdx === o ? 2 : t.heroIdx === a ? 0 : 1);
    const t = (validTargets || []).filter(x => x.owner === pi).sort((x, y) => w(x) - w(y))[0];
    return t ? [t.id] : undefined;
  }
  return undefined;
}

/** Abwurf-Zuschlag (Wheels): was die Suche holen würde, bleibt auf der Hand. */
const abwurfWert = (engine, pi, n) => Math.round(suchWert(engine, pi, n, anzahl(hand(engine, pi), n) - 1) - 42);

module.exports = {
  name: 'loyals',
  gilt, veto, vorrang, antwort, ziel, abwurfWert,
  beansprucht: (engine, pi, pd) => antwort(engine, pi, pd) !== undefined,
  // Bausteine (Tests)
  aliceOffen, ankhHeld, doomPlan, terrierZiel, loyalWert, suchWert, rottweilerWahl,
};
