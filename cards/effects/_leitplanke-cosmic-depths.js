// ═══════════════════════════════════════════
//  CPU-LEITPLANKE: Structure Deck „Depths of the Cosmos" (Blackstache, Argos, Cooldin) und jedes andere Argos-Deck ohne Alice mit Analyzer im Deck
//
//  Baut auf den Regeln des Kampagnen-Bosses auf (`_leitplanke-cosmic-observer.js`: Counter-Reserve, Umschichten, Tokens legen, Gerrymander,
//  Token-Schaden) und setzt darüber, was dieses Deck anders macht. Vorgaben des Spielgestalters (26.12.2026):
//   · Siegplan: so früh wie möglich so viele Invader Tokens wie möglich.
//   · Life-Searcher ist allgemein niedrige Priorität — nur, wenn sonst nichts zu legen ist (liegt er, wird er zum Invader und bringt damit zwei Tokens).
//   · Summoning Magic 3 nebenbei: erst Argos auf 2, dann Blackstache auf 1, dann erst höher.
//   · Cooldin legt The Cosmic Depths trotzdem immer, auch wenn der Gegner sie mitbenutzt.
//
//  Dazu, aus der Beobachtung (48 Partien): The Cosmic Depths jede Runde nutzen (Futter: Invader und überzählige Karten von der Hand); kein Zug ohne
//  Beschwörung, solange eine Creature auf der Hand liegt; Argos' letzte freie Zone freihalten; Deepsea Idol und Cosmic Malfunction wirklich spielen.
// ═══════════════════════════════════════════

'use strict';

const Observer = require('./_leitplanke-cosmic-observer');

const ARGOS = 'Argos, the Eye of the Cosmos', ALICE = 'Alice, the Puppeteer Girl', COOLDIN = 'Cooldin, King of Coolness';
const ANALYZER = 'Analyzer from the Cosmic Depths', GATHERER = 'Gatherer from the Cosmic Depths', LIFE = 'Life-Searcher from the Cosmic Depths', INVADER = 'Invader from the Cosmic Depths';
const GERRY = 'Gerrymander', TOKEN = 'Invader Token', AREA = 'The Cosmic Depths', MALF = 'Cosmic Malfunction', DIVINE = 'Divine Gift of the Guardian', IDOL = 'Deepsea Idol';
const SM = 'Summoning Magic', ALCHEMY = 'Alchemy', GLOVE = 'Magnetic Glove', MAGPOTION = 'Magnetic Potion', GEAR = 'Dark Gear', COFFEE = 'Coffee', RESUS = 'Resuscitation Potion';
const LEGBAR = [ANALYZER, GATHERER, GERRY, LIFE];   // aus der Hand beschwörbar (Invader nur über Argos und Life-Searcher)

const spieler = (engine, pi) => engine.gs.players[pi];
const hand = (engine, pi) => spieler(engine, pi).hand || [];
const anzahl = (l, n) => (l || []).reduce((s, c) => s + (c === n ? 1 : 0), 0);
const lebt = (h) => !!h?.name && h.hp > 0;
const heldIdx = (engine, pi, name) => (spieler(engine, pi).heroes || []).findIndex(h => (h?.baseName || h?.name) === name);
const abilityStufe = (engine, pi, hi, name) => (spieler(engine, pi).abilityZones?.[hi] || []).find(z => z?.[0] === name)?.length || 0;
const eigene = (engine, pi, name) => engine.cardInstances.filter(c => c.zone === 'support' && !c.faceDown && c.name === name && (c.controller ?? c.owner) === pi).length;
const tokens = (engine) => engine.cardInstances.filter(c => c.zone === 'support' && c.name === TOKEN).length;
const areaLiegt = (engine, pi) => (engine.gs.areaZones?.[pi] || []).includes(AREA);
const freieZonen = (engine, pi, hi) => (spieler(engine, pi).supportZones?.[hi] || [[], [], []]).slice(0, 3).filter(z => (z || []).length === 0).length;

function gilt(engine, pi) {
  const ps = engine.gs?.players?.[pi], namen = (ps?.heroes || []).map(h => h?.baseName || h?.name);
  return namen.includes(ARGOS) && !namen.includes(ALICE) && [...(ps.mainDeck || []), ...(ps.hand || [])].includes(ANALYZER);
}

/** Kann der Held `hi` die Creature normal beschwören (Stufe, Sperren, freie Zone)? */
function kannBeschwoeren(engine, pi, hi, name) {
  const cd = engine._getCardDB()[name];
  try { return !!cd && freieZonen(engine, pi, hi) > 0 && !!require('./_summon-eligibility').canHeroSummon(engine, pi, hi, cd, { physOwner: pi }); } catch { return false; }
}
const wirte = (engine, pi, name) => (spieler(engine, pi).heroes || []).map((_, i) => i).filter(i => kannBeschwoeren(engine, pi, i, name));

/** Wert einer weiteren Creature dieses Namens auf unserem Brett — gemessen daran, wie schnell daraus Invader Tokens werden. */
function rang(engine, pi, name) {
  const n = eigene(engine, pi, name);
  switch (name) {
    case ANALYZER: return n === 0 ? 100 : n === 1 ? 75 : 50;                                     // legt die Tokens, sammelt selbst
    case GATHERER: return n === 0 ? 85 : n === 1 ? 55 : 30;                                      // sammelt und schiebt auf den Analyzer
    case INVADER: return n === 0 ? 90 : 0;                                                       // zwei Tokens sofort
    case GERRY: return n > 0 ? 5 : tokens(engine) > 0 ? 82 : 40;                                 // zwingt den Gegner in den Token-Schaden: erst mit Tokens wichtig
    case LIFE: return n === 0 ? 20 : 5;
    default: return undefined;
  }
}
// Der Boss-Baustein rechnet Argos' Platzierung mit seiner eigenen Rangliste; für dieses Deck gilt die hier.
Observer.registriereRang((engine, pi, name) => (gilt(engine, pi) ? rang(engine, pi, name) : undefined));

// ── Handkarten ───────────────────────────────────────────────────────────────

/** Behalte-Wert einer Handkarte; unter 40 ist sie Futter für The Cosmic Depths, Leadership und Life-Searcher. */
function behalten(engine, pi, n) {
  const ps = spieler(engine, pi), da = anzahl(hand(engine, pi), n), A = heldIdx(engine, pi, ARGOS), C = heldIdx(engine, pi, COOLDIN);
  switch (n) {
    case INVADER: return (ps.mainDeck || []).includes(INVADER) ? 4 : 45;                          // Argos und Life-Searcher holen ihn aus dem Deck
    case LIFE: return 8;
    case AREA: return areaLiegt(engine, pi) || (C >= 0 && lebt(ps.heroes[C])) ? 3 : 60;           // Cooldin holt sie selbst
    case ANALYZER: return 95 - 8 * (da - 1);
    case GATHERER: return 85 - 12 * (da - 1);
    case GERRY: return (eigene(engine, pi, GERRY) ? 20 : 60) - 25 * (da - 1);
    case SM: return smNutzen(engine, pi) - 15 * (da - 1);
    case ALCHEMY: return (C >= 0 && lebt(ps.heroes[C]) && abilityStufe(engine, pi, C, ALCHEMY) < 3 ? 55 : 10) - 12 * (da - 1);
    case MALF: return (eigene(engine, pi, INVADER) ? 50 : 30) - 18 * (da - 1);
    case DIVINE: return 48;
    case IDOL: return 46 - 32 * (da - 1);
    case COFFEE: return (ps.heroes || []).some(h => lebt(h) && (h.statuses?.frozen || h.statuses?.stunned || h.statuses?.negated)) ? 60 : 12;
    case GLOVE: return (ps.gold || 0) >= 6 ? 70 : 38;
    case GEAR: return 30 - 12 * (da - 1);
    case RESUS: return (ps.heroes || []).some(h => h?.name && h.hp <= 0) ? 80 : 32;
    default: return 45;
  }
}
function smNutzen(engine, pi) {
  const A = heldIdx(engine, pi, ARGOS), ps = spieler(engine, pi);
  if (A >= 0 && lebt(ps.heroes[A]) && abilityStufe(engine, pi, A, SM) < 2) return 88;
  // Der zweite Beschwörer: dringend, sobald Argos' Zonen knapp werden — sonst bleiben Creatures auf der Hand liegen.
  if ((ps.heroes || []).some((h, i) => lebt(h) && i !== A && h.name !== COOLDIN && abilityStufe(engine, pi, i, SM) < 1)) return A >= 0 && lebt(ps.heroes[A]) && freieZonen(engine, pi, A) > 1 ? 65 : 96;
  return 30;
}
const nachWert = (engine, pi, idx) => (idx || hand(engine, pi).map((_, i) => i)).map(i => ({ i, n: hand(engine, pi)[i] })).filter(x => x.n != null).map(x => ({ ...x, w: behalten(engine, pi, x.n) })).sort((a, b) => a.w - b.w);

/** Wie dringend auf die Hand (Magnetic Glove, Magnetic Potion, Life-Searcher)? Nur, was von dort gespielt werden kann. */
function bedarf(engine, pi, n) {
  const H = hand(engine, pi), db = engine._getCardDB();
  if (LEGBAR.includes(n) && n !== LIFE) return H.includes(n) ? 20 : rang(engine, pi, n) * (wirte(engine, pi, n).length || (n === GATHERER && H.includes(SM)) ? 1 : 0.3);
  if (n === SM) return H.includes(SM) ? 10 : smNutzen(engine, pi) - (H.some(c => c === ANALYZER || c === GERRY) ? 5 : 35);
  if (n === MALF) return eigene(engine, pi, INVADER) && !H.includes(MALF) ? 45 : 15;
  if (n === LIFE || n === INVADER || n === AREA) return 1;
  if (n === IDOL) return !H.includes(IDOL) && tokens(engine) >= 2 ? 50 : 12;
  return db[n] ? 14 : 0;
}

// ── Vertrag ──────────────────────────────────────────────────────────────────

function veto(engine, pi, a) {
  const n = a?.cardName, ps = spieler(engine, pi);
  if (!ps) return false;
  if (a.art === 'karte') {
    if (n === AREA) return heldIdx(engine, pi, COOLDIN) >= 0 && lebt(ps.heroes[heldIdx(engine, pi, COOLDIN)]);   // keine Aktion dafür: Cooldin legt sie gratis
    if (n === LIFE && hand(engine, pi).some(c => c !== LIFE && LEGBAR.includes(c) && wirte(engine, pi, c).length)) return true;   // nur, wenn sonst nichts geht
    // Argos' letzte freie Zone gehört seiner eigenen Platzierung, solange ein anderer Hero beschwören kann.
    if (LEGBAR.includes(n) && a.heroIdx === heldIdx(engine, pi, ARGOS) && freieZonen(engine, pi, a.heroIdx) <= 1) return wirte(engine, pi, n).some(i => i !== a.heroIdx);
    return false;
  }
  if (a.art === 'faehigkeitAnlegen' && n === SM) {
    const A = heldIdx(engine, pi, ARGOS), st = abilityStufe(engine, pi, a.heroIdx, SM), argosBraucht = A >= 0 && lebt(ps.heroes[A]) && abilityStufe(engine, pi, A, SM) < 2 && !ps.abilityGivenThisTurn?.[A];
    if (a.heroIdx !== A && argosBraucht && anzahl(hand(engine, pi), SM) < 2) return true;
    if (a.heroIdx === heldIdx(engine, pi, COOLDIN)) return smNutzen(engine, pi) > 30;
    return st >= 2 && smNutzen(engine, pi) > 30;                                                  // Stufe 3 nebenbei, wenn sonst nichts fehlt
  }
  if (a.art === 'faehigkeit' && n === 'Leadership') return !hand(engine, pi).some(c => behalten(engine, pi, c) < 40);
  // Die Goldreserve für Deepsea Idol (Boss-Regel 8) erst, wenn Tokens liegen — vorher ist jede Karte mehr wert.
  if ((a.art === 'faehigkeit' || a.art === 'artefakt') && tokens(engine) === 0) return false;
  return Observer.veto(engine, pi, a);
}

function vorrang(engine, pi, a) {
  const n = a?.cardName;
  if (a?.art === 'karte') return LEGBAR.includes(n) ? Math.max(1, Math.round(rang(engine, pi, n) / 10)) : 0;   // immer eine Creature, die beste zuerst
  if (a?.art === 'areaEffekt') return n === AREA ? 1 : 0;
  if (a?.art === 'artefakt') return n === GLOVE ? 1 : 0;
  if (a?.art === 'faehigkeit') return n === 'Leadership' ? 1 : 0;                                 // das Veto oben hat schon „lohnt nicht" gesagt
  return Observer.vorrang(engine, pi, a);
}

function antwort(engine, pi, pd) {
  const t = pd?.type, titel = pd?.title || '';
  if (t === 'confirm' && (titel === IDOL || titel === MALF || titel === DIVINE || titel === LIFE)) {
    if (titel === LIFE && !hand(engine, pi).some(c => behalten(engine, pi, c) < 40)) return { confirmed: false };
    return { confirmed: true };
  }
  if (t === 'handPick' && (titel === AREA || /^Leadership Lv/.test(titel))) {
    const l = nachWert(engine, pi, pd.eligibleIndices), weg = titel === AREA ? l.slice(0, 1) : l.filter(x => x.w < 40).slice(0, pd.maxSelect || 1);
    return weg.length ? { selectedCards: weg.map(x => ({ cardName: x.n, handIndex: x.i })) } : null;
  }
  if (t === 'forceDiscard') {
    const x = nachWert(engine, pi, pd.eligibleIndices)[0];
    return x ? { handIndex: x.i, cardName: x.n } : undefined;
  }
  if (t === 'pickHandCard' && titel === INVADER) {   // Abwurf-Schaden 80 je Stufe: der stärkste entbehrliche Spell
    const D = engine._getCardDB(), l = nachWert(engine, pi, pd.eligibleIndices);
    const st = (x) => engine.spellStufeUeberall(D[x.n], pi, 'hand') || 0;
    const x = l.filter(y => st(y) > 0).sort((a, b) => st(b) - st(a) || a.w - b.w)[0];
    return x ? { cardName: x.n, handIndex: x.i } : null;
  }
  if (t === 'cardGallery' && titel === AREA) return galerie(engine, pi, pd, n => rang(engine, pi, n) ?? 10);
  if (t === 'cardGallery' && (titel === GLOVE || titel === MAGPOTION || (titel === LIFE && pd.searchToHand))) return galerie(engine, pi, pd, n => bedarf(engine, pi, n));
  if (t === 'zonePick' && titel === AREA) {
    const A = heldIdx(engine, pi, ARGOS);
    const z = [...(pd.zones || [])].sort((x, y) => (x.heroIdx === A) - (y.heroIdx === A) || freieZonen(engine, pi, y.heroIdx) - freieZonen(engine, pi, x.heroIdx))[0];
    return z ? { heroIdx: z.heroIdx, slotIdx: z.slotIdx, ...(z.owner != null ? { owner: z.owner } : {}) } : undefined;
  }
  if (t === 'zonePick' && (titel === ANALYZER || titel === INVADER)) {
    // Tokens nie in Argos' letzte freie Zone und nie in die letzte freie Zone überhaupt, in der wir noch beschwören können — dann lieber zum Gegner.
    const A = heldIdx(engine, pi, ARGOS), frei = (z) => freieZonen(engine, pi, z.heroIdx);
    const ohne = (pd.zones || []).filter(z => (z.owner ?? pi) !== pi || !lebt(spieler(engine, pi).heroes[z.heroIdx]) || z.heroIdx !== A || frei(z) > 1);
    if (process.env.PP_COSMOS_TOK) {   // Variante: Cooldins Zonen, dann blockieren die Tokens den Gegner
      const C = heldIdx(engine, pi, COOLDIN), bei = ohne.filter(z => (z.owner ?? pi) === pi && (z.heroIdx === C || !lebt(spieler(engine, pi).heroes[z.heroIdx])));
      const dort = ohne.filter(z => (z.owner ?? pi) !== pi && lebt(engine.gs.players[z.owner].heroes[z.heroIdx])).sort((a, b) => freieZonen(engine, a.owner, a.heroIdx) - freieZonen(engine, b.owner, b.heroIdx));
      const w = process.env.PP_COSMOS_TOK === '2' ? dort[0] || bei[0] : bei[0] || dort[0];
      if (w) return { heroIdx: w.heroIdx, slotIdx: w.slotIdx, owner: w.owner ?? pi };
    }
    if (ohne.length) return Observer.antwort(engine, pi, { ...pd, zones: ohne });
  }
  return Observer.antwort(engine, pi, pd);
}
function galerie(engine, pi, pd, wert) {
  const k = [...(pd.cards || [])].sort((a, b) => wert(b.name) - wert(a.name))[0];
  return k ? { cardName: k.name, ...(k.source ? { source: k.source } : {}) } : undefined;
}

function ziel(engine, pi, { validTargets, config } = {}) {
  // Ein Gegner mit eigenen Change Countern (gestohlener Analyzer/Gatherer) ist gegen unsere Tokens immun: erst diese Karte zurückholen oder zerstören.
  if (config?.title === INVADER || /opponent's Creature to take control/.test(config?.description || '')) {
    const dmg = config.title === INVADER ? +(/Deal (\d+)/.exec(config.description || '')?.[1] || 0) : Infinity;
    const stoerer = (validTargets || []).filter(t => t.cardInstance && (t.cardInstance.controller ?? t.cardInstance.owner) !== pi
      && ([ANALYZER, GATHERER].includes(t.cardInstance.name) || require('./_cosmic-shared').getChangeCounters(t.cardInstance) > 0)
      && (t.cardInstance.counters?.currentHp ?? engine._getCardDB()[t.cardInstance.name]?.hp ?? 0) <= dmg)[0];
    if (stoerer) return [stoerer.id];
    if (config.title !== INVADER) return undefined;
  }
  if (config?.title === INVADER) {   // Abwurf-Schaden: ein Hero, erst der Kill (mit den meisten HP), sonst der mit den wenigsten HP
    const dmg = +(/Deal (\d+)/.exec(config.description || '')?.[1] || 0);
    const l = (validTargets || []).filter(t => t.type === 'hero' && t.owner !== pi).map(t => ({ t, hp: engine.gs.players[t.owner].heroes[t.heroIdx].hp }));
    const x = l.filter(y => y.hp <= dmg).sort((a, b) => b.hp - a.hp)[0] || l.sort((a, b) => a.hp - b.hp)[0];
    return x ? [x.t.id] : undefined;
  }
  if (process.env.PP_COSMOS_ZIEL && config?.title === TOKEN) {   // Variante: der wertvollste Hero, der in dieser Runde noch fällt; sonst Wert je Lebenspunkt
    const l = (validTargets || []).filter(t => t.type === 'hero' && t.owner !== pi).map(t => {
      let w = 0; try { w = require('./_cpu').cpuHeroWert(engine, t.owner, t.heroIdx) || 0; } catch { /* nur Rangfolge */ }
      return { t, hp: engine.gs.players[t.owner].heroes[t.heroIdx].hp, w: Math.max(1, w) };
    });
    const offen = 50 * tokens(engine), x = l.filter(y => y.hp <= offen).sort((a, b) => b.w - a.w)[0] || l.sort((a, b) => b.w / b.hp - a.w / a.hp)[0];
    if (x) return [x.t.id];
  }
  return Observer.ziel(engine, pi, { validTargets, config });
}

module.exports = {
  name: 'cosmic-depths',
  gilt, veto, vorrang, antwort, ziel,
  beansprucht: (engine, pi, pd) => antwort(engine, pi, pd) !== undefined,
  mulligan: Observer.mulligan, gerryAntwort: Observer.gerryAntwort, abwurfWert: Observer.abwurfWert,
  // Bausteine (Tests)
  rang, behalten, bedarf, smNutzen, wirte,
};
