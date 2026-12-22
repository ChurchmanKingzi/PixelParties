'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "The Light Brigade Marches"
//  Spell (Normal, Lv3, Magic Arts + Support Magic) — PP DRF
//
//  „Delete up to 3 cards from your hand. Then, add the same number of cards +1 from your discard pile to your hand. You can only play 1 "The Light Brigade Marches" per turn.
//   This counts as an additional Action."
//
//  (Vorher: Reaction, Lv2, Decay Magic + Support Magic — jetzt Normal, Lv3, Magic Arts + Support Magic.)
//
//  ── Ablauf ────────────────────────────────────────────────────────────
//  ① Wahl (abbrechbar, noch nichts bezahlt): bis zu 3 Handkarten (`handPick`, ohne die gerade auflösende Karte), danach GENAU N+1 Karten aus der eigenen Ablage (`cardGalleryMulti`,
//     `validCounts: [N+1]`; hat die Ablage weniger, so viele wie da sind). Jede Kopie ist ein eigener Eintrag. Gelöschte Karten kommen nie in die Ablage, können also nicht gewählt werden.
//  ② Das „1 pro Zug"-Limit wird NACH der letzten abbrechbaren Wahl gestempelt (`claimHOPT`); eine negierte/verpuffte Ausspielung verbraucht es trotzdem (`onFizzledPlay`).
//  ③ Prozession (`play_zone_animation` `light_brigade_march`, Client `app-fx-126.jsx`): die Light Brigade — Lolek vorn, dahinter Bartas und Tryse, Gon und Nomu, Doq und Saya, Toras und Rha'Bi —
//     marschiert aus der Hand; die gewählten Handkarten fliegen in ihrer Mitte zum Gelöscht-Stapel (`deleteFromPile`, Rettungsfenster inklusive: eine gerettete Karte zählt NICHT als gelöscht),
//     weiter zur Ablage, und die gewählten Ablagekarten (`addCardFromDiscardToHand`, Sperren: Ablage-Ausgang, Such-Sperre) fliegen eskortiert zurück in die Hand. Gelöscht wird zuerst, dann gezählt:
//     hinzugefügt werden (tatsächlich gelöscht + 1) Karten. Zeiten spiegeln `PP_FX126` (Client).
//  „This counts as an additional Action" → `inherentAction`. Kein Ziel, kein Held-Effekt.
//
//  CPU: löscht nichts und holt die beste Karte der Ablage (immer +1 Karte, ohne Verlust); `cpuShouldPlay` bei nicht leerer Ablage.
// ═══════════════════════════════════════════

const { eligibleIndicesWithoutResolving } = require('./_hand-resolve');

const CARD_NAME = 'The Light Brigade Marches';
const HOPT_KEY = 'the-light-brigade-marches';
const MAX_LOESCHEN = 3;
// Zeiten der Prozession (ms) — spiegeln PP_FX126 (app-fx-126.jsx): Auftritt, Marsch MIT Karten, Marsch ohne Karten, Rast an den Stapeln, Abgang, Abstand zwischen zwei Kartenflügen (klein: die Karten fliegen dicht beieinander),
// LANDUNG = die Karten landen so viel NACH der Spitze am Stapel (sie fliegen etwas langsamer als die Spitze, damit die Eskorte mithält: sie landen, wenn die Mitte der Formation ankommt).
const LB = { ENTER: 350, LEG_KARTEN: 1500, LEG_LEER: 850, PAUSE: 700, EXIT: 400, STAFFEL: 45, LANDUNG: 300, REIHE: 200 };

function schonGespielt(gs, pi) { return gs.hoptUsed?.[`${HOPT_KEY}:${pi}`] === gs.turn; }

/** Darf aus der eigenen Ablage etwas auf die Hand? (Sperren: Ablage-Ausgang, Such-Sperre) */
function ablageOffen(engine, pi) {
  const ps = engine.gs.players[pi];
  if (!ps || (ps.discardPile || []).length === 0) return false;
  if (!engine.pileOutAllowed(pi, 'discard', { source: CARD_NAME })) return false;
  if (ps._discardLockedTurn === engine.gs.turn) return false;
  return !engine._isSearchBlocked(pi, { source: CARD_NAME }, 'discard');
}

/** Anzahl der Karten in allen Gelöscht-Stapeln (zum Erkennen, ob eine Löschung wirklich stattfand — Rettungskarten halten sie auf). */
const geloeschtGesamt = (engine) => engine.gs.players.reduce((s, p) => s + (p?.deletedPile || []).length, 0);

module.exports = {
  // Spielgestalter-Entscheidung 16.11.2026: eine negierte Ausspielung verbraucht das „1 pro Zug"-Limit trotzdem.
  onFizzledPlay: ({ engine, pi }) => { engine.claimHOPT(HOPT_KEY, pi); },

  inherentAction: true,   // „This counts as an additional Action."

  spellPlayCondition(gs, pi, engine) {
    const eng = engine || gs._engineRef;
    if (schonGespielt(gs, pi)) return false;
    return !eng || ablageOffen(eng, pi);
  },

  cpuShouldPlay(engine, pi) { return ablageOffen(engine, pi); },
  /** CPU: nichts löschen (so gewinnt sie immer genau eine Karte); die Ablage-Wahl bleibt der Standardwahl der Galerien (beste Karte). */
  cpuResponse(engine, kind, promptData) {
    if (kind === 'generic' && promptData?.type === 'handPick' && promptData.title === CARD_NAME) return { selectedCards: [] };
    return undefined;
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      if (!ps) { gs._spellCancelled = true; return; }
      if (schonGespielt(gs, pi) || !ablageOffen(engine, pi)) { gs._spellCancelled = true; return; }

      // ① Welche Handkarten werden gelöscht? (0 bis 3, die auflösende Karte selbst ist keine Wahl)
      const waehlbar = eligibleIndicesWithoutResolving(ps)();
      let loeschen = [];   // [{ handIndex, cardName }]
      if (waehlbar.length > 0) {
        const wahl = await engine.promptGeneric(pi, {
          type: 'handPick', title: CARD_NAME,
          description: `Delete up to ${MAX_LOESCHEN} cards from your hand. Then you add that many cards +1 from your discard pile (${(ps.discardPile || []).length} in it).`,
          eligibleIndices: waehlbar, minSelect: 0, maxSelect: Math.min(MAX_LOESCHEN, waehlbar.length),
          confirmLabel: '🛡️ March!', cancellable: true,
        });
        if (!wahl || wahl.cancelled || !Array.isArray(wahl.selectedCards)) { gs._spellCancelled = true; return; }
        const gesehen = new Set();
        for (const c of wahl.selectedCards) {
          if (!c || !waehlbar.includes(c.handIndex) || gesehen.has(c.handIndex) || ps.hand[c.handIndex] !== c.cardName) continue;
          gesehen.add(c.handIndex); loeschen.push({ handIndex: c.handIndex, cardName: c.cardName });
          if (loeschen.length >= MAX_LOESCHEN) break;
        }
      }

      // ② Welche Karten kommen aus der Ablage? Genau N+1 (oder so viele wie da sind).
      const ablage = ps.discardPile || [];
      const anzahl = Math.min(loeschen.length + 1, ablage.length);
      const galerie = ablage.map((name, i) => ({ name, source: 'discard', entryId: `dp-${i}` }));
      let holen = [];   // Namen
      const g = await engine.promptGeneric(pi, {
        type: 'cardGalleryMulti', cards: galerie, title: CARD_NAME,
        description: `Choose ${anzahl} card${anzahl === 1 ? '' : 's'} from your discard pile to add to your hand.`,
        validCounts: [anzahl], selectCount: anzahl, minSelect: anzahl,
        confirmLabel: '🛡️ Add!', cancellable: true,
      });
      if (!g || g.cancelled) { gs._spellCancelled = true; return; }
      const benutzt = new Set();
      if (Array.isArray(g.selectedIndices) && g.selectedIndices.length) {
        for (const gi of g.selectedIndices) { const e = galerie[gi]; if (e && !benutzt.has(gi)) { benutzt.add(gi); holen.push(e.name); } }
      } else if (Array.isArray(g.selectedCards)) {
        for (const raw of g.selectedCards) {
          const name = typeof raw === 'string' ? raw : raw?.cardName || raw?.name;
          const gi = galerie.findIndex((e, k) => e.name === name && !benutzt.has(k));
          if (gi >= 0) { benutzt.add(gi); holen.push(name); }
        }
      }
      holen = holen.slice(0, anzahl);
      if (holen.length === 0) { gs._spellCancelled = true; return; }

      // ③ Ab hier gibt es keinen Abbruch mehr: das Limit ist verbraucht.
      engine.claimHOPT(HOPT_KEY, pi);
      engine.log('light_brigade_marches', { player: ps.username, delete: loeschen.map(c => c.cardName), add: holen });

      const nDel = loeschen.length;
      const mitAnimation = !engine._fastMode && !engine._inMctsSim;
      if (mitAnimation) {
        const beine = (nDel > 0 ? LB.LEG_KARTEN + LB.PAUSE : 0) + LB.LEG_LEER + LB.PAUSE + LB.LEG_KARTEN;
        engine._broadcastEvent('play_zone_animation', {
          type: 'light_brigade_march', owner: pi, heroIdx: -1, zoneSlot: -1, nDel, nAdd: holen.length, zeiten: LB,
          duration: LB.ENTER + beine + LB.EXIT + 4 * LB.REIHE + 800,
        });
        await engine._delay(LB.ENTER);
      }

      // Karten löschen: von hinten nach vorn (stabile Handplätze); alle fliegen in EINEM Marsch zum Gelöscht-Stapel und landen zusammen.
      let tatsaechlich = 0;
      if (nDel > 0) {
        const absteigend = [...loeschen].sort((a, b) => b.handIndex - a.handIndex);
        await engine.abwurfStapel(pi, absteigend.length, { source: CARD_NAME, deleteMode: true }, async () => {   // EIN Vorgang (Cute Bunny)
        for (let k = 0; k < absteigend.length; k++) {
          const c = absteigend[k];
          const versatz = k * LB.STAFFEL;
          if (k > 0) await engine._delay(LB.STAFFEL);
          const vorher = geloeschtGesamt(engine);
          const idx = ps.hand[c.handIndex] === c.cardName ? c.handIndex : ps.hand.lastIndexOf(c.cardName);
          if (idx < 0) continue;
          await engine.deleteFromPile(pi, 'hand', c.cardName, { handIdx: idx, source: CARD_NAME, sourceOwner: pi, flug: mitAnimation ? { flugMs: Math.max(500, LB.LEG_KARTEN + LB.LANDUNG - versatz), flightStyle: 'brigade' } : {} });
          if (geloeschtGesamt(engine) > vorher) tatsaechlich++;
        }
        });
        engine.sync();
        if (mitAnimation) await engine._delay(Math.max(0, LB.LEG_KARTEN - (absteigend.length - 1) * LB.STAFFEL) + LB.PAUSE);
      }
      // Marsch zur Ablage (ohne Karten), Rast
      if (mitAnimation) await engine._delay(LB.LEG_LEER + LB.PAUSE);

      // Hinzufügen: tatsächlich gelöscht + 1 — die Karten fliegen eskortiert in die Hand zurück.
      const soll = Math.min(tatsaechlich + 1, holen.length);
      const handVorher = (ps.hand || []).length;
      let geholt = 0;
      for (let k = 0; k < soll; k++) {
        const name = holen[k];
        if (!(ps.discardPile || []).includes(name)) continue;
        if (k > 0 && mitAnimation) await engine._delay(LB.STAFFEL);
        if (mitAnimation) {
          engine._broadcastEvent('play_pile_transfer', {
            owner: pi, cardName: name, from: 'discard', to: 'hand', toHandIdx: handVorher + geholt, finalHandSize: handVorher + soll, zielLayout: true,
            flugMs: Math.max(500, LB.LEG_KARTEN + LB.LANDUNG - k * LB.STAFFEL), flightStyle: 'brigade',
          });
        }
        const inst = await engine.addCardFromDiscardToHand(pi, name, pi, { source: CARD_NAME });
        if (inst) geholt++;
        engine.sync();
      }
      if (mitAnimation) await engine._delay(Math.max(0, LB.LEG_KARTEN - (soll - 1) * LB.STAFFEL) + LB.EXIT + 4 * LB.REIHE);   // + die Nachzügler der letzten Etappe
      engine.log('light_brigade_marches_done', { player: ps.username, deleted: tatsaechlich, added: geholt });
      engine.sync();
    },
  },

  _test: { LB, ablageOffen },
};
