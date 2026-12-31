// ═══════════════════════════════════════════
//  CPU-LEITPLANKE: Idej Lord Daiyo und Kogarasu (Structure Deck „Idej Illusions": Lizbeth, Daiyo, Elana; gilt für jedes Deck mit Daiyo und mindestens zwei Idej Sword - Kogarasu)
//
//  Mit dem Spielgestalter abgestimmt, 31.12.2026:
//   · Daiyo startet mit drei Projections. Fehlt der Platz für Kogarasu, macht die CPU ihn selbst frei: Performance, Metal Harpyformer oder Quick Attack auf Daiyo, eine Projection fängt den Schaden ab.
//   · Fighting und Performance zuerst an Daiyo (bis 3), danach an Elana: Performance auf Creativity, jede weitere Ability für den Card Draw. Lizbeth bekommt nur, was übrig ist.
//   · Projections verhindern nur Schaden, der Daiyo töten würde (oder den Platz für das Schwert freimacht).
//   · Action: was einen Hero besiegt, sonst Chain Lightning, Critical Strike, Flame Avalanche gegen viele Ziele. Eraser Beam gilt dem gegnerischen Carry, ohne gefährlichen Carry dem Draw-Supporter.
//     Compulsory Body Swap tauscht Lizbeth mit dem wertvollsten Hero des Gegners.
//   · Elana mischt jede Runde, aber erst nach der Action, wenn dafür etwas auf der Hand liegt. Einzige Ausnahme: Quetzahuitl bleibt beim letzten Hero auf der Hand.
//   · Mit Schwert hat Daiyo nur einen Spell je Zug, auch im gegnerischen: gesetzte Surprises (Frost Rune vor Booby Trap) lösen immer aus. Martyry wirkt Lizbeth.
//   · Idej Projector sofort, außer die Projection nähme Kogarasu den letzten Platz.
//   · Divinity wird nur im äußersten Notfall abgeworfen. Divine Gift of Sacrifice (für Daiyo) erst, wenn er oder das Opfer in Gefahr ist.
// ═══════════════════════════════════════════

'use strict';

const { hasCardType } = require('./_hooks');
const { loadCardEffect } = require('./_loader');
const Treffer = require('./_treffer-plan');

const DAIYO = 'Idej Lord Daiyo', LIZBETH = 'Lizbeth, the Reaper of the Light', ELANA = 'Elana, the Rocky Rebel';
const SCHWERT = 'Idej Sword - Kogarasu', PROJECTION = 'Idej Projection', PROJECTOR = 'Idej Projector';
const CHAIN = 'Chain Lightning', AVALANCHE = 'Flame Avalanche', ERASER = 'Eraser Beam', CRIT = 'Critical Strike', QUICK = 'Quick Attack', SWAP = 'Compulsory Body Swap', ANGEL = 'Guardian Angel', GIFT = 'Divine Gift of Sacrifice';
const RUNE = 'Frost Rune', FALLE = 'Booby Trap', MARTYRY = 'Martyry', QUETZA = 'Quetzahuitl, Receiver of Sacrifices', DIVINITY = 'Divinity';
const FIGHTING = 'Fighting', PERFORMANCE = 'Performance', CREATIVITY = 'Creativity', METAL = 'Metal Harpyformer', SKA = 'Ska Harpyformer';
const MAGPOT = 'Magnetic Potion', GLOVE = 'Magnetic Glove';
const MAIN1 = 2, GROSS_AB = 50;

const spieler = (engine, pi) => engine.gs.players[pi];
const hand = (engine, pi) => spieler(engine, pi)?.hand || [];
const deck = (engine, pi) => spieler(engine, pi)?.mainDeck || [];
const anzahl = (l, n) => (l || []).reduce((k, c) => k + (c === n ? 1 : 0), 0);
const db = (engine, n) => engine._getCardDB()[n];
const lebt = (h) => !!h?.name && h.hp > 0;
const handelt = (h) => lebt(h) && !['frozen', 'stunned', 'webbed', 'bound'].some(s => h.statuses?.[s]);
const idx = (engine, pi, n) => (spieler(engine, pi).heroes || []).findIndex(h => h?.name === n);
const heroVon = (engine, pi, n) => spieler(engine, pi).heroes?.[idx(engine, pi, n)];
const lebende = (engine, pi) => (spieler(engine, pi).heroes || []).map((_, i) => i).filter(i => lebt(spieler(engine, pi).heroes[i]));
const stufe = (engine, pi, hi, n) => (spieler(engine, pi).abilityZones?.[hi] || []).find(z => z?.[0] === n)?.length || 0;
const frei = (engine, pi, hi) => (spieler(engine, pi).supportZones?.[hi] || []).slice(0, 3).filter(z => !(z || []).length).length;
const verbraucht = (engine, key) => engine.gs.hoptUsed?.[key] === engine.gs.turn;
const amHero = (engine, pi, hi, n) => (engine.cardInstances || []).filter(c => c && c.zone === 'support' && !c.faceDown && c.owner === pi && c.heroIdx === hi && c.name === n);
const erstrunde = (engine, pi) => engine.gs.firstTurnProtectedPlayer === engine.opponentOf(pi);

function gilt(engine, pi) {
  const ps = engine.gs?.players?.[pi];
  return !!ps && (ps.heroes || []).some(h => h?.name === DAIYO) && anzahl([...(ps.mainDeck || []), ...(ps.hand || [])], SCHWERT) >= 2;
}

// ── Daiyo: Schwert, Platz, Projections ───────────────────────────────────────

const daiyoIdx = (engine, pi) => idx(engine, pi, DAIYO);
const daiyoLebt = (engine, pi) => lebt(heroVon(engine, pi, DAIYO));
const hatSchwert = (engine, pi) => amHero(engine, pi, daiyoIdx(engine, pi), SCHWERT).length > 0;
const projections = (engine, pi) => amHero(engine, pi, daiyoIdx(engine, pi), PROJECTION).length;
const kampfkraft = (engine, pi) => stufe(engine, pi, daiyoIdx(engine, pi), FIGHTING);
/** Kogarasu fehlt noch, und Daiyo hat keinen Platz dafür: die nächste Projection darf für jeden Schaden weg. */
const platzFehlt = (engine, pi) => daiyoLebt(engine, pi) && !hatSchwert(engine, pi) && frei(engine, pi, daiyoIdx(engine, pi)) === 0 && projections(engine, pi) > 0 && [...hand(engine, pi), ...deck(engine, pi)].includes(SCHWERT);
/** … und das Schwert liegt schon auf der Hand: jetzt selbst den Weg freimachen. */
const wegFrei = (engine, pi) => hand(engine, pi).includes(SCHWERT) && platzFehlt(engine, pi);
/** Nähme eine weitere Projection dem Schwert den letzten Platz? */
const platzHalten = (engine, pi) => !hatSchwert(engine, pi) && frei(engine, pi, daiyoIdx(engine, pi)) <= 1 && [...deck(engine, pi), ...hand(engine, pi)].includes(SCHWERT);

// ── Abilities ────────────────────────────────────────────────────────────────

const kannAnlegen = (engine, pi, hi, n) => { try { return hi >= 0 && lebt(spieler(engine, pi).heroes[hi]) && !spieler(engine, pi).abilityGivenThisTurn?.[hi] && !!engine.canAttachAbilityToHero(pi, n, hi); } catch { return false; } };
const skaBereit = (engine, pi) => deck(engine, pi).includes(FIGHTING) && (engine.cardInstances || []).some(c => c && c.zone === 'support' && c.name === SKA && !c.faceDown && (c.controller ?? c.owner) === pi && !engine.beschwoerungsSchlaf?.(c) && !verbraucht(engine, `creature-effect:${c.id}`) && !['negated', 'nulled', 'frozen', 'stunned'].some(s => c.counters?.[s]));
/** Verstärkbar (Stufe 1 oder 2)? */
const steigerbar = (engine, pi, hi) => (spieler(engine, pi).abilityZones?.[hi] || []).some(z => z?.length === 1 || z?.length === 2);
/** An welchen Hero gehört diese Ability jetzt? (-1 = noch nicht) */
function abilityHeld(engine, pi, n) {
  const d = daiyoIdx(engine, pi), e = idx(engine, pi, ELANA), ps = spieler(engine, pi), H = hand(engine, pi), F = kampfkraft(engine, pi), dh = ps.heroes[d], rest = lebende(engine, pi).filter(i => i !== d && i !== e);
  if (n === PERFORMANCE) {
    const ueberlebt = dh?.hp > 50 || projections(engine, pi) > 0, besser = !platzFehlt(engine, pi) && (H.includes(FIGHTING) || skaBereit(engine, pi));   // Fighting und Ska kosten Daiyo keine HP
    if (F >= 1 && F < 3 && ueberlebt && !besser && kannAnlegen(engine, pi, d, n)) return d;
    return [e, ...rest].find(i => i >= 0 && kannAnlegen(engine, pi, i, n) && ps.heroes[i].hp > 100 && steigerbar(engine, pi, i)) ?? -1;
  }
  if (n === FIGHTING && F < 3 && kannAnlegen(engine, pi, d, n) && !(platzFehlt(engine, pi) && F >= 1 && H.includes(PERFORMANCE))) return d;
  return [e, ...rest, d].find(i => i >= 0 && kannAnlegen(engine, pi, i, n)) ?? -1;
}

// ── Die Action ───────────────────────────────────────────────────────────────

const freieZonen = (engine, pi) => lebende(engine, pi).reduce((s, i) => s + frei(engine, pi, i), 0);
/** Bringt dieser Hero dem Gegner Karten? */
function zieht(engine, oi, hi) {
  const h = spieler(engine, oi).heroes?.[hi], y = loadCardEffect(h?.name)?.supportYield;
  try { return typeof y === 'function' ? Number(y({ engine, pi: oi, hi })?.drawsPerTurn) || 0 : 0; } catch { return 0; }
}
/** Eraser Beam: der gefährlichste Hero, ohne gefährlichen Carry der Draw-Supporter. */
function eraserZiel(engine, pi) {
  const l = Treffer.stand(engine, pi).filter(z => z.art === 'hero').sort((a, b) => b.g - a.g || b.hp - a.hp);
  if (!l.length) return null;
  return l[0].g >= 0.45 ? l[0] : l.slice().sort((a, b) => zieht(engine, b.owner, b.heroIdx) - zieht(engine, a.owner, a.heroIdx) || b.g - a.g)[0];
}
/** Compulsory Body Swap: der Hero des Gegners, dem seine Abilities am meisten fehlen. */
function swapZiel(engine, pi) {
  const oi = engine.opponentOf(pi), ps = spieler(engine, oi), wert = (i) => (ps.abilityZones?.[i] || []).reduce((s, z) => s + (z?.length || 0), 0);
  return (ps.heroes || []).map((h, i) => ({ h, i })).filter(x => lebt(x.h)).map(x => ({ i: x.i, w: 90 * Treffer.heldGefahr(engine, oi, x.i) + 14 * Math.min(6, wert(x.i)) })).sort((a, b) => b.w - a.w)[0] || null;
}
function spielbar(engine, pi, hi, n) {
  const cd = db(engine, n), ps = spieler(engine, pi), s = loadCardEffect(n);
  if (!cd || !handelt(ps.heroes[hi]) || ps._oncePerGameUsed?.has?.(s?.oncePerGameKey || n)) return false;
  try {
    if (!engine.heroMeetsLevelReq(pi, hi, cd) || (typeof s?.spellPlayCondition === 'function' && s.spellPlayCondition(engine.gs, pi, engine) === false)) return false;
    return hasCardType(cd, 'Attack') || (engine.getWisdomDiscardCost?.(pi, hi, cd) || 0) < hand(engine, pi).length;
  } catch { return false; }
}
/** Wert dieser Karte als Action von Hero `hi`. */
function aktionsWert(engine, pi, hi, n, l = Treffer.stand(engine, pi)) {
  if (erstrunde(engine, pi) && n !== ANGEL) return 0;
  const h = spieler(engine, pi).heroes[hi], kosten = () => { try { return hasCardType(db(engine, n), 'Attack') ? 0 : 6 * (engine.getWisdomDiscardCost?.(pi, hi, db(engine, n)) || 0); } catch { return 0; } };
  switch (n) {
    case CHAIN: return l.length ? Math.max(1, Treffer.kette(l).w - kosten()) : 0;
    case AVALANCHE: return l.length && !spieler(engine, pi).dealtDamageToOpponent ? Math.max(1, Treffer.schlage(l, l.map((_, i) => [i, 150])).w - kosten()) : 0;
    case CRIT: return Treffer.einzel(l, 2 * (h.atk || 0))?.w || 0;
    case QUICK: return Treffer.einzel(l, h.baseAtk || 0)?.w || 0;
    case ERASER: { const z = eraserZiel(engine, pi); return z ? 190 + 110 * z.g + 0.1 * z.hp - kosten() : 0; }
    case SWAP: { const z = lebt(heroVon(engine, pi, LIZBETH)) ? swapZiel(engine, pi) : null; return z ? Math.max(0, z.w + 20 - kosten()) : 0; }
    case ANGEL: return 60 - kosten();
    default: return 0;
  }
}
const AKTIONEN = [CHAIN, AVALANCHE, CRIT, ERASER, SWAP, ANGEL, QUICK];
/** Die beste Action der Hand: { n, hi, w } oder null. */
function besteAktion(engine, pi) {
  const l = Treffer.stand(engine, pi), r = [];
  for (const n of new Set(hand(engine, pi).filter(x => AKTIONEN.includes(x)))) for (const hi of lebende(engine, pi)) if (spielbar(engine, pi, hi, n)) r.push({ n, hi, w: aktionsWert(engine, pi, hi, n, l) });
  return r.filter(x => x.w > 0).sort((a, b) => b.w - a.w)[0] || null;
}
/** Flame Avalanche verbietet jeden anderen Schaden des Zuges: dann warten Quick Attack und die Harpyien. */
const lawineGeplant = (engine, pi) => engine.gs.currentPhase === MAIN1 && besteAktion(engine, pi)?.n === AVALANCHE;

// ── Divine Gift of Sacrifice ─────────────────────────────────────────────────

/** Opfer für Daiyo (-1 = noch nicht): erst wenn er schutzlos oder das Opfer selbst fast tot ist. */
function opfer(engine, pi) {
  const d = daiyoIdx(engine, pi), ps = spieler(engine, pi);
  if (!lebt(ps.heroes[d])) return -1;
  const l = lebende(engine, pi).filter(i => i !== d), schwach = l.filter(i => ps.heroes[i].hp <= 0.35 * (ps.heroes[i].maxHp || 400)).sort((a, b) => ps.heroes[a].hp - ps.heroes[b].hp)[0];
  if (schwach != null) return schwach;
  return projections(engine, pi) === 0 && ps.heroes[d].hp <= 100 ? l.sort((a, b) => (ps.heroes[a].name === ELANA ? 1 : 0) - (ps.heroes[b].name === ELANA ? 1 : 0) || (ps.heroes[b].maxHp || 0) - (ps.heroes[a].maxHp || 0))[0] ?? -1 : -1;
}

// ── Elana, Hand und Suche ────────────────────────────────────────────────────

const quetzaHalten = (engine, pi) => hand(engine, pi).includes(QUETZA) && lebende(engine, pi).length <= 1;
/** Liegen noch Karten auf der Hand, die gleich aufs Brett gehen? Die mischt Elana nicht weg. */
const nochAnzulegen = (engine, pi) => [...new Set(hand(engine, pi))].some(n => (n === SCHWERT ? daiyoLebt(engine, pi) && !hatSchwert(engine, pi) && frei(engine, pi, daiyoIdx(engine, pi)) > 0 : hasCardType(db(engine, n) || {}, 'Ability') && abilityHeld(engine, pi, n) >= 0));
/** Behalte-Wert einer Handkarte beim Abwerfen (Elana mischt den Rest ohnehin jede Runde). */
function handWert(engine, pi, n, schon = 0) {
  if (n === DIVINITY) return 130 - 5 * schon;
  if (n === QUETZA) return lebende(engine, pi).length <= 1 ? 200 : 110;
  if (!daiyoLebt(engine, pi) && [SCHWERT, PROJECTOR, PROJECTION].includes(n)) return 4;
  switch (n) {
    case SCHWERT: return (hatSchwert(engine, pi) ? 14 : 92) - 60 * schon;
    case CHAIN: return 74 - 12 * schon; case AVALANCHE: return 64 - 12 * schon; case CRIT: return 66 - 12 * schon; case ERASER: return 84; case SWAP: return 56;
    case FIGHTING: return (kampfkraft(engine, pi) < 3 ? 78 : 44) - 10 * schon; case PERFORMANCE: return (kampfkraft(engine, pi) < 3 ? 70 : 52) - 10 * schon;
    case PROJECTOR: return (projections(engine, pi) ? 34 : 60) - 10 * schon; case PROJECTION: return 10;
    case RUNE: return 54 - 20 * schon; case FALLE: return 40 - 15 * schon; case MARTYRY: return 42;
    case ANGEL: return 56; case GIFT: return 46; case QUICK: return 60 - 12 * schon;
    default: return 40 - 6 * schon;
  }
}
function suchWert(engine, pi, n) {
  const H = hand(engine, pi), da = anzahl(H, n), d = daiyoIdx(engine, pi), dl = daiyoLebt(engine, pi), F = kampfkraft(engine, pi);
  if (n === SCHWERT) return dl && !da && !hatSchwert(engine, pi) ? 100 : 2;
  if (n === FIGHTING) return dl && F < 3 && !da ? (kannAnlegen(engine, pi, d, FIGHTING) ? 96 : 60) : 30;
  if (AKTIONEN.includes(n)) {
    const hi = lebende(engine, pi).find(i => spielbar(engine, pi, i, n)), b = besteAktion(engine, pi)?.w || 0;
    return hi == null ? 12 : Math.min(94, 30 + 0.3 * Math.max(0, aktionsWert(engine, pi, hi, n) - b)) - 15 * da;
  }
  return Math.min(38, handWert(engine, pi, n, da) - 36);
}

// ── Vertrag ──────────────────────────────────────────────────────────────────

function veto(engine, pi, a) {
  const n = a?.cardName, ps = spieler(engine, pi), d = daiyoIdx(engine, pi);
  if (!ps || !n || d < 0) return false;
  switch (a.art) {
    case 'karte': {
      if (hasCardType(db(engine, n) || {}, 'Creature')) return a.heroIdx === d || ([METAL, SKA].includes(n) && hand(engine, pi).includes(ERASER) && besteAktion(engine, pi)?.n === ERASER && freieZonen(engine, pi) <= 3);
      if (n === GIFT) return opfer(engine, pi) < 0;
      if (n === QUICK) return lawineGeplant(engine, pi) || (a.heroIdx !== d && !wegFrei(engine, pi) && spielbar(engine, pi, d, QUICK)) || (a.heroIdx === d && wegFrei(engine, pi) && lebende(engine, pi).some(i => i !== d && spielbar(engine, pi, i, QUICK)));
      if (n === PROJECTION) return true;                                                                                             // aus der Hand ohne Wirkung
      return false;
    }
    case 'faehigkeitAnlegen': return a.heroIdx !== abilityHeld(engine, pi, n);
    case 'kreaturEffekt': {
      if (n === METAL) return !wegFrei(engine, pi) && (lawineGeplant(engine, pi) || abilityHeld(engine, pi, FIGHTING) >= 0);
      if (n === SKA) return abilityHeld(engine, pi, PERFORMANCE) >= 0 || !(kannAnlegen(engine, pi, d, FIGHTING) && kampfkraft(engine, pi) < 3) && !kannAnlegen(engine, pi, idx(engine, pi, ELANA), FIGHTING);
      return false;
    }
    case 'heldEffekt': return n === ELANA && (quetzaHalten(engine, pi) || (engine.gs.currentPhase === MAIN1 && ((besteAktion(engine, pi)?.w || 0) >= GROSS_AB || nochAnzulegen(engine, pi))));
    case 'ueberraschung': return a.heroIdx !== d || (n === FALLE && hand(engine, pi).includes(RUNE) && runeGeht(engine, pi));
    case 'artefakt': return n === PROJECTOR && (!daiyoLebt(engine, pi) || platzHalten(engine, pi));
    default: return false;
  }
}
/** Kann Daiyo Frost Rune auslösen? (Kogarasu mit Fighting 3, ein fehlender Level über Wisdom) */
const runeGeht = (engine, pi) => hatSchwert(engine, pi) && kampfkraft(engine, pi) + Math.min(1, stufe(engine, pi, daiyoIdx(engine, pi), 'Wisdom')) >= 3;

function vorrang(engine, pi, a) {
  const n = a?.cardName, d = daiyoIdx(engine, pi);
  if (d < 0) return 0;
  switch (a?.art) {
    case 'karte': {
      if (n === METAL || n === SKA) return engine.gs.currentPhase === 3 ? 0 : 5;
      if (n === QUICK && engine.gs.currentPhase !== 3) return 6;
      if (n === GIFT) return opfer(engine, pi) >= 0 ? 6 : 0;
      if (!AKTIONEN.includes(n)) return 0;
      const w = spielbar(engine, pi, a.heroIdx, n) ? aktionsWert(engine, pi, a.heroIdx, n) : 0;
      return w > 0 ? 2 + w / 60 : 0;
    }
    case 'artefakt': return n === SCHWERT ? 9 : n === PROJECTOR ? 7 : n === GLOVE ? 6 : 0;
    case 'kreaturEffekt': return n === METAL ? (wegFrei(engine, pi) ? 6 : 3) : n === SKA ? 4 : 0;
    case 'heldEffekt': return n === ELANA && !quetzaHalten(engine, pi) ? 4 : 0;
    case 'ueberraschung': return a.heroIdx === d && lebt(spieler(engine, pi).heroes[d]) && ((n === RUNE && runeGeht(engine, pi)) || n === FALLE) ? 2 : 0;
    default: return 0;
  }
}

const NEIN = { cancelled: true, confirmed: false }, JA = { confirmed: true };
function antwort(engine, pi, pd) {
  const typ = pd?.type, titel = pd?.title || '', d = daiyoIdx(engine, pi);
  if (d < 0) return undefined;
  if (typ === 'confirm') {
    if (titel === PROJECTION) { const m = pd.protMeta || {}; return (Number(m.d) || 0) >= (Number(m.hp) || 1) || platzFehlt(engine, pi) ? JA : NEIN; }
    if (titel === PROJECTOR) return platzHalten(engine, pi) ? NEIN : JA;
    if (titel === RUNE || titel === FALLE) {
      const q = db(engine, pd.showCard);
      return pd._nutzlos || (titel === RUNE && q?.cardType === 'Creature' && !(q.level > 0)) ? NEIN : JA;                             // stufe-ok: gedruckte Stufe des Angreifers, die Rune ist zu schade für eine Harpyie
    }
    if (titel === MARTYRY) { const m = pd.protMeta || {}; return lebt(heroVon(engine, pi, LIZBETH)) && (Number(m.d) || 0) >= (Number(m.hp) || 1) && !(new RegExp(DAIYO).test(pd.message || '') && projections(engine, pi) > 0) ? JA : NEIN; }
    return undefined;
  }
  const namen = [...new Set((pd?.cards || []).map(c => c?.name).filter(Boolean))];
  const nimm = (name) => { const c = pd.cards.find(x => x.name === name); return c ? { cardName: c.name, ...(c.source ? { source: c.source } : {}) } : undefined; };
  if (typ === 'cardGallery' && namen.length) {
    if (titel === MAGPOT || titel === GLOVE) return nimm(namen.slice().sort((a, b) => suchWert(engine, pi, b) - suchWert(engine, pi, a))[0]);
    if (titel === SKA && namen.includes(FIGHTING)) return nimm(FIGHTING);
  }
  if (typ === 'optionPicker' && titel === SKA) {
    const wunsch = kampfkraft(engine, pi) < 3 ? [DAIYO, ELANA] : [ELANA, LIZBETH], o = wunsch.map(w => (pd.options || []).find(x => x.label === w)).find(Boolean);
    return o ? { optionId: o.id } : undefined;
  }
  if (typ === 'forceDiscardCancellable' && (titel === SKA || titel === METAL)) {
    const i = hand(engine, pi).indexOf(titel === SKA ? PERFORMANCE : FIGHTING);
    return i >= 0 ? { cardName: hand(engine, pi)[i], handIndex: i } : undefined;
  }
  if (typ === 'zonePick' && (titel === 'Dark Gear — Placement' || /— Pollution$/.test(titel))) {                                       // Daiyos Plätze gehören Schwert und Projections
    const z = (pd.zones || []).find(x => (x.owner ?? pi) === pi && x.heroIdx !== d);
    return z ? { heroIdx: z.heroIdx, slotIdx: z.slotIdx, ...(z.owner != null ? { owner: z.owner } : {}) } : undefined;
  }
  return undefined;
}

function ziel(engine, pi, { validTargets, config } = {}) {
  const titel = config?.title || config?.source || '', l = (validTargets || []).filter(x => x && !x.ineligible && !x.wirkungslos), d = daiyoIdx(engine, pi);
  if (d < 0) return undefined;
  const hero = (seite, hi) => { const x = l.find(y => y.type === 'hero' && y.owner === seite && y.heroIdx === hi); return x ? [x.id] : undefined; };
  const schlag = (s) => { const z = Treffer.stand(engine, pi).filter(x => l.some(t => Treffer.passt(t, x))), b = Treffer.einzel(z, s), t = b && l.find(x => Treffer.passt(x, z[b.i])); return t ? [t.id] : undefined; };
  if (titel === QUICK || titel === METAL) {
    if (wegFrei(engine, pi)) return hero(pi, d) || schlag(titel === METAL ? 50 : config?.baseDamage || 100);                         // Daiyo selbst steht nicht zur Wahl, wenn er angreift
    return schlag(titel === METAL ? 50 : config?.baseDamage || 100);
  }
  if (titel === CRIT) return schlag(config?.baseDamage || 300);
  if (titel === ERASER) { const z = eraserZiel(engine, pi); return z ? hero(z.owner, z.heroIdx) : undefined; }
  if (titel === SWAP) {
    const z = swapZiel(engine, pi), oi = engine.opponentOf(pi), a = hero(pi, idx(engine, pi, LIZBETH)), b = z && hero(oi, z.i);
    return a && b ? [a[0], b[0]] : undefined;
  }
  if (titel === MARTYRY) return hero(pi, idx(engine, pi, LIZBETH));
  if (titel === GIFT) return /receive/i.test(config?.description || '') ? hero(pi, d) : hero(pi, opfer(engine, pi));
  return undefined;
}

/** Performance: bei Daiyo auf Fighting, bei Elana auf Creativity. */
function jokerPlatz(engine, pi, { cardName, heroIdx, kandidaten } = {}) {
  if (cardName !== PERFORMANCE) return undefined;
  const n = heroIdx === daiyoIdx(engine, pi) ? FIGHTING : heroIdx === idx(engine, pi, ELANA) ? CREATIVITY : null;
  return n ? (kandidaten || []).find(k => { const z = (spieler(engine, pi).abilityZones?.[heroIdx] || [])[k.zoneSlot]; return z?.[0] === n && z.length < 3; }) : undefined;
}

const abwurfWert = (engine, pi, n) => (daiyoIdx(engine, pi) < 0 ? 0 : Math.round(handWert(engine, pi, n, anzahl(hand(engine, pi), n) - 1) - 48));

module.exports = {
  name: 'idej',
  gilt, veto, vorrang, antwort, ziel, abwurfWert, jokerPlatz,
  beansprucht: (engine, pi, pd) => antwort(engine, pi, pd) !== undefined,
  // Bausteine (Tests)
  wegFrei, platzHalten, abilityHeld, besteAktion, eraserZiel, swapZiel, opfer, suchWert, handWert,
};
