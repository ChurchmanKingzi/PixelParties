'use strict';
// ═══════════════════════════════════════════
//  GETEILT: „play it immediately without paying its Cost" für ein Artifact, das gerade aus dem Deck kommt (Als Vorgabe 10.10.)
//
//  Sky Archeologist deckt die oberste Deckkarte auf (sie liegt in der Bildmitte, `_deck-top-shared.js`); ist sie ein Artifact, darf er es SOFORT für 0 Gold
//  spielen. „Sofort" heißt (Als Korrektur 10.10.): die Karte wird NICHT erst auf die Hand gegeben, sie wirkt auf der Stelle — mit Zielwahl, Kettenfenster
//  und allem, was dazugehört. Will der Spieler sie nicht spielen, bricht er ab oder ist sie nicht spielbar, ändert sich NICHTS: sie bleibt oben im Deck.
//
//    spielweg(engine, pi, name)                  → 'equip' | 'artifact' | 'creature' | null   (null = nicht spielbar; reine Abfrage, ändert nichts)
//    spieleKostenlos(engine, pi, name, { source, key })
//                                                → 'equip' | 'artifact' | 'creature' | false
//
//  `spieleKostenlos` setzt voraus: die Karte liegt OBEN im Deck und wird in der Bildmitte gehalten (`haltenImZentrum`, Schlüssel `key`).
//    • Rückgabe `'equip'` / `'artifact'`: die Karte wurde gespielt und ist schon weitergeflogen (Platz bzw. Ablage / Gelöscht / Hand / Deck) — der
//      Aufrufer lässt sie in Ruhe.
//    • Rückgabe `false`: nichts ist passiert (abgelehnt, abgebrochen, scheitert), die Karte liegt unverändert oben im Deck und noch in der Mitte — der
//      Aufrufer schickt sie zurück (`gibFrei(..., { dest: 'deck' })`).
//
//  ── SPIELBARE ARTIFACTS ─────────────────────────────────────────────────
//    • EQUIPMENT  → wird an einen gewählten Helden gelegt, eigene wie gegnerische nach den Regeln der Karte (`engine.handEquipPlaetze`, `equipArtifactToHero`: `onPlay`/`onCardEnterZone`); die Karte fliegt aus der Mitte auf den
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
//    • ARTIFACT CREATURE (Pollution Spewer, Robird, Debt-O-Trons) → Zone wie beim Handspiel, dann beschwören, „if possible": ihre eigenen Bedingungen gelten (Debt-O-Tron: weniger als
//                   0 Gold und 1 Handkarte löschen; das ist kein Cost). Entscheidung 179, Spielgestalter 26.12.2026.
//    • NICHT spielbar (bleiben im Deck): Reaction ohne `proactivePlay`, Surprise, `neverPlayable`,
//      (mit `mitKosten`: auch bei fehlendem Gold) Boomerangs Artifact-Sperre, Hand-/Zieh-/Stapel-/Beschwörungs-/Such-Sperren der Karte, das kartenseitige Spielbarkeits-Tor (`canPlayWithHero`,
//      `canActivate`), eine Zielkarte ohne gültiges Ziel, Item Lock ohne Handkarte zum Löschen.
// ═══════════════════════════════════════════

//  ── `opts.mitKosten` / `opts.stapel` (Spielgestalter 23.12.2026: Colored Snow & Co. „as if you played it from your hand") ──
//    `stapel: 'potionDeck'`: die Karte liegt oben im POTION Deck (Kerthwack). `mitKosten: true`: der Preis wird bezahlt (Grundpreis wie von der Hand; `manualGoldCost`
//    rechnet im `resolve` selbst, also ohne Gratis-Scope), `payArtifactCost` (Opfer, Abwurf) ebenso; das Kettenglied gilt als Handspiel (The Master's Plan, Tool Freezer).

//  ── `opts.stapel: 'coolnessStack'` (Swagdri: „immediately play it without paying its Cost as if it was part of your hand") ──
//    Die Karte liegt oben im COOLNESS STACK (keine Bildmitte, kein `key`). Es gelten alle Spielbedingungen der Hand (auch „1 pro Spiel", das Einmal-Limit wird gestempelt), das Kettenglied ist
//    ein Handspiel; Artifact Creatures sind spielbar; ihr Besitzer bleibt (gestohlene Karte); `loescheAblage`: statt in die Ablage geht sie in den Gelöscht-Stapel.

//  ── `opts.stapel: 'hand'` + `handIdx` + `mitKosten` (Cleansing of the Land: „immediately use it") — eine NORMALE Artifact-Karte (Smuggler's Pier) von diesem Handplatz, zum vollen Preis.

const { isEquipArtifact, equipArtifactToHero } = require('./_orchestra-shared');
const { hasCardType } = require('./_hooks');
const { loadCardEffect } = require('./_loader');
const { spielfrageNichtAusHand } = require('./_hand-resolve');
const { gibFrei } = require('./_deck-top-shared');

/** Zielkarte? (Skript liefert Ziele und eine Zielkonfiguration.) */
const istZielend = (script) => !!(script && typeof script.getValidTargets === 'function' && script.targetingConfig);

const FELD = { deck: 'mainDeck', potionDeck: 'potionDeck', hand: 'hand' };
const stapelVon = (o) => (o && o.stapel) || 'deck';
const vomStack = (o) => stapelVon(o) === 'coolnessStack';
const vonHand = (o) => stapelVon(o) === 'hand';
const liegtOben = (ps, name, o) => (vonHand(o) ? ps?.hand?.[o.handIdx] === name : vomStack(o) ? ps?.coolnessStack?.at(-1) === name : (ps?.[FELD[stapelVon(o)]] || [])[0] === name);
/** Zählt wie von der Hand gespielt (Kettenglied, Einmal-Limits). */
const alsHand = (o) => !!o.mitKosten || vomStack(o);
const preisVon = (engine, pi, name, o) => (o?.mitKosten ? (engine.artifactPlayCost(pi, name, vonHand(o) ? o.handIdx : undefined).cost || 0) : 0);   // aus der Hand zählt die konkrete Kopie (Scales-Leihgabe: doppelt)

function zielKonfig(engine, pi, script, name, o = {}) {
  const config = typeof script.targetingConfig === 'function'
    ? preisfrage(engine, pi, o, () => script.targetingConfig(engine.gs, pi, preisVon(engine, pi, name, o), engine))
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
  if (config.dynamicCostPerTarget != null) { config.dynamicCostPerTarget = 0; config.dynamicCostRabatt = 0; config.maxTotal = 99; }
  return config;
}

/** Fragen der Karte, die mit ihrem eigenen Preis rechnen (Book of Doom, Dark Gear, Staff of Illusions), gelten wie ihr `resolve` im Gratis-Scope — mit `mitKosten` rechnen sie mit echtem Gold. */
const preisfrage = (engine, pi, o, fn) => (o?.mitKosten ? fn() : engine.imGratisScope(pi, fn));

function zielListe(engine, pi, script, o) {
  try { return preisfrage(engine, pi, o, () => script.getValidTargets(engine.gs, pi, engine)) || []; }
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
  if (engine.namenGesperrt(pi, name)) return null;   // „you cannot play cards with that name this turn" (Inventing, Divine Gift of Creation, Tamed Hell Fox …)
  // Item Lock: jedes Artifact kostet das Löschen einer Handkarte — ohne Handkarte kein Spiel.
  if (ps.itemLocked && (ps.hand || []).length < 1) return null;
  // Die Karte verlässt das Deck.
  if (stapelVon(o) === 'deck' && !engine.pileOutAllowed(pi, 'deck', { sourceOwner: pi })) return null;
  if (engine.einmalProSpielVerbraucht(pi, name)) return null;   // „You can only play 1 … per game" gilt auch gratis (Smug Coin, Perfect Disguise …)

  const script = loadCardEffect(name);
  if (script?.neverPlayable && !(vomStack(o) && script.playableFromCoolnessStack)) return null;
  if (vomStack(o) || vonHand(o)) {   // dieselben Tore wie beim Handspiel
    if (engine.isHandPlayLocked(pi, name) || engine.isBorisBlocked(script, pi)) return null;
  }
  if (o.mitKosten) {   // dieselben Tore wie `doUseArtifactEffect`: Preis
    const preis = preisVon(engine, pi, name, o);
    if (!script?.manualGoldCost && !engine.canAffordGold(pi, preis, name)) return null;
    if (script?.manualGoldCost && script.goldPerTarget && preis > 0 && engine.goldSpendBlocked(pi)) return null;
  }

  if (isEquipArtifact(cd)) {
    const plaetze = vomStack(o) ? require('./_coolness-shared').ausruestPlaetze(engine, pi, name) : engine.handEquipPlaetze(pi, name);
    return plaetze.length > 0 ? 'equip' : null;
  }

  // Alles Weitere: Normal (auch Reaction mit `proactivePlay`).
  if (hasCardType(cd, 'Creature') && !script?.placesOnOpponentBoard) return artefaktKreaturZonen(engine, pi, name).length > 0 ? 'creature' : null;
  if (!script) return null;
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
  if (engine.ziehSperreTrifft(script, ps)) return null;
  if (engine._cardBlockedBySearchLock?.(script, cd, ps, pi)) return null;
  if (script.blockedByHandLock && ps.handLocked) return null;
  if (script.blockedByPileLock && engine.isPileLockedFor(pi)) return null;
  if (script.blockedBySummonLock && ps.summonLocked) return null;
  try { if (script.canActivate && !preisfrage(engine, pi, o, () => script.canActivate(gs, pi, engine))) return null; }
  catch { /* kaputtes Tor sperrt nicht */ }

  if (istZielend(script)) {
    try {
      const config = zielKonfig(engine, pi, script, name, o);
      if (!config.alwaysConfirmable && zielListe(engine, pi, script, o).filter(t => !t?.ineligible).length === 0) return null;
    } catch { return null; }   // eine Zielkonfiguration, die wirft, macht die Karte unspielbar
    return 'artifact';
  }
  return typeof script.resolve === 'function' ? 'artifact' : null;
}

/**
 * Area bzw. Artifact Creature, die nur am fehlenden Platz (oder einer Area-Sperre) scheitert: sichtbar fizzeln (Spielgestalter 22.12.2026). Andere unspielbare
 * Artifacts (Reaction …) zeigen nichts. Gibt true zurück, wenn gefizzelt wurde; die Karte bleibt oben im Deck.
 */
async function fizzleOhnePlatz(engine, pi, name, source) {
  const cd = engine._getCardDB()[name];
  const script = loadCardEffect(name);
  if (!cd || !hasCardType(cd, 'Artifact') || spielweg(engine, pi, name)) return false;
  const area = (cd.subtype || '').toLowerCase().split('/').some(t => t.trim() === 'area');
  if (!area && !hasCardType(cd, 'Creature')) return false;
  await engine.zeigeFizzle(name, { playerIdx: pi, grund: 'no_zone', log: true });
  return true;
}

/** Zonen, in die `pi` diese Artifact Creature wie von der Hand spielen darf (`doPlayArtifact`: der Held muss nur kontrolliert sein, nicht handlungsfähig). */
function artefaktKreaturZonen(engine, pi, name) {
  if (engine.gs.players[pi]?.summonLocked || engine.getSummonBlockedFor(pi, name)) return [];
  const cd = engine._getCardDB()[name];
  const script = loadCardEffect(name);
  const tor = (hi) => spielfrageNichtAusHand(engine.gs.players[pi], () => script.canPlayWithHero(engine.gs, pi, hi, cd, engine));   // die Karte selbst liegt nicht auf der Hand
  const out = [];
  for (const { physOwner, heroIdx, hero } of engine.heroesControlledBy(pi)) {
    if (physOwner !== pi && !engine.kontrollRechte(physOwner, heroIdx).beschwoeren) continue;
    if (script?.canPlayWithHero && !tor(heroIdx)) continue;
    if (!engine.isCreatureSummonable(name, physOwner, heroIdx)) continue;
    (engine.gs.players[physOwner].supportZones?.[heroIdx] || []).forEach((_, si) => {
      if (!engine.supportSlotBelegt(physOwner, heroIdx, si) || require('./_alice-shared').canShareInto(engine, pi, heroIdx, si, name, physOwner)) out.push({ heroIdx, slotIdx: si, owner: physOwner, label: `${hero.name} · Slot ${si + 1}` });
    });
  }
  return out;
}

/**
 * Woher die Karte kommt und wohin sie fliegt: Deck/Potion Deck (sie wird in der Bildmitte gehalten, `gibFrei`) oder Coolness Stack (Flug vom Stapel, ihr Besitzer bleibt).
 * `nimm()` → true/false · `zurueck()` unverrichtet zurück nach oben · `flug(dest)` · `meldeAbgang(dest)` „removed from your Coolness Stack" · `besitzer()`
 */
function herkunft(engine, pi, name, key, source, o) {
  if (vonHand(o)) {
    let besitzer = pi;
    return {
      nimm: () => { const ps = engine.gs.players[pi]; besitzer = engine.gs.players.indexOf(engine.handKartenBesitzerPs(pi, name, o.handIdx)); return !!engine.takeFromPileSync(ps, 'hand', o.handIdx); },
      zurueck: () => { engine.returnToPile(pi, 'hand', name, o.handIdx); engine.sync(); },
      flug: (dest) => {
        const f = { owner: pi, cardName: name, from: 'hand', fromHandIdx: o.handIdx };
        if (dest === 'discard') engine._broadcastEvent('play_pile_transfer', { ...f, to: 'discard' });
        else if (dest === 'deleted') engine._broadcastEvent('play_pile_transfer', { ...f, to: 'deleted' });
        else if (dest === 'deck') engine._broadcastEvent('play_pile_transfer', { ...f, to: 'deck' });
      },
      besitzer: () => besitzer,
      ablage: (dest) => dest,
      meldeAbgang: async () => {},
    };
  }
  if (!vomStack(o)) {
    return {
      nimm: () => engine.takeFromPile(pi, stapelVon(o), 0, { source }),
      zurueck: () => { engine.returnToPile(pi, stapelVon(o), name, 0); engine.sync(); },
      flug: (dest) => gibFrei(engine, pi, key, name, { dest }),
      besitzer: () => pi,
      ablage: (dest) => dest,
      meldeAbgang: async () => {},
    };
  }
  let genommen = null;
  const { stackFlug } = require('./_coolness-shared');
  const besitzer = () => (genommen?.inst ? engine.kartenBesitzerVon(genommen.inst) : pi);
  return {
    nimm: async (still = false) => !!(genommen = await engine.actionPopCoolnessStackTo(pi, 'board', { source, still })),
    zurueck: () => engine.coolnessStackZurueck(pi, genommen),
    flug: (dest, zu = pi) => stackFlug(engine, pi, name, dest, zu),
    besitzer,
    ablage: (dest) => (o.loescheAblage && dest === 'discard' ? 'deleted' : dest),
    // „when a card is removed from your Coolness Stack" (Hipdall) — erst jetzt steht fest, wohin sie ging
    meldeAbgang: (dest) => engine.runHooks('onCardLeaveZone', { card: genommen.inst, cardName: name, leavingCardName: name, leavingOwner: besitzer(), fromZone: 'coolnessStack', fromOwner: pi, toZone: dest }),
  };
}

/** Eine in der Kette negierte Karte geht dorthin, wohin die Negation sie schickt. */
async function negiertWeglegen(engine, ort, name, source, kette) {
  const dieb = kette.negatedToHandOf;
  if (kette.negatedToDeck) {
    await ort.flug('deck');
    engine.legeInStapel(ort.besitzer(), 'deck', name, { mischen: true });
  } else if (Number.isInteger(dieb) && engine.gs.players[dieb]) {
    await ort.flug('center');
    await engine.handZugangFenster(dieb, name, { source });
    engine._tagHandCardOrigin?.(dieb, name, ort.besitzer());   // kehrt später zum Besitzer zurück
  } else {
    const dest = kette.negatedToDeleted ? 'deleted' : ort.ablage('discard');
    await ort.flug(dest);
    engine.legeInStapel(ort.besitzer(), dest, name);
    engine.sync();
    await ort.meldeAbgang(dest);
  }
}

/** Artifact Creature vom Deck, Potion Deck oder Coolness Stack: Zone wählen, Kettenfenster, beschwören (Eintritts-Haken der Beschwörung wie beim Handspiel). */
async function spieleKreatur(engine, pi, name, key, source, o) {
  const zonen = artefaktKreaturZonen(engine, pi, name);
  const wahl = await engine.promptGeneric(pi, {
    type: 'zonePick', title: source || name, description: `Place ${name} into which Support Zone?${o.mitKosten ? '' : ' (without paying its Cost)'}`, zones: zonen, cancellable: !o.pflicht, heroShortcut: false,
  });
  const platz = wahl && !wahl.cancelled && zonen.find(z => z.heroIdx === wahl.heroIdx && z.slotIdx === wahl.slotIdx && z.owner === (wahl.owner ?? pi));
  const ps = engine.gs.players[pi];
  if (!platz || !liegtOben(ps, name, o)) return false;
  const ort = herkunft(engine, pi, name, key, source, o);
  const preis = preisVon(engine, pi, name, o);
  await itemLockZahlen(engine, pi);
  if (!(await ort.nimm(true))) return false;
  engine.log('free_artifact_played', { player: ps.username, card: name, as: 'creature', by: source });
  engine._trackTerrorResolvedEffect?.(pi, name);
  const kette = await engine.executeCardWithChain({
    fromBoard: !alsHand(o), cardName: name, owner: pi, cardType: 'Artifact', goldCost: preis, ohneBezahlung: !o.mitKosten,
    resolve: async () => {
      if (preis > 0) await engine._payCardCost(pi, preis, { cardName: name });
      if (vomStack(o)) await require('./_coolness-shared').stackFlugAufsFeld(engine, pi, name, { seite: platz.owner, heroIdx: platz.heroIdx, slotIdx: platz.slotIdx });
      else await gibFrei(engine, pi, key, name, { dest: 'support', destHeroIdx: platz.heroIdx, destSlotIdx: platz.slotIdx, destSide: platz.owner });
      const besitzer = ort.besitzer();
      const gelegt = await engine.summonCreatureWithHooks(name, platz.owner, platz.heroIdx, platz.slotIdx, {
        source, selfPlacement: true, controller: pi, syncOnPlacement: true, ...(stapelVon(o) === 'deck' ? { hookExtras: engine.deckHookExtras() } : {}),   // „summon a Creature directly from your deck" (Cosmic Manipulation)
      });
      if (!gelegt) { engine.legeInStapel(besitzer, ort.ablage('discard'), name); engine.sync(); return true; }
      if (gelegt.inst) { gelegt.inst.originalOwner = besitzer; if (o.loescheAblage) gelegt.inst._swagdriRouteToDelete = true; }
      return true;
    },
  });
  if (o.mitKosten) engine.verbraucheArtefaktRabatt(pi);
  if (kette.negated) await negiertWeglegen(engine, ort, name, source, kette);
  return 'creature';
}

/** Item Lock: „delete 1 card from your hand to use an Artifact" — wie beim Handspiel (`doUseArtifactEffect`). */
/** `ohne`: diese Karte wartet selbst auf der Hand und zahlt nicht für sich (Deepsea Treasure). */
async function itemLockZahlen(engine, pi, { ohne = null } = {}) {
  const ps = engine.gs.players[pi];
  if (!ps.itemLocked || !(ps.hand || []).length) return;
  const frei = () => { const weg = ohne ? ps.hand.lastIndexOf(ohne) : -1; return ps.hand.map((_, i) => i).filter(i => i !== weg && !engine._istAufloesendeHandkarte(ps, i, false)); };
  if (!frei().length) return;
  await engine.actionPromptForceDiscard(pi, 1, { ...engine.itemLockAbgabe(pi), eligibleIndices: frei });
}

/** Equipment: Platz wählen (Karte liegt in der Mitte), Flug aus der Mitte auf den Platz, anlegen. */
async function legeAn(engine, pi, name, key, source, o = {}) {
  const gs = engine.gs;
  const ps = gs.players[pi];
  const ziele = engine.handEquipPlaetze(pi, name);   // gespielt: dieselben Einschränkungen wie von der Hand (ohne Bindung auch an Gegner-Heroes)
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
      if (preis > 0) await engine.mitReservierterZone(seite, platz.heroIdx, platz.slotIdx, () => engine._payCardCost(pi, preis, { cardName: name }));
      await gibFrei(engine, pi, key, name, { dest: 'support', destHeroIdx: platz.heroIdx, destSlotIdx: platz.slotIdx, destSide: seite });
      inst = await equipArtifactToHero(engine, pi, name, seite, platz.heroIdx, platz.slotIdx, { from: 'genommen', source, animDelay: 120, resistanzGeprueft: true, alsSpiel: true });
      if (!inst) { engine.legeInStapel(pi, 'discard', name); engine.sync(); }   // Platz inzwischen belegt: gespielt und verpufft
      return true;
    },
  });
  if (o.mitKosten) engine.verbraucheArtefaktRabatt(pi);   // „the next Artifact you play": auch negiert (den Preis bucht die Engine)
  if (kette.negated) { await negiertWeglegen(engine, herkunft(engine, pi, name, key, source, o), name, source, kette); return 'equip'; }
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
    validTargets = zielListe(engine, pi, script, o);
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

  await itemLockZahlen(engine, pi);

  // ② Die Karte verlässt das Deck (sie darf bei ihrer Wirkung nicht mehr oben liegen — ein „ziehe eine Karte" zöge sonst sie selbst).
  const ort = herkunft(engine, pi, name, key, source, o);
  if (!(await ort.nimm())) { if (o.mitKosten) engine._verwerfeArtefaktKosten(); return false; }
  engine.log('free_artifact_played', { player: ps.username, card: name, as: 'artifact', by: source });
  engine._trackTerrorResolvedEffect?.(pi, name);
  // Eine Area legt sich als INSTANZ aufs Brett (`placeArea`); von der Hand kommt sie hier nicht.
  const areaInst = (engine._getCardDB()[name]?.subtype || '').toLowerCase() === 'area' ? engine._trackCard(name, pi, 'deck', -1, -1) : null;
  if (areaInst && ort.besitzer() !== pi) areaInst.originalOwner = ort.besitzer();

  // ③ Kettenfenster + Wirkung (Gratis-Scope erst für die Wirkung selbst: die Reaktionen des Spielers sind nicht gratis)
  let kette, vorabBezahlt = false;
  try {
    kette = await engine.executeCardWithChain({
      fromBoard: !alsHand(o),   // aus dem DECK gespielt — kein Handspiel (The Master's Plan & Co.); „as if you played it from your hand" (`mitKosten`) schon
      cardName: name, owner: pi, cardType: 'Artifact', ohneBezahlung: !o.mitKosten,
      goldCost: preis > 0 && script.manualGoldCost ? engine.eigenerArtefaktPreis(pi, name, preis, selectedIds, validTargets) : preis,   // wird die Karte negiert, bucht die Engine diesen Preis
      ...(script.manualGoldCost ? { kartenCost: engine.aufgedruckterCost(name, selectedIds, validTargets) } : {}),
      resolve: async () => (o.mitKosten ? (p, fn) => fn() : engine.kostenlosSpielen.bind(engine))(pi, async () => {
        if (zielend) await engine.gateVorZielen(pi, name, selectedIds, validTargets);
        if (o.mitKosten && script.preisVorWirkung && preis > 0 && !script.manualGoldCost) { await engine._payCardCost(pi, preis, { cardName: name }); vorabBezahlt = true; }   // Golden Bananas: erst bezahlen, dann verdienen (wie server.js)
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
  if (!kette.negated && (rr?.aborted || rr?.cancelled)) { if (o.mitKosten) engine.goldAnkerSchliessen(pi, name); ort.zurueck(); return false; }
  if (o.mitKosten) {
    if (preis > 0 && !script.manualGoldCost && !kette.negated && !vorabBezahlt) await engine._payCardCost(pi, preis, { cardName: name });
    engine.goldAnkerSchliessen(pi, name);
    engine.verbraucheArtefaktRabatt(pi);
  }

  // ④ Wohin die Karte danach kommt
  const aufAblage = async (dest) => {
    dest = ort.ablage(dest);
    await ort.flug(dest);
    engine.legeInStapel(ort.besitzer(), dest === 'deleted' ? 'deleted' : 'discard', name);
    engine.sync();
    await ort.meldeAbgang(dest);
  };
  if (kette.negated) {
    await negiertWeglegen(engine, ort, name, source, kette);
  } else if (gs._spellPlacedOnBoard) {
    delete gs._spellPlacedOnBoard;                    // die Karte hat sich selbst aufs Brett gelegt
    await ort.flug('center');
    if (vomStack(o)) {
      const gelegt = areaInst || engine.cardInstances.findLast(c => c.name === name && c.zone === 'support' && !c._swagdriRouteToDelete);
      if (gelegt && ort.besitzer() !== pi) gelegt.originalOwner = ort.besitzer();
      if (gelegt && o.loescheAblage) gelegt._swagdriRouteToDelete = true;
    }
  } else if (rr?.keepInHand === true && !engine.handZugangGesperrt(pi)) {
    await ort.flug('hand');
    await engine.handZugangFenster(pi, name, { source });
    if (ort.besitzer() !== pi) engine._tagHandCardOrigin(pi, name, ort.besitzer());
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
    actionType: 'artifact', playerIdx: pi, cardName: name, playedCardName: name, heroIdx: -1, _skipReactionCheck: true, _imEffekt: true,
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
  // Marke einer äußeren Auflösung nicht mit der eigenen verwechseln
  const aussen = engine.gs._spellPlacedOnBoard;
  delete engine.gs._spellPlacedOnBoard;
  const spiele = async () => {
    if (weg === 'creature') return await spieleKreatur(engine, pi, name, key, source, opts);
    if (weg === 'equip' && vomStack(opts)) return await require('./_coolness-shared').waehleUndRuesteAus(engine, pi, name, { titel: source, source, alsHand: true, loescheAblage: opts.loescheAblage });
    return weg === 'equip'
      ? await legeAn(engine, pi, name, key, source, opts)
      : await engine.alsKarte(pi, name, () => spieleNormal(engine, pi, name, key, source, opts));
  };
  try {
    const gespielt = await spiele();
    if (gespielt) engine.einmalProSpielStempeln(pi, name);   // „You can only play 1 … per game": auch gratis gespielt und auch negiert verbraucht
    return gespielt;
  } finally { if (aussen) engine.gs._spellPlacedOnBoard = aussen; }
}

module.exports = { spielweg, spieleKostenlos, fizzleOhnePlatz, itemLockZahlen, artefaktKreaturZonen };
