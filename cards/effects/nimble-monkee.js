// ═══════════════════════════════════════════
//  CARD EFFECT: "Nimble Monkee"
//  Creature (Normal, Lv1, 20 HP, Summoning Magic)
//
//  "When you gain 4 or more Gold through an effect, you may immediately
//   summon this Creature from your hand as an additional Action by
//   paying that Gold. You can only summon 1 'Nimble Monkee' per turn."
//
//  Ausloeser und Zahlungsregel: siehe `_monkee-shared.js`.
//
//  ── "You can only summon 1 ... per turn" ──
//  HART, pro SPIELER (Unterscheidung aus v249: dieser Wortlaut ist die
//  harte Form — anders als Cheekys blosses "Once per turn"). Zwei
//  Nimble Monkees auf der Hand ergeben also trotzdem nur EINE
//  Beschwoerung je Zug. Gefuehrt ueber `gs.hoptUsed` mit einem Schluessel
//  je Spieler; die Sperre wird ERST beim tatsaechlichen Vollzug gesetzt,
//  ein Ablehnen kostet sie nicht.
//
//  ── "as an additional Action" ──
//  `summonCreatureWithHooks` verbraucht von sich aus keinen Aktionsplatz
//  (Vorbild Green Dragoneer, gleiche Bauart) — es wird also nichts
//  gebucht und nichts zurueckgegeben.
// ═══════════════════════════════════════════

// Als Ruling 16.8. ("Tuscan Artist"): ist der 2er-/3er-Zug der EINZIGE
// Nutzen dieser Karte, wird sie gesperrt statt wirkungslos zu feuern.
// Die Auslegung steht in `_draw-block-shared.js`.
const { drawBlockedFor } = require('./_draw-block-shared');

const { monkeeGoldTrigger, eligibleSummonZones, goldSourceVerbraucht, verbraucheGoldSource,
  investHoptUsed, investHoptKeys, markInvestHopt, payInvestCounters, heroesWithInvest,
} = require('./_monkee-shared');

const CARD_NAME = 'Nimble Monkee';
const HOPT_KEY = (pi) => `monkee-summon:${CARD_NAME}:${pi}`;
const RESOLVING = '_nimbleMonkeeResolving';

module.exports = {
  activeIn: ['hand', 'support'],
  reactFromCreation: true,   // 11.11.: Hook-Trigger aus der Hand gilt auch aus Crestinas Vorrat (Extra-Hand)

  // v345: OHNE dieses Flag bietet die Engine den Effekt gar nicht an —
  // `creatureEffectScriptAllows` steigt bei `!script.creatureEffect`
  // sofort aus, und `getActivatableCreatures` schickt die Karte dann nie
  // als aktivierbar an den Client. Criminal Monkee hatte es schon, die
  // anderen drei nicht: die Zweitfaehigkeiten aus v343 waren deshalb
  // unausloesbar.
  creatureEffect: true,

  // „You can only summon 1 … per turn" (ohne „this way"): die Grenze zählt JEDEN Eintritt — auch Handspiel, First Contact und Platzieren (Engine-Vertrag `playLimitKey`, wie Ash Worms). Die
  // Engine stempelt beim Eintritt denselben Schlüssel wie `HOPT_KEY`.
  playLimitKey: `monkee-summon:${CARD_NAME}`,
  canSummon(ctx) { return !ctx._engine._eintrittsLimitErreicht(CARD_NAME, ctx.cardOwner); },

  hooks: {
    afterResourceGain: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      if (!ps) return;
      if (ctx.card?.zone !== 'hand' && ctx.card?.zone !== 'creationZone') return;      // nur die Handkopie reagiert (Hand oder Crestinas Vorrat)

      const betrag = monkeeGoldTrigger(ctx, pi);
      if (!betrag) return;
      // Hat schon ein anderer Monkee diese Goldquelle genommen? Dann ist
      // sie weg (Als Ruling 8.8.).
      if (goldSourceVerbraucht(ctx)) return;

      // Harte Sperre je Spieler und Zug.
      if (gs.hoptUsed?.[HOPT_KEY(pi)] === gs.turn) return;
      // Wiedereintritts-Riegel: mehrere Handkopien sind je eigene
      // Listener und wuerden sonst nacheinander fragen, obwohl nur eine
      // Beschwoerung erlaubt ist.
      if (gs[RESOLVING]?.[pi]) return;
      if (!engine._rxQuelleFuer(ps, CARD_NAME)) return;
      if (!engine.canAffordGold(pi, betrag) || engine.goldSpendBlocked(pi) || engine.zahlungSperrtAktionen(pi, betrag)) return;   // G1 (A09-11): Goldsperre - "pay N Gold"

      // Kontrolle statt Seite (Styx 28.9.): auch ueber uebernommene Helden.
      if (eligibleSummonZones(engine, pi, CARD_NAME, { nachKontrolle: true }).length === 0) return;

      const bestaetigt = await engine.promptGeneric(pi, {
        type: 'confirm',
        title: CARD_NAME,
        message: `You gained ${betrag} Gold. Pay ${betrag} Gold to summon ${CARD_NAME} from your hand as an additional Action?`,
        showCard: CARD_NAME,
        confirmLabel: `🐒 Pay ${betrag} Gold!`,
        cancelLabel: 'No',
        cancellable: true,
        gerrymanderEligible: true,
      });
      if (!bestaetigt || bestaetigt.cancelled) return;

      if (!engine._rxQuelleFuer(ps, CARD_NAME)) return;                    // zwischenzeitlich weg

      if (!gs[RESOLVING]) gs[RESOLVING] = {};
      gs[RESOLVING][pi] = true;
      try {
        // Erst die Zone, dann das Gold: sie ist für die Dauer der Bezahlung reserviert (Spielgestalter 23.12.2026) — daran gekettete Effekte (Criminal Monkee …) können sie nicht nehmen.
        const zonenJetzt = () => eligibleSummonZones(engine, pi, CARD_NAME, { nachKontrolle: true });   // Kontrolle statt Seite (Styx 28.9.)
        const zonen = zonenJetzt();
        if (zonen.length === 0) return;
        let ziel = zonen[0];
        if (zonen.length > 1) {
          const wahl = await ctx.promptZonePick(zonen, {
            title: CARD_NAME,
            description: `Choose where to summon ${CARD_NAME}.`,
            cancellable: false,
          });
          const gewaehlt = wahl && zonen.find(z =>
            z.heroIdx === wahl.heroIdx && z.slotIdx === (wahl.slotIdx ?? wahl.zoneSlot)
            && z.owner === (wahl.owner ?? pi));   // Kontrolle statt Seite (Styx 28.9.)
          if (gewaehlt) ziel = gewaehlt;
        }
        const bezahlt = await engine.mitReservierterZone(ziel.owner, ziel.heroIdx, ziel.slotIdx, () => engine.actionSpendGold(pi, betrag));
        if (!bezahlt) return;
        verbraucheGoldSource(ctx);
        // Der gewählte Held kann inzwischen gefallen sein: dann eine andere Zone, ohne Zone verpufft es.
        const danach = zonenJetzt();
        ziel = danach.find(z => z.owner === ziel.owner && z.heroIdx === ziel.heroIdx && z.slotIdx === ziel.slotIdx) || danach[0];
        if (!ziel) {
          engine.log('nimble_monkee_fizzle', { player: ps.username, reason: 'no_eligible_caster' });
          return;
        }
        const q = engine._rxQuelleFuer(ps, CARD_NAME);
        if (!q) return;
        engine.rxNimm(ps, q);
        engine._broadcastEvent('card_reveal', { cardName: CARD_NAME });

        const res = await engine.summonCreatureWithHooks(
          CARD_NAME, ziel.owner, ziel.heroIdx, ziel.slotIdx,
          { source: `${CARD_NAME} trigger`, fromHand: true, alsZusatzaktion: true, eigenerPreis: true,   // v1349: ist eine Aktion
            controller: pi },   // Kontrolle statt Seite (Styx 28.9.): Feldseite + Kontrolleur
        );
        if (!res) {
          engine.handZugangSync(ps, CARD_NAME, { von: 'rueckgabe', source: CARD_NAME, ohneInstanz: true });                // zurueck auf die Hand
          engine.log('nimble_monkee_fizzle', { player: ps.username, reason: 'place_refused' });
          return;
        }
        engine.log('nimble_monkee_summoned', {
          player: ps.username, goldPaid: betrag, hero: ziel.heroIdx, slot: ziel.slotIdx,
        });
        engine.sync();
      } finally {
        gs[RESOLVING][pi] = false;
      }
    },
  },

  // ══ ZWEITE FAEHIGKEIT (v343): Invest Counter als Kosten ══
  // 8 Invest Counter von einem eigenen Helden → 2 Karten ziehen.
  // Die Zaehler kommen von Logan, the Investment Monkee — das ist die
  // Klammer, die ihn in den Archetyp einbindet. Alles Gemeinsame
  // (Kandidatensuche, Auswahl, Abbuchen, Einmal-pro-Zug je Instanz)
  // steht in `_monkee-shared.js`.
  creatureEffectHoptKeys: investHoptKeys,   // Field Standard löst diese Sperre mit

  canActivateCreatureEffect(ctx) {
    // Ohne den 2er-Zug blieben nur der Verlust von 8 Invest Countern uebrig — Als Ruling:
    // dann ist der Effekt nicht aktivierbar und verbraucht auch sein
    // Once-per-turn nicht.
    if (drawBlockedFor(ctx._engine, ctx.cardOwner, 2)) return false;   // D1: auch Hand-/Zieh-Sperre (Regel von Al)
    const engine = ctx._engine;
    if (ctx.card?.zone !== 'support') return false;
    if (!ctx._borrowedUse && investHoptUsed(engine.gs, ctx.card)) return false;   // W12 (Q5): geliehene Verwendung ignoriert das eigene Einmal-Limit
    if (heroesWithInvest(engine, ctx.cardOwner, 8).length === 0) return false;
    return true;
  },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    if (ctx.card?.zone !== 'support') return false;
    if (!ctx._borrowedUse && investHoptUsed(engine.gs, ctx.card)) return false;   // W12 (Q5): geliehene Verwendung ignoriert das eigene Einmal-Limit
    if (!await payInvestCounters(engine, pi, 8, CARD_NAME)) return false;
    if (!ctx._borrowedUse) markInvestHopt(engine.gs, ctx.card);   // W13 (Al, Rueckfrage 9)
    await engine.actionDrawCards(pi, 2, { source: CARD_NAME });
    engine.log('nimble_monkee_invest_draw', {
      player: engine.gs.players[pi]?.username, cards: 2,
    });
    engine.sync();
    return true;
  },
};
