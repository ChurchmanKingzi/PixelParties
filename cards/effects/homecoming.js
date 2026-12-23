'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Homecoming"
//  Spell (Reaction, Magic Arts Lv0) — PP MBS
//
//  „Play this card immediately when a Creature leaves the board. That Creature is added back to its original owner's hand."
//  (Kartentext 16.12.2026 geändert: vorher „Shuffle that Creature back into its original owner's deck".)
//
//  ── FENSTER (Engine, `_checkCreatureLeftBoardHandReactions`) ───────────
//  Neues Hand-Fenster `isCreatureLeftBoardReaction`: es öffnet im Abgangs-Hook (`onCardLeaveZone` aus einer Support Zone, Verteiler in `runHooks`) für JEDEN Abgang einer Kreatur vom
//  Brett — Besiegen (Schaden, Effekt), Opfer, Ablegen, Löschen, Bounce, zurück ins Deck — und zwar VOR dem Ziel. „a Creature" gilt für jede Kreatur beider Seiten; angeboten wird jedem Spieler
//  mit der Karte auf der Hand, dem Kontrolleur der Kreatur zuerst, höchstens eine Reaktion je Abgang. Tokens (keine Karten) und verdeckt Liegendes lösen nichts aus; das Umsetzen auf dem Brett
//  (`actionTransferCreature`) ist kein Abgang.
//
//  ── WIRKUNG ───────────────────────────────────────────────────────────
//  `creatureLeftBoardResolve` setzt auf der abgehenden Instanz `_returnToHand` + `_returnToHandBesitzer` — dieselbe Umleitung wie bei The White Eye, die ALLE Abgangswege einlösen
//  (`actionMoveCard`: Ablage/Löschstapel/Deck → Hand; Schadenstod-Stapel und Heldentod-Aufräumen: Hand des Stapelbesitzers). Ziel ist die Hand des URSPRÜNGLICHEN BESITZERS
//  (`kartenBesitzerVon`: „Karten gehören dem Spieler, dessen Deck sie waren"): eine gestohlene Kreatur, die stirbt, geht zu ihrem Eigentümer zurück; ein Bounce zum Kontrolleur (Diebstahl) wird zur
//  Hand des Besitzers umgeleitet (`actionMoveCard`, `_returnToHandBesitzer` bei Ziel Hand). Der Abgang selbst geschieht (Todes-Haken, Opfer-Zähler … laufen); nur das ZIEL ändert sich.
//  Nicht angeboten, wenn nichts umgelenkt würde (die Kreatur ginge ohnehin zur Hand ihres Besitzers) oder dem Besitzer das Hinzufügen zur Hand gesperrt ist.
//
//  ── Bild und Klang ──────────────────────────────────────────────────────
//  `play_homecoming` `{ owner, heroIdx, zoneSlot }` (Client `app-fx-120.jsx`, Pixelart): ein Häuschen wächst über der Zone auf, die Tür geht auf und strahlt warm, Herzchen steigen auf, Funkelsterne
//  ziehen in die Tür; danach fliegt die Karte zur Hand. Klänge im Modul. Log `homecoming`.
// ═══════════════════════════════════════════

const CARD_NAME = 'Homecoming';
const EVENT = 'play_homecoming';
const HOME_MS = 1300;   // spiegelt PP_FX120.HOME_MS (app-fx-120.jsx)

module.exports = {
  activeIn: ['hand'],
  // KEIN `isReaction` — sonst meldet sie sich im generischen Kettenfenster.
  isCreatureLeftBoardReaction: true,

  /** Eine Kreatur-Karte verlässt das Brett, und die Umleitung ändert etwas. */
  creatureLeftBoardCondition(gs, pi, engine, info) {
    const inst = info?.inst;
    if (!inst) return false;
    const besitzer = info.besitzer;
    if (!Number.isInteger(besitzer) || !gs.players[besitzer]) return false;
    if (engine.handZugangGesperrt?.(besitzer)) return false;                         // „cannot add cards to your hand"
    // Ginge sie ohnehin auf die Hand ihres Besitzers (Bounce des eigenen Kontrolleurs), bliebe die Karte wirkungslos
    if (info.toZone === 'hand' && (info.toOwner ?? info.controller) === besitzer) return false;
    return true;
  },

  async creatureLeftBoardResolve(engine, pi, info) {
    const inst = info.inst;
    if (!inst) return;
    inst._returnToHand = true;
    inst._returnToHandBesitzer = true;
    inst._returnToHandVon = pi;   // WER zurückgibt (Siphem: „whenever YOU return")
    inst._heimkehrFlug = true;   // der Rückflug auf die Hand läuft mit Funken (Flugstil 'heimkehr', app-board.jsx)
    engine._broadcastEvent(EVENT, { owner: info.fromSeite ?? engine.physicalSide(inst), heroIdx: info.fromHeroIdx ?? inst.heroIdx, zoneSlot: info.fromSlot ?? inst.zoneSlot });
    engine.log('homecoming', { player: engine.gs.players[pi]?.username, creature: inst.name, owner: engine.gs.players[info.besitzer]?.username });
    await engine._delay(HOME_MS);
  },

  /** CPU: die eigene Kreatur heimholen (Besitzer = die CPU), eine fremde nie. */
  cpuResponse(engine, kind, payload) {
    if (kind !== 'generic' || payload?.title !== CARD_NAME || payload?.type !== 'confirm') return undefined;
    return payload._creatureOwner === engine._cpuPlayerIdx ? { confirmed: true } : null;
  },
};
