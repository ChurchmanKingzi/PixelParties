// ═══════════════════════════════════════════
//  CARD EFFECT: "Magic Mirror"
//  Spell (Magic Arts Lv3, Surprise)
//  Pollution archetype.
//
//  Activate when the user would be hit by a Spell.
//  Negate that Spell. Then the user immediately
//  performs a copy of it as an additional Action,
//  ignoring its level requirement. Place Pollution
//  Tokens equal to the negated Spell's level into
//  your free Support Zones.
//
//  The copy-cast bypasses level/school requirements
//  per the card text. It runs through the standard
//  onPlay flow of the reflected Spell, so nested
//  reaction chains still work.
//
//  ── DIE KOPIE IST KEINE KARTE (Spielgestalter-Entscheidung 16.11.2026: „Magic Mirror soll keine Kartenkopie als permanente Karte erzeugen") ──
//  Sie wirkt — bei einem Anhängsel-Spell (Curse, Berserk, Anti Magic, Stoneskin, Polymorph, Regeneration, Guardian Angel, Shrink, Spell Shackle …)
//  liegt sie für die Dauer ihrer Wirkung am Helden —, erzeugt aber nie eine echte Karte in einem Stapel (Ablage, Gelöscht-Stapel, Deck, Hand):
//  • Brett: die Instanz trägt `counters._spiegelKopie` (die Engine stempelt jede beim Wirken entstehende Brettinstanz desselben Namens, `_trackCard`/
//    `_spiegelKopieName`); `engine.isTokenCard` liest die Marke → jeder Abgang (Zerstören, Ablegen, Wirtstod, Bounce, „delete this card" …) lässt sie
//    verschwinden (`tokenAbgang`, Ereignis `token_disintegrate`), nie ein Stapel.
//  • Zauber, die sich selbst in einen Stapel schreiben („Delete this card": Forbidden Zone, Liberation, Meditation …): `kopieStapelBereinigen` nimmt
//    nach dem Wirken genau die Einträge wieder heraus, die der Stapelstand des Spiegel-Besitzers durch die Kopie zusätzlich bekam.
//  Das ORIGINAL des negierten Zaubers geht wie immer in den Stapel seines Besitzers.
//
//  ── AKTIONSSPERRE (Spielgestalter-Entscheidung 18.11.2026) ──
//  „the user immediately performs a copy of it as an additional Action" ist eine Aktion: ist der Besitzer des Spiegels aktionsgesperrt (`engine.areActionsBlocked(ownerIdx)`:
//  Overflowing Chalice, Kents Negativ-Gold-Sperre, `_playerActionLockedTurn`, `ps.actionLocked`), wird die KOPIE nicht gewirkt (keine Kosten, kein Einmal-Stempel, kein Kettenfenster).
//  Der Zauber wird trotzdem negiert und die Pollution Tokens werden trotzdem gelegt — nur die Kopie entfällt.
//
//  ── KOPIE EINER SURPRISE ODER REACTION (Regelentscheidung 1.1.2027) ──
//  • Surprise (Booby Trap, Frost Rune …): ausgelöst wie durch Telekinesis (`sourceInfo.telekinesis`: freie Zielwahl), als Kopie ohne Karte (`_activateSurprise`, `alsKopie`).
//    Surprises mit `canTelekinesisActivate: false` ergeben so keinen Sinn: keine Kopie.
//  • Reaction (Corpse Explosion, Fireshield …): nur, wenn ihr Skript `spiegelKopie(engine, pi, { heroIdx, heroOwner, sourceInfo, kontext })` anbietet (CARD_API „Magic Mirror und Reactions").
// ═══════════════════════════════════════════

const { placePollutionTokens, tokenPlatzFuer, tokenFizzle } = require('./_pollution-shared');
const { hasCardType } = require('./_hooks');
const { loadCardEffect } = require('./_loader');

// ★ Welle 9 (Al, 15.10.2026, A01-pollution-16): Die Kopie ist ein vollwertiges Wirken des Spiegel-Besitzers, nur die STUFE
// wird ignoriert. (a) Sie zahlt die „… to use this Spell"-Kosten des gespiegelten Zaubers (`payActivationCost`). (b) Ein
// „once per game"-Zauber verbraucht das EIGENE Limit des Spiegel-Besitzers (nicht das des Originalbesitzers — dessen
// Stempel gibt die Ganz-Negierung zurück); ist es schon verbraucht, ist die Kopie nicht nutzbar → der Spiegel wird nicht angeboten.
function eigenesLimitVerbraucht(gs, ownerIdx, script, cardName) {
  if (!script || !(script.oncePerGame || script.oncePerGameKey)) return false;
  return !!gs.players[ownerIdx]?._oncePerGameUsed?.has(script.oncePerGameKey || cardName);
}

const KOPIE_STAPEL = ['discardPile', 'deletedPile', 'hand', 'mainDeck'];

/**
 * Summe der Einträge `cardName` in den Stapeln und Händen ALLER Spieler: die Kopie erzeugt Einträge, Ziehen/Nehmen verschiebt sie nur — auch aus dem Deck des Gegners
 * (Love Shot, Finders Keepers). Nur die Stapel des Spiegel-Besitzers zu zählen, hielte eine gezogene echte Karte für die Kopie.
 */
function kopieStapelSumme(gs, cardName) {
  let n = 0;
  for (const ps of gs.players) for (const z of KOPIE_STAPEL) for (const c of (ps?.[z] || [])) if (c === cardName) n++;
  return n;
}

const kopieZahl = (arr, cardName) => (Array.isArray(arr) ? arr.reduce((n, c) => n + (c === cardName ? 1 : 0), 0) : 0);
/** Einträge `cardName` je Stapel eines Spielers (vor dem Wirken der Kopie gemerkt). */
const kopieStaende = (ps, cardName) => Object.fromEntries(KOPIE_STAPEL.map(z => [z, kopieZahl(ps?.[z], cardName)]));

/**
 * Spielgestalter-Entscheidung 16.11.2026: die Kopie ist keine Karte. Hat das Wirken (ein Zauber, der „this card" selbst ablegt/löscht/zurücklegt) zusätzliche Einträge
 * `cardName` hinterlassen, werden beim Spiegel-Besitzer genau so viele wieder entfernt (Ablage, Gelöscht-Stapel, Hand, Deck — in dieser Reihenfolge, von hinten):
 * zuerst aus dem Stapel, der seit `staende` gewachsen ist — dort liegt die Kopie; eine echte Karte gleichen Namens in einem anderen Stapel bleibt liegen.
 */
function kopieStapelBereinigen(engine, pi, cardName, summeVorher, staende = {}) {
  const gs = engine.gs;
  const ps = gs.players[pi];
  let ueberschuss = kopieStapelSumme(gs, cardName) - summeVorher;
  if (!ps || ueberschuss <= 0) return;
  for (const nurGewachsene of [true, false]) for (const z of KOPIE_STAPEL) {
    const arr = ps[z];
    while (ueberschuss > 0 && Array.isArray(arr) && (!nurGewachsene || kopieZahl(arr, cardName) > (staende[z] || 0))) {
      const i = arr.lastIndexOf(cardName);
      if (i < 0) break;
      arr.splice(i, 1);
      ueberschuss--;
      engine.log('magic_mirror_copy_vanished', { player: ps.username, card: cardName, pile: z });
    }
  }
}

/** Ergibt diese Surprise, von Hand ausgelöst, einen Sinn? Dieselbe Frage wie Telekinesis und Sabrina. */
function surpriseKopierbar(engine, pi, script, nutzer) {
  if (!script?.onSurpriseActivate || script.canTelekinesisActivate === false || (script.staysFaceUpOnActivation && !script.haengtSichAn)) return false;
  return typeof script.canTelekinesisActivate !== 'function' || !!script.canTelekinesisActivate(engine, pi, nutzer, { ausDeck: true });
}

/** Die Kopie einer Surprise oder Reaction ausführen (Kopf). Sie hinterlässt keine Karte. */
async function antwortKopieren(engine, ctx, sourceInfo, script, alsSurprise) {
  const gs = engine.gs, pi = ctx.cardOwner, heroIdx = ctx.cardHeroIdx, heroOwner = ctx.cardHeroOwner ?? pi, name = sourceInfo.cardName;
  const kontext = engine._rxRahmenFuer({ name, owner: sourceInfo.owner })?.kontext || null;
  const rahmen = engine.innererGuss(pi, name, { heroIdx, heroOwner });
  const summe = kopieStapelSumme(gs, name), staende = kopieStaende(gs.players[pi], name), vorher = engine._spiegelKopieName;
  const protokollZurueck = engine.eigenesZielprotokoll(name);
  engine._spiegelKopieName = name;
  try {
    if (alsSurprise) {
      await engine._activateSurprise(heroOwner, heroIdx, name, { telekinesis: true, forcedByCard: 'Magic Mirror', activatorIdx: engine.opponentOf(pi) }, script, { fromDeck: true, alsKopie: true, steuerer: pi });
    } else {
      const kette = await engine.performKettenfenster({ cardName: name, pi, heroIdx, heroOwner, ausHand: false, stufeEgal: true, reaktionsKopie: true });
      if (!kette.negated) {
        const rx = engine._rxRahmenAuf(name, pi, { casterIdx: heroIdx, seiten: [heroOwner] });
        try { await script.spiegelKopie(engine, pi, { heroIdx, heroOwner, sourceInfo, kontext }); }
        catch (err) { engine._rxFehler('spiegelKopie', name, err); }
        finally { engine._rxRahmenZu(rx); }
      }
      await rahmen.negiertMelden({ kette });
    }
  } finally {
    engine._spiegelKopieName = vorher;
    protokollZurueck();
    kopieStapelBereinigen(engine, pi, name, summe, staende);
    rahmen.ende();
  }
}

/** Stufe des negierten Spells = Zahl der Pollution Tokens. Ein Effekt, der als Spell zählt (W34a), hat das Ability-Level seines Helden (`_spellLevelAlsQuelle`), eine Spell-Karte ihre wirksame Stufe im Flug. */
function tokenZahl(engine, ownerIdx, sourceInfo) {
  const sourceCd = engine._getCardDB()[sourceInfo?.cardName];
  if (!sourceCd) return 0;
  return hasCardType(sourceCd, 'Spell') ? engine.spellStufeImFlug(sourceCd, sourceInfo, ownerIdx)   // 16.12.: Castle of the Light Brigade & Co.
    : (engine._spellLevelAlsQuelle(sourceInfo.cardName, sourceInfo.damageType, sourceInfo.cardInstance || sourceInfo) || 0);
}

module.exports = {
  // „Negate that Spell/Attack/effect" = die gewirkte Karte löst NIE auf (`negatesWholeCard`, Engine: `_merkeGanzeNegation`; nur Hammer Throws Item Lock liest es noch —
  // Einmal-Stempel bleiben verbraucht, Spielgestalter-Entscheidung 16.11.2026). Teil-Negierungen („… on that Hero", Schaden) tragen das Flag nicht.
  negatesWholeCard: true,

  // ★★ v1181 — ENTKOPPELTE ZAUBERBILDER (Al 17.9.): Wird der Zauber
  // NEGIERT, laeuft sein Effekt-Rumpf nie — die Engine spielt dann diese
  // Bilder, damit der abgewehrte Zauber trotzdem zu sehen ist. Im
  // normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: { impact: { type: 'plague_smoke' }, impactMs: 260 },

  isSurprise: true,

  // Magic Mirror platziert als Teil SEINER EIGENEN Wirkung Pollution
  // Tokens ("equal to the negated Spell's level") — damit ist es ein
  // "Spell that places Pollution Tokens" im Sinne von Mana Mining
  // (Level-Reduktion) und Mana Beacon (Zusatz-Aktion). Das Flag fehlte,
  // wodurch Mana Minings Reduktion NIE griff: Als Befund im Deck
  // "Spell Industrialization" — Victorica trägt Mana Mining Lv3 (in
  // 374/380 Spielen), das hätte Lv3 Magic Arts auf effektiv 0 gesenkt
  // und die Karte für sie spielbar gemacht; ohne Flag blieb sie
  // strukturell uncastbar (2/380 Spiele) und pickSurprisePlacement
  // lehnte die Platzierung korrekt, aber auf falscher Grundlage ab.
  placesPollutionTokens: true,

  // Magic Mirror's whole effect depends on a triggering Spell to reflect
  // (sourceInfo.cardName / level / etc.). Telekinesis supplies no such
  // source, so the card would be a silent no-op if it were selectable.
  // Like Defending the Gate, we simply disallow Telekinesis activation.
  canTelekinesisActivate: false,

  /**
   * Trigger: fires when the user (host Hero) is being targeted by a Spell.
   * sourceInfo = { cardName, owner, heroIdx, cardInstance }.
   * We check the source card's type is Spell. Reactions / Surprises are
   * not "normal Spells" — but the card text is "when the user would be hit
   * by a Spell" so we accept all Spell subtypes and let the engine decide
   * what counts as "hitting" via the surprise window timing.
   */
  surpriseTrigger: (gs, ownerIdx, heroIdx, sourceInfo, engine) => {
    const cardDB = engine._getCardDB();
    const sourceCard = sourceInfo?.cardName;
    if (!sourceCard) return false;
    const cd = cardDB[sourceCard];
    if (!cd) return false;
    // ★ W34a (Al, 22.10.2026, Punkt 2: „Magic Mirror funktioniert"): auch ein Effekt, der als Spell ZÄHLT (Alice), ist „a Spell" — er wird negiert. Eine Kopie gibt es nur für
    // eine echte Spell-KARTE (`script.hooks.onPlay` fehlt am Heldenskript); die Pollution Tokens zählen die Stufe der Quelle (Alice: ihr Destruction-Magic-Level).
    if (!hasCardType(cd, 'Spell') && engine._zaehltAlsArt(sourceInfo) !== 'spell') return false;
    // Welle 9: die Kopie eines „once per game"-Zaubers braucht das EIGENE Limit des Spiegel-Besitzers frei.
    if (eigenesLimitVerbraucht(gs, ownerIdx, loadCardEffect(sourceCard), sourceCard)) return false;
    // Mehr Tokens als freie Zonen: nicht aktivierbar (Entscheidung 177, Spielgestalter 26.12.2026).
    return tokenPlatzFuer(gs, ownerIdx, tokenZahl(engine, ownerIdx, sourceInfo));
  },

  /**
   * On activation: return { effectNegated: true } to negate the incoming
   * Spell. Then synthesize a fresh instance of the same Spell in the
   * user's hand-adjacent space, fire its onPlay bypassing level checks,
   * and clean up. Finally place Pollution Tokens equal to the negated
   * Spell's level.
   */
  onSurpriseActivate: async (ctx, sourceInfo) => {
    const engine = ctx._engine;
    const gs = engine.gs;
    const ownerIdx = ctx.cardOwner;       // The player who placed the Surprise
    const hostHeroIdx = ctx.cardHeroIdx;  // The Hero hosting the Surprise
    const cardDB = engine._getCardDB();
    const sourceCard = sourceInfo?.cardName;

    if (!sourceCard) return null;
    const sourceCd = cardDB[sourceCard];
    if (!sourceCd) return null;

    const spellLevel = tokenZahl(engine, ownerIdx, sourceInfo);
    if (!tokenPlatzFuer(gs, ownerIdx, spellLevel)) { await tokenFizzle(engine, ownerIdx, 'Magic Mirror'); return null; }   // seit dem Aufdecken ist eine Zone belegt worden

    // ── Animation: Magic Mirror shimmer on host Hero ──
    // No dedicated animation yet — use plague_smoke as a placeholder for the
    // negation flash, then the reflected spell's own onPlay will produce its
    // native animation.
    engine._broadcastEvent('play_zone_animation', {
      type: 'plague_smoke', owner: ctx.cardHeroOwner ?? ownerIdx, heroIdx: hostHeroIdx, zoneSlot: -1,
    });
    await engine._delay(500);

    engine.log('magic_mirror_reflect', {
      player: gs.players[ownerIdx]?.username,
      spell: sourceCard, level: spellLevel,
    });

    // ── Place Pollution Tokens equal to the negated Spell's level ──
    if (spellLevel > 0) {
      await placePollutionTokens(engine, ownerIdx, spellLevel, 'Magic Mirror', {
        promptCtx: ctx,
      });
    }

    // ── Copy-cast the reflected Spell as an additional Action, ignoring
    //    its level requirement. We synthesize a fresh instance, fire its
    //    onPlay, then clean up. This mirrors the pattern in
    //    performImmediateAction (line 4313–4325) minus the hand bookkeeping. ──
    const script = loadCardEffect(sourceCard);
    // Welle 9: Kosten der Kopie. Die Tokens des Spiegels liegen schon; reicht der Platz/Vorrat für die Kosten des Zaubers nicht
    // mehr (`spellPlayCondition` der Kostenzahler) oder bricht der Spieler die Kostenwahl ab (`false`), gibt es keine Kopie —
    // das Original bleibt negiert.
    const untertyp = String(sourceCd.subtype || ''), kopieSurprise = untertyp === 'Surprise', kopieReaction = untertyp === 'Reaction' && typeof script?.spiegelKopie === 'function';
    let kopieMoeglich = kopieSurprise ? surpriseKopierbar(engine, ownerIdx, script, { seite: ctx.cardHeroOwner ?? ownerIdx, heroIdx: hostHeroIdx }) : kopieReaction || !!script?.hooks?.onPlay;
    // Spielgestalter-Entscheidung 18.11.2026: unter einer Aktionssperre des Besitzers entfällt NUR die Kopie (Negation und Pollution Tokens bleiben) — siehe Kopf.
    if (kopieMoeglich && engine.areActionsBlocked(ownerIdx)) {
      kopieMoeglich = false;
      engine.log('magic_mirror_copy_blocked', { player: gs.players[ownerIdx]?.username, spell: sourceCard, reason: 'actions_blocked' });
    }
    let synthInstVorab = null;
    if (kopieMoeglich && eigenesLimitVerbraucht(gs, ownerIdx, script, sourceCard)) kopieMoeglich = false;
    // ★ 14.12.2026 („Prüf einmal alle separaten Spellcasting-Wege!"): Welle 9 — die Kopie ist ein vollwertiges Wirken, nur die Stufe wird ignoriert. Also gelten auch die übrigen Tore
    // eines Effekt-Gusses (`kannSofortWirken`, ohne Hand/Stufe/Wisdom; im Zug des Gegners): `spellPlayCondition`, Divine Gift of Creation, Silence, Thalia, Friendship, Frost/Betäubung,
    // Nulled/Silenced des Trägers, Duigno/Mission („as an additional Action"). Gesperrt → nur die Kopie entfällt (Negation und Tokens bleiben, wie bei der Aktionssperre).
    if (kopieMoeglich && (kopieSurprise || kopieReaction) && engine.zusatzaktionGesperrt(ownerIdx)) kopieMoeglich = false;   // Duigno, Mission ohne Ladung
    if (kopieMoeglich && kopieReaction && (gs.players[ownerIdx]?._spellLockTurn === gs.turn || script.spiegelKopieGesperrt?.(engine, ownerIdx))) kopieMoeglich = false;   // Silence; eigenes „1 per turn" der Reaction
    if (kopieMoeglich && !kopieSurprise && !kopieReaction && !engine.kannSofortWirken(ownerIdx, hostHeroIdx, sourceCard, ctx.cardHeroOwner ?? ownerIdx, { alsZusatzaktion: true, zugUnabhaengig: true })) {
      kopieMoeglich = false;
      engine.log('magic_mirror_copy_blocked', { player: gs.players[ownerIdx]?.username, spell: sourceCard, reason: 'card_restrictions' });
    }
    if (kopieMoeglich && !kopieSurprise && !kopieReaction && typeof script.payActivationCost === 'function' && script.payActivationCost.length <= 1) {
      // Nur die Zauber-Form `payActivationCost(ctx)` (Kreaturen-/Helden-Reaktionen tragen `(engine, pi, …)` und sind keine Zauber).
      try {
        if (script.spellPlayCondition && !script.spellPlayCondition(gs, ownerIdx, engine)) kopieMoeglich = false;
      } catch (err) { console.error('[Magic Mirror] spellPlayCondition', sourceCard, err.message); }
      if (kopieMoeglich) {
        synthInstVorab = engine._trackCard(sourceCard, ownerIdx, 'hand', hostHeroIdx, -1);
        if (ctx.cardHeroOwner != null && ctx.cardHeroOwner !== ownerIdx) synthInstVorab.heroOwner = ctx.cardHeroOwner;
        let bezahlt;
        try { bezahlt = await script.payActivationCost(engine._createContext(synthInstVorab, {})); }
        catch (err) { console.error('[Magic Mirror] payActivationCost', sourceCard, err.message); }
        if (bezahlt === false) {
          kopieMoeglich = false;
          engine._untrackCard(synthInstVorab.id);
          synthInstVorab = null;
        }
      }
    }
    if (kopieMoeglich) {
      // Eigenes „once per game"-Limit des Spiegel-Besitzers verbrauchen (★ 14.12.2026: über `effektGussVerbuchen`, damit auch Thalia die Kopie sieht).
      if (!kopieSurprise) engine.effektGussVerbuchen(ownerIdx, sourceCard);   // eine Surprise stempelt ihr Limit beim Aktivieren selbst
      // ★ Spielgestalter 14.12.2026: die Kopie ist „an additional Action" — unter Mission of the Light Brigade (nur im eigenen Zug) verbraucht sie eine Ladung (`zusatzaktionVerbuchen`).
      engine.zusatzaktionVerbuchen(ownerIdx);
    }
    if (kopieMoeglich && (kopieSurprise || kopieReaction)) await antwortKopieren(engine, ctx, sourceInfo, script, kopieSurprise);
    else if (kopieMoeglich) {
      // Synthesize the card as if it were in the user's hand attached to
      // the host hero. _trackCard returns a fresh instance object; we pass
      // zone 'hand' so downstream cost logic in the spell treats it as a
      // normal play.
      const synthInst = synthInstVorab || engine._trackCard(sourceCard, ownerIdx, 'hand', hostHeroIdx, -1);
      synthInst.counters._spiegelKopie = true;   // Spielgestalter-Entscheidung 16.11.2026: eine Kopie, keine Karte (kein Stapel, siehe Kopf)
      // Als Vorgabe 29.9.: Wirker ist der Traeger auf seiner Brettseite
      // (geliehener Held) — `cardHeroOwner` der Kopie zeigt dorthin.
      if (!synthInstVorab && ctx.cardHeroOwner != null && ctx.cardHeroOwner !== ownerIdx) synthInst.heroOwner = ctx.cardHeroOwner;

      // Mark this as an immediate/copied play so nested systems know to
      // skip certain once-per-turn restrictions that would otherwise lock
      // the original caster out.
      const rahmen = engine.innererGuss(ownerIdx, sourceCard, { heroIdx: hostHeroIdx, heroOwner: ctx.cardHeroOwner ?? ownerIdx });   // Marken des (negierten) Originals beiseite
      gs._immediateActionContext = true;
      gs._magicMirrorBypassLevel = true; // Advisory flag for future use
      const _kopieVorher = engine._spiegelKopieName;
      const _stapelVorher = kopieStapelSumme(gs, sourceCard), _staende = kopieStaende(gs.players[ownerIdx], sourceCard);
      const protokollZurueck = engine.eigenesZielprotokoll(sourceCard);   // die Kopie wählt ihre eigenen Ziele, nicht die des (negierten) Originals
      engine._spiegelKopieName = sourceCard;   // `_trackCard` stempelt die beim Wirken entstehende Brettinstanz (Anhängsel) als Kopie

      try {
        // ★ Spielgestalter-Entscheidung 18.11.2026 („Kopien/Wiederholungen eines gespielten Zaubers öffnen Kettenfenster"): „the user performs a copy of it" ist ein Spielen der Kopie
        // (`engine.performKettenfenster`): Silence, Anti-Magic-Reaktionen usw. kommen zum Zug; Master's Plan/Lunar Eclipse nicht (Herkunft nicht Hand). Kosten/Limit sind oben schon bezahlt/verbraucht,
        // Tokens liegen schon. Wird die Kopie in der Kette negiert, löst ihr Rumpf nie auf (die Instanz verschwindet unten wie sonst; das Original bleibt negiert).
        const _pk = await engine.performKettenfenster({ cardName: sourceCard, pi: ownerIdx, heroIdx: hostHeroIdx, heroOwner: ctx.cardHeroOwner ?? ownerIdx, ausHand: false, stufeEgal: true });
        // Fire the Spell's onPlay hook scoped to this instance.
        if (!_pk.negated) await engine.runHooks('onPlay', {
          _onlyCard: synthInst, playedCard: synthInst,
          cardName: sourceCard, zone: 'hand',
          heroIdx: hostHeroIdx,
          _skipReactionCheck: true,
        });
        await rahmen.negiertMelden({ kette: _pk });
      } finally {
        engine._spiegelKopieName = _kopieVorher;
        protokollZurueck();
        delete gs._magicMirrorBypassLevel;
        kopieStapelBereinigen(engine, ownerIdx, sourceCard, _stapelVorher, _staende);   // Selbst-Ablage/-Löschen der Kopie (Forbidden Zone …) hinterlässt keine Karte
        // Die synthetische Instanz ist eine KOPIE, keine Karte: sie verschwindet nach der Ausführung.
        // ★ W16b (A01-pollution-15, Text „performs a copy of it"): sie landet NICHT in der Ablage des Spiegel-Besitzers
        // (sonst Kartenvermehrung + Rückholfutter); das Original liegt in der Ablage seines Spielers. Auf dem Brett
        // platzierte Kopien (`_spellPlacedOnBoard`) kümmern sich selbst um sich.
        if (!rahmen.ende().aufsBrett) rahmen.austragen(synthInst);
      }
    }

    engine.sync();
    return { effectNegated: true };
  },
};
