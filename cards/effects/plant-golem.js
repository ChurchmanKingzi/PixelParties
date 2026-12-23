// ═══════════════════════════════════════════
//  CARD EFFECT: "Plant Golem"
//  Creature (Summoning Magic Lv1, Normal, 50 HP)
//
//  „Summon this card into a free Support Zone of a Hero your opponent
//   controls. The corresponding Hero cannot perform Actions. You may
//   spend your Action and discard a card to defeat this Creature you
//   control."
//
//  ── Als Ruling (29.8.) ────────────────────────────────────────
//  Der letzte Satz ist aus Sicht des Spielers geschrieben, bei dem der
//  Golem liegt: der URSPRUENGLICHE Besitzer beschwoert ihn zum Gegner;
//  der Gegner (jetzt Controller) darf seine Aktion und eine Handkarte
//  ausgeben, um ihn zu toeten.
//
//  ── Umsetzung ─────────────────────────────────────────────────
//  · `playOnAnyHeroSide` (Chilly-Wizard-Pfad): das Brett bietet beim
//    Ziehen auch gegnerische Zonen an; der Server stellt die Zielzone
//    als Hinweis bereit, `onPlay` verlegt die Instanz dorthin und setzt
//    NUR `controller` = Gegner (Besitzer bleibt — Chasing/Bounce bringen
//    ihn zurueck auf die Hand des Besitzers). Ohne Hinweis (Klick-Play)
//    wird eine freie gegnerische Zone abgefragt. `canSummon` verlangt
//    eine freie Zone bei einem lebenden gegnerischen Helden.
//  · Aktionssperre: `blocksHostHeroActions: true` — `canHeroPerformAction`
//    (v640) fragt Support-Karten des Helden; greift bei Spell/Attack/
//    Creature-Plays, Ability-Aktionen und Helden-Effekt-Aktionen.
//    Ein negierter Golem sperrt nicht.
//  · Kill: `creatureEffect` + `creatureActionCost` (Aktion des
//    Controllers), Kosten = 1 Handkarte nach Wahl
//    (`actionPromptForceDiscard`, selfInflicted); dann
//    `actionDestroyCard` — ein regulaerer Tod (onCreatureDeath, Baaliel
//    & Co. sehen ihn). Nur der CONTROLLER darf das aktivieren; ohne
//    Handkarte nicht aktivierbar.
// ═══════════════════════════════════════════

const { kreaturZonenZahl } = require('./_hooks');
const CARD_NAME = 'Plant Golem';

function oppFreeZones(engine, pi) {
  const oppIdx = engine.opponentOf(pi);
  const ops = engine.gs.players[oppIdx];
  const out = [];
  for (let hi = 0; hi < (ops?.heroes || []).length; hi++) {
    const h = ops.heroes[hi];
    if (!h?.name || h.hp <= 0) continue;
    // Kontrolle statt Seite (Styx 28.9.): ein von mir uebernommener
    // Gegnerheld ist kein „Hero your opponent controls".
    if (engine.heroSideOf(oppIdx, h) !== oppIdx) continue;
    for (let si = 0; si < kreaturZonenZahl(ops.supportZones?.[hi]); si++) {
      if (((ops.supportZones?.[hi] || [])[si] || []).length === 0) out.push({ ownerIdx: oppIdx, heroIdx: hi, slotIdx: si });
    }
  }
  return out;
}

module.exports = {
  // ★ Welle 11 (Q66, Al): trifft den Gegner nur mit Nicht-Schadens-Effekten (Platzieren in seine Zone) — gegen den durch die Erste-Runden-Immunität
  // geschützten Spieler unspielbar (`engine.ersterZugGeschuetzt`, Sperr-Stutzen `_cardBlockedBySearchLock`).
  blockedByFirstTurnProtection: true,
  playOnAnyHeroSide: true,
  playOnOppSideOnly: true,   // v641: eigene Zonen sind beim Ziehen kein Ziel
  blocksHostHeroActions: true,
  activeIn: ['support'],
  creatureEffect: true,
  creatureActionCost: true,

  // ★ Al 20.12.2026: solange der Gegner durch die Erste-Runden-Immunität geschützt ist, ist die Karte UNSPIELBAR (seine Zonen sind kein Ziel) — Ausnahme von der
  // Entscheidung 16.11.2026 („nutzlose Aktivierungen erlaubt“): eine Beschwörung in eine gegnerische Zone hat dann gar keinen Platz. Der Verpuff-Zweig in `onPlay` bleibt
  // als Rückfall für Wege, die `canSummon` nicht fragen (Beschwörung durch Effekte).
  canSummon: (ctx) => ctx._festeZone || !ctx._engine.ersterZugGeschuetzt(ctx._engine.opponentOf(ctx.cardOwner), ctx.cardOwner)
    && oppFreeZones(ctx._engine, ctx.cardOwner).length > 0,

  canActivateCreatureEffect(ctx) {
    const inst = ctx.card;
    const ctrl = inst?.controller ?? inst?.owner;
    return (ctx._engine.gs.players[ctrl]?.hand || []).length > 0;
  },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const inst = ctx.card;
    const ctrl = inst.controller ?? inst.owner;
    const ps = gs.players[ctrl];
    if (!ps || (ps.hand || []).length === 0) return false;
    const yes = await engine.promptGeneric(ctrl, {
      type: 'confirm', title: CARD_NAME, showCard: CARD_NAME,
      message: 'Spend your Action and discard a card to defeat the Plant Golem?',
      confirmLabel: '🪓 Uproot it!', cancelLabel: 'Keep it', cancellable: true,
    });
    if (!yes || yes.confirmed === false) return false;
    const before = ps.hand.length;
    // `skipSourceGlow`: freiwillige Kosten direkt nach dem eigenen Klick —
    // der 500-ms-Quellen-Glow vor der Abfrage waere nur Wartezeit (v642).
    // ★ W74c: von Boris erlassene Kosten gelten als bezahlt (`zahleAbwurfKosten`).
    const kosten = await engine.zahleAbwurfKosten(ctrl, 1, { costFor: 'Plant Golem', costKind: 'disrupt',   /* ★ v1041 Lernkanal */ title: `${CARD_NAME} — Discard 1`, source: CARD_NAME, skipSourceGlow: true });
    if (!kosten.erlassen && ps.hand.length !== before - 1) return false; // Kosten nicht bezahlt → nichts verbraucht
    await engine.actionDestroyCard({ name: CARD_NAME, owner: ctrl, heroIdx: inst.heroIdx }, inst, { source: CARD_NAME });
    engine.log('plant_golem_uprooted', { player: ps.username });
    engine.sync();
    return true;
  },

  hooks: {
    onPlay: async (ctx) => {
      const inst = ctx.card;
      if (!inst || ctx.playedCard?.id !== inst.id || inst.zone !== 'support') return;
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const oppIdx = engine.opponentOf(pi);
      if ((inst.controller ?? inst.owner) === oppIdx) return; // liegt schon beim Gegner
      // Spielgestalter 22.12.2026: „Die eingetauschte Creature soll bei Shapeshift immer in exakt derselben Support Zone landen, … genau wie z.B. bei Garius."
      if (ctx._festeZone) return;
      // ★ Spielgestalter-Entscheidung 16.11.2026: „Nutzlose" Aktivierungen sind erlaubt — gegen den Erste-Runden-Geschuetzten ist die Karte spielbar, das Hinlegen in seine Zone verpufft
      // (die Karte ist gespielt/bezahlt und geht in die Ablage, nichts liegt beim Gegner). Frueher: `blockedByFirstTurnProtection` = unspielbar.
      if (engine.ersterZugGeschuetzt(oppIdx, pi)) {
        engine.log('plant_golem_fizzle', { player: gs.players[pi]?.username, reason: 'first-turn protection' });
        await engine.sendBoardCardToDiscard(inst, { source: CARD_NAME, sourceOwner: pi });
        engine.sync();
        return;
      }

      // Ziel: Server-Hinweis (Drag aufs Gegnerbrett) oder Abfrage.
      let dest = null;
      const hint = gs._chillyWizardHint?.[pi];
      if (hint) delete gs._chillyWizardHint[pi];
      const free = oppFreeZones(engine, pi);
      if (hint && hint.ownerIdx === oppIdx && free.some(z => z.heroIdx === hint.heroIdx && z.slotIdx === hint.slotIdx)) dest = hint;
      if (!dest) {
        if (free.length === 0) return; // sollte canSummon verhindern
        if (free.length === 1) dest = free[0];
        else {
          const pick = await ctx.promptZonePick(free.map(z => ({ heroIdx: z.heroIdx, slotIdx: z.slotIdx, ownerIdx: oppIdx })), {
            title: CARD_NAME, description: "Choose a free Support Zone of a Hero your opponent controls for the Plant Golem.", cancellable: false, previewCardName: CARD_NAME,
          });
          dest = pick && free.find(z => z.heroIdx === pick.heroIdx && z.slotIdx === pick.slotIdx) || free[0];
        }
      }

      // Verlegen: aus der eigenen Zone raus, in die gegnerische rein,
      // Controller = Gegner, Besitzer bleibt.
      const fromPs = gs.players[pi];
      const fromSlot = fromPs.supportZones?.[inst.heroIdx]?.[inst.zoneSlot];
      if (fromSlot) engine.zoneEntnehmen(fromPs, inst.heroIdx, inst.zoneSlot, CARD_NAME);
      engine._surfaceNestedUnder(inst);   // Monster Nest darunter taucht sofort wieder auf
      const toPs = gs.players[oppIdx];
      engine.zoneEinsetzen(toPs, dest.heroIdx, dest.slotIdx, CARD_NAME, { ersetzen: true });
      inst.heroIdx = dest.heroIdx;
      inst.zoneSlot = dest.slotIdx;
      inst.controller = oppIdx;
      engine._broadcastEvent('summon_effect', { owner: oppIdx, heroIdx: dest.heroIdx, zoneSlot: dest.slotIdx, cardName: CARD_NAME });
      await engine._delay(200);
      engine.log('plant_golem_planted', { player: fromPs.username, oppHero: toPs.heroes?.[dest.heroIdx]?.name });
      engine.sync();
    },
  },
};
