// ═══════════════════════════════════════════
//  CARD EFFECT: "Hammer Horse"
//  Creature (Summoning Magic Lv0, Normal, 50 HP) — PP MSHW
//
//  „Up to 3 times per turn, when you would discard exactly 1 card, you may shuffle that card back into your deck instead and then draw 1 card."
//
//  Umsetzung: reiner Ersatzeffekt, zentral in der Engine (`_hammerHorseErsatz`, `_engine.js`), aufgerufen von den Hand-Abwurf-Primitiven
//  `actionDiscardHandCard`, `actionDiscardCardsAnimated` (blind) und `actionPromptForceDiscard` — jeweils nur, wenn GENAU 1 Karte abgeworfen würde
//  (bei offener Anzahl — `withDiscardBatch` — am Ende des Vorgangs, `_stapelEinzelabwurfErsetzen`, nicht beim Handlimit, nicht beim Löschen/Millen). Das Skript trägt nur die Kennung.
//
//  · Wer: der Kontrolleur der Horse (sie muss auf dem Brett stehen, aufgedeckt und wirksam: nicht negiert/unterdrückt) — „you would discard".
//  · Limit: je Horse-Instanz bis zu 3× pro Zug (`counters._hammerHorse = { turn, n }`); mehrere Horses = jede ihr eigenes Limit.
//  · POTIONS (Fix 15.12.2026): eine Potion geht ins POTION Deck ihres Besitzers (gemischt) und die Nachziehkarte kommt aus dem Potion Deck (`actionDrawFromPotionDeck`);
//    alle anderen Karten gehen ins Main Deck, gezogen wird aus dem Main Deck.
//  · Ablauf: Bestätigung („may") → Flug Hand → Deck, Karte ins Deck ihres Besitzers (gestohlene Karten gehen zu ihm zurück), gemischt, danach 1 Karte ziehen.
//  · Der Abwurf gilt als ERSETZT: kein `onDiscard`, die Karte liegt nicht in der Ablage; als Kosten („discard 1 card to …") gelten sie als bezahlt
//    (`zahleAbwurfKosten`: `gs._abwurfErsetztZaehler`), der Name der Karte steht weiter in der Rückgabeliste von `actionPromptForceDiscard`.
//  · Gesperrt durch Distracting Crystal (kein Zurückmischen ins Deck).
// ═══════════════════════════════════════════

module.exports = {
  activeIn: ['support'],
  // Passiver Ersatzeffekt: die Wirkung steckt in der Engine (`_hammerHorseErsatz`).
  replacesSingleDiscard: true,
  /** Ladungsanzeige oben rechts (`_charges.js`): nur lesen; gezählt wird in `engine._hammerHorseErsatz`. */
  remainingCharges: (inst, gs) => { const z = inst?.counters?._hammerHorse; return { remaining: 3 - (z?.turn === gs.turn ? z.n : 0), max: 3 }; },
  shufflesIntoDeckIf: require('./_misch-trigger-shared').nurAlsAusloesung,   // No Retreat! kann den ausgelösten Mischeffekt negieren (nicht das Ausspielen)
  hooks: {},   // keine eigenen Hooks (der Loader verwirft Skripte ganz ohne Hooks/Flags)
};
