// ═══════════════════════════════════════════
//  CARD EFFECT: "Loving Puppet Pavi"
//  Token (Normal) — Puppets, PP MSIN
//
//  "… You may once per turn summon a Creature
//  from your hand as an additional Action, but
//  if you do, its current and max HP become 1.
//  No other Token in the corresponding Hero's
//  Support Zones can use its active effect for
//  the rest of the turn afterwards. If the
//  corresponding Hero's name is "Tri Fecta, the
//  Puppet Master", immediately replace this
//  Token with a "Destructive Puppet Shishi"
//  Token."
//
//  Als Ruling 6 (2.9.): Summoning-Magic-Level und
//  Kosten gelten ganz normal — nur die Action ist
//  zusaetzlich (kein „place").
//
//  Umsetzung (v706, Als Vorgabe 3.9.: Subroutine
//  wie Drill Sergeant — NUR die Zusatzbeschwoerung
//  ist moeglich, abbrechbar)
//  ────────────────
//  • `performImmediateActionAnyHero` (Spider-
//    Dance-Muster): Immediate-Action-Modus, auf
//    Creatures beschraenkt, Helden-Picker bei
//    mehreren Kandidaten; Level/Schule/Summon-
//    barkeit kommen aus `getHeroEligibleActionCards`
//    (Als Ruling 6). Abbruch → `return false`,
//    kostet nichts (kein HOPT, keine Sperre).
//  • HP-1-Rider direkt auf der frisch beschworenen
//    Instanz (eigene Seite, gleicher Name,
//    turnPlayed = jetzt, juengste Instanz).
// ═══════════════════════════════════════════

const { hasCardType, ZONES } = require('./_hooks');
const {
  PUPPET_TOKEN_BASE, PUPPET_TOKEN_HOOKS, puppetGlow, PAVI, canUsePuppetActive, lockPuppetActives,
} = require('./_puppets-shared');

const CARD_NAME = PAVI;

function creatureInHand(engine, pi) {
  const ps = engine.gs.players[pi];
  const cardDB = engine._getCardDB();
  // ★ 12.11. (Vorgabe: Effekte, die Karten aus der Hand BENUTZEN, greifen auch auf Crestinas Extra-Hand zu): Hand + Vorrat.
  return engine.handUndVorratListe(pi).some(n => hasCardType(cardDB[n], 'Creature'));
}

/** Kann irgendein kontrollierter Hero jetzt eine Creature von der Hand beschwören? Dieselbe Sammlung wie die Zusatzaktion selbst. */
function beschwoerbar(engine, pi) {
  const cardDB = engine._getCardDB();
  return engine._zusatzaktionsHelden(pi).some(({ seite, heroIdx }) =>
    engine.getHeroEligibleActionCards(pi, heroIdx, seite === pi ? null : seite, { effektBeschwoerung: true }).some(n => cardDB[n]?.cardType === 'Creature'));
}

module.exports = {
  ...PUPPET_TOKEN_BASE,
  hooks: { ...PUPPET_TOKEN_HOOKS },

  canActivateCreatureEffect(ctx) {
    if (!canUsePuppetActive(ctx)) return false;
    if (ctx._engine.zusatzaktionGesperrt(ctx.cardOwner)) return false;   // ★ Spielgestalter 14.12.2026: Mission ohne Ladung / Duigno — die Zusatzaktion fände nicht statt
    return creatureInHand(ctx._engine, ctx.cardOwner) && beschwoerbar(ctx._engine, ctx.cardOwner);
  },

  onCreatureEffect: async (ctx) => {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const inst = ctx.card;
    if (!creatureInHand(engine, pi)) return false;
    puppetGlow(engine, pi, inst);   // v707: ohne Wartezeit

    const vorher = new Set(engine.cardInstances.filter(c => c.zone === ZONES.SUPPORT).map(c => c.id));
    const res = await engine.performImmediateActionAnyHero(pi, {
      title: CARD_NAME, erzwingbar: true,
      description: 'You may summon a Creature from your hand as an additional Action — its current and max HP become 1.',
      allowedCardTypes: ['Creature'],
      skipAbilities: true,
      skipHeroEffects: true,
      cancellable: true,
    });
    if (!res?.played || !res.cardName) return false;   // abgebrochen: kostet nichts

    // HP-1-Rider auf der frisch beschworenen Instanz.
    const cands = engine.cardInstances.filter(c =>
      (c.controller ?? c.owner) === pi && c.zone === ZONES.SUPPORT
      && c.name === res.cardName && c.turnPlayed === gs.turn && !vorher.has(c.id));
    // Die ZUERST gelandete ist Pavis Creature — ihr eigener Effekt kann eine gleichnamige zweite nachlegen (Cloudy Slime).
    const fresh = cands[0];
    if (fresh) {
      fresh.counters.maxHp = 1;   // engine-direkt-ok: Startwerte der frisch beschworenen Kreatur („its current and max HP become 1")
      fresh.counters.currentHp = 1;   // engine-direkt-ok: wie oben
      engine._broadcastEvent('play_zone_animation', {
        type: 'puppet_swap_pavi', owner: engine.physicalSide(fresh), heroIdx: fresh.heroIdx, zoneSlot: fresh.zoneSlot,
      });
      engine.log('pavi_hp_one', { player: gs.players[pi]?.username, creature: fresh.name });
    } else {
      engine.log('pavi_hp_one_missed', { player: gs.players[pi]?.username, creature: res.cardName });
    }
    lockPuppetActives(engine, ctx.cardHeroOwner ?? pi, inst.heroIdx, inst.id);
    engine.sync();
    return true;
  },
};
