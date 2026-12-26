// ═══════════════════════════════════════════
//  CARD EFFECT: "Criminal Monkee"
//  Creature (Normal, Lv1, 20 HP, Summoning Magic)
//
//  "When you pay exactly 4 Gold, you may pay 4 Gold an additional time
//   to immediately summon this Creature as an additional Action from
//   your hand. You can only summon 1 "Criminal Monkee" per turn this
//   way. You may once per turn pay 4 Gold to choose a "Non-Fungible
//   Monkee" from your deck and equip it to the corresponding Hero
//   without paying its Cost."
//
//  ── Zwei getrennte Effekte ──
//  (1) TRIGGER aus der HAND: haengt an `afterResourceSpend` — dem
//      Gegenstueck zum Gewinn-Hook, gefeuert NACH der Buchung. „exactly
//      4" heisst genau 4, nicht 4 oder mehr. Dann noch einmal 4 zahlen
//      und sich selbst beschwoeren. HART einmal je Zug und Spieler
//      („You can only summon 1 … per turn this way", Unterscheidung
//      v249). Die Sperre wird VOR der zweiten Zahlung gesetzt: das
//      Bezahlen feuert denselben Hook erneut, sonst liefe die Karte
//      sich selbst hinterher.
//  (2) AKTIVER Effekt im Feld: 4 Gold zahlen, „Non-Fungible Monkee" aus
//      dem Deck holen und an den **corresponding Hero** equippen — also
//      an den Helden, in dessen Support Zone dieser Monkee liegt (Als
//      Vokabelregel 8.8., gilt spielweit). Ohne Aktionskosten, wie jeder
//      aktive Effekt ohne ausdruecklichen Gegensatz (Als Regel 4.8.).
//
//  Equippen heisst hier dasselbe wie beim normalen Ausspielen: die Karte
//  in eine freie Support Zone des Helden legen und `onPlay` +
//  `onCardEnterZone` feuern (Vorbild: der Equipment-Zweig in
//  `doPlayArtifact`). „without paying its Cost" — die 8 Gold der Karte
//  entfallen, die 4 Gold des Effekts sind die Kosten.
// ═══════════════════════════════════════════

const { freeSlotOn, eligibleSummonZones,
  investHoptUsed, investHoptKeys, markInvestHopt, payInvestCounters, heroesWithInvest,
} = require('./_monkee-shared');

const CARD_NAME = 'Criminal Monkee';
const { heroCanBeEquipped } = require('./_hooks');

const NFM = 'Non-Fungible Monkee';
const PRICE = 4;          // Gold — nur fuer den Beschwoerungs-Trigger
const INVEST_COST = 4;    // Invest Counter — Kosten der 2. Faehigkeit (v343)
const HOPT_KEY = (pi) => `monkee-summon:${CARD_NAME}:${pi}`;
const RESOLVING = '_criminalMonkeeResolving';

/** Liegt ein "Non-Fungible Monkee" im Deck? */
function nfmImDeck(ps) {
  return (ps?.mainDeck || []).includes(NFM);
}

/**
 * Darf an den corresponding Hero ausgeruestet werden?
 * (v338, praezisiert v340/v341 nach Als Rulings)
 *
 * „Corresponding Hero" ist der Held, in dessen Support Zone die Karte
 * liegt (Spielvokabular).
 *
 * DIE REGEL DAHINTER ist nicht „Kreaturen brauchen einen lebenden
 * Wirt" — Kreatur-Effekte funktionieren bei totem Wirt ausdruecklich
 * weiter („Creatures are independent of their slot's Hero", server.js).
 * Massgeblich ist vielmehr: **an einen toten Helden kann nichts
 * ausgeruestet werden.** Der normale Artefakt-Weg setzt das laengst
 * durch (server.js `doPlayArtifact`: `if (isEquip) { if (hero.hp <= 0)
 * return false; … }`, direkt neben den Frozen- und Charmed-Sperren).
 *
 * Criminal Monkee ist die AUSNAHME, die diesen Weg umgeht: sie holt
 * „Non-Fungible Monkee" aus dem Deck und setzt es per
 * `safePlaceInSupport` direkt, also an der Pruefung vorbei. Deshalb
 * muss die Karte sie selbst nachziehen.
 *
 * v341: Und zwar VOLLSTAENDIG. Meine erste Fassung prueft nur auf tot —
 * Al: „Frozen Heroes duerfen ja nicht equipped werden." Richtig, und
 * bezaubert ebenfalls nicht. Deshalb liegt die Regel jetzt in
 * `_hooks.heroCanBeEquipped` und wird hier nur noch gelesen.
 */
function wirtKannAusgeruestetWerden(ps, heroIdx) {
  return heroCanBeEquipped(ps?.heroes?.[heroIdx]);
}

/**
 * Platz fuer das Non-Fungible Monkee beim Wirtshelden (Brettseite `feld`): bei einem Helden mit Equip-Stapel (Darion) NUR der Stapel — dort braucht es
 * keine freie Zone —, sonst die erste freie Zone. -1 = kein Platz.
 */
function ausruestPlatz(engine, feld, heroIdx) {
  const stapel = engine.equipPflichtPlatz(feld, heroIdx, NFM);
  return stapel >= 0 ? stapel : freeSlotOn(engine.gs.players[feld], heroIdx);
}

module.exports = {
  activeIn: ['hand', 'support'],
  reactFromCreation: true,   // 11.11.: Hook-Trigger aus der Hand gilt auch aus Crestinas Vorrat (Extra-Hand)
  creatureEffect: true,
  effektBrauchtStapel: 'deck',   // Knight of Kings [B]: nichts verlässt das Deck → ausgegraut

  creatureEffectHoptKeys: investHoptKeys,   // Field Standard löst diese Sperre mit

  /**
   * Aktiver Effekt: 4 Gold, NFM im Deck, freier Platz beim eigenen
   * Helden. Die Einmal-pro-Zug-Sperre fuehrt die Engine (HOPT je
   * Instanz) — hier steht nur, was zusaetzlich erfuellt sein muss.
   */
  canActivateCreatureEffect(ctx) {
    const engine = ctx._engine;
    const ps = engine.gs.players[ctx.cardOwner];
    if (!ps) return false;
    if (ctx.card?.zone !== 'support') return false;
    // Styx 28.9.: corresponding Hero = Held der Spalte auf der Brettseite
    // (seitenfremd beschworen: B), Deck und Invest gehoeren `cardOwner`.
    const hps = engine.gs.players[ctx.cardHeroOwner ?? ctx.cardOwner];
    // Toter corresponding Hero → kein Effekt: an einen toten Helden
    // kann nichts ausgeruestet werden (siehe `istWirtAmLeben`).
    if (!wirtKannAusgeruestetWerden(hps, ctx.cardHeroIdx)) return false;
    // v343 (Als Auftrag): die zweite Faehigkeit kostet 4 INVEST COUNTER
    // statt 4 Gold. Der Beschwoerungs-Trigger unten bleibt bei Gold.
    if (!ctx._borrowedUse && investHoptUsed(engine.gs, ctx.card)) return false;   // W12 (Q5): geliehene Verwendung ignoriert das eigene Einmal-Limit
    if (heroesWithInvest(engine, ctx.cardOwner, INVEST_COST).length === 0) return false;
    if (!nfmImDeck(ps)) return false;
    if (engine.artifactAnlegenGesperrt(ctx.cardOwner, NFM)) return false;   // Boomerang: auch Effekte legen kein Artifact mehr an
    return ausruestPlatz(engine, ctx.cardHeroOwner ?? ctx.cardOwner, ctx.cardHeroIdx) >= 0;
  },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const ps = gs.players[pi];
    const heroIdx = ctx.cardHeroIdx;                 // der corresponding Hero
    // Styx 28.9.: Spalte des Wirts auf der Brettseite (`feld`).
    const feld = ctx.cardHeroOwner ?? pi;
    const hps = gs.players[feld];
    if (!ps || !hps) return false;

    // Zweite Sperre am Ausfuehrungsweg: `canActivateCreatureEffect` ist
    // nur das Angebot, ein manipulierter Client koennte die Aktivierung
    // trotzdem schicken.
    if (!wirtKannAusgeruestetWerden(hps, heroIdx)) return false;
    if (!ctx._borrowedUse && investHoptUsed(gs, ctx.card)) return false;
    if (heroesWithInvest(engine, ctx.cardOwner, INVEST_COST).length === 0) return false;
    if (!nfmImDeck(ps)) return false;
    if (ausruestPlatz(engine, feld, heroIdx) < 0 || engine.artifactAnlegenGesperrt(pi, NFM)) return false;

    const bestaetigt = await engine.promptGeneric(pi, {
      type: 'confirm',
      title: CARD_NAME,
      message: `Remove ${INVEST_COST} Invest Counters from a Hero you control to equip "${NFM}" from your deck to ${hps.heroes?.[heroIdx]?.name || 'this Hero'} for free?`,
      showCard: CARD_NAME,
      confirmLabel: `🐒 Remove ${INVEST_COST} Invest Counters!`,
      cancelLabel: 'No',
      cancellable: true,
      gerrymanderEligible: true,
    });
    // Abbruch laesst die Einmal-pro-Zug-Sperre ungestempelt.
    if (!bestaetigt || bestaetigt.cancelled) return false;

    const bezahlt = await payInvestCounters(engine, pi, INVEST_COST, CARD_NAME);
    if (bezahlt && !ctx._borrowedUse) markInvestHopt(gs, ctx.card);   // W13 (Al, Rueckfrage 9)
    if (!bezahlt) return false;

    // Zustand nach der Zahlung neu pruefen — `afterResourceSpend` kann
    // dazwischen das Brett und das Deck veraendert haben.
    const deckIdx = (ps.mainDeck || []).indexOf(NFM);
    if (deckIdx < 0) {
      engine.log('criminal_monkee_fizzle', { player: ps.username, reason: 'no_nfm_in_deck' });
      return true;                                    // bezahlt ist bezahlt
    }
    const slot = ausruestPlatz(engine, feld, heroIdx);
    if (slot < 0) {
      engine.log('criminal_monkee_fizzle', { player: ps.username, reason: 'no_free_zone' });
      return true;
    }

    if (!(await engine.takeFromPile(ps, 'deck', deckIdx, { source: CARD_NAME, shuffle: true }))) {   // v820: Stapel-Schicht
      engine.log('criminal_monkee_fizzle', { player: ps.username, reason: 'deck_locked' });
      return true;
    }
    engine._broadcastEvent('card_reveal', { cardName: NFM });
    await engine._delay(250);

    // Equippen = platzieren + die beiden Eintritts-Hooks feuern, genau
    // wie der Equipment-Zweig beim normalen Ausspielen.
    // Ausruestung auf der Brettseite: wie der Free-Side-Equip in
    // `doPlayArtifact` gehoert die Instanz der Wirtsseite, die Karte
    // selbst (Ablage) dem Spieler, aus dessen Deck sie kam.
    const platz = engine.safePlaceInSupport(NFM, feld, heroIdx, slot);
    if (!platz?.inst) {
      engine.legeInStapel(engine.handKartenBesitzerPs(ps, NFM), 'discard', NFM);   // W63c: Ablage des permanenten Besitzers
      engine.log('criminal_monkee_fizzle', { player: ps.username, reason: 'place_refused' });
      return true;
    }
    if (feld !== pi) platz.inst.originalOwner = pi;
    await engine.runHooks('onPlay', {
      _onlyCard: platz.inst, playedCard: platz.inst, cardName: NFM,
      zone: 'support', heroIdx, zoneSlot: platz.actualSlot,
    });
    await engine.runHooks('onCardEnterZone', {
      enteringCard: platz.inst, toZone: 'support', toHeroIdx: heroIdx,
    });

    engine.log('criminal_monkee_equip', {
      player: ps.username, card: NFM,
      hero: hps.heroes?.[heroIdx]?.name, slot: platz.actualSlot, investPaid: INVEST_COST,
    });
    engine.sync();
    return true;
  },

  hooks: {
    /** „When you pay exactly 4 Gold" — Beschwoerung aus der Hand. */
    afterResourceSpend: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      if (!ps) return;
      if (ctx.card?.zone !== 'hand' && ctx.card?.zone !== 'creationZone') return;          // nur die Handkopie (Hand oder Crestinas Vorrat)
      if (ctx.playerIdx !== pi) return;               // nur eigene Zahlung
      if (ctx.amount !== PRICE) return;               // „exactly 4"

      if (gs.hoptUsed?.[HOPT_KEY(pi)] === gs.turn) return;
      if (gs[RESOLVING]?.[pi]) return;
      if (!engine._rxQuelleFuer(ps, CARD_NAME)) return;
      if (!engine.canAffordGold(pi, PRICE) || engine.goldSpendBlocked(pi) || engine.zahlungSperrtAktionen(pi, PRICE)) return;   // G1 (A09-11): Goldsperre - "pay N Gold"
      // Kontrolle statt Seite (Styx 28.9.): auch uebernommene Helden.
      if (eligibleSummonZones(engine, pi, CARD_NAME, { nachKontrolle: true }).length === 0) return;

      const bestaetigt = await engine.promptGeneric(pi, {
        type: 'confirm',
        title: CARD_NAME,
        message: `You paid ${PRICE} Gold. Pay ${PRICE} Gold again to summon ${CARD_NAME} from your hand as an additional Action?`,
        showCard: CARD_NAME,
        confirmLabel: `🐒 Pay ${PRICE} Gold!`,
        cancelLabel: 'No',
        cancellable: true,
        gerrymanderEligible: true,
      });
      if (!bestaetigt || bestaetigt.cancelled) return;
      if (!engine._rxQuelleFuer(ps, CARD_NAME)) return;

      if (!gs.hoptUsed) gs.hoptUsed = {};
      gs.hoptUsed[HOPT_KEY(pi)] = gs.turn;
      if (!gs[RESOLVING]) gs[RESOLVING] = {};
      gs[RESOLVING][pi] = true;
      try {
        // Erst die Zone, dann das Gold: sie ist für die Dauer der Bezahlung reserviert (Spielgestalter 23.12.2026, wie Nimble Monkee).
        const zonenJetzt = () => eligibleSummonZones(engine, pi, CARD_NAME, { nachKontrolle: true });   // Kontrolle statt Seite (Styx 28.9.)
        const zonen = zonenJetzt();
        if (zonen.length === 0) { delete gs.hoptUsed[HOPT_KEY(pi)]; return; }
        let ziel = zonen[0];
        if (zonen.length > 1) {
          const wahl = await ctx.promptZonePick(zonen, {
            title: CARD_NAME,
            description: `Choose where to summon ${CARD_NAME}.`,
            cancellable: false,
          });
          // Antwort ohne `owner` = eigene Seite; sonst die einzige passende.
          const passt = z => z.heroIdx === wahl.heroIdx && z.slotIdx === (wahl.slotIdx ?? wahl.zoneSlot);
          const gewaehlt = wahl && (zonen.find(z => passt(z) && z.owner === (wahl.owner ?? pi))
            || zonen.find(passt));
          if (gewaehlt) ziel = gewaehlt;
        }
        const bezahlt = await engine.mitReservierterZone(ziel.owner ?? pi, ziel.heroIdx, ziel.slotIdx, () => engine.actionSpendGold(pi, PRICE));
        if (!bezahlt) {
          delete gs.hoptUsed[HOPT_KEY(pi)];
          return;
        }
        const danach = zonenJetzt();   // der gewählte Held kann inzwischen gefallen sein
        ziel = danach.find(z => z.owner === ziel.owner && z.heroIdx === ziel.heroIdx && z.slotIdx === ziel.slotIdx) || danach[0];
        if (!ziel) {
          engine.log('criminal_monkee_fizzle', { player: ps.username, reason: 'no_eligible_caster' });
          return;
        }
        const q = engine._rxQuelleFuer(ps, CARD_NAME);
        if (!q) return;
        engine.rxNimm(ps, q);
        engine._broadcastEvent('card_reveal', { cardName: CARD_NAME });

        const seite = ziel.owner ?? pi;   // Kontrolle statt Seite (Styx 28.9.)
        const res = await engine.summonCreatureWithHooks(
          CARD_NAME, seite, ziel.heroIdx, ziel.slotIdx,
          { source: `${CARD_NAME} trigger`, fromHand: true, alsZusatzaktion: true, eigenerPreis: true,   // v1349: ist eine Aktion
            ...(seite !== pi ? { controller: pi } : {}) },
        );
        if (!res && engine.raeumtNegiert(CARD_NAME)) return;   // negiert (Off Duty): die Karte liegt schon an ihrem Ziel
        if (!res) {
          engine.handkarteZurueck(pi, CARD_NAME, q);   // Rückgabe, kein „add" (Vampire on Fire); aus Crestinas Vorrat dorthin zurück
          engine.log('criminal_monkee_fizzle', { player: ps.username, reason: 'place_refused' });
          return;
        }
        engine.log('criminal_monkee_summoned', {
          player: ps.username, goldPaid: PRICE, hero: ziel.heroIdx, slot: ziel.slotIdx,
        });
        engine.sync();
      } finally {
        gs[RESOLVING][pi] = false;
      }
    },
  },
};
