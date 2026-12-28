// ═══════════════════════════════════════════
//  CPU-LEITPLANKE: Ablage füllen, dann zuschlagen (Structure Deck „Grand Rebellion!"; gilt für jedes Deck mit mindestens fünf verschiedenen Rebelliokai Creatures)
//
//  Mit dem Spielgestalter abgestimmt, 28.12.2026:
//   · Zwei gleichwertige Wege: Kappa Sword Slash / Kirin Firebreath sind schneller, Oblivious Oni (über Terror Tengu) ist konstanter — besser gegen langsame und zähe Decks,
//     schlechter gegen schnelle und solche mit Flächenschaden.
//   · Champion früh lohnt sich fast immer, solange dabei mehrere Rebelliokai in die Ablage kommen (auch in Zug 1, der Gegner ist dann nur geschützt).
//   · Camouflaged Kappa sucht fehlende Namen, zuerst den, dessen Attack/Spell schon auf der Hand liegt (Kirin zu Firebreath …); Kitsune, wenn ein Finisher in der Ablage liegt.
//   · Courtly Kirin: immer erst einen in die Ablage (Firebreath), erst danach weitere zum Negieren aufheben.
//   · Inventing geht hart einmal je Zug (nicht je Hero): auf Magenta stapeln (Creativity zieht, Stufe 3 sucht).
//   · Tengu Windstorm nach dem Ertragsbuch (`_ertragsbuch.js`): die gegnerische Karte, von der der Gegner am meisten hat.
//  Rebelliokai aus dem Deck in die Ablage löschen sich selbst — Magenta schickt darum nie eine Creature, sondern zuerst Mystery Box.
// ═══════════════════════════════════════════

'use strict';

const { isRebelliokaiCreature, getDifferentRebelliokaiInDiscard } = require('./_rebelliokai-shared');
const { loadCardEffect } = require('./_loader');
const { flaechenGefahr } = require('./_flaechen-gefahr');
const Buch = require('./_ertragsbuch');

const R = (n) => `Rebelliokai ${n}`;
const BAKU = R('Backup Bakus'), KAPPA = R('Camouflaged Kappa'), KIRIN = R('Courtly Kirin'), KITSUNE = R('Kind Kitsune'), ONI = R('Oblivious Oni'), TENGU = R('Terror Tengu'), TANUKI = R('Timid Tanuki');
const SLASH = 'Kappa Sword Slash', FIRE = 'Kirin Firebreath', WIND = 'Tengu Windstorm', ESCAPE = 'Tanuki Escape';
const GLASS = 'Glass of Marbles', BOX = 'Mystery Box', STEROIDS = 'Giga Steroids', INVENTING = 'Inventing', SM = 'Summoning Magic';
const CHAMPION = 'Champion, the Stormbringer', MAGENTA = 'Cute Nerd Magenta';
const PARTNER = { [KIRIN]: FIRE, [KAPPA]: SLASH, [TENGU]: WIND, [TANUKI]: ESCAPE };
const MAIN1 = 2, ONI_AB = 5;

const spieler = (engine, pi) => engine.gs.players[pi];
const hand = (engine, pi) => spieler(engine, pi).hand || [];
const ablage = (engine, pi) => spieler(engine, pi).discardPile || [];
const deck = (engine, pi) => spieler(engine, pi).mainDeck || [];
const anzahl = (l, n) => (l || []).reduce((k, c) => k + (c === n ? 1 : 0), 0);
const lebt = (h) => !!h?.name && h.hp > 0;
const handelt = (h) => lebt(h) && !h.statuses?.frozen && !h.statuses?.stunned && !h.statuses?.negated && !h.statuses?.bound;
const idx = (engine, pi, n) => (spieler(engine, pi).heroes || []).findIndex(h => h?.name === n && h.hp > 0);
const stufe = (engine, pi, hi, n) => (spieler(engine, pi).abilityZones?.[hi] || []).find(z => z?.[0] === n)?.length || 0;
const freie = (engine, pi, hi) => (spieler(engine, pi).supportZones?.[hi] || [[], [], []]).slice(0, 3).filter(z => !(z || []).length).length;
const kannAnlegen = (engine, pi, n, hi) => { try { return hi >= 0 && lebt(spieler(engine, pi).heroes[hi]) && stufe(engine, pi, hi, n) < 3 && !!engine.canAttachAbilityToHero(pi, n, hi); } catch { return false; } };
const namen = (engine, pi) => getDifferentRebelliokaiInDiscard(spieler(engine, pi), engine);
const liegt = (engine, pi, n) => engine.cardInstances.some(c => c.zone === 'support' && !c.faceDown && c.name === n && (c.controller ?? c.owner) === pi);
const beschwoerer = (engine, pi) => [0, 1, 2].filter(i => handelt(spieler(engine, pi).heroes?.[i]) && stufe(engine, pi, i, SM) >= 1);
const freiePlaetze = (engine, pi) => beschwoerer(engine, pi).reduce((k, i) => k + freie(engine, pi, i), 0);
const verbraucht = (engine, pi, key) => engine.gs.hoptUsed?.[`${key}:${pi}`] === engine.gs.turn;
const gegnerHelden = (engine, pi) => engine.gs.players.flatMap((ps, s) => (ps.heroes || []).filter(h => lebt(h) && engine.heroSideOf(s, h) !== pi));
const gegnerCreatures = (engine, pi) => engine.cardInstances.filter(c => c.zone === 'support' && !c.faceDown && (c.controller ?? c.owner) !== pi && engine.zaehltAlsCreature(c));

function gilt(engine, pi) {
  const ps = engine.gs?.players?.[pi];
  return !!ps && new Set([...(ps.mainDeck || []), ...(ps.hand || []), ...(ps.discardPile || [])].filter(n => isRebelliokaiCreature(n, engine))).size >= 5;
}

// ── Lage ─────────────────────────────────────────────────────────────────────

/** Verlorene eigene Helden-HP je eigenem Zug (0 … 1): wie schnell schlägt der Gegner zu? */
function druck(engine, pi) {
  const weg = (spieler(engine, pi).heroes || []).reduce((k, h) => k + (h?.name ? Math.max(0, (h.maxHp || 400) - Math.max(0, h.hp)) : 0), 0);
  return Math.min(1, weg / (160 * Math.max(1, Math.ceil((engine.gs.turn || 1) / 2))));
}
/** Wie gut steht Oni? Gegen langsame und zähe Decks mehr, gegen schnelle und Flächenschaden weniger. */
function oniFaktor(engine, pi) {
  const g = flaechenGefahr(engine, pi), breit = Math.min(3, gegnerCreatures(engine, pi).length);
  return Math.max(0.4, 1.1 - 0.6 * druck(engine, pi) - (g.dichte >= 0.05 ? 0.2 : 0) + 0.08 * breit);
}
/** Negieren lohnt, wenn der Gegner einen lebenden Hero mit aktivem Effekt hat und Kirin landen kann. */
const kirinNegiert = (engine, pi) => freiePlaetze(engine, pi) > 0 && gegnerHelden(engine, pi).some(h => { try { return !!loadCardEffect(h.name)?.heroEffect; } catch { return false; } });

// ── Deck einteilen ───────────────────────────────────────────────────────────

/**
 * Darf das Deck für `k` weitere Karten herhalten? Das Deck zieht so viel, dass es sich nach etwa sechs Zügen selbst leert (in den ersten Messpartien 4 von 7 Niederlagen):
 * bis die Ablage steht, darf alles fließen; danach nur, was die Hand auch halten kann (Handlimit 7), und die letzten Karten bleiben für den normalen Zug.
 */
function ziehenOk(engine, pi, k) {
  const D = deck(engine, pi).length, H = hand(engine, pi).length, n = namen(engine, pi).length;
  if (D - k < 4) return false;
  if (D - k < 14) return H <= 3;
  return n < ONI_AB && D >= 30 ? H + k <= 10 : H + k <= 8;
}

// ── Aktionen ─────────────────────────────────────────────────────────────────

/** Schläge von Kirin Firebreath, nachdem ein Kirin gelöscht ist. */
const schlaege = (engine, pi) => namen(engine, pi).length - (anzahl(ablage(engine, pi), KIRIN) === 1 ? 1 : 0);
/** Kann (nach den Namen) schon jemand zuschlagen? Die Engine prüft den Rest beim Angebot. */
const slashBereit = (engine, pi, dazu = 0) => hand(engine, pi).includes(SLASH) && ablage(engine, pi).includes(KAPPA)
  && [0, 1, 2].some(i => handelt(spieler(engine, pi).heroes?.[i]) && stufe(engine, pi, i, 'Fighting') >= Math.max(0, 5 - namen(engine, pi).length - dazu));
const feuerBereit = (engine, pi) => hand(engine, pi).includes(FIRE) && ablage(engine, pi).includes(KIRIN) && schlaege(engine, pi) >= 1;

/** Holte Backup Bakus sich jetzt zurück, fehlte vor der Aktion genau sein Name: für Onis Schwelle oder für die Stufe des Slash? */
function bakuStoert(engine, pi) {
  if (engine.gs.activePlayer !== pi || engine.gs.currentPhase !== MAIN1 || anzahl(ablage(engine, pi), BAKU) !== 1) return false;
  const H = hand(engine, pi), oni = namen(engine, pi).length === ONI_AB && freiePlaetze(engine, pi) > 0 && !liegt(engine, pi, ONI) && (H.includes(ONI) || (H.includes(TENGU) && ablage(engine, pi).includes(ONI)));
  return oni || (slashBereit(engine, pi) && !slashBereit(engine, pi, -1));
}

function trefferWert(engine, pi, schaden, faktor) {
  const H = gegnerHelden(engine, pi).filter(h => !h.statuses?.immune && !h.statuses?.shielded), tot = H.filter(h => h.hp <= schaden);
  if (engine.gs.firstTurnProtectedPlayer === engine.opponentOf(pi)) return 0;
  if (tot.length && gegnerHelden(engine, pi).length === 1) return 5000;
  return schaden * faktor + (tot.length ? 100 : 0);
}
const slashWert = (engine, pi) => trefferWert(engine, pi, 300, 0.43);
const feuerWert = (engine, pi) => trefferWert(engine, pi, 50 * schlaege(engine, pi), 0.42);

/** Wen holt Terror Tengu aus der Ablage? Nur, wer nächste Runde etwas tut — die übrigen Namen bleiben als Treibstoff liegen. */
function tenguWahl(engine, pi, l, max = 3) {
  const w = { [ONI]: liegt(engine, pi, ONI) ? 0 : 110 * oniFaktor(engine, pi), [TANUKI]: liegt(engine, pi, TANUKI) ? 15 : 36, [KAPPA]: 34 };
  return l.filter(n => w[n] > 0).map(n => ({ n, w: w[n] })).sort((a, b) => b.w - a.w).slice(0, max);
}
/** Terror Tengu beendet den Zug: nur mit Oni oder mindestens zwei nützlichen Creatures. */
function tenguWert(engine, pi) {
  const N = namen(engine, pi), l = tenguWahl(engine, pi, N.filter(n => n !== ONI || N.length >= ONI_AB), Math.min(3, freiePlaetze(engine, pi) - 1));
  if (!l.some(x => x.n === ONI) && l.length < 2) return 0;
  return l.reduce((k, x) => k + x.w, 0) - 15;
}

/** Was wirft Champion ab? Alles, was in der Ablage mehr nützt als auf der Hand. */
function championWahl(engine, pi, H = hand(engine, pi)) {
  const D = deck(engine, pi).length, max = Math.min(5, Math.max(0, D - (H.length <= 3 ? 5 : 12))), da = new Set(namen(engine, pi)), l = [];
  const rest = H.map((n, i) => ({ n, i }));
  while (l.length < max) {                                                                                                        // nacheinander: die zweite Kopie eines neuen Namens zählt nicht mehr als neu
    const best = rest.map(x => ({ x, w: behalten(engine, pi, x.n, { da, H: rest.map(y => y.n) }) })).sort((a, b) => a.w - b.w)[0];
    if (!best || best.w >= 40) break;
    l.push({ ...best.x, w: best.w, neu: isRebelliokaiCreature(best.x.n, engine) && !da.has(best.x.n) });
    if (isRebelliokaiCreature(best.x.n, engine)) da.add(best.x.n);
    rest.splice(rest.indexOf(best.x), 1);
  }
  return l;
}
function championWert(engine, pi) {
  const l = championWahl(engine, pi), n = namen(engine, pi).length, neu = l.filter(x => x.neu).length;
  if (!l.length) return 0;
  const knapp = deck(engine, pi).length - l.length < 20 ? 0.6 : 1;                                                                 // das Deck wird dünn: lieber zuschlagen
  return knapp * (Array.from({ length: neu }, (_, i) => (n + i < ONI_AB ? 30 : 14)).reduce((a, b) => a + b, 0) + l.reduce((k, x) => k + (40 - x.w) / 3, 0));
}

function creatureWert(engine, pi, n) {
  switch (n) {
    case TENGU: return tenguWert(engine, pi);
    case ONI: return liegt(engine, pi, ONI) ? 20 : 105 * oniFaktor(engine, pi);
    case TANUKI: return liegt(engine, pi, TANUKI) ? 15 : 44 + 8 * Math.min(3, namen(engine, pi).length);
    case KAPPA: return namen(engine, pi).length < ONI_AB ? 52 : 34;
    default: return 0;
  }
}
function aktionsWert(engine, pi, n) {
  if (n === SLASH) return slashWert(engine, pi);
  if (n === FIRE) return feuerWert(engine, pi);
  if (isRebelliokaiCreature(n, engine)) return creatureWert(engine, pi, n);
  return 0;
}
const steroideAktiv = (engine, pi) => !!spieler(engine, pi).onSteroids;
/** Gibt es vor Champion eine andere lohnende Aktion? Dann (und nur dann) zahlt sich Giga Steroids aus: erst zuschlagen, dann Champion. */
const andereAktion = (engine, pi) => (slashBereit(engine, pi) && slashWert(engine, pi) > 0) || (feuerBereit(engine, pi) && schlaege(engine, pi) >= 3 && feuerWert(engine, pi) > 0)
  || (freiePlaetze(engine, pi) > 0 && hand(engine, pi).some(n => n === TANUKI || n === KAPPA || (n === ONI && namen(engine, pi).length >= ONI_AB)));

// ── Windstorm ────────────────────────────────────────────────────────────────

const WIND_AB = 38;
function windWert(engine, pi) {
  const ziele = engine.cardInstances.filter(c => ['support', 'ability', 'area', 'permanent', 'surprise'].includes(c.zone)).map(c => ({ id: c.id, _cardInstance: c }));
  return Buch.bestesZiel(engine, pi, ziele)?.w || 0;
}
/** Kostete der gelöschte Tengu den Slash dieses Zuges (Stufe) oder Onis Schwelle? */
const windStoert = (engine, pi) => anzahl(ablage(engine, pi), TENGU) === 1 && slashBereit(engine, pi) && !slashBereit(engine, pi, -1);

// ── Hand ─────────────────────────────────────────────────────────────────────

/** Wie viel ist die Karte auf der Hand wert? Klein = zuerst abwerfen (~40 = eine unbekannte Karte des Decks). `da`: Namen, die schon in der Ablage liegen. */
function behalten(engine, pi, n, { da = new Set(namen(engine, pi)), H = hand(engine, pi) } = {}) {
  const k = anzahl(H, n);
  if (isRebelliokaiCreature(n, engine)) {
    if (!da.has(n)) {
      if (k === 1 && n === TENGU && beschwoerer(engine, pi).length && tenguWert(engine, pi) >= 90) return 60;                       // kommt gleich aufs Feld
      return n === BAKU ? 3 : PARTNER[n] && H.includes(PARTNER[n]) && (n === KIRIN || n === KAPPA) ? 4 : n === TENGU || n === ONI ? 11 : 8;
    }
    if (k > 1) return 16;
    const sm = beschwoerer(engine, pi).length > 0;
    switch (n) {
      case KIRIN: return kirinNegiert(engine, pi) ? 58 : 24;
      case TENGU: return sm && da.size >= 3 ? 58 : 24;
      case ONI: return sm && da.size >= 4 && !liegt(engine, pi, ONI) ? 62 : 22;
      case TANUKI: return sm && !liegt(engine, pi, TANUKI) ? 48 : 22;
      case KAPPA: return sm ? 44 : 22;
      default: return 18;
    }
  }
  switch (n) {
    case GLASS: return verbraucht(engine, pi, 'glass-of-marbles') ? 42 : !ziehenOk(engine, pi, 2) ? 30 : k > 1 ? 1 : 0;
    case BOX: return 9;
    case SLASH: return [0, 72, 44, 20][Math.min(3, k)];
    case FIRE: return [0, 74, 42, 18][Math.min(3, k)];
    case WIND: return k > 1 ? 14 : windWert(engine, pi) >= WIND_AB ? 46 : 28;
    case ESCAPE: return 14;
    case STEROIDS: return idx(engine, pi, CHAMPION) < 0 ? 4 : k > 1 ? 20 : 46;
    case SM: {
      const bedarf = [0, 1, 2].filter(i => i !== idx(engine, pi, MAGENTA) && kannAnlegen(engine, pi, SM, i) && !stufe(engine, pi, i, SM)).length;
      return !beschwoerer(engine, pi).length ? (k > 1 ? 45 : 90) : bedarf >= k ? 48 : 7;
    }
    case INVENTING: return [0, 1, 2].some(i => kannAnlegen(engine, pi, INVENTING, i)) ? 64 - 14 * (k - 1) : 7;
    default: return 45;
  }
}
const billigste = (engine, pi, pd) => {
  const H = hand(engine, pi);
  const regel = pd?.title === 'Hand Limit';                                                                                        // kein Karteneffekt: Glass of Marbles zieht dort nichts
  return (pd?.eligibleIndices || H.map((_, i) => i)).map(i => ({ i, n: H[i] })).filter(y => y.n != null).map(y => ({ ...y, w: regel && y.n === GLASS ? 50 : behalten(engine, pi, y.n) })).sort((a, b) => a.w - b.w)[0] || null;
};

// ── Suchen ───────────────────────────────────────────────────────────────────

/** Fehlender Name nach Dringlichkeit: zuerst der, dessen Attack/Spell auf der Hand liegt. */
function fehlenderName(engine, pi, l, ohne = []) {
  const da = new Set([...namen(engine, pi), ...ohne]), H = hand(engine, pi);
  const w = (n) => (PARTNER[n] && H.includes(PARTNER[n]) ? (n === KIRIN || n === KAPPA ? 100 : 50) : 10) + (n === BAKU ? 6 : n === ONI || n === TANUKI ? 4 : 0) - (H.includes(n) ? 8 : 0);
  return l.filter(n => isRebelliokaiCreature(n, engine) && !da.has(n)).sort((a, b) => w(b) - w(a))[0] || null;
}
/** Finisher in der Ablage, den Kitsune zurückholen soll (die Hand hat noch keinen). */
function rueckholWahl(engine, pi, l) {
  const H = hand(engine, pi), A = ablage(engine, pi), da = namen(engine, pi).length;
  const w = (n) => (n === SLASH ? (H.includes(SLASH) ? 25 : 80) + (A.includes(KAPPA) ? 10 : -20) : n === FIRE ? (H.includes(FIRE) ? 24 : 78) + (A.includes(KIRIN) ? 10 : -20) + 2 * da
    : n === STEROIDS ? (idx(engine, pi, CHAMPION) >= 0 && !H.includes(n) ? 40 : 5) : n === GLASS ? 45 : n === INVENTING || n === SM ? Math.min(60, behalten(engine, pi, n, { H: [...H, n] })) : n === WIND ? 30 : 3);
  return l.map(n => ({ n, w: w(n) })).sort((a, b) => b.w - a.w)[0] || null;
}
/** Camouflaged Kappa: die gesuchte Karte geht sofort in die Ablage. Er selbst liegt dann schon dort. */
function kappaWahl(engine, pi, l) {
  const fehlt = fehlenderName(engine, pi, l, [KAPPA]), H = hand(engine, pi);
  if (fehlt && PARTNER[fehlt] && H.includes(PARTNER[fehlt]) && fehlt === KIRIN) return fehlt;
  const zurueck = rueckholWahl(engine, pi, [...new Set(ablage(engine, pi).filter(n => !isRebelliokaiCreature(n, engine)))]);
  if (l.includes(KITSUNE) && zurueck?.w >= 70 && (!namen(engine, pi).includes(KITSUNE) || !fehlt || !H.some(n => n === SLASH || n === FIRE))) return KITSUNE;
  if (fehlt) return fehlt;
  if (l.includes(GLASS) && !verbraucht(engine, pi, 'glass-of-marbles') && ziehenOk(engine, pi, 2)) return GLASS;
  return l.includes(KITSUNE) ? KITSUNE : null;
}
/** Inventing Lv3 / andere Suchen auf die Hand (die gesuchte Karte ist diesen Zug nur noch Futter). */
function sucheWahl(engine, pi, l) {
  const H = hand(engine, pi), A = ablage(engine, pi), n0 = namen(engine, pi).length, vorher = engine.gs.currentPhase === MAIN1;
  const w = (n) => {
    if (n === SM && !beschwoerer(engine, pi).length && !H.includes(SM)) return 92;
    if (n === SLASH) return H.includes(SLASH) ? (anzahl(H, SLASH) === 1 && anzahl(A, KAPPA) >= 2 ? 34 : 12) : 60 + (A.includes(KAPPA) ? 14 : 0) + 3 * Math.min(4, n0);
    if (n === FIRE) return H.includes(FIRE) ? (anzahl(H, FIRE) === 1 && anzahl(A, KIRIN) >= 2 ? 34 : 12) : 56 + (A.includes(KIRIN) ? 14 : 0) + 3 * Math.min(6, n0);
    if (n === TENGU && n0 >= ONI_AB && !H.includes(TENGU) && !liegt(engine, pi, ONI)) return 80 * oniFaktor(engine, pi);
    if (isRebelliokaiCreature(n, engine)) return n === fehlenderName(engine, pi, l) ? 50 + (vorher ? 12 : 0) + (PARTNER[n] && H.includes(PARTNER[n]) ? 20 : 0) : 14;
    if (n === GLASS) return H.includes(GLASS) ? 10 : 48;
    return n === INVENTING ? ([0, 1, 2].some(i => kannAnlegen(engine, pi, n, i)) ? 30 : 3) : 8;
  };
  return l.map(n => ({ n, w: w(n) })).sort((a, b) => b.w - a.w)[0]?.n || null;
}
/** Magenta aus dem Deck in die Ablage: nie eine Rebelliokai Creature (löscht sich), zuerst Mystery Box; danach, was Kitsune zurückholen kann, sonst Ballast. */
function millWahl(engine, pi, l) {
  const D = deck(engine, pi), A = ablage(engine, pi);
  const w = (n) => (isRebelliokaiCreature(n, engine) ? -100 : n === BOX ? (verbraucht(engine, pi, 'mystery-box') || !ziehenOk(engine, pi, 2) ? -20 : 100) : n === ESCAPE ? 30 : n === SM ? (beschwoerer(engine, pi).length >= 2 ? 40 : -5)
    : n === FIRE || n === SLASH ? (A.includes(n) ? 2 : anzahl(D, KITSUNE) && anzahl(D, n) >= 3 ? 34 : 4) : n === INVENTING ? ([0, 1, 2].some(i => kannAnlegen(engine, pi, n, i)) ? -6 : 38) : n === GLASS ? -10 : 6);
  return l.map(n => ({ n, w: w(n) })).sort((a, b) => b.w - a.w)[0]?.n || null;
}

// ── Vertrag ──────────────────────────────────────────────────────────────────

function veto(engine, pi, a) {
  const n = a?.cardName;
  if (!spieler(engine, pi) || !n) return false;
  switch (a.art) {
    case 'faehigkeitAnlegen': {
      const M = idx(engine, pi, MAGENTA);
      if (n === SM) return a.heroIdx === M ? [0, 1, 2].some(i => i !== M && kannAnlegen(engine, pi, SM, i)) : stufe(engine, pi, a.heroIdx, SM) > 0 && [0, 1, 2].some(i => i !== M && i !== a.heroIdx && kannAnlegen(engine, pi, SM, i) && !stufe(engine, pi, i, SM));
      return n === INVENTING && a.heroIdx !== M && M >= 0 && (kannAnlegen(engine, pi, INVENTING, M) || stufe(engine, pi, M, INVENTING) > 0);      // den Platz bei den anderen braucht Summoning Magic
    }
    case 'faehigkeit': return n === INVENTING && ((billigste(engine, pi)?.w ?? 99) >= 45 || deck(engine, pi).length < 8);
    case 'heldEffekt': {
      if (n !== MAGENTA) return false;
      const w = billigste(engine, pi)?.w ?? 99, kiste = deck(engine, pi).includes(BOX) && !verbraucht(engine, pi, 'mystery-box') && ziehenOk(engine, pi, 2);
      return kiste ? w >= 65 : w >= (deck(engine, pi).length < 16 ? 6 : 25);                                                       // ohne Mystery Box lohnt nur der Abwurf selbst
    }
    case 'kreaturEffekt': return n === TANUKI && !ziehenOk(engine, pi, Math.min(3, namen(engine, pi).length));
    case 'artefakt': return n === BOX || (n === STEROIDS && (idx(engine, pi, CHAMPION) < 0 || !andereAktion(engine, pi) || championWert(engine, pi) < 35));
    case 'karte':
      if (n === WIND) { const w = windWert(engine, pi); return w < WIND_AB || (windStoert(engine, pi) && w < 110); }
      return n === TENGU && tenguWert(engine, pi) <= 0;
    default: return false;
  }
}

function vorrang(engine, pi, a) {
  const n = a?.cardName;
  switch (a?.art) {
    case 'karte': {
      if (n === WIND) return a.zusatz ? 20 : 0;
      if (a.zusatz) return 0;
      const w = aktionsWert(engine, pi, n);
      return w >= 30 ? w - (n === TENGU && steroideAktiv(engine, pi) ? 70 : 0) : 0;
    }
    case 'heldAktion': return n !== CHAMPION ? 0 : steroideAktiv(engine, pi) && andereAktion(engine, pi) ? 1 : Math.max(championWert(engine, pi), 0);
    case 'heldEffekt': return n === MAGENTA ? 5 : 0;
    case 'kreaturEffekt': return n === ONI ? 9 : n === KAPPA ? 6 : n === TANUKI ? 4 : 0;
    case 'faehigkeit': return n === INVENTING ? 3 : 0;
    case 'artefakt': return n === STEROIDS ? 5 : 0;
    default: return 0;
  }
}

function antwort(engine, pi, pd) {
  const t = pd?.type, titel = pd?.title || '', karten = pd?.cards || [], L = [...new Set(karten.map(c => c.name))];
  const gib = (n) => { const c = n && karten.find(x => x.name === n); return c ? { cardName: c.name, ...(c.source ? { source: c.source } : {}) } : undefined; };
  if (t === 'cardGallery') {
    if (titel === MAGENTA) return gib(millWahl(engine, pi, L));
    if (titel === KAPPA) return gib(kappaWahl(engine, pi, L));
    if (titel === KITSUNE) return gib(rueckholWahl(engine, pi, L)?.n);
    if (titel === KIRIN) {                                                                                                         // Kosten der Reaktion: neuer Name zuerst; Kitsune holt dabei einen Finisher zurück
      const z = rueckholWahl(engine, pi, [...new Set(ablage(engine, pi).filter(n => !isRebelliokaiCreature(n, engine)))]);
      return gib(L.includes(KITSUNE) && z?.w >= 70 ? KITSUNE : L.map(n => ({ n, w: behalten(engine, pi, n) })).sort((a, b) => a.w - b.w)[0]?.n);
    }
    if (titel.startsWith(INVENTING)) return gib(sucheWahl(engine, pi, L));
  }
  if (t === 'confirm' && titel === BAKU) return !bakuStoert(engine, pi) && (ziehenOk(engine, pi, 1) || deck(engine, pi).length >= 20) ? undefined : { cancelled: true };
  if (t === 'cardGalleryMulti' && titel === TENGU) return { selectedCards: tenguWahl(engine, pi, L, pd.selectCount || 3).map(x => x.n) };
  if (t === 'optionPicker' && titel === WIND) return { optionId: 'bottom' };                                                      // oben zöge der Gegner die Karte gleich wieder
  if (t === 'handPick' && titel === CHAMPION) {
    const l = championWahl(engine, pi), H = hand(engine, pi);
    if (!l.length) { const b = billigste(engine, pi); if (!b || b.w >= 60 || deck(engine, pi).length < 4) return { cancelled: true }; l.push(b); }
    return { selectedCards: l.map(x => ({ cardName: H[x.i], handIndex: x.i })) };
  }
  if (t === 'handPick' && (titel.startsWith('Leadership') || titel === ESCAPE)) {                                                  // zurückmischen: Ballast, der in der Ablage nichts bringt
    const H = hand(engine, pi), last = (n) => (n === BOX ? 0 : isRebelliokaiCreature(n, engine) || n === GLASS ? 50 : behalten(engine, pi, n));
    const l = (pd.eligibleIndices || H.map((_, i) => i)).map(i => ({ i, w: last(H[i]) })).filter(x => x.w < 40).sort((a, b) => a.w - b.w).slice(0, pd.maxSelect || 1);
    return l.length ? { selectedCards: l.map(x => ({ cardName: H[x.i], handIndex: x.i })) } : titel === ESCAPE ? undefined : { cancelled: true };
  }
  if (t === 'forceDiscard' || (t === 'forceDiscardCancellable' && titel.startsWith(INVENTING))) {                                    // „wirf ab oder nimm den Effekt hin" fremder Karten entscheidet das Gehirn
    const b = billigste(engine, pi, pd);
    if (!b) return undefined;
    return t === 'forceDiscardCancellable' && b.w >= 45 ? { cancelled: true } : { cardName: b.n, handIndex: b.i };
  }
  return undefined;
}

function ziel(engine, pi, { validTargets, config } = {}) {
  if (config?.title !== WIND) return undefined;
  const b = Buch.bestesZiel(engine, pi, validTargets);
  return b ? [b.t.id] : undefined;
}

module.exports = {
  name: 'rebelliokai',
  gilt, veto, vorrang, antwort, ziel,
  beansprucht: (engine, pi, pd) => antwort(engine, pi, pd) !== undefined,
  // Bausteine (Tests)
  druck, oniFaktor, schlaege, slashWert, feuerWert, tenguWahl, tenguWert, championWahl, championWert, andereAktion, windWert, windStoert, bakuStoert, ziehenOk, behalten, fehlenderName, rueckholWahl, kappaWahl, sucheWahl, millWahl,
};
