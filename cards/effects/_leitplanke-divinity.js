// ═══════════════════════════════════════════
//  CPU-LEITPLANKE: Archibald und Divinity (Structure Deck „To Attain Divinity": Barker, Archibald, Kazena; gilt für jedes Deck mit Archibald und Sacrifice to Divinity)
//
//  Mit dem Spielgestalter abgestimmt, 29.12.2026:
//   · Divinity IMMER an Archibald, sofern möglich; Performance verstärkt Divinity, nicht Wisdom.
//   · Barker legt immer Hell Fox: das vorgesehene Opfer für Sacrifice to Divinity (stirbt er vorher, sucht er Ersatz).
//   · Liegt ein starker Spell auf der Hand, wird erst gewirkt und danach mit Kazena aufgefüllt, sonst zuerst gezogen.
//   · Adventurousness nie statt eines großen Spells.
//   · Doppelter Spell: Beim Bezahlen für Wisdom geht zuerst ein zweiter Normal Spell in die Ablage, den Archibald (eine Stufe höher) gleich mitwirkt.
//   · Schaden geht vor; Guardian Angel auf Archibald, Prophecy of Tempeste auf Barker oder Kazena (mehr HP, bei ähnlichen Werten Barker).
//   · Golden Ankh holt Archibald für einen großen Zug zurück.
// ═══════════════════════════════════════════

'use strict';

const { hasCardType } = require('./_hooks');
const { loadCardEffect } = require('./_loader');
const Ertragsbuch = require('./_ertragsbuch');

const BARKER = 'Barker, the Monster Tamer', ARCHI = 'Archibald, the Archmage', KAZENA = 'Kazena, the Storming Rebel';
const CHAIN = 'Chain Lightning', HAMMER = 'Magic Hammer', AVALANCHE = 'Flame Avalanche', ERASER = 'Eraser Beam', FORBIDDEN = 'Forbidden Zone', GUARDIAN = 'Guardian Angel', PROPHECY = 'Prophecy of Tempeste', SWAP = 'Compulsory Body Swap';
const SACRIFICE = 'Sacrifice to Divinity', GIFT = 'Divine Gift of Sacrifice', DIVINITY = 'Divinity', WISDOM = 'Wisdom', PERFORMANCE = 'Performance', ADVENTURE = 'Adventurousness';
const FOX = 'Hell Fox', SKA = 'Ska Harpyformer', ANKH = 'Golden Ankh', IDOL = 'Idol of Crestina', CHEST = 'Treasure Chest', GEAR = 'Dark Gear', TEA = 'Tea', YEETING = 'The Yeeting', MARTYRY = 'Martyry', RUSTY = 'Rusty Touch', WHEELS = 'Wheels';
const GROSS = [CHAIN, HAMMER, AVALANCHE, ERASER, FORBIDDEN, GUARDIAN, PROPHECY];
const MAIN1 = 2, ACTION = 3, STARK = 60, DOPPEL_KEY = 'archibald-discard-cast';

const spieler = (engine, pi) => engine.gs.players[pi];
const hand = (engine, pi) => spieler(engine, pi)?.hand || [];
const anzahl = (l, n) => (l || []).reduce((k, c) => k + (c === n ? 1 : 0), 0);
const db = (engine, n) => engine._getCardDB()[n];
const lebt = (h) => !!h?.name && h.hp > 0;
const heldIdx = (engine, pi, n) => (spieler(engine, pi).heroes || []).findIndex(h => h?.name === n);
const heroVon = (engine, pi, n) => spieler(engine, pi).heroes?.[heldIdx(engine, pi, n)];
const lebende = (engine, pi) => (spieler(engine, pi).heroes || []).map((_, i) => i).filter(i => lebt(spieler(engine, pi).heroes[i]));
const zauberfaehig = (h) => lebt(h) && !['frozen', 'stunned', 'negated', 'webbed', 'bound', 'nulled', 'magic_silenced', 'frightened', 'berserked', 'polymorphed'].some(s => h.statuses?.[s]);
const verbraucht = (engine, key) => engine.gs.hoptUsed?.[key] === engine.gs.turn;
const stufe = (engine, pi, hi, n) => (spieler(engine, pi).abilityZones?.[hi] || []).find(z => z?.[0] === n)?.length || 0;
const frei = (engine, pi, hi) => (spieler(engine, pi).supportZones?.[hi] || []).slice(0, 3).filter(z => !(z || []).length).length;
const brett = (engine, pi) => (engine.cardInstances || []).filter(c => c && c.zone === 'support' && !c.faceDown && (c.controller ?? c.owner) === pi && engine.zaehltAlsCreature(c));
const hp = (engine, c) => c.counters?.currentHp ?? db(engine, c.name)?.hp ?? 50;
const geschuetzt = (engine, pi) => engine.gs.firstTurnProtectedPlayer === engine.opponentOf(pi);
const normalSpell = (cd) => cd?.cardType === 'Spell' && String(cd.subtype || '').toLowerCase() === 'normal';

function gilt(engine, pi) {
  const ps = engine.gs?.players?.[pi];
  return !!ps && (ps.heroes || []).some(h => h?.name === ARCHI) && [...(ps.mainDeck || []), ...(ps.hand || [])].includes(SACRIFICE);
}

// ── Spells: Wert und Kosten ──────────────────────────────────────────────────

/** Wert dieses Spells in der jetzigen Lage (Schaden, besiegte Ziele, Schutz). */
function spellWert(engine, pi, n) {
  const oi = engine.opponentOf(pi), schutz = geschuetzt(engine, pi);
  const h = schutz ? [] : (spieler(engine, oi).heroes || []).filter(x => lebt(x) && !x.statuses?.shielded).map(x => x.hp).sort((a, b) => b - a), c = schutz ? [] : brett(engine, oi);
  const treffer = (hpZiel, s) => (hpZiel <= s ? 130 : 0.3 * s), kreatur = (x, s) => (hp(engine, x) <= s ? 0.7 * Ertragsbuch.verlust(engine, x) : 4);
  switch (n) {
    case CHAIN: return h.reduce((s, x, i) => s + (i < 3 ? treffer(x, [200, 150, 100][i]) : 0), 0) + c.slice(0, Math.max(0, 3 - h.length)).reduce((s, x) => s + kreatur(x, 100), 0);   // der Gegner wählt: stärkster Treffer auf den dicksten Hero
    case HAMMER: return Math.max(0, ...h.map(x => treffer(x, 300)), ...c.map(x => kreatur(x, 300)));
    case AVALANCHE: return h.reduce((s, x) => s + treffer(x, 150), 0) + c.reduce((s, x) => s + kreatur(x, 150), 0);
    case ERASER: return h.length ? 130 + 0.08 * h[0] : 0;
    case FORBIDDEN: return h.length ? h.reduce((s, x) => s + treffer(x, 50), 0) + 25 * h.length + c.reduce((s, x) => s + kreatur(x, 50), 0) : 0;
    case GUARDIAN: return lebt(heroVon(engine, pi, ARCHI)) && !brettKarte(engine, pi, GUARDIAN) ? 66 : 0;
    case PROPHECY: return !brettKarte(engine, pi, PROPHECY) && prophecyHeld(engine, pi) >= 0 ? 58 : 0;
    default: return 0;
  }
}
const brettKarte = (engine, pi, n) => (engine.cardInstances || []).some(c => c && c.zone === 'support' && c.name === n && (c.controller ?? c.owner) === pi);
/** Barker oder Kazena, wer mehr HP hat; bei ähnlichen Werten Barker. */
function prophecyHeld(engine, pi) {
  const b = heldIdx(engine, pi, BARKER), k = heldIdx(engine, pi, KAZENA), H = (i) => (i >= 0 && lebt(spieler(engine, pi).heroes[i]) && frei(engine, pi, i) > 0 ? spieler(engine, pi).heroes[i].hp : -1);
  return H(b) < 0 && H(k) < 0 ? -1 : H(b) >= H(k) - 60 && H(b) > 0 ? b : k;
}
/** Erlaubt die Karte selbst, sie jetzt zu spielen? (Eraser Beam: einziger Spell des Zuges, einmal pro Spiel; Flame Avalanche …) */
function erlaubt(engine, pi, n) {
  const s = loadCardEffect(n), schon = spieler(engine, pi)._oncePerGameUsed;
  if (schon?.has?.(s?.oncePerGameKey || n)) return false;
  try { return typeof s?.spellPlayCondition !== 'function' || s.spellPlayCondition(engine.gs, pi, engine) !== false; } catch { return true; }
}
/** Handkarten, die Hero `hi` für diesen Spell abwerfen muss; -1 = er kann ihn nicht wirken. `plus`: Stufenzuschlag (Archibalds Zusatz-Spell). */
function kosten(engine, pi, hi, n, plus = 0) {
  const cd = plus ? { ...db(engine, n), level: (db(engine, n)?.level || 0) + plus } : db(engine, n);                                // stufe-ok: Zuschlag auf den Rohwert, die Engine senkt danach
  try { return engine.heroMeetsLevelReq(pi, hi, cd) ? Math.max(0, engine.getWisdomDiscardCost(pi, hi, cd)) : -1; } catch { return -1; }
}
/** Welchen Normal Spell kann Archibald aus dem Abwurf mitwirken? `karten`: Hand ohne den laufenden Spell, `ab`: so viele davon gehen als Kosten weg. */
function doppelWahl(engine, pi, karten, ab, laufend = null) {
  const a = heldIdx(engine, pi, ARCHI), h = spieler(engine, pi).heroes?.[a];
  if (a < 0 || ab < 1 || !zauberfaehig(h) || verbraucht(engine, `${DOPPEL_KEY}:${pi}`) || engine.gs._archibaldCasting) return null;
  const schon = h._archibaldSpellsCastThisTurn || [];
  return [...new Set(karten)].filter(n => normalSpell(db(engine, n)) && !schon.includes(n) && ![ERASER, SWAP, GIFT, SACRIFICE].includes(n) && !(laufend?.name === n && laufend.hi === a) && !(n === AVALANCHE || laufend?.name === AVALANCHE))
    .map(n => ({ n, w: spellWert(engine, pi, n), k: kosten(engine, pi, a, n, 1) })).filter(x => x.k >= 0 && x.k <= karten.length - ab && x.w > 0).sort((x, y) => (y.w - 5 * y.k) - (x.w - 5 * x.k))[0] || null;
}
/** Beste Aktion: { hi, n, w, k, doppel } oder null. `mitTot`: ein toter Hero, der gerade zurückkäme (Golden Ankh). */
function besterSpell(engine, pi, { nur = null, held = null } = {}) {
  const H = hand(engine, pi), l = [];
  for (const n of new Set(H.filter(x => GROSS.includes(x) && (!nur || x === nur)))) {
    const w = spellWert(engine, pi, n);
    if (w <= 0 || !erlaubt(engine, pi, n)) continue;
    for (const hi of lebende(engine, pi)) {
      const h = spieler(engine, pi).heroes[hi];
      if ((held != null && hi !== held) || !zauberfaehig(h) || (h.name === ARCHI && (h._archibaldSpellsCastThisTurn || []).includes(n))) continue;
      const k = kosten(engine, pi, hi, n), rest = H.slice(); rest.splice(rest.indexOf(n), 1);
      if (k < 0 || k > rest.length) continue;
      const d = n === ERASER ? null : doppelWahl(engine, pi, rest, k, { name: n, hi });
      l.push({ hi, n, k, doppel: d, w: w - 5 * k + (d ? 0.9 * d.w - 5 * d.k : 0) });
    }
  }
  return l.sort((a, b) => b.w - a.w)[0] || null;
}
/** Dasselbe, als stünde Hero `hi` wieder (Golden Ankh). */
function spellMit(engine, pi, hi) {
  const h = spieler(engine, pi).heroes?.[hi], alt = h?.hp;
  if (!h?.name || alt > 0) return null;
  h.hp = 100;   // engine-direkt-ok: CPU-Probe am Zustand, im finally zurückgesetzt
  try { return besterSpell(engine, pi); } finally { h.hp = alt; }   // engine-direkt-ok: Rücksetzen der Probe
}
function ankhHeld(engine, pi) {
  if (engine.gs.currentPhase !== MAIN1) return -1;
  const a = heldIdx(engine, pi, ARCHI), k = heldIdx(engine, pi, KAZENA), ps = spieler(engine, pi), jetzt = besterSpell(engine, pi)?.w || 0, tot = (i) => i >= 0 && !(ps.heroes[i].hp > 0) && engine.canReviveHero(ps.heroes[i]);
  if (tot(a) && (spellMit(engine, pi, a)?.w || 0) >= jetzt + 45) return a;
  if (tot(k) && hand(engine, pi).length <= 3 && !verbraucht(engine, engine.heroHoptKey(KAZENA, pi)) && (ps.mainDeck || []).length >= 12 && (!tot(a) || anzahl(hand(engine, pi), ANKH) > 1)) return k;
  return -1;
}

// ── Divinity ─────────────────────────────────────────────────────────────────

/** Kann (und soll) Archibald noch Divinity bekommen? */
const divinityOffen = (engine, pi) => { const a = heldIdx(engine, pi, ARCHI); return a >= 0 && lebt(spieler(engine, pi).heroes[a]) && stufe(engine, pi, a, DIVINITY) < 3; };
/** Kazena wartet, solange vorher noch ein starker Spell gewirkt wird (danach füllt sie auf). */
const erstWirken = (engine, pi) => engine.gs.currentPhase <= ACTION && (besterSpell(engine, pi)?.w || 0) >= STARK;
const kazenaZieht = (engine, pi) => 7 - hand(engine, pi).length >= 1 && (spieler(engine, pi).mainDeck || []).length - (7 - hand(engine, pi).length) >= 5;

// ── Hand und Suche ───────────────────────────────────────────────────────────

/** Wie gern behält die CPU diese Handkarte? (Wisdom-Kosten nehmen die niedrigsten zuerst) */
function behalten(engine, pi, n) {
  const H = hand(engine, pi), k = anzahl(H, n), a = heldIdx(engine, pi, ARCHI), aLebt = lebt(spieler(engine, pi).heroes[a]), D = aLebt ? stufe(engine, pi, a, DIVINITY) : 0, W = aLebt ? stufe(engine, pi, a, WISDOM) : 3;
  if (GROSS.includes(n)) return 50 + 0.2 * Math.min(200, spellWert(engine, pi, n)) - 16 * (k - 1);
  switch (n) {
    case SACRIFICE: return (divinityOffen(engine, pi) ? 74 : 12) - 34 * (k - 1);
    case PERFORMANCE: return (D >= 1 && D < 3 ? 70 : D === 0 && aLebt ? 42 : 14) - 26 * (k - 1);
    case WISDOM: return (aLebt && W < 3 ? 62 : 30) - 14 * (k - 1);
    case ANKH: return (aLebt ? 36 : 82) - 24 * (k - 1);
    case FOX: return brett(engine, pi).length ? 30 : 52; case SKA: return (D >= 1 && D < 3 && !H.includes(PERFORMANCE) ? 56 : 38) - 12 * (k - 1);
    case MARTYRY: return 28 - 10 * (k - 1); case IDOL: return 40 - 14 * (k - 1); case RUSTY: return 16; case GEAR: return 20; case WHEELS: return (spieler(engine, pi).gold || 0) >= 10 ? 58 : 24;
    case TEA: return 12; case YEETING: return 14; case CHEST: return (spieler(engine, pi).gold || 0) >= 10 ? 5 : 18; case DIVINITY: return 7; case SWAP: return 9; case GIFT: return 10;       // Sacrifice to Divinity holt Divinity auch aus der Ablage
    default: return 26;
  }
}
/** Was fehlt am meisten? (Hell Fox, Idol of Crestina) */
function suchWert(engine, pi, n) {
  const H = hand(engine, pi), a = heldIdx(engine, pi, ARCHI), aLebt = lebt(spieler(engine, pi).heroes[a]), D = aLebt ? stufe(engine, pi, a, DIVINITY) : 0, opfer = brett(engine, pi).length > 0 || H.includes(SKA) || H.includes(FOX);
  const starke = H.filter(x => GROSS.includes(x) && spellWert(engine, pi, x) >= STARK).length, da = H.includes(n) ? 34 : 0;
  if (GROSS.includes(n)) return (starke === 0 ? 62 : 40) - (n === AVALANCHE ? 6 : 0) + 0.18 * Math.min(240, spellWert(engine, pi, n) || (n === CHAIN ? 160 : n === HAMMER ? 120 : 40)) - da;
  switch (n) {
    case SACRIFICE: return (aLebt && D === 0 && opfer ? 92 : aLebt && D < 3 && opfer ? 60 : 20) - da;
    case SKA: return (!opfer && aLebt && D < 3 ? (H.includes(SACRIFICE) ? 100 : 86) : D >= 1 && D < 3 && !H.includes(PERFORMANCE) ? 66 : 26) - da;
    case PERFORMANCE: return (D >= 1 && D < 3 ? 64 : 18) - da;
    case ANKH: return (aLebt ? 24 : 96) - da;
    case WISDOM: return (aLebt && stufe(engine, pi, a, WISDOM) < 3 ? 78 : 22) - da;
    case WHEELS: return (spieler(engine, pi).gold || 0) >= 10 && H.length <= 3 ? 60 : 20;
    default: return 10;
  }
}

// ── Vertrag ──────────────────────────────────────────────────────────────────

function veto(engine, pi, a) {
  const n = a?.cardName, ps = spieler(engine, pi), i = heldIdx(engine, pi, ARCHI);
  switch (a?.art) {
    case 'karte': {
      if (n === ADVENTURE) return (besterSpell(engine, pi)?.w || 0) > 0;
      if (n === SACRIFICE) return !divinityOffen(engine, pi) && (lebt(ps.heroes[i]) || [...hand(engine, pi), ...(ps.mainDeck || [])].includes(ANKH));
      if (n === GIFT || n === SWAP) return true;                                                                                     // opfern bzw. vertauschen gerade die Abilities, auf denen das Deck steht
      if (GROSS.includes(n)) { const b = besterSpell(engine, pi, { nur: n }); return !b || b.hi !== a.heroIdx; }
      if (n === SKA || n === FOX) { const b = heldIdx(engine, pi, BARKER); return a.heroIdx !== b && lebt(ps.heroes[b]) && frei(engine, pi, b) > 0; }   // Barker hat die meisten HP für Skas 50 Schaden
      return false;
    }
    case 'heldEffekt': return n === KAZENA && (erstWirken(engine, pi) || !kazenaZieht(engine, pi));
    case 'kreaturEffekt': return n === SKA && divinityOffen(engine, pi) && lebt(ps.heroes[i]) && stufe(engine, pi, i, WISDOM) >= 3;  // die Performance gehört auf Divinity
    case 'faehigkeitAnlegen': {
      if (!lebt(ps.heroes[i])) return false;
      if (n === PERFORMANCE) return a.heroIdx !== i || stufe(engine, pi, i, DIVINITY) < 1 || stufe(engine, pi, i, DIVINITY) > 2 || ps.heroes[i].hp <= 50;
      if (n === WISDOM) return a.heroIdx !== i && stufe(engine, pi, i, WISDOM) < 3 && !ps.abilityGivenThisTurn?.[i];
      return false;
    }
    case 'artefakt':
      if (n === ANKH) return ankhHeld(engine, pi) < 0;
      return n === CHEST && (ps.gold || 0) >= 10;                                                                                    // Gold ist da: lieber Wisdom-Futter
    default: return false;
  }
}

function vorrang(engine, pi, a) {
  const n = a?.cardName;
  switch (a?.art) {
    case 'karte': {
      if (n === SACRIFICE) return divinityOffen(engine, pi) ? 12 : 0;
      if (GROSS.includes(n)) { const b = besterSpell(engine, pi, { nur: n }); return b && b.hi === a.heroIdx && b.w > 0 ? 2 + b.w / 50 : 0; }
      if (n === SKA && a.zusatz) return 3;
      return hasCardType(db(engine, n) || {}, 'Creature') && !a.zusatz ? 1 : 0;                                                      // lieber eine Creature als Gold, das niemand braucht
    }
    case 'heldEffekt': return n === KAZENA && !erstWirken(engine, pi) && kazenaZieht(engine, pi) ? 5 : 0;
    case 'artefakt': return n === ANKH ? (ankhHeld(engine, pi) >= 0 ? 6 : 0) : n === WHEELS ? (hand(engine, pi).length <= 4 ? 3 : 0) : 0;
    default: return 0;
  }
}

const beste = (l, f) => l.slice().sort((x, y) => f(y) - f(x))[0];
function antwort(engine, pi, pd) {
  const t = pd?.type, titel = pd?.title || '', namen = (pd?.cards || []).map(c => c?.name).filter(Boolean), H = hand(engine, pi);
  const nimm = (n) => { const c = pd.cards.find(x => x.name === n); return { cardName: c.name, ...(c.source ? { source: c.source } : {}) }; };
  if (t === 'cardGallery' && namen.length) {
    if (titel === BARKER && namen.includes(FOX)) return nimm(FOX);
    if (titel === FOX || titel === IDOL) return nimm(beste(namen, n => suchWert(engine, pi, n)));
    if (titel === ARCHI) return nimm(beste(namen, n => spellWert(engine, pi, n)));
    if (titel === SACRIFICE) return pd.cards.find(c => c.source === 'hand') ? { cardName: DIVINITY, source: 'hand' } : undefined;    // die Kopie der Hand ist sonst wertlos
  }
  if (t === 'confirm' && titel === ARCHI && pd.showCard) return spellWert(engine, pi, pd.showCard) > 0 ? { confirmed: true } : null;
  if (t === 'abilityAttachTarget' && pd.cardName === DIVINITY) { const a = heldIdx(engine, pi, ARCHI); return (pd.eligibleHeroIdxs || []).includes(a) ? { heroIdx: a } : undefined; }
  if (t === 'forceDiscard' && titel === 'Wisdom Cost') {
    const l = (Array.isArray(pd.eligibleIndices) ? pd.eligibleIndices : H.map((_, i) => i)).filter(i => H[i] != null).map(i => ({ i, n: H[i] })), ab = Number(/must \w+ (\d+) more/.exec(pd.description || '')?.[1]) || 1;
    const d = doppelWahl(engine, pi, l.map(x => x.n), ab), x = (d && l.find(y => y.n === d.n)) || l.sort((p, q) => behalten(engine, pi, p.n) - behalten(engine, pi, q.n))[0];
    return x ? { cardName: x.n, handIndex: x.i } : undefined;
  }
  return undefined;
}

function ziel(engine, pi, { validTargets, config } = {}) {
  const titel = config?.title || config?.source || config?.previewCardName || '', heroId = (hi) => { const t = (validTargets || []).find(x => x.type === 'hero' && x.owner === pi && x.heroIdx === hi); return t ? [t.id] : undefined; };
  if (titel.startsWith(`${SACRIFICE} — Sacrifice`)) {
    const rang = (t) => (t.cardName === FOX ? 0 : t.cardName === SKA ? 2 : 1);                                                       // Hell Fox zuerst, dann Gestohlenes, dann Ska
    const t = (validTargets || []).slice().sort((x, y) => rang(x) - rang(y))[0];
    return t ? [t.id] : undefined;
  }
  if (titel === GUARDIAN) return heroId(heldIdx(engine, pi, ARCHI));
  if (titel === PROPHECY) return heroId(prophecyHeld(engine, pi));
  if (titel === ANKH) return heroId(ankhHeld(engine, pi));
  return undefined;
}

/** Performance auf Archibald gehört auf Divinity (Vertrag `jokerPlatz`). */
function jokerPlatz(engine, pi, { cardName, heroIdx, kandidaten }) {
  if (cardName !== PERFORMANCE || heroIdx !== heldIdx(engine, pi, ARCHI)) return undefined;
  return kandidaten.find(c => c.zoneSlot >= 0 && spieler(engine, pi).abilityZones?.[heroIdx]?.[c.zoneSlot]?.[0] === DIVINITY);
}

const abwurfWert = (engine, pi, n) => Math.round(behalten(engine, pi, n) - 30);

module.exports = {
  name: 'divinity',
  gilt, veto, vorrang, antwort, ziel, abwurfWert, jokerPlatz,
  beansprucht: (engine, pi, pd) => antwort(engine, pi, pd) !== undefined,
  // Bausteine (Tests)
  spellWert, kosten, doppelWahl, besterSpell, ankhHeld, erstWirken, behalten, suchWert, prophecyHeld,
};
