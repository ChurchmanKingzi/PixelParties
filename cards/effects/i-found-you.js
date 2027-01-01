// ═══════════════════════════════════════════
//  CARD EFFECT: "I Found You!"
//  Attack (Fighting Lv0, Normal)
//
//  „Pick a random card from your opponent's hand and discard it. If it was an Attack, Spell or Creature,
//   choose a target and deal damage equal to the user's Attack stat to it. If it was an Artifact or Potion,
//   add it to your hand. If it was an Ability, you may attach it to the user as an additional attachment.
//   If your opponent has 6 or more cards in their hand when you use this Attack, this counts as an
//   additional Action."
//
//  ── Ablauf ───────────────────────────────────────────────────────────────
//  1. Zufällige Gegnerkarte (Math.random, wie bei Great Detective Doq) → `actionDiscardHandCard` (Quelle =
//     diese Karte, `sourceOwner` = Spieler: Erste-Runden-Schutz, Hand-Interaktions-Fenster). Kein Abwurf
//     (Schutz, Negierung) → es geschieht nichts weiter. Eine leere Gegnerhand: gespielt, ohne Wirkung.
//  2. Die Folgen hängen am TYP der abgeworfenen Karte, unabhängig voneinander in Textreihenfolge
//     (eine „Artifact Creature" löst also Schaden UND Hand-Zugang aus):
//     • Attack / Spell / Creature → Zielwahl (nicht abbrechbar — der Abwurf ist verbindlich) und Schaden in Höhe
//       des AKTUELLEN Angriffswerts des Anwenders (wie Thieving Strike).
//     • Artifact / Potion → aus der Ablage auf die Hand: zuerst in die Ablage, DANN Flug von dort zur Hand
//       (`addCardFromDiscardToHand`; die Hand rückt schon während des Flugs auf). Gesperrt (Hand-Sperre,
//       Such-Sperre Ablage) → bleibt in der Ablage.
//     • Ability → zuerst in die Ablage, dann („you may") Flug von dort in eine Ability Zone des Anwenders als
//       ZUSÄTZLICHE Anlage (verbraucht das Anlegen des Helden nicht). Abgelehnt/nicht möglich/Resistance →
//       bleibt in der Ablage. Die Karte gehört weiter dem Gegner (`originalOwner`): sie geht später in SEINE Stapel.
//     • Alles andere (Hero, Ascended Hero, Area …) → liegt einfach wirkungslos in der Ablage.
//  3. „counts as an additional Action": `inherentAction` als Funktion — gelesen VOR dem Spielen, also zählt die
//     Handgröße des Gegners beim Ausspielen (`cpuMeta.optionalInherent`: auch darunter als normale Aktion spielbar).
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');
const { folgetreffer } = require('./_second-target-shared');

const { gegnerHandGesperrt } = require('./_gegnerhand-sperre');   // Slow, Spreading Rumor, At the Source of the Light

const CARD_NAME = 'I Found You!';
const SCHWELLE = 6;
const FLUG_MS = 700;

/** Liegt `name` gerade OBEN auf einer Ablage (Gegner zuerst, sonst die eigene)? → Besitzer-Index oder -1. Ein Abwurf-Hook kann die Karte umgeleitet haben. */
function ablageBesitzer(engine, oi, pi, name) {
  for (const idx of [oi, pi]) {
    const pile = engine.gs.players[idx]?.discardPile || [];
    if (pile[pile.length - 1] === name) return idx;
  }
  for (const idx of [oi, pi]) {
    if ((engine.gs.players[idx]?.discardPile || []).includes(name)) return idx;
  }
  return -1;
}

module.exports = {
  // „If your opponent has 6 or more cards in their hand when you use this Attack": Stand beim Ausspielen.
  inherentAction(gs, pi, heroIdx, engine) {
    const eng = engine || gs._engineRef;
    const oi = eng ? eng.opponentOf(pi) : (pi === 0 ? 1 : 0);
    return (gs.players[oi]?.hand?.length || 0) >= SCHWELLE;
  },
  cpuMeta: { optionalInherent: true },
  // Leere Gegnerhand oder Sperre (Slow …): die ganze Karte hängt an der Gegnerhand
  spellPlayCondition: (gs, pi, engine) => !gegnerHandGesperrt(gs, pi) && (!engine || (gs.players[engine.opponentOf(pi)]?.hand || []).length > 0),

  // Kein `stealsOpponentCards`: unter Boris bleibt die Karte spielbar (Abwurf, Schaden, Ability anlegen), nur ein abgeworfenes Artifact/eine Potion des Gegners bleibt in der Ablage
  // (wie bei Bad Birthday Girl Cecilia).

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const oi = engine.opponentOf(pi);
      const ps = gs.players[pi];
      const ops = gs.players[oi];
      const heroIdx = ctx.cardHeroIdx;
      const heroSeite = ctx.cardHeroOwner ?? pi;
      const hero = ctx.attachedHero || gs.players[heroSeite]?.heroes?.[heroIdx];
      if (!ps || !ops || !hero?.name || hero.hp <= 0) return;

      // Weiteres Ziel derselben Attack (Andras, Definitely not Andras): nur der Treffer, keine zweite Zufallskarte
      if (folgetreffer(ctx)) return schaden(ctx, engine, pi, heroSeite, heroIdx);

      // ── 1. Zufällige Karte aus der Gegnerhand → Ablage ──
      if ((ops.hand || []).length === 0) { engine.log('i_found_you_empty', { player: ps.username }); return; }
      if (await engine.fremdAbwurfEntfaellt(oi, 1, { source: CARD_NAME, sourceOwner: pi })) return;   // Ambush the Scout bzw. Boris verzichtet: nichts abgeworfen, nichts gefunden
      const hand = ops.hand || [];   // nach dem Fenster: dort gespielte Karten sind keine Handkarten mehr
      const handIdx = Math.floor(Math.random() * hand.length);
      const name = hand[handIdx];
      if (!name) return;
      const abgeworfen = await engine.actionDiscardHandCard(oi, name, handIdx, { source: CARD_NAME, sourceOwner: pi, _skipHandInteractionCheck: true, _borisGefragt: true });
      if (!abgeworfen) return;
      engine.log('i_found_you', { player: ps.username, card: name });
      engine.sync();
      await engine._delay(500);

      const cd = engine._getCardDB()[name];
      if (!cd) return;

      // Divine Gift of Time geht vor (Spielgestalter 23.12.2026): rettet der Besitzer der Ablage die Karte, ist sie für diesen Effekt weg (der Schaden bleibt).
      const time = require('./_loader').loadCardEffect('Divine Gift of Time');
      let gerettet = false;
      for (const s of [oi, pi]) if ((await time?.jetztFragen?.(engine, s) || []).includes(name)) gerettet = true;

      // ── 2a. Attack / Spell / Creature → Schaden ──
      if (hasCardType(cd, 'Attack') || hasCardType(cd, 'Spell') || hasCardType(cd, 'Creature')) {
        await schaden(ctx, engine, pi, heroSeite, heroIdx);
      }

      // ── 2b. Artifact / Potion → Ablage → Hand ──
      if (!gerettet && (hasCardType(cd, 'Artifact') || hasCardType(cd, 'Potion'))) {
        const von = ablageBesitzer(engine, oi, pi, name);
        if (von >= 0 && von !== pi && engine.borisHidesOpponentSide(pi)) await engine.borisGreiftEin(pi, { art: 'hand', quelle: CARD_NAME });
        else if (von >= 0 && !engine.handZugangGesperrt(pi) && !engine._isSearchBlocked(pi, { stapelBesitzer: von }, 'discard')) {
          const toHandIdx = (ps.hand || []).length;
          engine._broadcastEvent('play_pile_transfer', {
            fromOwner: von, toOwner: pi, cardName: name, from: 'discard', to: 'hand',
            toHandIdx, finalHandSize: toHandIdx + 1,
          });
          // Zustand sofort (die Hand rückt schon während des Flugs auf), erst danach die Flugzeit abwarten.
          const inst = await engine.addCardFromDiscardToHand(pi, name, von, { source: CARD_NAME });
          engine.sync();
          if (inst) await engine._delay(FLUG_MS);
        }
      }

      // ── 2c. Ability → Ablage → Ability Zone des Anwenders (zusätzliche Anlage) ──
      if (!gerettet && hasCardType(cd, 'Ability')) {
        await anlegen(ctx, engine, pi, oi, heroSeite, heroIdx, name);
      }
    },
  },

};

/** „Choose a target and deal damage equal to the user's Attack stat to it" — Ablauf wie Thieving Strike, nicht abbrechbar. */
async function schaden(ctx, engine, pi, heroSeite, heroIdx) {
  const gs = engine.gs;
  const hero = ctx.attachedHero || gs.players[heroSeite]?.heroes?.[heroIdx];
  if (!hero?.name || hero.hp <= 0) return;
  const atk = hero.atk || 0;
  const target = await ctx.promptDamageTarget({
    side: 'any',
    types: ['hero', 'creature'],
    damageType: 'attack',
    baseDamage: atk,
    title: CARD_NAME,
    description: `Deal ${atk} damage (current ATK) to a target.`,
    confirmLabel: `🔍 Found you! (${atk})`,
    confirmClass: 'btn-danger',
    cancellable: false,   // pflichtwahl: der Abwurf ist schon geschehen (auch ohne wählbares Ziel ist die Karte dann gespielt)
    condition: (t) => !(t.type === 'hero' && t.owner === heroSeite && t.heroIdx === heroIdx),
  });
  if (!target) { delete gs._spellCancelled; return; }   // kein wählbares Ziel (Androphobia …): die Karte ist gespielt, der Abwurf gilt

  const tgtOwner = target.owner;
  const tgtHeroIdx = target.heroIdx;
  const tgtZoneSlot = target.type === 'hero' ? undefined : target.slotIdx;
  const impactSlot = target.type === 'hero' ? -1 : target.slotIdx;
  const attackSource = { name: CARD_NAME, owner: pi, heroIdx, controller: pi, heroOwner: heroSeite, usesHeroAtk: true };
  const finalDmg = await engine._fireAttackDeclare(attackSource, target, () => hero.atk || 0);

  engine._broadcastEvent('play_ram_animation', {
    sourceOwner: heroSeite, sourceHeroIdx: heroIdx,
    targetOwner: tgtOwner, targetHeroIdx: tgtHeroIdx, targetZoneSlot: tgtZoneSlot,
    cardName: hero.name, duration: 600,
  });
  await engine._delay(80);
  engine._broadcastEvent('play_zone_animation', { type: 'quick_slash', owner: tgtOwner, heroIdx: tgtHeroIdx, zoneSlot: impactSlot });
  await engine._delay(100);

  if (target.type === 'hero') {
    const tgtHero = gs.players[tgtOwner]?.heroes?.[tgtHeroIdx];
    if (tgtHero && tgtHero.hp > 0) await engine.actionDealDamage(attackSource, tgtHero, finalDmg, 'attack');
  } else if (target.type === 'equip' || target.cardInstance) {
    const inst = target.cardInstance || engine.cardInstances.find(c =>
      c.owner === tgtOwner && c.zone === 'support' && c.heroIdx === tgtHeroIdx && c.zoneSlot === target.slotIdx);
    if (inst) await engine.actionDealCreatureDamage(attackSource, inst, finalDmg, 'attack', { sourceOwner: pi, canBeNegated: true });
  }
  await engine._delay(300);
  engine.log('i_found_you_damage', { player: gs.players[pi]?.username, target: target.cardName, damage: finalDmg });
  engine.sync();
}

/** „You may attach it to the user as an additional attachment": Ablage → Ability Zone. Jede Absage/Sperre lässt die Karte in der Ablage. */
async function anlegen(ctx, engine, pi, oi, heroSeite, heroIdx, name) {
  const gs = engine.gs;
  const ps = gs.players[pi];
  const hps = gs.players[heroSeite];
  const hero = hps?.heroes?.[heroIdx];
  if (!hero?.name || hero.hp <= 0) return;
  const von = ablageBesitzer(engine, oi, pi, name);
  if (von < 0) return;
  const seitenOpt = heroSeite !== pi ? { heroOwner: heroSeite, byEffect: true } : undefined;
  if (!engine.canAttachAbilityToHero(pi, name, heroIdx, seitenOpt)) return;
  if (engine.pileOutAllowed && !engine.pileOutAllowed(von, 'discard', { sourceOwner: pi })) return;

  // „you may": Ja/Nein; bei mehreren Zonen wählt der Spieler gleich die Zone (abilityAttachTarget, abbrechbar = Nein).
  const orte = engine.abilityZielOrte(heroSeite, heroIdx, name);
  if (orte.length === 0) return;
  let wunschZone = -1, wunschSupport = -1;
  if (!engine.isCpuPlayer(pi)) {
    if (orte.length > 1 && heroSeite === pi) {
      const wahl = await engine.promptGeneric(pi, {
        type: 'abilityAttachTarget', cardName: name, eligibleHeroIdxs: [heroIdx],
        skipAbilityGiven: true,
        title: CARD_NAME,
        description: `Attach "${name}" to ${hero.name} as an additional attachment, or cancel to leave it in the discard pile.`,
        cancellable: true,
      });
      if (!wahl || wahl.cancelled || wahl.heroIdx !== heroIdx) return;
      if (typeof wahl.zoneSlot === 'number') wunschZone = wahl.zoneSlot;
      if (typeof wahl.supportSlot === 'number') wunschSupport = wahl.supportSlot;
    } else {
      const ja = await ctx.promptConfirmEffect({
        title: CARD_NAME,
        message: `Attach "${name}" to ${hero.name} as an additional attachment?`,
        showCard: name,
        confirmLabel: '🔧 Attach',
        cancelLabel: 'No',
      });
      if (!ja) return;
    }
  }
  const ort = await engine.abilityOrtWaehlen(pi, heroSeite, heroIdx, name, {
    wunschZone, wunschSupport, wunschArt: wunschSupport >= 0 ? 'support' : undefined,
  });
  if (!ort) return;

  // Resistance fängt das Anlegen per Effekt ab — die Ability bleibt in der Ablage.
  if (await engine.abilityAnlegenDurchResistanceBlockiert(pi, heroSeite, heroIdx, CARD_NAME)) {
    engine.log('i_found_you_blocked', { player: ps.username, ability: name });
    engine.sync();
    return;
  }

  // Flug Ablage → Ability Zone; gebucht wird mit der Landung.
  const vonPs = gs.players[von];
  const idx = (vonPs.discardPile || []).lastIndexOf(name);
  if (idx < 0) return;
  engine._broadcastEvent('play_pile_transfer', {
    fromOwner: von, toOwner: heroSeite, cardName: name, from: 'discard',
    to: ort.art === 'support' ? 'support' : 'ability', toHeroIdx: heroIdx, toSlotIdx: ort.slot,
  });
  const genommen = await engine.takeFromPile(vonPs, 'discard', idx, { source: CARD_NAME });
  if (!genommen) { engine.sync(); return; }
  engine.sync();
  await engine._delay(FLUG_MS);

  // Nach dem Flug neu prüfen — der Held kann besiegt worden sein; dann zurück in die Ablage.
  const ortJetzt = (hps.heroes?.[heroIdx]?.name && hps.heroes[heroIdx].hp > 0) ? engine.abilityZielOrt(heroSeite, heroIdx, name, { wunschZone: ort.art === 'ability' ? ort.slot : -1, wunschSupport: ort.art === 'support' ? ort.slot : -1, wunschArt: ort.art }) : null;
  if (!ortJetzt) {
    engine.returnToPile(vonPs, 'discard', name);
    engine.sync();
    return;
  }
  const inst = engine.abilityOrtBelegen(heroSeite, heroIdx, name, ortJetzt);
  if (von !== heroSeite) inst.originalOwner = von;   // die Karte gehört dem Gegner: sie geht später in SEINE Stapel
  engine.log('ability_attached', { player: ps.username, card: name, hero: hero.name });
  await engine.abilityOrtHooks(inst, ortJetzt, { _skipReactionCheck: true });
  engine._broadcastEvent('ability_activated', {
    owner: heroSeite, heroIdx, zoneIdx: ortJetzt.slot, zoneKind: ortJetzt.art, abilityName: name,
  });
  engine.sync();
}
