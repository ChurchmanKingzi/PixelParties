// ═══════════════════════════════════════════
//  CARD EFFECT: "Skeleton Wizard"
//  Creature (Summoning Magic Lv1, Normal) — 50 HP
//
//  "You may once per turn have this Creature perform a level 1 or
//   lower Magic Arts Spell from your hand as an additional Action."
//
//  Vorlage ist `demon-s-gate.js` (Als Ansage 17.8.: „eine Creature,
//  die selbst castet"), naechster Verwandter ist `skeleton-priest.js`.
//  Aufbau bewusst deckungsgleich mit dem Gate — dieselben drei
//  Schritte, dieselben Engine-Riegel, dieselbe Aufraeumreihenfolge.
//
//  UNTERSCHIEDE zum Gate, alle aus dem Kartentext:
//
//   1. SCHULE: nur Magic Arts (Gate: Destruction ODER Decay).
//      Geprueft mit `hasSpellSchool` — Als verbindliche Regel vom
//      16.8.: nie ein Schulfeld einzeln vergleichen. Eine
//      Doppelschul-Karte gehoert BEIDEN Schulen an, „Aligning Goals"
//      (Decay + Magic Arts) zaehlt also mit.
//
//   2. STUFENGRENZE: Lv1 oder niedriger. Das Gate hat keine.
//      Geprueft wird die EFFEKTIVE Stufe je Handplatz
//      (`effectiveCardLevel(cd, pi, { handIdx: i })`) — Muster von
//      Victory Phoenix Cannon, der einzigen anderen Karte, die
//      „Lv1 oder niedriger" auf die HAND anwendet. Damit zaehlen
//      Mana Absorbing Crystals +1 und alle Handplatz-Rabatte mit,
//      nicht die gedruckte Zahl.
//
//   3. KEIN `_castSchoolOverride`. Gate und Priest sagen beide
//      ausdruecklich „as if it had <Schule> N" — der Wizard sagt es
//      NICHT. Der Spell sieht also die echte Magic-Arts-Stufe des
//      Wirtshelden (oft 0). Heute ist das folgenlos: von den 49
//      infrage kommenden Spells skaliert KEINER ueber
//      `effectiveSchoolLevelForCaster` (nachgezaehlt am 17.8.).
//      Kommt einmal ein skalierender Lv0/Lv1-Magic-Arts-Spell dazu,
//      ist das hier die Stelle, an der Al entscheiden muss.
//
//  GLEICH wie beim Gate:
//   • Die SCHULANFORDERUNG des Spells ist aufgehoben — der Wizard ist
//     der Zaubernde, nicht der Held. Genau das ist der Sinn der Karte:
//     kleine Magic-Arts-Spells ohne Magic-Arts-Ability.
//     Die EIGENE Spielbedingung des Spells (`spellPlayCondition`)
//     bleibt dagegen bestehen — sie ist keine Schulhuerde.
//   • Untertypen Normal, ATTACHMENT und AREA (Spielgestalter-Entscheidung 77, 25.12.2026: „jeden Magic-Arts-Spell
//     bis Stufe 1"); keine Reactions (nicht aktiv spielbar) und keine Surprises (werden gesetzt). Ein Attachment
//     sucht sich seinen Wirt wie jeder Spell, „Attach this card to the user" geht an den Wirts-Hero des Wizards
//     (Entscheidung 37); eine Area liegt unter der Kontrolle des Spielers und braucht dort
//     Platz. Beide liegen danach auf dem Brett, nicht in der Ablage.
//   • Zaubernden-Identitaet ist der Wizard selbst:
//     `_spellCasterOverride` verankert die Animationen an seinem
//     Support-Platz, `_spellCasterCreature` leitet Rueckstoss und
//     Vergeltung (Booby Trap, Fireshield) auf ihn statt auf den
//     Wirtshelden, und die ctx-Flicken unten fangen alles ab, was der
//     Spell „dem zaubernden Helden" antun wuerde.
//   • Abbruch in der Zielabfrage kostet NICHTS: kein Rundenverbrauch,
//     der Spell bleibt auf der Hand. Der Rueckgabewert `false` haelt
//     die Engine davon ab, die Einmal-pro-Runde-Sperre zu stempeln
//     (server.js ~7570).
//   • `asPlay: 'sole'` am Pile-Transfer. Der Cast ruft
//     `script.hooks.onPlay` DIREKT auf und umgeht die Spell-Pipeline,
//     also feuert `afterSpellResolved` nie — ohne diesen Marker
//     saehe der Recorder den Einsatz nicht und der Spell erschiene
//     als Erfassungsloch mit 0 Einsaetzen.
// ═══════════════════════════════════════════

const { hasCardType, hasSpellSchool } = require('./_hooks');
const { loadCardEffect } = require('./_loader');
const { mitEigenerAufloesung } = require('./_hand-resolve');

const { rueckstossAufKreatur, rumpfAusfuehren, untertypErlaubt } = require('./_kreatur-wirker-shared');

const CARD_NAME = 'Skeleton Wizard';
const SCHOOL = 'Magic Arts';
const MAX_SPELL_LEVEL = 1;

/**
 * Handplaetze, die der Wizard wirken darf: Spells (Normal, Attachment,
 * Area) der Schule Magic Arts mit effektiver Stufe <= 1, deren eigene Spielbedingung
 * erfuellt ist.
 *
 * Gibt INDIZES zurueck, keine Namen — `handPick` arbeitet auf
 * Handplaetzen, und zwei Kopien derselben Karte koennen dank
 * Handplatz-Rabatten unterschiedliche effektive Stufen haben.
 */
function eligibleHandIndices(engine, ps, pi, vorrat = false, wirker = null) {
  const cardDB = engine._getCardDB();
  const out = [];
  // ★ 12.11. (Vorgabe: Effekte, die Karten aus der Hand BENUTZEN, greifen auch auf Crestinas Extra-Hand zu): `vorrat` = dieselbe Pruefung fuer die Plaetze in Crestinas Vorrat (Stufe dort ohne Handplatz-Rabatt).
  const liste = vorrat ? (engine.isCreationZoneUsable(pi) ? (ps.creationZone || []) : []) : (ps.hand || []);
  for (let i = 0; i < liste.length; i++) {
    const name = liste[i];
    const cd = cardDB[name];
    if (!cd) continue;
    if (engine.handEinsatzGesperrt(pi, name)) continue;   // Hand-Spielsperre (Knight of Kings [W], You are the Chosen One!!!)
    if (!hasCardType(cd, 'Spell')) continue;
    if (engine.areaKarteGesperrt(cd, pi, { kapazitaet: true })) continue;   // Reality Crack, Shipwrecked, kein Platz für eine (weitere) Area
    if (!hasSpellSchool(cd, SCHOOL)) continue;
    if (engine.effectiveCardLevel(cd, pi, vorrat ? {} : { handIdx: i }) > MAX_SPELL_LEVEL) continue;
    // Die Schulhuerde faellt (der Wizard castet), die EIGENE
    // Spielbedingung des Spells nicht. Defensiv gekapselt — eine
    // fehlerhafte Bedingung darf den Waehler nicht zerreissen.
    const script = loadCardEffect(name);
    if (!untertypErlaubt(cd, script)) continue;
    if (typeof script?.spellPlayCondition === 'function') {
      let ok = false;
      try { ok = engine.spielbedingungErfuellt(script, pi, true); }
      catch { ok = false; }
      if (!ok) continue;
    }
    // Ohne onPlay gaebe es nichts zu wirken.
    if (typeof script?.hooks?.onPlay !== 'function') continue;
    // ★ 14.12.2026 („Prüf einmal alle separaten Spellcasting-Wege!"): nur die Stufe faellt weg — Einmal pro Spiel (Divine Gift), Namenssperren (Divine Gift of
    // Creation), Eraser Beam, Thalia, Friendship, Rioting Village … und Duigno/Mission („as an additional Action") gelten wie beim Handspiel (`effektGussErlaubt`, Kreatur als Wirker).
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
    const ps = engine.gs.players[ctx.cardOwner];
    if (!ps) return false;
    // Spielgestalter-Entscheidung 17.11.2026 (G-01): "as an additional Action" ist eine Aktion — unter der Aktionssperre (Overflowing Chalice, Kents Negativ-Gold-Sperre: `areActionsBlocked`) nicht wirkbar.
    if (engine.areActionsBlocked(ctx.cardOwner)) return false;
    const wirker = ctx.card ? { heroIdx: ctx.card.heroIdx, feld: engine.physicalSide(ctx.card) } : null;
    return eligibleHandIndices(engine, ps, ctx.cardOwner, false, wirker).length > 0
      || eligibleHandIndices(engine, ps, ctx.cardOwner, true, wirker).length > 0;
  },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const wizInst = ctx.card;
    if (!wizInst) return false;
    const heroIdx = wizInst.heroIdx;
    const ps = gs.players[pi];
    if (!ps) return false;
    if (engine.areActionsBlocked(pi)) return false;   // zweite Absicherung (Sperre nach dem Angebot gesetzt): Einmal-Stempel bleibt frei
    // Styx 28.9.: Wirtsheld = Held der Spalte auf der BRETTSEITE der
    // Kreatur (seitenfremd beschworen: liegt auf B, gehoert A). Wirkt fuer
    // `pi`; die fluechtige Spell-Instanz traegt die Brettseite als
    // `heroOwner` (→ `ctx.cardHeroOwner`/`attachedHero`).
    const feld = engine.physicalSide(wizInst);
    const castingHero = gs.players[feld]?.heroes?.[heroIdx] || null;

    const eligibleIdx = eligibleHandIndices(engine, ps, pi, false, { heroIdx, feld });
    const eligibleVorrat = eligibleHandIndices(engine, ps, pi, true, { heroIdx, feld });
    if (eligibleIdx.length === 0 && eligibleVorrat.length === 0) return false;

    // ── Schritt 1: Auswahl auf der Hand ──
    // `handPick` statt `cardGallery` — Hausregel fuer jede Auswahl aus
    // der EIGENEN Hand (Demon's Gate haelt sich daran, Victory Phoenix
    // Cannon stammt noch aus der Zeit davor).
    const result = await engine.promptGeneric(pi, {
      type: 'handPick',
      title: CARD_NAME,
      description: 'Choose a Lv1-or-lower Magic Arts Spell for Skeleton Wizard to cast.',
      eligibleIndices: eligibleIdx,
      creationEligibleIndices: eligibleVorrat,
      minSelect: 1,
      maxSelect: 1,
      cancellable: true,
      confirmLabel: '💀 Cast!',
      // Sagt dem CPU-Piloten, dass hier EINGESETZT und nicht abgeworfen
      // wird. Ohne den Marker greift die Mulligan-Bewertung, die
      // aufsteigend sortiert und den SCHLECHTESTEN Spell zurueckgibt.
      // Mit ihm laeuft der Pick ueber den gelernten Tutor-Kanal
      // (`tutorPickRules['Skeleton Wizard→<Spell>']`) und ueber
      // MCTS-Rollouts — Als Vorgabe 18.8.: welcher Magic-Arts-Spell in
      // welcher Lage richtig ist, soll gelernt und nicht geraten werden.
      pickIntent: 'use',
    });
    if (!result || result.cancelled
        || !Array.isArray(result.selectedCards)
        || result.selectedCards.length === 0) {
      return false; // Noch nichts verbindlich — Rundensperre bleibt frei.
    }
    const pick = result.selectedCards[0];
    const handIndex = pick.handIndex;
    const spellName = pick.cardName;
    const ausVorrat = !!pick.fromCreation;

    // Defensiv: die Auswahl gegen den echten Handstand nachpruefen.
    if (typeof handIndex !== 'number') return false;
    if (ausVorrat ? (!eligibleVorrat.includes(handIndex) || (ps.creationZone || [])[handIndex] !== spellName) : ps.hand[handIndex] !== spellName) return false;
    const cardDB = engine._getCardDB();
    const cd = cardDB[spellName];
    if (!cd || !hasCardType(cd, 'Spell')) return false;
    if (!untertypErlaubt(cd, loadCardEffect(spellName))) return false;
    if (!hasSpellSchool(cd, SCHOOL)) return false;
    if (engine.effectiveCardLevel(cd, pi, ausVorrat ? {} : { handIdx: handIndex }) > MAX_SPELL_LEVEL) return false;

    // ── Schritt 2: Zaubernden-Identitaet setzen ──
    // Animationen an den Support-Platz des Wizards verankern.
    const prevCasterOverride = gs._spellCasterOverride;
    gs._spellCasterOverride = {
      owner: wizInst.owner,
      heroIdx: wizInst.heroIdx,
      zoneSlot: wizInst.zoneSlot,
    };
    // Quellen-Umschrift: Surprise-/afterDamage-/Fireshield-Fenster
    // sehen den Wizard als Angreifer, Vergeltung trifft also ihn.
    const prevCasterCreature = gs._spellCasterCreature;
    gs._spellCasterCreature = wizInst;

    // Fluechtige Instanz des Spells, damit sein onPlay einen normal
    // geformten ctx bekommt (Wirtsheld + Zone 'hand').
    const spellInst = engine._trackCard(spellName, pi, 'hand', heroIdx, -1);
    spellInst.turnPlayed = gs.turn || 0;
    if (feld !== pi) spellInst.heroOwner = feld;
    // Gestohlene Handkarte: Area/Attachment bleibt Eigentum ihres Besitzers (Ablage dort) — wie Demon's Gate, `doPlaySpell`.
    if (!ausVorrat) { const _hk = engine._handCardPileOwner(pi, spellName, handIndex); if (_hk !== pi) spellInst.originalOwner = _hk; }

    const spellCtx = engine._createContext(spellInst, {
      playedCard: spellInst, cardName: spellName, zone: 'hand',
      heroIdx,
      _onlyCard: spellInst, _skipReactionCheck: true,
      _viaSkeletonWizard: true,
    });

    // Alles, was der Spell „dem zaubernden Helden" antun würde (Rückstoß, Selbstheilung), trifft die Kreatur — ein vom Spieler als ZIEL gewählter Wirtsheld nicht.
    rueckstossAufKreatur(engine, spellCtx, { spellInst, kreatur: wizInst, held: castingHero, seite: feld, heroIdx, pi });

    // Abbruchmelder zuruecksetzen, damit wir NUR eine Absage aus
    // diesem verschachtelten Cast sehen.
    const prevCancelled = gs._spellCancelled;
    gs._spellCancelled = false;
    const rahmen = engine.innererGuss(pi, spellName, { heroOwner: feld });   // Nachbereitung wie bei jedem Guss: eine Negation bleibt nicht liegen, Einmal-Limits, Calm Diatribe … (Wirker ist die Creature: kein Hero)

    if ((cd.subtype || '').toLowerCase() === 'attachment') gs._immediateActionContext = true;   // Sofort-Guss: kein Drop-Ziel, der Spieler wählt den Wirt (wie Demon's Gate)

    // ★ Spielgestalter 14.12.2026 („schon am Start verbuchen"): unter Mission of the Light Brigade geht die Ladung dieses Gusses JETZT (vor Kette und Wirkung); ein Abbruch gibt sie zurück.
    const _ladung = engine.zusatzaktionVorbuchen(pi);
    let castError = null, limitBleibt = false, negiert = false;
    let platzDanach = -1;   // Platz der gewirkten Karte nach dem Guss
    try {
      const script = loadCardEffect(spellName);
      // ★ Spielgestalter-Entscheidung 17.11.2026 („performs" = „plays", `engine.performKettenfenster`): der performte Spell öffnet dasselbe Kettenfenster wie ein normal gespielter (Silence, The Master's
      // Plan [aus der Hand], …). Wirker ist die KREATUR (`trotzStatus`: kein Helden-Wirker — Ghostly Warning/Celia lesen das wie beim normalen Kreaturenzauber). Negiert: der Rumpf läuft nie; der Spell
      // gilt als gespielt und geht (wie sonst) in die Ablage.
      // Die Karte liegt noch auf der Hand, ist aber ab dem Kettenfenster keine wählbare Handkarte mehr (sonst zahlt Kitsune Transformation sich selbst).
      let _pk = null;
      platzDanach = await mitEigenerAufloesung(ps, spellName, handIndex, ausVorrat, async () => {
        _pk = await engine.performKettenfenster({ cardName: spellName, pi, heroIdx, heroOwner: feld, ausHand: true, trotzStatus: true, kreaturWirkt: true });
        if (!_pk.negated && typeof script?.hooks?.onPlay === 'function') await rumpfAusfuehren(engine, script, spellCtx, { pi, heroIdx, seite: feld });
      });
      limitBleibt = !!_pk.kette?.negatedLimitBleibt;
      negiert = !!_pk.negated;
      if (gs._spellCancelled !== true) await rahmen.negiertMelden({ kette: _pk, ausHand: true });
    } catch (err) {
      castError = err;
      console.error(`[Skeleton Wizard] spell '${spellName}' onPlay threw:`, err.message);
    }

    const cancelled = gs._spellCancelled === true;
    const aufsBrett = rahmen.ende({ abgebrochen: cancelled || !!castError }).aufsBrett && !cancelled && !castError;
    // Aufraeumen in umgekehrter Reihenfolge, damit nichts in einen
    // aeusseren Ablauf durchsickert.
    gs._spellCancelled = prevCancelled;
    if (prevCasterOverride === undefined) delete gs._spellCasterOverride;
    else gs._spellCasterOverride = prevCasterOverride;
    if (prevCasterCreature === undefined) delete gs._spellCasterCreature;
    else gs._spellCasterCreature = prevCasterCreature;
    if (!(aufsBrett && !['hand', 'discard'].includes(spellInst.zone))) rahmen.austragen(spellInst);   // die Instanz kann selbst auf dem Brett liegen

    // Abgebrochen oder abgestuerzt → keine Kosten, keine Rundensperre.
    // Der Spell liegt unveraendert auf der Hand (nie gespliced).
    if (cancelled || castError) {
      engine.zusatzaktionErstatten(_ladung);   // 14.12.2026: die vorgebuchte Mission-Ladung zurück
      engine.sync();
      return false;
    }

    // ── Schritt 3: verbindlich. Spell wandert Hand → Discard. ──
    // Index neu suchen: nachgelagerte Effekte koennen die Hand
    // verschoben haben.
    const finalIdx = platzDanach;   // -1: sie hat die Hand schon selbst verlassen
    if (finalIdx >= 0) engine.notePlayedFromHand(pi);   // „the second card you play from your hand" (Ancestral); wer sich selbst ablegt, hat sich schon gezählt
    if (finalIdx >= 0 && aufsBrett) {   // die Karte liegt schon auf dem Brett: sie verlässt nur die Hand
      if (ausVorrat) engine.rxNimm(ps, { liste: ps.creationZone, ausVorrat: true, idx: finalIdx });
      else {
        engine.takeFromPileSync(ps, 'hand', finalIdx);
        engine.handKartenBesitzerPs(ps, spellName);   // Herkunftsbuch der gestohlenen Handkarte abschließen
      }
    } else if (finalIdx >= 0) {
      engine._broadcastEvent('play_pile_transfer', {
        owner: pi, cardName: spellName,
        from: ausVorrat ? 'creation' : 'hand', to: 'discard',
        fromHandIdx: finalIdx,
        // 'sole' statt true: `true` ueberspringt Spell/Attack bewusst,
        // weil dort sonst `afterSpellResolved` doppelt zaehlt. Der
        // Direktaufruf oben feuert diesen Hook aber gerade NICHT.
        asPlay: 'sole',
      });
      if (ausVorrat) {
        engine.rxNimm(ps, { liste: ps.creationZone, ausVorrat: true, idx: finalIdx });
        engine.legeInStapel(ps, 'discard', spellName);
      } else {
        engine.takeFromPileSync(ps, 'hand', finalIdx);
        engine.legeInStapel(engine.handKartenBesitzerPs(ps, spellName), 'discard', spellName);   // W3/W5a: Stapel des permanenten Besitzers
      }
    }

    // ★ 14.12.2026: der performte Spell ist ein GESPIELTER Spell als Zusatzaktion (wie Chaorc Friendly Fireballer, W36a): Einmal pro Spiel/Thalia verbraucht, gezaehlt
    // (`spellsPlayedThisTurn`, Teleportal, Eraser Beam …) und als Aktion gemeldet (Madame Guillotine, Bleeding). Vorher blieb ein so gewirktes Divine Gift wiederholbar.
    if (!limitBleibt) engine.effektGussVerbuchen(pi, spellName);
    if (!negiert && !castError) engine._trackTerrorResolvedEffect(pi, spellName);   // Terror: der direkte `onPlay`-Aufruf feuert kein `afterSpellResolved`
    await engine.zaehleAlsArt('spell', { pi, heroIdx: -1, heroOwner: feld, name: spellName, karte: true });   // die CREATURE wirkt ihn, nicht ihr Hero
    await engine.meldeGussAlsAktion(pi, heroIdx, spellName, { kreatur: ctx.card, ladung: _ladung });

    engine.log('skeleton_wizard_cast', { player: ps.username, spell: spellName });
    engine.sync();
    await rahmen.folgen();
    return true;
  },
};
