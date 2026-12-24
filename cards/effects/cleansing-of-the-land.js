// ═══════════════════════════════════════════
//  CARD EFFECT: „Cleansing of the Land"
//  Spell (Normal, Magic Arts Lv1)
//
//  "Choose an Area from your deck and add it to your hand. If one of
//   your Heroes can use that Area, you may immediately use it as an
//   additional Action."
//
//  ── ZWEI SCHRITTE, DER ZWEITE OPTIONAL ───────────────────────────
//  ① Eine AREA aus dem Deck auf die Hand. Ueber
//     `actionAddCardFromDeckToHand` — den kanonischen Deck-Weg, der die
//     Such-Sperre und das Aufdeck-Fenster mittraegt. Dadurch ordnet die
//     Autoerkennung die Karte auch von selbst als Deck-Sucher ein
//     (Gruppe A der Such-Sperre).
//
//  ② „IF ONE OF YOUR HEROES CAN USE THAT AREA" — die Stufenpruefung,
//     nicht bloss „hast du einen lebenden Helden". `heroMeetsLevelReq`
//     ist genau diese Frage und beruecksichtigt Schulen, Wisdom und
//     jede Ermaessigung von selbst. Dazu muss ueberhaupt Platz sein:
//     `canPlaceAnotherArea` (v1050) prueft Zahl UND Dublette.
//
//  ★ „AS AN ADDITIONAL ACTION": der Einsatz laeuft hier mitten in der
//  Aufloesung, kostet also ohnehin keine regulaere Aktion. Nichts
//  abzubuchen — die Formulierung stellt nur klar, dass der Zug nicht
//  verbraucht wird.
//
//  ★ Als Ruling (Al 27.10.): „You can only play 1 \"Cleansing of the Land\" per turn." — HOPT je Spieler
//  (`claimHOPT`, Muster Big Oopsie): gestempelt, sobald der Effekt wirklich läuft (nach dem Prüfen von
//  `_spellCancelled`, vor dem Abräumen) bzw. wenn die gespielte Karte fizzelt oder negiert wird (`onFizzledPlay`;
//  Spielgestalter-Entscheidung 16.11.2026). `spellPlayCondition` graut die Karte danach aus.
//
//  ── ANIMATION ────────────────────────────────────────────────────
//  Al 14.9.: eine Feuerwalze ueber das komplette Spielfeld, „aber auf
//  Hintergrund-Layer". Dafuer gibt es seit v1088 `layer: 'background'`
//  am vorhandenen `zoneType: 'board'` — die Walze mountet damit in die
//  Atmosphaeren-Ebene und zieht UNTER Zonen und Karten durch, statt sie
//  zu verdecken.
// ═══════════════════════════════════════════

const { heroAgiert } = require('./_summon-eligibility');
const { loadCardEffect } = require('./_loader');

const CARD_NAME = 'Cleansing of the Land';
const HOPT_KEY = 'cleansing-of-the-land';   // „You can only play 1 per turn" (je Spieler)

/** Kann irgendein Held von `pi` diese Area einsetzen? */
function einsetzbar(engine, pi, cd) {
  if (!cd) return false;
  if (!engine.canPlaceAnotherArea(pi, cd.name)) return false;
  // Als Ruling (Al 27.10.): „immediately use it as an additional Action" ist ein SPIELEN der Area — Reality Crack („You cannot play another Area for the rest of the turn") und
  // W82 (Shipwrecked: „you cannot … play Areas") sperren Schritt ②: die Area darf per ① auf die Hand geholt, aber nicht sofort gelegt werden.
  if (engine.areaSpielGesperrt(pi)) return false;
  // Kontrolle statt Seite (Styx 28.9.) — „one of your Heroes"
  for (const { physOwner, heroIdx, hero } of engine.heroesControlledBy(pi)) {
    if (!heroAgiert(hero, engine, pi)) continue;   // Frozen/Stunned/Webbed/Bound: dieser Hero kann die Area nicht benutzen
    if (engine.heroMeetsLevelReq(physOwner, heroIdx, cd, { levelSourcePi: pi })) return true;
  }
  return false;
}

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'fire_sweep' }, impactMs: 260,
  },

  // ★ SUCH-SPERRE: handgesetzt, mit Grund (Als Ruling 14.9., Gruppe A).
  // Die Autoerkennung laesst die Karte durch, weil sie neben der Suche
  // noch `placeArea` aufruft — das gilt ihr als zweiter Effekt. Hier
  // haengt der Einsatz aber VOLLSTAENDIG an der Suche: ohne gefundene
  // Karte gibt es nichts zu legen. Unter der Sperre ist die Karte also
  // wirkungslos.
  blockedBySearchLock: true,

  /**
   * ★★ v1170 (Al 17.9.): „While there is at least 1 Area on the board,
   * this Spell can be used as an additional Action." — dieselbe Form wie
   * bei „Guardian of Teocuilatl": eine Funktion, die den Brettzustand
   * liest.
   */
  inherentAction(gs) {
    return (gs.areaZones || []).some(z => Array.isArray(z) && z.length > 0);
  },

  /**
   * Spielbar, sobald es etwas zu tun gibt: eine Area auf dem Brett zum
   * Abraeumen ODER eine Area im Deck zum Holen. (Vorher: nur Letzteres.)
   */
  spellPlayCondition(gs, pi, engine) {
    if (gs.hoptUsed?.[`${HOPT_KEY}:${pi}`] === gs.turn) return false;   // Al 27.10.: höchstens 1 pro Zug
    if ((gs.areaZones || []).some(z => Array.isArray(z) && z.length > 0)) return true;
    const db = engine._getCardDB();
    return (gs.players[pi]?.mainDeck || []).some(n => db[n]?.subtype === 'Area');
  },

  // Z7b: FIZZELT die gespielte Karte (Wirker beim Auflösen handlungsunfähig), zählt sie als gespielt → Stempel.
  onFizzledPlay: ({ engine, gs, pi }) => { engine.claimHOPT(HOPT_KEY, pi); },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      if (!ps) return;

      const db = engine._getCardDB();
      // ★ v1159: Galerie-Eintraege (`{ name, source, count }`), nicht
      // rohe Namen — sonst bleibt die Galerie leer.
      const areaZaehler = new Map();
      for (const n of (ps.mainDeck || [])) {
        if (db[n]?.subtype !== 'Area') continue;
        areaZaehler.set(n, (areaZaehler.get(n) || 0) + 1);
      }
      const areas = [...areaZaehler.entries()]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([name, count]) => ({ name, source: 'deck', count }));

      // ★★ v1170: „Send all Areas on the board to the discard pile." —
      // erst abraeumen, dann suchen. Die Feuerwand laeuft waehrenddessen.
      const areasAufDemBrett = (gs.areaZones || []).some(z => Array.isArray(z) && z.length > 0);
      if (!areasAufDemBrett && areas.length === 0) { gs._spellCancelled = true; return; }
      engine.claimHOPT(HOPT_KEY, pi);   // Al 27.10.: „You can only play 1 per turn" — ab hier läuft der Effekt wirklich

      // ── Die Feuerwalze, auf der HINTERGRUND-Ebene ─────────────────
      engine._broadcastEvent('play_zone_animation', {
        type: 'fire_sweep', zoneType: 'board', layer: 'background',
        owner: pi, heroIdx: -1, zoneSlot: -1, duration: 2200,
      });
      await engine._delay(900);

      if (areasAufDemBrett) {
        // -2 heisst „keine Seite ausnehmen" — ALLE Areas.
        const negiertVor = engine.zerstoerungenNegiert;
        const weg = await engine.removeAllAreas(-2, CARD_NAME, { sourceOwner: pi });
        if (engine.zerstoerungenNegiert > negiertVor) { engine.sync(); return; }   // Enhanced Guard Dog: „Negate that card" — auch keine Suche
        engine.log('cleansing_of_the_land_wipe', { player: ps.username, areas: weg });
        engine.sync();
        await engine._delay(500);
      }

      // „You MAY then choose an Area from your deck" — ohne Area im Deck
      // (oder bei Abbruch) endet die Karte hier; abgeraeumt ist trotzdem.
      if (areas.length === 0) {
        engine.log('cleansing_of_the_land', { player: ps.username, card: null, used: false });
        engine.sync();
        return;
      }

      const wahl = await engine.promptGeneric(pi, {
        type: 'cardGallery',
        searchToHand: true,   // v1118: Suche AUF DIE HAND
        title: CARD_NAME,
        description: 'Choose an Area from your deck.',
        cards: areas,
        cancellable: true,
      });
      let name = wahl?.cardName;
      // Abbruch ist erlaubt („you MAY"), der Guss bleibt gueltig: das
      // Abraeumen ist schon passiert.
      if (!name) {
        engine.log('cleansing_of_the_land', { player: ps.username, card: null, used: false });
        engine.sync();
        return;
      }

      // ① Auf die Hand — kanonischer Deck-Weg.
      // „openly add it to your hand" — die Karte wird beim Holen gezeigt.
      const suche = { source: CARD_NAME, reveal: true };
      name = engine.sucheErhalten(await engine.actionAddCardFromDeckToHand(pi, name, suche), name, suche);   // „that Area" = die, die wirklich auf die Hand kam (Krates; BEE/Vampire on Fire: keine)
      // (`actionAddCardFromDeckToHand` zeigt die Karte von sich aus —
      // „openly" ist damit erfuellt, ein zweiter Auftritt waere doppelt.)
      if (!name) { engine.sync(); return; }

      // ② „If one of your Heroes can use that Area, you MAY immediately
      // use it."
      const cd = db[name];
      if (!einsetzbar(engine, pi, cd) || engine.handEinsatzGesperrt(pi, name)) {   // auch die Hand-Spielsperre (Knight of Kings [W], You are the Chosen One!!!)
        engine.log('cleansing_of_the_land', { player: ps.username, card: name, used: false });
        engine.sync();
        return;
      }

      const ja = await engine.promptGeneric(pi, {
        type: 'confirm',
        title: CARD_NAME,
        showCard: name,
        message: `Immediately use ${name} as an additional Action?`,
        confirmLabel: '🔥 Use it!',
        cancelLabel: 'Keep it in hand',
        cancellable: true,
      });
      if (!ja) {
        engine.log('cleansing_of_the_land', { player: ps.username, card: name, used: false });
        engine.sync();
        return;
      }

      // Nach der Abfrage neu pruefen — waehrend des Ueberlegens kann
      // sich das Brett geaendert haben.
      const handIdx = (ps.hand || []).indexOf(name);
      if (handIdx < 0 || !einsetzbar(engine, pi, cd)) { engine.sync(); return; }

      // „when you play this card" (Pyramid of Schemers): Preis wie beim normalen Spielen; Abbruch = die Area bleibt auf der Hand.
      const inst = engine._trackCard(name, pi, 'hand', -1, -1);
      const zahle = loadCardEffect(name)?.payActivationCost;
      if (typeof zahle === 'function' && (await zahle(engine._createContext(inst, {}))) === false) {
        engine._untrackCard(inst.id);
        engine.log('cleansing_of_the_land', { player: ps.username, card: name, used: false });
        engine.sync();
        return;
      }

      // ★★ v1171 (Al 17.9.): Die Karte soll SICHTBAR von ihrem Platz in
      // der Hand auf das Brett fliegen. `placeArea` meldet nur das
      // Herabsinken in die Area-Zone — den Weg dorthin muss der Guss
      // selbst melden, wie jeder andere Hand→Brett-Weg auch.
      engine._broadcastEvent('play_pile_transfer', {
        owner: pi, cardName: name,
        from: 'hand', to: 'area',
        fromHandIdx: handIdx,
        finalHandSize: Math.max(0, (ps.hand || []).length - 1),
      });
      engine.takeFromPileSync(ps, 'hand', handIdx);
      engine.sync();
      await engine._delay(420);

      await engine.placeArea(pi, inst);

      engine.log('cleansing_of_the_land', { player: ps.username, card: name, used: true });
      engine.sync();
    },
  },

  /** CPU: eine Gratis-Area ist praktisch immer gut. */
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'generic') return undefined;
    if (promptData?.title !== CARD_NAME) return undefined;
    if (promptData.type === 'confirm') return { confirmed: true };
    return undefined;
  },
};
