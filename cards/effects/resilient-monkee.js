// ═══════════════════════════════════════════
//  CARD EFFECT: "Resilient Monkee"
//  Creature (Normal, Lv1, 20 HP, Summoning Magic)
//
//  "When you gain 4 or more Gold through an effect, you may immediately
//   summon this Creature from your discard pile as an additional Action by
//   paying that Gold. You can only summon 1 'Resilient Monkee' per turn."
//
//  Ausloeser und Zahlungsregel: siehe `_monkee-shared.js`.
//
//  ── "You can only summon 1 ... per turn" ──
//  HART, pro SPIELER (Unterscheidung aus v249: dieser Wortlaut ist die
//  harte Form — anders als Cheekys blosses "Once per turn"). Zwei
//  Resilient Monkees auf der Hand ergeben also trotzdem nur EINE
//  Beschwoerung je Zug. Gefuehrt ueber `gs.hoptUsed` mit einem Schluessel
//  je Spieler; die Sperre wird ERST beim tatsaechlichen Vollzug gesetzt,
//  ein Ablehnen kostet sie nicht.
//
//  ── "as an additional Action" ──
//  `summonCreatureWithHooks` verbraucht von sich aus keinen Aktionsplatz
//  (Vorbild Green Dragoneer, gleiche Bauart) — es wird also nichts
//  gebucht und nichts zurueckgegeben.
// ═══════════════════════════════════════════

const { monkeeGoldTrigger, eligibleSummonZones, goldSourceVerbraucht, verbraucheGoldSource,
  investHoptUsed, investHoptKeys, markInvestHopt, payInvestCounters, heroesWithInvest,
} = require('./_monkee-shared');
const { ablageAusgangGesperrt } = require('./_pfad-shared');

const CARD_NAME = 'Resilient Monkee';
const HOPT_KEY = (pi) => `monkee-summon:${CARD_NAME}:${pi}`;
const RESOLVING = '_resilientMonkeeResolving';

/** Eigene „Monkee"-Kreaturen auf dem Brett (offen liegend). */
function eigeneMonkeeKreaturen(engine, pi) {
  const { isMonkeeCreature } = require('./_monkee-shared');
  const out = [];
  for (const inst of (engine.cardInstances || [])) {
    if (inst.zone !== 'support' || inst.faceDown) continue;
    if ((inst.controller ?? inst.owner) !== pi) continue;
    if (!isMonkeeCreature(engine, inst)) continue;
    out.push(inst);
  }
  return out;
}

module.exports = {
  cpuMeta: {
    /** Wirkt aus der Ablage heraus: die erste Kopie will dort liegen. */
    abwurfGewollt: (engine, pi) => !(engine.gs.players[pi].discardPile || []).includes(CARD_NAME),
  },
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'monkee_shield' }, impactMs: 260,
  },

  activeIn: ['discard', 'support'],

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
  requiresTarget: true,   // Zielwahl-Effekt („choose a Monkee Creature"): Blinded sperrt ihn (siehe _hooks.js / getActivatableCreatures)

  hooks: {
    afterResourceGain: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      if (!ps) return;
      if (ctx.card?.zone !== 'discard') return;   // nur die Kopie im Ablagestapel

      const betrag = monkeeGoldTrigger(ctx, pi);
      if (!betrag) return;
      // Hat schon ein anderer Monkee diese Goldquelle genommen? Dann ist
      // sie weg (Als Ruling 8.8.).
      if (goldSourceVerbraucht(ctx)) return;

      // Harte Sperre je Spieler und Zug.
      if (gs.hoptUsed?.[HOPT_KEY(pi)] === gs.turn) return;
      // Wiedereintritts-Riegel: mehrere Kopien im Stapel sind je eigene
      // Listener und wuerden sonst nacheinander fragen, obwohl nur eine
      // Beschwoerung erlaubt ist.
      if (gs[RESOLVING]?.[pi]) return;
      if (!(ps.discardPile || []).includes(CARD_NAME) || require('./_pfad-shared').ablageAusgangGesperrt(engine, pi)) return;   // The Eye of Ren, Stäbe, Knight of Kings [B]: nichts verlässt die Ablage
      if (!engine.canAffordGold(pi, betrag) || engine.goldSpendBlocked(pi) || engine.zahlungSperrtAktionen(pi, betrag)) return;   // G1 (A09-11): Goldsperre - "pay N Gold"

      if (ablageAusgangGesperrt(engine, pi)) return;   // käme nicht aus der Ablage heraus: kein Angebot, kein Gold
      if (engine.getSummonBlockedFor?.(pi, CARD_NAME)) return;   // Beschwörungssperre (Remora, Grinning Cat …): kein Angebot, sonst wäre das Gold umsonst bezahlt
      if (eligibleSummonZones(engine, pi, CARD_NAME, { nachKontrolle: true, quelle: 'discard' }).length === 0) return;   // Kontrolle statt Seite (Styx 28.9.)

      const bestaetigt = await engine.promptGeneric(pi, {
        type: 'confirm',
        title: CARD_NAME,
        message: `You gained ${betrag} Gold. Pay ${betrag} Gold to summon ${CARD_NAME} from your discard pile as an additional Action?`,
        showCard: CARD_NAME,
        confirmLabel: `🐒 Pay ${betrag} Gold!`,
        cancelLabel: 'No',
        cancellable: true,
        gerrymanderEligible: true,
      });
      if (!bestaetigt || bestaetigt.cancelled) return;

      if (!(ps.discardPile || []).includes(CARD_NAME)) return;   // zwischenzeitlich weg

      if (!gs[RESOLVING]) gs[RESOLVING] = {};
      gs[RESOLVING][pi] = true;
      try {
        // Erst die Zone, dann das Gold: sie ist für die Dauer der Bezahlung reserviert (Spielgestalter 23.12.2026) — daran gekettete Effekte (Criminal Monkee …) können sie nicht nehmen.
        const zonenJetzt = () => eligibleSummonZones(engine, pi, CARD_NAME, { nachKontrolle: true, quelle: 'discard' });   // Kontrolle statt Seite (Styx 28.9.)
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
            z.owner === (wahl.owner ?? pi) && z.heroIdx === wahl.heroIdx && z.slotIdx === (wahl.slotIdx ?? wahl.zoneSlot));
          if (gewaehlt) ziel = gewaehlt;
        }
        const bezahlt = await engine.mitReservierterZone(ziel.owner, ziel.heroIdx, ziel.slotIdx, () => engine.actionSpendGold(pi, betrag));
        if (!bezahlt) return;
        verbraucheGoldSource(ctx);
        // Der gewählte Held kann inzwischen gefallen sein: dann eine andere Zone, ohne Zone verpufft es.
        const danach = zonenJetzt();
        ziel = danach.find(z => z.owner === ziel.owner && z.heroIdx === ziel.heroIdx && z.slotIdx === ziel.slotIdx) || danach[0];
        if (!ziel) {
          engine.log('resilient_monkee_fizzle', { player: ps.username, reason: 'no_eligible_caster' });
          return;
        }
        engine._broadcastEvent('card_reveal', { cardName: CARD_NAME });

        // v1389: über die EINE Ablage-Stelle (summonFromDiscard, mode
        // 'place' → actionPlaceCreature 'discard'). Das Signal
        // `_summonedFromDiscard` für Skullmael/Vacarn setzt die Engine.
        const res = await engine.mitAktionspreis(ziel.owner, ziel.heroIdx, () => engine.summonFromDiscard(pi, pi, CARD_NAME, ziel.heroIdx, ziel.slotIdx, {
          mode: 'place', source: CARD_NAME,
          heldSeite: ziel.owner,   // Kontrolle statt Seite (Styx 28.9.)
          placeOpts: { countAsSummon: true, animationType: 'summon', fireHooks: true },
        }));
        // v1349: „as an additional Action" — als ausgefuehrte Aktion melden.
        if (res?.inst) await engine.meldeBeschwoerungAlsAktion(pi, ziel.heroIdx, CARD_NAME, res.inst, ziel.owner, { eigenerPreis: true });   // der Preis ist das Gold
        else await engine.meldeNegierteBeschwoerung(pi, ziel.heroIdx, CARD_NAME, ziel.owner);
        // `source: 'discard'` heisst: die Primitive nimmt die Karte SELBST
        // aus dem Ablagestapel. Vorher haendisch zu spleissen liess sie
        // dort nicht mehr finden und die Platzierung scheiterte still.
        if (!res?.inst) {
          engine.log('resilient_monkee_fizzle', { player: ps.username, reason: 'place_refused' });
          return;
        }
        engine.log('resilient_monkee_summoned', {
          player: ps.username, goldPaid: betrag, hero: ziel.heroIdx, slot: ziel.slotIdx,
        });
        engine.sync();
      } finally {
        gs[RESOLVING][pi] = false;
      }
    },
  },

  // ══ ZWEITE FAEHIGKEIT (v343): Invest Counter als Kosten ══
  // 10 Invest Counter → eine eigene „Monkee"-Kreatur nimmt bis zum Beginn des naechsten eigenen Zuges keinen Schaden.
  // Die Zaehler kommen von Logan, the Investment Monkee — das ist die
  // Klammer, die ihn in den Archetyp einbindet. Alles Gemeinsame
  // (Kandidatensuche, Auswahl, Abbuchen, Einmal-pro-Zug je Instanz)
  // steht in `_monkee-shared.js`.
  creatureEffectHoptKeys: investHoptKeys,   // Field Standard löst diese Sperre mit

  canActivateCreatureEffect(ctx) {
    const engine = ctx._engine;
    if (ctx.card?.zone !== 'support') return false;
    if (!ctx._borrowedUse && investHoptUsed(engine.gs, ctx.card)) return false;   // W12 (Q5): geliehene Verwendung ignoriert das eigene Einmal-Limit
    if (heroesWithInvest(engine, ctx.cardOwner, 10).length === 0) return false;
    if (eigeneMonkeeKreaturen(engine, ctx.cardOwner).length === 0) return false;
    return true;
  },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    if (ctx.card?.zone !== 'support') return false;
    if (!ctx._borrowedUse && investHoptUsed(engine.gs, ctx.card)) return false;   // W12 (Q5): geliehene Verwendung ignoriert das eigene Einmal-Limit
    const kandidaten = eigeneMonkeeKreaturen(engine, pi);
    if (kandidaten.length === 0) return false;

    // v346 (Als Vorgabe): ganz normaler Ziel-Picker — der Spieler klickt
    // die Kreatur auf dem Brett an, statt einen Namen aus einer Liste zu
    // waehlen. Und ABBRECHBAR.
    //
    // Deshalb steht die Zielwahl VOR der Zahlung: wer abbricht, hat
    // nichts ausgegeben und seine Einmal-pro-Zug-Nutzung noch. Meine
    // erste Fassung buchte zuerst ab — bei einem Abbruch waeren zehn
    // Invest Counter fuer nichts weg gewesen.
    const ziele = kandidaten.map(inst => ({
      id: `equip-${inst.owner}-${inst.heroIdx}-${inst.zoneSlot}`,
      type: 'equip',
      owner: inst.owner,
      heroIdx: inst.heroIdx,
      slotIdx: inst.zoneSlot,
      cardName: inst.name,
      cardInstance: inst,
    }));
    // „remove 10 Invest Counters … to …": bezahlt mit der bestätigten Zielwahl, vor den Reaktionen darauf (eine Negation lässt sie bezahlt).
    const stand = engine.negationsStand();
    let bezahlt = false;
    const wahl = await engine.promptEffectTarget(pi, ziele, {
      nachZielwahl: async () => {
        if (bezahlt) return true;
        bezahlt = !!await engine.alsAktivierungsZahler(ctx, (zahler) => payInvestCounters(engine, zahler, 10, CARD_NAME));
        if (bezahlt && !ctx._borrowedUse) markInvestHopt(engine.gs, ctx.card);   // W13 (Al, Rueckfrage 9): geliehene Verwendung verbraucht den Stempel NICHT
        return bezahlt;
      },
      title: CARD_NAME,
      description: 'Choose a "Monkee" Creature you control to shield from damage.',
      confirmLabel: '🛡️ Shield!',
      cancellable: true,
      greenSelect: true,
      selectCount: 1,
      minSelect: 1,
    });
    const id = Array.isArray(wahl) ? wahl[0] : wahl;
    if (!id) return engine.ohneZielBenutzt(bezahlt, stand);                       // abgebrochen — nichts bezahlt
    const ziel = ziele.find(t => t.id === id)?.cardInstance;
    if (!ziel) return true;

    // v349: Auftritt erst nach bestaetigter Zielwahl (Muster Book of Doom).
    engine.announceActiveEffect();
    // Selbst ablaufender Marker: die Engine wertet ihn in der
    // Schadensstapel-Schleife aus und laesst ihn von allein verfallen.
    // Deshalb haelt der Schutz auch, wenn Resilient Monkee das Brett
    // verlaesst — und braucht keinen Aufraeum-Hook.
    // `gs.turn` zaehlt je HALBZUG hoch, der naechste eigene Zug ist
    // also turn + 2 (im Gegnerzug + 1).
    // Engine-direkt (1.12.2026): der Schild ist eine Wirkung auf die gewählte Kreatur — `actionKreaturWirkung` fragt „unaffected by …"
    // und das Schutzfenster (Cool Rescuer Monia & Co.); prallt er ab, ist der Effekt verbraucht (Kosten bezahlt), die Kreatur unverändert.
    const gewirkt = await engine.actionKreaturWirkung(ziel, { _monkeeShieldUntilTurn: engine.gs.turn + (engine.gs.activePlayer === pi ? 2 : 1) },
      ctx.card || { name: CARD_NAME, owner: pi }, { sourceOwner: pi, art: 'buff', detail: 'damage_shield' });
    if (!gewirkt) { engine.sync(); return true; }
    // v347: Schild-Animation am Ziel. Der KLANG haengt am Log-Ereignis
    // `resilient_monkee_shield` (zentrale Zuordnung in app-shared.jsx),
    // nicht hier — so klingt es auch beim Zuschauer und im Wiederholer.
    engine._broadcastEvent('play_zone_animation', {
      type: 'monkee_shield',
      owner: ziel.owner, heroIdx: ziel.heroIdx, zoneSlot: ziel.zoneSlot,
    });
    await engine._delay(320);
    engine.log('resilient_monkee_shield', {
      player: engine.gs.players[pi]?.username, target: ziel.name,
      untilTurn: ziel.counters._monkeeShieldUntilTurn,
    });
    engine.sync();
    return true;
  },
};
