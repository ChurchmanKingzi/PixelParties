// ═══════════════════════════════════════════
//  CARD EFFECT: "Chain Lightning"
//  Spell (Destruction Magic Lv3) — Opponent
//  must choose 3 targets (heroes first).
//  200/150/100 chain lightning damage.
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');
const { kettenblitz } = require('./_kettenblitz-shared');   // v1333

module.exports = {
  // ★ Welle 12 (B-06, Al: „Eine Karte, deren Effekt komplett nutzlos wäre, ist nicht spielbar."): trifft NUR den Gegner — gegen den durch die
  // Erste-Runden-Immunität geschützten Spieler unspielbar (Karte bleibt auf der Hand, keine Aktion/Kosten; `engine.ersterZugGeschuetzt`).
  blockedByFirstTurnProtection: true,
  // ★ Als Ruling (Al 26.10., Flame Avalanche: „Am besten gleich die Karten ganz sperren statt den Schaden fizzeln zu lassen"): die Karte richtet NUR Schaden an Zielen des Gegners an —
  // unter der Schadenssperre (`ps.damageLocked`) unspielbar (Karte bleibt auf der Hand, keine Aktion/Kosten; Sperr-Stutzen `engine._cardBlockedBySearchLock`).
  blockedByDamageLock: true,
  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  // ★ W75b (Al: „Nein, Bartas darf mit Chain Lightning keine Extra-Ziele treffen."): die Zahl der Ziele legt der Kartentext fest („3 targets … consecutively, or as many as possible"),
  // auch wenn der Gegner nur 1 Ziel hat und deshalb nur 1 getroffen wird. Bartas bietet daher keinen Zweitwurf an (generisches Merkmal `fixedTargetCount`, kein Namens-Sonderfall).
  // NICHT `neverMultiTarget`: die Karte trifft bis zu 3 Ziele, nur eben nie mehr als vom Text vorgegeben.
  fixedTargetCount: true,
  // Turn-1 shielded opponent makes every bolt fizzle (opponent picks the
  // targets and they're all immune). The CPU has no `getValidTargets` to
  // reason about, so flag it explicitly here.
  firstTurnSafe: false,

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = ctx.gameState;
      const pi = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;
      // Skill Test (mehrere Gegner): der Wirker wählt, wen er trifft.
      if (gs.skillTest && engine._stChooseOpponent) await engine._stChooseOpponent(pi, 'Chain Lightning', 'Choose the player you want to strike with the lightning.');
      const oppIdx = engine.opponentOf(pi);
      const cardDB = engine._getCardDB();
      const damages = [200, 150, 100];

      // Stream card to opponent (W64b: zentral über den Auftritts-Puffer — das eigene card_reveal zeigte die Karte doppelt)
      engine.commitAppearance();
      await engine._delay(200);

      // Build all opponent targets
      const targets = [];
      // Kontrolle statt Seite (Styx 28.9.); IDs/owner bleiben physisch.
      for (const { physOwner, heroIdx: hi, hero } of engine.heroesControlledBy(oppIdx)) {
        if (!hero?.name || hero.hp <= 0) continue;
        targets.push({ id: `hero-${physOwner}-${hi}`, type: 'hero', owner: physOwner, heroIdx: hi, cardName: hero.name });
      }
      for (const inst of engine.cardInstances) {
        if ((inst.controller ?? inst.owner) !== oppIdx || inst.zone !== 'support' || inst.faceDown) continue;
        const cd = inst.counters?._cardDataOverride || cardDB[inst.name]; // token-override-aware (Biomancy Token — Als AoE-Report)
        if (!cd || !engine.isChoosableAsCreature(inst, cd)) continue;   // Puppets: „can still be chosen like" eine Creature
        if (hasCardType(cd, 'Creature') && (inst.counters?.currentHp ?? 1) <= 0) continue;
        const seite = engine.physicalSide(inst);
        targets.push({ id: `equip-${seite}-${inst.heroIdx}-${inst.zoneSlot}`, type: 'equip', owner: seite, heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot, cardName: inst.name, cardInstance: inst });
      }
      if (targets.length === 0) return;

      // ── Ida single-target override ──
      // Flag belongs to the Hero PERFORMING the cast — use
      // cardHeroOwner (board side), not cardOwner (the caster).
      // Under Love Shot the caster casts through an opp-side Hero;
      // we must read the opp-side flag, not the caster's same-slot
      // Hero. cardHeroOwner falls back to cardOwner for normal
      // casts, so this stays correct outside Love Shot too.
      const heroFlags = ctx._engine.heroFlagsLive(ctx.cardHeroOwner, heroIdx);
      if (heroFlags?.forcesSingleTarget) {
        // Opponent picks only 1 target, only the first hit (200) applies
        const selected = await engine.promptEffectTarget(oppIdx, targets, {
          maxTotal: 1,   // Einfachauswahl: ein Klick TAUSCHT das Ziel
          title: 'Chain Lightning (Single Target)',
          description: 'Choose 1 target to take 200 damage.',
          confirmLabel: '⚡ Accept (200)',
          confirmClass: 'btn-danger',
          cancellable: false,   // pflichtwahl: der GEGNER wählt, die Karte ist gespielt
          exclusiveTypes: true,
          maxPerType: { hero: 1, equip: 1 },
          damage: 200, damageType: 'destruction_spell', sourceOwner: pi,   // für die CPU-Verteilung auf eigene Ziele (`_cpu-eigenschaden.js`)
        });
        if (!selected || selected.length === 0) return;

        const tgt = targets.find(t => t.id === selected[0]);
        if (!tgt) return;
        // v1333: auch der Einzelblitz gilt als Wahl dieses Ziels (Umleitung).
        await kettenblitz(engine, {
          quelle: { name: 'Chain Lightning', owner: pi, heroIdx, heroOwner: ctx.cardHeroOwner ?? pi }, zone: 'hand',   // Als Befund 29.9.: Brettseite des Wirkers
          ziele: [tgt], alleZiele: targets, schaden: [200], typ: 'destruction_spell',
          start: { owner: ctx.cardHeroOwner ?? pi, heroIdx, zoneSlot: -1 },   // Als Befund 29.9.: Brettseite des Wirkers
        });
        engine.sync();
        return;
      }

      // Prompt opponent to pick targets (heroes first)
      const selectedTargets = await engine.promptChainTargets(oppIdx, targets, damages, {
        title: 'Chain Lightning',
        heroesFirst: true,
        sourceOwner: pi, damageType: 'destruction_spell',   // für die CPU-Verteilung auf eigene Ziele (`_cpu-eigenschaden.js`)
      });

      if (selectedTargets.length === 0) return;

      // Pre-damage post-target hand-reaction window — single
      // consolidated prompt for Sculpture Guards / Spectral Armor.
      // A full-negate reaction (Storm Ring / Invisibility Cloak) bails
      // the whole Spell here — no bolts, no damage, no side effects.
      const _negR = await engine.preDamageMultiTargetWindow(
        { name: 'Chain Lightning', owner: pi, heroIdx: ctx.cardHeroIdx, heroOwner: ctx.cardHeroOwner ?? pi },   // Als Befund 29.9.: Brettseite des Wirkers
        selectedTargets, { gewaehltVon: oppIdx },
      );
      if (_negR?.effectNegated) return;

      // ★ v1333: Trefferschleife im geteilten Modul (`_kettenblitz-shared`):
      // Flaechenklammer (Interference, Deepsea Idol), Abbruch bei Negation
      // (Frost Rune, v1324/v1325) — und NEU: jeder einzelne Blitz gilt als
      // Wahl seines Ziels, Umleiter (Empty Armor & Co.) sehen ihn.
      await kettenblitz(engine, {
        quelle: { name: 'Chain Lightning', owner: pi, heroIdx: ctx.cardHeroIdx, heroOwner: ctx.cardHeroOwner ?? pi }, zone: 'hand',   // Als Befund 29.9.: Brettseite des Wirkers
        ziele: selectedTargets, alleZiele: targets, schaden: damages, typ: 'destruction_spell',
        start: { owner: ctx.cardHeroOwner ?? pi, heroIdx: ctx.cardHeroIdx, zoneSlot: -1 },   // Als Befund 29.9.: Brettseite des Wirkers
      });
    },
  },
};
