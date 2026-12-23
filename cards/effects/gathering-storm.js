// ═══════════════════════════════════════════
//  CARD EFFECT: "Gathering Storm"
//  Spell (Destruction Magic Lv3, Attachment)
//
//  On cast: attach this Spell to the casting Hero
//  by placing it into one of that Hero's Support
//  Zones. The drag-target slot (gs._attachmentZoneSlot)
//  is honoured if it points at a free zone of the
//  caster; otherwise we auto-pick the first free
//  slot on the caster, then fall back to any other
//  living Hero on the same side.
//
//  While attached: at the start of each of the
//  opponent's turns, the opponent chooses up to 3
//  targets they control (or as many as possible if
//  they control fewer than 3). Deal 70 damage to
//  each. Damage is doubled when the corresponding
//  Hero (this card's host) also has "The White Eye"
//  equipped in their Support Zone.
//
//  Multiple Gathering Storms can be in play at the
//  same time (per host hero) — each fires its own
//  damage round at opp turn start, in attachment
//  order.
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');
const { attachmentHostsFor, attachToHero, nutzerHatPlatz } = require('./_attachment-shared');

const CARD_NAME = 'Gathering Storm';
const EYE_NAME  = 'The White Eye';
const BASE_DMG  = 70;
const MAX_TGTS  = 3;

/** Find a free Support Zone slot for `heroIdx` on player `pi`, or -1. */
function findFreeSlot(ps, heroIdx) {
  const sz = ps.supportZones?.[heroIdx] || [[], [], []];
  for (let si = 0; si < 3; si++) {
    if (((sz[si] || []).length) === 0) return si;
  }
  return -1;
}

/** Whether the attached host hero is also equipped with The White Eye. */
function hostHasWhiteEye(engine, ownerIdx, heroIdx) {
  return engine.cardInstances.some(c =>
    c.owner === ownerIdx && c.zone === 'support' && !c.faceDown &&
    c.heroIdx === heroIdx && c.name === EYE_NAME);
}

module.exports = {
  // Legt sich an „the user" (den wirkenden HELDEN) an: Demon's Gate (Kreatur als Wirker) darf diesen Spell nicht wirken (Ruling Al, QA-Welle 1 Nr. 34).
  attachesToUser: true,

  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'electric_strike' }, impactMs: 260,
  },

  // Blinded (Spielgestalter-Entscheidung 16.11.2026): der Wirker waehlt nichts — der GEGNER waehlt seine Ziele selbst (und die liegende Karte ist eine Dauerwirkung) → ignoriert Blinded; KEIN `requiresTarget`.
  // Active in 'hand' for self-cast onPlay; in 'support' for the
  // recurring opp-turn-start damage hook.
  activeIn: ['hand', 'support'],

  /**
   * CPU target override — mirrors the smart self-targeting logic used
   * by Bottled Lightning's `chainTargetPick` so the CPU doesn't just
   * dump damage onto its own ascended heroes (which the generic
   * ally-fallback in cpuPickTargets does, since Gathering Storm
   * looks neither like heal nor buff).
   *
   * For each of the `pickCount` slots:
   *   • If we're forced to fill every remaining slot and at least one
   *     target would die to this hit, pick the LOWEST-HP doomed
   *     target (least HP wasted on overkill).
   *   • Otherwise pick the HIGHEST-HP target so it survives.
   *   • If even the highest-HP would die, pick the lowest-HP
   *     (minimise overkill since something must die).
   *   • Each target picked once.
   *
   * Damage per target is read from `config.damage`, which Gathering
   * Storm's onTurnStart writes into the prompt config below.
   */
  cpuResponse(engine, kind, promptData) {
    // Die Engine ruft `cpuResponse` für Zielwahlen mit `kind: 'effectTarget'` (`_getCpuTargetResponse`, CPU-Wrapper); `'target'` bleibt für ältere Aufrufer.
    if (kind !== 'target' && kind !== 'effectTarget') return undefined;
    const validTargets = promptData?.validTargets || [];
    const config       = promptData?.config || {};
    if (validTargets.length === 0) return [];

    const dmg = config.damage || BASE_DMG;
    const pickCount = Math.min(
      config.minRequired || 1,
      config.maxTotal ?? validTargets.length,
      validTargets.length,
    );
    if (pickCount <= 0) return [];

    const cardDB = engine._getCardDB();
    const getHp = (t) => {
      if (t.type === 'hero') {
        const h = engine.gs.players[t.owner]?.heroes?.[t.heroIdx];
        return h?.hp || 0;
      }
      // Creatures (whether tagged 'creature' or 'equip' by promptEffectTarget)
      const inst = t.cardInstance || engine.cardInstances.find(c =>
        c.owner === t.owner && c.zone === 'support' &&
        c.heroIdx === t.heroIdx && c.zoneSlot === t.slotIdx
      );
      const cd = inst ? cardDB[inst.name] : (cardDB[t.cardName] || null);
      return inst?.counters?.currentHp ?? cd?.hp ?? 0;
    };

    const selected = [];
    const used = new Set();
    for (let step = 0; step < pickCount; step++) {
      const available = validTargets.filter(t => !used.has(t.id));
      if (available.length === 0) break;

      const remainingSteps = pickCount - step;
      let chosen = null;

      // If forced to fill every remaining slot AND at least one target
      // would die to this hit, sacrifice the lowest-HP doomed one
      // first (minimal overkill, saves the higher-HP doomed targets
      // for a later step where they might still help).
      if (available.length <= remainingSteps) {
        const doomed = available.filter(t => getHp(t) <= dmg);
        if (doomed.length > 0) {
          doomed.sort((a, b) => getHp(a) - getHp(b));
          chosen = doomed[0];
        }
      }

      if (!chosen) {
        // Highest HP first — survivors preferred.
        const sorted = [...available].sort((a, b) => getHp(b) - getHp(a));
        const highest = sorted[0];
        if (dmg >= getHp(highest)) {
          // Even the highest dies — pick lowest-HP to minimise overkill.
          chosen = sorted[sorted.length - 1];
        } else {
          chosen = highest;
        }
      }

      selected.push(chosen);
      used.add(chosen.id);
    }

    return selected.map(t => t.id);
  },

  /**
   * Caster must have at least one alive Hero with a free Support Zone.
   * (We allow placement on any of the caster's heroes — but the card
   * text says "Hero that uses it" so the caster's own hero is preferred;
   * fallback to other side-mates only when the caster itself has no
   * free slot.)
   */
  spellPlayCondition(gs, pi, engine) {
    return attachmentHostsFor(gs, pi, engine).length > 0;
  },
  attachmentHosts(gs, pi, engine) { return attachmentHostsFor(gs, pi, engine); },

  /** „the user": nur ein Hero, der selbst eine freie Support Zone hat. */
  canPlayWithHero: nutzerHatPlatz(CARD_NAME),

  hooks: {
    onPlay: async (ctx) => {
      if (ctx.cardZone !== 'hand') return;
      if (ctx.playedCard?.id !== ctx.card.id) return;
      const engine = ctx._engine;
      const gs     = engine.gs;
      const pi     = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;
      const ps     = gs.players[pi];
      if (!ps) return;

      // ── Pick destination Hero + slot ──
      // v650: Anlegen ueber den geteilten Vorgang (eigene Seite, Caster-
      // Held als Vorgabe; sonst Prompt statt stillem Fallback auf den
      // naechsten Helden).
      // „Attach this Spell to the user / the Hero that uses it": NUR der
      // Caster-Held (kein anderer, auch wenn er keinen Platz hat).
      const res = await attachToHero(ctx, CARD_NAME, {
        preferCaster: true, heroFilter: (h, hi, side) => hi === ctx.cardHeroIdx && side === (ctx.cardHeroOwner ?? ctx.cardOwner),   // Als Vorgabe 29.9.: Seite des Nutzers
        description: 'Choose a Hero you control to attach Gathering Storm to.',
        confirmLabel: '⛈️ Attach!', animationType: 'electric_strike',
      });
      if (!res) return;
      const { host, inst } = res;
      const destHero = host.heroIdx;
      engine.log('gathering_storm_attached', {
        player: ps.username, hero: gs.players[host.owner]?.heroes?.[destHero]?.name,
      });

      engine.sync();
    },

    /**
     * At the start of the opponent's turn (relative to this card's owner),
     * the opponent picks up to 3 targets they control to take 70 damage
     * each. Damage doubled when host hero is also equipped with The White
     * Eye.
     */
    onTurnStart: async (ctx) => {
      if (ctx.card.zone !== 'support') return;
      const engine = ctx._engine;
      const gs     = engine.gs;
      const ownerIdx = ctx.cardOwner;
      const oppIdx   = engine.opponentOf(ownerIdx);

      // Only fires when the opponent is the active player (their turn start).
      if (gs.activePlayer !== oppIdx) return;

      // Host must still be alive.
      // ★ W25b (N2-06, Al: „Spell-Anhängsel liegen an gefrorenem/betäubtem/negiertem Träger NICHT still"): die frühere
      // Prüfung frozen/stunned/negated entfällt — der Sturm tickt auch bei gestatusem Träger (Anhänge sind eigene Karten).
      const host = ctx.attachedHero;
      if (!host?.name || host.hp <= 0) return;

      const oppPs = gs.players[oppIdx];
      if (!oppPs) return;

      // ── Collect every target the opponent controls ──
      const cardDB = engine._getCardDB();
      const targets = [];
      // Kontrolle statt Seite (Styx 28.9.); IDs/owner bleiben physisch.
      for (const { physOwner, heroIdx: hi, hero: h } of engine.heroesControlledBy(oppIdx)) {
        if (!h?.name || h.hp <= 0) continue;
        targets.push({
          id: `hero-${physOwner}-${hi}`, type: 'hero',
          owner: physOwner, heroIdx: hi, cardName: h.name,
        });
      }
      for (const inst of engine.cardInstances) {
        if ((inst.controller ?? inst.owner) !== oppIdx || inst.zone !== 'support') continue;
        if (inst.faceDown) continue;
        const cd = engine.getEffectiveCardData(inst) || cardDB[inst.name];
        if (!cd || !hasCardType(cd, 'Creature')) continue;
        const seite = engine.physicalSide(inst);
        targets.push({
          id: `equip-${seite}-${inst.heroIdx}-${inst.zoneSlot}`,
          type: 'equip', owner: seite,
          heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot,
          cardName: inst.name, cardInstance: inst,
        });
      }
      if (targets.length === 0) return;

      const dmg = hostHasWhiteEye(engine, ctx.cardHeroOwner ?? ownerIdx, ctx.cardHeroIdx)   // Styx 28.9.: Brettseite
        ? BASE_DMG * 2 : BASE_DMG;
      const pickCount = Math.min(MAX_TGTS, targets.length);

      // ── Opponent picks up to `pickCount` of their own targets ──
      // `damage: dmg` is consumed by `cpuResponse` so the CPU brain can
      // distinguish "this hit kills the target" from "this hit leaves
      // them alive" when assigning damage slots — same heuristic as
      // chainTargetPick (Bottled Lightning).
      const picked = await engine.promptEffectTarget(oppIdx, targets, {
        title: CARD_NAME,
        description: `${host.name}'s Gathering Storm forces you to pick ${pickCount} target${pickCount > 1 ? 's' : ''} to take ${dmg} damage.`,
        confirmLabel: `⚡ Take ${dmg} Damage!`,
        confirmClass: 'btn-danger',
        cancellable: false,
        exclusiveTypes: false,
        maxPerType: { hero: pickCount, equip: pickCount },
        maxTotal: pickCount,
        minRequired: pickCount,
        damage: dmg,
        // Spielgestalter 19.12.2026: Gathering Storm ist NICHT umleitbar (der Gegner wählt seine Ziele selbst; kein Umleitungsfenster). Ausdrücklich gesetzt, damit eine künftige zentrale
        // Quellenauflösung für Wahlen des Gegners das nicht ändert.
        _skipRedirectCheck: true,
      });
      if (!picked || picked.length === 0) return;

      const source = { name: CARD_NAME, owner: ownerIdx, heroOwner: ctx.cardHeroOwner ?? ownerIdx, heroIdx: ctx.cardHeroIdx };
      const chosen = picked.map(id => targets.find(t => t.id === id)).filter(Boolean);

      // Pre-damage post-target hand-reaction window — one consolidated
      // prompt per Gathering Storm tick for Sculpture Guards etc.
      // A full-negate reaction (Storm Ring / Invisibility Cloak) bails
      // this tick entirely — no animation, no damage, no side effects.
      const _negR = await engine.preDamageMultiTargetWindow(source, chosen);
      if (_negR?.effectNegated) return;

      // ── Animate + damage each picked target ──
      // Eigene Pixelart-Animation (Al 5.12.2026): rote Sturmblitze aus einer Gewitterwolke; mit The White Eye (doppelter Schaden)
      // die extreme Fassung (`gathering_storm_bolt_eye`: weißes Auge in der Wolke, sechs Blitze, Hauptblitz). Klänge über ZONE_ANIM_SFX.
      // Gewartet wird bis kurz nach dem letzten (Haupt-)Einschlag, dann fällt der Schaden.
      const extrem = dmg !== BASE_DMG;
      for (const t of chosen) {
        engine._broadcastEvent('play_zone_animation', {
          type: extrem ? 'gathering_storm_bolt_eye' : 'gathering_storm_bolt', owner: t.owner,
          heroIdx: t.heroIdx, zoneSlot: t.type === 'hero' ? -1 : t.slotIdx,
          duration: extrem ? 1350 : 900,
        });
      }
      await engine._delay(extrem ? 760 : 480);

      // ★ v1061 („Interference", Als Rulings 14.9.): EIN Einsatz, mehrere
      // Ziele — das ist ein Flaechenschlag. Die Klammer nimmt die ECHTE
      // gewaehlte Zielmenge; bei einem einzigen Ziel bleibt es ein
      // Einzeltreffer und der Schutz greift korrekt nicht.
      // ★★ v1185: Klammer meldet zusaetzlich die Kreaturen an das
      // Anti-AoE-Fenster (Deepsea Idol).
      await engine.beginAoeStrike(chosen.length, {
        creatures: chosen
          .filter(t => t.type !== 'hero')
          .map(t => t.cardInstance || engine.cardInstances.find(c =>
            c.owner === t.owner && c.zone === 'support' &&
            c.heroIdx === t.heroIdx && c.zoneSlot === t.slotIdx))
          .filter(Boolean),
        heroes: chosen.filter(t => t.type === 'hero'),   // W78 (Pythia): Helden, die dieser Schlag faellt, sind todgeweiht
        source, amount: dmg, type: 'destruction_spell', sourceOwner: ownerIdx,
      });
      try {
        for (const t of chosen) {
          if (t.type === 'hero') {
            const tgtHero = gs.players[t.owner]?.heroes?.[t.heroIdx];
            if (tgtHero && tgtHero.hp > 0) {
              // Auftritt links am Feld (Als Regel 21.8.: beim Schadenzufuegen).
              // `source` als Schluessel: ein Flaechenschlag reicht dasselbe
              // Objekt an jeden Treffer weiter → EIN Auftritt, nicht je Ziel.
              await engine.announceHookActivation(CARD_NAME, ownerIdx, { source });
              // `festesZiel`: der Gegner waehlt seine Ziele selbst (Als Ruling 9.10.).
              await engine.actionDealDamage(source, tgtHero, dmg, 'destruction_spell', { festesZiel: true });
            }
          } else {
            const inst = t.cardInstance || engine.cardInstances.find(c =>
              c.owner === t.owner && c.zone === 'support' &&
              c.heroIdx === t.heroIdx && c.zoneSlot === t.slotIdx
            );
            if (inst && inst.zone === 'support') {
              await engine.actionDealCreatureDamage(
                source, inst, dmg, 'destruction_spell',
                { sourceOwner: ownerIdx, canBeNegated: true }
              );
            }
          }
        }
      } finally { await engine.endMultiHit(); }

      // W24b N2-13: ein Tick ist kein gewirkter Spell (`afterSpellResolved` feuert nie) — eine dabei verbrauchte Energy Aura sofort abraeumen
      // (Ablage + 2 Karten), damit sie nicht bis zum Zugende liegt und den naechsten Tick (anderer Gathering Storm) abwehrt.
      await engine.raeumeVerbrauchteSpellSchilde();

      engine.log('gathering_storm_tick', {
        player: gs.players[ownerIdx]?.username,
        opponent: oppPs.username,
        damage: dmg, doubled: dmg !== BASE_DMG,
        targets: chosen.map(t => t.cardName),
      });
      engine.sync();
    },
  },
};
