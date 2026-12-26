// ═══════════════════════════════════════════
//  CARD EFFECT: "Devlin, the Masked Butcher"
//  Hero
//
//  "Any target that is hit by this Hero with an
//  Attack Bleeds for the rest of the game. When
//  this Hero hits 1 or more Bleeding targets
//  with an Attack, those targets' controller
//  must discard 2 cards from their hand per
//  Bleeding target hit."
//
//  Als Ruling 4 (4.9.): fuer den Discard zaehlen
//  nur Ziele, die VOR diesem Treffer schon
//  bluteten.
//
//  Umsetzung (v712)
//  ────────────────
//  • Heldenziele: `beforeDamage` stempelt den
//    Vorher-Zustand auf das Heldenobjekt,
//    `afterDamage` legt Bleed und zaehlt den
//    Discard.
//  • Kreaturenziele: `beforeCreatureDamageBatch` /
//    `afterCreatureDamageBatch` je Eintrag.
//  • „Hit" = der Schadensvorgang lief (auch bei
//    0 durch Schilde); negierte Angriffe feuern
//    afterDamage nicht.
//  • Discard ueber `actionPromptForceDiscard`
//    (Erst-Runden-Schutz greift wie ueberall).
// ═══════════════════════════════════════════

const { bleedHero, bleedCreature } = require('./_bleed-shared');

const CARD_NAME = 'Devlin, the Masked Butcher';
const DISCARD_PER_TARGET = 2;

function isOwnAttack(ctx, source) {
  if (!source || ctx.type !== 'attack' && ctx.entryType !== 'attack') return false;
  // Styx 28.9.: Brettseite + Index (uebernommen: `heroOwner` = Brettseite,
  // der Vergleich mit dem Kontrolleur schlug dort fehl).
  return ctx._engine.quelleIstHeld(source, ctx.cardHeroOwner ?? ctx.cardOriginalOwner, ctx.card.heroIdx);
}

// Ruling 4: Vorher-Zustand des Heldenziels merken (zählt nur, wenn es VOR diesem Treffer schon blutete).
function stempleVorher(ctx) {
  if (ctx.type !== 'attack' || !isOwnAttack(ctx, ctx.source)) return;
  const t = ctx.target;
  if (!t || t.hp === undefined) return;
  t._devlinWasBleeding = !!t.statuses?.bleeding;
}

async function forceDiscard(engine, pi, count, source) {
  if (count <= 0) return;
  await engine.actionPromptForceDiscard(pi, count, { source: CARD_NAME, sourceOwner: source });
}

/** Ein getroffenes Ziel (Hero-Objekt oder Creature-Instanz): blutet ab jetzt; blutete es schon vor dem Treffer, wirft sein Kontrolleur ab. Ohne `vorher` gilt der Stand jetzt. */
async function getroffen(engine, ziel, pi, vorher) {
  const held = ziel.zone === undefined;
  const wasBleeding = vorher !== undefined ? !!vorher : !!(held ? ziel.statuses?.bleeding : ziel.counters?.bleeding);
  let opfer;
  if (held) {
    const owner = engine._findHeroOwner(ziel);
    if (owner < 0) return;
    if (ziel.hp > 0) await bleedHero(engine, owner, engine.gs.players[owner].heroes.indexOf(ziel), CARD_NAME, pi);
    opfer = engine.heroSideOf(owner, ziel);   // Z1 (H01-16): "those targets' controller" = Kontrolleur des Helden, nicht die Spalte.
  } else {
    if (ziel.zone === 'support') await bleedCreature(engine, ziel, CARD_NAME, pi);
    opfer = ziel.controller ?? ziel.owner;
  }
  if (!wasBleeding) return;
  engine.log('devlin_bleeding_hit', { player: engine.gs.players[pi]?.username, targets: 1 });
  await forceDiscard(engine, opfer, DISCARD_PER_TARGET, pi);
}

module.exports = {
  trefferHooks: ['beforeDamage', 'beforeTrueDamage', 'beforeCreatureDamageBatch', 'afterDamage', 'afterCreatureDamageBatch'],   // gelten mit dem Stand VOR dem Treffer (Entscheidung 65, `engine._schlagBeginn`)
  activeIn: ['hero'],

  /** Der Schaden ging ganz an ein anderes Ziel (Prophecy of Tempeste, Bubbles …): getroffen ist das gewählte Ziel (Engine `_trefferZusaetzeOhneSchaden`). */
  async trefferOhneSchaden(engine, inst, source, target) {
    if (engine.isCardPassiveDormant(inst)) return;
    delete target._devlinWasBleeding;
    await getroffen(engine, target, engine.heroSideOf(engine.physicalSide(inst), engine.gs.players[engine.physicalSide(inst)].heroes[inst.heroIdx]));
  },

  /** Creature ohne Schaden besiegt oder übernommen (Midnight Assault, Capture): sie blutet nicht neu; war sie Bleeding, wirft ihr Kontrolleur ab (Entscheidung 140, Spielgestalter 26.12.2026). */
  async trefferOhneZiel(engine, inst, source, target, kontrolleur) {
    if (engine.isCardPassiveDormant(inst)) return;
    if (!(target.zone === undefined ? target.statuses?.bleeding : target.counters?.bleeding)) return;
    const pi = source.controller ?? source.owner;
    engine.log('devlin_bleeding_hit', { player: engine.gs.players[pi]?.username, targets: 1 });
    await forceDiscard(engine, kontrolleur, DISCARD_PER_TARGET, pi);
  },

  hooks: {
    beforeDamage: stempleVorher,
    // ★ Al 16.12.2026: unreduzierbarer Angriffsschaden (True Damage: Surefire Shot, jeder Schlag von Clash of Champions/Duel mit
    // `wahrerSchaden`) feuert gegen Helden `beforeTrueDamage` statt `beforeDamage` — ohne diesen Stempel fiel der Discard dort aus.
    beforeTrueDamage: stempleVorher,
    afterDamage: async (ctx) => {
      if (ctx.type !== 'attack' || !isOwnAttack(ctx, ctx.source)) return;
      const t = ctx.target;
      if (!t || t.hp === undefined) return;
      const vorher = t._devlinWasBleeding;
      delete t._devlinWasBleeding;
      // `zusatzZiel`: nur der Schaden umgeleitet (Johanna …) → `null`, dieser Hero wurde nicht getroffen; geteilter HP-Vorrat (Clone) → die Creature
      const ziel = 'zusatzZiel' in ctx ? ctx.zusatzZiel : t;
      if (ziel) await getroffen(ctx._engine, ziel, ctx.cardOwner, ziel === t ? vorher : undefined);
    },
    beforeCreatureDamageBatch: (ctx) => {
      for (const e of (ctx.entries || [])) {
        if (e.type !== 'attack' || !isOwnAttack({ ...ctx, type: 'attack' }, e.source)) continue;
        e._devlinWasBleeding = !!e.inst?.counters?.bleeding;
        e._devlinOwn = true;
      }
    },
    afterCreatureDamageBatch: async (ctx) => {
      const engine = ctx._engine;
      const byOwner = new Map();
      for (const e of (ctx.entries || [])) {
        if (!e._devlinOwn || e.cancelled || e.nurUmgeleitet) continue;
        const inst = e.inst;
        if (!inst) continue;
        if (inst.zone === 'support') await bleedCreature(engine, inst, CARD_NAME, ctx.cardOwner);
        if (e._devlinWasBleeding) {
          const o = inst.controller ?? inst.owner;
          byOwner.set(o, (byOwner.get(o) || 0) + 1);
        }
      }
      for (const [o, n] of byOwner) {
        engine.log('devlin_bleeding_hit', { player: engine.gs.players[ctx.cardOwner]?.username, targets: n });
        await forceDiscard(engine, o, DISCARD_PER_TARGET * n, ctx.cardOwner);
      }
    },
  },
};
