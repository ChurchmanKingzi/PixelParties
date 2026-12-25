// ═══════════════════════════════════════════
//  CARD EFFECT: "Blade of the Frostbringer"
//  Artifact (Equipment, Cost 5)
//
//  ① Equipped Hero gains +10 ATK.
//  ② If the equipped Hero hits exactly 1 target
//    with an Attack, that target is Frozen for
//    1 turn.
//  ③ A target cannot be Frozen in 2 consecutive
//    turns by this effect. This is handled
//    automatically by the existing thaw-immune
//    system: when a target thaws at END phase,
//    it receives a 1-turn Immune buff that
//    blocks re-freezing. (Kreaturen: W16e — eigener Zugstempel
//    `counters._frostbringerTurn` an der Kreatur; W69a: gezaehlt werden
//    nur ECHTE Zuege des Besitzers, `engine.echteEigeneZuegeBis`.)
//
//  Uses afterSpellResolved (fires for both Spells
//  and Attacks) with spellCardData.cardType check
//  to restrict to Attack cards only.
//  spellCardData.cardType = card category from
//  cards.json ('Attack', 'Spell', …) — capitalized.
//  This is distinct from ctx.type in damage hooks,
//  which is the lowercase damage type tag.
// ═══════════════════════════════════════════

const { verlaesstSelbst } = require('./_hooks');

const ATK_BONUS = 10;
const CARD_NAME = 'Blade of the Frostbringer';

/** Die getroffene Creature einfrieren (nicht in zwei aufeinanderfolgenden Zügen). */
async function kreaturEinfrieren(ctx, inst) {
  const engine = ctx._engine;
  const gs = engine.gs;
  if (inst.counters.frozen) return;
  // W16e (F01-04): „A target cannot be Frozen in 2 consecutive turns by this effect" gilt auch fuer Kreaturen. Helden erledigt die
  // Auftau-Immunitaet der Engine; Kreaturen haben keine — die Klinge merkt sich den Zug ihres letzten Einfrierens
  // (gefroren in Zug t, taut am Ende von t+1, in t+2 nicht erneut).
  // ★ W69a (Al, 23.10.2026: „… soll 'echte' eigene Züge zählen!"): wie beim Helden (Auftau-Immunitaet bis zum BEGINN des naechsten Zuges des
  // Traegers) zaehlen die tatsaechlich gespielten Zuege des Kreatur-Besitzers: gesperrt, bis nach dem Zug, in dem sie auftaut (dem ersten
  // echten Zug ab dem Einfrieren), ein weiterer echter Zug des Besitzers begonnen hat. Ein uebersprungener Zug dazwischen hebt die Sperre nicht auf.
  const letzter = inst.counters._frostbringerTurn;
  if (letzter != null && engine.echteEigeneZuegeBis(engine.dauerKontrolleurVon(inst), gs.turn, letzter) < 2) return;

  // Animation plays unconditionally — Cardinal-immune / shielded
  // targets visibly receive the freeze even when the status itself
  // fizzles in the apply gate below.
  engine._broadcastEvent('play_zone_animation', {
    type: 'freeze', owner: engine.physicalSide(inst), heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot,
  });
  await engine._delay(300);

  const applied = await engine.applyCreatureStatus(inst, 'frozen', {
    sourceOwner: ctx.cardOwner,
    source: CARD_NAME,
  });
  if (applied) {
    inst.counters._frostbringerTurn = gs.turn;
    engine.log('frostbringer_freeze', { target: inst.name, by: CARD_NAME });
  }
}

module.exports = {
  trefferHooks: ['onKreaturGetroffen', 'afterSpellResolved'],   // gelten mit dem Stand VOR dem Treffer (Entscheidung 65, `engine._schlagBeginn`)
  // Definitely not Andras: sein Treffer-Effekt „genau 1 Ziel" läuft je Folgetreffer (Engine `_nurEinzelTreffer`, `_second-target-shared.js › alleZieleTreffen`).
  einzelTrefferListener: true,

  /**
   * „Equip this card to a Hero you control." — Seitenbindung, siehe
   * `equipOwnSideOnly` in CARD_API.md. Ohne die Fahne gilt die
   * Hausvorgabe „Ausruestung darf an beide Seiten" (Al, 5.9.: der
   * Kartentext ist bindend).
   */
  equipOwnSideOnly: true,
  activeIn: ['support'],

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

    // Creature als das eine Ziel der Attack: gleich beim Treffer, vor ihren eigenen Schadens-Auslösern (Entscheidung 71).
    onKreaturGetroffen: async (ctx) => {
      const engine = ctx._engine;
      if (!engine.quelleIstHeld(ctx.source, ctx.cardHeroOwner ?? ctx.cardOwner, ctx.cardHeroIdx)) return;
      const ziel = engine.einzigesAttackZiel(ctx.ziel);
      if (!ziel || ziel._frostbringer) return;
      ziel._frostbringer = true;
      await kreaturEinfrieren(ctx, ctx.ziel);
    },

    /**
     * After an Attack fully resolves, freeze the target if exactly 1 was hit.
     *
     * ctx.spellCardData.cardType = card category ('Attack'/'Spell'/…) from cards.json.
     * ctx.damageTargets           = unique targets logged during this play.
     * ctx.heroIdx / ctx.casterIdx = who cast.
     */
    afterSpellResolved: async (ctx) => {
      // Only Attack cards
      if (!ctx.spellCardData || ctx.spellCardData.cardType !== 'Attack') return;

      // Must be cast by the hero this sword is equipped to
      if (ctx.casterIdx !== ctx.cardOwner) return;
      if (ctx.heroIdx !== ctx.cardHeroIdx) return;
      // Styx 28.9.: gleicher Index reicht nicht — gleiche Brettseite (geliehener Held).
      if ((ctx.heroOwner ?? ctx.casterIdx) !== (ctx.cardHeroOwner ?? ctx.cardOwner)) return;

      // Exactly 1 damage target
      const targets = ctx.damageTargets || [];
      if (targets.length !== 1) return;

      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const tgt = targets[0];

      if (tgt.type === 'hero') {
        const tgtHero = gs.players[tgt.owner]?.heroes?.[tgt.heroIdx];
        if (!tgtHero?.name || tgtHero.hp <= 0) return;
        // Immune buff (granted after thaw) blocks re-freeze automatically
        if (tgtHero.statuses?.immune || tgtHero.statuses?.freeze_immune) return;

        engine._broadcastEvent('play_zone_animation', {
          type: 'freeze', owner: tgt.owner, heroIdx: tgt.heroIdx, zoneSlot: -1,
        });
        await engine._delay(300);

        // Auftritt links am Feld (Als Regel 21.8.: beim Status-Zufuegen).
        // Der Hook nimmt ohnehin nur das ERSTE Ziel, also kann es je
        // Aufloesung nur einen Auftritt geben; das Zeitfenster des
        // Helfers faengt Doppelungen aus schnellen Ketten ab.
        await engine.announceHookActivation(CARD_NAME, pi);
        await engine.addHeroStatus(tgt.owner, tgt.heroIdx, 'frozen', {
          appliedBy: pi,
        });
        engine.log('frostbringer_freeze', { target: tgtHero.name, by: CARD_NAME });

      } else if (tgt.type === 'equip' && tgt.cardInstance) {
        const inst = tgt.cardInstance
          || engine.zielKreatur(tgt);
        if (!inst || inst.zone !== 'support') return;
        if (!tgt._frostbringer) await kreaturEinfrieren(ctx, inst);   // sonst schon beim Treffer (`onKreaturGetroffen`)
      }

      engine.sync();
    },
  },
};
