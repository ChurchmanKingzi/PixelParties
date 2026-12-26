'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Piggyfied Hero"
//  Creature (Summoning Magic Lv0) — 50 HP — PP WAW
//
//  „This Creature can only be summoned by the effect of "Piggyfication". The corresponding Hero cannot perform Actions and its effects and Abilities are negated. This does not count as a
//   status effect. This Hero cannot be moved into a different Hero's Support Zone by an effect. When this Creature is removed from the board by its controller's card or effect, deal 150 damage
//   to the corresponding Hero."
//
//  Die Idee: der HELD selbst ist in das Schwein verwandelt (Sprite-Morph Held ⇄ Schwein im Held-Feld, app-board.jsx `play_piggy_morph`), darum kann er nichts tun.
//
//  ── Verträge ──────────────────────────────────────────────────────────
//  • `canSummon: false` + `summonOnlyViaOwnEffect`: nicht aus der Hand spielbar, von keinem fremden Effekt beschwörbar — nur `piggyfication.js` setzt sie (`actionPlaceCreature`).
//  • `blocksHostHeroActions` (Plant-Golem-Vertrag, `canHeroPerformAction`): der Held führt keine Aktionen aus.
//  • `piggyfiesHost` (Engine `_isHeroPiggyfied`): Heldeneffekt (aktiv + passiv) UND Abilities negiert — OHNE Status (nicht heilbar, kein Statuseffekt, keine Statusanzeige).
//  • `cannotChangeHeroSupport`: „cannot be moved into a different Hero's Support Zone" (`kreaturVersetzenGesperrt`: nur andere Heldenspalten gesperrt, Umzug innerhalb des Helden erlaubt).
//
//  ── Abgang und 150 Schaden ───────────────────────────────────────────
//  Beim Abgang der Kreatur (Tod, Opfer, Ablegen, Bounce … – `onCardLeaveZone`, bei Schadenstod vorher `onCreatureDeath`) wird, solange der Held lebt, der Rück-Morph gezeigt und das Anhängsel
//  "Piggyfication" entfernt. 150 Schaden (Typ `other`, Quelle diese Karte) an den zugehörigen Helden, WENN die Kreatur durch Karte oder Effekt ihres KONTROLLEURS (= Besitzer des Helden, dessen
//  Zone sie belegt; `controller`) entfernt wird; durch den Gegner, durch den Abgang des Anhängsels oder durch den Heldentod gibt es keinen Schaden.
//  Gesperrt/negiert etc. wie jede Kreatur (der Held ist verwandelt, aber die Kreatur kann besiegt werden: 50 HP).
// ═══════════════════════════════════════════

const CARD_NAME = 'Piggyfied Hero';
const SCHADEN = 150;
const { piggyEntfernePartner } = require('./piggyfication')._intern;

/** Hat der KONTROLLEUR die Kreatur entfernt? `quelle`: Karte/Effekt (Objekt mit Besitzer oder Besitzer-Zahl). */
function durchKontrolleur(inst, quelle, quelleBesitzer) {
  const kontrolleur = inst.controller ?? inst.owner;
  const besitzer = Number.isInteger(quelleBesitzer) ? quelleBesitzer : (quelle && typeof quelle === 'object' ? (quelle.controller ?? quelle.owner) : null);
  return Number.isInteger(besitzer) && besitzer === kontrolleur;
}

/** Gemeinsamer Abgang der Kreatur (einmal je Instanz): Anhängsel mitnehmen (Rück-Morph), danach — wenn der Kontrolleur sie entfernt hat — 150 Schaden an den zugehörigen Helden. */
async function abgang(engine, gehend, seite, heroIdx, ursache, besiegt) {
  if (gehend._piggyBehandelt) return;
  gehend._piggyBehandelt = true;
  const hero = engine.gs.players[seite]?.heroes?.[heroIdx];
  const kontrolleur = gehend.controller ?? gehend.owner;
  const entferntVomAnhaengsel = !!gehend._piggyEntfernt;   // das Anhängsel ging zuerst und hat die Kreatur selbst abgeräumt: kein Schaden
  if (!entferntVomAnhaengsel) await piggyEntfernePartner(engine, gehend, CARD_NAME);
  if (!ursache || entferntVomAnhaengsel || !hero?.name || !(hero.hp > 0)) return;
  if (besiegt && require('./_jungle-shared').todEffekteGesperrt(engine, gehend)) return;   // Entscheidung 206
  engine.log('piggyfied_hero_removed', { player: engine.gs.players[kontrolleur]?.username, hero: hero.name, damage: SCHADEN });
  await engine.actionDealDamage({ name: CARD_NAME, owner: kontrolleur, controller: kontrolleur, heroIdx: -1 }, hero, SCHADEN, 'other');
}

module.exports = {
  activeIn: ['hand', 'support'],
  canSummon: () => false,
  summonOnlyViaOwnEffect: true,
  blocksHostHeroActions: true,
  piggyfiesHost: true,
  prueftTodsperreSelbst: true,   // Jungle Wall / Salt Ray sperren nur die 150 Schaden, nicht das Abräumen des Anhängsels
  cannotChangeHeroSupport: true,

  hooks: {
    /** Schadenstod: der Abgangs-Haken des Schadens-Batchs läuft VOR dem Todes-Haken und trägt keine Quelle — bei einer Kreatur mit 0 HP wartet er darum auf diesen Haken (Quelle bekannt). */
    onCreatureDeath: async (ctx) => {
      if (ctx.creature?.instId !== ctx.card.id) return;
      const ursache = durchKontrolleur(ctx.card, ctx.source, ctx.sourceOwner ?? ctx.source?.owner);
      await abgang(ctx._engine, ctx.card, ctx.creature.seite, ctx.creature.heroIdx, ursache, true);
    },

    onCardLeaveZone: async (ctx) => {
      const gehend = ctx.leavingCard;
      const engine = ctx._engine;
      if (!gehend || gehend.id !== ctx.card.id || ctx.isTransfer || ctx.fromZone !== 'support') return;
      if ((gehend.counters?.currentHp ?? 1) <= 0) return;   // Schadenstod: `onCreatureDeath` übernimmt (kennt die Quelle)
      await abgang(engine, gehend, ctx.fromOwner ?? engine.physicalSide(gehend), ctx.fromHeroIdx ?? gehend.heroIdx, durchKontrolleur(gehend, ctx.source, ctx.sourceOwner),
        !ctx.ohneNiederlage && (ctx.toZone === 'discard' || ctx.toZone === 'deleted'));
    },
  },

  _intern: { durchKontrolleur, SCHADEN },
};
