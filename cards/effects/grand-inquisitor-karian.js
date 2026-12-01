// ═══════════════════════════════════════════
//  CARD EFFECT: "Grand Inquisitor Karian"
//  Hero (500 HP, 60 ATK — Support Magic + Toughness)
//
//  Three-part passive that splits negative statuses
//  into three buckets via STATUS_EFFECTS metadata
//  (`paralysisLike` / `dealsTickDamage`):
//
//  ┌── BUCKET 1 — damaging negatives (burned,
//  │   poisoned, future). The status sticks (icon
//  │   + tick continue) but every damage tick is
//  │   redirected to healing for the same amount.
//  │   Detected by engine source-name match against
//  │   `getStatusDamageSourceNames()`.
//  │
//  ├── BUCKET 2 — paralysisLike negatives (frozen,
//  │   stunned, future). Status sticks (icon shows,
//  │   duration ticks normally), BUT during Karian's
//  │   own Action Phase she is briefly de-statused
//  │   so the engine's incapacitation gates pass.
//  │   The statuses are restored at phase end so the
//  │   END-phase tick decrements them on schedule.
//  │   While afflicted she also gets one bonus
//  │   Action via the canonical `ps.bonusActions`
//  │   channel (Ghuanjun's combo / Shamanic Curse
//  │   refund use the same field; engine.js:7606).
//  │
//  └── BUCKET 3 — every other negative status
//      (negated, nulled, bound, future). Blocked at
//      apply time by stamping each status's own
//      `immuneKey` (e.g. `hero.statuses.negate_immune
//      = 1`) — engine.js:16102 reads this and short-
//      circuits addHeroStatus.
//
//  Forward-compat: a new negative status auto-
//  integrates by setting `paralysisLike` /
//  `dealsTickDamage`+`damageSourceName` on its
//  STATUS_EFFECTS entry. No edits to this file
//  required — both helpers are queried at runtime.
//
//  ★ W12 (Al, Q114/H02-heroes-11): „Karian wird NIEMALS durch Freeze/Stun/Negation daran gehindert, irgendetwas zu tun." Frost und
//  Betaeubung liegen bei ihr nicht mehr nur in den eigenen Handlungsphasen still, sondern DAUERND (Stash): sobald der Status angelegt wird
//  (`onStatusApplied`, jede Phase, jeder Zug) und an jedem Phasenbeginn als Netz. Sichtbar ist er nur im Zeitfenster des Statusablaufs
//  (Beginn der END-Phase ihrer Seite bis nach der Zugende-Zaehlung), damit die Dauer wie gehabt herunterzaehlt. So sehen ALLE Pruefer
//  (Reaktionen im Gegnerzug, Start-/Resource-/End-Phase, Fähigkeiten, Aktionen, Client) eine handlungsfaehige Karian. NEGIERUNG wird an den
//  Direkt-Schreibern (Anhaengsel, Weakening Crystal) gar nicht erst angelegt (`engine.heroIgnoresHaltStatuses`, Marke `ignoresHaltStatuses`).
//  Die Welle-7/8-Ruhe-Regeln gelten fuer sie damit nicht. Webbed (auch `paralysisLike`) bleibt bei der alten Phasen-Aussetzung.
//
//  Hooks fire while Karian is paralysed thanks to
//  `bypassStatusFilter: true` (Beato's pattern,
//  engine.js:1764). Without it her own onPhaseStart
//  would be silenced by the very status it's trying
//  to suspend.
// ═══════════════════════════════════════════

const {
  STATUS_EFFECTS, PHASES,
  getStatusDamageSourceNames, getParalysisStatuses, getNegativeStatuses,
} = require('./_hooks');

const CARD_NAME = 'Grand Inquisitor Karian';
const SUSPENDED_KEY = '_karianSuspendedParalysis';

/** W12 (Q114): die zwei im Text genannten Zustaende, die Karian DAUERND nicht am Handeln hindern („Stunned or Frozen"). */
const IMMER_AUSGESETZT = new Set(['frozen', 'stunned']);

/**
 * Phasen, in denen der Spieler mit dem Helden handelt: beide MAIN-Phasen
 * (Abilities, Helden-Effekte, Karten spielen) und die ACTION-Phase
 * (Angriffe). START, RESOURCE und END bleiben aussen vor — dort gibt es
 * nichts zu tun, und END muss die Status-Dauer herunterzaehlen.
 */
const HANDLUNGSPHASEN = new Set([PHASES.MAIN1, PHASES.ACTION, PHASES.MAIN2]);

/**
 * Resolve Karian's hero object from a hook ctx. Uses
 * `cardOriginalOwner` (immune to charm-redirected ctx fields) and the
 * card-instance's `heroIdx`. Returns null if Karian's slot is empty.
 */
function _karianHero(ctx) {
  const engine = ctx._engine;
  const ps = engine.gs.players[ctx.cardOriginalOwner];
  return ps?.heroes?.[ctx.cardHeroIdx] || null;
}

/**
 * Stamp Bucket-3 immunities (every negative status that's neither
 * paralysisLike nor dealsTickDamage) onto Karian's `hero.statuses`
 * via each status's `immuneKey`. Idempotent — re-applied on
 * onGameStart / onPlay / onTurnStart / onHeroRevive so revives
 * (which clear `hero.statuses`, engine.js:4346) and any future
 * status-clear paths never silently turn the immunity off.
 *
 * Generic over STATUS_EFFECTS — adding a new "other" negative
 * status auto-grants Karian immunity once it's listed in _hooks.js.
 */
function _applyImmunities(hero) {
  if (!hero?.name || hero.hp <= 0) return;
  if (!hero.statuses) hero.statuses = {};
  for (const name of getNegativeStatuses()) {
    const def = STATUS_EFFECTS[name];
    if (!def?.immuneKey) continue;
    if (def.paralysisLike) continue;     // Bucket 2 — should still apply.
    if (def.dealsTickDamage) continue;   // Bucket 1 — should still apply (heal-redirect).
    hero.statuses[def.immuneKey] = 1;   // engine-direkt-ok: eigener Heldeneffekt (Immunitäts-Stempel, Quelle = der Held selbst)
  }
}

/**
 * Move every paralysisLike status off `hero.statuses` into a stash
 * so the engine's frozen/stunned gates (engine.js:7574, :7891, etc.)
 * see her as un-paralysed. Returns true iff anything was suspended.
 *
 * Stash format mirrors the original `hero.statuses[name]` value verbatim
 * so duration / appliedBy / icon-render data round-trips on restore.
 */
function _suspendParalysis(hero, nurImmer = false) {
  if (!hero?.statuses) return false;
  const stash = hero[SUSPENDED_KEY] || {};
  let touched = false;
  for (const name of getParalysisStatuses()) {
    if (nurImmer && !IMMER_AUSGESETZT.has(name)) continue;
    const cur = hero.statuses[name];
    if (cur == null) continue;
    stash[name] = cur;
    delete hero.statuses[name];   // engine-direkt-ok: eigener Heldeneffekt — Status wird stillgelegt (Stash), nicht entfernt
    touched = true;
  }
  if (touched) hero[SUSPENDED_KEY] = stash;
  return touched;
}

/**
 * Restore stashed paralysisLike statuses back onto `hero.statuses`.
 * Skips any name that has been re-applied during the suspension window
 * (a late freeze landing while Karian is acting): the live entry wins
 * over the stale stash, so the new duration is what ticks at END.
 */
function _restoreParalysis(hero, nurVorlaeufige = false) {
  const stash = hero?.[SUSPENDED_KEY];
  if (!stash) return;
  if (!hero.statuses) hero.statuses = {};
  for (const [name, val] of Object.entries(stash)) {
    // W12 (Q114): Frost/Betaeubung bleiben ueber das Phasenende hinaus still — sie kommen nur im Ablauf-Fenster (END ihrer Seite) zurueck.
    if (nurVorlaeufige && IMMER_AUSGESETZT.has(name)) continue;
    if (hero.statuses[name] == null) hero.statuses[name] = val;   // engine-direkt-ok: stillgelegter Status kehrt zurück (kein neuer Effekt)
    delete stash[name];
  }
  if (Object.keys(stash).length === 0) delete hero[SUSPENDED_KEY];
}

/** Liegt Frost/Betaeubung im Stash (= Karian ist „afflicted", Anspruch auf die Bonus-Aktion)? */
function _hatImmerStash(hero) {
  const stash = hero?.[SUSPENDED_KEY];
  return !!stash && Object.keys(stash).some(n => IMMER_AUSGESETZT.has(n));
}

/**
 * Grant Karian one bonus Action via the engine's canonical
 * `ps.bonusActions = { heroIdx, remaining }` channel — the same slot
 * Ghuanjun's combo / Shamanic Curse refund / engine.js:7606 hand-card
 * gating already read. Idempotent: a second call while a Karian-
 * scoped grant is still live just refreshes `remaining` to 1, never
 * stacks (the rule says "a second Action", singular).
 */
function _grantBonusAction(engine, pi, heroIdx, heroOwner = pi) {
  const ps = engine.gs.players[pi];
  if (!ps) return;
  const cur = ps.bonusActions;
  // Don't override another card's grant. Styx 28.9.: Seite des Helden mit.
  if (cur && (cur.heroIdx !== heroIdx || (cur.heroOwner ?? pi) !== heroOwner)) return;
  ps.bonusActions = { heroIdx, heroOwner, remaining: 1 };
}

module.exports = {
  activeIn: ['hero'],
  // W12 (Al, Q114): Frost/Betaeubung/Negation hindern Karian nie am Handeln — Marke fuer `engine.heroIgnoresHaltStatuses` (Direkt-Schreiber der Negation).
  ignoresHaltStatuses: true,
  // Beato pattern — let Karian's own hooks fire while she's frozen /
  // stunned / negated, otherwise the very phase hook that's supposed
  // to lift her paralysis would itself be silenced.
  bypassStatusFilter: true,

  hooks: {
    // ─── Bucket 3 — block "other" negatives ─────────────────────
    onGameStart: (ctx) => _applyImmunities(_karianHero(ctx)),
    onPlay:      (ctx) => _applyImmunities(_karianHero(ctx)),
    onTurnStart: (ctx) => _applyImmunities(_karianHero(ctx)),
    onHeroRevive: (ctx) => {
      // Revival clears hero.statuses (engine.js:4346) — re-stamp every
      // immune key the moment Karian wakes up. Filter to Karian's own
      // slot since this hook fires for every revive on the board.
      if (ctx.playerIdx !== ctx.cardOriginalOwner) return;
      if (ctx.heroIdx !== ctx.cardHeroIdx) return;
      _applyImmunities(_karianHero(ctx));
    },

    // Geliehen (??? the Shapeshifter): die Immunitaeten (Bucket 3) und ein
    // gerade ausgesetzter Frozen/Stunned-Vorrat gehen mit der Gestalt
    // (H01-heroes-14). Nur die von uns gestempelten Marken (Wert 1).
    onIdentityLost: (ctx) => {
      const hero = _karianHero(ctx);
      if (!hero) return;
      _restoreParalysis(hero);
      for (const name of getNegativeStatuses()) {
        const key = STATUS_EFFECTS[name]?.immuneKey;
        if (key && hero.statuses?.[key] === 1) delete hero.statuses[key];   // engine-direkt-ok: Aufräumen — Gestalt verloren, eigene Stempel fallen
      }
    },

    // ─── Bucket 2 — paralysisLike: act despite + bonus Action ───
    // v339 (Als Befund): die Aussetzung lief NUR in der Action Phase —
    // Abilities und Helden-Effekte aktiviert man aber in den MAIN-Phasen.
    // Dort sah Karian eingefroren aus UND war es auch: der Server sperrt
    // in `doActivateFreeAbility` / `doActivateHeroEffect` auf
    // `statuses.frozen/stunned/webbed`, der Client graut nach denselben
    // Feldern aus. Das war also kein Anzeigefehler.
    //
    // Der Kartentext trennt zwei Dinge: die zweite Aktion gilt
    // ausdruecklich „during your Action Phase", das „otherwise not
    // affected by those effects" dagegen ALLGEMEIN. Deshalb wird jetzt
    // in JEDER Handlungsphase ausgesetzt, der Bonus aber weiterhin nur
    // in der Action Phase gewaehrt.
    //
    // Bewusst je Phase aussetzen UND am Phasenende wieder einsetzen,
    // statt ueber den ganzen Zug: `processStatusExpiry('END')` laeuft am
    // Anfang der END-Phase und muss die Dauer noch herunterzaehlen
    // koennen. Waeren die Status dann weggeraeumt, liefe das Einfrieren
    // nie ab.
    onPhaseStart: async (ctx) => {
      const engine = ctx._engine;
      const hero = _karianHero(ctx);
      if (!hero?.name || hero.hp <= 0) return;
      // ★ W12 (Al, Q114): Frost/Betaeubung liegen DAUERND still (jede Phase, auch im Gegnerzug) — hier das Netz fuer Status, die ohne
      // `onStatusApplied` auf den Helden kamen. AUSNAHME: Beginn der END-Phase IHRER Seite — dort zaehlt `processStatusExpiry('END')` die
      // Dauer herunter, der Status muss dafuer sichtbar sein (Wiederaufnahme in `onPhaseEnd`).
      if (ctx.phaseIndex === PHASES.END && engine.gs.activePlayer === ctx.cardOriginalOwner) {
        _restoreParalysis(hero);
        return;
      }
      const dauerhaft = _suspendParalysis(hero, true);
      if (dauerhaft) engine.sync();
      if (!HANDLUNGSPHASEN.has(ctx.phaseIndex)) return;
      // Nur der aktive Spieler — der Held handelt im Zug seines
      // KONTROLLEURS („your Action Phase", Styx 28.9.).
      if (engine.gs.activePlayer !== ctx.cardController) return;
      const wasAfflicted = _suspendParalysis(hero) || dauerhaft || _hatImmerStash(hero);
      if (!wasAfflicted) return;
      // Die zweite Aktion bleibt der Action Phase vorbehalten.
      if (ctx.phaseIndex === PHASES.ACTION) {
        _grantBonusAction(engine, ctx.cardController, ctx.cardHeroIdx, ctx.cardHeroOwner ?? ctx.cardController);
      }
      engine.log('karian_shake_off', { hero: hero.name, phase: ctx.phaseIndex });
      engine.sync();
    },

    onPhaseEnd: async (ctx) => {
      const engine = ctx._engine;
      const hero = _karianHero(ctx);
      if (!hero) return;
      // ★ W12 (Q114): Ende der END-Phase ihrer Seite — die Zugende-Zaehlung ist durch, uebrig gebliebener Frost/Betaeubung wieder stilllegen.
      if (ctx.phaseIndex === PHASES.END) {
        if (hero.name && hero.hp > 0 && _suspendParalysis(hero, true)) engine.sync();
        return;
      }
      if (!HANDLUNGSPHASEN.has(ctx.phaseIndex)) return;
      // Styx 28.9.: auch einsetzen, wenn der Kontrolleur mitten in der Phase
      // wechselte (Uebernahme endet) — ein liegengebliebener Vorrat liefe
      // sonst nie ab. Ohne Vorrat ist `_restoreParalysis` wirkungslos.
      if (engine.gs.activePlayer !== ctx.cardController && !hero[SUSPENDED_KEY]) return;
      // W12 (Q114): nur die vorlaeufig ausgesetzten (Webbed …); Frost/Betaeubung kommen erst im Ablauf-Fenster zurueck.
      _restoreParalysis(hero, true);
      engine.sync();
    },

    // Defensive restore: if Karian dies during the Action Phase the
    // onPhaseEnd hook is filtered out by the dead-hero gate
    // (engine.js:1761), leaving the suspended stash dangling. Wipe it
    // so a later revive doesn't re-apply a stale freeze.
    onHeroKO: (ctx) => {
      if (!ctx.hero || ctx.hero !== _karianHero(ctx)) return;
      delete ctx.hero[SUSPENDED_KEY];
    },

    // Keep the Action Phase open while the Karian-locked bonus is
    // still unspent. The engine's auto-advance gate
    // (advanceToPhase, engine.js:8981-8999) only honours
    // `_bonusMainActions` and `isSecondActionGrant`-tagged provider
    // instances — hero-locked `ps.bonusActions.remaining` is NOT in
    // that list. Ghuanjun's combo (ghuanjun-the-undead-martial-
    // artist.js:107-109) papers over the same gap by stamping
    // `gs._preventPhaseAdvance = true` from `onActionUsed`; we mirror
    // that pattern. The flag is one-shot — server.js:3554 deletes it
    // after the auto-advance check — so we re-stamp on every action
    // while the bonus is still pending.
    //
    // Bonus consumption rule: drop `bonusActions.remaining` to 0 only
    // when KARIAN herself is the actor AND it isn't her first action
    // of the phase. That keeps the bonus available across:
    //   • Action 1 by Karian → bonus pending for Action 2.
    //   • Action 1 by another hero → bonus pending for Karian.
    //   • Action 1 by Karian + Action 2 via Coffee/Friendship/etc. on
    //     another hero → bonus still pending for Karian's 3rd Action,
    //     since her bonus is independent of generic additional-Action
    //     providers.
    onActionUsed: (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      if (gs.currentPhase !== PHASES.ACTION) return;
      // „you" = Kontrolleur (Styx 28.9.); Karians eigene Aktion = gleiche
      // Brettseite (`heroOwner`, sonst `playerIdx`) + gleicher Index.
      if (ctx.playerIdx !== ctx.cardController) return;
      const ps = gs.players[ctx.cardController];
      if (!ps?.bonusActions) return;
      if (ps.bonusActions.heroIdx !== ctx.cardHeroIdx
          || (ps.bonusActions.heroOwner ?? ctx.cardController) !== (ctx.cardHeroOwner ?? ctx.cardController)) return;
      if (!(ps.bonusActions.remaining > 0)) return;

      const wasKarianAction = ctx.heroIdx === ctx.cardHeroIdx
        && (ctx.heroOwner ?? ctx.playerIdx) === (ctx.cardHeroOwner ?? ctx.cardOriginalOwner);
      const actionsPlayed = ps._actionsPlayedThisPhase || 0;
      if (wasKarianAction && actionsPlayed > 1) {
        ps.bonusActions.remaining = 0;
      }
      if (ps.bonusActions.remaining > 0) {
        gs._preventPhaseAdvance = true;
      }
    },

    // Late-applied paralysis (e.g. a Snow Cannon Surprise reacting to her first action, or a Fireball-Frost in the OPPONENT's turn).
    // ★ W12 (Al, Q114): Frost/Betaeubung werden SOFORT stillgelegt, in jeder Phase und jedem Zug - sie hindern Karian nie. Die Bonus-Aktion
    // ("while ... Stunned or Frozen ... during your Action Phase") wird weiterhin nur in der Action Phase ihres Kontrolleurs gewaehrt;
    // Webbed (kein Text-Zustand) bleibt bei der alten Aussetzung nur in dieser Phase.
    onStatusApplied: async (ctx) => {
      const def = STATUS_EFFECTS[ctx.statusName];
      if (!def?.paralysisLike) return;
      const engine = ctx._engine;
      const hero = _karianHero(ctx);
      if (!hero || hero !== ctx.target) return;
      const eigeneActionPhase = engine.gs.currentPhase === PHASES.ACTION && engine.gs.activePlayer === ctx.cardController;
      if (!IMMER_AUSGESETZT.has(ctx.statusName) && !eigeneActionPhase) return;
      const touched = _suspendParalysis(hero, !eigeneActionPhase);
      if (!touched) return;
      if (eigeneActionPhase) {
        _grantBonusAction(engine, ctx.cardController, ctx.cardHeroIdx, ctx.cardHeroOwner ?? ctx.cardController);
      }
      engine.log('karian_shake_off', { hero: hero.name, from: ctx.statusName });
      engine.sync();
    },

    // ─── Bucket 1 — redirect status-tick damage to healing ──────
    beforeDamage: async (ctx) => {
      const hero = _karianHero(ctx);
      if (!hero || ctx.target !== hero) return;
      const sourceName = ctx.source?.name;
      if (!sourceName) return;
      const damageSourceNames = new Set(getStatusDamageSourceNames());
      if (!damageSourceNames.has(sourceName)) return;
      const amount = ctx.amount || 0;
      ctx.cancel();
      if (amount <= 0 || hero.hp <= 0) return;
      await ctx.healHero(hero, amount);
      ctx._engine.log('karian_status_heal', {
        hero: hero.name, source: sourceName, amount,
      });
    },
  },
};
