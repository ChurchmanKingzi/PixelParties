// ═══════════════════════════════════════════
//  CARD EFFECT: "Skeleton Reaper"
//  Creature (Summoning Magic Lv1, Skeletons) — 50 HP
//
//  You may once per turn choose a Creature your opponent controls and
//  deal 50 damage to it. If this damage defeats that Creature, you may
//  immediately use this effect again.
//
//  Implementation: loops inside a single creatureEffect activation —
//  the global HOPT is claimed exactly once by the engine on success;
//  the "again on kill" chain happens before this method returns.
// ═══════════════════════════════════════════

const CARD_NAME = 'Skeleton Reaper';
const DAMAGE = 50;

/** Aktuelle HP eines Ziels (unversehrt = gedruckte HP; Puppets: der HP-Vorrat ihres Heroes). */
const hpOf = (engine, inst) => engine.creatureCurrentHp(inst);

/**
 * Befund 14.12.2026 (Spielgestalter: „nur Creatures wählen, nur Creatures besiegen"): ist `inst` eine wählbare,
 * lebende Creature? Wie die Zielwahl (`promptDamageTarget`: wirksame Kartendaten, `isChoosableAsCreature` — Tokens
 * mit „can still be chosen like one", ein Equip unter Tempeste Moana) und nicht schon im Abgang (`kreaturImAbgang`:
 * Todesstempel/Opferzahlung, wie `aliveSupport` in _hooks.js) oder auf 0 HP. Früher zählte die Aktivierungsprüfung
 * JEDE Karte in einer gegnerischen Support Zone (Equips, Attachments, verdeckte Surprises) — der Effekt war dann
 * ohne echtes Ziel aktivierbar.
 * Held als Kreatur (Hulijing): die Überlagerung (`heroOverlay`) zählt wie in `collectAoeCreatureTargets`.
 */
function istZiel(engine, inst) {
  if (!inst?.name || inst.faceDown) return false;
  const ueberlagerung = inst.zone === 'heroOverlay' && inst.counters?._heldKreatur;
  if (inst.zone !== 'support' && !ueberlagerung) return false;
  if (inst._deathResolved || engine.kreaturImAbgang?.(inst)) return false;
  const cd = engine.getEffectiveCardData?.(inst) || engine._getCardDB?.()[inst.name];
  if (!cd || !engine.isChoosableAsCreature(inst, cd)) return false;
  // Nur ein auf 0 HP gefallenes Ziel scheidet aus: Tokens ohne eigenen HP-Wert (gefrorener Puppet) bleiben wählbar wie bei jeder anderen Zielwahl.
  return hpOf(engine, inst) > 0 || (inst.counters?.currentHp == null && cd.hp == null);
}

/** Gibt es eine Creature, die `oi` kontrolliert und die der Reaper treffen kann? */
function hatZiel(engine, oi) {
  if (engine.cardInstances.some(c => c.zone === 'support' && engine.kontrolleurVon(c) === oi && istZiel(engine, c))) return true;
  // Held als Kreatur: dieselbe Sammlung wie die Flächenschläge (Seite, lebender Wirt).
  return (engine.collectAoeCreatureTargets?.([oi], {}, ['creature']) || [])
    .some(({ inst }) => inst.zone !== 'support' && istZiel(engine, inst));
}

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'crescent_reap' }, impactMs: 260,
  },

  activeIn: ['support'],
  creatureEffect: true,
  requiresTarget: true,

  canActivateCreatureEffect(ctx) {
    if (ctx._infighting) return true;   // Infighting: die Ziele (andere Creatures des Besitzers) prüft die Karte „Infighting" selbst
    const engine = ctx._engine;
    const oi = engine.opponentOf(ctx.cardOwner);
    // Need at least one opposing CREATURE (not equips/attachments/face-down surprises, not one already leaving).
    return hatZiel(engine, oi);
  },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const heroIdx = ctx.cardHeroIdx;
    const sourceCoord = { name: CARD_NAME, owner: pi, heroIdx };
    let firedAtLeastOnce = false;

    while (true) {
      // „If this damage defeats that Creature, you MAY immediately use this effect again."
      const muss = firedAtLeastOnce && !ctx._infighting ? await engine.gerrymanderMay(pi, CARD_NAME, `Immediately use this effect again (${DAMAGE} damage to a Creature)?`) : null;
      if (muss === false) break;
      const target = await ctx.promptDamageTarget({
        _mayGeprueft: true,
        side: 'enemy',
        types: ['creature'],
        damageType: 'creature',
        baseDamage: DAMAGE,
        title: CARD_NAME,
        description: `Deal ${DAMAGE} damage to an opposing Creature. Killing it lets you fire again.`,
        confirmLabel: `🪦 Reap! (${DAMAGE})`,
        confirmClass: 'btn-danger',
        cancellable: !muss,
      });
      if (!target) break;
      const inst = target.cardInstance || engine.cardInstances.find(c =>
        c.zone === 'support' && c.owner === target.owner
        && c.heroIdx === target.heroIdx && c.zoneSlot === target.slotIdx
        && istZiel(engine, c),
      );
      // Nur eine Creature wird getroffen (und kann besiegt werden) — nie ein Equip/Attachment im selben Platz.
      if (!inst || !istZiel(engine, inst)) break;

      // Crescent reap animation: a curved scythe-arc cut drawn across
      // the target. If this hit will defeat the Creature, the client
      // renders a HUGE dark+deadly variant (3× scale, near-black blade,
      // violet aura, rising skull) for the kill. Lethality is computed
      // from current HP — only an exact >= DAMAGE check is needed since
      // canBeNegated reactions can't make non-lethal damage suddenly
      // lethal post-broadcast. Negation can drop damage to 0, in which
      // case the heavy lethal cut would over-promise the outcome — but
      // creature negation is rare enough that the cinematic-on-likely-
      // kill payoff outweighs that edge case.
      const isLethal = hpOf(engine, inst) <= DAMAGE;
      engine._broadcastEvent('play_zone_animation', {
        type: 'crescent_reap',
        owner: inst.owner,
        heroIdx: inst.heroIdx,
        zoneSlot: inst.zoneSlot,
        lethal: isLethal,
        // Lethal cut is ~1100ms total (blade 850 + aura/skull tail);
        // non-lethal resolves in ~450ms. Override the registry's 1000ms
        // default so the animation isn't cut off mid-skull.
        duration: isLethal ? 1300 : 600,
      });
      // Hold the action briefly so the blade visibly lands before HP
      // drops + the (likely) destroy flight kicks in. Lethal gets more
      // dwell to read as "doom is coming" before the kill finishes.
      await engine._delay(isLethal ? 700 : 320);

      const koStand = engine.koStand(inst);
      const hit = await engine.actionDealCreatureDamage(
        sourceCoord, inst, DAMAGE, 'creature',
        { sourceOwner: pi, canBeNegated: true },
      );
      firedAtLeastOnce = true;
      engine.sync();
      // Storniert (Dark Ocean, Spectral Armor …): kein Schaden, also kein Kill — die Kette endet.
      if (hit && hit.cancelled) break;

      // The damage batch routes lethal damage through actionDestroyCard,
      // which untracks the instance. If it's gone (or HP <= 0), the
      // kill counts and we offer another fire. Otherwise stop.
      if (hpOf(engine, inst) > 0 && !engine.besiegtSeit(inst, koStand)) break;   // auch auf die Hand gerettet (Chasing the Legend) ist nicht besiegt

      // W24d (N4-10): Gefroren/Betaeubt/Negiert (oder von der Wirkung vom Brett genommen) unterbricht die Kette
      // („use this effect again" ist ein Gebrauch des Effekts; Ruling Welle 7).
      if (ctx.card.zone !== 'support' || !engine.cardInstances.includes(ctx.card)
          || engine.isCreatureEffectSuppressed(ctx.card)) break;

      // Stop the chain if there are no remaining opp creatures to hit.
      if (!hatZiel(engine, engine.opponentOf(pi))) break;
    }

    return firedAtLeastOnce;
  },
};
