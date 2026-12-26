// ═══════════════════════════════════════════
//  CARD EFFECT: "Biomancy"
//  Ability — Passive (afterPotionUsed hook)
//
//  When the controller uses a Potion from hand,
//  eligible Biomancy instances (highest level
//  first) prompt to convert the spent Potion
//  into a Biomancy Token creature placed in a
//  free Support Zone. Soft HOPT per hero.
//
//  Token stats by level:
//    Lv1: 40 HP, 40 damage
//    Lv2: 60 HP, 60 damage
//    Lv3: 80 HP, 80 damage
//
//  Animation: sickly jungle flowers overgrowing.
// ═══════════════════════════════════════════

const {
  tokenStatsForLevel, tokenZonePossible, placeBiomancyToken,
} = require('./_biomancy-shared');

module.exports = {
  activeIn: ['ability'],

  // CPU: Biomancy's afterPotionUsed trigger is a cancellable "you may" confirm.
  // The generic CPU resolver declines every cancellable confirm by default, so
  // without this the CPU would NEVER convert a spent Potion into a Token —
  // Biomancy would be dead for the CPU. Converting a spent Potion into a free
  // board Creature is always beneficial (eligibility already requires a free
  // Support Zone), so confirm. NOTE: the prompt's `title` MUST be the exact
  // card name 'Biomancy' for the brain's title→script cpuResponse lookup to
  // find this — the per-level label lives in the description instead.
  cpuResponse(engine, kind, promptData) {
    if (promptData?.type === 'confirm') return { confirmed: true };
    return undefined;
  },
  // Lizbeth/Smugbeth: auto-mirror disabled. The hook walks the
  // borrower's own heroes for free Support Zones + Biomancy level,
  // and Lizbeth without her own Biomancy slot resolves no eligible
  // host. Phase 3 punch list — bespoke handler should read level from
  // the SOURCE Biomancy and place the token on Lizbeth's side.
  disableLizbethMirror: true,

  hooks: {
    afterPotionUsed: async (ctx) => {
      // Already placed by another Biomancy instance — skip
      if (ctx.placed) return;

      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;

      // Die Potion hat sich selbst aufs Brett gelegt (Boulder in a Bottle) — dessen eigenes
      // `afterPotionUsed` setzt `placed` erst NACH uns; die Marke sagt es schon vorher.
      if (ctx.potionName === 'Boulder in a Bottle' && gs._boulderSelbstPlatziert != null
          && engine.cardInstances.some(c => c.id === gs._boulderSelbstPlatziert && c.zone === 'support')) return;

      // Only trigger for the potion owner's Biomancy
      if (ctx.potionOwner !== pi) return;

      // Prevent re-entry: only the first Biomancy instance handles all
      if (ctx._biomancyHandled) return;
      ctx.setFlag('_biomancyHandled', true);

      // Gather all eligible Biomancy heroes with their levels
      // Styx 28.9.: alle Helden, die ich KONTROLLIERE (auch geliehene);
      // Zonen und Held liegen auf ihrer Brettseite (`feld`).
      const eligible = [];
      for (const { physOwner: feld, heroIdx: hi, hero } of engine.heroesControlledBy(pi)) {
        if (!hero?.name || hero.hp <= 0) continue;
        if (engine._isHeroAbilityPassiveSilenced(feld, hi)) continue;   // Frost, Stun, Netz, harte Negierung — „that Hero's effect is negated" (Locke …) nicht

        // Must have a free support zone — W64a (Al, 23.10.2026): bei aktiver Alice-Teilung zaehlt auch die Zone eines Biomancy Tokens GLEICHEN Namens
        if (!tokenZonePossible(engine, pi, feld, hi, ctx.potionName)) continue;
        if (!engine.beschwoerpreisZahlbar(feld, hi)) continue;   // Santa Klaus ohne zwei Karten

        // Soft HOPT: check if this hero's Biomancy was already used this turn
        const hoptKey = `biomancy:${feld}:${hi}`;
        if (gs.hoptUsed?.[hoptKey] === gs.turn) continue;

        // Determine Biomancy level on this hero
        // 24.10.: echte Ability Zonen UND Support-Stapel (Xal).
        const level = Math.max(engine.countAbilitiesForSchool('Biomancy', engine.abilityStapelListe(feld, hi).map(e => e.namen)),
          engine.leihStufen(feld, hi, 'Biomancy').geliehen[0]?.stufe || 0);   // Lizbeth: die höchste Stufe zählt, egal woher
        if (level <= 0) continue;

        eligible.push({ heroIdx: hi, level, hero, feld });
      }

      if (eligible.length === 0) return;

      // Sort by level descending (highest first)
      eligible.sort((a, b) => b.level - a.level);   // stufe-ok: Biomancy-Ability-Stufe

      // Der Handflug der Potion (Hand → Gelöscht, 560 ms, `ctx.flugMs`) läuft gerade: die Rückfrage und der Biomancy-Reveal erscheinen erst NACH der Landung — sonst steht das Fenster über der
      // fliegenden Karte und der Reveal verdeckt den Gelöscht-Stapel, auf dem sie landet (Befund 14.11., Nutzer-Prüfung Biomancy). Bei frühem Flug (Life Serum, Acid Vial) ist `flugMs` 0.
      // ★ 14.11. (Nutzer: Gelöscht-Zone und Biomancy): die Potion liegt ab HIER sichtbar im Gelöscht-Stapel (Stapel +1, wie bei jeder gelöschten Karte) — auch wenn Biomancy abgelehnt wird; `doConfirmPotion`
      // bucht sie dann nicht noch einmal (`ctx.imStapel`). Bestätigt der Spieler, nimmt `placeBiomancyToken` (`vonStapel`) sie wieder vom Stapel und bewegt sie als Token in die Zone. Nur im Hand-Potion-Weg
      // (`ctx.pileOwner` kommt aus `doConfirmPotion`/`doUsePotion`); andere Aufrufer behalten den alten Kraftstrom-Weg.
      let imStapel = false;   // lokal gemerkt: der Hook-Kontext (`ctx`) liefert selbst gesetzte Felder nicht zurück — der Server liest sie über `setFlag`
      if (ctx.imStapel) imStapel = ctx.pileOwner != null;   // als Reaktion gespielt: sie liegt schon dort (`_rxPotionAbschluss`)
      else if (ctx.pileOwner != null && gs.players[ctx.pileOwner]) {
        engine.legeInStapel(ctx.pileOwner, 'deleted', ctx.potionName);
        ctx.setFlag('imStapel', true);
        imStapel = true;
        engine.sync();
      }
      if (ctx.flugMs > 0) await engine._delay(ctx.flugMs);

      // Prompt each in order until one is accepted or all declined
      for (const entry of eligible) {
        if (ctx.placed) break;

        const stats = tokenStatsForLevel(entry.level).hp;   // stufe-ok: Biomancy-Ability-Stufe

        const result = await engine.promptGeneric(pi, {
          // Title must stay the bare card name so the CPU brain's
          // title→script cpuResponse lookup resolves (see cpuResponse above);
          // the level is surfaced in the description instead.
          type: 'confirm',
          title: 'Biomancy',
          description: `Biomancy Lv${entry.level}: Convert the spent Potion into a Biomancy Token (${stats} HP, ${stats} damage) on ${entry.hero.name}?`,   // stufe-ok: Biomancy-Ability-Stufe
          confirmLabel: '🌿 Create Token!',
          confirmClass: 'btn-success',
          cancellable: true,
          // True "you may" effect — Biomancy asks per Hero whether to
          // convert the spent Potion. Gerrymander redirects this.
          gerrymanderEligible: true,
        });

        if (!result || result.cancelled) continue;

        // Show Biomancy card to both players
        engine._broadcastEvent('card_reveal', { cardName: 'Biomancy' });
        await engine._delay(300);

        // Mark HOPT
        if (!gs.hoptUsed) gs.hoptUsed = {};
        gs.hoptUsed[`biomancy:${entry.feld}:${entry.heroIdx}`] = gs.turn;

        // Platzierung, Override, Animation, Log und onCardEnterZone
        // liegen seit dem 16.8. in `_biomancy-shared.js` — dieselbe
        // Stelle, aus der auch Kyli ihre Tokens erzeugt. Verhalten
        // unveraendert, nur nicht mehr doppelt gepflegt.
        await engine.beschwoerpreisSofort(entry.feld, entry.heroIdx, ctx.potionName);   // Santa Klaus: seine Biomancy ist seine Beschwörung
        const placed = await placeBiomancyToken(
          engine, pi, entry.heroIdx, ctx.potionName, entry.level,   // stufe-ok: Biomancy-Ability-Stufe
          { sourceName: 'Biomancy', feld: entry.feld, ...(imStapel ? { vonStapel: ctx.pileOwner, onStapelGenommen: () => { imStapel = false; ctx.setFlag('imStapel', false); } } : null) },
        );
        if (!placed) continue;

        ctx.setFlag('placed', true);
        engine.sync();
        break;
      }
    },
  },
};
