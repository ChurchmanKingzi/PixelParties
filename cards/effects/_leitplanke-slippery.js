// ═══════════════════════════════════════════
//  CPU-LEITPLANKE: Slippery Creatures (Structure Deck „Slip 'n Slide": Cooldin, Hel, Ingo; gilt für jedes Deck mit ≥ 4 verschiedenen Slippery Creatures)
//
//  Spielplan (mit dem Spielgestalter abgestimmt, 27.12.2026):
//   · Welche Creature wann wohin rutscht, entscheidet der Planer (`_slippery-plan.js`): größter WERT der Auslöser, keine feste Reihenfolge.
//   · Erst beschwören, dann Slippery Ice und Skates — auch frisch gelegte Creatures rutschen damit. Ist kein Platz zum Beschwören, geht das Rutschen vor.
//   · Auch bei Hel darf beschworen werden (die Mitte ist der Engpass, aber kein Tabu): der Planer rechnet jeden Platz durch.
//   · Skates: höchstens eine Kopie je Hero, bei Hel nie zwei. Eine Kopie bleibt als Ersatz für Hel (ohne ihr Artifact stirbt sie am Zugende).
//   · Summoning Magic nur bis Stufe 2; möglichst viele Heroes sollen Creatures legen können.
//   · Slippery Ice kommt über Cooldin (beendet den Zug, also zuletzt), nicht über die Aktion.
//   · Alchemic Journal zahlt immer die 5 Gold extra und holt den Trank, der am dringendsten fehlt.
//   · Coffee ist die Absicherung gegen Status-Decks, sonst Abwurf-Futter.
// ═══════════════════════════════════════════

'use strict';

const P = require('./_slippery-plan');
const { isSlipperyCard } = require('./_slippery-shared');
const { hasCardType } = require('./_hooks');

const { SPIKE, WHOOL, SNOWMAN, NARW, SNOBBIT, POLAR, PENGU, ICE, SKATES } = P;
const COOLDIN = 'Cooldin, King of Coolness', HEL = 'Hel, the Bound Specter';
const SM = 'Summoning Magic', LEAD = 'Leadership', JOURNAL = 'Alchemic Journal', CHEESE = 'Cute Cheese', GLOVE = 'Magnetic Glove', MAGPOTION = 'Magnetic Potion', QUICKNESS = 'Elixir of Quickness', RESUS = 'Resuscitation Potion';
const ACID = 'Acid Vial', BOTTLE = 'Monster in a Bottle', BOMB = 'Fire Bomb', LAMP = 'Magic Lamp', COFFEE = 'Coffee', ANKH = 'Golden Ankh', WHEELS = 'Wheels', IDOL = 'Deepsea Idol', GATE = 'Defending the Gate', AMETHYST = 'Magic Amethyst', BALANCE = 'Divine Gift of Balance';
const MAIN1 = 2, MAIN2 = 4;
const DECK_RESERVE = 10;
const TAUSCH = 46;   // Behalte-Wert, unter dem Leadership und Snobbit eine Handkarte eintauschen
// Was eine Creature über die nächsten Züge wert ist (dazu kommt, was der Planer für diesen Zug errechnet).
const DAUER = { [WHOOL]: 62, [SPIKE]: 48, [POLAR]: 40, [PENGU]: 32, [SNOWMAN]: 34, [NARW]: 30, [SNOBBIT]: 24 };

const spieler = (engine, pi) => engine.gs.players[pi];
const hand = (engine, pi) => spieler(engine, pi).hand || [];
const deck = (engine, pi) => spieler(engine, pi).mainDeck || [];
const anzahl = (l, n) => (l || []).reduce((k, c) => k + (c === n ? 1 : 0), 0);
const lebt = (h) => !!h?.name && h.hp > 0;
const handelt = (h) => lebt(h) && !h.statuses?.frozen && !h.statuses?.stunned && !h.statuses?.negated;
const idx = (engine, pi, name) => (spieler(engine, pi).heroes || []).findIndex(h => h?.name === name);
const held = (engine, pi, name) => spieler(engine, pi).heroes?.[idx(engine, pi, name)];
const zonen = (engine, pi, hi) => (spieler(engine, pi).supportZones?.[hi] || [[], [], []]).slice(0, 3);
const freie = (engine, pi, hi) => zonen(engine, pi, hi).filter(z => !(z || []).length).length;
const freieGesamt = (engine, pi) => [0, 1, 2].reduce((k, i) => k + freie(engine, pi, i), 0);
const hatSkates = (engine, pi, hi) => zonen(engine, pi, hi).some(z => z?.[0] === SKATES);
const stufe = (engine, pi, hi, name) => (spieler(engine, pi).abilityZones?.[hi] || []).find(z => z?.[0] === name)?.length || 0;
const istCreature = (engine, n) => { const cd = engine._getCardDB()[n]; return !!cd && hasCardType(cd, 'Creature') && (cd.subtype || '').toLowerCase() !== 'surprise'; };
const eigene = (engine, pi, n) => engine.cardInstances.filter(c => c.zone === 'support' && !c.faceDown && (!n || c.name === n) && (c.controller ?? c.owner) === pi);
const iceLiegt = (engine) => engine.cardInstances.some(c => c.zone === 'area' && c.name === ICE);
const aktionFrei = (engine, pi) => { try { return engine.gs.currentPhase < MAIN2 && !engine.mainActionSpent(pi); } catch { return engine.gs.currentPhase < MAIN2; } };
const gegnerHeroes = (engine, pi) => spieler(engine, engine.opponentOf(pi)).heroes || [];
const eigeneStatus = (engine, pi) => (spieler(engine, pi).heroes || []).some((h, i) => lebt(h) && (engine.cleansableHeroEntries?.(pi, i) || []).length > 0);

function gilt(engine, pi) {
  const ps = engine.gs?.players?.[pi];
  if (!ps) return false;
  return new Set([...(ps.mainDeck || []), ...(ps.hand || [])].filter(n => isSlipperyCard(n, engine))).size >= 4;
}

/** Heroes, die Creature `n` jetzt beschwören könnten. */
function wirte(engine, pi, n) {
  const cd = engine._getCardDB()[n], ps = spieler(engine, pi);
  return (ps.heroes || []).map((_, i) => i).filter(i => {
    if (!handelt(ps.heroes[i]) || !freie(engine, pi, i)) return false;
    try { return !!engine.heroMeetsLevelReq(pi, i, cd); } catch { return false; }
  });
}
/** Wartet das Rutschen noch? Solange die Aktion eine Creature bringen kann, die dann mitrutscht. */
const legtNoch = (engine, pi) => engine.gs.currentPhase < MAIN2 && aktionFrei(engine, pi) && freieGesamt(engine, pi) > 1 && hand(engine, pi).some(n => istCreature(engine, n) && wirte(engine, pi, n).length > 0);

/** Merkt Rechnungen je Brettstand: Veto und Vorrang werden für jeden Kandidaten gefragt. */
function gemerkt(engine, pi, art, rechne) {
  const gs = engine.gs, brett = engine.cardInstances.filter(c => c.zone === 'support' || c.zone === 'area').map(c => `${c.id}:${c.heroIdx}${c.zoneSlot}${c._slipperySkatesMovedTurn === gs.turn ? 'k' : ''}`).join(',');
  const key = `${gs.turn}|${gs.currentPhase}|${pi}|${hand(engine, pi).length}|${Object.keys(gs.hoptUsed || {}).length}|${gs.players.map(p => (p.heroes || []).map(h => h?.hp || 0).join('.')).join('/')}|${brett}`;
  if (engine._slipMerk?.key !== key) engine._slipMerk = { key, w: new Map() };
  const m = engine._slipMerk.w;
  if (!m.has(art)) m.set(art, rechne());
  return m.get(art);
}
/** Der nächste Schritt außerhalb des Zugbeginns: { q: 'ice' | 'skates', id, von, nach } oder null. */
const schritt = (engine, pi) => gemerkt(engine, pi, 'schritt', () => P.naechster(engine, pi).erst);
/** Wert, Creature `n` bei Hero `hi` zu beschwören: Dauerwert und was der Rest des Zuges dadurch mehr bringt. */
function legeWert(engine, pi, n, hi) {
  return gemerkt(engine, pi, `lege|${n}|${hi}`, () => {
    const breite = engine._inMctsSim ? 4 : 24, ohne = gemerkt(engine, pi, 'ohne', () => P.naechster(engine, pi, { breite }).wert);
    let w = DAUER[n] ?? 20;
    if (n === SNOWMAN && eigene(engine, pi, SNOWMAN).length) w = 14;
    if (n === PENGU && eigene(engine, pi).filter(c => istCreature(engine, c.name)).length < 2) w = 20;
    return w + Math.min(400, P.naechster(engine, pi, { breite, dazu: { name: n, heroIdx: hi } }).wert - ohne);
  });
}

// ── Suche und Hand ───────────────────────────────────────────────────────────

const jederHatCreature = (engine, pi) => (spieler(engine, pi).heroes || []).every((h, i) => !lebt(h) || engine.cardInstances.some(c => c.zone === 'support' && !c.faceDown && engine.physicalSide(c) === pi && c.heroIdx === i && istCreature(engine, c.name)));

function bedarf(engine, pi, n) {
  const H = hand(engine, pi), brett = eigene(engine, pi).filter(c => istCreature(engine, c.name)).length, creatures = H.filter(c => istCreature(engine, c)).length;
  const doppelt = H.includes(n) ? 30 : 0;
  if (n === WHOOL) return H.includes(n) ? 10 : jederHatCreature(engine, pi) ? 125 : brett >= 2 ? 82 : 30;
  if (n === SPIKE) return 104 - doppelt;
  if (n === POLAR) return (wirte(engine, pi, n).length ? 84 : 40) - doppelt;
  if (n === PENGU) return (brett >= 2 ? 78 : 50) - doppelt;
  if (n === SNOWMAN) return (eigene(engine, pi, n).length ? 30 : 80) - doppelt;
  if (n === NARW) { const top = Math.max(0, ...engine.cardInstances.filter(c => c.zone === 'support' && !c.faceDown && engine.physicalSide(c) === engine.opponentOf(pi) && istCreature(engine, c.name)).map(c => { try { return engine.kreaturWert(c); } catch { return 40; } })); return (top >= 60 ? 98 : top > 0 ? 66 : 28) - doppelt; }
  if (n === SNOBBIT) return 44 - doppelt;
  if (H.includes(n)) return 8;
  if (n === ICE) return iceLiegt(engine) || lebt(held(engine, pi, COOLDIN)) ? 4 : 108;
  if (n === SKATES) return [0, 1, 2].some(i => lebt(spieler(engine, pi).heroes[i]) && !hatSkates(engine, pi, i)) ? 58 : 12;
  if (n === SM) return creatures && !zweiterBeschwoerer(engine, pi) ? 88 : 40;
  if (n === ANKH) return 12;
  return n === WHEELS ? 72 : n === JOURNAL ? 62 : n === LEAD ? 34 : n === GATE ? 38 : 14;
}
const zweiterBeschwoerer = (engine, pi) => (spieler(engine, pi).heroes || []).filter((h, i) => lebt(h) && stufe(engine, pi, i, SM) >= 1).length >= 2;

/** Behalte-Wert einer Handkarte; niedrig = zuerst abwerfen oder zurückmischen. */
function behalten(engine, pi, n) {
  const H = hand(engine, pi), ps = spieler(engine, pi), da = anzahl(H, n), tot = (ps.heroes || []).some(h => h?.name && !(h.hp > 0));
  switch (n) {
    case WHOOL: return 78 - 30 * (da - 1);
    case SPIKE: return 88 - 8 * (da - 1);
    case POLAR: return (stufe(engine, pi, idx(engine, pi, 'Ingo, Investor of Evil'), SM) >= 2 || wirte(engine, pi, n).length ? 68 : 50) - 22 * (da - 1);
    case PENGU: return 62 - 18 * (da - 1);
    case SNOWMAN: return 60 - 26 * (da - 1);
    case NARW: return 58 - 20 * (da - 1);
    case SNOBBIT: return 50 - 18 * (da - 1);
    case SKATES: {
      const ersatz = lebt(held(engine, pi, HEL)) && !(ps.discardPile || []).includes(SKATES), platz = [0, 1, 2].some(i => lebt(ps.heroes[i]) && !hatSkates(engine, pi, i));
      return (ersatz ? 56 : platz ? 48 : 12) - 26 * (da - 1);
    }
    case ICE: return iceLiegt(engine) ? 14 - 8 * (da - 1) : (deck(engine, pi).includes(ICE) && lebt(held(engine, pi, COOLDIN)) ? 30 : 92);
    case SM: return (ps.heroes || []).some((h, i) => lebt(h) && stufe(engine, pi, i, SM) < 2) ? 64 - 20 * (da - 1) : 8;
    case LEAD: return 40 - 14 * (da - 1);
    case QUICKNESS: return 95;
    case MAGPOTION: return 80;
    case BOTTLE: return 72;
    case ACID: return 66;
    case RESUS: return tot ? 94 : 47;
    case LAMP: return 60;
    case BOMB: return 48;
    case WHEELS: return 86 - 45 * (da - 1);
    case JOURNAL: return (ps.potionDeck || []).length ? 74 - 26 * (da - 1) : 2;
    case GLOVE: case CHEESE: return 70 - 24 * (da - 1);
    case BALANCE: return 82;
    case GATE: return 52 - 18 * (da - 1);
    case COFFEE: return eigeneStatus(engine, pi) ? 84 : 13 - 6 * (da - 1);                                   // gegen Status-Decks die Absicherung, sonst Futter
    case ANKH: return tot ? 40 - 14 * (da - 1) : 18 - 6 * (da - 1);
    case IDOL: return eigene(engine, pi).filter(c => istCreature(engine, c.name)).length >= 2 ? 42 - 20 * (da - 1) : 22;
    case AMETHYST: return 47;
    default: return 34 - 8 * (da - 1);
  }
}
const nachWert = (engine, pi, ix) => (ix || hand(engine, pi).map((_, i) => i)).map(i => ({ i, n: hand(engine, pi)[i] })).filter(x => x.n != null).map(x => ({ ...x, w: behalten(engine, pi, x.n) })).sort((a, b) => a.w - b.w);

/** Welcher Trank fehlt am dringendsten? (Der per Journal gesuchte ist diesen Zug noch gesperrt.) */
function trankBedarf(engine, pi, n) {
  const H = hand(engine, pi), ps = spieler(engine, pi);
  if (H.includes(n)) return 5;
  if (n === RESUS) return (ps.heroes || []).some(h => h?.name && !(h.hp > 0)) ? 96 : 12;
  if (n === ACID) return gegnerHeroes(engine, pi).some(h => lebt(h) && h.hp <= 150) ? 100 : 46;
  if (n === QUICKNESS) return deck(engine, pi).length < DECK_RESERVE ? 4 : H.length <= 5 ? 90 : 55;
  if (n === BOTTLE) return freieGesamt(engine, pi) > 1 && [...H, ...(ps.discardPile || [])].some(c => istCreature(engine, c)) ? 74 : 20;
  return n === MAGPOTION ? 70 : n === BOMB ? 40 : n === LAMP ? 44 : 30;
}

// ── Vertrag ──────────────────────────────────────────────────────────────────

/** Ist ein anderer lebender Hero dran, seine ERSTE Stufe Summoning Magic zu bekommen? Mit Polar auf der Hand geht Ingos zweite Stufe vor. */
function smWoanders(engine, pi, hi) {
  const ps = spieler(engine, pi);
  if (stufe(engine, pi, hi, SM) >= 2) return true;
  if (stufe(engine, pi, hi, SM) < 1) return false;
  if (hand(engine, pi).includes(POLAR) && !(ps.heroes || []).some((h, i) => lebt(h) && stufe(engine, pi, i, SM) >= 2)) return false;
  return (ps.heroes || []).some((h, i) => i !== hi && lebt(h) && stufe(engine, pi, i, SM) < 1 && !ps.abilityGivenThisTurn?.[i] && (() => { try { return !!engine.canAttachAbilityToHero(pi, SM, i); } catch { return false; } })());
}

function veto(engine, pi, a) {
  const n = a?.cardName, ps = spieler(engine, pi);
  if (!ps || !n) return false;
  switch (a.art) {
    case 'karte':
      if (n === ICE) return iceLiegt(engine) || (handelt(held(engine, pi, COOLDIN)) && [...hand(engine, pi), ...deck(engine, pi)].includes(ICE));
      if (istCreature(engine, n)) return freieGesamt(engine, pi) <= 1;                                        // eine Lücke bleibt immer: ohne sie rutscht nichts mehr
      return false;
    case 'faehigkeitAnlegen': return n === SM && smWoanders(engine, pi, a.heroIdx);
    case 'ausruesten': return n === SKATES && (hatSkates(engine, pi, a.heroIdx) || !lebt(ps.heroes[a.heroIdx]));
    case 'artefakt':
      if (n === SKATES) return freieGesamt(engine, pi) <= 3 || ![0, 1, 2].some(i => lebt(ps.heroes[i]) && !hatSkates(engine, pi, i) && freie(engine, pi, i) > 0);
      if (n === WHEELS) return deck(engine, pi).length < DECK_RESERVE;
      if (n === COFFEE) return !eigeneStatus(engine, pi);
      return false;
    case 'faehigkeit': return n === LEAD && !nachWert(engine, pi).some(x => x.w < TAUSCH);
    case 'heldEffekt': return n === COOLDIN && iceLiegt(engine);                                             // eine zweite nützt nichts und beendete nur den Zug
    case 'areaEffekt': return n === ICE && (legtNoch(engine, pi) || schritt(engine, pi)?.q !== 'ice');
    case 'ausruestungsEffekt': {
      if (n !== SKATES) return false;
      if (legtNoch(engine, pi)) return true;
      const s = schritt(engine, pi);
      return !(s?.q === 'skates' && s.von === a.heroIdx);
    }
    default: return false;
  }
}

function vorrang(engine, pi, a) {
  const n = a?.cardName;
  switch (a?.art) {
    case 'karte':
      if (n === BALANCE) return hand(engine, pi).length <= 4 ? 3 : 0;
      return istCreature(engine, n) && a.heroIdx != null ? Math.max(1, 20 + legeWert(engine, pi, n, a.heroIdx) / 10) : 0;
    case 'artefakt': return n === JOURNAL ? 9 : n === CHEESE ? 8 : n === WHEELS ? 7 : n === GLOVE ? 6 : n === SKATES ? 4 : n === COFFEE ? 5 : 0;
    case 'ausruestungsEffekt': return n === SKATES ? 5 : 0;
    case 'areaEffekt': return n === ICE ? 5 : 0;
    case 'faehigkeit': return n === LEAD ? 1 : 0;
    default: return 0;
  }
}

/** Haken der Rutsch-Schleife (`_slippery-shared.js`): welche Creature rutscht als Nächstes in welche Spalte? */
function rutschen(engine, pi, { phase, offen }) {
  const e = P.naechster(engine, pi, { phase, offen, ...(engine._inMctsSim ? {} : { breite: 120 }) }).erst;
  return e?.id != null ? { instId: e.id, heroIdx: e.nach } : undefined;
}

function antwort(engine, pi, pd) {
  const t = pd?.type, titel = pd?.title || '';
  if (t === 'skatesMove') {
    const s = schritt(engine, pi), inst = s?.q === 'skates' && s.von === pd.heroIdx && engine.cardInstances.find(c => c.id === s.id);
    const ort = inst && (pd.creatures || []).some(c => c.zoneSlot === inst.zoneSlot) && (pd.destZones || []).find(z => z.heroIdx === s.nach && !z.shared);
    return ort ? { creatureSlot: inst.zoneSlot, destHeroIdx: ort.heroIdx, destSlot: ort.slotIdx } : undefined;
  }
  if (t === 'optionPicker' && titel === JOURNAL) return { optionId: new Set(spieler(engine, pi).potionDeck || []).size > 1 && (pd.options || []).some(o => o.id === 'choose') ? 'choose' : 'draw' };
  if (t === 'cardGallery' && titel.startsWith(`${JOURNAL} —`)) {
    const c = [...(pd.cards || [])].sort((x, y) => trankBedarf(engine, pi, y.name) - trankBedarf(engine, pi, x.name))[0];
    return c ? { cardName: c.name, ...(c.source ? { source: c.source } : {}) } : undefined;
  }
  if (t === 'cardGallery' && [CHEESE, GLOVE, MAGPOTION, NARW].includes(titel)) {
    const c = [...(pd.cards || [])].sort((x, y) => bedarf(engine, pi, y.name) - bedarf(engine, pi, x.name))[0];
    return c ? { cardName: c.name, ...(c.source ? { source: c.source } : {}) } : undefined;
  }
  if (t === 'handPick' && /^Leadership/.test(titel)) {
    const l = nachWert(engine, pi, pd.eligibleIndices).filter(x => x.w < TAUSCH).slice(0, pd.maxSelect || 1);
    return l.length ? { selectedCards: l.map(x => ({ cardName: x.n, handIndex: x.i })) } : { cancelled: true };
  }
  if (t === 'forceDiscardCancellable' && titel === SNOBBIT) {
    const l = nachWert(engine, pi, pd.eligibleIndices), bonus = new Set(pd.kartenTausch?.bonusNamen || []);
    if (deck(engine, pi).length < DECK_RESERVE) return { cancelled: true };
    const x = l.find(y => bonus.has(y.n) && y.w < 64) || (l[0]?.w < TAUSCH ? l[0] : null);                    // die erste Slippery-Karte bringt eine Zusatzkarte
    return x ? { cardName: x.n, handIndex: x.i } : { cancelled: true };
  }
  if (t === 'forceDiscard') {
    const x = nachWert(engine, pi, pd.eligibleIndices)[0];
    return x ? { cardName: x.n, handIndex: x.i } : undefined;
  }
  return undefined;
}

function ziel(engine, pi, { validTargets, config } = {}) {
  const l = validTargets || [], titel = config?.title || '';
  if (![PENGU, NARW, WHOOL].includes(titel) || !l.length) return undefined;
  const inst = (t) => t.cardInstance || engine.cardInstances.find(c => c.zone === 'support' && c.heroIdx === t.heroIdx && c.zoneSlot === t.slotIdx && engine.physicalSide(c) === t.owner);
  const s = P.abbild(engine, pi);
  if (titel === PENGU) {
    const w = P.penguWahl(s, null, new Set(l.map(t => inst(t)?.id))), t = w && l.find(x => inst(x)?.id === w.id);
    return t ? [t.id] : [];
  }
  if (titel === NARW) {
    const w = P.narwWahl(s, { id: null }), t = w.ziel && l.find(x => inst(x)?.id === w.ziel.id);
    return t ? [t.id] : [];
  }
  const spalte = l[0].heroIdx, w = P.whoolWahl(s, spalte);
  const t = w.oc ? l.find(x => x.type !== 'hero' && inst(x)?.id === w.oc.id) : l.find(x => x.type === 'hero');
  return t ? [t.id] : undefined;
}

module.exports = {
  name: 'slippery',
  gilt, veto, vorrang, antwort, ziel, rutschen,
  beansprucht: (engine, pi, pd) => antwort(engine, pi, pd) !== undefined,
  // Bausteine (Tests)
  bedarf, behalten, trankBedarf, legeWert, legtNoch, smWoanders, schritt,
};
