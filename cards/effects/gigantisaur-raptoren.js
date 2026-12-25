// ═══════════════════════════════════════════
//  CARD EFFECT: "Gigantisaur Raptoren"
//  Creature (Normal, Lv3, Summoning Magic) — Gigantisaurs
//  HP 100
//
//  ① UNIQUENESS — shared archetype rule.
//
//  ② CHAIN SUMMON — when you summon Raptoren,
//    you may immediately summon another
//    Gigantisaur Creature from your hand as an
//    additional Action.
//
//  ③ ACTIVE — Once per turn, draw cards equal
//    to the number of Gigantisaur Creatures you
//    currently control.
// ═══════════════════════════════════════════

const { kreaturZonenZahl } = require('./_hooks');
const {
  gigantisaursCanSummon, isGigantisaurCreature,
  countGigantisaursInSupport,
} = require('./_gigantisaurs-shared');

const { drawBlockedFor } = require('./_draw-block-shared');
const { canShareInto, geteiltZuerst } = require('./_alice-shared');
const { heroAgiert } = require('./_summon-eligibility');
const { getResolvingHandIndex } = require('./_hand-resolve');
const { mitEigenerAufloesung } = require('./_hand-resolve');
const CARD_NAME = 'Gigantisaur Raptoren';

/**
 * Plätze `{ owner, heroIdx, slotIdx, shared? }` (`owner` = Brettseite), auf die Raptorens Kontrolleur `pi` diese Gigantisaur Creature JETZT beschwören kann.
 * Spielgestalter 24.12.2026: genau die Heroes, die denselben AKTUELLEN Kontrolleur haben wie Raptoren — auch übernommene der Gegenspalte, keine abgegebenen.
 * `isCreatureSummonable` fragt die Regel der KREATUR („1 Gigantisaur per Hero"; King Trex darf auf einen besetzten Hero und opfert den Bewohner), nicht Raptoren.
 */
function eligibleHostSlots(engine, pi, cardData) {
  if (engine.getSummonBlockedFor(pi, cardData.name)) return [];
  if (engine.zusatzaktionGesperrt(pi)) return [];   // „as an additional Action": gesperrte Zusatzaktionen (Duigno, Mission ohne Ladung)
  const out = [];
  for (const { physOwner: owner, heroIdx, hero } of engine.heroesControlledBy(pi)) {
    if (!engine.kontrollRechte(owner, heroIdx).beschwoeren) continue;   // Charme: „It and its Support Zones are unaffected …"
    if (!heroAgiert(hero)) continue;   // Welle 11 (Al, R5): „summon" erfordert einen aktionsfähigen Beschwörer (nicht Frozen/Stunned/Webbed/Bound)
    if (!engine.heroMeetsLevelReq(owner, heroIdx, cardData, owner !== pi ? { levelSourcePi: pi } : undefined)) continue;
    if (!engine.isCreatureSummonable(cardData.name, owner, heroIdx)) continue;
    const zones = engine.gs.players[owner].supportZones?.[heroIdx] || [[], [], []];
    for (let slotIdx = 0; slotIdx < kreaturZonenZahl(zones); slotIdx++) {
      if ((zones[slotIdx] || []).length === 0) out.push({ owner, heroIdx, slotIdx });
      // ★ Al 18.12.2026 (Alice-Teilung bei Effekt-Beschwörungen): auch die Zone einer GLEICHNAMIGEN Creature (Alice, the Transfer Student) zählt — VOR den freien (W63a).
      else if (canShareInto(engine, pi, heroIdx, slotIdx, cardData.name, owner)) out.push({ owner, heroIdx, slotIdx, shared: true });
      // King Trex darf den Platz des Gigantisaurs einnehmen, den er opfert (Al 19.10.2026) — wie beim Spielen aus der Hand, auch bei vollem Brett.
      else if (engine.handPlatzArt(pi, cardData.name, heroIdx, slotIdx, owner) === 'tausch') out.push({ owner, heroIdx, slotIdx, tausch: true });
    }
  }
  return [...geteiltZuerst(out.filter(h => !h.tausch)), ...out.filter(h => h.tausch)];   // Wurf auf den Hero nimmt den ersten Platz: freie vor Tauschplätzen
}

module.exports = {
  activeIn: ['support'],
  canSummon: gigantisaursCanSummon,

  hooks: {
    /**
     * Chain-summon trigger. Filter to THIS Raptoren's own summon —
     * we only fan-out the "may summon another Gigantisaur" prompt
     * when Raptoren itself just landed, not for sibling Raptoren
     * onPlay fires.
     */
    onPlay: async (ctx) => {
      if (ctx.playedCard?.id !== ctx.card.id) return;
      if (ctx.cardZone !== 'support') return;
      const engine = ctx._engine;
      const pi = ctx.cardOwner;
      const ps = engine.gs.players[pi];
      if (!ps) return;

      // Build the list of hand-slot indices that hold a Gigantisaur
      // Creature with at least one viable host. The picker lights up
      // those slots in hand (rather than opening a separate gallery)
      // and grays out everything else. Recomputed inside the loop so
      // mid-flow state changes (a discard cost paid by the chained
      // creature's `beforeSummon`, an evaluated host losing a slot
      // mid-resolution, …) refresh eligibility every retry.
      const cardDB = engine._getCardDB();
      const buildEligibleHandIndices = () => {
        const out = [];
        // Die Kopie, die gerade gespielt wird, liegt noch auf der Hand (der Spielweg nimmt sie erst nach den On-Play-Hooks heraus): sie ist nicht wählbar — sonst stand dieselbe
        // Karte zweimal auf dem Brett (Playtest 22.12.2026).
        const laufend = getResolvingHandIndex(ps);
        for (let i = 0; i < (ps.hand || []).length; i++) {
          if (i === laufend) continue;
          const cn = ps.hand[i];
          if (!isGigantisaurCreature(cn, engine) || engine.handEinsatzGesperrt(pi, cn)) continue;
          const cd = cardDB[cn];
          if (!cd) continue;
          if (eligibleHostSlots(engine, pi, cd).length === 0) continue;
          out.push(i);
        }
        return out;
      };

      // ★ 12.11. (Vorgabe: Effekte, die Karten aus der Hand BENUTZEN, auch aus Crestinas Extra-Hand): dieselbe Wahl fuer die Vorratsplaetze (`creationEligibleIndices`).
      const buildEligibleVorratIndices = () => {
        const out = [];
        if (!engine.isCreationZoneUsable(pi)) return out;
        (ps.creationZone || []).forEach((cn, i) => {
          if (!isGigantisaurCreature(cn, engine) || engine.handEinsatzGesperrt(pi, cn)) return;
          const cd = cardDB[cn];
          if (!cd || eligibleHostSlots(engine, pi, cd).length === 0) return;
          out.push(i);
        });
        return out;
      };
      const anzahlWahl = () => buildEligibleHandIndices().length + buildEligibleVorratIndices().length;

      let initialEligible = buildEligibleHandIndices();
      if (initialEligible.length === 0 && buildEligibleVorratIndices().length === 0) return ctx._engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });   // W11/R4: wirkt nicht → Blob stumm

      // No upfront Yes/No confirm — the player goes straight into the
      // picker. Cancelling the picker is the opt-out.
      //
      // ── Pick / summon loop ──
      // Each iteration: pick a hand card (+ optional zone via drag-to-
      // zone) → resolve any remaining zone choice → fire the actual
      // summon. Cancelling at the zone-pick OR inside the chained
      // creature's own beforeSummon brings the player BACK to the
      // hand picker IF there are 2+ legal targets — so they can
      // change their mind. With only one legal target left, re-
      // prompting the same picker would be pointless, so we exit.
      while (true) {
        const eligibleIndices = buildEligibleHandIndices();
        const vorratIndices = buildEligibleVorratIndices();
        if (eligibleIndices.length === 0 && vorratIndices.length === 0) return; // nothing legal left

        // Per-card host map. The client uses this to highlight valid
        // drop zones while a Gigantisaur is being dragged from hand;
        // dropping on one of those zones bypasses the separate zone-
        // pick prompt below and round-trips `targetHeroIdx` /
        // `targetSlotIdx` directly in the prompt response. Clicking
        // (no drag) returns just `{cardName, handIndex}` — same
        // path the click-only picker uses. Ziehen geht nur auf die eigene
        // Brettseite; Zonen übernommener Heroes wählt der Klick (zonePick).
        const eligibleHostsByCardName = {};
        for (const cn of [...eligibleIndices.map(i => ps.hand[i]), ...vorratIndices.map(i => ps.creationZone[i])]) {
          if (eligibleHostsByCardName[cn]) continue;
          const cd = cardDB[cn];
          if (!cd) continue;
          eligibleHostsByCardName[cn] = eligibleHostSlots(engine, pi, cd).filter(h => h.owner === pi).map(h => ({
            heroIdx: h.heroIdx, slotIdx: h.slotIdx,
          }));
        }

        const pick = await engine.promptGeneric(pi, {
          type: 'pickHandCard',
          title: CARD_NAME,
          description: 'Summon another Gigantisaur from your hand as an additional Action.',
          instruction: 'Click a highlighted Gigantisaur — or drag it onto a Support Zone — to summon it.',
          eligibleIndices,
          creationEligibleIndices: vorratIndices,   // 12.11.: Klick auf eine Vorratskarte (Ziehen auf eine Zone gibt es dort nicht)
          eligibleHostsByCardName,
          dragSummonMode: true,
          cancellable: true,
        });
        if (!pick || pick.cancelled || pick.handIndex == null) return;
        const chosenHandIdx = pick.handIndex;
        const ausVorrat = !!pick.fromCreation;
        if (ausVorrat && !vorratIndices.includes(chosenHandIdx)) return;
        const chosenName = ausVorrat ? ps.creationZone[chosenHandIdx] : ps.hand[chosenHandIdx];
        const chosenInst = ausVorrat ? null : engine._findHandInstanceAt(pi, chosenHandIdx);   // genau die angeklickte Kopie
        const handPlatz = () => { const i = chosenInst ? engine.handPlatzVon(pi, chosenInst.name, chosenInst) : -1; return i >= 0 ? i : ps.hand.indexOf(chosenName); };
        const chosenCd = cardDB[chosenName];
        if (!chosenCd) return;

        // Host-zone resolution. Drag-to-zone shortcut: when the
        // client carried `targetHeroIdx` + `targetSlotIdx` in the
        // response, re-validate (state may have shifted between
        // prompt fire and resolve) and use directly. Otherwise the
        // click-only path falls through to the existing zone-pick.
        const hosts = eligibleHostSlots(engine, pi, chosenCd);
        if (hosts.length === 0) {
          if (anzahlWahl() >= 2) continue;
          return;
        }
        let slot = null;
        if (pick.targetHeroIdx != null && pick.targetSlotIdx != null) {
          slot = hosts.find(h => h.owner === pi && h.heroIdx === pick.targetHeroIdx && h.slotIdx === pick.targetSlotIdx);
          if (!slot) {
            // Drop landed on a stale zone — fall back to the zone-pick.
          }
        }
        if (!slot) {
          if (hosts.length === 1) {
            slot = hosts[0];
          } else {
            const zones = hosts.map(h => ({
              owner: h.owner, heroIdx: h.heroIdx, slotIdx: h.slotIdx,
              label: `${engine.gs.players[h.owner].heroes[h.heroIdx]?.name || 'Hero ' + (h.heroIdx + 1)} — Support ${h.slotIdx + 1}`,
            }));
            const zp = await engine.promptGeneric(pi, {
              type: 'zonePick',
              zones,
              title: CARD_NAME,
              description: `Place ${chosenName} into which Support Zone?`,
              cancellable: true,
            });
            if (!zp || zp.cancelled) {
              if (anzahlWahl() >= 2) continue;
              return;
            }
            slot = hosts.find(h => h.owner === (zp.owner ?? pi) && h.heroIdx === zp.heroIdx && h.slotIdx === zp.slotIdx) || hosts[0];
          }
        }

        // Mark the in-flight copy via `_resolvingCard` (engine's
        // standard pattern) so the chained creature's beforeSummon
        // can skip the in-flight slot when iterating the hand —
        // Chimera's distinct-name discard prompt is the immediate
        // case. We DO NOT pre-splice; that mutation drove the
        // diff-detector animation bug where a rollback fired a
        // "fly in from opp's side" effect on whichever card the
        // hand-length diff happened to point at.
        let placed = null;
        const beschwoeren = async () => {
          const absichtZurueck = slot.tausch ? engine.handPlatzAbsicht(pi, 'tausch', { heroIdx: slot.heroIdx, slotIdx: slot.slotIdx, heroOwner: slot.owner }) : null;
          try {
          if (ausVorrat) {
            // 12.11.: aus Crestinas Vorrat — `summonFromCreation` uebernimmt Kosten-Abfrage, Flug und Abgang (scheitert sie, liegt die Karte wieder im Vorrat).
            placed = await engine.summonFromCreation(pi, chosenName, slot.heroIdx, slot.slotIdx, {
              source: CARD_NAME, alsZusatzaktion: true, ...(slot.owner !== pi ? { heldSeite: slot.owner } : {}),
              hookExtras: { _summonedBy: CARD_NAME, _summonedAsAdditional: true },
            });
          } else {
            placed = await engine.summonCreatureWithHooks(
              chosenName, slot.owner, slot.heroIdx, slot.slotIdx,
              {
                source: CARD_NAME, fromHand: true, alsZusatzaktion: true, ...(slot.owner !== pi ? { controller: pi } : {}),
                hookExtras: {
                  _summonedBy: CARD_NAME,
                  _summonedAsAdditional: true,
                },
              },
            );
          }
          } finally { absichtZurueck?.(); }
        };
        if (ausVorrat) await beschwoeren(); else await mitEigenerAufloesung(ps, chosenName, chosenHandIdx, false, beschwoeren);   // eine äußere, noch auflösende Karte bleibt daneben geschützt

        // Negiert (Off Duty): die Creature liegt schon an ihrem Ziel — die Handkarte (und der Effekt) sind trotzdem verbraucht.
        if (!placed && engine.raeumtNegiert(chosenName)) {
          if (!ausVorrat) {
            const wegIdx = handPlatz();
            if (wegIdx >= 0) engine.takeFromPileSync(ps, 'hand', wegIdx);
            const wegInst = engine.entnommeneHandinstanz(pi, chosenName);
            if (wegInst) engine._untrackCard(wegInst.id);
          }
          engine.sync();
          return;
        }
        if (!placed) {
          // Summon refused (beforeSummon cancelled, full zone, …).
          // No state to roll back — we never spliced. Re-prompt the
          // target picker if the player still has 2+ legal picks.
          if (anzahlWahl() >= 2) continue;
          return;
        }

        // Success — now splice the chosen copy out of hand. Re-locate
        // by name (the slot index may have shifted during the chained
        // creature's beforeSummon discards) and untrack the hand inst.
        // Capture the post-splice hand index AS-WAS so the hand→board
        // flight animation below targets the correct source slot.
        const selbstGelegt = !!placed.selbstGelegt;   // King Trex im Platz des Geopferten: Handkopie, Flug und Landebild kamen mit dem Legen
        const realIdx = ausVorrat || selbstGelegt ? -1 : handPlatz();
        if (realIdx >= 0) engine.takeFromPileSync(ps, 'hand', realIdx);
        const handInst = ausVorrat || selbstGelegt ? null : engine.entnommeneHandinstanz(pi, chosenName);
        if (handInst) engine._untrackCard(handInst.id);

        // Visual: card flies from the hand slot to the destination
        // support zone, and the slot glows on landing — mirrors the
        // normal-summon UX (`broadcastHandToBoard` + `summon_effect`
        // in server.js doPlayCreature). `_forceOwnerAnim: true` opts
        // both sides into the flight (default suppresses it for the
        // owner since a drag-and-drop summon already animates client-
        // side; chain summons that resolve via click DON'T have a
        // pre-existing drag animation, so the owner needs the flight
        // too).
        if (realIdx >= 0) {
          engine._broadcastEvent('hand_to_board_fly', {
            ownerIdx: pi, cardName: chosenName, handIndex: realIdx,
            zoneType: 'support', heroIdx: slot.heroIdx, slotIdx: slot.slotIdx, ...(slot.owner !== pi ? { destOwner: slot.owner } : {}),
            _forceOwnerAnim: true,
          });
        }
        if (!selbstGelegt) engine._broadcastEvent('summon_effect', {
          owner: slot.owner, heroIdx: slot.heroIdx, zoneSlot: slot.slotIdx,
          cardName: chosenName,
        });

        await engine.runHooks('onActionUsed', {
          actionType: 'creature', source: CARD_NAME, playerIdx: pi,
          cardName: chosenName, heroIdx: slot.heroIdx, heroOwner: slot.owner,
          _skipReactionCheck: true,
        });
        await engine.runHooks('onAdditionalActionUsed', {
          actionType: 'creature', source: CARD_NAME, playerIdx: pi,
          cardName: chosenName, heroIdx: slot.heroIdx, heroOwner: slot.owner,
          _skipReactionCheck: true,
        });

        engine.log('raptoren_chain_summon', {
          player: ps.username, summoned: chosenName,
          heroIdx: slot.heroIdx, zoneSlot: slot.slotIdx,
        });
        engine.sync();
        return;
      }
    },
  },

  creatureEffect: true,

  canActivateCreatureEffect(ctx) {
    const engine = ctx._engine;
    const ps = engine.gs.players[ctx.cardOwner];
    if (!ps) return false;
    // D1 (A07-21, Regel von Al): der Zug ist der EINZIGE Nutzen - Hand-/Zieh-Sperre (handLocked/drawLocked) und Tuscan Artist
    // (Z6, A07-19: Zug von genau 2/3) sperren die Aktivierung; kein Once-Stempel fuer nichts.
    const anzahl = countGigantisaursInSupport(ctx.cardOwner, engine);
    if (drawBlockedFor(engine, ctx.cardOwner, anzahl)) return false;
    // Effect is meaningless when there are no Gigantisaurs to count.
    return anzahl > 0;
  },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const ps = engine.gs.players[pi];
    if (!ps) return false;
    const count = countGigantisaursInSupport(pi, engine);
    if (count <= 0) return false;
    await engine.actionDrawCards(pi, count);
    engine.log('raptoren_draw', { player: ps.username, drew: count });
    engine.sync();
    return true;
  },
};
