'use strict';
// ═══════════════════════════════════════════
//  GETEILT: „play it immediately without paying its Cost" für ein Artifact, das gerade aus dem Deck kommt (Als Vorgabe 10.10.)
//
//  Sky Archeologist deckt die oberste Deckkarte auf (sie liegt in der Bildmitte, `_deck-top-shared.js`); ist sie ein Artifact, darf er es SOFORT für 0 Gold
//  spielen. „Sofort" heißt (Als Korrektur 10.10.): die Karte wird NICHT erst auf die Hand gegeben, sie wirkt auf der Stelle — mit Zielwahl, Kettenfenster
//  und allem, was dazugehört. Will der Spieler sie nicht spielen, bricht er ab oder ist sie nicht spielbar, ändert sich NICHTS: sie bleibt oben im Deck.
//
//    spielweg(engine, pi, name)                  → 'equip' | 'artifact' | null   (null = nicht spielbar; reine Abfrage, ändert nichts)
//    spieleKostenlos(engine, pi, name, { source, key })
//                                                → 'equip' | 'artifact' | false
//
//  `spieleKostenlos` setzt voraus: die Karte liegt OBEN im Deck und wird in der Bildmitte gehalten (`haltenImZentrum`, Schlüssel `key`).
//    • Rückgabe `'equip'` / `'artifact'`: die Karte wurde gespielt und ist schon weitergeflogen (Platz bzw. Ablage / Gelöscht / Hand / Deck) — der
//      Aufrufer lässt sie in Ruhe.
//    • Rückgabe `false`: nichts ist passiert (abgelehnt, abgebrochen, scheitert), die Karte liegt unverändert oben im Deck und noch in der Mitte — der
//      Aufrufer schickt sie zurück (`gibFrei(..., { dest: 'deck' })`).
//
//  ── SPIELBARE ARTIFACTS ─────────────────────────────────────────────────
//    • EQUIPMENT  → wird an einen gewählten Helden gelegt (`equipArtifactToHero`: `onPlay`/`onCardEnterZone`); die Karte fliegt aus der Mitte auf den
//                   gewählten Platz. Ohne freien Platz bei einem tauglichen Helden ist sie nicht spielbar.
//    • NORMAL     → sofort aufgelöst, derselbe Ablauf wie `doUseArtifactEffect` / `doConfirmPotion` (Server), nur ohne Handkarte:
//                   Zielwahl (`promptEffectTarget`: Zielschutz, Umleitung, Surprise-Fenster laufen dort) → Karte aus dem Deck nehmen →
//                   Kettenfenster (`executeCardWithChain`, `fromBoard`: kein Handspiel) → `script.resolve` im GRATIS-SCOPE (`engine.kostenlosSpielen`: auch
//                   Artifacts mit eigener Kostenrechnung — Book of Doom, Dark Gear, Beer … — zahlen nichts) → Ablage (`deleteOnUse`: Gelöscht; negiert:
//                   Ablage/Gelöscht/Deck/Hand des Diebs wie im Kettenfenster bestimmt; `keepInHand`: Hand) → `afterArtifactUsed`,
//                   `onAnyActionResolved`, ggf. Zugende (`_spellEndsTurn`).
//                   Bricht der Spieler die Zielwahl ab oder meldet das `resolve` `aborted`/`cancelled`, liegt die Karte wieder OBEN im Deck.
//    • AREA (Smuggler's Pier) und Artifact Creatures, die sich selbst auf einen gewählten Platz legen (Powder Keg: `placesOnOpponentBoard`) → spielbar wie ein
//                   normales Artifact (Spielgestalter 22.12.2026: „beides erlauben"). Ist der Platz dafür nicht frei (eigene Area Zone / eine Support Zone eines
//                   gegnerischen Helden), sind sie nicht spielbar; der Aufrufer zeigt das sichtbare Fizzeln (`fizzleOhnePlatz`).
//    • NICHT spielbar (bleiben im Deck): Reaction ohne `proactivePlay`, Surprise, die übrigen Artifact Creatures (feste Beschwörungsbedingungen), `neverPlayable`,
//      (mit `mitKosten`: auch bei fehlendem Gold) Boomerangs Artifact-Sperre, Hand-/Zieh-/Stapel-/Beschwörungs-/Such-Sperren der Karte, das kartenseitige Spielbarkeits-Tor (`canPlayWithHero`,
//      `canActivate`), eine Zielkarte ohne gültiges Ziel, Item Lock ohne Handkarte zum Löschen.
// ═══════════════════════════════════════════

//  ── `opts.mitKosten` / `opts.stapel` (Spielgestalter 23.12.2026: Colored Snow & Co. „as if you played it from your hand") ──
//    `stapel: 'potionDeck'`: die Karte liegt oben im POTION Deck (Kerthwack). `mitKosten: true`: der Preis wird bezahlt (Grundpreis wie von der Hand; `manualGoldCost`
//    rechnet im `resolve` selbst, also ohne Gratis-Scope), `payArtifactCost` (Opfer, Abwurf) ebenso; das Kettenglied gilt als Handspiel (The Master's Plan, Tool Freezer).

const { isEquipArtifact, equipDestinations, equipArtifactToHero } = require('./_orchestra-shared');
const { hasCardType } = require('./_hooks');
const { loadCardEffect } = require('./_loader');
const { gibFrei } = require('./_deck-top-shared');

/** Zielkarte? (Skript liefert Ziele und eine Zielkonfiguration.) */
const istZielend = (script) => !!(script && typeof script.getValidTargets === 'function' && script.targetingConfig);

const FELD = { deck: 'mainDeck', potionDeck: 'potionDeck' };
const stapelVon = (o) => (o && o.stapel) || 'deck';
const liegtOben = (ps, name, o) => (ps?.[FELD[stapelVon(o)]] || [])[0] === name;
const preisVon = (engine, pi, name, o) => (o?.mitKosten ? (engine.artifactPlayCost(pi, name).cost || 0) : 0);

function zielKonfig(engine, pi, script, name, o = {}) {
  const config = typeof script.targetingConfig === 'function'
    ? script.targetingConfig(engine.gs, pi, preisVon(engine, pi, name, o), engine)
    : { ...script.targetingConfig };
  // Karten mit eigener Kostenrechnung deckeln ihre Zielzahl am Budget; gratis gibt es keins.
  if (o.mitKosten) {
    if (script.manualGoldCost && !config.maxTotal) {
      const preis = preisVon(engine, pi, name, o), budget = engine.goldBudget(pi, name);
      config.maxTotal = preis > 0 && budget !== Infinity ? Math.floor(budget / preis) : 99;
    }
    return config;
  }
  if (script.manualGoldCost && !config.maxTotal) config.maxTotal = 99;
  if (config.dynamicCostPerTarget != null) config.dynamicCostPerTarget = 0;
  return config;
}

function zielListe(engine, pi, script) {
  try { return script.getValidTargets(engine.gs, pi, engine) || []; }
  catch { return []; }
}

/** Welchen Weg nähme `name` als Gratis-Spiel — oder `null`, wenn die Karte jetzt nicht spielbar ist. Ändert nichts. */
function spielweg(engine, pi, name, o = {}) {
  const gs = engine.gs;
  const ps = gs.players[pi];
  const cd = engine._getCardDB()[name];
  if (!ps || !cd || !hasCardType(cd, 'Artifact')) return null;
  // Boomerangs „no Artifacts for the rest of this turn" sperrt jedes Spielen eines Artifacts.
  if (ps._artifactLockTurn === gs.turn) return null;
  // Item Lock: jedes Artifact kostet das Löschen einer Handkarte — ohne Handkarte kein Spiel.
  if (ps.itemLocked && (ps.hand || []).length < 1) return null;
  // Die Karte verlässt das Deck.
  if (stapelVon(o) === 'deck' && !engine.pileOutAllowed(pi, 'deck', {})) return null;

  const script = loadCardEffect(name);
  if (script?.neverPlayable) return null;
  if (o.mitKosten) {   // dieselben Tore wie `doUseArtifactEffect`: Preis, Einmal pro Spiel
    const preis = preisVon(engine, pi, name, o);
    if (!script?.manualGoldCost && !engine.canAffordGold(pi, preis, name)) return null;
    if (script?.manualGoldCost && script.goldPerTarget && preis > 0 && engine.goldSpendBlocked(pi)) return null;
    if ((script?.oncePerGame || script?.oncePerGameKey) && ps._oncePerGameUsed?.has?.(script.oncePerGameKey || name)) return null;
  }

  if (isEquipArtifact(cd)) return equipDestinations(engine, pi, name).length > 0 ? 'equip' : null;

  // Alles Weitere: Normal (auch Reaction mit `proactivePlay`).
  if (!script) return null;
  if (hasCardType(cd, 'Creature') && !script.placesOnOpponentBoard) return null;   // Artifact Creatures: feste Beschwörungsbedingungen (Powder Keg legt sich selbst)
  const unterarten = (cd.subtype || '').toLowerCase().split('/').map(t => t.trim());
  if (unterarten.includes('surprise')) return null;
  if (unterarten.includes('reaction') && !script.proactivePlay) return null;

  // Das kartenseitige Spielbarkeits-Tor, gegen ALLE eigenen Helden (gesperrt ist die Karte nur, wenn sie bei keinem spielbar wäre).
  if (typeof script.canPlayWithHero === 'function') {
    let irgendwo = false;
    for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
      if (!ps.heroes[hi]?.name) continue;
      try { if (script.canPlayWithHero(gs, pi, hi, cd, engine)) { irgendwo = true; break; } }
      catch { irgendwo = true; break; }   // kaputtes Tor sperrt nicht
    }
    if (!irgendwo) return null;
  }
  if (script.blockedByDrawLock && ps.drawLocked) return null;
  if (engine._cardBlockedBySearchLock?.(script, cd, ps, pi)) return null;
  if (script.blockedByHandLock && ps.handLocked) return null;
  if (script.blockedByPileLock && engine.isPileLockedFor(pi)) return null;
  if (script.blockedBySummonLock && ps.summonLocked) return null;
  try { if (script.canActivate && !script.canActivate(gs, pi, engine)) return null; }
  catch { /* kaputtes Tor sperrt nicht */ }

  if (istZielend(script)) {
    try {
      const config = zielKonfig(engine, pi, script, name, o);
      if (!config.alwaysConfirmable && zielListe(engine, pi, script).filter(t => !t?.ineligible).length === 0) return null;
    } catch { return null; }   // eine Zielkonfiguration, die wirft, macht die Karte unspielbar
    return 'artifact';
  }
  return typeof script.resolve === 'function' ? 'artifact' : null;
}

/**
 * Area bzw. selbst platzierte Artifact Creature, die nur am fehlenden Platz (oder einer Area-Sperre) scheitert: sichtbar fizzeln (Spielgestalter 22.12.2026). Andere unspielbare
 * Artifacts (Reaction …) zeigen nichts. Gibt true zurück, wenn gefizzelt wurde; die Karte bleibt oben im Deck.
 */
async function fizzleOhnePlatz(engine, pi, name, source) {
  const cd = engine._getCardDB()[name];
  const script = loadCardEffect(name);
  if (!cd || !script || !hasCardType(cd, 'Artifact') || spielweg(engine, pi, name)) return false;
  const area = (cd.subtype || '').toLowerCase().split('/').some(t => t.trim() === 'area');
  if (!area && !script.placesOnOpponentBoard) return false;
  await engine.zeigeFizzle(name, { playerIdx: pi, grund: 'no_zone', log: true });
  return true;
}

/** Eine in der Kette negierte Karte (sie liegt in der Bildmitte) geht dorthin, wohin die Negation sie schickt. */
async function negiertWeglegen(engine, pi, key, name, source, kette) {
  const dieb = kette.negatedToHandOf;
  if (kette.negatedToDeck) {
    await gibFrei(engine, pi, key, name, { dest: 'deck' });
    engine.legeInStapel(pi, 'deck', name, { mischen: true });
  } else if (Number.isInteger(dieb) && engine.gs.players[dieb]) {
    await gibFrei(engine, pi, key, name, { dest: 'center' });
    await engine.handZugangFenster(dieb, name, { source });
    engine._tagHandCardOrigin?.(dieb, name, pi);   // kehrt später zum Besitzer zurück
  } else {
    const dest = kette.negatedToDeleted ? 'deleted' : 'discard';
    await gibFrei(engine, pi, key, name, { dest });
    engine.legeInStapel(pi, dest, name);
    engine.sync();
  }
}

/** Equipment: Platz wählen (Karte liegt in der Mitte), Flug aus der Mitte auf den Platz, anlegen. */
async function legeAn(engine, pi, name, key, source, o = {}) {
  const gs = engine.gs;
  const ps = gs.players[pi];
  const ziele = equipDestinations(engine, pi, name);
  if (ziele.length === 0) return false;
  let platz = ziele[0];
  if (ziele.length > 1) {
    const zonen = ziele.map(z => ({
      heroIdx: z.heroIdx, slotIdx: z.slotIdx, owner: z.side,
      label: `${gs.players[z.side]?.heroes?.[z.heroIdx]?.name || 'Hero'} · Slot ${z.slotIdx + 1}`,
    }));
    const wahl = await engine.promptGeneric(pi, {
      type: 'zonePick', title: source || name,
      description: `Equip ${name} to which Hero?${o.mitKosten ? '' : ' (without paying its Cost)'}`,
      zones: zonen, cancellable: !o.pflicht, heroShortcut: false,
    });
    if (!wahl || wahl.cancelled) return false;
    platz = ziele.find(z => z.heroIdx === wahl.heroIdx && z.slotIdx === wahl.slotIdx && (z.side ?? pi) === (wahl.owner ?? pi)) || null;
    if (!platz) return false;
  }
  if (!liegtOben(ps, name, o)) return false;
  const seite = platz.side ?? pi;
  // ★ Welle 14 (Al, Q5): Resistance blockt „Ausrüsten per Effekt" — vor dem Flug (die Karte bleibt im Deck).
  if (await engine.heroNonDamageEffectBlocked(seite, platz.heroIdx, 'equip', { sourceOwner: pi, source })) return false;
  const preis = preisVon(engine, pi, name, o);
  // Auch ein Equipment-Artifact wird GESPIELT: Kettenfenster vor dem Anlegen (Tool Freezer, Rusty Touch …) — wie bei Dajan und den normalen Artifacts.
  if (!(await engine.takeFromPile(pi, stapelVon(o), 0, { source }))) return false;
  let inst = null;
  const kette = await engine.executeCardWithChain({
    fromBoard: !o.mitKosten, cardName: name, owner: pi, cardType: 'Artifact', goldCost: preis, ohneBezahlung: !o.mitKosten,
    chosenHero: { owner: seite, heroIdx: platz.heroIdx },
    resolve: async () => {
      if (preis > 0) await engine._payCardCost(pi, preis, { cardName: name });
      await gibFrei(engine, pi, key, name, { dest: 'support', destHeroIdx: platz.heroIdx, destSlotIdx: platz.slotIdx, destSide: seite });
      inst = await equipArtifactToHero(engine, pi, name, seite, platz.heroIdx, platz.slotIdx, { from: 'genommen', source, animDelay: 120, resistanzGeprueft: true });
      if (!inst) { engine.legeInStapel(pi, 'discard', name); engine.sync(); }   // Platz inzwischen belegt: gespielt und verpufft
      return true;
    },
  });
  if (kette.negated) { await negiertWeglegen(engine, pi, key, name, source, kette); return 'equip'; }
  engine.log('free_artifact_played', { player: ps.username, card: name, as: 'equipment', by: source });
  return 'equip';
}

/** Normales Artifact: Ziel wählen, Karte nehmen, Kette, Wirkung (gratis), Ablage. */
async function spieleNormal(engine, pi, name, key, source, o = {}) {
  const gs = engine.gs;
  const ps = gs.players[pi];
  const script = loadCardEffect(name);

  // ① Zielwahl — die Karte liegt dabei noch im Deck und in der Mitte; Abbruch kostet nichts.
  let selectedIds = [];
  let validTargets = [];
  const zielend = istZielend(script);
  if (zielend) {
    validTargets = zielListe(engine, pi, script);
    const config = zielKonfig(engine, pi, script, name, o);
    if (validTargets.length === 0 && !config.alwaysConfirmable) return false;
    config.title = config.title || name;
    config.sourceCardName = name;
    config.description = (config.description || `Play ${name}.`) + (o.mitKosten ? '' : ' (without paying its Cost)');
    config.cancellable = !o.pflicht;
    const pick = await engine.promptEffectTarget(pi, validTargets, config);
    if (pick == null) return false;
    if (pick.length === 0 && !config.alwaysConfirmable) return false;
    if (pick.length > 0 && script.validateSelection && !script.validateSelection(pick, validTargets)) return false;
    selectedIds = pick;
  }
  if (!liegtOben(ps, name, o)) return false;
  const preis = preisVon(engine, pi, name, o);
  if (o.mitKosten) {
    engine.goldAnkerOeffnen(pi, name, { neu: true });
    if (!(await engine._payArtifactCost(name, pi, selectedIds, validTargets)).ok) { engine.goldAnkerSchliessen(pi, name); return false; }
  }

  // Item Lock: „delete 1 card from your hand to use an Artifact" — wie beim Handspiel (`doUseArtifactEffect`).
  if (ps.itemLocked && (ps.hand || []).length > 0) {
    await engine.actionPromptForceDiscard(pi, 1, {
      title: 'Item Lock Cost',
      description: 'You must delete 1 card from your hand to use an Artifact.',
      source: 'Item Lock', deleteMode: true, selfInflicted: true,
    });
  }

  // ② Die Karte verlässt das Deck (sie darf bei ihrer Wirkung nicht mehr oben liegen — ein „ziehe eine Karte" zöge sonst sie selbst).
  if (!(await engine.takeFromPile(pi, stapelVon(o), 0, { source }))) { if (o.mitKosten) engine._verwerfeArtefaktKosten(); return false; }
  engine.log('free_artifact_played', { player: ps.username, card: name, as: 'artifact', by: source });
  engine._trackTerrorResolvedEffect?.(pi, name);
  // Eine Area legt sich als INSTANZ aufs Brett (`placeArea`); von der Hand kommt sie hier nicht.
  const areaInst = (engine._getCardDB()[name]?.subtype || '').toLowerCase() === 'area' ? engine._trackCard(name, pi, 'deck', -1, -1) : null;
  const zurueck = () => { engine.returnToPile(pi, stapelVon(o), name, 0); engine.sync(); };   // unverrichtet zurück oben aufs Deck

  // ③ Kettenfenster + Wirkung (Gratis-Scope erst für die Wirkung selbst: die Reaktionen des Spielers sind nicht gratis)
  let kette;
  try {
    kette = await engine.executeCardWithChain({
      fromBoard: !o.mitKosten,   // aus dem DECK gespielt — kein Handspiel (The Master's Plan & Co.); „as if you played it from your hand" (`mitKosten`) schon
      cardName: name, owner: pi, cardType: 'Artifact', goldCost: preis, ohneBezahlung: !o.mitKosten,
      resolve: async () => (o.mitKosten ? (p, fn) => fn() : engine.kostenlosSpielen.bind(engine))(pi, async () => {
        if (zielend) await engine.gateVorZielen(pi, name, selectedIds, validTargets);
        engine._gratisArtifactInst = areaInst;
        try { return script.resolve ? await script.resolve(engine, pi, selectedIds, validTargets, ...(o.mitKosten ? [engine._takePaidArtifactCost(name, pi)] : [])) : undefined; } finally { engine._gratisArtifactInst = null; }
      }),
    });
  } catch (err) {
    console.error('[FreeArtifact] resolve error:', err.stack || err.message);
    kette = { negated: false, chainFormed: false, resolveResult: null };
  }
  await engine._delay(100);

  if (areaInst && areaInst.zone !== 'area') engine._untrackCard(areaInst.id);   // negiert/abgebrochen: die Karte ist wieder nur ein Stapeleintrag
  const rr = kette.resolveResult;
  if (engine.nimmOpferFizzle?.() && rr) { delete rr.aborted; delete rr.cancelled; }   // gerettetes Opfer: fizzelt, ist aber gespielt
  if (o.mitKosten) engine._verwerfeArtefaktKosten();
  if (!kette.negated && (rr?.aborted || rr?.cancelled)) { if (o.mitKosten) engine.goldAnkerSchliessen(pi, name); zurueck(); return false; }
  if (o.mitKosten) {
    if (!kette.negated && (script.oncePerGame || script.oncePerGameKey)) (ps._oncePerGameUsed instanceof Set ? ps._oncePerGameUsed : (ps._oncePerGameUsed = new Set())).add(script.oncePerGameKey || name);
    if (preis > 0 && !script.manualGoldCost && !kette.negated) await engine._payCardCost(pi, preis, { cardName: name });
    engine.goldAnkerSchliessen(pi, name);
    engine.verbraucheArtefaktRabatt(pi);
  }

  // ④ Wohin die Karte danach kommt
  const aufAblage = async (dest) => {
    await gibFrei(engine, pi, key, name, { dest });
    engine.legeInStapel(pi, dest === 'deleted' ? 'deleted' : 'discard', name);
    engine.sync();
  };
  if (kette.negated) {
    await negiertWeglegen(engine, pi, key, name, source, kette);
  } else if (gs._spellPlacedOnBoard) {
    delete gs._spellPlacedOnBoard;                    // die Karte hat sich selbst aufs Brett gelegt
    await gibFrei(engine, pi, key, name, { dest: 'center' });
  } else if (rr?.keepInHand === true && !engine.handZugangGesperrt(pi)) {
    await gibFrei(engine, pi, key, name, { dest: 'hand' });
    await engine.handZugangFenster(pi, name, { source });
  } else {
    await aufAblage(script.deleteOnUse ? 'deleted' : 'discard');
  }

  // ⑤ Nachlauf — dieselben Sammelpunkte wie beim Handspiel
  if (!kette.negated) {
    try {
      await engine.runHooks('afterArtifactUsed', { artifactName: name, playerIdx: pi, _skipReactionCheck: true });
    } catch (err) { console.error('[FreeArtifact] afterArtifactUsed:', err.message); }
  }
  await engine.runHooks('onAnyActionResolved', {
    actionType: 'artifact', playerIdx: pi, cardName: name, playedCardName: name, heroIdx: -1, _skipReactionCheck: true,
  });
  if (gs._spellEndsTurn) {                            // Open Invitation: „ending your turn"
    delete gs._spellEndsTurn;
    if (!gs.result && [2, 3, 4].includes(gs.currentPhase)) {
      await engine.advanceToPhase(pi, 5, { turnEndSource: { name, owner: pi } });
    }
  }
  engine.sync();
  return 'artifact';
}

async function spieleKostenlos(engine, pi, name, opts = {}) {
  const ps = engine.gs.players[pi];
  const weg = spielweg(engine, pi, name, opts);
  if (!weg || !ps || !liegtOben(ps, name, opts)) return false;
  const key = opts.key;
  const source = opts.source || null;
  return weg === 'equip'
    ? await legeAn(engine, pi, name, key, source, opts)
    : await spieleNormal(engine, pi, name, key, source, opts);
}

module.exports = { spielweg, spieleKostenlos, fizzleOhnePlatz };
