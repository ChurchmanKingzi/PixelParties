// ═══════════════════════════════════════════
//  CARD EFFECT: "Divine Gift of the Deepsea"
//  Spell (Summoning Magic Lv1, Normal)
//
//  Once per game (shared "Divine Gift" key).
//  Inherent additional Action.
//
//  Choose any Creature you control and add it to
//  your hand. If you do, choose any Creature of
//  the same or a lower level from your deck or
//  hand and place it into the same Support Zone
//  as the bounced Creature. That Creature may
//  activate its active effect this turn (no
//  summoning sickness).
//
//  Replacement restriction: cannot summon (a copy
//  of) the bounced Creature itself. The bounce-
//  target prompt only shows Creatures that have
//  at least one DIFFERENT-named replacement of
//  level ≤ their own; `spellPlayCondition` mirrors
//  that filter, so the card greys out in hand
//  when no on-board Creature has a valid
//  replacement.
//
//  Bounce uses the canonical
//  `returnSupportCreatureToHand` helper from
//  `_deepsea-shared.js` — fires onCardLeaveZone
//  + onCardsReturnedToHand and untracks the
//  inst. Replacement is summoned via
//  `summonCreatureWithHooks` in placement mode
//  so it runs the full lifecycle including
//  beforeSummon-driven costs (DDG tribute, etc.)
//  but bypasses host-incapacitation gates.
//  Summoning sickness is bypassed by setting
//  `inst.turnPlayed = gs.turn - 1` (mirrors
//  Forceful Revival's pattern).
// ═══════════════════════════════════════════

const { isSummonablePileCreature, hasCardType, baseCardName, isArtifactCreature } = require('./_hooks');
const { returnSupportCreatureToHand, ersatzErlaubt, schleimBild } = require('./_deepsea-shared');
const { deckAusgangGesperrt } = require('./_pfad-shared');

function getOwnControlledCreatureInsts(engine, pi) {
  const cardDB = engine._getCardDB();
  const out = [];
  for (const inst of engine.cardInstances) {
    if (inst.zone !== 'support') continue;
    // Styx 28.9.: „you control" = Kontrolle — auch gestohlene: die Rückkehr geht seit W64c auf die Hand des KONTROLLEURS (returnSupportCreatureToHand), die Karte bleibt Eigentum ihres Besitzers.
    if (engine.kontrolleurVon(inst) !== pi) continue;
    if (inst.faceDown) continue;
    const cd = inst.counters?._cardDataOverride || cardDB[inst.name]; // token-override-aware (Biomancy Token — Als AoE-Report)
    if (!cd || !hasCardType(cd, 'Creature')) continue;
    if (isArtifactCreature(cd)) continue;   // „same or lower level": kein Level (Als Ruling 9.10.)
    if (engine.isTokenCard(inst)) continue;   // kommt nie auf die Hand: „If you do" ist unerfüllbar, der eine Divine Gift der Partie wäre verschenkt
    out.push(inst);
  }
  return out;
}

/**
 * Build the gallery of replacement candidates: distinct Creatures from
 * deck + hand at level ≤ maxLevel, EXCLUDING `excludeName` (the bounced
 * creature's name — even copies of it are off-limits).
 * Nur, was dort auch liegen darf (`ersatzErlaubt`: Sperren, „only 1", Kosten/Bedingungen der Karte). `bounced`: die Creature, solange sie noch liegt (Vorprüfung) — sie kann die
 * Kosten ihres Ersatzes nicht mitbezahlen.
 */
function buildReplacementGallery(engine, ps, pi, maxLevel, excludeName, bounced = null) {
  const cardDB = engine._getCardDB();
  const seen = new Map();
  const tryAdd = (cn, source) => {
    const schluessel = `${baseCardName(cn)}|${source}`;   // gleicher Name in Deck und Hand = zwei Einträge („Mehrere Quellen = ein Picker", CARD_API)
    if (seen.has(schluessel)) return;
    if (excludeName && baseCardName(cn) === baseCardName(excludeName)) return;   // v876
    const cd = cardDB[cn];
    if (!cd || !isSummonablePileCreature(cd)) return;
    if (hasCardType(cd, 'Token') || cd.subtype === 'Token') return;
    const lvl = engine.kreaturStufeIn(pi, cn, source);
    if (lvl > maxLevel) return;
    if (!ersatzErlaubt(engine, pi, cn, bounced, { ausDeck: source === 'deck' })) return;
    seen.set(schluessel, { name: cn, source, level: lvl });
  };
  // Spielgestalter-Entscheidung 18.11.2026 (ein gesperrter Weg ist nicht wählbar, `_pfad-shared.js`): unter Knight of Kings [B] darf nichts das Deck verlassen — die Quelle „Deck" ist dann zu (früher angeboten, die Entnahme scheiterte danach).
  if (!deckAusgangGesperrt(engine, pi)) for (const cn of (ps.mainDeck || [])) tryAdd(cn, 'deck');
  // ★ 12.11. (Vorgabe: Effekte, die Karten aus der Hand BENUTZEN, greifen auch auf Crestinas Extra-Hand zu): Hand + Vorrat.
  for (const cn of engine.handUndVorratListe(pi)) tryAdd(cn, 'hand');
  return [...seen.values()].sort(
    (a, b) => (a.level - b.level) ||   // stufe-ok: a.level = wirksame Stufe der Kreatur
    a.name.localeCompare(b.name) || a.source.localeCompare(b.source)
  );
}

/**
 * `inst` is bounceable iff there's at least one different-named Creature
 * in the player's deck/hand at level ≤ inst's CURRENT level. Used by
 * both the play-time gate and the bounce-target picker filter.
 */
function hasValidReplacement(engine, ps, pi, inst) {
  const cardDB = engine._getCardDB();
  const cd = cardDB[inst.name];
  if (!cd) return false;
  const bouncedLevel = engine.effectiveCardLevel(cd, pi, { heroIdx: inst.heroIdx, inst });
  return buildReplacementGallery(engine, ps, pi, bouncedLevel, inst.name, inst).length > 0;
}

function getValidBounceTargets(engine, pi) {
  const ps = engine.gs.players[pi];
  if (!ps || engine.handZugangGesperrt(pi)) return [];   // „cannot … add cards to your hand": die Creature käme nicht auf die Hand
  // W20b (Al, 20.10.2026: Opfer-Zonen-Regel für jede Beschwörung/Platzierung, die über das Entfernen EINER Karte eine Zone freimacht):
  // der Ersatz kommt in die Zone der Kreatur - nur Zonen, die ihre Rückgabe leert (kein Alice-Stapel; „1 pro Spiel" nicht für ein Fizzle verbrennen).
  return getOwnControlledCreatureInsts(engine, pi)
    .filter(inst => !inst.counters?.untargetable_all)   // Thicket: nicht wählbar — also auch nicht spielbar, wenn sie die einzige ist
    .filter(inst => engine.zoneFreiNachKostenzahlung(engine.physicalSide(inst), inst.heroIdx, inst.zoneSlot, inst))
    .filter(inst => hasValidReplacement(engine, ps, pi, inst));
}

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'deepsea_summon_whirlpool' }, impactMs: 260,
  },

  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  inherentAction: true,
  oncePerGame: true,
  oncePerGameKey: 'divineGift',

  spellPlayCondition(gs, pi, engine) {
    return getValidBounceTargets(engine, pi).length > 0;
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const gs = ctx.gameState;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      if (!ps) return;

      const cardDB = engine._getCardDB();

      // ── Step 1: pick own controlled Creature to bounce. Only show
      // Creatures that have at least one different-named replacement
      // candidate of equal-or-lower level — no point letting the
      // player commit to a bounce that will fizzle. ──
      const candidates = getValidBounceTargets(engine, pi);
      if (candidates.length === 0) {
        gs._spellCancelled = true;
        return;
      }

      const targets = candidates.map(inst => ({
        id: `equip-${engine.physicalSide(inst)}-${inst.heroIdx}-${inst.zoneSlot}`,
        type: 'equip', owner: engine.physicalSide(inst),
        heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot,
        cardName: inst.name, cardInstance: inst,
      }));

      const picked = await engine.promptEffectTarget(pi, targets, {
        title: 'Divine Gift of the Deepsea',
        description: 'Choose a Creature you control to add to your hand.',
        confirmLabel: '🌊 Bounce!',
        confirmClass: 'btn-info',
        cancellable: true,
        exclusiveTypes: true,
        maxPerType: { equip: 1 },
        maxTotal: 1,
      });
      if (!picked || picked.length === 0) {
        gs._spellCancelled = true;
        return;
      }
      const bouncedT = targets.find(t => t.id === picked[0]);
      if (!bouncedT) { gs._spellCancelled = true; return; }

      const bouncedInst = bouncedT.cardInstance;
      // Styx 28.9.: Ersatz auf die BRETTSEITE der Kreatur, Kontrolle bei uns.
      const feld = engine.physicalSide(bouncedInst);
      const bouncedHeroIdx = bouncedInst.heroIdx;
      const bouncedSlot = bouncedInst.zoneSlot;
      const bouncedLevel = engine.effectiveCardLevel(
        cardDB[bouncedInst.name], pi, { heroIdx: bouncedHeroIdx, inst: bouncedInst },
      );

      // ── Step 2: bounce ──
      const bounceRes = await returnSupportCreatureToHand(
        engine, bouncedInst, 'Divine Gift of the Deepsea', { sourceOwner: pi, schleim: 'halten' }   // der Schleim wartet auf die neue Gestalt
      );
      if (!bounceRes?.aufHand) {   // „If you do": auch gelöscht statt zurückgekehrt (Ankhota, Bottomless Sand Hole, Vampire on Fire)
        // Geschützt oder im Schutzfenster negiert: gespielt und wirkungslos, kein Abbruch (die Karte ist verbraucht).
        engine.sync();
        return;
      }

      // v1360 (Audit „same Support Zone"): Austritts-Listener koennen den
      // Platz sofort fuellen → sichtbar fizzeln, keine Galerie.
      if (engine.supportSlotBelegt(feld, bouncedHeroIdx, bouncedSlot)) {
        schleimBild(engine, feld, bouncedHeroIdx, bouncedSlot, 'weg'); engine.log('deepsea_no_replacement', { player: ps.username, reason: 'zone_taken' });
        await engine.zeigeFizzle('Divine Gift of the Deepsea', { playerIdx: pi, grund: 'zone_taken' });
        return;
      }
      // ── Step 3: pick replacement Creature from deck or hand.
      // Excludes the bounced Creature's name — copies of the same
      // Creature can't return to the same slot. ──
      const gallery = buildReplacementGallery(engine, ps, pi, bouncedLevel, bouncedT.cardName);
      if (gallery.length === 0) {
        // Defensive — `getValidBounceTargets` should have filtered this
        // case out. Bounce already committed, fizzle silently.
        schleimBild(engine, feld, bouncedHeroIdx, bouncedSlot, 'weg'); engine.log('deepsea_no_replacement', { player: ps.username });
        await engine.zeigeFizzle('Divine Gift of the Deepsea', { playerIdx: pi, grund: 'no_target' });   // v1360
        return;
      }

      const replacementPick = await engine.promptGeneric(pi, {
        type: 'cardGallery',
        cards: gallery,
        title: 'Divine Gift of the Deepsea',
        description: `Choose a level ${bouncedLevel} or lower Creature (other than ${bouncedT.cardName}) from your deck or hand. It will be placed into the same Support Zone.`,
        confirmLabel: '🌊 Place!',
        confirmClass: 'btn-success',
        cancellable: false,
      });
      if (!replacementPick || !replacementPick.cardName) {
        engine.sync();
        return;
      }
      const repName = replacementPick.cardName;
      if (repName === bouncedT.cardName) {
        // Defensive — gallery excluded this name, but re-validate.
        engine.sync();
        return;
      }
      const repCd = cardDB[repName];
      const repOrt = (gallery.find(e => e.name === repName && e.source === replacementPick.source) || gallery.find(e => e.name === repName))?.source;   // die gewählte Kopie, nie eine andere
      if (!repOrt || !repCd || !isSummonablePileCreature(repCd)
          || engine.kreaturStufeIn(pi, repName, repOrt) > bouncedLevel) {
        engine.sync();
        return;
      }

      // Pop the chosen card from its source pile.
      const _taken_deckIdx = repOrt !== 'deck' ? null : await engine.deckEntnahme(ps,  repName, { source: 'Divine Gift of the Deepsea', shuffle: true });   // v820: Stapel-Schicht
      if (repOrt === 'deck' && !_taken_deckIdx) { engine.sync(); return; }
      if (!_taken_deckIdx) {
        const repQuelle = engine._rxQuelleFuer(ps, repName);   // Hand oder Crestinas Vorrat
        if (!repQuelle) { engine.sync(); return; }
        // Untrack the matching hand instance so the support track is clean (Vorratskarten raeumt `rxNimm` selbst ab).
        engine.rxNimm(ps, repQuelle);
        const handInst = repQuelle.ausVorrat ? null : engine.entnommeneHandinstanz(pi, repName);
        if (handInst) engine._untrackCard(handInst.id);
      }

      // ── Step 4: place into the bounced creature's slot ──
      // v1393: Rückbuchung dorthin, wo die Karte herkam — bis v1392 ging
      // eine Deck-Karte bei Fehlschlag auf die HAND (Kartenvorteil).
      const ausDeck = !!_taken_deckIdx;
      const zurueck = () => {
        if (ausDeck) { engine.deckRueckgabe(_taken_deckIdx); return; }
        engine.handZugangSync(ps, repName, { von: 'rueckgabe' });
      };
      if (engine.supportSlotBelegt(feld, bouncedHeroIdx, bouncedSlot)) {   // v1360
        zurueck(); schleimBild(engine, feld, bouncedHeroIdx, bouncedSlot, 'weg');
        await engine.zeigeFizzle('Divine Gift of the Deepsea', { playerIdx: pi, grund: 'zone_taken' });
        return;
      }
      const summonRes = await engine.summonCreatureWithHooks(
        repName, feld, bouncedHeroIdx, bouncedSlot,
        { source: 'Divine Gift of the Deepsea', isPlacement: true,
          ...(feld !== pi ? { controller: pi } : {}),
          hookExtras: ausDeck ? engine.deckHookExtras({ _festeZone: true }) : { _festeZone: true } }   // „into the same Support Zone" (CARD_API „Feste Zone")
      );
      if (!summonRes?.inst) {
        // Placement fizzled (beforeSummon refused etc.) — refund the card to hand.
        zurueck(); schleimBild(engine, feld, bouncedHeroIdx, bouncedSlot, 'weg');
        await engine.zeigeFizzle('Divine Gift of the Deepsea', { playerIdx: pi, grund: 'place_refused' });   // v1360
        return;
      }

      // Summoning-sickness bypass for THIS instance only — card text
      // grants "may activate its active effect this turn." Mark with
      // Haste rather than fake-aging `turnPlayed`, so genuine
      // "was summoned this turn" reads (Alice the Puppeteer Girl,
      // Hive's Crown, Singing's exclude-fresh filter, …) still see
      // this Creature as a fresh summon.
      if (!summonRes.inst.counters) summonRes.inst.counters = {};
      summonRes.inst.counters._hasHaste = true;

      // Black-water whirlpool + bubbles on the newly placed Creature.
      // Fires AFTER summon hooks resolve so any on-summon effects (Dark
      // Deepsea God's tribute trigger, etc.) don't have their own
      // animations buried by this overlay.
      engine._broadcastEvent('play_zone_animation', {
        type: 'deepsea_summon_whirlpool',
        owner: feld,
        heroIdx: bouncedHeroIdx,
        zoneSlot: summonRes.actualSlot ?? bouncedSlot,
      });
      await engine._delay(900);

      engine.log('divine_gift_deepsea', {
        player: ps.username,
        bounced: bouncedT.cardName,
        placed: repName,
        slot: { heroIdx: bouncedHeroIdx, zoneSlot: bouncedSlot },
      });
      engine.sync();
    },
  },
};
