// ═══════════════════════════════════════════
//  CARD EFFECT: "True Fairy Crestina, the Primordial Goddess"
//  Ascended Hero — 500 HP / 60 ATK
//
//  "You must play this Hero from your hand on top of a 'Fairy Queen
//   Crestina, the Creation Fairy' you control that has 'Divine
//   Awakening' attached to it.
//   During your Resource Phase, you may skip drawing your card for turn
//   and instead search any card from your deck and place it next to you
//   face-up.
//   While you control this Hero, you may play cards placed by this
//   effect as if they were part of your hand.
//   Once per turn, when an Ascended Hero you control would take damage,
//   you may delete a card placed by this effect to negate that damage."
//
//  ── DER VORRAT ("Creation Zone") ──────────────────────────────────
//  Satz 3 ist KEIN Karteneffekt, sondern ein Kernmechanismus: eine
//  zweite, offen liegende Kartenquelle, aus der nach allen normalen
//  Regeln gespielt wird. Er sitzt deshalb nicht hier, sondern in der
//  Engine (`ZONES.CREATION`, `isCreationZoneUsable`, `handSourceList`)
//  und in den Spielwegen. Diese Datei liefert nur die drei Saetze, die
//  wirklich der KARTE gehoeren.
//
//  ── ALS RULINGS (28.8.), BINDEND ──────────────────────────────────
//  ① Die Karten sind spielbar wie Handkarten, gelten aber NICHT als
//     solche: kein Handlimit, kein Ziel fuer Loot the Leftovers & Co.
//  ② Verlaesst Crestina das Feld oder wird sie behindert (Frozen,
//     Stunned, negiert …), bleiben die Karten LIEGEN und werden nur
//     unbenutzbar. Kommt sie zurueck, sind sie es wieder.
//  Beides steckt in `isCreationZoneUsable` — der einen Wahrheit, die
//  Anzeige und Server-Pruefung gemeinsam lesen.
// ═══════════════════════════════════════════

const { frostStumm } = require('./_hooks');   // Frost unter Chilly Dog negiert nicht
const { heldenSperreFrei, heldenSperreSetzen } = require('./_hero-hopt-shared');   // v1275: Heldensperre pro Spieler (Ruling 22.9.)
const { eligibleCreationIndices } = require('./_hand-resolve');

const CARD_NAME = 'True Fairy Crestina, the Primordial Goddess';
const BASIS_FORM = 'Fairy Queen Crestina, the Creation Fairy';
const AWAKENING = 'Divine Awakening';

/** Traegt dieser Held ein „Divine Awakening" in einer Support Zone? */
function hatAwakening(engine, pi, heroIdx) {
  return engine.cardInstances.some(c =>
    c.zone === 'support' && engine.physicalSide(c) === pi && !c.faceDown && c.heroIdx === heroIdx
    && c.name === AWAKENING);
}

module.exports = {
  activeIn: ['hero'],

  /**
   * ① „You must play this Hero from your hand on top of a 'Fairy Queen
   * Crestina, the Creation Fairy' you control that has 'Divine
   * Awakening' attached to it."
   *
   * Die Bedingung gehoert auf die ASCENDED Karte, weil der Satz hier
   * gedruckt steht (Hausregel, siehe `performAscension`).
   *
   * Die Namensbindung prueft die Engine nicht selbst — sie steht nur
   * im Text —, also steht sie mit hier drin.
   */
  // Als Vorgabe 29.9.: `heroOwner` = Brettseite eines geliehenen Helden
  // (dort liegt auch das angehaengte Awakening).
  ascensionCondition(gs, pi, heroIdx, engine, heroOwner) {
    const hs = heroOwner ?? pi;
    const hero = gs.players[hs]?.heroes?.[heroIdx];
    if (!hero?.name || hero.hp <= 0) return false;
    if (hero.name !== BASIS_FORM) return false;
    return hatAwakening(engine, hs, heroIdx);
  },

  /**
   * Ascension Bonus: „Wisdom 3" (cards.json, `startingAbility1`).
   *
   * ★ v1264 (Als Befund 22.9.): der Bonus fehlte komplett. Die Engine
   * vergibt ihn nur ueber diesen Hook (`performAscension`) — Crestina
   * war das einzige fertige Ascended mit „X 3"-Bonus, das ihn nicht
   * hatte. Bauform wie Riffel/Arthor: bis zu drei Kopien aus Deck, dann
   * Hand, in denselben bzw. den ersten freien Ability-Slot, je Ability
   * mit Ja/Nein-Abfrage. Seitdem prueft `scripts/checks/check-ascension-bonus.js`
   * diesen Vertrag fuer alle Ascended Heroes.
   */
  async onAscensionBonus(engine, pi, heroIdx, heroOwner) {
    await engine.performAscensionBonus(pi, heroIdx, ['Wisdom'], heroOwner);
  },

  hooks: {
    /**
     * ② „During your Resource Phase, you may skip drawing your card for
     * turn and instead search any card from your deck and place it next
     * to you face-up."
     *
     * Bauform von der BASIS-Crestina uebernommen: derselbe
     * `onPhaseStart`-Hook, dieselben Riegel (`_skipResourceDraw`,
     * `_resourcePhaseLocked`), damit sich die beiden Formen im Ablauf
     * gleich anfuehlen.
     *
     * Unterschied zur Basis: kein Dreier-Angebot und keine gegnerische
     * Wahl — es ist eine schlichte Decksuche, und die gefundene Karte
     * geht NICHT auf die Hand, sondern offen in den Vorrat.
     */
    onPhaseStart: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;
      const ps = gs.players[pi];
      if (!ps) return;

      // Nur in der EIGENEN Resource Phase.
      if (gs.activePlayer !== pi) return;
      if (gs.currentPhase !== 1) return;
      if (gs._skipResourceDraw || gs._resourcePhaseLocked) return;

      // Der Held muss handlungsfaehig sein — dieselbe Huerde wie fuer
      // die Benutzbarkeit des Vorrats, damit sich beides gleich
      // verhaelt (Ruling ②). Styx 28.9.: Crestina selbst (Brettseite).
      const hero = ctx.attachedHero ?? gs.players[ctx.cardHeroOwner ?? pi]?.heroes?.[heroIdx];
      if (!hero?.name || hero.hp <= 0) return;
      const st = hero.statuses || {};
      if (frostStumm(engine, hero) || st.stunned || st.webbed || st.negated || st.bound) return;

      if (require('./_pfad-shared').deckAusgangGesperrt(engine, pi)) return;   // Knight of Kings [B]: nichts verlässt das Deck, also normal ziehen
      const cardDB = engine._getCardDB();
      // „search any card from your deck" — jeder Name einmal, damit die
      // Galerie bei vielen Kopien nicht zuwaechst.
      const gesehen = new Set();
      const kandidaten = [];
      for (const name of (ps.mainDeck || [])) {
        if (gesehen.has(name) || !cardDB[name]) continue;
        gesehen.add(name);
        kandidaten.push(name);
      }
      if (kandidaten.length === 0) return;

      const bestaetigt = await engine.promptGeneric(pi, {
        type: 'confirm',
        title: CARD_NAME,
        message: 'Skip your draw to search any card from your deck and place it face-up next to you?',
        showCard: CARD_NAME,
        confirmLabel: '✨ Search!',
        cancelLabel: 'Draw normally',
        cancellable: true,
      });
      if (!bestaetigt) return;

      // Zug bezahlt: der Zug fuer diese Runde entfaellt, und die
      // Resource Phase ist danach zu. Beides VOR der Auswahl setzen,
      // damit ein Abbruch im Waehler den Zug nicht zurueckgibt.
      gs._skipResourceDraw = true;
      gs._resourcePhaseLocked = true;
      engine.sync();

      kandidaten.sort((a, b) => a.localeCompare(b));
      const gewaehlt = await engine.promptGeneric(pi, {
        type: 'cardGallery',
        menuSource: CARD_NAME,
        cards: kandidaten.map(name => ({ name, source: 'deck' })),
        title: CARD_NAME,
        description: 'Choose any card from your deck. It is placed face-up next to you and can be played as if it were in your hand.',
        confirmLabel: '✨ Place!',
        cancellable: false,
        searchable: true,
        searchPlaceholder: 'Filter by name…',
      });
      const name = gewaehlt?.cardName || gewaehlt?.name;
      if (!name) return;

      const _taken_di = await engine.takeFromPile(ps, 'deck', name, { source: CARD_NAME });   // v820: Stapel-Schicht
      if (!_taken_di) return;
      if (!Array.isArray(ps.creationZone)) ps.creationZone = [];
      ps.creationZone.push(name);
      // Als Instanz verfolgen, wie jede andere Zone auch — sonst
      // sehen `activeIn`-Listener die Karte dort nie.
      engine._trackCard(name, pi, 'creationZone', -1, ps.creationZone.length - 1);
      if (typeof engine.shuffleDeck === 'function') engine.shuffleDeck(pi);

      engine._broadcastEvent('play_pile_transfer', {
        owner: pi, cardName: name, from: 'deck', to: 'creation',
        toCreationIdx: ps.creationZone.length - 1,
      });
      engine._broadcastEvent('play_zone_animation', {
        type: 'holy_revival', owner: ctx.cardHeroOwner ?? pi, heroIdx,   // Als Befund 29.9.: Brettseite des Wirkers
      });
      engine.log('crestina_creation_search', { player: ps.username, card: name });
      engine.sync();
    },

    /**
     * ③ „Once per turn, when an Ascended Hero you control would take
     * damage, you may delete a card placed by this effect to negate
     * that damage."
     *
     * Bauform von „Idej Projection": im `beforeDamage`-Fenster
     * abbrechen ist der Hebel der Engine fuer „Schaden UND die daran
     * haengenden Wirkungen" negieren.
     *
     * Gilt fuer JEDEN eigenen Ascended Hero, nicht nur fuer Crestina
     * selbst — der Text sagt „an Ascended Hero you control".
     */
    /** True Damage (Rockfall, Pressure Projectile, Acid Vial): dieselbe Funktion — Angebot ja, Wirkung nein. */
    beforeTrueDamage: async (ctx) => (ctx._engine._reaktionGesperrt?.(ctx.cardController ?? ctx.cardOwner) ? undefined : module.exports.hooks.beforeDamage(ctx)),   // „cannot be reacted to" (Surefire Shot): kein Angebot

    beforeDamage: async (ctx) => {
      if (ctx.cancelled) return;
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      if (!ps) return;
      if (!(ctx.amount > 0)) return;

      // Einmal pro Zug. (Styx 28.9.: Crestina selbst, Brettseite.)
      const hero = ctx.attachedHero ?? gs.players[ctx.cardHeroOwner ?? pi]?.heroes?.[ctx.cardHeroIdx];
      if (!hero) return;
      if (!heldenSperreFrei(gs, 'crestina-negate', pi)) return;   // v1275: pro Spieler (Ruling 22.9.)

      // Crestina selbst muss handlungsfaehig sein — und der Vorrat
      // benutzbar. Dieselbe eine Wahrheit wie ueberall.
      // `schadensberechnung` (28.9.): faellt Crestina im selben
      // Flaechenschlag, wirkt die Negation bis zum Ende des Schlags.
      if (!engine.isCreationZoneUsable(pi, { schadensberechnung: true })) return;

      // Ziel muss ein EIGENER Ascended Hero sein.
      const cardDB = engine._getCardDB();
      const ziel = ctx.target;
      if (!ziel?.name) return;
      if (cardDB[ziel.name]?.cardType !== 'Ascended Hero') return;
      // „you control" — Kontrolle statt Seite (Styx 28.9.).
      const zielSeite = engine._findHeroOwner(ziel);
      if (zielSeite < 0 || engine.heroSideOf(zielSeite, ziel) !== pi) return;

      // ★ Spielgestalter-Entscheidung 16.11.2026: „Nutzlose" Aktivierungen sind erlaubt. Auch durchschlagender Schaden (`cannotBeNegated`, True Damage) bekommt das Angebot (Hinweis in der
      // Frage, die CPU waehlt es nicht): die Karte wird geloescht und das Einmal-Limit verbraucht, der Schaden geht durch (die Engine nimmt das Abbrechen zurueck, `piercing_override`).
      const unnegierbar = !!ctx.cannotBeNegated;
      if (engine._wouldHeroDamageBeVoided?.(ctx.target, ctx.source, ctx.type)) return;

      if (eligibleCreationIndices(ps).length === 0) return;   // die gerade auflösende Karte liegt noch im Vorrat, bezahlt aber nichts

      const bestaetigt = await engine.promptGeneric(pi, {
        type: 'confirm',
        title: CARD_NAME,
        message: unnegierbar
          ? `${engine._nutzlosHinweis({ cannotBeNegated: true, cannotBeReduced: ctx.cannotBeReduced }, 'damage')} Delete a card from your Creation Zone to negate the damage to ${ziel.name} anyway?`
          : `Delete a card from your Creation Zone to negate the damage to ${ziel.name}?`,
        ...(unnegierbar ? { _nutzlos: true } : {}),
        showCard: ctx.source?.name || CARD_NAME,
        confirmLabel: '✨ Negate!',
        cancelLabel: 'Take the damage',
        cancellable: true,
      });
      if (!bestaetigt) return;

      // ★ 28.8., Als Befund: „das Submenue ist clunky, und ich darf die
      // gerade benutzte Karte abwerfen, die mechanisch schon gar nicht
      // mehr da ist."
      //
      // Beides haengt zusammen. Die aufgeschobene Entnahme laesst die
      // gespielte Karte bis zum Ende der Aufloesung im Vorrat liegen —
      // `eligibleCreationIndices` blendet sie aus, wie es
      // `eligibleIndicesWithoutResolving` seit jeher fuer die Hand tut.
      // Und die Auswahl laeuft jetzt DIREKT IN DER ZONE, nach dem
      // Muster des Abwurf-Prompts, statt durch eine zweite Galerie.
      const waehlbar = eligibleCreationIndices(ps);
      if (waehlbar.length === 0) return;

      let idx;
      if (waehlbar.length === 1) {
        idx = waehlbar[0];
      } else {
        const antwort = await engine.promptGeneric(pi, {
          type: 'creationDiscard',
          count: 1,
          title: CARD_NAME,
          description: 'Choose a placed card to delete.',
          eligibleIndices: waehlbar,
          deleteMode: true,
          cancellable: false,
        });
        idx = antwort?.creationIndex;
        if (!Number.isInteger(idx)) return;
        // Gegenprobe: der Client darf keine gesperrte Karte melden.
        if (!eligibleCreationIndices(ps).includes(idx)) return;
      }
      const vorrat = ps.creationZone;   // erst jetzt lesen: während der Fragen kann er umsortiert worden sein
      const name = vorrat[idx];
      if (!name) return;

      engine._broadcastEvent('play_pile_transfer', {
        owner: pi, cardName: name, from: 'creation', to: 'deleted',
        fromHandIdx: idx,
      });
      vorrat.splice(idx, 1);
      engine.legeInStapel(ps, 'deleted', name, { still: true });
      const weg = engine.cardInstances.find(c =>
        c.owner === pi && c.zone === 'creationZone' && c.name === name);
      if (weg) engine._untrackCard(weg.id);

      heldenSperreSetzen(gs, 'crestina-negate', pi);
      // Ausgelöste Negation: der Gegner darf antworten (Unguarded Gate); die gelöschte Karte und das Einmal-Limit bleiben bezahlt.
      if (await engine._passivAusloesungNegiert(CARD_NAME, pi, ctx.cardHeroIdx, { quelle: ctx.source, negiert: 'schaden' })) return;
      if (!ctx.cannotBeNegated) ctx.setAmount(0);   // „negate that damage": nur der Schaden, Zusatzwirkungen (Freeze von Icebolt …) bleiben
      engine._broadcastEvent('play_zone_animation', {
        type: 'guardian_shield', owner: pi, heroIdx: (ps.heroes || []).indexOf(ziel),
      });
      engine.log('crestina_negate', {
        player: ps.username, deleted: name, protected: ziel.name,
      });
      engine.sync();
    },
  },
};
