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
//     nicht bloss „hast du einen lebenden Helden".
//
//  ★ „AS AN ADDITIONAL ACTION": der Einsatz laeuft hier mitten in der
//  Aufloesung, kostet also ohnehin keine regulaere Aktion. Es ist aber
//  ein echter EINSATZ (`_castSpellImmediately`): Reaktionen, Wisdom,
//  Zaehler und Kosten der Area gelten wie bei jeder Sofortaktion.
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

const { hasCardType } = require('./_hooks');
const { deckAusgangGesperrt } = require('./_pfad-shared');

const CARD_NAME = 'Cleansing of the Land';
const HOPT_KEY = 'cleansing-of-the-land';   // „You can only play 1 per turn" (je Spieler)

/** Darf `pi` jetzt eine Karte aus dem Deck auf die Hand suchen (Such-/Hand-Sperre, Knight of Kings [B])? */
const sucheOffen = (engine, pi) => !engine._isSearchBlocked(pi, {}, 'deck') && !deckAusgangGesperrt(engine, pi);
const istArtifact = (cd) => hasCardType(cd, 'Artifact');   // Smuggler's Pier: kostet Gold, kein Hero wirkt sie
const pierSpiel = (handIdx) => ({ stapel: 'hand', handIdx, mitKosten: true, source: CARD_NAME });

/**
 * Heroes, die `pi` führt und die diese Area jetzt von der Hand wirken können (als Ziele). Dieselbe Liste wie bei jeder geschenkten Zusatzaktion: Stufe, bezahlbare Wisdom, handlungsfähig,
 * Platz in der Area Zone, Sperren (Reality Crack, Shipwrecked, Duigno, Mission …).
 */
function wirkerFuer(engine, pi, name) {
  return engine.heroesControlledBy(pi)
    .filter(({ physOwner, heroIdx, hero }) => hero?.hp > 0 && engine.getHeroEligibleActionCards(pi, heroIdx, physOwner !== pi ? physOwner : null).includes(name))
    .map(({ physOwner, heroIdx, hero }) => ({ id: `hero-${physOwner}-${heroIdx}`, type: 'hero', owner: physOwner, heroIdx, cardName: hero.name }));
}

/** Kann `pi` die Area auf diesem Handplatz jetzt einsetzen? */
function einsetzbar(engine, pi, cd, handIdx) {
  if (!cd || engine.handEinsatzGesperrt(pi, cd.name)) return false;   // auch die Hand-Spielsperre (Knight of Kings [W], You are the Chosen One!!!)
  if (istArtifact(cd)) return !engine.zusatzaktionGesperrt(pi) && !!require('./_free-artifact-shared').spielweg(engine, pi, cd.name, pierSpiel(handIdx));
  return wirkerFuer(engine, pi, cd.name).length > 0;
}

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'fire_sweep' }, impactMs: 260,
  },

  // SUCH-SPERRE: seit die Karte zuerst alle Areas abräumt (v1170), ist sie unter der Sperre nur noch ohne Area auf dem Brett wirkungslos — das entscheidet
  // `spellPlayCondition` (`sucheOffen`).
  blockedBySearchLock: false,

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
    if (engine.entfernbareAreas().length > 0) return true;   // Gigalopolis allein gibt nichts abzuräumen
    if (!sucheOffen(engine, pi)) return false;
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
      if (areas.length === 0 || !sucheOffen(engine, pi)) {
        engine.log('cleansing_of_the_land', { player: ps.username, card: null, used: false });
        engine.sync();
        return;
      }

      const muss = await engine.gerrymanderMay(pi, CARD_NAME, 'Choose an Area from your deck and openly add it to your hand?');   // „You may then …"
      const wahl = muss === false ? null : await engine.promptGeneric(pi, {
        _mayGeprueft: true,
        type: 'cardGallery',
        searchToHand: true,   // v1118: Suche AUF DIE HAND
        title: CARD_NAME,
        description: 'Choose an Area from your deck.',
        cards: areas,
        cancellable: !muss, cancelLabel: 'No Area',   // „may": auch nach einem abgelehnten Reaktionsfenster ablehnbar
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
      await engine.zahleOffeneWisdom(pi);   // Cleansing selbst zahlt zuerst
      const platz = () => { const i = engine.handPlatzVon(pi, name, suche.erhaltenInst); return i >= 0 ? i : (ps.hand || []).lastIndexOf(name); };
      if (!einsetzbar(engine, pi, cd, platz())) {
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
        cancellable: true, gerrymanderEligible: true,   // „you may immediately use it"
      });
      if (!engine._confirmSaidYes(ja)) {
        engine.log('cleansing_of_the_land', { player: ps.username, card: name, used: false });
        engine.sync();
        return;
      }

      // Nach der Abfrage neu pruefen — waehrend des Ueberlegens kann
      // sich das Brett geaendert haben.
      const handIdx = platz();
      if (handIdx < 0 || !einsetzbar(engine, pi, cd, handIdx)) { engine.sync(); return; }

      let benutzt = false;
      engine._areaVonHand = { name, handIdx };   // die Area fliegt sichtbar von ihrem Handplatz aufs Brett (Al 17.9., `placeArea`)
      try {
        if (istArtifact(cd)) {
          benutzt = !!(await require('./_free-artifact-shared').spieleKostenlos(engine, pi, name, pierSpiel(handIdx)));
        } else {
          const wirker = wirkerFuer(engine, pi, name);
          let held = wirker[0];
          if (wirker.length > 1) {
            const pick = await engine.promptEffectTarget(pi, wirker, {
              title: CARD_NAME, description: `Which Hero uses ${name}?`, confirmLabel: '🔥 Use it!', confirmClass: 'btn-danger',
              cancellable: true, exclusiveTypes: true, maxPerType: { hero: 1 }, maxTotal: 1, anwenderWahl: true,
            });
            held = wirker.find(w => w.id === pick?.[0]);
          }
          if (held) {
            const res = await engine._castSpellImmediately(pi, held.heroIdx, name, {
              fromZone: 'hand', pool: ps.hand, poolIndex: handIdx, by: CARD_NAME, alsZusatzaktion: true, heroOwner: held.owner,
            });
            benutzt = !!res && !res.cancelled;   // abgebrochen (Preis der Pyramid of Schemers, Wisdom): die Area bleibt auf der Hand
          }
        }
      } finally { delete engine._areaVonHand; }

      engine.log('cleansing_of_the_land', { player: ps.username, card: name, used: benutzt });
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
