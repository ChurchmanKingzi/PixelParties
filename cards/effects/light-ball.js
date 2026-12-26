// ═══════════════════════════════════════════
//  CARD EFFECT: "Light Ball"
//  Spell (Support Magic Lv 2, Attachment).
//
//  "Attach this card to a Hero you control. While
//   you control a Hero with this card attached to
//   it, all other targets you control are immune
//   to all negative status effects. Heal all
//   other targets you control from all negative
//   status effects when this card is attached to
//   a Hero you control."
//
//  Implementation
//  ──────────────
//  • Same Attachment shape as Curse / Gathering
//    Storm / Invisibility — the Spell self-places
//    into a free Support Zone of the chosen own
//    Hero. The card sitting in the Support Zone
//    is the only state the engine needs; the
//    immunity gate (engine-side, in
//    `actionAddStatus` / `addHeroStatus` /
//    `canApplyCreatureStatus`) looks for any
//    "Light Ball" in any of the controller's
//    Support Zones via `_lightBallProtects`.
//  • Anti Magic gate at cast time (Lv 2 Spell —
//    Anti Magic Lv 2+ on the chosen Host covers
//    it).
//  • On attach, every OTHER own target (other
//    Heroes + every face-up Creature on the
//    caster's side) is cleansed of every
//    cleansable negative status. The host Hero is
//    NOT cleansed (own card text — "all OTHER
//    targets").
//  • Spielgestalter-Entscheidung 18.11.2026: Die Anlege-
//    Heilung räumt auch alle im Moment des Anlegens AKTIVEN
//    Status-Anhängsel ab (Curse, Berserk, Polymorph, Shrink,
//    The Master's Orders, Forbidden Curse of Aging, Mind
//    Control, Stowaway, Decisive Defeat): die Karte geht in
//    die Ablage ihres ursprünglichen Besitzers (Stowaway:
//    gelöscht), der Status endet samt Nebenwirkungen. Damit die
//    neue Immunität sie nicht vorher ruhen lässt, hält die
//    Karte den Status-Abgleich der Anhängsel (`abgleichHalten`,
//    `_attachment-shared.js`) von der Platzierung bis zum Ende
//    der Heilung an; danach läuft er nach (was die Heilung
//    stehen ließ — z. B. wegen der Sperre eines aktiven Forbidden
//    Curse of Aging —, ruht dann unter der Immunität). Schon
//    RUHENDE Anhängsel (Held steht z. B. unter Johannas Schutz)
//    nimmt die Heilung mit: sie stehen in denselben Heil-Listen
//    (`heroHatRuhendesAnhaengsel`). Ein Held unter Mind Control
//    zählt wie bei der Immunität als Held seines früheren
//    Kontrolleurs (`heldenFuerImmunitaet`): die Karte geht ab,
//    die Kontrolle kehrt zurück.
//  • No card-side hook handles the persistent
//    protection — the engine gates are
//    sufficient. When Light Ball leaves the
//    Support Zone (Fire Bomb, Cosmic
//    Manipulation, …), the gates auto-fail and
//    the protection disappears. No cleanup hook
//    needed.
//  • Visual: while Light Ball is in a Hero's
//    Support Zone, the client renders a soft
//    warm-yellow `LightBallAura` overlay on that
//    Hero (CSS-only pulse via
//    `.status-light-ball-aura`).
//
//  ── Johanna comparison ──
//  Johanna covers HEROES only and is silenced by
//  CC on Johanna herself. Light Ball covers
//  HEROES AND CREATURES, and the protection
//  persists through CC on the host — Support-
//  Zone Attachments aren't silenced by hero CC
//  the way hero/ability listeners are. This
//  matches the cards' respective sources of
//  power: Johanna's protection IS a Hero passive
//  (and so dies with her CC); Light Ball's
//  protection is the SPELL's effect (and the
//  Spell doesn't care if its host is Frozen).
// ═══════════════════════════════════════════

const { getrageneStatus } = require('./_hooks');   // auch der stillgelegte Frost/Stun von Grand Inquisitor Karian
const { getCleansableStatuses } = require('./_hooks');

const { attachmentHostsFor, attachToHero, abgleichHalten, heldenFuerImmunitaet } = require('./_attachment-shared');
const CARD_NAME = 'Light Ball';

/** First free Support Zone slot on `heroIdx` of `ps`, or -1. */
function findFreeSlot(ps, heroIdx) {
  const sz = ps.supportZones?.[heroIdx] || [];
  for (let si = 0; si < require('./_hooks').grundZonen(ps, heroIdx); si++) {
    if (((sz[si] || []).length) === 0) return si;
  }
  return -1;
}

/**
 * Anlege-Heilung: „Heal all other targets you control from all negative status effects" (siehe Kopf). Läuft bei angehaltenem Status-Abgleich (`abgleichHalten`),
 * sieht also die im Moment des Anlegens aktiven Status-Anhängsel. `destSeite`/`destHero` = der Wirt der Karte (nicht betroffen).
 */
async function heileAndereZiele(engine, pi, destSeite, destHero) {
  const ps = engine.gs.players[pi];
  const cleansable = getCleansableStatuses();
  let anyCleansed = false;

  // Kontrolle statt Seite (Styx 28.9.): alle Helden, die ich
  // KONTROLLIERE — Statuszugriff ueber die physische Seite.
  // Dazu ein Held unter Mind Control, der fuer die Immunitaet als mein Held gilt (18.11.2026).
  const helden = engine.heroesControlledBy(pi).slice();
  for (const e of heldenFuerImmunitaet(engine, pi)) if (!helden.some(h => h.hero === e.hero)) helden.push(e);
  for (const { physOwner, heroIdx: hi, hero: ally } of helden) {
    if (physOwner === destSeite && hi === destHero) continue; // host not covered
    if (!ally?.name || ally.hp <= 0) continue;
    if (!ally.statuses) continue;
    // 18.11.2026: auch ein Held, der nur ein RUHENDES Status-Anhaengsel traegt (z. B. unter Johannas Schutz), ist ein Ziel der Heilung.
    const ruhend = engine.heroHatRuhendesAnhaengsel(physOwner, hi);
    if (!ruhend && !cleansable.some(k => getrageneStatus(ally)[k])) continue;
    const removed = await engine.cleanseHeroStatuses(
      ally, physOwner, hi, cleansable, CARD_NAME, { sourceOwner: pi },   // Engine-direkt 1.12.2026: Quellen-Seite
    );
    if ((removed || []).length === 0 && !ruhend) continue;
    anyCleansed = true;
    engine._broadcastEvent('play_zone_animation', {
      type: 'gold_sparkle', owner: physOwner, heroIdx: hi, zoneSlot: -1,
    });
  }

  for (const allyInst of engine.cardInstances) {
    if (allyInst.zone !== 'support') continue;
    if ((allyInst.controller ?? allyInst.owner) !== pi) continue;
    if (allyInst.faceDown) continue;
    // Light Ball itself + Bakhm-attached Surprises aren't
    // creatures — getCleansableCreatureStatusKeys filters them
    // out naturally (it reads inst.counters and the engine's
    // creature-status convention).
    const keys = engine.getCleansableCreatureStatusKeys(allyInst);
    if (keys.length === 0) continue;
    const removed = await engine.cleanseCreatureStatusesGefragt(
      allyInst, keys, CARD_NAME,
    );
    if ((removed || []).length === 0) continue;
    anyCleansed = true;
    engine._broadcastEvent('play_zone_animation', {
      type: 'gold_sparkle', owner: allyInst.owner,
      heroIdx: allyInst.heroIdx, zoneSlot: allyInst.zoneSlot,
    });
  }

  if (anyCleansed) {
    engine.log('light_ball_cleanse', { player: ps.username });
    await engine._delay(350);
  }
}

module.exports = {
  // ★★ v1186 (Als Regel 18.9.): AoE OHNE SCHADEN. Die
  // Autoerkennung des Loaders haengt an der Schadensklammer —
  // diese Karte teilt keinen Schaden aus (heilt und schuetzt ALLE anderen eigenen Ziele), waere
  // also fuer Engine und CPU-Pilot keine AoE-Karte gewesen.
  // Deshalb von Hand deklariert (Waechter `check-aoe-text`).
  hitsMultipleTargets: true,

  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'gold_sparkle' }, impactMs: 260,
  },

  requiresTarget: true,
  // ^ Tagged for Blinded gating — the Spell opens a Hero picker.
  activeIn: ['hand', 'support'],

  /**
   * Playable iff at least one own living Hero has a free Support
   * Zone slot to host the Attachment.
   */
  spellPlayCondition(gs, pi, engine) {
    return attachmentHostsFor(gs, pi, engine).length > 0;
  },
  attachmentHosts(gs, pi, engine) { return attachmentHostsFor(gs, pi, engine); },

  hooks: {
    onPlay: async (ctx) => {
      if (ctx.cardZone !== 'hand') return;
      if (ctx.playedCard?.id !== ctx.card.id) return;

      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const casterHeroIdx = ctx.cardHeroIdx;
      const ps = gs.players[pi];
      if (!ps) { gs._spellCancelled = true; return; }

      // ── Build target list ──
      // For each own living Hero with at least one free Support slot,
      // add BOTH the Hero card itself AND each of their empty Support
      // slots as separate clickable targets. Clicking the Hero
      // auto-attaches to that Hero's leftmost free slot
      // (`_autoSlot`); clicking a specific empty slot attaches there
      // directly. Same shape Modnir / Bill / Curse / Berserk all use.
      // v650: Anlegen ueber den geteilten Vorgang (eigene Helden).
      // 18.11.2026: ab der Platzierung ruht der Status-Abgleich der Anhaengsel, bis die Anlege-Heilung gelaufen ist (s. Kopf).
      let abgleichFrei = null;
      try {
        const res = await attachToHero(ctx, CARD_NAME, {
          preferCaster: true,
          description: 'Choose a Hero you control (leftmost free Support Zone) or a specific empty Support Zone to attach Light Ball to.',
          confirmLabel: '💡 Attach!', skipEnterHook: true,
          nachPlatzierung: () => { abgleichFrei = abgleichHalten(engine); },
        });
        if (!res) return;
        const destHero = res.host.heroIdx, destSlot = res.host.slotIdx, inst = res.inst;
        const destSeite = res.host.owner;   // Brettseite (Als Vorgabe 29.9.: auch ein uebernommener Held)
        const destHeroObj = gs.players[destSeite]?.heroes?.[destHero];

        // Attach burst — warm gold sparkles on the host Hero.
        engine._broadcastEvent('play_zone_animation', {
          type: 'gold_sparkle', owner: destSeite, heroIdx: destHero, zoneSlot: -1,
        });
        await engine._delay(400);

        await engine.runHooks('onCardEnterZone', {
          enteringCard: inst, toZone: 'support', toHeroIdx: destHero,
          _skipReactionCheck: true, _anhaengselAnleger: pi,
        });

        // ── On-attach cleanse ──
        // "Heal all other targets you control from all negative status
        // effects" — fires once at attach. Iterates OTHER own Heroes
        // (alive) and every face-up Creature on the caster's side.
        // Uses the engine's standard `cleanseHeroStatuses` /
        // `cleanseCreatureStatuses` helpers so `_viaCleanse`-aware
        // listeners (Curse's onStatusRemoved, Berserk's destroy
        // cascade, …) fire correctly. Each cleansed slot gets a small
        // golden sparkle so the heal reads visually per-target.
        await heileAndereZiele(engine, pi, destSeite, destHero);

        engine.log('light_ball_attached', {
          player: ps.username, hero: destHeroObj.name,
        });
      } finally {
        if (abgleichFrei) { abgleichFrei(); engine.sync(); }   // Abgleich laeuft nach: was die Heilung stehen liess, ruht jetzt unter der Immunitaet
      }
    },
  },
};
