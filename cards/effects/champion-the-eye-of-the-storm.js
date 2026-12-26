// ═══════════════════════════════════════════
//  CARD EFFECT: „Champion, the Eye of the Storm"
//  Ascended Hero — 700 HP, 120 ATK, Resistance 3 / Toughness 3, PP MSHW
//
//  AUFSTIEG: „You must play this Hero from your hand on top of a 'Champion, the Stormbringer' you control that is equipped with
//   'The Stormblade' and has been revived at least once this game."
//   • Die Namensbindung („on top of a 'Champion, the Stormbringer'") steckt in der Formlinie (`getAscendedFormsFor`).
//   • Bedingung (live, `ascensionConditionLive`, geprüft VOR dem Hand-Splice): die Basis ist ein „Champion, the Stormbringer", an ihm liegt (Support Zones) eine
//     „The Stormblade", und DIESER Held wurde in dieser Partie mindestens einmal wiederbelebt (`hero.wiederbelebtAnzahl`, gebucht in `engine.zaehleHeldenWiederbelebung`
//     — alle Wege: Golden Ankh, Hymn, Resuscitation Potion, Extra Life …). Fällt die Bedingung durch einen Erlass weg (Divine Awakening, ??? the Throne Robber), gilt der Erlass.
//
//  AUFSTIEGS-WIRKUNG: „ignore any effect that would reduce its max HP and heal its HP completely."
//   Skript-Flag `ignoreMaxHpReduction: true` (Engine-Vertrag, s. CARD_API „Champion, the Eye of the Storm"):
//   • `performAscension`: eine feste Obergrenze (`maxHpCapped`, z. B. Resuscitation Potion: 50) wird gestrichen, die max HP kehren auf mindestens den gedruckten Wert der Basis
//     zurück (Aufstiegszuschlag +300 inklusive); danach heilt `onAscendEffect` die HP voll. Die Karte ÜBERSCHREIBT damit die Potion.
//   • Danach (solange der Held die Karte ist und nicht negiert wird): jede Senkung der max HP durch einen Karteneffekt (`engine.decreaseMaxHp` mit Quelle, `actionSetHeroHp`
//     mit kleinerem Maximum) und jede feste max-HP-Obergrenze einer Wiederbelebung (`maxHpCap`: Resuscitation Potion, Paraseed Control, Divine Gift of Death/Equality)
//     wird ignoriert. Reine Buchhaltung (der Abgang einer Toughness-Kopie, Kosten ohne Quelle) bleibt.
//   Ascension Bonus: „Resistance ODER Toughness" (Vertrag ODER, `performAscensionBonus`), nach der Heilung.
//
//  LAUFENDER EFFEKT: „Whenever any target would take damage, its controller may shuffle any number of cards from their hand back into their deck to reduce the damage by 50
//   for each card returned. Damage reduced that way cannot be reduced by other effects."
//   • Gilt für JEDES Ziel (Helden und Kreaturen, beide Seiten), solange irgendwo ein lebender, nicht negierter Eye auf dem Brett steht. Fragen darf der KONTROLLEUR des Ziels
//     (geliehener Held: der Übernehmer; Kreatur: `kontrolleurVon`).
//   • Flächenschaden: das Fenster öffnet sich je Ziel EINZELN (Spielgestalter-Entscheidung: „pro Ziel einzeln zu zahlen") — jeder Treffer des Flächenschlags hat sein eigenes Fenster
//     samt eigener Kartenzahl.
//   • Reihenfolge: das Fenster steht ganz am ENDE der Schadensberechnung (nach Hook-Boni, Buff-Multiplikatoren, Schilden, Hand-Reaktionen des Ziels und des Gegners; Hero- und
//     Kreaturenpfad der Engine: `_sturmAugeSchadenFenster`). Danach senkt NICHTS mehr den Betrag (Schadensdeckel wie „immortal" sind keine Senkung); im Kreaturenpfad lehnt die
//     Vor-Tod-Reaktion (Cloud in a Bottle) eine weitere Senkung ab (`e._augeGesenkt`). Das ist „cannot be reduced by other effects".
//   • Unreduzierbarer Schaden („cannot be reduced or negated", True Damage, Idas Schlag) lässt sich auch hier nicht senken: kein Fenster.
//   • Wählbar sind nur Karten, die sich zurückmischen lassen (`shuffleBackEligibleHandSlots`: Distracting Crystal, Hatusbal …); die Auswahl ist auf so viele Karten gedeckelt, wie
//     den Schaden auf 0 bringen (⌈Betrag / 50⌉). Gestohlene Karten gehen ins Deck ihres Besitzers, Tränke ins Trankdeck (`actionMulliganCards`); NICHTS wird gezogen.
//   • Mehrere Eyes (beide Seiten): EIN Fenster je Schadensereignis (die Karte „wiederholt" sich nicht).
//   • CPU: fragt nur bei TÖDLICHEM Schaden und nur, wenn die Karten reichen, ihn zu überleben; dann die entbehrlichsten Karten (Prompt-Hinweis `_cpuSchadenNoetig`, `_cpu.js`).
// ═══════════════════════════════════════════

const { nurAlsAusloesung, mischFenster } = require('./_misch-trigger-shared');
const { hatEffekt } = require('./_gained-effects-shared');

const CARD_NAME = 'Champion, the Eye of the Storm';
const BASIS_NAME = 'Champion, the Stormbringer';
const KLINGE = 'The Stormblade';
const JE_KARTE = 50;
/** Dauer der Blasen-Animation und Aufbauzeit vor dem ersten Kartenflug (muss `PP_FX108_DAUER` in app-fx-108.jsx entsprechen; Test). */
const BLASE_MS = 1300;
const BLASE_AUFBAU_MS = 300;

/** Liegt an diesem Helden (Brettseite `seite`, Platz `heroIdx`) eine „The Stormblade" in den Support Zones? */
function hatKlinge(engine, seite, heroIdx) {
  return (engine.cardInstances || []).some(c => c.name === KLINGE && c.zone === 'support' && !c.faceDown
    && c.heroIdx === heroIdx && (c.owner === seite || c.controller === seite));
}

/** Alle lebenden, nicht negierten Eye-Helden auf dem Brett: `[{ seite, heroIdx, hero }]`. */
function aktiveAugen(engine) {
  const raus = [];
  (engine.gs.players || []).forEach((ps, seite) => {
    (ps?.heroes || []).forEach((hero, heroIdx) => {
      if (hatEffekt(hero, CARD_NAME) && hero.hp > 0 && !engine._isHeroEffectSilenced(seite, heroIdx)) raus.push({ seite, heroIdx, hero });
    });
  });
  return raus;
}

module.exports = {
  activeIn: ['hero'],
  shufflesFromHandOrDiscardIntoDeck: true,
  shufflesIntoDeckIf: nurAlsAusloesung,   // No Retreat!: das Mischen gegen Schaden, nicht der Aufstieg

  /** Engine-Vertrag (`heroIgnoresMaxHpReduction`, `performAscension`, `reviveMaxHp`, `actionSetHeroHp`): ignoriert jede max-HP-Senkung und heilt beim Aufstieg voll. */
  ignoreMaxHpReduction: true,

  // ── AUFSTIEG ─────────────────────────────────────────────────────
  ascensionConditionLive: true,
  ascensionCondition(gs, pi, heroIdx, engine, hs) {
    const seite = hs ?? pi;
    const hero = gs.players[seite]?.heroes?.[heroIdx];
    if (hero?.name !== BASIS_NAME) return false;
    if (!((hero.wiederbelebtAnzahl || 0) >= 1)) return false;
    return hatKlinge(engine, seite, heroIdx);
  },

  /** „When you Ascend this Hero, … heal its HP completely": eine Heilung wie bei Chuck, the Storyteller (Overheal Shock kehrt sie um, Lifeforce Howitzer & Co. bemerken sie), vor dem Bonus. */
  async onAscendEffect(engine, pi, heroIdx, hs) {
    const seite = hs ?? pi;
    const hero = engine.gs.players[seite]?.heroes?.[heroIdx];
    const fehlt = (hero?.maxHp || 0) - (hero?.hp || 0);
    if (hero?.name !== CARD_NAME || hero.hp <= 0 || fehlt <= 0) return;
    await engine.actionHealHero({ name: CARD_NAME, owner: pi, heroIdx }, hero, fehlt);
    engine.sync();
  },

  // Ascension Bonus: „Resistance ODER Toughness" (bis zu 3 Kopien).
  async onAscensionBonus(engine, pi, heroIdx, hs) {
    await engine.performAscensionBonus(pi, heroIdx, ['Resistance', 'Toughness'], hs);
  },

  /**
   * Das Schadensfenster (aufgerufen aus `engine._sturmAugeSchadenFenster`, nur wenn ein aktiver Eye auf dem Brett steht).
   * @param {object} engine
   * @param {{ art: 'hero'|'creature', ziel: object, betrag: number, kontrolleur: number, hp: number, name: string }} o
   * @returns {Promise<number>} der neue Betrag (≤ `betrag`)
   */
  async schadenFenster(engine, o) {
    const { betrag, kontrolleur } = o;
    const ps = engine.gs.players[kontrolleur];
    if (!ps || !(betrag > 0)) return betrag;
    if (require('./_crystals-shared').shuffleIntoDeckBlocked(engine, kontrolleur)) return betrag;   // Distracting Crystal: kein Zurückmischen aus der Hand (wie The Stormblade)
    const plaetze = engine.shuffleBackEligibleHandSlots(kontrolleur);
    if (plaetze.length === 0) return betrag;
    const nuetzlich = Math.ceil(betrag / JE_KARTE);
    const maxWahl = Math.min(plaetze.length, nuetzlich);
    // CPU-Hinweis: nur bei tödlichem Schaden fragen, und nur wenn die Karten ihn abwenden können.
    const toedlich = betrag >= o.hp;
    const noetig = toedlich ? Math.ceil((betrag - o.hp + 1) / JE_KARTE) : 0;
    const cpuNoetig = (noetig > 0 && noetig <= maxWahl) ? noetig : 0;

    const auge = aktiveAugen(engine)[0];
    await engine.announceHookActivation(CARD_NAME, auge ? auge.seite : kontrolleur);
    const wahl = await engine.promptGeneric(kontrolleur, {
      type: 'handPick',
      title: CARD_NAME,
      description: `${o.name} would take ${betrag} damage. Shuffle any number of cards from your hand back into your deck to reduce it by ${JE_KARTE} for each card.`,
      eligibleIndices: plaetze.slice(),
      maxSelect: maxWahl,
      minSelect: 0,
      confirmLabel: '⚡ Shuffle & Reduce',
      showCardLeft: o.name,   // Karte des zu schützenden Ziels links neben dem Infokasten (handPick-Panel)
      cancellable: false,
      _cpuSchadenNoetig: cpuNoetig,
    });
    const gewaehlt = Array.isArray(wahl?.selectedCards) ? wahl.selectedCards : [];
    if (gewaehlt.length === 0) return betrag;
    const sortiert = await mischFenster(engine, CARD_NAME, kontrolleur, auge?.seite === kontrolleur ? auge.heroIdx : -1, gewaehlt);   // Kettenfenster (No Retreat!); von hinten nach vorn sortiert
    if (!sortiert || sortiert.length === 0) return betrag;
    // Sturmwind-Blase um das Ziel (`eye_storm_bubble`, app-fx-108.jsx, 1300 ms): die Blase wächst ~300 ms, dann fliegen die Karten EINZELN zurück ins Deck (Mulligan-Flug je Karte, 150-ms-Takt).
    if (o.zone && o.zone.heroIdx >= 0) engine._broadcastEvent('play_zone_animation', { type: 'eye_storm_bubble', owner: o.zone.owner, heroIdx: o.zone.heroIdx, zoneSlot: o.zone.zoneSlot, duration: BLASE_MS });
    await engine._delay(BLASE_AUFBAU_MS);
    const { totalReturned } = await engine.actionMulliganCards(kontrolleur, sortiert.map(k => k.cardName), sortiert.map(k => k.handIndex));
    if (!(totalReturned > 0)) return betrag;
    const neu = Math.max(0, betrag - JE_KARTE * totalReturned);
    engine.log('eye_of_the_storm_reduce', { player: ps.username, target: o.name, returned: totalReturned, from: betrag, to: neu });
    engine.sync();
    await engine._delay(250);   // die Blase zieht sich zusammen, während der Schaden fällt
    return neu;
  },

  // Für die Engine: gibt es einen aktiven Eye auf dem Brett?
  hatAktivesAuge(engine) { return aktiveAugen(engine).length > 0; },
};
