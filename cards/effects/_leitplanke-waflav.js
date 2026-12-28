// ═══════════════════════════════════════════
//  CPU-LEITPLANKE: Waflav wechselt nach Plan (Structure Deck „Morph and Kill"; gilt für jedes Deck mit Waflav und mindestens vier Aufstiegsformen)
//
//  Die Reihenfolge von Auf- und Abstiegen, Angriff, Ziehen und Schlägen rechnet `_waflav-plan.js` (dort stehen die Vorgaben des Spielgestalters); hier wird nur der jeweils nächste Schritt
//  freigegeben und alles andere an Waflav zurückgehalten. Dazu: Disgruntled Forest Warden und Voice in your Head, sobald ein Ascended Hero steht; Alices Zonen bleiben für die Warden frei
//  (nur sie hat Summoning Magic), Aggressive Town Guard und Ska Harpyformer gehen zu den anderen.
// ═══════════════════════════════════════════

'use strict';

const P = require('./_waflav-plan');
const W = require('./_waflav-shared');
const { hasCardType } = require('./_hooks');

const WARDEN = 'Disgruntled Forest Warden', VOICE = 'Voice in your Head', GUARD = 'Aggressive Town Guard', SKA = 'Ska Harpyformer', KEG = 'Powder Keg', COTTAGE = "Cottage at the Forest's Edge", JUICE = 'Juice', MAGNET = 'Magnetic Potion';
const PERFORMANCE = 'Performance', ALCHEMY = 'Alchemy', LEADERSHIP = 'Leadership', SM = 'Summoning Magic';
const FORM = new Set(P.FORMEN), ANGRIFF = new Set([P.QA, P.HEAVY]);


const spieler = (engine, pi) => engine.gs.players[pi];
const hand = (engine, pi) => spieler(engine, pi).hand || [];
const anzahl = (l, n) => (l || []).reduce((k, c) => k + (c === n ? 1 : 0), 0);
const lebt = (h) => !!h?.name && h.hp > 0;
const stufe = (engine, pi, hi, name) => (spieler(engine, pi).abilityZones?.[hi] || []).find(z => z?.[0] === name)?.length || 0;
const freie = (engine, pi, hi) => (spieler(engine, pi).supportZones?.[hi] || [[], [], []]).slice(0, 3).filter(z => !(z || []).length).length;
const istWaflav = (engine, n) => W.isWaflavName(engine, n);

function gilt(engine, pi) {
  const ps = engine.gs?.players?.[pi];
  return !!ps && P.waflavIdx(engine, pi) >= 0 && [...(ps.mainDeck || []), ...(ps.hand || []), ...(ps.discardPile || [])].filter(n => FORM.has(n)).length >= 4;
}

/** Plan des laufenden eigenen Zuges (gemerkt je Lage in `_waflav-plan.js`; in Rollouts ein schmaler Strahl). */
function plan(engine, pi) {
  if (engine.gs.activePlayer !== pi) return null;
  const z = P.stand(engine, pi);
  return z ? P.plane(z, engine._inMctsSim ? 24 : 160) : null;
}
const schritt = (engine, pi) => plan(engine, pi)?.schritte[0] || null;
const HELD = /^(ab|zieh|anl|surge:\d)$/;

/** Hero mit Summoning Magic für die Warden: dessen Zonen nicht mit Level-0-Creatures füllen, solange woanders Platz ist. */
function wardenPlatz(engine, pi, heroIdx) {
  if (!stufe(engine, pi, heroIdx, SM) || ![...hand(engine, pi), ...(spieler(engine, pi).mainDeck || [])].includes(WARDEN)) return false;
  return [0, 1, 2].some(i => i !== heroIdx && lebt(spieler(engine, pi).heroes?.[i]) && !stufe(engine, pi, i, SM) && freie(engine, pi, i) > 0);
}
const aufgestiegen = (engine, pi) => { const h = spieler(engine, pi).heroes?.[P.waflavIdx(engine, pi)]; return lebt(h) && h.name !== P.BASIS; };

/** Eine Attack, Fighting und ein kleines Opfer (Town Guard, Ska Harpyformer; auch schon auf dem Brett): so kommt Waflav ohne Stormkissed zum ersten Counter. */
function starter(engine, pi, H = hand(engine, pi)) {
  const hi = P.waflavIdx(engine, pi);
  return H.some(n => ANGRIFF.has(n)) && (H.includes(P.FI) || stufe(engine, pi, hi, P.FI) > 0)
    && (H.includes(GUARD) || H.includes(SKA) || engine.cardInstances.some(c => c.zone === 'support' && !c.faceDown && engine.zaehltAlsCreature(c) && (c.counters?.currentHp ?? engine.getEffectiveCardData(c)?.hp ?? 99) <= 80));
}
/** Sitzt Waflav in der Basisform fest: kein Counter und kein Weg dorthin (zwei Stormkissed, oder eines mit Starter)? Dann danach graben. */
function festgefahren(engine, pi) {
  const h = spieler(engine, pi).heroes?.[P.waflavIdx(engine, pi)], s = anzahl(hand(engine, pi), P.S);
  return lebt(h) && h.name === P.BASIS && W.getEvo(h) === 0 && s < 2 && !(s === 1 && starter(engine, pi));
}
/** Magnetic Potion: Stormkissed, solange Waflav festsitzt; sonst das Fehlende. */
function sucheWahl(engine, pi, namen) {
  if (festgefahren(engine, pi) && namen.includes(P.S)) return P.S;
  const w = (n) => (hand(engine, pi).includes(n) ? 8 : 0) * -1 + wertNeu(engine, pi, n);
  return namen.map(n => ({ n, w: w(n) })).sort((a, b) => b.w - a.w)[0]?.n || null;
}
const wertNeu = (engine, pi, n) => { const k = anzahl(hand(engine, pi), n); return behalten(engine, pi, n, k + 1); };

function behalten(engine, pi, n, kopie = anzahl(hand(engine, pi), n)) {
  const da = Math.max(1, kopie), hi = P.waflavIdx(engine, pi), w = spieler(engine, pi).heroes?.[hi], c = W.getEvo(w), nte = (...v) => v[Math.min(da, v.length) - 1], fest = festgefahren(engine, pi);
  const waflavTot = !lebt(w), creatures = engine.cardInstances.filter(x => x.zone === 'support' && !x.faceDown && (x.controller ?? x.owner) !== pi && engine.zaehltAlsCreature(x)).length;
  if (FORM.has(n) && waflavTot) return 12;
  switch (n) {
    case P.S: return nte(96, 78, 52, 40);
    case P.G: return nte(56, 20); case P.F: return nte(58, 24); case P.T: return nte(46, 16);
    case P.D: return nte(c >= 3 ? 60 : 34, 8);
    case WARDEN: return [0, 1, 2].some(i => lebt(spieler(engine, pi).heroes?.[i]) && stufe(engine, pi, i, SM) && freie(engine, pi, i) > 0) ? nte(74, 60, 34) : 14;
    case VOICE: return fest ? nte(22, 10) : nte(50, 20, 8);
    case P.HEAVY: return nte(56, 34, 18); case P.QA: return nte(58, 32, 18);
    case P.FI: return stufe(engine, pi, hi, P.FI) < 1 ? nte(82, 40) : stufe(engine, pi, hi, P.FI) < 3 ? nte(40, 26) : 12;
    case GUARD: return nte(54, 28); case SKA: return nte(48, 26);
    case P.LAMPE: return 36; case P.VIAL: return 46; case KEG: return creatures >= 2 ? 42 : 18;
    case ALCHEMY: return nte(40, 24); case LEADERSHIP: return nte(34, 18); case PERFORMANCE: return nte(26, 14); case JUICE: return nte(20, 10);
    case COTTAGE: return engine.cardInstances.some(x => x.zone === 'area' && x.name === COTTAGE) ? 4 : 30;
    default: return 44;
  }
}
const SCHWELLE = 37;

function veto(engine, pi, a) {
  const n = a?.cardName, ps = spieler(engine, pi);
  if (!ps || !n) return false;
  switch (a.art) {
    case 'aufstieg': return FORM.has(n) && !String(schritt(engine, pi) || '').startsWith(`auf:${n}`);
    case 'handEffekt': return n === P.S && schritt(engine, pi) !== 'wurf';
    case 'heldEffekt': return istWaflav(engine, n) && !HELD.test(schritt(engine, pi) || '');
    case 'artefakt': case 'trank': {
      if (n !== P.LAMPE && n !== P.VIAL) return false;
      const s = plan(engine, pi)?.schritte || [], k = s.indexOf(n === P.LAMPE ? 'lampe' : 'vial');
      return k > 0;                                                                                                              // später in diesem Zug, in der passenden Form
    }
    case 'karte': {
      if (ANGRIFF.has(n) && a.heroIdx === P.waflavIdx(engine, pi)) return schritt(engine, pi) !== (n === P.QA ? 'qa' : 'heavy') && !(n === P.QA && !a.zusatz && !plan(engine, pi)?.schritte.includes('heavy'));
      if (ANGRIFF.has(n)) { const s = plan(engine, pi)?.schritte || []; return s.includes(n === P.QA ? 'qa' : 'heavy'); }        // die Attack gehört Waflav
      if (n === VOICE) return hand(engine, pi).length >= 6;
      if (n === WARDEN) return false;
      const cd = engine._getCardDB()[n];
      return !!cd && hasCardType(cd, 'Creature') && wardenPlatz(engine, pi, a.heroIdx);
    }
    default: return false;
  }
}

function vorrang(engine, pi, a) {
  const n = a?.cardName;
  switch (a?.art) {
    case 'aufstieg': return FORM.has(n) && String(schritt(engine, pi) || '').startsWith(`auf:${n}`) ? 10 : 0;
    case 'handEffekt': return n === P.S && schritt(engine, pi) === 'wurf' ? 10 : 0;
    case 'heldEffekt': case 'heldEffektPflicht': return istWaflav(engine, n) && HELD.test(schritt(engine, pi) || '') ? 20 : 0;
    case 'artefakt': return n === P.LAMPE && schritt(engine, pi) === 'lampe' ? 10 : 0;
    case 'areaEffekt': return n === COTTAGE ? 5 : 0;
    case 'karte':
      if (n === WARDEN) return 30;
      if (n === VOICE) return hand(engine, pi).length <= 5 ? 25 : 0;
      if (a.heroIdx === P.waflavIdx(engine, pi) && ANGRIFF.has(n)) return schritt(engine, pi) === (n === P.QA ? 'qa' : 'heavy') ? 40 : 0;
      return 0;
    default: return 0;
  }
}

function antwort(engine, pi, pd) {
  const t = pd?.type, titel = pd?.title || '', karten = pd?.cards || [];
  if (istWaflav(engine, titel) && engine.gs.activePlayer === pi) {
    const s = schritt(engine, pi) || '';
    if (t === 'confirm') return { confirmed: s === 'ab' };
    if (t === 'optionPicker') {
      const o = pd.options || [], id = titel === P.BASIS ? (s === 'zieh' ? 'draw' : s === 'anl' ? 'attach' : null) : o.some(x => x.id === 'surge') ? (s === 'ab' ? 'descend' : s.startsWith('surge') ? 'surge' : null) : s.startsWith('surge') ? s.split(':')[1] : null;
      return id && o.some(x => String(x.id) === id) ? { optionId: id } : undefined;
    }
    if (t === 'cardGalleryMulti' && titel === P.BASIS) {
      const i = karten.findIndex(c => c.name === P.FI && c.source === 'deck');
      return s === 'anl' && i >= 0 ? { selectedCards: [P.FI], selectedIndices: [i], selectedSources: ['deck'] } : undefined;
    }
    if (t === 'cardGallery' && titel === P.S) { const c = suche(engine, pi, karten.map(k => k.name)); return c ? { cardName: c, source: 'deck' } : undefined; }
    if (t === 'cardGallery' && titel === P.D) { const c = [P.S, P.G, P.F, P.T].find(f => karten.some(k => k.name === f)); return c ? { cardName: c, source: 'discard' } : { cancelled: true }; }
  }
  if (t === 'handPick' && titel.startsWith('Leadership')) {
    const H = hand(engine, pi), l = (pd.eligibleIndices || H.map((_, i) => i)).map(i => ({ i, w: behalten(engine, pi, H[i]) })).sort((x, y) => x.w - y.w), graben = festgefahren(engine, pi), weg = l.filter(x => x.w < (graben ? (starter(engine, pi) ? 50 : 70) : SCHWELLE)).slice(0, pd.maxSelect || 1);
    if (!weg.length && /Lv3$/.test(titel) && l.length) weg.push(l[0]);
    return weg.length ? { selectedCards: weg.map(x => ({ cardName: H[x.i], handIndex: x.i })) } : { cancelled: true };
  }
  if (t === 'cardGallery' && titel === MAGNET) { const n = sucheWahl(engine, pi, [...new Set(karten.map(k => k.name))]), c = karten.find(k => k.name === n); return c ? { cardName: c.name, ...(c.source ? { source: c.source } : {}) } : undefined; }
  if (t === 'forceDiscard') {
    const H = hand(engine, pi), x = (pd.eligibleIndices || H.map((_, i) => i)).map(i => ({ i, n: H[i] })).filter(y => y.n != null).sort((p, q) => behalten(engine, pi, p.n) - behalten(engine, pi, q.n))[0];
    return x ? { cardName: x.n, handIndex: x.i } : undefined;
  }
  return undefined;
}
/** Welche Form sucht Stormkissed? Beim Prompt ist der Aufstieg schon bezahlt (+2 Counter): jede Wahl an der Lage nach dem Aufstieg durchrechnen. */
function suche(engine, pi, namen) {
  const z = P.stand(engine, pi);
  if (!z) return namen.includes(P.S) ? P.S : namen[0];
  const w = (n) => { const j = P.FORMEN.indexOf(n); return P.plane({ ...z, K: z.K.map((x, i) => x - (i === j ? 1 : 0)), H: z.H.map((x, i) => x + (i === j ? 1 : 0)), gross: z.gross + 1 }, 60).wert; };
  return namen.filter(n => FORM.has(n)).map(n => ({ n, w: w(n) })).sort((a, b) => b.w - a.w)[0]?.n || null;
}

function ziel(engine, pi, { validTargets, config } = {}) {
  const titel = config?.title || '', V = validTargets || [];
  if (titel === COTTAGE) { const t = V.find(x => x.owner === pi && istWaflav(engine, x.cardName)); return t ? [t.id] : undefined; }
  if (titel === P.S) { const t = V.find(x => x.owner === pi && x.heroIdx === P.waflavIdx(engine, pi)); return t ? [t.id] : undefined; }
  if (titel === P.D) {   // Deep-Drowneds Schlag: der Hero, den genau diese Counter fällen, sonst der mit den wenigsten HP
    const d = 100 * (+(/(\d) times? to one target/.exec(config.description || '')?.[1]) || 1);
    const w = (t) => { const x = engine.gs.players[t.owner]?.heroes?.[t.heroIdx]; return t.type !== 'hero' || !lebt(x) || engine.heroSideOf(t.owner, x) === pi || x.statuses?.immune ? -1 : x.statuses?.shielded ? 1 : x.hp <= d ? 2000 + x.hp : 1500 - x.hp / 10; };
    const b = V.map(t => ({ t, w: w(t) })).filter(x => x.w >= 0).sort((x, y) => y.w - x.w)[0];
    return b ? [b.t.id] : undefined;
  }
  if (!ANGRIFF.has(titel) || engine.gs.activePlayer !== pi) return undefined;
  const h = spieler(engine, pi).heroes?.[P.waflavIdx(engine, pi)], wirker = spieler(engine, pi)._resolvingCard?.heroIdx;
  if (!lebt(h) || (wirker != null && wirker !== P.waflavIdx(engine, pi))) return undefined;
  const d = titel === P.QA ? (h.baseAtk || P.ATK[h.name]) : h.atk, zaehlt = h.name === P.BASIS || h.name === P.T, starter = h.name === P.BASIS && !W.getEvo(h) && !hand(engine, pi).includes(P.S);
  const wert = (t) => {
    if (t.type === 'hero') {
      const x = engine.gs.players[t.owner]?.heroes?.[t.heroIdx];
      if (!lebt(x) || engine.heroSideOf(t.owner, x) === pi || x.statuses?.immune) return -1;
      return x.statuses?.shielded ? 6 : x.hp <= d ? 260 + x.hp * 0.2 + (zaehlt ? 32 : 0) : d * (0.2 + 0.1 * d / x.hp) + (titel === P.HEAVY && !x.statuses?.stunned ? Math.min(12, (x.atk || 0) / 10) : 0);
    }
    const c = t.cardInstance || engine.cardInstances.find(y => y.zone === 'support' && y.owner === t.owner && y.heroIdx === t.heroIdx && y.zoneSlot === t.slotIdx);
    if (!c) return -1;
    let v = 40; try { v = engine.kreaturWert(c); } catch { /* Mittelwert */ }
    const tot = (c.counters?.currentHp ?? engine.getEffectiveCardData(c)?.hp ?? 50) <= d;
    if ((c.controller ?? c.owner) === pi) return starter && tot ? 74 - v * 0.5 : -1;
    return tot ? Math.max(24, v * 0.8) + (zaehlt ? 32 : 0) : 4;
  };
  const b = V.map(t => ({ t, w: wert(t) })).filter(x => x.w >= 0).sort((p, q) => q.w - p.w)[0];
  return b ? [b.t.id] : undefined;
}

/** Ohne Stormkissed und ohne Starter steht das Deck still: neue Hand. */
const mulligan = (engine, pi, H) => (H.includes(P.S) || starter(engine, pi, H) ? 'keep' : 'mulligan');

module.exports = {
  name: 'waflav',
  mulligan,
  gilt, veto, vorrang, antwort, ziel,
  beansprucht: (engine, pi, pd) => antwort(engine, pi, pd) !== undefined,
  plan, schritt, aufgestiegen, behalten, wardenPlatz, suche, starter, festgefahren, sucheWahl,
};
