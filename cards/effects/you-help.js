// ═══════════════════════════════════════════
//  CARD EFFECT: "You! Help!"
//  Attack (Normal, Lv 1, inherent additional Action) — Fighting
//
//  „Choose another Hero you control. The next time the user attacks this turn, its Attack stat is increased by the chosen Hero's base Attack stat. This counts as an additional Action."
//  (Spielgestalter 6.12.2026: Die ATK-Erhöhung gilt nur für die EINE Attacke und verfällt am Rundenende, wenn sie nicht genutzt wird.
//   Ursprünglich als Reaction gedacht; der Spielgestalter hat sie noch am selben Tag auf Normal + „additional Action" umgestellt.)
//
//  ── Spielweise ──
//  Normale Attack-Karte aus der Hand (Main Phase, kein Ereignis-Trigger, keine Kettenkarte). „This counts as an additional Action" = `inherentAction: true`: die Karte verbraucht keine
//  Aktion (Muster Deadly Poison). Der NUTZER ist der Held, der die Karte wirkt; „another Hero you control" = jeder andere lebende Held unter eigener Kontrolle.
//
//  ── Umsetzung ──
//  Die ATK-Erhöhung ist eine befristete Gabe (`engine.grantTempHeroAtk`, `nurNaechsteAttack: true`): der Held zeigt die höhere ATK sofort, jede Attack (auch ein Effekt, der als Attack
//  zählt) liest sie wie jede andere ATK. Sie läuft am Zugende aus (`expiresAtTurn: turn + 1` für den Gegner, wie Greatmaw Shark) oder endet mit der NÄCHSTEN Attack des Nutzers
//  (`engine.naechsteAttackAtkVerbrauchen`, gerufen aus `zaehleAlsArt`/`alsAttackKette`/`afterSpellResolved`). Die Karte ist selbst eine Attack-KARTE und verbraucht ihre eigene Gabe
//  nicht (Quelle = Kartenname); zwei Kopien vor derselben Attack stapeln sich. „Base Attack stat" = `hero.baseAtk` (gedruckter Wert, wie Javelin Throw/Blow of the Venom Snake); der
//  Betrag wird beim Ausspielen festgehalten.
//
//  Animation `help_link` (public/app-fx-88.jsx): Kraftkugeln fliegen vom Helfer zum Nutzer, am Nutzer steigen Pfeile auf; die ATK-Zahl steigt mit dem Einschlag.
// ═══════════════════════════════════════════

const CARD_NAME = 'You! Help!';
const ANIM_MS = 1300;
const EINSCHLAG_MS = 850;

/** Mögliche Helfer: andere lebende Helden unter der Kontrolle von `pi` (ausser dem Nutzer). */
function helferZiele(engine, pi, nutzerSeite, nutzerIdx) {
  return engine.getControlledHeroTargets(pi).filter(t => !(t.owner === nutzerSeite && t.heroIdx === nutzerIdx));
}

module.exports = {
  // Hauptwirkung ist ein Stärkungs-Effekt, keine Stapel-Bewegung.
  blockedByPileLock: false,
  inherentAction: true,

  /** Spielbar, wenn es mindestens zwei kontrollierte lebende Helden gibt (Nutzer + Helfer). */
  spellPlayCondition(gs, pi, engine) {
    if (!engine) return (gs.players[pi]?.heroes || []).filter(h => h?.name && h.hp > 0).length >= 2;
    return engine.getControlledHeroTargets(pi).length >= 2;
  },

  /** CPU: nur mit einer Attack-Karte auf der Hand, die der Nutzer danach spielen kann, und einem Helfer mit ATK. */
  cpuShouldPlay(engine, pi) {
    const gs = engine.gs;
    const db = engine._getCardDB();
    const ps = gs.players[pi];
    const hatAttack = (ps?.hand || []).some(n => n !== CARD_NAME && db[n]?.cardType === 'Attack' && (db[n]?.subtype || '').toLowerCase() !== 'reaction');
    if (!hatAttack) return false;
    return engine.getControlledHeroTargets(pi).some(t => (gs.players[t.owner]?.heroes?.[t.heroIdx]?.baseAtk || 0) > 0);
  },

  /** CPU-Wahl des Helfers: der mit der höchsten gedruckten ATK. */
  cpuResponse(engine, kind, p) {
    if (kind !== 'effectTarget') return undefined;
    const gs = engine.gs;
    const sorted = [...(p?.validTargets || [])].sort((a, b) => (gs.players[b.owner]?.heroes?.[b.heroIdx]?.baseAtk || 0) - (gs.players[a.owner]?.heroes?.[a.heroIdx]?.baseAtk || 0));
    return sorted.length ? [sorted[0].id] : undefined;
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = ctx.gameState;
      const pi = ctx.cardOwner;
      const nutzerIdx = ctx.cardHeroIdx;
      const nutzerSeite = ctx.cardHeroOwner ?? pi;
      const nutzer = gs.players[nutzerSeite]?.heroes?.[nutzerIdx];
      if (!nutzer?.name || nutzer.hp <= 0) { gs._spellCancelled = true; return; }

      const ziele = helferZiele(engine, pi, nutzerSeite, nutzerIdx);
      if (ziele.length === 0) { gs._spellCancelled = true; return; }

      const picked = await engine.promptEffectTarget(pi, ziele, {
        maxTotal: 1,
        title: CARD_NAME,
        description: 'Choose another Hero you control. The user’s next Attack this turn gets that Hero’s base Attack stat as extra ATK.',
        confirmLabel: '🤝 Help!',
        confirmClass: 'btn-warning',
        cancellable: true,
        greenSelect: true,
        exclusiveTypes: true,
        maxPerType: { hero: 1 },
        source: CARD_NAME,
      });
      if (!picked || picked.length === 0) { gs._spellCancelled = true; return; }
      const helfer = ziele.find(t => t.id === picked[0]);
      const helferHeld = helfer ? gs.players[helfer.owner]?.heroes?.[helfer.heroIdx] : null;
      if (!helferHeld?.name) { gs._spellCancelled = true; return; }

      if (gs._pendingCardReveal) engine._firePendingCardReveal();
      const betrag = Math.max(0, helferHeld.baseAtk || 0);

      engine._broadcastEvent('play_zone_animation', {
        type: 'help_link', owner: nutzerSeite, heroIdx: nutzerIdx, zoneSlot: -1, duration: ANIM_MS,
        von: { owner: helfer.owner, heroIdx: helfer.heroIdx },
      });
      await engine._delay(EINSCHLAG_MS);

      // Nutzer/Helfer können in der Zwischenzeit gefallen sein: ohne lebenden Nutzer verpufft die Gabe.
      if (nutzer.hp > 0 && betrag > 0) {
        engine.grantTempHeroAtk(nutzerSeite, nutzerIdx, betrag, {
          expiresAtTurn: gs.turn + 1,
          expiresForPlayer: engine.opponentOf(pi),
          source: CARD_NAME,
          nurNaechsteAttack: true,
        });
      }
      engine.log('you_help', { player: gs.players[pi]?.username, user: nutzer.name, helper: helferHeld.name, amount: betrag });
      await engine._delay(ANIM_MS - EINSCHLAG_MS);
      engine.sync();
    },
  },
};
