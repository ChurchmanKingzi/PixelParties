// ═══════════════════════════════════════════
//  CPU-LEITPLANKE: Bomblebees (Structure Deck „Bomble That Bee": Mizune, Tri Fecta, Nomu)
//
//  Vorgaben des Spielgestalters (26.12.2026):
//   · Entfernen (500 Piranhas, Afflicted Vermin, Shishi) löst die Bomblebees aus — also erst, wenn möglichst viele bereitstehen. Elusive Hind wird dem Gegner als
//     Opfer hingelegt (ihr Tod sucht dazu zwei Karten).
//   · Bomblebee Cluster ist der beste Weg, das eigene Brett zu füllen: Der Haupt-Beschwörer hält seine Zonen frei, Vermin liegt bei einem anderen Helden.
//     Nach Cluster ist Beschwören für den Zug vorbei — Hind, Piranhas und Pavis Zusatz-Beschwörung kommen vorher.
//   · Puppets: genau EINE je Zug (Aktivsperre), aus beiden Formen (Tri Fecta: Shishi, Brammi, Vinny / Tri Ad: Pavi, Saras, Laki) gegeneinander abgewogen.
//   · Burning Fuse ist der Finisher, gern erst im Zug des Gegners. Tötet sie dabei ein Ziel, lösen die noch unverbrauchten Bomblebees ZUSÄTZLICH regulär aus.
//
//  Umsetzung
//   · `kette(...)` rechnet eine Kaskade durch (Fuse oder ein Tod beim Gegner): jede Bomblebee mit freiem „once per turn" reagiert auf jeden Tod, rekursiv; die Ziele der
//     Bomblebee werden über alle Helden-Reihenfolgen (mit/ohne Umweg über eine Creature) probiert. Alle Entscheidungen über Fuse, Entfernen und Ziele fragen diese Vorschau.
//   · Karten bleiben Karten: Preise, Limits und Legalität prüft weiter die Engine; hier steht nur „jetzt nicht", „jetzt unbedingt" und „welche".
//   · Puppet-Teil nur mit Tri Fecta/Tri Ad; der Bienen-Teil gilt für jedes Deck mit genug Bomblebees (auch Kampagnen-Decks).
// ═══════════════════════════════════════════

'use strict';

const { BOMBLEBEE_NAMES, bomblebeeHoptUsed, findOwnBomblebees } = require('./_bomblebee-shared');
const PP = require('./_puppets-shared');

const BEE = 'Bomblebee', CARPET = 'Carpet Bomblebee', DIVE = 'Dive Bomblebee', TIME = 'Time Bomblebee';
const CLUSTER = 'Bomblebee Cluster', FUSE = 'Burning Fuse', HIND = 'Elusive Hind', PIRANHAS = '500 Piranhas in a Monster Suit', VERMIN = 'Afflicted Vermin';
const GOLEM = 'Plant Golem', CLOWN = 'Creepy Clown in the Box', GATE = 'Defending the Gate', IDOL = 'Deepsea Idol', ANKH = 'Golden Ankh', BLADE = 'The Sacred Blade';
const SM = 'Summoning Magic', MIZUNE = 'Silent Water Mizune', NOMU = 'Nomu, Wanderer of Worlds', INVENTING = 'Inventing';
const { TRI_FECTA, TRI_AD, SHISHI, BRAMMI, VINNY, PAVI, SARAS, LAKI } = PP;
const CLOWN_GAST = [GOLEM, HIND, VERMIN, TIME, DIVE];   // was Creepy Clown dem Gegner hinlegen darf, bestes zuerst
const MAIN1 = 2, ACTION = 3, MAIN2 = 4;
const FUSE_SCHADEN = 300;      // so viel echter Schaden lohnt die Fuse im Gegnerzug auch ohne Kill (Carpet auf drei Helden + Bomblebee = 390)
const DECK_SARAS = 16, DECK_MIZUNE = 13, DECK_INVENTING = 8, DECK_SUCHE = 3;   // ab hier wird nicht mehr freiwillig gezogen (Deck-out ist eine Niederlage)

const db = (engine) => engine._getCardDB();
const spieler = (engine, pi) => engine.gs.players[pi];
const hand = (engine, pi) => spieler(engine, pi).hand || [];
const anzahl = (liste, name) => (liste || []).reduce((n, c) => n + (c === name ? 1 : 0), 0);
const eigenerZug = (engine, pi) => engine.gs.activePlayer === pi;
const kontrolleur = (inst) => inst.controller ?? inst.owner;

function gilt(engine, pi) {
  const ps = engine.gs?.players?.[pi];
  if (!ps) return false;
  const alle = [...(ps.mainDeck || []), ...(ps.hand || [])];
  return alle.filter(n => BOMBLEBEE_NAMES.has(n)).length >= 6 && (alle.includes(CLUSTER) || alle.includes(FUSE));
}

// ── Lage ─────────────────────────────────────────────────────────────────────

const heldHandelt = (h) => !!h?.name && h.hp > 0 && !h.statuses?.frozen && !h.statuses?.stunned && !h.statuses?.berserked;

function zonenGesperrt(engine, pi, hi) {
  try { return !!engine.isSupportZoneLocked(pi, hi, { cardName: BEE, source: BEE, via: 'summon' }); } catch { return false; }
}
function freieZonen(engine, pi, hi) {
  if (zonenGesperrt(engine, pi, hi)) return 0;
  const z = spieler(engine, pi).supportZones?.[hi] || [[], [], []];
  let n = 0;
  for (let i = 0; i < 3; i++) if ((z[i] || []).length === 0) n++;
  return n;
}
/** Helden, unter denen Bomblebees liegen können (Tri Fectas Zonen sind gesperrt). */
const wirte = (engine, pi) => (spieler(engine, pi).heroes || []).map((_, i) => i).filter(i => {
  const h = spieler(engine, pi).heroes[i];
  return h?.name && h.hp > 0 && !zonenGesperrt(engine, pi, i);
});
function smStufe(engine, pi, hi) {
  try { return engine.countAbilitiesForSchool(SM, spieler(engine, pi).abilityZones?.[hi] || []) || 0; } catch { return 0; }
}
function stufeOk(engine, pi, hi, name) {
  try { return !!engine.heroMeetsLevelReq(pi, hi, db(engine)[name]); } catch { return false; }
}
const kannBeschwoeren = (engine, pi, hi, name) => heldHandelt(spieler(engine, pi).heroes[hi]) && freieZonen(engine, pi, hi) > 0 && stufeOk(engine, pi, hi, name);

/** Der Haupt-Beschwörer: höchste Summoning Magic (mehr als Stufe 2 zählt nicht), bei Gleichstand mehr freie Zonen, sonst Sitzreihenfolge. */
function hauptHeld(engine, pi) {
  let best = -1, bw = -1;
  for (const hi of wirte(engine, pi)) {
    const w = Math.min(2, smStufe(engine, pi, hi)) * 10 + (spieler(engine, pi).surpriseZones?.[hi]?.includes(VERMIN) ? 0 : 5) + freieZonen(engine, pi, hi);
    if (w > bw) { bw = w; best = hi; }
  }
  return best;
}

/** Ist die Aktion dieses Zuges noch frei (Main Phase 1 oder unbenutzte Action Phase)? */
function aktionFrei(engine, pi) {
  if (!eigenerZug(engine, pi) || engine.gs.currentPhase > ACTION) return false;
  try { return !engine.mainActionSpent(pi); } catch { return engine.gs.currentPhase < ACTION; }
}

/** Creatures (und Puppets), die der Gegner kontrolliert. */
function gegnerKreaturen(engine, pi) {
  const oi = engine.opponentOf(pi), D = db(engine), out = [];
  for (const inst of engine.cardInstances) {
    if (inst.zone !== 'support' || inst.faceDown || kontrolleur(inst) !== oi) continue;
    const cd = engine.getEffectiveCardData(inst) || D[inst.name];
    if (!cd || !engine.isChoosableAsCreature(inst, cd)) continue;
    out.push({
      id: engine.kreaturZiel(inst).id, inst, name: inst.name,
      hp: inst.counters?.currentHp ?? cd.hp ?? 0, stufe: cd.level || 0,   // stufe-ok: Kreatur auf dem Brett, nur als Wertmaß
      eigen: (inst.originalOwner ?? inst.owner) === pi,   // von uns hingelegt (Hind, Golem, Piranhas)
      puppet: PP.isPuppetToken(inst.name),
      immun: !!inst.counters?._damageDestroyImmune || !!engine.isOmniImmune?.(inst, pi),
    });
  }
  return out;
}
/** Kann der Gegner die Hirschkuh mit zwei Handkarten retten? */
const hindRettbar = (engine, pi) => (spieler(engine, engine.opponentOf(pi))?.hand || []).length >= 2;

/** Alles, was die Kettenvorschau braucht. */
function lage(engine, pi) {
  const oi = engine.opponentOf(pi), gs = engine.gs;
  const helden = [];
  for (const { physOwner, heroIdx, hero } of engine.heroesControlledBy(oi)) {
    if (!hero?.name || !(hero.hp > 0)) continue;
    helden.push({ id: `hero-${physOwner}-${heroIdx}`, hp: hero.hp, immun: !!hero.statuses?.shielded || !!hero.statuses?.immune || !!engine.ersterZugGeschuetzt?.(oi, pi) });
  }
  const bienen = findOwnBomblebees(engine, pi).map(inst => ({ id: inst.id, name: inst.name, bereit: !bomblebeeHoptUsed(gs, inst), neu: inst.turnPlayed === gs.turn }));
  const rettbar = hindRettbar(engine, pi);
  const kreaturen = gegnerKreaturen(engine, pi).map(k => ({ ...k, sicher: !k.immun && !k.puppet && !(k.name === HIND && rettbar) }));
  return { helden, bienen, kreaturen };
}

// ── Kettenvorschau ───────────────────────────────────────────────────────────

const PERM = { 0: [[]], 1: [[0]], 2: [[0, 1], [1, 0]], 3: [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]] };

function spiele(L, art, politik, erstesZiel) {
  const h = L.helden.map(x => ({ ...x })), k = L.kreaturen.map(x => ({ ...x })), b = L.bienen.map(x => ({ ...x }));
  const r = { schaden: 0, kos: 0, kreaturen: 0, hind: 0, dive: 0, zeit: 0, sieg: false, ausgeloest: 0 };
  let tiefe = 0;
  const tod = () => {
    if (tiefe > 12) return;
    tiefe++;
    for (const x of b) {
      if (!x.bereit) continue;
      if (x.name !== TIME) x.bereit = false;   // Time Bomblebee hat kein „once per turn"
      feuere(x);
    }
    tiefe--;
  };
  const triffHeld = (t, dmg) => {
    if (t.hp <= 0 || t.immun) return false;
    r.schaden += Math.min(t.hp, dmg);
    t.hp -= dmg;   // engine-direkt-ok: Kopie der Kettenvorschau, kein Spielzustand
    if (t.hp > 0) return false;
    r.kos++;
    return true;
  };
  const triffKreatur = (t, dmg) => {
    if (t.hp <= 0 || !t.sicher) return false;
    t.hp -= dmg;   // engine-direkt-ok: Kopie der Kettenvorschau, kein Spielzustand
    if (t.hp > 0) return false;
    r.kreaturen++; if (t.name === HIND) r.hind++;
    return true;
  };
  const schuss = () => {
    const lebt = politik.reihe.map(i => h[i]).filter(t => t && t.hp > 0 && !t.immun);
    const tot = lebt.find(t => t.hp <= 150);
    if (tot) { if (triffHeld(tot, 150)) tod(); return; }
    if (politik.kreatur && b.some(x => x.bereit && x.name !== TIME)) {
      const opfer = k.find(t => t.hp > 0 && t.hp <= 150 && t.sicher);
      if (opfer) { if (triffKreatur(opfer, 150)) tod(); return; }
    }
    if (lebt[0]) triffHeld(lebt[0], 150);
  };
  const feuere = (x) => {
    r.ausgeloest++;
    if (x.name === BEE) schuss();
    else if (x.name === CARPET) { let n = 0; for (const t of h) if (triffHeld(t, 80)) n++; for (; n > 0; n--) tod(); }
    else if (x.name === DIVE) r.dive++;
    else if (x.name === TIME) r.zeit++;
  };
  if (erstesZiel) {
    const t = h.find(x => x.id === erstesZiel.id), q = t ? null : k.find(x => x.id === erstesZiel.id);
    if (t ? triffHeld(t, 150) : q && triffKreatur(q, 150)) tod();
  }
  if (art === 'tod') tod();
  else if (art === 'fuse') for (const x of (L.fuse || b.filter(y => !y.neu))) feuere(x);
  r.sieg = h.length > 0 && h.every(t => t.hp <= 0);
  r.rest = h.filter(t => t.hp > 0).map(t => t.hp);
  r.wert = (r.sieg ? 1e6 : 0) + r.kos * 700 + r.schaden + r.kreaturen * 40 + r.hind * 90 + r.dive * 50 + r.zeit * 35
    + r.rest.reduce((s, hp) => s + Math.max(0, 300 - hp) * 0.15, 0);   // angeschlagene Helden: Schaden bündeln
  return r;
}

/** Beste Kaskade: `art` 'tod' (beim Gegner fällt etwas), 'fuse' oder null (nur `erstesZiel` und was es auslöst). */
function kette(L, art, erstesZiel = null) {
  let best = null;
  for (const reihe of (PERM[L.helden.length] || PERM[3])) {
    for (const kreatur of [false, true]) {
      const r = spiele(L, art, { reihe, kreatur }, erstesZiel);
      if (!best || r.wert > best.wert) best = r;
    }
  }
  return best || { schaden: 0, kos: 0, wert: 0, sieg: false, rest: [], ausgeloest: 0 };
}

// ── Beschwören: Bienenwert, Cluster-Linie ───────────────────────────────────

function bienenWert(engine, pi, name) {
  const n = engine.heroesControlledBy(engine.opponentOf(pi)).filter(x => x.hero?.hp > 0).length;
  const schon = findOwnBomblebees(engine, pi).filter(i => i.name === name).length;
  if (name === CARPET) return 80 * n + 5;
  if (name === BEE) return 150;
  if (name === TIME) return (gegnerKreaturen(engine, pi).length ? 95 : 60) - 25 * schon;
  return 70 - 25 * schon;
}

/** Beste Cluster-Linie des Helden: { n: Nachbeschwörungen, wert, ausloeser, namen } — `ohneAusloeser`: der Auslöser liegt schon. */
function clusterLinie(engine, pi, hi, { liegt = false } = {}) {
  const H = hand(engine, pi), leer = { n: 0, wert: 0, ausloeser: null, namen: [] };
  if (!H.includes(CLUSTER) || spieler(engine, pi).summonLocked) return leer;
  const held = spieler(engine, pi).heroes[hi];
  if (!heldHandelt(held) || !(spieler(engine, pi).heroes || []).some((h, i) => heldHandelt(h) && stufeOk(engine, pi, i, CLUSTER))) return leer;
  const platz = freieZonen(engine, pi, hi) - (liegt ? 0 : 1);
  if (platz <= 0) return leer;
  const bienen = H.filter(n => BOMBLEBEE_NAMES.has(n) && stufeOk(engine, pi, hi, n));
  const nach = (rest) => {
    const namen = [...new Set(rest)].sort((a, b) => bienenWert(engine, pi, b) - bienenWert(engine, pi, a)).slice(0, Math.min(2, platz));
    return { n: namen.length, namen, wert: namen.reduce((s, x) => s + bienenWert(engine, pi, x), 0) };
  };
  if (liegt) return { ...nach(bienen), ausloeser: null };
  let best = leer;
  for (const a of new Set(bienen)) {
    const rest = [...bienen]; rest.splice(rest.indexOf(a), 1);
    const r = nach(rest);
    if (r.n > 0 && (r.n > best.n || r.wert + bienenWert(engine, pi, a) > best.wert)) best = { ...r, wert: r.wert + bienenWert(engine, pi, a), ausloeser: a };
  }
  return best;
}
/** Beste Linie über alle Helden. */
function besteLinie(engine, pi) {
  let best = { hi: -1, n: 0, wert: 0, ausloeser: null };
  for (const hi of wirte(engine, pi)) {
    const l = clusterLinie(engine, pi, hi);
    if (l.n > best.n || (l.n === best.n && l.wert > best.wert)) best = { ...l, hi };
  }
  return best;
}
/** Kann die noch freie Aktion dieses Zuges eine Bomblebee beschwören? */
function aktionBringtBiene(engine, pi) {
  if (!aktionFrei(engine, pi) || spieler(engine, pi).summonLocked) return false;
  return hand(engine, pi).some(n => BOMBLEBEE_NAMES.has(n) && wirte(engine, pi).some(hi => kannBeschwoeren(engine, pi, hi, n)));
}

/** Wohin mit einer Bomblebee? Mit Cluster dorthin, wo er am meisten bringt; einzeln zum Zweithelden, damit der Haupt-Beschwörer Platz für Cluster behält. */
function wirtWert(engine, pi, hi, name) {
  if (!kannBeschwoeren(engine, pi, hi, name)) return -1;
  const l = clusterLinie(engine, pi, hi);
  const frei = freieZonen(engine, pi, hi), ps = spieler(engine, pi);
  if (l.n > 0) return 1000 * l.n + 10 - frei;
  const vermin = ps.surpriseZones?.[hi]?.includes(VERMIN);
  return 100 - (hi === hauptHeld(engine, pi) ? 20 : 0) - (vermin && frei === 1 ? 50 : 0) + frei;
}
function falscherWirt(engine, pi, hi, name) {
  const meins = wirtWert(engine, pi, hi, name);
  return wirte(engine, pi).some(o => o !== hi && wirtWert(engine, pi, o, name) > meins);
}

// ── Entfernen (Piranhas, Vermin, Shishi) und Hind ────────────────────────────

const piranhasFrei = (engine, pi) => engine.gs.hoptUsed?.[`piranhas-suit:${pi}`] !== engine.gs.turn;
const verminLiegt = (engine, pi) => (spieler(engine, pi).surpriseZones || []).some((z, hi) => (z || []).includes(VERMIN) && freieZonen(engine, pi, hi) > 0 && heldHandelt(spieler(engine, pi).heroes[hi]));
const kannPiranhas = (engine, pi) => eigenerZug(engine, pi) && !spieler(engine, pi).summonLocked && hand(engine, pi).includes(PIRANHAS) && piranhasFrei(engine, pi);

/**
 * Lohnt es, JETZT `opfer` (eine Creature des Gegners) zu besiegen? Ertrag = was die bereiten Bomblebees daraus machen + was das Opfer selbst wert ist.
 *   spaeterBesser  in diesem Zug kommt noch eine Bomblebee dazu, bevor das Mittel verfällt → warten (außer zum Sieg)
 *   wiederholbar   Vermin legt sich jeden Zug neu: niedrigere Hürde als für eine der zwei Piranhas
 */
function entfernenLohnt(engine, pi, { opfer = null, spaeterBesser = false, wiederholbar = false } = {}) {
  const L = lage(engine, pi), v = kette(L, 'tod');
  if (v.sieg) return true;
  if (spaeterBesser) return false;
  if (v.kos > 0) return true;
  const bereit = L.bienen.filter(b => b.bereit).length;
  const H = hand(engine, pi), nachschub = H.some(n => BOMBLEBEE_NAMES.has(n));
  if (bereit === 0 && (nachschub || !opfer || opfer.eigen)) {
    return wiederholbar && !!opfer && !opfer.eigen && opfer.stufe >= 1;   // ohne Bienen nur echte Creatures des Gegners, nie unser eigenes Opferlamm
  }
  const ertrag = v.wert - kette(L, null).wert + (opfer ? opfer.wert : 0);
  const mittel = anzahl(H, PIRANHAS) + anzahl(H, VERMIN) + (verminLiegt(engine, pi) ? 1 : 0);
  return ertrag >= (wiederholbar ? 130 : !nachschub ? 150 : mittel >= 2 ? 230 : 330);
}

function opferWert(engine, pi, k, { rettbar }) {
  if (k.immun) return -1000;
  if (k.name === HIND && k.eigen) return rettbar ? 25 : 120;   // sucht uns zwei Karten; mit zwei Handkarten rettet der Gegner sie
  if (k.name === PIRANHAS && k.eigen) return 5;                // beißt ihn jeden Zug für 80
  if (k.name === GOLEM && k.eigen) return 15;                  // sperrt seinen Helden
  if (k.puppet) return 70;
  return 60 + 30 * k.stufe + Math.min(60, k.hp / 5);
}
function besteOpfer(engine, pi) {
  const rettbar = hindRettbar(engine, pi);
  return gegnerKreaturen(engine, pi).map(k => ({ ...k, wert: opferWert(engine, pi, k, { rettbar }) })).filter(k => k.wert > -500).sort((a, b) => b.wert - a.wert);
}

function piranhasJetzt(engine, pi) {
  const o = besteOpfer(engine, pi);
  if (!o.length || (o[0].name === HIND && hindRettbar(engine, pi))) return false;   // zwei Handkarten retten die Hirschkuh, die Piranhas wären verloren
  // Ohne Cluster kommt in der Action Phase noch eine Bomblebee dazu, Piranhas dann in Main Phase 2; mit Cluster ist danach Schluss (Beschwörungssperre).
  const spaeterBesser = engine.gs.currentPhase === MAIN1 && aktionBringtBiene(engine, pi) && besteLinie(engine, pi).n === 0;
  return entfernenLohnt(engine, pi, { opfer: o[0], spaeterBesser });
}

/**
 * Plant Golem als Aktion nur, wenn keine Bomblebee zu beschwören ist — oder als sicheres Opfer: Er kann sich nicht retten wie die Hirschkuh, die Piranhas fressen ihn in Main
 * Phase 2 und die Bienen feuern.
 */
function golemOpfer(engine, pi) {
  if (!aktionFrei(engine, pi) || !kannPiranhas(engine, pi)) return false;
  if (lage(engine, pi).kreaturen.some(k => k.sicher)) return false;   // es liegt schon ein sicheres Opfer da
  return entfernenLohnt(engine, pi, { opfer: { wert: 15, eigen: true, stufe: 1 } });
}

function hindJetzt(engine, pi) {
  const ps = spieler(engine, pi), bienen = findOwnBomblebees(engine, pi), linie = besteLinie(engine, pi);
  const kommt = aktionBringtBiene(engine, pi) ? 1 + linie.n : 0;
  if (kannPiranhas(engine, pi) && gegnerKreaturen(engine, pi).length === 0 && !hindRettbar(engine, pi) && entfernenLohnt(engine, pi, { opfer: { wert: 120, eigen: true, stufe: 0 }, spaeterBesser: kommt > 0 && linie.n === 0 })) return true;
  const gesamt = bienen.length + kommt;
  if (gesamt === 0 || (ps._flashbangedDebuff && aktionFrei(engine, pi))) return false;   // Flashbang: auch die Gratis-Beschwörung beendete den Zug
  if (verminLiegt(engine, pi) || bienen.some(i => i.name === TIME && i.counters?.bombCounters > 0)) return true;
  // Vor Cluster hinlegen (danach geht es nicht mehr) — das Opfer wartet dann auf das nächste Mittel.
  return gesamt >= 2;
}

/** Folgt auf die eben beschworene Bomblebee noch eine (Cluster, freie Aktion)? Dann soll Vermin warten. */
function nochMehrBienen(engine, pi, name) {
  const m = engine._bomblebeeCluster;
  if (m && m.pi === pi) return m.rest > 0;
  if (aktionBringtBiene(engine, pi)) return true;
  if (!BOMBLEBEE_NAMES.has(name)) return false;
  const inst = juengsteBiene(engine, pi, name);
  return !!inst && clusterJetzt(engine, pi, name);
}
function juengsteBiene(engine, pi, name) {
  let best = null;
  for (const i of engine.cardInstances) if (i.zone === 'support' && !i.faceDown && kontrolleur(i) === pi && i.turnPlayed === engine.gs.turn && (!name || i.name === name) && BOMBLEBEE_NAMES.has(i.name)) best = i;
  return best;
}

/** `beschworen` = Name der auslösenden Creature (sie selbst ist kein Ziel). */
function verminJetzt(engine, pi, beschworen) {
  const L = besteOpfer(engine, pi);
  if (L.some(k => k.name === beschworen && k.inst.turnPlayed === engine.gs.turn)) L.splice(L.findIndex(k => k.name === beschworen && k.inst.turnPlayed === engine.gs.turn), 1);
  if (!L.length) return false;   // sonst fiele eine eigene Creature
  const eigen = eigenerZug(engine, pi);
  return entfernenLohnt(engine, pi, { opfer: L[0], wiederholbar: true, spaeterBesser: eigen && nochMehrBienen(engine, pi, beschworen) });
}

/** Cluster auf die eben beschworene Bomblebee? */
function clusterJetzt(engine, pi, name) {
  const inst = juengsteBiene(engine, pi, name);
  if (!inst) return false;
  const l = clusterLinie(engine, pi, inst.heroIdx, { liegt: true });
  if (l.n === 0) return false;                                       // volle Zonen / keine Bomblebee: die Karte verpuffte und sperrte nur das Beschwören
  if (aktionBringtBiene(engine, pi)) return false;                  // erst die Aktion (Pavi war nur die Zugabe), dann Cluster
  if (l.n === 1 && kannPiranhas(engine, pi) && gegnerKreaturen(engine, pi).length && entfernenLohnt(engine, pi, {})) return false;   // Piranhas in Main Phase 2 bringt mehr als eine Biene
  return true;
}

// ── Burning Fuse ─────────────────────────────────────────────────────────────

function fuseJetzt(engine, pi) {
  const L = lage(engine, pi), alt = L.bienen.filter(b => !b.neu);
  if (!alt.length) return false;
  const v = kette(L, 'fuse');
  if (v.sieg) return true;
  if (eigenerZug(engine, pi)) {
    // Erst die regulären Auslöser (Piranhas), dann die Fuse: so feuert jede Biene zweimal.
    if (kannPiranhas(engine, pi) && gegnerKreaturen(engine, pi).length && L.bienen.some(b => b.bereit) && kette(L, 'tod').ausgeloest > 0) return false;
    if (v.kos > 0) return true;
    // Volles Brett und Nachschub auf der Hand: die Fuse macht Platz. Sonst bis zum Gegnerzug aufheben — dann zählen auch die heute beschworenen Bienen.
    const platz = wirte(engine, pi).reduce((s, hi) => s + freieZonen(engine, pi, hi), 0);
    return platz === 0 && engine.gs.currentPhase === MAIN1 && v.schaden >= FUSE_SCHADEN + 150 && hand(engine, pi).filter(n => BOMBLEBEE_NAMES.has(n)).length >= 2;
  }
  return v.kos > 0 || v.schaden >= FUSE_SCHADEN || alt.length >= 4;
}

// ── Handkarten: Suche und Abwurf ─────────────────────────────────────────────

/** Wie dringend fehlt uns diese Karte (0 = gar nicht, 100+ = jetzt)? */
function bedarf(engine, pi, name) {
  const ps = spieler(engine, pi), H = hand(engine, pi), da = anzahl(H, name);
  const W = wirte(engine, pi), sm = W.map(hi => smStufe(engine, pi, hi)), bestSm = Math.max(0, ...sm);
  const bienen = findOwnBomblebees(engine, pi).length, bienenHand = H.filter(n => BOMBLEBEE_NAMES.has(n)).length, namen = new Set(H.filter(n => BOMBLEBEE_NAMES.has(n)));
  const smHand = anzahl(H, SM);
  const gegner = gegnerKreaturen(engine, pi).length, mittel = anzahl(H, PIRANHAS) + anzahl(H, VERMIN) + (verminLiegt(engine, pi) ? 1 : 0);
  const triLebt = (ps.heroes || []).some(h => h?.hp > 0 && PP.isPuppetHero(h.name));
  switch (name) {
    case BLADE: return -50;
    case SM: {
      const fehlt = W.reduce((s, _, i) => s + Math.max(0, 2 - sm[i]), 0) - smHand;
      if (bestSm < 2 && smHand === 0) return 130;
      // Alle Zonen des Beschwörers voll, der andere hat Platz, aber keine Summoning Magic: ohne sie bliebe die Aktion ungenutzt.
      if (smHand === 0 && bienenHand > 0 && !W.some((hi, i) => sm[i] > 0 && freieZonen(engine, pi, hi) > 0) && W.some((hi, i) => sm[i] === 0 && freieZonen(engine, pi, hi) > 0)) return 115;
      return fehlt > 0 ? 45 : (triLebt ? 12 : 2);
    }
    case CLUSTER: return da ? 15 : (bienenHand >= 2 ? 105 : 60) - (bestSm + smHand < 2 ? 30 : 0);
    case BEE: case CARPET: case DIVE: case TIME: {
      const grund = { [CARPET]: 80, [BEE]: 75, [TIME]: 50, [DIVE]: 45 }[name] + (name === CARPET && bestSm + smHand < 2 ? -40 : 0);
      return grund + (bienenHand === 0 ? 45 : bienenHand === 1 ? 20 : 0) + (namen.has(name) ? -30 : 0) - 8 * Math.max(0, bienenHand - 3);
    }
    case FUSE: {
      if (da) return 25;
      if (bienen >= 2) { const v = kette(lage(engine, pi), 'fuse'); return v.sieg ? 1000 : v.kos ? 180 : 95; }
      return 55;
    }
    case HIND: return da ? 8 : (mittel > 0 && bienen >= 1 ? 80 : 35);
    case PIRANHAS: return da ? 20 : ((gegner > 0 || H.includes(HIND)) && bienen >= 2 ? 100 : 40);
    case VERMIN: return da || verminLiegt(engine, pi) ? 20 : 50;
    case GATE: return da || (ps.surpriseZones || []).some(z => (z || []).includes(GATE)) ? 15 : (bienen >= 3 ? 62 : 38);
    case IDOL: return da ? 5 : 30 + (bienen >= 3 ? 20 : 0);
    case GOLEM: return da ? 5 : 30;
    case CLOWN: return 15;
    case ANKH: return (ps.heroes || []).some(h => h?.name && h.hp <= 0) ? (da ? 20 : 60) : 6;
    case TRI_AD: return !triLebt ? -40 : (ps.mainDeck || []).length >= 30 ? 85 : 45;   // Saras zieht vier Karten je Zug — solange das Deck es hergibt
    default: return 20;
  }
}
/** Behalte-Wert einer Handkarte (überzählige Kopien zählen wenig). */
function behalten(engine, pi, name) {
  const da = anzahl(hand(engine, pi), name);
  if (name === BLADE) return -50;
  if (name === FUSE) return 85 - 15 * (da - 1);
  if (name === TRI_AD) return bedarf(engine, pi, name) + 40;
  if (name === SM) { const W = wirte(engine, pi); return W.some(hi => smStufe(engine, pi, hi) < 2) ? 80 - 25 * (da - 1) : 8; }
  if (name === CLUSTER) return 75 - 25 * (da - 1);
  if (BOMBLEBEE_NAMES.has(name)) return { [CARPET]: 70, [BEE]: 68, [TIME]: 48, [DIVE]: 45 }[name] - 12 * (da - 1);
  if (name === HIND) return 42 - 18 * (da - 1);
  if (name === PIRANHAS || name === VERMIN) return 60 - 15 * (da - 1);
  return bedarf(engine, pi, name) + 15 - 10 * (da - 1);
}

function abwurfAntwort(engine, pi, pd) {
  const H = hand(engine, pi), idx = (pd.eligibleIndices || H.map((_, i) => i)).filter(i => H[i] != null);
  if (!idx.length) return undefined;
  const best = idx.map(i => ({ i, w: behalten(engine, pi, H[i]) })).sort((a, b) => a.w - b.w)[0];
  return { handIndex: best.i, cardName: H[best.i] };
}
const billigster = (engine, pi) => Math.min(...hand(engine, pi).map(n => behalten(engine, pi, n)));

// ── Mizune: welche Surprise opfern? ──────────────────────────────────────────

const verminRuecksetzbar = (engine, pi, inst) => (spieler(engine, pi).surpriseZones?.[inst.heroIdx] || []).length === 0 && !!engine.creatureEffectStillAvailable?.(inst);

/** Eigene Surprises mit dem, was sie auf dem Brett noch wert sind. */
function eigeneSurprises(engine, pi) {
  const ps = spieler(engine, pi), H = hand(engine, pi), bienen = findOwnBomblebees(engine, pi).length, out = [];
  (ps.surpriseZones || []).forEach((z, hi) => {
    const name = (z || [])[0];
    if (!name) return;
    const ersatz = H.includes(name);
    const wert = name === GATE ? (ersatz ? 12 : bienen >= 2 ? 75 : 40) : name === VERMIN ? (ersatz ? 25 : 65) : (ersatz ? 5 : 18);
    out.push({ id: `surprise-${pi}-${hi}`, heroIdx: hi, name, wert });
  });
  for (const inst of engine.cardInstances) {
    if (inst.name !== VERMIN || inst.zone !== 'support' || inst.faceDown || kontrolleur(inst) !== pi) continue;
    out.push({ id: `equip-${pi}-${inst.heroIdx}-${inst.zoneSlot}`, heroIdx: inst.heroIdx, name: VERMIN, wert: verminRuecksetzbar(engine, pi, inst) ? 60 : 0 });   // aufgedeckt: 3 Karten und eine freie Zone
  }
  return out.sort((a, b) => a.wert - b.wert);
}
/** Freiwillig ziehen? Je voller die Hand, desto früher ist Schluss — in langen Partien verlor das Deck sonst mit 15 Karten auf der Hand am leeren Deck. */
function deckReicht(engine, pi, grenze) {
  const h = hand(engine, pi).filter(n => n !== BLADE).length;
  return (spieler(engine, pi).mainDeck || []).length >= grenze + 2 * Math.max(0, h - 7);
}
function mizuneLohnt(engine, pi) {
  const s = eigeneSurprises(engine, pi)[0];
  if (!s || !deckReicht(engine, pi, DECK_MIZUNE)) return false;
  const h = hand(engine, pi).filter(n => n !== BLADE).length;
  return s.wert < (h >= 14 ? 10 : h >= 10 ? 25 : 45);
}

// ── Puppets ──────────────────────────────────────────────────────────────────

/** { heroIdx, form: 'fecta'|'ad', tokens: Set, frei (noch keine Puppet aktiviert), wechsel (andere Form erreichbar) } oder null. */
function puppen(engine, pi) {
  const ps = spieler(engine, pi);
  const hi = (ps.heroes || []).findIndex(h => h?.hp > 0 && PP.isPuppetHero(h.name));
  if (hi < 0) return null;
  const form = ps.heroes[hi].name === TRI_AD ? 'ad' : 'fecta';
  const lock = engine.gs._puppetActiveLock?.[`${pi}-${hi}`];
  const wechsel = PP.triAdHoptFree(engine.gs, pi) && (form === 'ad' ? (ps.heroes[hi]._formStack || []).length > 0 : hand(engine, pi).includes(TRI_AD));
  return { heroIdx: hi, form, tokens: new Set(PP.puppetTokensInColumn(engine, pi, hi).map(c => c.name)), frei: !(lock && lock.turn === engine.gs.turn), wechsel };
}

/** Drei Opfer für Shishi: `sicher`, wenn der Gegner unter drei Creatures wählen muss (dann feuern die Bienen auf jeden Fall). */
function shishiWahl(engine, pi, ziele = null) {
  const { baseCardName } = require('./_hooks');
  const alle = ziele || require('./_targeting-shared').collectNonHeroBoardTargets(engine.gs, engine);
  const rettbar = hindRettbar(engine, pi), K = new Map(gegnerKreaturen(engine, pi).map(k => [k.inst.id, k])), oi = engine.opponentOf(pi);
  const best = new Map();
  for (const t of alle) {
    const inst = t.cardInstance || t._cardInstance;
    const ctrl = inst ? (engine.kontrolleurVon?.(inst) ?? kontrolleur(inst)) : t.owner;
    if (ctrl !== oi) continue;
    const k = inst && K.get(inst.id);
    if (k?.immun) continue;
    const stapel = t.type === 'ability' ? (spieler(engine, t.owner).abilityZones?.[t.heroIdx]?.[t.slotIdx ?? t.zoneSlot] || []).length : 0;
    const wert = k ? opferWert(engine, pi, k, { rettbar }) + 40 : t.type === 'ability' ? 30 + 10 * stapel : t.type === 'area' ? 80 : 45;
    const n = baseCardName(t.cardName);
    if (!best.has(n) || best.get(n).wert < wert) best.set(n, { id: t.id, wert, tod: !!k && !k.puppet && !(k.name === HIND && rettbar) });
  }
  const l = [...best.values()].sort((a, b) => (b.tod - a.tod) || (b.wert - a.wert)).slice(0, 3);
  return l.length === 3 ? { ids: l.map(x => x.id), sicher: l.every(x => x.tod), wert: Math.min(...l.map(x => x.wert)) } : null;
}

/**
 * Welche Puppet ist diesen Zug die beste? { token, form, wert, spaet } — `spaet`: Schutz (Vinny/Laki) gehört hinter die Beschwörungen.
 * Richtwerte: 100 = eine dringend gesuchte Karte bzw. eine Bomblebee mehr.
 */
function puppenWahl(engine, pi) {
  const P = puppen(engine, pi);
  if (!P || !P.frei) return null;
  const ps = spieler(engine, pi), H = hand(engine, pi), deck = (ps.mainDeck || []).length;
  const linie = besteLinie(engine, pi), kommt = aktionBringtBiene(engine, pi) ? 1 + linie.n : 0;
  const bienen = findOwnBomblebees(engine, pi).length;
  const nutzbar = (t) => {
    const heim = t === SHISHI || t === BRAMMI || t === VINNY ? 'fecta' : 'ad';
    if (heim === P.form) return PP.puppetTokensInColumn(engine, pi, P.heroIdx).some(c => c.name === t && (c.controller ?? c.owner) === pi && engine.creatureEffectStillAvailable(c));   // eingefroren, gesperrt …: dann eine andere
    return P.wechsel && P.tokens.has(heim === 'ad' ? PP.TO_FECTA[t] : PP.TO_AD[t]);
  };
  const W = {};
  // Brammi: eine beliebige Karte. Holt sie Fuse zum Kill oder das fehlende Stück, schlägt sie alles.
  if (nutzbar(BRAMMI) && deck > DECK_SUCHE) W[BRAMMI] = 15 + Math.max(...[...new Set(ps.mainDeck)].map(n => bedarf(engine, pi, n)));
  // Saras: vier Karten, eine weg — stark mit kleiner Hand, wertlos mit voller, tabu bei dünnem Deck.
  const h = H.filter(n => n !== BLADE).length;
  if (nutzbar(SARAS) && deckReicht(engine, pi, DECK_SARAS)) W[SARAS] = (h <= 5 ? 145 : h <= 8 ? 115 : h <= 11 ? 70 : 25) * (deck < 26 ? 0.6 : 1);
  // Pavi: eine Bomblebee mehr, VOR Cluster (danach ist Beschwören gesperrt) und nur, wenn für Aktion und Cluster trotzdem noch Bienen und Zonen bleiben.
  // Unter Flashbang („your turn ends after your first Action") wäre Pavis Beschwörung die Aktion und der Zug vorbei — dann lieber normal beschwören, mit Cluster.
  if (nutzbar(PAVI) && !ps.summonLocked && !ps._flashbangedDebuff) {
    const beschwoerbar = H.filter(n => BOMBLEBEE_NAMES.has(n) && wirte(engine, pi).some(hi => kannBeschwoeren(engine, pi, hi, n))).length;
    const platz = wirte(engine, pi).reduce((s, hi) => s + freieZonen(engine, pi, hi), 0);
    if (beschwoerbar >= kommt + 1 && platz >= kommt + 1) W[PAVI] = 115 + (H.includes(FUSE) ? 35 : 0) + (bienen + kommt >= 3 ? 15 : 0);
    else if (H.includes(GOLEM) && H.includes(PIRANHAS) && bienen >= 2) W[PAVI] = 90;
  }
  // Shishi: sicherer Tod beim Gegner = alle bereiten Bienen feuern; sonst nur Störung. Kostet eine Handkarte (gern The Sacred Blade).
  if (nutzbar(SHISHI) && H.length > 0) {
    const s = shishiWahl(engine, pi);
    if (s) {
      const v = kette(lage(engine, pi), 'tod');
      W[SHISHI] = (s.sicher ? (v.sieg ? 5000 : v.kos * 250 + v.schaden * 0.55 + s.wert * 0.4) : s.wert * 0.6) - Math.max(0, billigster(engine, pi)) * 0.5;
    }
  }
  // Vinny: ein Effekt des Gegners prallt an ALLEN Creatures ab — je mehr Bienen, desto besser. Laki: ein gezielter Effekt trifft jemand anderen.
  const gate = (ps.surpriseZones || []).some(z => (z || []).includes(GATE));
  const marken = (k) => engine.cardInstances.some(c => c.zone === 'support' && kontrolleur(c) === pi && c.counters?.[k]);
  const ziel = bienen + kommt;
  if (nutzbar(VINNY)) W[VINNY] = marken('preserve') ? 5 : ziel * 32 * (gate ? 0.6 : 1) + (H.includes(FUSE) && ziel >= 2 ? 30 : 0);
  if (nutzbar(LAKI)) W[LAKI] = marken('luck') ? 5 : 35 + ziel * 8 + ((ps.heroes || []).some(x => x?.hp > 0 && x.hp <= 150) ? 45 : 0);
  let best = null;
  for (const [token, wert] of Object.entries(W)) if (!best || wert > best.wert) best = { token, wert };
  if (!best) return null;
  best.form = best.token === SHISHI || best.token === BRAMMI || best.token === VINNY ? 'fecta' : 'ad';
  best.spaet = best.token === VINNY || best.token === LAKI;
  best.alle = W;
  best.P = P;
  return best;
}
/** Ist die gewählte Puppet JETZT dran? */
function puppeDran(engine, pi, w) {
  if (!w) return false;
  if (w.spaet) return engine.gs.currentPhase === MAIN2 || (engine.gs.currentPhase === MAIN1 && !aktionBringtBiene(engine, pi));
  // Shishi in Main Phase 1 nur, wenn danach nicht noch Bienen dazukommen (Töten geht auch unter der Beschwörungssperre) — außer es fällt ein Held.
  if (w.token === SHISHI && engine.gs.currentPhase === MAIN1 && aktionBringtBiene(engine, pi)) return kette(lage(engine, pi), 'tod').kos > 0;
  return true;
}

// ── Vertrag ──────────────────────────────────────────────────────────────────

function veto(engine, pi, a) {
  const ps = spieler(engine, pi), n = a?.cardName;
  if (!n || !ps) return false;
  switch (a.art) {
    case 'karte':
      if (n === FUSE) return !fuseJetzt(engine, pi);
      if (n === HIND) return !hindJetzt(engine, pi);
      if (n === PIRANHAS) return !piranhasJetzt(engine, pi);
      if (n === GOLEM) return aktionBringtBiene(engine, pi) && !golemOpfer(engine, pi);
      if (BOMBLEBEE_NAMES.has(n) && a.heroIdx != null) return falscherWirt(engine, pi, a.heroIdx, n);
      return false;
    case 'ueberraschung': return !ueberraschungPasst(engine, pi, n, a.heroIdx);
    case 'heldEffekt':
      if (n === MIZUNE) return !mizuneLohnt(engine, pi);
      if (n === TRI_AD) { const w = puppenWahl(engine, pi); return !(w && w.form === 'fecta' && puppeDran(engine, pi, w)); }
      return false;
    case 'kreaturEffekt': {
      if (!PP.isPuppetToken(n)) return false;
      const w = puppenWahl(engine, pi);
      return !w || w.token !== n || !puppeDran(engine, pi, w);
    }
    case 'faehigkeit':
      return n === INVENTING && (!deckReicht(engine, pi, DECK_INVENTING) || !(hand(engine, pi).length && billigster(engine, pi) < 50));
    case 'faehigkeitAnlegen': {
      if (n !== SM) return false;
      const W = wirte(engine, pi), offen = W.filter(hi => smStufe(engine, pi, hi) < 2 && !ps.abilityGivenThisTurn?.[hi]);
      if (!W.includes(a.heroIdx)) return offen.length > 0 || (anzahl(hand(engine, pi), SM) < 2 && W.some(hi => smStufe(engine, pi, hi) < 2));   // Tri Fecta: nur überzählige (Creativity zieht)
      if (smStufe(engine, pi, a.heroIdx) >= 2) return true;                               // Stufe 3 braucht das Deck nicht
      const best = Math.max(...offen.map(hi => smStufe(engine, pi, hi)));                 // erst EIN Held auf Stufe 2 (Cluster, Carpet), dann der andere
      return smStufe(engine, pi, a.heroIdx) < best;
    }
    default: return false;
  }
}

/** Surprise-Plätze: Vermin nie beim Haupt-Beschwörer (sie kostet beim Aufdecken eine Zone) und nie bei Tri Fecta (dort ist nie eine frei); der Clown am liebsten dort. */
function ueberraschungPasst(engine, pi, name, hi) {
  const ps = spieler(engine, pi), H = hand(engine, pi), W = wirte(engine, pi), haupt = hauptHeld(engine, pi), frei = (i) => (ps.surpriseZones?.[i] || []).length === 0;
  // Dort liegt eine aufgedeckte Vermin, die gleich zurück in die Surprise Zone kann: Platz lassen.
  if (engine.cardInstances.some(c => c.name === VERMIN && c.zone === 'support' && !c.faceDown && kontrolleur(c) === pi && c.heroIdx === hi && verminRuecksetzbar(engine, pi, c))) return false;
  if (name === VERMIN) return W.includes(hi) && (hi !== haupt || W.length === 1);
  const verminPlatz = H.includes(VERMIN) && W.includes(hi) && hi !== haupt && W.length > 1;
  if (name === GATE) return !verminPlatz;
  if (name === CLOWN) {
    if (!W.includes(hi)) return true;
    return !verminPlatz && !H.includes(GATE) && !(ps.heroes || []).some((h, i) => h?.name && h.hp > 0 && !W.includes(i) && frei(i));
  }
  return true;
}

function vorrang(engine, pi, a) {
  const n = a?.cardName;
  if (!n || !eigenerZug(engine, pi)) return 0;
  switch (a.art) {
    case 'karte': {
      if (n === FUSE) return fuseJetzt(engine, pi) ? 3 : 0;
      if (n === HIND) return hindJetzt(engine, pi) ? 4 : 0;
      if (n === PIRANHAS) return piranhasJetzt(engine, pi) ? 5 : 0;
      if (n === GOLEM) return golemOpfer(engine, pi) ? 4 : 0;
      if (BOMBLEBEE_NAMES.has(n) && a.heroIdx != null) { const l = besteLinie(engine, pi); return l.n > 0 && l.hi === a.heroIdx && l.ausloeser === n ? 1 + l.n : 0; }
      return 0;
    }
    case 'form': { const w = n === TRI_AD ? puppenWahl(engine, pi) : null; return w && w.form === 'ad' && w.P.form === 'fecta' && puppeDran(engine, pi, w) ? 1 : 0; }
    case 'heldEffekt':
      if (n === MIZUNE) return mizuneLohnt(engine, pi) ? 1 : 0;
      if (n === TRI_AD) { const w = puppenWahl(engine, pi); return w && w.form === 'fecta' && puppeDran(engine, pi, w) ? 2 : 0; }
      return 0;
    case 'kreaturEffekt': {
      const w = PP.isPuppetToken(n) ? puppenWahl(engine, pi) : null;
      return w && w.token === n && puppeDran(engine, pi, w) ? 1 : 0;
    }
    default: return 0;
  }
}

function antwort(engine, pi, pd) {
  const t = pd?.type, titel = pd?.title;
  if (t === 'confirm') {
    if (titel === VERMIN) return verminJetzt(engine, pi, pd.showCard) ? { confirmed: true } : null;
    if (titel === IDOL) return { confirmed: true };   // das Fenster geht nur auf, wenn mindestens zwei eigene Creatures getroffen würden
    if (titel === FUSE) return fuseJetzt(engine, pi) ? { confirmed: true } : null;
    if (titel === CLUSTER) return clusterJetzt(engine, pi, /^(.*) was summoned!/.exec(pd.message || '')?.[1]) ? { confirmed: true } : null;
    if (titel === CLOWN) {   // die Karte legt dem Gegner eine Creature derselben Stufe hin — nie Bomblebee oder Carpet Bomblebee, die schössen dann auf uns
      const D = db(engine), H = hand(engine, pi), st = D[pd.showCard] ? engine.aktuelleStufe(D[pd.showCard], engine.opponentOf(pi)) : null;
      if (st == null) return undefined;
      return CLOWN_GAST.some(n => H.includes(n) && engine.aktuelleStufe(D[n], pi, { handIdx: H.indexOf(n) }) === st && !(n === HIND && engine.cardInstances.some(c => c.name === HIND && c.zone === 'support'))) ? { confirmed: true } : null;
    }
    return undefined;
  }
  if ((t === 'forceDiscard' || t === 'forceDiscardCancellable') && pd.costKind !== 'protect' && !pd.alternatingChain && !pd.kartenTausch) return abwurfAntwort(engine, pi, pd);
  if (t === 'heroAction' && titel === PAVI) return paviWahl(engine, pi, pd);
  if (t === 'cardGallery' && titel === CLUSTER) {
    const c = [...(pd.cards || [])].sort((x, y) => bienenWert(engine, pi, y.name) - bienenWert(engine, pi, x.name))[0];
    return c ? { cardName: c.name, source: c.source } : undefined;
  }
  if (t === 'cardGallery' && titel === BRAMMI) {
    const c = [...(pd.cards || [])].sort((x, y) => bedarf(engine, pi, y.name) - bedarf(engine, pi, x.name))[0];
    return c ? { cardName: c.name, source: c.source } : undefined;
  }
  if (t === 'cardGalleryMulti' && titel === HIND) {
    if ((spieler(engine, pi).mainDeck || []).length <= DECK_SUCHE) return null;
    return { selectedCards: [...(pd.cards || [])].sort((x, y) => bedarf(engine, pi, y.name) - bedarf(engine, pi, x.name)).slice(0, pd.selectCount || 1).map(c => c.name) };
  }
  if (t === 'handPick' && titel === CLOWN) {   // was dem Gegner am wenigsten hilft und uns am meisten: Golem sperrt, Hind ist ein Opfer, Bienen nur zur Not
    const rang = [...CLOWN_GAST, BEE, CARPET], H = hand(engine, pi);
    const i = [...(pd.eligibleIndices || [])].sort((x, y) => (rang.indexOf(H[x]) + 1 || 99) - (rang.indexOf(H[y]) + 1 || 99))[0];
    return i == null ? undefined : { selectedCards: [{ handIndex: i, cardName: H[i] }] };
  }
  return undefined;
}

/** Pavis Zusatz-Beschwörung: die beste Bomblebee neben dem, was Aktion und Cluster brauchen, zum Zweithelden. */
function paviWahl(engine, pi, pd) {
  const H = hand(engine, pi), linie = besteLinie(engine, pi), brauche = [linie.ausloeser, ...(linie.namen || [])];
  const kand = [];
  for (const n of new Set(pd.eligibleCards || [])) {
    const helden = pd.heroIndicesByCard?.[n] || [];
    for (const hi of helden) {
      if (BOMBLEBEE_NAMES.has(n)) {
        if (!kannBeschwoeren(engine, pi, hi, n)) continue;
        const uebrig = anzahl(H, n) - anzahl(brauche, n);
        kand.push({ n, hi, w: bienenWert(engine, pi, n) + (uebrig > 0 ? 200 : 0) + (linie.n > 0 && hi === linie.hi ? -400 : 0) });
      } else if (n === GOLEM) kand.push({ n, hi, w: 60 });
    }
  }
  const best = kand.sort((a, b) => b.w - a.w)[0];
  if (!best) return { cancelled: true };
  const z = spieler(engine, pi).supportZones?.[best.hi] || [];
  const slot = [0, 1, 2].find(i => (z[i] || []).length === 0);
  if (slot == null) return { cancelled: true };
  return { cardName: best.n, handIndex: H.indexOf(best.n), heroIdx: best.hi, zoneSlot: slot };
}

function beansprucht(engine, pi, pd) {
  const t = pd?.type, titel = pd?.title;
  return (t === 'cardGallery' && (titel === CLUSTER || titel === BRAMMI)) || (t === 'cardGalleryMulti' && titel === HIND)
    || (t === 'confirm' && (titel === VERMIN || titel === FUSE || titel === CLUSTER || titel === CLOWN)) || (t === 'handPick' && titel === CLOWN) || (t === 'heroAction' && titel === PAVI);
}

// ── Zielwahl ─────────────────────────────────────────────────────────────────

function ziel(engine, pi, { validTargets, config }) {
  const T = validTargets || [], titel = config?.title;
  if (!T.length) return undefined;
  if (titel === BEE) {
    // Den Treffer mit der besten Fortsetzung: Kill (Kette!) vor Schaden, Schaden gebündelt auf angeschlagene Helden.
    const L = lage(engine, pi), f = engine._burningFuse;
    const ich = L.bienen.find(b => b.name === BEE && b.bereit);
    let art = 'tod';
    if (f && f.pi === pi) { L.fuse = f.rest.map(id => L.bienen.find(b => b.id === id)).filter(Boolean); art = 'fuse'; }
    else if (ich) ich.bereit = false;   // diese Biene schießt gerade
    const kand = T.filter(t => t.type === 'hero' ? L.helden.some(h => h.id === t.id) : L.kreaturen.some(k => k.id === t.id && !(k.eigen && k.name !== HIND && !L.bienen.some(b => b.bereit))));
    if (!kand.length) return undefined;
    const best = kand.map(t => ({ t, w: kette(L, art, t).wert })).sort((a, b) => b.w - a.w)[0];
    return [best.t.id];
  }
  if (titel === TIME) {
    const K = new Map(gegnerKreaturen(engine, pi).map(k => [k.inst.id, k])), L = lage(engine, pi), rettbar = hindRettbar(engine, pi);
    const v = kette(L, 'tod').wert;
    const wert = (t) => {
      const inst = t.cardInstance || t._cardInstance, k = inst && K.get(inst.id);
      if (k) return (k.immun ? 0 : k.hp <= 150 ? 1000 + (k.name === HIND && rettbar ? v * 0.5 : v) : 500) + opferWert(engine, pi, k, { rettbar });
      if (PP.isPuppetToken(t.cardName)) return -500;                                      // träfe den HP-Vorrat von Tri Fecta/Tri Ad
      if (inst?.counters?._damageDestroyImmune) return 100;                              // eine andere geladene Time Bomblebee: der Schaden verpufft
      return BOMBLEBEE_NAMES.has(t.cardName) ? -bienenWert(engine, pi, t.cardName) : -20;  // sonst die billigste eigene (aufgedeckte Vermin)
    };
    return [T.map(t => ({ t, w: wert(t) })).sort((a, b) => b.w - a.w)[0].t.id];
  }
  if (titel === PIRANHAS || titel === VERMIN) {
    const K = new Map(besteOpfer(engine, pi).map(k => [k.inst.id, k])), wert = (t) => K.get((t.cardInstance || t._cardInstance)?.id)?.wert ?? -1000;
    const best = T.map(t => ({ t, w: wert(t) })).sort((a, b) => b.w - a.w)[0];
    if (best.w <= -500) return config.cancellable ? [] : undefined;
    return [best.t.id];
  }
  if (titel === DIVE) {   // unter das Deck: nie die eigenen Gastgeschenke, lieber Kreaturen, Areas und hohe Ability-Stapel
    const K = new Map(gegnerKreaturen(engine, pi).map(k => [k.inst.id, k]));
    const wert = (t) => {
      const inst = t.cardInstance || t._cardInstance, k = inst && K.get(inst.id);
      if (inst && (inst.originalOwner ?? inst.owner) === pi) return -100;
      if (k) return k.immun ? -50 : 55 + 25 * k.stufe;
      if (t.type === 'area') return 90;
      if (t.type === 'surprise') return 50;
      if (t.type === 'ability') return 35 + 15 * (spieler(engine, t.owner).abilityZones?.[t.heroIdx]?.[t.slotIdx] || []).length + (spieler(engine, t.owner).heroes?.[t.heroIdx]?.hp > 0 ? 0 : -60);
      return 65;
    };
    return [T.map(t => ({ t, w: wert(t) })).sort((a, b) => b.w - a.w)[0].t.id];
  }
  if (titel === SHISHI && config.maxTotal === 3) return shishiWahl(engine, pi, T)?.ids;
  if (titel === MIZUNE) {
    const w = eigeneSurprises(engine, pi).find(s => T.some(t => t.id === s.id));
    return w ? [w.id] : undefined;
  }
  return undefined;
}

/** Starthand: ohne Bomblebee (oder mit nur einer und ohne Cluster/Summoning Magic) kommt der Motor in Zug 1 nicht in Gang. */
function mulligan(engine, pi, H) {
  const bienen = (H || []).filter(n => BOMBLEBEE_NAMES.has(n)).length;
  return bienen >= 2 || (bienen === 1 && (H.includes(SM) || H.includes(CLUSTER))) ? 'keep' : 'mulligan';
}

module.exports = {
  name: 'bomblebee',
  gilt, veto, vorrang, antwort, beansprucht, ziel, mulligan,
  handwert: (engine, pi, name) => (name === BLADE ? 0 : undefined),
  // Bausteine (Tests)
  kette, lage, puppenWahl, puppeDran, fuseJetzt, hindJetzt, golemOpfer, piranhasJetzt, verminJetzt, clusterJetzt, clusterLinie, besteLinie, bedarf, behalten, deckReicht, ueberraschungPasst, shishiWahl, eigeneSurprises, mizuneLohnt,
};
