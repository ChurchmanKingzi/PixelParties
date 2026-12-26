// ═══════════════════════════════════════════
//  CARD EFFECT: "You! Help!"
//  Attack (Normal, Lv 1, inherent additional Action) — Fighting
//
//  „Choose another Hero you control. The next time the user attacks this turn, its Attack stat is increased by the chosen Hero's base Attack stat. This counts as an additional Action."
//  Der Satz „A Hero can only be chosen by this effect once per turn" (Spielgestalter 6.12.2026): jeder Held kann pro Zug nur EINMAL als Helfer gewählt werden — egal von welchem
//  Nutzer und mit welcher Kopie; seine ATK fliesst also höchstens einmal je Zug ein. Vermerk: `gs.hoptUsed['you-help:<Seite>:<Slot>:<Name>'] = gs.turn` (gesetzt, sobald der Helfer
//  feststeht); bereits gewählte Helden fehlen in der Auswahl, ohne wählbaren Helfer ist die Karte nicht spielbar.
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
//
//  Der Helfer ist nicht getroffen, gilt aber als „affected" (Entscheidung 253, Spielgestalter 26.12.2026): Resistance, Golden Apple, Barrier of Faith … an ihm fangen die Wahl ab, der Nutzer
//  bekommt dann nichts.
// ═══════════════════════════════════════════

const CARD_NAME = 'You! Help!';
const ANIM_MS = 1300;
const EINSCHLAG_MS = 850;

/** Mögliche Helfer: andere lebende Helden unter der Kontrolle von `pi` (ausser dem Nutzer). */
function helferSchluessel(gs, t) {
  return `you-help:${t.owner}:${t.heroIdx}:${gs.players[t.owner]?.heroes?.[t.heroIdx]?.name || ''}`;
}
function schonGewaehlt(gs, t) {
  return gs.hoptUsed?.[helferSchluessel(gs, t)] === gs.turn;
}
function helferZiele(engine, pi, nutzerSeite, nutzerIdx) {
  return engine.getControlledHeroTargets(pi).filter(t => !(t.owner === nutzerSeite && t.heroIdx === nutzerIdx) && !schonGewaehlt(engine.gs, t));
}

module.exports = {
  androphobiaKandidat: false,   // „another Hero"
  // Hauptwirkung ist ein Stärkungs-Effekt, keine Stapel-Bewegung.
  blockedByPileLock: false,
  inherentAction: true,
  // Als Ruling (Al 28.10.): diese Attack richtet selbst keinen Schaden an — Schadens-Pfeile und Magic Topaz sind an ihr nicht ankettbar; die übrigen Pfeile kommen nach der Wahl.
  dealsNoAttackDamage: true,
  pfeileNachWahl: true,

  /** Spielbar, wenn es mindestens zwei kontrollierte lebende Helden gibt (Nutzer + Helfer) und ein Held darunter diesen Zug noch nicht als Helfer gewählt wurde. */
  spellPlayCondition(gs, pi, engine) {
    if (!engine) return (gs.players[pi]?.heroes || []).filter(h => h?.name && h.hp > 0).length >= 2;
    const ziele = engine.getControlledHeroTargets(pi);
    // Mindestens ein wählbarer Helfer, der nicht der (noch unbekannte) Nutzer sein muss: zwei Helden insgesamt und einer davon noch frei.
    return ziele.length >= 2 && ziele.filter(t => !schonGewaehlt(gs, t)).length >= 1;
  },

  /** „Choose ANOTHER Hero": dieser Nutzer braucht einen freien Helfer außer sich selbst. */
  canPlayWithHero(gs, pi, heroIdx, cardData, engine) {
    if (!engine) return true;
    return helferZiele(engine, pi, gs._wirkerSeite?.heroOwner ?? pi, heroIdx).length > 0;
  },

  /** CPU: nur mit einer Attack-Karte auf der Hand, die der Nutzer danach spielen kann, und einem Helfer mit ATK. */
  cpuShouldPlay(engine, pi) {
    const gs = engine.gs;
    const db = engine._getCardDB();
    const ps = gs.players[pi];
    const hatAttack = (ps?.hand || []).some(n => n !== CARD_NAME && db[n]?.cardType === 'Attack' && (db[n]?.subtype || '').toLowerCase() !== 'reaction');
    if (!hatAttack) return false;
    return engine.getControlledHeroTargets(pi).some(t => !schonGewaehlt(gs, t) && (gs.players[t.owner]?.heroes?.[t.heroIdx]?.baseAtk || 0) > 0);
  },

  /** CPU-Wahl des Helfers: der mit der höchsten gedruckten ATK. */
  cpuResponse(engine, kind, p) {
    if (kind !== 'effectTarget') return undefined;
    const gs = engine.gs;
    const ziele = p?.validTargets || [], frei = ziele.filter(t => !engine.heldWirkungWuerdeAbprallen(t.owner, t.heroIdx, { sourceOwner: p.playerIdx, source: CARD_NAME }));   // Resistance fängt die Wahl ab
    const sorted = [...(frei.length ? frei : ziele)].sort((a, b) => (gs.players[b.owner]?.heroes?.[b.heroIdx]?.baseAtk || 0) - (gs.players[a.owner]?.heroes?.[a.heroIdx]?.baseAtk || 0));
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

      // „A Hero can only be chosen by this effect once per turn": gestempelt mit der Wahl — auch wenn eine Reaktion darauf (Party Crasher) den Effekt negiert.
      let gewaehlt = null;
      const stempeln = (id) => {
        if (gewaehlt) return true;
        const h = ziele.find(t => t.id === id);
        if (!h || schonGewaehlt(gs, h)) return false;   // (Sicherheitsnetz, falls die Auswahl veraltet war)
        if (!gs.hoptUsed) gs.hoptUsed = {};
        gs.hoptUsed[helferSchluessel(gs, h)] = gs.turn;
        gewaehlt = h;
        return true;
      };
      const picked = await engine.promptEffectTarget(pi, ziele, {
        maxTotal: 1,
        title: CARD_NAME,
        description: 'Choose another Hero you control (each Hero can be chosen only once per turn). The user’s next Attack this turn gets that Hero’s base Attack stat as extra ATK.',
        confirmLabel: '🤝 Help!',
        confirmClass: 'btn-warning',
        cancellable: true,
        greenSelect: true,
        exclusiveTypes: true,
        maxPerType: { hero: 1 },
        source: CARD_NAME,
        nachZielwahl: (ids) => stempeln(ids[0]),
      });
      if (!picked || picked.length === 0) { gs._spellCancelled = true; return; }
      const helfer = ziele.find(t => t.id === picked[0]);
      const helferHeld = helfer ? gs.players[helfer.owner]?.heroes?.[helfer.heroIdx] : null;
      if (!helferHeld?.name || !stempeln(picked[0])) { gs._spellCancelled = true; return; }

      if (gs._pendingCardReveal) engine._firePendingCardReveal();
      const betrag = Math.max(0, helferHeld.baseAtk || 0);
      const abgewehrt = await engine.heroNonDamageEffectBlocked(helfer.owner, helfer.heroIdx, 'chosen', { sourceOwner: pi, source: ctx.card });

      engine._broadcastEvent('play_zone_animation', {
        type: 'help_link', owner: nutzerSeite, heroIdx: nutzerIdx, zoneSlot: -1, duration: ANIM_MS,
        von: { owner: helfer.owner, heroIdx: helfer.heroIdx },
      });
      await engine._delay(EINSCHLAG_MS);

      // Nutzer/Helfer können in der Zwischenzeit gefallen sein: ohne lebenden Nutzer verpufft die Gabe.
      if (nutzer.hp > 0 && betrag > 0 && !abgewehrt) {
        engine.grantTempHeroAtk(nutzerSeite, nutzerIdx, betrag, {
          expiresAtTurn: gs.turn + 1,
          expiresForPlayer: engine.opponentOf(gs.activePlayer),
          source: CARD_NAME,
          nurNaechsteAttack: true,
        });
      }
      engine.log('you_help', { player: gs.players[pi]?.username, user: nutzer.name, helper: helferHeld.name, amount: abgewehrt ? 0 : betrag });
      await engine._delay(ANIM_MS - EINSCHLAG_MS);
      engine.sync();
    },
  },
};
