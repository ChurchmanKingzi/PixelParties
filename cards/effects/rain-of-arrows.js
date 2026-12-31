// ═══════════════════════════════════════════
//  CARD EFFECT: "Rain of Arrows"
//  Spell (Destruction Magic Lv1) — Deals damage
//  equal to 30 × total Creatures you control to
//  ALL targets the opponent controls.
//  Damage type: destruction_spell.
//  Hard once per turn (1 Rain of Arrows per turn).
//
//  Uses generic ctx.aoeHit() for target collection,
//  Ida override, animations, and damage.
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');

const HOPT_KEY = 'rain-of-arrows';
/** Der Regen steht dicht (`PFEIL_MS` in public/app-fx-139.jsx), dann fällt der Schaden. */
const TREFFER_MS = 800;
/** Davor leuchtet jede zählende Creature auf und schickt ihre Pfeile in den Himmel (`play_arrow_muster`, dieselben Zahlen in app-fx-139.jsx): Grundzeit + Takt je weiterer Creature. */
const MUSTER_MS = 420, MUSTER_TAKT = 80, MUSTER_MAX = 9;

module.exports = {
  // ★ Welle 12 (B-06, Al: „Eine Karte, deren Effekt komplett nutzlos wäre, ist nicht spielbar."): trifft NUR den Gegner — gegen den durch die
  // Erste-Runden-Immunität geschützten Spieler unspielbar (Karte bleibt auf der Hand, keine Aktion/Kosten; `engine.ersterZugGeschuetzt`).
  blockedByFirstTurnProtection: true,
  // ★ Als Ruling (Al 26.10., Flame Avalanche: „Am besten gleich die Karten ganz sperren statt den Schaden fizzeln zu lassen"): die Karte richtet NUR Schaden an Zielen des Gegners an —
  // unter der Schadenssperre (`ps.damageLocked`) unspielbar (Karte bleibt auf der Hand, keine Aktion/Kosten; Sperr-Stutzen `engine._cardBlockedBySearchLock`).
  blockedByDamageLock: true,
  // ★ FIZZELT die Karte (Wirker beim Auflösen handlungsunfähig, v1328) oder wird sie NEGIERT (Kette), war sie GESPIELT → Stempel (Engine: `_noteFizzledPlay`;
  // Spielgestalter-Entscheidung 16.11.2026: ein Einmal-Limit ist mit dem Beginn der Aktivierung verbraucht).
  onFizzledPlay: ({ engine, gs, pi }) => { engine.claimHOPT(HOPT_KEY, pi); },

  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'arrow_rain' }, impactMs: 260,
  },

  /**
   * Hand-dim + cast gate. The engine reads this both when computing
   * "blocked from hand" (greys the card if false) and when
   * validating a play attempt server-side, so a HOPT'd Rain of
   * Arrows can't sneak past either path.
   */
  /**
   * Schadensprojektion für den Impact-Lernkanal (Als Vorgabe: das Profil
   * soll selbst lernen, wie viel Hero-Kills, Creature-Kills und reiner
   * Schaden relativ zueinander wert sind).
   *
   * Nötig, weil der statische Profil-cardValue dieser Karte konstant ist,
   * ihr Schaden aber linear mit dem eigenen Board skaliert: bei null
   * eigenen Kreaturen macht sie exakt 0 Schaden und trägt trotzdem den
   * höchsten Prior im Deck. Die Priors sind verblassende PUCT-Gewichte —
   * bei knappem Rollout-Budget entscheiden sie, was überhaupt evaluiert
   * wird, also lohnt die Korrektur genau dort.
   *
   * Liefert den Schaden je Ziel plus die Zielliste; Kills leitet der
   * gemeinsame Extraktor daraus ab, damit Karten nur ihre eigene Formel
   * kennen müssen.
   *
   * ★ v1049: die Zielliste kommt jetzt aus `engine.projectAoeTargets`,
   * demselben Sammler, den auch `actionAoeHit` benutzt. Die frühere
   * handgeschriebene Schleife hier war eine Dublette und kannte weder
   * den Seiten-statt-Spalten-Vertrag (v718: ein übernommener Held
   * gehört zur Gegenseite) noch die geschirmten Helden. Sie lieferte
   * ausserdem keine Ziel-IDENTITÄT — ohne `owner`/`heroIdx` kann
   * `projectImpactFeatures` die „Interference"-Minderung nicht je Held
   * nachschlagen. Die Karte kennt damit nur noch ihre eigene Formel.
   *
   * @returns {{amount:number, targets:Array<{kind:string, hp:number, owner:number, heroIdx?:number}>}|null}
   */
  cpuProjectedDamage(gs, pi, engine) {
    try {
      const cardDB = engine._getCardDB();
      const isCreature = (inst) => {
        const cd = inst.counters?._cardDataOverride || cardDB[inst.name]; // token-override-aware (Biomancy Token — Als AoE-Report)
        return cd && hasCardType(cd, 'Creature');
      };
      const creatureCount = engine.creaturesMitHeld().filter(inst =>
        inst.controller === pi && inst.zone === 'support' && !inst.faceDown && isCreature(inst)
      ).length;
      return {
        amount: 30 * creatureCount,
        targets: engine.projectAoeTargets(pi, { side: 'enemy', types: ['hero', 'creature'] }),
      };
    } catch { return null; }
  },

  spellPlayCondition(gs, pi) {
    return gs.hoptUsed?.[`${HOPT_KEY}:${pi}`] !== gs.turn;
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const pi = ctx.cardOwner;

      // Stamp HOPT at the start of resolve. A negated cast (Cute
      // Camera, Ragnarock, etc.) prevents `onPlay` from firing
      // entirely, so the slot stays free — matching the codebase's
      // existing convention for spell HOPT (Acid Vial does the same).
      if (!engine.gs.hoptUsed) engine.gs.hoptUsed = {};
      engine.gs.hoptUsed[`${HOPT_KEY}:${pi}`] = engine.gs.turn;

      // Count ALL creatures the player controls (Creature/Token types only)
      const cardDB = engine._getCardDB();
      const helfer = engine.creaturesMitHeld().filter(inst => {
        if (inst.controller !== pi || inst.zone !== 'support') return false;
        if (inst.faceDown) return false;
        const cd = inst.counters?._cardDataOverride || cardDB[inst.name]; // token-override-aware (Biomancy Token — Als AoE-Report)
        return cd && hasCardType(cd, 'Creature');
      });
      const creatureCount = helfer.length;

      const damage = 30 * creatureCount; // Can be 0 — spell still visually happens

      await ctx.aoeHit({
        side: 'enemy',
        types: ['hero', 'creature'],
        damage,
        damageType: 'destruction_spell',
        sourceName: 'Rain of Arrows',
        animationType: 'arrow_rain', animDelay: TREFFER_MS,
        // nach Zielwahl und Reaktionen, vor dem Regen
        vorTreffern: async () => {
          if (!creatureCount) return;
          engine._broadcastEvent('play_arrow_muster', { helfer: helfer.map((inst) => ({ owner: engine.physicalSide(inst), heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot })) });
          await engine._delay(MUSTER_MS + MUSTER_TAKT * (Math.min(creatureCount, MUSTER_MAX) - 1));
        },
        singleTargetPrompt: {
          title: 'Rain of Arrows',
          description: damage > 0
            ? `Ida has to concentrate on one target — choose! Deal ${damage} damage (30 × ${creatureCount} Creature${creatureCount !== 1 ? 's' : ''}).`
            : 'Ida has to concentrate on one target — choose! (0 Creatures — no damage)',
          confirmLabel: damage > 0 ? `⬇️ ${damage} Damage!` : '⬇️ Fire!',
          cancellable: false,
        },
      });

      engine.log('rain_of_arrows', { damage, creatureCount, player: ctx.players[pi].username });
      engine.sync();
    },
  },
};
