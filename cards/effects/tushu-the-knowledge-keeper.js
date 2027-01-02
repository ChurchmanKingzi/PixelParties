// ═══════════════════════════════════════════
//  CARD EFFECT: "Tushu, the Knowledge Keeper"
//  Hero — 400 HP, 40 ATK (Creativity + Wisdom), PP MSCH
//
//  „You may once per turn activate 1 of the following effects:
//   • The next time you play a Normal Spell this turn, you may place it into this Hero's free
//     Support Zone as a Scroll Token after it resolves. Scroll Tokens do not count as Creatures.
//   • You may delete a Scroll Token, and if you do, this Hero immediately uses that deleted Spell as if you
//     had played it from your hand as an additional Action, if possible."
//
//  ── AUSLEGUNG (Spielgestalter 7.12.2026) ─────────────────────────
//  • Einmal pro Zug und Spieler (harte HOPT der Engine, `heroHoptKey`): beide Punkte teilen EINEN Einsatz. Jeder Abbruchweg liefert `false` (kein Stempel).
//  • Punkt 1 („Vormerken"): stempelt `ps._tushuScroll = { turn }`. Das NÄCHSTE Mal, dass dieser Spieler in diesem Zug einen Normalen Spell spielt
//    (cardType Spell + subtype Normal, egal welcher Held ihn wirkt, auch Zusatzaktionen), verbraucht die Vormerkung sich — unabhängig davon, ob am Ende
//    platziert wird, auch wenn er negiert wird (Spielgestalter 23.12.2026: negiert zählt als gespielt). Nach der Auflösung (`afterSpellResolved`, Ticket wie Inyas Fantasy Buddy) darf der Spieler den Spell, der sonst in die Ablage ginge,
//    als „<Spell> Scroll Token" in eine freie Support Zone DIESES Helden legen. Verhandelt ein anderer Weg (Inya …) das Ticket schon, kommt nichts dazu.
//  • Scroll Token = Instanz mit dem Namen des Spells (Kartenbild!) und `counters._scrollToken`; wirksame Kartendaten: cardType Token, KEINE HP, keine Creature
//    (zählt nicht als Kreatur, ist aber ein Token). Skript/Hooks des Spells laufen nicht auf der Brettinstanz (`loadScript` → null). Verlässt der Token das Brett
//    anders als durch Tushus Löschen, geht die Spell-Karte darunter in die ABLAGE ihres Besitzers (Fantasy-Buddy-Vorbild, `tokenStapelZiel`); „delete" löscht sie.
//  • Punkt 2 („Zünden"): nur wählbar, wenn mindestens ein Scroll Token liegt (eigener oder gegnerischer), dessen Spell dieser Held JETZT wirken kann (`kannSofortWirken`, Zusatzaktion:
//    Level, Schule, Sperren, Spielbedingungen …; die Wisdom-Kosten fallen an wie beim Wirken aus der Hand). Der Token wird gelöscht (der Spell liegt kurz im
//    Gelöscht-Stapel) und DIREKT von dort gewirkt (`_castSpellImmediately`, Wegwerf-Pool, Zusatzaktion). Nach dem Wirken geht die Karte in die Ablage.
//    Bricht der Spieler in der Zielwahl ab, ist nichts passiert: der Token liegt wieder auf seinem Platz und der Einsatz ist nicht verbraucht.
// ═══════════════════════════════════════════

const { ZONES } = require('./_hooks');

const CARD_NAME = 'Tushu, the Knowledge Keeper';
const TEIL_NAME = 'Scroll Token';   // eigener Teilname: kein Alice-Teilen mit Fantasy Buddys/Kreaturen
const OPT_PLACE = 'scroll_place';
const OPT_CAST = 'scroll_cast';

function tokenName(spellName) { return `${spellName} Scroll Token`; }

/** Echt freie Basis-Zonen (Alice-Teilen gilt für Scrolls nie). */
function freiePlaetze(engine, feld, heroIdx) {
  const out = [];
  for (let z = 0; z < require('./_hooks').grundZonen(engine.gs.players[feld], heroIdx); z++) if (!engine.supportSlotBelegt(feld, heroIdx, z)) out.push(z);
  return out;
}
function freierPlatz(engine, feld, heroIdx) { return freiePlaetze(engine, feld, heroIdx)[0] ?? -1; }

/** Alle Scroll Tokens auf dem Brett, auch die des Gegners („a Scroll Token", Spielgestalter 23.12.2026) — eigene zuerst. */
function scrollTokens(engine, pi) {
  const eigen = (c) => (c.controller ?? c.owner) === pi;
  return engine.cardInstances.filter(c => c.zone === ZONES.SUPPORT && c.counters?._scrollToken && (eigen(c) || !engine.isOmniImmune?.(c, { name: CARD_NAME, owner: pi })))
    .sort((a, b) => Number(eigen(b)) - Number(eigen(a)));
}

/** Legt einen Scroll Token an (Platz `slot`, -1 = erster freier). Liefert { inst, actualSlot } oder null. */
function legeScrollToken(engine, pi, feld, heroIdx, slot, spellName, besitzer) {
  const placed = engine.safePlaceInSupport(spellName, feld, heroIdx, slot,
    { teilName: TEIL_NAME, ...(feld !== pi ? { controller: pi } : {}) });
  if (!placed) return null;
  const { inst } = placed;
  if (Number.isInteger(besitzer) && besitzer !== inst.originalOwner) inst.originalOwner = besitzer;   // Karten gehören IMMER ihrem permanenten Besitzer
  machScrollToken(engine, inst, spellName);
  return placed;
}

/** Stempelt eine Brettinstanz (Name = Spell) zum Scroll Token — auch für den Puzzle-Editor (`createPuzzleGame`, server.js). */
function machScrollToken(engine, inst, spellName) {
  const basis = engine._getCardDB()[spellName] || {};
  inst.counters._scrollToken = true;
  inst.counters._cardDataOverride = {
    ...basis,
    name: tokenName(spellName),
    cardType: 'Token',
    subtype: 'Normal',
    hp: null, atk: null, level: null, cost: null,
    spellSchool1: '', spellSchool2: '',
    scrollSpell: spellName,   // Client: Kartenbild des Spells auf grauem Token-Rahmen
    effect: `Scroll Token. ${CARD_NAME} can delete it to use "${spellName}" as an additional Action. Does not count as a Creature.`,
  };
}

/**
 * Kann dieser Held den Spell jetzt als Zusatzaktion wirken — „as if you had played it from your hand, if possible"? Der Sofort-Guss (`kannSofortWirken`) prüft Sperren und
 * Spielbedingungen, aber KEINE Stufe; die Stufen-, Schul- und Wisdom-Prüfung des normalen Ausspielens liefert `getHeroEligibleActionCards` (Probe: der Spell liegt kurz in der
 * Hand, wie bei den Circles of Hell, `_hell-circles-shared.moeglicheWirker`).
 */
function wirkbar(engine, pi, feld, heroIdx, spellName) {
  if (!engine.kannSofortWirken(pi, heroIdx, spellName, feld, { alsZusatzaktion: true })) return false;
  const ps = engine.gs.players[pi];
  const alteLaenge = ps.hand.length;
  ps.hand[alteLaenge] = spellName;   // engine-direkt-ok: reine Probe, im finally sofort zurückgesetzt, kein Versand
  try {
    return engine.getHeroEligibleActionCards(pi, heroIdx, feld !== pi ? feld : null, {}).includes(spellName);
  } finally {
    ps.hand.length = alteLaenge;   // engine-direkt-ok: Rücksetzen der Probe
  }
}

/** Wie `wirkbar`, aber auf dem Brett NACH dem Löschen dieses Tokens: sein Platz ist dann frei (Betrayal, Create Illusion … brauchen eine freie Zone). Synchrone Probe, stellt alles wieder her. */
function wirkbarOhneToken(engine, pi, feld, heroIdx, token) {
  const zonen = engine.gs.players[engine.physicalSide(token)]?.supportZones?.[token.heroIdx];
  const platz = zonen?.[token.zoneSlot], i = Array.isArray(platz) ? platz.lastIndexOf(token.name) : -1;
  if (i < 0) return wirkbar(engine, pi, feld, heroIdx, token.name);
  const altInst = engine.cardInstances;
  const probe = () => wirkbar(engine, pi, feld, heroIdx, token.name);
  try {
    zonen[token.zoneSlot] = platz.filter((_, k) => k !== i);   // engine-direkt-ok: reine Probe, im finally sofort zurückgesetzt
    engine.cardInstances = altInst.filter(c => c !== token);
    return engine._withFreshEvalScope ? engine._withFreshEvalScope(probe) : probe();
  } finally {
    zonen[token.zoneSlot] = platz;   // engine-direkt-ok: Rücksetzen der Probe
    engine.cardInstances = altInst;
  }
}

/** Scroll Tokens, deren Spell dieser Held jetzt wirken kann (unterschiedliche Spells einmal, erster Token). */
function wirkbareTokens(engine, pi, feld, heroIdx) {
  const gesehen = new Set();
  const out = [];
  for (const t of scrollTokens(engine, pi)) {
    if (gesehen.has(t.name)) continue;
    if (!wirkbarOhneToken(engine, pi, feld, heroIdx, t)) continue;
    gesehen.add(t.name);
    out.push(t);
  }
  return out;
}

function heldLebt(engine, feld, heroIdx) {
  const hero = engine.gs.players[feld]?.heroes?.[heroIdx];
  return !!(hero?.name && hero.hp > 0);
}

module.exports = {
  /**
   * Puzzle-Editor (Spielgestalter 14.12.2026): ein Normal Spell, der im Editor in eine Support Zone DIESES Helden gezogen wird, ist ein Scroll Token.
   * Aufruf aus `createPuzzleGame` (server.js) für jede Support-Instanz unter Tushu.
   */
  puzzleSupportKarte(engine, inst) {
    const cd = engine._getCardDB()[inst?.name];
    if (!cd || cd.cardType !== 'Spell' || cd.subtype !== 'Normal') return false;
    machScrollToken(engine, inst, inst.name);
    return true;
  },

  activeIn: ['hero'],
  heroEffect: true,

  // CPU: lieber zünden (sofort Wert), sonst vormerken; „Platzieren?"-Fragen bejahen; bei mehreren Schriftrollen die erste (Standard der Galerie).
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'generic') return undefined;
    if (promptData?.type === 'optionPicker') {
      const ids = (promptData.options || []).map(o => o?.id);
      if (ids.includes(OPT_CAST)) return { optionId: OPT_CAST };
      if (ids.includes(OPT_PLACE)) return { optionId: OPT_PLACE };
      return undefined;
    }
    if (promptData?.type === 'confirm') return { confirmed: true };
    return undefined;
  },

  canActivateHeroEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const feld = ctx.cardHeroOwner ?? pi;
    const heroIdx = ctx.cardHeroIdx;
    if (!heldLebt(engine, feld, heroIdx)) return false;
    if (freierPlatz(engine, feld, heroIdx) >= 0) return true;               // Punkt 1 (Vormerken) — nur sinnvoll mit freier Zone
    return wirkbareTokens(engine, pi, feld, heroIdx).length > 0;            // Punkt 2
  },

  async onHeroEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const ps = gs.players[pi];
    const feld = ctx.cardHeroOwner ?? pi;
    const heroIdx = ctx.cardHeroIdx;
    if (!ps || !heldLebt(engine, feld, heroIdx)) return false;

    const options = [];
    if (freierPlatz(engine, feld, heroIdx) >= 0) {
      options.push({ id: OPT_PLACE, label: 'Next Normal Spell becomes a Scroll Token' });
    }
    const wirkbare = wirkbareTokens(engine, pi, feld, heroIdx);
    if (wirkbare.length > 0) {
      options.push({ id: OPT_CAST, label: 'Delete a Scroll Token and use its Spell' });
    }
    if (options.length === 0) return false;

    // Spielgestalter 14.12.2026: gibt es noch keinen Scroll Token, ist nur Punkt 1 möglich — der Klick auf Tushu löst ihn direkt aus, ohne Auswahlfenster.
    const nurVormerken = options.length === 1 && options[0].id === OPT_PLACE && scrollTokens(engine, pi).length === 0;
    const wahl = nurVormerken ? { optionId: OPT_PLACE } : await engine.promptGeneric(pi, {
      type: 'optionPicker',
      title: CARD_NAME,
      description: 'Choose 1 effect to activate (once per turn):',
      gerrymanderEligible: true,
      options,
      cancellable: true,
    });
    if (!wahl || wahl.cancelled || !wahl.optionId) return false;

    // ── Punkt 1: Vormerken ────────────────────────────────────────
    if (wahl.optionId === OPT_PLACE) {
      if (freierPlatz(engine, feld, heroIdx) < 0) return false;
      ps._tushuScroll = { turn: gs.turn, heroIdx, feld };
      engine.log('tushu_scroll_armed', { player: ps.username });
      engine.sync();
      return true;
    }

    // ── Punkt 2: Token löschen, Spell wirken ──────────────────────
    if (wahl.optionId !== OPT_CAST) return false;
    let token = wirkbare[0];
    if (wirkbare.length > 1) {
      const pick = await engine.promptGeneric(pi, {
        type: 'cardGallery',
        cards: wirkbare.map(t => ({ name: t.name })),
        title: CARD_NAME,
        description: 'Delete which Scroll Token and use its Spell as an additional Action?',
        cancellable: true,
      });
      if (!pick?.cardName) return false;
      token = wirkbare.find(t => t.name === pick.cardName);
      if (!token) return false;
    }
    // Zustand zwischen Abfrage und Löschen unverändert?
    if (!token || token.zone !== ZONES.SUPPORT || !token.counters?._scrollToken) return false;
    const spellName = token.name;
    if (!wirkbarOhneToken(engine, pi, feld, heroIdx, token)) return false;

    const tokFeld = engine.physicalSide ? engine.physicalSide(token) : (token.owner);
    const tokHero = token.heroIdx;
    const tokSlot = token.zoneSlot;
    const besitzer = engine.kartenBesitzerVon ? engine.kartenBesitzerVon(token) : (token.originalOwner ?? token.owner);

    await engine.showTriggeredEffect?.(CARD_NAME, { playerIdx: pi });
    // Löschen: der Spell liegt danach im Gelöscht-Stapel seines Besitzers (tokenAbgang mit `geloescht`) …
    await engine.actionMoveCard(token, ZONES.DELETED, -1, -1, { source: CARD_NAME, sourceOwner: pi });
    // … und wird von dort direkt gewirkt (nie über die Hand).
    const { ausGeloeschtEntnehmen } = require('./_hell-circles-shared');
    const entnommen = await ausGeloeschtEntnehmen(engine, besitzer, spellName, CARD_NAME);
    if (!entnommen) { engine.log('tushu_scroll_missing', { player: ps.username, spell: spellName }); return true; }   // der Spell war schon weg (Löschfolge hat ihn bewegt): gelöscht ist gelöscht

    const res = await engine._castSpellImmediately(pi, heroIdx, spellName, {
      fromZone: 'hand', pool: [spellName], poolIndex: 0, by: CARD_NAME, alsZusatzaktion: true, wieAusHand: true, heroOwner: feld, kartenBesitzer: besitzer,   // Ablage des permanenten Besitzers (Token des Gegners über einen geliehenen Tushu); „as if you had played it from your hand": The Master's Plan & Co. dürfen antworten
    });
    if (res?.cancelled) {
      // Abbruch heißt: nichts ist passiert — der Token liegt wieder auf seinem Platz, der Einsatz bleibt frei.
      const platz = engine.supportSlotBelegt(tokFeld, tokHero, tokSlot) ? -1 : tokSlot;
      const zurueck = legeScrollToken(engine, pi, tokFeld, tokHero, platz, spellName, besitzer);
      if (!zurueck) {   // kein Platz mehr (fremder Effekt hat ihn belegt): der Spell bleibt gelöscht
        engine.legeInStapel?.(besitzer, 'deleted', spellName, { still: true });
      }
      engine.sync();
      return false;
    }
    engine.log('tushu_scroll_cast', { player: ps.username, spell: spellName });
    return true;
  },

  hooks: {
    /** Ein negierter Normal Spell WAR „the next time you play" (Spielgestalter 23.12.2026): die Vormerkung ist verbraucht, ohne Token — er hat nicht aufgelöst. */
    afterSpellPrevented: (ctx) => {
      const ps = ctx._engine.gs.players[ctx.cardOwner];
      const cd = ctx.spellCardData;
      if (ps?._tushuScroll && ctx.casterIdx === ctx.cardOwner && cd?.cardType === 'Spell' && cd?.subtype === 'Normal') delete ps._tushuScroll;
    },

    /**
     * „The next time you play a Normal Spell this turn, you may place it … as a Scroll Token after it resolves."
     * Ticket (`_buddy`) wie bei Inyas Fantasy Buddy: der Auflösungsweg legt die Karte danach NICHT zusätzlich ab.
     */
    afterSpellResolved: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const ps = gs.players[pi];
      const arm = ps?._tushuScroll;
      if (!arm || arm.turn !== gs.turn) return;
      if (Number.isInteger(arm.heroIdx) && (arm.heroIdx !== ctx.cardHeroIdx || arm.feld !== (ctx.cardHeroOwner ?? pi))) return;   // ein zweiter Tushu: „THIS Hero's free Support Zone"
      if (ctx.casterIdx !== pi) return;                                   // „you play"
      const cd = ctx.spellCardData;
      if (cd?.cardType !== 'Spell' || cd?.subtype !== 'Normal') return;   // Normal Spell (Creatures sind keine Spells — Kartentext seit 14.12.2026 ohne das redundante „Non-Creature“)
      const ticket = ctx._buddy;
      if (!ticket) return;                                                // kein Spell-Kartenabschluss (Skript-Effekt ohne Karte)

      // „Das nächste Mal": ab jetzt verbraucht — egal, ob platziert wird.
      delete ps._tushuScroll;
      if (ticket.token) return;                                           // ein anderer Weg (Inya) hat die Karte schon genommen
      if (!ticket.ablageErwartet()) return;                               // Area, Attachment, Rückkehr auf die Hand, „Delete this card" …

      const feld = ctx.cardHeroOwner ?? pi;
      const heroIdx = ctx.cardHeroIdx;
      if (!heldLebt(engine, feld, heroIdx)) return;
      if (freierPlatz(engine, feld, heroIdx) < 0) return;

      const spellName = ctx.spellName;
      const ja = await engine.promptGeneric(pi, {
        type: 'confirm',
        title: CARD_NAME,
        message: `Place ${spellName} into ${gs.players[feld].heroes[heroIdx].name}'s free Support Zone as a Scroll Token instead of discarding it?`,
        showCard: spellName,
        confirmLabel: 'Make Scroll!',
        cancelLabel: 'Discard normally',
        cancellable: true,
      });
      if (!engine._confirmSaidYes(ja)) return;
      const slot = await engine.platzAmHeldWaehlen(pi, feld, heroIdx, freiePlaetze(engine, feld, heroIdx), spellName, CARD_NAME);
      if (!ticket.ablageErwartet() || !ticket.kannNehmen()) return;
      if (slot < 0) return;

      const _gespielt = engine.aufloesendeInstanz(pi, spellName) || engine.findCards({ owner: pi, zone: 'hand', name: spellName })[0];   // DIESE Kopie, nicht eine gleichnamige (gestohlene) daneben
      const besitzer = Number.isInteger(ticket.kartenBesitzer) ? ticket.kartenBesitzer : _gespielt?.originalOwner;
      const placed = legeScrollToken(engine, pi, feld, heroIdx, slot, spellName, besitzer);
      if (!placed) return;
      ticket.nimm();           // liegt die Karte schon in der Ablage (Hand-Reaktion), kommt sie dort heraus
      ticket.token = placed.inst;

      engine._broadcastEvent('play_zone_animation', { type: 'gold_sparkle', owner: feld, heroIdx, zoneSlot: placed.actualSlot });
      await engine.runHooks('onCardEnterZone', {
        enteringCard: placed.inst, toZone: 'support', toHeroIdx: heroIdx, _skipReactionCheck: true,
      });
      engine.log('tushu_scroll_placed', { player: ps.username, spell: spellName, slot: placed.actualSlot });
      engine.sync();
    },
  },
};
