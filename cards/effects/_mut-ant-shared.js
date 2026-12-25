// ═══════════════════════════════════════════
//  Mut-Ants (PP MBS1) — gemeinsamer Baustein
//
//  Archetyp: `archetype: 'Mut-Ants'` in cards.json (nicht der Name).
//  • Brutmarker: an Kreaturen `inst.counters.incubationCounter`, an Formikael `hero._incubationCounters`.
//  • „one of your Heroes is Formikael": ein UNBESIEGTER Hero dieses Namens, den der Spieler kontrolliert
//    (Frost/Betäubung ändern daran nichts; der Schadensbonus ruht dabei allerdings, weil Hero-Hooks schweigen).
//  • Bilder: `play_zone_animation` Typ `mut_*` (app-fx-145.jsx) mit Start (`origin…`) und Zielen (`targets`).
// ═══════════════════════════════════════════

'use strict';

const { hasCardType } = require('./_hooks');

const EGG = "Mut-Ant King's Egg";
const KING = 'Formikael, the Mut-Ant King';
const ARCHETYP = 'Mut-Ants';

function istMutAnt(engine, name) {
  return !!name && engine._getCardDB()[name]?.archetype === ARCHETYP;
}

function istMutAntKreatur(engine, name) {
  const cd = engine._getCardDB()[name];
  return !!cd && cd.archetype === ARCHETYP && hasCardType(cd, 'Creature');
}

const steuerer = (inst) => inst?.controller ?? inst?.owner;

/** Kontrollierte Königseier auf dem Brett. */
function eier(engine, pi) {
  return engine.cardInstances.filter(c => c.name === EGG && c.zone === 'support' && !c.faceDown
    && steuerer(c) === pi && !engine.kreaturImAbgang(c));
}

function brut(x) {
  if (!x) return 0;
  return x.counters ? (x.counters.incubationCounter || 0) : (x._incubationCounters || 0);
}

/** Brutmarker auf ein Ei legen (mit Bild und Log). */
function legeBrut(engine, ei, n, quelle) {
  if (!ei?.counters || !(n > 0)) return 0;
  ei.counters.incubationCounter = brut(ei) + n;
  const seite = engine.physicalSide(ei);
  engine._broadcastEvent('play_zone_animation', { type: 'mut_brut', owner: seite, heroIdx: ei.heroIdx, zoneSlot: ei.zoneSlot, anzahl: brut(ei) });
  engine.log('mut_ant_incubation', { card: ei.name, added: n, total: brut(ei), by: quelle || null, player: engine.gs.players[steuerer(ei)]?.username });
  engine.sync();
  return n;
}

/** Unbesiegte Formikaels unter der Kontrolle von `pi`. */
function koenige(engine, pi) {
  const out = [];
  engine.gs.players.forEach((ps, seite) => {
    (ps?.heroes || []).forEach((hero, heroIdx) => {
      if (hero?.name === KING && hero.hp > 0 && engine.heroSideOf(seite, hero) === pi) out.push({ seite, heroIdx, hero });
    });
  });
  return out;
}

const hatKoenig = (engine, pi) => koenige(engine, pi).length > 0;

/** `ziel` eines Prompts als Bildziel. */
function zielPlatz(ziel) {
  return { owner: ziel.owner, heroIdx: ziel.heroIdx, zoneSlot: ziel.type === 'hero' ? -1 : ziel.slotIdx };
}

function kartenPlatz(engine, inst) {
  return { owner: engine.physicalSide(inst), heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot };
}

/** Board-Bild von der Kreatur `von` (Instanz oder Platz) zu den Zielen. */
function bild(engine, type, von, ziele, extra = {}) {
  const a = von?.zone !== undefined ? kartenPlatz(engine, von) : von;
  engine._broadcastEvent('play_zone_animation', {
    type, zoneType: 'board', owner: a.owner, heroIdx: -1, zoneSlot: -1,
    originOwner: a.owner, originHeroIdx: a.heroIdx, originZoneSlot: a.zoneSlot,
    targets: ziele, ...extra,
  });
}

/** Schaden samt Formikaels Zuschlag — nur für Abfrage und Anzeige (den Zuschlag selbst rechnen Formikaels Hooks). */
function mitBonus(engine, pi, schaden) {
  return schaden + koenige(engine, pi).reduce((n, k) => n + (engine._isHeroEffectSilenced(k.seite, k.heroIdx) ? 0 : 10 * brut(k.hero)), 0);
}

/** Ein Ziel wählen (Creature-Effekt, abbrechbar falls verlangt). `text(n)` bekommt den Schaden, der wirklich ankommt. */
async function waehleZiel(ctx, { schaden, titel, text, abbrechbar = true, extra = {} }) {
  const n = mitBonus(ctx._engine, ctx.cardOwner, schaden);
  return ctx.promptDamageTarget({
    side: 'any', types: ['hero', 'creature'], damageType: 'creature', baseDamage: n,
    title: titel, description: text(n), confirmLabel: `⚡ ${n}!`, confirmClass: 'btn-danger',
    cancellable: abbrechbar, noSpellCancel: true, ...extra,
  });
}

/** Schaden der Kreatur `ctx.card` an einem gewählten Ziel. */
/** `nachTreffer(ziel)`: Status am getroffenen Ziel (Creature-Instanz oder Hero), vor dessen Schadens-Auslösern (`actionDealCreatureDamage`, `actionDealDamage`). */
async function trifft(ctx, ziel, schaden, nachTreffer = null) {
  const engine = ctx._engine;
  if (!ziel) return { dealt: 0, cancelled: true };
  if (ziel.type === 'hero') {
    const hero = engine.gs.players[ziel.owner]?.heroes?.[ziel.heroIdx];
    if (!hero?.name || hero.hp <= 0) return { dealt: 0, cancelled: true };
    return (await ctx.dealDamage(hero, schaden, 'creature', nachTreffer ? { nachTreffer } : undefined)) || { dealt: 0 };
  }
  const inst = ziel.cardInstance;
  if (!inst || inst.zone !== 'support') return { dealt: 0, cancelled: true };
  return engine.actionDealCreatureDamage(ctx.card, inst, schaden, 'creature', { sourceOwner: ctx.cardOwner, canBeNegated: true, nachTreffer });
}

/** CPU: ein gegnerisches Ziel (zuerst eines, das der Treffer besiegt), nie ein eigenes. */
function cpuZiel(engine, payload, schaden) {
  const { validTargets, playerIdx } = payload || {};
  if (!Array.isArray(validTargets)) return undefined;
  const hp = (t) => (t.type === 'hero'
    ? engine.gs.players[t.owner]?.heroes?.[t.heroIdx]?.hp
    : (t.cardInstance ? engine.creatureCurrentHp(t.cardInstance) : undefined)) ?? Infinity;
  const feinde = validTargets.filter(t => !t.ineligible && engine.zielSeite(t, t.owner) !== playerIdx);
  const toedlich = feinde.filter(t => hp(t) <= schaden).sort((a, b) => hp(b) - hp(a));
  const wahl = toedlich[0] || feinde.slice().sort((a, b) => hp(a) - hp(b))[0];
  return wahl ? [wahl.id] : undefined;
}

module.exports = {
  EGG, KING, ARCHETYP,
  istMutAnt, istMutAntKreatur, eier, brut, legeBrut, koenige, hatKoenig,
  zielPlatz, kartenPlatz, bild, waehleZiel, mitBonus, trifft, cpuZiel,
};
