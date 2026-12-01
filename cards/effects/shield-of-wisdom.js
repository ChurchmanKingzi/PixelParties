// ═══════════════════════════════════════════
//  CARD EFFECT: "Shield of Wisdom"
//  Artifact (Surprise, Cost 6)
//
//  EFFECT:
//   "Activate this Surprise when the user or a
//    Creature in its Support Zones is chosen by an
//    opponent's Creature effect. Redirect that
//    effect to any target your opponent controls,
//    except the attacking Creature itself."
//
//  ── Surprise-redirect plumbing ──
//  This is an `isSurprise` + `isSurpriseRedirect`
//  card. Placed face-down in a Hero's Surprise
//  Zone like any Surprise (no gold paid — Surprises
//  never pay their cost; the cost stat is unused at
//  placement/activation, consistent with every
//  other Surprise in the engine).
//
//  The engine's `_checkTargetRedirect` (single-
//  target picker path) scans the targeted player's
//  Surprise Zones for `isSurpriseRedirect` cards
//  AFTER a target is chosen. It calls
//  `canSurpriseRedirect` to gate the trigger, then
//  (on the owner's confirm) drives the standard
//  `_activateSurprise` flow — flip / reveal / hooks
//  / discard — and propagates this script's
//  `onSurpriseActivate` → `{ redirectTo }` up to
//  the picker exactly like a hand/hero redirect.
//
//  `isSurpriseRedirect` is also in the
//  `_checkSurpriseWindow` skip-list, so this card
//  is NEVER offered through the generic hero-target
//  Surprise window — it fires ONLY via the redirect
//  path above (single-target Creature effects;
//  multi-target Creature effects don't enter the
//  redirect system — the same long-standing scope
//  Challenge / Martyry / Anti-Magnet share).
//
//  ── Trigger ──
//  Fires iff ALL hold:
//   • The source is an OPPONENT's Creature effect
//     (a Creature card instance in a Support Zone,
//     controlled by the other player).
//   • The chosen target is THIS Surprise's host
//     Hero ("the user") OR a Creature in that
//     Hero's Support Zones.
//   • The opponent controls at least one legal
//     redirect target (any Hero/Creature they
//     control EXCEPT the attacking Creature). If
//     not, the Surprise cannot activate and the
//     effect proceeds on the original target
//     (fizzle, per design).
//
//  ── Redirect ──
//  The Shield's controller chooses the new target
//  among every target the opponent controls except
//  the attacking Creature itself.
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');
// v701: Pruefung „gegnerischer Creature-Effekt" ist ins geteilte Modul
// gewandert — Rolling Boulder nutzt dieselbe Auslegung.
const { isOppCreatureEffect } = require('./_targeting-shared');
const { loadCardEffect, nameToFile } = require('./_loader');

const CARD_NAME = 'Shield of Wisdom';

/**
 * Every target the source's controller (the opponent) controls —
 * their living Heroes plus the Creatures they control — EXCEPT the
 * attacking Creature itself. This is both the activation gate (must
 * be non-empty) and the redirect pool.
 */
function buildOpponentTargets(engine, sourceOwner, attackingInst) {
  const gs = engine.gs;
  const ps = gs.players[sourceOwner];
  if (!ps) return [];
  const cardDB = engine._getCardDB();
  const out = [];

  // Kontrolle statt Seite (Styx 28.9.): Ziel-IDs bleiben physisch.
  for (const { physOwner, heroIdx: hi, hero: h } of engine.heroesControlledBy(sourceOwner)) {
    if (!h?.name || h.hp <= 0) continue;
    out.push({
      id: `hero-${physOwner}-${hi}`, type: 'hero',
      owner: physOwner, heroIdx: hi, cardName: h.name,
    });
  }

  for (const inst of engine.cardInstances) {
    if ((inst.controller ?? inst.owner) !== sourceOwner) continue;
    if (inst.zone !== 'support' || inst.faceDown) continue;
    // "except the attacking Creature itself"
    if (attackingInst && inst.id === attackingInst.id) continue;
    const cd = engine.getEffectiveCardData(inst) || cardDB[inst.name];
    if (!cd || !hasCardType(cd, 'Creature')) continue;
    out.push({
      id: `equip-${sourceOwner}-${inst.heroIdx}-${inst.zoneSlot}`, type: 'equip',
      owner: sourceOwner, heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot,
      cardName: inst.name, cardInstance: inst,
    });
  }
  return out;
}

/**
 * W46a (Al, 22.10.2026: Creature-Surprises sind Creature effects): Effekte, die nur Kreaturen wählen können (Afflicted Vermin/Pests …), können nicht auf einen Helden umgeleitet werden — die
 * Engine verwirft ein Umleitungsziel, das nicht in der Zielliste des Effekts steht (`applyRedirectWindows`), der Schild wäre verbraucht und der Effekt träfe das ursprüngliche Ziel.
 * Der Pool beschränkt sich deshalb auf Ziele, die der Effekt überhaupt wählen konnte (`validTargets`); ohne Liste bleibt es beim bisherigen Pool.
 */
function legalPool(pool, validTargets) {
  if (!Array.isArray(validTargets) || validTargets.length === 0) return pool;
  const ids = new Set(validTargets.map(v => v && v.id));
  // ★ Spielgestalter-Entscheidung 17.11.2026: kein Ziel, das derselbe Effekt schon gewählt/getroffen hat (`_bereitsGewaehlt`, vom Umleitungs-Hub markiert; kein Doppeltreffer).
  const belegt = new Set(validTargets.filter(v => v && v._bereitsGewaehlt).map(v => v.id));
  return pool.filter(t => ids.has(t.id) && !belegt.has(t.id));
}

// ── Telekinesis / Sabrina / Cute Spider ──────────────────────────────
// Vorgabe des Autors: ohne anvisierenden Effekt waehlt der Shield-Spieler zuerst eine beliebige gegnerische Creature und setzt dann
// deren Effekt ein, als waere er umgeleitet worden — ER waehlt die Ziele des Creature-Effekts (wie beim normalen Umlenken). Umgeleitet
// werden nur Effekte, die ein Ziel WAEHLEN (sonst oeffnet sich das Fenster gar nicht); unter Telekinesis zaehlen deshalb die AKTIVEN
// Effekte (`creatureEffect` + `onCreatureEffect`) mit Zielwahl. Der Einsatz laeuft ueber den Leih-Weg der Engine
// (`reactivateCreatureEffect(…, { borrowed: true })`, wie Spirit of the Forbidden Grimoire): fuer die Dauer des Effekts gilt die Creature
// als vom Shield-Spieler kontrolliert (Zielwahl, „du"/„Gegner"), ihr eigenes Einmal-Limit wird nicht verbraucht und steht nicht im Weg;
// gesperrte/negierte/stumme Creatures und unerfuellte Voraussetzungen (`canActivateCreatureEffect`) fallen heraus.

// „Chooses a target": `requiresTarget` fehlt bei etlichen Skripten — dieselbe Pruefung wie Dark Deal (Kennzeichen oder Zielwahl-Aufruf im Quelltext).
const ZIELWAHL = /prompt(Damage|Effect|Multi)?Target\s*\(|promptTarget\s*\(|promptZonePick|zonePick/;
const _zielCache = new Map();
function waehltZiel(name, script) {
  if (script?.requiresTarget) return true;
  if (_zielCache.has(name)) return _zielCache.get(name);
  let ja = false;
  try {
    const fs = require('fs');
    const path = require('path');
    const file = nameToFile(name);
    const pfad = path.isAbsolute(file) ? file : path.join(__dirname, file.endsWith('.js') ? file : file + '.js');
    ja = ZIELWAHL.test(fs.readFileSync(pfad, 'utf8'));
  } catch { ja = false; }
  _zielCache.set(name, ja);
  return ja;
}

/** Gegnerische Creatures (nach Kontrolle), deren aktiven Effekt mit Zielwahl der Shield-Spieler `pi` jetzt einsetzen koennte. */
function telekineseKreaturen(engine, pi) {
  const out = [];
  for (const oi of engine.opponentsOf(pi)) {
    for (const t of engine.getCreatureTargets(oi)) {
      const inst = t.cardInstance;
      if (!inst || inst.zone !== 'support' || inst.faceDown) continue;
      const sc = loadCardEffect(inst.name);
      if (!sc?.creatureEffect || typeof sc.onCreatureEffect !== 'function') continue;
      if (!waehltZiel(inst.name, sc)) continue;
      // Dieselben Sperren wie `reactivateCreatureEffect` — sonst waere die Creature waehlbar und der Effekt liefe nicht.
      if ((inst.counters?.negated || inst.counters?.nulled) && !engine._creatureNegationProof(inst)) continue;
      if (engine.isCreatureEffectSuppressed(inst) || engine.isCreatureActiveEffectLocked(inst)) continue;
      if (inst.counters?._effectLockedTurn === engine.gs.turn) continue;
      if (typeof sc.canActivateCreatureEffect === 'function') {
        // Voraussetzung aus Sicht des Shield-Spielers (Effekt „als ob er sie kontrolliert", wie beim Grimoire).
        const undo = engine._leiheKontrolle(inst, pi);
        let ok = false;
        try { ok = !!sc.canActivateCreatureEffect(engine._createContext(inst, { _borrowedUse: true })); } catch { ok = false; }
        finally { if (undo) undo(); }
        if (!ok) continue;
      }
      out.push(t);
    }
  }
  return out;
}

module.exports = {
  isSurprise: true,
  // Routes through `_checkTargetRedirect`'s surprise scan, NOT the
  // generic hero-target Surprise window (see header).
  isSurpriseRedirect: true,

  /** Telekinesis / Sabrina / Cute Spider: nur mit einer gegnerischen Creature, deren Effekt mit Zielwahl sich jetzt einsetzen laesst. */
  canTelekinesisActivate(engine, ownerIdx) {
    return telekineseKreaturen(engine, ownerIdx).length > 0;
  },

  /**
   * Activation gate — see header. `hostHeroIdx` is the Hero whose
   * Surprise Zone holds this card ("the user").
   * @returns {boolean}
   */
  canSurpriseRedirect(gs, pi, hostHeroIdx, selected, validTargets, config, sourceCard, engine, seite = pi) {
    if (!isOppCreatureEffect(engine, pi, sourceCard)) return false;

    // The chosen target must be the host Hero itself OR a Creature in
    // that Hero's Support Zones. Creature targets are type 'equip' in
    // the picker (the picker only adds actual Creatures as 'equip').
    // Als Vorgabe 29.9.: `pi` = Ausloeser, `seite` = Brettseite der Zone.
    const isHostHero = selected.type === 'hero'
      && selected.owner === seite && selected.heroIdx === hostHeroIdx;
    const isHostSupportCreature = selected.type === 'equip'
      && selected.owner === seite && selected.heroIdx === hostHeroIdx;
    if (!isHostHero && !isHostSupportCreature) return false;

    // A legal redirect target must exist (else the Surprise cannot
    // activate and the effect proceeds on the original target).
    const sourceOwner = sourceCard.controller ?? sourceCard.owner ?? -1;
    return legalPool(buildOpponentTargets(engine, sourceOwner, sourceCard), validTargets).length > 0;
  },

  /**
   * Redirect: the Shield's controller picks any target the opponent
   * controls (except the attacking Creature). Driven from
   * `_checkTargetRedirect` via `_activateSurprise`; returning
   * `{ redirectTo }` swaps the original effect's target.
   */
  onSurpriseActivate: async (ctx, sourceInfo) => {
    const engine = ctx._engine;
    const pi = ctx.cardController ?? ctx.cardOwner;          // Shield's controller

    // ── Telekinesis / Sabrina / Cute Spider (siehe oben): gegnerische Creature waehlen, ihren Effekt als umgeleitet einsetzen ──
    // Vorher brach die Karte ohne `_redirectMode` ab — sie wurde verbraucht und tat nichts.
    if (sourceInfo?.telekinesis) {
      const pool = telekineseKreaturen(engine, pi);
      if (pool.length === 0) return null;
      const picked = await engine.promptEffectTarget(pi, pool, {
        title: CARD_NAME,
        description: 'Choose a Creature your opponent controls. Use its effect as if it had been redirected: you choose its targets.',
        confirmLabel: '🛡️ Redirect!',
        confirmClass: 'btn-info',
        cancellable: false,
        maxTotal: 1,
        minRequired: 1,
        greenSelect: true,
      });
      const id = Array.isArray(picked) ? picked[0] : null;
      const ziel = pool.find(t => t.id === id) || pool[0];
      const inst = ziel?.cardInstance;
      if (!inst || inst.zone !== 'support') return null;
      engine._broadcastEvent('play_zone_animation', {
        type: 'anger_mark', owner: ziel.owner, heroIdx: ziel.heroIdx, zoneSlot: ziel.slotIdx ?? -1,
      });
      await engine._delay(600);
      engine.log('shield_of_wisdom', { player: engine.gs.players[pi]?.username, creature: inst.name, telekinesis: true });
      const lief = await engine.reactivateCreatureEffect(inst, pi, { borrowed: true });
      engine.sync();
      return lief ? { activated: true } : null;
    }

    if (!sourceInfo?._redirectMode) return null;

    const sourceCard = sourceInfo.cardInstance;
    const sourceOwner = sourceCard?.controller ?? sourceCard?.owner ?? sourceInfo.owner ?? -1;
    if (sourceOwner < 0) return null;

    const pool = legalPool(buildOpponentTargets(engine, sourceOwner, sourceCard), sourceInfo.validTargets);
    if (pool.length === 0) return null; // Guarded by canSurpriseRedirect; belt-and-suspenders.

    // ── Shield's controller picks the new target ──
    let redirectTarget;
    if (pool.length === 1) {
      redirectTarget = pool[0];
    } else {
      const picked = await engine.promptEffectTarget(pi, pool, {
        title: CARD_NAME,
        description: `Redirect ${sourceCard?.name || 'the Creature effect'} to any target your opponent controls.`,
        confirmLabel: '🛡️ Redirect!',
        confirmClass: 'btn-info',
        cancellable: false, // Surprise already committed — redirect is mandatory.
        exclusiveTypes: true,
        maxPerType: { hero: 1, equip: 1 },
        maxTotal: 1,
        minRequired: 1,
        greenSelect: true,
        // W45a (Al, 22.10.2026): die Umleitungs-Zielwahl ist ein CREATURE effect (der umgeleitete Effekt behält seinen Typ): Quelle für den Taunt (Hardy Slime, Deepsea Horror Clown)
        // ist die umgeleitete Kreatur, nicht die Karte Shield of Wisdom (Artifact). Der Taunt greift nur, wenn der Spötter selbst im Pool liegt (`pool` ohne den Angreifer).
        _tauntQuelle: sourceCard,
      });
      const id = Array.isArray(picked) ? picked[0] : null;
      redirectTarget = pool.find(t => t.id === id) || pool[0];
    }
    if (!redirectTarget) return null;

    // ── Redirect animation ──
    const origin = sourceInfo.selected;
    if (origin) {
      engine._broadcastEvent('play_zone_animation', {
        type: 'shield_block', owner: origin.owner, heroIdx: origin.heroIdx,
        zoneSlot: origin.type === 'hero' ? -1 : (origin.slotIdx ?? -1),
      });
    }
    engine._broadcastEvent('play_zone_animation', {
      type: 'anger_mark', owner: redirectTarget.owner, heroIdx: redirectTarget.heroIdx,
      zoneSlot: redirectTarget.type === 'hero' ? -1 : (redirectTarget.slotIdx ?? -1),
    });
    await engine._delay(600);

    engine.log('shield_of_wisdom', {
      player: engine.gs.players[pi]?.username,
      originalTarget: origin?.cardName,
      newTarget: redirectTarget.cardName,
      attacker: sourceCard?.name,
    });
    engine.sync();

    return { redirectTo: redirectTarget };
  },
};
