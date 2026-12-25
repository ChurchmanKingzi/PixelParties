// ═══════════════════════════════════════════
//  CARD EFFECT: "Demon's Gate"
//  Creature (Summoning Magic Lv3, 250 HP)
//
//  "You may once per turn use a Destruction or Decay Magic Spell from
//   your hand as an additional Action with this Creature as if it had
//   Destruction Magic 3 or Decay Magic 3."
//
//  Demon's Gate is the canonical "Creature casts a Spell" source:
//
//   • In-hand Normal-subtype Destruction or Decay Magic Spells are
//     eligible — any level. The Spell's normal school / level / hero-
//     state requirements are bypassed (the Creature is the caster).
//
//   • The Spell scales as if its school is Lv3. Phoenix Tackle → 300
//     damage, Burning Finger → 200, Draw → "you 6 / opp 3", Slow →
//     4 forced discards, Venom Infusion → unhealable Poison, The
//     Warlord's Bite → 4 Poison stacks, Fire Bolts → enhanced mode
//     auto-eligible. Implemented engine-side via
//     `gs._castSchoolOverride` consumed by
//     `engine.effectiveSchoolLevelForCaster(school, pi, heroIdx)`.
//     Performance on the host hero does NOT stack on top — the
//     override IS the final level the Spell sees.
//
//   • Caster identity for animations, recoil, and retaliation is
//     Demon's Gate itself:
//       – `_spellCasterOverride` re-anchors caster-side animations
//         (beams / projectiles / rams) on Demon's Gate's support slot.
//       – `_spellCasterCreature` rewrites the damage source presented
//         to surprise / `afterDamage` reaction windows so Booby Trap
//         + Fireshield's `isCreatureSource` returns true and their
//         recoil hits Demon's Gate (not the host hero).
//       – Recoil-style ctx patches redirect `dealDamage(castingHero, …)`
//         (Phoenix Tackle, Fire Bolts) to `actionDealCreatureDamage`
//         on Demon's Gate. Same patch shape as Skeleton Priest.
//
//   • Cancelling out of the Spell's target prompt does NOT consume
//     Demon's Gate's once-per-turn slot — the cost is "paid" only on
//     commit (the player can pick a different Spell, or wait until
//     next turn).
//
//   • ★ Ruling Al (QA-Welle 1, Nr. 34): Wählbar sind Destruction- UND Decay-
//     Magic-Spells der Untertypen Normal, ATTACHMENT und AREA (wie bisher
//     keine Reaction/Surprise). AUSGENOMMEN sind Attachments, die an „the
//     user" angelegt werden (Skript-Marke `attachesToUser: true` — Gathering
//     Storm, Intrude): sie brauchen einen Helden als Wirker, hier wäre es eine
//     Kreatur. Alle anderen Attachments suchen sich ihren Wirt selbst (Zielwahl
//     wie bei jedem Spell, `attachToHero`), Areas legen sich per `placeArea`.
//     Legt sich der Spell selbst aufs Brett (`gs._spellPlacedOnBoard`), verlässt
//     die Handkarte nur die Hand — sie geht NICHT zusätzlich in die Ablage.
//     Karten ohne Skript (noch nicht umgesetzte Areas/Attachments) sind für die
//     neuen Untertypen nicht wählbar (sie würden nichts bewirken und den Spell
//     verbrauchen).
//   • Reaction and Surprise subtypes stay excluded (Reactions can't be
//     played proactively; Surprises are set face-down, not cast).
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');
const { loadCardEffect } = require('./_loader');
const { mitEigenerAufloesung } = require('./_hand-resolve');

const { rueckstossAufKreatur } = require('./_kreatur-wirker-shared');

const CARD_NAME = "Demon's Gate";
const AS_IF_SCHOOL_LEVEL = 3;

/** Untertypen, die das Tor wirken darf (Ruling Al, Nr. 34): Normal + Attachment + Area; Reaction/Surprise nie. */
const ERLAUBTE_UNTERTYPEN = new Set(['normal', 'attachment', 'area']);

/**
 * Darf das Tor diesen Spell (Kartendaten `cd`) wirken? Untertyp + Zusatzregeln der neuen Untertypen:
 * Attachments an „the user" (`attachesToUser`) scheiden aus; Attachments/Areas brauchen ein Skript mit `onPlay`.
 */
function untertypErlaubt(cd, script) {
  const sub = (cd.subtype || '').toLowerCase();
  if (!ERLAUBTE_UNTERTYPEN.has(sub)) return false;
  if (sub === 'normal') return true;
  if (typeof script?.hooks?.onPlay !== 'function') return false;
  if (sub === 'attachment' && script.attachesToUser) return false;
  return true;
}

/** Spells in this player's hand eligible for Demon's Gate's cast.
 *
 *  Demon's Gate's "as if Destruction Magic 3 or Decay Magic 3" override
 *  only waives the school / level requirement — it does NOT bypass a
 *  Spell's own play conditions. Flame Avalanche's "must be the first
 *  damage of the turn" gate (and any future per-Spell precondition
 *  declared via `spellPlayCondition`) must still apply, otherwise
 *  Demon's Gate would unlock Spells the player couldn't legally cast
 *  even with the schools met.
 */
function eligibleHandIndices(engine, ps, pi, vorrat = false, wirker = null) {
  const cardDB = engine._getCardDB();
  const out = [];
  // ★ 12.11. (Vorgabe: Effekte, die Karten aus der Hand BENUTZEN, greifen auch auf Crestinas Extra-Hand zu): `vorrat` = dieselbe Pruefung fuer die Plaetze in Crestinas Vorrat.
  const liste = vorrat ? (engine.isCreationZoneUsable(pi) ? (ps.creationZone || []) : []) : (ps.hand || []);
  for (let i = 0; i < liste.length; i++) {
    const name = liste[i];
    const cd = cardDB[name];
    if (!cd) continue;
    if (engine.handEinsatzGesperrt(pi, name)) continue;   // Hand-Spielsperre (Knight of Kings [W], You are the Chosen One!!!)
    if (cd.cardType !== 'Spell') continue;
    // Als Fix (Al 27.10.): eine Area als Zusatzaktion ist ein SPIELEN einer Area — Reality Crack („cannot play another Area") / Shipwrecked UND Area-Fassungsvermoegen (Limit 1, Spatial Crevice 3 VERSCHIEDENE,
    // keine Dublette): das Tor raeumt nichts ab. Bisher fragte es weder das eine noch das andere — eine zweite Area lag danach neben der ersten.
    if (engine.areaKarteGesperrt(cd, pi, { kapazitaet: true })) continue;
    const script = loadCardEffect(name);
    if (!untertypErlaubt(cd, script)) continue;
    const isDestructionOrDecay =
      cd.spellSchool1 === 'Destruction Magic' || cd.spellSchool2 === 'Destruction Magic'
      || cd.spellSchool1 === 'Decay Magic'     || cd.spellSchool2 === 'Decay Magic';
    if (!isDestructionOrDecay) continue;
    // Per-Spell play condition (Flame Avalanche "must be first damage",
    // Disruption Ray opp-must-have-targets, Cold Coffin pollution
    // pre-cost, etc.). Defensive try/catch — a buggy condition shouldn't
    // crash the picker; we just treat it as ineligible.
    if (typeof script?.spellPlayCondition === 'function') {
      let ok = false;
      try { ok = engine.spielbedingungErfuellt(script, pi, true); }
      catch { ok = false; }
      if (!ok) continue;
    }
    // ★ 14.12.2026 („Prüf einmal alle separaten Spellcasting-Wege!"): nur Schule/Stufe ersetzt das Tor — Einmal pro Spiel (Divine Gift), Namenssperren (Divine Gift of Creation), Thalia, Friendship,
    // Rioting Village, Silence … und Duigno/Mission („as an additional Action") gelten wie beim Handspiel (`effektGussErlaubt`, Kreatur als Wirker).
    if (wirker && !engine.effektGussErlaubt(pi, wirker.heroIdx, name, { heroOwner: wirker.feld, kreatur: true, alsZusatzaktion: true })) continue;
    out.push(i);
  }
  return out;
}

module.exports = {
  activeIn: ['support'],
  creatureEffect: true,

  canActivateCreatureEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const ps = engine.gs.players[pi];
    if (!ps) return false;
    // Spielgestalter-Entscheidung 17.11.2026 (G-01): "as an additional Action" ist eine Aktion — unter der Aktionssperre (Overflowing Chalice, Kents Negativ-Gold-Sperre: `areActionsBlocked`) nicht wirkbar.
    if (engine.areActionsBlocked(pi)) return false;
    const wirker = ctx.card ? { heroIdx: ctx.card.heroIdx, feld: engine.physicalSide(ctx.card) } : null;
    return eligibleHandIndices(engine, ps, pi, false, wirker).length > 0 || eligibleHandIndices(engine, ps, pi, true, wirker).length > 0;
  },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const gateInst = ctx.card;
    if (!gateInst) return false;
    const heroIdx = gateInst.heroIdx;
    const ps = gs.players[pi];
    if (!ps) return false;
    if (engine.areActionsBlocked(pi)) return false;   // zweite Absicherung (Sperre nach dem Angebot gesetzt): Einmal-Stempel bleibt frei
    // Styx 28.9.: Wirtsheld = Held der Spalte auf der BRETTSEITE der
    // Kreatur (seitenfremd beschworen: liegt auf B, gehoert A). Wirkt fuer
    // `pi`; die fluechtige Spell-Instanz traegt die Brettseite als
    // `heroOwner` (→ `ctx.cardHeroOwner`/`attachedHero`).
    const feld = engine.physicalSide(gateInst);
    const castingHero = gs.players[feld]?.heroes?.[heroIdx] || null;

    const eligibleIdx = eligibleHandIndices(engine, ps, pi, false, { heroIdx, feld });
    const eligibleVorrat = eligibleHandIndices(engine, ps, pi, true, { heroIdx, feld });
    if (eligibleIdx.length === 0 && eligibleVorrat.length === 0) return false;

    // ── Step 1: in-hand pick (handPick, not gallery) ──
    // Per the project's "handPick over gallery" rule, any pick from the
    // player's own hand must use the in-place handPick prompt.
    const result = await engine.promptGeneric(pi, {
      type: 'handPick',
      title: CARD_NAME,
      description: 'Choose a Destruction or Decay Magic Spell to cast through Demon’s Gate (as if it had Destruction Magic 3 or Decay Magic 3).',
      eligibleIndices: eligibleIdx,
      creationEligibleIndices: eligibleVorrat,
      minSelect: 1,
      maxSelect: 1,
      cancellable: true,
      confirmLabel: '🔥 Cast!',
      // Einsatz-Pick, kein Mulligan (18.8.). Ohne diesen Marker wies
      // der generische CPU-Handler dem Gate die SCHLECHTESTE Karte zu
      // — er ist fuer Abwurf gebaut und sortiert aufsteigend. Mit ihm
      // laeuft die Wahl ueber `tutorPickRules['Demon’s Gate→<Spell>']`
      // und MCTS. Betrifft nur die CPU; menschliche Zuege unveraendert.
      pickIntent: 'use',
    });
    if (!result || result.cancelled
        || !Array.isArray(result.selectedCards)
        || result.selectedCards.length === 0) {
      return false; // No commitment yet — HOPT not consumed.
    }
    const pick = result.selectedCards[0];
    const handIndex = pick.handIndex;
    const spellName = pick.cardName;
    const ausVorrat = !!pick.fromCreation;

    // Defensive: re-verify the pick.
    if (typeof handIndex !== 'number') return false;
    if (ausVorrat ? (!eligibleVorrat.includes(handIndex) || (ps.creationZone || [])[handIndex] !== spellName) : ps.hand[handIndex] !== spellName) return false;
    const cardDB = engine._getCardDB();
    const cd = cardDB[spellName];
    if (!cd || cd.cardType !== 'Spell') return false;
    if (!untertypErlaubt(cd, loadCardEffect(spellName))) return false;
    const school = (cd.spellSchool1 === 'Destruction Magic' || cd.spellSchool2 === 'Destruction Magic')
      ? 'Destruction Magic'
      : (cd.spellSchool1 === 'Decay Magic' || cd.spellSchool2 === 'Decay Magic')
        ? 'Decay Magic'
        : null;
    if (!school) return false;

    // ── Step 2: set engine overrides for the duration of the cast ──
    // Animation override (host-hero-anchored caster events re-anchor on
    // Demon's Gate's support slot) — same hook Wolflesia / Skeleton
    // Priest use.
    const prevCasterOverride = gs._spellCasterOverride;
    gs._spellCasterOverride = {
      owner: gateInst.owner,
      heroIdx: gateInst.heroIdx,
      zoneSlot: gateInst.zoneSlot,
    };
    // Source-rewrite override — surprise / afterDamage / Fireshield
    // treat Demon's Gate as the attacker so recoil routes here.
    const prevCasterCreature = gs._spellCasterCreature;
    gs._spellCasterCreature = gateInst;
    // School-level scaling override — Phoenix Tackle's 100/200/300,
    // Slow's 2/3/4, Venom Infusion's Lv3 gate, etc. all see Lv3 for
    // whichever school the Spell belongs to.
    const prevSchoolOverride = gs._castSchoolOverride;
    gs._castSchoolOverride = { [school]: AS_IF_SCHOOL_LEVEL };

    // Track an in-hand instance of the Spell so its onPlay sees a
    // typical-shaped ctx (host hero idx + 'hand' zone). The Spell will
    // never be physically in a "real" hand index from the engine's
    // perspective — we treat the activation as a one-shot cast.
    const spellInst = engine._trackCard(spellName, pi, 'hand', heroIdx, -1);
    spellInst.turnPlayed = gs.turn || 0;
    if (feld !== pi) spellInst.heroOwner = feld;
    // Gestohlene Handkarte: Area/Attachment bleibt Eigentum ihres Besitzers (Ablage dort) — wie `doPlaySpell` (W63c).
    if (!ausVorrat) { const _hk = engine._handCardPileOwner(pi, spellName, handIndex); if (_hk !== pi) spellInst.originalOwner = _hk; }

    // Build the cast ctx and patch self-targeting helpers so anything
    // the Spell would do to "the casting hero" (Phoenix Tackle's
    // recoil, Fire Bolts' recoil, healing self) lands on Demon's Gate
    // instead. Mirrors Skeleton Priest's pattern.
    const spellCtx = engine._createContext(spellInst, {
      playedCard: spellInst, cardName: spellName, zone: 'hand',
      heroIdx,
      _onlyCard: spellInst, _skipReactionCheck: true,
      _viaDemonsGate: true,
    });
    // Alles, was der Spell „dem zaubernden Helden" antun würde (Rückstoß, Selbstheilung), trifft die Kreatur — ein vom Spieler als ZIEL gewählter Wirtsheld nicht.
    rueckstossAufKreatur(engine, spellCtx, { spellInst, kreatur: gateInst, held: castingHero, seite: feld, heroIdx, pi });

    // Reset the cancel flag so we can detect a fresh cancellation
    // inside this nested cast (Phoenix Tackle's target prompt etc.).
    const prevCancelled = gs._spellCancelled;
    gs._spellCancelled = false;
    const rahmen = engine.innererGuss(pi, spellName, { heroOwner: feld });   // Nachbereitung wie bei jedem Guss: eine Negation bleibt nicht liegen, Einmal-Limits, Calm Diatribe … (Wirker ist die Creature: kein Hero)
    // Legt sich der Spell selbst aufs Brett (Area: `placeArea`, Attachment: `placeAttachment`), stempelt er `gs._spellPlacedOnBoard` —
    // der Stempel gehört DIESEM Guss (Muster `_castSpellImmediately`): äußeren Stand retten, eigenen auswerten.
    const placedVorher = gs._spellPlacedOnBoard;
    delete gs._spellPlacedOnBoard;
    // Ein Attachment, das das Tor wirkt, ist ein Sofort-Guss („as an additional Action"): kein Drop-Hinweis, der Wirker (die Kreatur) ist nicht der Wirt —
    // `_immediateActionContext` lässt den Spieler den Wirt wählen (`preferCaster` entfällt) und gibt Curse die weite Zielliste (Muster `_castSpellImmediately`).
    // Nur für Attachments gesetzt: die Normal-Spells des Tors (Fire Bolts …) laufen unverändert.
    if ((cd.subtype || '').toLowerCase() === 'attachment') gs._immediateActionContext = true;

    // ★ Spielgestalter 14.12.2026 („schon am Start verbuchen"): unter Mission of the Light Brigade geht die Ladung dieses Gusses JETZT (vor Kette und Wirkung); ein Abbruch gibt sie zurück.
    const _ladung = engine.zusatzaktionVorbuchen(pi);
    let castError = null, limitBleibt = false;
    let platzDanach = -1;   // Platz der gewirkten Karte nach dem Guss
    try {
      const script = loadCardEffect(spellName);
      // ★ Spielgestalter-Entscheidung 17.11.2026 („performs/casts" = „plays", `engine.performKettenfenster`): der von der KREATUR gewirkte Spell öffnet dasselbe Kettenfenster wie ein normal gespielter
      // (Silence, The Master's Plan [aus der Hand], …); Wirker ist die Kreatur (`trotzStatus`: kein Helden-Wirker). Negiert: der Rumpf läuft nie; der Spell gilt als gespielt und geht (wie sonst) in die Ablage.
      const _pk = await engine.performKettenfenster({ cardName: spellName, pi, heroIdx, heroOwner: feld, ausHand: true, trotzStatus: true, kreaturWirkt: true });
      if (!_pk.negated && typeof script?.hooks?.onPlay === 'function') {
        // Die Karte liegt noch auf der Hand, ist aber keine wählbare Handkarte mehr (sonst zahlt Kitsune Transformation sich selbst).
        platzDanach = await mitEigenerAufloesung(ps, spellName, handIndex, ausVorrat, () => script.hooks.onPlay(spellCtx));
      } else {
        platzDanach = handIndex;
      }
      limitBleibt = !!_pk.kette?.negatedLimitBleibt;
      if (gs._spellCancelled !== true) await rahmen.negiertMelden({ kette: _pk, ausHand: true });
    } catch (err) {
      castError = err;
      console.error(`[Demon's Gate] spell '${spellName}' onPlay threw:`, err.message);
    }

    const cancelled = gs._spellCancelled === true;
    const aufsBrett = !!gs._spellPlacedOnBoard && !cancelled && !castError;
    if (placedVorher) gs._spellPlacedOnBoard = true; else delete gs._spellPlacedOnBoard;
    // Restore flags so we don't leak this cast's state into any outer
    // flow / next spell.
    gs._spellCancelled = prevCancelled;
    rahmen.ende({ abgebrochen: cancelled || !!castError });
    if (prevCasterOverride === undefined) delete gs._spellCasterOverride;
    else gs._spellCasterOverride = prevCasterOverride;
    if (prevCasterCreature === undefined) delete gs._spellCasterCreature;
    else gs._spellCasterCreature = prevCasterCreature;
    if (prevSchoolOverride === undefined) delete gs._castSchoolOverride;
    else gs._castSchoolOverride = prevSchoolOverride;
    // Eine Area ist die Spell-Instanz selbst (zone 'area') — nicht abräumen, wenn sie aufs Brett gegangen ist.
    if (!(aufsBrett && spellInst.zone === 'area')) rahmen.austragen(spellInst);

    // Cancelled prompt or thrown cast → no cost paid, no HOPT burned.
    // Spell stays in hand at its original index (we never spliced it).
    if (cancelled || castError) {
      engine.zusatzaktionErstatten(_ladung);   // 14.12.2026: die vorgebuchte Mission-Ladung zurück
      engine.sync();
      return false;
    }

    // ── Step 3: commit. Spell moves from hand → discard. ──
    // Re-find the actual index (downstream listeners might have
    // shifted the hand — paranoid lookup mirrors Skeleton Priest).
    const finalIdx = (ausVorrat ? (ps.creationZone || []) : ps.hand)[platzDanach] === spellName ? platzDanach
      : ausVorrat ? (ps.creationZone || []).indexOf(spellName) : ps.hand.indexOf(spellName);
    const gateQuelle = ausVorrat && finalIdx >= 0 ? { liste: ps.creationZone, ausVorrat: true, idx: finalIdx } : null;
    if (finalIdx >= 0 && aufsBrett) {
      // Area/Attachment hat sich selbst aufs Brett gelegt: die Karte verlässt nur die Hand (Flug/Landung zeigt das Brett), KEIN Ablagestapel.
      if (gateQuelle) engine.rxNimm(ps, gateQuelle); else {
        engine.takeFromPileSync(ps, 'hand', finalIdx);
        engine.handKartenBesitzerPs(ps, spellName);   // Herkunftsbuch der gestohlenen Handkarte abschließen
      }
    } else if (finalIdx >= 0) {
      // Hand→discard flight (zone-anchored play_pile_transfer before
      // the splice, per the project's "Removing a chosen board card"
      // rule applied to hand→pile movement — the diff animator would
      // otherwise pick the leftmost copy if the hand had duplicates).
      engine._broadcastEvent('play_pile_transfer', {
        owner: pi, cardName: spellName,
        from: ausVorrat ? 'creation' : 'hand', to: 'discard',
        fromHandIdx: finalIdx,
        // `asPlay: 'sole'` — einziges Play-Signal dieser Karte.
        // Als Verdachtsfall "Destruction-Spells mit 0% Cast-Rate": der
        // Cast lief real (2989 Demon's-Gate-Aktivierungen in 1360
        // Spielen), tauchte im Report aber mit plays 0 auf. Grund: der
        // Gate castet mit `script.hooks.onPlay(spellCtx)` DIREKT und
        // umgeht damit die Spell-Pipeline — `afterSpellResolved` feuert
        // nie, und über diesen Hook zählt der Recorder Spells sonst.
        // Der Transfer war schon da, trug aber keinen Marker. 'sole'
        // statt `true`, weil `true` Spell/Attack bewusst überspringt
        // (Doppelzählung mit afterSpellResolved) — die hier gibt es
        // gerade NICHT.
        asPlay: 'sole',
      });
      if (gateQuelle) { engine.rxNimm(ps, gateQuelle); engine.legeInStapel(ps, 'discard', spellName); }
      else {
        engine.takeFromPileSync(ps, 'hand', finalIdx);
        engine.legeInStapel(engine.handKartenBesitzerPs(ps, spellName), 'discard', spellName);   // W3/W5a: Stapel des permanenten Besitzers
      }
    }

    // ★ 14.12.2026: der Spell ist ein GESPIELTER Spell als Zusatzaktion (wie Chaorc Friendly Fireballer, W36a): Einmal pro Spiel/Thalia verbraucht, gezaehlt und als Aktion gemeldet.
    if (!limitBleibt) engine.effektGussVerbuchen(pi, spellName);
    await engine.zaehleAlsArt('spell', { pi, heroIdx, heroOwner: feld, name: spellName, karte: true });
    await engine.meldeGussAlsAktion(pi, heroIdx, spellName, { ...(feld !== pi ? { heroOwner: feld } : {}), ladung: _ladung });

    engine.log('demons_gate_cast', {
      player: ps.username, spell: spellName, school,
      asIfLevel: AS_IF_SCHOOL_LEVEL,
    });
    engine.sync();
    await rahmen.folgen();
    return true;
  },
};
