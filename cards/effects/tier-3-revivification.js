// ═══════════════════════════════════════════
//  CARD EFFECT: "Tier 3 - Revivification"
//  Spell (Magic Arts / Support Magic Lv3, Normal) — „Tiered Spells" (PP MBS1), Regeln: `_tier-shared.js`
//
//  "You cannot use this Spell unless you have already used at least 1 "Tier 1" and 1 "Tier 2" Spell this game. Your
//  opponent has to choose one of your defeated Heroes. That Hero is revived with 150 current and max HP. The next
//  time it is defeated, it and all cards in its Ability Zones are deleted. If this is the first Spell you use this
//  turn, this counts as an additional Action. This Spell cannot be used as an additional Action, except by its own
//  effect."
//
//  Der Gegner wählt den besiegten Hero. Der Healing-Touch-Bonus erhöht aktuelle und max. HP um 40 je Touch. Danach
//  trägt der Hero `_tierDoomed`: beim nächsten Besiegen wird er samt Abilities gelöscht
//  (`engine._loeschErsatzBeimBesiegen`).
// ═══════════════════════════════════════════

const T = require('./_tier-shared');

const CARD_NAME = 'Tier 3 - Revivification';
const LP = 150, JE_TOUCH = 40;

const lpNeu = (gs) => LP + JE_TOUCH * T.bonus(gs, 'reviv');

/** Besiegte Heroes von `pi`, die wiederbelebt werden können. */
function tote(engine, pi) {
  const gs = engine.gs, out = [];
  (gs.players[pi]?.heroes || []).forEach((h, hi) => {
    if (h?.name && h.hp <= 0 && engine.canReviveHero(h, { maxHpCap: lpNeu(gs) })) out.push({ id: `hero-${pi}-${hi}`, type: 'hero', owner: pi, heroIdx: hi, cardName: h.name });
  });
  return out;
}

module.exports = {
  // ★ CPU-Lücke (siehe `_cpu-leitplanken.js`): wer Rails für ein Deck mit dieser Karte baut, muss sie behandeln.
  cpuLuecke: 'Die CPU spielt die Karte ohne Plan für den Lösch-Fluch (welcher Hero sich lohnt, entscheidet der Gegner).',

  nurEigeneZusatzaktion: true,
  inherentAction: (gs, pi) => T.erstesMalImZug(gs, pi),

  spellPlayCondition: (gs, pi, engine) => T.darfTier3(gs, pi) && (!engine || tote(engine, pi).length > 0),

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine, gs = engine.gs, pi = ctx.cardOwner, heroIdx = ctx.cardHeroIdx;
      const hero = ctx.attachedHero || gs.players[pi]?.heroes?.[heroIdx];
      if (!hero?.name || engine.wirkerBesiegt(hero)) return;
      const liste = tote(engine, pi);
      if (!liste.length) { gs._spellCancelled = true; return; }
      let ziel = liste[0];
      if (liste.length > 1) {
        const gi = engine.opponentOf(pi);
        // Pflichtwahl („Your opponent has to choose"): kein Abbrechen — der Zwang lässt auch den Server eine Abbruch-Nachricht abweisen.
        let ids;
        engine.zwangBeginnen(gi);
        try {
          ids = await engine.promptEffectTarget(gi, liste, {
            title: CARD_NAME, source: CARD_NAME, description: 'Your opponent is reviving a Hero — you choose which one.', confirmLabel: '🕊️ This one', confirmClass: 'btn-success',
            cancellable: false, minRequired: 1, maxSelect: 1, maxTotal: 1,
          });
        } finally { engine.zwangBeenden(); }
        ziel = liste.find(t => t.id === ids?.[0]) || liste[0];
      }
      await T.zeige(engine, 'reviv', { to: [T.ortZiel(ziel)] }, 1200);
      const lp = lpNeu(gs);
      const ok = await engine.actionReviveHero(ziel.owner, ziel.heroIdx, lp, { maxHpCap: lp, ohneDeckel: true, source: { name: CARD_NAME, owner: pi }, animationType: 'holy_revival' });
      if (!ok) return;
      const h = gs.players[ziel.owner].heroes[ziel.heroIdx];
      h._tierDoomed = true;
      (h.buffs || (h.buffs = {})).tier_doomed = true;   // engine-direkt-ok: reine Anzeige (Abzeichen), die Wirkung hängt an `_tierDoomed`
      engine.log('tier_doomed', { hero: h.name, player: gs.players[ziel.owner]?.username });
      engine.sync();
    },
  },

  // CPU als Gegner: den schwächsten wählen.
  cpuResponse(engine, art, daten) {
    if (art !== 'target' && art !== 'effectTarget') return undefined;
    const held = (t) => engine.gs.players[t.owner]?.heroes?.[t.heroIdx];
    const beste = [...(daten.validTargets || [])].sort((a, b) => ((held(a)?.atk || 0) - (held(b)?.atk || 0)))[0];
    return beste ? [beste.id] : undefined;
  },
};
