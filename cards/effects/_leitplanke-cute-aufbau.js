// ═══════════════════════════════════════════
//  CPU-LEITPLANKE: Aufbau rund um Cute Phoenix (Structure Deck „Cute Commando": Heinz, Mini, Monia; gilt für jedes Deck mit Cute Bird und Cute Phoenix)
//
//  Ergänzt `_leitplanke-cute-phoenix.js` (Bird → Phoenix). Mit dem Spielgestalter abgestimmt, 29.12.2026:
//   · Ideal endet schon die erste Runde mit Phoenix: Mini bringt Bird, die Aktion tötet ihn (Gravedigger Slap). Ist Phoenix draußen oder ohne die Aktion erreichbar, ist Frolake die beste
//     Aktion: sie füllt die Hand jede Runde auf 4 auf (zwei Wiederbelebungen).
//   · Bird NICHT töten, wenn die Hand im Zug des Gegners dadurch unter 2 läge (`toetenErlaubt`) — außer Frolake füllt sie auf.
//   · Monia rettet NIE Bird, aber immer Phoenix (auch vor Zusatzeffekten und Wiederbelebungs-Sperren) und Field Cannon (ihr Hauptziel).
//   · Forceful Revival mit Fighting 3 ist ein eigener Weg: Field Cannon (300 sofort) oder Phoenix, wenn noch keiner draußen ist; sonst höchstens Frolake.
//   · Field Cannon soll aufs Brett. Gigantisaur Triceras und Populated Island Turtle sind Futter für die Ablage.
//   · Golden Ankh weckt einen toten Hero mit Summoning Magic 3, wenn er Phoenix, Field Cannon oder Frolake aus der Hand bringt.
//   · Eigener Schaden (Skull Necklace, Phoenix, Cannon, Slap) trifft auf der eigenen Seite nur Bird.
//  Dazu nötig: Summoning Magic auf EINEN Hero, Fighting auf einen anderen, und deren Zonen nicht mit kleinen Creatures füllen (gemessen: 10 von 13 beschwörbaren Phoenix fanden keinen Platz).
// ═══════════════════════════════════════════

'use strict';

const BIRD = 'Cute Bird', PHOENIX = 'Cute Phoenix', MINI = 'Cute Annoyance Mini', MONIA = 'Cool Rescuer Monia', CANNON = 'Field Cannon', FROLAKE = 'Frolake', SLAP = 'Gravedigger Slap';
const FORCEFUL = 'Forceful Revival', ANKH = 'Golden Ankh', IDOL = 'Deepsea Idol', TURTLE = 'Populated Island Turtle', TRICERAS = 'Gigantisaur Triceras', GUARD = 'Aggressive Town Guard', WHEELS = 'Wheels';
const DOG = 'Cute Dog', BUNNY = 'Cute Bunny', CAT = 'Cute Cat', SKULL = 'Skull Necklace', GLASS = 'Glass of Marbles', SM = 'Summoning Magic', FIGHTING = 'Fighting';
const SCHLUESSEL = new Set([BIRD, PHOENIX, CANNON, FROLAKE]);
const MAIN1 = 2, RESERVE = 2, DUENN = 25;

const spieler = (engine, pi) => engine.gs.players[pi];
const hand = (engine, pi) => spieler(engine, pi)?.hand || [];
const anzahl = (l, n) => (l || []).reduce((k, c) => k + (c === n ? 1 : 0), 0);
const db = (engine, n) => engine._getCardDB()[n];
const lebt = (h) => !!h?.name && h.hp > 0;
const istKreatur = (cd) => String(cd?.cardType || '').split('/').includes('Creature');
const handN = (engine, pi) => { try { return engine._handIndizesOhneAufloesende(spieler(engine, pi)).length; } catch { return hand(engine, pi).length; } };
const liegt = (engine, pi, n) => (engine.cardInstances || []).filter(c => c && c.zone === 'support' && c.name === n && !c.faceDown && (c.controller ?? c.owner) === pi);
const wirkt = (c) => !(c.counters?.negated || c.counters?.nulled || c.counters?.magic_silenced);
const frolakeAktiv = (engine, pi) => liegt(engine, pi, FROLAKE).some(wirkt);
const stufe = (engine, pi, hi, schule) => { try { return Number(engine.heroSchoolLevel(schule, pi, hi)) || 0; } catch { return 0; } };
const frei = (engine, pi, hi) => (spieler(engine, pi).supportZones?.[hi] || []).slice(0, 3).filter(z => !(z || []).length).length;
const kann = (engine, pi, hi, n) => { try { return !!engine.heroMeetsLevelReq(pi, hi, db(engine, n)); } catch { return false; } };
const helden = (engine, pi) => (spieler(engine, pi).heroes || []).map((h, i) => i).filter(i => lebt(spieler(engine, pi).heroes[i]));
const handlungsfaehig = (h) => lebt(h) && !h.statuses?.frozen && !h.statuses?.stunned;

/** Läuft diese Leitplanke für `pi`? (Abfrage aus `_leitplanke-cute-phoenix.js`; Abschalter wie im Verteiler.) */
function an(engine, pi) {
  const nur = engine._leitplankenNurSeite;
  if (nur && nur.seite !== pi && nur.namen.includes('cute-aufbau')) return false;
  const aus = (process.env.PP_LEITPLANKEN_AUS || '').split(',').map(s => s.trim());
  return !aus.includes('cute-aufbau') && !aus.includes('1');
}
function gilt(engine, pi) {
  const ps = engine.gs?.players?.[pi], alle = [...(ps?.mainDeck || []), ...(ps?.hand || [])];
  return alle.includes(BIRD) && alle.includes(PHOENIX);
}

// ── Rollen ───────────────────────────────────────────────────────────────────

/** Der Beschwörer: höchste Summoning Magic, bei Gleichstand Mini. */
function beschwoerer(engine, pi) {
  return helden(engine, pi).sort((a, b) => (stufe(engine, pi, b, SM) - stufe(engine, pi, a, SM)) || ((spieler(engine, pi).heroes[b].name === MINI) - (spieler(engine, pi).heroes[a].name === MINI)))[0] ?? -1;
}
/** Der Kämpfer: höchstes Fighting unter den übrigen, bei Gleichstand Monia. */
function kaempfer(engine, pi) {
  const b = beschwoerer(engine, pi), l = helden(engine, pi).filter(i => i !== b);
  return (l.length ? l : helden(engine, pi)).sort((x, y) => (stufe(engine, pi, y, FIGHTING) - stufe(engine, pi, x, FIGHTING)) || ((spieler(engine, pi).heroes[y].name === MONIA) - (spieler(engine, pi).heroes[x].name === MONIA)))[0] ?? -1;
}
const phoenixDa = (engine, pi) => liegt(engine, pi, PHOENIX).length > 0;
const irgendwo = (engine, pi, n) => hand(engine, pi).includes(n) || (spieler(engine, pi).mainDeck || []).includes(n);
/** So viele Zonen dieses Heros gehören den Schlüsselkarten, die noch kommen sollen. */
function platzbedarf(engine, pi, hi) {
  let n = 0;
  if (hi === beschwoerer(engine, pi)) {
    if (!phoenixDa(engine, pi) && !liegt(engine, pi, BIRD).length) n++;
    if (!frolakeAktiv(engine, pi) && irgendwo(engine, pi, FROLAKE)) n++;
    else if (!liegt(engine, pi, CANNON).length && irgendwo(engine, pi, CANNON) && stufe(engine, pi, hi, SM) >= 2) n++;
  }
  if (hi === kaempfer(engine, pi) && irgendwo(engine, pi, FORCEFUL)) n = Math.max(n, 1);
  return n;
}
/** Bester Hero für eine kleine Creature (-1 = keiner, ohne einer Schlüsselkarte den Platz zu nehmen). */
function fuellPlatz(engine, pi, n, kandidaten) {
  const l = (kandidaten || helden(engine, pi).filter(hi => kann(engine, pi, hi, n))).filter(hi => frei(engine, pi, hi) > platzbedarf(engine, pi, hi));
  return l.sort((a, b) => (platzbedarf(engine, pi, a) - platzbedarf(engine, pi, b)) || (frei(engine, pi, b) - frei(engine, pi, a)))[0] ?? -1;
}

// ── Handreserve: darf Bird jetzt sterben? ────────────────────────────────────

/** Kommt Frolake in diesem Zug noch als Aktion? */
const frolakeKommt = (engine, pi) => engine.gs.activePlayer === pi && engine.gs.currentPhase === MAIN1 && hand(engine, pi).includes(FROLAKE)
  && helden(engine, pi).some(hi => handlungsfaehig(spieler(engine, pi).heroes[hi]) && kann(engine, pi, hi, FROLAKE) && frei(engine, pi, hi) > 0);
/** Handkarten, nachdem Birds Tod mit 2 Karten bezahlt ist (`handAb` verlassen die Hand vorher). Glass of Marbles und liegende Cute Bunnies ziehen dabei nach. */
function handDanach(engine, pi, handAb = 0) {
  const glas = hand(engine, pi).includes(GLASS) ? 2 : 0;
  return handN(engine, pi) - handAb - 2 + glas + liegt(engine, pi, BUNNY).filter(wirkt).length;
}
/** `aktion`: der Tod kostet die Aktion (dann kommt Frolake nicht mehr). */
function toetenErlaubt(engine, pi, { handAb = 0, aktion = false } = {}) {
  if (!an(engine, pi)) return true;
  if (engine.gs.activePlayer === pi && (frolakeAktiv(engine, pi) || (!aktion && frolakeKommt(engine, pi) && handN(engine, pi) - handAb >= 3))) return true;
  return handDanach(engine, pi, handAb) >= RESERVE;
}
/** Phoenix (oder ein Bird, der ihn bringt) liegt und niemand füllt die Hand auf: die letzten 2 Karten bleiben. */
const handKnapp = (engine, pi) => !frolakeAktiv(engine, pi) && (phoenixDa(engine, pi) || liegt(engine, pi, BIRD).length > 0) && handN(engine, pi) - 1 < RESERVE;

// ── Forceful Revival ─────────────────────────────────────────────────────────

const kreaturenNamen = (engine, pi) => new Set((spieler(engine, pi).discardPile || []).filter(n => istKreatur(db(engine, n))));
/** Beste Karte der Ablage für Forceful Revival durch `hi` ({ n, w }) oder null. `aus`: nur diese Namen. */
function revivalWahl(engine, pi, hi, aus) {
  const h = spieler(engine, pi).heroes?.[hi];
  if (!lebt(h) || frei(engine, pi, hi) < 1) return null;
  const max = Math.max(1, stufe(engine, pi, hi, FIGHTING)), namen = kreaturenNamen(engine, pi), l = [];
  for (const n of aus || namen) {
    const cd = db(engine, n);
    if (!cd || (cd.level || 0) > max || (cd.hp || 0) >= h.hp) continue;                                                              // stufe-ok: Creature in der Ablage; der Rückstoß darf den Nutzer nicht töten
    if (n === CANNON) l.push({ n, w: 300 });
    else if (n === PHOENIX && !phoenixDa(engine, pi)) l.push({ n, w: 50 * (namen.size - (anzahl(spieler(engine, pi).discardPile, PHOENIX) > 1 ? 0 : 1)) + (handN(engine, pi) - 1 >= RESERVE || frolakeAktiv(engine, pi) ? 40 : -60) });
    else if (n === FROLAKE && !frolakeAktiv(engine, pi)) l.push({ n, w: 120 });
  }
  return l.sort((a, b) => b.w - a.w)[0] || null;
}

// ── Golden Ankh ──────────────────────────────────────────────────────────────

/** Toter Hero, der mit seiner Summoning Magic eine Schlüsselkarte der Hand bringt, die kein lebender beschwören kann. */
function ankhHeld(engine, pi) {
  if (engine.gs.currentPhase !== MAIN1) return -1;
  const ps = spieler(engine, pi), karten = [];
  if (hand(engine, pi).includes(PHOENIX) && !phoenixDa(engine, pi)) karten.push(PHOENIX);
  if (hand(engine, pi).includes(CANNON)) karten.push(CANNON);
  if (hand(engine, pi).includes(FROLAKE) && !frolakeAktiv(engine, pi) && phoenixDa(engine, pi)) karten.push(FROLAKE);
  const offen = karten.filter(n => !helden(engine, pi).some(hi => kann(engine, pi, hi, n) && frei(engine, pi, hi) > 0));
  if (!offen.length) return -1;
  return (ps.heroes || []).findIndex((h, hi) => h?.name && h.hp <= 0 && frei(engine, pi, hi) > 0 && offen.some(n => stufe(engine, pi, hi, SM) >= (db(engine, n)?.level || 0)));   // stufe-ok: Creature der Hand
}

// ── Gravedigger Slap ─────────────────────────────────────────────────────────

/** Besiegt der Slap jetzt einen gegnerischen Hero? */
function slapBesiegt(engine, pi) {
  const schaden = 40 * kreaturenNamen(engine, pi).size, oi = engine.opponentOf(pi);
  return engine.gs.firstTurnProtectedPlayer !== oi && (spieler(engine, oi).heroes || []).some(h => lebt(h) && !h.statuses?.shielded && h.hp <= schaden);
}
/** Liegt ein Bird, der nur noch auf seinen Tod wartet, und wäre der (noch schwache) Slap das einzige Mittel dafür? Ab 160 Schaden trifft er lieber den Gegner, als die Aktion zu verschenken. */
const slapAufheben = (engine, pi) => 40 * kreaturenNamen(engine, pi).size < 160 && liegt(engine, pi, BIRD).length > 0 && !phoenixDa(engine, pi) && (spieler(engine, pi).mainDeck || []).includes(PHOENIX)
  && !hand(engine, pi).includes(SKULL) && !liegt(engine, pi, CANNON).length && !liegt(engine, pi, GUARD).length && anzahl(hand(engine, pi), SLAP) < 2;

// ── Vertrag ──────────────────────────────────────────────────────────────────

function veto(engine, pi, a) {
  const n = a?.cardName;
  switch (a?.art) {
    case 'karte': {
      if (n === TURTLE || n === TRICERAS) return true;
      if (n === FORCEFUL) return !revivalWahl(engine, pi, a.heroIdx);
      if (n === SLAP) return slapAufheben(engine, pi) && !slapBesiegt(engine, pi) && !toetenErlaubt(engine, pi, { handAb: 1, aktion: true });
      if (!istKreatur(db(engine, n)) || SCHLUESSEL.has(n)) return false;
      if (handKnapp(engine, pi)) return true;
      if (n === CAT) return false;                                                                                                   // geht sofort in die Ablage, braucht keinen Platz
      return fuellPlatz(engine, pi, n) !== a.heroIdx;
    }
    case 'faehigkeitAnlegen': {
      if (n !== SM && n !== FIGHTING) return false;
      const ziel = n === SM ? beschwoerer(engine, pi) : kaempfer(engine, pi);
      return ziel >= 0 && a.heroIdx !== ziel && stufe(engine, pi, ziel, n) < 3;
    }
    case 'artefakt': return n === SKULL || (n === WHEELS && (spieler(engine, pi).mainDeck || []).length <= DUENN);
    default: return false;
  }
}

function vorrang(engine, pi, a) {
  const n = a?.cardName;
  if (a?.art === 'karte') {
    if (n === SLAP) return slapBesiegt(engine, pi) ? 2.7 : 0;
    if (n === FORCEFUL) { const w = revivalWahl(engine, pi, a.heroIdx); return !w ? 0 : w.n === FROLAKE ? 1.6 : 2.6; }
    if (n === FROLAKE) return frolakeAktiv(engine, pi) ? 0 : phoenixDa(engine, pi) ? 2.4 : liegt(engine, pi, BIRD).length ? 1.8 : 1.5;
    if (n === CANNON) return phoenixDa(engine, pi) ? 2.3 : 1.7;
    return 0;
  }
  if (a?.art === 'artefakt') return n === ANKH ? (ankhHeld(engine, pi) >= 0 ? 3 : 0) : n === WHEELS ? (handN(engine, pi) <= 5 ? 2 : 0) : 0;
  if (a?.art === 'kreaturEffekt' && n === GUARD) return liegt(engine, pi, BIRD).length && !phoenixDa(engine, pi) && toetenErlaubt(engine, pi) ? 3 : 0;
  return 0;
}

/** Zuschläge auf den Abwurf-Preis (Einheiten wie in `_leitplanke-cute-phoenix.js`, deren Zuschläge weiter gelten). */
function abwurfWert(engine, pi, n) {
  const ps = spieler(engine, pi), k = anzahl(hand(engine, pi), n), neu = !(ps.discardPile || []).includes(n), b = beschwoerer(engine, pi), f = kaempfer(engine, pi);
  switch (n) {
    case FROLAKE: return k === 1 && !frolakeAktiv(engine, pi) ? 80 : 0;
    case CANNON: return k === 1 && b >= 0 && stufe(engine, pi, b, SM) >= 2 ? 80 : neu ? -15 : 0;                                      // sonst gern in die Ablage: Futter und Ziel für Forceful Revival
    case TURTLE: case TRICERAS: return neu ? -30 : -15;
    case SM: return b >= 0 && k <= 3 - stufe(engine, pi, b, SM) ? 50 : 0;
    case FIGHTING: return f >= 0 && k <= 3 - stufe(engine, pi, f, FIGHTING) ? 35 : 0;
    case FORCEFUL: return k === 1 ? 45 : 0;
    case ANKH: return k === 1 ? ((ps.heroes || []).some((h, i) => h?.name && h.hp <= 0 && stufe(engine, pi, i, SM) >= 2) ? 60 : 15) : 0;
    case IDOL: return (ps.heroes || []).some(h => h?.name === MONIA && h.hp > 0) ? -20 : 0;
    case WHEELS: return (ps.gold || 0) >= 6 ? 50 : 15;
    default: return 0;
  }
}

/** Monia: Phoenix und Field Cannon immer, Bird nie, der Rest nur, wenn danach noch 2 Karten für Phoenix bleiben. */
function moniaWahl(engine, pi, pd) {
  const info = pd?._moniaInfo;
  if (pd?.type !== 'optionPicker' || !info || info.pi !== pi || !(info.quelleOwner >= 0) || info.quelleOwner === pi) return undefined;
  const bedroht = (info.posten || []).filter(p => p && p.eigen && p.gewinn > 0).map(p => p.name);
  if (bedroht.includes(PHOENIX) || bedroht.includes(CANNON)) return handN(engine, pi) >= 2 && (pd.options || []).some(o => String(o?.id) === 'save-all') ? { optionId: 'save-all' } : undefined;
  if (bedroht.includes(BIRD)) return null;                                                                                           // Nein: mit denselben 2 Karten kommt Phoenix
  return (phoenixDa(engine, pi) || liegt(engine, pi, CANNON).length) && handN(engine, pi) - 2 < RESERVE ? null : undefined;
}

function antwort(engine, pi, pd) {
  const t = pd?.type, titel = pd?.title || '';
  { const m = moniaWahl(engine, pi, pd); if (m !== undefined) return m; }
  if (t === 'cardGallery' && titel === FORCEFUL) {
    const namen = (pd.cards || []).map(c => c?.name), hi = helden(engine, pi).map(i => ({ i, w: revivalWahl(engine, pi, i, namen) })).filter(x => x.w).sort((a, b) => b.w.w - a.w.w)[0];
    return hi ? { cardName: hi.w.n, source: 'discard' } : undefined;
  }
  if ((t === 'confirm' || t === 'zonePick') && (titel === DOG || titel === BUNNY)) {
    const orte = t === 'zonePick' ? (pd.zones || []).filter(z => (z.owner ?? pi) === pi) : null;
    const hi = fuellPlatz(engine, pi, titel, orte ? [...new Set(orte.map(z => z.heroIdx))] : undefined);
    if (hi < 0) return t === 'confirm' ? null : undefined;                                                                            // kein Platz neben den Schlüsselkarten: bleibt als Futter in der Ablage
    if (t === 'confirm') return undefined;
    const z = orte.find(x => x.heroIdx === hi);
    return z ? { heroIdx: z.heroIdx, slotIdx: z.slotIdx, owner: z.owner ?? pi } : undefined;
  }
  if (t === 'confirm' && titel === MINI && pd.showCard && !SCHLUESSEL.has(pd.showCard) && pd.showCard !== CAT) {
    if (handN(engine, pi) - 2 < RESERVE && !frolakeAktiv(engine, pi)) return null;
    const m = (spieler(engine, pi).heroes || []).findIndex(h => h?.name === MINI && h.hp > 0);
    if (m >= 0 && frei(engine, pi, m) <= platzbedarf(engine, pi, m)) return null;
  }
  return undefined;
}

function ziel(engine, pi, { validTargets, config } = {}) {
  if ((config?.source || config?.title || config?.previewCardName) !== ANKH) return undefined;
  const hi = ankhHeld(engine, pi), t = (validTargets || []).find(x => x.type === 'hero' && x.owner === pi && x.heroIdx === hi);
  return t ? [t.id] : undefined;
}

/** Freiwilliger Schaden trifft nie ein eigenes Ziel außer Bird (gemessen: Skull Necklace tötete den eigenen Phoenix): dann das beste Ziel des Gegners — Todesstoß vor schwächstem Hero. */
function zielAnpassen(engine, pi, { validTargets, config } = {}, picked) {
  if (!Array.isArray(picked) || picked.length !== 1 || config?.isHealing) return undefined;
  const titel = config?.title || config?.source, schaden = config?.baseDamage > 0 ? config.baseDamage : titel === SKULL ? 50 : titel === SLAP ? 40 * kreaturenNamen(engine, pi).size : 0;
  const t = (validTargets || []).find(x => x?.id === picked[0]);
  if (!(schaden > 0) || !t || t.owner !== pi || t.cardName === BIRD) return undefined;
  const hp = (x) => (x.type === 'hero' ? spieler(engine, x.owner).heroes?.[x.heroIdx]?.hp : (x.cardInstance?.counters?.currentHp ?? db(engine, x.cardName)?.hp)) || 0;
  const heil = (x) => engine.gs.firstTurnProtectedPlayer === x.owner || (x.type === 'hero' && !!spieler(engine, x.owner).heroes?.[x.heroIdx]?.statuses?.shielded);
  const wert = (x) => (heil(x) ? -1000 : 0) + (x.type === 'hero' ? (hp(x) <= schaden ? 1000 : 200) - hp(x) / 10 : hp(x) <= schaden ? 300 + 20 * (db(engine, x.cardName)?.level || 0) : 50);   // stufe-ok: grober Wert einer Creature
  const best = validTargets.filter(x => x && x.owner !== pi && hp(x) > 0).sort((a, b) => wert(b) - wert(a))[0];
  return best ? [best.id] : undefined;
}

module.exports = {
  name: 'cute-aufbau',
  gilt, veto, vorrang, antwort, ziel, zielAnpassen, abwurfWert,
  beansprucht: (engine, pi, pd) => antwort(engine, pi, pd) !== undefined,
  // Bausteine (Phoenix-Leitplanke, Tests)
  an, toetenErlaubt, beschwoerer, kaempfer, platzbedarf, fuellPlatz, revivalWahl, ankhHeld, handDanach,
};
