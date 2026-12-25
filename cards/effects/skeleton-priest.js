// ═══════════════════════════════════════════
//  CARD EFFECT: "Skeleton Priest"
//  Creature (Summoning Magic Lv1, Skeletons) — 50 HP
//
//  You may once per turn delete a level 1 or lower Normal Destruction
//  Magic Spell from your discard pile to have this Creature use that
//  Spell as an additional Action as if it had Destruction Magic 1.
//
//  Als Ruling (Al 26.10.): „as if it had Destruction Magic 1" = die Stufe des Zaubers ist beim Priester FEST 1 (`gs._castSchoolOverride`,
//  Destruction Magic), egal welche Schulen/Stufen der Wirtsheld hat.
//
//  Implementation
//  ──────────────
//  • The Priest IS the caster — animations originate from its
//    Support slot (via `gs._spellCasterOverride`) and any recoil /
//    self-damage that the spell would deal to its casting hero is
//    redirected to the Priest's instance.
//  • The discard-pile delete is the COST, but it is only paid once
//    the spell actually commits (cancelling out of the spell's
//    target prompt no longer wastes the spell). Detection uses the
//    engine's `gs._spellCancelled` flag, which `promptDamageTarget`
//    and `aoeHit` set on cancel.
//  • Activation is hidden when no eligible spell exists.
// ═══════════════════════════════════════════

const { loadCardEffect } = require('./_loader');

const { rueckstossAufKreatur } = require('./_kreatur-wirker-shared');

const CARD_NAME = 'Skeleton Priest';

/**
 * Lv1-or-lower Normal Destruction Magic Spells in this player's
 * discard pile. Returns a deduped {name, count} list.
 */
function eligibleSpells(ps, engine, pi, wirker = null) {
  if (!ps) return [];
  const cardDB = engine._getCardDB();
  const counts = new Map();
  for (const name of (ps.discardPile || [])) {
    const cd = cardDB[name];
    if (!cd) continue;
    if (cd.cardType !== 'Spell') continue;
    if ((cd.subtype || '').toLowerCase() !== 'normal') continue;
    if (cd.spellSchool1 !== 'Destruction Magic' && cd.spellSchool2 !== 'Destruction Magic') continue;
    // Stufen-Regel (16.12.2026): der Zauber liegt in der ABLAGE — aktuelle Ablage-Stufe (Castle of the Light Brigade gilt ueberall); Ethan („while in hand") und das
    // Mana Absorbing Crystal (+1 nur auf Handspells) zaehlen dort nicht.
    if (engine.aktuelleStufe(cd, pi, { pileSide: 'discard' }) > 1) continue;
    // ★ 14.12.2026 („Prüf einmal alle separaten Spellcasting-Wege!"): nur die Schulstufe ersetzt der Priester — Einmal pro Spiel, Spielbedingung (`spellPlayCondition`), Namenssperren,
    // Rioting Village, Silence … und Duigno/Mission („as an additional Action") gelten wie beim Handspiel (`effektGussErlaubt`, Kreatur als Wirker).
    if (wirker && !engine.effektGussErlaubt(pi, wirker.heroIdx, name, { heroOwner: wirker.feld, kreatur: true, alsZusatzaktion: true })) continue;
    counts.set(name, (counts.get(name) || 0) + 1);
  }
  return [...counts.entries()].map(([name, count]) => ({ name, count }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

module.exports = {
  effektBrauchtStapel: 'discard',   // Knight of Kings [B]: nichts verlässt die Ablage → ausgegraut
  activeIn: ['support'],
  creatureEffect: true,

  canActivateCreatureEffect(ctx) {
    const engine = ctx._engine;
    const ps = engine.gs.players[ctx.cardOwner];
    // Spielgestalter-Entscheidung 17.11.2026 (G-01): "as an additional Action" ist eine Aktion — unter der Aktionssperre (Overflowing Chalice, Kents Negativ-Gold-Sperre: `areActionsBlocked`) nicht wirkbar.
    if (engine.areActionsBlocked(ctx.cardOwner)) return false;
    const wirker = ctx.card ? { heroIdx: ctx.card.heroIdx, feld: engine.physicalSide(ctx.card) } : null;
    return eligibleSpells(ps, engine, ctx.cardOwner, wirker).length > 0;
  },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const priestInst = ctx.card;
    if (!priestInst) return false;
    const heroIdx = priestInst.heroIdx;
    const ps = gs.players[pi];
    if (!ps) return false;
    if (engine.areActionsBlocked(pi)) return false;   // zweite Absicherung (Sperre nach dem Angebot gesetzt): Einmal-Stempel bleibt frei
    // Styx 28.9.: Wirtsheld = Held der Spalte auf der BRETTSEITE der
    // Kreatur (seitenfremd beschworen: liegt auf B, gehoert A). Wirkt fuer
    // `pi`; die fluechtige Spell-Instanz traegt die Brettseite als
    // `heroOwner` (→ `ctx.cardHeroOwner`/`attachedHero`).
    const feld = engine.physicalSide(priestInst);

    const candidates = eligibleSpells(ps, engine, pi, { heroIdx, feld });
    if (candidates.length === 0) return false;

    const picked = await engine.promptGeneric(pi, {
      type: 'cardGallery',
      cards: candidates.map(c => ({ name: c.name, source: 'discard', count: c.count })),
      title: CARD_NAME,
      description: 'Choose a Lv1-or-lower Normal Destruction Magic Spell from your discard pile to cast.',
      cancellable: true,
    });
    if (!picked || picked.cancelled || !picked.cardName) return false;
    const spellName = picked.cardName;
    if (!candidates.some(c => c.name === spellName)) return false;

    // Verify still in discard, but DON'T remove it yet — the cost
    // is only paid once the cast itself commits (i.e. the player
    // didn't back out of the spell's target prompt).
    const discardIdx = ps.discardPile.indexOf(spellName);
    if (discardIdx < 0) return false;

    // ── Animation routing: Priest is the caster ──
    // `_spellCasterOverride` is the same hook Wolflesia uses. The
    // engine's `_broadcastEvent` rewrites caster-anchored animation
    // payloads (`sourceOwner` + `sourceHeroIdx` matching the host
    // hero, no `sourceZoneSlot` set) to inject Priest's slot, so
    // beams / projectiles / rams originate from Priest's tile.
    gs._spellCasterOverride = {
      owner: priestInst.owner,
      heroIdx: priestInst.heroIdx,
      zoneSlot: priestInst.zoneSlot,
    };
    // Als Ruling (Al 26.10.): „as if it had Destruction Magic 1" — der geliehene Zauber wird IMMER als Destruction Magic 1 gewirkt (Stufe fest 1,
    // wie beim Demon's Gate „as if Lv3"), unabhängig von den echten Schulen des Wirtshelden: Burning Finger wirkt mit dem Stufe-1-Wert, auch wenn
    // der Held Destruction 3 hat (oder keine). Nur für diesen Guss (unten zurückgesetzt); `effectiveSchoolLevelForCaster` liest den Override.
    const prevSchoolOverride = gs._castSchoolOverride;
    gs._castSchoolOverride = { ...(prevSchoolOverride || {}), 'Destruction Magic': 1 };

    // Track a temporary inst for the spell so its onPlay sees a
    // typical-shaped ctx. `heroIdx` matches Priest's host hero so
    // hero-anchored targeting / level lookups still work.
    const spellInst = engine._trackCard(spellName, pi, 'hand', heroIdx, -1);
    spellInst.turnPlayed = gs.turn || 0;
    if (feld !== pi) spellInst.heroOwner = feld;

    // Build the spell's ctx via the engine helper, then patch the
    // self-damage / heal helpers so any reference to "the casting
    // hero" lands on Priest's inst instead. Phoenix Tackle's recoil
    // is the canonical case: `ctx.dealDamage(hero, recoil, 'other')`
    // where `hero === ps.heroes[heroIdx]`. We detect that exact
    // identity match and redirect.
    const spellCtx = engine._createContext(spellInst, {
      playedCard: spellInst, cardName: spellName, zone: 'hand',
      heroIdx,
      _onlyCard: spellInst, _skipReactionCheck: true,
      _viaSkeletonPriest: true,
    });
    const castingHero = gs.players[feld]?.heroes?.[heroIdx] || null;
    // Alles, was der Spell „dem zaubernden Helden" antun würde (Rückstoß, Selbstheilung), trifft die Kreatur — ein vom Spieler als ZIEL gewählter Wirtsheld nicht.
    rueckstossAufKreatur(engine, spellCtx, { spellInst, kreatur: priestInst, held: castingHero, seite: feld, heroIdx, pi });

    // Reset the cancel flag so we can detect a fresh cancellation
    // inside this nested cast. `aoeHit` and `promptDamageTarget`
    // both set `gs._spellCancelled = true` when their target prompt
    // bails — the canonical signal for "the player backed out".
    const prevCancelled = gs._spellCancelled;
    gs._spellCancelled = false;
    const rahmen = engine.innererGuss(pi, spellName, { heroOwner: feld });   // Nachbereitung wie bei jedem Guss: eine Negation bleibt nicht liegen, Einmal-Limits, Calm Diatribe … (Wirker ist die Creature: kein Hero)
    // Legt sich der Spell selbst aufs Brett (Divine Gift of Balance), stempelt er `gs._spellPlacedOnBoard` — der Stempel gehört DIESEM Guss (wie Demon's Gate).
    const placedVorher = gs._spellPlacedOnBoard;
    delete gs._spellPlacedOnBoard;

    // ★ Spielgestalter 14.12.2026 („schon am Start verbuchen"): unter Mission of the Light Brigade geht die Ladung dieses Gusses JETZT (vor Kette und Wirkung); ein Abbruch gibt sie zurück.
    const _ladung = engine.zusatzaktionVorbuchen(pi);
    let castError = null, limitBleibt = false;
    try {
      const script = loadCardEffect(spellName);
      // ★ Spielgestalter-Entscheidung 17.11.2026 („performs/casts" = „plays", `engine.performKettenfenster`): der von der KREATUR gewirkte Spell öffnet dasselbe Kettenfenster wie ein normal gespielter
      // (Silence, Ghostly-Warning-artige Kettenkarten …; der Spell kommt aus der Ablage, nicht aus der Hand: kein Master's Plan); Wirker ist die Kreatur (`trotzStatus`: kein Helden-Wirker). Negiert: der Rumpf läuft nie; der Spell gilt als gespielt und geht (wie sonst) in die Ablage.
      const _pk = await engine.performKettenfenster({ cardName: spellName, pi, heroIdx, heroOwner: feld, ausHand: false, trotzStatus: true, kreaturWirkt: true });   // aus der ABLAGE (nicht aus der Hand: kein Master's Plan)
      if (!_pk.negated && typeof script?.hooks?.onPlay === 'function') {
        await script.hooks.onPlay(spellCtx);
      }
      limitBleibt = !!_pk.kette?.negatedLimitBleibt;
      if (gs._spellCancelled !== true) await rahmen.negiertMelden({ kette: _pk });
    } catch (err) {
      castError = err;
      console.error(`[Skeleton Priest] spell '${spellName}' onPlay threw:`, err.message);
    }

    const cancelled = gs._spellCancelled === true;
    const aufsBrett = !!gs._spellPlacedOnBoard && !cancelled && !castError;
    if (placedVorher) gs._spellPlacedOnBoard = true; else delete gs._spellPlacedOnBoard;
    // Restore prior flag so we don't leak this cast's signal back
    // to whatever outer flow invoked us.
    gs._spellCancelled = prevCancelled;
    rahmen.ende({ abgebrochen: cancelled || !!castError });
    delete gs._spellCasterOverride;
    if (prevSchoolOverride === undefined) delete gs._castSchoolOverride;
    else gs._castSchoolOverride = prevSchoolOverride;
    if (!(aufsBrett && !['hand', 'discard'].includes(spellInst.zone))) rahmen.austragen(spellInst);   // die Instanz kann selbst auf dem Brett liegen

    // Pay the cost only on commit. Cancellations leave the spell
    // sitting in discard — the player can try again next turn (or
    // pick a different spell this turn? no: HOPT applies). If the
    // cast threw, treat as cancelled too so a buggy spell doesn't
    // burn the source.
    if (cancelled || castError) {
      engine.zusatzaktionErstatten(_ladung);   // 14.12.2026: die vorgebuchte Mission-Ladung zurück
      engine.sync();
      return false;
    }

    // Verify still in discard at the original index — a downstream
    // listener could have shifted the pile, so re-find rather than
    // trusting the cached index.
    const _taken_finalIdx = await engine.takeFromPile(ps, 'discard', spellName, { source: CARD_NAME });   // v820: Stapel-Schicht
    if (_taken_finalIdx && !aufsBrett) {   // aufs Brett gelegt (Attachment …): kein Löschen
      engine.legeInStapel(ps, 'deleted', spellName, { still: true });
      engine._broadcastEvent('play_pile_transfer', {
        owner: pi, cardName: spellName, from: 'discard', to: 'deleted',
        // Gleiche Lücke wie bei Demon's Gate (Als Verdachtsfall): der
        // Cast läuft über einen direkten `hooks.onPlay`-Aufruf, also
        // feuert `afterSpellResolved` nicht und der Recorder sähe den
        // Einsatz nie. Hier zählt er als eigener Einsatz des Spells —
        // die Karte wird ja tatsächlich erneut gewirkt, diesmal aus
        // dem Discard.
        asPlay: 'sole',
      });
      engine.log('skeleton_priest_delete', { player: ps.username, spell: spellName });
    }

    // ★ 14.12.2026: der Spell ist ein benutzter Spell als Zusatzaktion (wie Chaorc Friendly Fireballer, W36a): Einmal pro Spiel/Thalia verbraucht, gezaehlt und als Aktion gemeldet.
    if (!limitBleibt) engine.effektGussVerbuchen(pi, spellName);
    await engine.zaehleAlsArt('spell', { pi, heroIdx, heroOwner: feld, name: spellName, karte: true });
    await engine.meldeGussAlsAktion(pi, heroIdx, spellName, { ...(feld !== pi ? { heroOwner: feld } : {}), ladung: _ladung });

    engine.log('skeleton_priest_cast', { player: ps.username, spell: spellName });
    engine.sync();
    await rahmen.folgen();
    return true;
  },
};
