// ═══════════════════════════════════════════
//  CARD EFFECT: "Tier 3 - Inferno"
//  Spell (Destruction Magic / Magic Arts Lv3, Normal) — „Tiered Spells" (PP MBS1), Regeln: `_tier-shared.js`
//
//  "Deal 150 damage, split in any way you want between any number of targets on the board. This Spell must deal
//  damage in multiples of 10 to each affected target. If you have already used at least 1 "Tier 1" and 1 "Tier 2"
//  Spell this game and this is the first "Tier" Spell you use this turn, this counts as an additional Action. This
//  Spell cannot be used as an additional Action, except by its own effect."
//
//  Der Flare-Bonus erhöht den Gesamtschaden um 50 je Flare (für beide Spieler). Verteilt wird im Fenster
//  `damageSplit` (app-board.jsx), in Zehnern, auf beliebig viele Ziele.
// ═══════════════════════════════════════════

const T = require('./_tier-shared');
const { nurEinZiel } = require('./_einzelziel-shared');

const CARD_NAME = 'Tier 3 - Inferno';
const SCHADEN = 150, JE_FLARE = 50, SCHRITT = 10;

const gesamt = (gs) => SCHADEN + JE_FLARE * T.bonus(gs, 'inferno');

/** Gültige Aufteilung? { id: betrag } — Zehner, > 0, Summe genau `total`. */
function pruefe(aufteilung, ziele, total, hoechstens = Infinity) {
  const eintraege = Object.entries(aufteilung || {}).map(([id, n]) => [ziele.find(t => t.id === id), Number(n)]);
  if (!eintraege.length || eintraege.length > hoechstens || eintraege.some(([t, n]) => !t || !Number.isInteger(n) || n <= 0 || n % SCHRITT !== 0)) return null;
  return eintraege.reduce((s, [, n]) => s + n, 0) === total ? eintraege : null;
}

module.exports = {
  // ★ CPU-Lücke (siehe `_cpu-leitplanken.js`): wer Rails für ein Deck mit dieser Karte baut, muss sie behandeln.
  cpuLuecke: 'Die Verteilung folgt nur einer Daumenregel (Gegner abräumen, Rest aufs zäheste); eigene Ziele (Combos) nie.',

  requiresTarget: true,
  nurEigeneZusatzaktion: true,
  inherentAction: (gs, pi) => T.zusatzTier3(gs, pi),

  spellPlayCondition: (gs, pi) => !gs.players[pi]?._keinSchaden,

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine, gs = engine.gs, pi = ctx.cardOwner, heroIdx = ctx.cardHeroIdx, ps = gs.players[pi];
      const hero = ctx.attachedHero || ps?.heroes?.[heroIdx];
      if (!hero?.name || engine.wirkerBesiegt(hero)) return;
      const total = gesamt(gs);
      const roh = [];
      for (let p = 0; p < engine.playerCount(); p++) roh.push(...engine.getHeroTargets(p), ...engine.getCreatureTargets(p));
      const ziele = engine.waehlbareZiele(pi, roh, { title: CARD_NAME, source: CARD_NAME });
      if (!ziele.length) { gs._spellCancelled = true; return; }
      const hp = (t) => (t.type === 'hero' ? gs.players[t.owner]?.heroes?.[t.heroIdx]?.hp : (t.cardInstance?.counters?.currentHp ?? engine._getCardDB()[t.cardName]?.hp)) || 0;
      const einzeln = nurEinZiel(engine, ctx.cardHeroOwner ?? pi, heroIdx);   // Ida: „can never hit more than 1 target with a Destruction Spell"
      const antwort = await engine.promptGeneric(pi, {
        type: 'damageSplit', title: CARD_NAME, description: einzeln ? `Choose 1 target to take all ${total} damage (${hero.name} can't hit more).` : `Split ${total} damage between any number of targets, in steps of ${SCHRITT}.`,
        total, step: SCHRITT, ...(einzeln ? { maxTargets: 1 } : {}), cancellable: true,
        targets: ziele.map(t => ({ id: t.id, type: t.type, owner: t.owner, heroIdx: t.heroIdx, slotIdx: t.slotIdx, cardName: t.cardName, hp: hp(t), seite: engine.zielSeite(t, t.owner) === pi ? 'own' : 'opp' })),
      });
      let wahl = antwort && !antwort.cancelled ? pruefe(antwort.alloc, ziele, total, einzeln ? 1 : Infinity) : null;
      if (!wahl) { gs._spellCancelled = true; return; }
      // Die Ziele der Aufteilung sind GEWÄHLT (Spielgestalter 31.12.2026): Umleitungen, „is chosen"-Surprises (Spike Trap) und Reaktionen öffnen wie bei jeder Zielwahl.
      const nach = await engine.gewaehltFenster(ctx.card, wahl.map(([t]) => t), ziele, { damageType: 'destruction_spell', title: CARD_NAME });
      if (!nach) return;   // negiert
      wahl = wahl.map(([, n], i) => [nach[i], n]).filter(([t]) => t);
      await T.zeige(engine, 'inferno', { from: T.ortHeld(ctx.cardHeroOwner, heroIdx), to: wahl.map(([t, n]) => ({ ...T.ortZiel(t), n })), total }, 1100);
      await engine.dealDamageToTargets(ctx.card, wahl.map(([t, n]) => ({
        ...(t.type === 'hero' ? { type: 'hero', owner: t.owner, heroIdx: t.heroIdx } : { type: 'creature', inst: t.cardInstance || engine.kreaturAnBrett(t.owner, t.heroIdx, t.slotIdx) }),
        amount: n,
      })), { damage: 0, damageType: 'destruction_spell', sourceName: CARD_NAME, animDelay: 0, hitDelay: 60, surpriseCheck: false, postTargetCheck: false });
    },
  },

  // CPU: gegnerische Ziele nach Trefferpunkten von unten abräumen, Rest auf das zäheste.
  cpuResponse(engine, art, daten) {
    if (art !== 'generic' || daten?.type !== 'damageSplit') return undefined;
    const feinde = (daten.targets || []).filter(t => t.seite === 'opp').sort((a, b) => a.hp - b.hp);
    if (!feinde.length) return { cancelled: true };
    let rest = daten.total;
    if (daten.maxTargets === 1) return { alloc: { [(feinde.filter(t => t.hp <= rest).pop() || feinde[feinde.length - 1]).id]: rest } };
    const alloc = {};
    for (const t of feinde) {
      const n = Math.ceil(t.hp / SCHRITT) * SCHRITT;
      if (n > 0 && n <= rest) { alloc[t.id] = n; rest -= n; }
    }
    if (rest > 0) { const t = feinde[feinde.length - 1]; alloc[t.id] = (alloc[t.id] || 0) + rest; }
    return { alloc };
  },
};
