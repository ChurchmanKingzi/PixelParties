// ═══════════════════════════════════════════
//  CPU-LEITPLANKE: Beato und die vier Cardinal Beasts (Structure Deck „Dance of the Butterflies": Elana, Beato, Willy; gilt für jedes Beato-Deck mit ≥ 3 verschiedenen Beasts)
//
//  Spielplan (mit dem Spielgestalter abgestimmt, 27.12.2026):
//   · So früh wie möglich aufsteigen: Beato wirkt selbst je einen Spell / eine Creature jeder Schule. Gratis gehen Controlled Attack, Graveyard Gathering (holt zugleich
//     die Ascended-Karte — die muss sonst nichts suchen) oder Torchure, Divine Gift of Creation und Aggressive Town Guard; Burning Finger ist die Aktion.
//   · Danach ist jede Aktion ein Beast: Baihu, Qinglong, Zhuque, Xuanwu. Vier verschiedene gewinnen.
//   · Slippery Skates gehören AUF Beato: sie hat drei Zonen, die Skates schieben jede Runde eine Creature zum Nachbar-Hero und machen Platz fürs nächste Beast. Eine Kopie
//     genügt, die zweite nähme selbst einen Platz weg.
//   · Torchure auf Elana/Willy bringt in der nächsten Runde eine zweite Aktion (ein zweites Beast); Juice heilt das Gift erst danach.
//   · Pure Advantage Camel schützt Beato nicht und belegt ihren Surprise-Platz: dort nur, wenn sonst nichts die Summoning-Schule abhakt.
//   · Willy zieht fünf Karten (Standard der CPU): die Combo-Teile früher zu finden ist fast immer mehr wert als 30 Gold.
// ═══════════════════════════════════════════

'use strict';

const { CARDINAL_NAMES } = require('./_cardinal-shared');

const WITCH = 'Beato, the Butterfly Witch', ETERNAL = 'Beato, the Eternal Butterfly', ELANA = 'Elana, the Rocky Rebel';
const [BAIHU, QING, XUAN, ZHU] = ['Baihu', 'Qinglong', 'Xuanwu', 'Zhuque'].map(n => `Cardinal Beast ${n}`);
const REIHE = [BAIHU, QING, ZHU, XUAN];
const FINGER = 'Burning Finger', CONTROLLED = 'Controlled Attack', GATHERING = 'Graveyard Gathering', TORCHURE = 'Torchure', GIFT = 'Divine Gift of Creation', IDEA = 'Brilliant Idea';
const GUARD = 'Aggressive Town Guard', CAMEL = 'Pure Advantage Camel', SKATES = 'Slippery Skates', JUICE = 'Juice', CHEESE = 'Cute Cheese', GLOVE = 'Magnetic Glove', MAGPOTION = 'Magnetic Potion';
const TRAP = 'Booby Trap', SCARE = 'Jumpscare', SHIELD = 'Anti Magic Shield', FIRESHIELD = 'Fireshield', RESUS = 'Resuscitation Potion', WHEELS = 'Wheels';
const DES = 'Destruction Magic', DEC = 'Decay Magic', MAG = 'Magic Arts', SUP = 'Support Magic', SUM = 'Summoning Magic';
// Je Schule die Karten, mit denen Beato sie im eigenen Zug abhakt, beste zuerst. `true` = kostet die Aktion.
const QUELLEN = { [DES]: [[FINGER, true]], [DEC]: [[CONTROLLED, false]], [MAG]: [[GATHERING, false], [TORCHURE, false]], [SUP]: [[GIFT, false], [IDEA, true]], [SUM]: [[GUARD, false], [CAMEL, true]] };
const SCHULE = Object.fromEntries(Object.entries(QUELLEN).flatMap(([s, l]) => l.map(([n]) => [n, s])));
const MAIN1 = 2, MAIN2 = 4;
const DECK_RESERVE = 10;

const spieler = (engine, pi) => engine.gs.players[pi];
const hand = (engine, pi) => spieler(engine, pi).hand || [];
const deck = (engine, pi) => spieler(engine, pi).mainDeck || [];
const lebt = (h) => !!h?.name && h.hp > 0;
const beatoIdx = (engine, pi) => (spieler(engine, pi).heroes || []).findIndex(h => h?.name === WITCH || h?.name === ETERNAL);
const beato = (engine, pi) => spieler(engine, pi).heroes?.[beatoIdx(engine, pi)];
const aufgestiegen = (engine, pi) => beato(engine, pi)?.name === ETERNAL;
const zonen = (engine, pi, hi) => (spieler(engine, pi).supportZones?.[hi] || [[], [], []]).slice(0, 3);
const freie = (engine, pi, hi) => zonen(engine, pi, hi).filter(z => (z || []).length === 0).length;
const liegt = (engine, pi, n) => engine.cardInstances.some(c => c.zone === 'support' && !c.faceDown && c.name === n && (c.controller ?? c.owner) === pi);
const skatesAufBeato = (engine, pi) => zonen(engine, pi, beatoIdx(engine, pi)).some(z => z?.[0] === SKATES);
const giftVerbraucht = (engine, pi) => [...(spieler(engine, pi)._oncePerGameUsed || [])].some(k => /divine.?gift/i.test(k));

function gilt(engine, pi) {
  const ps = engine.gs?.players?.[pi];
  if (!ps || !(ps.heroes || []).some(h => h?.name === WITCH || h?.name === ETERNAL)) return false;
  const alle = [...(ps.mainDeck || []), ...(ps.hand || [])];
  return CARDINAL_NAMES.filter(n => alle.includes(n)).length >= 3;
}

/** Schulen, die Beato zum Aufstieg noch fehlen (leer, wenn sie bereit oder aufgestiegen ist). */
function fehlend(engine, pi) {
  const h = beato(engine, pi);
  if (!h || aufgestiegen(engine, pi) || h.ascensionReady) return [];
  return (h.ascensionOrbs || []).filter(o => !o.collected).map(o => o.school);
}
const aktionFrei = (engine, pi) => { try { return engine.gs.currentPhase < MAIN2 && !engine.mainActionSpent(pi); } catch { return engine.gs.currentPhase < MAIN2; } };
const spielbar = (engine, pi, n) => !spieler(engine, pi)._creationLockedNames?.has(n) && !(n === GIFT && giftVerbraucht(engine, pi));

/** Welche der fehlenden Schulen deckt die Hand ab? Höchstens eine davon darf die Aktion kosten. `extra`: Karten, die noch dazukämen. */
function gedeckt(engine, pi, extra = [], fehlt = fehlend(engine, pi)) {
  const H = [...hand(engine, pi), ...extra], out = new Set();
  let aktion = false;
  for (const s of fehlt) {
    if (QUELLEN[s].some(([n, kostet]) => !kostet && H.includes(n) && spielbar(engine, pi, n))) out.add(s);
    else if (!aktion && QUELLEN[s].some(([n, kostet]) => kostet && H.includes(n) && spielbar(engine, pi, n))) { out.add(s); aktion = true; }
  }
  return out;
}
/** Ist die Ascended-Karte da — oder bringt Graveyard Gathering sie noch mit? */
const eternalKommt = (engine, pi) => hand(engine, pi).includes(ETERNAL) || (deck(engine, pi).includes(ETERNAL) && hand(engine, pi).includes(GATHERING));

/** Beasts, die noch nicht liegen, in Beschwörungs-Reihenfolge. */
const offeneBeasts = (engine, pi) => REIHE.filter(n => !liegt(engine, pi, n));
const beastsAufHand = (engine, pi) => offeneBeasts(engine, pi).filter(n => hand(engine, pi).includes(n));
/** Ohne Skates auf Beato bleibt ihre letzte freie Zone für sie: ein drittes Beast dort machte das vierte unmöglich. */
const zoneFuerSkates = (engine, pi) => !skatesAufBeato(engine, pi) && freie(engine, pi, beatoIdx(engine, pi)) === 1 && offeneBeasts(engine, pi).length > 1
  && [...hand(engine, pi), ...deck(engine, pi)].includes(SKATES);
const beastLegbar = (engine, pi) => aufgestiegen(engine, pi) && lebt(beato(engine, pi)) && beastsAufHand(engine, pi).length > 0 && freie(engine, pi, beatoIdx(engine, pi)) > 0 && !zoneFuerSkates(engine, pi);

// ── Torchure ─────────────────────────────────────────────────────────────────

/** Eigene Heroes mit Torchure-Gift: `offen` = die zweite Aktion daraus steht noch aus (dann nicht heilen). */
function torchureGift(engine, pi) {
  const gs = engine.gs;
  return (spieler(engine, pi).heroes || []).map((h, heroIdx) => ({ h, heroIdx, t: h?.statuses?.poisoned?._torchure })).filter(x => lebt(x.h) && x.t)
    .map(x => ({ heroIdx: x.heroIdx, offen: gs.turn < x.t.turn + 2 || (gs.turn === x.t.turn + 2 && gs.currentPhase < MAIN2) }));
}
function torchureZiel(engine, pi) {
  const B = beatoIdx(engine, pi), min = hand(engine, pi).includes(JUICE) ? 150 : 240;   // 120 je eigenem Zugbeginn, bis Juice es heilt
  return (spieler(engine, pi).heroes || []).map((h, i) => ({ h, i })).filter(x => lebt(x.h) && x.i !== B && !x.h.statuses?.poisoned && x.h.hp > min).sort((a, b) => b.h.hp - a.h.hp)[0]?.i ?? -1;
}
/** Lohnt die zweite Aktion der nächsten Runde (zwei Beasts), oder hakt Torchure die Magic-Arts-Schule ab? */
function torchureLohnt(engine, pi) {
  if (!lebt(beato(engine, pi)) || torchureZiel(engine, pi) < 0) return false;
  const f = fehlend(engine, pi);
  if (f.includes(MAG) && !hand(engine, pi).includes(GATHERING)) return true;
  const bald = aufgestiegen(engine, pi) || (eternalKommt(engine, pi) && gedeckt(engine, pi).size === f.length);
  return bald && offeneBeasts(engine, pi).length >= 2;
}

// ── Suche und Hand ───────────────────────────────────────────────────────────

/** Wie dringend brauchen wir diese Karte aus dem Deck? */
function bedarf(engine, pi, n) {
  const H = hand(engine, pi);
  if (H.includes(n)) return 2;
  const i = offeneBeasts(engine, pi).indexOf(n), skates = n === SKATES && !skatesAufBeato(engine, pi);
  if (aufgestiegen(engine, pi)) {
    if (i >= 0) return beastsAufHand(engine, pi).length >= 2 ? 72 - i : 100 - i;
    if (skates) return zoneFuerSkates(engine, pi) ? 120 : 80;
    return n === TORCHURE ? (torchureZiel(engine, pi) >= 0 ? 70 : 5) : n === TRAP ? 30 : n === FIRESHIELD ? 25 : 8;
  }
  const f = fehlend(engine, pi), offen = f.filter(s => !gedeckt(engine, pi).has(s)), s = SCHULE[n];
  if (s && offen.includes(s) && spielbar(engine, pi, n)) return 100 - 6 * QUELLEN[s].findIndex(([k]) => k === n) + (n === GATHERING && !H.includes(ETERNAL) ? 5 : 0);
  if (n === GATHERING && !H.includes(ETERNAL)) return 92;                                          // bringt die Ascended-Karte gratis mit
  if (n === ETERNAL) return H.includes(GATHERING) ? 1 : 88;
  if (skates) return 70;
  if (i >= 0) return 60 - i;                                                                        // der Aufstieg holt selbst zwei
  return n === TORCHURE ? 55 : n === TRAP ? 40 : 10;
}
/** Behalte-Wert einer Handkarte (Abwurf, Handlimit): Combo-Teile zuletzt. */
function behalten(engine, pi, n) {
  const H = hand(engine, pi), da = H.reduce((k, c) => k + (c === n ? 1 : 0), 0), f = fehlend(engine, pi), oben = aufgestiegen(engine, pi), frei = !(spieler(engine, pi).surpriseZones?.[beatoIdx(engine, pi)] || []).length;
  if (CARDINAL_NAMES.includes(n)) return liegt(engine, pi, n) ? 3 : 100;
  if (n === ETERNAL) return oben || da > 1 ? 2 : 97;
  if (SCHULE[n] && f.includes(SCHULE[n]) && spielbar(engine, pi, n)) return 92 - 45 * (da - 1);
  if (n === GATHERING) return !oben && !H.includes(ETERNAL) ? 90 : 2;
  switch (n) {
    case SKATES: return skatesAufBeato(engine, pi) || da > 1 ? 6 : 78;
    case TORCHURE: return 62 - 25 * (da - 1);
    case CHEESE: return offeneBeasts(engine, pi).some(b => deck(engine, pi).includes(b)) ? 60 : 8;
    case RESUS: return lebt(beato(engine, pi)) ? 48 : 99;
    case JUICE: return torchureGift(engine, pi).length || H.includes(TORCHURE) ? 50 - 30 * (da - 1) : 16;
    case TRAP: return (frei ? 52 : 24) - 15 * (da - 1);
    case SCARE: return (frei ? 46 : 20) - 15 * (da - 1);
    case GIFT: return spielbar(engine, pi, GIFT) ? 58 : 1;
    case GLOVE: return 46 - 15 * (da - 1);
    case IDEA: return 44 - 15 * (da - 1);
    case FINGER: return 34 - 12 * (da - 1);
    case FIRESHIELD: return 33 - 12 * (da - 1);
    case SHIELD: return 30 - 12 * (da - 1);
    case CONTROLLED: return 14 - 4 * (da - 1);
    case GUARD: return 26 - 8 * (da - 1);
    case CAMEL: return 10;
    default: return 32 - 10 * (da - 1);
  }
}
const nachWert = (engine, pi, idx) => (idx || hand(engine, pi).map((_, i) => i)).map(i => ({ i, n: hand(engine, pi)[i] })).filter(x => x.n != null).map(x => ({ ...x, w: behalten(engine, pi, x.n) })).sort((a, b) => a.w - b.w);

/** Elana mischt die ganze Hand zurück und zieht eine mehr: nur, wenn dabei mehr zu gewinnen als zu verlieren ist. */
function elanaLohnt(engine, pi) {
  if (deck(engine, pi).length < DECK_RESERVE) return false;
  if (aufgestiegen(engine, pi)) return lebt(beato(engine, pi)) && !beastsAufHand(engine, pi).length && offeneBeasts(engine, pi).length > 0;
  if (!lebt(beato(engine, pi))) return !hand(engine, pi).includes(RESUS);
  const f = fehlend(engine, pi), g = gedeckt(engine, pi);
  if (!f.length) return !eternalKommt(engine, pi);
  if (g.size && engine.gs.currentPhase === MAIN1 && [...g].some(s => QUELLEN[s].some(([n, kostet]) => !kostet && hand(engine, pi).includes(n) && spielbar(engine, pi, n)))) return false;   // erst ausspielen
  return f.length - g.size >= Math.max(1, g.size);
}

// ── Vertrag ──────────────────────────────────────────────────────────────────

function veto(engine, pi, a) {
  const n = a?.cardName, ps = spieler(engine, pi);
  if (!ps || !n) return false;
  const B = beatoIdx(engine, pi), f = fehlend(engine, pi), H = hand(engine, pi);
  switch (a.art) {
    case 'karte':
      if (CARDINAL_NAMES.includes(n)) return liegt(engine, pi, n) || (a.heroIdx === B && zoneFuerSkates(engine, pi));   // ein zweites gleiches zählt nicht
      if (!a.zusatz && beastLegbar(engine, pi)) return true;                                        // jede Aktion ist ein Beast
      if (n === GUARD || n === CAMEL) {
        if (f.includes(SUM) && lebt(ps.heroes[B])) return a.heroIdx !== B || (n === CAMEL && H.includes(GUARD));
        if (a.heroIdx !== B && [0, 1, 2].filter(i => i !== B).reduce((k, i) => k + freie(engine, pi, i), 0) <= 2) return true;   // dorthin rutschen die Beasts
        return a.heroIdx === B && (n === CAMEL || !skatesAufBeato(engine, pi) || aufgestiegen(engine, pi));   // Beatos Zonen gehören den Beasts
      }
      if (n === GATHERING) return !f.includes(MAG) && (aufgestiegen(engine, pi) || H.includes(ETERNAL));
      if (n === TORCHURE) return !torchureLohnt(engine, pi);
      if (n === IDEA && !a.zusatz) return f.includes(DES) && H.includes(FINGER) && spielbar(engine, pi, FINGER) && !(f.includes(SUP) && !H.includes(GIFT));
      return false;
    case 'ausruesten': return n === SKATES && a.heroIdx !== B;
    case 'artefakt':
      if (n === SKATES) return !lebt(ps.heroes[B]) || skatesAufBeato(engine, pi);
      if (n === WHEELS) return deck(engine, pi).length < DECK_RESERVE;
      if (n === JUICE) return nurOffenesGift(engine, pi);
      return false;
    case 'ueberraschung': return n === CAMEL && a.heroIdx === B && !(f.includes(SUM) && !H.includes(GUARD));
    case 'heldEffekt': return n === ELANA && !elanaLohnt(engine, pi);
    default: return false;
  }
}
/** Trägt auf unserer Seite nur ein Torchure-Hero etwas Heilbares, dessen zweite Aktion noch aussteht? */
function nurOffenesGift(engine, pi) {
  const offen = torchureGift(engine, pi).filter(x => x.offen).map(x => x.heroIdx);
  if (!offen.length) return false;
  return !(spieler(engine, pi).heroes || []).some((h, i) => lebt(h) && (engine.cleansableHeroEntries?.(pi, i) || []).some(e => !(offen.includes(i) && (e.key ?? e) === 'poisoned')));
}

function vorrang(engine, pi, a) {
  const n = a?.cardName, f = fehlend(engine, pi), H = hand(engine, pi);
  switch (a?.art) {
    case 'karte': {
      if (a.heroIdx != null && a.heroIdx !== beatoIdx(engine, pi)) return 0;
      if (CARDINAL_NAMES.includes(n)) return aufgestiegen(engine, pi) && !liegt(engine, pi, n) ? 20 - REIHE.indexOf(n) : 0;
      if (SCHULE[n] && f.includes(SCHULE[n])) return n === IDEA ? 8 : n === CAMEL ? 7 : 10;          // fehlende Schule: immer
      if (n === GATHERING) return !aufgestiegen(engine, pi) && !H.includes(ETERNAL) ? 6 : 0;
      if (n === TORCHURE) return torchureLohnt(engine, pi) ? 5 : 0;
      if (n === GIFT) return 4;
      return 0;
    }
    case 'artefakt':
      if (n === SKATES) return 9;
      if (n === CHEESE || n === GLOVE) return 5;
      if (n === JUICE) return torchureGift(engine, pi).some(x => !x.offen) ? 3 : 0;
      return 0;
    case 'ausruestungsEffekt': return n === SKATES && a.heroIdx === beatoIdx(engine, pi) ? 5 : 0;
    case 'heldEffekt': return n === ELANA && elanaLohnt(engine, pi) ? 1 : 0;
    default: return 0;
  }
}

const galerie = (engine, pi, pd) => { const k = [...(pd.cards || [])].sort((x, y) => bedarf(engine, pi, y.name) - bedarf(engine, pi, x.name))[0]; return k ? { cardName: k.name, ...(k.source ? { source: k.source } : {}) } : undefined; };
/** Bis zu zwei verschiedene Karten; die zweite wird bewertet, als läge die erste schon auf der Hand. */
function zweiBeste(engine, pi, namen) {
  const nach = (l) => [...l].sort((x, y) => bedarf(engine, pi, y) - bedarf(engine, pi, x));
  const a = nach(namen)[0];
  if (!a) return [];
  const H = hand(engine, pi);
  H.push(a);
  try { const b = nach(namen.filter(n => n !== a))[0]; return b ? [a, b] : [a]; } finally { H.pop(); }
}

function antwort(engine, pi, pd) {
  const t = pd?.type, titel = pd?.title || '';
  if (t === 'cardGalleryMulti' && /^Ascension Bonus/.test(titel)) {
    const namen = (pd.cards || []).map(c => c.name), auf = offeneBeasts(engine, pi).filter(n => namen.includes(n) && !hand(engine, pi).includes(n)).slice(0, 2);
    const rest = namen.filter(n => !auf.includes(n) && !CARDINAL_NAMES.includes(n)).sort((x, y) => bedarf(engine, pi, y) - bedarf(engine, pi, x));
    return { selectedCards: [...auf, ...rest].slice(0, Math.min(2, pd.selectCount || 2)) };
  }
  if (t === 'cardGalleryMulti' && titel === GIFT) {
    const namen = (pd.cards || []).map(c => c.name), f = fehlend(engine, pi).filter(s => s !== SUP), offen = f.filter(s => !gedeckt(engine, pi, [], f).has(s));
    // Zwei gesuchte Karten sind diese Runde gesperrt, EINE nicht: fehlt nur noch eine Schule, holen wir genau sie und steigen jetzt auf.
    if (offen.length === 1 && eternalKommt(engine, pi)) {
      const k = QUELLEN[offen[0]].find(([n, kostet]) => namen.includes(n) && (!kostet || aktionFrei(engine, pi)) && gedeckt(engine, pi, [n], f).size === f.length);
      if (k) return { selectedCards: [k[0]] };
    }
    const z = zweiBeste(engine, pi, namen);
    return z.length ? { selectedCards: z } : undefined;
  }
  if (t === 'cardGallery' && [IDEA, CHEESE, GLOVE, MAGPOTION].includes(titel)) return galerie(engine, pi, pd);
  if (t === 'confirm' && titel === IDEA) return { confirmed: true };
  if (t === 'confirm' && titel === JUICE && nurOffenesGift(engine, pi)) return { confirmed: false };
  if (t === 'confirm' && ((titel === FIRESHIELD && fehlend(engine, pi).includes(DES)) || (titel === SHIELD && fehlend(engine, pi).includes(MAG)))) return { confirmed: true };
  if (t === 'forceDiscard') {
    const x = nachWert(engine, pi, pd.eligibleIndices)[0];
    return x ? { handIndex: x.i, cardName: x.n } : undefined;
  }
  if (t === 'skatesMove' && pd.heroIdx === beatoIdx(engine, pi)) {
    // Erst, was nur Platz wegnimmt (Town Guard, Camel), dann ein Beast; zum lebenden Nachbarn mit den meisten freien Zonen.
    const c = [...(pd.creatures || [])].sort((x, y) => CARDINAL_NAMES.includes(x.name) - CARDINAL_NAMES.includes(y.name))[0];
    const z = [...(pd.destZones || [])].filter(d => !d.shared).sort((x, y) => lebt(spieler(engine, pi).heroes[y.heroIdx]) - lebt(spieler(engine, pi).heroes[x.heroIdx]) || freie(engine, pi, y.heroIdx) - freie(engine, pi, x.heroIdx))[0];
    return c && z ? { creatureSlot: c.zoneSlot, destHeroIdx: z.heroIdx, destSlot: z.slotIdx } : undefined;
  }
  return undefined;
}

function ziel(engine, pi, { validTargets, config } = {}) {
  const l = validTargets || [], titel = config?.title;
  if (titel === TORCHURE) {
    const hi = torchureZiel(engine, pi), t = l.find(x => x.type === 'hero' && x.owner === pi && x.heroIdx === hi);
    return t ? [t.id] : undefined;
  }
  if (titel === RESUS) {
    const t = l.find(x => x.type === 'hero' && x.owner === pi && x.heroIdx === beatoIdx(engine, pi));
    return t ? [t.id] : undefined;
  }
  if (titel === BAIHU) {   // der gefährlichste Hero, der noch handeln kann
    const wert = (t) => { let w = 0; try { w = require('./_cpu').cpuHeroWert(engine, t.owner, t.heroIdx) || 0; } catch { /* nur Rangfolge */ } return w; };
    const held = (t) => engine.gs.players[t.owner]?.heroes?.[t.heroIdx];
    const t = l.filter(x => x.type === 'hero' && x.owner !== pi && !held(x)?.statuses?.stunned && !held(x)?.statuses?.frozen).sort((x, y) => wert(y) - wert(x))[0];
    return t ? [t.id] : undefined;
  }
  if (titel === JUICE) {   // Beato zuerst, dann das verbrauchte Torchure-Gift; nie das, dessen zweite Aktion noch aussteht
    const offen = torchureGift(engine, pi).filter(x => x.offen).map(x => x.heroIdx), B = beatoIdx(engine, pi);
    const t = l.filter(x => x.type === 'hero' && x.owner === pi && !offen.includes(x.heroIdx)).sort((x, y) => (y.heroIdx === B) - (x.heroIdx === B))[0];
    return t ? [t.id] : undefined;
  }
  return undefined;
}

module.exports = {
  name: 'beato',
  gilt, veto, vorrang, antwort, ziel,
  beansprucht: (engine, pi, pd) => antwort(engine, pi, pd) !== undefined,
  // Bausteine (Tests)
  fehlend, gedeckt, bedarf, behalten, torchureLohnt, torchureGift, elanaLohnt, nurOffenesGift,
};
