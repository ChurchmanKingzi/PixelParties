// ═══════════════════════════════════════════
//  CARD EFFECT: "Telekinesis"
//  Spell — Activate a face-down Surprise
//
//  Choose a face-down Surprise you control and
//  activate it. If its effect normally targets
//  based on what triggered it, you choose the
//  target instead.
// ═══════════════════════════════════════════

const { loadCardEffect } = require('./_loader');
const { heldSeite } = require('./_hooks');   // Als Befund 29.9.: Brettseite geliehener Helden

module.exports = {
  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  activeIn: ['hand'],

  // Additional Action if the hero has Magic Arts level 1+
  inherentAction(gs, pi, heroIdx, engine) {
    const ps = gs.players[pi];
    if (!ps) return false;
    // Centralized incapacitation gate — rejects dead / Frozen /
    // Stunned / Bound / hard-Negated Heroes. Weakening-Crystal-
    // sourced negation is the lighter "effect-only" form and does
    // NOT disqualify a Hero from acting; the helper handles the
    // distinction so we don't duplicate it here.
    const hs = heldSeite(gs, pi, heroIdx);
    if (engine?.isHeroIncapacitated?.(hs, heroIdx)) return false;
    return engine.effectiveSchoolLevelForCaster('Magic Arts', pi, heroIdx, hs) >= 1;   // auch Magic Arts in einer Support Zone (Xalibur) und Lizbeths geliehene
  },

  // Block the spell if no eligible face-down surprises exist
  spellPlayCondition(gs, playerIdx, engine) {
    const ps = gs.players[playerIdx];
    if (!ps) return false;
    // W16g (S03-13): spielbar nur, wenn die Wahl nachher auch eine AKTIVIERBARE Surprise anbietet — dieselbe Liste wie `onPlay`
    // (`_getEligibleTelekinesisTargets` inkl. `_canHeroActivateSurprise`: Schul-/Stufen-Voraussetzung des Wirtshelden, Negation,
    // Spell-Sperren). Sonst verpuffte die Karte samt Aktion ohne Zielwahl.
    return _getEligibleTelekinesisTargets(engine, playerIdx).length > 0;
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;

      // Build list of eligible face-down surprises
      const targets = _getEligibleTelekinesisTargets(engine, pi);
      if (targets.length === 0) { gs._spellCancelled = true; return; }   // W16g (S03-13): Abbruch = Karte bleibt auf der Hand

      // Prompt player to select a surprise
      const selectedIds = await engine.promptEffectTarget(pi, targets, {
        title: 'Telekinesis',
        description: 'Choose a face-down Surprise to activate:',
        confirmLabel: '🔮 Activate!',
        confirmClass: 'btn-success',
        cancellable: true,
        allowNonCreatureEquips: true,
        maxTotal: 1,
      });

      if (!selectedIds || selectedIds.length === 0) {
        gs._spellCancelled = true;
        return;
      }

      const target = targets.find(t => t.id === selectedIds[0]);
      if (!target) {
        gs._spellCancelled = true;
        return;
      }

      const surpriseCardName = target.cardName;
      const heroIdx = target.heroIdx;
      const seite = target.owner ?? pi;   // Als Vorgabe 29.9.: Brettseite der Zone
      const script = loadCardEffect(surpriseCardName);
      if (!script) return;

      // Activate the surprise with telekinesis sourceInfo
      const sourceInfo = {
        telekinesis: true,
        activatorIdx: engine.opponentOf(pi), // "opponent" for Mummy Maker Machine compatibility
      };

      const isBakhmSlot = target.isBakhmSlot || false;
      const bakhmZoneSlot = target.bakhmZoneSlot ?? -1;
      const activateOpts = isBakhmSlot ? { isBakhmSlot: true, bakhmZoneSlot } : {};

      // Eigenes Aufdecken (Als Vorgabe 26.9.): die Surprise schwebt mit
      // Schatten hoch, wackelt, dreht sich in der Luft um und landet offen
      // in ihrer Zone — erst dann laeuft ihr Effekt, ohne das uebliche
      // Aufdeck-Blitzen.
      engine._broadcastEvent('play_zone_animation', {
        type: 'telekinese', owner: seite, heroIdx,
        ...(isBakhmSlot ? { zoneSlot: bakhmZoneSlot } : { zoneSlot: -1, zoneType: 'surprise' }),
        cardName: surpriseCardName, duration: 2000,
      });
      await engine._delay(1800);

      await engine._activateSurprise(seite, heroIdx, surpriseCardName, sourceInfo, script, { ...activateOpts, ohneFlip: true });
    },
  },
};

/**
 * Als Vorgabe 29.9.: „a face-down Surprise you control" — Zonen nach Kontrolle (eigene Spalte + geliehene Helden), auch die verdeckten Surprises in Bakhms Support Zones
 * (Spielgestalter 24.12.2026: sie gehorchen Bakhms Kontrolleur wie normale Surprises). Quelle ist der Aktivierungs-Sammler der Engine. `owner` = Brettseite.
 */
function _getEligibleTelekinesisTargets(engine, playerIdx) {
  const targets = [];
  for (const { seite, heroIdx: hi, cardName, isBakhmSlot, zoneSlot, offen } of engine._getAllSurpriseEntries(playerIdx)) {
    if (offen) continue;   // „a face-down Surprise": eine offen liegende (Spider Silk Bridge) ist schon ausgelöst
    const hero = engine.gs.players[seite]?.heroes?.[hi];
    if (!hero?.name || hero.hp <= 0 || hero.statuses?.frozen || hero.statuses?.stunned) continue;
    const script = loadCardEffect(cardName);
    if (!script?.isSurprise || script.canTelekinesisActivate === false) continue;
    // Ruling 2.12.2026: eine Create-Secret-Room-/Ushabti-Karte zählt als Surprise, ist aber nur mit eigenem Untertyp „Surprise" aktivierbar — sonst nicht anbieten.
    if (!engine.alsSurpriseAktivierbar(cardName)) continue;
    if (typeof script.canTelekinesisActivate === 'function' && !script.canTelekinesisActivate(engine, playerIdx, { seite, heroIdx: hi })) continue;
    // Check hero can activate (spell school/level)
    if (!engine._canHeroActivateSurprise(seite, hi, cardName, { reaktor: playerIdx, ...(isBakhmSlot ? { isBakhmSlot: true } : {}) })) continue;
    targets.push(isBakhmSlot
      ? { id: `equip-${seite}-${hi}-${zoneSlot}`, type: 'equip', owner: seite, heroIdx: hi, slotIdx: zoneSlot, cardName, isBakhmSlot: true, bakhmZoneSlot: zoneSlot }
      : { id: `surprise-${seite}-${hi}`, type: 'surprise', owner: seite, heroIdx: hi, cardName, isBakhmSlot: false });
  }
  return targets;
}
