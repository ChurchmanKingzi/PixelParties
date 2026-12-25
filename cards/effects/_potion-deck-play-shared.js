'use strict';
// ═══════════════════════════════════════════
//  GETEILT: Karten des POTION DECKS, die keine Potions sind (Kerthwack, Chaos-Diamond, Pinta), „as if you played it from your hand" auflösen
//
//  Spielgestalter 23.12.2026 (Mischief Militia - Colored Snow): liegt oben eine Creature, wird sie beschworen,
//  ein Spell/eine Attack gewirkt, ein Artifact gespielt — wenn möglich, und MIT Kosten (Gold, Opfer, Wisdom …). Eine Action kostet es nicht; Level, Schule und Sperren gelten.
//
//    spieleAusPotionDeck(engine, pi, name, { source, key }) → Promise<boolean>
//      Voraussetzung: `name` liegt OBEN im Potion Deck und wird in der Bildmitte gehalten (`haltenImZentrum`, Schlüssel `key`).
//    spieleOderLoesche(engine, pi, name, { source, danachLoeschen }) → Promise<boolean>
//      Ganzer Ablauf für Colored Snow, Potion Launcher, Tuscan Mystic: legt `name` nach oben, hält sie in der Bildmitte, spielt sie; geht das nicht, verpufft sie sichtbar in den
//      Gelöscht-Stapel. `danachLoeschen` (Mystic: „Delete both revealed cards afterwards"): was nach dem Spielen in der Ablage liegt, wird gelöscht; was auf dem Brett liegt, bleibt.
//    istAnderePotionDeckKarte(engine, name): keine Potion?
//      `true`: gespielt, die Karte ist weitergeflogen. `false`: nicht möglich, sie liegt unverändert oben (der Aufrufer entsorgt sie).
// ═══════════════════════════════════════════

const { hasCardType, frostStumm } = require('./_hooks');
const { gibFrei, haltenImZentrum } = require('./_deck-top-shared');

function kannHandeln(engine, hero, seite, heroIdx) {
  return !!hero?.name && hero.hp > 0 && !frostStumm(engine, hero) && !hero.statuses?.stunned && !engine.heroAbilityLevelsBlanked(seite, heroIdx);   // nur die harte Negierung
}

/** Eigene Heroes (auch übernommene), die `name` jetzt wie von der Hand wirken könnten. */
function wirker(engine, pi, name) {
  const cd = engine._getCardDB()[name];
  if (engine.getBlockedSpells(pi, [name]).includes(name)) return [];
  if (engine.areaKarteGesperrt(cd, pi, { kapazitaet: true })) return [];
  return engine.heroesControlledBy(pi).filter(({ physOwner: feld, heroIdx, hero }) => kannHandeln(engine, hero, feld, heroIdx)
    && engine.heroMeetsLevelReq(feld, heroIdx, cd, feld !== pi ? { levelSourcePi: pi } : {})
    && engine.kannSofortWirken(pi, heroIdx, name, feld)).map(({ physOwner: feld, heroIdx, hero }) => ({ feld, heroIdx, hero }));
}

/** Eigene Heroes mit Landeplatz für die Creature `name` (Pinta-Prüfung: Level, eigene Bedingungen, Zonen). */
function beschwoerer(engine, pi, name) {
  const { moeglicheZonen, opferZonen } = require('./pinta-the-singing-ship')._test;
  return engine.heroesControlledBy(pi).filter(({ hero, physOwner, heroIdx }) => kannHandeln(engine, hero, physOwner, heroIdx))
    .map(({ physOwner: feld, heroIdx, hero }) => {
      const frei = moeglicheZonen(engine, pi, feld, heroIdx, name);
      return { feld, heroIdx, hero, zonen: frei.length > 0 ? frei : opferZonen(engine, pi, feld, heroIdx, name) };   // volle Zonen: die Creature dort wird geopfert (Blue-Ice Dragon)
    }).filter(k => k.zonen.length > 0);
}

async function waehleHeld(engine, pi, kandidaten, beschreibung, source) {
  if (kandidaten.length === 1) return kandidaten[0];
  const ziele = kandidaten.map(k => ({ id: `hero-${k.feld}-${k.heroIdx}`, type: 'hero', owner: k.feld, heroIdx: k.heroIdx, cardName: k.hero.name }));
  const antwort = await engine.promptEffectTarget(pi, ziele, {
    title: source, source, description: beschreibung, confirmLabel: '✨ This Hero!', confirmClass: 'btn-success', cancellable: false, maxTotal: 1, minRequired: 1,
  });
  const id = Array.isArray(antwort) ? antwort[0] : antwort;
  return kandidaten.find(k => `hero-${k.feld}-${k.heroIdx}` === id) || kandidaten[0];
}

async function spieleAusPotionDeck(engine, pi, name, { source, key } = {}) {
  const ps = engine.gs.players[pi];
  const cd = engine._getCardDB()[name];
  if (!ps || !cd || (ps.potionDeck || [])[0] !== name) return false;

  if (hasCardType(cd, 'Spell') || hasCardType(cd, 'Attack')) {
    const kandidaten = wirker(engine, pi, name);
    if (kandidaten.length === 0) return false;
    const w = await waehleHeld(engine, pi, kandidaten, `Choose the Hero that performs ${name}.`, source);
    engine.takeFromPileSync(ps, 'potionDeck', 0, { source });
    await gibFrei(engine, pi, key, name, { dest: 'discard' });
    engine.legeInStapel(ps, 'discard', name, { still: true });
    engine._trackCard(name, pi, 'discard');
    engine.sync();
    engine._forceNonCancellable = (engine._forceNonCancellable || 0) + 1;
    try {
      await engine._castSpellImmediately(pi, w.heroIdx, name, {
        fromZone: 'deck', pool: [name], poolIndex: 0, bereitsInAblage: true, pruefen: true, by: source, wieAusHand: true, alsZusatzaktion: true,
        ...(w.feld !== pi ? { heroOwner: w.feld } : {}),
      });
    } finally { engine._forceNonCancellable--; }
    return true;
  }

  if (hasCardType(cd, 'Artifact') && !hasCardType(cd, 'Creature')) {
    return !!(await require('./_free-artifact-shared').spieleKostenlos(engine, pi, name, { source, key, stapel: 'potionDeck', mitKosten: true, pflicht: true }));
  }

  if (hasCardType(cd, 'Creature')) {
    const kandidaten = beschwoerer(engine, pi, name);
    if (kandidaten.length === 0) return false;
    const w = await waehleHeld(engine, pi, kandidaten, `Choose the Hero that summons ${name}.`, source);
    let zone = w.zonen[0];
    if (w.zonen.length > 1) {
      const wahl = await engine.promptGeneric(pi, {
        type: 'zonePick', title: source, description: `Summon ${name} into which Support Zone?`, previewCardName: name, zones: w.zonen, cancellable: false, heroShortcut: false,
      });
      zone = w.zonen.find(x => x.slotIdx === wahl?.slotIdx && x.heroIdx === wahl?.heroIdx) || zone;
    }
    const slot = zone.slotIdx;
    return !!(await engine.summonFromPile(pi, 'potionDeck', name, w.heroIdx, slot, {
      source, alsZusatzaktion: false, flug: false, hookExtras: { _isNormalSummon: false, ...(zone.opferInstIds ? { _requiredSacrificeInstIds: zone.opferInstIds } : {}) },
      nachKostenAnim: async () => { await gibFrei(engine, pi, key, name, { dest: 'support', destHeroIdx: w.heroIdx, destSlotIdx: slot, destSide: w.feld }); },
      ...(w.feld !== pi ? { heldSeite: w.feld } : {}),
    }));
  }
  return false;
}

function istAnderePotionDeckKarte(engine, name) {
  const cd = engine._getCardDB()[name];
  return !!cd && !hasCardType(cd, 'Potion');
}

async function spieleOderLoesche(engine, pi, name, { source, danachLoeschen = false } = {}) {
  const ps = engine.gs.players[pi], deck = ps?.potionDeck || [];
  const platz = deck.indexOf(name);
  if (platz < 0) return false;
  if (platz > 0) deck.unshift(...deck.splice(platz, 1));   // engine-direkt-ok: Reihenfolge im eigenen Potion Deck, der Rest wird danach gemischt bzw. gelöscht
  const inAblage = () => (ps.discardPile || []).filter(n => n === name).length;
  const vorher = inAblage();
  const key = await haltenImZentrum(engine, pi, name, { source, from: 'potionDeck' });
  if (await spieleAusPotionDeck(engine, pi, name, { source, key })) {
    if (danachLoeschen && inAblage() > vorher) await engine.deleteFromPile(pi, 'discard', name, { source, sourceOwner: pi });
    return true;
  }
  await engine.zeigeFizzle(name, { playerIdx: pi, log: true, grund: 'not_possible' });
  if ((ps.potionDeck || [])[0] === name) {
    engine.takeFromPileSync(ps, 'potionDeck', 0, { source });
    await gibFrei(engine, pi, key, name, { dest: 'deleted' });
    engine.legeInStapel(ps, 'deleted', name, { still: true });
  }
  return false;
}

module.exports = { spieleAusPotionDeck, spieleOderLoesche, istAnderePotionDeckKarte };
