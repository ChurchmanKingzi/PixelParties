// ═══════════════════════════════════════════
//  CPU-LEITPLANKE: Pollution (Structure Deck „Spell Industrialization": Cooldin, Victorica, Ingo; gilt für jedes Deck mit Victorica und mindestens zwölf Pollution-Karten)
//
//  Mit dem Spielgestalter abgestimmt, 1.1.2027:
//   · Mana Mining zu Victorica, Alchemy und Leadership zu Cooldin. Ist er mit einer davon fertig, bekommt Ingo weitere Kopien als Reserve.
//   · Pyroblast trifft nur WERTVOLLE Ziele, nicht so viele wie möglich: jeder Token kostet einen Platz und eine Karte Handlimit.
//   · Erst Pollution Spewer legen, dann Tokens entfernen. Alchemy 1 (8 Gold) wartet, solange ein Spewer auf der Hand liegt; Alchemy 2 nicht.
//   · Pollution Piranha ist sehr stark, um die Tokens im Griff zu behalten: liegen Tokens, ist sie ein erstes Suchziel.
//   · Eraser Beam so früh wie möglich auf den gefährlichsten Gegner, sofort auf einen Ascended Hero, nie auf ein Ziel, das auch anders zu besiegen wäre.
//   · Rain of Death, sobald der Gegner WERTVOLLE Abilities verliert (Divinity; Schulen, ohne die er seine hohen Spells nicht mehr wirkt) — abzüglich dessen, was wir selbst verlieren.
//   · Golden Ankh vor allem für Victorica mit einem großen Spell, auch für einen Cooldin mit hohen Abilities; sonst ist er Abwurf-Futter.
//   · Piranha und Spewer dürfen wichtige Creatures auch dann treffen, wenn sie erst beim zweiten Treffer fallen.
// ═══════════════════════════════════════════

'use strict';

const { hasCardType } = require('./_hooks');
const { loadCardEffect } = require('./_loader');
const { zusatzAbilities } = require('./_starting-abilities-shared');
const Treffer = require('./_treffer-plan');
const Ertragsbuch = require('./_ertragsbuch');

const COOLDIN = 'Cooldin, King of Coolness', VICTORICA = 'Victorica, the Eternal Empress', INGO = 'Ingo, Investor of Evil', TOKEN = 'Pollution Token';
const PIRANHA = 'Pollution Piranha', SPEWER = 'Pollution Spewer', PYRO = 'Pyroblast', ERASER = 'Eraser Beam', ROD = 'Rain of Death', RAIN = 'Rain of Arrows', REINC = 'Reincarnation', GOLDIFY = 'Goldify', FIRE = 'Divine Gift of Fire';
const GWEN = 'The Great Clock Tower "Big Gwen"', MIRROR = 'Magic Mirror', WINGS = 'Golden Wings', ANKH = 'Golden Ankh', GLOVE = 'Magnetic Glove', WHEELS = 'Wheels', SHARD = 'Shard of Chaos', TEA = 'Tea', GEAR = 'Dark Gear';
const MAGPOT = 'Magnetic Potion', ELIXIR = 'Elixir of Quickness', RESUS = 'Resuscitation Potion', MINING = 'Mana Mining', ALCHEMY = 'Alchemy', LEADERSHIP = 'Leadership';
const ACTIONS = [PYRO, ERASER, ROD, RAIN, REINC, GOLDIFY], MAIN1 = 2, ACTION = 3, HANDLIMIT = 7;

const spieler = (engine, pi) => engine.gs.players[pi];
const hand = (engine, pi) => spieler(engine, pi)?.hand || [];
const ablage = (engine, pi) => spieler(engine, pi)?.discardPile || [];
const gold = (engine, pi) => spieler(engine, pi)?.gold || 0;
const anzahl = (l, n) => (l || []).reduce((k, c) => k + (c === n ? 1 : 0), 0);
const db = (engine, n) => engine._getCardDB()[n];
const lebt = (h) => !!h?.name && h.hp > 0;
const handelt = (h) => lebt(h) && !['frozen', 'stunned', 'webbed', 'bound'].some(s => h.statuses?.[s]);
const idx = (engine, pi, n) => (spieler(engine, pi).heroes || []).findIndex(h => h?.name === n);
const heroVon = (engine, pi, n) => spieler(engine, pi).heroes?.[idx(engine, pi, n)];
const lebende = (engine, pi) => (spieler(engine, pi).heroes || []).map((_, i) => i).filter(i => lebt(spieler(engine, pi).heroes[i]));
const stufe = (engine, pi, hi, n) => (spieler(engine, pi).abilityZones?.[hi] || []).find(z => z?.[0] === n)?.length || 0;
const verbraucht = (engine, key) => engine.gs.hoptUsed?.[key] === engine.gs.turn;
const erstrunde = (engine, pi) => engine.gs.firstTurnProtectedPlayer === engine.opponentOf(pi);
const freiePlaetze = (engine, pi) => lebende(engine, pi).reduce((s, i) => s + (spieler(engine, pi).supportZones?.[i] || []).slice(0, 3).filter(z => !(z || []).length).length, 0);
const liegt = (engine, pi, n) => (engine.cardInstances || []).filter(c => c && c.zone === 'support' && !c.faceDown && c.name === n && (c.controller ?? c.owner) === pi);
const tokens = (engine, pi) => liegt(engine, pi, TOKEN);
/** Tokens, die Victorica schon entfernen darf (nicht in diesem Zug gelegt). */
const alteTokens = (engine, pi) => tokens(engine, pi).filter(c => (c.counters?.placedOnTurn ?? -1) !== engine.gs.turn).length;
const wirkt = (c) => !['negated', 'nulled', 'frozen', 'stunned'].some(s => c.counters?.[s]);
const eigeneArea = (engine, pi) => (engine.cardInstances || []).some(c => c && c.zone === 'area' && c.owner === pi);
const gwenLiegt = (engine, pi) => (engine.cardInstances || []).some(c => c && c.zone === 'area' && c.owner === pi && c.name === GWEN);
const vicBereit = (engine, pi) => { const i = idx(engine, pi, VICTORICA), h = spieler(engine, pi).heroes?.[i]; return handelt(h) && !h.statuses?.negated && !verbraucht(engine, `hero-effect:${VICTORICA}:${pi}`); };
const istPollution = (n) => n === PIRANHA || n === SPEWER || !!loadCardEffect(n)?.placesPollutionTokens;

function gilt(engine, pi) {
  const ps = engine.gs?.players?.[pi];
  if (!ps || !(ps.heroes || []).some(h => h?.name === VICTORICA)) return false;
  return [...(ps.mainDeck || []), ...(ps.hand || [])].filter(istPollution).length >= 12;
}

// ── Wer wirkt was? ───────────────────────────────────────────────────────────

const stufeReicht = (engine, pi, hi, n) => { try { return !!engine.heroMeetsLevelReq(pi, hi, db(engine, n)); } catch { return false; } };
const wirker = (engine, pi, n) => lebende(engine, pi).filter(i => handelt(spieler(engine, pi).heroes[i]) && stufeReicht(engine, pi, i, n));
const wisdom = (engine, pi, hi, n) => { try { return engine.getWisdomDiscardCost(pi, hi, db(engine, n)) || 0; } catch { return 0; } };
const eraserWeg = (engine, pi) => !!spieler(engine, pi)._oncePerGameUsed?.has?.('eraserBeam');
const giftWeg = (engine, pi) => !!spieler(engine, pi)._oncePerGameUsed?.has?.('divineGift');

// ── Was kosten weitere Tokens? ───────────────────────────────────────────────

/** Preis von `k` weiteren Tokens: Plätze (was Victorica und Piranhas gleich wieder wegräumen, ist billig) und Karten über dem gesenkten Handlimit. */
function tokenPreis(engine, pi, k, karten = Math.max(0, hand(engine, pi).length - 1)) {
  const t = tokens(engine, pi).length, weg = (lebt(heroVon(engine, pi, VICTORICA)) ? 1 : 0) + anzahl(hand(engine, pi), PIRANHA), zuViel = (n) => Math.max(0, karten - Math.max(1, HANDLIMIT - n));
  let p = 15 * (zuViel(t + k) - zuViel(t));
  for (let i = 1; i <= k; i++) p += t + i <= weg ? 3 : 8;
  return p;
}

// ── Ziele ────────────────────────────────────────────────────────────────────

const WICHTIG = 15;
/** Wert eines Treffers; eine wichtige Creature zählt auch angeschlagen (Spielgestalter: „2-hitten darf man sie auch"). */
function trefferWert(z, s, letzter = false) {
  if (z.art === 'creature' && s < z.hp) return z.e >= WICHTIG ? 0.5 * (30 + Math.min(90, z.e) + z.nutzen) * s / z.hp : 0;
  return Treffer.wert(z, s, letzter);
}
const stand = (engine, pi) => { const l = erstrunde(engine, pi) ? [] : Treffer.stand(engine, pi), h = l.filter(z => z.art === 'hero').length; return l.map(z => ({ ...z, letzter: z.art === 'hero' && h === 1 && lebendeGegner(engine, pi) === 1 })); };
const lebendeGegner = (engine, pi) => lebende(engine, engine.opponentOf(pi)).length;
/** Schaden, den Piranhas und Spewer in diesem Zug noch machen. */
function kleinSchaden(engine, pi) {
  const biss = liegt(engine, pi, PIRANHA).filter(c => wirkt(c) && c.turnPlayed !== engine.gs.turn && !verbraucht(engine, `creature-effect:${c.id}`)).length * 50;
  const weg = (vicBereit(engine, pi) && alteTokens(engine, pi) ? 1 : 0) + (tokens(engine, pi).length ? anzahl(hand(engine, pi), PIRANHA) : 0);
  return biss + (weg ? 80 * liegt(engine, pi, SPEWER).filter(c => !verbraucht(engine, `pollution_spewer:${c.id}`)).length : 0);
}
/** Piranha (50) und Spewer (80): was fällt, sonst der Hero, der am ehesten fällt, oder eine wichtige Creature. */
function einzelZiel(engine, pi, s, erlaubt = () => true) {
  const rest = kleinSchaden(engine, pi) + (engine.gs.currentPhase <= ACTION && hand(engine, pi).includes(PYRO) ? 100 : 0);
  return stand(engine, pi).filter(erlaubt).map(z => ({ z, w: trefferWert(z, s, z.letzter) + (z.art === 'hero' && s < z.hp ? 8 * (1 - Math.min(1, z.hp / 400)) + (z.hp <= Math.max(s, rest) ? 25 : 0) : 0) })).filter(x => x.w > 0).sort((a, b) => b.w - a.w)[0]?.z || null;
}
/** Pyroblast: die wertvollen Ziele, bestes zuerst — ein weiteres nur, wenn es mehr bringt, als sein Token kostet. */
function pyroWahl(engine, pi, erlaubt = () => true, max = freiePlaetze(engine, pi)) {
  const l = stand(engine, pi).filter(erlaubt).map(z => ({ z, w: trefferWert(z, 100, z.letzter) })).sort((a, b) => b.w - a.w), wahl = [];
  let wert = 0;
  for (const x of l) {
    if (wahl.length >= max) break;
    const preis = tokenPreis(engine, pi, wahl.length + 1) - tokenPreis(engine, pi, wahl.length);
    if (x.w <= (wahl.length ? Math.max(10, preis) : 10)) break;                                                                        // das erste Ziel lohnt immer: die Action verfiele sonst
    wahl.push(x.z); wert += wahl.length > 1 ? x.w - preis : Math.max(10, x.w - preis);
  }
  return { ziele: wahl, wert };
}
const ascended = (engine, z) => z.art === 'hero' && hasCardType(db(engine, spieler(engine, z.owner).heroes[z.heroIdx].name) || {}, 'Ascended Hero');
/** Eraser Beam: { z, w } — nie ein Ziel, das auch so zu besiegen wäre (außer es ist ein Ascended Hero oder der letzte Hero). */
function eraserZiel(engine, pi, erlaubt = () => true) {
  const sonst = Math.max(120, kleinSchaden(engine, pi) + (hand(engine, pi).includes(PYRO) ? 100 : 0));
  return stand(engine, pi).filter(erlaubt).map(z => {
    if (z.letzter) return { z, w: 2000 };
    if (ascended(engine, z)) return { z, w: 260 + 120 * z.g + 0.1 * z.hp };
    if (z.hp <= sonst) return { z, w: 0 };
    return { z, w: z.art === 'hero' ? 90 + 130 * z.g + 0.15 * Math.min(400, z.hp) : z.e >= 60 ? 40 + Math.min(120, z.e) : 0 };
  }).filter(x => x.w > 0).sort((a, b) => b.w - a.w)[0] || null;
}
/** Goldify: gegnerische Creature, die etwas einbringt. `klein` = nur Level 0–1 (als Zusatzaktion). */
function goldifyZiel(engine, pi, klein, erlaubt = () => true) {
  const lv = (z) => { const c = (engine.cardInstances || []).find(x => x.id === z.id); try { return engine.kreaturLevelJetzt(c) || 0; } catch { return db(engine, c?.name)?.level || 0; } };   // stufe-ok: Creature auf dem Brett
  return stand(engine, pi).filter(z => z.art === 'creature' && erlaubt(z) && (!klein || lv(z) <= 1)).map(z => ({ z, w: trefferWert(z, 9999) + 8 * lv(z) })).sort((a, b) => b.w - a.w)[0] || null;
}

// ── Rain of Death ────────────────────────────────────────────────────────────

const SCHULEN = ['Destruction Magic', 'Decay Magic', 'Magic Arts', 'Support Magic', 'Summoning Magic', 'Fighting'];
/** Was verliert diese Seite, wenn alle ihre Abilities außer den Starting Abilities verschwinden? */
function zusatzVerlust(engine, seite) {
  const ps = spieler(engine, seite), danach = {}, vorher = {};
  let w = 0, zahl = 0;
  (ps.heroes || []).forEach((h, hi) => {
    if (!h?.name) return;
    const weg = zusatzAbilities(engine, seite, hi);
    zahl += weg.length;
    (ps.abilityZones?.[hi] || []).forEach((z, slot) => {
      if (!z?.length) return;
      const n = z[0], k = weg.filter(c => c.zone === 'ability' && c.zoneSlot === slot).length, rest = z.length - k;
      if (!lebt(h)) { w += 2 * k; return; }
      if (SCHULEN.includes(n)) { vorher[n] = Math.max(vorher[n] || 0, z.length); danach[n] = Math.max(danach[n] || 0, rest); w += 6 * k; return; }
      if (!k) return;
      const wert = loadCardEffect(n)?.cpuMeta?.engineValue || 0;                                                                       // Divinity 120 je Stufe
      w += 8 * k + (wert ? wert * k : n === MINING ? 26 * k : 2.5 * Math.max(0, Ertragsbuch.abilityErtrag(n, z.length) - Ertragsbuch.abilityErtrag(n, rest)));
    });
  });
  for (const n of Object.keys(vorher)) if (danach[n] < vorher[n]) w += Math.min(150, 420 * Ertragsbuch.schulBedarf(engine, seite, n, danach[n], vorher[n]));   // Spells, die niemand mehr wirken kann
  return { w, zahl };
}
function rodBilanz(engine, pi) {
  if (erstrunde(engine, pi)) return 0;
  const g = zusatzVerlust(engine, engine.opponentOf(pi)), e = zusatzVerlust(engine, pi), k = Math.max(0, g.zahl - e.zahl);
  return g.zahl ? g.w - e.w - tokenPreis(engine, pi, k) : 0;
}

// ── Was ist ein Spell als Action jetzt wert? ─────────────────────────────────

const beleben = (engine, pi, n) => { const h = heroVon(engine, pi, n); if (!h?.name || h.hp > 0) return false; try { return engine.canReviveHero ? !!engine.canReviveHero(h) : true; } catch { return false; } };
function actionWert(engine, pi, n) {
  switch (n) {
    case PYRO: return verbraucht(engine, `pyroblast:${pi}`) ? 0 : pyroWahl(engine, pi).wert;
    case ERASER: { const z = eraserWeg(engine, pi) || freiePlaetze(engine, pi) < 3 ? null : eraserZiel(engine, pi); return z ? z.w - tokenPreis(engine, pi, 3) : 0; }
    case ROD: return rodBilanz(engine, pi);
    case RAIN: {
      const k = [...(engine.cardInstances || [])].filter(c => c && c.zone === 'support' && !c.faceDown && (c.controller ?? c.owner) === pi && c.name !== TOKEN && engine.zaehltAlsCreature(c)).length;
      return !k || verbraucht(engine, `rain-of-arrows:${pi}`) ? 0 : stand(engine, pi).reduce((s, z) => s + trefferWert(z, 30 * k, z.letzter), 0) - 12;
    }
    case REINC: {
      if (freiePlaetze(engine, pi) < 2) return 0;
      const b = [[VICTORICA, 170], [COOLDIN, 160], [INGO, 110]].find(([h]) => beleben(engine, pi, h) && !heroVon(engine, pi, h).reincarnationRevived);
      return b ? b[1] - tokenPreis(engine, pi, 2) : 0;
    }
    case GOLDIFY: { const z = freiePlaetze(engine, pi) ? goldifyZiel(engine, pi, false) : null; return z ? z.w - tokenPreis(engine, pi, 1) : 0; }
    default: return 0;
  }
}
const LOHNT = { [PYRO]: 8, [ERASER]: 40, [ROD]: 30, [RAIN]: 8, [REINC]: 40, [GOLDIFY]: 15 };
const lohnt = (engine, pi, n) => actionWert(engine, pi, n) >= LOHNT[n];
/** Spells auf der Hand, die jetzt jemand wirken kann und die sich lohnen. */
const actionsBereit = (engine, pi) => [...new Set(hand(engine, pi))].filter(n => ACTIONS.includes(n) && wirker(engine, pi, n).length && lohnt(engine, pi, n));
const actionFehlt = (engine, pi) => engine.gs.currentPhase === MAIN1 && !erstrunde(engine, pi) && !actionsBereit(engine, pi).length;
/** Eraser Beam muss der einzige Spell des Zuges sein: dann wartet jeder andere. */
const eraserGeplant = (engine, pi) => engine.gs.currentPhase <= ACTION && !erstrunde(engine, pi) && hand(engine, pi).includes(ERASER) && spieler(engine, pi)._eraserBeamPriorSpellTurn !== engine.gs.turn
  && wirker(engine, pi, ERASER).length > 0 && lohnt(engine, pi, ERASER) && actionWert(engine, pi, ERASER) >= Math.max(0, ...[ROD, REINC].filter(n => hand(engine, pi).includes(n) && wirker(engine, pi, n).length).map(n => actionWert(engine, pi, n)));

// ── Abilities ────────────────────────────────────────────────────────────────

const kannAnlegen = (engine, pi, hi, n) => { try { return hi >= 0 && lebt(spieler(engine, pi).heroes[hi]) && !spieler(engine, pi).abilityGivenThisTurn?.[hi] && !!engine.canAttachAbilityToHero(pi, n, hi); } catch { return false; } };
/** An welchen Hero gehört diese Ability jetzt? -1 = noch nicht, `null` = keine Meinung. */
function abilityHeld(engine, pi, n) {
  const c = idx(engine, pi, COOLDIN), v = idx(engine, pi, VICTORICA), g = idx(engine, pi, INGO), da = anzahl(hand(engine, pi), n), fehlt = (hi) => (hi >= 0 && lebt(spieler(engine, pi).heroes[hi]) ? 3 - stufe(engine, pi, hi, n) : 0);
  const geht = (l) => l.find(i => kannAnlegen(engine, pi, i, n) && stufe(engine, pi, i, n) < 3) ?? -1;
  if (n === MINING) {
    if (kannAnlegen(engine, pi, v, n) && fehlt(v)) return v;
    return da > fehlt(v) ? geht([c, g]) : -1;                                                                                          // Victorica fertig oder besiegt: Reserve
  }
  if (n === ALCHEMY || n === LEADERSHIP) {
    if (n === LEADERSHIP && hand(engine, pi).includes(ALCHEMY) && lebt(spieler(engine, pi).heroes[c]) && stufe(engine, pi, c, ALCHEMY) < 3 && kannAnlegen(engine, pi, c, ALCHEMY)) return da > fehlt(c) ? geht([g]) : -1;   // je Zug eine Ability: Alchemy zuerst (gemessen: die Potions tragen das Deck)
    if (kannAnlegen(engine, pi, c, n) && fehlt(c)) return c;
    return da > fehlt(c) ? geht([g]) : -1;
  }
  return null;
}
const nochAnzulegen = (engine, pi) => [...new Set(hand(engine, pi))].some(n => hasCardType(db(engine, n) || {}, 'Ability') && (abilityHeld(engine, pi, n) ?? -1) >= 0);

// ── Golden Ankh ──────────────────────────────────────────────────────────────

/** Wen holt Golden Ankh für diesen Zug zurück? { hi, w } oder `null`. */
function ankhZiel(engine, pi) {
  const l = [], v = idx(engine, pi, VICTORICA), c = idx(engine, pi, COOLDIN), main1 = engine.gs.currentPhase === MAIN1;
  if (main1 && beleben(engine, pi, VICTORICA)) {
    const ohne = Math.max(0, ...actionsBereit(engine, pi).map(n => actionWert(engine, pi, n))), mit = Math.max(0, ...[...new Set(hand(engine, pi))].filter(n => ACTIONS.includes(n) && stufeReicht(engine, pi, v, n) && lohnt(engine, pi, n)).map(n => actionWert(engine, pi, n)));
    l.push({ hi: v, w: mit - ohne + (alteTokens(engine, pi) ? 8 + 16 * Math.min(2, liegt(engine, pi, SPEWER).length) : 0) });
  }
  if (beleben(engine, pi, COOLDIN)) {
    const ld = stufe(engine, pi, c, LEADERSHIP), al = stufe(engine, pi, c, ALCHEMY), potions = (spieler(engine, pi).potionDeck || []).length;
    l.push({ hi: c, w: [0, 4, 15, 32][Math.min(3, ld)] * (hand(engine, pi).length >= 3 ? 1 : 0.5) + (potions ? [0, 0, gold(engine, pi) >= 14 ? 16 : 0, 28][Math.min(3, al)] : 0) + (!eigeneArea(engine, pi) && !main1 ? 6 : 0) });
  }
  return l.filter(x => x.w >= 35).sort((a, b) => b.w - a.w)[0] || null;
}

// ── Hand und Suche ───────────────────────────────────────────────────────────

/** Spewer jetzt spielbar und mit Platz? Dann kommt er vor jedem Entfernen eines Tokens. */
const spewerZuerst = (engine, pi) => engine.gs.currentPhase === MAIN1 && hand(engine, pi).includes(SPEWER) && gold(engine, pi) >= (db(engine, SPEWER)?.cost || 10) && freiePlaetze(engine, pi) > 0 && !spieler(engine, pi).itemLocked;
/** Behalte-Wert einer Handkarte; `schon` = weitere Kopien davor. */
function handWert(engine, pi, n, schon = 0) {
  const vl = lebt(heroVon(engine, pi, VICTORICA)), cl = lebt(heroVon(engine, pi, COOLDIN)), H = hand(engine, pi), g = gold(engine, pi), fehlt = (held, a) => (lebt(heroVon(engine, pi, held)) ? 3 - stufe(engine, pi, idx(engine, pi, held), a) : 0);
  switch (n) {
    case PYRO: return 84 - 22 * schon;
    case PIRANHA: return (tokens(engine, pi).length || H.includes(PYRO) ? 76 : 52) - 12 * schon;
    case SPEWER: return 66 - 20 * schon;
    case ERASER: return eraserWeg(engine, pi) ? 1 : 74 - 70 * schon;
    case ROD: return rodBilanz(engine, pi) >= 30 ? 82 : 28;
    case RAIN: return (vl ? 40 : 14) - 20 * schon;
    case REINC: return !vl || !cl ? 76 : 50;
    case GOLDIFY: return 30;
    case FIRE: return giftWeg(engine, pi) ? 1 : vl ? 66 : 26;
    case GWEN: return 9; case WINGS: return 8 - schon; case MIRROR: return 30 - 18 * schon;
    case ANKH: return (!vl || (!cl && (stufe(engine, pi, idx(engine, pi, COOLDIN), LEADERSHIP) >= 2 || stufe(engine, pi, idx(engine, pi, COOLDIN), ALCHEMY) >= 3)) ? 48 : 16) - 24 * schon;
    case GLOVE: return (g >= 10 ? 62 : 54) - 26 * schon; case WHEELS: return (g >= 10 ? 62 : 52) - 28 * schon;
    case SHARD: return 34 - 20 * schon; case GEAR: return 30 - 16 * schon;
    case TEA: return ((spieler(engine, pi).heroes || []).some(h => lebt(h) && ['burned', 'poisoned', 'frozen', 'stunned', 'negated'].some(s => h.statuses?.[s])) ? 52 : 24) - 16 * schon;
    case MINING: return schon < fehlt(VICTORICA, n) ? (stufe(engine, pi, idx(engine, pi, VICTORICA), n) < 2 ? 64 : 48) - 6 * schon : 8;
    case ALCHEMY: case LEADERSHIP: return schon < fehlt(COOLDIN, n) ? 52 - 6 * schon : 15 - 4 * schon;
    default: return hasCardType(db(engine, n) || {}, 'Potion') ? 58 : 34 - 8 * schon;
  }
}
/** Handkarten vom entbehrlichsten bis zum wertvollsten: [{ i, n, w }]. */
function sortiert(engine, pi, erlaubt) {
  const gesehen = {};
  return hand(engine, pi).map((n, i) => ({ n, i, w: handWert(engine, pi, n, (gesehen[n] = (gesehen[n] ?? -1) + 1)) })).filter(x => !erlaubt || erlaubt.includes(x.i)).sort((a, b) => a.w - b.w || b.i - a.i);
}
function tausch(engine, pi, lv, erlaubt) {
  const grenze = (lv >= 3 ? 46 : 42) + (actionFehlt(engine, pi) ? 12 : 0);
  return sortiert(engine, pi, erlaubt).filter(x => x.w < grenze).slice(0, [1, 1, 3, 5][lv] || 1);
}
function suchWert(engine, pi, n) {
  const H = hand(engine, pi), da = anzahl(H, n), t = tokens(engine, pi).length, fehltAction = actionFehlt(engine, pi), kann = () => wirker(engine, pi, n).length > 0;
  switch (n) {
    case PYRO: return da ? 20 : fehltAction && kann() ? 66 + Math.min(60, 0.5 * Math.max(0, actionWert(engine, pi, n))) : 62;
    case PIRANHA: return (t ? 80 + 9 * Math.min(4, t) : H.includes(PYRO) ? 70 : 36) - 36 * da;
    case SPEWER: return (gold(engine, pi) >= 10 ? (t ? 86 : 58) : 46) - 34 * (da + liegt(engine, pi, n).length);
    case ERASER: { const w = da || eraserWeg(engine, pi) || !kann() ? 0 : actionWert(engine, pi, n); return w >= 40 ? 96 + 0.15 * Math.min(320, w) : eraserWeg(engine, pi) || da ? 0 : 34; }
    case ROD: { const w = da || !kann() ? 0 : actionWert(engine, pi, n); return w >= 40 ? 72 + 0.3 * Math.min(200, w) : 4; }
    case REINC: return !da && kann() && actionWert(engine, pi, n) >= 40 ? 118 : 24;
    case RAIN: return !da && kann() && fehltAction ? Math.min(100, 30 + 0.6 * Math.max(0, actionWert(engine, pi, n))) : 14;
    case FIRE: return da || giftWeg(engine, pi) ? 0 : kann() && !erstrunde(engine, pi) ? 64 + 5 * Math.min(6, stand(engine, pi).length) : 30;
    case MINING: return !da && lebt(heroVon(engine, pi, VICTORICA)) && kannAnlegen(engine, pi, idx(engine, pi, VICTORICA), n) && stufe(engine, pi, idx(engine, pi, VICTORICA), n) < 2 ? 68 : 6;
    case WHEELS: return !da && gold(engine, pi) >= 10 && H.length <= 3 && !verbraucht(engine, `wheels:${pi}`) ? 74 : 24;
    case GLOVE: case WINGS: case GWEN: return 0;
    default: return Math.min(36, handWert(engine, pi, n, da) - 20);
  }
}

// ── Shard of Chaos ───────────────────────────────────────────────────────────

const typ = (engine, n) => { const c = db(engine, n) || {}; return hasCardType(c, 'Creature') && !hasCardType(c, 'Artifact') || ['Spell', 'Attack'].includes(c.cardType) ? 'Attack/Spell/Creature' : /Hero$/.test(c.cardType || '') ? 'Hero' : c.cardType; };
/** Welche Handkarten tauscht Shard of Chaos gegen bessere aus der Ablage? { plan: [{ i, n, fuer }], gewinn } */
function shardPlan(engine, pi, erlaubt) {
  const rest = ablage(engine, pi).slice(), plan = [], da = hand(engine, pi).slice();
  let gewinn = 0;
  const ohneShard = sortiert(engine, pi, erlaubt).filter(x => x.n !== SHARD);
  for (const x of ohneShard) {
    if (plan.length >= 3) break;
    const b = [...new Set(rest)].filter(m => m !== x.n && typ(engine, m) === typ(engine, x.n)).map(m => ({ m, w: handWert(engine, pi, m, anzahl(da, m)) })).sort((a, c) => c.w - a.w)[0];
    if (!b || b.w - x.w < 15) continue;
    plan.push({ i: x.i, n: x.n, fuer: b.m }); gewinn += b.w - x.w; rest.splice(rest.indexOf(b.m), 1); da.push(b.m);
  }
  return { plan, gewinn };
}

// ── Vertrag ──────────────────────────────────────────────────────────────────

/** Eine Piranha jetzt nähme Victorica den einzigen alten Token weg, obwohl gleich neue kommen: dann lieber nach der Action. */
const piranhaWartet = (engine, pi) => engine.gs.currentPhase === MAIN1 && vicBereit(engine, pi) && alteTokens(engine, pi) === 1 && tokens(engine, pi).length === 1 && freiePlaetze(engine, pi) > 0 && [PYRO, ERASER].some(n => actionsBereit(engine, pi).includes(n));

function veto(engine, pi, a) {
  const n = a?.cardName;
  if (!spieler(engine, pi) || !n || idx(engine, pi, VICTORICA) < 0) return false;
  switch (a.art) {
    case 'karte':
      if (n === PIRANHA) return spewerZuerst(engine, pi) || piranhaWartet(engine, pi);
      if (a.zusatz && engine.gs.currentPhase === MAIN1 && db(engine, n)?.cardType === 'Spell' && n !== ERASER && eraserGeplant(engine, pi)) return true;
      if (n === GOLDIFY && a.zusatz) { const z = goldifyZiel(engine, pi, true); return !z || z.w - tokenPreis(engine, pi, 1) < 10; }
      return ACTIONS.includes(n) && !lohnt(engine, pi, n);
    case 'heldEffekt': return n === VICTORICA && spewerZuerst(engine, pi);
    case 'faehigkeitAnlegen': { const h = abilityHeld(engine, pi, n); return h !== null && a.heroIdx !== h; }
    case 'faehigkeit': {
      const st = stufe(engine, pi, a.heroIdx, n);
      if (n === ALCHEMY) return st === 1 && hand(engine, pi).includes(SPEWER) && gold(engine, pi) - 8 < (db(engine, SPEWER)?.cost || 10);
      return n === LEADERSHIP && (nochAnzulegen(engine, pi) || !tausch(engine, pi, st || 1).length);
    }
    case 'artefakt':
      if (n === ANKH) return !ankhZiel(engine, pi);
      if (n === SHARD) return shardPlan(engine, pi).gewinn < 40;
      return n === WHEELS && nochAnzulegen(engine, pi);
    case 'trank':
      if (n === RESUS) return !beleben(engine, pi, VICTORICA) && !beleben(engine, pi, COOLDIN) && lebende(engine, pi).length > 1;
      return n === ELIXIR && !gwenLiegt(engine, pi) && hand(engine, pi).length + 2 > Math.max(1, HANDLIMIT - tokens(engine, pi).length) + 1;
    default: return false;
  }
}

function vorrang(engine, pi, a) {
  const n = a?.cardName;
  if (idx(engine, pi, VICTORICA) < 0) return 0;
  switch (a?.art) {
    case 'karte': {
      if (engine.gs.currentPhase !== ACTION || !ACTIONS.includes(n)) return 0;
      const w = actionWert(engine, pi, n) - 10 * wisdom(engine, pi, a.heroIdx ?? 0, n);
      return lohnt(engine, pi, n) ? 2 + Math.max(0, w) / 100 : 0;
    }
    case 'faehigkeitAnlegen': return a.heroIdx === abilityHeld(engine, pi, n) ? 1 : 0;
    case 'faehigkeit': return n === LEADERSHIP ? 3 : n === ALCHEMY ? 5 : 0;
    case 'heldEffekt': return n === VICTORICA && alteTokens(engine, pi) ? 9 : 0;
    case 'kreaturEffekt': return n === PIRANHA && !erstrunde(engine, pi) ? 5 : 0;
    case 'trank': return n === RESUS ? 8 : n === MAGPOT ? 6 : n === ELIXIR ? 5 : 0;
    case 'artefakt': return n === ANKH ? (ankhZiel(engine, pi) ? 10 : 0) : n === SPEWER ? (tokens(engine, pi).length ? 9 : 6.5) : n === GLOVE ? (actionFehlt(engine, pi) ? 8 : 6) : n === WHEELS ? 7 : n === SHARD ? 5 : 0;
    default: return 0;
  }
}

function antwort(engine, pi, pd) {
  const art = pd?.type, titel = pd?.title || '';
  if (idx(engine, pi, VICTORICA) < 0) return undefined;
  if (art === 'optionPicker') {
    if (titel === WHEELS) return (pd.options || []).some(o => o.id === 'draw4') ? { optionId: 'draw4' } : undefined;
    if (titel === REINC) return (pd.options || []).some(o => o.id === 'revive') && lohnt(engine, pi, REINC) ? { optionId: 'revive' } : undefined;
    return undefined;
  }
  const waehle = (l) => (l.length ? { selectedCards: l.map(x => ({ cardName: x.n, handIndex: x.i })) } : { cancelled: true });
  if (art === 'handPick' && titel.startsWith('Leadership Lv')) return waehle(tausch(engine, pi, Number(titel.slice(-1)) || 1, pd.eligibleIndices).slice(0, pd.maxSelect || 1));
  if (art === 'handPick' && titel === SHARD) { const l = shardPlan(engine, pi, pd.eligibleIndices).plan.slice(0, pd.maxSelect || 3); return l.length ? waehle(l) : undefined; }
  if (art === 'forceDiscard') { const x = sortiert(engine, pi, pd.eligibleIndices)[0]; return x ? { cardName: x.n, handIndex: x.i } : undefined; }
  const namen = (pd?.cards || []).map(c => c?.name).filter(Boolean);
  if (!namen.length) return undefined;
  const nimm = (name) => { const c = pd.cards.find(x => x.name === name); return c ? { cardName: c.name, ...(c.source ? { source: c.source } : {}) } : undefined; };
  if (titel.startsWith(`${SHARD} — Retrieve`)) {
    const da = hand(engine, pi).slice(), rest = namen.slice(), wahl = [];
    while (rest.length && wahl.length < (pd.selectCount || 1)) { const b = rest.map((m, i) => ({ m, i, w: handWert(engine, pi, m, anzahl(da, m)) })).sort((x, y) => y.w - x.w)[0]; wahl.push(b.m); da.push(b.m); rest.splice(b.i, 1); }
    return art === 'cardGalleryMulti' ? { selectedCards: wahl } : art === 'cardGallery' ? nimm(wahl[0]) : undefined;
  }
  if (art === 'cardGallery' && (titel === GLOVE || titel === MAGPOT)) return nimm([...new Set(namen)].sort((x, y) => suchWert(engine, pi, y) - suchWert(engine, pi, x))[0]);
  return undefined;
}

function ziel(engine, pi, { validTargets, config } = {}) {
  const titel = config?.title || config?.source || '', l = (validTargets || []).filter(x => x && !x.ineligible && !x.wirkungslos);
  if (idx(engine, pi, VICTORICA) < 0) return undefined;
  const finde = (z) => z && l.find(t => Treffer.passt(t, z)), erlaubt = (z) => !!finde(z), id = (z) => { const t = finde(z); return t ? [t.id] : undefined; };
  const eigener = (hi) => { const t = l.find(x => x.type === 'hero' && x.owner === pi && x.heroIdx === hi); return t ? [t.id] : undefined; };
  switch (titel) {
    case PYRO: { const w = pyroWahl(engine, pi, erlaubt, Math.min(freiePlaetze(engine, pi), config.max || config.maxTotal || 9)).ziele; return w.length ? w.map(z => finde(z).id) : undefined; }
    case ERASER: return id(eraserZiel(engine, pi, erlaubt)?.z);
    case PIRANHA: return id(einzelZiel(engine, pi, 50, erlaubt));
    case SPEWER: return id(einzelZiel(engine, pi, 80, erlaubt));
    case GOLDIFY: return id(goldifyZiel(engine, pi, engine.gs.currentPhase !== ACTION, erlaubt)?.z);
    case ANKH: return eigener(ankhZiel(engine, pi)?.hi);
    case RESUS: case `${REINC} — Revive Hero`: return eigener(idx(engine, pi, VICTORICA)) || eigener(idx(engine, pi, COOLDIN)) || eigener(idx(engine, pi, INGO));
    default: return undefined;
  }
}

const abwurfWert = (engine, pi, n) => (idx(engine, pi, VICTORICA) < 0 ? 0 : Math.round(handWert(engine, pi, n, Math.max(0, anzahl(hand(engine, pi), n) - 1)) - 46));

module.exports = {
  name: 'pollution',
  gilt, veto, vorrang, antwort, ziel, abwurfWert,
  beansprucht: (engine, pi, pd) => antwort(engine, pi, pd) !== undefined,
  // Bausteine (Tests)
  tokenPreis, trefferWert, pyroWahl, eraserZiel, einzelZiel, rodBilanz, zusatzVerlust, actionWert, abilityHeld, ankhZiel, handWert, suchWert, shardPlan,
};
