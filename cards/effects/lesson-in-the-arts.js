// ═══════════════════════════════════════════
//  CARD EFFECT: "Lesson in the Arts"
//  Spell (Magic Arts Lv0, Normal)
//
//  „Attach up to 3 copies of Magic Arts from your hand or deck to the user as
//   additional attachments. Immediately end your turn afterwards."
//
//  ── AUSLEGUNG ─────────────────────────────────────────────────────
//  • „up to 3": Der Spieler waehlt nacheinander je eine Kopie (Hand ODER Deck) und kann nach der ersten
//    jederzeit abbrechen. Abbruch VOR der ersten Kopie → Zauber wird nicht gespielt (`_spellCancelled`).
//  • Zusaetzliche Anlage (`skipAbilityGivenCheck`): verbraucht das Anlegen des Helden NICHT; die Zielzone
//    folgt `abilityZielZone` (Stapel bis Level 3, verwahrte/versiegelte Zonen). Auch Magic Arts ueber
//    Level 3 hinaus gibt es nicht — passt keine Kopie mehr, endet die Auswahl.
//  • Per-Hero-Gate `canPlayWithHero`: Helden ohne Platz fuer Magic Arts (Zonen voll, Stapel auf Lv3) sind keine legalen
//    Nutzer (Client graut sie aus, der Server lehnt sie ab).
//  • Spielbar nur mit mindestens 1 Magic Arts auf Hand/Deck UND einem Nutzer, der es aufnehmen kann.
//  • Deck-Kopien laufen als Durchgang ueber die Hand (`handZugangSync` von 'transit') in die kanonische
//    Anlegeroutine; wurde aus dem Deck genommen, wird es am Ende einmal gemischt.
//  • „Immediately end your turn afterwards": `gs._spellEndsTurn = true` (Zug-Ende-Schutz greift, wie Premonition).
// ═══════════════════════════════════════════

const { heldSeite } = require('./_hooks');

const CARD_NAME = 'Lesson in the Arts';
const ABILITY = 'Magic Arts';
const MAX = 3;

/** Kann der Nutzer (Brettseite `hs`, Slot `hi`) noch eine Kopie aufnehmen? */
function kannAufnehmen(engine, hs, hi) {
  return engine.abilityZielOrt(hs, hi, ABILITY) != null;   // 24.10.: auch Support Zonen (Xal)
}

// ★ 12.11. (Al: „Effekte, die Abilities von der Hand anlegen, auch aus der Extra-Hand“): 'hand' zählt Hand + nutzbaren Vorrat (Crestinas Extra-Hand).
function kopien(ps, quelle, engine) {
  if (quelle === 'deck' && engine && require('./_pfad-shared').deckAusgangGesperrt(engine, engine.gs.players.indexOf(ps))) return 0;   // Knight of Kings [B]
  const hand = engine ? engine.handUndVorratListe(engine.gs.players.indexOf(ps)) : (ps.hand || []);
  return (quelle === 'hand' ? hand : (ps.mainDeck || [])).filter(n => n === ABILITY).length;
}

module.exports = {

  /** Per-Hero-Gate: nur Helden, die noch eine Kopie Magic Arts aufnehmen koennen (freie Zone / Stapel < Lv3), sind legale Nutzer. */
  canPlayWithHero(gs, pi, heroIdx, cd, engine) {
    const hs = heldSeite(gs, pi, heroIdx);
    const hero = gs.players[hs]?.heroes?.[heroIdx];
    if (!hero?.name || hero.hp <= 0) return false;
    return !engine || kannAufnehmen(engine, hs, heroIdx);
  },

  spellPlayCondition(gs, pi, engine) {
    const ps = gs.players[pi];
    if (!ps) return false;
    if (kopien(ps, 'hand', engine) + kopien(ps, 'deck', engine) === 0) return false;
    if (!engine) return true;
    for (const { physOwner, heroIdx: hi, hero } of engine.heroesControlledBy(pi)) {
      if (hero?.name && hero.hp > 0 && kannAufnehmen(engine, physOwner, hi)) return true;
    }
    return false;
  },

  cpuResponse(engine, kind, payload) {
    if (kind === 'generic' && payload?.type === 'cardGallery' && payload?.title === CARD_NAME) {
      const c = payload.cards?.[0];
      return c ? { cardName: c.name, source: c.source } : { cancelled: true };
    }
    return undefined;
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      const hs = ctx.cardHeroOwner ?? pi;
      const heroIdx = ctx.cardHeroIdx;
      const hero = ctx.attachedHero || gs.players[hs]?.heroes?.[heroIdx];
      if (!ps || !hero?.name || hero.hp <= 0) { gs._spellCancelled = true; return; }

      // ★ Welle 14 (Al, Q5): Resistance blockt das Anlegen per Effekt (auch auf den eigenen Helden) — EINMAL je Effekt gefragt, vor jeder Kartenbewegung.
      // Der Zauber ist gespielt, der Held bleibt unberührt; „Immediately end your turn" ist nicht Teil der Wirkung auf den Helden und gilt weiter.
      if (await engine.abilityAnlegenDurchResistanceBlockiert(pi, hs, heroIdx, CARD_NAME)) {
        engine.log('lesson_in_the_arts_blocked', { player: ps.username, hero: hero.name });
        gs._spellEndsTurn = true;
        engine.sync();
        return;
      }

      let angelegt = 0;
      let ausDeck = false;
      for (let n = 0; n < MAX; n++) {
        if (!kannAufnehmen(engine, hs, heroIdx)) break;
        const galerie = [];
        const h = kopien(ps, 'hand', engine), d = kopien(ps, 'deck', engine);
        if (h > 0) galerie.push({ name: ABILITY, source: 'hand', count: h });
        if (d > 0) galerie.push({ name: ABILITY, source: 'deck', count: d });
        if (galerie.length === 0) break;

        const wahl = await engine.promptGeneric(pi, {
          type: 'cardGallery', title: CARD_NAME, source: CARD_NAME,
          description: `Attach a copy of ${ABILITY} to ${hero.name} as an additional attachment (${n + 1}/${MAX}).${n > 0 ? ' Cancel to stop here.' : ''}`,
          cards: galerie, confirmLabel: '📖 Attach', cancellable: true,
        });
        if (!wahl || wahl.cancelled || !wahl.cardName) break;
        const quelle = (wahl.source === 'hand' || wahl.source === 'deck') && kopien(ps, wahl.source, engine) > 0
          ? wahl.source : galerie[0].source;

        let ohneHandflug = false;
        if (quelle === 'deck') {
          // Flug Deck → Ability Zone (gebucht mit der Landung), danach Anlegen ohne zweiten Flug von der Hand
          const _ort = engine.abilityZielOrt(hs, heroIdx, ABILITY);
          if (_ort) { await engine.abilityFlugVonStapel(pi, 'deck', ABILITY, hs, heroIdx, _ort); ohneHandflug = true; }
          const taken = await engine.takeFromPile(ps, 'deck', ABILITY, { source: CARD_NAME });
          if (!taken) break;
          ausDeck = true;
          engine._broadcastEvent('deck_search_add', { cardName: ABILITY, playerIdx: pi });
          engine.handZugangSync(ps, ABILITY, { von: 'transit', source: CARD_NAME });
        }
        const res = await engine.attachAbilityFromHand(pi, ABILITY, heroIdx, {
          skipAbilityGivenCheck: true, resistanzGeprueft: true, ...(ohneHandflug ? { keinFlug: true } : {}), ...(hs !== pi ? { heroOwner: hs } : {}),
        });
        if (!res?.success) break;
        angelegt++;
        await engine._delay(250);
      }

      if (angelegt === 0) {
        if (ausDeck) engine.shuffleDeck(pi);
        gs._spellCancelled = true;   // nichts gewaehlt: der Zauber wird nicht gespielt
        return;
      }
      if (ausDeck) engine.shuffleDeck(pi);
      engine.log('lesson_in_the_arts', { player: ps.username, hero: hero.name, copies: angelegt });
      // „Immediately end your turn afterwards."
      gs._spellEndsTurn = true;
      engine.sync();
    },
  },
};
