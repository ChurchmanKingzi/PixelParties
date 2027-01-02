// ═══════════════════════════════════════════
//  CARD EFFECT: "Learning"
//  Ability — Triggered free effect.
//
//  Once per turn, during the player's own Action
//  Phase, after this Hero used a Spell, choose a
//  different Spell from the player's hand that this
//  Hero can actually use and immediately cast it as
//  an additional Action with this Hero. Filters
//  mirror the in-hand grayout — Surprises and
//  Reactions-without-proactivePlay are excluded,
//  level / Wisdom / hero-restriction /
//  spellPlayCondition gates are honored.
//
//  Tier behavior (cards.json text):
//   1) trigger = Magic Arts; choose = Magic Arts.
//   2) trigger = Magic Arts; choose = any school.
//   3) trigger = any;        choose = any school.
//
//  Action Phase restriction (added 2026-05-15):
//   The hook short-circuits unless `gs.currentPhase`
//   is PHASES.ACTION (3). Main Phase 1/2 casts no
//   longer trigger Learning. Because the chained
//   Spell is dispatched through the standard
//   `onAdditionalActionUsed` hook, it counts as the
//   player's next Action of the Action Phase —
//   "extra Action this Action Phase" grants from
//   cards like Torchure are spent on the chained
//   Spell rather than being saved for a fresh cast.
//   ★ Spielgestalter-Entscheidung 16.11.2026: das gilt nur NACH
//   der Hauptaktion („Alles nach der ersten Aktion, die KEINE
//   Zusatz-Aktion ist, ist eine Zusatz-Aktion") — folgt Learning
//   auf eine Zusatzaktion VOR der Hauptaktion (Detection, ein
//   Friendship-Zauber …), zählt der Nachguss nicht
//   (`engine.zusatzaktionZaehltInAktionsphase`).
//
//  Hand-source rewrite (2026-05-15):
//   The chosen Spell now comes from the casting
//   player's HAND, not their deck. No deck-search
//   helper, no reveal modal, no shuffle. The
//   triggering Spell is excluded by both name AND
//   physical hand index — even with multiple copies
//   of the trigger's name in hand, only the still-
//   resolving instance is removed from the pool, and
//   any other instance is filtered by the "different
//   name" rule. Wisdom math is tightened: the chosen
//   Spell itself leaves hand to resolve before its
//   own Wisdom is paid, so the affordability gate is
//   `effHand - 1 >= wisdomCost`.
//
//  Direct-hand picker (2026-05-15):
//   The selection UI is the engine's `pickHandCard`
//   prompt — eligible hand slots are highlighted and
//   directly clickable, everything else (including
//   the still-resolving triggering Spell) is dimmed.
//   The only opt-out is the Cancel button; there is
//   no modal gallery and no single-Spell confirm
//   sub-prompt.
//
//  Implementation notes:
//  • Hooks into `afterSpellResolved` and matches
//    `casterIdx === pi && heroIdx === this hero`.
//  • HOPT key per (player, hero, abilitySlot) so
//    two Learning instances on different heroes
//    fire independently each turn.
//  • Drives the chosen Spell synthetically: locate
//    its hand instance, open the reaction window
//    (Anti Magic Shield etc. can still negate),
//    run onPlay + afterSpellResolved, then splice
//    and discard / leave on board (Areas, Forbidden
//    Zone, …). Wisdom is paid AFTER the splice so
//    the chosen Spell can't pay for itself, with
//    the triggering Spell's hand index excluded
//    from the eligible-fodder pool so it stays
//    intact for the outer doPlaySpell handler.
//  • Re-entry guarded — nested afterSpellResolved
//    from the chained Spell can't re-trigger
//    Learning thanks to both the HOPT and the
//    `_learningCasting` flag.
// ═══════════════════════════════════════════

const { loadCardEffect } = require('./_loader');
const { heroScriptOf } = require('./_gained-effects-shared');

// v876: Namensvergleiche ueber den BASISNAMEN (siehe CARD_API).
const { baseCardName } = require('./_hooks');
const { handIndicesWithoutResolving, handSizeWithoutResolving } = require('./_hand-resolve');
const CARD_NAME = 'Learning';

/** Einmal pro Zug je Learning: Hero = Brettseite + Index (ein übernommener Hero mit gleichem Index ist ein anderer). */
const learningHopt = (pi, seite, heroIdx, zoneSlot) => `learning:${pi}:${seite !== pi ? `s${seite}-` : ''}${heroIdx}:${zoneSlot}`;

/**
 * Effective Learning level for THIS instance — the stack length of the
 * ability slot it lives in. Performance copies stack into the same slot
 * as their base, so slot.length naturally counts them too.
 */
function learningLevelOf(engine, inst) {
  // 24.10.: der Stapel der Instanz — echte Ability Zone ODER Support Zone (Xal).
  return engine.abilityStapelVon(inst).length || 0;
}

function isMagicArts(cd) {
  return cd?.spellSchool1 === 'Magic Arts' || cd?.spellSchool2 === 'Magic Arts';
}

/**
 * "Could the player normally cast this Spell from hand right now?" —
 * the in-hand grayout rule. Surprise subtype is never proactively
 * cast. Reaction subtype is only proactively castable if the script
 * exports `proactivePlay: true` (Cure, Burning Fuse, Deepsea Spores,
 * Juice, …).
 */
function isProactivelyCastable(cd, script) {
  const sub = (cd?.subtype || '').toLowerCase();
  if (sub === 'surprise') return false;
  if (sub === 'reaction' && !script?.proactivePlay) return false;
  return true;
}

/**
 * Effective hand size for any post-trigger Wisdom math. The hook fires
 * BEFORE the engine splices the triggering Spell from hand and BEFORE
 * its Wisdom is paid (server.js doPlaySpell ordering — splice/discard/
 * pay-wisdom all live AFTER `runHooks afterSpellResolved` returns), so
 * a raw `ps.hand.length` over-counts by one (the resolving Spell) plus
 * the triggering Spell's own Wisdom cost (the cards that are about to
 * be discarded as its payment).
 *
 * Example: hand = [SpellA, FodderB], SpellA's wisdom = 1.
 *   raw handLen = 2
 *   stillResolving = 1 (SpellA still in hand)
 *   triggeringWisdom = 1 (FodderB about to leave as wisdom)
 *   effective = 0  → no card free for Learning's own wisdom cost.
 */
// Als Befund 29.9.: `hs` = Brettseite eines geliehenen Helden (Standard `pi`).
function effectiveHandSize(engine, ps, pi, heroIdx, triggeringName, triggeringCd, hs = pi) {
  const triggeringWisdom = engine.getWisdomDiscardCost(hs, heroIdx, triggeringCd) || 0;
  return Math.max(0, handSizeWithoutResolving(ps) - triggeringWisdom);
}

/**
 * Per-name eligibility test — pulled out of the index scan below so a
 * hand with duplicates only re-evaluates each distinct name once.
 * Returns true iff a hand copy of `name` is a legal Learning chain
 * target for this hero, with `wisdomPool` cards available to pay its
 * own discard cost.
 */
function isNameEligibleForLearning(engine, ps, pi, heroIdx, name, requireMagicArts, wisdomPool, heroScript, cardDB, hs = pi, ort = {}) {   // `ort`: genau diese Kopie (`kopieOrt`)
  const cd = cardDB[name];
  if (!cd) return false;
  if (cd.cardType !== 'Spell') return false;
  if (requireMagicArts && !isMagicArts(cd)) return false;

  const script = loadCardEffect(name);
  if (!isProactivelyCastable(cd, script)) return false;
  if (engine.areaKarteGesperrt(cd, pi, { kapazitaet: true })) return false;   // Als Ruling (Al 27.10.): Reality Crack („cannot play another Area") / Shipwrecked — eine Area ist als Nachguss nicht waehlbar; Als Fix (Al 27.10.): auch ohne Platz in der Area Zone (Limit 1, Spatial Crevice 3 VERSCHIEDENE) bzw. als Dublette nicht

  if (!engine.heroMeetsLevelReq(hs, heroIdx, cd, { ...(hs !== pi ? { levelSourcePi: pi } : {}), ...ort })) return false;

  const wisdomCost = engine.getWisdomDiscardCost(hs, heroIdx, cd, ort.handIdx, hs !== pi ? pi : undefined, ort);
  if (wisdomCost > 0 && wisdomPool < wisdomCost) return false;

  // Hero-level play restriction (e.g. Archibald's per-name dupe ban,
  // Bartas' attack restriction, …).
  if (heroScript?.canPlayCard
      && !engine.isHeroPassiveDormant(hs, heroIdx)   // W8: Heldenbeschränkung ruht bei Frost/Betäubung/Negation
      && !heroScript.canPlayCard(engine.gs, hs, heroIdx, cd, engine)) return false;

  // Spell-side custom play condition (Flame Avalanche needs targets,
  // Forbidden Zone needs a free area zone, …).
  if (typeof script?.spellPlayCondition === 'function') {
    try {
      if (!engine.spielbedingungErfuellt(script, pi, true)) return false;
    } catch (err) {
      console.error(`[Learning] spellPlayCondition for ${name}:`, err.message);
      return false;
    }
  }
  // ★ Fix 14.12.2026 (Spielgestalter: Effekt-Güsse prüften die Spielvoraussetzungen nur teilweise): alle übrigen Tore der Engine — Einmal pro Spiel (Divine Gift),
  // Namenssperren (Divine Gift of Creation), Eraser Beam, Thalia, Friendship, Nulled/Silenced, Duignos Zusatzaktions-Sperre … („use it as an additional Action").
  // Stufe und Wisdom prüft Learning oben selbst (eigener Wisdom-Pool, der auslösende Zauber liegt noch in der Hand).
  if (!engine.kannSofortWirken(pi, heroIdx, name, hs, { alsZusatzaktion: true, ausHand: true })) return false;
  return true;
}

/**
 * Hand indices the player is allowed to click during the Learning
 * pick prompt. Each eligible slot is highlighted in the hand UI;
 * dimmed slots include the still-resolving triggering Spell, any
 * same-name copies of the trigger, non-Spell cards, and Spells the
 * Hero can't legally cast right now. School filter only applies at
 * Lv1 (Magic Arts only). Wisdom affordability is checked against the
 * effective hand size AFTER the triggering Spell finishes resolving
 * (see `effectiveHandSize`), minus one for the chosen Spell itself
 * (which leaves hand before paying its own cost).
 */
function getEligibleHandIndices(engine, ps, pi, heroIdx, level, triggeringName, triggeringCd, hs = pi) {
  const cardDB = engine._getCardDB();
  const heroScript = heroScriptOf(engine.gs.players[hs]?.heroes?.[heroIdx]);   // der wirkende Hero, nicht der eigene am gleichen Platz

  const requireMagicArts = level <= 1;
  const effHand = effectiveHandSize(engine, ps, pi, heroIdx, triggeringName, triggeringCd, hs);
  // `effHand` already subtracts the still-resolving triggering Spell
  // and its Wisdom cost. The chosen Spell itself will leave hand to
  // resolve BEFORE its own Wisdom is paid, so it can't fund its own
  // discard — that's the extra `-1` baked into the per-name gate.
  const wisdomPool = Math.max(0, effHand - 1);

  const cache = new Map();
  const out = [];

  for (const i of handIndicesWithoutResolving(ps)) {   // ohne den Auslöser und jede äußere Karte, in der er auflöst
    const name = ps.hand[i];
    if (baseCardName(name) === baseCardName(triggeringName)) continue;   // v876
    // Je KOPIE: Divine Gift of Magic, Rocky Slime … senken genau eine; gleich hohe Kopien teilen sich die Prüfung.
    const schluessel = `${name}|${engine.effectiveCardLevel(cardDB[name], pi, { handIdx: i, heroIdx })}`;
    let ok = cache.get(schluessel);
    if (ok === undefined) {
      ok = isNameEligibleForLearning(engine, ps, pi, heroIdx, name, requireMagicArts, wisdomPool, heroScript, cardDB, hs, engine.kopieOrt(i, false));
      cache.set(schluessel, ok);
    }
    if (ok) out.push(i);
  }
  return out;
}

/**
 * ★ 12.11. (Vorgabe: Effekte, die Karten aus der Hand BENUTZEN, greifen auch auf Crestinas Extra-Hand zu): Vorratsplaetze (Crestinas Extra-Hand), deren Spell Learning als Zusatzaktion wirken darf. Der gewaehlte Spell liegt nicht in der Hand,
 * der Wisdom-Pool ist deshalb die volle effektive Hand (nicht `-1`).
 */
function getEligibleVorratIndices(engine, ps, pi, heroIdx, level, triggeringName, triggeringCd, hs = pi) {
  if (!engine.isCreationZoneUsable(pi)) return [];
  const cardDB = engine._getCardDB();
  const heroScript = heroScriptOf(engine.gs.players[hs]?.heroes?.[heroIdx]);   // der wirkende Hero, nicht der eigene am gleichen Platz
  const requireMagicArts = level <= 1;
  const wisdomPool = Math.max(0, effectiveHandSize(engine, ps, pi, heroIdx, triggeringName, triggeringCd, hs));
  const cache = new Map();
  const out = [];
  (ps.creationZone || []).forEach((name, i) => {
    if (baseCardName(name) === baseCardName(triggeringName)) return;
    const ort = engine.kopieOrt(i, true), schluessel = `${name}|${engine.effectiveCardLevel(cardDB[name], pi, { ...ort, heroIdx })}`;
    let ok = cache.get(schluessel);
    if (ok === undefined) {
      ok = isNameEligibleForLearning(engine, ps, pi, heroIdx, name, requireMagicArts, wisdomPool, heroScript, cardDB, hs, ort);
      cache.set(schluessel, ok);
    }
    if (ok) out.push(i);
  });
  return out;
}

/**
 * Drive the chosen hand Spell through chain → onPlay → afterSpellResolved.
 * Mirrors `doPlaySpell` ordering: spell stays in hand through the
 * reaction chain and onPlay (so effects that read `ps.hand` see it),
 * then splice → discard → pay Wisdom. Wisdom is paid AFTER the
 * chosen Spell leaves hand so it can't be self-discarded, AND with
 * the triggering Spell's hand index excluded so it can't be siphoned
 * away from the outer handler that owns its lifecycle.
 */
async function castLearningSpell(engine, pi, heroIdx, hero, cardName, abilityZoneSlot, triggeringName, hs = pi, abilityZoneKind = 'ability', ausVorrat = false, wunschIdx = -1) {
  // ★ 14.12.2026 („Prüf einmal alle separaten Spellcasting-Wege!"): der Nachguss ist ein GESPIELTER Spell als Zusatzaktion wie jeder Sofort-Guss (W36a) — er zählt
  // (`spellsPlayedThisTurn`: Teleportal „first Spell", Eraser Beam „only Spell", Trial of …; `onEffectCountedAsArt`) und wird als Aktion gemeldet (Madame Guillotine, Bleeding).
  // Bisher sah ihn keiner dieser Zähler. Ein Abbruch zählt nicht.
  const zaehleUndMelde = async () => {
    await engine.zaehleAlsArt('spell', { pi, heroIdx, heroOwner: hs, name: cardName, karte: true });
    await engine.meldeGussAlsAktion(pi, heroIdx, cardName, { ...(hs !== pi ? { heroOwner: hs } : {}), ladung: _ladung });
  };
  const gs = engine.gs;
  const ps = gs.players[pi];
  const cardDB = engine._getCardDB();
  const cd = cardDB[cardName];
  if (!cd) return false;

  // ★ 12.11. (Vorgabe: Effekte, die Karten aus der Hand BENUTZEN, greifen auch auf Crestinas Extra-Hand zu): liegt der gewaehlte Spell in Crestinas Vorrat, wird er fuer die Dauer dieses Gusses STILL ans Ende der Hand gelegt (keine „add to hand“-Hooks, keine Limit-Pruefung) —
  // die ganze Auflösung (Kette, onPlay, Ablage, Wisdom) laeuft danach wie fuer eine Handkarte. Bricht der Guss ab und die Karte bleibt „auf der Hand“, geht sie zurueck in den Vorrat.
  let vorratHandel = null;
  if (ausVorrat) {
    vorratHandel = engine.vorratStillInDieHand(pi, cardName);
    if (!vorratHandel) return false;
  }
  const zurueckInDenVorrat = () => { if (vorratHandel) vorratHandel.zurueck(); };

  // ── Locate the chosen Spell in hand ──
  // Skip the triggering Spell's hand position so a same-name copy of
  // the trigger (which the eligibility filter already excludes by
  // name) can never be silently grabbed in its place. Iterate forward
  // so multi-copy hands consume the first available instance — order
  // doesn't matter functionally, but it keeps animations predictable.
  // Die ANGEKLICKTE Kopie (`wunschIdx`), solange sie dort noch liegt: zwei gleiche Spells können verschieden stark gesenkt sein.
  const findChosenInHand = () => {
    const kopien = handIndicesWithoutResolving(ps).filter(i => ps.hand[i] === cardName);
    return ausVorrat ? kopien.at(-1) ?? -1 : kopien.includes(wunschIdx) ? wunschIdx : kopien[0] ?? -1;   // aus dem Vorrat: liegt still am Ende der Hand
  };
  if (findChosenInHand() < 0) { zurueckInDenVorrat(); return false; }

  // ── Action-Phase action-counter bookkeeping ──
  // Learning is gated to the Action Phase. A chained Spell that comes
  // AFTER the Hero's main Action is the player's next Action of the
  // phase. Mirror the increment the server's `doPlaySpell` performs
  // for normal Action-Phase casts:
  // bump `_actionsPlayedThisPhase` and, when this bump crosses into
  // slot #2, consume any pending `_bonusMainActions` (Torchure's
  // grant). That makes the chained Spell occupy the second-Action
  // slot — Torchure's bonus is spent on Learning's cast rather than
  // being saved for an extra free cast later in the phase.
  // ★ Spielgestalter-Entscheidung 16.11.2026: „Alles nach der ersten Aktion,
  // die KEINE Zusatz-Aktion ist, ist eine Zusatz-Aktion." Wurde Learning von
  // einer Zusatzaktion VOR der Hauptaktion ausgelöst (Detection, Meditation,
  // ein Friendship-Zauber …), ist weder der Auslöser noch dieser Nachguss
  // „die erste Aktion" — dann zählt hier nichts (sonst würde die Hauptaktion
  // zur „zweiten Aktion": Phase weg, Torchure/Zhigao verfallen).
  // Done AFTER the hand-locate succeeds: same commit timing as the
  // server (post-hero-cost, pre-chain) — once we've claimed the card
  // the cast is committed and counts even if the reaction chain negates.
  const _zaehlerVorher = { n: ps._actionsPlayedThisPhase, bonus: ps._bonusMainActions };   // W13 (Q129): bei Abbruch zurückgeben
  // „may immediately use ANOTHER Spell“ (Silence): der Nachguss ist dieser eine Spell und verbraucht den Bonus sofort, wie `doPlaySpell` und der Sofort-Guss; ein Abbruch gibt ihn zurück.
  const _bonusVorher = ps._silenceBonusSpell;
  if (ps._spellLockTurn === gs.turn && _bonusVorher === gs.turn) ps._silenceBonusSpell = -1;
  if (gs.currentPhase === 3 && engine.zusatzaktionZaehltInAktionsphase(pi)) {
    ps._actionsPlayedThisPhase = (ps._actionsPlayedThisPhase || 0) + 1;
    if (ps._actionsPlayedThisPhase === 2 && (ps._bonusMainActions || 0) > 0) {
      ps._bonusMainActions = 0;
    }
  }
  // ★ Spielgestalter 14.12.2026 („schon am Start verbuchen"): unter Mission of the Light Brigade geht die Ladung des Nachgusses JETZT (vor Kette und Wirkung); ein Abbruch gibt sie zurück.
  const _ladung = engine.zusatzaktionVorbuchen(pi);

  // Locate the engine's tracked instance for the chosen Spell. The
  // chosen card has been in hand since it was dealt, so a hand
  // instance already exists; we just need to bind it to the casting
  // hero for `ctx.cardHeroIdx` reads inside the Spell's onPlay
  // (Burning Finger, etc.). The eligibility filter already required
  // `cardName !== triggeringName`, so the triggering Spell's tracked
  // instance can't collide here — name match is unambiguous.
  let handInst = ausVorrat ? null : engine._findHandInstanceAt(pi, findChosenInHand());
  if (!handInst) for (let i = engine.cardInstances.length - 1; i >= 0; i--) {
    const c = engine.cardInstances[i];
    if (c.zone === 'hand' && c.owner === pi && c.name === cardName) {
      handInst = c;
      break;
    }
  }
  // Als Fix (Al 27.10.): fehlt die getrackte Hand-Instanz (kein Zugang ueber `handZugang`, Rollout-Zustand), ein Ersatz anlegen — sonst liefe `runHooks('onPlay', { _onlyCard: null })` ungefiltert und feuerte
  // den onPlay JEDER Hand-Karte (eine Spatial Crevice auf der Hand legte sich dabei selbst aufs Brett), waehrend der gewaehlte Zauber selbst nie wirkte.
  if (!handInst) handInst = engine._trackCard(cardName, pi, 'hand', heroIdx, -1);
  // Anchor the chosen copy to the casting hero. Without this, Spells
  // that read `ctx.cardHeroIdx` short-circuit on
  // `ps.heroes[-1] = undefined` and silently fizzle while still
  // costing Wisdom.
  if (handInst) handInst.heroIdx = heroIdx;
  if (handInst && hs !== pi) handInst.heroOwner = hs;   // Als Befund 29.9.: geliehener Wirker

  // ── Flash on Learning's slot before resolution. ──
  engine._broadcastEvent('ability_activated', {
    owner: hs, heroIdx, zoneIdx: abilityZoneSlot, zoneKind: abilityZoneKind,
  });

  // ── Step 2: reaction window (spell still in hand — Anti Magic
  // Shield / The Master's Plan can negate). ──
  // Aktivierungskosten VOR der Kette wie in `doPlaySpell`/`_castSpellImmediately` (Pyramid of Schemers: „Pay any amount of Gold when you play this card"); `false` = abgebrochen.
  const rahmen = engine.innererGuss(pi, cardName, { heroIdx, heroOwner: hs, aufHand: true, platz: findChosenInHand(), stufe: { handIdx: findChosenInHand() } });   // Marken, Verbleib, Handplatz und Wirker dieses Nachgusses — nicht die des auslösenden Spells
  const abbrechen = () => {
    rahmen.ende({ abgebrochen: true });
    if (gs.hoptUsed) delete gs.hoptUsed[learningHopt(pi, hs, heroIdx, abilityZoneSlot)];
    ps._actionsPlayedThisPhase = _zaehlerVorher.n; ps._bonusMainActions = _zaehlerVorher.bonus;   // die Aktion wurde nicht verbraucht
    ps._silenceBonusSpell = _bonusVorher;
    engine.zusatzaktionErstatten(_ladung);   // 14.12.2026: auch die vorgebuchte Mission-Ladung zurück
    engine.log('learning_cast_cancelled', { player: ps.username, spell: cardName, hero: hero.name, heroIdx });
    zurueckInDenVorrat();   // 12.11.: die Karte bleibt „auf der Hand“ — stammte sie aus Crestinas Vorrat, geht sie dorthin zurueck
    engine.sync();
    return 'abgebrochen';
  };
  const kostenSkript = require('./_loader').loadCardEffect(cardName);
  if (kostenSkript?.payActivationCost) {
    let bezahlt;
    try { bezahlt = await kostenSkript.payActivationCost(engine._createContext(handInst, {})); }
    catch (err) { console.error(`[Learning] payActivationCost for ${cardName} failed:`, err.message); }
    if (bezahlt === false) return abbrechen();
  }

  const chainResult = await engine.executeCardWithChain({
    cardName, owner: pi, heroIdx, cardType: cd.cardType, goldCost: 0,
    ...(hs !== pi ? { casterOwner: hs } : {}),
  });

  let wisdomCost = engine.getWisdomDiscardCost(hs, heroIdx, cd, findChosenInHand() < 0 ? undefined : findChosenInHand(), hs !== pi ? pi : undefined);

  /** Pay Wisdom for the chosen Spell, excluding the resolving
   *  triggering Spell from the eligible pool. Mirrors doPlaySpell's
   *  "pay AFTER spell leaves hand" rule. */
  const paySearchedWisdom = async () => {
    if (wisdomCost <= 0) return;
    const eligibleIndices = () => handIndicesWithoutResolving(ps);
    gs._learningCasting = pi;
    try {
      await engine.actionPromptForceDiscard(pi, wisdomCost, {
        title: 'Wisdom Cost', source: 'Wisdom', selfInflicted: true,
        eligibleIndices,
      });
    } finally {
      delete gs._learningCasting;
    }
  };

  // ★ v1328: gefizzelt (Wirker waehrend der Kette handlungsunfaehig) —
  // derselbe Ausgang wie eine Negation: gespielt, Ablage, keine Wisdom.
  // Die Logzeile schreibt dann die Engine (`chain_link_fizzled`).
  if (chainResult.negated || chainResult.fizzled) {
    const { platz } = rahmen.ende();
    const i = platz >= 0 ? platz : findChosenInHand();
    if (i >= 0) { engine.takeFromPileSync(ps, 'hand', i); engine.notePlayedFromHand(pi); }
    engine.legeInStapel(engine.handKartenBesitzerPs(ps, cardName), chainResult.negatedToDeleted ? 'deleted' : 'discard', cardName);   // W3/W5a: Stapel des permanenten Besitzers
    if (handInst) rahmen.austragen(handInst);
    if (!chainResult.negatedLimitBleibt) engine.effektGussVerbuchen(pi, cardName);   // 14.12.2026: negiert = Aktivierung begonnen → Einmal-Limits verbraucht (wie `_castSpellImmediately`)
    await zaehleUndMelde();   // ★ 14.12.2026: auch ein negierter Nachguss ist ein gespielter Spell (W36a)
    // v1323: negierte Aktivierung → keine Wisdom-Kosten.
    if (chainResult.negated) {
      engine.log('learning_spell_negated', {
        player: ps.username, spell: cardName, hero: hero.name,
      });
    }
    return true;
  }

  // ── Step 3: run onPlay / afterSpellResolved. The spell is still
  // physically in hand here (mirrors doPlaySpell). The hand-tracked
  // instance located above is the synth instance the hooks operate on. ──
  gs._immediateActionContext = true;
  gs._learningCasting = pi;
  gs._spellCancelled = false;   // W13 (Q129): eigener Abbruchmerker für diesen Zusatz-Guss
  // Als Befund 29.9.: Wirker-Seite fuer Stufen-/Seitenabfragen des Nachgusses.
  const _wirkerVorher = gs._wirkerSeite;
  if (hs !== pi) gs._wirkerSeite = { pi, heroIdx, heroOwner: hs };
  gs._spellResolutionDepth = (gs._spellResolutionDepth || 0) + 1;
  // ★ v1476: eigenes Schadensprotokoll fuer den Nachguss (wie v1469 in
  // `_castSpellImmediately`) — sonst saehe `afterSpellResolved` auch die
  // Ziele des aeusseren Zaubers (Bartas' „exactly 1 target“) und umgekehrt.
  const _aeussererLog = gs._spellDamageLog;
  gs._spellDamageLog = engine.neuesZielprotokoll(cardName);

  try {
    wisdomCost = await engine.mitOffenerWisdom(pi, wisdomCost, () => engine.runHooks('onPlay', {
      _onlyCard: handInst, playedCard: handInst,
      cardName, zone: 'hand', heroIdx,
      _skipReactionCheck: true,
    }));

    if (!gs._spellNegatedByEffect && !gs._spellCancelled) {   // W13 (Q129): ein abgebrochener Guss löst nichts aus
      const uniqueTargets = [];
      const seenIds = new Set();
      for (const t of (gs._spellDamageLog || [])) {
        if (!seenIds.has(t.id)) { seenIds.add(t.id); uniqueTargets.push(t); }
      }
      await engine.runHooks('afterSpellResolved', {
        spellName: cardName, spellCardData: cd,
        heroIdx, casterIdx: pi, ...(hs !== pi ? { heroOwner: hs } : {}),
        damageTargets: uniqueTargets,
        isSecondCast: false,
        _skipReactionCheck: true,
      });
      await engine._meldeAusfuehrung(cardName, cd, pi, hs, heroIdx);   // Nasty Prank: „performs an Attack or Spell"
    }
    await rahmen.negiertMelden();
  } catch (err) {
    console.error(`[Learning] cast of "${cardName}" threw:`, err.message);
  } finally {
    gs._spellResolutionDepth = Math.max(0, (gs._spellResolutionDepth || 1) - 1);
    delete gs._learningCasting;
    if (hs !== pi) { if (_wirkerVorher === undefined) delete gs._wirkerSeite; else gs._wirkerSeite = _wirkerVorher; }
    rahmen.ende({ abgebrochen: !!gs._spellCancelled && !gs._spellNegatedByEffect });
    // v1476: aeusseres Protokoll zurueck (auch bei Fehler/Abbruch).
    if (_aeussererLog === undefined) delete gs._spellDamageLog;
    else gs._spellDamageLog = _aeussererLog;
  }

  // ── Step 4: splice + discard (or keep on board), then pay Wisdom. ──
  const cancelled = !!gs._spellCancelled;
  // Als Fix (Al 27.10.): legt sich eine AREA aus dem Nachguss aufs Brett, setzt `placeArea` `_spellPlacedOnBoard` nur für die gerade AUFLÖSENDE Karte (hier: der äußere Zauber, der Learning
  // auslöst) — der Stempel fehlte, die Area galt als „nicht platziert", ihre Instanz wurde ausgetragen (Geisterkarte: Name in `areaZones` ohne Instanz) und die Karte zusätzlich in die Ablage
  // gelegt. Zusätzlich zählt deshalb: die Instanz der gewählten Karte hat die Hand verlassen (`zone` ≠ 'hand', z. B. 'area') — sie gehört dann dem Brett.
  const selbstPlatziert = !!handInst && handInst.zone !== 'hand';
  const verbleib = rahmen.ende();
  const placed = verbleib.aufsBrett || selbstPlatziert;
  delete gs._spellCancelled;

  // ★ Welle 13 (Al, Q129 – allgemeine Regel für „automatische" Zusatzaktionen): „Bricht man die Zielwahl ab, soll die Karte gar nicht erst
  // konsumiert werden … Und once per turn/game wird natürlich auch erst dann konsumiert." Abbruch in der Zielwahl des Nachgusses: die Karte
  // bleibt auf der Hand, der Einmal-pro-Zug-Stempel dieses Slots wird frei, keine Wisdom-Kosten (bisher: „gilt als verpufft", Karte in die Ablage).
  if (cancelled && !placed) return abbrechen();

  const ix = verbleib.weg ? -1 : verbleib.platz >= 0 ? verbleib.platz : findChosenInHand();
  if (ix >= 0) engine.takeFromPileSync(ps, 'hand', ix);

  if (verbleib.weg) { /* hat sich schon selbst abgelegt (Mass Multiplication, Live Show …) */ }
  else if (placed) {
    // Spell placed itself (Areas, Forbidden Zone, …). Whatever zone it
    // moved to owns the instance now — leave it tracked. The hand copy
    // is gone; the placed instance was retracked by the spell's own
    // onPlay handler. Hat sich DIESE Instanz selbst platziert (Area: `placeArea` setzt sie in die
    // Area-Zone), bleibt sie getrackt — nur eine unbewegte Hand-Instanz wird ausgetragen.
    if (handInst && !selbstPlatziert) rahmen.austragen(handInst);
  } else if (!cancelled) {
    engine.legeInStapel(engine.handKartenBesitzerPs(ps, cardName), 'discard', cardName);   // W3/W5a: Stapel des permanenten Besitzers
    if (handInst) rahmen.austragen(handInst);
  } else {
    // Cancelled mid-prompt — Archibald-style: HOPT was already claimed
    // when the gallery confirmed, treat it as a fizzled cast and send
    // the chosen Spell to discard so the play isn't refunded.
    engine.legeInStapel(engine.handKartenBesitzerPs(ps, cardName), 'discard', cardName);   // W63c: Ablage des permanenten Besitzers
    if (handInst) engine._untrackCard(handInst.id);
  }

  // ★ Fix 14.12.2026: Einmal-Limits verbuchen (Divine Gift „1 per game", Thalia) — wie jeder Effekt-Guss (`effektGussVerbuchen`). Vorher blieb ein über Learning
  // gewirktes Divine Gift „unbenutzt", und ein zweites ließ sich danach noch aus der Hand spielen. (Ein Abbruch ohne Brettplatz ist oben schon ausgestiegen.)
  engine.effektGussVerbuchen(pi, cardName);
  if (!verbleib.weg) engine.notePlayedFromHand(pi);   // „card you play from your hand" (Ancestral); wer sich selbst ablegt, hat sich schon gezählt
  await zaehleUndMelde();

  await paySearchedWisdom();

  // Treat as additional Action so any onAdditionalActionUsed listeners
  // (Wisdom carryover hooks, etc.) compose normally.
  await engine.runHooks('onAdditionalActionUsed', {
    actionType: 'spell', source: CARD_NAME,
    playerIdx: pi, cardName, heroIdx,
    _skipReactionCheck: true,
  });

  engine.log('learning_cast', {
    player: ps.username, spell: cardName, hero: hero.name, heroIdx,
  });
  engine.sync();
  await rahmen.folgen();
  return true;
}

/** Marken der laufenden Auflösung (`doPlaySpell`), die ein Nachguss nicht anfassen darf. */
const MARKEN_AUSSEN = ['_spellNegatedByEffect', '_negationWhole', '_spellCancelled', '_spellFreeAction'];   // der Verbleib der Karte steckt im Rahmen (`innererGuss`)

module.exports = {
  geteilteLeihe: ['afterSpellResolved', 'afterSpellPrevented'],   // Lizbeth: eigene und geliehene Kopie teilen eine Aktivierung, höchste Stufe zuerst (Engine `leihStufen`)
  activeIn: ['ability'],

  hooks: {
    /**
     * Auch ein negierter Spell ist ein benutzter Spell (Spielgestalter 23.12.2026). Der Nachguss räumt am Ende die Negations-Marken ab — die des äußeren, noch nicht
     * abgeschlossenen Spells werden darum beiseitegelegt und danach wieder gesetzt.
     */
    afterSpellPrevented: async (ctx) => {
      const gs = ctx._engine.gs;
      const aussen = MARKEN_AUSSEN.map(k => [k, gs[k]]);
      for (const [k] of aussen) delete gs[k];
      try { await module.exports.hooks.afterSpellResolved(ctx); }
      finally { for (const [k, v] of aussen) { if (v === undefined) delete gs[k]; else gs[k] = v; } }
    },

    afterSpellResolved: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;
      const ps = gs.players[pi];
      if (!ps) return;

      // Only this Hero's own spell casts, on this player's own turn —
      // "additional Action" only makes sense inside the player's own
      // action window (Cure / Burning Fuse / other proactive Reactions
      // can fire on opp's turn, but Learning's bonus cast can't be
      // performed there).
      if (gs.activePlayer !== pi) return;
      if (ctx.casterIdx !== pi) return;
      if (ctx.heroIdx !== heroIdx) return;
      // Styx 28.9.: „dieser Held" = gleiche Brettseite; ein uebernommener
      // Held mit gleichem Index ist ein anderer.
      if ((ctx.heroOwner ?? pi) !== (ctx.cardHeroOwner ?? pi)) return;

      // Action Phase restriction — Learning only triggers off Spells
      // cast in the player's own Action Phase (currentPhase === 3).
      // Main Phase 1/2 Spell casts (Reaction-subtype proactives,
      // Wisdom-cost-zero pre-action utility, …) no longer chain.
      // Casts inside another card's `_immediateActionContext` (e.g.
      // a Learning chain itself, performImmediateAction Spell, etc.)
      // already get filtered out by the `_learningCasting` re-entry
      // guard below.
      if (gs.currentPhase !== 3) return;

      // Re-entry guard — Learning's own cast machinery sets this so
      // the inner spell's afterSpellResolved can't re-trigger Learning
      // mid-resolution. The flag is the caster's player index (0 is
      // valid), so use `!= null` not truthy.
      if (gs._learningCasting != null) return;

      const sd = ctx.spellCardData;
      if (!sd || sd.cardType !== 'Spell') return;
      const triggeringName = ctx.spellName;
      if (!triggeringName) return;

      const hero = ctx.attachedHero;
      if (!hero?.name || hero.hp <= 0) return;
      if (engine._isHeroAbilityPassiveSilenced(ctx.cardHeroOwner ?? ctx.cardOwner, ctx.cardHeroIdx)) return;   // „that Hero's effect is negated" (Locke …) legt Abilities nicht still

      const abilityZoneSlot = ctx.card.zoneSlot;
      const abilityZoneKind = engine.abilityStapelArt(ctx.card) || 'ability';
      const level = learningLevelOf(engine, ctx.card);   // Als Befund 29.9.: Ability-Zone auf der Brettseite des Helden
      if (level <= 0) return;

      // Trigger predicate: Lv1/Lv2 require the trigger Spell to be
      // Magic Arts; Lv3 accepts any school.
      if (level <= 2 && !isMagicArts(sd)) return;

      // HOPT — per-instance (player + hero + ability slot).
      const hoptKey = learningHopt(pi, ctx.cardHeroOwner ?? pi, heroIdx, abilityZoneSlot);
      // Je Hero zählt EIN Learning: eigenes und geliehenes (Lizbeth) liegen in verschiedenen Slots, teilen aber die Aktivierung.
      const jeHero = hoptKey.slice(0, hoptKey.lastIndexOf(':') + 1);
      if (Object.keys(gs.hoptUsed || {}).some(k => k.startsWith(jeHero) && gs.hoptUsed[k] === gs.turn)) return;
      // Spielgestalter-Entscheidung 18.11.2026 (Aktionssperre sperrt "as an additional Action", G-01/Cooldin): der Nachguss ist eine Zusatzaktion — unter der Aktionssperre (Overflowing Chalice,
      // Kents Negativ-Gold-Sperre, "Gather Intel" als Zusatzaktion: `areActionsBlocked`) wird er nicht angeboten; der Einmal-Stempel bleibt frei.
      if (engine.areActionsBlocked(pi)) return;
      if (gs._terrorForceEndTurn === pi) return;   // REVENGE!!!, Terror …: der laufende Spell wird fertig, dann endet der Zug (Spielgestalter 31.12.2026)

      const hs = ctx.cardHeroOwner ?? pi;   // Als Befund 29.9.: Brettseite
      const eligibleIndices = getEligibleHandIndices(engine, ps, pi, heroIdx, level, triggeringName, sd, hs);
      const eligibleVorrat = getEligibleVorratIndices(engine, ps, pi, heroIdx, level, triggeringName, sd, hs);
      if (eligibleIndices.length === 0 && eligibleVorrat.length === 0) return;

      // Ein Nein gilt für DIESEN Spell (jede Kopie im Stapel hört einzeln zu), nicht für den Zug: „once per turn" ist erst mit der Wahl verbraucht.
      const ausloeser = `${engine._aufloesungNr || 0}|${triggeringName}|${jeHero}`;
      if (gs._learningNein === ausloeser) return;
      if (!gs.hoptUsed) gs.hoptUsed = {};
      while (true) {   // Zielwahl des gewählten Spells abgebrochen (Q129): Karte bleibt auf der Hand, zurück zur Auswahl
      gs.hoptUsed[hoptKey] = gs.turn;

      // Direct hand-click picker — eligible hand slots are highlighted
      // and clickable; everything else is dimmed. Cancel button is the
      // opt-out. No modal gallery / single-Spell confirm — the player
      // picks straight from their actual hand.
      const result = await engine.promptSpellAuswahl(pi, {   // W48a: Zeitfenster der Spell-Auswahl (keine Surprise aktivierbar)
        type: 'pickHandCard',
        title: CARD_NAME,
        description: `Choose a Spell from your hand to cast as an additional Action with ${hero.name}.`,
        eligibleIndices,
        creationEligibleIndices: eligibleVorrat,   // 12.11.: Klick auf eine Vorratskarte
        cancellable: true,
      });
      const ablehnen = () => { delete gs.hoptUsed[hoptKey]; gs._learningNein = ausloeser; };
      if (!result || result.cancelled || result.handIndex == null) return ablehnen();

      const ausVorrat = !!result.fromCreation;
      const pickedName = result.cardName || (ausVorrat ? (ps.creationZone || [])[result.handIndex] : ps.hand[result.handIndex]);
      if (!pickedName) return ablehnen();

      // Re-validate against live state (the prompt is async — the
      // chosen Spell could have left hand via a chained reaction,
      // Wisdom fodder could have shrunk, etc.). Recompute the eligible
      // set and confirm the picked Spell is still in it; this catches
      // both "slot vanished" and "Wisdom no longer affordable" with
      // one check and stays in sync with the picker's filter logic.
      const stillEligible = ausVorrat
        ? getEligibleVorratIndices(engine, ps, pi, heroIdx, level, triggeringName, sd, hs).some(i => ps.creationZone[i] === pickedName)
        : getEligibleHandIndices(engine, ps, pi, heroIdx, level, triggeringName, sd, hs).some(i => (result.handIndex != null ? i === result.handIndex : true) && ps.hand[i] === pickedName);
      if (!stillEligible) return ablehnen();

      if (await castLearningSpell(engine, pi, heroIdx, hero, pickedName, abilityZoneSlot, triggeringName, hs, abilityZoneKind, ausVorrat, ausVorrat ? -1 : result.handIndex) !== 'abgebrochen') return;
      if (engine.isCpuPlayer(pi) || engine._inMctsSim || engine._fastMode) return ablehnen();
      }
    },
  },
};
