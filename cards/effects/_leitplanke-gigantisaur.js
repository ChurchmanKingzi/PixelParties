// ═══════════════════════════════════════════
//  CPU-LEITPLANKE: Gigantisaurs mit Kit und Alex (Structure Deck „Big Stomp!": Güldefaber, Kit, Alex; gilt für jedes Deck mit Kit, Chimera und ≥ 5 verschiedenen Gigantisaurs)
//
//  Spielplan (mit dem Spielgestalter abgestimmt, 27.12.2026):
//   · Abilities zuerst an Alex: jede sucht eine weitere und legt sie an Kit — bis Kit Summoning Magic 3 hat. Jede Ability an Kit löst seinen Effekt aus (je Wahl einmal pro Zug);
//     was er aufdeckt und nicht nimmt, füttert die Ablage für Chimera, darum jedes Mal ein anderer Name.
//   · In Kits Zonen gehört King Trex: erst ein kleiner Gigantisaur, dann Trex an seine Stelle (Opfer). Danach haben alle Gigantisaurs auf der Hand Stufe 0 — jeder Hero kann sie legen.
//   · Es gibt immer einen möglichen Hero für Chimera (Summoning Magic 3 oder Stufe 0 durch Trex, noch ohne Gigantisaur): die letzte solche Zone belegt kein anderer.
//   · Ist Kit fertig, wird ein zweiter Beschwörer aufgebaut (Alex aus der Hand, Güldefaber über Alex' Suche).
//   · Chimera beendet den Zug: erst in Main Phase 2, wenn die Aktion verbraucht ist.
//   · Güldefabers Gold ist nur die Aktion, wenn nichts zu beschwören ist; sonst kommt es mit Giga Steroids als zweite. Gold wird über Smuggler's Pier zu Karten.
// ═══════════════════════════════════════════

'use strict';

const { isGigantisaurCreature, heroHasGigantisaur } = require('./_gigantisaurs-shared');

const KIT = 'Kit, the Shark Researcher', ALEX = 'Alex, Trainer of Heroes', GOLDKING = 'Güldefaber, the King of Dwarfs';
const CHIMERA = 'Gigantisaur Chimera', TREX = 'Gigantisaur King Trex', TRICERAS = 'Gigantisaur Triceras', RAPTOREN = 'Gigantisaur Raptoren', PTERANOS = 'Gigantisaur Pteranos', SPINOR = 'Gigantisaur Spinor';
const ANKYLOS = 'Gigantisaur Ankylos', BRACHION = 'Gigantisaur Brachion', STEGON = 'Gigantisaur Stegon', STOMP = 'Gigantisaur Stomp', GIFT = 'Divine Gift of the Deepsea';
const SM = 'Summoning Magic', PERF = 'Performance', TRAINING = 'Training', FIGHTING = 'Fighting';
const CHEESE = 'Cute Cheese', GLOVE = 'Magnetic Glove', MAGPOTION = 'Magnetic Potion', PIER = "Smuggler's Pier", STEROIDS = 'Giga Steroids', ANKH = 'Golden Ankh', SNEEZE = 'Rocket Sneeze', JUICE = 'Juice', QUICKNESS = 'Elixir of Quickness';
const MAIN1 = 2, MAIN2 = 4;
const DECK_RESERVE = 10;
// Nutzen auf dem Brett neben Trex und Chimera: Karten ziehen, dann Kontrolle und Schutz.
const RANG = { [TRICERAS]: 9, [RAPTOREN]: 8, [ANKYLOS]: 6, [BRACHION]: 6, [STEGON]: 5, [PTERANOS]: 5, [SPINOR]: 3 };

const spieler = (engine, pi) => engine.gs.players[pi];
const hand = (engine, pi) => spieler(engine, pi).hand || [];
const deck = (engine, pi) => spieler(engine, pi).mainDeck || [];
const anzahl = (l, n) => (l || []).reduce((k, c) => k + (c === n ? 1 : 0), 0);
const lebt = (h) => !!h?.name && h.hp > 0;
const handelt = (h) => lebt(h) && !h.statuses?.frozen && !h.statuses?.stunned && !h.statuses?.negated;
const idx = (engine, pi, name) => (spieler(engine, pi).heroes || []).findIndex(h => h?.name === name);
const held = (engine, pi, name) => spieler(engine, pi).heroes?.[idx(engine, pi, name)];
const istG = (engine, n) => !!n && isGigantisaurCreature(n, engine);
const istAbility = (engine, n) => engine._getCardDB()[n]?.cardType === 'Ability';
const stufe = (engine, pi, hi, name) => (spieler(engine, pi).abilityZones?.[hi] || []).find(z => z?.[0] === name)?.length || 0;
const eigeneG = (engine, pi) => engine.cardInstances.filter(c => c.zone === 'support' && !c.faceDown && (c.controller ?? c.owner) === pi && istG(engine, c.name));
const trexLiegt = (engine, pi) => eigeneG(engine, pi).some(c => c.name === TREX);
const ablageNamen = (engine, pi) => new Set((spieler(engine, pi).discardPile || []).filter(n => istG(engine, n)));

function gilt(engine, pi) {
  const ps = engine.gs?.players?.[pi];
  if (!ps || !(ps.heroes || []).some(h => h?.name === KIT)) return false;
  const alle = [...(ps.mainDeck || []), ...(ps.hand || [])];
  return alle.includes(CHIMERA) && new Set(alle.filter(n => istG(engine, n))).size >= 5;
}

/** Heroes, die einen Gigantisaur `n` jetzt beschwören könnten und noch keinen tragen. */
function wirte(engine, pi, n) {
  const cd = engine._getCardDB()[n], ps = spieler(engine, pi);
  return (ps.heroes || []).map((_, i) => i).filter(i => {
    if (!handelt(ps.heroes[i]) || heroHasGigantisaur(engine, pi, i) || !(ps.supportZones?.[i] || [[], [], []]).slice(0, 3).some(z => !(z || []).length)) return false;
    try { return !!engine.heroMeetsLevelReq(pi, i, cd); } catch { return false; }
  });
}
/** Verschiedene Gigantisaur-Namen auf der Hand, die Chimeras Kosten zahlen könnten (sie selbst nicht mitgezählt). */
function futter(engine, pi, ohne = null) {
  const H = [...hand(engine, pi)];
  if (H.includes(CHIMERA)) H.splice(H.indexOf(CHIMERA), 1);
  if (ohne && H.includes(ohne)) H.splice(H.indexOf(ohne), 1);
  return new Set(H.filter(n => istG(engine, n))).size;
}
/** Ein eigener Gigantisaur, den Trex opfern darf und soll (nie Chimera). */
const opferbar = (engine, pi) => eigeneG(engine, pi).filter(c => c.name !== TREX && c.name !== CHIMERA);
const kitFertig = (engine, pi) => !lebt(held(engine, pi, KIT)) || stufe(engine, pi, idx(engine, pi, KIT), SM) >= 3;
const trexKommt = (engine, pi) => !trexLiegt(engine, pi) && hand(engine, pi).includes(TREX);
/** Kits Platz ist für Trex bestimmt, solange er noch kommen kann. */
const kitFuerTrex = (engine, pi) => !trexLiegt(engine, pi) && lebt(held(engine, pi, KIT)) && [...hand(engine, pi), ...deck(engine, pi)].includes(TREX);   // gemessen 27.12.2026 (je 192 Spiele): nur bei Trex auf der Hand 76 Siege, immer 83
/** Heroes, an die Chimera wirklich darf — ohne Kit, solange sein Platz Trex gehört. */
const chimeraWirte = (engine, pi) => wirte(engine, pi, CHIMERA).filter(i => !(i === idx(engine, pi, KIT) && kitFuerTrex(engine, pi)));
const chimeraBereit = (engine, pi) => hand(engine, pi).includes(CHIMERA) && futter(engine, pi) >= 3 && chimeraWirte(engine, pi).length > 0;
const aktionFrei = (engine, pi) => { try { return engine.gs.currentPhase < MAIN2 && !engine.mainActionSpent(pi); } catch { return engine.gs.currentPhase < MAIN2; } };

// ── Abilities: Alex, Kit, zweiter Beschwörer ─────────────────────────────────

const kannAnlegen = (engine, pi, n, hi) => { try { return lebt(spieler(engine, pi).heroes[hi]) && !!engine.canAttachAbilityToHero(pi, n, hi); } catch { return false; } };
const offenFuer = (engine, pi, n, hi) => hi >= 0 && !spieler(engine, pi).abilityGivenThisTurn?.[hi] && kannAnlegen(engine, pi, n, hi)
  && !require('./_cpu')._test.isAbilityStackSaturated(engine, pi, hi, n);
/** Performance kostet den Träger 50 HP — nie an einen, den das (fast) umbringt; das Anlegen aus dem Deck prüft es sonst niemand. */
const vertraegtPerf = (engine, pi, hi) => (spieler(engine, pi).heroes?.[hi]?.hp || 0) > 120;
const kitModus = (engine, pi, m) => engine.gs.hoptUsed?.[`kit-mode-${m}:${pi}`] !== engine.gs.turn;
/** Fehlt noch ein zweiter Hero, der Gigantisaurs beschwören kann? */
const zweiterFehlt = (engine, pi) => kitFertig(engine, pi) && !trexLiegt(engine, pi) && !(spieler(engine, pi).heroes || []).some((h, i) => lebt(h) && h.name !== KIT && stufe(engine, pi, i, SM) >= 3);

/** Alex' Suche: { cardName, heroIdx, zoneSlot? } */
function alexWahl(engine, pi, namen) {
  const K = idx(engine, pi, KIT), ps = spieler(engine, pi), da = (n, hi) => namen.includes(n) && hi >= 0 && kannAnlegen(engine, pi, n, hi) && (n !== PERF || vertraegtPerf(engine, pi, hi));
  const platz = (hi, name) => (ps.abilityZones?.[hi] || []).findIndex(z => z?.[0] === name && z.length < 3);
  if (!kitFertig(engine, pi)) {
    if (da(SM, K)) return { cardName: SM, heroIdx: K };
    if (da(PERF, K) && platz(K, SM) >= 0) return { cardName: PERF, heroIdx: K, zoneSlot: platz(K, SM) };
  }
  const andere = (ps.heroes || []).map((_, i) => i).filter(i => i !== K && ps.heroes[i]?.name !== ALEX && lebt(ps.heroes[i]));
  if (zweiterFehlt(engine, pi)) for (const i of andere) {
    if (da(SM, i)) return { cardName: SM, heroIdx: i };
    if (da(PERF, i) && platz(i, SM) >= 0) return { cardName: PERF, heroIdx: i, zoneSlot: platz(i, SM) };
  }
  if (lebt(ps.heroes?.[K])) {   // jede weitere Ability an Kit ist ein weiterer Effekt
    for (const n of [TRAINING, FIGHTING]) if (da(n, K)) return { cardName: n, heroIdx: K };
    if (da(PERF, K)) return { cardName: PERF, heroIdx: K };
  }
  for (const i of andere) for (const n of [SM, TRAINING, FIGHTING]) if (da(n, i)) return { cardName: n, heroIdx: i };
  return null;
}

// ── Suche und Hand ───────────────────────────────────────────────────────────

/** Wie dringend brauchen wir diese Karte aus dem Deck? */
function bedarf(engine, pi, n) {
  const H = hand(engine, pi), ps = spieler(engine, pi), vorbereitet = opferbar(engine, pi).length > 0 || H.some(c => istG(engine, c) && c !== TREX && c !== CHIMERA);
  if (istAbility(engine, n)) return kitFertig(engine, pi) ? 30 : H.some(c => istAbility(engine, c)) ? 55 : n === SM ? 130 : n === PERF ? 125 : 90;
  if (n === TREX) return trexLiegt(engine, pi) || H.includes(TREX) ? 6 : vorbereitet ? 112 : 104;
  if (n === CHIMERA) return H.includes(CHIMERA) ? 12 : trexLiegt(engine, pi) || chimeraWirte(engine, pi).length ? 108 : 84;
  if (istG(engine, n)) {
    if (!vorbereitet && !trexLiegt(engine, pi)) return 106 + RANG[n] / 10;                                    // etwas, das Trex opfern kann
    if (H.includes(n)) return 5;
    return (H.includes(CHIMERA) && futter(engine, pi) < 3 ? 96 : 60) + (RANG[n] || 0);
  }
  if (H.includes(n)) return 4;
  if (n === ANKH) return !lebt(held(engine, pi, KIT)) ? 75 : 8;
  if (n === PIER) return !(engine.gs.areaZones?.[pi] || []).length && (ps.gold || 0) >= 20 ? 80 : 20;
  return n === CHEESE ? 58 : n === GIFT ? 70 : n === STOMP ? 50 : 10;
}
/** Behalte-Wert einer Handkarte; niedrig = zuerst abwerfen. Ein Gigantisaur, der noch nicht in der Ablage liegt, ist gutes Futter. */
function behalten(engine, pi, n) {
  const H = hand(engine, pi), da = anzahl(H, n), neu = !ablageNamen(engine, pi).has(n);
  if (n === TREX) return !trexLiegt(engine, pi) && da < 2 ? 96 : neu ? 12 : 22;
  if (n === CHIMERA) return da < 2 ? 90 : neu ? 14 : 26;
  if (istG(engine, n)) {
    if (da > 1) return neu ? 10 : 18;
    const starter = !trexLiegt(engine, pi) && !opferbar(engine, pi).length && H.filter(c => istG(engine, c) && c !== TREX && c !== CHIMERA).length < 2;
    if (starter) return 88;
    if (H.includes(CHIMERA) && futter(engine, pi) <= 3 && chimeraWirte(engine, pi).length) return 74 + (RANG[n] || 0) / 10;
    return (neu ? 28 : 38) + (RANG[n] || 0);
  }
  if (istAbility(engine, n)) return kitFertig(engine, pi) ? 52 : 86;
  switch (n) {
    case PIER: return (engine.gs.areaZones?.[pi] || []).length || da > 1 ? 2 : 70;
    case GIFT: return 72;
    case CHEESE: case GLOVE: return 60 - 12 * (da - 1);
    case STOMP: return 58;
    case QUICKNESS: return 80;
    case STEROIDS: return 36 - 15 * (da - 1);
    case ANKH: return lebt(held(engine, pi, KIT)) ? 24 - 10 * (da - 1) : 66;
    case SNEEZE: return 30 - 12 * (da - 1);
    case JUICE: return 16;
    default: return 40;
  }
}
const nachWert = (engine, pi, ix) => (ix || hand(engine, pi).map((_, i) => i)).map(i => ({ i, n: hand(engine, pi)[i] })).filter(x => x.n != null).map(x => ({ ...x, w: behalten(engine, pi, x.n) })).sort((a, b) => a.w - b.w);

/** Wohin mit Divine Gift of the Deepsea: Trex in Kits Zone, sonst Chimera, sobald sie genug Schaden macht. `{ weg: Instanz, her: Name }` */
function giftPlan(engine, pi) {
  const quelle = [...hand(engine, pi), ...deck(engine, pi)], K = idx(engine, pi, KIT), opfer = opferbar(engine, pi);
  const beiKit = opfer.find(c => c.heroIdx === K);
  if (!trexLiegt(engine, pi) && beiKit && lebt(held(engine, pi, KIT)) && quelle.includes(TREX)) return { weg: beiKit, her: TREX };
  if (ablageNamen(engine, pi).size >= 3 && quelle.includes(CHIMERA)) {
    const c = opfer.filter(o => lebt(spieler(engine, pi).heroes[o.heroIdx])).sort((a, b) => (RANG[a.name] || 0) - (RANG[b.name] || 0))[0];
    if (c) return { weg: c, her: CHIMERA };
  }
  return null;
}

/** Zieht noch etwas anderes Karten? Pier sperrt danach jedes weitere Ziehen dieses Zuges. */
function zieherOffen(engine, pi) {
  if (hand(engine, pi).includes(QUICKNESS)) return true;
  return eigeneG(engine, pi).some(c => [TRICERAS, PTERANOS, RAPTOREN].includes(c.name) && (() => { try { return !!engine.creatureEffectStillAvailable?.(c); } catch { return false; } })());
}

// ── Vertrag ──────────────────────────────────────────────────────────────────

function veto(engine, pi, a) {
  const n = a?.cardName, ps = spieler(engine, pi), H = hand(engine, pi);
  if (!ps || !n) return false;
  const K = idx(engine, pi, KIT), A = idx(engine, pi, ALEX);
  switch (a.art) {
    case 'faehigkeitAnlegen': {
      if (n === PERF && !vertraegtPerf(engine, pi, a.heroIdx)) return true;
      const uebrig = H.filter(c => istAbility(engine, c)).length;
      if (a.heroIdx !== A && offenFuer(engine, pi, n, A) && uebrig < 2) return true;                          // erst Alex: er sucht die nächste
      if (a.heroIdx !== A && a.heroIdx !== K) return offenFuer(engine, pi, n, A) || offenFuer(engine, pi, n, K);
      return false;
    }
    case 'karte': {
      if (n === TREX) {
        if (trexLiegt(engine, pi)) return true;
        const dort = eigeneG(engine, pi).find(c => c.heroIdx === a.heroIdx);
        if (dort?.name === CHIMERA || !opferbar(engine, pi).length) return true;
        return a.heroIdx !== K && handelt(ps.heroes[K]) && stufe(engine, pi, K, SM) >= 3 && !eigeneG(engine, pi).some(c => c.heroIdx === K && c.name === CHIMERA);   // in Kits Zone
      }
      if (n === CHIMERA) {
        if (engine.gs.currentPhase < MAIN2 && aktionFrei(engine, pi)) return true;                             // sie beendet den Zug
        return a.heroIdx === K && kitFuerTrex(engine, pi) && (opferbar(engine, pi).length > 0 || H.some(c => istG(engine, c) && c !== TREX && c !== CHIMERA));
      }
      if (n === GIFT) return !giftPlan(engine, pi);
      if (istG(engine, n)) {
        if (chimeraBereit(engine, pi) && futter(engine, pi, n) < 3) return true;                               // sie braucht genau diese drei
        const W = chimeraWirte(engine, pi);
        return W.length === 1 && W[0] === a.heroIdx && [...H, ...deck(engine, pi)].includes(CHIMERA);          // der letzte mögliche Hero für Chimera
      }
      return false;
    }
    case 'artefakt':
      if (n === PIER) return (engine.gs.areaZones?.[pi] || []).length > 0;
      if (n === STEROIDS) return !steroidsLohnt(engine, pi);
      return false;
    case 'faehigkeit': {   // Training an einem angeschlagenen Hero, wenn nur noch Performance zu holen wäre
      if (n !== TRAINING || vertraegtPerf(engine, pi, a.heroIdx)) return false;
      const quelle = stufe(engine, pi, a.heroIdx, TRAINING) >= 2 ? [...H, ...deck(engine, pi)] : H;
      return !quelle.some(c => c !== PERF && istAbility(engine, c) && kannAnlegen(engine, pi, c, a.heroIdx));
    }
    case 'areaEffekt': return n === PIER && (zieherOffen(engine, pi) || pierKarten(engine, pi) < 1);
    case 'kreaturEffekt':
      if (n === SPINOR) return !(engine.gs.players[engine.opponentOf(pi)].heroes || []).some(h => lebt(h) && h.hp <= 50 * H.length);
      if (n === PTERANOS || n === TRICERAS) { const x = nachWert(engine, pi, n === PTERANOS ? H.map((_, i) => i).filter(i => istG(engine, H[i])) : null)[0]; return !x || x.w >= 60 || deck(engine, pi).length < DECK_RESERVE; }
      return false;
    default: return false;
  }
}
const steroidsLohnt = (engine, pi) => engine.gs.currentPhase === MAIN1 && aktionFrei(engine, pi) && handelt(held(engine, pi, GOLDKING))
  && hand(engine, pi).some(c => istG(engine, c) && c !== TREX && c !== CHIMERA && wirte(engine, pi, c).some(i => !veto(engine, pi, { art: 'karte', cardName: c, heroIdx: i })));
/** Wie viele Karten kauft Pier jetzt? Etwas Gold bleibt für Cute Cheese und Co. */
function pierKarten(engine, pi) {
  const H = hand(engine, pi), g = spieler(engine, pi).gold || 0, reserve = H.includes(CHEESE) ? 4 : 0;
  return Math.max(0, Math.min(6, Math.floor((g - reserve) / 5), Math.max(2, 9 - H.length), deck(engine, pi).length - DECK_RESERVE));
}

function vorrang(engine, pi, a) {
  const n = a?.cardName;
  switch (a?.art) {
    case 'karte':
      if (n === TREX) return 20;
      if (n === GIFT) return giftPlan(engine, pi) ? 18 : 0;
      if (n === CHIMERA) return 15;
      if (n === STOMP) return 12;
      return istG(engine, n) ? 1 + (RANG[n] || 0) : 0;                                                         // jede Beschwörung geht vor Güldefabers Gold
    case 'artefakt': return n === PIER ? 9 : n === CHEESE ? 8 : n === GLOVE ? 7 : n === STEROIDS ? 5 : 0;
    case 'areaEffekt': return n === PIER ? 1 : 0;
    case 'faehigkeit': return n === TRAINING ? 1 : 0;
    default: return 0;
  }
}

function antwort(engine, pi, pd) {
  const t = pd?.type, titel = pd?.title || '', H = hand(engine, pi);
  if (titel === ALEX && t === 'cardGallery') {
    const w = alexWahl(engine, pi, (pd.cards || []).map(c => c.name));
    engine._lpAlex = w;
    return w ? { cardName: w.cardName, source: 'deck' } : undefined;
  }
  if (titel === ALEX && t === 'abilityAttachTarget') {
    const w = engine._lpAlex?.cardName === pd.cardName ? engine._lpAlex : alexWahl(engine, pi, [pd.cardName]);
    return w && (pd.eligibleHeroIdxs || []).includes(w.heroIdx) ? { heroIdx: w.heroIdx, ...(w.zoneSlot != null ? { zoneSlot: w.zoneSlot } : {}) } : undefined;
  }
  if (titel === TRAINING && t === 'abilityAttach' && !vertraegtPerf(engine, pi, pd.heroIdx)) {
    const n = (pd.eligibleCards || []).find(c => c !== PERF);
    return n ? { cardName: n } : pd.canFinish ? { finished: true } : null;
  }
  if (titel === TRAINING && (t === 'cardGallery' || t === 'handPick')) {   // an Alex selbst: Beschwörer-Stufe vor dem Rest, Performance nur bei genug HP
    const A = idx(engine, pi, ALEX), wert = (n) => (n === SM ? (stufe(engine, pi, A, SM) < 3 ? 5 : 0) : n === TRAINING ? 4 : n === FIGHTING ? 3 : n === PERF ? (vertraegtPerf(engine, pi, A) ? 2 : -9) : 1);
    const l = (t === 'handPick' ? (pd.eligibleIndices || []).map(i => ({ n: H[i], i })) : (pd.cards || []).map(c => ({ n: c.name, source: c.source }))).sort((x, y) => wert(y.n) - wert(x.n))[0];
    if (!l) return undefined;
    if (t === 'handPick') return wert(l.n) < 0 ? { cancelled: true } : { selectedCards: [{ cardName: l.n, handIndex: l.i }] };
    return { cardName: l.n, ...(l.source ? { source: l.source } : {}) };
  }
  if (titel === KIT && t === 'cardGallery') {
    const namen = (pd.cards || []).map(c => c.name), top = [...namen].sort((x, y) => bedarf(engine, pi, y) - bedarf(engine, pi, x))[0];
    if (top && kitModus(engine, pi, 'A') && bedarf(engine, pi, top) >= 60) { engine._lpKit = 'A'; return { cardName: top, source: 'deck' }; }
    // Futter für Chimera: ein Name, der noch nicht in der Ablage liegt, und keiner, den wir selbst brauchen.
    const A = ablageNamen(engine, pi), wert = (n) => (istG(engine, n) && !A.has(n) ? 100 : 0) + 10 * Math.min(3, anzahl(deck(engine, pi), n)) - (n === TREX && !trexLiegt(engine, pi) && anzahl(deck(engine, pi), TREX) < 2 ? 90 : 0) - (RANG[n] || 0);
    const weg = [...namen].sort((x, y) => wert(y) - wert(x))[0];
    engine._lpKit = 'C';
    return weg ? { cardName: weg, source: 'deck' } : undefined;
  }
  if (titel === KIT && t === 'optionPicker') {
    const ids = (pd.options || []).map(o => o.id), plan = engine._lpKit;
    if (plan === 'A' && ids.includes('A')) return { optionId: 'A' };
    const ops = spieler(engine, engine.opponentOf(pi)), b = ids.includes('B') && ((H.includes(SNEEZE) && (spieler(engine, pi).gold || 0) >= 4) || (ops.hand || []).length < 2 || ops.heroes.some(h => lebt(h) && h.hp <= 50));
    return { optionId: b ? 'B' : ids.includes('C') ? 'C' : ids.includes('B') ? 'B' : ids[0] };
  }
  if (t === 'cardGallery' && [CHEESE, GLOVE, MAGPOTION].includes(titel)) {
    const c = [...(pd.cards || [])].sort((x, y) => bedarf(engine, pi, y.name) - bedarf(engine, pi, x.name))[0];
    return c ? { cardName: c.name, ...(c.source ? { source: c.source } : {}) } : undefined;
  }
  if (t === 'cardGallery' && titel === GIFT) {
    const her = trexLiegt(engine, pi) || !(pd.cards || []).some(c => c.name === TREX) || engine._lpGift === CHIMERA ? CHIMERA : TREX, c = (pd.cards || []).find(x => x.name === her);
    return c ? { cardName: c.name, source: c.source } : undefined;
  }
  if (t === 'optionPicker' && titel === PIER) {
    const k = pierKarten(engine, pi), ids = (pd.options || []).map(o => o.id);
    for (let i = k; i >= 1; i--) if (ids.includes(`pay-${i}`)) return { optionId: `pay-${i}` };
    return { cancelled: true };
  }
  if (t === 'forceDiscard' || (t === 'forceDiscardCancellable' && (titel === CHIMERA || titel === PTERANOS || /^Training/.test(titel)))) {
    const x = nachWert(engine, pi, pd.eligibleIndices)[0];
    if (!x) return undefined;
    if (titel === PTERANOS && pd.cancellable && x.w >= 60) return { cancelled: true };
    if (/^Training/.test(titel) && x.w >= 60) return undefined;
    return { cardName: x.n, handIndex: x.i };
  }
  if (t === 'pickHandCard' && titel === RAPTOREN) {
    const l = (pd.eligibleIndices || []).map(i => ({ i, n: H[i] })).filter(x => x.n !== CHIMERA && !(x.n === TREX && trexLiegt(engine, pi))).filter(x => !(chimeraBereit(engine, pi) && futter(engine, pi, x.n) < 3))
      .sort((x, y) => (RANG[y.n] || 0) - (RANG[x.n] || 0))[0];
    return l ? { cardName: l.n, handIndex: l.i } : { cancelled: true };
  }
  if (t === 'confirm' && titel === SNEEZE) return { confirmed: true };
  return undefined;
}

function ziel(engine, pi, { validTargets, config } = {}) {
  const l = validTargets || [], titel = config?.title || '', hp = (t) => engine.gs.players[t.owner]?.heroes?.[t.heroIdx]?.hp ?? 0;
  const inst = (t) => t.cardInstance || engine.cardInstances.find(c => c.zone === 'support' && c.heroIdx === t.heroIdx && c.zoneSlot === t.slotIdx && engine.physicalSide(c) === t.owner);
  if (titel === GIFT) {
    const p = giftPlan(engine, pi), t = p && l.find(x => inst(x)?.id === p.weg.id);
    engine._lpGift = p?.her;
    return t ? [t.id] : undefined;
  }
  if (titel === `${TREX} — Tribute`) {
    const t = l.filter(x => inst(x)?.name !== CHIMERA).sort((x, y) => (RANG[inst(x)?.name] || 0) - (RANG[inst(y)?.name] || 0))[0];
    return t ? [t.id] : undefined;
  }
  if (titel === CHIMERA) {   // der wertvollste Hero, gemessen daran, wie viele Angriffe er noch kostet
    const dmg = 100 * Math.max(1, ablageNamen(engine, pi).size), wert = (t) => { let w = 1; try { w = Math.max(1, require('./_cpu').cpuHeroWert(engine, t.owner, t.heroIdx) || 1); } catch { /* nur Rangfolge */ } return w / Math.ceil(hp(t) / dmg); };
    const t = l.filter(x => x.type === 'hero' && x.owner !== pi).sort((x, y) => wert(y) - wert(x))[0];
    return t ? [t.id] : undefined;
  }
  return undefined;
}

module.exports = {
  name: 'gigantisaur',
  gilt, veto, vorrang, antwort, ziel,
  beansprucht: (engine, pi, pd) => antwort(engine, pi, pd) !== undefined,
  mulligan: (engine, pi, h) => ((h || []).some(n => istAbility(engine, n)) ? undefined : 'mulligan'),   // ohne Ability kommt Kit nicht in Gang
  // Bausteine (Tests)
  wirte, futter, alexWahl, bedarf, behalten, giftPlan, pierKarten, steroidsLohnt, zweiterFehlt, kitModus,
};
