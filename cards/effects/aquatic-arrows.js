// ═══════════════════════════════════════════
//  CARD EFFECT: "Aquatic Arrows"
//  Spell (Surprise) — Destruction Magic + Magic Arts Lv 1
//  Archetype "Aquatic" (Mizune-Serie, v697)
//
//  1. TRIGGER (Eintritts-Fenster, v699 — Als
//     neuer Effekttext): "when a Creature enters
//     a Support Zone of your opponent's Hero in
//     the same position as the user" — gleiche
//     Position = gleicher heroIdx auf der
//     Gegenseite (h0↔h0, h1↔h1, h2↔h2). Der
//     bewusst WEITE Begriff deckt Beschwoerungen,
//     place-Effekte (ohne Helden-Beteiligung) UND
//     reine Bewegungen (Slippery-Familie,
//     Slippery Skates, Dark Gear, Hunting-
//     Uebernahmen). Wirkung: 100 Schaden auf ALLE
//     Creatures in den Support Zones dieses
//     Helden (die eingetretene eingeschlossen —
//     das Fenster oeffnet nach der Platzierung).
//     Offene Lesarten: verdeckte Eintritte
//     (Bakhm-Sets) zaehlen nicht (verdeckt ist
//     die Kartenart geheim), und der FLIP eines
//     schon liegenden Bakhm-Hosts betritt die
//     Zone nicht (er lag schon).
//
//  2. DISCARD-RIDER (Board→Discard per Effekt,
//     v697-Fenster `onBoardSentToDiscard`; feuert
//     fuer The Yeeting, Mizunes Opfer usw., NICHT
//     fuer die eigene Aufloesungs-Ablage):
//     "you may choose any Creature on the board
//     and defeat it" — beide Seiten, auch eigene.
//     Danach der geteilte Aquatic-Nachschub
//     (siehe _aquatic-shared.js).
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');
const { nurEinZiel, eineCreature } = require('./_einzelziel-shared');
const { offerAquaticReplacement, cpuPickReplacement } = require('./_aquatic-shared');

const CARD_NAME = 'Aquatic Arrows';
const AOE_DAMAGE = 100;

/** Alle offenen Creatures in den Support Zones von (owner, heroIdx). */
function creaturesUnderHero(engine, owner, heroIdx) {
  const cardDB = engine._getCardDB();
  return engine.cardInstances.filter(inst => {
    // Styx 28.9.: `owner` ist die Brettseite — „that Hero's Support Zones"
    // schliesst seitenfremd beschworene Kreaturen dort ein.
    if (engine.physicalSide(inst) !== owner) return false;
    if (inst.zone !== 'support' || inst.faceDown) return false;
    if (inst.heroIdx !== heroIdx) return false;
    const cd = engine.getEffectiveCardData?.(inst) || cardDB[inst.name];
    return !!(cd && hasCardType(cd, 'Creature'));
  });
}

/** Alle offenen Creatures auf dem GANZEN Brett (Rider-Zielpool). */
function allBoardCreatures(engine) {
  const cardDB = engine._getCardDB();
  const out = [];
  for (const inst of engine.cardInstances) {
    if (inst.zone !== 'support' || inst.faceDown) continue;
    const cd = engine.getEffectiveCardData?.(inst) || cardDB[inst.name];
    if (!cd || !engine.isChoosableAsCreature(inst, cd)) continue;   // Puppets: „can still be chosen like" eine Creature
    const owner = engine.physicalSide(inst);   // IDs = Brettseite (Styx 28.9.)
    out.push({
      id: `equip-${owner}-${inst.heroIdx}-${inst.zoneSlot}`, type: 'equip',
      owner, heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot,
      cardName: inst.name, cardInstance: inst,
    });
  }
  return out;
}

/**
 * Telekinesis / Sabrina / Cute Spider („as if a target … of your choice had met its activation condition"): die Helden, die der
 * Spieler als „that Hero" waehlen darf — Helden, die ein GEGNER kontrolliert (wie beim Ausloeser, Styx 28.9.), mit mindestens einer
 * offenen Creature in ihren Support Zones (sonst traefe die Salve nichts). Ziel-IDs nach Brettseite.
 */
function telekineseHelden(engine, ownerIdx) {
  const out = [];
  for (const oi of engine.opponentsOf(ownerIdx)) {
    for (const t of engine.getControlledHeroTargets(oi)) {
      if (creaturesUnderHero(engine, t.owner, t.heroIdx).length > 0) out.push(t);
    }
  }
  return out;
}

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'whirlpool' }, impactMs: 260,
  },

  isSurprise: true,

  // ── TRIGGER: Creature betritt die Gegner-Zone gleicher Position ───
  // Signatur des typisierten Triggers: (gs, ownerIdx, hostHeroIdx,
  // triggerInfo, engine). `_checkSurpriseOnCreatureEnterSupport`
  // liefert { zoneOwner, heroIdx, cardName, cardInstance, isMove,
  // isPlacement }. `zoneOwner` ist die BRETTSEITE der betretenen Zone,
  // `controller` der Kontrolleur der Kreatur (Styx 28.9.).
  surpriseCreatureEnterSupportTrigger(gs, ownerIdx, hostHeroIdx, info, engine) {
    if (!info) return false;
    if (info.zoneOwner === ownerIdx) return false;          // Gegnerseite
    if ((info.heroIdx ?? -1) !== hostHeroIdx) return false; // gleiche Position
    // „your opponent's Hero" nach Kontrolle (Styx 28.9.): ein Held der
    // Gegenspalte, den ich gerade kontrolliere, zaehlt nicht.
    const held = gs.players[info.zoneOwner]?.heroes?.[info.heroIdx];
    if (held?.name && engine?.heroSideOf && engine.heroSideOf(info.zoneOwner, held) === ownerIdx) return false;
    return creaturesUnderHero(engine, info.zoneOwner, info.heroIdx).length > 0;   // die eingetretene Creature kann schon wieder weg sein (Cute Cat …): dann gibt es kein Ziel mehr
  },

  // ── Telekinesis / Sabrina / Cute Spider: nur mit einem gegnerischen Helden, unter dem eine offene Creature steht ──
  canTelekinesisActivate(engine, ownerIdx) {
    return telekineseHelden(engine, ownerIdx).length > 0;
  },

  // ── CPU: Aktivierungs-Confirm + Nachschub-Galerie ─────────────────
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'generic') return undefined;
    if (promptData?.type === 'cardGallery' && promptData.title === CARD_NAME) {
      return cpuPickReplacement(promptData, CARD_NAME);
    }
    if (promptData?.type !== 'confirm' || promptData.title !== CARD_NAME) return undefined;
    // Aktivierung lohnt, wenn mindestens eine gegnerische Creature am
    // AoE stirbt oder mindestens zwei getroffen werden.
    const cpuIdx = engine._cpuPlayerIdx;
    const oppIdx = engine.opponentOf(cpuIdx);
    const heroIdx = promptData._hostHeroIdx ?? -1;
    if (heroIdx < 0) return { confirmed: true };
    const ziele = creaturesUnderHero(engine, oppIdx, heroIdx);
    const kills = ziele.filter(z => engine.creatureCurrentHp(z) <= AOE_DAMAGE).length;   // Z5: unversehrt = gedruckte HP (A02-29)
    return { confirmed: kills >= 1 || ziele.length >= 2 };
  },

  // ── AUFLOESUNG: 100 auf alle Creatures des betretenen Helden ─────
  async onSurpriseActivate(ctx, sourceInfo) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    let zoneOwner = sourceInfo?.zoneOwner ?? sourceInfo?.summonerIdx ?? (engine.opponentOf(pi));
    let heroIdx = sourceInfo?.heroIdx ?? -1;

    // ── Telekinesis / Sabrina / Cute Spider: es gibt keine eingetretene Creature — „that Hero" haengt an der Aktivierungsbedingung,
    // also waehlt der Spieler einen gegnerischen Helden frei (Telekinesis-Text); die Salve trifft alle Creatures in dessen Support Zones.
    // Vorher las die Karte `sourceInfo.zoneOwner/heroIdx`, die diese Wege nicht setzen — die Surprise wurde verbraucht und tat nichts.
    if (sourceInfo?.telekinesis) {
      const helden = telekineseHelden(engine, pi);
      if (helden.length === 0) return null;
      const ids = await engine.promptEffectTarget(pi, helden, {
        title: CARD_NAME,
        description: `Choose an opponent's Hero. Deal ${AOE_DAMAGE} damage to all Creatures in its Support Zones.`,
        confirmLabel: '🌊 Volley!',
        confirmClass: 'btn-danger',
        cancellable: false,   // pflichtwahl: die Surprise ist schon aufgedeckt
        maxTotal: 1,
        minRequired: 1,
      });
      const held = (Array.isArray(ids) && helden.find(t => t.id === ids[0])) || helden[0];
      zoneOwner = held.owner;
      heroIdx = held.heroIdx;
    }
    if (heroIdx < 0) return null;

    let ziele = creaturesUnderHero(engine, zoneOwner, heroIdx);
    if (ziele.length === 0) {
      engine.log('aquatic_arrows_no_targets', { player: engine.gs.players[pi]?.username });
      return null;
    }

    // v700 (Als Vorgabe, Vergleich Rain of Arrows): etliche
    // Wasserpfeile prasseln von oben auf JEDE getroffene Creature —
    // `animType` am Batch-Eintrag, derselbe Weg wie arrow_rain und
    // die Burn-Ticks. Der Klang laeuft ueber ZONE_ANIM_SFX mit
    // dedupe (eine Salve, nicht drei uebereinander).
    const source = { name: CARD_NAME, owner: pi, heroIdx: ctx.cardHeroIdx ?? -1, heroOwner: ctx.cardHeroOwner };
    // Ida trifft nur EINE dieser Creatures; ihre Wahl öffnet die Reaktionsfenster selbst.
    const idaWahl = ziele.length > 1 && nurEinZiel(engine, ctx.cardHeroOwner ?? pi, ctx.cardHeroIdx ?? -1);
    if (idaWahl) {
      ziele = await eineCreature(engine, pi, ziele, { title: CARD_NAME, description: `Deal ${AOE_DAMAGE} damage to 1 of these Creatures.`, confirmLabel: '🌊 Volley!' });
      if (ziele.length === 0) { engine.sync(); return { activated: true }; }
    }
    // ★★ v1185: Flaechenklammer ergaenzt („Interference"). Das
    // Anti-AoE-Fenster (Deepsea Idol) oeffnet der Batch selbst —
    // alle Kreaturen liegen in EINEM Aufruf.
    // ★ v1392: über die EINE Stelle für Mehrfachtreffer.
    await engine.dealDamageToTargets(source, ziele.map(inst => ({ type: 'creature', inst })), {
      damage: AOE_DAMAGE, damageType: 'destruction_spell', sourceName: CARD_NAME,
      animationType: 'aquatic_arrow_rain', animDelay: 0, hitDelay: 0,
      ...(idaWahl ? { surpriseCheck: false, postTargetCheck: false } : {}),
    });

    engine.log('aquatic_arrows_volley', {
      player: engine.gs.players[pi]?.username,
      hero: engine.gs.players[zoneOwner]?.heroes?.[heroIdx]?.name,
      hit: ziele.length,
    });
    engine.sync();
    return { activated: true };
  },

  // ── DISCARD-RIDER: defeat beliebige Creature + Aquatic-Nachschub ──
  async onBoardSentToDiscard(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;

    const pool = allBoardCreatures(engine);
    if (pool.length > 0) {
      const selected = await engine.promptEffectTarget(pi, pool, {
        title: CARD_NAME,
        description: 'You may choose any Creature on the board and defeat it.',
        confirmLabel: '🌊 Defeat it!',
        confirmClass: 'btn-danger',
        cancellable: true,
        allowNonCreatureEquips: false,
        maxTotal: 1,
      });
      const id = Array.isArray(selected) ? selected[0] : null;
      const ziel = id ? pool.find(t => t.id === id) : null;
      if (ziel?.cardInstance) {
        engine._broadcastEvent('play_zone_animation', {
          type: 'whirlpool', owner: ziel.owner,
          heroIdx: ziel.heroIdx, zoneSlot: ziel.slotIdx,
        });
        await engine._delay(650);
        await engine.actionDestroyCard(
          { name: CARD_NAME, owner: pi }, ziel.cardInstance,
        );
        engine.sync();
      }
    }

    // Herkunft muss eine Surprise Zone gewesen sein — sonst gibt es
    // keine "Surprise Zone this card occupied".
    if (ctx.fromZone === 'surprise' && ctx.fromHeroIdx >= 0) {
      await offerAquaticReplacement(engine, pi, ctx.fromHeroIdx, CARD_NAME);
    }
  },

  cpuMeta: {
    onDeathBenefit: 0,
  },
};
