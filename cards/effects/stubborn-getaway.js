'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Stubborn Getaway"
//  Spell (Reaction, Lv1, Destruction Magic) — PP DRF
//
//  „Play this card immediately when an Attack or Spell of a Hero you control that can use this Spell would be negated or redirected or have its damage reduced or negated.
//   Negate the effect that would negate or redirect the Attack or Spell or reduce or negate its damage."
//
//  ── Wann die Karte angeboten wird ──────────────────────────────────────
//  Wie Unguarded Gate eine reine KETTENKARTE (`isReaction` + `reactionCondition`): das OBERSTE Kettenglied ist ein Effekt (auch ein eigener, Spielgestalter 24.12.2026), der einen Attack/Spell negieren, umleiten oder seinen Schaden
//  senken/negieren würde (`_negation-shared.js` → `vereiteltAttackSpell`: Negationen, Umleiter, Senker; neue Karten dort eintragen oder im Skript `negationEffect`/`redirectEffect`/`reductionEffect`),
//  und der Attack/Spell gehört einem Helden, den DU kontrollierst und der diesen Spell wirken kann (Destruction Magic Lv1, lebend, nicht Frozen/Stunned):
//    • Kette (Silence, The Master's Plan, No Retreat! …): das Glied DARUNTER ist dein Attack/Spell.
//    • Hand-Reaktionen in den Zielwahl-/Umleit-/Schadensfenstern (Invisibility Cloak, Martyry, Challenge, Anti-Magnet, Spectral Armor, Cloud in a Bottle, Strong Shield …): das zentrale Kettenfenster
//      stellt sie als Platzhalter-Glied hin (`_zentral`); `link.ursache` (Engine: `_ursacheKurz`) nennt den laufenden Attack/Spell und seinen Helden.
//    • Surprises (Flooding, Spike Trap, Aquatic Shield, Mischief Militia …): das Fenster ihrer Aktivierung (`reactsToSurpriseActivation` öffnet es auch für Surprises ohne „performs"-Fenster);
//      `link.ursache` wie oben.
//    • Freiwillig aktivierte Brett-Negationen (Castling, Future Tech Weathercock, Glass Wall offen, Cool Tech Jetpack, Winged Skeleton) und Umleiter (`isBoardRedirect`): ihre Auslösung ist kettbar
//      (`_passivAusloesungNegiert`, Spielgestalter 22.12.2026 „Sollte sie"), ebenso freiwillige Schadens-Umleitungen (Johanna, Bubbles, Mean Cute Cat, Gigantisaur Brachion, Prophecy of Tempeste); Preis und Einmal-Limit sind vorher bezahlt und bleiben es.
//  Nicht erfasst (kein Fenster, keine Antwort): rein passive Dauer-Senkungen und Umleitungen ohne Aktivierung (Rüstungen, Dauer-Deckel). Reaktionen von Helden-Effekten zählen nicht.
//
//  ── Wirkung ───────────────────────────────────────────────────────────
//  Das Glied des Gegners wird negiert (`negateChainLink`): seine Negation/Umleitung/Senkung findet nicht statt, der Attack/Spell läuft unverändert weiter. Der Gegner darf selbst wieder antworten
//  (Kette auf Kette, LIFO). Wer wirkt, bestimmt die Engine wie bei jeder Reaction (jeder Held, der den Spell wirken kann); geprüft wird der Held des betroffenen Attacks/Spells.
//
//  ── Bild und Klang ──────────────────────────────────────────────────────
//  `play_zone_animation` `getaway_burrow` auf dem Helden des betroffenen Attacks/Spells (Client `app-fx-125.jsx`, Pixelart; Vorlage: das Kartenbild — ein dunkler Fluchtgang im Erdreich mit Steinrahmen und
//  Efeu): ein Loch öffnet sich am Boden, Erdbrocken und Efeublätter fliegen heraus, der Gang schließt sich unter Staub. Bei ~700 ms greift die Negation.
// ═══════════════════════════════════════════

const { vereiteltAttackSpell, wuerdeGeradeNegieren } = require('./_negation-shared');
const { quelleIstAttackOderSpell } = require('./_hooks');

const CARD_NAME = 'Stubborn Getaway';
const NEGATE_MS = 700;      // bis die Negation greift (Loch offen, Erde fliegt); spiegelt PP_FX125.T_NEGATE
const ANIM_MS = 1250;       // Länge von `getaway_burrow` im Client

/** Ist das ein Attack/Spell (oder ein Effekt, der als einer zählt)? */
function istAttackOderSpell(engine, name, cardType, alsGlied = false) {
  if (!name) return false;
  if (cardType === 'Attack' || cardType === 'Spell') return true;
  if (cardType === 'Artifact' && alsGlied) return false;   // das AUSSPIELEN eines Artifacts, dessen Effekt später als Attack zählt (Bamboo Staff), ist noch kein Attack
  return !!quelleIstAttackOderSpell(engine, { cardName: name, cardType });
}

/**
 * Der Attack/Spell eines Helden, den `pi` kontrolliert, dem das oberste Glied von `chain` entgegenstünde → `{ name, heroIdx, seite }` oder null.
 * Mit Glied darunter zählt dieses (muss Attack/Spell von `pi` sein); ohne (Platzhalter einer Hand-Reaktion, Surprise-Aktivierung) die Ursache des Glieds.
 */
function meineWirkung(engine, pi, chain) {
  const oben = chain[chain.length - 1];
  // Eine gegnerische Hydra Blood Arrow senkt die ATTACK: die Pfeile dazwischen (auf derselben Attack gestapelt) zählen nicht als „meine Wirkung".
  const pfeil = (l) => !!l && !l.isInitialCard && !!require('./_loader').loadCardEffect(l.cardName)?.isArrow;
  let i = chain.length - 2;
  if (pfeil(oben)) while (i > 0 && pfeil(chain[i])) i--;
  const darunter = i >= 0 ? chain[i] : null;
  if (darunter) {
    if (darunter.negated || darunter.fromHero) return null;
    if (darunter.owner !== pi) return null;
    if (!istAttackOderSpell(engine, darunter.cardName, darunter.cardType, true)) return null;
    const heroIdx = darunter.casterHeroIdx ?? darunter.heroIdx ?? -1;
    return { name: darunter.cardName, heroIdx: Number.isInteger(heroIdx) ? heroIdx : -1, seite: darunter.casterOwner ?? darunter.owner };
  }
  const u = oben?.ursache;
  if (!u || u.owner !== pi) return null;
  if (!istAttackOderSpell(engine, u.name, u.cardType)) return null;
  return { name: u.name, heroIdx: Number.isInteger(u.heroIdx) ? u.heroIdx : -1, seite: u.seite ?? pi };
}

/** Kann der Held (oder, ohne bekannten Helden, irgendein eigener Held) diesen Spell wirken? */
function darfWirken(engine, pi, w) {
  const gs = engine.gs;
  const cd = engine._getCardDB()[CARD_NAME];
  const ok = (seite, hi) => {
    const h = gs.players[seite]?.heroes?.[hi];
    if (!h?.name || !(h.hp > 0)) return false;
    if (h.statuses?.frozen || h.statuses?.stunned) return false;
    return !!engine.heroMeetsLevelReq(seite, hi, cd, seite !== pi ? { levelSourcePi: pi } : undefined)
      && engine._canHeroActivateSurprise(seite, hi, CARD_NAME, { spellInHand: true, ...(seite !== pi ? { reaktor: pi } : {}) });   // dieselben Sperren wie das Fenster (Null Zone, Polymorph, Wisdom-Hand …)
  };
  if (w.heroIdx >= 0) return ok(w.seite ?? pi, w.heroIdx);
  const heroes = gs.players[pi]?.heroes || [];
  for (let hi = 0; hi < heroes.length; hi++) if (ok(pi, hi)) return true;
  return !!engine.fremderHeldKannStufe?.(pi, CARD_NAME);
}

module.exports = {
  // Wird die Karte selbst negiert, läuft ihr Rumpf nie — die Engine spielt dann dieses Bild.
  spellVisual: { impact: { type: 'getaway_burrow' }, impactMs: 300 },

  isReaction: true,
  reagiertAufEigeneReaktion: true,   // auch die eigene Hand-Reaktion darf man zurücknehmen (Spielgestalter 24.12.2026)
  canActivate: () => false,
  // Auch gegen die Aktivierung einer Surprise öffnet die Engine das Kettenfenster, solange diese Karte auf der Hand liegt (Surprises ohne „performs"-Fenster: Creature-/Artifact-Surprises).
  reactsToSurpriseActivation: true,
  // Die CPU setzt sie ein, sobald die Bedingung steht (sie rettet einen eigenen Attack/Spell).
  cpuMeta: { reactionHeuristic: () => true },

  reactionCondition: (gs, pi, engine, chainCtx) => {
    const chain = chainCtx?.chain;
    if (!chain || chain.length < 1) return false;
    const oben = chain[chain.length - 1];
    if (!oben || oben.negated || oben.fromHero) return false;
    if (oben.owner === pi && engine.isCpuPlayer?.(pi)) return false;   // auch die eigene Umleitung/Negation darf man zurücknehmen (Spielgestalter 24.12.2026); die CPU tut es nie
    if (!vereiteltAttackSpell(oben.cardName) || !wuerdeGeradeNegieren(engine, oben, chain[chain.length - 2])) return false;
    // Eine gerade beschworene Kreatur negiert/leitet mit ihrer Beschwörung nichts um — nur Reaktions-/Surprise-Glieder.
    if (oben.cardType === 'Creature' && oben.isInitialCard && !oben._zentral && !oben.isSurpriseActivation && !oben.negiertGerade) return false;
    const w = meineWirkung(engine, pi, chain);
    if (!w) return false;
    return darfWirken(engine, pi, w);
  },

  /** „a Hero you control that can use this Spell": Wirker ist der Hero, dessen Attack/Spell gerettet wird. */
  reactionCasterAllowed(gs, pi, heroIdx, engine, chainCtx, seite = pi) {
    const w = meineWirkung(engine, pi, chainCtx?.chain || []);
    return !w || w.heroIdx < 0 || (heroIdx === w.heroIdx && seite === (w.seite ?? pi));
  },

  resolve: async (engine, pi, selectedIds, validTargets, chain, myIndex) => {
    if (!chain || myIndex === undefined) return;
    const gs = engine.gs;
    const zielIdx = myIndex - 1;
    const ziel = chain[zielIdx];
    if (!ziel) return;

    const selbst = chain[myIndex];
    const w = meineWirkung(engine, pi, chain.slice(0, myIndex));
    const wirker = selbst?.casterHeroIdx ?? selbst?.heroIdx ?? 0;
    const seite = w?.seite ?? selbst?.heroOwner ?? pi;
    const heroIdx = (w && w.heroIdx >= 0) ? w.heroIdx : (wirker >= 0 ? wirker : 0);
    engine._broadcastEvent('play_zone_animation', { type: 'getaway_burrow', owner: seite, heroIdx, zoneSlot: -1, duration: ANIM_MS });
    await engine._delay(NEGATE_MS);

    engine.negateChainLink(chain, zielIdx);
    engine.log('stubborn_getaway', { player: gs.players[pi]?.username, negated: ziel.cardName, saved: w?.name || null, owner: gs.players[ziel.owner]?.username });
    engine.sync();
  },

  _test: { meineWirkung, darfWirken, istAttackOderSpell },
};
