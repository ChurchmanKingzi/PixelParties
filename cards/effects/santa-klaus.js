// ═══════════════════════════════════════════
//  CARD EFFECT: „Santa Klaus"
//  Hero — Divinity / Infiltration, 400 HP / 40 ATK
//
//  "Whenever this Hero uses an Attack or Spell, you must add 2 cards
//   from your hand to your opponent's hand."
//
//  ── ZWEI HAELFTEN ─────────────────────────────────────────────────
//  ① DER PREIS IST PFLICHT, ALSO MUSS ER ZAHLBAR SEIN.
//     ★ Al 14.9.: „He cannot act while the player has fewer than 2
//     cards in hand (not counting the card used for the Action)."
//     Das ist kein Nebensatz, sondern eine Spielbarkeits-Sperre: ohne
//     sie koennte Santa einen Zauber wirken, dessen „must"-Kosten
//     danach nicht zu bezahlen waeren.
//
//     Umgesetzt ueber `canPlayCard` — den vorhandenen Helden-Riegel in
//     `validateActionPlay`.
//
//     ★ DIE SCHWELLE HAENGT AN DER HERKUNFT (Als Befund 14.9.):
//       • VON DER HAND gespielt → die Karte liegt zum Pruefzeitpunkt
//         noch mit drin und zaehlt nicht als Reserve: DREI noetig.
//       • NICHT von der Hand (Coolness-Stack, Bifab, eine Ability-
//         Aktion wie Adventurousness) → die Hand ist unangetastet:
//         ZWEI genuegen.
//
//     Dafuer reicht `validateActionPlay` seit v1077 die Herkunft als
//     sechstes Argument durch (`{ handIndex, fromHand, fromCreation }`).
//     Eine erste Fassung hatte pauschal drei verlangt und damit die
//     Nicht-Hand-Wege um eins zu streng gesperrt.
//
//  ② DER PREIS SELBST. „whenever this Hero USES" — es zaehlt der
//     Einsatz, auch ein NEGIERTER (Spielgestalter 23.12.2026):
//     `afterSpellResolved` bei Erfolg, `afterSpellPrevented` /
//     `afterAttackPrevented` bei Negation. Alle drei decken AUCH die
//     Sonderwege ab (zusaetzliche, freie, sofortige, Ersatz-Aktionen).
//
//     Der Spieler waehlt selbst, welche zwei Karten gehen.
//     `actionTransferCardToOppHand` ist der kanonische Weg (Chatty
//     Town Guard) und traegt die Handsperren der Gegenseite mit.
// ═══════════════════════════════════════════

const { gegnerHandGesperrt } = require('./_gegnerhand-sperre');
const CARD_NAME = 'Santa Klaus';
const { hatEffekt } = require('./_gained-effects-shared');   // eigener Name ODER gewonnener Effekt (Night, Pseudonia …)
const PREIS = 2;

module.exports = {
  trefferHooks: ['afterSpellResolved'],   // gelten mit dem Stand VOR dem Treffer (Entscheidung 65, `engine._schlagBeginn`)
  jeSpellEinmal: true,   // Chaos Magic, die zu einem anderen Spell wurde, ist EIN Spell (Engine `_wurdeZu`)
  activeIn: ['hero'],

  /**
   * ★ Kann Santa diese Karte ueberhaupt spielen? (Als Ruling 14.9.)
   *
   * Nur Attacks und Spells sind betroffen — eine Kreatur zu beschwoeren
   * oder eine Ability anzulegen loest den Preis nicht aus und darf
   * deshalb auch nicht gesperrt sein.
   */
  canPlayCard(gs, pi, heroIdx, cardData, engine, herkunft) {
    const typ = cardData?.cardType;
    if (typ !== 'Attack' && typ !== 'Spell') return true;
    // Z1 (H03-22): „the player" = KONTROLLEUR. Die Engine ruft mit der BRETTSEITE (`pi`) oder dem
    // Kontrolleur; die Hand gehoert immer dem Kontrolleur des Helden (Muster Saint Nicolas `heldUndHand`).
    let hero = gs.players[pi]?.heroes?.[heroIdx];
    if (!hatEffekt(hero, CARD_NAME)) {
      const fremd = (gs.players || []).map(p => p?.heroes?.[heroIdx])
        .find(h => hatEffekt(h, CARD_NAME) && h.charmedBy === pi);
      if (fremd) hero = fremd;
    }
    const ps = gs.players[hero?.charmedBy ?? hero?.permaControlBy ?? pi];
    if (!ps) return true;
    // Z6 (H03-13): ein NEGIERTER Santa wirkt nicht - sein "must"-Preis entfaellt (der Hook ist stillgelegt), also darf auch die
    // Spielbarkeits-Sperre nicht greifen (Saint Nicolas macht es ebenso).
    if (hero?.statuses?.negated) return true;   // der geprüfte Hero, nicht der eigene auf demselben Platz (geliehener Santa)
    // W7b (H03-14, Al 14.10.): kann die Gegenseite die Pflicht-Karten nicht annehmen (Hand-/Such-Sperre), wuerde der „must"-Preis
    // nie faellig - die Aktion waere gratis. Dann gesperrt (wie Saint Nicolas, Cool Presents).
    if (engine?._isSearchBlocked && engine._isSearchBlocked(engine.opponentOf(gs.players.indexOf(ps)), {}, 'deck')) return false;
    if (gegnerHandGesperrt(gs, gs.players.indexOf(ps))) return false;   // Spielgestalter 16.12.: Sperre der Gegnerhand
    // Kommt die Karte von der Hand, liegt sie zum Pruefzeitpunkt noch
    // dort und zaehlt nicht als Reserve. Ohne Herkunftsangabe (alte
    // Aufrufer) wird der Hand-Fall angenommen — das ist die sichere
    // Richtung, weil ein unbezahlbarer „must" schlimmer waere.
    const ausHand = herkunft ? !!herkunft.fromHand : true;
    // Eine gerade aufloesende eigene Karte (Reaction waehrend der eigenen Attack) liegt noch auf der Hand, ist aber keine Reserve mehr.
    const reserve = engine?._handOhneAufloesendeKarte ? engine._handOhneAufloesendeKarte(ps) : (ps.hand || []);
    return reserve.length >= (ausHand ? PREIS + 1 : PREIS);
  },

  hooks: {
    afterSpellPrevented: (ctx) => module.exports.hooks.afterSpellResolved(ctx),
    afterAttackPrevented: (ctx) => module.exports.hooks.afterSpellResolved(ctx),

    /**
     * Santa hat eine Attack oder einen Spell benutzt.
     * `casterIdx`/`heroIdx` grenzen auf ihn selbst ein — genau wie bei
     * Pharaoh, der denselben Textbaustein traegt.
     */
    afterSpellResolved: async (ctx) => {
      const pi = ctx.cardOwner;
      // Styx 28.9.: „dieser Held" = Brettseite + Index, nicht Kontrolleur.
      if ((ctx.heroOwner ?? ctx.casterIdx) !== (ctx.cardHeroOwner ?? pi)) return;
      if (ctx.heroIdx !== ctx.cardHeroIdx) return;
      const cd = ctx.spellCardData;
      if (!cd || (cd.cardType !== 'Spell' && cd.cardType !== 'Attack')) return;

      const engine = ctx._engine;
      const ps = engine.gs.players[pi];
      const ops = engine.gs.players[engine.opponentOf(pi)];
      if (!ps || !ops) return;

      // „you MUST add 2 cards" — kein Ausstieg. Liegen wider Erwarten
      // weniger auf der Hand (ein Effekt hat sie waehrend der
      // Aufloesung geleert), wird gegeben, was da ist.
      await engine.alsEineGabe(async () => {   // beide Karten EIN Vorgang (Mary Crestmas)
        for (let n = 0; n < PREIS; n++) {
          // ★ Z4 (H03-12): der soeben gewirkte Zauber liegt noch in der Hand, ist aber keine Geschenkkarte
          // (`canPlayCard` rechnet ihn ebenfalls nicht als Reserve).
          const eligibleIndices = engine._handIndizesOhneAufloesende(ps);
          if (eligibleIndices.length === 0) break;

          let handIndex = eligibleIndices[0];
          if (eligibleIndices.length > 1) {
            const wahl = await engine.promptGeneric(pi, {
              type: 'pickHandCard',
              giftToOpponent: true,   // CPU-Leitplanke Crystals: Lastkarten zuerst verschenken
              title: CARD_NAME,
              description: `Give a card to ${ops.username} (${n + 1} of ${PREIS}).`,
              eligibleIndices,
              cancellable: false,   // „must"
            });
            if (wahl && wahl.handIndex != null) handIndex = wahl.handIndex;
          }

          const ok = await engine.actionTransferCardToOppHand(pi, handIndex, {
            source: CARD_NAME,
          });
          if (!ok) break;   // Gegenseite kann nicht annehmen (handLocked)
        }
      });

      engine.log('santa_klaus_gift', {
        player: ps.username, to: ops.username, card: ctx.spellName || null,
      });
      engine.sync();
    },
  },

  /**
   * CPU: sie muss abgeben, hat aber die Wahl. Ohne Eintrag lehnt der
   * generische Responder ab und die Engine nimmt den ersten Platz —
   * hier ist das sogar in Ordnung, aber der Prompt ist `cancellable:
   * false`, also soll die CPU ihn bewusst beantworten.
   */
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'generic') return undefined;
    if (promptData?.title !== CARD_NAME) return undefined;
    if (promptData.type !== 'pickHandCard') return undefined;
    const idx = (promptData.eligibleIndices || [])[0];
    return idx == null ? undefined : { handIndex: idx };
  },
};
