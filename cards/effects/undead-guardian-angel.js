// ═══════════════════════════════════════════
//  CARD EFFECT: "Undead Guardian Angel"
//  Creature (Normal, Lv 2, 150 HP, Summoning Magic) — PP MBS1
//
//  „When this Creature is summoned by the effect of Necromancy, it gains the following effect: The next time the corresponding Hero would be defeated while this Creature is in its Support
//   Zone, heal its HP completely instead, and if you do, this Creature loses this effect. This effect is not negated by the effect of Necromancy."
//  (18.12.2026: Level 3 → 2, HP → 150.)
//
//  ── Auslegung ───────────────────────────────────────────────────────────
//  • „Summoned by the effect of Necromancy": Necromancy stempelt die Instanz mit `counters._summonedByNecromancy` (und dem Wirtshelden). Nur DIESE Instanz trägt den Effekt; ein Beschwören von der Hand oder
//    über andere Wege (Raise the Minions …) gibt ihn nicht. Der Stempel stirbt mit der Instanz.
//  • Der Effekt ist ein BONUS-LEBEN des Helden, das an der Kreatur hängt (Spielgestalter 19.12.2026): gilt NUR, solange diese Kreatur lebt und in der Support Zone des Helden steht. Verlässt sie das Brett
//    (Tod, Bounce, Opfer …), ist es weg — es gibt keine Marke am Helden, die bleiben könnte.
//  • „The corresponding Hero": der Held, in dessen Spalte die Kreatur steht (Brettseite + Heldenplatz). Fällt ein anderer Held, geschieht nichts.
//  • „The next time … would be defeated": Hook `onHeroKO` (Schaden, Zerstören, jeder Weg des Besiegens), VOR der Niederlage-Abwicklung — wie Guardian Angel: HP auf 1, dann VOLLE Heilung über
//    `actionHealHero` (Overheal Shock / Inverted Centaur wandeln sie in Schaden um und der Held fällt trotzdem). Der Effekt ist mit dem Auslösen verbraucht (`counters._ugaVerbraucht`, vor der Heilung gesetzt:
//    keine Endlosschleife); danach ist die Kreatur eine gewöhnliche 150-HP-Kreatur. Hat ein anderer Retter (Guardian Angel, Extra-Leben) den Helden schon gerettet, bleibt der Effekt liegen.
//  • „Not negated by the effect of Necromancy": `bypassNecromancyNegation` — Necromancy negiert diese Kreatur gar nicht. Andere Negation/Frost/Betäubung legt den Effekt still (Ruhen), er bleibt dann liegen.
//  • Bilder (Spielgestalter 19.12.2026, DUNKLE Nekromantie): bei der Beschwörung per Necromancy `undead_bonus_life` auf dem Helden (das untote Bonus-Leben), bei der Rettung `undead_guardian_revival` (statt Engel/Heilig).
// ═══════════════════════════════════════════

const CARD_NAME = 'Undead Guardian Angel';
const BONUS_MS = 1700;          // `undead_bonus_life` im Client (Beschwörung per Necromancy)
const REVIVE_MS = 2100;         // `undead_guardian_revival` im Client
const REVIVE_HEAL_MS = 1250;    // Blitz der Wiederkehr: ab hier wirkt die Heilung

module.exports = {
  activeIn: ['support'],
  einsatzDauerHooks: ['onHeroKO'],   // gehört zum On-Summon-Effekt (it gains the following effect): wirkt auch an Soul Shard Sah weiter
  todErsatz: true,   // „would be defeated … instead": vor allen anderen Zuhörern, der Held gilt nicht als besiegt
  // „This effect is not negated by the effect of Necromancy." (Skript-Vertrag von necromancy.js: keine Negation bei der Beschwörung)
  bypassNecromancyNegation: true,
  // Der Held ist beim KO schon tot: der Hook muss trotzdem laufen (die Kreatur bleibt in der Zone eines gefallenen Helden stehen).
  bypassDeadHeroFilter: true,

  hooks: {
    /** Beschwörung per Necromancy: der Held zeigt sein untotes BONUS-LEBEN (dunkle Nekromantie: Runenkreis, Herz mit Schädel steigt auf und sinkt in die Brust). */
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const inst = ctx.card;
      if (!inst || ctx.playedCard?.id !== inst.id || !ctx._summonedByNecromancy || inst.zone !== 'support') return;
      engine._broadcastEvent('play_zone_animation', { type: 'undead_bonus_life', owner: engine.physicalSide(inst), heroIdx: inst.heroIdx, zoneSlot: -1, duration: BONUS_MS });
      engine.log('undead_guardian_angel_bonus', { creature: inst.name, heroIdx: inst.heroIdx });
      await engine._delay(BONUS_MS);
    },

    onHeroKO: async (ctx) => {
      const engine = ctx._engine;
      const inst = ctx.card;
      const hero = ctx.hero;
      if (!inst || !hero || inst.zone !== 'support' || inst.faceDown) return;
      if (ctx._ohneErsatz) return;   // Midnight Assault: die Niederlage lässt sich nicht verhindern
      const c = inst.counters || {};
      if (!c._summonedByNecromancy || c._ugaVerbraucht) return;         // nur die von Necromancy beschworene Instanz, nur einmal
      if (engine.isCardPassiveDormant?.(inst)) return;                  // gefroren/betäubt/negiert (nicht durch Necromancy): ruht
      if (!((c.currentHp ?? 1) > 0)) return;                            // die Kreatur lebt nicht mehr
      if (hero.hp > 0) return;                                          // schon gerettet (Guardian Angel, Extra-Leben …)
      const gs = engine.gs;
      // „corresponding Hero": der Held der Spalte dieser Kreatur.
      const seite = engine.physicalSide(inst);
      if (gs.players[seite]?.heroes?.[inst.heroIdx] !== hero) return;

      c._ugaVerbraucht = true;                                          // verbraucht, BEVOR geheilt wird (kein zweites Auslösen, keine Schleife mit Overheal Shock)
      await engine.showTriggeredEffect(CARD_NAME, { playerIdx: inst.controller ?? inst.owner });
      hero.hp = 1;   // engine-direkt-ok: Todes-Ersetzung durch eine Karte in der Spalte des Helden (wie Guardian Angel); die volle Heilung danach läuft über `actionHealHero`
      engine.sync();
      // Dunkle Nekromantie statt Engel: Runen, Dunkelfeuer-Säule, kreisende Schädel — der Blitz der Wiederkehr fällt bei `REVIVE_HEAL_MS`, dort wirkt die Heilung.
      engine._broadcastEvent('play_zone_animation', { type: 'undead_guardian_revival', owner: seite, heroIdx: inst.heroIdx, zoneSlot: -1, duration: REVIVE_MS });
      await engine._delay(REVIVE_HEAL_MS);
      const maxHp = hero.maxHp || 400;
      await engine.actionHealHero({ name: CARD_NAME, owner: inst.controller ?? inst.owner, heroIdx: inst.heroIdx }, hero, maxHp - 1);
      engine.log('undead_guardian_angel', { hero: hero.name, healed: hero.hp > 0 });
      engine.sync();
      await engine._delay(REVIVE_MS - REVIVE_HEAL_MS);                  // die Animation klingt aus
    },
  },

  _test: { CARD_NAME },
};
