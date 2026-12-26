const { isSeat } = require('./_opp');   // N-Spieler: gültiger Sitzindex
// ═══════════════════════════════════════════
//  CARD EFFECT: "Mausoleum Worm"
//  Creature (Normal, Lv 3, 50 HP, Summoning Magic)
//
//  „When a Hero you control is defeated by an opponent's card or effect, you
//   may immediately place this Creature from your discard pile into one of the
//   defeated Hero's free Support Zones, and if you do, draw until you have 8
//   cards in your hand. You can only play 1 \"Mausoleum Worm\" per turn."
//
//  ── AUSLEGUNG ─────────────────────────────────────────────────────
//  • Lauscher aus der ABLAGE OHNE Instanz (`discardHooks`, `engine._runDiscardHooks`
//    — Puzzle-Vorgaben und Mills legen Karten ohne verfolgte Instanz ab), ausgeloest vom
//    ENDGUELTIGEN Tod (`onHeroDefeatFinal`, Engine: nach dem Aufraeumen, vor dem
//    Extra-Leben). Verhinderte Tode (Guardian Angel & Co.) loesen NICHT aus,
//    Wiederbelebungen nach dem Tod schon. „Hero you control" = jeder von mir kontrollierte Held
//    (auch geliehen). „by an opponent's card or effect": die Quelle des
//    Schadens hat einen Besitzer, und der ist NICHT ich. Statusticks (Gift, Brand …) sind kein Effekt des Gegners (Community-Entscheidung 21).
//  • „place": PLATZIEREN (`placeFromPile`) — keine Stufen-/Aktionspruefung, auch
//    auf den Platz eines gefallenen Helden; nur freie, nicht versiegelte/
//    gesperrte Plaetze des GEFALLENEN Helden. Freiwillig (Ja/Nein, Zonenwahl).
//  • „if you do, draw until you have 8 cards": nach gelungener Platzierung auf
//    8 Handkarten nachziehen (nichts, wenn ich schon 8+ habe).
//  • „1 per turn": je Spieler und Zug ein Mal (`gs.hoptUsed`, gestempelt bei
//    gelungener Platzierung). Mehrere Kopien in der Ablage fragen je Held-KO nur
//    ein Mal.
//  • ★ Welle 11 (Al, 15.10.2026, Q80: „Für alle Wege kombiniert."): „play 1 per
//    turn" gilt fuer ALLE Wege aufs Brett zusammen - Handspiel UND Platzierung
//    aus der Ablage. Der Stempel (`mausoleum-worm:<Kontrolleur>`) wird beim
//    EINTRITT jeder Kopie gesetzt (`hooks.onPlay`, auch Platzierungen); gesperrt
//    sind danach das Handspiel (`canSummon`) und das Ablage-Angebot (Haken unten).
//    Nicht gesperrt (kein „play"): andere Effekte, die einen Wurm platzieren
//    (The Master's Key, Pinta …) - sie setzen aber den Stempel.
// ═══════════════════════════════════════════

const CARD_NAME = 'Mausoleum Worm';
const HOPT_KEY = 'mausoleum-worm';
const ZIEL_HAND = 8;

module.exports = {
  cpuMeta: {
    /** Wirkt aus der Ablage heraus: die erste Kopie will dort liegen. */
    abwurfGewollt: (engine, pi) => !(engine.gs.players[pi].discardPile || []).includes(CARD_NAME),
  },
  /** CPU: Angebot annehmen. */
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'generic' || promptData?.title !== CARD_NAME) return undefined;
    if (promptData.type === 'confirm') return { confirmed: true };
    return undefined;
  },

  // Welle 12 (Al, Rueckfrage 12): „auch Place-Effekte sind davon limitiert/zählen ins Limit" — Engine-Vertrag `playLimitKey`: jeder Eintritt aufs
  // Brett (Hand, Ablage, Platzieren durch The Master's Key & Co.) stempelt (`_stempelEintrittsLimit`), `actionPlaceCreature` verweigert danach.
  playLimitKey: HOPT_KEY,

  /** Q80/Welle 12: ein zweiter Mausoleum Worm ist im selben Zug weder spielbar (Hand) noch platzierbar/waehlbar, wenn schon einer eingetreten ist. */
  canSummon(ctx) {
    return !ctx._engine._eintrittsLimitErreicht(CARD_NAME, ctx.cardOwner);
  },

  hooks: {
    /** Q80: jeder Eintritt aufs Brett (Hand, Ablage, Effekt) verbraucht das „1 per turn" des Kontrolleurs. */
    onPlay: async (ctx) => {
      if (ctx.playedCard?.id !== ctx.card.id) return;
      if (ctx.cardZone !== 'support') return;
      const gs = ctx._engine.gs;
      if (!gs.hoptUsed) gs.hoptUsed = {};
      gs.hoptUsed[`${HOPT_KEY}:${ctx.cardOwner}`] = gs.turn;
    },
  },

  // Ablage-Lauscher OHNE Instanz (`engine._runDiscardHooks`): Puzzle-Vorgaben, Mills & Co.
  // legen Karten ohne verfolgte Instanz in die Ablage — ein instanzgebundener Haken sah sie nie.
  discardHooks: {
    // Endgueltiger Tod (nicht Rettung, aber auch Wiederbelebung danach) — siehe Engine.
    onHeroDefeatFinal: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      if (!ps) return;
      const gefallen = ctx.hero;
      if (!gefallen?.name || gefallen.hp > 0) return;   // gerettet? dann feuert dieser Haken gar nicht
      if ((ps.discardPile || []).indexOf(CARD_NAME) < 0) return;      // nur aus MEINER Ablage
      if (engine._eintrittsLimitErreicht(CARD_NAME, pi)) return;
      if (ps.summonLocked || engine.getSummonBlockedFor(pi, CARD_NAME) || require('./_pfad-shared').ablageAusgangGesperrt(engine, pi)) return;   // er käme nicht aufs Feld: nicht fragen

      // Physische Position des gefallenen Helden + Kontrolle.
      let seite = -1, heroIdx = -1;
      for (let p = 0; p < (gs.players || []).length && heroIdx < 0; p++) {
        const hi = (gs.players[p]?.heroes || []).indexOf(gefallen);
        if (hi >= 0) { seite = p; heroIdx = hi; }
      }
      if (heroIdx < 0) return;
      if (engine.heroSideOf(seite, gefallen) !== pi) return;           // „a Hero you control"

      // „by an opponent's card or effect": Quelle mit Besitzer ≠ ich.
      // Der Verursacher kommt von der Engine: Besitzer der Quelle, bei Statusticks keiner.
      const quellBesitzer = ctx.killerOwner;
      if (!isSeat(gs, quellBesitzer)) return;
      if (quellBesitzer === pi) return;

      // Pro Held-KO und Zug nur EIN Angebot, egal wie viele Kopien lauschen.
      const stempel = `${gs.turn}:${seite}-${heroIdx}`;
      if (gs._mausoleumAngebot === stempel) return;

      // Freie Plaetze des gefallenen Helden.
      // W63a (Al, 22.10.2026: Alices Effekt gilt fuer ALLE Platzierungs-Effekte; „erst die geteilte Zone, DANN die erste leere"): `engine.beschwoerZonenFuer` —
      // freie Plaetze des gefallenen Helden und, mit Alice-Teilung, die Zone eines weiteren Mausoleum Worm; geteilte zuerst.
      const zonen = engine.beschwoerZonenFuer(pi, CARD_NAME, { seite, heroIdx, nurBasis: true, namedHeroesOnly: true, source: CARD_NAME })
        .map(z => ({ heroIdx, slotIdx: z.slotIdx, label: z.label, owner: seite, ...(z.shared ? { shared: true, stackDepth: z.stackDepth } : {}) }));
      if (zonen.length === 0) return;
      gs._mausoleumAngebot = stempel;

      const antwort = await engine.promptGeneric(pi, {
        type: 'confirm', title: CARD_NAME, showCard: CARD_NAME,
        message: `${gefallen.name} was defeated! Place ${CARD_NAME} from your discard pile into one of its free Support Zones and draw until you have ${ZIEL_HAND} cards?`,
        confirmLabel: '🪱 Place!', cancelLabel: 'No', cancellable: true,
      });
      if (!antwort || antwort.cancelled || antwort.confirmed === false) return;
      if ((ps.discardPile || []).indexOf(CARD_NAME) < 0) return;       // waehrend der Frage weg?

      let ziel = zonen[0];
      if (zonen.length > 1) {
        const wahl = await engine.promptGeneric(pi, {
          type: 'zonePick', title: CARD_NAME,
          description: `Place ${CARD_NAME} into which Support Zone?`,
          zones: zonen, cancellable: true,
        });
        if (!wahl || wahl.cancelled) return;
        ziel = zonen.find(z => z.heroIdx === wahl.heroIdx && z.slotIdx === wahl.slotIdx);
        if (!ziel) return;
      }

      await engine.showTriggeredEffect(CARD_NAME, { playerIdx: pi });
      const inst = await engine.placeFromPile(pi, 'discard', CARD_NAME, heroIdx, ziel.slotIdx, {
        source: CARD_NAME, ...(seite !== pi ? { heldSeite: seite } : {}),
      });
      if (!inst) return;
      if (!gs.hoptUsed) gs.hoptUsed = {};
      gs.hoptUsed[`${HOPT_KEY}:${pi}`] = gs.turn;

      const fehlt = Math.max(0, ZIEL_HAND - engine.handSizeWithoutResolving(pi));
      if (fehlt > 0) await engine.actionDrawCards(pi, fehlt, { source: CARD_NAME, bis: ZIEL_HAND });
      engine.log('mausoleum_worm', { player: ps.username, hero: gefallen.name, drew: fehlt });
      engine.sync();
    },
  },
};
