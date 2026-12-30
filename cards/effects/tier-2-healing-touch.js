// ═══════════════════════════════════════════
//  CARD EFFECT: "Tier 2 - Healing Touch"
//  Spell (Magic Arts / Support Magic Lv2, Normal) — „Tiered Spells" (PP MBS1), Regeln: `_tier-shared.js`
//
//  "Choose a Hero you control and remove any number of negative status effects from it. Your opponent may then do
//  the same. For the rest of the game, all "Tier 3 - Revivification" Spells revive their target with 40 additional
//  current and max HP. This Spell can never be used as an additional Action."
//
//  Du wählst einen eigenen (kontrollierten) Hero, danach darf der Gegner dasselbe tun. Mit dem Mend-Bonus heilt die
//  Karte jeden Hero um 80 je Mend, von dem sie mindestens 1 Status entfernt hat.
// ═══════════════════════════════════════════

const T = require('./_tier-shared');

const CARD_NAME = 'Tier 2 - Healing Touch';
const JE_MEND = 80;

const heldenVon = (engine, seite) => engine.getControlledHeroTargets(seite).filter(t => {
  const h = engine.gs.players[t.owner]?.heroes?.[t.heroIdx];
  return h && h.hp > 0;
});

/** Status dieses Helden wählen und entfernen; liefert true, wenn mindestens einer entfernt wurde. */
async function reinige(engine, waehler, ziel, cancellable) {
  const eintraege = engine.cleansableHeroEntries(ziel.owner, ziel.heroIdx);
  if (!eintraege.length) return false;
  const h = engine.gs.players[ziel.owner].heroes[ziel.heroIdx];
  const antwort = await engine.promptGeneric(waehler, {
    type: 'statusSelect', targetName: ziel.cardName, statuses: eintraege, title: CARD_NAME,
    description: `Choose status effects to remove from ${ziel.cardName}.`, confirmLabel: '✋ Heal', cancellable, cpuDispatch: CARD_NAME,
  });
  const keys = antwort?.selectedStatuses || [];
  if (!keys.length) return false;
  const weg = await engine.cleanseHeroStatuses(h, ziel.owner, ziel.heroIdx, keys, CARD_NAME, { sourceOwner: waehler });
  return (weg || []).length > 0;
}

module.exports = {
  // ★ CPU-Lücke (siehe `_cpu-leitplanken.js`): wer Rails für ein Deck mit dieser Karte baut, muss sie behandeln.
  cpuLuecke: 'Wen sie reinigt und ob der Gegner davon mehr hat, wägt die CPU nicht ab.',

  nurEigeneZusatzaktion: true,

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine, gs = engine.gs, pi = ctx.cardOwner, heroIdx = ctx.cardHeroIdx;
      const hero = ctx.attachedHero || gs.players[pi]?.heroes?.[heroIdx];
      if (!hero?.name || engine.wirkerBesiegt(hero)) return;
      const eigene = heldenVon(engine, pi);
      if (!eigene.length) { gs._spellCancelled = true; return; }
      const ids = await engine.promptEffectTarget(pi, eigene, {
        title: CARD_NAME, source: CARD_NAME, description: 'Choose a Hero you control.', confirmLabel: '✋ Touch', confirmClass: 'btn-success',
        cancellable: true, maxSelect: 1, maxTotal: 1,
      });
      const meiner = eigene.find(t => t.id === ids?.[0]);
      if (!meiner) { gs._spellCancelled = true; return; }
      const geheilt = [];
      await T.zeige(engine, 'touch', { to: [T.ortZiel(meiner)] }, 700);
      if (await reinige(engine, pi, meiner, false)) geheilt.push(meiner);

      const gi = engine.opponentOf(pi);
      const gegnerHelden = heldenVon(engine, gi).filter(t => engine.cleansableHeroEntries(t.owner, t.heroIdx).length > 0);
      if (gegnerHelden.length) {
        const wahl = await engine.promptEffectTarget(gi, gegnerHelden, {
          title: CARD_NAME, source: CARD_NAME, description: 'You may choose one of your Heroes to remove negative status effects from.',
          confirmLabel: '✋ Touch', confirmClass: 'btn-success', cancellable: true, maxSelect: 1, maxTotal: 1,
        });
        const seiner = gegnerHelden.find(t => t.id === wahl?.[0]);
        if (seiner) {
          await T.zeige(engine, 'touch', { to: [T.ortZiel(seiner)] }, 700);
          if (await reinige(engine, gi, seiner, true)) geheilt.push(seiner);
        }
      }

      const menge = JE_MEND * T.bonus(gs, 'touch');
      if (menge > 0) for (const t of geheilt) {
        const h = gs.players[t.owner]?.heroes?.[t.heroIdx];
        if (h && h.hp > 0) await ctx.healHero(h, menge);
      }
      T.gibBonus(engine, pi, 'reviv', CARD_NAME);
    },
  },

  cpuResponse(engine, art, daten) {
    if (art === 'target' || art === 'effectTarget') {
      const liste = daten.validTargets || [];
      const zahl = (t) => engine.cleansableHeroEntries(t.owner, t.heroIdx).length;
      const beste = [...liste].sort((a, b) => zahl(b) - zahl(a))[0];
      return beste ? [beste.id] : undefined;
    }
    if (art === 'generic' && daten?.type === 'statusSelect') return { selectedStatuses: (daten.statuses || []).map(s => s.key) };
    return undefined;
  },
};
