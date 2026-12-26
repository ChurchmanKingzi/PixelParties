// ═══════════════════════════════════════════
//  CPU-LEITPLANKE: „OP Cosmic Depths" (Kampagnen-Boss Akt 2, der Observer)
//
//  Gilt für Decks mit Argos, the Eye of the Cosmos UND Alice, the Puppeteer Girl als Helden
//  (das Boss-Deck: Argos / Alice / Cooldin mit Analyzer, Gatherer, Invader, Life-Searcher und
//  Gerrymander). Vorgaben des Deck-Designers (Spielgestalter, 8.12.2026), Nummern wie dort:
//
//   1  Nie einen Effekt nutzen, der Change Counter kostet, wenn danach 0 Counter auf dem eigenen
//      Brett liegen — den Zug mit ≥ 1 Counter beenden (sonst straft der eigene Invader Token).
//      Umsetzung: jede Mengenwahl (Argos-Level, Analyzer-Tokens, Gatherer-Ziehen) lässt 1 Counter
//      übrig, sobald ein Invader Token auf dem Brett liegt oder die Aktion selbst Tokens legt —
//      ohne Token gibt es keine Strafe, dann darf alles verbrannt werden (Regel 6: Analyzer per
//      Argos in Zug 2, auch mit dem letzten Counter). Liegt ein Token und sind die eigenen Counter
//      auf 0, holt The Sacred Jewel neue (der Gegner zieht → +1 auf Analyzer/Gatherer).
//   2  Gerrymander + Invader Token: Bevor wir für den Gegner „Schaden" wählen, wird gerechnet:
//      erst d Abwürfe, dann Schaden — gewählt wird das d mit dem meisten wirksamen Schaden
//      (Überschuss über die Rest-HP zählt nicht, Graveyard of Limited Power gibt +50, sobald der
//      Gegner mehr Karten in der Ablage hat), bei Gleichstand MEHR Abwürfe.
//   3  Kreatur-Rangliste: S Gerrymander, Analyzer · A Gatherer · B+ Invader · D Life-Searcher.
//      Gilt für Argos' Platzierung, Cute Cheese, Life-Searchers Suche und den Vorrang beim Beschwören.
//   4  Nie Summoning Magic Stufe 3 auf einem Helden; Life-Searcher nur per Argos (nie aus der Hand).
//   5  Mulligan, außer die Starthand hat (Gatherer UND Summoning Magic) ODER einen Analyzer.
//   6  Eigener Zug 1: Analyzer oder Gatherer beschwören. Zug 2 nach Gatherer: Analyzer per Argos;
//      geht das nicht, so viele Counter wie möglich ins Ziehen (Gatherer).
//   7  Invader Tokens aufs eigene Feld: erst Cooldin, dann der Nebenbeschwörer, dann der
//      Hauptbeschwörer, zuletzt die Helden des Gegners. Tote eigene Helden zuerst (ihre Zonen
//      blockieren nichts). Hauptbeschwörer = höhere Summoning-Magic-Stufe; Gleichstand → Argos,
//      denn er braucht seine freie Zone für die Platzierung.
//   8  Tokens immer schützen: mit Deepsea Idol auf der Hand und ≥ 2 eigenen Kreaturen bleiben
//      4 Gold liegen (kein Alchemy, kein Artefakt, das darunter drückt). Schutzkarten (Idol,
//      Divine Gift, Cosmic Malfunction) wirft die CPU zuletzt ab.
//   9  Counter VOR den Tokens umschichten: Argos platziert zuerst, dann schiebt Gatherer die Counter
//      (Argos' Counter verfallen sonst zu Zugbeginn) auf einen Analyzer, der dann die Tokens legt;
//      Gatherer zieht erst danach. Ziel: Zugende mit genau 1 Counter auf 1 Kreatur.
//
//  Nachträge des Deck-Designers (10.12.2026):
//   H  Token-Schaden am Rundenende (wir wählen das Ziel des Gegners): immer ein Held — erst ein Kill, sonst der mit
//      den wenigsten HP; Kreaturen nur, wenn kein Held wählbar ist. Gilt auch für die Gerrymander-Rechnung (Regel 2).
//   J  The Sacred Jewel erst, wenn alle anderen Zieh- und Such-Effekte erschöpft sind, und so spät wie möglich
//      (jede Analyzer/Gatherer-Kreatur bekommt +1 Counter, wenn der Gegner zieht): nur im Zugschluss-Durchgang
//      der CPU (`engine._cpuZugSchluss`, nach Main Phase 2, vor Cooldin) und erst mit ≥ 2 solchen Kreaturen
//      (Notfall: Token liegt, eigene Counter 0 → eine reicht).
//   G  Gatherer zieht fast nie — er erzeugt Counter und schiebt sie auf den Analyzer (Invader Tokens sind die
//      Hauptsiegbedingung). Ziehen nur bei vollem Brett (keine freie Zone, also keine Tokens möglich) oder auf der
//      Suche nach dem ersten Analyzer (Regel 6); nie über das Handlimit (Abwurf vergrößert die Ablage und schaltet
//      Graveyard of Limited Power ab).
//   A  Alice: Hat der Gegner Karten mit Change Countern, trifft ihr Schaden immer eine davon (erst eine, die er
//      tötet, dann die mit den meisten Countern).
//   Cooldins Effekt (immer, ab Zug 1, als letzte Aktion) ist eine feste Regel des Piloten für jedes Deck (`_cpu.js`).
//
//  Andockstellen (Vertrag in `_cpu-leitplanken.js`): antwort/beansprucht (Mengen-, Modus-,
//  Zonen- und Galerie-Prompts), ziel (Counter-Quellen/-Ziele, Token-Schaden), veto/vorrang
//  (Reihenfolge, Gold, Summoning Magic, Life-Searcher), mulligan, gerryAntwort, abwurfWert.
// ═══════════════════════════════════════════

'use strict';

const ARGOS = 'Argos, the Eye of the Cosmos';
const ALICE = 'Alice, the Puppeteer Girl';
const COOLDIN = 'Cooldin, King of Coolness';
const ANALYZER = 'Analyzer from the Cosmic Depths';
const GATHERER = 'Gatherer from the Cosmic Depths';
const LIFE = 'Life-Searcher from the Cosmic Depths';
const INVADER = 'Invader from the Cosmic Depths';
const GERRY = 'Gerrymander';
const TOKEN = 'Invader Token';
const SM = 'Summoning Magic';
const IDOL = 'Deepsea Idol';
const ALCHEMY = 'Alchemy';
const JEWEL = 'The Sacred Jewel';
const CHEESE = 'Cute Cheese';
const GRAVEYARD = 'Graveyard of Limited Power';
const DIVINE = 'Divine Gift of the Guardian';
const MALF = 'Cosmic Malfunction';

const TOKEN_SCHADEN = 50;
const JEWEL_MIN_EMPFAENGER = 2;
const HANDLIMIT = 7;   // Grundwert der Engine (`enforceHandLimit`), abzüglich handLimitReduction auf eigenen Karten
const IDOL_GOLD = 4;
const SM_MAX_STUFE = 2;

const MAIN1 = 2, MAIN2 = 4;

// Rangliste (Regel 3): Grundwert je Kreatur. Erste Kopie zählt mehr als weitere.
const RANG_ERSTE = { [ANALYZER]: 100, [GERRY]: 100, [GATHERER]: 80, [INVADER]: 70, [LIFE]: 10 };
const RANG_WEITERE = { [ANALYZER]: 60, [GERRY]: 20, [GATHERER]: 30, [INVADER]: 0, [LIFE]: 5 };
const SCHUTZKARTEN = new Set([IDOL, DIVINE, MALF]);

let _cs = null;
const cs = () => (_cs ||= require('./_cosmic-shared'));

const cardDB = (engine) => (typeof engine._getCardDB === 'function' ? engine._getCardDB() : {}) || {};
const istKreatur = (cd) => !!cd && (String(cd.cardType || '').split('/').includes('Creature')
  || String(cd.subtype || '').split('/').includes('Creature'));
const kontrolle = (inst) => inst.controller ?? inst.owner;

function gilt(engine, pi) {
  const helden = (engine.gs?.players?.[pi]?.heroes || []).map(h => h?.baseName || h?.name);
  return helden.includes(ARGOS) && helden.includes(ALICE);
}

// ── Lage ──────────────────────────────────────────────────────────
function eigeneKreaturen(engine, pi, name = null) {
  return (engine.cardInstances || []).filter(c => c && c.zone === 'support' && !c.faceDown
    && kontrolle(c) === pi && (name == null || c.name === name)
    && (name != null || istKreatur(cardDB(engine)[c.name])));
}
function tokensAufBrett(engine) {
  return (engine.cardInstances || []).filter(c => c && c.zone === 'support' && c.name === TOKEN).length;
}
/** Summe aller Change Counter auf Karten, die `pi` kontrolliert (Helden + Kreaturen). */
function eigeneCounter(engine, pi) {
  return cs().changeCounterCardsOnSide(engine, pi).reduce((s, t) => s + (t.count || 0), 0);
}
/** Wie viele Counter müssen nach einer Ausgabe liegen bleiben (Regel 1)? */
function reserve(engine, legtTokens = false) {
  return (legtTokens || tokensAufBrett(engine) > 0) ? 1 : 0;
}
function hopt(gs, key, instId) { return gs.hoptUsed?.[`${key}:${instId}`] === gs.turn; }
function eigenerZug(engine) { return Math.ceil((engine.gs?.turn || 1) / 2); }

/** Kann die Kreatur ihren aktiven Effekt in diesem Zug noch nutzen (Krankheit, Sperren, Karten-Gate)? */
function bereit(engine, inst) {
  if (!inst || inst.faceDown) return false;
  if (engine.beschwoerungsSchlaf?.(inst) ?? (inst.turnPlayed === engine.gs.turn && !inst.counters?._hasHaste)) return false;
  if (typeof engine.creatureEffectStillAvailable === 'function') {
    try { return !!engine.creatureEffectStillAvailable(inst); } catch { return false; }
  }
  return true;
}
function freieZonen(engine) {
  let n = 0;
  for (let p = 0; p < (engine.gs.players || []).length; p++) {
    const ps = engine.gs.players[p];
    for (let hi = 0; hi < (ps?.heroes || []).length; hi++) {
      if (!ps.heroes[hi]?.name) continue;
      const zonen = ps.supportZones?.[hi] || [[], [], []];
      for (let zi = 0; zi < 3; zi++) if ((zonen[zi] || []).length === 0) n++;
    }
  }
  return n;
}
function smStufe(ps, hi) {
  for (const slot of (ps.abilityZones?.[hi] || [])) if ((slot || []).length > 0 && slot[0] === SM) return slot.length;
  for (const slot of (ps.supportZones?.[hi] || [])) if ((slot || []).length > 0 && slot[0] === SM) return slot.length;
  return 0;
}
function abilityStufe(ps, hi, name) {
  for (const slot of (ps.abilityZones?.[hi] || [])) if ((slot || []).length > 0 && slot[0] === name) return slot.length;
  return 0;
}

// ── Analyzer: Tokens legen (Regel 1, 9) ─────────────────────────────
/** Darf/kann dieser Analyzer jetzt Tokens legen — mit Reserve? Liefert die Tokenzahl (0 = nein). */
function analyzerTokens(engine, pi, inst) {
  if (!bereit(engine, inst) || hopt(engine.gs, 'analyzer-spawn', inst.id)) return 0;
  const hat = cs().getChangeCounters(inst);
  if (hat < 2 || freieZonen(engine) === 0) return 0;
  const frei = eigeneCounter(engine, pi) - reserve(engine, true);
  return Math.max(0, Math.floor(Math.min(6, hat, frei) / 2));
}
function analyzerSpawnOffen(engine, pi) {
  return eigeneKreaturen(engine, pi, ANALYZER).some(a => analyzerTokens(engine, pi, a) > 0);
}

// ── Gatherer: Umschichten und Ziehen (Regel 9) ──────────────────────
/**
 * Nachtrag G: Gatherer ist ein Counter-Erzeuger, kein Zieher. Ziehen nur, wenn
 *  (a) das Brett voll ist — ohne freie Zone kann kein Analyzer Tokens legen, oder
 *  (b) kein Analyzer liegt, keiner auf der Hand ist und Argos keinen platzieren kann (Regel 6: ziehen und hoffen).
 */
function gathererZiehenErlaubt(engine, pi) {
  if (freieZonen(engine) === 0) return true;
  const ps = engine.gs.players[pi];
  return eigeneKreaturen(engine, pi, ANALYZER).length === 0 && !(ps?.hand || []).includes(ANALYZER)
    && !argosPlatzierungOffen(engine, pi);
}
function handPlatz(engine, pi) {
  const ps = engine.gs.players[pi];
  let limit = HANDLIMIT;
  for (const c of engine.cardInstances || []) {
    if (c && c.zone === 'support' && (c.controller ?? c.owner) === pi) limit -= c.counters?.handLimitReduction || 0;
  }
  return Math.max(0, Math.max(1, limit) - (ps?.hand || []).length);
}
function gathererZiehbar(engine, pi, inst) {
  if (!bereit(engine, inst) || hopt(engine.gs, 'gatherer-draw', inst.id)) return 0;
  const hat = cs().getChangeCounters(inst);
  if (hat <= 0) return 0;
  try { if (require('./_draw-block-shared').drawBlockedFor(engine, pi)) return 0; } catch { /* keine Sperre bekannt */ }
  if (engine.gs.players[pi]?.drawLocked) return 0;
  if (!gathererZiehenErlaubt(engine, pi)) return 0;
  return Math.max(0, Math.min(3, hat, eigeneCounter(engine, pi) - reserve(engine), handPlatz(engine, pi)));
}
/**
 * Plan fürs Umschichten: { quelle, ziel } (Counter-Ziel-Deskriptoren / Instanzen) oder null.
 * Ziel: ein Analyzer, der in diesem Zug noch Tokens legen kann (dort zählen die Counter sofort),
 * sonst der Analyzer mit den meisten Countern, sonst der Gatherer selbst (fürs Ziehen).
 * Quelle: zuerst Argos (seine Counter verfallen zu Zugbeginn), dann jede andere eigene Karte mit Countern.
 */
function umschichtPlan(engine, pi, gatherer = null) {
  const C = cs();
  const quellen = C.changeCounterCardsOnSide(engine, pi);
  if (quellen.length === 0) return null;
  const analyzer = eigeneKreaturen(engine, pi, ANALYZER);
  const kandidatenZiel = [
    ...analyzer.filter(a => bereit(engine, a) && !hopt(engine.gs, 'analyzer-spawn', a.id))
      .sort((x, y) => C.getChangeCounters(y) - C.getChangeCounters(x)),
    ...analyzer.slice().sort((x, y) => C.getChangeCounters(y) - C.getChangeCounters(x)),
    ...(gatherer ? [gatherer] : eigeneKreaturen(engine, pi, GATHERER)),
  ];
  for (const ziel of kandidatenZiel) {
    const q = quellen
      .filter(t => !(t.kind === 'creature' && t.ref?.id === ziel.id))
      // Argos zuerst, dann die Kreatur mit den meisten Countern (Konsolidieren auf 1–2 Kreaturen).
      .sort((a, b) => (b.kind === 'hero') - (a.kind === 'hero') || (b.count - a.count))[0];
    if (q) return { quelle: q, ziel };
  }
  return null;
}
function gathererUmschichtenSinnvoll(engine, pi, inst) {
  if (!bereit(engine, inst) || hopt(engine.gs, 'gatherer-move', inst.id)) return false;
  const plan = umschichtPlan(engine, pi, inst);
  if (!plan) return false;
  // Argos' Counter retten lohnt immer; zwischen Kreaturen nur, wenn ein Analyzer dadurch (mehr) Tokens legen kann.
  if (plan.quelle.kind === 'hero') return true;
  if (plan.ziel.name !== ANALYZER) return false;
  if (!bereit(engine, plan.ziel) || hopt(engine.gs, 'analyzer-spawn', plan.ziel.id)) return false;
  const vorher = Math.floor(Math.min(6, cs().getChangeCounters(plan.ziel)) / 2);
  const nachher = Math.floor(Math.min(6, cs().getChangeCounters(plan.ziel) + plan.quelle.count) / 2);
  return nachher > vorher;
}
function gathererUmschichtenOffen(engine, pi) {
  return eigeneKreaturen(engine, pi, GATHERER).some(g => gathererUmschichtenSinnvoll(engine, pi, g));
}

// ── Argos: Platzierung nach Rangliste (Regel 1, 3, 4, 6) ────────────
function argosHeld(engine, pi) {
  const ps = engine.gs.players[pi];
  const hi = (ps?.heroes || []).findIndex(h => (h?.baseName || h?.name) === ARGOS);
  return hi >= 0 && ps.heroes[hi].hp > 0 ? { hero: ps.heroes[hi], hi } : null;
}
function argosFreieZone(engine, pi, hi) {
  return (engine.gs.players[pi]?.supportZones?.[hi] || [[], [], []]).some(z => !z || z.length === 0);
}
function verfuegbarAufLevel(engine, pi, lvl) {
  const db = cardDB(engine);
  const ps = engine.gs.players[pi];
  const out = new Set();
  for (const n of [...(ps.hand || []), ...(ps.mainDeck || [])]) {
    if (!cs().COSMIC_DEPTHS_CREATURES.has(n) || (db[n]?.level ?? 0) !== lvl) continue;   // stufe-ok: Kreaturen (Cosmic Depths) / CPU-Leitplanke
    if (!cs().invaderLimitAllows(engine, pi, n)) continue;
    out.add(n);
  }
  return [...out];
}
// Andere Argos-Decks (`_leitplanke-cosmic-depths.js`) nutzen dieselben Bausteine mit eigener Rangliste: `fn(engine, pi, name) → Zahl | undefined`.
let _eigenerRang = null;
function rangVon(engine, pi, name) {
  const eigen = _eigenerRang?.(engine, pi, name);
  if (eigen !== undefined) return eigen ?? 0;
  const liegt = eigeneKreaturen(engine, pi, name).length > 0;
  return (liegt ? RANG_WEITERE : RANG_ERSTE)[name] ?? 0;
}
/** Bestes Level für Argos jetzt, oder 0 (nicht platzieren). `levels` = angebotene Level (sonst alle bis zur Counterzahl). */
function argosBestesLevel(engine, pi, levels = null) {
  const a = argosHeld(engine, pi);
  if (!a) return 0;
  const hat = cs().getChangeCounters(a.hero);
  const gesamt = eigeneCounter(engine, pi);
  const kandidaten = (levels || [1, 2, 3, 4].filter(l => l <= hat)).filter(l => l <= hat);
  // Ein Gatherer, der Argos' Counter noch auf einen Analyzer retten kann, macht eine D-Platzierung überflüssig.
  const retter = eigeneKreaturen(engine, pi, GATHERER).some(g => bereit(engine, g) && !hopt(engine.gs, 'gatherer-move', g.id));
  let best = 0, bestWert = 0;
  for (const lvl of kandidaten) {
    const namen = verfuegbarAufLevel(engine, pi, lvl);
    if (namen.length === 0) continue;
    const name = namen.sort((x, y) => rangVon(engine, pi, y) - rangVon(engine, pi, x))[0];
    const legtTokens = name === INVADER;
    if (gesamt - lvl < reserve(engine, legtTokens)) continue;
    let wert = rangVon(engine, pi, name);
    if (name === LIFE && retter) wert = 0;
    if (wert > bestWert || (wert === bestWert && wert > 0 && lvl < best)) { best = lvl; bestWert = wert; }
  }
  return best;
}
function argosPlatzierungOffen(engine, pi) {
  const a = argosHeld(engine, pi);
  if (!a || a.hero.statuses?.frozen || a.hero.statuses?.stunned || a.hero.statuses?.negated) return false;
  if (!argosFreieZone(engine, pi, a.hi)) return false;
  const ph = engine.gs.currentPhase;
  if (ph !== MAIN1 && ph !== MAIN2) return false;
  const key = typeof engine.heroHoptKey === 'function' ? engine.heroHoptKey(ARGOS, pi) : `hero-effect:${ARGOS}:${pi}`;
  if (engine.gs.hoptUsed?.[key] === engine.gs.turn) return false;
  return argosBestesLevel(engine, pi) > 0;
}

// ── Token-Zonen (Regel 7) ───────────────────────────────────────────
function hauptBeschwoerer(engine, pi) {
  const ps = engine.gs.players[pi];
  let best = -1, bestStufe = -1;
  (ps.heroes || []).forEach((h, hi) => {
    const n = h?.baseName || h?.name;
    if (!n || h.hp <= 0 || n === COOLDIN) return;
    const st = smStufe(ps, hi) + (n === ARGOS ? 0.5 : 0);   // Gleichstand → Argos (braucht seine freie Zone)
    if (st > bestStufe) { bestStufe = st; best = hi; }
  });
  return best;
}
function zonenRang(engine, pi, z) {
  const owner = z.owner ?? z.ownerIdx ?? pi;
  if (owner !== pi) return 100 + (z.heroIdx || 0);
  const h = engine.gs.players[pi]?.heroes?.[z.heroIdx];
  if (!h?.name || h.hp <= 0) return 0;                  // tote eigene Helden: Zone blockiert nichts
  if ((h.baseName || h.name) === COOLDIN) return 10;
  return z.heroIdx === hauptBeschwoerer(engine, pi) ? 30 : 20;
}

// ── Gerrymander + Invader Token (Regel 2) ───────────────────────────
function areaAktiv(engine, name) {
  return (engine.cardInstances || []).some(c => c && c.zone === 'area' && c.name === name && !c.faceDown);
}
function schadensZiele(engine, t) {
  const out = [];
  const ps = engine.gs.players[t];
  (ps?.heroes || []).forEach((h, hi) => { if (h?.name && h.hp > 0) out.push({ hero: true, hp: h.hp, hi }); });
  for (const c of engine.cardInstances || []) {
    if (!c || c.zone !== 'support' || c.faceDown || kontrolle(c) !== t) continue;
    const cd = cardDB(engine)[c.name];
    if (!istKreatur(cd)) continue;
    out.push({ hero: false, hp: c.counters?.currentHp ?? cd.hp ?? 0, inst: c, wert: (cd.level || 0) * 10 + (cd.hp || 0) / 10 });   // stufe-ok: Kreaturen (Cosmic Depths) / CPU-Leitplanke
  }
  return out.filter(z => z.hp > 0);
}
/**
 * Ziel-Politik für einen Token-Treffer (Nachtrag H, Spielgestalter 10.12.2026: „Wenn du am Rundenende Schaden über
 * Invader-Tokens zufügen kannst, priorisiere immer Heroes"): immer ein Held — erst einer, den der Treffer tötet,
 * sonst der mit den wenigsten HP. Eine Kreatur nur, wenn kein Held wählbar ist (dann die wertvollste, die stirbt).
 */
function tokenZiel(ziele, dmg) {
  const helden = ziele.filter(z => z.hero);
  if (helden.length > 0) {
    return helden.filter(z => z.hp <= dmg).sort((a, b) => b.hp - a.hp)[0]
      || helden.sort((a, b) => a.hp - b.hp)[0];
  }
  return ziele.filter(z => z.hp <= dmg).sort((a, b) => (b.wert - a.wert) || (b.hp - a.hp))[0]
    || ziele.sort((a, b) => a.hp - b.hp)[0] || null;
}
/**
 * Wirksamer Schaden (Überschuss zählt nicht) bei `r` Strafen, davon die ersten `d` als Abwurf.
 * Graveyard of Limited Power: +50 auf Kreatur-Schaden gegen die Seite mit MEHR Ablagekarten.
 */
function wirksamerSchaden(engine, cpu, t, r, d) {
  const grave = areaAktiv(engine, GRAVEYARD);
  const ablageT = (engine.gs.players[t]?.discardPile || []).length + d;
  const ablageC = (engine.gs.players[cpu]?.discardPile || []).length;
  const dmg = TOKEN_SCHADEN + (grave && ablageT > ablageC ? 50 : 0);
  const ziele = schadensZiele(engine, t).map(z => ({ ...z }));
  let summe = 0;
  for (let k = 0; k < r - d; k++) {
    const z = tokenZiel(ziele.filter(x => x.hp > 0), dmg);
    if (!z) break;
    summe += Math.min(dmg, z.hp);
    z.hp -= dmg; // engine-direkt-ok: lokale Kopie für die Schadensrechnung, nicht der Spielzustand
  }
  return summe;
}
/** Wie viele der `r` Strafen zuerst als Abwurf? Größtes d mit maximalem wirksamem Schaden. */
function besteAbwurfZahl(engine, cpu, t, r) {
  const hand = (engine.gs.players[t]?.hand || []).length;
  let bestD = 0, bestS = -1;
  for (let d = 0; d <= Math.min(r, hand); d++) {
    const s = wirksamerSchaden(engine, cpu, t, r, d);
    if (s >= bestS) { bestS = s; bestD = d; }
  }
  return bestD;
}
function gerryAntwort(engine, pi, promptData) {
  if (promptData?._gerryOriginalTitle !== TOKEN || promptData.type !== 'optionPicker') return undefined;
  const ids = (promptData.options || []).map(o => o?.id);
  if (!ids.includes('discard') || !ids.includes('damage')) return undefined;
  const gs = engine.gs;
  const t = promptData._gerryOriginalPromptedPi ?? gs.activePlayer;
  // Wie viele Tokens feuern an diesem Zugende noch (dieser eingeschlossen)? Jede Strafe wird hier gezählt.
  const merk = (gs._lpCosmicGerry && gs._lpCosmicGerry.turn === gs.turn) ? gs._lpCosmicGerry : (gs._lpCosmicGerry = { turn: gs.turn, n: 0 });
  const r = Math.max(1, tokensAufBrett(engine) - merk.n);
  merk.n++;
  const d = besteAbwurfZahl(engine, pi, t, r);
  if (!engine._inMctsSim && typeof engine.log === 'function') {
    try { engine.log('cpu_leitplanke', { leitplanke: 'cosmic-observer', karte: TOKEN, strafen: r, abwuerfe: d }); } catch { /* Beiwerk */ }
  }
  return { optionId: d > 0 ? 'discard' : 'damage' };
}

// ── Prompt-Antworten ────────────────────────────────────────────────
function numerisch(promptData) {
  const ids = (promptData.options || []).map(o => String(o?.id));
  return ids.length > 0 && ids.every(id => /^\d+$/.test(id)) ? ids.map(Number) : null;
}
const abbruch = () => ({ cancelled: true });
const mitText = (pd, re) => re.test(String(pd?.description || pd?.message || ''));

function galerieWahl(engine, pi, promptData, rang) {
  const karten = promptData.cards || [];
  if (karten.length === 0) return undefined;
  const name = (k) => k?.name || k?.cardName || k;
  const sortiert = karten.slice().sort((a, b) => (rang(name(b)) - rang(name(a)))
    || ((b.source === 'deck') - (a.source === 'deck')));   // Deck vor Hand: die Handkarte bleibt beschwörbar
  const k = sortiert[0];
  return { cardName: name(k), ...(k.source ? { source: k.source } : {}) };
}

function antwort(engine, pi, promptData) {
  const pd = promptData || {};
  const title = pd.title;
  const typ = pd.type;

  // Argos: Level (Regel 1, 3, 6) und Kreatur (Deck vor Hand).
  if (title === ARGOS && typ === 'optionPicker') {
    const lv = numerisch(pd);
    if (!lv) return undefined;
    const best = argosBestesLevel(engine, pi, lv);
    return best > 0 ? { optionId: String(best) } : abbruch();
  }
  if (title === ARGOS && typ === 'cardGallery') return galerieWahl(engine, pi, pd, n => rangVon(engine, pi, n));

  // Analyzer: Modus, Mengen, Token-Zonen.
  if (title === ANALYZER && typ === 'optionPicker') {
    const ids = (pd.options || []).map(o => o?.id);
    if (ids.includes('spawn') && ids.includes('move')) {
      const tokens = Math.floor(Math.min(6, eigeneCounter(engine, pi) - reserve(engine, true)) / 2);
      return { optionId: tokens >= 1 ? 'spawn' : 'move' };
    }
    const lv = numerisch(pd);
    if (!lv) return undefined;
    if (mitText(pd, /Invader Token/i)) {   // Tokens legen: so viele wie die Reserve erlaubt
      const max = Math.floor((eigeneCounter(engine, pi) - reserve(engine, true)) / 2);
      const n = Math.min(Math.max(...lv), max);
      return n >= 1 ? { optionId: String(n) } : abbruch();
    }
    return { optionId: String(Math.max(...lv)) };   // Verschieben: alles (verliert keine Counter)
  }
  if ((title === ANALYZER || title === INVADER) && typ === 'zonePick') {
    const zonen = pd.zones || [];
    if (zonen.length === 0) return undefined;
    const z = zonen.slice().sort((a, b) => (zonenRang(engine, pi, a) - zonenRang(engine, pi, b))
      || ((b.shared ? 1 : 0) - (a.shared ? 1 : 0)) || (a.heroIdx - b.heroIdx) || (a.slotIdx - b.slotIdx))[0];
    return { heroIdx: z.heroIdx, slotIdx: z.slotIdx, ...(z.owner != null ? { owner: z.owner } : {}) };
  }
  // Invader beim Beschwören: immer so viele Tokens wie möglich (Regel 7, 8).
  if (title === INVADER && typ === 'optionPicker' && mitText(pd, /Place up to/i)) {
    const lv = numerisch(pd);
    if (lv) return { optionId: String(Math.max(...lv)) };
  }

  // Gatherer: Modus und Mengen.
  if (title === GATHERER && typ === 'optionPicker') {
    const ids = (pd.options || []).map(o => o?.id);
    if (ids.includes('move') && ids.includes('draw')) {
      if (gathererUmschichtenOffen(engine, pi)) return { optionId: 'move' };
      const g = eigeneKreaturen(engine, pi, GATHERER).find(x => gathererZiehbar(engine, pi, x) > 0);
      return g ? { optionId: 'draw' } : { optionId: 'move' };
    }
    const lv = numerisch(pd);
    if (!lv) return undefined;
    if (mitText(pd, /to draw/i)) {
      const n = Math.min(Math.max(...lv), eigeneCounter(engine, pi) - reserve(engine), handPlatz(engine, pi));
      return n >= 1 ? { optionId: String(n) } : abbruch();
    }
    return { optionId: String(Math.max(...lv)) };   // Umschichten: alles
  }

  // Suchen nach Rangliste (Regel 3).
  if (title === CHEESE && typ === 'cardGallery') return galerieWahl(engine, pi, pd, n => suchRang(engine, pi, n));
  if (title === LIFE && typ === 'cardGallery') return galerieWahl(engine, pi, pd, n => suchRang(engine, pi, n));

  // The Sacred Jewel: ja, wenn Analyzer/Gatherer liegen (der Gegner zieht → +1 Counter je Kreatur).
  if (title === JEWEL && typ === 'confirm') {
    if (jewelEmpfaenger(engine, pi) > 0) return { confirmed: true };
  }
  return undefined;
}

/** Rang für Suchen auf die Hand: was fehlt, zuerst. Invader kann nicht aus der Hand beschworen werden (nur Argos). */
function suchRang(engine, pi, name) {
  const ps = engine.gs.players[pi];
  const aufHand = (ps.hand || []).includes(name);
  const r = rangVon(engine, pi, name);
  if (name === INVADER) return 15;
  if (name === LIFE) return 1;
  if (!cardDB(engine)[name] || !istKreatur(cardDB(engine)[name])) return name === MALF ? 25 : 12;
  return aufHand ? r / 4 : r;
}

function beansprucht(engine, pi, promptData) {
  return antwort(engine, pi, promptData) !== undefined;
}

// ── Zielwahl ────────────────────────────────────────────────────────
/** Eintrag der Zielliste zu einem Counter-Deskriptor ({kind, owner, heroIdx, ref}) oder einer Kreatur-Instanz. */
function eintragFuer(validTargets, t) {
  const kind = t?.kind || 'creature';
  const inst = t?.kind ? t.ref : t;
  return (validTargets || []).find(x => {
    if (!x) return false;
    if (kind === 'hero') return x.type === 'hero' && x.owner === t.owner && x.heroIdx === t.heroIdx;
    return x.type !== 'hero' && (x.cardInstance?.id === inst?.id
      || (!x.cardInstance && x.heroIdx === inst?.heroIdx && (x.slotIdx ?? x.zoneSlot) === inst?.zoneSlot));
  });
}

/**
 * Nachtrag A: Alices Schaden auf eine gegnerische Karte mit Change Countern — zuerst eine, die er tötet
 * (die Counter verschwinden mit ihr), dann die mit den meisten Countern; gleichauf die mit weniger HP.
 * Ohne solche Karte: keine Meinung (die allgemeine Zielwahl entscheidet).
 */
function aliceZiel(engine, pi, validTargets, config) {
  const dmg = Number(config?.baseDamage) || 0;
  const kandidaten = [];
  for (const t of cs().allChangeCounterTargets(engine)) {
    if (!(t.count > 0)) continue;
    const owner = t.kind === 'creature' ? kontrolle(t.ref) : t.owner;
    if (owner === pi) continue;
    if (t.kind === 'hero' && !(t.ref?.hp > 0)) continue;
    const e = eintragFuer(validTargets, t);
    if (!e) continue;
    const hp = t.kind === 'hero' ? t.ref.hp : (t.ref.counters?.currentHp ?? cardDB(engine)[t.ref.name]?.hp ?? 0);
    kandidaten.push({ e, count: t.count, hp, toetet: dmg > 0 && hp <= dmg });
  }
  kandidaten.sort((a, b) => (b.toetet - a.toetet) || (b.count - a.count) || (a.hp - b.hp));
  return kandidaten[0]?.e;
}

function ziel(engine, pi, { validTargets, config } = {}) {
  if (!Array.isArray(validTargets) || validTargets.length === 0) return undefined;
  const title = config?.title;
  const text = String(config?.description || '');
  if (title === GATHERER) {
    const plan = umschichtPlan(engine, pi);
    if (!plan) return undefined;
    if (/FROM which/i.test(text)) {
      const e = eintragFuer(validTargets, plan.quelle);
      return e ? [e.id] : undefined;
    }
    if (/ONTO which/i.test(text)) {
      const e = eintragFuer(validTargets, plan.ziel);
      return e ? [e.id] : undefined;
    }
  }
  if (title === ANALYZER && /Move .* onto which card/i.test(text)) {
    // Nur wenn Tokens nicht gehen: auf den eigenen Gatherer (der zieht damit), sonst einen anderen eigenen Analyzer.
    const g = eigeneKreaturen(engine, pi, GATHERER)[0] || eigeneKreaturen(engine, pi, ANALYZER).find(a => validTargets.some(v => v.cardInstance?.id === a.id));
    const e = g && eintragFuer(validTargets, g);
    return e ? [e.id] : undefined;
  }
  if (title === ALICE) {
    const e = aliceZiel(engine, pi, validTargets, config);
    return e ? [e.id] : undefined;
  }
  if (title === TOKEN) {
    // Wir wählen das Ziel des Gegners für den Token-Schaden — dieselbe Politik wie in der Rechnung (Regel 2).
    const t = validTargets[0]?.owner;
    if (t == null || t === pi) return undefined;
    const grave = areaAktiv(engine, GRAVEYARD);
    const mehr = (engine.gs.players[t]?.discardPile || []).length > (engine.gs.players[pi]?.discardPile || []).length;
    // Nur wählbare Ziele (ein immuner/unantastbarer Held fehlt in der Liste — dann der nächste Held).
    const eintrag = (z) => (z.hero ? validTargets.find(v => v.type === 'hero' && v.heroIdx === z.hi) : eintragFuer(validTargets, z.inst));
    const waehlbar = schadensZiele(engine, t).filter(z => eintrag(z));
    const z = tokenZiel(waehlbar, TOKEN_SCHADEN + (grave && mehr ? 50 : 0));
    const e = z && eintrag(z);
    return e ? [e.id] : undefined;
  }
  return undefined;
}

// ── Veto / Vorrang ────────────────────────────────────────────────
function goldReserve(engine, pi) {
  const ps = engine.gs.players[pi];
  if (!(ps?.hand || []).includes(IDOL)) return 0;
  return eigeneKreaturen(engine, pi).length >= 2 ? IDOL_GOLD : 0;
}
function alchemyKosten(ps, hi) {
  const st = abilityStufe(ps, hi, ALCHEMY);
  return st >= 3 ? 0 : st === 2 ? 4 : 8;
}
function artefaktKosten(engine, pi, name) {
  try { if (typeof engine.artifactPlayCost === 'function') return engine.artifactPlayCost(pi, name).cost || 0; } catch { /* Fallback */ }
  return cardDB(engine)[name]?.cost || 0;
}

function veto(engine, pi, aktion) {
  const art = aktion?.art;
  const name = aktion?.cardName;
  const ps = engine.gs.players[pi];
  if (!ps) return false;

  // Regel 4: Life-Searcher nie aus der Hand; Summoning Magic nie Stufe 3.
  if (art === 'karte' && name === LIFE) return true;
  if (art === 'faehigkeitAnlegen' && name === SM && smStufe(ps, aktion.heroIdx) >= SM_MAX_STUFE) return true;

  // Regel 8: 4 Gold für Deepsea Idol, solange ≥ 2 eigene Kreaturen zu schützen sind.
  const gr = goldReserve(engine, pi);
  if (gr > 0) {
    if (art === 'faehigkeit' && name === ALCHEMY) {
      const k = alchemyKosten(ps, aktion.heroIdx);
      if (k > 0 && (ps.gold || 0) - k < gr) return true;
    }
    if (art === 'artefakt' && name !== IDOL) {
      const k = artefaktKosten(engine, pi, name);
      if (k > 0 && (ps.gold || 0) - k < gr) return true;
    }
  }

  // Regel 9: Reihenfolge Argos → Gatherer (umschichten) → Analyzer (Tokens) → Gatherer (ziehen) → Jewel.
  if (art === 'kreaturEffekt' && name === GATHERER && aktion.inst) {
    if (argosPlatzierungOffen(engine, pi)) return true;
    const umschichten = gathererUmschichtenSinnvoll(engine, pi, aktion.inst);
    const ziehen = gathererZiehbar(engine, pi, aktion.inst) > 0 && !analyzerSpawnOffen(engine, pi);
    return !umschichten && !ziehen;
  }
  if (art === 'kreaturEffekt' && name === ANALYZER && aktion.inst) {
    if (argosPlatzierungOffen(engine, pi)) return true;
    const tokens = analyzerTokens(engine, pi, aktion.inst);
    if (tokens > 0) return gathererUmschichtenOffen(engine, pi);   // erst konsolidieren
    // Verschieben nur, wenn Tokens nicht gehen und ein eigener Gatherer damit ziehen kann.
    const inst = aktion.inst;
    const verschieben = !hopt(engine.gs, 'analyzer-move', inst.id) && cs().getChangeCounters(inst) > 0
      && freieZonen(engine) === 0
      && eigeneKreaturen(engine, pi, GATHERER).some(g => bereit(engine, g) && !hopt(engine.gs, 'gatherer-draw', g.id));
    return !verschieben;
  }
  if (art === 'heldEffekt' && (name === ARGOS || aktion.heroName === ARGOS)) {
    return argosBestesLevel(engine, pi) === 0;
  }
  // Nachtrag J: Jewel nur im Zugschluss-Durchgang (alle anderen Zieh-/Such-Effekte sind dann durch) und nur mit Empfängern.
  if (art === 'artefakt' && name === JEWEL) return !jewelJetzt(engine, pi);
  return false;
}

/** Empfänger des Jewels: jede eigene Analyzer/Gatherer bekommt +1 Counter, wenn der Gegner zieht. */
function jewelEmpfaenger(engine, pi) {
  return eigeneKreaturen(engine, pi, ANALYZER).length + eigeneKreaturen(engine, pi, GATHERER).length;
}
/**
 * Jewel jetzt? Nur im Zugschluss, nicht unter einer Ziehsperre (zweite Kopie im selben Zug) und erst mit ≥ 2 Empfängern
 * („wenn möglichst viele Creatures draußen sind") — außer im Notfall: ein Invader Token liegt und die eigenen Counter
 * stehen auf 0 (sonst straft er am Zugende), dann reicht einer.
 */
function jewelJetzt(engine, pi) {
  if (engine._cpuZugSchluss !== engine.gs.turn) return false;
  if (engine.gs.players[pi]?.drawLocked || engine.gs.players[pi]?.handLocked) return false;
  const n = jewelEmpfaenger(engine, pi);
  if (n >= JEWEL_MIN_EMPFAENGER) return true;
  return n > 0 && tokensAufBrett(engine) > 0 && eigeneCounter(engine, pi) === 0;
}

const VORRANG_STARK = 3;
const VORRANG = 2;

function vorrang(engine, pi, aktion) {
  const art = aktion?.art;
  const name = aktion?.cardName;
  if (art === 'heldEffekt' && name === ARGOS && argosPlatzierungOffen(engine, pi)) return VORRANG_STARK;
  if (art === 'kreaturEffekt' && name === GATHERER && aktion.inst && gathererUmschichtenSinnvoll(engine, pi, aktion.inst)
    && !argosPlatzierungOffen(engine, pi)) return VORRANG;
  if (art === 'kreaturEffekt' && name === ANALYZER && aktion.inst && analyzerTokens(engine, pi, aktion.inst) > 0
    && !gathererUmschichtenOffen(engine, pi) && !argosPlatzierungOffen(engine, pi)) return VORRANG;
  if (art === 'kreaturEffekt' && name === LIFE && aktion.inst
    && verfuegbarAufLevel(engine, pi, 4).includes(INVADER) && eigeneCounter(engine, pi) >= 3) return 1;
  // Nachtrag J: im Zugschluss-Durchgang spielt die CPU nur Artefakte mit diesem Vorrang — das Jewel.
  if (art === 'artefaktZugschluss' && name === JEWEL && jewelJetzt(engine, pi)) return VORRANG;
  // Regel 3 + 6: Beschwören nach Rangliste — Zug 1/2 immer Analyzer/Gatherer, danach, solange das Stück fehlt.
  if (art === 'karte' && (name === ANALYZER || name === GATHERER || name === GERRY)) {
    const fehlt = eigeneKreaturen(engine, pi, name).length === 0;
    if (eigenerZug(engine) <= 2) {
      // Zug 1/2 (Regel 6): Analyzer, sonst Gatherer — Gerrymander erst danach.
      if (name === ANALYZER) return VORRANG_STARK;
      if (name === GATHERER) return VORRANG;
      return fehlt ? 1 : 0;
    }
    if (fehlt) return name === GATHERER ? VORRANG : VORRANG_STARK;
  }
  return 0;
}

// ── Mulligan (Regel 5) ─────────────────────────────────────────────
function mulligan(engine, pi, hand) {
  const h = hand || engine.gs.players[pi]?.hand || [];
  const behalten = h.includes(ANALYZER) || (h.includes(GATHERER) && h.includes(SM));
  return behalten ? 'keep' : 'mulligan';
}

// ── Abwurf: Schutzkarten zuletzt (Regel 8) ─────────────────────────
function abwurfWert(engine, pi, name) {
  if (!SCHUTZKARTEN.has(name)) return 0;
  return eigeneKreaturen(engine, pi).length >= 1 ? 40 : 10;
}

module.exports = {
  name: 'cosmic-observer',
  gilt,
  antwort,
  beansprucht,
  ziel,
  veto,
  vorrang,
  mulligan,
  gerryAntwort,
  abwurfWert,
  registriereRang: (fn) => { _eigenerRang = fn; },
  // Bausteine (Tests)
  eigeneCounter,
  reserve,
  analyzerTokens,
  gathererZiehbar,
  gathererZiehenErlaubt,
  aliceZiel,
  jewelJetzt,
  umschichtPlan,
  argosBestesLevel,
  zonenRang,
  hauptBeschwoerer,
  wirksamerSchaden,
  besteAbwurfZahl,
};
