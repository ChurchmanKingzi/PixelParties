// ═══════════════════════════════════════════
//  CARD EFFECT: "Berserk"
//  Spell (Decay Magic Lv2, Attachment)
//
//  Attach to ANY Hero (either side). While
//  attached, that Hero:
//    • Cannot cast Spells (engine `validateActionPlay`
//      gates the Spell branch on the `berserked`
//      status).
//    • Cannot summon Creatures (same gate, Creature
//      branch).
//    • Is granted a once-per-turn free additional
//      Attack — the engine's `getValidationContext`
//      sees the status and treats the bearer's
//      Attacks as inherent until the charge is
//      spent. Charge slot lives on
//      `hero._berserkChargeUsedTurn` (stamped to
//      `gs.turn` post-resolution, reset implicitly
//      by the per-turn flag wipe).
//    • Cannot perform more than 2 Attacks per turn
//      (hard cap on `hero._attacksThisTurn` in
//      validateActionPlay).
//
//  Status-Immunität (Spielgestalter-Entscheidung 17.11.2026, ATT-15): Ist der Wirt beim Anlegen gegen negative Status immun (Light Ball, Johanna,
//  `negative_status_immune` …), bleibt die Karte wirkungslos in der Support Zone liegen — ABER sobald die Immunität endet, greift Berserk;
//  kommt sie später dazu, ruht der Status wieder (Vertrag `statusFolgtImmunitaet`, `_attachment-shared.js`, Abgleich in `engine.sync`).
//
//  ── HEIL-LISTEN (Spielgestalter-Entscheidung 18.11.2026) ──────────
//  „Berserked" steht in den Heil-Listen (Cure, Beer, Juice, Tea, Coffee …), AUCH WENN die Karte gerade ruht: `countsAsNegativeStatus` führt sie dann als eigenen
//  `attach:<instId>`-Eintrag („Berserked (Berserk)"), wie Stowaway und Decisive Defeat. Wählt man ihn, geht genau diese Karte in die Ablage ihres ursprünglichen Besitzers;
//  Cure zählt ihn als einen entfernten Effekt (+100 HP). Aktiv steht nur der Status `berserked` in der Liste (kein Doppeleintrag; der `attach:`-Eintrag entfällt,
//  solange der Wirt `berserked` trägt).
//
//  Boolean status — multiple Berserk Attachments
//  on the same Hero all bind the same single
//  `berserked` status (no extra charge from a
//  second copy). The card itself still attaches
//  to a Support slot per the Attachment rules.
//
//  Cleansable. When `berserked` is removed via
//  Juice / Beer / Cure (anything with the
//  `_viaCleanse` flag), every Berserk Attachment
//  on the Hero is destroyed and routed to its
//  ORIGINAL owner's discard pile (the player who
//  cast it, not the host) — `inst.originalOwner`
//  is overridden to the caster at attach time so
//  `actionDestroyCard` → `_addCardToState` routes
//  to the right pile automatically.
//
//  Animation: per-card attach glow + the
//  persistent "berserked" hero overlay (dark
//  magic + red smoke) lives in app-board.jsx,
//  keyed off `hero.statuses.berserked`.
// ═══════════════════════════════════════════

const CARD_NAME = 'Berserk';
const STATUS_NAME = 'berserked';

/** Count live Berserk Attachments on a (owner, heroIdx) slot. */
function _countBerserksOnHero(engine, ownerIdx, heroIdx, excludeInstId = null) {
  let n = 0;
  for (const inst of engine.cardInstances) {
    if (inst.zone !== 'support') continue;
    if (inst.name !== CARD_NAME) continue;
    if (inst.owner !== ownerIdx) continue;
    if (inst.heroIdx !== heroIdx) continue;
    if (excludeInstId != null && inst.id === excludeInstId) continue;
    n++;
  }
  return n;
}

const { candidateHosts, attachToHero, anhaengselUmgelenkt, statusErgebnisBuchen } = require('./_attachment-shared');
const { opponentOfGs } = require('./_opp');

/** Berserk am Wirt anlegen — fuer das Spielen der Karte UND das Umhaengen (Inheritance Ceremony, 12.10.). */
async function berserkAnlegen(engine, appliedBy, owner, heroIdx) {
  const hero = engine.gs.players[owner]?.heroes?.[heroIdx];
  if (!hero?.name || hero.hp <= 0 || hero.statuses?.berserked) return false;
  await engine.addHeroStatus(owner, heroIdx, STATUS_NAME, {
    appliedBy,
    source: CARD_NAME,
    animationType: 'dark_swarm',
    festesZiel: true,   // „the Hero this Spell is attached to": der Wirt wurde schon gewaehlt (Als Ruling 9.10.)
  });
  // Marke „dieser Status gehoert dieser Karte" (wie Polymorph/Shrink): ohne sie findet `engine.anhaengselFuerStatus` die Karte nicht, und Tea
  // (Status uebertragen) liesse sie in die Ablage fallen, waehrend der Status als Geister-Flag am zweiten Helden haengt.
  const st = hero.statuses?.[STATUS_NAME];
  if (st && !st._fromAttachment) st._fromAttachment = CARD_NAME;
  return true;
}

module.exports = {
  /** Umhaengen (Inheritance Ceremony): den Status am neuen Wirt wieder anlegen (am alten hat ihn `onCardLeaveZone` genommen). */
  async attachmentMovedToHost(engine, inst, { toOwner, toHeroIdx }) {
    await berserkAnlegen(engine, inst.originalOwner ?? toOwner, toOwner, toHeroIdx);
    statusErgebnisBuchen(engine, inst, !!engine.gs.players[toOwner]?.heroes?.[toHeroIdx]?.statuses?.berserked, toOwner, toHeroIdx, STATUS_NAME);   // 17.11.2026: Status-Immunität des neuen Wirts → Karte ruht
    engine.sync();
  },

  // Spielgestalter-Entscheidung 17.11.2026 (ATT-15): der Status folgt der Status-Immunität des Wirts.
  statusFolgtImmunitaet: { status: STATUS_NAME },

  // ★★ v1181 — ENTKOPPELTE ZAUBERBILDER (Al 17.9.): Wird der Zauber
  // NEGIERT, laeuft sein Effekt-Rumpf nie — die Engine spielt dann diese
  // Bilder, damit der abgewehrte Zauber trotzdem zu sehen ist. Im
  // normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: { impact: { type: 'dark_swarm' }, impactMs: 260 },

  // ★ v1112 (Als Vorgabe 15.9.): „Wird im Puzzle Mode einem Hero
  // [ein Anhaengsel] in die Support Zone getan, soll er automatisch
  // das Puzzle [mit dem Effekt] beginnen. Dasselbe gilt fuer ALLE
  // Attachments, die Statuseffekte applyen."
  //
  // Im Puzzle laeuft kein `onPlay` — die Karte wird direkt in die Zone
  // gesetzt. `attachmentStatus` sagt dem Puzzle-Aufbau, welcher Status
  // dazugehoert; er legt ihn beim Start an.
  attachmentStatus: 'berserked',
  // Spielgestalter-Entscheidung 18.11.2026: auch die RUHENDE Karte steht in den Heil-Listen (`attach:`-Eintrag, s. Kopf).
  countsAsNegativeStatus: true,
  negativeStatusLabel: 'Berserked (Berserk)',
  negativeStatusIcon: '😡',

  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).

  // Need at least one Hero (any side) with a free Support slot.
  spellPlayCondition(gs, pi, engine) {
    return candidateHosts(gs, pi, engine, { sides: [pi, opponentOfGs(gs, pi)] }).length > 0;
  },
  // ★★ v1145 (Al 17.9.): KEIN `attachmentHosts` mehr — gezogen wird wie
  // bei jedem Spell auf den WIRKER, die Zielwahl oeffnet `onPlay`
  // (`ignoreDropHints`). Mit dem Vertrag wurde der Held, auf den man zog,
  // sofort zum Ziel, und einen Wirker liess der Ziehweg nicht waehlen.

  hooks: {
    onPlay: async (ctx) => {
      if (ctx.cardZone !== 'hand') return;
      if (ctx.playedCard?.id !== ctx.card.id) return;
      const engine = ctx._engine;
      const gs = ctx.gameState;
      const pi = ctx.cardOwner;
      // v650: Anlegen ueber den geteilten Vorgang — beide Seiten, Anti-
      // Magic-Schutz des Wirts inklusive (blockiert → Karte in den
      // Discard des Casters, wie bisher).
      const res = await attachToHero(ctx, CARD_NAME, {
        sides: [pi, engine.opponentOf(pi)],
        ignoreDropHints: true,
        description: 'Attach Berserk to any Hero. That Hero can only Attack (max 2/turn) but gets one free additional Attack per turn.',
        confirmLabel: '😡 Attach!', confirmClass: 'btn-danger', skipEnterHook: true,
      });
      if (!res) return;
      const { host, inst } = res;
      const targetOwner = host.owner, targetHeroIdx = host.heroIdx;
      const tps = gs.players[targetOwner];
      const targetHero = tps.heroes[targetHeroIdx];
      if (!targetHero.statuses?.berserked) {
        await berserkAnlegen(engine, pi, targetOwner, targetHeroIdx);
        if (!anhaengselUmgelenkt(engine, inst, { owner: targetOwner, heroIdx: targetHeroIdx })) statusErgebnisBuchen(engine, inst, !!targetHero.statuses?.berserked, targetOwner, targetHeroIdx, STATUS_NAME);   // 17.11.2026: Status-Immunität → Karte ruht, bis die Immunität endet
      } else {
        engine.log('berserk_extra_copy_noop', {
          player: gs.players[pi]?.username,
          target: targetHero.name,
        });
      }
      // ★ Spielgestalter-Entscheidung 17.11.2026: hat eine Reflection Berserk samt Karte an einen anderen Helden umgelenkt, ist dort alles angelegt — hier bleibt nichts mehr zu tun.
      if (anhaengselUmgelenkt(engine, inst, { owner: targetOwner, heroIdx: targetHeroIdx })) { engine.log('berserk_reflected', { player: gs.players[pi]?.username }); engine.sync(); return; }

      // ── Attach burst animation ──
      engine._broadcastEvent('play_zone_animation', {
        type: 'dark_swarm', owner: targetOwner,
        heroIdx: targetHeroIdx, zoneSlot: -1,
      });
      await engine._delay(400);

      // Fire enter-zone hook so listeners observe the new support card.
      await engine.runHooks('onCardEnterZone', {
        enteringCard: inst, toZone: 'support', toHeroIdx: targetHeroIdx,
        _skipReactionCheck: true, _anhaengselAnleger: pi,
      });

      engine.log('berserk_attached', {
        player: gs.players[pi]?.username,
        target: targetHero.name,
      });
      engine.sync();
    },

    /**
     * Cleanse routing. When `berserked` is removed via Juice / Beer /
     * Cure (anything that fires onStatusRemoved with `_viaCleanse:
     * true`), destroy ALL Berserk Attachments currently bound to that
     * Hero. Each goes to its `originalOwner`'s discard pile per the
     * override we set in onPlay.
     *
     * Multiple Berserk copies all listen to the same status removal —
     * the first one fires, destroys every copy (including itself),
     * and the subsequent fires find nothing to do (idempotent).
     *
     * The `_skipBerserkStatusGuard` flag suppresses the
     * onCardLeaveZone hook's own "last copy gone → remove status"
     * path, which would otherwise recursively re-enter status removal
     * during the destroy loop.
     */
    onStatusRemoved: async (ctx) => {
      if (ctx.status !== STATUS_NAME) return;
      // Only react to cleanse-driven removal — engine-driven internal
      // removes (e.g. our own onCardLeaveZone safety clear when the
      // last copy departs for an unrelated reason) carry no
      // `_viaCleanse` flag and shouldn't trigger the destroy cascade.
      if (!ctx._viaCleanse) return;

      const engine = ctx._engine;
      const ownerIdx = ctx.heroOwner;
      const heroIdx = ctx.heroIdx;
      if (typeof ownerIdx !== 'number' || typeof heroIdx !== 'number') return;

      const copies = engine.cardInstances.filter(c =>
        c.zone === 'support' && !c.faceDown
        && c.name === CARD_NAME
        && c.owner === ownerIdx
        && c.heroIdx === heroIdx
      );
      if (copies.length === 0) return;

      // Snapshot a list of insts — destroy mutates cardInstances.
      // Tea uebertraegt den Status: die Karte, die mitzieht (`_anhaengselZiehtUm`), faellt nicht ab.
      const targets = copies.filter(c => !c.counters?._anhaengselZiehtUm);
      if (targets.length === 0) return;
      engine.gs._berserkCleanseInProgress = true;
      try {
        // ★ v1057 („Enhanced Guard Dog"): Zerstoerungs-Klammer. Der Dog
        // darf nur bei EINZELNEN Zerstoerungen feuern; ohne diese Klammer
        // saehe er beim ersten Opfer eine Einzelzerstoerung.
        engine.beginDestroyScope(targets.length);
        try {
          for (const inst of targets) {
            await engine.actionDestroyCard(
              { name: CARD_NAME, owner: ctx.cardOwner ?? ownerIdx, heroIdx: ctx.cardHeroIdx ?? heroIdx },
              inst,
              // Cleanse-driven destroy doesn't need the cosmic-malfunction
              // / gate-shield interaction — it's the natural cleanup
              // path. `skipPileTransfer` left default; multiple
              // simultaneous flights would stagger via the standard
              // diff-animator if we didn't, but with the canonical
              // per-destroy `play_pile_transfer` baseline already in
              // place the flights read fine.
            );
          }
        } finally { engine.endDestroyScope(); }
      } finally {
        delete engine.gs._berserkCleanseInProgress;
      }

      engine.log('berserk_cleansed', {
        target: engine.gs.players[ownerIdx]?.heroes?.[heroIdx]?.name,
        copies: targets.length,
      });
      engine.sync();
    },

    /**
     * Last-copy safety. If a Berserk Attachment leaves the support
     * zone for ANY non-cleanse reason (destroyed by a Spell removal,
     * bounced, etc.) and no other Berserk copies remain on the same
     * Hero, the bearer should no longer carry the `berserked` status.
     *
     * Suppressed during the cleanse-driven destroy cascade above —
     * the status is already gone, and re-entering the removal path
     * would just no-op anyway.
     */
    onCardLeaveZone: async (ctx) => {
      const card = ctx.card;
      if (!card || card.name !== CARD_NAME) return;
      if (ctx.leavingCard?.id !== card.id) return;
      if (ctx.fromZone !== 'support') return;

      const engine = ctx._engine;
      const gs = engine.gs;
      if (gs._berserkCleanseInProgress) return;

      const hostOwner = card.owner;
      const hostHeroIdx = ctx.fromHeroIdx ?? card.heroIdx;
      const hostPs = gs.players[hostOwner];
      const hero = hostPs?.heroes?.[hostHeroIdx];
      if (!hero?.name) return;

      // Other Berserk copies still attached?
      if (_countBerserksOnHero(engine, hostOwner, hostHeroIdx, card.id) > 0) return;

      // Clear the status if still present. Pass through the standard
      // hero-status removal path so onStatusRemoved listeners (other
      // cards in the future) observe the change. `_viaCleanse` is
      // explicitly false — this is a self-clean, not a cleanse.
      if (hero.statuses?.berserked) {
        delete hero.statuses.berserked;   // engine-direkt-ok: Aufräumen — der Anhängsel-Status fällt mit der letzten Karte (Hook unten)
        await engine.runHooks('onStatusRemoved', {
          target: hero, status: STATUS_NAME,
          heroOwner: hostOwner, heroIdx: hostHeroIdx,
          _viaCleanse: false, _skipReactionCheck: true,
        });
        engine.sync();
      }
    },
  },
};
