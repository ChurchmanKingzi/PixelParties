// ═══════════════════════════════════════════
//  CARD EFFECT: "Embodiment of Aeterna"
//  Creature (Summoning Magic Lv9, Normal, 250 HP) — PP MSHW
//
//  „This card is always revealed while it is in your hand. Whenever either player summons one or more Creatures from their discard pile, reduce this card's
//   level by the number of Creatures summoned for as long as it remains in your hand. You may once per turn choose a level 3 or lower Creature from either
//   player's discard pile and place it into the Support Zone of any Hero you control. That Creature may immediately use its once per turn effect."
//
//  ── ① Aufdecken ─────────────────────────────────────────────────────
//  Wie Great Vanguard Demon: `revealOnEnterHand` + `revealAlwaysInHand` (der Abgleich in `engine.sync()` deckt jede Handkopie auf, egal wie sie dorthin kam).
//
//  ── ② Stufensenkung in der Hand ─────────────────────────────────────
//  „Whenever either player summons … from their discard pile": die Engine meldet JEDE Ankunft einer Creature aus der Ablage an alle Handkarten beider Spieler, deren
//  Skript `beiAblageBeschwoerungInHand(engine, besitzer, inst)` anbietet (`runHooks`, Block bei `onCardEnterZone`). Maßgeblich ist das Signal `_summonedFromDiscard` /
//  `_summonedFromPile === 'discard'` — es gilt für Beschwören (Necromancy, Forceful Revival …) UND für Platzieren aus der Ablage (Monster in a Bottle, Skeleton Necromancer,
//  Aeternas eigener Effekt; Spielgestalter 15.12.2026: „place" ist Beschwörung). Wiederbeleben ohne Hooks (`revive`: kein Signal, keine Beschwörung) zählt NICHT, ebenso wenig eine Creature aus der Ablage des
//  ANDEREN Spielers („from their discard pile": nur die eigene Ablage des Beschwörenden; die Engine prüft es).
//  Je angekommene Creature −1 Stufe (mehrere zugleich = Summe), für JEDE Aeterna-Kopie auf der Hand des jeweiligen Spielers (auch in Crestinas Vorrat), gespeichert als
//  Handindex-Feld `_handLevelOffsetsTransient` — wirkt nur in der Hand, verfällt mit der Kopie, Stufe sinkt höchstens bis 0. Animation wie Great Vanguard Demon (`hand_level_down`).
//
//  ── ③ Aktiver Effekt ────────────────────────────────────────────────
//  Einmal pro Zug (Engine-HOPT): eine Creature der Stufe 3 oder niedriger aus der Ablage BEIDER Spieler wählen (Artifact-Creatures sind keine Ablage-Beschwörer-Kandidaten, `cardType`
//  strikt „Creature"; `darfAusAblageAufsFeld` sperrt Gigantisaur/Ifrit) und in die freie Support Zone eines eigenen Helden PLATZIEREN (`summonFromDiscard … mode: 'place'`:
//  gilt für andere Effekte als Beschwörung — On-Summon-Fenster, Zähler, Hooks). Danach darf die Creature SOFORT ihren eigenen Einmal-pro-Zug-Effekt benutzen
//  (`reactivateCreatureEffect(…, { stempeln: true })`: umgeht die Summoning Sickness, stempelt ihr eigenes Limit, bricht ab, wenn der Effekt gesperrt/nicht einsetzbar ist).
//  Eine Creature aus der gegnerischen Ablage gehört danach dem Wirker und kehrt beim Tod in die Ablage ihres Besitzers zurück (Heimkehr-Besitzer der Engine).
//  Animation: `aeterna_summon` (app-fx-107.jsx) — die flashigere Schwester von `necromancy_summon` auf Aeternas Zone und der Zielzone.
// ═══════════════════════════════════════════

const { loadCardEffect } = require('./_loader');
const { eigeneSenkung, selfRevealEffectsSuppressed } = require('./_crystals-shared');

const CARD_NAME = 'Embodiment of Aeterna';
const MAX_LEVEL = 3;
const ANIM = 'aeterna_summon';

/** Kandidaten beider Ablagen: [{ pileOwner, name, idx }] (je Stapel und Name genau einmal, Stufe ≤ 3, darf aus der Ablage aufs Feld). */
function kandidaten(engine, pi) {
  const cardDB = engine._getCardDB();
  const out = [];
  for (let po = 0; po < engine.gs.players.length; po++) {
    if (po === pi && require('./_pfad-shared').ablageAusgangGesperrt(engine, pi)) continue;   // Knight of Kings [B]: nur die eigene Ablage ist zu
    const pile = engine.gs.players[po]?.discardPile || [];
    const gesehen = new Set();
    for (let i = 0; i < pile.length; i++) {
      const name = pile[i];
      if (gesehen.has(name)) continue;
      const cd = cardDB[name];
      // Strikt `cardType === 'Creature'`: Ablage-Wege zählen Artifact-Creatures nicht (siehe Necromancy).
      if (!cd || cd.cardType !== 'Creature' || typeof cd.level !== 'number') continue;   // stufe-ok: Kreatur (cardType Creature)
      if (!engine.darfAusAblageAufsFeld(name)) continue;
      if (engine.effectiveCardLevel(cd, po, { pileSide: 'discard' }) > MAX_LEVEL) continue;
      gesehen.add(name);
      out.push({ pileOwner: po, name, idx: i });
    }
  }
  return out;
}

/** Freie Zonen auf Helden, die `pi` kontrolliert (Kontrolle statt Seite; Alice-Teilung je Karte). */
function zielZonen(engine, pi, name) {
  return engine.beschwoerZonenFuer(pi, name, { nachKontrolle: true, auchGeloeschte: true, source: CARD_NAME, platzAus: 'discard' });
}

module.exports = {
  activeIn: ['support'],
  creatureEffect: true,
  revealOnEnterHand: true,
  revealAlwaysInHand: true,
  requiresTarget: false,

  /**
   * Engine-Signal (`_ablageBeschwoerungInHandMelden`): `inst` ist soeben aus einer Ablage aufs Feld gekommen (Beschwören oder Platzieren).
   * Jede Aeterna-Kopie auf der Hand von `besitzer` (und in Crestinas Vorrat) sinkt um 1 Stufe.
   */
  beiAblageBeschwoerungInHand(engine, besitzer, inst) {
    const ps = engine.gs.players[besitzer];
    if (!ps || selfRevealEffectsSuppressed(engine, besitzer)) return 0;   // Big Gwen Guard: der Effekt der aufgedeckten Karte ruht (Nr. 108)
    const cd = engine._getCardDB()[CARD_NAME];
    const druck = (cd && cd.level) || 0;   // stufe-ok: eigene gedruckte Stufe der Kreatur
    let n = 0;
    if (ps.hand?.length) {
      if (!ps._handLevelOffsetsTransient) ps._handLevelOffsetsTransient = {};
      for (let idx = 0; idx < ps.hand.length; idx++) {
        if (ps.hand[idx] !== CARD_NAME) continue;
        const alt = ps._handLevelOffsetsTransient[idx] || 0;
        if (alt <= -druck) continue;   // schon auf Stufe 0: nichts mehr zu senken (kein verstecktes Guthaben)
        eigeneSenkung(engine, besitzer, idx);
        engine._broadcastEvent('play_hand_card_animation', { owner: besitzer, handIdx: idx, cardName: CARD_NAME, animType: 'hand_level_down', count: 1, duration: 800 });
        engine.log('hand_level_reduced', { player: ps.username, card: CARD_NAME, by: inst?.name || 'summon from discard', offset: ps._handLevelOffsetsTransient[idx] });
        n++;
      }
    }
    // Crestinas Vorrat (Extra-Hand): die Senkung hängt an der INSTANZ (`counters._vorratStufe`, Engine: `_vorratStufenAbzug`).
    if (engine.isCreationZoneUsable?.(besitzer)) {
      for (const vi of engine.cardInstances) {
        if (vi.owner !== besitzer || vi.zone !== 'creationZone' || vi.name !== CARD_NAME) continue;
        vi.counters = vi.counters || {};
        if ((vi.counters._vorratStufe || 0) <= -druck) continue;
        vi.counters._vorratStufe = (vi.counters._vorratStufe || 0) - 1;
        engine.log('hand_level_reduced', { player: ps.username, card: CARD_NAME, by: inst?.name || 'summon from discard', offset: vi.counters._vorratStufe, where: 'creation' });
        n++;
      }
    }
    return n;
  },

  canActivateCreatureEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardController ?? ctx.cardOwner;
    return kandidaten(engine, pi).some(c => zielZonen(engine, pi, c.name).length > 0);
  },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardController ?? ctx.cardOwner;
    const ps = gs.players[pi];
    if (!ps) return false;

    // Schritt 1: Creature aus der Ablage beider Spieler wählen (abbrechbar — Aktivierung bleibt unverbraucht).
    const liste = kandidaten(engine, pi).filter(c => zielZonen(engine, pi, c.name).length > 0);
    if (liste.length === 0) return false;
    const galerie = liste.map(c => ({
      name: c.name,
      source: c.pileOwner === pi ? 'discard' : 'discard_opp',   // eindeutig, auch wenn beide Ablagen dieselbe Creature enthalten
      label: c.pileOwner === pi ? 'Your discard pile' : "Opponent's discard pile",
      labelSide: c.pileOwner === pi ? 'me' : 'opp',
    }));
    const picked = await engine.promptGeneric(pi, {
      type: 'cardGallery',
      cards: galerie,
      title: CARD_NAME,
      description: `Choose a Lv ${MAX_LEVEL} or lower Creature from either discard pile to place into the Support Zone of one of your Heroes.`,
      cancellable: true,
      showCardLeft: CARD_NAME,
    });
    if (!picked || picked.cancelled || !picked.cardName) return false;
    const wahl = liste.find(c => c.name === picked.cardName && (c.pileOwner === pi ? 'discard' : 'discard_opp') === picked.source)
      || liste.find(c => c.name === picked.cardName);
    if (!wahl) return false;

    // Schritt 2: freie Zone auf einem eigenen Helden (bei genau einer automatisch).
    const zonen = zielZonen(engine, pi, wahl.name);
    if (zonen.length === 0) return false;
    let zone;
    if (zonen.length === 1) zone = zonen[0];
    else {
      const pick = await ctx.promptZonePick(zonen, {
        title: CARD_NAME,
        description: `Place ${wahl.name} into a free Support Zone.`,
        cancellable: true,
      });
      if (!pick) return false;
      zone = zonen.find(z => z.owner === (pick.owner ?? pi) && z.heroIdx === pick.heroIdx && z.slotIdx === pick.slotIdx) || zonen[0];
    }

    // Schritt 3: Inszenierung — Aeternas eigene Zone und die Zielzone.
    engine._broadcastEvent('play_zone_animation', {
      type: ANIM, owner: ctx.cardHeroOwner ?? pi, heroIdx: ctx.cardHeroIdx, zoneSlot: ctx.card.zoneSlot,
    });
    engine._broadcastEvent('play_zone_animation', {
      type: ANIM, owner: zone.owner ?? pi, heroIdx: zone.heroIdx, zoneSlot: zone.slotIdx,
    });
    await engine._delay(800);

    // Schritt 4: Platzieren über die EINE Stelle (Sperren, Lethe, Flug, Signal `_summonedFromDiscard`; „place" = Beschwörung für andere Effekte).
    // Der Index kann sich während der Prompts verschoben haben: nach Namen suchen (die Engine nimmt dann die erste Kopie).
    const pile = gs.players[wahl.pileOwner]?.discardPile || [];
    const idxJetzt = pile.indexOf(wahl.name);
    if (idxJetzt < 0) { engine.sync(); return true; }   // Race: Karte ist weg — die Animation lief, die Aktivierung zählt
    const res = await engine.summonFromDiscard(pi, wahl.pileOwner, idxJetzt, zone.heroIdx, zone.slotIdx, {
      mode: 'place', source: CARD_NAME,
      heldSeite: zone.owner ?? pi,   // Kontrolle statt Seite (Styx 28.9.)
      placeOpts: { countAsSummon: true, animationType: 'summon', fireHooks: true },
    });
    if (!res?.inst) { engine.sync(); return true; }   // gesperrt/gescheitert: Karte bleibt in der Ablage, die Aktivierung zählt

    engine.log('embodiment_of_aeterna', {
      player: ps.username, placed: wahl.name, from: wahl.pileOwner === pi ? 'own discard' : 'opponent discard', heroIdx: zone.heroIdx, zoneSlot: zone.slotIdx,
    });
    engine.sync();

    // Schritt 5: „That Creature may immediately use its once per turn effect."
    const inst = res.inst;
    // Kostet der Effekt eine Action („You may spend an Action to …": The Spawn Mother, Plant Golem), muss eine Zusatz-Action sie bezahlen — wie bei Singing.
    const kostet = engine.kreaturKostetAktion(inst, loadCardEffect(inst.name));
    const geber = kostet && !engine.areActionsBlocked(pi) ? engine.findAdditionalActionForCategory(pi, 'ability_activation', inst.heroIdx, engine.physicalSide(inst)) : null;
    if ((!kostet || geber) && engine.kreaturEffektFremdEinsetzbar(inst)) {
      const ja = await ctx.promptConfirmEffect({
        title: CARD_NAME,
        message: `${inst.name} may immediately use its once per turn effect. Use it now?`,
        showCard: inst.name,
      });
      const bezahlt = ja && kostet ? engine.consumeAdditionalAction(pi, geber) : null;
      if (ja && (!kostet || bezahlt)) {
        const lief = await engine.reactivateCreatureEffect(inst, pi, { stempeln: true });
        if (bezahlt && lief === false) engine.restoreAdditionalAction(bezahlt);
        else if (bezahlt) await engine.meldeEffektAktion({ actionType: 'creature_effect', playerIdx: pi, heroIdx: -1, cardName: inst.name, zusatz: true });
      }
    }
    engine.sync();
    return true;
  },
};
