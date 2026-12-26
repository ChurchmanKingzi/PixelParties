// ═══════════════════════════════════════════
//  CARD EFFECT: "Elusive Hind"
//  Creature (Normal, Lv0, 1 HP, Summoning Magic) — PP MS1
//
//  „There can only be 1 "Elusive Hind" on the board at a time.
//   Summon this card into the free Support Zone of a Hero your opponent
//   controls. When this Creature would be affected by a card or effect,
//   its controller may discard 2 cards to negate any effects that card or
//   effect would have on it (including damage). When this Creature is
//   defeated, the player who summoned it may search their deck for up to 2
//   cards with different names, reveal them, and add them to their hand.
//   Summoning this Creature counts as an additional Action."
//
//  ── „There can only be 1 … on the board at a time" (Spielgestalter 24.12.2026) ─
//  BRETTWEIT wie Great Immortal Hydra: liegt irgendwo (beide Seiten, jede Kontrolle)
//  eine offene Hind, ist keine zweite beschwörbar. Die eine Auslegung steht in der
//  Engine (`nurEinerSchonKontrolliert`, liest die Klausel im Kartentext): Handkopien
//  ausgrauen, Platzier-Effekte, Übernahmen; `canSummon`/`beforeSummon` fragen sie.
//
//  ── Umsetzung (Vorbilder: Plant Golem, Warrior of Teocuilatl, Divine Gift) ─
//  • Platzierung: `playOnAnyHeroSide` + `playOnOppSideOnly` (Drag aufs
//    Gegnerbrett bzw. Zonenwahl), `canSummon` verlangt eine freie Zone bei einem
//    lebenden Gegnerhelden; `onPlay` verlegt die Instanz dorthin und setzt NUR
//    `controller` = Gegner. Der Besitzer bleibt der BESCHWÖRER.
//  • `inherentAction: true` — die Beschwörung kostet keine Aktion.
//  • Schutz: zwei Wege wie bei Warrior/Cool Rescuer Monia —
//    `beforeCreatureAffected` (alles außer Schaden) und
//    `beforeCreatureDamageBatch` (Schaden). Es greift nur für DIESE Creature, und
//    bezahlt der KONTROLLEUR (der Gegner des Beschwörers) mit 2 Handkarten;
//    die Abwurf-Auswahl ist die Frage, ihr Cancel/Escape das „Nein"
//    (Hausregel v718). Mit weniger als 2 Handkarten gibt es keine Abfrage.
//  • Tod: der BESCHWÖRER (`cardOriginalOwner`) darf bis zu 2 Karten mit
//    verschiedenen Namen aus seinem Deck suchen (Mehrfach-Tutor → `_noKrates`).
// ═══════════════════════════════════════════

const { baseCardName } = require('./_hooks');
const { freieGegnerZonen, zielZone, verlegen, spielbarOhneEigenenPlatz } = require('./_gegnerzone-shared');

const CARD_NAME = 'Elusive Hind';
const DISCARD_COST = 2;

/**
 * Der Kontrolleur zahlt 2 Handkarten (Abwurf-Auswahl mit Cancel = „Nein").
 * true = bezahlt → die Wirkung wird negiert.
 */
async function bezahlen(engine, inst, ctrl, was) {
  const ps = engine.gs.players[ctrl];
  if (!ps || engine.handSizeWithoutResolving(ctrl) < DISCARD_COST) return false;
  // ★ Spielgestalter-Entscheidung 17.11.2026: „cannot be reacted to" (Surefire Shot, Midnight Assault: `engine._reaktionGesperrt`) — die Negation ist eine Reaktion, keine Abfrage.
  if (engine._reaktionGesperrt(ctrl)) return false;
  const vorher = ps.hand.length;
  const kosten = await engine.zahleAbwurfKosten(ctrl, DISCARD_COST, {
    costFor: CARD_NAME, costKind: 'protect',
    title: CARD_NAME, source: CARD_NAME, cancellable: true,
    cancelOnlyFirst: true,   // N3-18 (W24): nach der ersten Karte kein Abbruch mehr (Kosten ganz oder gar nicht)
    description: `Discard ${DISCARD_COST} cards to negate ${was} on ${CARD_NAME}?`,
  });
  // ★ W74c: von Boris erlassene Kosten gelten als bezahlt — die Wirkung wird trotzdem negiert.
  return kosten.erlassen || ps.hand.length === vorher - DISCARD_COST;
}

module.exports = {
  moatIgnoriert: true,   // Jungle Moat: `onPlay` ist hier kein Einsatz-Effekt (Beschwörungsort, Beschränkung oder Dauerwirkung)
  bypassStatusFilterOnPlay: 'aura',   // The Creepy Clown of Heaven: der Beschwörungsort gilt auch unter seiner Negation
  // ★ Welle 11 (Q66, Al): trifft den Gegner nur mit Nicht-Schadens-Effekten (Platzieren in seine Zone) — gegen den durch die Erste-Runden-Immunität
  // geschützten Spieler unspielbar (`engine.ersterZugGeschuetzt`, Sperr-Stutzen `_cardBlockedBySearchLock`).
  blockedByFirstTurnProtection: true,
  inherentAction: true,
  playOnAnyHeroSide: true,
  ...spielbarOhneEigenenPlatz,   // auch bei vollen eigenen Support Zones (sie geht ja zum Gegner)
  playOnOppSideOnly: true,   // eigene Zonen sind beim Ziehen kein Ziel
  activeIn: ['support'],

  // ★ Al 20.12.2026: solange der Gegner durch die Erste-Runden-Immunität geschützt ist, ist die Karte UNSPIELBAR (seine Zonen sind kein Ziel) — Ausnahme von der
  // Entscheidung 16.11.2026 („nutzlose Aktivierungen erlaubt“): eine Beschwörung in eine gegnerische Zone hat dann gar keinen Platz. Der Verpuff-Zweig in `onPlay` bleibt
  // als Rückfall für Wege, die `canSummon` nicht fragen (Beschwörung durch Effekte).
  canSummon: (ctx) => !ctx._engine.nurEinerSchonKontrolliert(ctx.cardOwner, CARD_NAME, ctx.card) && (ctx._festeZone || !ctx._engine.ersterZugGeschuetzt(ctx._engine.opponentOf(ctx.cardOwner), ctx.cardOwner)
    && freieGegnerZonen(ctx._engine, ctx.cardOwner, CARD_NAME).length > 0),
  /** Jede Beschwörung, auch aus Effekten. */
  beforeSummon: async (ctx) => !ctx._engine.nurEinerSchonKontrolliert(ctx.cardOwner, CARD_NAME, ctx.card),

  /**
   * CPU-Vorabpruefung (W82b, Vertrag `cpuSchuetzt`, gelesen von `engine.kreaturGeschuetztVor`): der KONTROLLEUR der Hirschkuh kann 2 Handkarten zahlen und so jede Wirkung
   * eines ANDEREN Spielers auf sie negieren — nur fuer die Hirschkuh selbst. Nur die Hand-ANZAHL, keine Kartennamen.
   */
  cpuSchuetzt(engine, traeger, ziel, e) {
    if (!traeger || !ziel || traeger.id !== ziel.id) return false;
    const ctrl = traeger.controller ?? traeger.owner;
    if (ctrl === e?.quelleOwner) return false;
    return engine.handSizeWithoutResolving(ctrl) >= DISCARD_COST;
  },

  cpuMeta: {
    onDeathBenefit: 8,
    preferOpponentSupportZone: true,
  },

  hooks: {
    onPlay: async (ctx) => {
      const inst = ctx.card;
      if (!inst || ctx.playedCard?.id !== inst.id || inst.zone !== 'support') return;
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const oppIdx = engine.opponentOf(pi);
      if ((inst.controller ?? inst.owner) === oppIdx) return;   // liegt schon beim Gegner
      if (ctx._festeZone) return;   // „… into the same Support Zone" (Shapeshift, Deepsea Castle, Garius …): bleibt dort (Spielgestalter 22.12.2026)
      // ★ Spielgestalter-Entscheidung 16.11.2026: „Nutzlose" Aktivierungen sind erlaubt — gegen den Erste-Runden-Geschuetzten ist die Karte spielbar, das Hinlegen in seine Zone verpufft
      // (die Karte ist gespielt/bezahlt und geht in die Ablage, nichts liegt beim Gegner). Frueher: `blockedByFirstTurnProtection` = unspielbar.
      if (engine.ersterZugGeschuetzt(oppIdx, pi)) {
        engine.log('elusive_hind_fizzle', { player: gs.players[pi]?.username, reason: 'first-turn protection' });
        await engine.sendBoardCardToDiscard(inst, { source: CARD_NAME, sourceOwner: pi });
        engine.sync();
        return;
      }

      // Ziel: Server-Hinweis (Drag aufs Gegnerbrett) oder Abfrage; dann aus der eigenen Zone dorthin (Controller = Gegner, Besitzer bleibt).
      const ziel = await zielZone(engine, pi, CARD_NAME);
      if (!ziel) return;   // verhindert `canSummon`
      const wirt = await verlegen(engine, inst, pi, ziel, CARD_NAME);
      engine.log('elusive_hind_placed', { player: gs.players[pi]?.username, oppHero: wirt?.name });
      engine.sync();
    },

    // ── SCHADEN an dieser Creature ─────────────────────────────────
    beforeCreatureDamageBatch: async (ctx) => {
      const engine = ctx._engine;
      const inst = ctx.card;
      if (inst?.zone !== 'support') return;
      const ctrl = inst.controller ?? inst.owner;
      const mein = (ctx.entries || []).filter(e => !e.cancelled && e.amount > 0 && !e._immuneCreature && e.inst && e.inst.id === inst.id);   // 0 Schaden: nichts zu negieren, keine Frage; „negate any effects … (including damage)" hält auch unnegierbaren Schaden auf (Nr. 92)
      if (mein.length === 0) return;
      if (!(await bezahlen(engine, inst, ctrl, 'the damage'))) return;
      if (await engine._passivAusloesungNegiert(CARD_NAME, ctrl, inst.heroIdx, { quelle: mein[0].source, sourceOwner: mein[0].sourceOwner, negiert: 'schaden' })) { engine.sync(); return; }   // „may … to negate": kettbar (Unguarded Gate)
      for (const e of mein) e.cancelled = true;
      engine.log('elusive_hind_negate', { player: engine.gs.players[ctrl]?.username, kind: 'damage' });
      engine.sync();
    },

    // ── alles andere (Gift, Status, Verschieben, Zielwahl …) ─────────
    beforeCreatureAffected: async (ctx) => {
      const engine = ctx._engine;
      const inst = ctx.card;
      if (inst?.zone !== 'support' || ctx.cancelled) return;
      if (!ctx.creature || ctx.creature.id !== inst.id) return;
      // N3-07 (W24): ein Opfer (Tribut/Kosten des eigenen Kontrolleurs, z. B. Foresta) ist kein fremder Zugriff — wie Cool Rescuer Monia
      // (`ctx.isSacrifice`, Ruling 1.8.): kein Angebot, sonst zaehlte die Negation als bezahltes Opfer.
      if (ctx.isSacrifice) return;
      const ctrl = inst.controller ?? inst.owner;
      if (!(await bezahlen(engine, inst, ctrl, 'that effect'))) return;
      if (await engine._passivAusloesungNegiert(CARD_NAME, ctrl, inst.heroIdx, { quelle: ctx.source, sourceOwner: ctx.sourceOwner, negiert: 'effekt' })) { engine.sync(); return; }
      ctx.cancelled = true;
      engine._merkeNegation([engine.kreaturZiel(inst)]);   // Negation, kein Abbruch: die negierte Karte (500 Piranhas …) ist gespielt und verbraucht, sie kommt nicht zurück auf die Hand (Regel 23.12.2026)
      engine.log('elusive_hind_negate', { player: engine.gs.players[ctrl]?.username, kind: 'effect' });
      engine.sync();
    },

    // ── Tod: der Beschwörer sucht bis zu 2 Karten mit verschiedenen Namen ──
    onCreatureDeath: async (ctx) => {
      const death = ctx.creature;
      if (!death || death.name !== CARD_NAME) return;
      if (death.instId != null && death.instId !== ctx.card.id) return;
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOriginalOwner ?? death.originalOwner ?? death.owner;     // der Beschwörer
      const ps = gs.players[pi];
      if (!ps || ps.handLocked || (ps.mainDeck || []).length === 0) return;

      const seen = new Set();
      const galerie = [];
      const zaehler = {};
      for (const n of ps.mainDeck) zaehler[n] = (zaehler[n] || 0) + 1;
      for (const n of Object.keys(zaehler).sort((a, b) => a.localeCompare(b))) {
        const b = baseCardName(n);
        if (seen.has(b)) continue;
        seen.add(b);
        galerie.push({ name: n, source: 'deck', count: zaehler[n] });
      }
      if (galerie.length === 0) return;
      await engine.showTriggeredEffect(CARD_NAME, { playerIdx: pi });
      const max = Math.min(2, galerie.length);
      const antwort = await engine.promptGeneric(pi, {
        type: 'cardGalleryMulti', searchToHand: true,
        cards: galerie, selectCount: max, minSelect: 1,
        title: CARD_NAME,
        description: `${CARD_NAME} was defeated — search your deck for up to ${max} card${max > 1 ? 's' : ''} with different names.`,
        confirmLabel: '🦌 Search!', confirmClass: 'btn-success', cancellable: true,
      });
      if (!antwort || antwort.cancelled || !Array.isArray(antwort.selectedCards) || antwort.selectedCards.length === 0) {
        engine.shuffleDeck(pi);                       // „search your deck" mischt auch ohne Treffer
        engine.sync();
        return;
      }
      const gewaehlt = [];
      const bases = new Set();
      for (const n of antwort.selectedCards) {
        if (typeof n !== 'string' || !(ps.mainDeck || []).includes(n)) continue;
        const b = baseCardName(n);
        if (bases.has(b)) continue;
        bases.add(b);
        gewaehlt.push(n);
        if (gewaehlt.length >= 2) break;
      }
      // W85c (Atta, Al 29.10.): „reveal them" ist EIN Aufdeck-Ereignis VOR dem Verschieben; eine von Atta gelöschte Karte kommt nie auf die Hand.
      const _ereignis = await engine.aufdeckEreignis(pi, gewaehlt, {
        source: CARD_NAME, zone: 'deck',
        fenster: () => engine.revealSearchedCards(pi, gewaehlt, CARD_NAME, { _aufdeckGemeldet: true, ohneFlug: true }),   // Flug + Log kommen vom Hinzufuegen
      });
      const geholt = [];
      for (const n of gewaehlt) {
        if (_ereignis.geloescht.includes(n)) { geholt.push(n); continue; }
        const ok = await engine.actionAddCardFromDeckToHand(pi, n, {
          source: CARD_NAME, reveal: false, _noKrates: true,   // Mehrfach-Tutor
        });
        if (ok) geholt.push(n);
      }
      if (geholt.length > 0 && !_ereignis.fensterGezeigt) await engine.revealSearchedCards(pi, geholt, CARD_NAME, { ohneFlug: true });
      engine.shuffleDeck(pi);
      engine.log('elusive_hind_search', { player: ps.username, cards: geholt });
      engine.sync();
    },
  },

  /** CPU: wählt beim Todes-Tutor einfach die ersten passenden Karten. */
  cpuResponse(engine, kind, payload) {
    if (kind === 'generic' && payload?.type === 'cardGalleryMulti' && payload.title === CARD_NAME) {
      return { selectedCards: (payload.cards || []).slice(0, payload.selectCount || 1).map(c => c.name) };
    }
    return undefined;
  },
};
