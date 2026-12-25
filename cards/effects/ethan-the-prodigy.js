// ═══════════════════════════════════════════
//  CARD EFFECT: „Ethan, the Prodigy"
//  Creature (Summoning Magic Lv1, 50 HP)   (banned)
//
//  "You may immediately summon this Creature as an additional Action
//   when you use a Spell with an original level of 4 or higher. While
//   this Creature is on the board, the levels of all Spells in both
//   players' hands are reduced by 1 while in hand. You can only control
//   1 \"Ethan, the Prodigy\"."
//
//  ── DREI TEILE ────────────────────────────────────────────────────
//  ① SOFORT-BESCHWOERUNG aus der HAND, wenn ein Spell mit ORIGINALER
//     Stufe ≥ 4 eingesetzt wurde. Die Karte lauscht also aus der Hand
//     (`activeIn` enthaelt 'hand').
//
//     ★ „ORIGINAL LEVEL" heisst der GEDRUCKTE Wert, nicht der
//     ermaessigte. Genau das ist hier heikel, weil Ethan selbst Stufen
//     senkt: haette man den effektiven Wert genommen, koennte ein
//     zweiter Ethan sich nie mehr ausloesen, sobald der erste liegt.
//     Deshalb `cardData.level` aus der Kartendatenbank, NICHT
//     `effectiveCardLevel`.
//
//  ② STUFENSENKUNG fuer BEIDE Seiten, nur in der HAND.
//     • `reduceCardLevel` ist der generische Vertrag; der Motor laeuft
//       ohnehin ueber jede Instanz.
//     • `globalReduceCardLevel: true` hebt den Standard-Filter auf, der
//       sonst nur die eigene Seite beliefert — „both players' hands"
//       verlangt genau das.
//     • `evalOpts.pileSide` markiert Auswertungen aus Deck, Ablage oder
//       Geloeschtem; dort gilt die Senkung NICHT („while in hand").
//       Muster von „Chaorc Ruin Mourner".
//
//  ③ „YOU CAN ONLY CONTROL 1" — Beschwoerungssperre, solange schon
//     einer liegt. Greift auch fuer die Sofort-Beschwoerung.
//
//  ── MEHRERE ETHANS STAPELN NICHT ─────────────────────────────────
//  Weil man nur einen kontrollieren darf, stellt sich die Frage kaum —
//  ein gegnerischer Ethan liegt aber auf der ANDEREN Seite und senkt
//  ebenfalls global. Zwei Ethans (einer je Seite) ergeben damit -2 in
//  beiden Haenden. Das folgt woertlich aus „all Spells in both players'
//  hands" und ist kein Versehen.
// ═══════════════════════════════════════════

const { sofortAusHandBeschwoeren, eligibleSummonZones } = require('./_summon-eligibility');

const CARD_NAME = 'Ethan, the Prodigy';
const AUSLOESE_STUFE = 4;

/** Kontrolliert `pi` bereits einen Ethan auf dem Brett? */
function hatEthan(engine, pi) {
  return (engine.cardInstances || []).some(c =>
    c.name === CARD_NAME && c.zone === 'support' && !c.faceDown
    && (c.controller ?? c.owner) === pi);
}

/** Zonen, in die `pi` Ethan jetzt beschwören darf — dieselbe Frage wie in `sofortAusHandBeschwoeren` (Sperren, Status, Stufe, auch übernommene Heroes). */
function freieZonen(engine, pi) {
  return engine._reaktionGesperrt(pi, CARD_NAME) ? [] : eligibleSummonZones(engine, pi, CARD_NAME, { nachKontrolle: true });
}

module.exports = {
  activeIn: ['hand', 'support'],
  reactFromCreation: true,   // 11.11.: Hook-Trigger aus der Hand gilt auch aus Crestinas Vorrat (Extra-Hand)

  // ② Die Senkung gilt fuer BEIDE Seiten — ohne dieses Flag beliefert
  // der Motor nur die eigene.
  globalReduceCardLevel: true,

  reduceCardLevel(cardData, engine, ownerIdx, inst, heroIdx, evalOpts) {
    // Nur wirksam, solange Ethan auf dem BRETT liegt.
    if (!inst || inst.zone !== 'support' || inst.faceDown) return 0;
    if (!cardData || cardData.cardType !== 'Spell') return 0;
    // „while in hand" — Auswertungen aus Deck/Ablage/Geloeschtem tragen
    // `pileSide` und bleiben unberuehrt (Ruin-Mourner-Muster).
    if (evalOpts?.pileSide) return 0;
    return 1;
  },

  hooks: {
    /**
     * ① „when you use a Spell with an original level of 4 or higher"
     *
     * `afterSpellResolved` feuert nur bei WIRKLICH aufgeloesten Karten
     * und deckt auch die Sonderwege ab (zusaetzliche, freie, sofortige
     * und Ersatz-Aktionen) — dieselbe Wahl wie bei Pharaoh und Santa.
     */
    afterSpellPrevented: (ctx) => module.exports.hooks.afterSpellResolved(ctx),   // negiert ist benutzt (`_action-shared.js`)
    afterSpellResolved: async (ctx) => {
      const engine = ctx._engine;
      const inst = ctx.card;
      if (!inst || (inst.zone !== 'hand' && inst.zone !== 'creationZone')) return;      // nur aus der Hand (oder Crestinas Vorrat)
      const pi = ctx.cardOwner;
      if (ctx.casterIdx !== pi) return;               // „when YOU use"

      const cd = ctx.spellCardData;
      if (!cd || cd.cardType !== 'Spell') return;
      // ★ ORIGINALE Stufe — der gedruckte Wert.
      if ((cd.level || 0) < AUSLOESE_STUFE) return;   // stufe-ok: original level laut Kartentext

      const ps = engine.gs.players[pi];
      if (!ps || !engine._rxQuelleFuer(ps, CARD_NAME)) return;
      if (hatEthan(engine, pi)) return;               // ③ nur einer
      if (freieZonen(engine, pi).length === 0) return;

      if (ctx._ethanAngebot) return;                  // eine Frage je Ereignis, auch mit mehreren Ethans auf der Hand
      ctx.setFlag('_ethanAngebot', true);

      const ja = await engine.promptGeneric(pi, {
        type: 'confirm',
        title: CARD_NAME,
        showCard: CARD_NAME,
        message: `Summon ${CARD_NAME} as an additional Action?`,
        confirmLabel: '✨ Summon!',
        cancelLabel: 'No',
        cancellable: true,
      });
      if (!ja) return;

      // Zonenwahl, erneute Prüfung, Entnahme und Rückgabe an den alten Platz (samt Handinstanz) macht der gemeinsame Baustein.
      if (!await sofortAusHandBeschwoeren(engine, pi, CARD_NAME, { source: CARD_NAME })) return;

      engine.log('ethan_prodigy_summon', {
        player: ps.username, trigger: ctx.spellName || null, level: cd.level,   // stufe-ok: original level laut Kartentext (Logeintrag)
      });
      engine.sync();
    },

  },

  /**
   * ③ „You can only control 1 «Ethan, the Prodigy»."
   *
   * ★ `beforeSummon` ist KEIN Hook, sondern eine Karten-Funktion, die
   * der Motor vor JEDER Beschwoerung dieser Karte aufruft — `false`
   * bricht sie ab. Dadurch greift die Sperre sowohl gegen die normale
   * Beschwoerung als auch gegen den Sofort-Weg oben, ohne dass beide
   * sie einzeln pruefen muessten.
   */
  async beforeSummon(ctx) {
    const engine = ctx._engine;
    return !hatEthan(engine, ctx.cardOwner);
  },
  canSummon: (ctx) => !hatEthan(ctx._engine, ctx.cardOwner),   // Anzeige: die zweite Kopie ist ausgegraut

  /** CPU: eine Gratis-Kreatur, die beiden Seiten die Stufen senkt. */
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'generic') return undefined;
    if (promptData?.title !== CARD_NAME) return undefined;
    if (promptData.type === 'confirm') return { confirmed: true };
    if (promptData.type === 'zonePick') {
      const z = (promptData.zones || [])[0];
      return z ? { owner: z.owner, heroIdx: z.heroIdx, slotIdx: z.slotIdx } : undefined;
    }
    return undefined;
  },
};
