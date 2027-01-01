// ═══════════════════════════════════════════
//  CARD EFFECT: "Resistance"
//  Ability — Passive. Blocks non-damage effects
//  targeting the attached Hero.
//
//  Lv1: Block the first 1 status/effect per turn.
//  Lv2: Block the first 2 statuses/effects per turn.
//  Lv3: Block ALL statuses/effects (permanent).
//
//  "Except damage" — Welle 13 (Q144, Al: „Es soll *jeden*
//  Nicht-Schaden-Effekt blocken!"): Resistance fängt JEDEN
//  Nicht-Schaden-Effekt auf den Träger ab — Status, Heilung,
//  Buffs, Max-HP-Gewinn (Life Serum), Entfernen aus dem Spiel
//  (Teleportation Powder), fremden Ability-Abwurf, dauerhafte
//  Kontrolle. Alle Wege fragen den Hook `beforeHeroEffect`
//  (Status: `onStatusApplied`); neue Wege über den zentralen
//  Prüfer `engine.heroNonDamageEffectBlocked(...)`.
//  Schaden bleibt unberührt. Welle 7 gilt weiter: Resistance
//  ruht bei Frost/Betäubung/„Abilities negiert".
//
//  ★ Rulings 2.12.2026: höchstens EIN Block je Karte/Effekt und Held —
//  hat Resistance einen Teil abgefangen, prallt die ganze Wirkung dieser
//  Auflösung am Helden ab (Merker `engine.resistanceAbfangMerken`, Folge-
//  Teile fängt die Engine ohne Block ab). „cannot be negated" (`piercing`)
//  geht durch. Abilities, Ausrüstung und
//  Anhängsel sind nicht der Hero: Karten, die nur sie treffen (Rain of
//  Death, Divine Gift of Forgetting, Mine! Mine! Mine!, Disarm, Blind
//  Destruction …), gehen durch (Nr. 131/132, 25.12.2026).
//
//  Block counter tracked on gs._resistanceBlocks
//  (keyed by "playerIdx:heroIdx") and reset each
//  turn via onTurnStart. Multiple Resistance
//  instances in the same slot all share one key;
//  the "status already gone" guard ensures only
//  the first instance acts per application.
// ═══════════════════════════════════════════

const { zugFeld } = require('./_opp');   // „the first card or effect every turn": im Skill Test in jedem Spielerzug neu
const CARD_NAME = 'Resistance';

/**
 * Würde Resistance am Helden (Brettseite `pi`, `heroIdx`) die nächste Nicht-Schaden-Wirkung abfangen? Ohne Nebenwirkung (kein Verbrauch, kein Log).
 * Gemeinsamer Kern für das Abfangen selbst (`beforeHeroEffect`) und die Zahlungs-Probe der Engine (`heldWirkungWuerdeAbprallen`, Pet Snake).
 * @returns {null|{ hero, level, used, zoneSlot, zoneKind }}
 */
function abfangBereit(engine, pi, heroIdx) {
  const gs = engine.gs;
  const hero = gs.players[pi]?.heroes?.[heroIdx];
  if (!hero?.name || hero.hp <= 0) return null;
  // ★ W7a (Al 14.10.2026): ein laufender Ability-Schutz — ruht bei Frost/Betäubung/„Abilities negiert" des Helden.
  if (engine._isHeroAbilityPassiveSilenced(pi, heroIdx)) return null;
  // Compute level + slot — 24.10.: echte Ability Zonen UND Support-Stapel (Xal)
  const eintrag = engine.abilityStapelEintrag(pi, heroIdx, CARD_NAME);
  const level = eintrag ? eintrag.namen.length : 0;
  if (level === 0) return null;
  // Check block budget
  const used = gs._resistanceBlocks?.[`${pi}:${heroIdx}${zugFeld(gs)}`] || 0;
  const maxBlocks = level >= 3 ? Infinity : level;
  if (used >= maxBlocks) return null;
  return { hero, level, used, zoneSlot: eintrag ? eintrag.slot : -1, zoneKind: eintrag ? eintrag.art : 'ability' };
}

/** Der Status, wie er gerade auf dem Helden liegt (oder undefined). */
function hero0Status(gs, pi, heroIdx, statusName) {
  return gs.players[pi]?.heroes?.[heroIdx]?.statuses?.[statusName];
}

module.exports = {
  abfangBereit,
  activeIn: ['ability'],
  bypassStatusFilter: true, // Must fire even after the status is set on the hero
  // Lizbeth/Smugbeth: same `ps.abilityZones[heroIdx]` re-walk pattern
  // as Smugness — auto-mirror finds no Resistance on the borrower's
  // own slot and aborts. Phase 3 punch list.
  disableLizbethMirror: true,

  // ★ 1.12.2026 (Pool-Befund Branden): ein abgefangener Status hat NIE gegolten. Resistance laeuft deshalb im Status-Fenster ZUERST und
  // bricht es nach dem Abfangen ab (`ctx.cancel()`): kein „when a target is Burned/Poisoned/Frozen"-Zuhoerer (Luna Pele, Flamebathed/
  // Swampborne Waflav, Fiona, Colored Snow …) und kein Reaktionsfenster sieht ihn mehr. Vorher zog Luna Pele fuer einen Burn, den
  // Resistance danach verschluckte (gleicher Hook, Luna lief zuerst).
  hookPriority: { onStatusApplied: 100 },

  hooks: {
    onTurnStart: (ctx) => {
      if (!ctx.isMyTurn) return;
      // Reset this hero's block budget at the start of each turn
      const key = `${ctx.cardHeroOwner ?? ctx.cardOwner}:${ctx.cardHeroIdx}${zugFeld(ctx._engine.gs)}`;   // Styx 28.9.: Brettseite
      if (ctx._engine.gs._resistanceBlocks) {
        delete ctx._engine.gs._resistanceBlocks[key];
      }
    },

    // ── Intercept buffs and healing BEFORE they apply ────────────────────
    beforeHeroEffect: (ctx) => {
      const engine  = ctx._engine;
      const gs      = engine.gs;
      const pi      = ctx.cardHeroOwner ?? ctx.cardOwner;   // Styx 28.9.: Brettseite des Helden
      const heroIdx = ctx.cardHeroIdx;

      // Only react to effects targeting THIS hero
      if (ctx.playerIdx !== pi || ctx.heroIdx !== heroIdx) return;
      // ★ Ruling 2.12.2026 (2): „cannot be prevented or negated" (Exorcism mit Decay Magic 2 …, `piercing`) — kein Abfang, kein Block.
      if (ctx.piercing) return;

      // Held lebt, Resistance wach, Budget frei (gemeinsamer Kern mit der Zahlungs-Probe der Engine)
      const bereit = abfangBereit(engine, pi, heroIdx);
      if (!bereit) return;
      const { hero, level, used, zoneSlot, zoneKind } = bereit;
      if (!gs._resistanceBlocks) gs._resistanceBlocks = {};
      const key = `${pi}:${heroIdx}${zugFeld(gs)}`;

      // Cancel the effect
      ctx.cancel();
      gs._resistanceBlocks[key] = used + 1;
      // ★ Ruling 2.12.2026 (1): EIN Block je Karte — weitere Teile dieser Auflösung am selben Helden prallen ohne Block ab (Engine `_resistanceFolgeteil`).
      engine.resistanceAbfangMerken(pi, heroIdx, ctx._abfangAufl);

      engine.log('resistance_block', {
        player: gs.players[pi]?.username,
        hero: hero.name, effectType: ctx.effectType,
        level, blocksUsed: used + 1,
      });
      // White flash on Resistance's ability slot — visible to both
      // players, makes "an effect was just absorbed" obvious without
      // hunting through the log.
      if (zoneSlot >= 0) {
        engine._broadcastEvent('ability_block_flash', { owner: pi, heroIdx, zoneIdx: zoneSlot, zoneKind });
      }
      engine.sync();
    },

    onStatusApplied: async (ctx) => {
      const engine  = ctx._engine;
      const gs      = engine.gs;
      const pi      = ctx.cardHeroOwner ?? ctx.cardOwner;   // Styx 28.9.: Brettseite des Helden
      const heroIdx = ctx.cardHeroIdx;

      // Only react to statuses applied to THIS hero
      if (ctx.heroOwner !== pi || ctx.heroIdx !== heroIdx) return;

      const statusName = ctx.statusName;
      if (!statusName) return;
      // ★ 23.10. (Tearing Mountain: „any effects that would prevent targets from being Burned are negated"): der Engine-Pfad meldet, dass jeder Schutz vor
      // diesem Status aufgehoben ist — Resistance fängt ihn dann nicht ab (und verbraucht keine Ladung).
      if (ctx.schutzAufgehoben) return;

      // ── SCHUTZ-STATUS DER ENGINE NIE ABFANGEN (v328, Als Report) ────
      // `shielded` ist der Anfangsschutz aus der Turn-1-Regel: die Engine
      // haengt ihn beim Spielstart an JEDEN Helden des nicht beginnenden
      // Spielers (_engine.js ~12880). Resistance sah ihn als "Status auf
      // meinem Helden" und entfernte ihn — womit der Held seinen
      // kompletten Turn-1-Schutz gegen Statuseffekte verlor, denn genau
      // `hero.statuses.shielded` ist das Gate, das alle anderen Status
      // abweist (_engine.js ~25688).
      //
      // `immune` ist derselbe Fall: die Engine vergibt ihn nach dem
      // Abklingen einer Kontrollwirkung. Beides sind Regel-Gaben an den
      // EIGENEN Helden, keine gegnerischen Effekte — Resistance hat dort
      // nichts abzufangen, und eine Ladung dafuer zu verbrauchen waere
      // ohnehin verkehrt.
      if (statusName === 'shielded' || statusName === 'immune') return;

      // ── ZUSTANDSGEBUNDENE STATUS (v718, Als Ruling 4.9.) ───────────
      // Ein Status, den eine Karte auf dem Brett dauerhaft AUFRECHT
      // haelt (Paraseeds Gift), laesst sich nicht wegfangen: er wuerde
      // im selben Atemzug neu aufliegen. Resistance dafuer eine Ladung
      // zu verbrennen waere reine Verschwendung. Solche Status tragen
      // `noAbsorb` und werden hier uebergangen.
      if (hero0Status(gs, pi, heroIdx, statusName)?.noAbsorb || ctx._paraseedGift) return;

      const hero = gs.players[pi]?.heroes?.[heroIdx];
      if (!hero?.name || hero.hp <= 0) return;

      // If another Resistance instance already removed this status, skip
      if (!hero.statuses?.[statusName]) return;

      // ★ W7a (Al 14.10.2026): Resistance ist ein laufender Ability-Passiv und ruht, solange der Held gefroren/betäubt/„Abilities
      // negiert" ist. Das `bypassStatusFilter` bleibt nötig (der Status, der gerade auflag, würde den Hook sonst selbst stummschalten);
      // deshalb zählt für die Frage nur der Zustand OHNE den eingehenden Status.
      {
        const eingehend = hero.statuses[statusName];
        // engine-direkt-ok: reine Abfrage — der eingehende Status wird für die Ruhe-Prüfung kurz ausgeblendet und im `finally` zurückgelegt
        delete hero.statuses[statusName];
        let ruht = false;
        try { ruht = engine._isHeroAbilityPassiveSilenced(pi, heroIdx); }
        finally { hero.statuses[statusName] = eingehend; }   // engine-direkt-ok: zurückgelegt (siehe oben)
        if (ruht) return;
      }

      // Compute level from the ability zone slot — 24.10.: echte Ability Zonen UND Support-Stapel (Xal)
      const eintrag = engine.abilityStapelEintrag(pi, heroIdx, CARD_NAME);
      const level = eintrag ? eintrag.namen.length : 0;
      const zoneSlot = eintrag ? eintrag.slot : -1;
      const zoneKind = eintrag ? eintrag.art : 'ability';
      if (level === 0) return;

      // Check block budget (Lv3 = unlimited)
      if (!gs._resistanceBlocks) gs._resistanceBlocks = {};
      const key = `${pi}:${heroIdx}${zugFeld(gs)}`;
      const used = gs._resistanceBlocks[key] || 0;
      const maxBlocks = level >= 3 ? Infinity : level;

      if (used >= maxBlocks) return;

      // Play the source's intended status animation BEFORE removing
      // the status — only the EFFECT is blocked; the visual still
      // "hits" the target. The engine surfaces the source's
      // `animationType` (or a per-status default — freeze /
      // flame_strike / electric_strike) on `ctx.animationType`; without
      // this broadcast the diff-detector misses the animation because
      // the status never appears in synced state (Resistance removes
      // it inline on the apply hook before any sync fires).
      if (ctx.animationType) {
        engine._broadcastEvent('play_zone_animation', {
          type: ctx.animationType, owner: pi, heroIdx, zoneSlot: -1,
        });
      }

      // Remove the status — it is now blocked. `bypassUnhealable`
      // makes Resistance correctly absorb Venom Infusion Lv3's
      // unhealable Poison: Venom's "unhealable" prevents the Poison
      // from being HEALED off later, but it doesn't bar a protection
      // effect firing in the same apply window.
      await engine.removeHeroStatus(pi, heroIdx, statusName, { bypassUnhealable: true, nurStapel: ctx.stapelDazu });   // schon liegendes Gift bleibt
      gs._resistanceBlocks[key] = used + 1;
      engine.resistanceAbfangMerken(pi, heroIdx, ctx._abfangAufl);   // Ruling 2.12.2026 (1): EIN Block je Karte und Held
      ctx.cancel();   // der Status gilt nicht: die uebrigen Zuhoerer (und das Reaktionsfenster) dieses Statusauftrags entfallen

      engine.log('resistance_block', {
        player: gs.players[pi]?.username,
        hero: hero.name, status: statusName,
        level, blocksUsed: used + 1,
      });

      // White flash on Resistance's ability slot — clearer "this got
      // absorbed by Resistance" signal than the previous gold sparkle
      // on the hero zone (which read like an activation, not a block).
      if (zoneSlot >= 0) {
        engine._broadcastEvent('ability_block_flash', { owner: pi, heroIdx, zoneIdx: zoneSlot, zoneKind });
      }
      engine.sync();
    },
  },
};
