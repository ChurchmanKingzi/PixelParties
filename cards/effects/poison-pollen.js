// ═══════════════════════════════════════════
//  CARD EFFECT: "Poison Pollen"
//  Spell (Decay Magic Lv1, Normal)
//
//  For every target on the board (heroes and
//  face-up creatures, both sides):
//    • Targets currently Stunned gain 1 Stack
//      of Poison (subject to poison immunity).
//    • Targets currently Poisoned get Stunned
//      (subject to stun immunity).
//
//  The board is sampled BEFORE any mutation so a
//  freshly-applied status doesn't chain through
//  the other clause mid-resolve. Not an
//  additional Action.
//
//  Animation: purple spore rain on every
//  affected target.
// ═══════════════════════════════════════════

const { getrageneStatus } = require('./_hooks');   // auch der stillgelegte Frost/Stun von Grand Inquisitor Karian

/** Wen die Karte trifft: Stunned → Gift, Poisoned → Stun. Ohne ein solches Ziel ist sie wirkungslos und nicht spielbar. */
function betroffene(engine) {
  const gs = engine.gs;
  // Snapshot every affected unit BEFORE mutating anything. If we read
  // statuses while applying, a hero that was only Stunned would be
  // Poisoned by the first clause and then hit by the second clause as
  // well — the card text "Stun all Poisoned targets" refers to the
  // board state at cast time, not mid-resolve.
  const toPoison = []; // currently Stunned → receive Poison
  const toStun   = []; // currently Poisoned → receive Stun

  for (const p of engine.seitenFolge()) {
    const ps = gs.players[p];
    if (!ps) continue;
    for (let hi = 0; hi < (ps.heroes || []).length; hi++) {
      const hero = ps.heroes[hi];
      if (!hero?.name || hero.hp <= 0) continue;
      const entry = { kind: 'hero', owner: p, heroIdx: hi, ref: hero };
      if (getrageneStatus(hero).stunned)  toPoison.push(entry);
      if (hero.statuses?.poisoned) toStun.push(entry);
    }
  }

  // Creatures — pulled from engine.cardInstances so creatures on dead
  // heroes are still targeted (same convention as the earlier
  // dead-hero creature-targeting fixes).
  for (const inst of engine.instanzenNachSeiten()) {
    if (inst.zone !== 'support' || inst.faceDown) continue;
    if (!engine.istTarget(inst)) continue;   // Creatures, verwandelte Karten, Puppets (Entscheidung 91)
    const entry = { kind: 'creature', owner: inst.owner, heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot, ref: inst };
    if (inst.counters?.stunned)  toPoison.push(entry);
    if (inst.counters?.poisoned) toStun.push(entry);
  }
  return { toPoison, toStun };
}

module.exports = {
  // ★★ v1181 — ENTKOPPELTE ZAUBERBILDER (Al 17.9.): Wird der Zauber
  // NEGIERT, laeuft sein Effekt-Rumpf nie — die Engine spielt dann diese
  // Bilder, damit der abgewehrte Zauber trotzdem zu sehen ist. Im
  // normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: { impact: { type: 'poison_pollen_rain' }, impactMs: 260 },

  spellPlayCondition(gs, pi, engine) {
    if (!engine) return true;
    const { toPoison, toStun } = betroffene(engine);
    return toPoison.length + toStun.length > 0;
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;

      const { toPoison, toStun } = betroffene(engine);

      if (toPoison.length === 0 && toStun.length === 0) {
        engine.sync();
        return;
      }

      // Auch reines Status-Zufügen ist ein Treffer (Q156, wie Poisoned Well/Iceage): „hit by"-Surprises und Hand-Reaktionen öffnen vorher, einmal je Ziel.
      const ziele = [...new Map([...toPoison, ...toStun].map(e => [e.ref, {
        type: e.kind, owner: e.owner, heroIdx: e.heroIdx, slotIdx: e.slotIdx ?? -1, cardName: e.ref.name, ...(e.kind === 'creature' ? { inst: e.ref } : {}),
      }])).values()];
      const sr = await engine.statusHitSurpriseWindow(ctx.card, ziele.filter(z => z.type === 'hero'), 'decay_spell', { ziele });
      if (sr?.effectNegated) return;
      for (const { von, nach } of sr?.umgeleitet || []) {   // Redirecting Aura: das neue Ziel bekommt, was der Wirt bekommen hätte
        const ref = nach.inst || gs.players[nach.owner].heroes[nach.heroIdx];
        const neu = { kind: nach.inst ? 'creature' : 'hero', owner: nach.owner, heroIdx: nach.heroIdx, slotIdx: nach.slotIdx, ref };
        const weg = gs.players[von.owner].heroes[von.heroIdx];
        for (const liste of [toPoison, toStun]) { const i = liste.findIndex(e => e.ref === weg); if (i >= 0) liste.splice(i, 1, neu); }
      }

      // Visual spore rain — dedup so a target hit by both clauses doesn't
      // double up on the animation.
      const animated = new Set();
      const playAnim = (e) => {
        const zoneSlot = e.kind === 'creature' ? e.slotIdx : -1;
        const key = `${e.kind}-${e.owner}-${e.heroIdx}-${zoneSlot}`;
        if (animated.has(key)) return;
        animated.add(key);
        engine._broadcastEvent('play_zone_animation', {
          type: 'poison_pollen_rain',
          owner: e.owner, heroIdx: e.heroIdx, zoneSlot,
        });
      };
      for (const e of toPoison) playAnim(e);
      for (const e of toStun)   playAnim(e);
      await engine._delay(600);

      // Apply Poison to the Stunned targets.
      const source = { name: 'Poison Pollen', owner: pi };
      for (const e of toPoison) {
        if (e.kind === 'hero') {
          if (e.ref.hp <= 0) continue;
          await engine.addHeroStatus(e.owner, e.heroIdx, 'poisoned', {
            addStacks: 1, appliedBy: pi,
          });
        } else {
          if (e.ref.zone !== 'support') continue;
          await engine.actionApplyCreaturePoison(source, e.ref);
        }
      }

      // Apply Stun to the Poisoned targets. addHeroStatus handles the full
      // hero immunity chain (immune/shielded/stun_immune/...). For
      // creatures we use the canApplyCreatureStatus gate + direct counter
      // write, matching Reiza / Medusa's Curse / Heavy Hit.
      await engine.mitHeldenschutzVorab(async () => {   // alle zugleich (Johanna)
      for (const e of toStun) {
        if (e.kind === 'hero') {
          if (e.ref.hp <= 0) continue;
          await engine.addHeroStatus(e.owner, e.heroIdx, 'stunned', {
            duration: 1, appliedBy: pi,
          });
        } else {
          if (e.ref.zone !== 'support') continue;
          const applied = await engine.applyCreatureStatus(e.ref, 'stunned', {
            sourceOwner: pi,
            duration: 1,
            source: 'Poison Pollen',
          });
          if (applied) {
            engine.log('status_add', {
              target: e.ref.name, status: 'stunned', owner: e.owner,
            });
            engine.sync();
          }
        }
      }
      });

      engine.log('poison_pollen', {
        player: gs.players[pi]?.username,
        poisoned: toPoison.length,
        stunned: toStun.length,
      });
      engine.sync();
    },
  },
};
