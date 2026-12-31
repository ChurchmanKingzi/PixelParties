'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Gloomy Village"
//  Spell (Area, Decay Magic Lv1) — PP DRF
//
//  „While this Area Spell remains on the board, each player must, if they control more than 2 Creatures at the end of their turn, choose Creatures they control and sacrifice them until
//   they control 2 Creatures."
//  Spielgestalter 16.12.2026: das zählt ausdrücklich als SACRIFICE (Kartentext von „send them to the discard pile" auf „sacrifice" geändert) — es löst alles aus, was auf ein Opfer reagiert
//  (`onCreatureSacrificed`, Zähler „Kreaturen geopfert", Extra Life, Corpse Cannibal & Co.) und lässt Chosen Sacrifice aus der Hand einspringen.
//
//  Ablauf (`onTurnEnd`, feuert je Area-Instanz am Ende JEDES Zuges; der Zugspieler ist `ctx.activePlayer`):
//   1. Wer die Kreaturen kontrolliert (`controller`, auch seitenfremd beschworene), zählt: ≤ 2 → nichts. Spieler, die von Areas ausgenommen sind (Shipwrecked, W82), sind nicht betroffen;
//      Kreaturen unter Diver Helmet („unaffected by Areas") sind keine Opfer-Kandidaten (sie zählen als kontrolliert, müssen aber nicht geopfert werden).
//   2. Der Spieler WÄHLT genau so viele seiner Kreaturen, wie er über 2 liegt (nicht: „defeat", sondern Opfer über `engine.resolveSacrificeCost`: Opfer-Haken, Zähler, Extra Life, Rettung
//      durch Barrier of Undying, Hand-Ersatz). Auch in diesem Zug beschworene Kreaturen sind wählbar. Kreaturen, die nicht geopfert werden können („cannot be sacrificed", Cardinal Beasts),
//      sind keine Kandidaten.
//   3. Chosen Sacrifice („When you would sacrifice a Creature you control, you may instead sacrifice this Creature in your hand"): der Hand-Ersatz erscheint in der Wahl und zählt als Opfer,
//      ersetzt aber eine Kreatur auf dem Brett — steht der Spieler danach noch über 2, wird weiter gewählt („until they control 2"). Fortschritt = weniger Brett-Kreaturen ODER weniger
//      Handkarten; ohne Fortschritt (Rettung durch Barrier of Undying …) endet die Schleife.
//
//  Bild: jede gewählte Kreatur wird ausgegraut und trist (Idle-Sprite bzw. Kartenbild in Grautönen, per Dither) und „schlurft" schwebend zum Ablagestapel ihres Besitzers
//  (`play_gloomy_schlurf`, Client `app-fx-119.jsx`); danach geschieht das Opfer ohne eigenen Pile-Flug (`skipPileTransfer`). Hintergrund der Area: `GloomyVillageOverlay`
//  in `public/app-areas.jsx` (graues, tristes, teils zerstörtes Dorf). Logs `gloomy_village`.
// ═══════════════════════════════════════════

const { isAreaImmuneInst } = require('./_diver-helmet-shared');

const CARD_NAME = 'Gloomy Village';
const LIMIT = 2;
const EVENT = 'play_gloomy_schlurf';
const SCHLURF_MS = 2400;   // spiegelt PP_FX119.SCHLURF_MS (app-fx-119.jsx)

/** Anzahl der Kreaturen, die `pi` kontrolliert (Brett, offen; Kontrolle statt Seite). */
function kontrollierte(engine, pi) {
  return engine.creaturesMitHeld().filter(c => c.zone === 'support' && !c.faceDown && (c.controller ?? c.owner) === pi
    && engine.zaehltAlsCreature(c) && !engine.kreaturImAbgang(c));
}

module.exports = {
  // 'hand' für das Selbstlegen; 'area' für den Dauereffekt (Zugende-Haken, solange sie liegt).
  activeIn: ['hand', 'area'],

  // Ohne Wertrechnung (symmetrisch, beide Seiten betroffen) spielt die CPU die Karte nicht von sich aus.
  cpuSkipProactive: true,

  hooks: {
    onPlay: async (ctx) => {
      if (ctx.cardZone !== 'hand') return;
      if (ctx.playedCard?.id !== ctx.card.id) return;
      await ctx._engine.placeArea(ctx.cardOwner, ctx.card);
    },

    /** Ende JEDES Zuges: der Zugspieler opfert Kreaturen, bis er 2 kontrolliert. */
    onTurnEnd: async (ctx) => {
      if (ctx.cardZone !== 'area') return;
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.activePlayer;
      const ps = gs.players[pi];
      if (!ps || gs.result) return;
      if (engine.spielerIstVonAreasAusgenommen?.(pi)) return;   // W82 (Shipwrecked)

      const shim = { cardOwner: pi, card: { id: null }, cardName: CARD_NAME, cardHeroIdx: -1 };
      const filter = (c) => !isAreaImmuneInst(engine, c.inst)   // Diver Helmet: „unaffected by Areas"
        && (!c.inst.counters?.untargetable_all || engine.nieUnzielbar(c.inst));   // „choose Creatures they control and sacrifice them": anders als ein bloßes Opfer eine Wahl (Thicket)
      let opfer = 0;
      for (let schutz = 0; schutz < 24; schutz++) {
        const brett = kontrollierte(engine, pi);
        const zuViel = brett.length - LIMIT;
        if (zuViel <= 0) break;
        const waehlbar = engine.getSacrificableCreatures(pi).filter(filter);
        if (waehlbar.length === 0) break;                                   // niemand opferbar: nichts mehr zu tun
        const n = Math.min(zuViel, waehlbar.length);
        // Enhanced Guard Dog (Entscheidung 198, Spielgestalter 26.12.2026): genau 1 Karte ginge durch die Area des GEGNERS in die Ablage — er darf sie negieren; die Village tut dann für den Rest
        // der Runde nichts mehr, es wird nichts geopfert.
        const village = ctx.card.controller ?? ctx.cardOwner;
        if (schutz === 0 && n === 1 && village !== pi) {
          const marke = gs._spellNegatedByEffect;
          const negiert = await engine._checkDestroyReactions(pi, 'a Creature', { name: CARD_NAME, owner: village, controller: village }, { sourceOwner: village, sourceName: CARD_NAME, victimZone: 'support' });
          if (marke === undefined) delete gs._spellNegatedByEffect; else gs._spellNegatedByEffect = marke;   // hier löst kein Guss auf: die Marke des Dogs gälte sonst dem nächsten Spell
          if (negiert) { engine.log('gloomy_village_negated', { player: ps.username }); break; }
        }
        const handVorher = (ps.hand || []).length;
        const bezahlt = await engine.resolveSacrificeCost(shim, {
          minCount: n, maxCount: n,
          title: `${CARD_NAME} — Sacrifice`,
          description: `Gloomy Village: you control ${brett.length} Creatures. Choose ${n} of them to sacrifice (until you control ${LIMIT}).`,
          confirmLabel: '🗡️ Sacrifice!',
          cancellable: false,
          filter,
          sacrificeAnimation: false,            // das Bild ist das Schlurfen zum Ablagestapel (app-fx-119)
          skipPileTransfer: true,
          onTributesChosen: async (_c, picked) => {
            const ziele = (picked || []).map(t => t.cardInstance).filter(i => i && i.zone === 'support');
            if (ziele.length === 0) return;
            for (const inst of ziele) {
              engine._broadcastEvent(EVENT, {
                owner: engine.physicalSide(inst), heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot, cardName: inst.name,
                discardOwner: engine.kartenBesitzerVon(inst),
              });
            }
            await engine._delay(SCHLURF_MS);
          },
        });
        if (bezahlt) opfer += n;
        const nachher = kontrollierte(engine, pi).length;
        const fortschritt = nachher < brett.length || (ps.hand || []).length < handVorher;
        if (!fortschritt) break;                                            // gerettet / nichts passiert: keine Endlosschleife
      }
      if (opfer > 0) engine.log('gloomy_village', { player: ps.username, sacrificed: opfer });
      engine.sync();
    },
  },

  /** CPU: die schwächsten Kreaturen (niedrigste Max-HP, Hand-Ersatz zuerst) opfern. */
  cpuResponse(engine, kind, payload) {
    if (kind !== 'effectTarget' || payload?.config?.title !== `${CARD_NAME} — Sacrifice`) return undefined;
    const ziele = (payload.validTargets || []).filter(t => !t.ineligible);
    const n = payload.config.minRequired ?? 1;
    const wert = (t) => (t.type === 'hand' ? -1 : (t._meta?.maxHp ?? 0));
    return ziele.slice().sort((a, b) => wert(a) - wert(b)).slice(0, n).map(t => t.id);
  },
};
