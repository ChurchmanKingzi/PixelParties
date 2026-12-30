// ═══════════════════════════════════════════
//  CPU-LEITPLANKE: Spiders (Structure Deck „Creepy Crawlies": Cooldin, Alleria, Alice; gilt für jedes Deck mit mindestens acht Spider Creatures)
//
//  Mit dem Spielgestalter abgestimmt, 30.12.2026:
//   · Surprises für einen Spider opfern: es kommt auf die Surprises an. Spider Avalanche ist das Wertvollste, die übrigen gehen eher weg, auch wenn danach ein Hero ohne Surprise
//     dasteht (`zahlPlan`). Trapping holt dafür gezielt eine entbehrliche.
//   · Diamond Spider zuerst, dann Box Spider und Crimson Skull Spider.
//   · Baby Spider: stärkstes Ziel ist Spider Avalanche, danach ein tödliches Booby Trap — vor allem gegen einen Hero, der selbst nicht angreift und die Falle nie auslösen würde.
//   · Alleria trägt möglichst immer eine Surprise, die sie selbst benutzen kann (Karte ziehen); die übrigen liegen dort, wo sie aktivierbar sind.
//   · Alleria lenkt immer um, außer es wäre unmittelbar nachteilhaft (`umleitung`).
//   · Wheels und Magnetic Glove sind Futter für die Cybugs, das Gold gehört Alchemy.
//   · Golden Ankh gilt Alice: ihr Wert wächst mit dem Schaden, den sie anrichten würde; Zuschlag, wenn nur sie noch beschwören kann.
// ═══════════════════════════════════════════

'use strict';

const { isSpiderCreature, listOwnFaceDownSurprises } = require('./_spider-shared');
const Ertragsbuch = require('./_ertragsbuch');

const ALICE = 'Alice, the Puppeteer Girl', ALLERIA = 'Alleria, the Queen of Spiders', COOLDIN = 'Cooldin, King of Coolness';
const BABY = 'Baby Spider', BOX = 'Box Spider', SKULL = 'Crimson Skull Spider', DIAMOND = 'Diamond Spider', BRAIN = 'Brain Spider', JUMPER = 'Jumper Spider';
const AVALANCHE = 'Spider Avalanche', TRAP = 'Booby Trap', HORSE = 'Tharxian Horse', CAMEL = 'Pure Advantage Camel', CENTIPEDE = 'Cybug CENTIPEDE', BEE = 'Cybug BEE', HIVE = 'Spider Hive';
const RAIN = 'Rain of Arrows', GIFT = 'Divine Gift of Fire', ANKH = 'Golden Ankh', RESUS = 'Resuscitation Potion', WHEELS = 'Wheels', GLOVE = 'Magnetic Glove', MAGPOT = 'Magnetic Potion';
const ALCHEMY = 'Alchemy', LEADERSHIP = 'Leadership', SM = 'Summoning Magic', TRAPPING = 'Trapping';
const KOSTEN = { [BOX]: 3, [SKULL]: 3, [DIAMOND]: 2, [BRAIN]: 1 }, FUTTER = { [CENTIPEDE]: WHEELS, [BEE]: GLOVE };
const MAIN1 = 2, ACTION = 3, MAIN2 = 4, ANKH_PREIS = 10;
const ANGREIFER = ['Fighting', 'Destruction Magic', 'Decay Magic', 'Magic Arts'];

const spieler = (engine, pi) => engine.gs.players[pi];
const hand = (engine, pi) => spieler(engine, pi)?.hand || [];
const anzahl = (l, n) => (l || []).reduce((k, c) => k + (c === n ? 1 : 0), 0);
const db = (engine, n) => engine._getCardDB()[n];
const lebt = (h) => !!h?.name && h.hp > 0;
const spider = (engine, n) => isSpiderCreature(n, engine);
const surprise = (engine, n) => (db(engine, n)?.subtype || '').toLowerCase() === 'surprise';
const wirkt = (c) => !(c.counters?.negated || c.counters?.nulled || c.counters?.frozen || c.counters?.stunned);
const brett = (engine, pi) => (engine.cardInstances || []).filter(c => c && c.zone === 'support' && !c.faceDown && (c.controller ?? c.owner) === pi && engine.zaehltAlsCreature(c));
const spiders = (engine, pi) => brett(engine, pi).filter(c => spider(engine, c.name));
const liegt = (engine, pi, n) => brett(engine, pi).some(c => c.name === n && wirkt(c));
const hp = (engine, c) => c.counters?.currentHp ?? db(engine, c.name)?.hp ?? 50;
const heldIdx = (engine, pi, n) => (spieler(engine, pi).heroes || []).findIndex(h => h?.name === n);
const lebende = (engine, pi) => (spieler(engine, pi).heroes || []).map((h, i) => i).filter(i => lebt(spieler(engine, pi).heroes[i]));
const frei = (engine, pi, hi) => (spieler(engine, pi).supportZones?.[hi] || []).slice(0, 3).filter(z => !(z || []).length).length;
const zone = (engine, pi, hi) => (spieler(engine, pi).surpriseZones?.[hi] || [])[0] || null;
const stufe = (engine, pi, hi, n) => (spieler(engine, pi).abilityZones?.[hi] || []).find(z => z?.[0] === n)?.length || 0;
const verbraucht = (engine, key) => engine.gs.hoptUsed?.[key] === engine.gs.turn;
const handlungsfaehig = (h) => lebt(h) && !['frozen', 'stunned', 'negated', 'webbed', 'bound'].some(s => h.statuses?.[s]);
const kannZaubern = (h) => !['nulled', 'magic_silenced', 'frightened', 'berserked', 'polymorphed'].some(s => h?.statuses?.[s]);
const gegnerGeschuetzt = (engine, pi) => engine.gs.firstTurnProtectedPlayer === engine.opponentOf(pi);

function gilt(engine, pi) {
  const ps = engine.gs?.players?.[pi];
  return !!ps && [...(ps.mainDeck || []), ...(ps.hand || [])].filter(n => spider(engine, n)).length >= 8;
}

// ── Surprises ────────────────────────────────────────────────────────────────

const hiveLiegt = (engine) => (engine.cardInstances || []).some(c => c?.name === HIVE && c.zone === 'area');
/** Liegt Spider Hive, oder legt Cooldin sie am Ende dieses Zuges noch? */
function hiveKommt(engine, pi) {
  if (hiveLiegt(engine)) return true;
  const c = heldIdx(engine, pi, COOLDIN), ps = spieler(engine, pi);
  return c >= 0 && engine.gs.activePlayer === pi && handlungsfaehig(ps.heroes[c]) && !(engine.gs.areaZones?.[pi] || []).length && ((ps.mainDeck || []).includes(HIVE) || hand(engine, pi).includes(HIVE));
}
/** Kann Hero `hi` diese Surprise benutzen, sobald sie verdeckt bei ihm liegt? */
function nutzbar(engine, pi, hi, n) {
  const cd = db(engine, n);
  if (!cd || !lebt(spieler(engine, pi).heroes[hi])) return false;
  if (engine.heroMeetsLevelReq(pi, hi, cd, { surpriseAufBrett: true, ...(cd.cardType === 'Spell' ? { pileSide: 'flug' } : {}) })) return true;
  return !hiveLiegt(engine) && hiveKommt(engine, pi) && spiders(engine, pi).length >= (cd.level || 0);   // stufe-ok: Vorausschau auf Spider Hive, die gedruckte Stufe sinkt je Spider um 1
}
const futterDa = (engine, pi, n) => !FUTTER[n] || hand(engine, pi).includes(FUTTER[n]) || (spieler(engine, pi).mainDeck || []).includes(FUTTER[n]);
/** Wie viel ist diese Surprise verdeckt auf dem Brett wert? */
function surpriseWert(engine, pi, n) {
  switch (n) {
    case AVALANCHE: return 10 + Math.min(4, brett(engine, pi).length) + (liegt(engine, pi, SKULL) ? 3 : 0);
    case HORSE: return 8;
    case TRAP: return 6;
    case JUMPER: return 4;
    case CENTIPEDE: case BEE: return futterDa(engine, pi, n) ? 3.5 : 0.5;
    case CAMEL: return 3;
    default: return 5;
  }
}
const UNNUETZ = 1;
/** Wert einer Menge Surprises bei `plaetze` Zonen: die besten liegen, der Rest wartet auf der Hand; jede weitere Avalanche zählt weniger (eine Aktivierung je Zug). */
function mengenWert(werte, plaetze) {
  return werte.slice().sort((a, b) => b - a).reduce((s, w, i) => s + (i < plaetze ? w : 0.4 * w), 0);
}
/** Liegende Surprises, die entbehrlichste zuerst. */
function opferListe(engine, pi) {
  let lawinen = 0;
  return listOwnFaceDownSurprises(engine, pi, { includeFaceUp: true }).map(e => {
    let w = nutzbar(engine, pi, e.heroIdx, e.cardName) ? surpriseWert(engine, pi, e.cardName) : UNNUETZ;
    if (e.cardName === AVALANCHE && w > UNNUETZ && lawinen++) w -= 5;
    return { ...e, w };
  }).sort((a, b) => a.w - b.w);
}
/** Gibt es für die Aktion dieses Zuges noch etwas anderes als `n`? Sonst käme `n` in der Action Phase ohne Opfer. */
function andereAktion(engine, pi, n) {
  const rest = hand(engine, pi).slice(); rest.splice(rest.indexOf(n), 1);
  const a = heldIdx(engine, pi, ALICE);
  return rest.some(x => (x === RAIN && a >= 0 && lebt(spieler(engine, pi).heroes[a]) && brett(engine, pi).length >= 1 && !gegnerGeschuetzt(engine, pi))
    || (db(engine, x)?.cardType === 'Creature' && !surprise(engine, x) && x !== n && !(x === SKULL && liegt(engine, pi, SKULL)))
    || (x === n && n !== SKULL));
}
/** Was bringt dieser Spider als zusätzliche Beschwörung? */
function spiderWert(engine, pi, n) {
  const a = heldIdx(engine, pi, ALICE), alice = a >= 0 && lebt(spieler(engine, pi).heroes[a]) ? 3 : 0;
  const waffe = [AVALANCHE, TRAP].some(x => hand(engine, pi).includes(x) || lebende(engine, pi).some(i => zone(engine, pi, i) === x));
  return alice + (n === DIAMOND ? (liegt(engine, pi, DIAMOND) ? 8 : 13) : n === BOX ? 10 : n === SKULL ? (waffe ? 11 : 6) : 8);
}
/** Lohnt es sich, für `n` Surprises zu opfern? → { opfer, verlust, gewinn, ja } oder null. `zusatz`: hypothetische weitere Surprise auf dem Brett (Trapping). */
function zahlPlan(engine, pi, n, zusatz = null) {
  const k = KOSTEN[n];
  if (!k) return null;
  const liste = opferListe(engine, pi);
  if (zusatz) { liste.push({ cardName: zusatz, w: surpriseWert(engine, pi, zusatz) }); liste.sort((a, b) => a.w - b.w); }
  if (liste.length < k) return null;
  const wartend = hand(engine, pi).filter(x => surprise(engine, x)).map(x => (lebende(engine, pi).some(i => nutzbar(engine, pi, i, x)) ? surpriseWert(engine, pi, x) : UNNUETZ)), plaetze = lebende(engine, pi).length;
  const verlust = mengenWert([...liste.map(e => e.w), ...wartend], plaetze) - mengenWert([...liste.slice(k).map(e => e.w), ...wartend], plaetze);
  const aktionFrei = engine.gs.currentPhase === MAIN1 || engine.gs.currentPhase === ACTION, gewinn = aktionFrei && !andereAktion(engine, pi, n) ? 0 : spiderWert(engine, pi, n);
  return { opfer: liste.slice(0, k), verlust, gewinn, ja: gewinn > verlust };
}

/** Wartet Trapping noch? Dann bleibt die Zone seines Heroes dafür frei. */
function trappingOffen(engine, pi, hi) {
  if (engine.gs.currentPhase !== MAIN1 && engine.gs.currentPhase !== MAIN2) return false;
  const st = stufe(engine, pi, hi, TRAPPING), h = spieler(engine, pi).heroes[hi];
  return st > 0 && !verbraucht(engine, `free-ability:${TRAPPING}:${pi}`) && !h.statuses?.frozen && !h.statuses?.stunned
    && (spieler(engine, pi).mainDeck || []).some(n => surprise(engine, n) && db(engine, n).level != null && engine.effectiveCardLevel(db(engine, n), pi, { pileSide: 'deck' }) <= st);   // stufe-ok: Existenzprüfung wie in trapping.js
}
/** Welche Surprise der Hand kommt als Nächste zu welchem Hero? { cardName, heroIdx } oder null */
function naechsteAblage(engine, pi) {
  const l = [...new Set(hand(engine, pi))].filter(n => surprise(engine, n)), opfern = Object.keys(KOSTEN).some(n => hand(engine, pi).includes(n)), al = heldIdx(engine, pi, ALLERIA);
  let best = null;
  for (const hi of lebende(engine, pi)) {
    if (zone(engine, pi, hi) || trappingOffen(engine, pi, hi)) continue;
    for (const n of l) {
      const kann = nutzbar(engine, pi, hi, n);
      if (!kann && !opfern) continue;
      const w = !kann ? 0.1 : surpriseWert(engine, pi, n) + (hi === al ? 5 : 0) - (db(engine, n).cardType === 'Creature' && !frei(engine, pi, hi) ? 2.5 : 0) + spieler(engine, pi).heroes[hi].hp / 1000;
      if (!best || w > best.w) best = { cardName: n, heroIdx: hi, w };
    }
  }
  return best;
}
/** Surprise aus dem Deck für Hero `hi` (Trapping, Box Spider). `opfern`: darf eine entbehrliche holen, wenn damit ein Spider bezahlt wird. */
function sucheSurprise(engine, pi, hi, namen, opfern) {
  if (opfern) {
    const billig = namen.filter(n => n !== AVALANCHE && n !== HORSE).sort((a, b) => surpriseWert(engine, pi, a) - surpriseWert(engine, pi, b))[0];
    if (billig && Object.keys(KOSTEN).some(n => hand(engine, pi).includes(n) && !(n === SKULL && liegt(engine, pi, SKULL)) && !zahlPlan(engine, pi, n)?.ja && zahlPlan(engine, pi, n, billig)?.ja)) return billig;
  }
  const schon = (n) => lebende(engine, pi).some(i => zone(engine, pi, i) === n) || hand(engine, pi).includes(n);
  const w = (n) => (nutzbar(engine, pi, hi, n) ? 20 : 0) + surpriseWert(engine, pi, n) - (schon(n) ? (n === AVALANCHE ? 9 : 2) : 0) - (db(engine, n).cardType === 'Creature' && !frei(engine, pi, hi) ? 2.5 : 0);
  return namen.slice().sort((a, b) => w(b) - w(a))[0];
}

// ── Alice und Golden Ankh ────────────────────────────────────────────────────

const munition = (engine, pi) => brett(engine, pi).filter(c => c.turnPlayed !== engine.gs.turn).length;
function aliceOffen(engine, pi) {
  const i = heldIdx(engine, pi, ALICE), h = spieler(engine, pi).heroes?.[i];
  return i >= 0 && engine.gs.currentPhase === MAIN1 && handlungsfaehig(h) && kannZaubern(h) && !verbraucht(engine, engine.heroHoptKey(ALICE, pi)) && !gegnerGeschuetzt(engine, pi) && munition(engine, pi) > 0;
}
/** Wert, Alice in diesem Zug zurückzuholen: ihr Schuss, Rain of Arrows (nur sie kann es wirken) und die Beschwörung, wenn sonst niemand mehr beschwören kann. */
function aliceWert(engine, pi, dauerhaft = false) {
  const a = heldIdx(engine, pi, ALICE), ps = spieler(engine, pi);
  if (a < 0 || lebt(ps.heroes[a]) || !engine.canReviveHero(ps.heroes[a])) return 0;
  const c = brett(engine, pi).length, ziele = lebende(engine, engine.opponentOf(pi)).length, schuss = verbraucht(engine, engine.heroHoptKey(ALICE, pi)) || gegnerGeschuetzt(engine, pi) ? 0 : 50 * munition(engine, pi);
  const main1 = engine.gs.currentPhase === MAIN1, kannSM = (i) => stufe(engine, pi, i, SM) >= 1;
  const rufen = kannSM(a) && !lebende(engine, pi).some(kannSM) && hand(engine, pi).some(n => spider(engine, n) && !surprise(engine, n));
  return (main1 ? schuss : 0) + (main1 && hand(engine, pi).includes(RAIN) && !gegnerGeschuetzt(engine, pi) ? 20 * c * ziele : 0) + (rufen ? 60 : 0) + (dauerhaft ? 60 : 0);
}
const ANKH_AB = 150;

// ── Baby Spider ──────────────────────────────────────────────────────────────

/** Greift dieser gegnerische Hero selbst kaum an (und löst eine Falle darum nie aus)? */
const passiv = (engine, oi, hi) => !(spieler(engine, oi).abilityZones?.[hi] || []).some(z => ANGREIFER.includes(z?.[0]));
const unantastbar = (engine, pi, o, hi) => engine.gs.firstTurnProtectedPlayer === o || !!spieler(engine, o).heroes?.[hi]?.statuses?.shielded;
/** Schaden einer Surprise mit `grund` Schaden, wenn die opfernde Baby Spider schon weg ist. */
const surpriseSchaden = (engine, pi, grund) => grund + (liegt(engine, pi, SKULL) ? 40 * Math.max(0, spiders(engine, pi).length - 1) : 0);
function fallenZiel(engine, pi, schaden) {
  const oi = engine.opponentOf(pi);
  let best = null;
  const nimm = (x) => { if (x.w > 0 && (!best || x.w > best.w)) best = x; };
  for (const hi of lebende(engine, oi)) {
    if (unantastbar(engine, pi, oi, hi)) continue;
    const h = spieler(engine, oi).heroes[hi];
    nimm({ type: 'hero', owner: oi, heroIdx: hi, w: h.hp <= schaden ? 110 + (passiv(engine, oi, hi) ? 30 : 0) + h.hp / 20 : 0.25 * schaden });
  }
  if (engine.gs.firstTurnProtectedPlayer !== oi) for (const c of brett(engine, oi)) if (hp(engine, c) <= schaden && !engine.isOmniImmune?.(c, pi)) nimm({ type: 'equip', instId: c.id, owner: c.owner, heroIdx: c.heroIdx, slotIdx: c.zoneSlot, w: 0.6 * Ertragsbuch.verlust(engine, c) });
  return best;
}
function lawinenWert(engine, pi, schaden) {
  const oi = engine.opponentOf(pi);
  if (schaden <= 0 || engine.gs.firstTurnProtectedPlayer === oi) return 0;
  const helden = lebende(engine, oi).filter(i => !unantastbar(engine, pi, oi, i)).reduce((s, i) => { const l = spieler(engine, oi).heroes[i].hp; return s + 0.25 * Math.min(schaden, l) + (l <= schaden ? 110 : 0); }, 0);
  return helden + brett(engine, oi).filter(c => hp(engine, c) <= schaden && !engine.isOmniImmune?.(c, pi)).reduce((s, c) => s + 0.5 * Ertragsbuch.verlust(engine, c), 0);
}
const BABY_AB = 25;
/** Welche Surprise soll Baby Spider auslösen? { heroIdx, cardName, w } oder null. */
function babyPlan(engine, pi) {
  let best = null;
  for (const hi of lebende(engine, pi)) {
    const n = zone(engine, pi, hi);
    if (!n || !surprise(engine, n)) continue;
    let kann = false;
    try { kann = engine._canHeroActivateSurprise(pi, hi, n, { reaktor: pi }); } catch { /* gesperrt */ }
    if (!kann) continue;
    const zieht = (liegt(engine, pi, DIAMOND) && !brett(engine, pi).filter(c => c.name === DIAMOND).every(c => verbraucht(engine, `diamond_spider_draw:${c.id}`)) ? 2 : 0) + (hi === heldIdx(engine, pi, ALLERIA) ? 1 : 0);
    const w = n === AVALANCHE ? (verbraucht(engine, `spider_avalanche:${pi}`) ? -99 : lawinenWert(engine, pi, surpriseSchaden(engine, pi, 20 * Math.max(0, brett(engine, pi).length - 1))) - 45)
      : n === TRAP ? (fallenZiel(engine, pi, surpriseSchaden(engine, pi, 100))?.w || 0) - 30
      : n === CAMEL ? 12 - 20 : n === JUMPER ? 24 - 25 : -99;
    const wert = w + 10 * zieht;
    if (wert > BABY_AB && (!best || wert > best.w)) best = { heroIdx: hi, cardName: n, w: wert };
  }
  return best;
}
/** Erst schießt Alice und fällt Rain of Arrows, dann opfert sich Baby Spider (beide zählen die eigenen Creatures). */
function babyWartet(engine, pi) {
  if (aliceOffen(engine, pi)) return true;
  const a = heldIdx(engine, pi, ALICE);
  return engine.gs.currentPhase === MAIN1 && a >= 0 && hand(engine, pi).includes(RAIN) && handlungsfaehig(spieler(engine, pi).heroes[a]) && kannZaubern(spieler(engine, pi).heroes[a]) && !gegnerGeschuetzt(engine, pi);
}

// ── Allerias Umleitung ───────────────────────────────────────────────────────

/** Was löst ein Treffer auf Hero `hi` bei uns aus? */
function trefferWert(engine, pi, hi, quelle) {
  const n = zone(engine, pi, hi);
  let kann = false;
  try { kann = !!n && engine._canHeroActivateSurprise(pi, hi, n, { reaktor: pi }); } catch { /* gesperrt */ }
  if (!kann) return 0;
  const art = db(engine, quelle)?.cardType, w = n === HORSE ? (art === 'Creature' ? 0 : 45) : n === AVALANCHE ? 6 * brett(engine, pi).length + (liegt(engine, pi, SKULL) ? 10 * spiders(engine, pi).length : 0) : n === TRAP ? 20 : n === JUMPER ? 18 : 0;
  return w ? w + (hi === heldIdx(engine, pi, ALLERIA) ? 8 : 0) + (liegt(engine, pi, DIAMOND) ? 12 : 0) : 0;
}
/** Verlust, wenn dieser eigene Hero `d` Schaden nimmt (0 = unbekannte Wirkung). */
function trefferVerlust(engine, pi, hi, d) {
  const h = spieler(engine, pi).heroes[hi], wichtig = h.name === ALICE ? 1.4 : 1;
  return (d >= h.hp ? 100 : d > 0 ? 40 * d / h.hp : 8) * wichtig;
}
/** Beste Umleitung: { heroIdx, w } — `w` > 0 heißt „umlenken". `ziel` = { type, heroIdx, instId }, `d` = Schaden (0 = unbekannt). */
function umleitung(engine, pi, ziel, d, quelle, kandidaten = null) {
  const held = ziel?.type === 'hero' ? ziel.heroIdx : -1, inst = held < 0 && ziel?.instId != null ? (engine.cardInstances || []).find(c => c.id === ziel.instId) : null;
  const bleibt = held >= 0 ? trefferVerlust(engine, pi, held, d) - trefferWert(engine, pi, held, quelle) : inst && d > 0 && d < hp(engine, inst) ? 3 : 14;
  let best = null;
  for (const hi of kandidaten || lebende(engine, pi).filter(i => i !== held && zone(engine, pi, i))) {
    const w = bleibt - trefferVerlust(engine, pi, hi, d) + trefferWert(engine, pi, hi, quelle);
    if (!best || w > best.w) best = { heroIdx: hi, w };
  }
  return best;
}
const NACHTEIL = -4;   // „immer, außer unmittelbar nachteilhaft"

// ── Handkarten ───────────────────────────────────────────────────────────────

/** Wie gern hält die CPU diese Karte? (0–100; `schon` = weitere Kopien auf der Hand) */
function handWert(engine, pi, n, schon = 0) {
  const ps = spieler(engine, pi), a = heldIdx(engine, pi, ALICE), alice = a >= 0 && lebt(ps.heroes[a]), l = lebende(engine, pi), platz = l.some(i => frei(engine, pi, i) > 0 && stufe(engine, pi, i, SM) >= 1);
  const grund = () => {
    if (surprise(engine, n)) {
      const kann = l.some(i => nutzbar(engine, pi, i, n)), offen = l.filter(i => !zone(engine, pi, i)).length, kosten = Object.keys(KOSTEN).some(x => hand(engine, pi).includes(x));
      return (n === AVALANCHE ? 80 : n === TRAP ? 66 : n === JUMPER ? 62 : n === HORSE ? 55 : n === CAMEL ? 54 : futterDa(engine, pi, n) ? 50 : 15) - (kann ? 0 : 30) - (offen || kosten ? 0 : 16);
    }
    switch (n) {
      case DIAMOND: return platz ? 86 : 45;
      case BOX: return platz ? 70 : 35;
      case SKULL: return liegt(engine, pi, SKULL) || schon ? 8 : platz ? 72 : 35;
      case BABY: return l.some(i => frei(engine, pi, i) > 0) ? 68 : 40;
      case RAIN: return alice ? 82 : hand(engine, pi).includes(ANKH) ? 60 : 24;
      case GIFT: return alice ? 76 : 26;
      case SM: return l.some(i => !stufe(engine, pi, i, SM) && (ps.abilityZones?.[i] || []).some(z => !(z || []).length)) ? 72 : 14;
      case ALCHEMY: return l.some(i => stufe(engine, pi, i, ALCHEMY) < 3) ? 70 : 10;
      case LEADERSHIP: return 44;
      case ANKH: return a < 0 ? 20 : !alice ? (brett(engine, pi).length >= 2 ? 95 : 50) : ps.heroes[a].hp <= 150 ? 60 : 34;
      case RESUS: return l.length < 3 ? 90 : 60;
      case WHEELS: case GLOVE: return 10;
      case HIVE: return hiveLiegt(engine) || hiveKommt(engine, pi) ? 5 : 60;
      default: return db(engine, n)?.cardType === 'Potion' ? 75 : 30;
    }
  };
  return grund() - (n === AVALANCHE || n === RAIN ? 22 : 12) * schon;
}
/** Alchemy-Preis des günstigsten noch offenen Stapels im nächsten Zug (0 = keiner zahlt). */
const alchemyPreis = (engine, pi) => Math.min(8, ...lebende(engine, pi).map(i => stufe(engine, pi, i, ALCHEMY)).filter(Boolean).map(s => [0, 8, 4, 0][Math.min(3, s)]));

// ── Vertrag ──────────────────────────────────────────────────────────────────

function veto(engine, pi, a) {
  const n = a?.cardName, ps = spieler(engine, pi);
  switch (a?.art) {
    case 'karte': return !!KOSTEN[n] && a.zusatz === true && !(zahlPlan(engine, pi, n)?.ja);
    case 'ueberraschung': { const x = naechsteAblage(engine, pi); return !x || x.cardName !== n || x.heroIdx !== a.heroIdx; }
    case 'kreaturEffekt': return n === BABY && (babyWartet(engine, pi) || !babyPlan(engine, pi));
    case 'artefakt': {
      if (n === ANKH) return aliceWert(engine, pi) < ANKH_AB;
      if (n !== WHEELS && n !== GLOVE) return false;
      const cybug = n === WHEELS ? CENTIPEDE : BEE, alle = [...(ps.mainDeck || []), ...hand(engine, pi)];
      const brauchen = anzahl(alle, cybug) + lebende(engine, pi).filter(i => zone(engine, pi, i) === cybug).length;
      return anzahl(alle, n) <= brauchen || (ps.gold || 0) - 10 + 4 < alchemyPreis(engine, pi);
    }
    case 'faehigkeit': {                                                                                                             // Gold für Golden Ankh, sobald er sich lohnt
      if (n !== ALCHEMY || !hand(engine, pi).includes(ANKH) || aliceWert(engine, pi) < ANKH_AB) return false;
      const preis = [0, 8, 4, 0][Math.min(3, stufe(engine, pi, a.heroIdx, ALCHEMY))];
      return preis > 0 && (ps.gold || 0) - preis < ANKH_PREIS - 4;
    }
    default: return false;
  }
}

function vorrang(engine, pi, a) {
  const n = a?.cardName;
  switch (a?.art) {
    case 'heldEffekt': return n === ALICE && aliceOffen(engine, pi) ? 10 : 0;
    case 'faehigkeit': return n === TRAPPING ? 3 : 0;
    case 'artefakt': return n === ANKH && aliceWert(engine, pi) >= ANKH_AB ? 6 : 0;
    case 'kreaturEffekt': return n === BABY && !babyWartet(engine, pi) && babyPlan(engine, pi) ? 4 : 0;
    case 'ueberraschung': { const x = naechsteAblage(engine, pi); return x && x.cardName === n && x.heroIdx === a.heroIdx ? 1 : 0; }
    case 'karte': {
      if (n === RAIN) {
        const c = brett(engine, pi).length, tot = lebende(engine, engine.opponentOf(pi)).some(i => spieler(engine, engine.opponentOf(pi)).heroes[i].hp <= 30 * c);
        return gegnerGeschuetzt(engine, pi) ? 0 : c >= 3 || (tot && c) ? 3 : c === 2 ? 1.8 : 0;
      }
      if (!spider(engine, n) || surprise(engine, n)) return 0;
      const wirt = n === BOX ? (a.heroIdx === heldIdx(engine, pi, ALLERIA) || a.heroIdx === heldIdx(engine, pi, ALICE) ? 0 : 0.2) : 0;   // Box Spider sucht je Hero: Alleria hat dafür Trapping, Alice fällt zuerst
      return (n === DIAMOND ? (liegt(engine, pi, DIAMOND) ? 1.5 : 2) : n === BOX || n === SKULL ? 1.6 : n === BABY ? 1 : 1.3) + wirt;
    }
    default: return 0;
  }
}

function antwort(engine, pi, pd) {
  const t = pd?.type, titel = pd?.title || '', namen = (pd?.cards || []).map(c => c?.name).filter(Boolean);
  const nimm = (name) => { const c = pd.cards.find(x => x.name === name); return c ? { cardName: c.name, ...(c.source ? { source: c.source } : {}) } : undefined; };
  if (t === 'pickSurprise' && KOSTEN[titel]) {
    const plan = zahlPlan(engine, pi, titel), k = pd.selectCount || KOSTEN[titel], reihe = opferListe(engine, pi).map(e => e.inst.id);
    if (!plan) return undefined;
    const l = (pd.surprises || []).slice().sort((x, y) => reihe.indexOf(x.instId) - reihe.indexOf(y.instId)).slice(0, k);
    return l.length === k ? { selectedSurprises: l.map(x => ({ ...x })) } : undefined;
  }
  if (t === 'confirm') {
    if (KOSTEN[titel] && pd.zusatzaktionKosten) return { confirmed: !!zahlPlan(engine, pi, titel)?.ja };
    if (titel === ALLERIA && pd.umleitung) {
      const u = umleitung(engine, pi, pd.umleitung.ziel, pd.protMeta?.d || 0, pd.umleitung.quelle);
      if (!engine._inMctsSim) engine._lpSpiderUmleitung = u;
      return { confirmed: !!u && u.w > NACHTEIL };
    }
    if (titel === AVALANCHE) {                                                                                                       // das Wertvollste: nicht für eine einzelne Creature verpuffen lassen
      const c = brett(engine, pi).length, d = 20 * c + (liegt(engine, pi, SKULL) ? 40 * spiders(engine, pi).length : 0), hi = pd._hostHeroIdx, wirt = spieler(engine, pi).heroes?.[hi];
      return { confirmed: d >= 60 || lawinenWert(engine, pi, d) >= 60 || (!!wirt && wirt.hp <= 120 && d > 0) };
    }
    if ([TRAP, HORSE, JUMPER, CAMEL, CENTIPEDE, BEE].includes(titel)) return { confirmed: true };
  }
  if (t === 'cardGallery' && namen.length) {
    if (titel.startsWith(TRAPPING)) { const hi = lebende(engine, pi).filter(i => stufe(engine, pi, i, TRAPPING) && !zone(engine, pi, i))[0]; return hi == null ? undefined : nimm(sucheSurprise(engine, pi, hi, namen, true)); }
    if (titel === BOX) { const hi = lebende(engine, pi).filter(i => !zone(engine, pi, i))[0]; return hi == null ? undefined : nimm(sucheSurprise(engine, pi, hi, namen, false)); }
    if (titel === ALLERIA) {
      const u = engine._lpSpiderUmleitung, c = u && pd.cards.find(x => x.heroIdx === u.heroIdx);
      return c ? { cardName: c.name, source: c.source } : undefined;
    }
    if (titel === MAGPOT || titel === GLOVE) return nimm([...new Set(namen)].sort((x, y) => handWert(engine, pi, y, anzahl(hand(engine, pi), y)) - handWert(engine, pi, x, anzahl(hand(engine, pi), x)))[0]);
  }
  if (t === 'handPick' && titel.startsWith(LEADERSHIP)) {
    const H = hand(engine, pi), gesehen = {}, max = pd.maxSelect || 1, min = pd.minSelect ?? 1;
    const l = (pd.eligibleIndices || H.map((_, i) => i)).map(i => { const s = gesehen[H[i]] || 0; gesehen[H[i]] = s + 1; return { i, w: handWert(engine, pi, H[i], s) }; }).sort((x, y) => x.w - y.w);
    return { selectedCards: l.filter((x, k) => k < max && (k < min || x.w < 46)).map(x => ({ cardName: H[x.i], handIndex: x.i })) };
  }
  return undefined;
}

function ziel(engine, pi, { validTargets, config } = {}) {
  const titel = config?.title || config?.source || config?.previewCardName || '';
  if (titel === BABY) {
    const p = babyPlan(engine, pi), t = p && (validTargets || []).find(x => x.owner === pi && x.heroIdx === p.heroIdx && x.cardName === p.cardName);
    return t ? [t.id] : undefined;
  }
  if (titel === TRAP) {
    const z = fallenZiel(engine, pi, 100 + (liegt(engine, pi, SKULL) ? 40 * spiders(engine, pi).length : 0));
    const t = z && (validTargets || []).find(x => x.owner === z.owner && x.heroIdx === z.heroIdx && (z.type === 'hero' ? x.type === 'hero' : x.type !== 'hero' && x.slotIdx === z.slotIdx));
    return t ? [t.id] : undefined;
  }
  if (titel === ANKH || titel === RESUS) {
    if (aliceWert(engine, pi, titel === RESUS) < (titel === RESUS ? 100 : ANKH_AB)) return undefined;
    const t = (validTargets || []).find(x => x.type === 'hero' && x.owner === pi && x.heroIdx === heldIdx(engine, pi, ALICE));
    return t ? [t.id] : undefined;
  }
  return undefined;
}

const abwurfWert = (engine, pi, n) => Math.round(handWert(engine, pi, n, anzahl(hand(engine, pi), n) - 1) - 45);

module.exports = {
  name: 'spiders',
  gilt, veto, vorrang, antwort, ziel, abwurfWert,
  beansprucht: (engine, pi, pd) => antwort(engine, pi, pd) !== undefined,
  // Bausteine (Tests)
  zahlPlan, naechsteAblage, sucheSurprise, babyPlan, umleitung, aliceWert, handWert, nutzbar,
};
