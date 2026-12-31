// ═══════════════════════════════════════════
//  CARD EFFECT: „Inconspicuous Lawn Gnome"
//  Creature (Summoning Magic Lv 0, 50 HP, PP MBS1)
//
//  „You may once per turn change this card's level in your hand or on
//   the board while you control it to any level from 0 to 3."
//   (Kartentext seit Welle 11; vorher „… on your side of the board".)
//
//  ★ Welle 11 (Al, 15.10.2026, Q75/Q79):
//   • Q75: Der Kontrolleur (Dieb/Leiher) aktiviert den Effekt ganz normal und
//     waehlt die Stufe SELBST (Prompt an ihn, `ctx.cardOwner` = Kontrolleur).
//   • Q79: „Nur einmal pro Runde insgesamt!" - Hand UND Brett teilen sich EINE
//     Nutzung je Zug und Karte. Die Handaenderung steht im Handindex-Feld
//     `_handStufenWechsel` (Wert = Zug) und wandert beim Beschwoeren als
//     `counters._stufeGeaendertZug` aufs Brett; `canActivateCreatureEffect`
//     sperrt dort im selben Zug. Umgekehrt sperrt die Hand-Nutzung sich selbst
//     (`_revealedThisTurn`). Welle 12 (Al, Rueckfrage 14: "Ja"): auch
//     Brettaenderung und Rueckkehr auf die Hand im selben Zug bleibt EINE Aenderung (`beimRueckgangInHand`,
//     Engine `handZugangSync(..., { vonInst })`; abgedeckt: die Deepsea-/Bounce-Wege in `_deepsea-shared`).
//
//  BAUART
//  ──────
//  • ★ ZWEI ORTE, ZWEI VERTRAEGE — die Karte ist in der HAND und auf
//    dem BRETT aktivierbar:
//      – Hand: `handActivatedEffect` + `canHandActivate` +
//        `onHandActivate` (Muster Luna Kiai). Der Spieler klickt die
//        Karte in der Hand an, ohne sie zu spielen.
//      – Brett: `creatureEffect` + `onCreatureEffect`, der normale
//        aktive Kreatureffekt.
//    Beide Wege stempeln ihre Einmal-je-Zug-Sperre selbst (Hand) bzw.
//    ueber die Engine (Brett).
//
//  • ★ GESETZT, NICHT GESENKT. Die vorhandene Levelmechanik kennt nur
//    REDUKTIONEN (`reduceCardLevel`, `_handLevelOffsets`) und den
//    heldengebundenen `levelOverrideCards`. Fuer „auf Stufe 0 bis 3
//    setzen" gibt es deshalb seit v988 die absolute Setzung:
//      – HAND: `inst.counters.levelSet` an der Handinstanz, gelesen von
//        `_handLevelSetFor` in `heroMeetsLevelReq` UND
//        `effectiveCardLevel`. An der INSTANZ, nicht am Handplatz —
//        so ueberlebt sie jedes Nachrutschen der Hand.
//      – BRETT: `counters._cardDataOverride` mit geaenderter Stufe
//        (dasselbe Mittel wie bei Boulder in a Bottle), das
//        `getEffectiveCardData` ohnehin liest.
//
//  • Die Stufe steigt oder faellt — 0 bis 3, frei waehlbar. Hoeher
//    machen ist kein Unsinn: manche Effekte verlangen eine MINDEST-
//    stufe (Tribute, „Creature of level 2 or higher").
// ═══════════════════════════════════════════

const Stufenmarken = require('./_stufenmarken');

const CARD_NAME = 'Inconspicuous Lawn Gnome';
const STUFEN = [0, 1, 2, 3];

/** Vier Knoepfe, aktuelle Stufe markiert. */
function stufenOptionen(aktuell) {
  return STUFEN.map(n => ({
    id: `lvl${n}`,
    label: n === aktuell ? `Level ${n} (current)` : `Level ${n}`,
    color: n === aktuell ? '#666' : '#44aaff',
  }));
}

/** Antwort → Zahl. */
function gewaehlteStufe(wahl) {
  const m = /^lvl([0-3])$/.exec(wahl?.optionId || '');
  return m ? Number(m[1]) : null;
}

/** Stempel der Änderung auf dem BRETT (je Instanz). */
const brettKey = (inst) => `gnome-level:${inst?.id}`;

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'modifier_sparkle' }, impactMs: 260,
  },

  creatureEffect: true,
  handActivatedEffect: true,
  handActivateLabel: 'Change level (0–3)',

  // Der Optionspicker ist Pflicht-los („you may"), die Engine bricht
  // ihn fuer die CPU sonst ab (Befund v828). Sie setzt auf 0 — das
  // macht den Gnom immer beschwoerbar, und mehr will sie von ihm nicht.
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'generic' || promptData?.type !== 'optionPicker') return undefined;
    if (promptData?.title !== CARD_NAME) return undefined;
    return { optionId: 'lvl0' };
  },

  canHandActivate(gs, pi) {
    return !!gs.players[pi];
  },

  /** Welle 12 (Al, Rueckfrage 14): diese Kopie hat ihre Stufe in DIESEM Zug schon geaendert (Hand -> Brett -> Hand mitgerechnet). */
  canHandActivateAt(gs, pi, handIndex, engine, ausVorrat) {
    // Crestinas Vorrat (11.11.): eigener Index-Raum — die Sperre steht dort an der Instanz, nicht im Handindex-Feld.
    if (ausVorrat) return engine?._findHandInstanceAt?.(pi, handIndex, true)?.counters?._stufeGeaendertZug !== (gs.turn || 1);
    return gs.players[pi]?._handStufenWechsel?.[handIndex] !== (gs.turn || 1);
  },

  /**
   * Welle 12 (Al, Rueckfrage 14: „Ja"): die Einmal-Grenze gilt auch, wenn der Gnom im selben Zug vom Brett zurueck auf die Hand geht - die Sperre
   * wandert mit der Karte. Hat die Kopie auf dem Brett ihre Stufe in diesem Zug geaendert (`counters._stufeGeaendertZug`), traegt die neue
   * Handkopie dieselbe Sperre (Handindex-Feld `_handStufenWechsel`). Gerufen von `handZugangSync` mit `opts.vonInst`.
   */
  beimRueckgangInHand(engine, ps, handIdx, inst) {
    const zug = inst?.counters?._stufeGeaendertZug;
    if (!zug || zug !== (engine.gs.turn || 1)) return;
    if (!ps._handStufenWechsel) ps._handStufenWechsel = {};
    ps._handStufenWechsel[handIdx] = zug;
  },

  async onHandActivate(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const handIndex = ctx.handIndex;
    const inst = engine._findHandInstanceAt?.(pi, handIndex, !!ctx.fromCreation);
    if (!inst) return false;
    if (!ctx.fromCreation && engine.gs.players[pi]?._handStufenWechsel?.[handIndex] === (engine.gs.turn || 1)) return false;   // Welle 12: schon geaendert (Brett -> Hand)
    if (ctx.fromCreation && inst.counters?._stufeGeaendertZug === (engine.gs.turn || 1)) return false;                      // Vorrat: Sperre an der Instanz

    const cd = engine._getCardDB()[CARD_NAME];
    const aktuell = inst.zone === 'hand' ? engine.aktuelleStufe(cd, pi, { handIdx: handIndex })
      : typeof inst.counters?.levelSet === 'number' ? inst.counters.levelSet : (cd?.level || 0);   // stufe-ok: Kreatur (Gnom, eigene Stufe in Hand/Brett)

    const wahl = await engine.promptGeneric(pi, {
      type: 'optionPicker',
      title: CARD_NAME,
      message: `Set this copy's level (currently ${aktuell}).`,
      showCard: CARD_NAME,
      options: stufenOptionen(aktuell),
      cancellable: true,
    });
    const stufe = gewaehlteStufe(wahl);
    if (stufe == null) return false;                    // abgebrochen

    inst.counters = inst.counters || {};
    inst.counters.levelSet = stufe;
    Stufenmarken.aufheben(engine, inst.zone === 'hand' ? { pi, handIdx: handIndex } : { inst });   // das gewählte Level ersetzt frühere Senkungen (Rocky Slime)
    // Q79: die Nutzung dieses Zuges folgt der Kopie aufs Brett (Handindex-Feld, s. Kopf).
    const ps = engine.gs.players[pi];
    if (ps && handIndex >= 0 && inst.zone === 'hand') {   // Handindex-Feld nur fuer die Hand (anderer Index-Raum im Vorrat)
      if (!ps._handStufenWechsel) ps._handStufenWechsel = {};
      ps._handStufenWechsel[handIndex] = engine.gs.turn || 1;
      (ps._handStufe = ps._handStufe || {})[handIndex] = stufe + 1;   // die gesetzte Stufe bleibt beim Beschwören auf dem Brett (Spielgestalter 22.12.2026)
    }
    if (ctx.fromCreation) inst.counters._stufeGeaendertZug = engine.gs.turn || 1;   // Crestinas Vorrat: einmal je Zug an der Instanz
    engine.log('gnome_level', {
      player: engine.gs.players[pi]?.username, level: stufe, where: 'hand',
    });
    engine._broadcastEvent('play_zone_animation', {
      type: 'modifier_sparkle', owner: pi, heroIdx: -1, zoneSlot: -1,
    });
    engine.sync();
    return true;
  },

  /** Q79: im selben Zug schon in der Hand umgestellt -> keine zweite Aenderung auf dem Brett. */
  canActivateCreatureEffect(ctx) {
    const gs = ctx._engine.gs;
    const zug = gs.turn || 1, c = ctx.card?.counters;
    if (c?._stufeGeaendertZug !== zug) return true;
    return c._stufeAmBrettZug === zug && gs.hoptUsed?.[brettKey(ctx.card)] !== zug;   // auf dem Brett geändert, aber von Field Standard erneuert
  },
  /** „You may once per turn" ist weich: Field Standard löst die Sperre der Brettnutzung (die der Hand bleibt). */
  creatureEffectHoptKeys: (engine, inst) => [brettKey(inst)],

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const ich = ctx.card;
    const pi = ctx.cardOwner;                    // Z1 (C03-02): fragen/entscheiden darf der KONTROLLEUR (bei Diebstahl nicht der Besitzer)
    const seite = engine.physicalSide(ich) ?? pi;   // Bild auf die BRETTSEITE
    const aktuell = engine.kreaturLevelJetzt(ich);   // samt Brett-Abzug (Rocky Slime)

    const wahl = await engine.promptGeneric(pi, {
      type: 'optionPicker',
      title: CARD_NAME,
      message: `Set this Creature's level (currently ${aktuell}).`,
      showCard: CARD_NAME,
      options: stufenOptionen(aktuell),
      cancellable: true,
    });
    const stufe = gewaehlteStufe(wahl);
    if (stufe == null) return false;                    // abgebrochen

    // Nur die STUFE aendern — alles andere bleibt die gedruckte Karte.
    const basis = engine._getCardDB()[CARD_NAME];
    ich.counters = ich.counters || {};
    ich.counters._cardDataOverride = engine.stufeUeberschrieben(ich.counters._cardDataOverride || basis, stufe);   // „original level" bleibt die gedruckte
    Stufenmarken.aufheben(engine, { inst: ich });   // das gewählte Level ersetzt frühere Senkungen (Rocky Slime)
    ich.counters._stufeAmBrettZug = engine.gs.turn || 1;
    (engine.gs.hoptUsed ||= {})[brettKey(ich)] = engine.gs.turn || 1;
    ich.counters._stufeGeaendertZug = engine.gs.turn || 1;   // Welle 12: die Sperre wandert bei der Rueckkehr auf die Hand mit (`beimRueckgangInHand`)
    engine.log('gnome_level', {
      player: engine.gs.players[pi]?.username, level: stufe, where: 'board',
    });
    engine._broadcastEvent('play_zone_animation', {
      type: 'modifier_sparkle', owner: seite, heroIdx: ich.heroIdx, zoneSlot: ich.zoneSlot,
    });
    engine.sync();
    return true;
  },
};
