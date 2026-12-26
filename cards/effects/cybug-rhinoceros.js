// ═══════════════════════════════════════════
//  CARD EFFECT: "Cybug RHINOCEROS"
//  Creature (Summoning Magic Lv1, Surprise) — 10 HP
//
//  "Activate this Surprise when your opponent places a card into an
//   Area or Support Zone by deleting 1 "Excavator Bucket" from your
//   hand or deck. Send that card to the discard pile and place this
//   Creature into one of the user's free Support Zones. If the sent
//   card was a Creature, this counts as defeating it. When this
//   Creature is defeated, add an "Excavator Bucket" from your discard
//   pile to your hand."
//
//  Mechanics
//  ─────────
//   • Al, Welle 9 (Q23): zählt, WER die Karte anlegt — auch eine
//     Cross-Side-Ausrüstung des Gegners (Control Device, Powder Keg) in
//     die eigene Support Zone des Besitzers löst aus.
//   • Auslöser: `surprisePlacementTrigger`, das NEUE Fenster
//     `_checkSurpriseOnPlacement`. Es ist das breiteste der
//     Platzierungs-Fenster und musste eigens gebaut werden:
//     `_checkSurpriseOnEquip` sieht nur Nicht-Kreaturen in Support
//     Zonen, `_checkSurpriseOnSummon` nur Kreaturen dort, und Areas
//     hatten überhaupt kein Fenster. Mit den alten Bausteinen hätte
//     diese Karte drei Flags gebraucht — und Areas trotzdem nie
//     gesehen.
//   • BEWEGUNGEN zählen nicht als Platzieren. `actionTransferCreature`
//     und `actionTransferAttachment` feuern ihren Enter-Hook mit
//     `_skipReactionCheck` und laufen damit an diesem Fenster vorbei.
//     Ein umgehängtes Equip (etwa durch Cybug LOCUST) löst RHINOCEROS
//     also nicht aus.
//   • Abräumen über `engine.actionDestroyCard` — der kanonische Weg.
//     Er erledigt Als Klausel „if the sent card was a Creature, this
//     counts as defeating it" von selbst: die Methode erkennt
//     Kreaturen und feuert dann `ON_CREATURE_DEATH`, bei
//     Nicht-Kreaturen und Areas nicht. Nichts davon muss hier
//     nachgebaut werden.
//   • Derselbe Weg bringt die üblichen Schutzrechte mit: Defending the
//     Gate, Cardinal-Beast-Immunität, Cosmic Malfunction, Monia. Eine
//     geschützte Karte bleibt also stehen — und weil die Kosten schon
//     bezahlt sind, ist das ein echter Fehlschlag. Bewusst so: die
//     Schutzeffekte sind Regeln des Spiels, kein Sonderfall dieser
//     Karte.
//   • Placement: Standard-Creature-Surprise — `_activateSurprise`
//     setzt die Kreatur nach `onSurpriseActivate` in die erste freie
//     Support Zone des Trägers. Nur EINE freie Zone nötig, denn die
//     abgeräumte Karte geht in die Ablage und nicht zu uns.
//   • On-Death: 1 Excavator Bucket aus dem Ablagestapel zurück auf die
//     Hand, über `instId` auf GENAU DIESE Kopie gefiltert.
// ═══════════════════════════════════════════

const { cybugKosten, recoverCybugFuel, hasCybugFuel } = require('./_cybug-shared');

const { collectNonHeroBoardTargets } = require('./_targeting-shared');

const CARD_NAME = 'Cybug RHINOCEROS';
const FUEL_CARD = 'Excavator Bucket';
const KAEFER = '';   // Nashornkäfer (U+E901): eigenes Zeichen der Pixelschrift, gezeichnet in scripts/pixel-emoji/handarbeit.json; Unicode kennt keinen
// Standzeit des Erdrisses, bevor die Karte weggeraeumt wird.
const ERDRISS_MS = 620;

/** Alle offenen Karten in Support und Area Zones beider Seiten (Wahl ohne echten Auslöser, Entscheidung 136); ohne die Surprise selbst (Bakhm). */
function freieZiele(engine, ich = null) {
  return collectNonHeroBoardTargets(engine.gs, engine).filter(({ _cardInstance: i }) => i && i !== ich && !i.faceDown
    && (i.zone === 'support' || (i.zone === 'area' && !engine.areaUnentfernbar(i))));
}

/** Greift der Effekt in dieser Lage noch? Vor dem Bezahlen und noch einmal beim Auflösen gefragt. */
function wirkbar(ctx, sourceInfo) {
  if (sourceInfo?.telekinesis) return freieZiele(ctx._engine, ctx.card).length > 0;
  const inst = sourceInfo?.cardInstance;
  if (!inst || (inst.zone !== 'support' && inst.zone !== 'area')) return false;
  // Nur Gegnerkarten: entscheidend ist, wer die Karte anlegt (Al, Welle 9, Q23) —
  // eine Cross-Side-Ausruestung des Gegners (Control Device) liegt in MEINER Zone.
  return (sourceInfo.placerIdx ?? inst.controller ?? inst.owner) !== ctx.cardOwner;
}

module.exports = {
  // Aktivierungskosten: vor dem Reaktionsfenster bezahlt, bei Negation nicht erstattet (Spielgestalter 22.12.2026).
  paySurpriseCost: cybugKosten(FUEL_CARD, wirkbar),

  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'earth_rift' }, impactMs: 260,
  },

  isSurprise: true,
  activeIn: ['surprise', 'support'],

  // Entscheidung 136 (Spielgestalter 25.12.2026): auch ohne Auslöser aktivierbar (Telekinesis, Sabrina, Baby/Cute Spider), das Ziel ist dann eine beliebige Karte in einer Support oder
  // Area Zone; die Löschkosten sind immer zu bezahlen.
  canTelekinesisActivate: (engine, pi) => hasCybugFuel(engine, pi, FUEL_CARD) && freieZiele(engine).length > 0,

  /**
   * Trigger: der GEGNER hat eine Karte in eine Area- oder Support-Zone
   * gelegt, sie liegt noch da, und der Treibstoff ist bezahlbar.
   */
  surprisePlacementTrigger(gs, ownerIdx, heroIdx, info, engine) {
    if (!info) return false;
    if (info.placerIdx == null || info.placerIdx === ownerIdx) return false;
    const inst = info.cardInstance;
    if (!inst) return false;
    // Die Karte muss noch dort liegen, wo sie gerade gelandet ist —
    // ein früheres Fenster (Afflicted Pests, ein Summon-Surprise) kann
    // sie schon abgeräumt haben.
    if (inst.zone !== 'support' && inst.zone !== 'area') return false;
    if (engine.areaUnentfernbar(inst)) return false;   // Gigalopolis bleibt liegen
    return hasCybugFuel(engine, ownerIdx, FUEL_CARD);
  },

  /**
   * Kosten sind bezahlt (`paySurpriseCost`): die platzierte Karte in die Ablage.
   */
  async onSurpriseActivate(ctx, sourceInfo) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const ps = gs.players[pi];
    if (!ps) return null;

    if (!wirkbar(ctx, sourceInfo)) return null;
    let inst = sourceInfo.cardInstance;
    if (sourceInfo.telekinesis) {
      const ziele = freieZiele(engine, ctx.card);
      const ids = await engine.promptEffectTarget(pi, ziele, {
        title: CARD_NAME, source: CARD_NAME, description: 'Choose any card in a Support or Area Zone and send it to the discard pile.',
        confirmLabel: `${KAEFER} Bulldoze!`, confirmClass: 'btn-danger', dealsDamage: false, allowNonCreatureEquips: true, exclusiveTypes: true,
        minRequired: 1, maxTotal: 1, alwaysConfirmable: false, cancellable: false,   // pflichtwahl: die Surprise ist schon aufgedeckt und bezahlt
      });
      const ziel = ziele.find(z => z.id === (Array.isArray(ids) ? ids[0] : ids));
      if (!ziel) return null;
      inst = ziel._cardInstance;
    }

    const warKreatur = sourceInfo.telekinesis ? engine.zaehltAlsCreature(inst) : !!sourceInfo.isCreature;
    const zone = inst.zone;

    // Als Vorgabe 19.8.: Erdriss auf der Karte, BEVOR sie entfernt wird.
    engine._broadcastEvent('play_zone_animation', {
      type: 'earth_rift', owner: engine.physicalSide(inst),
      heroIdx: zone === 'area' ? -1 : inst.heroIdx,
      zoneSlot: zone === 'area' ? -1 : inst.zoneSlot,
      zoneType: zone === 'area' ? 'area' : undefined,
    });
    await engine._delay(ERDRISS_MS);

    // Kanonischer Weg. `actionDestroyCard` erkennt Kreaturen selbst und
    // feuert dann den Todes-Hook — genau Als Klausel.
    await engine.actionDestroyCard(
      { name: CARD_NAME, owner: pi, heroIdx: ctx.cardHeroIdx, heroOwner: ctx.cardHeroOwner },
      inst,
      { sourceOwner: pi, sourceName: CARD_NAME },
    );

    const geschafft = inst.zone !== zone;
    engine.log('cybug_rhinoceros_bulldoze', {
      player: ps.username,
      card: inst.name,
      from: zone,
      wasCreature: warKreatur,
      removed: geschafft,
    });
    engine.sync();
    return { placementDestroyed: geschafft };
  },

  hooks: {
    onCreatureDeath: async (ctx) => {
      const death = ctx.creature;
      if (!death || !ctx.card) return;
      if (death.instId !== ctx.card.id) return;
      // Kontrolle statt Seite (Styx 28.9.): „your discard pile" = Kontrolleur beim Tod.
      await recoverCybugFuel(ctx._engine, death.controller ?? death.owner, FUEL_CARD, CARD_NAME);
    },
  },
};
