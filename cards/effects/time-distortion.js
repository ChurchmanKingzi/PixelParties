'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Time Distortion"
//  Spell (Magic Arts Lv1, Normal)
//
//  „Flip the top 3 cards of your deck face-up and choose a level 3 or lower Normal, Area, or Attachment Spell among them, if possible. The user of this Spell immediately performs that Spell as an additional Action,
//   regardless of its level. Shuffle the other cards back into your deck."
//
//  ── AUFDECKEN (Muster Chaos-Diamond, nur vom Main Deck) ─────────────────
//  Die obersten 3 Karten (oder die, die noch da sind) verlassen das Deck, fliegen nacheinander in die Bildmitte und werden umgedreht (`mill_center_reveal`, beide Spieler sehen sie; Log
//  `hand_card_revealed`). Aufdecken ist keine Suche (keine Such-Sperre). Ist das Deck leer, passiert nichts („if possible").
//
//  ── „CHOOSE A LEVEL 3 OR LOWER SPELL AMONG THEM, IF POSSIBLE" ───────────
//  Wählbar ist ein aufgedeckter SPELL (Kartentyp Spell, Untertyp Normal, Area oder Attachment — Reactions und Surprises sind keine legitimen Ziele, Spielgestalter-Entscheidung 17.11.2026, `_perform-shared.js`) der Stufe 3 oder niedriger, den der Nutzer JETZT als Zusatzaktion wirken kann (`engine.kannSofortWirken`: Status des Helden —
//  Null Zone, Frozen …; Spielbedingungen des Spells — z. B. ein Ziel muss existieren oder „This must be the only Spell you play this turn" (Eraser Beam: Time Distortion zählt schon als
//  gespielter Spell, `_spellResolvedTurn`); Zusatzaktions-Sperren wie Duigno/Mission; „Only 1 per game"). Die Zusatzaktion STELLT Time Distortion — der Spell muss nicht selbst als
//  Zusatzaktion spielbar sein (`inherentAction`). Die STUFE des Helden spielt ausdrücklich keine Rolle („regardless of its level"). Eine Attack, Creature, Reaction, Surprise oder ein höherer Spell ist nicht wählbar.
//    • KEIN wählbarer Spell → die Karte FIZZELT (sichtbar, `zeigeFizzle`), alle aufgedeckten Karten werden zurückgemischt. Kein Spell geht verloren, die Aktion ist verbraucht.
//    • Genau EIN wählbarer Spell → er wird ohne Rückfrage genommen. Mehrere → Galerie mit allen aufgedeckten Karten, die nicht wählbaren abgedunkelt, NICHT abbrechbar.
//  Ist mindestens ein Spell wählbar, MUSS einer genutzt werden: die Galerie lässt sich nicht abbrechen, und auch der Guss ist Pflicht — Abbruch in der Zielwahl ist gesperrt
//  (`_forceNonCancellable`, wie Chaos-Diamond).
//
//  ── „PERFORMS THAT SPELL AS AN ADDITIONAL ACTION" ───────────────────────
//  Über `engine._castSpellImmediately` (`fromZone: 'deck'`, `pruefen` + `pruefenZusatz`): der echte Zusatzaktions-Weg — Zielwahl, Reaktionsfenster, Wisdom-Kosten, Zählung als gespielter
//  Spell. Der Nutzer ist der Held, der Time Distortion gewirkt hat (auch ein übernommener, `heroOwner`). Time Distortion selbst kostet seine Aktion wie jeder Spell. Der gewirkte Spell
//  geht danach in die Ablage (oder bleibt als Anhängsel liegen). Fällt die Prüfung im Moment des Wirkens doch durch (etwas hat sich zwischen Wahl und Guss geändert), fizzelt der Spell
//  und wird mit den übrigen zurückgemischt.
//
//  ── „SHUFFLE THE OTHER CARDS BACK" ──────────────────────────────────────
//  Spielgestalter 24.12.2026: die übrigen Karten gehören schon wieder zum Deck, wenn der gewählte Spell wirkt — eine Meditation zieht bei genau 3 Deckkarten eine von ihnen (statt aus
//  einem leeren Deck, was die Partie verlöre). Darum kommen sie direkt nach der Wahl zurück und das Deck wird gemischt (`engine.shuffleDeck`; im Puzzle bleibt die Reihenfolge fest:
//  die Karten liegen dann wieder oben), DANN wirkt der Spell. Kam er doch nicht zustande (fizzelt), geht auch er zurück und es wird noch einmal gemischt.
//
//  ── Bild und Klang ──────────────────────────────────────────────────────
//  `play_zone_animation` `time_distortion` (Pixelart, ANIM_REGISTRY): ein Zifferblatt mit rasendem Zeiger wirbelt um den Helden, Wellen verzerren die Luft. Klänge in ZONE_ANIM_SFX; Log
//  `time_distortion`.
// ═══════════════════════════════════════════

const { REVEAL_MS } = require('./_deck-top-shared');
const { performbarerUntertyp } = require('./_perform-shared');

const CARD_NAME = 'Time Distortion';
const ANZAHL = 3;
const MAX_STUFE = 3;
const UHR_MS = 900;           // Länge der Animation (deckt sich mit `time_distortion` im Client)
const UHR_VOR_MS = 650;       // bis das Zifferblatt aufbricht, dann beginnt das Aufdecken

module.exports = {
  blockedByPileLock: true,   // Knight of Kings [B]: aus dem Deck kommt nichts → unspielbar statt wirkungslos
  leererStapelSperrt: 'main',   // ganzer Ertrag kommt aus dem Hauptdeck: bei leerem Deck nicht spielbar (Spielgestalter 23.12.2026)
  // Nichts Besonderes an der Spielbarkeit: ohne Deckkarten tut sie nichts („if possible"), bleibt aber spielbar.
  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;
      const heroSeite = ctx.cardHeroOwner ?? pi;
      const ps = gs.players[pi];
      const hero = ctx.attachedHero || gs.players[heroSeite]?.heroes?.[heroIdx];
      if (!ps || !hero?.name || hero.hp <= 0) { gs._spellCancelled = true; return; }
      const db = engine._getCardDB();
      // Time Distortion IST ein in diesem Zug gewirkter Spell: Bedingungen wie „This must be the only Spell you play this turn" (Eraser Beam) sehen ihn schon, bevor er aufgelöst ist
      // (die Engine stempelt das sonst erst nach der Auflösung) — der Spell, den Time Distortion wirkt, wäre sonst nicht der zweite.
      ps._spellResolvedTurn = gs.turn;

      // ── Der Auftritt: das Zifferblatt ──
      engine._broadcastEvent('play_zone_animation', {
        type: 'time_distortion', zoneType: 'board', owner: heroSeite, heroIdx: -1, zoneSlot: -1, duration: UHR_MS,
        targets: [{ owner: heroSeite, heroIdx, zoneSlot: -1 }],
        originOwner: heroSeite, originHeroIdx: heroIdx, originZoneSlot: -1,
      });
      await engine._delay(UHR_VOR_MS);

      // ── 1. Aufdecken: die obersten Karten verlassen das Deck (Stapel-Schicht: `takeTop`) und fliegen in die Mitte ──
      const anzahl = Math.min(ANZAHL, ps.mainDeck.length);
      if (anzahl === 0) {
        engine.log('time_distortion', { player: ps.username, revealed: [], cast: null });
        engine.sync();
        return;
      }
      const gezogen = await engine.takeTop(pi, anzahl, { source: CARD_NAME });
      if (gezogen.length === 0) {
        // Eine Stapelsperre (Knight of Kings [B] …) verbietet, Karten aus dem Deck zu nehmen: aufgedeckt werden sie trotzdem, gewirkt wird nichts.
        const sicht = engine.revealTop(pi, anzahl);
        for (const n of sicht) engine.log('hand_card_revealed', { player: ps.username, card: n, by: CARD_NAME });
        engine._broadcastEvent('mill_center_reveal', { owner: pi, cardNames: sicht, revealMs: REVEAL_MS, dest: 'deck' });
        await engine._delay(sicht.length * REVEAL_MS + 150);
        engine.log('time_distortion', { player: ps.username, revealed: sicht, cast: null, blocked: true });
        engine.sync();
        return;
      }
      const aufgedeckt = gezogen.slice();
      for (const n of gezogen) engine.log('hand_card_revealed', { player: ps.username, card: n, by: CARD_NAME });
      engine.sync();
      engine._broadcastEvent('mill_center_reveal', {
        owner: pi, cardNames: gezogen.slice(), revealMs: REVEAL_MS, dest: 'deck',
      });
      await engine._delay(gezogen.length * REVEAL_MS + 150);

      let gewirkt = null;
      // An ihre alten Plätze (Stapel-Schicht, ohne Mischen), dann EIN Mischvorgang.
      const zurueckmischen = (liste) => {
        if (liste.length === 0) return;
        liste.forEach((n, k) => engine.returnToPile(pi, 'deck', n, k));
        liste.length = 0;
        engine.shuffleDeck(pi, 'main');
      };
      try {
        // ── 2. Wählbare Spells: Stufe ≤ 3 und JETZT wirkbar ──
        const wirkbar = (n) => {
          const cd = db[n];
          if (!cd || cd.cardType !== 'Spell' || engine.spellStufeUeberall(cd, pi, 'deck') > MAX_STUFE) return false;   // 16.12.: wirksame Stufe (Castle of the Light Brigade & Co.)
          if (!performbarerUntertyp(cd)) return false;   // Spielgestalter-Entscheidung 17.11.2026: nur Normal, Area oder Attachment — Reactions und Surprises sind keine legitimen Ziele (in der Galerie ausgegraut)
          return engine.kannSofortWirken(pi, heroIdx, n, heroSeite, { alsZusatzaktion: true });
        };
        const kandidaten = [...new Set(gezogen)].filter(wirkbar);

        if (kandidaten.length === 0) {
          engine.log('time_distortion_fizzle', { player: ps.username, revealed: gezogen.slice() });
          await engine.zeigeFizzle(CARD_NAME, { playerIdx: pi, grund: 'no_valid_spell' });
        } else {
          // ── 3. Wahl (Pflicht, nicht abbrechbar) ──
          let name = kandidaten[0];
          if (kandidaten.length > 1) {
            const wahl = await engine.promptGeneric(pi, {
              type: 'cardGallery',
              cards: gezogen.map(n => ({
                name: n, source: 'deck', label: 'REVEALED',
                selectable: kandidaten.includes(n), highlight: kandidaten.includes(n),
              })),
              title: CARD_NAME,
              description: `Choose a level ${MAX_STUFE} or lower Spell. ${hero.name} performs it immediately as an additional Action.`,
              confirmLabel: '⏳ Perform!',
              cancellable: false,
            });
            const gewaehlt = wahl && !wahl.cancelled ? wahl.cardName : null;
            if (gewaehlt && kandidaten.includes(gewaehlt)) name = gewaehlt;
          }

          // ── 4. Wirken als Zusatzaktion (Pflicht) ──
          const idx = 0, pool = gezogen.splice(gezogen.indexOf(name), 1);
          zurueckmischen(gezogen);   // die übrigen Karten sind schon wieder Teil des Decks
          gezogen.push(...pool);     // bleibt der Spell liegen (Fizzle), mischt ihn das `finally` zurück
          engine._forceNonCancellable = (engine._forceNonCancellable || 0) + 1;
          let r = null;
          try {
            r = await engine._castSpellImmediately(pi, heroIdx, name, {
              fromZone: 'deck',
              pool: gezogen,   // enthält jetzt nur noch den gewählten Spell
              poolIndex: idx,
              alsZusatzaktion: true, pruefenZusatz: true,   // „as an additional Action": Duigno, Mission … sperren ihn, und er zählt als ausgeführte Action (Bleeding, Madame Guillotine)
              ohneWisdom: true,         // „regardless of its level"
              pruefen: true,            // fällt der Spell JETZT durch (Null Zone, Eraser Beam …) → fizzelt
              by: CARD_NAME,
              ...(heroSeite !== pi ? { heroOwner: heroSeite } : {}),
            });
          } finally {
            engine._forceNonCancellable--;
          }
          if (!r?.cancelled) gewirkt = name;
          else if (r?.fizzled) engine.log('time_distortion_cast_fizzled', { player: ps.username, card: name });
        }
      } finally {
        // ── 5. Was noch daneben liegt (kein wählbarer Spell, Fizzle), zurück ins Deck, dann mischen ──
        zurueckmischen(gezogen);
        engine.log('time_distortion', { player: ps.username, revealed: aufgedeckt, cast: gewirkt });
        engine.sync();
      }
    },
  },

  /** CPU: unter den wählbaren Spells den mit der höchsten Stufe (stärkster Effekt). */
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'generic' || promptData?.type !== 'cardGallery' || promptData.title !== CARD_NAME) return undefined;
    const db = engine._getCardDB();
    const waehlbar = (promptData.cards || []).filter(c => c.selectable !== false);
    if (waehlbar.length === 0) return undefined;
    const stufe = (c) => engine.aktuelleStufe(db[c.name], engine._cpuPlayerIdx, { pileSide: 'deck' });   // aufgedeckte Spells: aktuelle Stufe wie das Tor oben
    waehlbar.sort((a, b) => stufe(b) - stufe(a));
    return { cardName: waehlbar[0].name, source: waehlbar[0].source };
  },
};
