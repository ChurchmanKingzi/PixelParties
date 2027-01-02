// ═══════════════════════════════════════════
//  CPU-LEITPLANKE: Horned Demons und Phoenix-Spells (Structure Deck „Hellfire Battery": Tempeste, Baaliel, Thalia; gilt für jedes Deck mit Baaliel, drei Horned Demons und acht Schadenszaubern)
//
//  Mit dem Spielgestalter abgestimmt, 2.1.2027:
//   · „Idealerweise wird jede Runde ein Horned Demon ausgespielt, das ist der Motor des Decks": Brilliant Idea holt zuerst einen, solange keiner auf der Hand ist und Baaliel Platz hat.
//   · Baaliels Support Zones bleiben für Demons frei: Shields gehen an Tempeste und Thalia, Smug Coin nur an Baaliel, und erst, wenn er wenig HP hat.
//   · Demons besiegen, was sie können (Hero vor Creature), sonst den Hero, der zusammen mit dem Spell dieser Runde fällt. Nie eigene Ziele.
//   · Destruction Magic: Baaliel zuerst auf 3 (Phoenix-Spells), dann Thalia als Ersatz (Tempeste mindert ihren Rückstoß), dann Tempeste.
//   · Victory Phoenix Cannon mit Folgezauber (Phoenix Tackle vor Burning Finger); allein ist erlaubt, gerade für Kills. Leadership mischt nur Überzähliges weg, nie das letzte Kombo-Teil.
//   · Laser Volley auch gegen eine volle Hand, dann aber hinter der Phoenix-Kombo: jede abgeworfene Karte verschont ein Ziel.
//   · Gold: Angry Cheese (100 Schaden an einem eigenen Hero, mit Tempeste kostet das die anderen nichts) und Magnetic Glove suchen wie Brilliant Idea; Wheels füllt eine kleine Hand.
//   · Booby Trap und Fireshield immer auslösen. Ausnahme Booby Trap: Ein anderer Angreifer, der an ihr sterben würde, kommt in diesem Zug noch — dann wartet sie manchmal (Zufall, damit Spieler das nicht ausnutzen).
// ═══════════════════════════════════════════

'use strict';

const Treffer = require('./_treffer-plan');
const { loadCardEffect } = require('./_loader');

const BAALIEL = 'Baaliel, the Demon General', THALIA = 'Thalia, the Fun Fairy', TEMPESTE = 'Tempeste, the Weather Fairy', DEMON = 'Horned Demon';
const FINGER = 'Burning Finger', TACKLE = 'Phoenix Tackle', CANNON = 'Victory Phoenix Cannon', HAMMER = 'Magic Hammer', PIERCER = 'Piercer of Heavens';
const FIREBALL = 'Fireball', EXPLOSION = 'Explosion', OIL = 'Boiling Oil', LASER = 'Laser Volley';
const IDEA = 'Brilliant Idea', HASTE = 'Haste', CHAIN = 'Supply Chain', DM = 'Destruction Magic', FRIENDSHIP = 'Friendship', LEADERSHIP = 'Leadership';
const TRAP = 'Booby Trap', BOULDER = 'Rolling Boulder', FIRESHIELD = 'Fireshield', DEATH = 'Shield of Death', LIFE = 'Shield of Life', COIN = 'Smug Coin', WHEELS = 'Wheels', JUICE = 'Juice', CHEESE = 'Angry Cheese', GLOVE = 'Magnetic Glove';
const SCHADEN = [FINGER, TACKLE, CANNON, HAMMER, PIERCER, FIREBALL, EXPLOSION, OIL, LASER], ZUG = [IDEA, HASTE, CHAIN];
/** Was kostet es, diese Karte zu verbrauchen? Bei gleichem Ergebnis nimmt der Plan die billigere. */
const PREIS = { [FINGER]: 4, [TACKLE]: 7, [OIL]: 6, [FIREBALL]: 9, [EXPLOSION]: 9, [HAMMER]: 12, [PIERCER]: 12, [CANNON]: 14, [LASER]: 15 };
const MAIN1 = 2, ACTION = 3, COIN_AB = 200;

const spieler = (engine, pi) => engine.gs.players[pi];
const hand = (engine, pi) => spieler(engine, pi)?.hand || [];
const deck = (engine, pi) => spieler(engine, pi)?.mainDeck || [];
const anzahl = (l, n) => (l || []).reduce((k, c) => k + (c === n ? 1 : 0), 0);
const db = (engine, n) => engine._getCardDB()[n];
const lebt = (h) => !!h?.name && h.hp > 0;
const handelt = (h) => lebt(h) && !['frozen', 'stunned', 'bound'].some(s => h.statuses?.[s]);
const lebende = (engine, pi) => (spieler(engine, pi).heroes || []).map((h, i) => i).filter(i => lebt(spieler(engine, pi).heroes[i]));
const stufe = (engine, pi, hi, n) => (spieler(engine, pi).abilityZones?.[hi] || []).find(z => z?.[0] === n)?.length || 0;
const frei = (engine, pi, hi) => (spieler(engine, pi).supportZones?.[hi] || []).slice(0, 3).filter(z => !(z || []).length).length;
const idx = (engine, pi, n) => (spieler(engine, pi).heroes || []).findIndex(h => h?.name === n && h.hp > 0);
const verbraucht = (engine, key) => engine.gs.hoptUsed?.[key] === engine.gs.turn;
const demons = (engine, pi) => (engine.cardInstances || []).filter(c => c && c.zone === 'support' && !c.faceDown && c.name === DEMON && (c.controller ?? c.owner) === pi);
const zaehler = (c) => c.counters?.demonCounter || 0;

function gilt(engine, pi) {
  const ps = engine.gs?.players?.[pi];
  if (!ps || !(ps.heroes || []).some(h => h?.name === BAALIEL)) return false;
  const l = [...(ps.mainDeck || []), ...(ps.hand || [])];
  return anzahl(l, DEMON) >= 3 && l.filter(n => SCHADEN.includes(n)).length >= 8;
}

// ── Destruction Magic und Wirker ─────────────────────────────────────────────

const anlegenFrei = (engine, pi, hi) => { try { return !spieler(engine, pi).abilityGivenThisTurn?.[hi] && !!engine.canAttachAbilityToHero(pi, DM, hi); } catch { return false; } };
/** Zu wem gehört die nächste Kopie? Baaliel bis 3, dann der stärkste Ersatz (Thalia vor Tempeste). -1 = noch liegen lassen */
function dmTraeger(engine, pi) {
  const b = idx(engine, pi, BAALIEL), rang = (i) => stufe(engine, pi, i, DM) * 10 + (spieler(engine, pi).heroes[i].name === THALIA ? 2 : spieler(engine, pi).heroes[i].name === TEMPESTE ? 0 : 1);
  const fehlt = b < 0 ? 0 : 3 - stufe(engine, pi, b, DM);
  if (fehlt > 0) {
    if (anlegenFrei(engine, pi, b)) return b;
    if (anzahl(hand(engine, pi), DM) <= fehlt) return -1;                                                                          // die nächste Kopie bleibt für ihn liegen
  }
  return lebende(engine, pi).filter(i => i !== b && stufe(engine, pi, i, DM) < 3 && anlegenFrei(engine, pi, i)).sort((x, y) => rang(y) - rang(x))[0] ?? -1;
}
function kannWirken(engine, pi, hi, n) {
  const cd = db(engine, n);
  if (!cd || !handelt(spieler(engine, pi).heroes[hi])) return false;
  try { return !!engine.heroMeetsLevelReq(pi, hi, cd); } catch { return false; }
}
/** Rückstoß, der bei diesem Hero wirklich ankommt (Tempeste nimmt ihren Mitstreitern 100 ab). */
const rueckstoss = (engine, pi, hi, s) => Math.max(0, s - Treffer.verringerung(engine, spieler(engine, pi), hi));
/** Was kostet der Rückstoß? Den letzten Hero nie, einen anderen nur für sehr viel. */
function rueckPreis(engine, pi, hi, s, schon = 0) {
  const r = rueckstoss(engine, pi, hi, s), hp = spieler(engine, pi).heroes[hi].hp - schon;
  if (r >= hp) return lebende(engine, pi).length === 1 ? 9999 : 190;
  return r * (hp - r <= 100 ? 0.45 : 0.22);
}
const TREFFER1 = { [FINGER]: [0, 100, 150, 200], [TACKLE]: [0, 100, 200, 300] };
const RUECK1 = [0, 50, 100, 150];
/** Die Heroes, die diesen Spell wirken können, der beste zuerst: höchste Destruction Magic, dann wem der Rückstoß am wenigsten tut. */
const wirker = (engine, pi, n) => lebende(engine, pi).filter(i => kannWirken(engine, pi, i, n)).sort((a, b) => stufe(engine, pi, b, DM) - stufe(engine, pi, a, DM) || rueckstoss(engine, pi, a, 150) - rueckstoss(engine, pi, b, 150) || spieler(engine, pi).heroes[b].hp - spieler(engine, pi).heroes[a].hp);

// ── Der Schadensplan einer Runde ─────────────────────────────────────────────

/** Gegnerische Ziele samt fester Schadensverringerung `v`. */
function ziele(engine, pi) {
  return Treffer.stand(engine, pi).map(z => ({ ...z, v: z.art === 'hero' ? Treffer.verringerung(engine, spieler(engine, z.owner), z.heroIdx) : 0 }));
}
const an = (z, s) => Math.max(0, s - (z.v || 0));
const schlage = (l, treffer) => Treffer.schlage(l, treffer.map(([i, s]) => [i, an(l[i], s)]));
function einzel(l, s, roh = false) {
  let best = null;
  l.forEach((z, i) => { if (z.hp > 0) { const r = (roh ? Treffer.schlage : schlage)(l, [[i, s]]); if (!best || r.w > best.w) best = { ...r, i }; } });
  return best;
}
/** Bis zu `k` Ziele mit je `s` Schaden. */
function mehrere(l, k, s) {
  const wahl = l.map((z, i) => ({ i, w: z.hp > 0 ? schlage(l, [[i, s]]).w : -1 })).filter(x => x.w > 0).sort((a, b) => b.w - a.w).slice(0, k).map(x => x.i);
  return wahl.length ? { ...schlage(l, wahl.map(i => [i, s])), wahl } : null;
}
/** Laser Volley: der Gegner verschont mit jeder abgeworfenen Karte das Ziel, an dem ihm am meisten liegt. */
function salve(engine, pi, l) {
  let karten = hand(engine, engine.opponentOf(pi)).length, w = 0;
  const reihe = l.map((z, i) => ({ i, w: z.hp > 0 ? schlage(l, [[i, 200]]).w : 0 })).filter(x => x.w > 0).sort((a, b) => b.w - a.w), treffer = [];
  for (const x of reihe) { if (karten > 0 && x.w > 12) { karten--; w += 14; } else treffer.push([x.i, 200]); }
  const r = schlage(l, treffer);
  return { w: w + r.w, ziele: r.ziele };
}
/** Bester Folgezauber der Cannon: { n, i, w } (Rückstoß von Cannon und Tackle abgezogen) oder null. */
function folge(engine, pi, hi, l, H) {
  const lv = Math.max(1, Math.min(3, stufe(engine, pi, hi, DM)));
  let best = null;
  for (const n of [TACKLE, FINGER]) {
    if (!H.includes(n) || !l.some(z => z.hp > 0)) continue;
    const r = einzel(l, TREFFER1[n][lv]), eigen = n === TACKLE ? rueckstoss(engine, pi, hi, RUECK1[lv]) : 0;
    if (!r) continue;
    const w = r.w - PREIS[n] - (n === TACKLE ? rueckPreis(engine, pi, hi, RUECK1[lv]) : 0) - rueckPreis(engine, pi, hi, 200, eigen);
    if (!best || w > best.w) best = { n, i: r.i, w };
  }
  return best;
}
/** Bester Schadenszauber aus `H` gegen den Stand `l`: { w, n, hi, wahl, folge } oder null. */
function bester(engine, pi, l, H = hand(engine, pi)) {
  let best = null;
  const nimm = (x) => { if (x && (!best || x.w > best.w)) best = x; };
  for (const n of SCHADEN) {
    if (!H.includes(n) || !l.some(z => z.hp > 0) || (n === LASER && verbraucht(engine, `spell-played:${LASER}:${pi}`))) continue;
    for (const hi of (n === TACKLE || n === CANNON ? wirker(engine, pi, n) : wirker(engine, pi, n).slice(0, 1))) {
      const lv = Math.max(1, Math.min(3, stufe(engine, pi, hi, DM))), preis = PREIS[n] + (n === TACKLE ? rueckPreis(engine, pi, hi, RUECK1[lv]) : 0);
      if (n === CANNON) {
        l.forEach((z, i) => {
          if (z.hp <= 0) return;
          const r = schlage(l, [[i, 200]]), f = folge(engine, pi, hi, r.ziele, H);
          nimm({ w: r.w - preis + (f && f.w > 0 ? f.w : 0), n, hi, wahl: [i], folge: f && f.w > 0 ? f.n : null });
        });
        continue;
      }
      const r = n === LASER ? salve(engine, pi, l) : n === OIL ? schlage(l, l.map((_, i) => [i, 80])) : n === FIREBALL ? mehrere(l, 2, 150) : n === EXPLOSION ? mehrere(l, 3, 100)
        : einzel(l, n === HAMMER ? 300 : n === PIERCER ? 250 : TREFFER1[n][lv], n === PIERCER);
      if (r) nimm({ w: r.w - preis, n, hi, wahl: r.wahl || (r.i != null ? [r.i] : null) });
    }
  }
  return best;
}
const plan = (engine, pi, H) => (engine.gs.firstTurnProtectedPlayer === engine.opponentOf(pi) || spieler(engine, pi).damageLocked ? null : bester(engine, pi, ziele(engine, pi), H));
const aktionFrei = (engine) => engine.gs.currentPhase === MAIN1 || engine.gs.currentPhase === ACTION;
/** Die Ziele, die für eine Entscheidung überhaupt in Frage kommen: alle Heroes, dazu die wichtigsten Creatures (hält die Suche klein). */
const enge = (l) => { const h = l.filter(z => z.art === 'hero'), c = l.filter(z => z.art !== 'hero').sort((a, b) => b.e + b.nutzen - a.e - a.nutzen || a.hp - b.hp); return [...h, ...c.slice(0, 6)]; };
/** Ziel eines Demon-Schlags: was er besiegt, sonst was zusammen mit den übrigen Demons und dem Spell dieser Runde fällt. */
function demonZiel(engine, pi, s, erlaubt) {
  const alle = enge(ziele(engine, pi)), rest = demons(engine, pi).filter(c => zaehler(c) > 0 && !verbraucht(engine, `creature-effect:${c.id}`)).map(c => 50 * zaehler(c)).sort((a, b) => b - a);
  const k = rest.indexOf(s);
  if (k >= 0) rest.splice(k, 1);
  const spaeter = aktionFrei(engine) && !engine._inMctsSim;
  let best = null;
  alle.forEach((z, i) => {
    if (!erlaubt(z)) return;
    let r = schlage(alle, [[i, s]]), w = r.w, l = r.ziele;
    for (const t of rest) { const e = einzel(l, t); if (e) { w += e.w; l = e.ziele; } }
    if (spaeter) w += Math.max(0, bester(engine, pi, l)?.w || 0);
    if (!best || w > best.w) best = { w, z };
  });
  return best?.z || null;
}

// ── Karten ziehen und suchen ─────────────────────────────────────────────────

/** Hat Baaliel noch Platz für einen Demon? */
const demonPlatz = (engine, pi) => { const b = idx(engine, pi, BAALIEL); return b >= 0 && frei(engine, pi, b) > 0; };
/** Was fehlt am dringendsten? (Brilliant Idea) */
function suchWert(engine, pi, n) {
  const H = hand(engine, pi), da = anzahl(H, n), b = idx(engine, pi, BAALIEL), lv = Math.max(0, ...lebende(engine, pi).map(i => stufe(engine, pi, i, DM)));
  if (n === DEMON) return !da && demonPlatz(engine, pi) ? 130 : 12;
  if (n === DM) return lv === 0 ? (da ? 30 : 140) : b >= 0 && stufe(engine, pi, b, DM) + da < 3 ? 92 : b < 0 && lv + da < 3 ? 84 : 24;
  if (SCHADEN.includes(n)) {
    const jetzt = plan(engine, pi), mit = plan(engine, pi, [...H, n]), plus = aktionFrei(engine) ? Math.max(0, (mit?.w || 0) - Math.max(0, jetzt?.w || 0)) : 0;
    return (wirker(engine, pi, n).length ? 46 : 20) - 12 * da + 0.55 * plus + (n === LASER ? 6 : n === TACKLE && H.includes(CANNON) && !da ? 18 : n === CANNON && !da && (H.includes(TACKLE) || H.includes(FINGER)) ? 14 : 0);
  }
  if (n === CHAIN) return !da && H.length <= 3 ? 72 : 30;
  if (n === HASTE) return da ? 20 : 48;
  if (n === COIN) return b >= 0 && !da && spieler(engine, pi).heroes[b].hp <= COIN_AB && frei(engine, pi, b) && (spieler(engine, pi).gold || 0) >= 6 ? 78 : 10;
  return n === IDEA ? 8 : 22 - 8 * da;
}
/** Angry Cheese: der Hero, dem die 100 Schaden am wenigsten tun. -1 = zu teuer */
function cheeseHeld(engine, pi) {
  const ps = spieler(engine, pi), r = (i) => rueckstoss(engine, pi, i, 100);
  return lebende(engine, pi).filter(i => r(i) === 0 || ps.heroes[i].hp > 250).sort((a, b) => r(a) - r(b) || ps.heroes[b].hp - ps.heroes[a].hp)[0] ?? -1;
}
/** Der beste Zieh-Spell dieses Moments (nur einer je Zug ist gratis). */
function zugWahl(engine, pi) {
  const H = hand(engine, pi), D = new Set(deck(engine, pi));
  const wert = (n) => n === HASTE ? 62 : n === CHAIN ? 30 * Math.max(0, 7 - (H.length - 1)) : 26 + 0.55 * Math.max(0, ...[...D].map(x => suchWert(engine, pi, x)));
  return ZUG.filter(n => H.includes(n)).map(n => ({ n, w: wert(n) })).sort((a, b) => b.w - a.w)[0]?.n || null;
}
/** Thalias Friendship 2 lässt einen zweiten Support Spell zu (als Aktion), Tempestes Friendship 1 sperrt ihn. */
function freundschaft(engine, pi) {
  return lebende(engine, pi).filter(i => stufe(engine, pi, i, FRIENDSHIP) > 0).sort((a, b) => stufe(engine, pi, b, FRIENDSHIP) - stufe(engine, pi, a, FRIENDSHIP))[0] ?? -1;
}

/** Behalte-Wert einer Handkarte; `schon` = weitere Kopien davor. */
function handWert(engine, pi, n, schon = 0) {
  const H = hand(engine, pi), b = idx(engine, pi, BAALIEL), lvs = lebende(engine, pi).map(i => stufe(engine, pi, i, DM)), lv = Math.max(0, ...lvs), dmDa = anzahl(H, DM);
  if (SCHADEN.includes(n)) {
    const noetig = db(engine, n)?.level || 1, kombo = (n === CANNON && (H.includes(TACKLE) || H.includes(FINGER))) || ((n === TACKLE || n === FINGER) && H.includes(CANNON));   // stufe-ok: Aussicht auf die Stufe, nicht Spielbarkeit
    const grund = { [LASER]: 78, [CANNON]: 64, [TACKLE]: 68, [EXPLOSION]: 62, [FIREBALL]: 60, [HAMMER]: 60, [PIERCER]: 56, [OIL]: 54, [FINGER]: 50 }[n];
    const viele = Math.max(0, H.filter(x => SCHADEN.includes(x)).length - 4) * 3;
    return grund + (kombo && !schon ? 16 : 0) - 9 * schon - 14 * Math.max(0, noetig - lv - dmDa) - viele;
  }
  switch (n) {
    case DEMON: return b >= 0 ? 96 - (demonPlatz(engine, pi) ? 8 : 40) * schon : 4;
    case DM: return (lv === 0 ? 120 : b >= 0 && stufe(engine, pi, b, DM) + schon < 3 ? 86 : b < 0 && lv + schon < 3 ? 80 : lvs.length > 1 ? 52 : 14) - 8 * schon;
    case IDEA: return 80 - 24 * schon; case HASTE: return 72 - 24 * schon; case CHAIN: return (H.length >= 7 ? 54 : 74) - 24 * schon;
    case TRAP: return 52 - 18 * schon; case BOULDER: return 44 - 20 * schon; case FIRESHIELD: return 46 - 20 * schon; case JUICE: return 38 - 20 * schon;
    case GLOVE: return 62 - 20 * schon; case CHEESE: return 60 - 16 * schon;
    case DEATH: return 50 - 12 * schon; case LIFE: return 46 - 12 * schon; case COIN: return b >= 0 ? 52 : 12; case WHEELS: return ((spieler(engine, pi).gold || 0) >= 6 ? 60 : 44) - 24 * schon;
    default: return 40;
  }
}
function sortiert(engine, pi, erlaubt) {
  const gesehen = {};
  return hand(engine, pi).map((n, i) => ({ n, i, w: handWert(engine, pi, n, (gesehen[n] = (gesehen[n] ?? -1) + 1)) })).filter(x => !erlaubt || erlaubt.includes(x.i)).sort((a, b) => a.w - b.w || b.i - a.i);
}
const tausch = (engine, pi, lv, erlaubt) => sortiert(engine, pi, erlaubt).filter(x => x.w < 48).slice(0, [1, 1, 3, 5][lv] || 1);

// ── Booby Trap ───────────────────────────────────────────────────────────────

/** Kommt in diesem Zug noch ein Angreifer, der an Booby Trap sterben würde? (Creature mit offenem Zieleffekt; vor der Action Phase auch ein Hero) */
function angreiferKommt(engine, pi) {
  const gs = engine.gs, oi = engine.opponentOf(pi);
  if (gs.activePlayer !== oi) return false;
  const klein = (engine.cardInstances || []).some(c => c && c.zone === 'support' && !c.faceDown && (c.controller ?? c.owner) === oi && (c.counters?.currentHp ?? db(engine, c.name)?.hp ?? 999) <= 100
    && !c.counters?.negated && !c.counters?.frozen && !c.counters?.stunned && !verbraucht(engine, `creature-effect:${c.id}`) && !engine.beschwoerungsSchlaf?.(c)
    && (() => { const s = loadCardEffect(c.name); return !!s?.creatureEffect && !!s?.requiresTarget; })());
  return klein || (gs.currentPhase === MAIN1 && (spieler(engine, oi).heroes || []).some(h => handelt(h) && h.hp <= 100));
}
/** Stirbt der Angreifer selbst an der Falle? */
function trapTrifftTot(engine, pi, quelle) {
  const oi = engine.opponentOf(pi);
  return (engine.cardInstances || []).some(c => c && c.zone === 'support' && c.name === quelle && (c.controller ?? c.owner) === oi && (c.counters?.currentHp ?? db(engine, c.name)?.hp ?? 999) <= 100)
    || (spieler(engine, oi).heroes || []).some(h => lebt(h) && h.name === quelle && h.hp <= 100);
}
const WARTE = 0.5;

// ── Vertrag ──────────────────────────────────────────────────────────────────

function veto(engine, pi, a) {
  const n = a?.cardName, ps = spieler(engine, pi);
  if (!ps || !n) return false;
  switch (a.art) {
    case 'karte': {
      if (SCHADEN.includes(n)) { const w = wirker(engine, pi, n); return w.length > 0 && a.heroIdx !== w[0] && !(!engine._inMctsSim && [TACKLE, CANNON].includes(n) && plan(engine, pi)?.hi === a.heroIdx); }
      if (ZUG.includes(n) && a.zusatz) { const f = freundschaft(engine, pi); return (f >= 0 && a.heroIdx !== f) || n !== zugWahl(engine, pi); }
      return false;
    }
    case 'faehigkeitAnlegen': return n === DM && a.heroIdx !== dmTraeger(engine, pi);
    case 'faehigkeit': return n === LEADERSHIP && !tausch(engine, pi, stufe(engine, pi, a.heroIdx, n) || 1).length;
    case 'ausruesten': {
      const b = idx(engine, pi, BAALIEL);
      if (n === COIN) return b >= 0 ? a.heroIdx !== b || ps.heroes[b].hp > COIN_AB : (ps.heroes[a.heroIdx]?.hp || 0) > COIN_AB;
      if (a.heroIdx !== b || (n !== DEATH && n !== LIFE)) return false;
      return frei(engine, pi, b) <= anzahl(hand(engine, pi), DEMON) + anzahl(deck(engine, pi), DEMON);                                // Baaliels Zonen gehören den Demons
    }
    case 'artefakt': return n === CHEESE && (cheeseHeld(engine, pi) < 0 || hand(engine, pi).filter(x => SCHADEN.includes(x)).length >= 5);
    case 'kreaturEffekt': return n === DEMON && !Treffer.stand(engine, pi).length;
    default: return false;
  }
}

function vorrang(engine, pi, a) {
  const n = a?.cardName;
  switch (a?.art) {
    case 'karte': {
      if (engine.gs.currentPhase !== ACTION) return ZUG.includes(n) ? 2 : n === DEMON ? 3 : 0;
      const p = plan(engine, pi);
      if (p && p.w > 0) return n === p.n && a.heroIdx === p.hi ? 4 : 0;
      return ZUG.includes(n) ? (n === zugWahl(engine, pi) ? 3 : 2) : n === DEMON ? 1 : 0;                                            // kein Schaden möglich: die Aktion zieht wenigstens Karten
    }
    case 'faehigkeitAnlegen': return n === DM && a.heroIdx === dmTraeger(engine, pi) ? 1 : 0;
    case 'faehigkeit': return n === LEADERSHIP ? 3 : 0;
    case 'kreaturEffekt': return n === DEMON && Treffer.stand(engine, pi).length ? 5 : 0;
    case 'artefakt': return n === GLOVE ? 7 : n === WHEELS ? (hand(engine, pi).length <= 6 ? 6 : 0) : n === CHEESE ? (cheeseHeld(engine, pi) >= 0 ? 5 : 0) : 0;
    default: return 0;
  }
}

function antwort(engine, pi, pd) {
  const art = pd?.type, titel = pd?.title || '';
  if (art === 'confirm') {
    if (titel === TRAP && !pd._nutzlos) {
      const warten = !engine._inMctsSim && !trapTrifftTot(engine, pi, pd.showCard) && angreiferKommt(engine, pi) && Math.random() < WARTE;
      return warten ? { confirmed: false, cancelled: true } : { confirmed: true };
    }
    if (titel === FIRESHIELD && !pd._nutzlos) return { confirmed: true };
    if (titel === CANNON) {
      const b = wirkerDerCannon(engine, pi, pd.message), f = b >= 0 ? folge(engine, pi, b, ziele(engine, pi), hand(engine, pi)) : null;
      return f && f.w > 0 ? { confirmed: true } : { confirmed: false, cancelled: true };
    }
    return undefined;
  }
  if (art === 'handPick' && titel.startsWith('Leadership Lv')) {
    const l = tausch(engine, pi, Number(titel.slice(-1)) || 1, pd.eligibleIndices).slice(0, pd.maxSelect || 1);
    return l.length ? { selectedCards: l.map(x => ({ cardName: x.n, handIndex: x.i })) } : { cancelled: true };
  }
  if (art === 'forceDiscard') { const x = sortiert(engine, pi, pd.eligibleIndices)[0]; return x ? { cardName: x.n, handIndex: x.i } : undefined; }
  if (art !== 'cardGallery') return undefined;
  const karten = pd.cards || [], namen = [...new Set(karten.map(c => c?.name).filter(Boolean))];
  const nimm = (name) => { const c = karten.find(x => x.name === name); return c ? { cardName: c.name, ...(c.source ? { source: c.source } : {}) } : undefined; };
  if ((titel === IDEA || titel === CHEESE || titel === GLOVE) && namen.length) { const w = new Map(namen.map(n => [n, suchWert(engine, pi, n)])); return nimm(namen.slice().sort((x, y) => w.get(y) - w.get(x))[0]); }
  if (titel === CANNON && namen.length) {
    const b = wirkerDerCannon(engine, pi), f = b >= 0 ? folge(engine, pi, b, ziele(engine, pi), namen) : null;
    return nimm(f?.n || namen[0]);
  }
  return undefined;
}
/** Wer wirkt gerade Victory Phoenix Cannon? Die Frage nach dem Folgezauber nennt den Hero, sonst der beste Wirker. */
function wirkerDerCannon(engine, pi, text = '') {
  const s = (spieler(engine, pi).heroes || []).findIndex(h => lebt(h) && text.includes(h.name));
  return s >= 0 ? s : wirker(engine, pi, CANNON)[0] ?? -1;
}

const EINZEL = { [HAMMER]: () => 300, [PIERCER]: () => 250, [FINGER]: (lv) => TREFFER1[FINGER][lv], [TACKLE]: (lv) => TREFFER1[TACKLE][lv] };
function ziel(engine, pi, { validTargets, config } = {}) {
  const titel = String(config?.title || config?.source || ''), l = (validTargets || []).filter(t => t && !t.ineligible && !t.wirkungslos);
  const passt = (z) => l.find(t => Treffer.passt(t, z));
  if (titel === DEMON) { const z = demonZiel(engine, pi, config?.baseDamage || 50, passt); return z ? [passt(z).id] : undefined; }
  if (titel === CHEESE || config?.cardName === CHEESE) { const h = cheeseHeld(engine, pi), t = l.find(x => x.type === 'hero' && x.owner === pi && x.heroIdx === h); return t ? [t.id] : undefined; }
  const ls = EINZEL[titel] || titel === CANNON || titel === FIREBALL || titel === EXPLOSION ? ziele(engine, pi).filter(passt) : [];
  if (!ls.length) return undefined;
  if (titel === CANNON) {
    const b = wirkerDerCannon(engine, pi), best = ls.map((z, i) => { const r = schlage(ls, [[i, 200]]), f = b >= 0 ? folge(engine, pi, b, r.ziele, hand(engine, pi)) : null; return { z, w: r.w + (f && f.w > 0 ? f.w : 0) }; }).sort((x, y) => y.w - x.w)[0];
    return [passt(best.z).id];
  }
  if (titel === FIREBALL || titel === EXPLOSION) { const r = mehrere(ls, titel === FIREBALL ? 2 : 3, titel === FIREBALL ? 150 : 100); return r ? r.wahl.map(i => passt(ls[i]).id) : undefined; }
  const r = einzel(ls, config?.baseDamage || EINZEL[titel](3), titel === PIERCER);
  return r ? [passt(ls[r.i]).id] : undefined;
}

const abwurfWert = (engine, pi, n) => Math.round(handWert(engine, pi, n, Math.max(0, anzahl(hand(engine, pi), n) - 1)) - 48);

module.exports = {
  name: 'hellfire',
  gilt, veto, vorrang, antwort, ziel, abwurfWert,
  beansprucht: (engine, pi, pd) => antwort(engine, pi, pd) !== undefined,
  // Bausteine (Tests)
  dmTraeger, wirker, plan, demonZiel, suchWert, zugWahl, handWert, tausch, angreiferKommt, trapTrifftTot, freundschaft,
};
