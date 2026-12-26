// ═══════════════════════════════════════════
//  CARD EFFECT: „Boulder in a Bottle"
//  Potion (PP THW)
//
//  „Place this card into the free Support Zone of a Hero your opponent
//   controls. While it is in a Support Zone, this card is treated as a
//   level 3 Creature with 150 HP and the following effect:
//   \"This Creature occupies all free Support Zones of the corresponding
//    Hero. This Creature cannot be sacrificed.\""
//
//  BAUART
//  ──────
//  • Zielsuchende Potion: `getValidTargets` liefert die HELDEN des
//    Gegners, die noch mindestens eine freie Support Zone haben, und
//    `resolve` legt die Karte dort hinein. Tote Helden zaehlen mit —
//    Kreaturen sind vom Zustand ihres Slot-Helden unabhaengig, und der
//    Text nimmt sie nicht aus (anders als beim AUSRUESTEN, das an
//    toten Helden verboten ist).
//
//  • ★ DIE POTION BLEIBT LIEGEN. Potions wandern nach dem Aufloesen in
//    den Geloescht-Stapel — diese nicht. Der vorgesehene Weg dafuer ist
//    das Fenster `afterPotionUsed` mit `ctx.setFlag('placed', true)`
//    (Biomancy macht es genauso fuer seine Token). BEWUSST NICHT ueber
//    `gs._spellPlacedOnBoard`: dieser Zweig steht im Server VOR dem
//    Potion-Zweig und wuerde `afterPotionUsed` und `checkPotionLock`
//    mit ueberspringen.
//
//  • ★ SIE LIEGT IN DER SPALTE DES GEGNERS UND GEHOERT DAMIT IHM.
//    `safePlaceInSupport` traegt den Besitzer der ZONE ein — genau
//    richtig: der Brocken belegt SEINE Plaetze, taucht auf SEINER Seite
//    auf, und die Klausel „cannot be sacrificed" richtet sich gegen
//    IHN (sonst opfert er den Brocken weg und hat seine Zonen zurueck).
//
//  • „treated as a level 3 Creature with 150 HP": Override-Zaehler
//    `_cardDataOverride` (Biomancy-Muster) — `getEffectiveCardData`
//    liest ihn, und damit behandelt die ganze Engine die Karte als
//    Kreatur: Ziel- und Schadenspfade, AoE, Stufenabfragen, Tooltip.
//    Typ `Creature/Token` wie beim Biomancy-Token: es ist und bleibt
//    eine Potion, sie soll beim Verlassen des Bretts in den
//    GELOESCHT-Stapel gehen, nicht in die Ablage.
//
//  • „occupies all free Support Zones": `_multizone-shared` mit
//    `BELEGT_ALLE` — `claimZones` belegt jede noch FREIE Zone des
//    Gastgebers (auch Inselzonen) mit dem Platzhalter und laesst
//    belegte in Ruhe. Wird spaeter eine Zone frei, belegt der Fels sie
//    ebenfalls (Spielgestalter 23.12.2026, `alleZonenNachziehen`).
//    Bewusst OHNE `multiZone: 3` am Modul: dieses
//    Flag verspricht „braucht 3 Zonen", und der Brocken darf auch zu
//    einem Helden mit nur einer freien Zone.
//
//  • „cannot be sacrificed": neuer, enger Engine-Vertrag
//    `cannotBeSacrificed` in `getSacrificableCreatures` (v958). Nicht
//    ueber `_cardinalImmune` — das sperrt JEDEN Effekt, hier geht es
//    nur ums Opfern.
// ═══════════════════════════════════════════

const multizone = require('./_multizone-shared');
const { opponentOfGs } = require('./_opp');

const CARD_NAME = 'Boulder in a Bottle';
const BOULDER_HP = 150;
const BOULDER_LEVEL = 3;

/** Indizes der freien Support Zones eines Helden. */
function freieZonen(gs, pi, heroIdx) {
  if (gs._engineRef?.isSupportZoneLocked(pi, heroIdx, { source: CARD_NAME, cardName: CARD_NAME, via: 'place' })) return [];   // Tri Fecta & Co. nehmen nichts auf
  const zonen = gs.players[pi]?.supportZones?.[heroIdx] || [];
  const anzahl = Math.max(3, zonen.length);
  const out = [];
  for (let z = 0; z < anzahl; z++) if (((zonen[z] || []).length) === 0) out.push(z);
  return out;
}

/** Hat dieser Held noch eine freie Support Zone? */
function hatFreieZone(gs, pi, heroIdx) {
  return freieZonen(gs, pi, heroIdx).length > 0;
}

/**
 * ★ WO LANDET DER BROCKEN SELBST (Als Vorgabe 12.9.): sind alle drei
 * Grundzonen frei, in die MITTLERE — der Fels liegt dann zwischen den
 * beiden blockierten Plaetzen statt am Rand. Sonst der erste freie
 * Platz.
 */
function landeplatz(gs, pi, heroIdx) {
  const frei = freieZonen(gs, pi, heroIdx);
  if (frei.length === 0) return -1;
  if ([0, 1, 2].every(z => frei.includes(z))) return 1;
  return frei[0];
}

/** Der Zaehlerblock, der die Potion auf dem Brett zur Kreatur macht. */
function boulderCounters(potionData) {
  return {
    _cardDataOverride: {
      ...(potionData || {}),
      cardType: 'Creature/Token',
      hp: BOULDER_HP,
      level: BOULDER_LEVEL,
      effect: 'This Creature occupies all free Support Zones of the corresponding Hero. '
        + 'This Creature cannot be sacrificed.',
    },
    currentHp: BOULDER_HP,
    maxHp: BOULDER_HP,
    cannotBeSacrificed: true,
  };
}

const { kontrollierteZonenZiele } = require('./_zonen-ziele-shared');

/** Freie Zonen aller Helden, die der Gegner KONTROLLIERT (auch gestohlene auf der eigenen Brettseite). */
function zielZonen(gs, pi) {
  return kontrollierteZonenZiele(gs._engineRef, opponentOfGs(gs, pi), (_ps, hi, _h, owner) => freieZonen(gs, owner, hi));
}

module.exports = {
  // ★ Welle 12 (B-06/M01-25, Al: „Eine Karte, deren Effekt komplett nutzlos wäre, ist nicht spielbar."): platziert NUR beim Gegner — gegen den durch die
  // Erste-Runden-Immunität geschützten Spieler unspielbar (Karte bleibt auf der Hand, keine Aktion/Kosten; `engine.ersterZugGeschuetzt`).
  blockedByFirstTurnProtection: true,
  isPotion: true,
  // Sie legt sich in eine Support Zone und betrifft den Hero selbst nicht: Castling, Barrier of Faith & Co. reagieren nicht, ob Hero oder Zone angeklickt (Spielgestalter 24.12.2026).
  zieltAufZone: true,
  // Hooks feuern vom Brett aus (Zonen halten, Zonen freigeben) UND aus
  // der Hand heraus braucht die Karte nichts — `afterPotionUsed` laeuft
  // fuer die schon platzierte Instanz.
  activeIn: ['support'],

  // ★ Engine-Vertrag (v958): diese Karte kommt in keiner Opferauswahl vor.
  cannotBeSacrificed: true,
  belegtZonen: multizone.BELEGT_ALLE,   // auch später frei werdende Zonen; für das Räumen beim Abgang (`_multizone-shared.raeumeZonen`)

  canActivate(gs, playerIdx) {
    return zielZonen(gs, playerIdx).length > 0;
  },

  // Held ODER freie Support Zone (Spielgestalter 18.12.2026, Baustein `_zonen-ziele-shared.js`): ein Klick auf eine freie Zone legt den Felsen genau dorthin
  // (ohne Wahl: `landeplatz`); die übrigen freien Zonen des Helden werden danach trotzdem alle blockiert. Die CPU bekommt nur die Heldenziele.
  getValidTargets(gs, playerIdx) {
    const alle = zielZonen(gs, playerIdx);
    return gs._engineRef?.isCpuPlayer?.(playerIdx) ? alle.filter(t => t.type === 'hero') : alle;
  },

  targetingConfig: {
    title: CARD_NAME,
    description: "Place this card into a free Support Zone of one of your opponent's Heroes (choose the Hero for the middle zone, or a specific free Support Zone). "
      + 'It becomes a level 3 Creature with 150 HP that blocks every free Support Zone of that Hero.',
    confirmLabel: '🪨 Drop it!',
    confirmClass: 'btn-danger',
    cancellable: true,
    exclusiveTypes: true,
    maxPerType: { hero: 1, equip: 1 },
    maxTotal: 1,
    greenSelect: true,
  },

  async resolve(engine, pi, selectedIds, validTargets) {
    if (!selectedIds || selectedIds.length === 0) return;
    const ziel = (validTargets || []).find(t => t.id === selectedIds[0]);
    if (!ziel) return;

    const gs = engine.gs;
    const oi = ziel.owner;
    delete gs._boulderSelbstPlatziert;                    // Marke dieses Spielvorgangs frisch setzen
    if (!hatFreieZone(gs, oi, ziel.heroIdx)) return;      // Brett hat sich geaendert

    // ── Die Karte fliegt von der Hand DIREKT in ihre Support Zone (Spielgestalter 18.12.2026: kein sichtbarer Flug zum Gelöscht-Stapel) und wird dort zur Kreatur ──
    // Landeplatz: die gewählte freie Zone, sonst der übliche (`landeplatz`). Der Server sendet danach keinen zweiten Flug (`fruehFlug`).
    const treffer = freieZonen(gs, oi, ziel.heroIdx);
    const wunschPlatz = ziel.type === 'equip' && treffer.includes(ziel.slotIdx) ? ziel.slotIdx : null;
    const landung = wunschPlatz != null ? wunschPlatz : landeplatz(gs, oi, ziel.heroIdx);
    const besitzer = engine.aufloesendeInstanz(pi, CARD_NAME)?.originalOwner ?? pi;   // vor dem Abflug lesen: eine gestohlene Potion bleibt Karte ihres Besitzers
    const geflogen = require('./_potion-hand-flight').fruehAbflugZuZone(engine, pi, CARD_NAME, { owner: oi, heroIdx: ziel.heroIdx, slotIdx: landung, to: 'support' });
    if (geflogen) await engine._delay(700);

    // Platzierung in die Zone des GEGNERS — der Besitzer ist damit er.
    const platz = engine.safePlaceInSupport(CARD_NAME, oi, ziel.heroIdx, landung, { alsCreature: true, beschwoerer: pi });
    if (!platz?.inst) return;
    const inst = platz.inst;
    // Besitzer-Regel: die Potion geht beim Abgang (Löschen) in den Stapel ihres Besitzers, nicht in den des Gegners, auf dessen Brett sie liegt
    // (wie Cool Repair / Wise Village Elder: seitenfremd gelegte Karte trägt `originalOwner`).
    engine.markiereSeitenfremd(inst, engine.kontrolleurVonHeld(oi, ziel.heroIdx));   // gestohlener Held: der Fels gehört zu dem, der ihn kontrolliert, nicht zur Brettseite
    inst.originalOwner = besitzer;
    // M01-07: Biomancy (älteres `afterPotionUsed` als der Fels) darf die Potion nicht
    // ein zweites Mal auf das Brett legen — sie liegt schon, als Fels.
    gs._boulderSelbstPlatziert = inst.id;

    // Kartendaten-Override: ab jetzt ist die Potion auf dem Brett eine
    // Kreatur mit 150 HP und Stufe 3.
    const potionData = engine._getCardDB()[CARD_NAME];
    inst.counters = { ...(inst.counters || {}), ...boulderCounters(potionData) };

    // „place" ist eine Beschwörung: Off Duty & Co. nach dem Landen, vor allem Weiteren. Negiert liegt die Karte schon im Gelöscht-Stapel.
    if (await engine.eigenLandungNegiert(inst, pi, { fromHand: true, alsKreatur: true })) return { placed: true };

    // ── Steinschlag auf die ÜBRIGEN freien Zonen (Als Vorgabe 12.9.: gestaffelt, damit es nach Steinschlag klingt) — die Landezone hat der Fels schon selbst ──
    const uebrige = treffer.filter(z => z !== landung);
    for (let i = 0; i < uebrige.length; i++) {
      engine._broadcastEvent('play_zone_animation', {
        type: 'falling_boulder', owner: oi, heroIdx: ziel.heroIdx, zoneSlot: uebrige[i],
      });
      if (i < uebrige.length - 1) await engine._delay(220);
    }
    if (uebrige.length > 0) await engine._delay(620);

    engine.beschwoererSetzen(inst, null);   // „place" durch einen fremden Effekt: kein Hero beschwört sie (Entscheidung 150)
    // „occupies all free Support Zones of the corresponding Hero"
    const ctx = engine._createContext(inst, {});
    multizone.claimZones(ctx, 'boulder_zones_claimed');

    engine.log('boulder_placed', {
      player: gs.players[pi]?.username,
      opponent: gs.players[oi]?.username,
      hero: ziel.cardName,
    });
    await engine.runHooks('onCardEnterZone', {
      enteringCard: inst, toZone: 'support', toHeroIdx: ziel.heroIdx, _equipAnleger: pi,   // gelegt hat ihn der Spieler, nicht der Gastgeber (Cybug RHINOCEROS)
    });
    engine.sync();
    // Die Potion liegt jetzt auf dem Brett: NICHT verbrauchen. Vom Trankstapel gespielt (Potion Launcher, Tuscan Mystic: `potionBleibtLiegen`) zählt nur dieser
    // Rückgabewert — `afterPotionUsed` (unten) läuft dort nicht, sonst lag eine zweite Kopie im Gelöscht-Stapel. Aus der Hand: derselbe Ausgang über den `placed`-Zweig in server.js.
    return { placed: true };
  },

  hooks: {
    // Platzhalter halten (Puzzle-Nachtrag) und beim Abgang abraeumen.
    ...multizone.multiZoneHooks(CARD_NAME, { claimLog: 'boulder_zones_claimed' }),

    // ★ Nicht loeschen: die Karte liegt jetzt auf dem Brett.
    afterPotionUsed: async (ctx) => {
      if (ctx.potionName !== CARD_NAME) return;
      if (ctx.card?.zone !== 'support') return;
      ctx.setFlag('placed', true);
    },
  },
};
