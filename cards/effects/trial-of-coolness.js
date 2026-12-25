// ═══════════════════════════════════════════
//  CARD EFFECT: "Trial of Coolness"
//  Spell (Summoning Magic Lv1, Normal, Trials)
//
//  Restrictions:
//    • Once per game (engine `oncePerGame`).
//    • Cannot be played if any Attack or Spell
//      has already been played this turn (the
//      lockout is symmetric — see `spellPlayCondition`).
//
//  Effect:
//    Stamp a generic "Extra Life" mark on a chosen
//    target the controller controls (any of their
//    own Heroes — including the user — or any of
//    their own Creatures). The next time that
//    target would be defeated, the mark is consumed
//    and the target is fully revived/healed. The
//    mark persists across turns until consumed.
//
//    On resolve, also stamps `_attackSpellLockedTurn`
//    so the controller cannot play any further
//    Attacks or Spells this turn (engine-side gate
//    in `validateActionPlay`).
//
//  Implementation notes:
//    • The Extra Life mark itself is a generic
//      engine mechanic — the engine checks for
//      `target._extraLife` (heroes) or
//      `inst.counters._extraLife` (creatures) and
//      handles the revive automatically. This script
//      only stamps the mark; it does not subscribe
//      to KO/death hooks.
//    • The mark stores `{ by: 'Trial of Coolness' }`
//      for log attribution.
//    • The badge UI is keyed off the same fields
//      (see app-shared.jsx `StatusBadges`).
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');
// v481: Schluessel und Rundenriegel kommen aus dem gemeinsamen Modul —
// siehe die Begruendung im Kopf von `_trials-shared.js`.
const { TRIAL_KEYS, trialTurnIsClean, stampTrialLock } = require('./_trials-shared');

const CARD_NAME = 'Trial of Coolness';
const ONCE_PER_GAME_KEY = TRIAL_KEYS[CARD_NAME];

/**
 * „a target you control, except the user": lebende Heroes, die `pi` führt (physisch adressiert), ohne den Nutzer (Brettseite `seite`, `heroIdx`), und Creatures. "Target" in card-text terms covers
 * Heroes and Creatures — never Equipment, Attachment-Spells, or other support-zone residents. Ein Ziel, das schon eine Marke trägt, zählt mit (Als Ruling 18.8.: Extraleben stapeln).
 */
function eigeneZiele(engine, pi, seite, heroIdx) {
  const cardDB = engine._getCardDB();
  const nutzer = engine.gs.players[seite]?.heroes?.[heroIdx];
  const targets = [];
  for (const { physOwner, heroIdx: hi, hero: h } of engine.heroesControlledBy(pi)) {
    if (!h?.name || h.hp <= 0 || h === nutzer) continue;
    targets.push({ id: `hero-${physOwner}-${hi}`, type: 'hero', owner: physOwner, heroIdx: hi, cardName: h.name });
  }
  for (const inst of engine.cardInstances) {
    if (inst.zone !== 'support' || inst.faceDown || (inst.controller ?? inst.owner) !== pi) continue;
    const cd = engine.getEffectiveCardData?.(inst) || cardDB[inst.name];
    if (!cd || !hasCardType(cd, 'Creature')) continue;
    targets.push({
      id: `equip-${inst.owner}-${inst.heroIdx}-${inst.zoneSlot}`, type: 'equip',
      owner: inst.owner, heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot, cardName: inst.name, cardInstance: inst,
    });
  }
  return targets;
}

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'holy_revival' }, impactMs: 260,
  },

  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  oncePerGame: true,
  oncePerGameKey: ONCE_PER_GAME_KEY,
  // Auch eine negierte/fizzelnde Prüfung ist abgelegt (Spielgestalter 22.12.2026): der Riegel „keine weiteren Attacks/Spells" gilt, und sie zählt für The Final Trial.
  onFizzledPlay: ({ gs, pi }) => { stampTrialLock(gs, pi); },

  // Pre-resolution gates:
  //   • At least one eligible target must exist.
  //   • No prior Attacks or Spells this turn (mirrors the post-resolve
  //     lock — Trial demands the turn be entirely Trial-or-nothing).
  spellPlayCondition(gs, pi, engine) {
    if (!trialTurnIsClean(gs, pi, CARD_NAME, engine)) return false;
    return !engine || engine.irgendeinHeld(pi, (heroIdx, seite) => eigeneZiele(engine, pi, seite, heroIdx).length > 0);
  },

  // „except the user": mit dem einzigen eigenen Ziel als Nutzer gäbe es nichts zu wählen.
  canPlayWithHero(gs, pi, heroIdx, cardData, engine) {
    return !engine || eigeneZiele(engine, pi, engine.heldSeiteFuer(pi, heroIdx), heroIdx).length > 0;
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine    = ctx._engine;
      const gs        = ctx.gameState;
      const pi        = ctx.cardOwner;
      const ps        = gs.players[pi];
      if (!ps) { gs._spellCancelled = true; return; }

      const targets = eigeneZiele(engine, pi, ctx.cardHeroOwner ?? pi, ctx.cardHeroIdx);
      if (targets.length === 0) { gs._spellCancelled = true; return; }

      const picked = await engine.promptEffectTarget(pi, targets, {
        title: CARD_NAME,
        description: 'Choose any Hero or Creature you control to grant an Extra Life.',
        confirmLabel: '🌟 Bestow!',
        confirmClass: 'btn-success',
        cancellable: true,
        exclusiveTypes: false,
        maxPerType: { hero: 1, equip: 1 },
        maxTotal: 1,
        minRequired: 1,
        autoConfirm: true,
      });
      if (!picked || picked.length === 0) { gs._spellCancelled = true; return; }

      const target = targets.find(t => t.id === picked[0]);
      if (!target) { gs._spellCancelled = true; return; }

      // ── Stamp the Extra Life mark ─────────────────────────────────
      const lifeMark = { by: CARD_NAME };
      // Ueber `addExtraLife` statt per Zuweisung — die Funktion legt die
      // Marke auf den Stapel und laesst vorhandene stehen.
      let stampedName, stampedOwner, stampedHeroIdx, stampedZoneSlot;
      if (target.type === 'hero') {
        const h = gs.players[target.owner]?.heroes?.[target.heroIdx];
        if (!h?.name || h.hp <= 0) { gs._spellCancelled = true; return; }
        // Effekt-Immunität dieser Auflösung (Future Tech Escape Device), Anti Magic, Energy Aura, Resistance … (auch gegen eigene Spells, Spielgestalter 24.12.2026) — die Marke wird nicht gestempelt;
        // die Zugsperre unten gilt weiter (sie trifft den Spieler, nicht den Helden, und die Karte ist gespielt).
        if (await engine.heroNonDamageEffectBlocked(target.owner, target.heroIdx, 'extra_life', { sourceOwner: pi, source: CARD_NAME })) {
          engine.log('effect_immunity', { hero: h.name, source: CARD_NAME });
          stampTrialLock(gs, pi);
          engine.sync();
          return;
        }
        engine.addExtraLife(h, lifeMark);
        stampedName = h.name;
        stampedOwner = target.owner;
        stampedHeroIdx = target.heroIdx;
        stampedZoneSlot = -1;
      } else { // 'equip' (creature)
        // A08-18: die Zielliste liefert die Instanz mit. Eine Suche ueber `c.owner` als Brettseite traf bei seitenfremd
        // beschworenen Kreaturen (Besitzer ≠ Brettseite) die gleichkoordinierte Kreatur des Gegners.
        const inst = (target.cardInstance && target.cardInstance.zone === 'support') ? target.cardInstance : null;
        if (!inst) { gs._spellCancelled = true; return; }
        if (!inst.counters) inst.counters = {};
        if (engine.kreaturUnbetroffen(inst, CARD_NAME, { sourceOwner: pi })) {   // Cardinal Beast: wählbar, aber unbetroffen; die Karte ist gespielt
          engine.log('effect_immunity', { hero: inst.name, source: CARD_NAME });
          stampTrialLock(gs, pi);
          engine.sync();
          return;
        }
        // Kreaturen tragen ihre Marke in den Countern; derselbe Stapel,
        // nur an anderer Stelle. `addExtraLife` arbeitet auf einem
        // beliebigen Traegerobjekt.
        engine.addExtraLife(inst.counters, lifeMark);
        stampedName = inst.name;
        stampedOwner = inst.owner;
        stampedHeroIdx = inst.heroIdx;
        stampedZoneSlot = inst.zoneSlot;
      }

      // ── Lock out further Attacks/Spells this turn ────────────────
      // Engine-side `validateActionPlay` consults this flag and refuses
      // any further Spell or Attack play from the player's hand.
      stampTrialLock(gs, pi);

      // Visual flourish on the marked target.
      engine._broadcastEvent('play_zone_animation', {
        type: 'holy_revival',
        owner: stampedOwner, heroIdx: stampedHeroIdx, zoneSlot: stampedZoneSlot,
      });

      engine.log('trial_of_coolness', {
        player: ps.username, target: stampedName,
        targetType: target.type === 'hero' ? 'hero' : 'creature',
      });
      engine.sync();
    },
  },
};
