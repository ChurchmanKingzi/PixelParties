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

const { freieGegnerZonen, zielZone, verlegen, spielbarOhneEigenenPlatz } = require('./_gegnerzone-shared');
const CARD_NAME = 'Plant Golem';

module.exports = {
  moatIgnoriert: true,   // Jungle Moat: `onPlay` ist hier kein Einsatz-Effekt (Beschwörungsort, Beschränkung oder Dauerwirkung)
  bypassStatusFilterOnPlay: 'aura',   // The Creepy Clown of Heaven: der Beschwörungsort gilt auch unter seiner Negation
  // ★ Welle 11 (Q66, Al): trifft den Gegner nur mit Nicht-Schadens-Effekten (Platzieren in seine Zone) — gegen den durch die Erste-Runden-Immunität
  // geschützten Spieler unspielbar (`engine.ersterZugGeschuetzt`, Sperr-Stutzen `_cardBlockedBySearchLock`).
  blockedByFirstTurnProtection: true,
  playOnAnyHeroSide: true,
  ...spielbarOhneEigenenPlatz,   // auch bei vollen eigenen Support Zones (sie geht ja zum Gegner)
  playOnOppSideOnly: true,   // v641: eigene Zonen sind beim Ziehen kein Ziel
  blocksHostHeroActions: true,
  activeIn: ['support'],
  creatureEffect: true,
  creatureActionCost: true,

  // ★ Al 20.12.2026: solange der Gegner durch die Erste-Runden-Immunität geschützt ist, ist die Karte UNSPIELBAR (seine Zonen sind kein Ziel) — Ausnahme von der
  // Entscheidung 16.11.2026 („nutzlose Aktivierungen erlaubt“): eine Beschwörung in eine gegnerische Zone hat dann gar keinen Platz. Der Verpuff-Zweig in `onPlay` bleibt
  // als Rückfall für Wege, die `canSummon` nicht fragen (Beschwörung durch Effekte).
  canSummon: (ctx) => ctx._festeZone || !ctx._engine.ersterZugGeschuetzt(ctx._engine.opponentOf(ctx.cardOwner), ctx.cardOwner)
    && freieGegnerZonen(ctx._engine, ctx.cardOwner, CARD_NAME).length > 0,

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

      // Ziel: Server-Hinweis (Drag aufs Gegnerbrett) oder Abfrage; dann aus der eigenen Zone dorthin (Controller = Gegner, Besitzer bleibt).
      const ziel = await zielZone(engine, pi, CARD_NAME);
      if (!ziel) return;   // verhindert `canSummon`
      const wirt = await verlegen(engine, inst, pi, ziel, CARD_NAME);
      engine.log('plant_golem_planted', { player: gs.players[pi]?.username, oppHero: wirt?.name });
      engine.sync();
    },
  },
};
