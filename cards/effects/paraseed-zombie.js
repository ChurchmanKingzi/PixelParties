// ═══════════════════════════════════════════
//  CARD EFFECT: "Paraseed Zombie"
//  Spell (Reaction, Lv1, Decay Magic)
//
//  „Play this card immediately when a Hero you control would be
//   defeated by an opponent's card or effect. Place a \"Paraseed\" from
//   your hand or deck into that Hero's free Support Zone, and if you
//   do, that Hero's HP drop to 1 instead. Delete this card.\"
//
//  Bauform
//  ───────
//  • Vor-Schadens-Fenster wie `escape.js`: `isPreDamageReaction` +
//    `preDamageCondition` + `preDamageResolve`. Nur dieses Fenster
//    liegt frueh genug, um den toedlichen Treffer zu ersetzen.
//  • „HP drop to 1 instead\" ist kein Schadensdeckel, sondern eine
//    Ersetzung: der Treffer wird negiert (`{ negated: true }`) und
//    die HP werden gesetzt. Ein Held mit 500 HP, der 40 Schaden
//    genommen haette, steht danach ebenfalls auf 1 — genau das sagt
//    der Text.
//  • „and if you do\": findet sich keine Paraseed oder keine freie
//    Zone, greift die Karte gar nicht erst (Bedingung).
//  • „Delete this card\" — `deleteOnUse: true` ist die Marke, die das
//    Fenster liest; die Karte wandert in den Deleted Pile.
//
//  Reichweite (bewusst): das Fenster kennt nur SCHADEN. Ein Held,
//  der ohne Schaden entfernt wird (Zwangstod, Deckel-Effekte), faellt
//  nicht darunter — dieselbe Grenze, die Escape und Emergency Spell
//  Armor tragen.
// ═══════════════════════════════════════════

const {
  isParaseedCreature, freeSlotOnHero, freeSlotsOnHero, syncParaseedPoison,
} = require('./_paraseed-shared');

const CARD_NAME = 'Paraseed Zombie';

/** Erste Paraseed in Hand oder Deck — Hand zuerst (Text: „hand or deck\"). */
function findeParaseed(engine, pi) {
  const ps = engine.gs.players[pi];
  if (!ps) return null;
  const inHand = engine.handUndVorratPlaetze(pi).find(k => isParaseedCreature(k.name, engine));   // auch Crestinas Vorrat; ohne Karten unter der Hand-Spielsperre
  if (inHand) return { name: inHand.name, from: 'hand' };
  if (require('./_pfad-shared').deckAusgangGesperrt(engine, pi)) return null;   // Knight of Kings [B]
  const imDeck = (ps.mainDeck || []).find(n => isParaseedCreature(n, engine));
  if (imDeck) return { name: imDeck, from: 'deck' };
  return null;
}

module.exports = {
  canActivate: () => false,
  neverPlayable: true,
  activeIn: ['hand'],

  isPreDamageReaction: true,
  // v718: Der Text sagt „would be DEFEATED" — die Karte greift damit
  // auch gegen Insta-Kills ohne Schaden (Eraser Beam, Hand of Death).
  // Reine Schadensminderer tragen dieses Flag NICHT.
  firesOnDefeat: true,
  // v800: der Caster ist der GETROFFENE Held — wie im Skript unten
  // schon geprueft; das Fenster zieht jetzt auch seine Wisdom-Kosten
  // ein (`_rxCastPlan`).
  casterIsTarget: true,

  preDamageCondition(gs, ownerIdx, engine, target, heroIdx, source, amount /*, type */) {
    if (!(amount > 0)) return false;
    if (target?.hp == null || amount < target.hp) return false;   // nicht toedlich

    // „by an opponent's card or effect\" — die Quelle muss der
    // Gegenseite gehoeren. Eigener Rueckstoss und eigenes Gift
    // zaehlen nicht.
    const quellSeite = source?.controller ?? source?.owner;   // Z1 (A08-21): Kontrolle, nicht Besitzer/Brettseite (gestohlene Kreatur)
    if (!Number.isInteger(quellSeite) || quellSeite === ownerIdx) return false;

    // „a Hero you control\" — nach Kontrolle, nicht nach Spalte.
    if (engine.heroSideOf(ownerIdx, target) !== ownerIdx) return false;

    // Wirkbarkeit (Decay Magic Lv1) am betroffenen Helden.
    // W20c (Al 20.10.): ein uebernommener Zielheld der Gegenspalte (Brettseite `seite` ≠ Kontrolleur `ownerIdx`) wirkt mit SEINEN Schulen/Stufen;
    // die Paraseed landet in SEINER Zone — das setzt das Beschwoerungsrecht der Uebernahme voraus (`kontrollRechte`).
    const cd = engine._getCardDB()[CARD_NAME];
    const seite = engine._findHeroOwner(target);
    if (!cd || !engine.heroMeetsLevelReq(seite, heroIdx, cd, seite !== ownerIdx ? { levelSourcePi: ownerIdx } : undefined)) return false;
    if (seite !== ownerIdx && !engine.kontrollRechte(seite, heroIdx).beschwoeren) return false;

    // „and if you do\": ohne Paraseed und ohne freie Zone kein Effekt.
    const _fundPruef = findeParaseed(engine, ownerIdx);
    if (!_fundPruef) return false;
    if (freeSlotOnHero(engine, seite, heroIdx, _fundPruef.name, ownerIdx) < 0) return false;   // W63a: frei oder (Alice-Teilung) die Zone einer gleichnamigen Paraseed
    // Beschwörungssperren (Grinning Cat, Greatmaw Remora …) gelten auch für „place": dieselbe Frage, die `actionPlaceCreature` stellt.
    if (!engine.platzierbar(_fundPruef.name, ownerIdx, { seite, heroIdx, quelle: _fundPruef.from })) return false;
    return true;
  },

  async preDamageResolve(engine, ownerIdx, target, heroIdx /*, source, amount, type */) {
    const ps = engine.gs.players[ownerIdx];
    let fund = findeParaseed(engine, ownerIdx);
    if (fund?.from === 'hand' && (ps?.mainDeck || []).includes(fund.name) && !require('./_pfad-shared').deckAusgangGesperrt(engine, ownerIdx)) {   // „from your hand or deck": der Spieler wählt die Quelle
      const wahl = await engine.promptGeneric(ownerIdx, {
        type: 'cardGallery', title: CARD_NAME, description: `Place which "${fund.name}"?`, cancellable: false,
        cards: [{ name: fund.name, source: 'hand' }, { name: fund.name, source: 'deck' }],
      });
      if (wahl?.source === 'deck') fund = { name: fund.name, from: 'deck' };
    }
    const seite = engine._findHeroOwner(target);    // W20c: Brettseite des Nutzers (uebernommener Held der Gegenspalte moeglich)
    if (!fund || freeSlotOnHero(engine, seite, heroIdx, fund.name, ownerIdx) < 0) return null;             // Bedingung war erfuellt, Brett hat sich gedreht

    const slot = await engine.platzAmHeldWaehlen(ownerIdx, seite, heroIdx, freeSlotsOnHero(engine, seite, heroIdx, fund.name, ownerIdx), fund.name, CARD_NAME);
    if (slot < 0) return null;

    if (fund.from === 'deck') {
      // Aus dem Deck: selbst ausbuchen und den Weg sichtbar machen —
      // `actionPlaceCreature` kennt nur 'hand' und 'discard'.
      const _taken_idx = await engine.deckEntnahme(ps,  fund.name, { source: CARD_NAME });   // v820: Stapel-Schicht
      if (!_taken_idx) return null;
      engine._broadcastEvent('play_pile_transfer', {
        owner: ownerIdx, cardName: fund.name,
        from: 'deck', to: 'support',
        toHeroIdx: heroIdx, toSlotIdx: slot,
        ...(seite !== ownerIdx ? { toOwner: seite } : {}),
      });
      engine.sync();
      await engine._delay(520);
    }

    let negiert = false;
    const gelegt = await engine.actionPlaceCreature(fund.name, ownerIdx, heroIdx, slot, {
      source: fund.from === 'hand' ? 'hand' : 'deck',
      sourceName: CARD_NAME,
      animationType: 'poison_splash',
      ...(seite !== ownerIdx ? { heldSeite: seite } : {}),
      ...(fund.from === 'deck' ? { hookExtras: engine.deckHookExtras() } : {}),   // v1393
      beiNegation: () => { negiert = true; },   // Off Duty: die Karte liegt dann schon an ihrem Ziel
    });
    if (!gelegt && !negiert && fund.from === 'deck') engine.returnToPile(ps, 'deck', fund.name);   // abgelehnt (Beschwörungssperre …): Karte zurück
    if (fund.from === 'deck') engine.shuffleDeck(ownerIdx, 'main');
    if (!gelegt) { engine.sync(); return null; }   // „and if you do": ohne gelegte Paraseed geht der Treffer durch

    // Das Gift der frisch gelegten Paraseed (der Eintritts-Hook legt
    // es bereits auf; der Abgleich ist die Sicherung fuer den Fall,
    // dass die Platzierung ohne Hooks lief).
    await syncParaseedPoison(engine, seite, heroIdx);

    // „that Hero's HP drop to 1 instead\" — Ersetzung, kein Deckel.
    // Engine-Tor (1.12.2026): prallt die Ersetzung am Helden ab (Golden Apple & Co., Resistance, Spell-/Effekt-Immunität), geht der Treffer durch.
    if (!(await engine.actionSetHeroHp(target, { hp: 1 }, { sourceOwner: ownerIdx, source: CARD_NAME, effectType: 'set_hp' }))) { engine.sync(); return null; }
    engine.sync();
    await engine._delay(300);

    return { negated: true };
  },

  // „Delete this card.\"
  // Gelesen von `_checkPreDamageHandReactions`: die Karte wandert in
  // den Deleted Pile statt in die Ablage (dieselbe Weiche wie Potions).
  deleteOnUse: true,

  // „drop to 1 INSTEAD" ersetzt die Niederlage wie Guardian Angel: rettet auch vor Schaden, der „cannot be reduced or negated" ist (Spielgestalter 1.1.2027).
  ersetztNiederlage: true,
};
