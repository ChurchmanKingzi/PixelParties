// ═══════════════════════════════════════════
//  CPU-LEITPLANKE: Weg zum Heat Wave (Structure Deck „Burning Inferno": Alex, Luna Pele, Barker; gilt für jedes Deck mit Luna Pele und mindestens zwei Heat Wave)
//
//  Ergänzt `_leitplanke-brand.js` (verbrennen → ernten → heilen) um den Aufbau und die Wahl der Aktion. Mit dem Spielgestalter abgestimmt, 28.12.2026:
//   · Abilities zuerst an Alex (bis zu zweimal je Zug, auch über Training): er sucht Destruction Magic für Pele, bis sie Stufe 3 hat (Heat Wave), danach einen zweiten Wirker.
//   · Heat Wave ist meist die stärkste Aktion, wenn deutlich mehr Gegner als Eigene getroffen werden; Dance of the Flame Pillars wird mit der Ablage mindestens so gut;
//     Boiling Oil lohnt gegen breite Creature-Bretter; Dichotomy halbiert jeden Schaden an eigenen Brennenden (auch Angry Cheese) und ist viel wert.
//   · Barkers Start: Goff ist am stärksten, fällt aber gegen schnelle und Entfernungs-Decks, bevor er zählt; Squire, wenn schon Burn-Quellen auf der Hand sind;
//     Grunge im Notfall, wenn keine Ability da ist.
//   · Angry Cheese nur für etwas, das fehlt (Heat Wave, später Dance), und nie auf Pele.
// ═══════════════════════════════════════════

'use strict';

const BC = require('./_brand-cpu');
const { usesLeft } = require('./_charges');
const { hasCardType } = require('./_hooks');

const ALEX = 'Alex, Trainer of Heroes', PELE = 'Luna Pele, the Flame Dancer', BARKER = 'Barker, the Monster Tamer';
const DM = 'Destruction Magic', SM = 'Summoning Magic', TRAINING = 'Training';
const HEAT = 'Heat Wave', DANCE = 'Dance of the Flame Pillars', OIL = 'Boiling Oil', DICHO = 'Dichotomy of Luna and Tempeste', OUTBREAK = 'Outbreak', FIREGIFT = 'Divine Gift of Fire';
const GOFF = 'Goff, the Burnbringer', GON = 'Gon, the Frostbringer', KIAI = 'Luna Kiai', SQUIRE = 'Candlestick Squire', WAITRESS = 'Waitress', GRUNGE = 'Grunge Harpyformer';
const CHEESE = 'Angry Cheese', HEART = 'Heart of the Mountain', CHEST = 'Treasure Chest', ANKH = 'Golden Ankh', COFFEE = 'Coffee', SHIELD = 'Fireshield', RIVER = 'Mountain Tear River';
const MAIN2 = 4;

const spieler = (engine, pi) => engine.gs.players[pi];
const hand = (engine, pi) => spieler(engine, pi).hand || [];
const deck = (engine, pi) => spieler(engine, pi).mainDeck || [];
const anzahl = (l, n) => (l || []).reduce((k, c) => k + (c === n ? 1 : 0), 0);
const lebt = (h) => !!h?.name && h.hp > 0;
const handelt = (h) => lebt(h) && !h.statuses?.frozen && !h.statuses?.stunned && !h.statuses?.negated && !h.statuses?.bound;
const idx = (engine, pi, name) => (spieler(engine, pi).heroes || []).findIndex(h => h?.name === name);
const held = (engine, pi, name) => spieler(engine, pi).heroes?.[idx(engine, pi, name)];
const freie = (engine, pi, hi) => (spieler(engine, pi).supportZones?.[hi] || [[], [], []]).slice(0, 3).filter(z => !(z || []).length).length;
const stufe = (engine, pi, hi, name) => (spieler(engine, pi).abilityZones?.[hi] || []).find(z => z?.[0] === name)?.length || 0;
const db = (engine, n) => engine._getCardDB()[n];
const istCreature = (engine, n) => !!db(engine, n) && hasCardType(db(engine, n), 'Creature');
const istDestrSpell = (engine, n) => { const cd = db(engine, n); return !!cd && hasCardType(cd, 'Spell') && (cd.spellSchool1 === DM || cd.spellSchool2 === DM); };
const liegt = (engine, pi, n) => engine.cardInstances.some(c => c.zone === 'support' && !c.faceDown && c.name === n && (c.controller ?? c.owner) === pi);
const kannAnlegen = (engine, pi, n, hi) => { try { return hi >= 0 && lebt(spieler(engine, pi).heroes[hi]) && stufe(engine, pi, hi, n) < 3 && !!engine.canAttachAbilityToHero(pi, n, hi); } catch { return false; } };

function gilt(engine, pi) {
  const ps = engine.gs?.players?.[pi];
  return !!ps && (ps.heroes || []).some(h => h?.name === PELE) && anzahl([...(ps.mainDeck || []), ...(ps.hand || [])], HEAT) >= 2;
}

// ── Abilities ────────────────────────────────────────────────────────────────

/** Der Hero, der Heat Wave wirken soll: Pele, solange sie lebt, sonst der mit der höchsten Destruction Magic. Danach ein Zweiter als Ersatz. */
function wirkerReihe(engine, pi) {
  const ps = spieler(engine, pi), l = [0, 1, 2].filter(i => lebt(ps.heroes?.[i]));
  return l.sort((a, b) => (ps.heroes[b].name === PELE) - (ps.heroes[a].name === PELE) || stufe(engine, pi, b, DM) - stufe(engine, pi, a, DM) || ps.heroes[b].hp - ps.heroes[a].hp);
}
/** Wohin gehört `n` am dringendsten? Wert je Hero, 0 = kein Bedarf. */
function anlegeWert(engine, pi, n, hi) {
  if (!kannAnlegen(engine, pi, n, hi)) return 0;
  const R = wirkerReihe(engine, pi), st = stufe(engine, pi, hi, n);
  if (n === DM) return hi === R[0] ? 100 + 10 * st : hi === R[1] ? 60 + 5 * st : 45 + 5 * st;
  if (n === SM) {
    const ps = spieler(engine, pi), wirker = [0, 1, 2].filter(i => lebt(ps.heroes?.[i]) && stufe(engine, pi, i, SM) >= 1);
    return st >= 1 ? 6 : wirker.length ? 34 : 80;                                                             // Stufe 1 reicht; ein zweiter Beschwörer ist nett
  }
  return n === TRAINING ? 12 : 10;
}
const alexSuchen = (engine, pi) => { const h = held(engine, pi, ALEX); if (!lebt(h)) return 0; try { return usesLeft(h, engine.gs, { key: 'AlexTutor', max: 2 }); } catch { return 2; } };
/** Kann Alex diese Runde noch eine Ability bekommen und dafür suchen? Auf ihn passt nur, was auch künftig stapelt: Destruction Magic vor Summoning Magic. */
function alexOffen(engine, pi, n) {
  const A = idx(engine, pi, ALEX);
  if (A < 0 || !alexSuchen(engine, pi) || !kannAnlegen(engine, pi, n, A)) return false;
  if (!deck(engine, pi).some(c => c === DM || c === SM)) return false;
  return n === DM || stufe(engine, pi, A, SM) > 0 || !hand(engine, pi).includes(DM);
}
const freiGegeben = (engine, pi, hi) => !spieler(engine, pi).abilityGivenThisTurn?.[hi];
const trainingFrei = (engine, pi, hi) => hi >= 0 && handelt(spieler(engine, pi).heroes[hi]) && stufe(engine, pi, hi, TRAINING) > 0 && engine.gs.hoptUsed?.[`free-ability:${TRAINING}:${pi}`] !== engine.gs.turn;

// ── Aktionen ─────────────────────────────────────────────────────────────────

const trifft = (hp, d) => (hp <= 0 ? 0 : hp <= d ? hp * 0.4 + 100 : d * (0.42 + 0.14 * (1 - Math.min(1, (hp - d) / 400))));
/** Alles, was Destruction-Schaden nehmen könnte: { hp, brennt, eigen, held, hi, w }. */
function ziele(engine, pi) {
  const gs = engine.gs, out = [];
  gs.players.forEach((ps, s) => (ps.heroes || []).forEach((h, hi) => {
    if (!lebt(h)) return;
    const eigen = engine.heroSideOf(s, h) === pi;
    if (!eigen && gs.firstTurnProtectedPlayer === s) return;
    if (h.statuses?.immune) return;
    out.push({ hp: h.hp, brennt: !!h.statuses?.burned, eigen, held: true, s, hi });
  }));
  for (const c of engine.cardInstances) {
    if (c.zone !== 'support' || c.faceDown) continue;
    const cd = engine.getEffectiveCardData(c) || db(engine, c.name); if (!cd || !hasCardType(cd, 'Creature')) continue;
    const eigen = (c.controller ?? c.owner) === pi; if (!eigen && gs.firstTurnProtectedPlayer === (c.controller ?? c.owner)) continue;
    let w = 40; try { w = engine.kreaturWert(c); } catch { /* Mittelwert */ }
    out.push({ hp: c.counters?.currentHp ?? cd.hp ?? 50, brennt: !!c.counters?.burned, eigen, held: false, w });
  }
  return out;
}
const treffer = (z, d) => (z.held ? trifft(z.hp, d) : z.hp <= d ? z.w * 0.9 : z.w * 0.3 * d / z.hp);
const letzter = (l, d, filter = () => true) => { const G = l.filter(z => z.held && !z.eigen); return G.length > 0 && G.every(z => z.hp <= d && filter(z)); };
const danceZahl = (engine, pi) => new Set((spieler(engine, pi).discardPile || []).filter(n => istDestrSpell(engine, n))).size;

const zieht = (engine, pi) => { try { return BC.brandZiehenRest(engine, pi); } catch { return 0; } };

/** Wert, Karte `n` jetzt mit Hero `hi` als Aktion einzusetzen. */
function aktionsWert(engine, pi, n, hi) {
  const L = ziele(engine, pi), G = L.filter(z => !z.eigen), E = L.filter(z => z.eigen), halb = BC.eigenBrandSchaden(engine, pi), neutral = BC.eigenerBrandNeutral(engine, pi), faktor = BC.gegnerBrandFaktor(engine, pi);
  const ps = spieler(engine, pi);
  switch (n) {
    case HEAT: {
      if (letzter(L, 150, z => z.brennt)) return 5000;
      let v = 0, neu = 0;
      for (const z of G) if (z.brennt) v += treffer(z, 150); else { neu++; v += z.held ? 44 * faktor : 15 * faktor; }
      for (const z of E) { if (z.held && z.s === pi && z.hi === hi) continue; if (z.brennt) v -= treffer(z, 150 * halb) * 1.1; else { neu++; v -= z.held ? (neutral ? 3 : z.hp <= 60 ? 120 : 20) : 7; } }
      return v + 15 * (Math.min(neu, zieht(engine, pi)) - Math.min(neu, zieht(engine, engine.opponentOf(pi))));   // eine gegnerische Pele zieht an jedem Brand mit
    }
    case DANCE: {
      const N = danceZahl(engine, pi);
      if (!N) return 0;
      if (N > L.length) return letzter(L, 150) ? 5000 : G.reduce((k, z) => k + treffer(z, 150), 0) - E.reduce((k, z) => k + treffer(z, z.brennt ? 150 * halb : 150) * 1.1, 0);
      const t = G.map(z => treffer(z, 100)).sort((a, b) => b - a), H = G.filter(z => z.held);
      if (H.length && H.length <= N && H.every(z => z.hp <= 100)) return 5000;
      return t.slice(0, N).reduce((a, b) => a + b, 0) - (N > G.length ? 45 * (N - G.length) : 0);            // „as many as": überzählige träfen eigene
    }
    case OIL: return letzter(L, 80) ? 5000 : G.reduce((k, z) => k + treffer(z, 80), 0);
    case OUTBREAK: { const best = Math.max(0, ...G.map(z => treffer(z, 100))); return best + 12 + (G.some(z => z.hp <= 100) ? 40 : 0); }
    case DICHO: {
      if (liegt(engine, pi, DICHO)) return 0;
      const brennend = E.filter(z => z.held && z.brennt).length;
      return 46 + 16 * brennend + (brennend && !neutral ? 0 : 4);
    }
    case GOFF: return liegt(engine, pi, GOFF) ? 12 : [...hand(engine, pi), ...deck(engine, pi)].includes(GON) ? 40 + 9 * G.filter(z => z.brennt).length : 18;
    case KIAI: return neutral ? 22 : 32 + 9 * E.filter(z => z.held && z.brennt).length;
    case SQUIRE: return 20 + 9 * Math.min(4, L.filter(z => z.brennt).length);
    case WAITRESS: return 18 + (neutral ? 2 : 8) * E.filter(z => z.held && z.brennt).length;
    case GRUNGE: return hand(engine, pi).includes(DM) ? 22 : 34;
    default: return istCreature(engine, n) ? 16 : (ps ? 10 : 0);
  }
}

// ── Angry Cheese ─────────────────────────────────────────────────────────────

/** Was soll Angry Cheese holen? `null` = nichts, das 100 HP wert ist. */
function cheeseWahl(engine, pi) {
  const H = hand(engine, pi), D = deck(engine, pi), N = danceZahl(engine, pi), dm = Math.max(0, ...[0, 1, 2].map(i => (lebt(spieler(engine, pi).heroes?.[i]) ? stufe(engine, pi, i, DM) : 0)));
  const holen = (n) => D.includes(n) && !H.includes(n);
  if (holen(DANCE) && N >= 3 && dm >= 2) return DANCE;                                                        // Mid- bis Late-Game mindestens so gut wie Heat Wave
  if (holen(HEAT) && dm >= 2) return HEAT;
  if (holen(DICHO) && dm >= 3 && !liegt(engine, pi, DICHO) && H.includes(HEAT)) return DICHO;
  if (holen(DANCE) && N >= 2 && dm >= 2) return DANCE;
  return null;
}
/** Wer zahlt die 100 HP? Nie Pele, nie jemand, dem es weh tut; Brennende mit Dichotomy zahlen nur die Hälfte. */
function cheeseZahler(engine, pi) {
  const ps = spieler(engine, pi), halb = BC.eigenBrandSchaden(engine, pi);
  return [0, 1, 2].filter(i => lebt(ps.heroes?.[i]) && ps.heroes[i].name !== PELE).map(i => ({ i, d: ps.heroes[i].statuses?.burned ? 100 * halb : 100, hp: ps.heroes[i].hp }))
    .filter(x => x.hp - x.d >= 160).sort((a, b) => a.d - b.d || b.hp - a.hp)[0]?.i ?? -1;
}

// ── Barkers Start ────────────────────────────────────────────────────────────

/** Sieht die Heldenreihe des Gegners nach Tempo oder leichter Entfernung aus? (Nur Sichtbares: Start-Abilities.) */
function gegnerSchnell(engine, pi) {
  return (spieler(engine, engine.opponentOf(pi)).heroes || []).filter(h => { const cd = db(engine, h?.name || ''); return [cd?.startingAbility1, cd?.startingAbility2].some(a => ['Destruction Magic', 'Fighting', 'Necromancy', 'Decay Magic', 'Occultism', 'Biomancy'].includes(a)); }).length >= 2;
}
/** Kommt diese oder nächste Runde ein Brand aus der Hand? */
function brandAufHand(engine, pi) {
  const H = hand(engine, pi), P = idx(engine, pi, PELE), abil = anzahl(H, DM) + anzahl(H, SM);
  return H.includes(FIREGIFT) || H.includes(KIAI) || (H.includes(HEAT) && stufe(engine, pi, P, DM) + (H.includes(DM) ? 1 : 0) + Math.min(2, abil) >= 3);
}
function barkerWahl(engine, pi, namen) {
  const H = hand(engine, pi), da = (n) => namen.includes(n);
  if (da(GRUNGE) && !H.some(n => n === DM || n === SM) && !H.includes(GRUNGE)) return GRUNGE;
  if (da(SQUIRE) && brandAufHand(engine, pi)) return SQUIRE;
  if (da(GOFF) && !gegnerSchnell(engine, pi)) return GOFF;
  return null;   // schneller Gegner, keine Burn-Quelle: das Gelernte entscheidet (Squire ohne Brand als Ersatz verlor im Spiegel 6:16, mit Brand 19:12)
}

// ── Hand ─────────────────────────────────────────────────────────────────────

function behalten(engine, pi, n) {
  const H = hand(engine, pi), da = anzahl(H, n), dm3 = [0, 1, 2].some(i => lebt(spieler(engine, pi).heroes?.[i]) && stufe(engine, pi, i, DM) >= 3);
  switch (n) {
    case HEAT: return 90 - 22 * (da - 1);
    case DM: return dm3 ? 46 - 10 * (da - 1) : 88 - 8 * (da - 1);
    case SM: return dm3 ? 30 : 60 - 14 * (da - 1);
    case DANCE: return 40 + 11 * Math.min(4, danceZahl(engine, pi)) - 24 * (da - 1);
    case HEART: return 70 - 26 * (da - 1);
    case DICHO: return liegt(engine, pi, DICHO) ? 10 : 58 - 40 * (da - 1);
    case KIAI: return 62 - 18 * (da - 1);
    case SQUIRE: return 58 - 14 * (da - 1);
    case CHEESE: return 54 - 24 * (da - 1);
    case GOFF: return liegt(engine, pi, GOFF) ? 12 : 56;
    case GON: return deck(engine, pi).includes(GON) ? 4 : liegt(engine, pi, GOFF) || H.includes(GOFF) || deck(engine, pi).includes(GOFF) ? 34 : 4;
    case GRUNGE: return 52 - 16 * (da - 1);
    case WAITRESS: return 46; case FIREGIFT: return 80; case OIL: return 48 - 16 * (da - 1); case OUTBREAK: return 40;
    case SHIELD: return 38 - 12 * (da - 1); case RIVER: return 40 - 14 * (da - 1);
    case CHEST: return 26; case COFFEE: return 30 - 10 * (da - 1); case ANKH: return (spieler(engine, pi).heroes || []).some(h => h?.name && !(h.hp > 0)) ? 40 : 16;
    default: return 32;
  }
}

// ── Vertrag ──────────────────────────────────────────────────────────────────

const grungeZuerst = (engine, pi) => !(spieler(engine, pi)._creaturesSummonedThisTurn || 0) && hand(engine, pi).includes(GRUNGE) && [0, 1, 2].some(i => handelt(spieler(engine, pi).heroes?.[i]) && freie(engine, pi, i) > 0);

function veto(engine, pi, a) {
  const n = a?.cardName, ps = spieler(engine, pi);
  if (!ps || !n) return false;
  const A = idx(engine, pi, ALEX);
  switch (a.art) {
    case 'faehigkeitAnlegen': {
      if (n !== DM && n !== SM) return false;
      if (a.heroIdx === A) return n === SM && hand(engine, pi).includes(DM) && kannAnlegen(engine, pi, DM, A) && alexSuchen(engine, pi) > 0;
      if (alexOffen(engine, pi, n) && (freiGegeben(engine, pi, A) || trainingFrei(engine, pi, A))) return true;   // jede Ability wirkt über Alex doppelt
      const best = Math.max(0, ...[0, 1, 2].filter(i => i !== A && freiGegeben(engine, pi, i)).map(i => anlegeWert(engine, pi, n, i)));
      return anlegeWert(engine, pi, n, a.heroIdx) < best;
    }
    case 'faehigkeit': {
      if (n !== TRAINING) return false;
      if (a.heroIdx === A) return !(freiGegeben(engine, pi, A) === false && hand(engine, pi).some(c => (c === DM || c === SM) && alexOffen(engine, pi, c)));   // erst normal anlegen, dann ein zweites Mal
      if (trainingFrei(engine, pi, A) && hand(engine, pi).some(c => (c === DM || c === SM) && alexOffen(engine, pi, c))) return true;
      return !hand(engine, pi).some(c => kannAnlegen(engine, pi, c, a.heroIdx) && (c === DM || c === SM));
    }
    case 'karte':
      if (n === GRUNGE || !istCreature(engine, n)) return false;
      return !a.zusatz && grungeZuerst(engine, pi) && engine.gs.currentPhase < 3;
    case 'artefakt': return n === CHEESE && (!cheeseWahl(engine, pi) || cheeseZahler(engine, pi) < 0);
    default: return false;
  }
}

function vorrang(engine, pi, a) {
  const n = a?.cardName;
  switch (a?.art) {
    case 'karte': {
      if (a.zusatz) return n === GRUNGE ? 20 : 0;
      if (engine.gs.currentPhase >= MAIN2 && a.zusatz !== false) return 0;
      const w = aktionsWert(engine, pi, n, a.heroIdx);
      return w > 8 ? 1 + w / 5 : 0;
    }
    case 'artefakt': return n === CHEST ? 9 : n === CHEESE ? 6 : 0;
    case 'faehigkeit': return n === TRAINING ? 4 : 0;
    default: return 0;
  }
}

function antwort(engine, pi, pd) {
  const t = pd?.type, titel = pd?.title || '', karten = pd?.cards || [];
  const gib = (n, quelle) => { const c = karten.find(x => x.name === n && (!quelle || x.source === quelle)) || karten.find(x => x.name === n); return c ? { cardName: c.name, ...(c.source ? { source: c.source } : {}) } : undefined; };
  if (titel === ALEX && t === 'cardGallery') {
    const A = idx(engine, pi, ALEX), l = karten.flatMap(c => [0, 1, 2].filter(i => i !== A).map(i => ({ n: c.name, i, w: anlegeWert(engine, pi, c.name, i) }))).filter(x => x.w > 0).sort((x, y) => y.w - x.w)[0];
    engine._lpInfernoAlex = l;
    return l ? gib(l.n, 'deck') : undefined;
  }
  if (titel === ALEX && t === 'abilityAttachTarget') {
    const A = idx(engine, pi, ALEX), l = (pd.eligibleHeroIdxs || []).filter(i => i !== A).sort((x, y) => anlegeWert(engine, pi, pd.cardName, y) - anlegeWert(engine, pi, pd.cardName, x));
    return l.length ? { heroIdx: l[0] } : undefined;
  }
  if (titel === TRAINING && t === 'abilityAttach') {
    const l = (pd.eligibleCards || []).filter(c => c === DM || c === SM).sort((x, y) => (y === DM) - (x === DM));
    return l.length ? { cardName: l[0] } : undefined;
  }
  if (titel === BARKER && t === 'cardGallery') { const n = barkerWahl(engine, pi, karten.map(c => c.name)); return n ? gib(n, 'deck') : undefined; }
  if (titel === CHEESE && t === 'cardGallery') { const n = cheeseWahl(engine, pi); return n ? gib(n) : undefined; }
  if (t === 'forceDiscard') {
    const H = hand(engine, pi), x = (pd.eligibleIndices || H.map((_, i) => i)).map(i => ({ i, n: H[i] })).filter(y => y.n != null).sort((p, q) => behalten(engine, pi, p.n) - behalten(engine, pi, q.n))[0];
    return x ? { cardName: x.n, handIndex: x.i } : undefined;
  }
  return undefined;
}

function ziel(engine, pi, { validTargets, config } = {}) {
  if (config?.title !== CHEESE) return undefined;
  const i = cheeseZahler(engine, pi), t = (validTargets || []).find(x => x.type === 'hero' && x.owner === pi && x.heroIdx === i);
  return t ? [t.id] : undefined;
}

module.exports = {
  name: 'inferno',
  gilt, veto, vorrang, antwort, ziel,
  beansprucht: (engine, pi, pd) => antwort(engine, pi, pd) !== undefined,
  // Bausteine (Tests)
  anlegeWert, alexOffen, aktionsWert, cheeseWahl, cheeseZahler, barkerWahl, brandAufHand, gegnerSchnell, danceZahl, behalten,
};
