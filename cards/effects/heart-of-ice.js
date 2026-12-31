'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Heart of Ice"  (v1317, neuer Text)
//  Artifact (Equipment) — Cost 8
//
//  "Equip this card to a Hero you control. The equipped Hero cannot be
//   Frozen. Additionally, any Hero hitting the equipped Hero with an
//   Attack and any Creature hitting it with its effect is Frozen for
//   1 turn."
//
//  ① Frost-Immunitaet des Traegers: `statuses.freeze_immune` (derselbe
//     Riegel wie The Sun Sword, `actionAddStatus` prueft ihn) plus
//     Anzeige-Buff. Liegt ein ZWEITES Heart of Ice am selben Helden,
//     bleibt die Immunitaet beim Abgang des ersten bestehen.
//  ② „any Hero hitting … with an Attack": nach der Aufloesung einer
//     Attack (`afterSpellResolved`), deren Treffer den Traeger umfassen —
//     der ANGREIFENDE Held friert ein, egal welche Seite.
//  ③ „any Creature hitting it with its effect": Schaden am Traeger, dessen
//     Quelle eine Creature auf dem Brett ist (`afterDamage`) — diese
//     Creature friert ein. Attacks laufen ueber ②, nicht doppelt.
//     Auch ohne Schaden: ein Status ihres Effekts (Burning Skeleton) zählt als
//     Treffer (Spielgestalter 25.12.2026).
//  Einfrieren ueber `_frost-shared` (Immunitaeten greifen), 1 Zug.
//  ④ Welle 12 (Q99, Al: „Auch tödliche Gegentreffer sollten einfrieren"):
//     auch wenn der Treffer den Träger TÖTET, friert der Angreifer
//     (Held per Attack, Kreatur per Effekt) ein. Das Heart liegt nach dem
//     Tod des Trägers schon in der Ablage (`afterSpellResolved` käme zu
//     spät) — deshalb `bypassDeadHeroFilter` und die tödliche Attack
//     wird schon in `afterDamage` (Heart liegt noch am Träger) vergolten;
//     `_hoiTod` verhindert die Doppelung, falls der Träger doch überlebt
//     (Guardian Angel & Co.).
// ═══════════════════════════════════════════
const { hasCardType } = require('./_hooks');
const { einfrieren, eisblockAnimation } = require('./_frost-shared');

const CARD_NAME = 'Heart of Ice';

function traeger(engine, inst) {
  if (!inst || inst.zone !== 'support') return null;
  const pi = engine.physicalSide(inst);   // Brettseite des Trägers, nicht der Besitzer der Karte (Secret Spell Book lässt sie seitenfremd liegen)
  const hero = engine.gs.players[pi]?.heroes?.[inst.heroIdx];
  return hero?.name ? { pi, hi: inst.heroIdx, hero } : null;
}

function immunSetzen(hero) {
  // W16e (F02-05): eine schon bestehende Frost-Immunitaet (Broghan angeboren, The Sun Sword) nicht ueberschreiben — sonst
  // loescht der Abgang des Heart sie mit (`immunEntfernen` raeumt nur den eigenen Stempel).
  // engine-direkt-ok: Stempel der Ausrüstung am eigenen Träger (Anlegen über `canEquipCardToHero` geprüft) + Anzeige
  if (!hero.statuses) hero.statuses = {};
  if (!hero.statuses.freeze_immune) hero.statuses.freeze_immune = { source: CARD_NAME };
  if (!hero.buffs) hero.buffs = {};
  if (!hero.buffs.freeze_immune) hero.buffs.freeze_immune = { source: CARD_NAME };   // engine-direkt-ok: Anzeige des Stempels
}

/** Jeder Träger eines wirksamen Heart of Ice ist frostfest: nachstempeln, wenn eine andere Quelle (The Sun Sword, Broghan) ihren Stempel zurücknimmt. */
function abgleichen(engine) {
  for (const c of engine.cardInstances) {
    if (c.name !== CARD_NAME || c.zone !== 'support' || c.faceDown || engine.isCardPassiveDormant(c)) continue;
    const t = traeger(engine, c);
    if (t) immunSetzen(t.hero);
  }
}

function immunEntfernen(engine, pi, hi, ausserId) {
  const nochEins = engine.cardInstances.some(c => c.id !== ausserId && c.name === CARD_NAME
    && c.zone === 'support' && !c.faceDown && engine.physicalSide(c) === pi && c.heroIdx === hi);
  if (nochEins) return;
  const hero = engine.gs.players[pi]?.heroes?.[hi];
  // engine-direkt-ok: Aufräumen — der eigene Stempel fällt mit der letzten Ausrüstung
  if (hero?.statuses?.freeze_immune?.source === CARD_NAME) delete hero.statuses.freeze_immune;
  if (hero?.buffs?.freeze_immune?.source === CARD_NAME) delete hero.buffs.freeze_immune;
}

async function vergelten(engine, heart, ziel) {
  // Styx 28.9.: Verursacher = Kontrolleur der Karte (an einem
  // uebernommenen Helden der Uebernehmer), nicht die Brettseite.
  const ktrl = engine.effektiveSeiten(heart).controller ?? heart.owner;
  await engine.showTriggeredEffect(CARD_NAME, { playerIdx: ktrl });
  eisblockAnimation(engine, [ziel]);
  // Vergeltung gegen den Angreifer: das Ziel steht fest (Als Ruling 9.10.).
  const ok = await einfrieren(engine, ziel, { dauer: 1, appliedBy: ktrl, source: CARD_NAME, festesZiel: true });
  if (ok) engine.log('heart_of_ice', { player: engine.gs.players[ktrl]?.username, target: ziel.name });
  engine.sync();
}

/** ③ Diese Creature hat den Träger mit ihrem Effekt getroffen. */
async function kreaturVergelten(engine, heart, inst) {
  if (!inst || inst.zone !== 'support' || inst.counters?.frozen) return;   // schon eingefroren (Schaden UND Status desselben Effekts: einmal)
  const cd = engine.getEffectiveCardData(inst) || engine._getCardDB()[inst.name];
  if (!cd || !hasCardType(cd, 'Creature')) return;
  await vergelten(engine, heart, { type: 'creature', owner: inst.controller ?? inst.owner, inst, heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot, name: inst.name });
}

/** Treffer ohne Schaden (Status, HP gesetzt, Abilities genommen …). */
async function ohneSchadenGetroffen(ctx, hero) {
  const t = traeger(ctx._engine, ctx.card);
  if (t && hero === t.hero) await kreaturVergelten(ctx._engine, ctx.card, ctx._engine.kreaturHinterHook());
}

module.exports = {
  abgleichen,
  trefferEffekt: true,   // auch der verzögerte Schlag von Expedition (`meldeNurTreffer`, Entscheidung 139)
  isEquip: true,
  equipOwnSideOnly: true,
  activeIn: ['support'],
  bypassDeadHeroFilter: true,   // Welle 12 (Q99): `afterDamage` muss auch beim tödlichen Treffer auf den Träger laufen

  hooks: {
    onPlay: async (ctx) => {
      if (ctx.playedCard?.id !== ctx.card.id) return;
      const t = traeger(ctx._engine, ctx.card);
      if (t) { immunSetzen(t.hero); ctx._engine.sync(); }
    },
    onGameStart: async (ctx) => {
      const t = traeger(ctx._engine, ctx.card);
      if (t) immunSetzen(t.hero);
    },
    onCardLeaveZone: async (ctx) => {
      if (ctx.fromZone !== 'support') return;
      if (ctx.fromHeroIdx !== ctx.card.heroIdx || ctx.fromZoneSlot !== ctx.card.zoneSlot) return;
      immunEntfernen(ctx._engine, ctx.fromOwner ?? ctx.cardOwner, ctx.fromHeroIdx, ctx.card.id);
    },

    // ② Attack eines Helden trifft den Traeger → der Angreifer friert ein.
    afterSpellResolved: async (ctx) => {
      if (ctx.spellCardData?.cardType !== 'Attack') return;
      const engine = ctx._engine;
      const t = traeger(engine, ctx.card);
      if (!t) return;
      if (ctx.card._hoiTod === engine.gs.turn) { delete ctx.card._hoiTod; return; }   // Welle 12 (Q99): in `afterDamage` schon vergolten (tödlicher Treffer, Träger hat überlebt)
      const getroffen = (ctx.damageTargets || []).some(d => d.type === 'hero' && d.owner === t.pi && d.heroIdx === t.hi);
      if (!getroffen) return;
      const aPi = ctx.heroOwner ?? ctx.casterIdx;
      const aHi = ctx.heroIdx;
      const angreifer = engine.gs.players[aPi]?.heroes?.[aHi];
      if (!angreifer?.name || angreifer.hp <= 0) return;
      await vergelten(engine, ctx.card, { type: 'hero', owner: aPi, heroIdx: aHi, name: angreifer.name });
    },

    // ③ Schaden aus dem Effekt einer Creature → diese Creature friert ein.
    afterDamage: async (ctx) => {
      const engine = ctx._engine;
      const t = traeger(engine, ctx.card);
      if (!t || ctx.target !== t.hero) return;
      // Welle 12 (Q99): tödliche Attack eines Helden → jetzt vergelten (nach dem Tod liegt das Heart in der Ablage); nicht tödliche laufen über ②.
      if ((ctx.amount > 0 || ctx.ohneSchaden) && ctx.type === 'attack' && t.hero.hp <= 0) {   // W39a: `ohneSchaden` = Kohta (Treffer ohne Schaden, das Ziel wird besiegt)
        const aq = ctx.source;
        const acd = aq?.name ? engine._getCardDB()[aq.name] : null;
        if ((!acd || !hasCardType(acd, 'Attack')) && engine._zaehltAlsArt(aq) !== 'attack') return;   // W39a: auch ein Effekt, der als Attack zählt (Broghan, Javelin Throw, Bamboo Staff …)
        const aPi = aq.heroOwner ?? aq.owner;
        const angreifer = engine.gs.players[aPi]?.heroes?.[aq.heroIdx];
        if (!angreifer?.name || angreifer.hp <= 0 || angreifer === t.hero) return;
        ctx.card._hoiTod = engine.gs.turn;
        await vergelten(engine, ctx.card, { type: 'hero', owner: aPi, heroIdx: aq.heroIdx, name: angreifer.name });
        return;
      }
      if (!(ctx.amount > 0) || ctx.type === 'attack') return;
      const q = ctx.source;
      if (!q) return;
      let inst = (q.id != null) ? engine.cardInstances.find(c => c.id === q.id) : null;
      if (!inst && q.name) {
        inst = engine.cardInstances.find(c => c.name === q.name && c.zone === 'support'
          && (c.controller ?? c.owner) === (q.controller ?? q.owner)
          && (q.heroIdx == null || c.heroIdx === q.heroIdx)
          && (q.zoneSlot == null || c.zoneSlot === q.zoneSlot));
      }
      await kreaturVergelten(engine, ctx.card, inst);
    },
    onStatusApplied: (ctx) => ohneSchadenGetroffen(ctx, ctx.target),
    afterHeroHpSet: (ctx) => ohneSchadenGetroffen(ctx, ctx._engine.gs.players[ctx.targetOwner]?.heroes?.[ctx.targetHeroIdx]),
    afterHeroAffected: (ctx) => ohneSchadenGetroffen(ctx, ctx._engine.gs.players[ctx.targetOwner]?.heroes?.[ctx.targetHeroIdx]),
  },
};
