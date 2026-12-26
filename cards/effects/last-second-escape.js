'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Last Second Escape"
//  Spell (Reaction, Lv3, Magic Arts) — PP DRF
//
//  „Play this card immediately when a Hero you control that can use this Spell would be defeated by an Attack or Spell. Negate all effects that Attack or Spell would have on that Hero
//   (including damage). Then, shuffle all cards in the Hero's Support Zones back into their owners' decks."
//
//  ── Fenster ───────────────────────────────────────────────────────────
//  Wie Escape: das Vor-Schaden-Fenster der Hand-Reaktionen (`isPreDamageReaction` + `firesOnDefeat`: auch gegen Insta-Kills, die ohne Schaden besiegen). Der getroffene Held IST der Wirker
//  (`casterIsTarget`): er muss die Karte wirken können (Magic Arts Lv3, lebend, nicht Frozen/Stunned/Negated). Die Quelle muss ein Attack oder Spell sein (oder als einer zählen). Keine Abwurfkosten.
//
//  ── Wirkung ───────────────────────────────────────────────────────────
//  1. `{ negated: true }` — der Treffer entfällt (wie bei Escape), auch „cannot be negated"-Schaden (Nr. 92).
//  2. „Then": ALLE Karten in den Support Zones des Helden (Creatures, Equips/Artifacts, Attachments, Abilities in Support Zones — alles, auch Karten der anderen Seite) verlassen das Brett über den
//     Baustein `bounceToDeck` (Tengu Windstorm/Expedition): kein Tod, `onCardLeaveZone` feuert (Equip-Verlust, Homecoming-Fenster …), jede Karte kehrt in das Deck ihres BESITZERS zurück (gestohlene
//     Karten zum Eigentümer). TOKENS können im Deck nicht existieren: sie verschwinden aus dem Spiel (`tokenAbgang`, Puppet Tokens …). Karten, die nicht bewegt werden dürfen (`immovable`), bleiben.
//     Danach werden alle betroffenen Decks gemischt.
//
//  ── Bild und Klang ──────────────────────────────────────────────────────
//  `play_last_second_escape` `{ owner, heroIdx, slots }` (Client `app-fx-122.jsx`, Pixelart): der Held und jede Creature in seinen Support Zones bekommen eine weiße Umrandung und werden (mit Klang)
//  per Dither ausgeblendet, bis nur die Umrandung bleibt. Nach `T_FLUG_MS` kehrt der Held zurück (blendet ein); die Umrandungen der Support-Zonen-Karten lösen sich auf, während ihre Karten
//  sichtbar ins Deck fliegen (Server: `bounceToDeck`-Flüge). Logs `last_second_escape`.
// ═══════════════════════════════════════════

const { kreaturZonenZahl } = require('./_hooks');
const CARD_NAME = 'Last Second Escape';
const T_FLUG_MS = 1250;     // spiegelt PP_FX122.T_FLUG (app-fx-122.jsx): ab hier fliegen die Support-Karten, der Held blendet wieder ein
const REST_MS = 750;        // Einblenden des Helden nach dem letzten Flug
const { bounceToDeck } = require('./tengu-windstorm');

module.exports = {
  canActivate: () => false,
  neverPlayable: true,
  activeIn: ['hand'],
  isPreDamageReaction: true,
  firesOnDefeat: true,        // „would be defeated": auch Insta-Kills (Hand of Death & Co.)
  casterIsTarget: true,       // der gefährdete Held wirkt
  /** No Retreat!: mischt Karten der eigenen Brettseite ins Deck, solange in den Support Zones des Wirkers etwas liegt, das ins Deck kann (Tokens und Unbewegliches nicht). */
  shufflesIntoDeckIf: (gs, seite, engine, glied) => engine.cardInstances.some(c => c.zone === 'support' && c.heroIdx === glied.casterHeroIdx && engine.physicalSide(c) === seite
    && !c.counters?.immovable && !engine.isTokenCard(c) && !engine.isOmniImmune?.(c, glied.owner)),

  preDamageCondition(gs, ownerIdx, engine, target, heroIdx, source, amount, type) {
    if (!(amount > 0)) return false;
    if (target?.hp == null || amount < target.hp) return false;            // nur tödlicher Schaden
    const cd = engine._getCardDB()[source?.name];
    if (!cd) return false;
    if (cd.cardType !== 'Attack' && cd.cardType !== 'Spell'
        && !require('./_hooks').quelleIstAttackOderSpell(engine, source, type)) return false;
    const eigen = engine._getCardDB()[CARD_NAME];
    if (!eigen) return false;
    const seite = engine._findHeroOwner(target);
    if (!engine.heroMeetsLevelReq(seite, heroIdx, eigen, seite !== ownerIdx ? { levelSourcePi: ownerIdx } : undefined)) return false;
    return true;
  },

  negiertKarteAmZiel: true,   // „negate all effects … on that Hero (including damage)": auch unnegierbarer Schaden (Nr. 92)

  async preDamageResolve(engine, ownerIdx, target, heroIdx, source) {
    const seite = engine._findHeroOwner(target);
    const ps = engine.gs.players[seite];
    // Alle Karten in den Support Zonen DIESES Helden (Brettseite `seite`): je Platz von unten nach oben, bewegliche zuerst gesammelt
    const insts = [];
    const slots = [];
    for (let slot = 0; slot < kreaturZonenZahl(ps?.supportZones?.[heroIdx]); slot++) {
      const namen = ps?.supportZones?.[heroIdx]?.[slot] || [];
      if (namen.length) slots.push(slot);
    }
    for (const c of engine.cardInstances) {
      if (c.zone !== 'support' || c.heroIdx !== heroIdx || engine.physicalSide(c) !== seite) continue;
      if (c.counters?.immovable || engine.isOmniImmune?.(c, ownerIdx)) continue;
      insts.push(c);
    }
    // Abilities zuerst: der Abgang von Xalibur räumte sie sonst in die Ablage, bevor sie an der Reihe sind.
    insts.sort((a, b) => engine.istAbilityImSupport(b) - engine.istAbilityImSupport(a) || a.zoneSlot - b.zoneSlot);
    const eigenesGesperrt = engine.shuffleBackIntoOwnDeckBlocked(ownerIdx);   // Hatusbal beim Gegner: Karten des Wirkers bleiben liegen, die Negation gilt trotzdem
    let zurueck = 0;                                                          // ins eigene Deck gemischt (Hatusbals Bonus)
    // „Negate all effects that Attack or Spell would have on that Hero": gilt für die GANZE Auflösung, auch für weitere Treffer derselben Karte (Future Tech Barrage, Kirin Firebreath …)
    engine.grantEffectImmunity(seite, heroIdx, source, { ueberFenster: true, nurQuelle: true });
    engine._broadcastEvent('play_last_second_escape', { owner: seite, heroIdx, slots });
    engine.log('last_second_escape', { player: engine.gs.players[ownerIdx]?.username, hero: target?.name, source: source?.name || null, cards: insts.length });
    await engine._delay(T_FLUG_MS);
    const decks = new Set();
    await engine.gemeinsamerAbgang(insts, async () => { for (const inst of insts) {   // Trident-Spirit: eine Frage für alle
      if (!engine.cardInstances.includes(inst) || inst.zone !== 'support') continue;   // eine frühere Bewegung (Homecoming, Hook) hat sie schon vom Brett genommen
      const besitzer = engine.kartenBesitzerVon(inst);
      const token = engine.isTokenCard(inst);
      if (eigenesGesperrt && !token && besitzer === ownerIdx) continue;
      if (await engine._checkCdMovementHandReactions(inst, { name: CARD_NAME, owner: ownerIdx }, 'move')) continue;   // Cosmic Malfunction
      if (!(await engine.kreaturBetroffen(inst, 'move', { name: CARD_NAME, owner: ownerIdx }, { sourceOwner: ownerIdx, detail: 'to_deck' }))) continue;   // Cool Rescuer Monia & Co. (Equips u. Ä. fragen nicht)
      if (inst.zone !== 'support') continue;
      const ok = await bounceToDeck(engine, inst, 'top', CARD_NAME, { flightStyle: null, delayMs: 150, flightSfx: 'draw', landSfx: 'placement', sourceOwner: ownerIdx });
      if (ok && !token && Number.isInteger(besitzer)) decks.add(besitzer);
      if (ok && !token && besitzer === ownerIdx && !inst._ankhotaGeloescht && inst.zone !== 'hand' && !engine.cardInstances.includes(inst)) zurueck++;
    } });
    for (const b of decks) engine.shuffleDeck(b);   // „shuffle … back into their owners' decks"
    engine.sync();
    await engine._delay(REST_MS);
    await engine.noteShuffledBack(ownerIdx, zurueck, CARD_NAME);
    return { negated: true };
  },
};
