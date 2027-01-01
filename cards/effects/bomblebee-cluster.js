const { isSeat } = require('./_opp');   // N-Spieler: gültiger Sitzindex
// ═══════════════════════════════════════════
//  CARD EFFECT: "Bomblebee Cluster"
//  Spell (Summoning Magic Lv2, Reaction)
//
//  Play this card immediately when you summon a
//  "Bomblebee" Creature. Summon up to 2
//  "Bomblebee" Creatures with different names
//  from your hand with the same Hero as
//  additional Actions. You cannot summon
//  Creatures for the rest of the turn afterwards.
//
//  Implementation
//  ──────────────
//  Triggers on ANY summon path (hand play, revive,
//  illusion, effect-summon) via the engine's
//  `_checkPostSummonHandReactions` helper, which
//  fires from `runHooks('onCardEnterZone')` for
//  every Creature entering a support zone — see
//  the corresponding ENG_NOTES comment in
//  _engine.js. The standard chain reaction window
//  doesn't fire on revives / effect-summons since
//  those don't go through `executeCardWithChain`,
//  so this dedicated post-summon window is the
//  only path that catches all summon types.
//
//  "Different names" — Al, Welle 10 (Q28): bezieht sich NUR auf
//  die bis zu 2 gewaehlten Re-Summons untereinander. Ein Name
//  gleich dem der ausloesenden Bomblebee ist erlaubt (der Text
//  verlangt keine Abweichung zur ausloesenden Karte). Der Picker
//  laesst nur Namen weg, die der erste Re-Summon schon belegt.
//
//  "Same Hero" — the two re-summons land on the
//  trigger Bomblebee's host hero. If that hero has
//  no free zones left after the trigger, the
//  re-summons fizzle one at a time as zones fill.
// ═══════════════════════════════════════════

const { hasCardType, kreaturZonenZahl } = require('./_hooks');
const { BOMBLEBEE_NAMES } = require('./_bomblebee-shared');

const CARD_NAME      = 'Bomblebee Cluster';
const ANIM_TYPE      = 'bomblebee_cluster';
const MAX_RESUMMONS  = 2;

// ★ 12.11. (Al: „Crestina-Karten werden immer behandelt wie echte Handkarten“): Bomblebees in Crestinas Vorrat (Extra-Hand) zaehlen mit (`vorrat` = nutzbare Vorratsliste).
function bomblebeeNamesInHand(ps, excludeNames, vorrat = []) {
  const seen = new Set();
  const out = [];
  for (const cn of [...(ps.hand || []), ...vorrat]) {
    if (seen.has(cn)) continue;
    if (!BOMBLEBEE_NAMES.has(cn)) continue;
    if (excludeNames.has(cn)) continue;
    seen.add(cn);
    out.push(cn);
  }
  return out;
}

function findFreeSupportSlot(ps, heroIdx) {
  const zones = (ps.supportZones || [])[heroIdx] || [];
  for (let z = 0; z < kreaturZonenZahl(zones); z++) {
    if ((zones[z] || []).length === 0) return z;
  }
  return -1;
}

module.exports = {
  // Custom flag — handled by _checkPostSummonHandReactions in the engine.
  // Not `isReaction`, since the standard chain reaction window only fires
  // on hand-play summons (via executeCardWithChain) and would miss
  // revives / illusions / effect-summons. The custom helper covers
  // everything that fires `onCardEnterZone` for a Creature.
  isPostSummonHandReaction: true,

  // Filters which summons trigger the activation prompt: only Bomblebees
  // summoned by the holder of this card. The summoning-pi is checked by
  // the engine helper before this callback runs (it scans the summoning
  // player's hand), so we only need to gate on "is this a Bomblebee?".
  postSummonReactionCondition(gs, summoningPi, engine, summonedInst) {
    if (!summonedInst) return false;
    if (!BOMBLEBEE_NAMES.has(summonedInst.name)) return false;
    // „as additional Actions": darf der Hero keine (Zusatz-)Aktion ausführen, wird die Karte nicht angeboten.
    return !require('./_summon-eligibility').heroActionLocked(engine, summoningPi, summonedInst.heroIdx, engine.physicalSide(summonedInst));
  },

  async postSummonReactionResolve(engine, pi, triggerInst) {
    const gs = engine.gs;
    const ps = gs.players[pi];
    if (!ps || !triggerInst) return;

    const hostHeroIdx = triggerInst.heroIdx;
    // Kontrolle statt Seite (Styx 28.9.): „the same Hero" ist der Held,
    // unter dem der Ausloeser PHYSISCH steht — ueber einen uebernommenen
    // Helden der Gegenspalte beschworen, liegt der auf der anderen Seite.
    const feld = (isSeat(gs, triggerInst.owner)) ? triggerInst.owner : pi;
    const fps = gs.players[feld];
    const host = fps?.heroes?.[hostHeroIdx];
    // Welle 11 (Al, R5): „Summon … with the same Hero" — der Beschwörer muss aktionsfähig sein (nicht Frozen/Stunned/Webbed/Bound; Welle 12: Negated nur
    // noch als Stufe-0-Grenze bei negierten Abilities, siehe `blanked` unten).
    if (!host?.name || host.hp <= 0 || !require('./_summon-eligibility').heroAgiert(host, engine, pi))   /* W20c: nur der Kontrolleur beschwoert */ {
      // Host hero died between the summon firing and this reaction
      // resolving — nothing to do, but still apply the summon-lock
      // because text says "afterwards" unconditionally.
      ps.summonLocked = true;
      engine.log('bomblebee_cluster_no_host', { player: ps.username });
      engine.sync();
      return;
    }

    // "Different names" tracker — Welle 10 (Q28): nur die gewaehlten Re-Summons
    // untereinander; der Name der ausloesenden Bomblebee ist NICHT gesperrt.
    const usedNames = new Set();

    // Cluster animation on the host hero's row — three cascading bursts.
    engine._broadcastEvent('play_zone_animation', {
      type: ANIM_TYPE, owner: feld, heroIdx: hostHeroIdx, zoneSlot: -1,
    });
    await engine._delay(400);

    let summoned = 0;
    for (let i = 0; i < MAX_RESUMMONS; i++) {
      // Welle 12 (Al): bei negierten ABILITIES des Wirts (harte Form) nur Stufe-0-Bomblebees („Summoning Magic weg").
      const blanked = engine.heroAbilityLevelsBlanked(feld, hostHeroIdx);
      const candidates = bomblebeeNamesInHand(ps, usedNames, engine.isCreationZoneUsable(pi) ? (ps.creationZone || []) : [])
        .filter(n => !blanked || require('./_summon-eligibility').beschwoerStufeOk(engine, feld, hostHeroIdx, engine._getCardDB()[n]))
        // W16c (A05-05): "Summon ..." (nicht "place") - die Stufe des Helden gilt weiter (Al, Q25); nur die AKTION entfaellt.
        .filter(n => { const cd = engine._getCardDB()[n]; return !cd || engine.heroMeetsLevelReq(feld, hostHeroIdx, cd, { levelSourcePi: pi }); });
      if (candidates.length === 0) break;
      if (require('./_summon-eligibility').heroActionLocked(engine, pi, hostHeroIdx, feld)) break;

      // W63a (Al, 22.10.2026: Alices Effekt gilt fuer ALLE Beschwoerungs-Effekte; „erst die geteilte Zone, DANN die erste leere"): die Zone je Bomblebee —
      // frei oder, mit Alice-Teilung, die Zone einer GLEICHNAMIGEN Bomblebee (geteilte zuerst; `engine.ersteBeschwoerZone`).
      const zoneFuer = (n) => { const si = require('./_alice-shared').ersterPlatzAufHeld(engine, feld, hostHeroIdx, n, pi); return si < 0 ? null : { slotIdx: si }; };
      for (let ci = candidates.length - 1; ci >= 0; ci--) if (!zoneFuer(candidates[ci])) candidates.splice(ci, 1);
      if (candidates.length === 0) {
        engine.log('bomblebee_cluster_no_slot', {
          player: ps.username, hero: host.name, summoned,
        });
        break;
      }

      // Build the picker as `cardGallery` so the player sees the actual
      // Bomblebee art for each option. Cancellable — if the player
      // doesn't pick, we stop the loop and apply summon-lock.
      const galleryCards = candidates.map(name => ({ name, source: 'hand' }));
      const result = await engine.promptGeneric(pi, {
        type: 'cardGallery',
        cards: galleryCards,
        title: CARD_NAME,
        description: `Pick a Bomblebee to summon onto ${host.name} (${i + 1}/${MAX_RESUMMONS}).`,
        cancellable: true,
      });
      if (!result || result.cancelled || !result.cardName) break;
      if (!candidates.includes(result.cardName)) break;

      const chosenName = result.cardName;
      const quelle = engine._rxQuelleFuer(ps, chosenName);   // Hand zuerst, dann nutzbarer Vorrat
      if (!quelle) break;
      const slot = await engine.beschwoerPlatzWaehlen(pi, chosenName, { seite: feld, heroIdx: hostHeroIdx }, CARD_NAME);
      if (slot < 0) break;

      // Remove from hand, then summon via summonCreatureWithHooks so the
      // chosen Bomblebee gets its onPlay / onCardEnterZone hooks. The
      // host's `summonLocked` flag isn't set yet (we apply it after the
      // loop), so the engine doesn't reject these summons.
      engine.rxNimm(ps, quelle);

      engine._broadcastEvent('card_reveal', { cardName: chosenName, playerIdx: pi });

      // Kommt danach noch eine? (nur für die CPU: Afflicted Vermin wartet auf die letzte Bomblebee, `_leitplanke-bomblebee.js`)
      const _frei = (fps.supportZones?.[hostHeroIdx] || []).slice(0, 3).filter(z => (z || []).length === 0).length;
      engine._bomblebeeCluster = { pi, rest: i + 1 < MAX_RESUMMONS && candidates.length > 1 && _frei > 1 ? 1 : 0 };
      let summonRes;
      try { summonRes = await engine.summonCreatureWithHooks(
        chosenName, feld, hostHeroIdx, slot,
        {
          fromHand: true, alsZusatzaktion: true,
          ...(feld !== pi ? { controller: pi } : {}),
          // Skip the post-summon reaction window for these re-summons —
          // the engine helper already guards reentrancy, but this is an
          // extra belt-and-suspenders to keep recursion impossible.
          hookExtras: { _skipPostSummonReaction: true, _isClusterSummon: true },
        },
      ); } finally { engine._bomblebeeCluster = null; }
      if (!summonRes && engine.raeumtNegiert(chosenName)) {   // negiert (Off Duty): die Karte liegt schon an ihrem Ziel, die nächste darf kommen
        usedNames.add(chosenName);
        summoned++;
        continue;
      }
      if (!summonRes) {
        // Fizzle (zone occupied / beforeSummon refused) — discard the
        // ripped card so we don't lose it silently.
        engine.legeInStapel(engine.handKartenBesitzerPs(ps, chosenName), 'discard', chosenName);   // W63c: Ablage des permanenten Besitzers
        engine.log('bomblebee_cluster_fizzle', {
          player: ps.username, card: chosenName,
        });
        break;
      }

      usedNames.add(chosenName);
      summoned++;
      engine.sync();
      await engine._delay(250);
    }

    // "You cannot summon Creatures for the rest of the turn afterwards."
    // Applied unconditionally per text — even if 0 Bomblebees got
    // re-summoned (no different-named candidates / no free slots).
    ps.summonLocked = true;

    engine.log('bomblebee_cluster_resolve', {
      player: ps.username, summoned, hero: host.name,
    });
    engine.sync();
  },
};
