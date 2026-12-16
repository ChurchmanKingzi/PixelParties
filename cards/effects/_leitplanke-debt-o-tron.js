// ═══════════════════════════════════════════
//  CPU-LEITPLANKE: Debt-O-Tron — Schulden machen, nutzen, tilgen
//
//  Gilt für jedes Deck mit Kent oder Debt-O-Tron-Karten (Maisies „Overdraft Mk. III").
//  Befund 15.12.2026: Die CPU spielte NIE ein Modell. Sie ging nie ins Minus (Gold stieg über
//  Trade/Adventurousness bis über 170), das Wert-Gate lehnte Damage Fees jedes Mal ab (−10 Gold
//  sieht für den Evaluator nur nach Verlust aus), und die Modelle wurden bei positivem Gold
//  geplant und vom Server abgewiesen (Planer kannte `canPlayWithHero` nicht — in `_cpu.js` behoben).
//
//  Spielplan (Spielgestalter 15.12.2026, „Plan umsetzen"):
//
//  1. Schulden erst nach der Action. Kent: „While your Gold is negative, you cannot perform
//     Actions" und eine Überziehung sperrt die Action für den Rest des Zuges. Darum in Main
//     Phase 1 (solange die Action frei ist und eine Main Phase 2 kommt) kein Artefakt, das das
//     Gold unter 0 drückt. Ausnahmen: kein Kent (dann sperrt Minus nichts), schon im Minus, Kent
//     hat in diesem Zug schon überzogen, oder es kommt keine Main Phase 2 (Flashbang).
//  2. Main Phase 2: erst die teuren Käufe mit Kents Kredit (gilt nur ab Gold ≥ 0, darum VOR Damage
//     Fees), dann Damage Fees am Wert-Gate vorbei, wenn die Schulden etwas öffnen: ein Modell der
//     Hand wird spielbar, oder ein Modell auf dem Brett löst aus (Money Printer, Backup Duplicator,
//     Scrap Plow) bzw. trifft härter (Missing Parts).
//  3. Modelle spielen, sobald das Gold negativ ist (der Planer prüft jetzt ihr Gate; Artefakt-
//     Creatures sagt das Gehirn ohnehin zu).
//  4. Kein Gold horten: Trade und Adventurousness ruhen, solange das Konto für die teuren
//     Artefakte der Hand reicht und Debt-O-Trons auf Hand oder Brett warten.
//  5. Missing Parts feuert bei der höchsten Schuld des Zuges — nach Damage Fees.
//  6. Loan Shredder setzt auf 0: in Main Phase 1, um die Action freizumachen (Schulden aus dem
//     Vorzug), sonst am Ende von Main Phase 2, wenn das Einkommen des nächsten Zuges (4 Gold) die
//     Schuld nicht deckt. Nie bei Gold ≥ 0 (dort wäre „auf 0 setzen" reiner Verlust).
//
//  Umsetzung:
//    veto 'artefakt'        Überziehung vor der Action (1).
//    vorrang 'artefakt'     teure Equipment-Käufe mit Kents Kredit (2), Damage Fees mit Grund (2).
//    veto 'faehigkeit' / 'karte' (AbilityAction)   Trade/Adventurousness bei vollem Konto (4).
//    veto/vorrang 'kreaturEffekt'   Missing Parts (5), Loan Shredder (6).
//    antwort                Money Printer / Loan Shredder bestätigen (die Entscheidung ist gefallen).
// ═══════════════════════════════════════════

'use strict';

const DF = 'Debt-O-Tron Damage Fees';
const MISSING_PARTS = 'Debt-O-Tron Model Missing Parts';
const LOAN_SHREDDER = 'Debt-O-Tron Model Loan Shredder';
const MONEY_PRINTER = 'Debt-O-Tron Model Money Printer';
const BACKUP_DUPLICATOR = 'Debt-O-Tron Model Backup Duplicator';
const SCRAP_PLOW = 'Debt-O-Tron Model Scrap Plow';
const GOLD_ABILITIES = new Set(['Trade', 'Adventurousness']);
const MAIN1 = 2, MAIN2 = 4;
const EINKOMMEN = 4;              // Gold der Resource Phase
const VORRANG_KAUF = 2;           // teures Equipment mit Kents Kredit — vor Damage Fees
const VORRANG_DF = 1;

let _shared = null, _loader = null;
function shared() { return (_shared ||= require('./_debt-o-tron-shared')); }
function skript(name) {
  try { _loader ||= require('./_loader'); return _loader.loadCardEffect(name) || null; } catch { return null; }
}
const cardDB = (engine) => (typeof engine._getCardDB === 'function' ? engine._getCardDB() : {}) || {};

function istDebt(engine, name) { return cardDB(engine)[name]?.archetype === shared().ARCHETYPE; }
function istModell(engine, name) {
  const cd = cardDB(engine)[name];
  return !!cd && cd.archetype === shared().ARCHETYPE && cd.cardType === 'Artifact'
    && String(cd.subtype || '').toLowerCase().split('/').some(t => t.trim() === 'creature');
}

function gilt(engine, pi) {
  const ps = engine.gs?.players?.[pi];
  if (!ps) return false;
  if ((ps.heroes || []).some(h => h?.name === shared().KENT)) return true;
  return [...new Set([...(ps.mainDeck || []), ...(ps.hand || [])])].some(n => istDebt(engine, n));
}

const eigenerZug = (engine, pi) => engine.gs?.activePlayer === pi;
const verbraucht = (engine, pi) => (typeof engine.mainActionSpent === 'function' ? !!engine.mainActionSpent(pi) : false);
const gold = (engine, pi) => engine.gs?.players?.[pi]?.gold || 0;
const hoptFrei = (engine, key) => engine.gs?.hoptUsed?.[key] !== engine.gs?.turn;

/** Kommt in diesem Zug noch eine Main Phase 2? Nicht unter Flashbang (der Zug endet mit der ersten Action). */
function main2Kommt(engine, pi) { return !engine.gs?.players?.[pi]?._flashbangedDebuff; }

/** Darf die CPU jetzt ins Minus gehen, ohne sich die Action zu nehmen? (1) */
function schuldenErlaubt(engine, pi) {
  const gs = engine.gs;
  const ps = gs?.players?.[pi];
  if (!ps) return false;
  if (!shared().hasLivingKent(engine, pi)) return true;
  if ((ps.gold || 0) < 0) return true;
  if (ps._kentOverdrewTurn === gs.turn) return true;
  if (gs.currentPhase === MAIN2) return true;
  if (gs.currentPhase === MAIN1 && !main2Kommt(engine, pi)) return true;
  return verbraucht(engine, pi);
}

/** Preis der günstigsten Kopie von `name` in der Hand, wie der Server ihn nimmt. */
function preis(engine, pi, name) {
  const hand = engine.gs?.players?.[pi]?.hand || [];
  let best = null;
  for (let i = 0; i < hand.length; i++) {
    if (hand[i] !== name) continue;
    let c;
    try { c = typeof engine.artifactPlayCost === 'function' ? engine.artifactPlayCost(pi, name, i).cost : cardDB(engine)[name]?.cost; }
    catch { c = cardDB(engine)[name]?.cost; }
    c = c || 0;
    if (best == null || c < best) best = c;
  }
  return best ?? (cardDB(engine)[name]?.cost || 0);
}

function bezahlbar(engine, pi, name, kosten) {
  try { return typeof engine.canAffordGold === 'function' ? !!engine.canAffordGold(pi, kosten, name) : gold(engine, pi) >= kosten; }
  catch { return false; }
}

/** Eigene Modelle auf dem Brett (Instanzen). */
function brettModelle(engine, pi, name = null) {
  return (engine.cardInstances || []).filter(i => i && i.zone === 'support' && !i.faceDown
    && (i.controller ?? i.owner) === pi && (name ? i.name === name : istModell(engine, i.name)));
}

function ladungen(engine, inst) {
  const sc = skript(inst.name);
  try {
    if (typeof sc?.remainingCharges !== 'function') return 1;
    const r = sc.remainingCharges(inst, engine.gs);   // { remaining, max } (Anzeige-Vertrag) oder Zahl
    return typeof r === 'number' ? r : (r?.remaining ?? 1);
  } catch { return 1; }
}

/** Liegt beim Gegner eine Nicht-Helden-Karte auf dem Brett (Ziel für Scrap Plow)? */
function gegnerKarteAufBrett(engine, pi) {
  const opp = typeof engine.opponentOf === 'function' ? engine.opponentOf(pi) : 1 - pi;
  return (engine.cardInstances || []).some(i => i && (i.controller ?? i.owner) === opp
    && (i.zone === 'support' || i.zone === 'area' || i.zone === 'surprise' || i.zone === 'permanent'));
}

/** Missing Parts auf dem Brett, in diesem Zug noch nicht benutzt? */
function missingPartsFrei(engine, pi) {
  return brettModelle(engine, pi, MISSING_PARTS).length > 0 && hoptFrei(engine, `debt-missing-parts:${pi}`);
}
function shredderFrei(engine, pi) {
  return brettModelle(engine, pi, LOAN_SHREDDER).length > 0 && hoptFrei(engine, `debt-shredder-cut:${pi}`);
}

/** Wird nach dem Bezahlen (Gold danach `nach`, `ohneKarte` hat die Hand verlassen) ein Modell der Hand spielbar? Fragt das Gate der Karte
 *  in einem angenommenen Zustand (flache Kopie von Spieler und Spielstand — der echte Zustand bleibt unberührt). */
function modellWirdSpielbar(engine, pi, ohneKarte, nach) {
  const gs = engine.gs;
  const ps = gs?.players?.[pi];
  if (!ps || nach >= 0) return false;
  const hand = ps.hand || [];
  const idx = hand.indexOf(ohneKarte);
  const annahme = { ...ps, gold: nach, hand: idx >= 0 ? hand.filter((_, i) => i !== idx) : hand.slice() };
  const gsAnnahme = { ...gs, players: gs.players.map((p, i) => (i === pi ? annahme : p)) };
  for (const n of new Set(annahme.hand)) {
    if (!istModell(engine, n)) continue;
    const sc = skript(n);
    if (typeof sc?.canPlayWithHero !== 'function') continue;
    for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
      if (!ps.heroes[hi]?.name) continue;
      try { if (sc.canPlayWithHero(gsAnnahme, pi, hi, cardDB(engine)[n], engine)) return true; } catch { /* nächster */ }
    }
  }
  return false;
}

/** Lösen die Modelle des Bretts bei einer Zahlung von `kosten` aus? (Money Printer, Backup Duplicator: je 10 Gold Überziehung; Scrap Plow: jede.) */
function brettLoestAus(engine, pi, kosten) {
  const g = gold(engine, pi);
  const nach = g - kosten;
  if (nach >= 0 || kosten <= 0) return false;
  const ueber = shared().excessSpent(kosten, g);
  if (ueber >= shared().EXCESS_STEP) {
    if (brettModelle(engine, pi, MONEY_PRINTER).some(i => ladungen(engine, i) > 0)) return true;
    if (brettModelle(engine, pi, BACKUP_DUPLICATOR).some(i => ladungen(engine, i) > 0)
        && (engine.gs.players[pi].mainDeck || []).some(n => istDebt(engine, n))) return true;
  }
  if (brettModelle(engine, pi, SCRAP_PLOW).some(i => ladungen(engine, i) > 0) && gegnerKarteAufBrett(engine, pi)) return true;
  return missingPartsFrei(engine, pi);   // mehr Schulden = mehr Schaden
}

/** Wird Damage Fees jetzt gespielt (Grund vorhanden, erlaubt, nicht schon benutzt)? (2) */
function dfJetzt(engine, pi) {
  const ps = engine.gs?.players?.[pi];
  if (!ps || !(ps.hand || []).includes(DF)) return false;
  if (!hoptFrei(engine, `debt-o-tron-damage-fees:${pi}`)) return false;
  if (!schuldenErlaubt(engine, pi)) return false;
  const kosten = preis(engine, pi, DF);
  const nach = gold(engine, pi) - kosten;
  if (nach >= 0) return false;
  return modellWirdSpielbar(engine, pi, DF, nach) || brettLoestAus(engine, pi, kosten);
}

/** Teures Equipment, das nur jetzt (Gold ≥ 0) mit Kents Kredit bezahlbar ist — vor Damage Fees kaufen. */
function kaufMitKredit(engine, pi, name) {
  const cd = cardDB(engine)[name];
  if (!cd || cd.cardType !== 'Artifact' || String(cd.subtype || '').toLowerCase() !== 'equipment') return false;
  if (!shared().hasLivingKent(engine, pi) || gold(engine, pi) < 0) return false;
  if (!(engine.gs.players[pi].hand || []).includes(DF) || !schuldenErlaubt(engine, pi)) return false;
  const kosten = preis(engine, pi, name);
  return kosten > gold(engine, pi) - 10 && bezahlbar(engine, pi, name, kosten);
}

/** Bedarf an Gold für die teuren Artefakte der Hand (abzüglich Kents Kredit). */
function goldBedarf(engine, pi) {
  const ps = engine.gs.players[pi];
  const kredit = shared().hasLivingKent(engine, pi) ? shared().KENT_OVERDRAFT : 0;
  let bedarf = 0;
  for (const n of new Set(ps.hand || [])) {
    const cd = cardDB(engine)[n];
    if (!cd || cd.cardType !== 'Artifact' || istDebt(engine, n)) continue;
    if (process.env.PP_DEBT_EXP && !spielbarIrgendwo(engine, pi, n, cd)) continue;
    bedarf = Math.max(bedarf, preis(engine, pi, n) - kredit);
  }
  return bedarf;
}

/** Ließe sich das Artefakt (vom Gold abgesehen) bei irgendeinem Helden spielen? (Laser Cannon: nur eine zugleich; Vampiric Sword: eine je Held.) */
function spielbarIrgendwo(engine, pi, name, cd) {
  const sc = skript(name);
  const ps = engine.gs.players[pi];
  for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
    const h = ps.heroes[hi];
    if (!h?.name || !(h.hp > 0)) continue;
    try {
      if (typeof sc?.canPlayWithHero === 'function' && !sc.canPlayWithHero(engine.gs, pi, hi, cd, engine)) continue;
      if (typeof sc?.canEquipToHero === 'function' && !sc.canEquipToHero(engine.gs, pi, hi, engine)) continue;
    } catch { /* kaputtes Gate sperrt nicht */ }
    return true;
  }
  return false;
}

/** Warten Debt-O-Trons auf Hand oder Brett? */
function schuldenPlan(engine, pi) {
  const ps = engine.gs.players[pi];
  return (ps.hand || []).some(n => istDebt(engine, n)) || brettModelle(engine, pi).length > 0;
}

// ── Vertrag ────────────────────────────────────────────────────────────
function veto(engine, pi, aktion) {
  if (!aktion || !eigenerZug(engine, pi)) return false;
  const name = aktion.cardName;
  const gs = engine.gs;

  if (aktion.art === 'artefakt') {
    if (schuldenErlaubt(engine, pi)) return false;
    // (1) Überziehen vor der Action — gesperrt.
    const kosten = preis(engine, pi, name);
    return kosten > 0 && kosten > gold(engine, pi);
  }

  if ((aktion.art === 'faehigkeit' || (aktion.art === 'karte' && aktion.cardType === 'AbilityAction')) && GOLD_ABILITIES.has(name)) {
    // (4) Kein Gold horten.
    if (!process.env.PP_DEBT_EXP && !schuldenPlan(engine, pi)) return false;
    return gold(engine, pi) >= goldBedarf(engine, pi);
  }

  if (aktion.art === 'kreaturEffekt') {
    if (name === MISSING_PARTS) {
      // (5) Erst die Schulden des Zuges, dann der Schaden.
      if (dfJetzt(engine, pi)) return true;
      // Main Phase 1 mit Schulden aus dem Vorzug: ohne Shredder bringt Warten mehr Schaden (die Action ist ohnehin gesperrt).
      if (gs.currentPhase === MAIN1 && main2Kommt(engine, pi) && !verbraucht(engine, pi) && !shredderFrei(engine, pi)
          && (gs.players[pi].hand || []).includes(DF) && hoptFrei(engine, `debt-o-tron-damage-fees:${pi}`)) return true;
      return false;
    }
    if (name === LOAN_SHREDDER) {
      // (6) Nie bei Gold ≥ 0; erst Missing Parts; erst die Schulden des Zuges.
      if (gold(engine, pi) >= 0) return true;
      if (missingPartsFrei(engine, pi) && !veto(engine, pi, { art: 'kreaturEffekt', cardName: MISSING_PARTS })) return true;
      return !shredderJetzt(engine, pi);
    }
  }
  return false;
}

/** (6) Ist jetzt der Moment für Loan Shredder? (Gold < 0, Missing Parts erledigt, vorausgesetzt.) */
function shredderJetzt(engine, pi) {
  const gs = engine.gs;
  const g = gold(engine, pi);
  if (g >= 0) return false;
  if (gs.currentPhase === MAIN1 && !verbraucht(engine, pi) && shared().hasLivingKent(engine, pi)
      && gs.players[pi]._kentOverdrewTurn !== gs.turn) return true;   // Action freimachen
  if (gs.currentPhase !== MAIN2) return false;
  if (dfJetzt(engine, pi)) return false;
  return g + EINKOMMEN < 0;
}

function vorrang(engine, pi, aktion) {
  if (!aktion || !eigenerZug(engine, pi)) return 0;
  const name = aktion.cardName;
  if (aktion.art === 'artefakt') {
    if (name === DF) return dfJetzt(engine, pi) ? VORRANG_DF : 0;
    return kaufMitKredit(engine, pi, name) ? VORRANG_KAUF : 0;
  }
  if (aktion.art === 'kreaturEffekt') {
    if (name === MISSING_PARTS) return shared().debt(engine.gs.players[pi]) > 0 && !veto(engine, pi, aktion) ? 1 : 0;
    if (name === LOAN_SHREDDER) return !veto(engine, pi, aktion) ? 1 : 0;
  }
  return 0;
}

/** Die Bestätigung nach einer schon gefallenen Entscheidung: Money Printer zieht, Loan Shredder setzt auf 0. */
function antwort(engine, pi, promptData) {
  if (promptData?.type !== 'confirm' || !eigenerZug(engine, pi)) return undefined;
  if (promptData.title === MONEY_PRINTER) return { confirmed: true };
  if (promptData.title === LOAN_SHREDDER) return { confirmed: gold(engine, pi) < 0 };
  return undefined;
}

module.exports = {
  name: 'debt-o-tron',
  gilt,
  veto,
  vorrang,
  antwort,
  // Bausteine (Tests)
  schuldenErlaubt,
  dfJetzt,
  kaufMitKredit,
  goldBedarf,
  shredderJetzt,
  modellWirdSpielbar,
};
