// ═══════════════════════════════════════════
//  CARD EFFECT: "Grand Inquisitor Karian"
//  Hero (500 HP, 100 ATK — Support Magic + Toughness)
//
//  Text seit dem 2.1.2027 (Spielgestalter: „Er verliert einfach einen Effekt. Dafür geht sein Angriffswert von 60 auf 100 hoch."):
//  "Any damage this Hero would take from negative status effects is applied as healing instead. Other negative status
//  effects don't affect this Hero."
//
//  1) Status mit Schaden (Burn, Poison, Bleed; `damageSourceName`) haften, ihr Schaden heilt ihn stattdessen (`_statusHealsInstead`).
//     Bleed: Spielgestalter 2.1.2027 („Bleeding soll heilen"), vorher war er dagegen immun.
//  2) Jeder andere negative Status — jetzt auch Frozen und Stunned — erreicht ihn nicht: je Status der Stempel seines
//     `immuneKey` (`hero.statuses.freeze_immune = 1` …), den `addHeroStatus` liest. Ein Status, der schon lag, als der Hero zu
//     Karian wurde (True Form …), ruht (`vonStatusUnberuehrt` → `_status-ruhe-shared.js`).
//
//  Neue Status gelten von selbst: beide Gruppen lesen `STATUS_EFFECTS`.
//  Früher (bis 1.1.2027) handelte er trotz Frozen/Stunned und bekam dafür eine zweite Action; das ist ersatzlos entfallen.
// ═══════════════════════════════════════════

const { STATUS_EFFECTS, getStatusDamageSourceNames, getNegativeStatuses } = require('./_hooks');

/** Erreicht dieser Status ihn nicht (alles außer den Status mit Schaden)? */
const unberuehrt = (status) => !!STATUS_EFFECTS[status]?.negative && !STATUS_EFFECTS[status].damageSourceName;

/** Karians Hero aus dem Hook-Kontext (Brettseite, auch wenn er gerade übernommen ist). */
const karianHero = (ctx) => ctx._engine.gs.players[ctx.cardOriginalOwner]?.heroes?.[ctx.cardHeroIdx] || null;

/** Ein Mummy Token ERSETZT seinen Effekt, und unter „Piggyfied Hero" ist er negiert, ohne dass das ein Status ist: dann ruht alles. */
function wirktGerade(ctx) {
  const e = ctx._engine, seite = ctx.cardOriginalOwner, hi = ctx.cardHeroIdx;
  return !e._isHeroMummified(seite, hi) && !e._isHeroPiggyfied(seite, hi);
}
const aktiveKarian = (ctx) => (wirktGerade(ctx) ? karianHero(ctx) : null);

/** Die Immunitäten stempeln; idempotent, denn ein Revive räumt `hero.statuses`. */
function stempeln(hero) {
  if (!hero?.name || hero.hp <= 0) return;
  if (!hero.statuses) hero.statuses = {};
  for (const name of getNegativeStatuses()) {
    const key = STATUS_EFFECTS[name].immuneKey;
    if (key && unberuehrt(name)) hero.statuses[key] = 1;   // engine-direkt-ok: eigener Heldeneffekt (Immunitäts-Stempel, Quelle = der Held selbst)
  }
}

/** Nur die eigenen Stempel (Wert 1) wieder abnehmen. */
function stempelAblegen(hero) {
  for (const name of getNegativeStatuses()) {
    const key = STATUS_EFFECTS[name].immuneKey;
    if (key && hero.statuses?.[key] === 1) delete hero.statuses[key];   // engine-direkt-ok: Gestalt verloren bzw. Effekt ersetzt, eigene Stempel fallen
  }
  delete hero._karianRuht;
}

/** Mummy Token/Piggyfied kam oder ging: Stempel ab- bzw. wieder anlegen. */
function abgleichen(ctx) {
  const hero = karianHero(ctx);
  if (!hero?.name) return;
  if (!wirktGerade(ctx)) { if (!hero._karianRuht) { stempelAblegen(hero); hero._karianRuht = true; } return; }
  if (!hero._karianRuht) return;
  delete hero._karianRuht;
  stempeln(hero);
}

module.exports = {
  activeIn: ['hero'],
  // W12 (Al, Q114): Frost/Betaeubung/Negation hindern Karian nie — Marke fuer `engine.heroIgnoresHaltStatuses` (Direkt-Schreiber der Negation: Anhaengsel, Weakening Crystal).
  ignoresHaltStatuses: true,
  // Sein Effekt ruht durch keinen Status (wie Beato): er schützt gerade davor.
  bypassStatusFilter: true,
  vonStatusUnberuehrt: unberuehrt,

  hooks: {
    onGameStart: (ctx) => stempeln(aktiveKarian(ctx)),
    onPlay: (ctx) => stempeln(aktiveKarian(ctx)),
    onTurnStart: (ctx) => { abgleichen(ctx); stempeln(aktiveKarian(ctx)); },
    onPhaseStart: (ctx) => abgleichen(ctx),
    onCardEnterZone: (ctx) => abgleichen(ctx),
    onCardLeaveZone: (ctx) => {
      const geht = ctx.leavingCard || ctx.card;
      if (karianHero(ctx)?._karianRuht && geht?.zone === 'support') ctx._engine.nachAbgangEinmal(geht, `karian:${ctx.card.id}`, () => abgleichen(ctx));
    },
    onHeroRevive: (ctx) => {
      if (ctx.playerIdx === ctx.cardOriginalOwner && ctx.heroIdx === ctx.cardHeroIdx) stempeln(aktiveKarian(ctx));
    },
    /** Geliehen (??? the Shapeshifter) oder überdeckt: die Immunitäten gehen mit der Gestalt (H01-heroes-14). */
    onIdentityLost: (ctx) => { const hero = karianHero(ctx); if (hero) stempelAblegen(hero); },

    beforeDamage: (ctx) => {
      const hero = aktiveKarian(ctx);
      if (!hero || ctx.target !== hero || !getStatusDamageSourceNames().includes(ctx.source?.name)) return;
      if (hero.hp <= 0) { ctx.cancel(); return; }
      ctx.setFlag('_statusHealsInstead', ctx.card);   // die Engine heilt nach allen Hooks den ENDBETRAG (Goff, Bloom, Paraseed, Bulwark Snake), wie bei Continent Corruptor
    },
  },
};
