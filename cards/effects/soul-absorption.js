'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Soul Absorption"
//  Spell (Decay Magic Lv2, Reaction), PP MSGB
//
//  „Play this card immediately when a Hero is defeated. Delete that Hero and all cards in its Ability Zones."
//
//  ── FENSTER ─────────────────────────────────────────────────────────────
//  `isHeroDefeatWindowReaction` (v1490, wie Surprising Opportunity): läuft ganz vorn im Besiegen-Ablauf (`_runHeroDefeatSequence`), BEIDEN Seiten angeboten (Besitzer des fallenden Helden
//  zuerst) — „a Hero is defeated" gilt für eigene wie gegnerische Helden. Kosten/Wirker/Flug/Auftritt erledigt der gemeinsame Hand-Reaktions-Helfer (Decay Magic Lv2, Wisdom möglich).
//
//  ── WIRKUNG ─────────────────────────────────────────────────────────────
//  `engine.deleteHero` (wie Spirit of the Super-Killing Knife / Soul Transmitted): die Karten in den Ability Zones und die Heldenkarte selbst gehen in den Deleted Pile des Besitzers, der
//  Platz in der Spalte wird LEER; Equips/Anhängsel in den Support Zones folgen der Standardregel für einen sterbenden Helden (Ablage, Kreaturen bleiben). „Cannot be healed or revived for
//  the rest of the game" ergibt sich daraus von selbst: es gibt den Helden nicht mehr, kein Extra Life, keine Heilung, keine Wiederbelebung kann ihn treffen. Weil der Held gelöscht ist,
//  bricht der Besiegen-Ablauf nach dem Fenster ab (Engine: kein Aufräumen, kein Extra Life, keine Rettung — wie der Lösch-Ersatz von Soul Transmitted).
//
//  ── Bild und Klang ──────────────────────────────────────────────────────
//  `play_zone_animation` `soul_absorb` (Client app-fx-86, Pixelart): ein dunkler Strudel zieht Seelenfunken aus dem Gefallenen zusammen, Blitz, dann geht der Held (Engine-Flug). Klang in ZONE_ANIM_SFX.
//
//  ── CPU ─────────────────────────────────────────────────────────────────
//  Löscht nur gegnerische Helden (einen eigenen Gefallenen behält die CPU — er ließe sich vielleicht noch retten).
// ═══════════════════════════════════════════

const CARD_NAME = 'Soul Absorption';
const BILD_MS = 1700;       // Länge von `soul_absorb` (deckt sich mit der Animation im Client)
const BIS_BLITZ_MS = 1000;  // bis der Strudel den Helden eingesaugt hat, dann geht er

module.exports = {
  // Reaction-Karte: nie aktiv aus der Hand spielbar.
  canActivate: () => false,
  neverPlayable: true,
  activeIn: ['hand'],

  isHeroDefeatWindowReaction: true,

  /** Angeboten für jeden gerade fallenden Helden, der noch auf seinem Platz steht. */
  heroDefeatWindowCondition(gs, pi, engine, info) {
    const h = info?.hero;
    if (!h?.name || h.hp > 0) return false;
    return (gs.players[info.heroOwner]?.heroes || [])[info.heroIdx] === h;
  },

  async heroDefeatWindowResolve(engine, pi, info) {
    const gs = engine.gs;
    const { hero, heroOwner, heroIdx } = info;
    if ((gs.players[heroOwner]?.heroes || [])[heroIdx] !== hero) return;
    engine._broadcastEvent('play_zone_animation', { type: 'soul_absorb', owner: heroOwner, heroIdx, zoneSlot: -1, duration: BILD_MS });
    await engine._delay(BIS_BLITZ_MS);
    engine.log('soul_absorption', { player: gs.players[pi]?.username, hero: hero.name, owner: gs.players[heroOwner]?.username });
    await engine.deleteHero(heroOwner, heroIdx, CARD_NAME, { sourceOwner: pi });   // Blessing of the Sun kann die Abilities retten
    engine.sync();
  },

  cpuResponse(engine, kind, promptData) {
    if (kind !== 'generic') return undefined;
    if (promptData?.type !== 'confirm' || promptData.title !== CARD_NAME) return undefined;
    const name = promptData.showCardLeft;
    const cpu = engine._cpuPlayerIdx;
    // gehört der Gefallene dem Gegner der CPU? (`showCardLeft` = Heldenname; bei zwei gleichnamigen Helden zählt ein gegnerischer Treffer)
    const gegner = engine.gs.players.some((ps, i) => i !== cpu && engine.opponentsOf(cpu).includes(i) && (ps.heroes || []).some(h => h?.name === name && h.hp <= 0));
    return { confirmed: !!gegner };
  },
};
