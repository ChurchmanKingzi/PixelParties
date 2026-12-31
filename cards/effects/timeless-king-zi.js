// ═══════════════════════════════════════════
//  CARD EFFECT: "Timeless King Zi"
//  Hero (HP 400 / ATK 40, Magic Arts + Trade)
//
//  "You may spend your Action to reveal 3 Spells
//   with different names whose total levels do not
//   exceed 6 from your deck. Your opponent chooses
//   1 of them. This Hero immediately performs that
//   Spell, regardless of its level, if possible.
//   Delete the other Spells."
//
//  FLOW
//  ────
//   1. canActivateHeroEffect: a valid pick must
//      EXIST — ≥3 different-named Spells in deck
//      and the 3 SMALLEST distinct-name levels sum
//      ≤ 6 (3 smallest = minimum achievable sum, so
//      if that's > 6 no legal trio exists).
//   2. `cardGalleryMulti` over every unique-named
//      deck Spell (Surprises & Reactions excluded —
//      a Hero can't perform those on demand).
//      `validCounts:[3]` → Confirm only
//      at exactly 3; `maxBudget:6` + `costKey:level`
//      → any Spell that would push the running
//      level total past 6 greys out, and a 4th
//      pick is impossible. Clicking a selected
//      Spell deselects it. `hideCostUI` hides the
//      gold-flavoured budget chrome (this budget is
//      "levels", not gold).
//   3. Reveal the 3 in the centre (Birthday-Present
//      pattern: fly in one-by-one, flip, hold) and
//      let the OPPONENT click one
//      (`birthdayPresentPick`).
//   4. `timeless_king_reveal_clear`: the 2 non-
//      chosen Spells fly one-by-one to the
//      activator's Deleted pile; the chosen Spell
//      grows large and slowly vanishes as it's cast.
//   5. Zi performs the chosen Spell IGNORING its
//      level — direct runHooks('onPlay') sub-cast
//      (Chaos Magic / Victory Phoenix pattern;
//      bypasses validateActionPlay so level / spell-
//      school are irrelevant). "if possible": only
//      if Zi is alive & not CC'd. Performed Spell →
//      discard (normal cast disposition). The other
//      2 → DELETED pile per the card text.
//
//  ACTION COST: `heroEffectActionCost: true` — the
//  server consumes Zi's Action slot. Returning
//  `false` from onHeroEffect (player cancelled the
//  gallery) makes the server refund it.
// ═══════════════════════════════════════════

const { hasCardType, baseCardName } = require('./_hooks');
const { loadCardEffect } = require('./_loader');

const CARD_NAME = 'Timeless King Zi';
const PICK_COUNT = 3;
const MAX_TOTAL_LEVEL = 6;
const REVEAL_ANIM_MS = 600 + (PICK_COUNT * 250) + 600 + 200; // matches Birthday Present

/** Spell level as a number (missing/null level → 0). */
function spellLevel(cd, engine, pi) {
  if (!cd || typeof cd.level !== 'number') return 0; // stufe-ok: Zahlenprüfung (hat die Karte überhaupt eine Stufe?), keine Stufenlesung
  return engine ? engine.spellStufeUeberall(cd, pi, 'deck') : cd.level;   // 16.12.: aktuelle Stufe (Castle of the Light Brigade & Co.) // stufe-ok: Rückfall ohne Engine (alle Spielaufrufer reichen sie)
}

/** Unique-by-name Spells in `pi`'s deck → [{ name, level }] (sorted). */
function uniqueDeckSpells(engine, pi) {
  const ps = engine.gs.players[pi];
  if (!ps) return [];
  const cardDB = engine._getCardDB();
  const seen = new Set();
  const out = [];
  for (const name of (ps.mainDeck || [])) {
    if (seen.has(baseCardName(name))) continue;
    const cd = cardDB[name];
    if (!cd || !hasCardType(cd, 'Spell')) continue;
    // Surprises and Reactions can't be "performed" on demand by a Hero
    // — exclude them from the pool entirely.
    const sub = cd.subtype || '';
    if (sub === 'Surprise' || sub === 'Reaction') continue;
    seen.add(baseCardName(name));
    out.push({ name, level: spellLevel(cd, engine, pi) });
  }
  out.sort((a, b) => a.name.localeCompare(b.name));
  return out;
}

/**
 * Offensive = direct-damage Spell. Destruction Magic is the game's
 * damage school — the same proxy Zi's opponent-pick heuristic already
 * uses for "damage at us". (Reusing the existing criterion rather than
 * inventing a new one.)
 */
function isOffensiveSpell(cd) {
  return !!cd && (cd.spellSchool1 === 'Destruction Magic'
    || cd.spellSchool2 === 'Destruction Magic');
}

/**
 * Spells the ACTIVATOR may reveal. Identical to `uniqueDeckSpells`,
 * EXCEPT: when the CPU activates Zi while its opponent still holds
 * game-start turn-1 full protection (`gs.firstTurnProtectedPlayer ===
 * oppIdx`), every offensive Spell Zi could perform is wasted (the
 * shielded opponent takes no damage). Per user spec the CPU must then
 * treat ONLY non-offensive Spells as eligible — and if that leaves no
 * legal trio, Zi simply isn't usable turn 1 (canActivate returns
 * false). CPU-only: a human activator may still knowingly reveal
 * anything (the card's wording is unchanged for them).
 */
function activatorEligibleSpells(engine, pi) {
  const all = uniqueDeckSpells(engine, pi);
  const gs = engine.gs;
  const oppIdx = engine.opponentOf(pi);
  const cpuTurnOneShielded = pi === engine._cpuPlayerIdx
    && gs.firstTurnProtectedPlayer === oppIdx;
  if (!cpuTurnOneShielded) return all;
  const cardDB = engine._getCardDB();
  return all.filter(s => !isOffensiveSpell(cardDB[s.name]));
}

/** Does ANY trio of different-named deck Spells total ≤ 6? */
function hasLegalTrio(spells) {
  if (spells.length < PICK_COUNT) return false;
  const lowest3 = spells.map(s => s.level).sort((a, b) => a - b).slice(0, PICK_COUNT); // stufe-ok: Eintrag trägt schon die aktuelle Stufe (`spellLevel`)
  return lowest3.reduce((a, b) => a + b, 0) <= MAX_TOTAL_LEVEL;
}

module.exports = {
  heroEffect: true,
  // Spends Zi's Action (server-side action-economy in doActivateHeroEffect).
  heroEffectActionCost: true,

  // Fester CPU-Bonus fuer Effekte, die Aktionen herausschummeln (Als Auftrag 5.10., `_cpu.js`).
  cpuMeta: { cheatsActions: true },

  /**
   * CPU response for the OPPONENT-pick step (`birthdayPresentPick`).
   * When the human casts Zi, the CPU is the opponent and must choose
   * which of the 3 revealed Spells Zi performs — AT the CPU. The
   * engine default just picks `cards[0]` (the bug: "always the first").
   * Instead choose the LEAST damaging Spell for the CPU to suffer.
   *
   * Heuristic (no per-option simulation — that's MCTS-rollout territory
   * and unsafe inside a live prompt): Zi's whole mechanic caps the
   * trio's total level at 6 precisely because Spell LEVEL is the power
   * proxy, so prefer the lowest level. Tiebreak: among equal levels
   * prefer a non-Destruction-Magic Spell (Destruction = direct damage
   * at us), then alphabetical for determinism.
   *
   * Only handles THIS prompt; returns undefined for anything else so
   * the engine's default handling (incl. the activator-side
   * cardGalleryMulti when a CPU casts Zi) is untouched.
   */
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'generic') return undefined;
    if (promptData?.type !== 'birthdayPresentPick') return undefined;
    if (promptData?.title !== CARD_NAME) return undefined;
    const names = (promptData.cards || [])
      .map(c => (typeof c === 'string' ? c : c?.name))
      .filter(Boolean);
    if (names.length === 0) return undefined;

    // Wertbasierter Pick (Als Auftrag: Wert ≠ Level): Minimiere den
    // SITUATIVEN Wert der Karte aus Sicht des CASTERS (dessen Profil,
    // Cluster-/Standing-Deltas, Caster-Deltas via Zi) — der Gegner
    // gibt Zi das für ZI schwächste Angebot. Fällt ohne CPU-Brain
    // (menuOwnerIdx fehlt / Estimate nicht installiert) auf die alte
    // Level-Heuristik zurück.
    if (typeof engine._cpuEstimateHandValue === 'function'
        && typeof promptData.menuOwnerIdx === 'number') {
      let bestN = names[0];
      let bestV = Infinity;
      for (const n of names) {
        let v;
        try { v = engine._cpuEstimateHandValue(promptData.menuOwnerIdx, n); } catch { v = null; }
        if (typeof v === 'number' && v < bestV) { bestV = v; bestN = n; }
      }
      if (bestV < Infinity) return { cardName: bestN };
    }
    const cardDB = engine._getCardDB();
    const scoreOf = (n) => {
      const cd = cardDB[n] || {};
      const lvl = spellLevel(cd, engine, engine._cpuPlayerIdx);   // aktuelle Stufe im Deck
      const isDmg = isOffensiveSpell(cd) ? 1 : 0;
      return [lvl, isDmg, n];
    };
    let best = names[0];
    let bestS = scoreOf(best);
    for (let i = 1; i < names.length; i++) {
      const s = scoreOf(names[i]);
      const better = s[0] < bestS[0]
        || (s[0] === bestS[0] && (s[1] < bestS[1]
          || (s[1] === bestS[1] && s[2] < bestS[2])));
      if (better) { best = names[i]; bestS = s; }
    }
    return { cardName: best };
  },

  canActivateHeroEffect(ctx) {
    const hero = ctx.attachedHero;
    const pi = ctx.cardOwner;
    if (!hero?.name || hero.hp <= 0) return false;
    if (!ctx._engine.pileOutAllowed(pi, 'deck', { sourceOwner: pi })) return false;   // Knight of Kings [B]: nichts darf das Deck verlassen
    return hasLegalTrio(activatorEligibleSpells(ctx._engine, pi));
  },

  /**
   * ★ Spielgestalter-Entscheidung 17.11.2026 (ZI-03): Zis Kartentext („You may spend your Action to …") nennt KEINE Einmal-pro-Zug-Grenze — nur die Aktion begrenzt ihn (mit einer
   * Zusatzaktion darf Zi also mehrfach wirken). Die Engine-Rundensperre fuer aktive Heldeneffekte entfaellt deshalb: `ctx._skipHeroEffectHopt` im Erfolgsweg (Kassaran-/Sett-Muster) und hier
   * `false` — eine NEGIERTE Aktivierung stempelt keine Rundensperre (die Aktion ist bezahlt, mehr gibt es nicht zu buchen). Dajan, Champion und Omikron schreiben „once per turn" und bleiben gesperrt.
   */
  stempelNegierteAktivierung() { return false; },

  async onHeroEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const ps = gs.players[pi];
    const oppIdx = engine.opponentOf(pi);
    const oppPs = gs.players[oppIdx];
    const heroIdx = ctx.cardHeroIdx;
    if (!ps || !oppPs) return false;
    ctx._skipHeroEffectHopt = true;   // keine Engine-Rundensperre (siehe `stempelNegierteAktivierung`); Abbruch (`false`) erstattet die Aktion weiterhin

    const spells = activatorEligibleSpells(engine, pi);
    if (!hasLegalTrio(spells) || !engine.pileOutAllowed(pi, 'deck', { sourceOwner: pi })) return false; // defensive (gated by canActivate)

    // ── Step 1: activator picks exactly 3 (Σlevel ≤ 6) ──
    const result = await engine.promptGeneric(pi, {
      type: 'cardGalleryMulti',
      menuSource: 'Timeless King Zi',
      cards: spells, // [{ name, level }] — level is the budget cost
      validCounts: [PICK_COUNT],
      maxBudget: MAX_TOTAL_LEVEL,
      costKey: 'level',
      hideCostUI: true,
      title: CARD_NAME,
      description: 'Reveal 3 different Spells from your deck whose total levels are 6 or less. Your opponent picks 1 for this Hero to perform; the other 2 are deleted.',
      confirmLabel: '⏳ Reveal!',
      confirmClass: 'btn-success',
      cancellable: true,
    });
    if (!result || result.cancelled || !Array.isArray(result.selectedCards)) {
      return false; // cancelled → server refunds the Action
    }

    // Defensive validation (mirror Magic Lamp): exactly 3 distinct
    // gallery names, all Spells, total level ≤ 6.
    const cardDB = engine._getCardDB();
    const galleryNames = new Set(spells.map(s => s.name));
    const chosen = [];
    const chosenSet = new Set();
    for (const name of result.selectedCards) {
      if (typeof name !== 'string' || !galleryNames.has(name) || chosenSet.has(name)) continue;
      chosenSet.add(name);
      chosen.push(name);
    }
    const totalLvl = chosen.reduce((s, n) => s + spellLevel(cardDB[n], engine, pi), 0);
    if (chosen.length !== PICK_COUNT || totalLvl > MAX_TOTAL_LEVEL) {
      engine.log('timeless_king_zi_invalid_pick', {
        player: ps.username, sent: result.selectedCards, accepted: chosen, totalLvl,
      });
      return false;
    }

    // Zi's resolution is a long, deliberate sequence (reveal animation
    // + opponent pick + reveal-clear + the performed sub-cast). On the
    // CPU's own turn that wall-clock can push past the live-turn
    // deadline; the runHooks deadline check would then throw mid-
    // sub-cast and force-end Zi's performed Spell. Grant that
    // intentional animation/sub-cast time back to the budget so Zi
    // resolves fully (the rest of the turn stays bounded by the
    // extended deadline; MAX_HOOKS_PER_TURN still guards a runaway).
    engine.extendCpuTurnDeadline?.(REVEAL_ANIM_MS + 6000);

    // ── Step 2: remove one copy of each chosen Spell from the deck ──
    for (const name of chosen) {
      await engine.takeFromPile(ps, 'deck', name, { source: CARD_NAME, shuffle: name === chosen[chosen.length - 1] });   // im Deck gesucht: danach EINMAL gemischt (Q176)   // v820: Stapel-Schicht
    }
    engine.sync();

    // ── Step 3: reveal in centre + opponent picks (Birthday Present) ──
    engine._broadcastEvent('birthday_present_reveal_start', {
      ownerIdx: pi, oppIdx, cards: chosen.slice(),
    });
    await engine._delay(REVEAL_ANIM_MS);

    const oppResult = await engine.promptGeneric(oppIdx, {
      type: 'birthdayPresentPick',
      cards: chosen.slice(),
      menuOwnerIdx: pi,
      title: CARD_NAME,
      hinweis: `Choose the Spell ${CARD_NAME} performs. The other Spells are deleted.`,   // Zeile unter den Karten
      cancellable: false,
    });
    let oppChoice;
    if (oppResult && typeof oppResult.cardName === 'string' && chosen.includes(oppResult.cardName)) {
      oppChoice = oppResult.cardName;
    } else {
      if (oppResult && oppResult.cardName) {
        engine.log('timeless_king_zi_off_list_pick', {
          player: oppPs.username, picked: oppResult.cardName, offered: chosen,
        });
      }
      oppChoice = chosen[0];
    }

    const others = (() => {
      const out = chosen.slice();
      const i = out.indexOf(oppChoice);
      if (i >= 0) out.splice(i, 1);
      return out;
    })();

    // ── Step 4: post-pick animation ──
    // The 2 non-chosen Spells fly to the activator's Deleted pile one
    // by one; the chosen Spell grows large and slowly vanishes as Zi
    // casts it. `ownerIdx` tells the client which Deleted pile is the
    // activator's. The client owns the timing/stagger.
    engine._broadcastEvent('timeless_king_reveal_clear', {
      chosen: oppChoice, ownerIdx: pi, others: others.slice(),
    });
    // Let the fly-out begin before the deleted-pile count ticks up.
    await engine._delay(950);

    // ── Step 5: delete the other 2 (state bookkeeping; the flight IS
    //    the visual) ──
    engine.legeInStapel(ps, 'deleted', others);
    // Menü-Kanal (Als Auftrag): volles Angebot + Gegnerwahl in EINEM
    // Event — der Trainings-Recorder baut daraus menus[]-Einträge
    // (Offered/Cast-Listen im Report + menuOfferRules-Lernkanal).
    engine.log('timeless_king_zi_offer', {
      player: ps.username,
      offered: [oppChoice, ...others],
      chosen: oppChoice,
    });
    engine.log('timeless_king_zi_delete', { player: ps.username, deleted: others });
    engine.sync();

    // ── Step 6: Zi performs the chosen Spell, ignoring its level ──
    // "if possible": only while Zi is alive & not crowd-controlled.
    // Styx 28.9.: Zi selbst auf der Brettseite `feld` (nicht der gleich
    // indizierte eigene Held); der Guss laeuft ueber ihn (`heroOwner`).
    const feld = ctx.cardHeroOwner ?? pi;
    const hero = ctx.attachedHero ?? gs.players[feld]?.heroes?.[heroIdx];
    // ★ Z7 (H04-17): „if possible" — ein bereits verbrauchtes „Einmal pro Spiel" (Divine Gift …)
    // lässt sich nicht noch einmal wirken; ein gewirktes stempelt (der Weg hier umgeht server.js).
    // ★ Welle 13 (Al, Q132): „Das Level wird ignoriert, alle anderen Bedingungen, etwa schon verbrauchte once-per-games oder notwendige und
    // unbezahlbare Ressourcen, führen dazu, dass der Zauber einfach fizzelt." — `kannSofortWirken` ist die EINE Prüfung des Sofort-Gusses
    // (`validateActionPlay` mit `sofortGuss`: ohne Hand und ohne Stufe, aber mit Spielbedingung `spellPlayCondition`, Einmal-Grenzen,
    // Pflichtziel, Heldensperren, Spell-Sperren, Pile-/Hand-/Such-/Ziehsperren). Fällt sie durch, zeigt Zi das Fizzeln (kein Effekt, keine
    // Kosten ohne Wirkung); der Zauber geht wie ein verpuffter Guss in die Ablage.
    const heldOk = hero?.name && hero.hp > 0
      && !hero.statuses?.frozen && !hero.statuses?.stunned && !hero.statuses?.negated;
    const canPerform = !!heldOk && engine.kannSofortWirken(pi, heroIdx, oppChoice, feld);
    if (heldOk && !canPerform) {
      engine.log('timeless_king_zi_fizzle', { player: ps.username, spell: oppChoice });
      await engine.zeigeFizzle(oppChoice, { playerIdx: pi, grund: 'cannot_cast_now' });
    }

    let _negiertGeloescht = false;   // in der Kette negiert + „delete it" (Ghostly Warning)
    let _rahmen = null;   // Nachbereitung wie bei jedem Guss (`engine.innererGuss`)
    if (canPerform) {
      engine.log('timeless_king_zi_perform', { player: ps.username, spell: oppChoice });
      // Direct runHooks('onPlay') sub-cast bypasses validateActionPlay,
      // so the Spell's level / spell-school requirements are ignored —
      // exactly "regardless of its level". Mirrors Chaos Magic /
      // Victory Phoenix Cannon (incl. resetting the spell-tracking
      // globals so Bartas-style second-casts compose).
      _rahmen = engine.innererGuss(pi, oppChoice, { heroIdx, heroOwner: feld });
      gs._immediateActionContext = true;
      const protokollZurueck = engine.eigenesZielprotokoll(oppChoice);
      gs._spellCancelled = false;   // W13 (Q132/Q129): eigener Abbruchmerker für diesen Guss
      // Zi has NO subtype restriction (unlike Chaos Magic) — the chosen
      // Spell may be an Area / Attachment that PLACES ITSELF on the
      // board. `_spellPlacedOnBoard` is the engine's canonical "this
      // Spell became a board fixture" signal (set by placeArea etc.);
      // `innererGuss` keeps it (and the outer card's) apart.
      const subInst = engine._trackCard(oppChoice, pi, 'hand', heroIdx, -1);
      if (feld !== pi) subInst.heroOwner = feld;
      let placedOnBoard = false;
      // ★ Welle 14 (Al, Q4 aus W13a): „Zis Spell soll unabbrechbar sein! Der Spell MUSS ausgeführt werden, falls möglich. Und ist das nicht
      // möglich, wandert er in den Discard." — Zielwahlen/Abfragen des Gusses sind Pflichtwahlen (`cancellable: false`; wie Learning und Copy
      // Device über `gs._forcedCommitPlayer`, auf Zi's Spieler beschränkt: Reaktionen des Gegners behalten ihren Abbruch). Die Unmöglichkeit
      // ("nicht möglich") prüft vorher `kannSofortWirken` (→ Fizzeln + Ablage, "Einmal pro Spiel" bleibt frei).
      const _zwangVorher = gs._forcedCommitPlayer;
      // „Diese Karte wird gerade gespielt" (`_currentResolvingPlayName`, wie `doPlaySpell`/`_castSpellImmediately`): Cheering Rabbit („first Attack or Spell it uses each turn") erkennt daran
      // den Wurf des Helden, Luck zaehlt einen sich selbst legenden Area-/Anhangs-Spell nur einmal.
      // ★ Spielgestalter-Entscheidung 17.11.2026 („performs" = „plays"): Zis Spell öffnet dasselbe Kettenfenster wie ein normal gespielter (Silence, Ghostly Warning, … — nicht Master's Plan/Lunar Eclipse:
      // der Spell kommt aus dem Deck, „bereitgestellt" vom Helden). Wird er negiert, löst sein Rumpf nie auf; er zählt als benutzt und geht in die Ablage (Ghostly Warning: in den Löschstapel).
      gs._forcedCommitPlayer = pi;   // auch die Kostenwahl ist Pflicht
      try { await engine.zahleAktivierungskosten(subInst); }   // „… to use this Spell" (Cold Coffin, Eraser Beam): vor dem Kettenfenster, wie beim normalen Ausspielen
      finally { if (_zwangVorher != null) gs._forcedCommitPlayer = _zwangVorher; else delete gs._forcedCommitPlayer; }
      const _pk = await engine.performKettenfenster({ cardName: oppChoice, pi, heroIdx, heroOwner: feld, ausHand: false, stufeEgal: true });
      if (_pk.negated) gs._spellNegatedByEffect = true;
      _negiertGeloescht = !!_pk.negatedToDeleted;
      engine._pushResolvingPlay(oppChoice);
      try {
        // Der Zwang gilt nur für die Auflösung des Zauberkörpers (`onPlay`), nicht für die Nachwirkungs-Haken (`afterSpellResolved`: Heldenpassive mit eigenen "may"-Abfragen).
        gs._forcedCommitPlayer = pi;
        try {
          require('./_monia-shared').neuerGuss(gs);   // W83a (Al 28.10.): der gewirkte Spell ist für Cool Rescuer Monia ein EIGENER Effekt (eigenes Angebot)
          if (!_pk.negated) await engine.runHooks('onPlay', {
            _onlyCard: subInst, playedCard: subInst,
            cardName: oppChoice, zone: 'hand', heroIdx,
            _skipReactionCheck: true,
          });
        } finally {
          if (_zwangVorher != null) gs._forcedCommitPlayer = _zwangVorher;
          else delete gs._forcedCommitPlayer;
        }
        const uniqueTargets = [];
        const seenIds = new Set();
        for (const t of (gs._spellDamageLog || [])) {
          if (!seenIds.has(t.id)) { seenIds.add(t.id); uniqueTargets.push(t); }
        }
        const _aufgeloest = !gs._spellNegatedByEffect && !gs._spellCancelled;
        if (_aufgeloest) await engine.runHooks('afterSpellResolved', {   // auch nach der Zielwahl negiert bzw. abgebrochen: nichts aufgelöst
          spellName: oppChoice, spellCardData: cardDB[oppChoice],
          heroIdx, heroOwner: feld, casterIdx: pi, damageTargets: uniqueTargets,
          isSecondCast: false, _skipReactionCheck: true,
        });
        if (_aufgeloest) await engine._meldeAusfuehrung(oppChoice, cardDB[oppChoice], pi, feld, heroIdx);   // Nasty Prank
      } catch (err) {
        console.error('[Timeless King Zi] sub-spell error:', err?.message || err);
      } finally {
        engine._popResolvingPlay();
      }
      placedOnBoard = _rahmen.verbleib().aufsBrett;
      // „Einmal pro Spiel" erst NACH dem Guss und nur, wenn er nicht abgebrochen wurde (allgemeine Regel Q129: Stempel erst nach dem Commit).
      const _abgebrochen = !!gs._spellCancelled && !gs._spellNegatedByEffect;
      // Der von Zi gewirkte Spell ist ein BENUTZTER Spell dieses Helden (W36a, wie jeder Sofort-Guss): ein Zaehlschritt je Spell, auch ganz/teil-negiert, ein Abbruch zaehlt nicht
      // (`spellsPlayedThisTurn`, `hero._wuerfeZahl`, `onEffectCountedAsArt` — Cheering Rabbit, Teleport/Teleportal/True Form/Fire Bolts „second Spell"). Gezaehlt wird NACH der Aufloesung.
      if (!_abgebrochen) await engine.zaehleAlsArt('spell', { pi, heroIdx, heroOwner: feld, name: oppChoice, karte: true });
      if (!_abgebrochen) {
        await _rahmen.negiertMelden({ kette: _pk });
        if (!_pk.kette?.negatedLimitBleibt) engine.effektGussVerbuchen(pi, oppChoice);
      }
      delete gs._spellCancelled;
      protokollZurueck();
      _rahmen.ende({ inst: placedOnBoard && subInst.zone !== 'hand' ? null : subInst, abgebrochen: _abgebrochen });

      if (placedOnBoard) {
        // Area / Attachment placed itself — it lives on the board now.
        engine.sync();
        await _rahmen.folgen();
        return true;
      }
    }

    // Normal performed Spell (resolved, not a board fixture) — or one
    // that couldn't be performed — goes to discard. Only the OTHER
    // Spells are deleted per the card text. (Ghostly Warning/Lunar Eclipse: der in der Kette negierte Spell wird gelöscht.)
    if (_negiertGeloescht) engine.legeInStapel(ps, 'deleted', oppChoice);
    else engine.legeInStapel(ps, 'discard', oppChoice);
    engine.sync();
    await _rahmen?.folgen();   // „Immediately end your turn afterwards" (Great Offensive …)
    return true;
  },
};
