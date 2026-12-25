// ═══════════════════════════════════════════
//  CARD EFFECT: "Smoke Vial"
//  Potion — All Heroes the opponent controls are
//  Blinded until the end of YOUR next turn.
//
//  Blinded: „Cannot choose a target the opponent
//  controls with Attacks, Spells or effects."
//  (Spielgestalter-Entscheidung 16.11.2026) — gilt fuer
//  alle Effekte; Effekte ohne Zielwahl ignorieren es
//  (CARD_API „Blinded").
//  Duration is "until the end of the caster's
//  next turn". Buff/status expiry runs at
//  TURN-START only (_processBuffExpiry), and
//  gs.turn increments per player-turn, so with
//  cast=T → opp T+1 → caster's next turn T+2 →
//  opp T+3, the Blinded must survive through ALL
//  of T+2 and be gone by T+3. It therefore
//  expires at the START of T+3 — the first
//  turn-start AFTER the end of the caster's next
//  turn: expiresAtTurn = gs.turn + 3,
//  expiresForPlayer = opponent (the active
//  player at T+3).
//
//  (Previously this used the "+2 / caster"
//  pattern, which actually expires at the START
//  of the caster's next turn — i.e. "until the
//  START of your next turn". Corrected to the
//  literal card text; Disruption Ray uses the
//  same convention.)
//
//  Visual: thick gray smoke clouds enveloping
//  ALL three opponent hero slots — including
//  immune ones, dead ones, or empty ones — even
//  though the Blinded status itself only sticks
//  on alive, vulnerable heroes (immune / shielded
//  blocks are honoured by addHeroStatus).
// ═══════════════════════════════════════════

const { opponentOfGs } = require('./_opp');
// Score-Bonus je Gegner-Held, der durch diesen Wurf NEU geblendet wird.
// Die Gate-Grundschwelle ist MCTS_ACTIVATION_GATE_THRESHOLD = 3, ein
// Ziel hebt die Karte also spürbar über die Standard-Hürde, ohne sie zu
// erzwingen — genau der Stellschrauben-Wert, an dem sich nach dem
// nächsten Training drehen lässt.
const BLIND_BONUS_PER_TARGET = 8;

/**
 * Zählt für die CPU-Heuristik, was dieser Wurf tatsächlich bewirken
 * würde. `helpers.isTargetImmune` ist die Ziel-Hygiene der CPU (tot,
 * immun, Baihu-Petrify, gecharmt, submerged, Erstzug-Schild) — bewusst
 * wiederverwendet, statt die Immunitätsregeln hier zu duplizieren.
 *
 * Rückgabe:
 *   alive      — lebende Gegner-Helden
 *   covered    — davon nach dem Wurf geblendet (inkl. bereits geblendeter:
 *                die bleiben geblendet und bekommen die Dauer erneuert)
 *   fresh      — davon NEU geblendet (das ist der eigentliche Zugewinn)
 */
function blindImpact(engine, pi, helpers) {
  const gs = engine?.gs;
  const oi = opponentOfGs(gs, pi);
  const heroes = gs?.players?.[oi]?.heroes || [];
  const immune = typeof helpers?.isTargetImmune === 'function'
    ? helpers.isTargetImmune
    : null;
  let alive = 0, covered = 0, fresh = 0;
  for (let hi = 0; hi < heroes.length; hi++) {
    const hero = heroes[hi];
    if (!hero?.name || hero.hp <= 0) continue;
    alive++;
    const already = !!hero.statuses?.blinded;
    // Ohne Helfer (Aufrufer ohne Bündel) nur der billige Immun-Check —
    // die Heuristik bleibt dann konservativ statt falsch optimistisch.
    const blocked = immune
      ? immune(engine, { type: 'hero', owner: oi, heroIdx: hi })
      : !!hero.statuses?.immune;
    if (already) { covered++; continue; }
    if (blocked) continue;
    covered++;
    fresh++;
  }
  return { alive, covered, fresh };
}

module.exports = {
  // ★ Welle 12 (B-06, Al: „Eine Karte, deren Effekt komplett nutzlos wäre, ist nicht spielbar."): trifft NUR den Gegner — gegen den durch die
  // Erste-Runden-Immunität geschützten Spieler unspielbar (Karte bleibt auf der Hand, keine Aktion/Kosten; `engine.ersterZugGeschuetzt`).
  blockedByFirstTurnProtection: true,
  // ★★ v1186 (Als Regel 18.9.): AoE OHNE SCHADEN. Die
  // Autoerkennung des Loaders haengt an der Schadensklammer —
  // diese Karte teilt keinen Schaden aus (Blinded auf ALLE gegnerischen Helden), waere
  // also fuer Engine und CPU-Pilot keine AoE-Karte gewesen.
  // Deshalb von Hand deklariert (Waechter `check-aoe-text`).
  hitsMultipleTargets: true,

  isPotion: true,

  // ── CPU-Sonderlogik (Als Ruling) ─────────────────────────────────
  // Smoke Vial gehört zur selben Klasse wie Flashbang: die Wirkung
  // ("bis zum Ende DEINES nächsten Zuges") entfaltet sich erst im
  // Gegnerzug, die Sofortbewertung des Gates sieht davon nichts.
  // Anders als bei Flashbang skaliert der Wert hier aber mit der Lage,
  // deshalb zweistufig:
  //   • Vollabdeckung (JEDER lebende Gegner-Held ist danach geblendet
  //     und mindestens einer davon neu) → auto-commit. Ein kompletter
  //     Blackout der Gegner-Reihe ist immer den Wurf wert.
  //   • sonst → Score-Bonus je NEU geblendetem Ziel; das Gate wägt
  //     weiter ab und lässt die Vial liegen, wenn die Stellung
  //     dagegenspricht.
  // Die Zusatzbedingung "mindestens ein neues Blind" verhindert den
  // Leerwurf, wenn ohnehin schon alle geblendet sind (nur Dauer-Refresh)
  // — dieselbe Falle wie Flashbangs Doppelwurf.
  cpuMeta: {
    alwaysCommit: (engine, pi, helpers) => {
      const { alive, covered, fresh } = blindImpact(engine, pi, helpers);
      return alive > 0 && fresh > 0 && covered === alive;
    },
    activationScoreBonus: (engine, pi, helpers) =>
      BLIND_BONUS_PER_TARGET * blindImpact(engine, pi, helpers).fresh,
  },

  canActivate(gs, pi, engine) {
    const oi = opponentOfGs(gs, pi);
    if (engine?.heldKreaturenZiele?.(oi).length) return true;   // White Sacrificial Bull zählt als Hero
    // Kontrolle statt Seite (Styx 28.9.) — wie engine.heroSideOf.
    return (gs.players || []).some((ps, p) => (ps?.heroes || []).some(h =>
      h?.name && h.hp > 0 && (h.charmedBy ?? h.permaControlBy ?? p) === oi));
  },

  async resolve(engine, pi) {
    const gs = engine.gs;
    const oi = engine.opponentOf(pi);
    const oppPs = gs.players[oi];
    if (!oppPs) return;

    // Start of the opponent's turn that follows the caster's next turn
    // = just after the end of the caster's next turn. See header.
    const expiresTurn = gs.turn + (gs.activePlayer === pi ? 3 : 2);   // im Zug des Gegners benutzt: mein nächster Zug folgt sofort

    // Smoke envelops all three opponent hero slots regardless of
    // alive/dead/immune state — the visual is part of the play, not the
    // status. addHeroStatus below still honours immune / shielded /
    // dead checks so the Blinded itself only sticks where it can.
    const heroCount = (oppPs.heroes || []).length;
    for (let hi = 0; hi < heroCount; hi++) {
      engine._broadcastEvent('play_zone_animation', {
        type: 'smoke_vial', owner: oi, heroIdx: hi, zoneSlot: -1,
      });
    }
    await engine._delay(450);

    // ★ W16a (Al, Welle 16 Frage 1: „Ja"): auch der Trank öffnet die Hand-Reaktionsfenster (Post-Target wie bei den Flächenzaubern aus W15a):
    // Divine Gift of Rain und Barrier of Faith ("card or effect") reagieren; Spell-/Attack-Reaktionen (Anti Magic Shield, Storm Ring,
    // MOE Shield, Test Flight, Escape Device, Weathercock) lehnen den Trank selbst ab, "chosen"-Reaktionen bleiben zu (nichts wird gewählt).
    // Keine "hit by"-Surprises (nur Attack/Spell/Creature effect) → Heldenliste leer. Quelle = schlichtes Objekt (Muster Bottled Lightning).
    {
      const ziele = [];
      for (const { physOwner, heroIdx: hi, hero } of engine.heroesControlledBy(oi)) {
        if (!hero?.name || hero.hp <= 0) continue;
        ziele.push({ type: 'hero', owner: physOwner, heroIdx: hi, cardName: hero.name });
      }
      for (const b of engine.heldKreaturenZiele(oi)) ziele.push({ type: 'equip', owner: engine.physicalSide(b), heroIdx: b.heroIdx, slotIdx: b.zoneSlot, cardName: b.name, cardInstance: b });
      const sr = ziele.length
        ? await engine.statusHitSurpriseWindow({ name: 'Smoke Vial', owner: pi, heroIdx: -1 }, [], 'other', { ziele })
        : null;
      if (sr?.effectNegated) { engine.sync(); return; }
    }

    let landed = 0;
    // Kontrolle statt Seite (Styx 28.9.): „All Heroes your opponent controls".
    for (const { physOwner, heroIdx: hi, hero } of engine.heroesControlledBy(oi)) {
      if (!hero?.name || hero.hp <= 0) continue;
      await engine.addHeroStatus(physOwner, hi, 'blinded', {
        expiresAtTurn: expiresTurn,
        expiresForPlayer: oi,
        appliedBy: pi,
        source: 'Smoke Vial',
      });
      landed++;
    }
    for (const b of engine.heldKreaturenZiele(oi)) {
      if (await engine.applyCreatureStatus(b, 'blinded', { sourceOwner: pi, source: 'Smoke Vial', animationType: 'smoke_vial' })) {
        b.counters.blindedEndetZug = expiresTurn;   // engine-direkt-ok: fester Endzug des eben gesetzten Status (`_processBuffExpiry`)
        landed++;
      }
    }

    engine.log('smoke_vial', {
      player: gs.players[pi]?.username,
      blinded: landed,
    });
    engine.sync();
  },
};
