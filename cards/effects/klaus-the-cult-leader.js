// ═══════════════════════════════════════════
//  CARD EFFECT: "Klaus, the Cult Leader"
//  Hero (400 HP, 40 ATK — Decay Magic + Summoning
//  Magic starting abilities)
//
//  When Klaus casts a Decay Spell, he may
//  immediately PLACE a Creature from his hand
//  whose level is LOWER than that Spell's onto
//  one of his free Support Zones.
//
//  Key detail (per spec): the effect PLACES the
//  Creature rather than summoning it. That means
//  Klaus does NOT need Summoning Magic levels
//  ≥ the Creature's level — `actionPlaceCreature`
//  bypasses the spell-school / level requirement
//  check, so a Lv0/1 Klaus can drop a higher-tier
//  Creature off the back of any Decay Spell.
//
//  The placement is also marked as a placement
//  (`isPlacement: 1`). Welle 10 (Q47): jede Platzierung
//  zaehlt als Beschwoerung (`_creaturesSummonedThisTurn`),
//  auch diese. Die Kreatur kann von Clausss (oder jedem
//  "not summoned this turn"-Gate) erst in einem spaeteren
//  Zug geopfert werden, da `inst.turnPlayed = gs.turn`
//  vom Platzierungs-Helfer gesetzt wird.
// ═══════════════════════════════════════════

const { isSummonablePileCreature, hasCardType } = require('./_hooks');
const { frostStumm } = require('./_hooks');   // Frost unter Chilly Dog negiert nicht

const CARD_NAME = 'Klaus, the Cult Leader';

module.exports = {
  trefferHooks: ['afterSpellResolved'],   // gelten mit dem Stand VOR dem Treffer (Entscheidung 65, `engine._schlagBeginn`)
  /**
   * Held-Vertrag (wie Rafflesia): Klaus zieht Decay + Summoning Magic
   * zu sich — sein Platzierungs-Trigger (Decay-Cast → Kreatur aus der
   * Hand) und die Double-School-Spells des Mischief-Kerns (Chilly
   * Wizard, Banner Bearer: Decay 2 + Summoning 2) hängen daran. Die
   * gelernten abilityPriors aus dünnen Verlust-Datensätzen drückten
   * genau diese Attaches ins Negative (Korrelation "langes Setup →
   * verlor gegen Rush"), womit der Pilot den Deck-Kern aushungerte.
   * Bonus deckelt bei Schulstufe 2 — darüber ist der Slot wertvoller
   * für Necromancy/Toughness.
   */
  cpuAbilityAttachBonus(engine, pi, heroIdx, abilityName) {
    if (abilityName !== 'Decay Magic' && abilityName !== 'Summoning Magic') return 0;
    try {
      const school = abilityName === 'Decay Magic' ? 'Decay Magic' : 'Summoning Magic';
      const zones = engine.gs.players[pi]?.abilityZones?.[heroIdx];
      const lvl = engine.countAbilitiesForSchool ? engine.countAbilitiesForSchool(school, zones) : 0;
      return lvl >= 2 ? 0 : 200;
    } catch { return 200; }
  },


  activeIn: ['hero'],

  hooks: {
    afterSpellPrevented: (ctx) => module.exports.hooks.afterSpellResolved(ctx),   // negiert ist benutzt (`_action-shared.js`)
    afterSpellResolved: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;

      // Trigger only when Klaus himself was the caster.
      if (ctx.casterIdx !== pi || ctx.heroIdx !== heroIdx) return;
      // Kontrolle statt Seite (Styx 28.9.): physische Seite des Helden —
      // `heroOwner` (falls gemeldet) = Reihe, in die `heroIdx` zeigt.
      const feld = ctx.cardHeroOwner ?? pi;
      if (ctx.heroOwner != null && ctx.heroOwner !== feld) return;

      // Spell must be Decay Magic. Match either school1 or school2 so
      // future multi-school Decay Spells (if any) still count.
      const spellData = ctx.spellCardData;
      if (!spellData) return;
      if (spellData.spellSchool1 !== 'Decay Magic'
          && spellData.spellSchool2 !== 'Decay Magic') return;

      const ps = gs.players[pi];
      const fs = gs.players[feld];   // Kontrolle statt Seite (Styx 28.9.): physische Seite des Helden
      const hero = fs?.heroes?.[heroIdx];
      if (!hero?.name || hero.hp <= 0) return;
      // Frozen / Stunned / Negated Klaus can't trigger his own bonus.
      // Bound is fine — bound only blocks Actions, this is a passive
      // trigger off a Spell's resolution.
      if (!ctx.schlagStand && (frostStumm(ctx._engine, hero) || hero.statuses?.stunned || hero.statuses?.negated)) return;

      // Need a free Support Zone on Klaus — W63a (Al, 22.10.2026): oder, mit Alice-Teilung, die Zone einer GLEICHNAMIGEN Creature (je Karte unten geprueft;
      // geteilte Zone zuerst, dann die erste leere: `engine.beschwoerZonenFuer`).
      const zonenFuer = (name) => engine.beschwoerZonenFuer(pi, name, { seite: feld, heroIdx, nurBasis: true, namedHeroesOnly: true, platzAus: 'hand' });   // PLATZIER-REGEL (engine.platzierbar): Pflichtkosten und Beschränkungen der Creature gelten

      // Eligible Creatures: in hand, type Creature, level < spell level.
      const cardDB = engine._getCardDB();
      // ★ 16.12.2026: die WIRKSAME Stufe des gewirkten Spells (Castle of the Light Brigade & Co.), nicht die gedruckte.
      const spellLevel = engine.gewirkteSpellStufe(ctx.spellName, spellData, pi, ctx.heroIdx ?? ctx.cardHeroIdx);
      if (spellLevel <= 0) return; // Lv0 spell -> nothing qualifies.
      const seen = new Set();
      const eligible = [];
      // ★ 12.11. (Al: „Effekte, die Karten aus der Hand benutzen, auch aus der Extra-Hand“): erst die Hand (je Handindex), dann Crestinas Vorrat.
      const handKopien = engine.handUndVorratListe(pi);
      const handLaenge = (ps.hand || []).length;
      for (let i = 0; i < handKopien.length; i++) {
        const cn = handKopien[i];
        if (seen.has(cn)) continue;
        seen.add(cn);
        const cd = cardDB[cn];
        if (!cd || !isSummonablePileCreature(cd)) continue;
        // Effective level (Whoolmoth-style reducers, per-slot offsets).
        const lvl = engine.effectiveCardLevel(cd, pi, i < handLaenge ? { handIdx: i } : {});
        if (lvl >= spellLevel) continue;
        if (zonenFuer(cn).length === 0) continue;   // W63a: frei oder (Alice) geteilt
        eligible.push(cn);
      }
      if (eligible.length === 0) return;

      const picked = await engine.promptGeneric(pi, {
        type: 'cardGallery',
        cards: eligible.map(cn => ({ name: cn, source: 'hand' })),
        title: CARD_NAME,
        description: `Place a Creature from your hand (level below ${spellLevel}) onto ${hero.name}.`,
        cancellable: true,
      });
      if (!picked || picked.cancelled || !picked.cardName) return;

      const chosenName = picked.cardName;
      // Re-verify hand presence — async prompt could have shifted state.
      if (!engine._rxQuelleFuer(ps, chosenName)) return;   // Hand oder Crestinas Vorrat
      // Re-verify free slot.
      const slotNow = await engine.platzAmHeldWaehlen(pi, feld, heroIdx, zonenFuer(chosenName).map(z => z.slotIdx), chosenName, CARD_NAME);
      if (slotNow < 0) return;

      // PLACE — bypasses summon level / school requirement. The helper
      // pulls the card out of hand, drops it into the slot, marks
      // `isPlacement` and stamps `turnPlayed`. `countAsSummon: false`
      // keeps the per-turn summon tally clean.
      const res = await engine.heldPlatziert(feld, heroIdx, () => engine.actionPlaceCreature(chosenName, pi, heroIdx, slotNow, {
        source: 'hand',
        sourceName: CARD_NAME,
        countAsSummon: false,
        animationType: 'summon',
        ...(feld !== pi ? { heldSeite: feld } : {}),   // Kontrolle statt Seite (Styx 28.9.)
      }));
      if (!res?.inst) return;

      engine.log('klaus_place', {
        player: ps.username, hero: hero.name,
        spell: spellData.name, spellLevel,
        placed: chosenName,
      });
      engine.sync();
    },
  },
};
