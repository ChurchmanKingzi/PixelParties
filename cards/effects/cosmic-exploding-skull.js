'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Cosmic Exploding Skull"  (W78d)
//  Creature (Summoning Magic Lv1, 1 HP)
//
//  „When this Creature is defeated, defeat all other Creatures on the board. Negate this effect if the corresponding Hero doesn't have a Spell School Ability except "Summoning Magic"."
//  (Kartentext 25.10.: „defeat all other Creatures on the board" — vorher „delete all other Creatures the turn player controls".)
//
//  ── AUSLEGUNG ───────────────────────────────────────────────────────────
//  • Auslöser: der eigene Tod (`onCreatureDeath`, Selbsttest über `instId`, Muster Golden Exploding Skull) — gleich, wodurch die Creature fällt.
//  • „corresponding Hero": der Held, in dessen Support Zone der Totenschädel lag (Brettseite + `heroIdx` der Instanz). Er braucht mindestens EINE Zauberschul-Ability außer Summoning Magic
//    (`SPELL_SCHOOL_ABILITIES` ohne Summoning Magic, dieselbe zentrale Liste wie Cosmic Skeleton; Fighting und Nutz-Abilities zählen nicht) — egal auf welcher Stufe; ist der Held besiegt,
//    zählt, was in seinen Ability Zones liegt. Sind seine Abilities hart negiert (Stufen 0, `heroAbilityLevelsBlanked`), gilt er als ohne Schul-Ability. Sonst ist der Effekt NEGIERT (nichts geschieht,
//    Meldung im Protokoll).
//  • „defeat all other Creatures on the board": ALLE anderen offenen Creatures beider Seiten (Tokens eingeschlossen, auch weitere Totenschädel — deren eigener Auslöser findet dann nichts mehr).
//    „Defeat" = `actionDestroyCard` mit dem Schädel als Quelle: Schutz (Cardinal Beasts, Rettungsfenster, Immunitäten) wirkt wie bei jedem Besiegen, die Tode zählen EIN Sterbe-Ereignis
//    (`_mitNiederlagenSammler`: Sammel-Fenster und Hand-Reaktionen sehen alle Opfer zusammen).
//
//  ── Bild und Klang ─────────────────────────────────────────────────────
//  `cosmic_explosion` (Client, Pixelart) auf der Zone des Schädels: lilane Dimensionsexplosion — ein Riss im Raum (violette Zacken mit hellem Kern), Stoßringe, Sternenstaub, Wirbel —
//  dazu `play_screen_shake` (heavy). Danach fallen die übrigen Creatures.
// ═══════════════════════════════════════════

const { hasCardType, SPELL_SCHOOL_ABILITIES, spellSchoolAbilitiesOn } = require('./_hooks');

const CARD_NAME = 'Cosmic Exploding Skull';
const VALID_SCHOOLS = SPELL_SCHOOL_ABILITIES.filter(s => s !== 'Summoning Magic');
const BOOM_MS = 1000;       // Länge der Explosion (deckt sich mit `cosmic_explosion` im Client)
const VOR_MS = 520;         // die Creatures fallen, wenn der Riss aufreißt

/** Hat der entsprechende Held eine Zauberschul-Ability außer Summoning Magic? */
function hatSchulAbility(engine, seite, heroIdx) {
  const hero = engine.gs.players[seite]?.heroes?.[heroIdx];
  if (!hero?.name || hero.hp <= 0) return false;                          // wie Cosmic Skeleton: der Held muss am Leben sein
  if (engine.heroAbilityLevelsBlanked?.(seite, heroIdx)) return false;
  return spellSchoolAbilitiesOn(engine.gs.players[seite]?.abilityZones?.[heroIdx] || [], VALID_SCHOOLS).length > 0;
}

module.exports = {
  spellVisual: { impact: { type: 'cosmic_explosion' }, impactMs: 400 },

  // „defeat all other Creatures on the board": trifft 2+ Ziele in EINEM Schlag, aber ohne Schaden (Besiegen) — von Hand als AoE deklarieren (CARD_API ⑦).
  hitsMultipleTargets: true,

  activeIn: ['support'],

  cpuMeta: {
    // Der Schädel WILL sterben, wenn sein Held die Schul-Ability trägt (dann räumt er das Brett) — und das lohnt, wenn die Gegenseite mehr Creatures hat als die eigene.
    preferDead: true,
    onDeathBenefit: (engine, inst) => {
      if (!engine || !inst) return 0;
      const seite = engine.physicalSide(inst);
      if (!hatSchulAbility(engine, seite, inst.heroIdx)) return 0;
      const pi = inst.controller ?? inst.owner;
      let eigene = 0, fremde = 0;
      for (const c of engine.cardInstances) {
        if (c.id === inst.id || c.zone !== 'support' || c.faceDown) continue;
        const cd = engine.getEffectiveCardData(c) || engine._getCardDB()[c.name];
        if (!cd || !hasCardType(cd, 'Creature')) continue;
        if ((c.controller ?? c.owner) === pi) eigene++; else fremde++;
      }
      return Math.max(0, (fremde - eigene) * 25);
    },
  },

  hooks: {
    onCreatureDeath: async (ctx) => {
      const engine = ctx._engine;
      const ich = ctx.card;
      const tot = ctx.creature;
      if (!engine || !ich || !tot) return;
      if ((tot.instId ?? tot.id) !== ich.id) return;                       // nur der eigene Tod

      const pi = ich.controller ?? ich.owner;
      const seite = ctx.cardHeroOwner ?? engine.physicalSide(ich);        // wie Cosmic Skeleton: Brettseite des Helden
      const heroIdx = ich.heroIdx;
      const heldName = engine.gs.players[seite]?.heroes?.[heroIdx]?.name || null;

      // Die Wirkung ist NEGIERT, wenn der entsprechende Held keine Zauberschul-Ability (außer Summoning Magic) hat.
      if (!hatSchulAbility(engine, seite, heroIdx)) {
        engine.log('cosmic_skull_negated', { player: engine.gs.players[pi]?.username, hero: heldName });
        return;
      }

      await engine.showTriggeredEffect(CARD_NAME, { playerIdx: pi });
      engine._broadcastEvent('play_zone_animation', { type: 'cosmic_explosion', owner: seite, heroIdx, zoneSlot: ich.zoneSlot, duration: BOOM_MS });
      engine._broadcastEvent('play_screen_shake', { intensity: 'heavy' });
      await engine._delay(VOR_MS);

      const opfer = engine.cardInstances.filter(c => {
        if (c.id === ich.id || c.zone !== 'support' || c.faceDown || engine.kreaturImAbgang(c)) return false;   // „im Abgang": ein zweiter Skull, dessen Tod diesen hier ausgelöst hat, ist schon besiegt
        const cd = engine.getEffectiveCardData(c) || engine._getCardDB()[c.name];
        return !!cd && hasCardType(cd, 'Creature');
      });
      const quelle = { name: CARD_NAME, owner: pi, controller: pi, cardType: 'Creature', cardInstance: ich, heroIdx, heroOwner: seite };
      // „Would affect more than 1 target" (Rook of Kings [B]): das Brett-Fenster wie bei jedem Flächenschlag.
      await engine._checkPostTargetBoardReactions(opfer.map(i => engine.kreaturZiel(i)), quelle, { dealsDamage: false });
      // Die Opfer stehen jetzt fest: keine von ihnen darf als Opfer einer Rettung dienen (Pythia).
      await engine.mitTodgeweihten(opfer, () => engine.mitSchutzVorab(opfer, quelle, () => engine._mitNiederlagenSammler(async () => {
        // Zerstörungs-Klammer wie Giant Exploding Skull/Troop Annihilation: „all other Creatures" fallen in EINEM Schlag
        // (Als Ruling Al 26.10.: The Nornstellar legt bei gleichzeitigem Tod keine Karte auf den Stack — er erkennt das an der Klammer).
        // Enhanced Guard Dog zählt die Karten seiner Seite (`jeSeite`) und negiert dann den ganzen Schlag.
        const negiertVor = engine.zerstoerungenNegiert;
        engine.beginDestroyScope(opfer.length, null, { jeSeite: opfer });
        try {
          for (const c of engine.zerstoerReihenfolge(opfer, pi)) {
            if (engine.zerstoerungenNegiert > negiertVor) break;
            // Fiel inzwischen (anderer Schädel): auch durch Schaden (z. B. der Blast eines Exploding Skull) ist die Kreatur nur aus `cardInstances` ausgetragen, ihre `zone` bleibt 'support'
            // — ohne die zweite Prüfung käme sie ein zweites Mal in die Ablage.
            if (c.zone !== 'support' || !engine.cardInstances.includes(c)) continue;
            await engine.actionDestroyCard(quelle, c, { sourceOwner: pi, sourceName: CARD_NAME, fireCreatureDeath: true });
          }
        } finally { engine.endDestroyScope(); }
      })));
      engine.log('cosmic_skull_blast', { player: engine.gs.players[pi]?.username, hero: heldName, defeated: opfer.length });
      engine.sync();
      await engine._delay(Math.max(0, BOOM_MS - VOR_MS));
    },
  },
};
