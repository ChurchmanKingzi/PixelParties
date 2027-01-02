'use strict';
// ═══════════════════════════════════════════════════════════════════
//  SKILL TEST — ANTWORTEN DER BOTS AUF AUSWAHL-ABFRAGEN VON ZAUBERN
//
//  Die Engine lehnt für CPU-Sitze jede abbrechbare Abfrage ab (Folgefragen zu selbst eingesetzten Karten: `folgeAntwort` unten). Ein Zauber, dessen Wirkung eine Auswahl verlangt (Karten aus der Ablage
//  zurückholen, einen Kartennamen ansagen, ein Artifact suchen), fällt dadurch nach dem Ausspielen in sich zusammen („Spell cancelled“).
//  In einer Messung über 180 Partien scheiterten so Spontaneous Reappearance (161 Versuche, kein Erfolg), Spreading Rumor (126), Gate to the
//  Armory (118), Accusation (67) und Raise the Minions! (72). Hier stehen die Antworten für genau diese Abfragen (ausdrückliche Liste: eine
//  unbekannte Abfrage zu „beantworten“ könnte Karten kosten).
//
//  Die Standard-CPU der Engine (_cpu.js) hat dafür eigene Logik, ist aber auf zwei Spieler gebaut — hier das Nötige für N Spieler.
// ═══════════════════════════════════════════════════════════════════
const { getCardDB } = require('../cards/effects/_card-db');

const TITLES = new Set(['Spontaneous Reappearance', 'Raise the Minions!', 'Gate to the Armory', 'Spreading Rumor', 'Accusation']);
const TYPES = new Set(['cardNamePicker', 'cardGallery', 'cardGalleryMulti']);
const REAPPEAR_MAX = 3;                 // Spontaneous Reappearance legt je 2 Karten einen Pollution Token ab — mehr als 3 holt der Bot nicht zurück

/** Beantwortet der Bot diese Abfrage selbst? */
function handles(pd) { return !!pd && pd.cancellable === true && TITLES.has(pd.title) && TYPES.has(pd.type); }

const cardValue = (name) => {
  const c = getCardDB()[name];
  if (!c) return 0;
  return (c.hp || 0) + 2 * (c.atk || 0) + 40 * (c.level || 0);
};

/** Karte aus der Auswahl mit dem höchsten Wert (gelernter Kartenwert, sonst Kartendaten). */
function bestOf(names, prof) {
  const L = require('./learn/profile');
  return names.slice().sort((a, b) => ((prof ? L.meanOf(prof.cardValue[b]) : 0) - (prof ? L.meanOf(prof.cardValue[a]) : 0)) || (cardValue(b) - cardValue(a)))[0];
}

/** Namen der Handkarten der lebenden Gegner (der Bot darf — wie die Standard-CPU der Engine — schauen), häufigster zuerst. */
function opponentHandNames(engine, seat, allowed) {
  const gs = engine.gs, st = gs.skillTest, count = {};
  gs.players.forEach((p, i) => {
    if (i === seat || (st && st.eliminated && st.eliminated.includes(i))) return;
    for (const n of (p.hand || [])) if (allowed.has(n)) count[n] = (count[n] || 0) + 1;
  });
  return Object.entries(count).sort((a, b) => b[1] - a[1]).map(e => e[0]);
}

function nameAnsagen(engine, seat, pd) {
  const allowed = new Set(pd.cardNames || []);
  if (!allowed.size) return null;
  const seen = opponentHandNames(engine, seat, allowed);
  if (seen.length) return { cardName: seen[0] };
  const all = [...allowed];
  return { cardName: all[Math.floor(Math.random() * all.length)] };
}

/** Antwort oder `undefined` (nicht zuständig → Standardverhalten). */
function answer(engine, seat, pd) {
  if (!handles(pd)) return undefined;
  const st = engine.gs.skillTest;
  const prof = (() => { try { return st && st.noProfile && st.noProfile.includes(seat) ? null : require('./learn/profile').get(); } catch { return null; } })();

  if (pd.type === 'cardNamePicker') return nameAnsagen(engine, seat, pd);

  const cards = pd.cards || [];
  if (!cards.length) return null;

  if (pd.type === 'cardGallery') {
    const best = bestOf(cards.map(c => c.name), prof);
    const entry = cards.find(c => c.name === best) || cards[0];
    return { cardName: entry.name, source: entry.source };
  }

  // cardGalleryMulti
  const cap = Math.max(0, pd.selectCount != null ? pd.selectCount : cards.length);
  if (pd.title === 'Raise the Minions!') {
    // Stärkste Skeletons zuerst; Kopien (`count`) einzeln, höchstens `cap`
    const picks = [];
    for (const c of cards.slice().sort((a, b) => cardValue(b.name) - cardValue(a.name))) {
      for (let k = 0; k < (c.count || 1) && picks.length < cap; k++) picks.push(c.name);
    }
    return picks.length ? { selectedCards: picks } : null;
  }
  // Spontaneous Reappearance: die wertvollsten Karten der Ablage (bis REAPPEAR_MAX); nie mehr als erlaubt
  const order = cards.map(c => c.name);
  const uniq = [];
  const left = order.slice();
  while (uniq.length < Math.min(cap, REAPPEAR_MAX) && left.length) {
    const b = bestOf(left, prof);
    left.splice(left.indexOf(b), 1);
    uniq.push(b);
  }
  return uniq.length ? { selectedCards: uniq } : null;
}

// ── Folgefragen zu einer Karte oder einem Effekt, den der Bot selbst eingesetzt hat ─────────────────────────────
// Eine abbrechbare Folgefrage („Pick which Hero casts …“, „Choose a Creature from your discard pile …“) abzulehnen hieße, die eigene Zusage
// zurückzunehmen: nichts passiert, die Karte bleibt tot. Der Bot wählt darum wie bei einer Pflichtfrage. Ob der Einsatz sich lohnt, prüft er vorher
// (`mcts.probe`, Lookahead). Die Antwortformen sind die der Engine (`_getCpuGenericResponse` mit `cancellable: false`); hier nur, WELCHE Karte.
const FOLGE_TYPEN = new Set(['statusSelect', 'cardGallery', 'cardGalleryMulti', 'cardNamePicker', 'optionPicker', 'zonePick', 'handPick', 'pickHandCard', 'blindHandPick', 'forceDiscard', 'forceDiscardCancellable']);
const WEG = /\b(discard|delete|shuffle|send|give|pay|cost|sacrifice)\b/i;      // die gewählte Handkarte geht verloren → die wertloseste
const profilVon = (engine, seat) => { try { const st = engine.gs.skillTest; return st && st.noProfile && st.noProfile.includes(seat) ? null : require('./learn/profile').get(); } catch { return null; } };

/** `ask(frage)` ist die Standardantwort der Engine. Gibt `undefined` zurück, wenn die Frage nicht hierher gehört. */
function folgeAntwort(engine, seat, pd, ask) {
  if (!pd || pd.cancellable !== true || !FOLGE_TYPEN.has(pd.type) || pd.alternatingChain) return undefined;
  if (pd.type === 'statusSelect') return { selectedStatuses: (pd.statuses || []).map(s => (s && s.key !== undefined ? s.key : s)) };   // Tea, Beer: alle auf einmal
  const pflicht = (q) => ask({ ...q, cancellable: false });
  const prof = profilVon(engine, seat), hand = engine.gs.players[seat].hand || [];
  if (pd.type === 'cardNamePicker') return nameAnsagen(engine, seat, pd);
  if (pd.type === 'cardGallery') {
    const cards = (pd.cards || []).filter(c => c && !c.disabled && !c.ineligible);
    if (!cards.length) return null;
    const best = bestOf(cards.map(c => c.name), prof);
    return pflicht({ ...pd, cards: [cards.find(c => c.name === best)] });
  }
  if (pd.type === 'cardGalleryMulti') {
    const frei = !pd.validCounts && pd.maxBudget == null && pd.exactBudget == null && !pd.typeLimits && !pd.kombis;
    if (!frei || (pd.cards || []).some(c => c && c.source === 'hand')) return pflicht(pd);
    const r = pflicht({ ...pd, minSelect: Math.min(pd.selectCount || 1, pd.cards.length) });   // „up to N“ vom Stapel: so viele wie möglich
    return r;
  }
  const plaetze = pd.eligibleIndices || hand.map((_, i) => i);
  if (pd.type === 'handPick' || pd.type === 'pickHandCard' || pd.type === 'forceDiscard' || pd.type === 'forceDiscardCancellable') {
    if (!plaetze.length || pd.nameLockOnFirstSelect) return plaetze.length ? pflicht(pd) : null;
    const weg = pd.type.startsWith('forceDiscard') || (pd.pickIntent !== 'use' && WEG.test([pd.description, pd.confirmLabel].join(' ')));
    const rest = plaetze.slice(), folge = [];
    while (rest.length) { const n = bestOf(rest.map(i => hand[i]), prof); folge.push(...rest.splice(rest.findIndex(i => hand[i] === n), 1)); }   // beste zuerst
    if (weg) folge.reverse();
    return pflicht({ ...pd, eligibleIndices: folge, ...(pd.type === 'handPick' ? { maxSelect: Math.max(1, weg ? pd.minSelect || 1 : pd.maxSelect || 1) } : {}) });
  }
  return pflicht(pd);
}

module.exports = { handles, answer, folgeAntwort, TITLES };
