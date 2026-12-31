// ═══════════════════════════════════════════
//  CARD EFFECT: "Saint Gwen, the Blood Fanatic"
//  Hero (400 HP, 80 ATK — Alchemy/Fighting) — PP MBS1, `_blut-shared.js`
//
//  "Whenever this Hero performs an Attack, you may sacrifice a Creature you control that was not summoned this turn
//   before the Attack resolves. If you do, permanently increase this Hero's Attack stat by 20 times the number of
//   Bleeding targets on the board."
//
//  Gefragt wird im Hook `onBeforeAttackResolve` — VOR dem Rumpf der Attack, weil viele Attacks den Angriffswert schon
//  vor der Zielwahl lesen. Nach dem Opfer ist die Attack verbindlich (`_attackeVerbindlich`). Gezählt wird NACH dem
//  Opfer samt Todes-Effekten: das geopferte Ziel zählt nicht mehr, ein dabei neu blutendes (Ritual Animal) schon.
// ═══════════════════════════════════════════

const B = require('./_blut-shared');
const { collectPlayerTargets, isTargetBleeding } = require('./_bleed-shared');

const CARD_NAME = 'Saint Gwen, the Blood Fanatic';
const JE_ZIEL = 20;

/** Blutende Ziele beider Seiten. */
function blutende(engine) {
  return engine.gs.players.flatMap((_, p) => collectPlayerTargets(engine, p).filter(t => isTargetBleeding(engine, t)));
}

module.exports = {
  // ★ CPU-Lücke (siehe `_cpu-leitplanken.js`): wer Rails für ein Deck mit dieser Karte baut, muss sie behandeln.
  cpuLuecke: 'Die CPU opfert nur ein „Ritual Animal" oder wenn schon 3+ Ziele bluten; sie baut Gwen nicht gezielt auf.',

  activeIn: ['hero'],

  cpuResponse(engine, art, daten) {
    if (art !== 'effectTarget') return undefined;
    const ziele = (daten.validTargets || []).filter(t => !t.ineligible);
    const tier = ziele.find(t => t.cardName === 'Ritual Animal') || (blutende(engine).length >= 3 ? ziele[0] : null);
    return tier ? [tier.id] : [];
  },

  hooks: {
    onBeforeAttackResolve: async (ctx) => {
      const engine = ctx._engine, inst = ctx.card;
      if (!inst || inst.zone !== 'hero' || ctx.heroIdx !== inst.heroIdx || ctx.heroOwner !== inst.owner) return;
      const seite = inst.owner, hi = inst.heroIdx, hero = engine.gs.players[seite]?.heroes?.[hi];
      if (!hero?.name || hero.hp <= 0 || engine._isHeroEffectSilenced(seite, hi)) return;
      const pi = engine.heroSideOf(seite, hero);
      const ziele = B.opferZiele(engine, pi, CARD_NAME, i => i.turnPlayed !== engine.gs.turn);
      if (!ziele.length) return;
      const ids = await engine.promptEffectTarget(pi, ziele, {
        title: CARD_NAME, source: CARD_NAME,
        description: `Before ${ctx.attackName} resolves: you may click a Creature to sacrifice it. ${hero.name} then permanently gains ${JE_ZIEL} Attack per Bleeding target on the board.`,
        cancellable: true, maxTotal: 1, autoConfirm: true, ohneConfirm: true, greenSelect: true,
        // Wahl des Preises: keine Zielwahl der Attack — keine Fenster, kein Trefferprotokoll, Abbruch nimmt die Attack nicht zurück.
        anwenderWahl: true, keineTrefferwahl: true, gegnerWahl: true, noSpellCancel: true, _skipDamageLog: true,
      });
      const t = ziele.find(z => z.id === ids?.[0]);
      if (!t) return;
      if (await engine._passivAusloesungNegiert(CARD_NAME, pi, hi, {})) { engine.sync(); return; }
      await B.zeige(engine, 'gwen', { from: B.ortInst(engine, t.cardInstance), to: [B.ortHeld(seite, hi)] }, 350);
      if (!await B.opfere(engine, pi, t.cardInstance, CARD_NAME, hi)) return;
      engine.gs._attackeVerbindlich = { pi, cardName: ctx.attackName };
      const n = blutende(engine).length;
      if (n > 0 && engine.actionPermAtk(hero, seite, hi, JE_ZIEL * n, CARD_NAME)) {
        await B.zeige(engine, 'rausch', { from: B.ortHeld(seite, hi), to: [B.ortHeld(seite, hi)] }, 500);
      }
      engine.log('saint_gwen', { player: engine.gs.players[pi]?.username, creature: t.cardName, targets: n, atk: JE_ZIEL * n });
      engine.sync();
    },
  },
};
