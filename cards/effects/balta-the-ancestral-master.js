// ═══════════════════════════════════════════
//  CARD EFFECT: "Balta, the Ancestral Master"
//  Ascended Hero — „Ancestral" (PP MBS1), Regeln: `_ancestral-shared.js`
//
//  "You must play this Hero from your hand on top of a "Balta, the Ancestral Student" you control that has 3 level 3
//  Abilities attached to it. This Ascension condition cannot be ignored or substituted. This Hero can use all level 3
//  and lower Spells regardless of their level. You may once per turn openly add exactly 3 Spells with different names
//  from your deck to your hand."   Ascension Bonus: Draw 3 cards.
//
//  Die 3 Spells zeigt EIN gemeinsames Fenster beim Gegner, das er wegklicken muss (Spielgestalter 31.12.2026).
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');

const CARD_NAME = 'Balta, the Ancestral Master';
const BASIS_NAME = 'Balta, the Ancestral Student';
const ANZAHL = 3;

/** Verschiedene Spells im Deck als Galerie. */
function spellGalerie(engine, pi) {
  const zahl = {};
  const db = engine._getCardDB();
  for (const name of (engine.gs.players[pi]?.mainDeck || [])) {
    if (db[name] && hasCardType(db[name], 'Spell')) zahl[name] = (zahl[name] || 0) + 1;
  }
  return Object.entries(zahl).sort(([a], [b]) => a.localeCompare(b)).map(([name, count]) => ({ name, source: 'deck', count }));
}
function kannHolen(engine, pi) {
  const ps = engine.gs.players[pi];
  if (!ps || ps.handLocked || engine._isSearchBlocked(pi, { source: CARD_NAME }, 'deck')) return false;
  return engine.pileOutAllowed(pi, 'deck', { sourceOwner: pi }) && spellGalerie(engine, pi).length >= ANZAHL;
}

module.exports = {
  // ★ CPU-Lücke (siehe `_cpu-leitplanken.js`): wer Rails für ein Deck mit dieser Karte baut, muss sie behandeln.
  cpuLuecke: 'Die CPU holt die drei höchststufigen Spells, ohne die Ancestral-Reihenfolge (1./2./3. Karte) zu planen.',

  activeIn: ['hero'],
  heroEffect: true,

  ascensionConditionLive: true,
  ascensionCondition(gs, pi, heroIdx, engine, heroOwner) {
    const seite = heroOwner ?? pi;
    if (gs.players[seite]?.heroes?.[heroIdx]?.name !== BASIS_NAME) return false;
    return engine.abilityStapelNamen(seite, heroIdx).filter(s => (s || []).length >= 3).length >= 3;
  },
  async onAscensionBonus(engine, pi) {
    await engine.actionDrawCards(pi, 3, { source: CARD_NAME });
  },

  canBypassLevelReqForCard(gs, pi, heroIdx, cardData, engine, opts) {
    return cardData?.cardType === 'Spell' && (opts?.level ?? engine.originalStufe(cardData)) <= 3;   // stufe-ok: opts.level ist die von der Engine berechnete aktuelle Stufe dieser Kopie
  },

  canActivateHeroEffect(ctx) {
    const hero = ctx.attachedHero;
    return !!hero?.name && hero.hp > 0 && kannHolen(ctx._engine, ctx.cardOwner);
  },

  cpuResponse(engine, art, daten) {
    if (art !== 'generic' || daten?.type !== 'cardGalleryMulti') return undefined;
    const db = engine._getCardDB();
    const rang = (daten.cards || []).map((c, i) => ({ i, name: c.name, lv: engine.originalStufe(db[c.name]) })).sort((a, b) => b.lv - a.lv).slice(0, ANZAHL);
    return { selectedCards: rang.map(r => r.name), selectedIndices: rang.map(r => r.i) };
  },

  async onHeroEffect(ctx) {
    const engine = ctx._engine, pi = ctx.cardOwner, ps = engine.gs.players[pi];
    if (!kannHolen(engine, pi)) return false;
    const antwort = await engine.promptGeneric(pi, {
      type: 'cardGalleryMulti', cards: spellGalerie(engine, pi), selectCount: ANZAHL, minSelect: ANZAHL,
      title: CARD_NAME, description: 'Add exactly 3 Spells with different names from your deck to your hand.',
      confirmLabel: '📿 Recall!', searchToHand: true, searchPile: 'deck', cancellable: true,
    });
    const namen = [...new Set(antwort && !antwort.cancelled ? antwort.selectedCards || [] : [])].filter(n => ps.mainDeck.includes(n));
    if (namen.length !== ANZAHL) return false;
    const ereignis = await engine.aufdeckTutorEreignis(pi, namen, CARD_NAME, { together: true });
    const geholt = [];
    for (const name of namen) {
      if (ereignis.geloescht.includes(name)) continue;
      const r = await engine.actionAddCardFromDeckToHand(pi, name, { source: CARD_NAME, reveal: false, shuffle: false, _noKrates: true, _aufdeckGemeldet: true });
      if (r === true) geholt.push(name);
    }
    engine.shuffleDeck(pi, 'main');
    if (geholt.length && !ereignis.fensterGezeigt) await engine.revealSearchedCards(pi, geholt, CARD_NAME, { together: true, ohneFlug: true });
    engine.sync();
    return true;
  },
};
