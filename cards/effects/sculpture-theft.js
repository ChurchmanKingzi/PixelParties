// ═══════════════════════════════════════════
//  CARD EFFECT: "Sculpture Theft"
//  Spell (Reaction) — Magic Arts Lv1
//
//  Activate immediately when one or more
//  Creatures are Frozen on the board. Choose
//  one Frozen Creature and return it to its
//  original owner's hand.
//
//  Wiring — uses the standard chain-reaction
//  system. The trigger predicate is broad
//  ("≥1 Frozen Creature on the board"); the
//  Reaction subtype + `canActivate: () => false`
//  prevents proactive Main-Phase casts. The
//  player accepts the prompt during any open
//  reaction window where a Frozen Creature
//  exists.
//
//  Return-to-hand uses the same pattern Noble
//  Mummy Guards uses for ability bouncing:
//  splice the support slot, fire
//  `onCardLeaveZone`, then push the card name
//  onto the originalOwner's hand and untrack
//  the instance.
// ═══════════════════════════════════════════

const CARD_NAME = 'Sculpture Theft';

module.exports = {
  // BORIS-EINSCHRAENKUNG (Klausel 1, Als Praezisierung 5.8.): nimmt eine beliebige gefrorene Creature auf die eigene Hand.
  // Trifft jede gefrorene Creature, beide Seiten — deshalb NICHT sperren, sondern bei
  // wirksamem Boris beim Gegner nur dessen Seite ausblenden. Solange
  // es eigene legale Ziele gibt, bleibt der Effekt nutzbar.
  stealsFromEitherSide: true,

  isReaction: true,
  canActivate: () => false,

  reactionCondition: (gs, pi, engine, chainCtx) => {
    // Strictly chainable to "a Creature was just Frozen" — not to any
    // ambient world state. The trigger window opens via the engine's
    // generic reaction check fired off `ON_STATUS_APPLIED`; we gate
    // on the specific hook name + payload so unrelated reaction
    // windows (card plays, damage, hero KO, …) don't let Sculpture
    // Theft sneak in.
    if (chainCtx?.hookName !== 'onStatusApplied') return false;
    // Spielgestalter-Entscheidung 17.11.2026 (ANG-13): der ganze Nutzen ist ein Hand-Zugang — unter der Hand-Sperre ("cannot draw or add cards to your hand", `handLocked`) nicht anbieten
    // (die reine Zieh-Sperre `drawLocked` sperrt es nicht).
    if (engine?.handZugangGesperrt?.(pi)) return false;
    const hc = chainCtx.hookCtx || {};
    const statusName = hc.statusName || hc.status;
    if (statusName !== 'frozen') return false;
    // Ein Massen-Freeze (`engine.batchStatusWindow`) bringt alle Ziele in `hc.targets`; sonst ist es das eine `hc.target`.
    const kandidaten = (Array.isArray(hc.targets) && hc.targets.length)
      ? hc.targets.filter(en => en.onCreature).map(en => en.target)
      : (hc._onCreature && hc.target ? [hc.target] : []);
    // Verify a freshly-Frozen Creature is still around to bounce —
    // a subsequent same-tick effect might have already removed it.
    if (!kandidaten.some(inst => inst && inst.zone === 'support' && inst.counters?.frozen)) return false;

    // At least one Hero on pi's side must be able to cast Sculpture
    // Theft (Magic Arts Lv1). Mirrors Cure's gate.
    const ps = gs.players[pi];
    if (!ps) return false;
    const cardData = engine._getCardDB()[CARD_NAME];
    for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
      if (engine._canHeroActivateSurprise(pi, hi, CARD_NAME)) return true;
      if (engine.heroMeetsLevelReq(pi, hi, cardData)
          && (ps.heroes[hi]?.hp > 0)
          && !ps.heroes[hi].statuses?.frozen
          && !ps.heroes[hi].statuses?.stunned) return true;   // W13 (Al, A2): `negated` sperrt die Reaktion nicht mehr
    }
    return !!engine.fremderHeldKannStufe(pi, CARD_NAME);   // W20c: auch ein uebernommener Held wirkt
  },

  resolve: async (engine, pi, _selectedIds, _validTargets, _chain, _myIdx) => {
    if (engine.handZugangGesperrt?.(pi)) return false;   // zweite Absicherung (Sperre erst nach dem Angebot gesetzt): die Kreatur bleibt auf dem Brett
    const candidates = [];
    // BORIS-EINSCHRAENKUNG (Als Praezisierung 5.8.): hat der Gegner
    // einen wirksamen Boris, faellt SEINE Seite als Quelle weg — die
    // eigene bleibt waehlbar.
    const nurEigene = engine.borisHidesOpponentSide?.(pi) === true;
    // W16c (A06-01): "Choose one of THOSE Creatures" - nur die durch das ausloesende Ereignis eingefrorenen Kreaturen (Fenster-Kontext
    // `reactionWindowEvent`: `hookCtx.targets` bei Massen-Freeze, sonst `hookCtx.target`); fruehere Gefrorene zaehlen nicht.
    // Ohne Fensterkontext (z. B. Aufruf von aussen) bleibt es bei allen gefrorenen Kreaturen.
    let ausloeser = null;
    try {
      const hc = engine.reactionWindowEvent?.()?.hookCtx;
      if (hc) {
        const liste = (Array.isArray(hc.targets) && hc.targets.length)
          ? hc.targets.filter(en => en.onCreature).map(en => en.target)
          : (hc._onCreature && hc.target ? [hc.target] : []);
        if (liste.length) ausloeser = new Set(liste.filter(Boolean).map(i => i.id));
      }
    } catch { ausloeser = null; }
    let borisVerbirgt = false;
    for (const inst of engine.cardInstances) {
      if (inst.zone !== 'support') continue;
      if (inst.faceDown) continue;
      if (!inst.counters?.frozen) continue;
      if (!engine.isChoosableAsCreature(inst, engine.getEffectiveCardData(inst))) continue;   // „a Frozen Creature": keine eingefrorene Ausrüstung
      if (ausloeser && !ausloeser.has(inst.id)) continue;
      if (nurEigene && inst.owner !== pi) { borisVerbirgt = true; continue; }
      candidates.push({
        id: `equip-${inst.owner}-${inst.heroIdx}-${inst.zoneSlot}`,
        type: 'equip',
        owner: inst.owner,
        heroIdx: inst.heroIdx,
        slotIdx: inst.zoneSlot,
        cardName: inst.name,
        cardInstance: inst,
      });
    }
    if (candidates.length === 0) {
      // Boris zeigt sich (2.12.2026), wenn ER die Reaktion ganz verpuffen lässt (nur seine Creatures wären wählbar gewesen).
      if (borisVerbirgt) await engine.borisGreiftEin(pi, { art: 'hand', quelle: CARD_NAME });
      return false;
    }

    // Auto-target when there's only one candidate — skip the picker.
    let target;
    if (candidates.length === 1) {
      target = candidates[0];
    } else {
      const picked = await engine.promptEffectTarget(pi, candidates, {
        title: CARD_NAME,
        description: 'Add a Frozen Creature to your hand.',
        confirmLabel: '🎁 Steal!',
        confirmClass: 'btn-info',
        cancellable: false,   // pflichtwahl: Kettenglied — die Karte ist schon gespielt
        maxTotal: 1,
      });
      if (!picked || picked.length === 0) return false;
      target = candidates.find(t => t.id === picked[0]);
      if (!target) return false;
    }

    const inst = target.cardInstance;
    if (!inst || inst.zone !== 'support') return false;
    if (!(await engine.darfVomBrett(inst, { name: CARD_NAME, owner: pi }, 'steal'))) { engine.sync(); return true; }   // Defending the Gate, Cosmic Malfunction, Cool Rescuer Monia …: die Reaktion ist gespielt

    // Hand-Fenster „eine Kreatur verlässt das Brett“ (Homecoming): eine angenommene Umleitung ist hier schon eingelöst, die Creature liegt bei ihrem Besitzer.
    if (await engine.sonderwegHeimgeholt(inst, { toZone: 'hand', toOwner: pi, source: CARD_NAME, sourceOwner: pi })) { engine.sync(); return true; }

    // Capture the source slot's coordinates BEFORE we mutate the
    // board, and broadcast the pile-transfer flight so the client
    // animates the Creature from its actual board position to its
    // landing slot in the caster's hand. The broadcast must fire
    // BEFORE the splice — the client takes its source bounding rect
    // from the still-rendered support slot. Pairs with the
    // pre-registered hand-arrival counter inside the pile-transfer
    // handler, so the hand-grow auto-animator doesn't fire a
    // duplicate flight from opp's hand container.
    // PHYSICAL side is where the supportZones array actually contains
    // this Creature. Stays equal to `inst.owner` for normal creatures
    // and for temporary steals (Deepsea Succubus); flips to controller
    // for permanent cross-side placements (Chilly Wizard given to opp).
    // Without this, the splice silently failed and left a stale
    // creature name on opp's slot while still pushing a fresh copy
    // into the caster's hand.
    const physicalSide = engine.physicalSide(inst);   // die Brettseite kennt nur die Engine (seitenfremd beschworene/übernommene Creatures)
    const casterPs = engine.gs.players[pi];
    const incomingHandIdx = casterPs ? casterPs.hand.length : 0;
    engine._broadcastEvent('play_pile_transfer', {
      fromOwner: physicalSide, toOwner: pi,
      cardName: inst.name,
      from: 'support', to: 'hand',
      fromHeroIdx: inst.heroIdx, fromSlotIdx: inst.zoneSlot,
      toHandIdx: incomingHandIdx,
    });

    const sourcePs = engine.gs.players[physicalSide];
    const supSlot = sourcePs?.supportZones?.[inst.heroIdx];
    if (supSlot && Array.isArray(supSlot[inst.zoneSlot])) {
      const arr = supSlot[inst.zoneSlot];
      const idx = arr.indexOf(inst.name);
      if (idx >= 0) arr.splice(idx, 1);
    }

    // Fire onCardLeaveZone so listeners (Tempeste / Big Gwen / etc.) see
    // the Creature leave normally. `fromOwner` reports the physical side
    // — listeners that gate on "from MY side" should see opp's side for
    // a cross-side-given Chilly Wizard being stolen back.
    await engine.runHooks('onCardLeaveZone', {
      card: inst, leavingCard: inst,   // an alle Zuhörer: „leaves the board" (Non-Fungible Monkee, Elven Rider)
      fromZone: 'support', fromHeroIdx: inst.heroIdx,
      fromZoneSlot: inst.zoneSlot,
      fromOwner: physicalSide,
      toZone: 'hand',
      source: { name: CARD_NAME, owner: pi }, sourceOwner: pi,   // Verursacher (`entferntVon`: Shroomasaur, Bluff)
      _skipReactionCheck: true,
    });

    // Hand-add to the SCULPTURE THEFT CASTER's pile, regardless of who
    // originally owned the Creature — per updated card text the Theft
    // always adds the Creature to the user's hand.
    // W5a (Al 14.10.2026): ein Token ist ein legales Ziel, verschwindet aber vollstaendig (kommt nie auf die Hand); eine
    // echte Karte darunter (Biomancy-/Boulder-Token) wird gelöscht. W3: sonst bleibt die Karte Eigentum ihres permanenten Besitzers.
    let aufHand = false;
    if (casterPs && !engine.tokenAbgang(inst)) {
      const _besitzer = engine.kartenBesitzerVon(inst);
      // Ankhota: „Delete all Creatures that are moved from the board to anywhere else" — dieser Sonderweg umgeht den zentralen Move: gelöscht statt auf die Hand (Stapel des Besitzers).
      if (!engine.ankhotaLoeschtSonderweg(inst, _besitzer, { source: CARD_NAME })) {
        await engine.handZugangFenster(casterPs, inst.name, { source: CARD_NAME, ohneInstanz: true, fromOwnerIdx: _besitzer, nachZugang: () => { aufHand = true; } });
        if (aufHand && _besitzer !== pi) engine._tagHandCardOrigin(pi, inst.name, _besitzer);
      }
    }
    const platz = { inst, seite: physicalSide, heroIdx: inst.heroIdx, slot: inst.zoneSlot, zone: 'support' };
    engine._untrackCard(inst.id);
    engine._surfaceNestedUnder(inst);   // Monster Nest darunter taucht sofort wieder auf (wie beim zentralen Abgang)
    if (aufHand) await engine.sonderwegAufHandMelden(pi, platz, { by: CARD_NAME });   // eigene Creature zurück auf die Hand: Blood Moon under the Sea, Siphem, Wendy …
    engine.log('sculpture_theft', {
      player: engine.gs.players[pi]?.username,
      card: inst.name, stolenFrom: inst.owner,
    });
    engine.sync();
    return true;
  },
};
