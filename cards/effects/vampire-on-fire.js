'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Vampire on Fire"
//  Spell (Reaction, Lv1, Decay Magic) — PP DRF
//
//  „Play this card immediately when your opponent would add 1 or more cards from anywhere to their hand. Delete those cards instead."
//
//  ── Auslegung (Spielgestalter 17.12.2026) ───────────────────────────────
//  • „add" = jedes HINZUFÜGEN auf die Hand: Bounce (Brett → Hand), Rückholen aus Ablage oder Gelöscht-Stapel, Suchen im Deck (auch Potion/Side Deck) und Hinzufügen. Ziehen ist KEIN Hinzufügen
//    (draw ≠ add) und löst die Karte nicht aus; ebenso wenig Tokens (nie auf der Hand) und Karten, die schon auf einer Hand liegen (Stehlen aus der Hand).
//  • „would add … Delete those cards instead" ist ein ERSATZ vor dem Hinzufügen, kein Nachträglich-Löschen: die Karten erreichen die Hand nie — keine Hand-Zugangs-Wirkungen (`onCardAddedToHand`,
//    Control Monitors, Handlimit), kein Flug in die Hand. Sie werden gelöscht (Rettungsfenster wie Cute Hydra, Gelöscht-Stapel des BESITZERS).
//  • EIN Fenster je Wirkung („1 or more"): die Entscheidung gilt für alle Karten, die dieselbe Wirkung dem Spieler hinzufügen würde, bis das Ende der Kette (die Engine merkt sie sich je Spieler + Quelle).
//
//  ── Technik ─────────────────────────────────────────────────────────────
//  Das Tor liegt in den Hand-Zugangs-Primitiven (`engine.handZugangErsatz`, Hook `onHandZugangVorab`): `handZugang`, `addCardFromDiscardToHand`, `actionAddCardFromDeckToHand`, `addFromPileToHand`
//  und der Zonenwechsel nach `HAND` in `actionMoveCard`. Diese Karte trägt dafür das Flag `ersetztHandZugang` (billige Vorprüfung: gefragt wird nur, wenn der Gegner sie auf der Hand hält) und setzt in
//  `resolve` `hookCtx.ersetzt = true`; die Primitive löscht dann selbst. Nicht erfasst sind die SYNCHRONEN Primitive (`handZugangSync`, `actionAddCardToHand`) — sie können nicht fragen.
//
//  ── Bild und Klang ──────────────────────────────────────────────────────
//  `play_zone_animation` `vampire_fire` AUF der Karte, die gelöscht wird (Brett-Zone, Deck, Ablage, Gelöscht-Stapel; Client `app-fx-127.jsx`, Pixelart): „Teppes, the Deepsea Vampire" stürzt brennend herab,
//  beißt zu, Funken regnen. Jede weitere Karte derselben Wirkung bekommt das Bild auf ihrem Platz. Bei ~650 ms greift der Ersatz (die Karte fliegt dann in den Gelöscht-Stapel).
// ═══════════════════════════════════════════

const CARD_NAME = 'Vampire on Fire';
const ERSATZ_MS = 650;     // bis der Ersatz greift; spiegelt PP_FX127.T_BITE
const ANIM_MS = 1300;      // Länge von `vampire_fire` im Client

module.exports = {
  spellVisual: { impact: { type: 'vampire_fire' }, impactMs: 300 },

  isReaction: true,
  canActivate: () => false,
  ersetztHandZugang: true,
  // Die CPU setzt sie ein, sobald die Bedingung steht (sie nimmt dem Gegner die Karte).
  cpuMeta: { reactionHeuristic: () => true },

  reactionCondition: (gs, pi, engine, chainCtx) => {
    if (chainCtx?.hookName !== 'onHandZugangVorab') return false;
    const hc = chainCtx.hookCtx || {};
    if ((chainCtx.chain || []).some(l => l?.cardName === CARD_NAME && l.owner === pi && !l.negated)) return false;   // eine eigene Kopie ersetzt diesen Zugang schon
    if (hc.ersetzt || hc.playerIdx == null || hc.playerIdx === pi) return false;
    if (!engine.opponentsOf(pi).includes(hc.playerIdx)) return false;
    return !!gs.players[hc.playerIdx];
  },

  resolve: async (engine, pi) => {
    const gs = engine.gs;
    const hc = engine.reactionWindowEvent?.()?.hookCtx || engine._pendingHandZugang;
    if (!hc || hc.playerIdx == null) return;
    const adder = hc.playerIdx;
    // Das Bild spielt AUF der Karte, die gelöscht wird (an ihrem Platz: Brett-Zone oder Stapel); ohne bekannten Platz auf dem Helden des Hinzufügenden.
    const heroAnker = Math.max(0, (gs.players[adder]?.heroes || []).findIndex(h => h?.name && h.hp > 0));
    const felder = engine.zugangZielFelder(hc.ziel);
    const anim = { type: 'vampire_fire', owner: adder, heroIdx: heroAnker, zoneSlot: -1, duration: ANIM_MS };
    engine._broadcastEvent('play_zone_animation', { ...anim, ...felder });
    hc.anim = anim;   // jede weitere ersetzte Karte derselben Wirkung bekommt dasselbe Bild auf ihrem Platz (Engine: `handZugangErsatz`)
    await engine._delay(ERSATZ_MS);
    hc.ersetzt = true;
    engine.log('vampire_on_fire', { player: gs.players[pi]?.username, opponent: gs.players[adder]?.username, source: hc.sourceName || null });
    engine.sync();
  },
};
