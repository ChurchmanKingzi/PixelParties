// ═══════════════════════════════════════════
//  CARD EFFECT: „Santa Klaus"
//  Hero — Divinity / Infiltration, 400 HP / 40 ATK
//
//  "Whenever this Hero uses an Attack or Spell or summons a Creature,
//   you must add 2 cards from your hand to your opponent's hand."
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
//     Einsatz, auch ein NEGIERTER (Spielgestalter 23.12.2026).
//
//     ★ REIHENFOLGE (Spielgestalter 26.12.2026): Attack/Spell waehlen,
//     die zwei Handkarten waehlen, die Attack/der Spell wird dem Gegner
//     gezeigt, die Handkarten fliegen und sind uebergeben, DANN loest
//     sie/er auf. Vertrag `vorAufloesung` (`_gewirkt-preis-shared.js`):
//     bis zur bestaetigten Zielwahl ist alles abbrechbar, dann ist nichts
//     uebergeben. Wird die Karte in der Kette negiert, gehen die
//     gewaehlten Karten mit der Negation.
//     Die Hooks `afterSpellResolved` / `afterSpellPrevented` /
//     `afterAttackPrevented` loesen den Beleg ein und zahlen selbst nur
//     auf Wirkwegen, die den Vertrag nicht kennen.
//
//     ★ BESCHWOERUNGEN (Spielgestalter 26.12.2026): „seine 2-Karten-
//     Kosten sollen auch bei Beschwoerungen faellig werden", uebergeben
//     vor der Landung. Auch „place" zaehlt, wenn ER es ausfuehrt (seine
//     Surprise-Creature, Biomancy, sein Spell „into the user's Support
//     Zone"), nicht aber ein fremder Effekt, der nur seine Zone benutzt
//     (Drill Sergeant). Welche Wege das sind, steht im Kopf von
//     `_gewirkt-preis-shared.js` („PREIS EINER BESCHWÖRUNG").
//
//     Der Spieler waehlt selbst, welche zwei Karten gehen.
//     `actionTransferCardToOppHand` ist der kanonische Weg (Chatty
//     Town Guard) und traegt die Handsperren der Gegenseite mit.
// ═══════════════════════════════════════════

const { gegnerHandGesperrt } = require('./_gegnerhand-sperre');
const gewirktPreis = require('./_gewirkt-preis-shared');
const CARD_NAME = 'Santa Klaus';
const { hasCardType } = require('./_hooks');
const { hatEffekt } = require('./_gained-effects-shared');   // eigener Name ODER gewonnener Effekt (Night, Pseudonia …)
const PREIS = 2;
const ZEIGEN_MS = 600;      // die gespielte Karte steht beim Gegner, bevor die Geschenke losfliegen
const ABSTAND_MS = 180;     // zwischen den beiden Karten
const FLUG_MS = 700;        // bis die letzte gelandet ist

/** Kann `pi` die zwei Karten geben? `abzug`: so viele seiner Handkarten sind keine Reserve (die gespielte liegt noch dort). */
function zahlbar(engine, pi, abzug, gs = engine.gs) {
  const ps = gs.players[pi];
  // W7b (H03-14, Al 14.10.): kann die Gegenseite die Pflicht-Karten nicht annehmen (Hand-/Such-Sperre), wuerde der „must"-Preis
  // nie faellig - die Aktion waere gratis. Dann gesperrt (wie Saint Nicolas, Cool Presents).
  if (engine?._isSearchBlocked && engine._isSearchBlocked(engine.opponentOf(pi), {}, 'deck')) return false;
  if (gegnerHandGesperrt(gs, pi)) return false;   // Spielgestalter 16.12.: Sperre der Gegnerhand
  // Eine gerade aufloesende eigene Karte (Reaction waehrend der eigenen Attack) liegt noch auf der Hand, ist aber keine Reserve mehr.
  const reserve = engine?._handOhneAufloesendeKarte ? engine._handOhneAufloesendeKarte(ps) : (ps.hand || []);
  // Schon vergeben: gewählte, noch nicht übergebene Karten (seine laufende Attack/sein laufender Spell) und der Preis seiner Reactions, die unaufgelöst in der Kette liegen.
  const offen = engine?.offeneReactions ? engine.offeneReactions((l, seite) => l.owner === pi && (l.cardType !== 'Creature' || l.preisOffen)
    && hatEffekt(gs.players[seite]?.heroes?.[l.casterHeroIdx], CARD_NAME) && !engine._isHeroEffectSilenced(seite, l.casterHeroIdx)).length : 0;
  return reserve.length >= PREIS + abzug + (engine ? gewirktPreis.versprochen(engine, pi, CARD_NAME) : 0) + PREIS * offen;
}

/** Santa sucht `PREIS` Handkarten aus (ohne die gerade aufloesende). `false` = abgebrochen, `null` = nichts zu geben. */
async function waehleKarten(engine, pi, { n = PREIS, abbrechbar = false } = {}) {
  const ps = engine.gs.players[pi];
  const eligibleIndices = engine._handIndizesOhneAufloesende(ps);
  n = Math.min(n, eligibleIndices.length);   // weniger als noetig: es geht, was da ist
  if (n === 0) return null;
  let plaetze = eligibleIndices.slice(0, n);
  if (abbrechbar || eligibleIndices.length > n) {
    const wahl = await engine.promptGeneric(pi, {
      type: 'handPick',
      giftToOpponent: true,   // CPU-Leitplanke Crystals: Lastkarten zuerst verschenken
      title: CARD_NAME,
      description: `Choose ${n} card${n > 1 ? 's' : ''} to give to ${engine.gs.skillTest && !Number.isInteger(engine.gs.stFocus?.[pi]) ? 'your opponent' : engine.gs.players[engine.opponentOf(pi)]?.username}.`,
      eligibleIndices, minSelect: n, maxSelect: n,
      confirmLabel: '🎁 Give!',
      cancellable: abbrechbar,   // „must": abbrechbar ist nur das Ausspielen selbst
    });
    if (abbrechbar && (!wahl || wahl.cancelled)) return false;
    const gewaehlt = [...new Set((wahl?.selectedCards || []).map(c => c.handIndex))].filter(i => eligibleIndices.includes(i)).slice(0, n);
    plaetze = [...gewaehlt, ...eligibleIndices.filter(i => !gewaehlt.includes(i))].slice(0, n);
  }
  return plaetze.map(i => ({ name: ps.hand[i], inst: engine._findHandInstanceAt(pi, i) }));   // die Karten selbst, ihre Plaetze ruecken bis zur Uebergabe auf
}

/** Heutiger Handplatz einer gewaehlten Karte (−1 = nicht mehr auf seiner Hand). */
function platzVon(engine, pi, { name, inst }) {
  if (inst && (inst.zone !== 'hand' || inst.owner !== pi)) return -1;
  const i = inst ? engine._findHandIndexForInst(inst) : engine.gs.players[pi].hand.indexOf(name);
  return engine._handIndizesOhneAufloesende(engine.gs.players[pi]).includes(i) ? i : -1;
}

/** Skill Test: an den Besitzer des gewählten Ziels; ein Spell ohne Ziel fragt, wem er sie gibt. */
const uebergeben = (engine, pi, cardName, karten) => engine.mitGegner(pi, CARD_NAME, 'Give the cards to which opponent?', null, () => geben(engine, pi, cardName, karten));

/** Die gewaehlten Karten uebergeben. Ist eine inzwischen weg (Reaction, Abwurf), waehlt er Ersatz. */
async function geben(engine, pi, cardName, karten) {
  const ps = engine.gs.players[pi], ops = engine.gs.players[engine.opponentOf(pi)];
  if (!ps || !ops) return;
  await engine.alsEineGabe(async () => {   // beide Karten EIN Vorgang (Mary Crestmas)
    let offen = karten || [];
    for (let gegeben = 0; gegeben < PREIS; gegeben++) {
      offen = offen.filter(k => platzVon(engine, pi, k) >= 0);
      if (offen.length === 0) offen = await waehleKarten(engine, pi, { n: PREIS - gegeben });
      if (!offen) break;
      if (gegeben > 0) await engine._delay(ABSTAND_MS);
      if (!(await engine.actionTransferCardToOppHand(pi, platzVon(engine, pi, offen.shift()), { source: CARD_NAME }))) break;   // Gegenseite kann nicht annehmen (handLocked)
    }
  });
  engine.log('santa_klaus_gift', { player: ps.username, to: ops.username, card: cardName || null });
  engine.sync();
}

module.exports = {
  wirktAlsGewirkteForm: true,   // True Form: es zählt die Form beim Wirken (Entscheidung 213, `engine._formBeimWirken`)
  trefferHooks: ['afterSpellResolved'],   // gelten mit dem Stand VOR dem Treffer (Entscheidung 65, `engine._schlagBeginn`)
  jeSpellEinmal: true,   // Chaos Magic, die zu einem anderen Spell wurde, ist EIN Spell (Engine `_wurdeZu`)
  activeIn: ['hero'],

  /**
   * ★ Kann Santa diese Karte ueberhaupt spielen? (Als Ruling 14.9.)
   *
   * Betroffen sind Attacks, Spells und (seit 26.12.2026) beschworene
   * Creatures — ein Place (`herkunft.platzieren`) fuehrt er nicht aus,
   * eine Ability anzulegen loest den Preis nicht aus.
   */
  canPlayCard(gs, pi, heroIdx, cardData, engine, herkunft) {
    const typ = cardData?.cardType, kreatur = hasCardType(cardData, 'Creature');
    if (typ !== 'Attack' && typ !== 'Spell' && (!kreatur || herkunft?.platzieren)) return true;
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
    // Kommt die Karte von der Hand, liegt sie zum Pruefzeitpunkt noch
    // dort und zaehlt nicht als Reserve. Ohne Herkunftsangabe (alte
    // Aufrufer) wird der Hand-Fall angenommen — das ist die sichere
    // Richtung, weil ein unbezahlbarer „must" schlimmer waere.
    return zahlbar(engine, gs.players.indexOf(ps), !herkunft || herkunft.fromHand ? 1 : 0, gs);
  },

  /** Preis vor der Aufloesung (`_gewirkt-preis-shared.js`). */
  vorAufloesung: {
    beschwoerung: true,
    zahlbar: (engine, pi, abzug) => zahlbar(engine, pi, abzug),
    waehlen: (engine, { pi, abbrechbar }) => waehleKarten(engine, pi, { abbrechbar }),
    async zahlen(engine, { pi, cardName, beschwoerung }, karten) {
      if (!beschwoerung) await engine._delay(ZEIGEN_MS);   // eine Creature zeigt sich mit ihrer Landung
      await uebergeben(engine, pi, cardName, karten);
      await engine._delay(FLUG_MS);
    },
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

      if (await gewirktPreis.einloesen(ctx._engine, ctx)) return;   // schon vor der Aufloesung uebergeben
      await uebergeben(ctx._engine, pi, ctx.spellName, null);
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
    if (promptData.type !== 'handPick') return undefined;
    const hand = engine.gs.players[engine._cpuPlayerIdx]?.hand || [];
    const wahl = (promptData.eligibleIndices || []).slice(0, promptData.minSelect || 0);
    return wahl.length ? { selectedCards: wahl.map(i => ({ handIndex: i, cardName: hand[i] })) } : undefined;
  },
};
