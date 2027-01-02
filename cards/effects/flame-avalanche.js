// ═══════════════════════════════════════════
//  CARD EFFECT: "Flame Avalanche"
//  Spell (Destruction Magic Lv3) — Deals 150
//  damage to ALL targets the opponent controls.
//  After resolving, the player cannot deal any
//  more damage to opponent's targets this turn
//  (absolute lock — overrides everything).
//  Kartentext seit Welle 14 (Al 16.10.2026): „You cannot
//  deal any other damage to targets your opponent controls
//  the turn you activate this card." Eigene Ziele bleiben
//  normal treffbar.
//
//  Cannot be played if the player already dealt
//  damage to opponent's targets this turn.
//
//  Als Ruling (Al 26.10.): die Sperre gilt auch für True
//  Damage / „cannot be reduced or negated"-Schaden (Acid
//  Vial, Rockfall …; `actionDealTrueDamage`). Karten, die
//  dann NUR Schaden an gegnerischen Zielen anrichten
//  könnten, sind unspielbar (grau, kein Verbrauch) —
//  Skript-Marke `blockedByDamageLock` (Sperr-Stutzen
//  `engine._cardBlockedBySearchLock`); gemischte Karten
//  bleiben spielbar, ihr Schaden an Gegnerzielen ist 0.
//
//  Uses generic ctx.aoeHit() for target collection,
//  Ida override, animations, and damage.
// ═══════════════════════════════════════════

module.exports = {
  /** „the turn you ACTIVATE this card": auch negiert gilt das Schadensverbot (Spielgestalter 2.1.2027, wie Eraser Beam, Knife Throw, die Trials). */
  onFizzledPlay: ({ gs, pi }) => { const ps = gs.players[pi]; if (ps) ps.damageLocked = true; },

  // ★ Welle 12 (B-06, Al: „Eine Karte, deren Effekt komplett nutzlos wäre, ist nicht spielbar."): trifft NUR den Gegner — gegen den durch die
  // Erste-Runden-Immunität geschützten Spieler unspielbar (Karte bleibt auf der Hand, keine Aktion/Kosten; `engine.ersterZugGeschuetzt`).
  blockedByFirstTurnProtection: true,
  // ★ Als Ruling (Al 26.10., Flame Avalanche: „Am besten gleich die Karten ganz sperren statt den Schaden fizzeln zu lassen"): die Karte richtet NUR Schaden an Zielen des Gegners an —
  // unter der Schadenssperre (`ps.damageLocked`) unspielbar (Karte bleibt auf der Hand, keine Aktion/Kosten; Sperr-Stutzen `engine._cardBlockedBySearchLock`).
  blockedByDamageLock: true,
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  // ★★ v1213: Der abgewehrte Guss zeigt NICHT die Lawine, sondern
  // Flammen, die auf den Zielen aufflackern und verloeschen — eine
  // Lawine, die ueber alles hinwegrollt und dann nichts tut, waere das
  // falsche Bild fuer „negiert".
  spellVisual: {
    impact: { type: 'flame_strike' }, impactMs: 260,
  },

  hooks: {
    onPlay: async (ctx) => {
      const ps = ctx.players[ctx.cardOwner];

      // Safety: if already dealt damage this turn, fizzle
      if (ps.dealtDamageToOpponent) return;

      // Skip the lock if the cast didn't actually land. `aoeHit` returns
      // `{ cancelled: true }` on surprise negation (Frost Rune, …) and on
      // single-target-prompt cancellation; `gs._spellCancelled` is the
      // single-target prompt's cancel signal; `gs._spellNegatedByEffect`
      // covers any reaction that flagged the cast as negated. Without
      // this guard a negated Flame Avalanche would still apply the
      // "no more damage this turn" debuff for free.
      const gs = ctx._engine.gs;
      const gelandet = (r) => !(r?.cancelled || gs._spellCancelled || gs._spellNegatedByEffect);
      // Lock: no OTHER damage to opponent's targets this turn (absolute) — auch nicht aus den Treffer-/Todesfenstern dieses Schlags.
      const result = await ctx._engine.mitSchadensSperre(ctx.cardOwner, 'Flame Avalanche', () => ctx.aoeHit({
        side: 'enemy',
        types: ['hero', 'creature'],
        damage: 150,
        damageType: 'destruction_spell',
        sourceName: 'Flame Avalanche',
        // ★★ v1213 (Als Vorgabe 18.9.): „zeigt aktuell einfach nur
        // Flammen auf ihren Zielen an — sollte aber eine Lawine aus
        // Flammen zeigen, die vom Caster ausgehen und alle Ziele
        // ueberwalzen." Genau das macht `waveAnimation`: eine Front,
        // die ueber das Brett laeuft. Die Einzeltreffer-Animation faellt
        // dafuer weg — die Lawine IST das Bild, Flammen auf jedem Ziel
        // obendrauf waeren nur Rauch. Die Schadenszahlen laufen
        // unveraendert weiter.
        // ★ Neue Lawine (app-fx-60, 60 Bilder = 2,0 s): eine Feuerwand zuendet bei den Fuessen des Wirkers und rollt VON IHM WEG ueber die Gegnerhaelfte
        // bis zur Rueckkante — sie ueberrollt also zuerst die Helden (von links nach rechts, `heroAt` 590 ms ab Wellenstart, danach alle `hitDelay` 120 ms:
        // Bild 18 / 21 / 25), dann alle Kreaturen gleichzeitig (`creatureAt` 1100 ms = Bild 33). `heldenZuerst` stellt die Engine-Reihenfolge darauf um
        // (`dealDamageToTargets`); der Client rechnet aus denselben Zahlen die Trefferbilder.
        animationType: null,
        // `vorlauf` 150: Mount-Vorlauf der Animation im Client (100 ms Mount + Aufbau, gemessen ~155 ms) — Schaden und HP-Zahl kommen so im Trefferbild, nicht davor.
        waveAnimation: { type: 'flame_avalanche', duration: 2000, delay: 590, heroAt: 590, hitDelay: 120, creatureAt: 1100, heldenZuerst: true, vorlauf: 150 },
        singleTargetPrompt: {
          title: 'Flame Avalanche',
          description: 'Ida has to concentrate on one target — choose! Deal 150 damage.',
          confirmLabel: '🔥 150 Damage!',
        },
      }), gelandet);
      if (!gelandet(result)) return;
      ctx._engine.log('damage_locked', { player: ps.username, by: 'Flame Avalanche' });
      ctx._engine.sync();
    },
  },

  /**
   * Play condition: cannot play if player already dealt damage
   * to opponent's targets this turn.
   */
  spellPlayCondition(gs, playerIdx) {
    return !gs.players[playerIdx]?.dealtDamageToOpponent;
  },
};
