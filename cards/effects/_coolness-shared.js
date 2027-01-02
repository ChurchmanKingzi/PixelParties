'use strict';
// ═══════════════════════════════════════════
//  GETEILT: Ausrüstungen vom Coolness Stack spielen (Modnir, Swellpnir, Swagdri, Thrysh)
//
//  Ein Equipment vom Stack ist ein GESPIELTES Artifact: Artifact-Sperre (Boomerang), Kettenfenster (Rusty Touch, Tool Freezer, Misfire) VOR dem Anlegen, der Besitzer der
//  Karte bleibt (gestohlene Karte), übernommene Heroes sind Ziel, abgegebene nicht.
//
//    ausruestPlaetze(engine, pi, name)            → [{ side, heroIdx, slotIdx }]
//    platzZiele(engine, plaetze)                  → Zielliste „Held oder einzelner Platz" für `promptEffectTarget`
//    waehleUndRuesteAus(engine, pi, name, o)      → 'equip' (gespielt, auch negiert) | false (kein Ziel / abgebrochen: nichts passiert)
//    artefaktGesperrt(engine, pi)                 → true unter „You cannot play any Artifacts"
//    einmalProZug(name)                            → „Once per turn" je Kopie eines Creature-Effekts (`benutzt/stempeln/loesen(ctx)`, `schluessel` = `creatureEffectHoptKeys`)
//    vomStackGespielt(inst)                       → „This card has no effect, unless you play it from your Coolness Stack" erfüllt
//    stackFlug / stackFlugAufsFeld                → Flug vom Stack in einen Stapel bzw. auf einen Platz
// ═══════════════════════════════════════════

const { equipDestinations } = require('./_orchestra-shared');
const { loadCardEffect } = require('./_loader');

const artefaktGesperrt = (engine, pi) => { const ps = engine.gs.players[pi]; return ps?._artifactLockTurn === engine.gs.turn || (!!ps?.itemLocked && !(ps.hand || []).length); };   // Hammer Throw: ohne Handkarte kein Artifact

/** „one of your Heroes" (Modnir, Swellpnir): ein übernommener Held, der durch die Kontrolle immun gegen eigene Karten ist (Charme Lv3, Golden Apple), zählt nicht (W31a). */
function ausruestPlaetze(engine, pi, name) {
  const nurEigene = loadCardEffect(name)?.playableFromCoolnessStack === true;
  if (!nurEigene) return engine.handEquipPlaetze(pi, name);   // „immediately play it … as if it was part of your hand" (Swagdri)
  return equipDestinations(engine, pi, name).filter(z => (engine.equipPflichtPlatz(z.side, z.heroIdx, name) >= 0 || !engine.supportSlotBelegt(z.side, z.heroIdx, z.slotIdx))
    && (z.side === pi || !engine.heroImmunGegenEigene(z.side, z.heroIdx, pi)));
}

/** Zielliste der Platzwahl aus `[{ seite, heroIdx, slotIdx, … }]`: je Held seine Plätze (`equip-…`) und der Held selbst (`hero-…`, nimmt den ersten Platz der Liste). */
function platzZiele(engine, plaetze) {
  const helden = new Map();
  for (const { seite, heroIdx, slotIdx, ...rest } of plaetze) {
    const k = `${seite}-${heroIdx}`;
    if (!helden.has(k)) helden.set(k, { plaetze: [], held: { id: `hero-${k}`, type: 'hero', owner: seite, heroIdx, cardName: engine.gs.players[seite].heroes[heroIdx].name, _autoSlot: slotIdx } });
    helden.get(k).plaetze.push({ id: `equip-${k}-${slotIdx}`, type: 'equip', owner: seite, heroIdx, slotIdx, cardName: '', ...rest });
  }
  return [...helden.values()].flatMap(h => [...h.plaetze, h.held]);
}

/** Flug der Karte vom Coolness Stack auf einen Platz; `source` 'deck' = vom Deck. Der Stapelzähler des Clients zählt mit der Landung herunter. */
async function stackFlugAufsFeld(engine, pi, name, { seite, heroIdx, slotIdx }, vomDeck = false) {
  engine._broadcastEvent('attach_hero_fly', {
    ownerIdx: pi, ...(vomDeck ? {} : { source: 'coolnessStack' }), cardName: name, destOwner: seite, destHeroIdx: heroIdx, destZoneSlot: slotIdx,
  });
  await engine._delay(620);
  if (!vomDeck) engine._broadcastEvent('coolness_stack_change', { owner: pi, mode: 'pop', card: name, dest: 'board' });
}

/** Flug vom Coolness Stack in Ablage, Gelöscht, Deck oder Hand ('center': kein Flug). */
async function stackFlug(engine, pi, name, dest) {
  if (dest === 'center') return;
  const hand = engine.gs.players[pi].hand.length;
  engine._broadcastEvent('play_pile_transfer', {
    owner: pi, cardName: name, from: 'coolnessStack', to: dest, sfx: 'discard', ...(dest === 'hand' ? { toHandIdx: hand, finalHandSize: hand + 1 } : {}),
  });
  await engine._delay(450);
}

/** „Once per turn" je Kopie als `gs.hoptUsed`-Schlüssel (Field Standard löst ihn). Eine geliehene Verwendung (`_borrowedUse`) beachtet und setzt ihn nicht. */
function einmalProZug(name) {
  const key = (inst) => `${name}:${inst.id}`;
  return {
    schluessel: (engine, inst) => [key(inst)],
    benutzt: (ctx) => !ctx._borrowedUse && ctx._engine.gs.hoptUsed?.[key(ctx.card)] === ctx._engine.gs.turn,
    stempeln: (ctx) => { const gs = ctx._engine.gs; if (!ctx._borrowedUse) (gs.hoptUsed || (gs.hoptUsed = {}))[key(ctx.card)] = gs.turn; },
    loesen: (ctx) => { if (!ctx._borrowedUse) delete ctx._engine.gs.hoptUsed?.[key(ctx.card)]; },
  };
}

const vomStackGespielt = (inst) => !!inst?.counters?.vomCoolnessStack;

/**
 * Platz wählen und die Karte von dort als Artifact spielen.
 * @param {object} o  { titel, beschreibung, knopf, source (Quellkarte), alsHand (Kettenglied zählt als Handspiel), loescheAblage (Swagdri), ausDeck (Thrysh), vorher (Rückruf nach der Wahl) }
 */
async function waehleUndRuesteAus(engine, pi, name, o = {}) {
  const ps = engine.gs.players[pi];
  const ziele = platzZiele(engine, ausruestPlaetze(engine, pi, name).map(({ side, heroIdx, slotIdx }) => ({
    seite: side, heroIdx, slotIdx, ...(engine.equipPflichtPlatz(side, heroIdx, name) >= 0 ? { _eigeneStapelWahl: true } : {}),   // Darion: Platzwahl, keine Kartenwahl
  })));
  if (!ps || ziele.length === 0 || artefaktGesperrt(engine, pi)) return false;
  const pick = await engine.promptEffectTarget(pi, ziele, {
    maxTotal: 1,   // Einfachauswahl: ein Klick TAUSCHT das Ziel
    title: o.titel || name,
    description: o.beschreibung || `Equip ${name} to a Hero (auto-leftmost-free) or click a specific empty Support Zone.`,
    confirmLabel: o.knopf || '⚔️ Equip',
    confirmClass: 'btn-success',
    cancellable: true,
    exclusiveTypes: true,
    maxPerType: { hero: 1, equip: 1 },
  });
  const sel = pick?.length ? ziele.find(t => t.id === pick[0]) : null;
  if (!sel) return false;
  const platz = { seite: sel.owner, heroIdx: sel.heroIdx, slotIdx: sel.type === 'hero' ? sel._autoSlot : sel.slotIdx };
  const source = o.source || name;

  await require('./_free-artifact-shared').itemLockZahlen(engine, pi);
  // Die Karte verlässt ihren Stapel VOR der Kette (eine Reaktion wie Ragnarock bezahlt mit der Karte darunter, nicht mit ihr).
  const genommen = o.ausDeck
    ? (await engine.takeFromPile(ps, 'deck', name, { source })) && { inst: null }
    : await engine.actionPopCoolnessStackTo(pi, 'board', { source, name, still: true });
  if (!genommen) return false;
  if (o.ausDeck) engine.shuffleDeck(pi, 'main');   // „search your deck": nach der Suche mischen
  if (o.vorher) o.vorher();
  const besitzer = genommen.inst ? engine.kartenBesitzerVon(genommen.inst) : pi;

  const kette = await engine.executeCardWithChain({
    cardName: name, owner: pi, cardType: 'Artifact', goldCost: 0, ohneBezahlung: true, fromBoard: !o.alsHand,
    chosenHero: { owner: platz.seite, heroIdx: platz.heroIdx },
    resolve: async () => {
      await stackFlugAufsFeld(engine, pi, name, platz, !!o.ausDeck);
      const gelegt = engine.safePlaceInSupport(name, platz.seite, platz.heroIdx, platz.slotIdx);
      if (!gelegt?.inst) {   // Platz inzwischen weg: gespielt und verpufft
        engine.legeInStapel(besitzer, o.loescheAblage ? 'deleted' : 'discard', name);
        engine.log('equip_fizzle', { card: name, reason: 'no_free_zone' });
        engine.sync();
        return true;
      }
      const { inst, actualSlot } = gelegt;
      inst.originalOwner = besitzer;
      if (o.loescheAblage) inst._swagdriRouteToDelete = true;
      // Modnir/Swellpnir wirken nur mit dieser Marke; Thrysh spielt auch die Karte aus dem Deck „as if it was the top card of your Coolness Stack".
      inst.counters.vomCoolnessStack = 1;
      engine.log('equip_placed', { card: name, player: ps.username, hero: engine.gs.players[platz.seite].heroes[platz.heroIdx]?.name, from: o.ausDeck ? 'deck' : 'coolnessStack', source });
      engine.sync();
      if (!o.ausDeck && !(await engine.meldeStackAbgangAufsFeld(pi, genommen.inst, inst))) return true;   // Hipdall hat sie auf die Hand geholt
      await engine.runHooks('onPlay', {
        _onlyCard: inst, playedCard: inst, cardName: name, zone: 'support', heroIdx: platz.heroIdx, zoneSlot: actualSlot, _skipReactionCheck: true,
      });
      await engine.runHooks('onCardEnterZone', {
        enteringCard: inst, cardName: name, toZone: 'support', toOwner: platz.seite, toHeroIdx: platz.heroIdx, fromZone: o.ausDeck ? 'mainDeck' : 'coolnessStack',
        _equipAnleger: pi,
      });
      return true;
    },
  });
  if (kette.negated) await negiert(engine, pi, name, besitzer, source, kette, o, genommen.inst);
  engine.einmalProSpielStempeln(pi, name);
  engine.sync();
  return 'equip';
}

/** In der Kette negiert: gespielt, wirkungslos — in den Stapel des Besitzers (bzw. wohin die Negation sie schickt). */
async function negiert(engine, pi, name, besitzer, source, kette, o, popInst) {
  const flug = (ziel) => (o.ausDeck
    ? (engine._broadcastEvent('play_pile_transfer', { owner: pi, cardName: name, from: 'deck', to: ziel, sfx: 'discard' }), engine._delay(450))
    : stackFlug(engine, pi, name, ziel));
  const dieb = kette.negatedToHandOf;
  if (Number.isInteger(dieb) && engine.gs.players[dieb]) {
    await engine.handZugangFenster(dieb, name, { source });
    engine._tagHandCardOrigin(dieb, name, besitzer);   // kehrt später zum Besitzer zurück
    return;
  }
  const ziel = kette.negatedToDeck ? engine.heimDeck(name, besitzer) : (kette.negatedToDeleted || o.loescheAblage) ? 'deleted' : 'discard';
  await flug(ziel);
  engine.legeInStapel(besitzer, ziel, name, { mischen: !!kette.negatedToDeck });
  engine.sync();
  if (!o.ausDeck && !kette.negatedToDeck) {   // „when a card is removed from your Coolness Stack" (Hipdall)
    await engine.runHooks('onCardLeaveZone', { card: popInst, cardName: name, leavingCardName: name, leavingOwner: besitzer, fromZone: 'coolnessStack', fromOwner: pi, toZone: ziel });
  }
}

module.exports = { einmalProZug, platzZiele, ausruestPlaetze, artefaktGesperrt, vomStackGespielt, waehleUndRuesteAus, stackFlug, stackFlugAufsFeld };
