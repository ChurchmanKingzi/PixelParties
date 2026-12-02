// ═══════════════════════════════════════════
//  CARD EFFECT: "The Third Circle of Hell"
//  Spell (Destruction Magic Lv1, Area) — Archetyp Hell Circles
//
//  „When this card is deleted, you may immediately reveal the top 6 cards of your deck. If you do,
//   delete all Areas on your side of the board. Then, choose an Area Spell from among the cards you
//   revealed and immediately play it as an additional Action, if possible. Delete the remaining
//   cards. You can only activate this effect once per turn."
//
//  ── AUSLEGUNG ─────────────────────────────────────────────────────
//  • Anders als die uebrigen Kreise: KEIN „by an effect", KEINE Rueckholung dieser Karte — jede
//    Loeschung (auch Kosten, auch vom Brett) loest es aus. Einmal je Zug und Spieler
//    (`ps._thirdCircleTurn`, beim Bestaetigen gesetzt).
//  • Ablauf: oberste 6 Karten vom Deck nehmen und in der Mitte zeigen (beide Seiten sehen sie);
//    alle eigenen Areas loeschen; unter den gezeigten Area-Zaubern einen waehlen (Pflicht, wenn es
//    einen gibt) und ihn ueber die echte Zusatzaktions-Abfrage spielen („if possible": bricht der
//    Spieler ab oder kann kein Held ihn wirken, entfaellt er); alle uebrigen gezeigten Karten —
//    auch ein nicht gespielter Area-Zauber — werden geloescht (mit Loesch-Rettung). Der Flug zum
//    Geloescht-Stapel ist die Aufdeck-Animation selbst (`deleteMode`); danach kommt KEIN zweiter Flug.
//  • Der gespielte Area-Zauber kommt aus dem DECK, nicht aus dem Geloescht-Stapel: er zaehlt nicht
//    als „played a deleted Area" der anderen Kreise.
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');
const { loadCardEffect } = require('./_loader');
const { alleEigenenAreasLoeschen, cpuBejahen, sperreHinweis } = require('./_hell-circles-shared');

const CARD_NAME = 'The Third Circle of Hell';
const ANZAHL = 6;

function istAreaZauber(cd) {
  return !!cd && hasCardType(cd, 'Spell') && (cd.subtype || '').toLowerCase() === 'area';
}

/** Die uebrigen aufgedeckten Karten in den Geloescht-Stapel legen, ohne neue Animation (mit Loesch-Rettung). */
async function restOhneFlugLoeschen(engine, pi, karten) {
  const ps = engine.gs.players[pi];
  const gelandet = [];
  engine._geloeschtVerfolgen(pi);
  for (const name of karten) {
    if (loadCardEffect(name)?.beforeDelete
        && await engine._tryBeforeDelete(name, pi, { fromZone: 'deck', source: CARD_NAME })) {
      engine.log('delete_rescued', { player: ps.username, card: name, source: CARD_NAME });
      continue;
    }
    engine.legeInStapel(ps, 'deleted', name, { still: true });
    gelandet.push(name);
  }
  engine.sync();
  return gelandet;
}

module.exports = {
  activeIn: ['hand', 'area'],
  ...cpuBejahen,

  onDeletedFromAnywhere: async (engine, pi) => {
    const gs = engine.gs;
    const ps = gs.players[pi];
    if (!ps) return;
    if (ps._thirdCircleTurn === gs.turn) { await sperreHinweis(engine, pi, CARD_NAME, 'once_per_turn'); return; }   // W84a: nicht stumm - only once per turn sichtbar machen
    if (engine.spielerIstVonAreasAusgenommen(pi)) return;   // W82 (Shipwrecked): Area-Effekte aktivieren und Areas spielen ist gesperrt
    if (!(ps.mainDeck || []).length) return;
    await engine.showTriggeredEffect(CARD_NAME, { playerIdx: pi });
    const antwort = await engine.promptGeneric(pi, {
      type: 'confirm',
      title: CARD_NAME,
      message: `Reveal the top ${Math.min(ANZAHL, ps.mainDeck.length)} cards of your deck, delete all your Areas, play an Area Spell from among them and delete the rest?`,
      showCard: CARD_NAME,
      confirmLabel: '🔥 Reveal!',
      cancelLabel: 'No',
      cancellable: true,
      gerrymanderEligible: true,
    });
    if (!engine._confirmSaidYes(antwort)) return;
    ps._thirdCircleTurn = gs.turn;

    // ① Oberste Karten zeigen — Karte fuer Karte (wie die Mills): vom Deck nehmen → Mitte → Geloescht-Stapel;
    // jede Karte LANDET am Ende IHRER Animation im Stapel. `revealMs` gilt je Karte; der Server wartet die
    // ganze Folge ab, sonst laufen Loeschung und die Angebote der anderen Kreise der Animation davon.
    // Area-Zauber bleiben bis zur Wahl (③) in der Schwebe: sie liegen erst nach ③ im Stapel (bzw. werden gespielt).
    const db = engine._getCardDB();
    const aufdeckMs = 1100;
    let gezeigt = [];            // die noch offenen Karten (Area-Zauber)
    let genommenAnz = 0, geloeschtAnz = 0;
    const geloeschtNamen = [];   // alles, was wirklich aus dem Deck im Geloescht-Stapel gelandet ist (-> `onMill`, s. unten)
    engine._geloeschtVerfolgen(pi);
    for (let i = 0; i < ANZAHL && ps.mainDeck.length > 0; i++) {
      const genommen = engine.takeFromPileSync(pi, 'deck', 0, { source: CARD_NAME });
      if (!genommen) break;
      if (ps.deckTopVisible && ps.deckTopVisible.length > 0) ps.deckTopVisible.shift();
      genommenAnz++;
      const name = genommen.name;
      const offen = istAreaZauber(db[name]);
      if (!offen && loadCardEffect(name)?.beforeDelete
          && await engine._tryBeforeDelete(name, pi, { fromZone: 'deck', source: CARD_NAME })) {
        engine.log('delete_rescued', { player: ps.username, card: name, source: CARD_NAME });
        continue;                                    // gerettet: fliegt nicht zum Stapel
      }
      engine._broadcastEvent('mill_center_reveal', { owner: pi, cardNames: [name], deleteMode: true, revealMs: aufdeckMs });
      engine.sync();
      await engine._delay(aufdeckMs);
      if (offen) gezeigt.push(name);
      else { engine.legeInStapel(ps, 'deleted', name, { still: true }); geloeschtAnz++; geloeschtNamen.push(name); engine.sync(); }
    }
    if (genommenAnz === 0) return;
    await engine._delay(150);

    // ② Alle eigenen Areas loeschen.
    await alleEigenenAreasLoeschen(engine, pi, CARD_NAME);

    // ③ Area-Zauber waehlen und als Zusatzaktion spielen.
    // Als Ruling (Al 27.10.): „play it … if possible" — unter der Reality-Crack-Sperre („You cannot play another Area for the rest of the turn") ist es nicht möglich: keine Wahl, die Karten fallen in den Rest (④).
    const kandidaten = engine.areaSpielGesperrt(pi) ? [] : [...new Set(gezeigt.filter(n => istAreaZauber(db[n])))];
    let gespielt = null;
    if (kandidaten.length > 0) {
      let wahl = kandidaten[0];
      if (kandidaten.length > 1) {
        const a = await engine.promptGeneric(pi, {
          type: 'cardGallery',
          cards: kandidaten.map(name => ({ name, source: 'deck' })),
          title: CARD_NAME,
          description: 'Choose an Area Spell from among the revealed cards and play it as an additional Action.',
          confirmLabel: '🔥 Play it!',
          confirmClass: 'btn-warning',
          cancellable: false,
        });
        if (a?.cardName && kandidaten.includes(a.cardName)) wahl = a.cardName;
      }
      // Gewaehlte Karte kurz auf die Hand legen, damit die echte Zusatzaktions-Abfrage sie spielen kann.
      const gi = gezeigt.indexOf(wahl);
      gezeigt = gezeigt.filter((_, i) => i !== gi);
      engine.handZugangSync(pi, wahl, { source: CARD_NAME, von: 'deck' });
      const res = await engine.performImmediateActionAnyHero(pi, {
        title: CARD_NAME,
        description: `Play "${wahl}" as an additional Action (if possible). If you cancel, it is deleted.`,
        allowedCardTypes: ['Spell'],
        cardNameFilter: (n) => n === wahl,
        skipAbilities: true, skipHeroEffects: true,
        cancellable: true,
      });
      if (res?.played) {
        gespielt = wahl;
      } else {
        // Nicht gespielt → gehoert zu „the remaining cards": aus der Hand zurueck in den Rest.
        const hi = ps.hand.lastIndexOf(wahl);
        if (hi >= 0) {
          const inst = [...engine.cardInstances].reverse().find(c => c.name === wahl && c.zone === 'hand' && c.owner === pi);
          engine.takeFromPileSync(pi, 'hand', hi, { source: CARD_NAME });
          if (inst) engine._untrackCard(inst.id);
        }
        gezeigt.push(wahl);
      }
    }

    // ④ Den Rest loeschen.
    // Der Flug „Deck → Mitte → Geloescht-Stapel" lief schon beim Aufdecken (`deleteMode`); hier nur noch den
    // Zustand nachziehen — KEIN zweiter Flug vom Deck.
    if (gezeigt.length > 0) {
      const rest = await restOhneFlugLoeschen(engine, pi, gezeigt);
      geloeschtNamen.push(...rest); geloeschtAnz += rest.length;
    }
    engine.log('third_circle', { player: ps.username, revealed: genommenAnz, played: gespielt, deleted: geloeschtAnz });
    engine.sync();

    // ⑤ „deleted from your deck": die geloeschten Deckkarten melden (Mystery Box zieht 2, Jean & Co.) — wie `actionMillCards`
    // mit `deleteMode`: Karten mit `onMill`-Hook brauchen dafuer eine verfolgte Instanz im Geloescht-Stapel.
    if (geloeschtNamen.length > 0) {
      for (const name of geloeschtNamen) {
        const vorhanden = engine.cardInstances.find(c => c.owner === pi && c.name === name && c.zone === 'deleted');
        if (!vorhanden && loadCardEffect(name)?.hooks?.onMill) engine._trackCard(name, pi, 'deleted');
      }
      await engine.runHooks('onMill', {
        playerIdx: pi, milledCards: geloeschtNamen, count: geloeschtNamen.length, source: CARD_NAME, deleteMode: true, _skipReactionCheck: true,
      });
      engine.sync();
    }
  },

  hooks: {
    onPlay: async (ctx) => {
      if (ctx.cardZone !== 'hand' || ctx.playedCard?.id !== ctx.card.id) return;
      await ctx._engine.placeArea(ctx.cardOwner, ctx.card);
    },
  },
};
