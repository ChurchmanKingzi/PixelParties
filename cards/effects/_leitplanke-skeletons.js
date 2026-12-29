// ═══════════════════════════════════════════
//  CPU-LEITPLANKE: Skeletons über Vacarn (Structure Deck „Bone Rush": Magenta, Vacarn, Alice; gilt für jedes Deck mit Vacarn und mindestens acht Skeletons)
//
//  Mit dem Spielgestalter abgestimmt, 29.12.2026:
//   · Magenta füttert, Vacarn holt, das Skeleton wirkt sofort. Ideal ist Skeleton Necromancer, WENN ein zweites Skeleton für seinen Effekt in der Ablage liegt oder gleich liegen wird
//     (Magenta wirft Cosmic Skeleton ab und schickt Skeleton Necromancer hinterher).
//   · Vacarns einzige freie Ability-Zone gehört Summoning Magic (ohne sie beschwört er nichts).
//   · Cosmic Skeleton immer zu Alice (braucht einen lebenden Hero mit Spell School).
//   · Was in Vacarns Zonen fällt, wird gelöscht: normale Beschwörungen gehen zu den anderen Heroes, Vacarns Plätze bleiben für Necromancy.
//   · Rain of Arrows gegen die beste Beschwörung abgewogen (besiegte Heroes und Creatures, übriger Schaden).
//   · Divine Gift of Fire sofort, sobald Alice ihn wirken kann und der Gegner nicht geschützt ist; nie abwerfen, zurückmischen oder millen.
//   · Golden Ankh für jeden der drei Heroes, dessen Rückkehr in diesem Zug etwas bringt.
// ═══════════════════════════════════════════

'use strict';

const { hasCardType, SPELL_SCHOOL_ABILITIES } = require('./_hooks');
const { isSkeletonCreature } = require('./_skeleton-shared');
const Ertragsbuch = require('./_ertragsbuch');

const MAGENTA = 'Cute Nerd Magenta', VACARN = 'Vacarn, the Dark Goblin Necromancer', ALICE = 'Alice, the Puppeteer Girl';
const NEKRO = 'Skeleton Necromancer', COSMIC = 'Cosmic Skeleton', MAGE = 'Skeleton Mage', BARD = 'Skeleton Bard', REAPER = 'Skeleton Reaper', ARCHER = 'Skeleton Archer', HEALER = 'Skeleton Healer', KNIGHT = 'Skeleton Death Knight';
const DEMON = 'Skeleton Demon', BAT = 'Skeleton Skull Bat', BURNING = 'Burning Skeleton', TREASURE = 'Treasure Skeleton', HAMMER = 'Hammer Skeleton', BONE = 'Loyal Bone Dog';
const GUARD = 'Aggressive Town Guard', CHOIR = 'Harpyformer Choir', RAIN = 'Rain of Arrows', GIFT = 'Divine Gift of Fire', ANKH = 'Golden Ankh', IDOL = 'Deepsea Idol', CHEESE = 'Cute Cheese', GLASS = 'Glass of Marbles', BOX = 'Mystery Box';
const SM = 'Summoning Magic', NECROMANCY = 'Necromancy', INVENTING = 'Inventing', LEADERSHIP = 'Leadership', DM = 'Destruction Magic';
const MAIN1 = 2, ANKH_PREIS = 10;

const spieler = (engine, pi) => engine.gs.players[pi];
const hand = (engine, pi) => spieler(engine, pi)?.hand || [];
const ablage = (engine, pi) => spieler(engine, pi)?.discardPile || [];
const anzahl = (l, n) => (l || []).reduce((k, c) => k + (c === n ? 1 : 0), 0);
const db = (engine, n) => engine._getCardDB()[n];
const lebt = (h) => !!h?.name && h.hp > 0;
const skelett = (engine, n) => isSkeletonCreature(n, engine);
const heldIdx = (engine, pi, n) => (spieler(engine, pi).heroes || []).findIndex(h => h?.name === n);
const held = (engine, pi, n) => spieler(engine, pi).heroes?.[heldIdx(engine, pi, n)];
const frei = (engine, pi, hi) => (spieler(engine, pi).supportZones?.[hi] || []).slice(0, 3).filter(z => !(z || []).length).length;
const lebende = (engine, pi) => (spieler(engine, pi).heroes || []).map((h, i) => i).filter(i => lebt(spieler(engine, pi).heroes[i]));
const handlungsfaehig = (h) => lebt(h) && !['frozen', 'stunned', 'negated', 'webbed', 'bound'].some(s => h.statuses?.[s]);
const kannZaubern = (h) => handlungsfaehig(h) && !['nulled', 'magic_silenced', 'frightened', 'berserked', 'polymorphed'].some(s => h.statuses?.[s]);
const verbraucht = (engine, key) => engine.gs.hoptUsed?.[key] === engine.gs.turn;
const stufe = (engine, pi, hi, n) => (spieler(engine, pi).abilityZones?.[hi] || []).find(z => z?.[0] === n)?.length || 0;
const wirkt = (c) => !['negated', 'nulled', 'magic_silenced', 'frozen', 'stunned'].some(s => c.counters?.[s]);
const brett = (engine, pi) => (engine.cardInstances || []).filter(c => c && c.zone === 'support' && !c.faceDown && (c.controller ?? c.owner) === pi && engine.zaehltAlsCreature(c));
const hp = (engine, c) => c.counters?.currentHp ?? db(engine, c.name)?.hp ?? 50;
const geschuetzt = (engine, pi) => engine.gs.firstTurnProtectedPlayer === engine.opponentOf(pi);
/** Hat dieser Hero eine Spell School außer Summoning Magic? (Cosmic Skeleton) */
const mitSchule = (engine, pi, hi) => SPELL_SCHOOL_ABILITIES.some(s => s !== SM && stufe(engine, pi, hi, s) > 0);

function gilt(engine, pi) {
  const ps = engine.gs?.players?.[pi];
  return !!ps && (ps.heroes || []).some(h => h?.name === VACARN) && [...(ps.mainDeck || []), ...(ps.hand || [])].filter(n => skelett(engine, n)).length >= 8;
}

// ── Lage der drei Heroes ─────────────────────────────────────────────────────

/** Kann Vacarn in diesem Zug noch ein Skeleton holen? (`trotzTod`: Golden Ankh rechnet mit seiner Rückkehr) */
function vacarnBereit(engine, pi, { trotzTod = false } = {}) {
  const i = heldIdx(engine, pi, VACARN);
  return i >= 0 && (trotzTod || handlungsfaehig(spieler(engine, pi).heroes[i])) && engine.gs.activePlayer === pi && stufe(engine, pi, i, SM) >= 1 && stufe(engine, pi, i, NECROMANCY) >= 1
    && frei(engine, pi, i) > 0 && !verbraucht(engine, `free-ability:${NECROMANCY}:${pi}`);
}
/** Will Magenta in diesem Zug noch füttern? So lange wartet Necromancy. */
function magentaOffen(engine, pi) {
  return engine.gs.currentPhase === MAIN1 && handlungsfaehig(held(engine, pi, MAGENTA)) && !verbraucht(engine, engine.heroHoptKey(MAGENTA, pi)) && hand(engine, pi).length > 0 && (spieler(engine, pi).mainDeck || []).length > 1;
}
/** Plätze, an denen Cosmic Skeleton schießen kann (Alice; allgemein: lebender Hero mit Spell School). */
const cosmicHelden = (engine, pi) => lebende(engine, pi).filter(i => mitSchule(engine, pi, i));
const cosmicPlatz = (engine, pi) => cosmicHelden(engine, pi).find(i => frei(engine, pi, i) > 0) ?? -1;
const cosmicKommt = (engine, pi) => [...hand(engine, pi), ...ablage(engine, pi), ...(spieler(engine, pi).mainDeck || [])].includes(COSMIC);

/** Zielplatz für ein Skeleton, das nicht über Vacarn kommt: Cosmic zu Alice, der Rest zu Magenta, dann Alice (ein Platz bleibt für Cosmic), Vacarn zuletzt. */
function platzHeld(engine, pi, n, kandidaten) {
  if (n === COSMIC) { const l = cosmicHelden(engine, pi).filter(i => kandidaten.includes(i)); if (l.length) return l[0]; }
  const v = heldIdx(engine, pi, VACARN), rang = (i) => (i === v ? 3 : mitSchule(engine, pi, i) ? (frei(engine, pi, i) <= 1 && cosmicKommt(engine, pi) ? 2 : 1) : 0);
  return kandidaten.slice().sort((a, b) => rang(a) - rang(b) || frei(engine, pi, b) - frei(engine, pi, a))[0] ?? -1;
}

// ── Was ist ein Skeleton wert? ───────────────────────────────────────────────

const gegnerCreatures = (engine, pi) => (geschuetzt(engine, pi) ? [] : brett(engine, engine.opponentOf(pi)));
const gegnerHeroes = (engine, pi) => (geschuetzt(engine, pi) ? [] : (spieler(engine, engine.opponentOf(pi)).heroes || []).filter(h => lebt(h) && !h.statuses?.shielded));
/** Wert von `schaden` an EINEM frei gewählten Ziel: Hero besiegt, Creature besiegt oder Schaden am Hero. */
function trefferWert(engine, pi, schaden) {
  const h = gegnerHeroes(engine, pi), c = gegnerCreatures(engine, pi).filter(x => hp(engine, x) <= schaden).map(x => 0.7 * Ertragsbuch.verlust(engine, x));
  return Math.max(0, h.some(x => x.hp <= schaden) ? 130 : 0, h.length ? 0.3 * schaden : 0, ...c);
}
/** Nutzen EINER Aktivierung dieses Skeletons an Hero `hi`. */
function effektWert(engine, pi, n, hi) {
  const H = hand(engine, pi).length;
  switch (n) {
    case COSMIC: return hi >= 0 && mitSchule(engine, pi, hi) && lebt(spieler(engine, pi).heroes[hi]) ? trefferWert(engine, pi, 150) : 0;
    case NEKRO: { const z = nekroZiel(engine, pi); return H >= 1 && z ? 30 + z.w : 0; }
    case MAGE: return H <= 3 ? 58 : 46;
    case REAPER: { const k = gegnerCreatures(engine, pi).filter(c => hp(engine, c) <= 50); return k.reduce((s, c) => s + 0.6 * Ertragsbuch.verlust(engine, c), 0) || (gegnerCreatures(engine, pi).length ? 10 : 0); }
    case ARCHER: return trefferWert(engine, pi, 50);
    case BURNING: return Math.min(34, 34 * gegnerHeroes(engine, pi).filter(h => !h.statuses?.burned).length);
    case KNIGHT: return geschuetzt(engine, pi) ? 0 : 42;
    case BAT: return spieler(engine, engine.opponentOf(pi)).hand?.length ? 38 : 0;
    case TREASURE: return 18 + (hand(engine, pi).includes(ANKH) ? 14 : 0);
    case HEALER: return Math.min(30, 0.25 * Math.max(0, ...lebende(engine, pi).map(i => Math.min(100, (spieler(engine, pi).heroes[i].maxHp || 0) - spieler(engine, pi).heroes[i].hp))));
    case BARD: return Math.max(0, ...brett(engine, pi).filter(c => c.name !== BARD && skelett(engine, c.name) && wirkt(c)).map(c => effektWert(engine, pi, c.name, c.heroIdx)));
    default: return 0;
  }
}
/** Wert eines Skeletons, das über Necromancy zu Vacarn kommt und sofort wirken darf. */
function vacarnWert(engine, pi, n) {
  if (!skelett(engine, n)) return n === GUARD ? 14 : 10;                                                                             // negiert: nur ein Körper für Alice und Rain of Arrows
  if (n === COSMIC && !mitSchule(engine, pi, heldIdx(engine, pi, VACARN))) return 4;                                                 // bei Vacarn schießt er nie: für Alice in der Ablage lassen
  return 22 + effektWert(engine, pi, n, heldIdx(engine, pi, VACARN)) + (n === DEMON ? 26 : 0);
}
/** Wert eines Skeletons, das irgendwo hingelegt wird und erst im nächsten Zug wirkt. */
function legeWert(engine, pi, n) {
  if (n === COSMIC) return cosmicPlatz(engine, pi) >= 0 ? 80 : 14;
  return { [MAGE]: 52, [NEKRO]: 50, [DEMON]: 46, [BARD]: 44, [KNIGHT]: 44, [ARCHER]: 40, [BURNING]: 38, [REAPER]: 36, [BAT]: 34, [TREASURE]: 30, [GUARD]: 44, [HEALER]: 24, [HAMMER]: 20, [BONE]: 16, [CHOIR]: 24 }[n] ?? 26;
}
/** Bestes Ziel für Skeleton Necromancer in `pile` ({ n, w }) oder null; ein Platz außerhalb von Vacarns Zonen muss frei sein. */
function nekroZiel(engine, pi, pile = ablage(engine, pi)) {
  const v = heldIdx(engine, pi, VACARN);
  if (!lebende(engine, pi).some(i => frei(engine, pi, i) > (i === v ? 1 : 0))) return null;
  return [...new Set(pile)].filter(n => n !== NEKRO && skelett(engine, n)).map(n => ({ n, w: legeWert(engine, pi, n) })).sort((a, b) => b.w - a.w)[0] || null;
}

// ── Magenta: füttern ─────────────────────────────────────────────────────────

/** Was gehört als Nächstes in die Ablage? (höher = besser) */
function futterWert(engine, pi, n, quelle) {
  const D = ablage(engine, pi), zweites = D.some(x => x !== NEKRO && skelett(engine, x)), bereit = vacarnBereit(engine, pi), nekroDa = D.includes(NEKRO);
  const nekroMoeglich = bereit && (nekroDa || (spieler(engine, pi).mainDeck || []).includes(NEKRO) || hand(engine, pi).includes(NEKRO));
  if (n === GIFT) return -300;
  if (n === NEKRO) return nekroDa ? 5 : bereit && zweites ? 100 : 48;                                                                // jetzt holt Vacarn ihn, und er bringt gleich das zweite
  if (n === COSMIC) return D.includes(COSMIC) ? 12 : cosmicHelden(engine, pi).length ? (nekroMoeglich && !zweites ? 95 : 60) : 20;
  if (n === BOX) return quelle === 'deck' ? (verbraucht(engine, `mystery-box:${pi}`) ? 5 : nekroDa && zweites ? 70 : 52) : 2;        // nur aus dem Deck zieht sie 2 Karten
  if (n === GLASS) return quelle === 'hand' ? 64 : 0;
  if (!skelett(engine, n)) return 0;
  return D.includes(n) ? 6 : bereit && !zweites ? 40 + 0.5 * vacarnWert(engine, pi, n) : 26 + 0.2 * legeWert(engine, pi, n);
}

// ── Hand ─────────────────────────────────────────────────────────────────────

/** Rain of Arrows jetzt: besiegte Heroes und Creatures, übriger Schaden. */
function rainWert(engine, pi) {
  const schaden = 30 * brett(engine, pi).length;
  if (!schaden || geschuetzt(engine, pi)) return 0;
  return gegnerHeroes(engine, pi).reduce((s, h) => s + (h.hp <= schaden ? 130 : 0.3 * schaden), 0) + gegnerCreatures(engine, pi).reduce((s, c) => s + (hp(engine, c) <= schaden ? 0.7 * Ertragsbuch.verlust(engine, c) : 3), 0);
}
/** Kann ein lebender Hero diese Karte wirken? */
const wirkbar = (engine, pi, n) => lebende(engine, pi).some(i => { try { return kannZaubern(spieler(engine, pi).heroes[i]) && engine.heroMeetsLevelReq(pi, i, db(engine, n)); } catch { return false; } });
/** Beste Creature der Hand als Aktion. */
const besteCreature = (engine, pi) => Math.max(0, ...hand(engine, pi).filter(n => hasCardType(db(engine, n) || {}, 'Creature') && lebende(engine, pi).some(i => frei(engine, pi, i) > 0) && wirkbar(engine, pi, n)).map(n => legeWert(engine, pi, n)));

/** Wohin mit Summoning Magic? Vacarn zuerst, dann Magenta. */
function smZiel(engine, pi) {
  const v = heldIdx(engine, pi, VACARN), m = heldIdx(engine, pi, MAGENTA);
  if (v >= 0 && lebt(spieler(engine, pi).heroes[v]) && stufe(engine, pi, v, SM) === 0) return v;
  if (m >= 0 && lebt(spieler(engine, pi).heroes[m]) && stufe(engine, pi, m, SM) === 0) return m;
  return -1;
}
/** Wie gern behält die CPU diese Handkarte? (0–200) */
function behalten(engine, pi, n) {
  const k = anzahl(hand(engine, pi), n), tote = (spieler(engine, pi).heroes || []).some(h => h?.name && h.hp <= 0), caster = lebende(engine, pi).some(i => stufe(engine, pi, i, DM) > 0);
  switch (n) {
    case GIFT: return 200;
    case RAIN: return (caster ? 46 + 9 * brett(engine, pi).length : 14) - 24 * (k - 1);
    case ANKH: return (tote ? 90 : 42) - 30 * (k - 1);
    case SM: { const z = smZiel(engine, pi), v = heldIdx(engine, pi, VACARN); return z < 0 ? 12 : z === v ? 100 : 56 - 22 * (k - 1); }
    case CHOIR: return smZiel(engine, pi) >= 0 && !hand(engine, pi).includes(SM) ? 84 : 40;
    case GUARD: return 54 - 14 * (k - 1);
    case CHEESE: return 48 - 20 * (k - 1);
    case INVENTING: return lebende(engine, pi).some(i => i !== heldIdx(engine, pi, VACARN) && stufe(engine, pi, i, INVENTING) < 2) ? 38 - 16 * (k - 1) : 10;
    case LEADERSHIP: return 26; case NECROMANCY: return 8; case IDOL: return 24 - 12 * (k - 1); case GLASS: return 22; case BOX: return 6;
    case BONE: return 30;
    default: return hasCardType(db(engine, n) || {}, 'Creature') ? 0.75 * legeWert(engine, pi, n) + 8 - 12 * (k - 1) : 36;
  }
}
/** Reihenfolge für Abwurf-Kosten: wenig behaltenswert und gutes Futter zuerst. */
const abwurfRang = (engine, pi, n) => behalten(engine, pi, n) - (n === GLASS && verbraucht(engine, `glass-of-marbles:${pi}`) ? 0 : futterWert(engine, pi, n, 'hand'));

// ── Golden Ankh ──────────────────────────────────────────────────────────────

/** Was bringt die Rückkehr dieses toten Heroes in DIESEM Zug? */
function ankhNutzen(engine, pi, hi) {
  const h = spieler(engine, pi).heroes?.[hi], H = hand(engine, pi);
  if (!h?.name || h.hp > 0 || engine.gs.currentPhase !== MAIN1 || !engine.canReviveHero(h)) return 0;
  let w = 0;
  if (h.name === ALICE && !verbraucht(engine, engine.heroHoptKey(ALICE, pi))) w += trefferWert(engine, pi, 50 * brett(engine, pi).filter(c => c.turnPlayed !== engine.gs.turn).length);
  if (stufe(engine, pi, hi, DM) > 0 && !lebende(engine, pi).some(i => stufe(engine, pi, i, DM) > 0)) { if (H.includes(GIFT) && !geschuetzt(engine, pi)) w += 90; if (H.includes(RAIN)) w += rainWert(engine, pi); }
  if (mitSchule(engine, pi, hi)) w += brett(engine, pi).filter(c => c.name === COSMIC && c.heroIdx === hi && c.turnPlayed !== engine.gs.turn && wirkt(c)).length * trefferWert(engine, pi, 150);
  if (h.name === VACARN && vacarnBereit(engine, pi, { trotzTod: true })) w += Math.max(0, ...[...new Set(ablage(engine, pi))].filter(n => skelett(engine, n)).map(n => vacarnWert(engine, pi, n)));
  if (h.name === MAGENTA && H.length > 1) w += vacarnBereit(engine, pi) ? 40 : 18;
  return w;
}
function ankhHeld(engine, pi) {
  const l = (spieler(engine, pi).heroes || []).map((_, i) => ({ i, w: ankhNutzen(engine, pi, i) })).sort((a, b) => b.w - a.w)[0];
  return l && l.w >= 55 ? l.i : -1;
}

// ── Vertrag ──────────────────────────────────────────────────────────────────

function veto(engine, pi, a) {
  const n = a?.cardName, ps = spieler(engine, pi);
  switch (a?.art) {
    case 'karte': {
      if (n === RAIN) return rainWert(engine, pi) < Math.max(30, besteCreature(engine, pi));
      if (n === GIFT) return geschuetzt(engine, pi);
      if (!hasCardType(db(engine, n) || {}, 'Creature')) return false;
      const moeglich = lebende(engine, pi).filter(i => frei(engine, pi, i) > 0 && handlungsfaehig(ps.heroes[i]) && (() => { try { return engine.heroMeetsLevelReq(pi, i, db(engine, n)); } catch { return i === a.heroIdx; } })());
      return moeglich.length > 1 && moeglich.includes(a.heroIdx) && platzHeld(engine, pi, n, moeglich) !== a.heroIdx;
    }
    case 'faehigkeit': return n === NECROMANCY && magentaOffen(engine, pi);
    case 'faehigkeitAnlegen': {
      const v = heldIdx(engine, pi, VACARN);
      if (n === SM) { const z = smZiel(engine, pi); return z >= 0 && a.heroIdx !== z; }
      return a.heroIdx === v && stufe(engine, pi, v, SM) === 0 && stufe(engine, pi, v, n) === 0;                                     // die freie Zone gehört Summoning Magic
    }
    case 'artefakt':
      if (n === ANKH) return ankhHeld(engine, pi) < 0;
      if (n === GLASS || n === BOX) return true;                                                                                     // wirken nur beim Abwurf bzw. aus dem Deck
      return n === CHEESE && hand(engine, pi).includes(ANKH) && (ps.heroes || []).some(h => h?.name && h.hp <= 0) && (ps.gold || 0) < ANKH_PREIS + 4;
    default: return false;
  }
}

function vorrang(engine, pi, a) {
  const n = a?.cardName;
  switch (a?.art) {
    case 'karte': {
      if (n === GIFT) return geschuetzt(engine, pi) ? 0 : 20;
      if (n === RAIN) { const w = rainWert(engine, pi); return w >= Math.max(30, besteCreature(engine, pi)) ? 1 + w / 50 : 0; }
      if (a.zusatz || !hasCardType(db(engine, n) || {}, 'Creature')) return 0;
      return 1 + legeWert(engine, pi, n) / 100;
    }
    case 'heldEffekt': return n === MAGENTA && magentaOffen(engine, pi) ? 10 : 0;
    case 'faehigkeit': return n === NECROMANCY && !magentaOffen(engine, pi) && ablage(engine, pi).some(x => skelett(engine, x)) ? 5 : 0;
    case 'kreaturEffekt': return (n === NEKRO || n === COSMIC || n === MAGE) && effektWert(engine, pi, n, a.heroIdx) >= 25 ? 3 : 0;
    case 'artefakt': return n === ANKH ? (ankhHeld(engine, pi) >= 0 ? 6 : 0) : n === CHEESE && engine.gs.currentPhase === MAIN1 ? 2 : 0;
    default: return 0;
  }
}

const beste = (l, f) => l.slice().sort((a, b) => f(b) - f(a))[0];
function antwort(engine, pi, pd) {
  const t = pd?.type, titel = pd?.title || '', H = hand(engine, pi), namen = (pd?.cards || []).map(c => c?.name).filter(Boolean);
  const nimm = (n) => { const c = pd.cards.find(x => x.name === n); return { cardName: c.name, ...(c.source ? { source: c.source } : {}) }; };
  const plaetze = () => (Array.isArray(pd.eligibleIndices) ? pd.eligibleIndices : H.map((_, i) => i)).filter(i => H[i] != null).map(i => ({ i, n: H[i] }));
  if (t === 'cardGallery' && namen.length) {
    if (titel === MAGENTA) return nimm(beste(namen, n => futterWert(engine, pi, n, 'deck')));
    if (titel === NECROMANCY) return nimm(beste(namen, n => vacarnWert(engine, pi, n)));
    if (titel === NEKRO) return nimm(beste(namen, n => legeWert(engine, pi, n)));
    if (titel === CHEESE) return nimm(beste(namen, n => (n === CHOIR && smZiel(engine, pi) === heldIdx(engine, pi, VACARN) && smZiel(engine, pi) >= 0 && !H.includes(SM) ? 100 : legeWert(engine, pi, n) + (n === GUARD ? 12 : 0)) - 25 * anzahl(H, n)));
  }
  if (t === 'zonePick' && titel === NEKRO) {
    const zonen = (pd.zones || []).filter(z => (z.owner ?? pi) === pi), c = nekroZiel(engine, pi)?.n, hi = platzHeld(engine, pi, c, [...new Set(zonen.map(z => z.heroIdx))]), z = zonen.find(x => x.heroIdx === hi);
    return z ? { heroIdx: z.heroIdx, slotIdx: z.slotIdx, owner: z.owner ?? pi } : undefined;
  }
  if (t === 'handPick' && titel.startsWith(LEADERSHIP)) {
    const l = plaetze().map(x => ({ ...x, w: behalten(engine, pi, x.n) })).filter(x => x.w < 30 && !(x.n === GLASS && magentaOffen(engine, pi))).sort((a, b) => a.w - b.w).slice(0, pd.maxSelect || 1);
    return l.length ? { selectedCards: l.map(x => ({ cardName: x.n, handIndex: x.i })) } : { cancelled: true };
  }
  if ((t === 'forceDiscard' || t === 'forceDiscardCancellable') && [MAGENTA, NEKRO, MAGE, INVENTING].some(x => titel === x || titel.startsWith(`${x} Lv`))) {
    const x = plaetze().map(y => ({ ...y, w: abwurfRang(engine, pi, y.n) })).sort((a, b) => a.w - b.w)[0];
    if (!x) return undefined;
    return t === 'forceDiscardCancellable' && x.w >= 28 ? null : { cardName: x.n, handIndex: x.i };
  }
  return undefined;
}

function ziel(engine, pi, { validTargets, config } = {}) {
  const titel = config?.title || config?.source || config?.previewCardName || '';
  if (titel === ANKH) { const hi = ankhHeld(engine, pi), t = (validTargets || []).find(x => x.type === 'hero' && x.owner === pi && x.heroIdx === hi); return t ? [t.id] : undefined; }
  if (titel === BARD) {
    const l = (validTargets || []).map(t => ({ t, w: effektWert(engine, pi, t.cardName, t.heroIdx) })).sort((a, b) => b.w - a.w)[0];
    return l && l.w > 0 ? [l.t.id] : undefined;
  }
  return undefined;
}

const abwurfWert = (engine, pi, n) => Math.round(abwurfRang(engine, pi, n) - 25);

module.exports = {
  name: 'skeletons',
  gilt, veto, vorrang, antwort, ziel, abwurfWert,
  beansprucht: (engine, pi, pd) => antwort(engine, pi, pd) !== undefined,
  // Bausteine (Tests)
  vacarnBereit, magentaOffen, futterWert, vacarnWert, effektWert, nekroZiel, platzHeld, rainWert, behalten, ankhHeld, smZiel,
};
