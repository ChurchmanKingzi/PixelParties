// ═══════════════════════════════════════════
//  CARD EFFECT: "Anti Magic Enchantment"
//  Spell (Support Magic Lv0, Attachment)
//  Pollution archetype.
//
//  Play this card immediately when an Artifact is
//  equipped to a Hero by placing 1 Pollution Token
//  into your free Support Zone.
//
//  The triggering Artifact gains an ADDITIONAL
//  on-board ability while equipped:
//    "Once per turn, the controlling player may
//     negate the effects of a Spell that hits this
//     Artifact's equipped Hero."
//
//  Implementation overview
//  -----------------------
//  • AME is NOT a chain reaction. The chain window
//    asks "negate this card?" — AME doesn't negate,
//    it adds an enchantment. Firing it in the chain
//    window also happens BEFORE the Artifact lands,
//    which is the wrong timing per the card text
//    ("when an Artifact is equipped to a Hero"):
//    the Artifact must already be sitting in the
//    Support Zone for the enchantment to attach.
//
//  • Instead, AME listens on `onEquipGained` (W51a: der EINE
//    generische Hook „Equip/Attachment gained", gefeuert von
//    `engine.fireEquipGained` — auch beim UMHAENGEN durch Slippery
//    Fridge / Inheritance Ceremony) while still in hand. When the
//    Artifact actually lands in a Support Zone, the hook offers AME's holder
//    the opportunity to play it. On accept: pay a
//    Pollution Token, stamp `counters.antiMagicEnchanted`
//    onto the Artifact, add the `anti_magic_enchanted`
//    buff icon, and move AME to the discard pile.
//
//  • The per-turn "negate one Spell" behaviour is
//    implemented in the engine's actionDealDamage
//    path (it looks for an armed counter on the
//    target Hero's artifacts). Engine-level means
//    it doesn't depend on AME's card instance
//    staying alive/active. Charges refresh to 1 at
//    the start of each turn, also engine-level.
// ═══════════════════════════════════════════

const { placePollutionTokens, hasFreeZone, countFreeZones } = require('./_pollution-shared');

/** Flugdauer Hand → Ablage, bevor die Karte umgebucht wird. */
const AME_FLUG_MS = 480;

const CARD_NAME = 'Anti Magic Enchantment';

module.exports = {
  // ★ v1112: dieselbe Luecke wie bei den status-setzenden Anhaengseln
  // (Als Vorgabe 15.9.) — im Puzzle laeuft kein `onPlay`, der Buff
  // wuerde fehlen. `attachmentBuff` sagt dem Puzzle-Aufbau, was
  // dazugehoert.
  attachmentBuff: 'anti_magic_enchanted',

  // Zählt als "Spell that places Pollution Tokens" (Als Golden-Wings-
  // Ruling Juli 2026, gleiche Bauart): Der Token ist Einsatz-KOSTEN
  // ("by placing 1 Pollution Token into your free Support Zone"), gilt
  // aber trotzdem. Relevant für Mana Beacons Zusatz-Aktion; Mana Minings
  // Reduktion ist bei Level 0 gegenstandslos.
  placesPollutionTokens: true,

  // Dimmed in hand so the player can't drag it onto a hero — it's only ever
  // played via the post-land prompt.
  neverPlayable: true,

  // Must stay live while in hand (so the `onEquipGained` hook fires there).
  activeIn: ['hand'],
  reactFromCreation: true,   // 11.11.: Hook-Trigger aus der Hand gilt auch aus Crestinas Vorrat (Extra-Hand)

  hooks: {
    /**
     * Fires for every equip/attach event (`onEquipGained`). We only care when an Equipment
     * Artifact lands in a Support Zone — auf JEDER Seite, von jedem angelegt
     * (Welle 11, Al R6). Die Negier-Fähigkeit gehört dem Kontrolleur des
     * Artefakts („controlling player").
     *
     * Uses a hookCtx flag so if the player holds multiple copies of AME,
     * only one prompts per event. Self-dedupes via engine.sync after the
     * card leaves hand.
     */
    onEquipGained: async (ctx) => {
      const engine = ctx._engine;
      const gs = ctx.gameState;
      const inst = ctx.card;
      if (!inst || (inst.zone !== 'hand' && inst.zone !== 'creationZone')) return;   // Hand oder Crestinas Vorrat

      // Only the instance's own player; only if the AME name is still
      // physically in their hand array (after one plays, the others skip).
      const pi = inst.owner;
      const ps = gs.players[pi];
      if (!ps || !engine._rxQuelleFuer(ps, 'Anti Magic Enchantment')) return;

      const entering = ctx.equipCard;
      if (!entering || entering.zone !== 'support') return;

      const cardDB = engine._getCardDB();
      const cd = cardDB[entering.name];
      if (!cd) return;
      // ★ W52a (Al, 22.10.2026: „Nein, soll angeboten werden!"): ein Equipment-Artifact ODER ein als Equip angelegter HELD („While a Hero is equipped via this effect, it is
      // treated as an equippable Artifact" — Initiation Ritual; ebenso die angelegte Gestalt des Shapeshifters). Der Schutz-Effekt haengt dann an diesem angelegten Helden
      // („While that Artifact is equipped to a Hero …"): die Engine liest `counters.antiMagicEnchanted` an jeder Support-Karte des Wirts. NICHT dazu zaehlt Tempelunas
      // angehaengte Fee (angehaengt, kein Equip — `_keinEquip`).
      if (!engine.istEquipArtifact(entering)) return;

      // Welle 11 (Al, R6: „Jedes Equip zählt, egal wer es anlegt."): jedes angelegte Artefakt – auch auf der Gegenseite
      // und auch vom Gegner angelegt – darf verzaubert werden (vorher nur Artefakte der eigenen Brettseite). Die Negier-Fähigkeit
      // gehört dem Kontrolleur des Träger-Helden (Welle 12, siehe `ownerPi` unten).

      // Dedupe: if multiple AME instances are in this player's hand, only
      // the first that reaches this point prompts. Scoped per-player so the
      // other player's AMEs still get their turn on their own Artifacts.
      const dedupeKey = `_ameCheckedThisEvent_p${pi}`;
      if (ctx[dedupeKey]) return;
      ctx.setFlag(dedupeKey, true);

      // Need a Support Zone for the Pollution Token after the Artifact has
      // already taken one. countFreeZones already reflects the landed
      // artifact's slot being occupied, so >= 1 is sufficient.
      if (countFreeZones(gs, pi) < 1) return;

      // Hero-cast check: at least one hero able to cast AME (Support Magic
      // Lv0 — practically any alive non-shut-down hero qualifies).
      if (!engine.hookReaktionWirkerVorhanden(pi, CARD_NAME)) return;   // eigener ODER übernommener Hero; auch die Spell-Sperre (Eraser Beam) steckt darin

      // Ensure the client has the artifact's placement rendered BEFORE the
      // prompt appears (so the player can see what was just equipped).
      engine.sync();
      await engine._delay(200);

      // Auftritt links am Feld (Als Regel 21.8.).
      await engine.announceHookActivation('Anti Magic Enchantment', pi);

      // Prompt the holder
      const confirmed = await engine.promptGeneric(pi, {
        type: 'confirm',
        title: 'Anti Magic Enchantment',
        message: `${entering.name} was just equipped. Play Anti Magic Enchantment to enchant it?`,
        showCard: 'Anti Magic Enchantment',
        confirmLabel: '✨ Enchant!',
        confirmClass: 'btn-success',
        cancellable: true,
        gerrymanderEligible: false,   // OB er die Handkarte spielt, entscheidet nur ihr Besitzer (Entscheidung 171)
      });
      if (!confirmed || confirmed.cancelled) return;
      const wirker = await engine.hookReaktionWirkerWaehlen(pi, CARD_NAME);   // wer wirkt (bei 2+ Heroes gefragt, wie jede Hook-Reaktion)
      if (!wirker) return;

      // Commit — remove AME from the hand, pay the pollution token, apply
      // the counter + buff icon, and move AME's instance to discard.
      const q = engine._rxQuelleFuer(ps, 'Anti Magic Enchantment');   // Hand oder Crestinas Vorrat
      if (!q) return; // Raced with another consumer — bail.
      const handIdx = q.idx;

      // ★ SICHTBARER WEG HAND → ABLAGE (Als Befund 21.8.: „kein
      // visueller Weg von der Hand zum Discard"). Die Karte buchte sich
      // still um (`splice` + `push`) — auf dem Bildschirm verschwand sie
      // aus der Hand und tauchte in der Ablage auf, ohne Flug.
      // VOR dem `splice` senden, damit der Client den Handplatz noch
      // findet, von dem der Flug startet.
      //
      // Bewusst nur die ANIMATION, nicht `actionDiscardHandCard`: der
      // Helfer wuerde zusaetzlich `ON_DISCARD` ausloesen und fremde
      // Karten mitfeuern lassen — das waere eine Regelaenderung, keine
      // Kosmetik.
      const stapel = engine.rxStapel(q, 'Anti Magic Enchantment', wirker.casterSeite ?? pi, wirker.casterIdx);   // Atta: gelöscht statt Ablage
      engine._broadcastEvent('play_pile_transfer', {
        owner: pi, cardName: 'Anti Magic Enchantment',
        from: q.ausVorrat ? 'creation' : 'hand', to: stapel, fromHandIdx: handIdx,
      });
      await engine._delay(AME_FLUG_MS);

      engine.rxNimm(ps, q);
      const _ablagePs = engine._rxAblagePs(ps, 'Anti Magic Enchantment', q);   // W63c: Ablage des permanenten Besitzers (gestohlene Handkarte)
      // ★★ v1222: Abgleich SOFORT nach dem Hand-Abgang. Der Client verdeckt den
      // Startplatz der abfliegenden Karte nur, solange die Hand noch so
      // gross ist wie beim Abflug — bleibt der `sync` aus, taucht sie
      // nach dem Flug wieder auf (Als Befund 18.9. zu „Dive Down").
      engine.sync();

      const promptCtxShim = {
        promptZonePick: (zs, cfg) => engine.promptGeneric(pi, {
          type: 'zonePick', zones: zs,
          title: cfg?.title || 'Anti Magic Enchantment',
          description: cfg?.description || 'Select a zone.',
          cancellable: cfg?.cancellable !== false,
        }),
      };
      await placePollutionTokens(engine, pi, 1, 'Anti Magic Enchantment', {
        promptCtx: promptCtxShim,
      });

      // Welle 12 (Al, Rueckfrage 3: „Der Halter des Equips …"): die Faehigkeit gehoert dem Kontrolleur des TRAEGER-Helden (Brettseite des Artefakts,
      // `heroSideOf`); die Engine liest ihn beim Negieren neu (`_ameHalter`), `ownerPi` hier ist nur der Stand beim Verzaubern.
      entering.counters.antiMagicEnchanted = {
        ownerPi: engine.heroSideOf(entering.owner, gs.players[entering.owner]?.heroes?.[entering.heroIdx]),
        charges: 1,
      };
      if (!entering.counters.buffs) entering.counters.buffs = {};
      entering.counters.buffs.anti_magic_enchanted = { source: 'Anti Magic Enchantment' };   // engine-direkt-ok: Abzeichen am verzauberten Artefakt (kein Held/keine Kreatur)

      _ablagePs[stapel === 'deleted' ? 'deletedPile' : 'discardPile'].push('Anti Magic Enchantment');
      inst.zone = stapel;

      engine.log('anti_magic_enchantment_applied', {
        artifact: entering.name,
        artifactOwner: entering.owner,
        enchantmentOwner: pi,
        player: ps.username,
      });
      engine.sync();
      // Abschluss wie jede andere gespielte Spell-Reaktion: Acid Rain, Eraser Beam („the only Spell you play this turn"), Hat of Madness …
      await engine._rxAufgeloest(ps, CARD_NAME, wirker.casterIdx, { heroOwner: wirker.casterSeite });
    },
  },
};
