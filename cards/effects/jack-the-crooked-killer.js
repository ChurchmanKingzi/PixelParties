// ═══════════════════════════════════════════
//  CARD EFFECT: "Jack, the Crooked Killer"
//  Hero · 400 HP · 100 ATK · Starting Abilities: Creativity, Fighting
//
//  „When this Hero defeats a target, it cannot be chosen by your
//   opponent's Creature effects until the beginning of your next turn.
//   If the target this Hero defeated was a Hero, it cannot be chosen by
//   any cards or effects instead."
//
//  ── AUSLEGUNG (Spielgestalter) ────────────────────────────────────
//  • „a target" = Held ODER Creature, eigene wie gegnerische: beide
//    Tod-Fenster (`onHeroKO`, `onCreatureDeath`), wie Tryse.
//  • „this Hero defeats" = die Todesquelle IST dieser Held (Tryse-
//    Vertrag `istDieserHeld`: Kreaturen der eigenen Spalte zaehlen nicht).
//  • Die Dauer ist in JEDEM Fall „bis zum Beginn des eigenen naechsten
//    Zuges" des Kontrolleurs. Der Schutz haengt als `_targetBlockers`-
//    Eintrag am Helden (wie Perfect Disguise) und traegt die Betriebsart
//    `alle`: false = nur Creature-Effekte des Gegners, true = jede Karte
//    und jeder Effekt, auch die eigenen.
//  • Faellt erst eine Creature und spaeter im selben Zug ein Held, wird
//    der Eintrag auf „alle" angehoben (nie umgekehrt) — „instead".
//  • Im Gegensatz zu Stealth / Perfect Disguise gilt der Schutz HART:
//    auch wenn Jack das letzte legale Ziel waere, darf er nicht gewaehlt
//    werden (kein „anderes legales Ziel"-Ventil). Die Engine markiert ihn
//    dann als nicht waehlbar; hat die Quelle kein weiteres Ziel, ist die
//    Wahl leer.
//  • Gesperrt wird nur das WAEHLEN, nicht das TREFFEN: Flaecheneffekte
//    ohne Zielwahl (Boiling Oil …) treffen weiterhin (`info.hit` → false).
//  • „Creature effects" = Quelle ist eine Creature (Kartentyp Creature
//    bzw. Token mit Creature-Charakter). Auch die Wahl einer Creature, die
//    einen Spell „wirkt" (Demon's Gate), zaehlt als Creature-Effekt.
//  • Beim Erreichen eines Zustands (erster Schutz oder Anhebung auf „alle") hüllt Nebel Jack ein,
//    nur Augen und Grinsen bleiben sichtbar (`jack_fog`, Client app-fx-84, Klang in ZONE_ANIM_SFX).
//  • Truth-Seeing Eye (`_truthSeeingEye` / `ignoreUntargetable`) hebt wie
//    bei jedem Zielschutz auf; Chuck (`ignoresOppUntargetable`) ebenfalls
//    — beides erledigt die Engine vor dem Aufruf des Vertrags.
//  • Eigene Wahl (Betriebsart „alle"): die Engine-Zielwaehler lassen die
//    eigene Seite sonst ungefiltert; der Vertrag `blocksOwnChoice` (nur
//    fuer `_targetBlockers`-Eintraege, `heroBlocksOwnChoice`) schliesst
//    diese Luecke.
//  • Entscheidung 170 (Spielgestalter 26.12.2026): in „alle" ist er KOMPLETT
//    unwaehlbar, auch fuer eigene Equips, Abilities und „Attach to a Hero"
//    (`engine.heldUnwaehlbar`). Einzige Ausnahme: „Attach this card to the
//    user" (und „this Hero") — das waehlt technisch kein Ziel.
// ═══════════════════════════════════════════

const { hasCardType, isCreatureSource, opferTod } = require('./_hooks');

const CARD_NAME = 'Jack, the Crooked Killer';
const FOG_MS = 2200;          // Laufzeit der Nebel-Animation (Client, app-fx-84)
const FOG_WARTEN_MS = 1300;   // so lange wartet die Engine (Nebel ist dicht); Zustand/Abzeichen stehen schon beim Start, Jacks Durchsicht blendet der Client parallel zum Nebel stufenweise ein

/** Ist die Todesquelle DIESER Held? (Vertrag wie Tryse, s. dort) */
function istDieserHeld(ctx) {
  const src = ctx.source;
  if (!src || opferTod(ctx)) return false;   // Opfer sind nicht „besiegt"
  const srcOwner = src.heroOwner ?? src.controller ?? src.owner ?? -1;
  if (srcOwner !== (ctx.cardHeroOwner ?? ctx.cardOwner)) return false;
  if ((src.heroIdx ?? -1) !== ctx.cardHeroIdx) return false;
  // Kreaturen der eigenen Spalte teilen den Heldenindex, sind aber ihre eigene Quelle.
  if (isCreatureSource(ctx._engine, src)) return false;
  if (src.zone === 'support') return false;
  return true;
}

/** Aktiver Jack-Eintrag am Helden (oder null). */
function aktiverEintrag(gs, held) {
  const liste = held?._targetBlockers;
  if (!Array.isArray(liste)) return null;
  return liste.find(b => b.card === CARD_NAME && (b.untilTurn == null || gs.turn <= b.untilTurn)) || null;
}

/** Schutz setzen / anheben. `alle` = Held besiegt (jede Karte, jeder Effekt). */
async function schuetzen(ctx, opferName, alle) {
  const engine = ctx._engine;
  const gs = engine.gs;
  const seite = ctx.cardHeroOwner ?? ctx.cardOwner;
  const hi = ctx.cardHeroIdx;
  const held = gs.players?.[seite]?.heroes?.[hi];
  if (!held?.name) return;
  const kontrolleur = engine.heroSideOf(seite, held);
  // „until the beginning of your next turn": im eigenen Zug der naechste eigene (turn + 2) minus der Gegnerzug dazwischen = turn + 1;
  // ausserhalb des eigenen Zuges endet der Schutz schon mit dem Beginn von dessen naechstem Zug (turn).
  const bisZug = gs.activePlayer === kontrolleur ? gs.turn + 1 : gs.turn;

  // Abgelaufenen Eintrag nicht wiederbeleben (sonst erbte er die alte Betriebsart).
  if (Array.isArray(held._targetBlockers)) {
    held._targetBlockers = held._targetBlockers.filter(b => !(b.card === CARD_NAME && b.untilTurn != null && gs.turn > b.untilTurn));
  }
  const vorher = aktiverEintrag(gs, held);
  const warAlle = !!(vorher && vorher.alle);
  const eintrag = engine.addHeroTargetBlocker(seite, hi, CARD_NAME, { untilTurn: bisZug, fristBeginn: true, appliedBy: kontrolleur, alle: !!alle });   // `fristBeginn`: gezählt wird der eigene Zug danach (`_zug-fristen.js`)
  if (!eintrag) return;
  if (alle) eintrag.alle = true;   // „instead": ein spaeterer Heldenkill hebt die Betriebsart an

  // Nebel huellt ihn ein (Client `jack_fog`, app-fx-84) — nur beim ERREICHEN eines Zustands: erster Schutz oder Anhebung auf „alle".
  if (!vorher || (eintrag.alle && !warAlle)) {
    engine.sync();   // Zustand zuerst: der Client blendet Jacks Durchsicht ab jetzt stufenweise ein (parallel zum Nebel)
    engine._broadcastEvent('play_zone_animation', { type: 'jack_fog', owner: seite, heroIdx: hi, zoneSlot: -1, duration: FOG_MS });
    await engine._delay(FOG_WARTEN_MS);
  }

  await engine.showTriggeredEffect(CARD_NAME, { playerIdx: ctx.cardOwner, source: `jack:${gs.turn}:${opferName}` });
  engine.log('jack_the_crooked_killer', {
    player: gs.players[ctx.cardOwner]?.username, defeated: opferName, mode: eintrag.alle ? 'all' : 'creature_effects',
  });
  engine.sync();
}

module.exports = {
  trefferHooks: ['onHeroKO', 'onCreatureDeath'],   // gelten mit dem Stand VOR dem Treffer (Entscheidung 65, `engine._schlagBeginn`)
  activeIn: ['hero'],

  hooks: {
    // Held besiegt → Schutz gegen ALLE Karten und Effekte.
    onHeroKO: async (ctx) => {
      if (!istDieserHeld(ctx)) return;
      const hero = ctx.hero;
      if (!hero?.name) return;
      await schuetzen(ctx, hero.name, true);
    },

    // Creature besiegt → Schutz gegen Creature-Effekte des Gegners.
    onCreatureDeath: async (ctx) => {
      if (!istDieserHeld(ctx)) return;
      const death = ctx.creature;
      if (!death) return;
      await schuetzen(ctx, death.name, false);
    },
  },

  /**
   * Zielschutz gegen den GEGNER des Kontrolleurs (Vertrag `blocksTargeting`, am Helden-Eintrag gelesen). HART: kein „anderes legales Ziel"-Ventil.
   */
  blocksTargeting(gs, engine, info) {
    if (info._truthSeeingEye || info.ignoreUntargetable) return false;
    if (info.hit) return false;                 // nur WAEHLEN, nicht TREFFEN
    if (info.chooserIdx == null) return false;
    const held = gs.players?.[info.heroOwner]?.heroes?.[info.heroIdx];
    const eintrag = aktiverEintrag(gs, held);
    if (!eintrag) return false;
    const kontrolleur = engine.heroSideOf(info.heroOwner, held);
    if (info.chooserIdx === kontrolleur) return false;   // eigene Wahl: `blocksOwnChoice`
    if (eintrag.alle) return true;
    // Nur Creature-Effekte des Gegners.
    if (hasCardType(info.sourceData, 'Creature')) return true;
    return !!info.source && isCreatureSource(engine, info.source);
  },

  /**
   * Eigene Wahl (nur Betriebsart „alle": „any cards or effects", also auch die des Kontrolleurs). Gelesen von `heroBlocksOwnChoice`.
   */
  blocksOwnChoice(gs, engine, info) {
    if (info._truthSeeingEye || info.ignoreUntargetable) return false;
    if (info.hit) return false;
    const held = gs.players?.[info.heroOwner]?.heroes?.[info.heroIdx];
    const eintrag = aktiverEintrag(gs, held);
    return !!(eintrag && eintrag.alle);
  },
};
