// ═══════════════════════════════════════════
//  CARD EFFECT: "Sacred Cattle"
//  Creature (Normal, Lv 0, 10 HP, Summoning Magic)
//
//  "When this Creature is defeated, the player whose turn it is must
//   immediately discard 1 card and choose a target they control and
//   Stun it until the end of their next turn. When this Creature is
//   sacrificed, you may choose a target your opponent controls and
//   Stun it for 1 turn."
//
//  ZWEI EFFEKTE, ZWEI HOOKS
//   ① „defeated" → `onCreatureDeath` (eigene Instanz). Es entscheidet die Runde, nicht der Besitzer: Wer am Zug ist
//      (`gs.activePlayer`), wirft 1 Handkarte ab (soweit er eine hat — der Stun gilt auch bei leerer Hand) und wählt ein
//      eigenes Ziel (Held oder Creature, nicht abbrechbar, nur Ziele, an denen ein Stun haften kann) für den Stun „bis zum
//      Ende seines nächsten Zuges". Das ist die Dauer 2 (nach dem Statusablauf dieses Zugendes: 1): Stun und Frost ticken nur am Zugende des KONTROLLEURS (`processStatusExpiry`);
//      der erste Tick fällt noch in diesen Zug, der zweite ans Ende seines nächsten.
//   ② „sacrificed" → `onCreatureSacrificed` (feuert VOR der Zerstörung, das Rind steht noch auf dem Brett). „you may": abbrechbare
//      Wahl eines gegnerischen Ziels, Stun für 1 Zug (Dauer 1).
//   „Opfern gilt als defeat" (Spielgestalter 16.11.2026): Ein Opfer löst BEIDE Effekte aus, ② zuerst, dann ① (das Rind ist da
//   schon vom Brett). Opfert man das Rind in der EIGENEN Runde, wählt man also selbst ein gegnerisches Ziel (②) UND erleidet ①
//   (Abwurf + eigenes Ziel betäubt). Opfert der Gegner es in SEINER Runde, trifft ① ihn.
//
//  ANIMATION (`play_cattle_ram`, public/app-fx-109.jsx): der Sprite des Rindes rammt das Ziel, Aufprall mit Pixel-Blitz, DANN fällt der Stun.
//   • ② (Rind steht noch): echte Figur verborgen, rammt, trabt heim (`ende: 'heim'`) — der Server wartet den ganzen Lauf ab, erst dann
//     geht das Rind in die Ablage.
//   • ① (Rind schon vom Brett): als Geist von seinem Platz aus (`from` = Todesplatz), löst sich nach dem Aufprall auf (`ende: 'weg'`).
//   Bei einem Opfer läuft also erst die Ramme zum gewählten Ziel von ②, danach die zum Ziel von ①.
//   `RAMM_*_MS` spiegeln `PP_FX109` (AUFPRALL_MS, PAUSE_MS, HEIM_MS, WEG_MS) — gemeinsam ändern.
// ═══════════════════════════════════════════

const { collectPlayerTargets } = require('./_bleed-shared');

const CARD_NAME = 'Sacred Cattle';
const RAMM_AUFPRALL_MS = 700;   // Aufprall (dort fällt der Stun)
const RAMM_PAUSE_MS = 150;      // Verschnaufen nach dem Aufprall
const RAMM_HEIM_MS = 520;       // Rücktrab (`ende: 'heim'`)
const RAMM_NACH_WEG_MS = 220;   // bei `ende: 'weg'` löst sich das Rind im Hintergrund auf; so lange wartet der Server noch

/** Kann an diesem Ziel ein Stun haften? (`immune`: kein Status. Schon Stunned: wählbar, der längere Stun gilt — Entscheidung 229, Spielgestalter 26.12.2026.) */
function kannBetaeubtWerden(engine, t) {
  if (!t) return false;
  if (t.type === 'hero') {
    const hero = engine.gs.players[t.owner]?.heroes?.[t.heroIdx];
    return !!hero?.name && hero.hp > 0 && !hero.statuses?.immune;
  }
  return !!(t.cardInstance || t._cardInstance);
}

/** Plätze für den Client: Heldenzone = `zoneSlot` −1. */
function zonenPlatz(t) {
  return { owner: t.owner, heroIdx: t.heroIdx, zoneSlot: t.type === 'hero' ? -1 : (t.slotIdx ?? t.zoneSlot ?? -1) };
}

/** Das Rind rammt das Ziel; wartet bis zum Aufprall. `ende`: 'heim' (Rind steht noch) | 'weg' (schon vom Brett). */
async function rammeBisAufprall(engine, von, ziel, ende) {
  engine._broadcastEvent('play_cattle_ram', { from: von, to: zonenPlatz(ziel), ende });
  await engine._delay(RAMM_AUFPRALL_MS);
}
/** Nach dem Stun: bei `heim` den Rücktrab abwarten (das Rind kommt erst heim, dann geht es in die Ablage), sonst nur kurz. */
async function rammeAusklingen(engine, ende) {
  await engine._delay(ende === 'heim' ? RAMM_PAUSE_MS + RAMM_HEIM_MS : RAMM_NACH_WEG_MS);
}

/** Stun auflegen (Held oder Creature). `dauer`: Ticks am Zugende des Kontrolleurs. */
async function betaeube(engine, t, wirker, dauer) {
  if (t.type === 'hero') {
    await engine.addHeroStatus(t.owner, t.heroIdx, 'stunned', { duration: dauer, appliedBy: wirker });
    return;
  }
  const inst = t.cardInstance || t._cardInstance || engine.kreaturAnBrett?.(t.owner, t.heroIdx, t.slotIdx);
  if (!inst) return;
  const angelegt = await engine.applyCreatureStatus(inst, 'stunned', { sourceOwner: wirker, duration: dauer, source: CARD_NAME });
  if (angelegt) engine.log('status_add', { target: inst.name, status: 'stunned', owner: t.owner });
}

/** ② Opfer: „you may choose a target your opponent controls and Stun it for 1 turn"; `von` = Platz des Rindes. */
async function opferStun(ctx, von) {
  const engine = ctx._engine;
  const pi = ctx.cardController ?? ctx.cardOwner;
  const ziel = await ctx.promptDamageTarget({
    side: 'enemy',
    types: ['hero', 'creature'],
    title: CARD_NAME,
    description: 'Choose a target your opponent controls to Stun for 1 turn.',
    confirmLabel: '💫 Stun!',
    confirmClass: 'btn-warning',
    appliesStatus: 'stunned',                                           // CPU-Ziel-Gate: welcher Status wird gelegt
    cancellable: true,                                                  // „you may"
    condition: (t, eng) => kannBetaeubtWerden(eng || engine, t),
  });
  if (!ziel) return;
  await rammeBisAufprall(engine, von, ziel, 'heim');
  await betaeube(engine, ziel, pi, 1);
  engine.log('sacred_cattle_stun', { player: engine.gs.players[pi]?.username, target: ziel.cardName, by: 'sacrifice' });
  engine.sync();
  await rammeAusklingen(engine, 'heim');
}

module.exports = {
  activeIn: ['support'],

  /** CPU: den eigenen Stun (Todeseffekt ①, Pflichtwahl) auf das entbehrlichste eigene Ziel legen: lieber eine Creature (schwächste zuerst) als einen Helden. */
  cpuResponse(engine, kind, promptData) {
    const ziele = kind === 'effectTarget' ? (promptData.validTargets || []).filter(t => !t.ineligible) : [];
    if (ziele.length && ziele.every(t => t.owner === (promptData.playerIdx ?? engine._cpuPlayerIdx))) {   // Opfer-Stun ② (Gegnerziele): die allgemeine Zielwahl
      const hp = (t) => (t.cardInstance ? engine.creatureCurrentHp?.(t.cardInstance) ?? 0 : 1e6);
      const kreaturen = ziele.filter(t => t.type === 'equip').sort((a, b) => hp(a) - hp(b));
      const pick = kreaturen[0] || ziele[0];
      return [pick.id];
    }
    return undefined;
  },

  hooks: {
    // Vom Rider Warg „als geopfert behandelt": es ist schon tot, `onCreatureDeath` sah noch kein Opfer. Ein echtes Opfer läuft unten beim Tod.
    onCreatureSacrificed: async (ctx) => {
      if (!ctx._treatedAsSacrifice || ctx.creature?.id !== ctx.card.id) return;   // nur das eigene Opfer
      const p = ctx.opferPlatz;
      if (p) await opferStun(ctx, { owner: p.seite, heroIdx: p.heroIdx, zoneSlot: p.zoneSlot });
    },

    // ① Tod: „the player whose turn it is must immediately discard 1 card and choose a target they control and Stun it until the end of their next turn"
    onCreatureDeath: async (ctx) => {
      const death = ctx.creature;
      if (!death || death.instId !== ctx.card.id) return;                    // nur der eigene Tod
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = death.controller ?? ctx.cardController ?? ctx.cardOwner;    // Kontrolleur zum Todeszeitpunkt
      const tp = gs.activePlayer;                                            // wessen Zug es ist, trifft es
      const ps = gs.players[tp];
      if (!ps) return;

      // ② zuerst: „When this Creature is sacrificed" — erst hier steht fest, dass das Opfer nicht gerettet wurde (Barrier of Undying nimmt den Opfer-Stempel zurück).
      if (ctx.card.counters?._sacrificedTurn === gs.turn) await opferStun(ctx, { owner: death.seite ?? death.owner, heroIdx: death.heroIdx, zoneSlot: death.zoneSlot });

      if ((ps.hand || []).length > 0) {
        await engine.actionPromptForceDiscard(tp, 1, {
          title: CARD_NAME,
          description: 'Sacred Cattle was defeated — you must discard 1 card.',
          source: CARD_NAME, sourceName: CARD_NAME, sourceOwner: pi,
          selfInflicted: tp === pi,
        });
      }

      // Das sterbende Rind selbst ist kein Ziel: seine Instanz steht während des Hooks noch als „support" im Register.
      const optionen = collectPlayerTargets(engine, tp).filter(t => t.cardInstance?.id !== death.instId && kannBetaeubtWerden(engine, t));
      if (optionen.length === 0) {
        engine.log('sacred_cattle_no_target', { player: ps.username });
        engine.sync();
        return;
      }
      const pick = await engine.promptEffectTarget(tp, optionen, {
        title: CARD_NAME, source: CARD_NAME,
        description: 'Sacred Cattle was defeated — choose a target you control to Stun until the end of your next turn.',
        confirmLabel: '💫 Stun!', confirmClass: 'btn-warning',
        cancellable: false, maxTotal: 1, minRequired: 1,   // pflichtwahl: „must … choose" — der Zugspieler hat schon abgeworfen
        _skipRedirectCheck: true, _skipPostTargetReactions: true, ignoreUntargetable: true,
      });
      const gewaehlt = (pick && pick.length) ? (optionen.find(t => t.id === pick[0]) || optionen[0]) : optionen[0];
      if (!gewaehlt) return;

      const von = { owner: death.seite ?? death.owner, heroIdx: death.heroIdx, zoneSlot: death.zoneSlot };
      await rammeBisAufprall(engine, von, gewaehlt, 'weg');
      // „bis zum Ende seines nächsten Zuges": zwei Zugenden des Zugspielers. Fällt das Rind erst am Zugende (Gloomy Village), ist der Ablauf dieses Zuges schon gelaufen — dann eines.
      await betaeube(engine, gewaehlt, tp, engine.statusAblaufVorbei() ? 1 : 2);
      engine.log('sacred_cattle_stun', { player: ps.username, target: gewaehlt.cardName, by: 'defeat' });
      engine.sync();
      await rammeAusklingen(engine, 'weg');
    },
  },
};
