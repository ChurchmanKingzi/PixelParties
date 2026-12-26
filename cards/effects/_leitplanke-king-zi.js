// ═══════════════════════════════════════════
//  CPU-LEITPLANKE: Timeless King Zi (Structure Deck „Bloody King Zi": Cooldin, Zi, Kazena)
//
//  Spielplan (mit dem Spielgestalter abgestimmt, 26.12.2026):
//   · Zi ist die Kanone: solange er wirken kann, gehört ihm jede Aktion. Der Gegner wählt das für uns schwächste der drei Angebote — das Angebot maximiert also das MINIMUM.
//   · Giga Steroids lässt ihn zweimal wirken. Im ersten Angebot steht keine Flame Avalanche (sie sperrt jeden weiteren Schaden des Zuges), dafür gern Disruption Ray:
//     sie verdoppelt am wertvollsten Ziel den Schaden der zweiten Aktion UND den des nächsten Zuges.
//   · Spells, die das Deck nicht aus der Hand wirken kann, mischt Leadership zurück ins Deck (Zis Vorrat). Pyroblast und Chaos Magic (Stufe 0, jeder Held kann sie) bleiben mit viel
//     höherem Rang auf der Hand — erst recht, wenn Zi angeschlagen ist, und immer, wenn er tot ist.
//   · Blood Rock trifft beide Seiten: Cooldin legt sie nicht blind, sondern wenn sie dem Gegner mehr schadet als uns. Diver Helmets zuerst auf Zi.
//   · Trade (5 Karten des eigenen Decks für Gold) nur, wenn das Gold sofort Steroids oder einen Helm bezahlt.
//   · Kazena füllt erst auf, wenn die übrigen Such- und Ziehkarten gespielt sind — danach kommt in diesem Zug keine Karte mehr auf die Hand.
//  Gilt für jedes Deck mit Zi und genug Normal-Spells (auch Kampagnen-Decks): Fehlt eine Karte, entfällt nur ihr Teil.
// ═══════════════════════════════════════════

'use strict';

const { loadCardEffect } = require('./_loader');
const { hasCardType } = require('./_hooks');

const ZI = 'Timeless King Zi', TEMPESTE = 'Tempeste, the Weather Fairy', COOLDIN = 'Cooldin, King of Coolness', KAZENA = 'Kazena, the Storming Rebel';
const STEROIDS = 'Giga Steroids', HELM = 'Diver Helmet', GLOVE = 'Magnetic Glove', JOURNAL = 'Alchemic Journal', CHEST = 'Treasure Chest', MONEY = 'Play Money', TEA = 'Tea';
const ROCK = 'Blood Rock', AVALANCHE = 'Flame Avalanche', CHAIN = 'Chain Lightning', FIREBALL = 'Fireball', STORM = 'Gathering Storm', PYRO = 'Pyroblast', CHAOS = 'Chaos Magic';
const RAY = 'Disruption Ray', TRIAL = 'Trial of Dominance', QUICKNESS = 'Elixir of Quickness', MAGPOTION = 'Magnetic Potion';
const LEADERSHIP = 'Leadership', PERFORMANCE = 'Performance', ALCHEMY = 'Alchemy', TRADE = 'Trade', ADVENTURE = 'Adventurousness';
const MAIN1 = 2, ACTION = 3;
const ZIEHT = new Set([QUICKNESS, MAGPOTION]);
const STUFE0 = new Set([PYRO, CHAOS]);   // wirkt jeder Held aus der Hand

const db = (engine) => engine._getCardDB();
const spieler = (engine, pi) => engine.gs.players[pi];
const hand = (engine, pi) => spieler(engine, pi).hand || [];
const anzahl = (liste, name) => (liste || []).reduce((n, c) => n + (c === name ? 1 : 0), 0);
const eigenerZug = (engine, pi) => engine.gs.activePlayer === pi;
const kontrolleur = (inst) => inst.controller ?? inst.owner;
const lebt = (h) => !!h?.name && h.hp > 0;
const handelt = (h) => lebt(h) && !h.statuses?.frozen && !h.statuses?.stunned && !h.statuses?.negated;

/** Spells, die Zi anbieten darf (keine Surprises/Reactions), je Name einmal mit aktueller Stufe im Deck. */
function vorrat(engine, pi, deck = spieler(engine, pi).mainDeck || []) {
  const D = db(engine), out = [];
  for (const n of new Set(deck)) {
    const cd = D[n];
    if (!cd || !hasCardType(cd, 'Spell') || cd.subtype === 'Surprise' || cd.subtype === 'Reaction') continue;
    out.push({ name: n, level: engine.spellStufeUeberall(cd, pi, 'deck') || 0 });
  }
  return out;
}

function gilt(engine, pi) {
  const ps = engine.gs?.players?.[pi];
  if (!ps || !(ps.heroes || []).some(h => h?.name === ZI)) return false;
  const D = db(engine);
  return [...(ps.mainDeck || []), ...(ps.hand || [])].filter(n => D[n] && hasCardType(D[n], 'Spell') && !['Surprise', 'Reaction'].includes(D[n].subtype)).length >= 8;
}

const ziIdx = (engine, pi) => (spieler(engine, pi).heroes || []).findIndex(h => h?.name === ZI);
const zi = (engine, pi) => spieler(engine, pi).heroes?.[ziIdx(engine, pi)];

/** Kann Zi jetzt wirken (lebt, nicht gesperrt, legales Angebot, Gegner nicht im Erstrunden-Schutz)? */
function ziBereit(engine, pi) {
  if (!handelt(zi(engine, pi)) || engine.ersterZugGeschuetzt?.(engine.opponentOf(pi), pi)) return false;
  const inst = engine.cardInstances.find(c => c.owner === pi && c.zone === 'hero' && c.heroIdx === ziIdx(engine, pi));
  if (!inst) return false;
  try { return !!loadCardEffect(ZI).canActivateHeroEffect(engine._createContext(inst, { event: 'canHeroEffectCheck' })); } catch { return false; }
}
function aktionFrei(engine, pi) {
  if (!eigenerZug(engine, pi) || engine.gs.currentPhase > ACTION) return false;
  try { return !engine.mainActionSpent(pi); } catch { return engine.gs.currentPhase < ACTION; }
}
/** Folgt in diesem Zug nach der laufenden Aktion noch eine zweite (Giga Steroids aktiv, Hauptaktion läuft gerade erst)? */
const zweiteFolgt = (engine, pi) => !!spieler(engine, pi).onSteroids && (engine.zweiteAktionOffen ? !engine.zweiteAktionOffen(pi) : aktionFrei(engine, pi));

// ── Wert eines Spells in der jetzigen Lage ───────────────────────────────────

function gegnerLage(engine, pi) {
  const oi = engine.opponentOf(pi), D = db(engine);
  const helden = engine.heroesControlledBy(oi).filter(x => lebt(x.hero)).map(({ physOwner, heroIdx, hero }) => ({
    id: `hero-${physOwner}-${heroIdx}`, owner: physOwner, heroIdx, hp: hero.hp, mal: hero.buffs?.disrupted ? 2 : 1, immun: !!hero.statuses?.shielded || !!hero.statuses?.immune, hero,
  }));
  const T = helden.find(t => t.hero.name === TEMPESTE && !t.hero.statuses?.negated);
  for (const t of helden) t.ab = T && t !== T ? 100 : 0;
  const kreaturen = [];
  for (const inst of engine.cardInstances) {
    if (inst.zone !== 'support' || inst.faceDown || kontrolleur(inst) !== oi) continue;
    const cd = engine.getEffectiveCardData(inst) || D[inst.name];
    if (!cd || !hasCardType(cd, 'Creature')) continue;
    kreaturen.push({ hp: inst.counters?.currentHp ?? cd.hp ?? 0, stufe: cd.level || 0 });   // stufe-ok: Kreatur auf dem Brett, nur als Wertmaß
  }
  return { helden, kreaturen };
}
const KILL = 180;
/** Schaden, der bei `t` wirklich ankommt: erst das Vielfache (Disruption Ray), dann der feste Abzug (Tempeste: 100 weniger für ihre Mitstreiter). */
const ankommt = (t, dmg) => t.immun ? 0 : Math.max(0, dmg * t.mal - t.ab);
function treffer(t, dmg) {
  if (t.immun) return 0;
  const d = ankommt(t, dmg);
  return Math.min(t.hp, d) + (d >= t.hp ? KILL : 0);
}
const kreaturTreffer = (k, dmg) => 0.35 * Math.min(k.hp, dmg) + (dmg >= k.hp ? 20 + 15 * k.stufe : 0);
const toetetAlle = (L, dmgVon) => L.helden.length > 0 && L.helden.every((t, i) => ankommt(t, dmgVon(t, i)) >= t.hp);

/** Liegt Blood Rock (gleich welche Seite) und trifft sie diesen Helden (kein Diver Helmet)? */
const rockLiegt = (engine) => engine.cardInstances.some(c => c.zone === 'area' && c.name === ROCK);
const helmAuf = (engine, seite, hi) => engine.cardInstances.some(c => c.name === HELM && c.zone === 'support' && !c.faceDown && c.heroIdx === hi && engine.physicalSide(c) === seite);

/** Disruption Ray: wie viel MEHR Schaden nimmt dieses Ziel bis zum Ende unseres nächsten Zuges? */
function rayWert(engine, pi, t, nochEine) {
  if (t.immun || t.mal > 1) return 0;
  const stuerme = engine.cardInstances.filter(c => c.name === STORM && c.zone === 'support' && kontrolleur(c) === pi).length;
  // Burst zählt voll: die zweite Aktion dieses Zuges, dann Blood Rock und Gathering Storm im Gegnerzug. Unser nächster Zug (rund 130) nur halb — bis dahin kann viel passieren.
  const sofort = (nochEine ? 170 : 0) + (rockLiegt(engine) && !helmAuf(engine, t.owner, t.heroIdx) ? 100 : 0) + 70 * stuerme;
  if (t.ab) return 0.5 * Math.min(t.hp, 150);   // ohne Ray kommt hier kaum etwas an, mit Ray 150 × 2 − 100 je Treffer: der Abzug frisst den Burst größtenteils auf
  const rest = Math.max(0, t.hp - 2 * sofort);
  return Math.min(t.hp, 2 * sofort) - Math.min(t.hp, sofort) + (2 * sofort >= t.hp && sofort < t.hp ? KILL : 0) + 0.5 * (Math.min(rest, 260) - Math.min(rest, 130));
}
function besteRay(engine, pi, L, nochEine) {
  let best = null;
  for (const t of L.helden) {
    let wert = 0;
    try { wert = require('./_cpu').cpuHeroWert(engine, t.owner, t.heroIdx) || 0; } catch { /* nur Feinabstimmung */ }
    const w = rayWert(engine, pi, t, nochEine);
    if (!best || w + 0.2 * wert > best.w + best.bonus) best = { t, w, bonus: 0.2 * wert };
  }
  return best;
}

/** Was bringt `name`, wenn Zi ihn jetzt wirkt? In Schadenspunkten; `nochEine` = danach folgt in diesem Zug noch eine Aktion. */
function spellWert(engine, pi, name, L, nochEine) {
  const H = L.helden, K = L.kreaturen, summe = (l) => l.reduce((a, b) => a + b, 0);
  switch (name) {
    case AVALANCHE: return (toetetAlle(L, () => 150) ? 1e5 : 0) + summe(H.map(t => treffer(t, 150))) + summe(K.map(k => kreaturTreffer(k, 150))) - (nochEine ? 260 : 0);
    case PYRO: return (toetetAlle(L, () => 100) ? 1e5 : 0) + summe(H.map(t => treffer(t, 100))) + summe(K.map(k => Math.max(0, kreaturTreffer(k, 100) - 10))) - 8 * H.length;
    case CHAIN: {   // der Gegner verteilt 200/150/100 auf seine Heroes: die für uns schlechteste Reihenfolge
      const D = [200, 150, 100], n = H.length;
      if (!n) return 0;
      const reihen = n === 1 ? [[0]] : n === 2 ? [[0, 1], [1, 0]] : [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
      let min = Infinity;
      for (const r of reihen) min = Math.min(min, (toetetAlle(L, (t, i) => D[r[i]]) ? 1e5 : 0) + summe(H.map((t, i) => treffer(t, D[r[i] ?? 2]))));
      return min + (n < 3 && K.length ? 25 : 0);
    }
    case FIREBALL: {
      const w = [...H.map(t => treffer(t, 150)), ...K.map(k => kreaturTreffer(k, 150))].sort((a, b) => b - a);
      return (H.length <= 2 && toetetAlle(L, () => 150) ? 1e5 : 0) + (w[0] || 0) + (w[1] || 0);
    }
    case STORM: {
      const hi = ziIdx(engine, pi), frei = (spieler(engine, pi).supportZones?.[hi] || [[], [], []]).slice(0, 3).some(z => (z || []).length === 0);
      if (!frei || !H.length) return 0;
      const runden = Math.max(1, Math.min(3, Math.ceil(summe(H.map(t => t.hp)) / 450)));   // so lange läuft die Partie noch
      const ziele = [...H.map(t => treffer(t, 70)), ...K.map(k => kreaturTreffer(k, 70))].sort((a, b) => a - b).slice(0, 3);   // er wählt die billigsten
      return summe(ziele) * (1 + 0.7 * (runden - 1)) * (zi(engine, pi).hp <= 150 ? 0.8 : 1);
    }
    case RAY: return besteRay(engine, pi, L, nochEine)?.w || 0;
    case TRIAL: return K.length ? summe(K.map(k => 40 + 35 * k.stufe + 0.2 * k.hp)) - (nochEine ? 150 : 0) : 0;
    case CHAOS: return 190;   // zufälliger Spell — mal alles, mal nichts
    default: {   // fremde Spells (Kampagnen-Decks): Stufe als grobes Maß
      const cd = db(engine)[name];
      return 80 + 90 * (cd ? engine.spellStufeUeberall(cd, pi, 'deck') || 0 : 0);
    }
  }
}

/** Bestes Dreier-Angebot: das Minimum zählt (der Gegner wählt), der Rest nur als Zünglein. `null` = kein legales. */
function angebot(engine, pi, spells, nochEine) {
  const L = gegnerLage(engine, pi), S = spells.map(s => ({ ...s, w: spellWert(engine, pi, s.name, L, nochEine) }));
  let best = null;
  for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) for (let k = j + 1; k < S.length; k++) {
    if (S[i].level + S[j].level + S[k].level > 6) continue;   // stufe-ok: Eintrag trägt schon die aktuelle Stufe
    const w = [S[i].w, S[j].w, S[k].w], min = Math.min(...w), wert = min + 0.05 * Math.min(1500, w[0] + w[1] + w[2] - min);
    if (!best || wert > best.wert) best = { namen: [S[i].name, S[j].name, S[k].name], min, wert };
  }
  return best;
}
/** Bleibt nach dem besten Angebot noch ein zweites (für Giga Steroids)? */
function zweimalMoeglich(engine, pi) {
  const deck = [...(spieler(engine, pi).mainDeck || [])], a = angebot(engine, pi, vorrat(engine, pi, deck), true);
  if (!a) return false;
  for (const n of a.namen) deck.splice(deck.indexOf(n), 1);
  const b = angebot(engine, pi, vorrat(engine, pi, deck), false);
  return !!b && b.min >= 60;
}

// ── Gold ─────────────────────────────────────────────────────────────────────

const kosten = (engine, pi, n) => { try { return engine.artifactPlayCost(pi, n, hand(engine, pi).indexOf(n)).cost ?? db(engine)[n].cost ?? 0; } catch { return db(engine)[n]?.cost || 0; } };
const steroidsLohnt = (engine, pi) => engine.gs.currentPhase === MAIN1 && aktionFrei(engine, pi) && !spieler(engine, pi).onSteroids && ziBereit(engine, pi) && zweimalMoeglich(engine, pi);
const helmFehlt = (engine, pi, hi) => {
  const ps = spieler(engine, pi), h = ps.heroes?.[hi];
  return lebt(h) && !helmAuf(engine, pi, hi) && !h.statuses?.frozen && !h.statuses?.charmed && (ps.supportZones?.[hi] || [[], [], []]).slice(0, 3).some(z => (z || []).length === 0);
};
/** Spielt Blood Rock in dieser Partie eine Rolle (liegt schon, oder Cooldin kann sie noch holen)? */
const rockDroht = (engine, pi) => rockLiegt(engine) || (spieler(engine, pi).heroes.some(h => h?.name === COOLDIN && lebt(h)) && (spieler(engine, pi).mainDeck || []).concat(hand(engine, pi)).includes(ROCK));

/** Rang eines Kaufs aus der Hand (0 = kein Interesse). Was höher steht, wird zuerst bezahlt. */
function kaufRang(engine, pi, n) {
  const ps = spieler(engine, pi);
  switch (n) {
    case CHEST: return 200;
    case STEROIDS: return steroidsLohnt(engine, pi) ? 100 : 0;
    case HELM: {
      const offen = (ps.heroes || []).map((_, i) => i).filter(i => helmFehlt(engine, pi, i));
      if (!offen.length || !rockDroht(engine, pi)) return 0;
      const Z = ziIdx(engine, pi);
      if (offen.includes(Z)) return rockLiegt(engine) && ps.heroes[Z].hp <= 100 ? 110 : 90;   // der nächste Schlag träfe ihn tödlich
      return offen.some(i => rockLiegt(engine) && ps.heroes[i].hp <= 100) ? 95 : 70;
    }
    case GLOVE: return 60;
    case JOURNAL: return 40;
    default: return 30;
  }
}
const gold = (engine, pi) => spieler(engine, pi).gold || 0;
/** Würde diese Ausgabe einen wichtigeren, jetzt bezahlbaren Kauf aus der Hand verhindern? */
function verdraengt(engine, pi, preis, rang, ausser = null) {
  const g = gold(engine, pi);
  return [...new Set(hand(engine, pi))].some(n => {
    if (n === ausser || db(engine)[n]?.cardType !== 'Artifact') return false;
    const r = kaufRang(engine, pi, n);
    if (r <= rang) return false;
    const c = kosten(engine, pi, n);
    return c <= g && g - preis < c;
  });
}
function tradeLohnt(engine, pi, heroIdx) {
  const stufe = (spieler(engine, pi).abilityZones?.[heroIdx] || []).find(z => z?.[0] === TRADE)?.length || 1;
  const plus = [5, 10, 20][Math.min(stufe, 3) - 1], g = gold(engine, pi);
  if (deckKnapp(engine, pi, 5)) return false;
  return [...new Set(hand(engine, pi))].some(n => db(engine)[n]?.cardType === 'Artifact' && kaufRang(engine, pi, n) >= 70 && n !== CHEST && kosten(engine, pi, n) > g && kosten(engine, pi, n) <= g + plus);
}

// ── Handkarten ───────────────────────────────────────────────────────────────

/** Ein Spell, den kein eigener Held wirken kann und für dessen Schule auch keine Ability mehr kommt: auf der Hand tot, im Deck Zis Munition. */
function totAufDerHand(engine, pi, n) {
  const cd = db(engine)[n], ps = spieler(engine, pi);
  if (!cd || !hasCardType(cd, 'Spell') || STUFE0.has(n)) return false;
  if ((ps.heroes || []).some((h, i) => { try { return lebt(h) && engine.heroMeetsLevelReq(pi, i, cd); } catch { return false; } })) return false;
  const schulen = [cd.spellSchool1, cd.spellSchool2].filter(Boolean);
  return !schulen.some(s => (ps.mainDeck || []).includes(s) || hand(engine, pi).includes(s));
}
/** Performance kostet den Träger 50 HP: nur, um Leadership zu heben, nie auf Zi und nie auf einen angeschlagenen Helden. */
function performancePasst(engine, pi, hi) {
  const ps = spieler(engine, pi), h = ps.heroes?.[hi], stufe = (ps.abilityZones?.[hi] || []).find(z => z?.[0] === LEADERSHIP)?.length || 0;
  return lebt(h) && h.name !== ZI && h.hp > 200 && stufe >= 1 && stufe < 3;
}
/** Behalte-Wert einer Handkarte: unter 40 darf Leadership sie zurückmischen. */
function behalten(engine, pi, n) {
  const ps = spieler(engine, pi), da = anzahl(hand(engine, pi), n), Z = zi(engine, pi);
  if (totAufDerHand(engine, pi, n)) return lebt(Z) ? 0 : 5;
  if (STUFE0.has(n)) return !lebt(Z) ? 100 : Z.hp <= 200 ? 75 : (n === PYRO ? 45 : 41) - 8 * (da - 1);   // ohne Zi die einzige Waffe
  switch (n) {
    case STEROIDS: return lebt(Z) ? 80 - 30 * (da - 1) : 5;
    case HELM: { const offen = (ps.heroes || []).filter((_, i) => helmFehlt(engine, pi, i)).length; return !rockDroht(engine, pi) || offen < da ? 15 : 78; }
    case CHEST: return 90;
    case GLOVE: return 65 - 25 * (da - 1);
    case JOURNAL: return 48 - 25 * (da - 1);
    case MONEY: return hand(engine, pi).includes(GLOVE) ? 45 : 22;
    case TEA: return (ps.heroes || []).some(h => lebt(h) && ['burned', 'poisoned', 'frozen', 'stunned', 'negated', 'bleed'].some(s => h.statuses?.[s])) ? 60 : 18;
    case ROCK: return rockLiegt(engine) ? 10 : 30;                      // Cooldin holt sie auch aus dem Deck
    case PERFORMANCE: return (ps.heroes || []).some((_, i) => performancePasst(engine, pi, i)) ? 50 : 25;
    case LEADERSHIP: return 55 - 15 * (da - 1);
    default: return 50;
  }
}
const schlechteste = (engine, pi, idx) => idx.map(i => ({ i, n: hand(engine, pi)[i], w: behalten(engine, pi, hand(engine, pi)[i]) })).filter(x => x.n != null).sort((a, b) => a.w - b.w);

/** Wie dringend brauchen wir diese Karte aus dem Deck (Magnetic Glove, Magnetic Potion)? */
function bedarf(engine, pi, n) {
  const ps = spieler(engine, pi), H = hand(engine, pi), Z = zi(engine, pi), g = gold(engine, pi) + 10 * anzahl(H, CHEST);
  if (H.includes(n) && n !== CHEST && n !== HELM) return 5;
  switch (n) {
    case STEROIDS: return steroidsLohnt(engine, pi) ? (g >= 6 ? 120 : 60) : lebt(Z) ? 45 : 0;
    case HELM: {
      const offen = (ps.heroes || []).map((_, i) => i).filter(i => helmFehlt(engine, pi, i)), da = anzahl(H, HELM);
      if (offen.length <= da || !rockDroht(engine, pi)) return 0;
      const kritisch = offen.some(i => ps.heroes[i].hp <= 200);
      return (offen.includes(ziIdx(engine, pi)) ? 95 : 70) + (rockLiegt(engine) ? 10 : 0) + (kritisch ? 10 : 0);
    }
    case PYRO: return lebt(Z) ? (Z.hp <= 150 ? 80 : 20) : 130;
    case CHAOS: return lebt(Z) ? 10 : 90;
    case CHEST: return 75;
    case GLOVE: return 55;
    case LEADERSHIP: return 30;
    default: return db(engine)[n] && hasCardType(db(engine)[n], 'Spell') ? -10 : 15;   // Spells sind im Deck richtig
  }
}

// ── Ziehen, Blood Rock ───────────────────────────────────────────────────────

const abilityBei = (engine, pi, name) => (spieler(engine, pi).heroes || []).findIndex((h, i) => handelt(h) && (spieler(engine, pi).abilityZones?.[i] || []).some(z => z?.[0] === name));
const abilityFrei = (engine, pi, name) => abilityBei(engine, pi, name) >= 0 && engine.gs.hoptUsed?.[`free-ability:${name}:${pi}`] !== engine.gs.turn;

/** Gibt es noch etwas, das Karten bringt und nach Kazenas Effekt gesperrt wäre? */
function zieherOffen(engine, pi) {
  const H = hand(engine, pi), g = gold(engine, pi);
  if (H.some(n => ZIEHT.has(n))) return true;
  for (const n of [GLOVE, JOURNAL]) if (H.includes(n) && engine.gs.hoptUsed?.[`${n}:${pi}`] !== engine.gs.turn && kosten(engine, pi, n) <= g && !verdraengt(engine, pi, kosten(engine, pi, n), kaufRang(engine, pi, n), n)) return true;
  return abilityFrei(engine, pi, LEADERSHIP) && H.some(n => behalten(engine, pi, n) < 40);
}

/** Nähme `raus` Karten dem Deck die Reserve? Zi verbraucht je Aktion drei Karten, dazu der Pflichtzug: in langen Partien verlor das Deck sonst durch Deck-out (11 von 720 Spiegelpartien). */
const deckKnapp = (engine, pi, raus) => (spieler(engine, pi).mainDeck || []).length - raus < 12;

/** Lohnt Blood Rock jetzt? Sie trifft am Ende jedes Zuges die Heroes des Spielers, der gerade dran war. */
function rockLohnt(engine, pi) {
  const ps = spieler(engine, pi), L = gegnerLage(engine, pi);
  const wir = (ps.heroes || []).map((h, i) => ({ h, i })).filter(x => lebt(x.h));
  const offen = wir.filter(x => !helmAuf(engine, pi, x.i)), er = L.helden.filter(t => !helmAuf(engine, t.owner, t.heroIdx) && ankommt(t, 100) >= 100);   // wen sie wirklich trifft
  if (!er.length) return false;
  if (!offen.length) return true;
  // Unser Zugende kommt zuerst: Fiele dabei Zi oder unser letzter Held, wäre es Selbstmord — außer es lebt trotzdem jemand und der Gegner steht vor dem Aus.
  if (offen.some(x => x.h.hp <= 100 && x.i === ziIdx(engine, pi)) || offen.length === wir.length && offen.every(x => x.h.hp <= 100)) return false;
  const summe = (l) => l.reduce((a, b) => a + b, 0);
  const vorteil = 100 * (er.length - offen.length)
    + 0.25 * (summe(wir.map(x => x.h.hp)) - summe(L.helden.map(t => t.hp)))
    + 60 * Math.min(offen.length, anzahl(hand(engine, pi), HELM))        // die liegen nächste Runde
    + 80 * er.filter(t => t.hp <= 100).length - 80 * offen.filter(x => x.h.hp <= 100).length;
  return vorteil >= ROCK_SCHWELLE;
}
const ROCK_SCHWELLE = 100;   // gemessen 26.12.2026 (je 144 Spiele gegen das Feld / 240 im Spiegel): Schwelle 0 → 116 / 182 Siege, fast immer → 120 / 178, 100 → 125 / 184

// ── Vertrag ──────────────────────────────────────────────────────────────────

function veto(engine, pi, a) {
  const n = a?.cardName;
  if (!n || !spieler(engine, pi)) return false;
  switch (a.art) {
    case 'karte':
      // Solange Zi wirken kann, gehört ihm die Aktion (auch die zweite) — außer der Spell aus der Hand gewinnt sofort.
      if (n === ADVENTURE || STUFE0.has(n)) return ziBereit(engine, pi) && !(n === PYRO && spellWert(engine, pi, PYRO, gegnerLage(engine, pi), false) >= 1e5);
      return false;
    case 'artefakt': {
      const r = kaufRang(engine, pi, n);
      if (n === STEROIDS || n === HELM) return r === 0 || verdraengt(engine, pi, kosten(engine, pi, n), r, n);
      return r < 100 && verdraengt(engine, pi, kosten(engine, pi, n), r, n);
    }
    case 'ausruesten': return n === HELM && a.heroIdx !== ziIdx(engine, pi) && helmFehlt(engine, pi, ziIdx(engine, pi));   // Zi zuerst
    case 'faehigkeit':
      if (n === TRADE) return !tradeLohnt(engine, pi, a.heroIdx);
      if (n === ALCHEMY) return verdraengt(engine, pi, [8, 4, 0][Math.min(3, (spieler(engine, pi).abilityZones?.[a.heroIdx] || []).find(z => z?.[0] === ALCHEMY)?.length || 1) - 1], 35);
      if (n === LEADERSHIP) return !hand(engine, pi).some(c => behalten(engine, pi, c) < 40);
      return false;
    case 'faehigkeitAnlegen': return n === PERFORMANCE && !performancePasst(engine, pi, a.heroIdx);
    case 'heldEffekt':
      if (n === KAZENA && deckKnapp(engine, pi, 7 - hand(engine, pi).length) && hand(engine, pi).length >= 2) return true;
      if (n === KAZENA) return engine._cpuZugSchluss !== engine.gs.turn && zieherOffen(engine, pi);
      if (n === COOLDIN) return !rockLohnt(engine, pi);
      return false;
    default: return false;
  }
}

function vorrang(engine, pi, a) {
  const n = a?.cardName;
  if (!n || !eigenerZug(engine, pi)) return 0;
  switch (a.art) {
    case 'artefakt': { const r = kaufRang(engine, pi, n); return n === GLOVE || r >= 70 ? r : 0; }
    case 'faehigkeit': return n === LEADERSHIP || n === TRADE ? 1 : 0;   // das Veto oben hat schon „lohnt nicht" gesagt
    case 'heldAktion': return n === ZI && ziBereit(engine, pi) ? 5 : 0;
    case 'heldEffekt': return n === KAZENA && !zieherOffen(engine, pi) ? 1 : 0;
    case 'heldEffektZugschluss': return n === KAZENA && hand(engine, pi).length < 7 ? 1 : 0;
    default: return 0;
  }
}

function antwort(engine, pi, pd) {
  const t = pd?.type, titel = pd?.title;
  if (t === 'cardGalleryMulti' && titel === ZI) {
    const a = angebot(engine, pi, (pd.cards || []).map(c => ({ name: c.name, level: c.level || 0 })), zweiteFolgt(engine, pi));   // stufe-ok: Eintrag trägt schon die aktuelle Stufe
    return a ? { selectedCards: a.namen } : undefined;
  }
  if (t === 'handPick' && /^Leadership Lv/.test(titel || '')) {
    const l = schlechteste(engine, pi, pd.eligibleIndices || hand(engine, pi).map((_, i) => i)), weg = l.filter(x => x.w < 40).slice(0, pd.maxSelect || 1);
    return weg.length ? { selectedCards: weg.map(x => ({ cardName: x.n, handIndex: x.i })) } : null;
  }
  if (t === 'forceDiscard') {
    const x = schlechteste(engine, pi, pd.eligibleIndices || hand(engine, pi).map((_, i) => i))[0];
    return x ? { handIndex: x.i, cardName: x.n } : undefined;
  }
  if (t === 'cardGallery' && (titel === GLOVE || titel === MAGPOTION)) {
    const c = [...(pd.cards || [])].sort((x, y) => bedarf(engine, pi, y.name) - bedarf(engine, pi, x.name))[0];
    return c ? { cardName: c.name, source: c.source } : undefined;
  }
  return undefined;
}
function beansprucht(engine, pi, pd) {
  const t = pd?.type, titel = pd?.title;
  return (t === 'cardGalleryMulti' && titel === ZI) || (t === 'cardGallery' && (titel === GLOVE || titel === MAGPOTION)) || (t === 'handPick' && /^Leadership Lv/.test(titel || ''));
}

/** Disruption Ray: das wertvollste Ziel, an dem die Verdopplung wirklich ankommt. */
function ziel(engine, pi, { validTargets, config }) {
  if (config?.title !== RAY) return undefined;
  const b = besteRay(engine, pi, gegnerLage(engine, pi), !!spieler(engine, pi).onSteroids);
  return b && (validTargets || []).some(t => t.id === b.t.id) ? [b.t.id] : undefined;
}

module.exports = {
  name: 'king-zi',
  gilt, veto, vorrang, antwort, beansprucht, ziel,
  // Bausteine (Tests)
  angebot, vorrat, spellWert, gegnerLage, steroidsLohnt, kaufRang, tradeLohnt, behalten, bedarf, zieherOffen, rockLohnt, ziBereit, totAufDerHand, zweimalMoeglich,
};
