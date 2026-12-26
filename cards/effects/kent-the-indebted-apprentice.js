// ═══════════════════════════════════════════
//  CARD EFFECT: "Kent, the Indebted Apprentice"
//  Hero — 400 HP / 40 ATK. Starting abilities: Inventing, Trade.
//  Archetyp: Debt-O-Tron.
//
//  "If you spend Gold on a card or effect while you have 0 or more
//   Gold, you may spend up to 20 Gold more than you own, going into
//   negative Gold. If you do, you cannot perform an Action for the
//   rest of the turn afterwards. While your Gold is negative, you
//   cannot perform Actions."
//
//  Kent ist der EINE Grund, warum negatives Gold ueberhaupt
//  entstehen kann (der zweite ist „Debt-O-Tron Damage Fees", die
//  aber nur sich selbst finanziert). Ohne ihn ist der Kreditrahmen
//  im ganzen Spiel 0 und alles verhaelt sich wie vor v407.
//
//  ── DREI TEILE ────────────────────────────────────────────────
//   1. KREDITRAHMEN — Vertrag `goldOverdraft(engine, pi, bezugsGold)`.
//      Die Engine fragt ihn in `goldOverdraftLimit()`, und zwar bei
//      JEDER Bezahlbarkeitspruefung und jeder Buchung (`canAffordGold`,
//      `goldBudget`, `_payCardCost`, `actionSpendGold`; der Client
//      bekommt den Rahmen als `goldOverdraft`). 20 Gold, aber NUR, wenn
//      das Gold zu Beginn der Zahlung >= 0 ist („while you have 0 or
//      more Gold") — Ruling des Spielgestalters 2.12.2026: „Ich darf Gold
//      ausgeben, während ich schon bei -X bin, das sollte eigentlich nur
//      bei >= 0 gehen!" Im Minus ist der Rahmen 0: Kosten > 0 sind dann
//      unbezahlbar, Kosten 0 (Debt-O-Tron-Modelle) bleiben spielbar.
//      Beispiel: 5 Gold → eine Zahlung darf bis 25 kosten (→ −20).
//      ERSETZT die „Korrektur 16.8." (20 Kredit je Zahlung auch aus dem
//      Minus heraus) — die gilt nicht mehr.
//      `bezugsGold` ist der Kontostand VOR der Zahlung bzw. vor ihrer
//      ersten Teilbuchung (Zahlungsanker in `_engine.js`: Cool Cheese,
//      The Eye of Ren, Cute Camera buchen EINE Zahlung in zwei Teilen).
//
//   2. KEIN PROMPT — Entscheidung, die Al abnicken oder umdrehen kann.
//      „You may spend up to 20 Gold more than you own" waere als
//      Abfrage bei JEDER Goldzahlung unertraeglich (auch bei denen,
//      die man locker bezahlen kann). Das „may" ist stattdessen
//      dadurch erfuellt, dass eine unbezahlbare Karte ueberhaupt
//      anklickbar wird: der Client graut sie mit Kent nicht mehr aus,
//      und wer sie trotzdem spielt, hat sich fuer die Schulden
//      entschieden. Soll es doch eine Rueckfrage geben, ist
//      `_payCardCost` die eine Stelle dafuer.
//
//   3. AKTIONSSPERRE — Vertrag `blocksActions(engine, pi)`. Zwei
//      Ausloeser, beide spielerweit:
//        · Gold ist negativ  → „While your Gold is negative, you
//          cannot perform Actions."
//        · in dieser Runde wurde ueberzogen → „you cannot perform an
//          Action for the rest of the turn afterwards". Der zweite
//          Ausloeser ist NICHT ueberfluessig: „Debt-O-Tron Model Loan
//          Shredder" setzt das Gold auf 0 zurueck, die Sperre muss
//          die Runde trotzdem ueberdauern. „Debt-O-Tron Damage Fees"
//          loest ihn NIE aus (Entscheidung 219): sie ueberzieht nach
//          eigenem Text, nicht mit Kents Kredit.
//      GELTUNGSBEREICH (Als Ruling 16.8.): normale UND Zusatz-
//      Aktionen; Helden-Effekte und Abilities nur, wenn sie
//      ausdruecklich eine Aktion kosten. Das erledigt die Engine —
//      der Vertrag wird genau dort gefragt, wo auch der bestehende
//      `_actionLockedTurn`-Riegel sitzt.
// ═══════════════════════════════════════════

'use strict';

const { KENT_OVERDRAFT } = require('./_debt-o-tron-shared');

const CARD_NAME = 'Kent, the Indebted Apprentice';
const { hatEffekt } = require('./_gained-effects-shared');   // eigener Name ODER gewonnener Effekt (Night, Pseudonia …)
/** Rundenstempel „in dieser Runde wurde ueberzogen". */
const OVERDREW = '_kentOverdrewTurn';

/** Steht ein lebender Kent auf dieser Seite? */
function kentAlive(engine, pi) {
  // ★ W16b (A03-futuretech-25): „you" = KONTROLLEUR — ein von Sitz `pi` kontrollierter Kent zählt (auch ein übernommener), ein von
  // anderen kontrollierter nicht.
  return engine.heroesControlledBy(pi)
    .some(e => hatEffekt(e.hero, CARD_NAME) && e.hero.hp > 0);
}

module.exports = {
  activeIn: ['hero'],

  /**
   * Kreditrahmen: 20 je Zahlung — NUR bei Gold >= 0 zu Beginn der Zahlung.
   *
   * Ruling des Spielgestalters 2.12.2026 (verbindlich): „Kent ist offenbar
   * auch buggy. Ich darf Gold ausgeben, während ich schon bei -X bin, das
   * sollte eigentlich nur bei >= 0 gehen!" Die Klausel „while you have 0
   * or more Gold" IST ein Zustandsgatter: im Minus gibt Kent keinen
   * Kredit, Kosten > 0 sind dann unbezahlbar.
   *
   * ERSETZT die „Korrektur 16.8." („Kent sollte PRO BEZAHL-INSTANZ bis zu
   * 20 Gold Schulden erlauben, auch während man schon in den Miesen ist"),
   * nach der eine Zahlung bei −10 noch bis −30 fuehren durfte.
   *
   * Praktisch: bei 5 Gold darf eine Zahlung bis 25 kosten (→ −20); bei 0
   * bis 20 (→ −20); bei −4 nichts mehr (ausser Kosten 0 und „Debt-O-Tron
   * Damage Fees", die sich nach eigenem Text selbst finanziert).
   *
   * @param {number} [bezugsGold] Gold zu Beginn der Zahlung (die Engine
   *   reicht es durch; ohne Angabe der aktuelle Kontostand)
   *
   * Ein toter Kent gibt keinen Kredit (die Engine filtert lebende
   * Helden bereits, das hier ist die Zweitsicherung fuer direkte
   * Aufrufe).
   */
  goldOverdraft(engine, playerIdx, bezugsGold) {
    if (!kentAlive(engine, playerIdx)) return 0;
    const bezug = Number.isFinite(bezugsGold) ? bezugsGold : (engine?.gs?.players?.[playerIdx]?.gold || 0);
    return bezug >= 0 ? KENT_OVERDRAFT : 0;
  },

  /** Spielerweite Aktionssperre — siehe Kopfkommentar (3). */
  blocksActions(engine, playerIdx) {
    const ps = engine?.gs?.players?.[playerIdx];
    if (!ps) return false;
    if (!kentAlive(engine, playerIdx)) return false;
    // „While your Gold is negative" ist eine LAUFENDE Faehigkeit und
    // haengt deshalb an einem lebenden Kent (der Heldenlauf der Engine
    // filtert das bereits). Die NACHWIRKENDE Sperre steht dagegen im
    // generischen `ps._playerActionLockedTurn` und wird von der Engine
    // vor dem Heldenlauf geprueft — sie ueberlebt Einfrieren und Tod.
    return (ps.gold || 0) < 0;
  },

  /**
   * Zustandsvertrag (derselbe, an dem Logans Pleite-Regel haengt):
   * die Engine ruft ihn nach JEDER Goldaenderung. Kent nutzt ihn, um
   * den Ueberziehungs-Stempel zu setzen, sobald das Gold ins Minus
   * gerutscht ist — unabhaengig davon, welcher Zahlungspfad es getan
   * hat. Synchron, wie der Vertrag es verlangt.
   */
  goldStateRule(engine, playerIdx, info = {}) {
    const ps = engine?.gs?.players?.[playerIdx];
    if (!ps || !kentAlive(engine, playerIdx)) return;
    // „If you do" = beim AUSGEBEN überzogen. Altschulden (Einkommen zu Zugbeginn, das noch im Minus endet) sperren nicht den ganzen Zug.
    if (!info.ausgabe || (ps.gold || 0) >= 0) return;
    // „If you spend Gold … while you have 0 or more Gold": wer schon im Minus war, hat Kents Kredit nicht genutzt (Debt-O-Tron Damage Fees bezahlt sich selbst) — keine Nachwirkung.
    if (Number.isFinite(info.vorher) && info.vorher < 0) return;
    if (info.selbstKredit) return;   // Entscheidung 219 (Spielgestalter 26.12.2026): Damage Fees überzieht nach eigenem Text, nie mit Kents Kredit — auch nicht aus 0 oder mehr Gold
    const turn = engine.gs?.turn || 0;
    if (ps[OVERDREW] === turn) return;
    ps[OVERDREW] = turn;
    // Der generische Spieler-Riegel. Bewusst NICHT nur `OVERDREW`:
    // dieser hier wird von `areActionsBlocked` VOR dem Heldenlauf
    // gelesen und wirkt deshalb weiter, wenn Kent anschliessend
    // eingefroren oder besiegt wird (Als Vorgabe 16.8.).
    ps._playerActionLockedTurn = turn;
    engine.log('kent_overdraft', {
      player: ps.username, hero: CARD_NAME, gold: ps.gold,
    });
    // Rote Muenzen fallen — dieselbe Bildsprache wie Logans Verfall,
    // hier fuer „du hast dich verschuldet".
    const kentEintrag = engine.heroesControlledBy(playerIdx).find(e => hatEffekt(e.hero, CARD_NAME) && e.hero.hp > 0);
    const heroIdx = kentEintrag ? kentEintrag.heroIdx : -1;
    if (heroIdx >= 0) {
      engine._broadcastEvent('play_zone_animation', {
        type: 'debt_incurred',
        owner: kentEintrag.physOwner, heroIdx, zoneSlot: -1,
        count: Math.min(12, Math.max(3, Math.ceil(-(ps.gold || 0) / 2))),
      });
    }
  },

  hooks: {
    /**
     * Der Stempel ist ein Rundenstempel und raeumt sich ueber den
     * Vergleich mit `gs.turn` selbst auf. Hier wird er zusaetzlich
     * aktiv geloescht, damit der Zustand klein bleibt — und weil ein
     * stehengebliebener Stempel bei einem Rundenzaehler-Rollback
     * (Snapshot/Restore im MCTS) sonst faelschlich sperren koennte.
     */
    onTurnStart: async (ctx) => {
      const ps = ctx._engine?.gs?.players?.[ctx.cardOwner];
      if (!ps) return;
      const turn = ctx._engine.gs.turn;
      if (ps[OVERDREW] != null && ps[OVERDREW] !== turn) delete ps[OVERDREW];
      if (ps._playerActionLockedTurn != null && ps._playerActionLockedTurn !== turn) {
        delete ps._playerActionLockedTurn;
      }
    },
  },
};
