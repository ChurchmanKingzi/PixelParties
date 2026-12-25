// ═══════════════════════════════════════════
//  CARD EFFECT: "Spirit of the Relic Hammer"
//  Creature (Normal, Lv0, 100 HP, Summoning Magic)
//
//  „This Creature can only be summoned by a Hero equipped with
//   \"Earth-Shattering Hammer, Relic of Deri\". The first Creature each
//   player summons each turn while this Creature is on the board may use
//   its active effects the turn it is summoned. If the user has Summoning Magic 3,
//   summoning this counts as an additional Action.\"  (Fassung Al 5.9.)
//
//  Drei Teile
//  ──────────
//  ① BESCHWOERUNGSSPERRE ueber `canPlayWithHero` — wie bei den anderen
//    Spirits, hier mit dem Hammer.
//  ② AURA: „the FIRST Creature EACH PLAYER summons EACH TURN while this
//    Creature is on the board\" — je Spieler und je Zug genau eine, gezählt ab dem Eintritt des Spirits. Gezaehlt wird der Zug
//    der Beschwoerung, nicht der eigene: beschwoert der Gegner in
//    seinem Zug, greift es bei ihm — auch wenn nur der ANDERE Spieler
//    einen Hammer-Spirit hat (W18a, Al 19.10.2026: „Auch der Gegner ohne
//    Hammer-Spirit bekommt den Buff einmal pro Runde."). Die Marke ist `counters._hasHaste`,
//    dieselbe, die Server und Client fuer die Beschwoerungsstarre
//    lesen.
//    Der Stempel `ps._relicHammerTurn` haelt fest, dass die Freikarte
//    dieses Zuges vergeben ist; er liegt auf dem SPIELERZUSTAND und
//    nicht auf dieser Instanz, damit zwei Hammer-Spirits die Zahl nicht
//    verdoppeln.
//  ③ „If the user has Summoning Magic 3\" — `inherentAction` als
//    Funktion, geprueft am beschwoerenden Helden ueber
//    `countAbilitiesForSchool`.
//
//  Die Aura wirkt, solange dieser Spirit steht. Faellt er, behaelt eine
//  bereits beschworene Kreatur ihre Haste — sie ist dann schon „nicht
//  mehr starr\", das laesst sich nicht rueckwirkend einsammeln.
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');
const { heldSeite } = require('./_hooks');   // Als Befund 29.9.: Brettseite geliehener Helden

const CARD_NAME = 'Spirit of the Relic Hammer';
const HAMMER = 'Earth-Shattering Hammer, Relic of Deri';
const SM_SCHWELLE = 3;

/** Traegt dieser Held den Hammer? (Nach EFFEKTIVER Identitaet.) */
function hatHammer(engine, pi, heroIdx) {
  return (engine.cardInstances || []).some(c =>
    c.zone === 'support' && engine.physicalSide(c) === pi && c.heroIdx === heroIdx
    && !c.faceDown && (c.counters?._effectOverride || c.name) === HAMMER);
}

/** Wirksame Hammer-Spirits auf dem Brett — egal wessen (W18a, Al: „each player", auch der Gegner ohne eigenen Spirit). */
function wirksameSpirits(engine) {
  return (engine.cardInstances || []).filter(c =>
    c.zone === 'support' && !c.faceDown && c.name === CARD_NAME
    && !engine.isCreatureEffectSuppressed(c));   // negiert, gefroren, betäubt …
}

/**
 * Die wievielte Creature dieses Zuges von `pi` ist die gerade eingelaufene, SEIT ein wirksamer Spirit steht? (Spirits selbst zählen nicht mit.) Grundlage ist der Zugzähler
 * `_creaturesSummonedThisTurn` — auch eine negierte Beschwörung zählt; je Spirit, der in diesem Zug kam, steht sein Stand beim Eintritt in `gs._relicSpiritEintritte`.
 */
function nummerSeitSpirit(engine, pi) {
  const gs = engine.gs;
  const liste = gs._relicSpiritEintritte?.turn === gs.turn ? gs._relicSpiritEintritte.liste : [];
  const spirits = wirksameSpirits(engine);
  if (spirits.length === 0) return 0;
  const plaetze = spirits.map(s => liste.findIndex(e => e.id === s.id));
  const start = plaetze.includes(-1) ? -1 : Math.min(...plaetze);   // −1: ein Spirit steht schon seit einem früheren Zug
  const vorher = start < 0 ? 0 : (liste[start].stand[pi] || 0);
  const spaetere = liste.slice(start + 1).filter(e => e.wer === pi).length;
  return (gs.players[pi]?._creaturesSummonedThisTurn || 0) - vorher - spaetere;
}

module.exports = {
  activeIn: ['support'],

  cpuMeta: {
    // Verschafft anderen Kreaturen Tempo, macht selbst nichts.
    dealsDamage: false,
  },

  /** ① „can only be summoned by a Hero equipped with …\" */
  canPlayWithHero(gs, pi, heroIdx, cardData, engine) {
    if (!engine) return true;
    return hatHammer(engine, heldSeite(gs, pi, heroIdx), heroIdx);
  },

  /** ③ „If the user has Summoning Magic 3, … additional Action.\" */
  inherentAction(gs, pi, heroIdx, engine) {
    if (!engine) return false;
    return engine.heroSchoolLevel('Summoning Magic', heldSeite(gs, pi, heroIdx), heroIdx) >= SM_SCHWELLE;   // W4a: harte Negierung -> Stufe 0
  },

  hooks: {
    /** ② Die Freikarte je Spieler und Zug. */
    onCardEnterZone: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const rein = ctx.enteringCard;
      if (!rein || ctx.toZone !== 'support') return;
      if (rein.faceDown) return;

      // Nur echte Kreaturen — Equipment und Attachments zaehlen nicht.
      const cd = engine.getEffectiveCardData(rein) || engine._getCardDB()[rein.name];
      if (!cd || !hasCardType(cd, 'Creature')) return;

      // ── Der Spirit selbst zaehlt NICHT mit (Als Ruling 5.9.) ───────
      // „In der Runde, in der er ins Spiel kommt, soll er bereits die
      // NAECHSTE eigene Creature betreffen." Er nimmt die Freikarte
      // also weder fuer sich noch verbraucht er sie — sonst waere die
      // Karte in ihrem eigenen Zug wirkungslos. Gilt fuer jede Kopie,
      // egal an welcher Stelle der Beschwoerungsreihe sie kommt.
      if (rein.name === CARD_NAME) {
        // Eintritte dieses Zuges mit den Zählerständen beider Spieler merken (`nummerSeitSpirit`).
        if (gs._relicSpiritEintritte?.turn !== gs.turn) gs._relicSpiritEintritte = { turn: gs.turn, liste: [] };
        const liste = gs._relicSpiritEintritte.liste;
        if (!liste.some(e => e.id === rein.id)) liste.push({ id: rein.id, wer: engine.kartenSpieler(ctx), stand: gs.players.map(p => p?._creaturesSummonedThisTurn || 0) });
        return;
      }

      // Nur eine BESCHWOERUNG in diesem Zug, kein Umzug einer laengst
      // stehenden Kreatur (die traegt ihr altes `turnPlayed`).
      if (rein.turnPlayed !== gs.turn) return;

      const besitzer = engine.kartenSpieler(ctx);   // „the first Creature each player SUMMONS each turn" (Plant Golem & Co. landen beim Gegner)

      // W18a (C04-05, Al: „Auch der Gegner ohne Hammer-Spirit bekommt den
      // Buff einmal pro Runde."): Es genügt IRGENDEIN wirksamer Spirit auf
      // dem Brett — wessen, ist gleich. Je Spieler bleibt es bei einer
      // Freikarte pro eigenem Zug (Stempel `ps._relicHammerTurn`).
      if (wirksameSpirits(engine).length === 0) return;

      const ps = gs.players[besitzer];
      if (!ps) return;
      if (ps._relicHammerTurn === gs.turn) return;      // Freikarte vergeben
      // „The first Creature each player summons each turn WHILE THIS CREATURE IS ON THE BOARD" (Spielgestalter 23.12.2026): gezählt wird erst ab dem Eintritt des Spirits — eine
      // Creature, die vor ihm kam, profitiert nicht und verbraucht nichts. Die einlaufende Kreatur ist im Zähler schon enthalten.
      if (nummerSeitSpirit(engine, besitzer) > 1) return;
      ps._relicHammerTurn = gs.turn;

      if (!rein.counters) rein.counters = {};
      rein.counters._hasHaste = 1;
      engine.log('relic_hammer_haste', {
        player: ps.username, creature: rein.name,
      });
      engine.sync();
    },
  },
};
