'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Maho, the Cute Magical Girl"  (v1307, neuer Text)
//  Hero — 400 HP, 40 ATK — Adventurousness / Charme — Cute
//
//  "This Hero may once per turn summon Double Creature as an additional
//   Action. Whenever this Hero summons a Creature, you may add a Double
//   Spell from your deck to your hand."
//
//  ① Heldenvertrag `grantsInherentActionForCard` (wie Baaliel): eine
//     Double Creature, die MAHO beschwoert, kostet keine Aktion — einmal
//     pro Zug, hart pro Spieler (Heldeneffekt, Als Ruling 22.9.). Die
//     Sperre setzt erst die WIRKLICH gratis erfolgte Beschwoerung.
//  ② „Whenever this Hero summons": nur, wenn Maho die Beschwoerung SELBST
//     durchfuehrt (Als Ruling 23.9.) — `onAnyActionResolved` mit
//     `actionType: 'creature'` und Mahos Platz als `heroIdx`. Kreaturen,
//     die ein Effekt nur in ihre Zonen setzt, zaehlen nicht.
//     Suche Deck → Hand: Such-Template Bauform ② (unter der Such-Sperre
//     wird nicht angeboten), Galerie als Hand-Suche gekennzeichnet.
// ═══════════════════════════════════════════
const { istDoppelKreatur, istDoppelSpell } = require('./_double-shared');
const { skipIfSearchBlocked } = require('./_search-shared');

const CARD_NAME = 'Maho, the Cute Magical Girl';
const SPERRE = (pi) => `maho-free-summon:${pi}`;

module.exports = {
  activeIn: ['hero'],

  grantsInherentActionForCard(gs, seite, heroIdx, cardData, engine) {
    if (!istDoppelKreatur(cardData)) return false;
    // `seite` = Brettseite; gestempelt wird der KONTROLLEUR (`ctx.cardOwner`) — bei einer übernommenen Maho zwei verschiedene (wie Baaliel)
    const hero = gs.players[seite]?.heroes?.[heroIdx];
    const pi = hero && engine?.heroSideOf ? engine.heroSideOf(seite, hero) : seite;
    return gs.hoptUsed?.[SPERRE(pi)] !== gs.turn;
  },

  hooks: {
    // Auch Reaction- und Surprise-Creatures beschwört dieser Hero (Spielgestalter 23.12.2026).
    onReactionResolved: (ctx) => module.exports.hooks.onAnyActionResolved(ctx),
    onSurpriseResolved: (ctx) => module.exports.hooks.onAnyActionResolved(ctx),
    onHeroPlaced: (ctx) => module.exports.hooks.onAnyActionResolved(ctx),   // „place", das von ihr ausgeht (Entscheidung 150)

    onActionPrevented: (ctx) => module.exports.hooks.onAnyActionResolved(ctx),   // negiert ist benutzt (`_action-shared.js`)
    onAnyActionResolved: async (ctx) => {
      if (ctx.actionType !== 'creature') return;
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      if (ctx.playerIdx !== pi || ctx.heroIdx !== ctx.cardHeroIdx) return;
      // Styx 28.9.: `heroOwner` = Brettseite des Beschwoerer-Helden; Maho selbst als Objekt.
      const feld = ctx.cardHeroOwner ?? pi;
      if ((ctx.heroOwner ?? ctx.playerIdx) !== feld) return;
      const db = engine._getCardDB();
      const hero = ctx.attachedHero ?? gs.players[feld]?.heroes?.[ctx.cardHeroIdx];
      if (!hero?.name || hero.hp <= 0) return;

      // ① Gratis-Beschwoerung verbraucht — nicht, wenn die Kreatur durch ihren eigenen Text Zusatzaktion war (Dragoneggs, White Dragoneer)
      if (ctx.isInherent && !ctx.eigeneZusatzaktion && istDoppelKreatur(db[ctx.playedCardName])) {
        if (!gs.hoptUsed) gs.hoptUsed = {};
        gs.hoptUsed[SPERRE(pi)] = gs.turn;
      }

      // ② Suche
      const ps = gs.players[pi];
      const spells = [...new Set((ps.mainDeck || []).filter(n => istDoppelSpell(db[n])))].sort((a, b) => a.localeCompare(b));   // nie in Deckreihenfolge zeigen
      if (spells.length === 0) return;
      if (skipIfSearchBlocked(engine, pi, CARD_NAME)) return;
      const wahl = await engine.promptGeneric(pi, {
        type: 'cardGallery', title: CARD_NAME, source: CARD_NAME,
        description: `${hero.name} summoned a Creature! You may add a Double Spell from your deck to your hand.`,
        cards: spells.map(name => ({ name, source: 'deck' })),
        cancellable: true, searchToHand: true, searchPile: 'deck',   // Hand-Suche (Such-Template)
      });
      const name = wahl?.cardName;
      if (!name || !spells.includes(name)) return;
      await engine.showTriggeredEffect(CARD_NAME, { playerIdx: pi });
      const ok = await engine.actionAddCardFromDeckToHand(pi, name, { source: CARD_NAME });
      if (ok) engine.log('double_class', { player: ps.username, card: CARD_NAME, text: `added ${name} from the deck` });
      engine.sync();
    },
  },

  cpuResponse(engine, kind, p) {
    if (kind !== 'generic' || p?.title !== CARD_NAME || p?.type !== 'cardGallery') return undefined;
    const db = engine._getCardDB();
    const stufe = (c) => engine.aktuelleStufe(db[c.name], engine._cpuPlayerIdx, { pileSide: 'deck' });   // aktuelle Stufe im Deck (Castle of the Light Brigade …)
    const best = [...(p.cards || [])].sort((a, b) => stufe(b) - stufe(a))[0];
    return best ? { cardName: best.name, source: best.source } : undefined;
  },
};
