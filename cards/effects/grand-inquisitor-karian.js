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
//  Die Welle-7/8-Ruhe-Regeln gelten fuer sie damit nicht.
//  24.12.2026: Webbed ist weder Stunned noch Frozen → „any other negative status effect", also immun (`web_immune`), keine Bonus-Aktion.
//  Sie IST trotz Stash Frozen/Stunned: Karten, die danach fragen (Frost Breaker, Ice Sculpture Garden, Cure …), und die Anzeige lesen `_hooks.getrageneStatus`.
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
 * Freeze/Stun/Negation hindern sie nie (`bypassStatusFilter`) — aber ein Mummy Token ERSETZT ihren Effekt, und unter „Piggyfied Hero" ist er negiert, ohne dass das ein Status ist.
 * Dann ruht alles: der Haken bekommt `null`, die eigenen Stempel sind weg; `abgleichen` holt sie danach zurück.
 */
function _wirktGerade(ctx) {
  const e = ctx._engine, seite = ctx.cardOriginalOwner, hi = ctx.cardHeroIdx;
  return !e._isHeroMummified(seite, hi) && !e._isHeroPiggyfied(seite, hi);
}
const _aktiveKarian = (ctx) => (_wirktGerade(ctx) ? _karianHero(ctx) : null);

function _stempelAblegen(hero) {
  _restoreParalysis(hero);
  for (const name of getNegativeStatuses()) {
    const key = STATUS_EFFECTS[name]?.immuneKey;
    if (key && hero.statuses?.[key] === 1) delete hero.statuses[key];   // engine-direkt-ok: Gestalt verloren bzw. Effekt ersetzt, eigene Stempel fallen
  }
  delete hero._karianRuht;
}

function abgleichen(ctx) {
  const hero = _karianHero(ctx);
  if (!hero?.name) return;
  if (!_wirktGerade(ctx)) { if (!hero._karianRuht) { _stempelAblegen(hero); hero._karianRuht = true; } return; }
  if (!hero._karianRuht) return;
  delete hero._karianRuht;
  _applyImmunities(hero);
  _suspendParalysis(hero, true);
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
    if (IMMER_AUSGESETZT.has(name)) continue;     // Bucket 2 — should still apply (Webbed nicht: weder Stunned noch Frozen).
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
  // `zweiteAktion`: Spielgestalter 14.12.2026 („second Action") — nur nutzbar, solange die zweite Aktion der Action Phase offen ist
  // (`engine.bonusAktionFuer` → `zweiteAktionOffen`: bisher genau die bezahlte Hauptaktion).
  ps.bonusActions = { heroIdx, heroOwner, remaining: 1, zweiteAktion: true };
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
    onGameStart: (ctx) => _applyImmunities(_aktiveKarian(ctx)),
    onPlay:      (ctx) => _applyImmunities(_aktiveKarian(ctx)),
    onTurnStart: (ctx) => { abgleichen(ctx); _applyImmunities(_aktiveKarian(ctx)); },
    onCardEnterZone: (ctx) => abgleichen(ctx),
    onCardLeaveZone: (ctx) => {
      const geht = ctx.leavingCard || ctx.card;
      if (_karianHero(ctx)?._karianRuht && geht?.zone === 'support') ctx._engine.nachAbgangEinmal(geht, `karian:${ctx.card.id}`, () => abgleichen(ctx));
    },
    onHeroRevive: (ctx) => {
      // Revival clears hero.statuses (engine.js:4346) — re-stamp every
      // immune key the moment Karian wakes up. Filter to Karian's own
      // slot since this hook fires for every revive on the board.
      if (ctx.playerIdx !== ctx.cardOriginalOwner) return;
      if (ctx.heroIdx !== ctx.cardHeroIdx) return;
      _applyImmunities(_aktiveKarian(ctx));
    },

    // Geliehen (??? the Shapeshifter): die Immunitaeten (Bucket 3) und ein
    // gerade ausgesetzter Frozen/Stunned-Vorrat gehen mit der Gestalt
    // (H01-heroes-14). Nur die von uns gestempelten Marken (Wert 1).
    onIdentityLost: (ctx) => {
      const hero = _karianHero(ctx);
      if (hero) _stempelAblegen(hero);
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
      abgleichen(ctx);
      const hero = _aktiveKarian(ctx);
      if (!hero?.name || hero.hp <= 0) return;
      // ★ W12 (Al, Q114): Frost/Betaeubung liegen DAUERND still (jede Phase, auch im Gegnerzug) — hier das Netz fuer Status, die ohne
      // `onStatusApplied` auf den Helden kamen. AUSNAHME: Beginn der END-Phase IHRER Seite — dort zaehlt `processStatusExpiry('END')` die
      // Dauer herunter, der Status muss dafuer sichtbar sein (Wiederaufnahme in `onPhaseEnd`).
      if (ctx.phaseIndex === PHASES.END && engine.gs.activePlayer === (hero.permaControlBy ?? ctx.cardOriginalOwner)) {
        _restoreParalysis(hero);
        return;
      }
      const dauerhaft = _suspendParalysis(hero, true);
      if (dauerhaft) engine.sync();
      if (!HANDLUNGSPHASEN.has(ctx.phaseIndex)) return;
      // Nur der aktive Spieler — der Held handelt im Zug seines
      // KONTROLLEURS („your Action Phase", Styx 28.9.).
      if (engine.gs.activePlayer !== ctx.cardController) return;
      if (!dauerhaft && !_hatImmerStash(hero)) return;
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

    // Keep the Action Phase open while Karian's second Action is still
    // reachable. The auto-advance gate does not look at hero-bound
    // `ps.bonusActions`, so we stamp `gs._preventPhaseAdvance` (one-shot,
    // re-stamped after every action while the bonus is pending).
    //
    // ★ Spielgestalter 14.12.2026 („second Action"): gezählt wird die
    // Aktionsfolge der Action Phase. Nach genau der bezahlten Hauptaktion
    // (egal welcher Held) ist Karians zweite Aktion offen → halten. Sonst ist
    // der Platz weg — benutzt (der Server zieht `remaining` beim Verbrauch
    // ab) oder verschwendet (die erste oder zweite Aktion war frei/anders
    // bezahlt, z. B. Coffee): `remaining` auf 0. Früher blieb der Bonus nach
    // einer Coffee-Aktion für eine dritte Aktion stehen.
    // `onAnyActionResolved` statt `onActionUsed`: feuert für JEDE Aktion und
    // erst nach dem Eintrag in die Aktionsfolge.
    onAnyActionResolved: (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      if (gs.currentPhase !== PHASES.ACTION) return;
      // „you" = Kontrolleur (Styx 28.9.).
      if (ctx.playerIdx !== ctx.cardController) return;
      const ps = gs.players[ctx.cardController];
      if (!ps?.bonusActions) return;
      if (ps.bonusActions.heroIdx !== ctx.cardHeroIdx
          || (ps.bonusActions.heroOwner ?? ctx.cardController) !== (ctx.cardHeroOwner ?? ctx.cardController)) return;
      if (!(ps.bonusActions.remaining > 0)) return;
      if (engine.zweiteAktionOffen(ctx.cardController)) {
        gs._preventPhaseAdvance = true;
        return;
      }
      const weg = gs.skillTest ? (ps._actionsPlayedThisPhase || 0) > 1   // Skill Test: alte Zählung (keine Aktionsfolge)
        : engine.aktionsfolge(ctx.cardController).length > 0;
      if (weg) ps.bonusActions.remaining = 0;
    },

    // Late-applied paralysis (e.g. a Snow Cannon Surprise reacting to her first action, or a Fireball-Frost in the OPPONENT's turn).
    // ★ W12 (Al, Q114): Frost/Betaeubung werden SOFORT stillgelegt, in jeder Phase und jedem Zug - sie hindern Karian nie. Die Bonus-Aktion
    // ("while ... Stunned or Frozen ... during your Action Phase") wird weiterhin nur in der Action Phase ihres Kontrolleurs gewaehrt;
    onStatusApplied: async (ctx) => {
      if (!IMMER_AUSGESETZT.has(ctx.statusName)) return;
      const engine = ctx._engine;
      const hero = _aktiveKarian(ctx);
      if (!hero || hero !== ctx.target) return;
      const eigeneActionPhase = engine.gs.currentPhase === PHASES.ACTION && engine.gs.activePlayer === ctx.cardController;
      const touched = _suspendParalysis(hero, true);
      if (!touched) return;
      if (eigeneActionPhase) {
        _grantBonusAction(engine, ctx.cardController, ctx.cardHeroIdx, ctx.cardHeroOwner ?? ctx.cardController);
      }
      engine.log('karian_shake_off', { hero: hero.name, from: ctx.statusName });
      engine.sync();
    },

    // ─── Bucket 1 — redirect status-tick damage to healing ──────
    beforeDamage: async (ctx) => {
      const hero = _aktiveKarian(ctx);
      if (!hero || ctx.target !== hero) return;
      const sourceName = ctx.source?.name;
      if (!sourceName) return;
      const damageSourceNames = new Set(getStatusDamageSourceNames());
      if (!damageSourceNames.has(sourceName)) return;
      if (hero.hp <= 0) { ctx.cancel(); return; }
      ctx.setFlag('_statusHealsInstead', ctx.card);   // die Engine heilt nach allen Hooks den ENDBETRAG (Goff, Bloom, Paraseed, Bulwark Snake), wie bei Continent Corruptor
    },
  },
};
