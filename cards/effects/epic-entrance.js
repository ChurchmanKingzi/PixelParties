// ═══════════════════════════════════════════
//  CARD EFFECT: "Epic Entrance"
//  Attack (Reaction, Fighting Lv1)
//
//  „Play this card immediately when your opponent summons a Creature. Deal damage equal to 50 times that Creature's original level to it."
//
//  ── FENSTER ─────────────────────────────────────────────────────────────
//  Das Reaktionsfenster der Beschwörung (`onCreatureSummoned`, Bauform Old Couple / Demonic Invasion): es öffnet für JEDE Kreatur, die aufs Feld kommt (Hand, Effekt, Platzieren, Tokens),
//  und fragt beide Spieler; diese Karte bietet sich nur an, wenn der BESCHWÖRER ein Gegner des Reagierenden ist („your opponent"). Die Kreatur muss noch auf dem Brett stehen.
//
//  ── „ORIGINAL LEVEL" ────────────────────────────────────────────────────
//  Das gedruckte Level der Karte aus der Kartendatenbank (Engine: `_summonWindow.originalLevel` / `hookCtx.originalLevel`), nicht ein durch Effekte verändertes. Schaden = 50 × Level.
//  Level 0 (und Tokens ohne Level) ergäben 0 Schaden: die Karte ist dann nicht ankettbar (Welle 12, B-06: eine Karte, deren Effekt nutzlos wäre, ist nicht spielbar).
//
//  ── SCHADEN ─────────────────────────────────────────────────────────────
//  Ein Treffer der Art `attack` (die Karte ist ein Attack) mit dem wirkenden Helden als Quelle, ohne dessen ATK; der Schaden läuft über `actionDealCreatureDamage` (Schadensminderung,
//  Schutz, Negation wie bei jedem Attack). Das Ziel steht fest — es gibt keine Zielwahl. Steht die Kreatur nicht mehr (bis zur Auflösung entfernt), verpufft die Karte.
//
//  ── Bild und Klang ──────────────────────────────────────────────────────
//  `play_epic_entrance` `{ owner, heroIdx, zone: { owner, heroIdx, zoneSlot } }` (app-fx-105): der wirkende Held springt hoch, dreht sich in der Luft um 180° und kracht mit dem Kopf voran auf die Kreatur
//  (Aufprall-Bild), springt danach zurück an seinen Platz. Der Schaden fällt im Aufprall (`trefferMs`, deckt sich mit `app-fx-105`).
// ═══════════════════════════════════════════

const CARD_NAME = 'Epic Entrance';
const DMG_PRO_LEVEL = 50;

// Zeiten der Animation (deckt sich mit `app-fx-105`): Sprung/Drehung bis SPRUNG_MS, Sturzflug FLUG_MS, Aufprall bei SPRUNG_MS + FLUG_MS, danach Rückkehr.
const SPRUNG_MS = 440, FLUG_MS = 200, NACH_MS = 620;
const TREFFER_MS = SPRUNG_MS + FLUG_MS;

/** Das Beschwörungsfenster (Prüfung: Hook-Kontext der Kette; Auflösung: Engine-Zustand). */
function fensterVon(engine, chainCtx) {
  const ausKette = chainCtx?.hookName === 'onCreatureSummoned' ? (chainCtx.hookCtx || null) : null;
  return ausKette || engine?._summonWindow || null;
}

module.exports = {
  // Wird die Karte NEGIERT, läuft `resolve` nie — die Engine spielt dann dieses Bild.
  spellVisual: { impact: { type: 'quick_slash' }, impactMs: 260 },

  isReaction: true,
  activeIn: ['hand'],

  /** Nur als Reaktion, nie proaktiv. */
  spellPlayCondition() { return false; },

  /** Nur auf die Beschwörung eines Gegners, die Kreatur steht noch und hat ein Level ≥ 1 (sonst 0 Schaden). */
  reactionCondition(gs, pi, engine, chainCtx) {
    if (chainCtx?.hookName !== 'onCreatureSummoned') return false;
    const h = chainCtx.hookCtx || null;
    if (!h) return false;
    const beschwoerer = h.summonerIdx;
    if (!Number.isInteger(beschwoerer) || beschwoerer === pi || !engine.opponentsOf(pi).includes(beschwoerer)) return false;
    if (!((h.originalLevel || 0) >= 1)) return false;
    const inst = h.creature;
    return !!inst && inst.zone === 'support';
  },

  async resolve(engine, pi, _sel, _val, chain, myIndex) {
    const gs = engine.gs;
    const fenster = fensterVon(engine, null);
    const inst = fenster?.creature || null;
    const level = fenster?.originalLevel || 0;
    if (!inst || inst.zone !== 'support' || !engine.cardInstances.includes(inst) || level < 1) {
      engine.log('reaction_fizzle', { card: CARD_NAME, reason: 'creature gone' });
      return false;
    }
    const damage = level * DMG_PRO_LEVEL;

    const link = chain?.[myIndex];
    const casterOwner = link?.casterOwner ?? pi;
    const casterHeroIdx = Number.isInteger(link?.casterHeroIdx) ? link.casterHeroIdx : (link?.heroIdx ?? -1);
    const seite = engine.physicalSide ? engine.physicalSide(inst) : (inst.controller ?? inst.owner);

    engine._broadcastEvent('play_epic_entrance', {
      owner: casterOwner, heroIdx: casterHeroIdx,
      zone: { owner: seite, heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot },
    });
    await engine._delay(TREFFER_MS + 100);   // 100 ms Einbau-Versatz des Clients
    engine._broadcastEvent('play_screen_shake', { intensity: level >= 3 ? 'heavy' : 'medium' });

    if (inst.zone === 'support' && engine.cardInstances.includes(inst)) {
      await require('./_arrows-shared').reaktionsAttackSchlag(engine, { name: CARD_NAME, pi, heroIdx: casterHeroIdx, heroOwner: casterOwner, ziel: { id: `equip-${seite}-${inst.heroIdx}-${inst.zoneSlot}`, type: 'equip', owner: seite, heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot, cardName: inst.name, cardInstance: inst } }, async () => {
        if (inst.zone !== 'support') return;
        await engine.actionDealCreatureDamage(
          { name: CARD_NAME, owner: pi, controller: pi, heroIdx: casterHeroIdx, heroOwner: casterOwner, cardType: 'Attack' },
          inst, damage, 'attack',
          { sourceOwner: pi, canBeNegated: true },
        );
      });
    }
    engine.log('epic_entrance', { player: gs.players[pi]?.username, target: inst.name, level, damage });
    await engine._delay(NACH_MS);
    engine.sync();
    return true;
  },

  _test: { TREFFER_MS, DMG_PRO_LEVEL },
};
