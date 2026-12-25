// ═══════════════════════════════════════════
//  CARD EFFECT: "Super-Killing Knife, the Tool of Liquidation"
//  Artifact (Equipment, 10 Gold)
//
//  „Equip this card to a Hero you control. The equipped Hero's Attack
//   stat is increased by 10. Creatures that are hit by the Hero with an
//   Attack are defeated.\"
//
//  Zwei Teile
//  ──────────
//  ① +10 ATK ueber `ctx.grantAtk` beim Anlegen und beim Spielstart
//    (Vorbild Shattered Trident), zurueckgenommen beim Abgang.
//  ② „Creatures that are HIT by the Hero with an Attack are defeated\":
//    nicht „Schaden erhoeht\", sondern eine Ersetzung des Ergebnisses.
//    Umgesetzt in `afterCreatureDamageBatch` — dort steht fest, WELCHE
//    Kreaturen der Angriff tatsaechlich getroffen hat, und der Schaden
//    ist bereits verrechnet. Was den Treffer ueberlebt hat, faellt
//    anschliessend.
//
//    „hit\" heisst getroffen: ein Angriff, der abgewehrt, negiert oder
//    auf 0 reduziert wurde, hat nicht getroffen — dann passiert nichts.
//    Und nur eigene Angriffe DIESES Helden zaehlen, nicht Effekte, die
//    er wirkt.
// ═══════════════════════════════════════════

const { verlaesstSelbst } = require('./_hooks');

const CARD_NAME = 'Super-Killing Knife, the Tool of Liquidation';
const ATK_BONUS = 10;

/** Die getroffene Creature fällt. `quelle` = Angriffs-Quelle des Heroes. */
async function liquidieren(engine, inst, opfer, quelle) {
  if (!opfer || opfer.zone !== 'support') return;   // schon gefallen
  if (engine.isOmniImmune(opfer, inst)) return;   // W17b: Golden Wings quellenbewusst

  // CARD_API „Jeder getriggerte passive Effekt zeigt seine Karte": das Messer löst aus dem Hook heraus aus — Auftritt für beide Spieler, einmal je Angriff (`source`).
  await engine.showTriggeredEffect(CARD_NAME, { source: quelle });

  // Welle 12 (Q101, Al: „Doch, das soll zählen."): ein Knife-Kill zählt als „der Held besiegt das Ziel (mit einem Angriff)" — `heldQuelle`
  // nennt die Angriffs-Quelle des Helden (Wanted Poster zieht 2, Skullmael's Greatsword löst aus); Schutzprüfungen laufen weiter gegen das Knife.
  await engine.actionDestroyCard(inst, opfer, { sourceName: CARD_NAME, heldQuelle: quelle });
}

module.exports = {
  trefferHooks: ['afterCreatureDamageBatch'],   // gelten mit dem Stand VOR dem Treffer (Entscheidung 65, `engine._schlagBeginn`)

  /**
   * „Equip this card to a Hero you control." — Seitenbindung, siehe
   * `equipOwnSideOnly` in CARD_API.md. Ohne die Fahne gilt die
   * Hausvorgabe „Ausruestung darf an beide Seiten" (Al, 5.9.: der
   * Kartentext ist bindend).
   */
  equipOwnSideOnly: true,
  activeIn: ['support'],

  cpuMeta: { dealsDamage: true },

  /** Der Schaden ging ganz an ein anderes Ziel (Prophecy of Tempeste, Bubbles …): getroffen ist die gewählte Creature (Engine `_trefferZusaetzeOhneSchaden`). */
  async trefferOhneSchaden(engine, inst, source, target) {
    if (target.zone === undefined || engine.isCardPassiveDormant(inst)) return;
    await liquidieren(engine, inst, target, source);
    engine.sync();
  },

  hooks: {
    onPlay: (ctx) => {
      ctx.grantAtk(ATK_BONUS);
    },
    onGameStart: (ctx) => {
      if ((ctx.card.counters.atkGranted || 0) > 0) return;
      ctx.grantAtk(ATK_BONUS);
    },
    onCardLeaveZone: (ctx) => {
      if (!verlaesstSelbst(ctx)) return;
      ctx.revokeAtk();
    },

    /** ② Was der Angriff dieses Helden getroffen hat, faellt. */
    afterCreatureDamageBatch: async (ctx) => {
      const engine = ctx._engine;
      const inst = ctx.card;
      if (!inst || inst.zone !== 'support') return;
      const pi = ctx.cardOwner;

      for (const e of (ctx.entries || [])) {
        if (e.cancelled || e.nurUmgeleitet) continue;       // negiert bzw. nur der Schaden eines anderen Treffers (Mean Cute Cat, Brachion): nicht „hit"
        if (e.type !== 'attack') continue;                 // nur Angriffe
        const q = e.source;
        if (!q) continue;
        // Der Angriff muss von MEINEM Wirtshelden kommen.
        if (q.heroIdx !== inst.heroIdx) continue;
        // Styx 28.9.: „dieser Held" = Brettseite + Index (geliehener Held).
        if (!engine.quelleIstHeld(q, ctx.cardHeroOwner ?? pi, inst.heroIdx)) continue;
        // „hit\" — kein Treffer, kein Tod.
        const gelandet = e.realDealt ?? e.amount ?? 0;
        if (!(gelandet > 0)) continue;

        await liquidieren(engine, inst, e.inst, q);
      }
      engine.sync();
    },
  },
};
