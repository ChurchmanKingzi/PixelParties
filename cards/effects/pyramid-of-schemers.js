// ═══════════════════════════════════════════
//  CARD EFFECT: "Pyramid of Schemers"
//  Spell (Summoning Magic Lv1, Area)
//
//  „Pay any amount of Gold when you play this card. Both players may once per
//   turn choose a Creature from their discard pile and summon it with one of
//   their Heroes as an additional Action. Your opponent may at any time during
//   their turn pay the same amount of Gold you spent to send this card to the
//   discard pile."
//
//  ── AUFBAU ────────────────────────────────────────────────────────
//   1. PREIS — `payActivationCost` (VOR dem Reaktionsfenster, bei Negation nicht
//      erstattet: „when you play this card"); bringt ein Effekt sie ins Spiel, fragt `onPlay`. Der Spieler waehlt per Regler 0…Gold;
//      der Betrag steht danach auf der Area (`counters._pyramidPaid`) und als
//      Abzeichen `🪙N` am Area-Feld (`areaBadge`) — der Gegner sieht, was „Pay Up" kostet.
//   2. SUMMON — `areaEffect`/`onAreaEffect`: „both players may once per turn". Die Engine
//      stempelt hier NICHTS (`areaEffectOwnHopt`): das Einmal-pro-Zug gilt nur fuer den
//      Summon (`pyramid-of-schemers:<Instanz>:<Spieler>`, je Pyramid einmal), „Pay Up" bleibt davon unberuehrt.
//      Wie bei Necromancy zaehlen Level, Schule und Bedingungen der Kreatur
//      (`heroMeetsLevelReq` mit `pileSide: 'discard'`, `canSummon`, Beschwoerungssperren,
//      Heldenvoraussetzung) — aber OHNE die Negation. Beschworen wird ueber die EINE
//      Ablage-Stelle (`summonFromDiscard`, mode 'summon'): Summoning Sickness, Auftritts-
//      Hooks und Kosten der Kreatur laufen wie bei jeder Beschwoerung, und der Held
//      meldet eine Zusatzaktion (`meldeBeschwoerungAlsAktion`).
//   3. PAY UP — der GEGNER des Besitzers darf jederzeit in SEINEM Zug (Phasen 1–5,
//      `areaEffectPhases`) den Preis zahlen und die Area in die Ablage schicken.
//
//  ── KLICK AUF DIE AREA ────────────────────────────────────────────
//   • Besitzer: immer nur Summon, keine Auswahl.
//   • Gegner: Auswahl mit den JE GERADE GUELTIGEN Optionen — „Summon" nur, wenn sein Summon
//     in dieser Runde noch frei ist und eine taugliche Kreatur samt Held/Zone existiert;
//     „Pay Up" nur, wenn er den Preis zahlen kann (und nicht goldgesperrt ist). Auch bei
//     nur einer Option wird gefragt (abbrechbar), damit ein Fehlklick kein Gold kostet.
//
//  ── ENTSCHEIDUNGEN, die der Text offenlaesst ──────────────────────
//   · „Any amount" schliesst 0 ein (dann kostet Pay Up nichts).
//   · Summon nur in den Main Phases (wie jede Area-Aktivierung); Pay Up in allen Phasen
//     des eigenen Zuges, sofern keine Frage offen ist.
//   · Pay Up ist die eigene Regel der Karte, kein gegnerischer Zugriff: das Schutztor der
//     Areas (Guardian of Teocuilatl) greift dort nicht (`skipProtection`).
//   · „Opponent" = jeder andere Spieler als der Besitzer der Area.
// ═══════════════════════════════════════════

const CARD_NAME = 'Pyramid of Schemers';
const PAID = '_pyramidPaid';
const { eligibleSummonZones } = require('./_summon-eligibility');
const { ablageAusgangGesperrt } = require('./_pfad-shared');

const SUMMON_PHASES = [2, 4];            // Main Phase 1/2 — wie jede Area-Aktivierung
const PAY_UP_PHASES = [1, 2, 3, 4, 5];   // „at any time during their turn"

// ── Zustand ────────────────────────────────────────────────────────
// Einmal pro Zug JE PYRAMID (Instanz) und Spieler: liegen zwei Pyramids (je eine pro Seite), darf jeder Spieler mit beiden je einmal beschwoeren.
function summonKey(pi, inst) { return `pyramid-of-schemers:${inst?.id ?? 'x'}:${pi}`; }
function summonSchonGenutzt(engine, pi, inst) { return engine.gs.hoptUsed?.[summonKey(pi, inst)] === engine.gs.turn; }
function gezahlt(inst) { return Math.max(0, Math.floor(Number(inst?.counters?.[PAID]) || 0)); }

// ── Summon: Kandidaten ─────────────────────────────────────────────

/**
 * Zonen, in die `pi` die Kreatur `name` aus seiner Ablage beschwoeren darf — je Zone ein Eintrag
 * (`eligibleSummonZones`: lebender, handlungsfaehiger Held unter Kontrolle von `pi`, Level/Schule,
 * Aktionssperren, Heldenvoraussetzung, freie bzw. Alice-geteilte Zone), zusaetzlich mit dem
 * Ablage-Level (Lethe-Stempel) und OHNE Swap-Bypass geprueft — wie Necromancy.
 */
function zonenFuer(engine, pi, name) {
  const cd = engine._getCardDB()[name];
  if (!cd) return [];
  return eligibleSummonZones(engine, pi, name, { nachKontrolle: true, quelle: 'discard' }).filter(z => {
    const feld = z.owner ?? pi;
    return engine.heroMeetsLevelReq(feld, z.heroIdx, cd, { pileSide: 'discard', noPlacementBypass: true, levelSourcePi: pi })
      && engine.isCreatureSummonable(name, feld, z.heroIdx, { beschwoerer: pi });
  });
}

/** Alle Kreaturen der Ablage von `pi`, die beschworen werden koennen (mind. eine Zone). */
function kandidaten(engine, pi) {
  const ps = engine.gs.players[pi];
  if (!ps || ps.summonLocked || require('./_pfad-shared').ablageAusgangGesperrt(engine, pi)) return [];   // The Eye of Ren, Stäbe, Knight of Kings [B]: nichts verlässt die Ablage
  const cardDB = engine._getCardDB();
  const gesehen = new Set();
  const out = [];
  for (const name of (ps.discardPile || [])) {
    if (gesehen.has(name)) continue;
    gesehen.add(name);
    if (!engine.darfAusAblageAufsFeld(name)) continue;          // Ifrit, Gigantisaur …
    const cd = cardDB[name];
    if (!cd || cd.cardType !== 'Creature') continue;            // streng wie Necromancy: keine Artifact Creatures
    if (engine.getSummonBlockedFor(pi, name)) continue;         // Beschwoerungssperren (Shadowy Slime, Greatmaw Remora …)
    if (zonenFuer(engine, pi, name).length === 0) continue;
    out.push({ name, source: 'discard' });
  }
  return out;
}

function summonMoeglich(engine, pi, inst) {
  if (!SUMMON_PHASES.includes(engine.gs.currentPhase)) return false;
  if (summonSchonGenutzt(engine, pi, inst)) return false;
  if (engine.areActionsBlocked(pi) || engine.zusatzaktionGesperrt(pi)) return false;   // „as an additional Action"
  if (ablageAusgangGesperrt(engine, pi)) return false;   // „from their discard pile" (Staff of the Teleporter, The Eye of Ren, Knight of Kings [B])
  return kandidaten(engine, pi).length > 0;
}

// ── Pay Up ─────────────────────────────────────────────────────────

function payUpMoeglich(engine, activator, inst) {
  if (!inst || activator === inst.owner) return false;           // nur der Gegner des Besitzers
  if (!PAY_UP_PHASES.includes(engine.gs.currentPhase)) return false;
  const betrag = gezahlt(inst);
  const ps = engine.gs.players[activator];
  if (!ps) return false;
  return engine.canAffordGold(activator, betrag);   // samt Kredit (Kent) und Goldsperre
}

async function payUp(engine, activator, inst) {
  const betrag = gezahlt(inst);
  if (!payUpMoeglich(engine, activator, inst)) return false;
  if (betrag > 0) {
    const ok = await engine.actionSpendGold(activator, betrag);
    if (!ok) return false;
  }
  engine.log('pyramid_pay_up', { player: engine.gs.players[activator]?.username, gold: betrag });
  await engine.removeArea(inst, CARD_NAME, { skipProtection: true, sourceOwner: activator });
  engine.sync();
  return true;
}

// ── Summon ausfuehren ──────────────────────────────────────────────

async function summonAusfuehren(engine, activator, promptCtx, inst) {
  const gs = engine.gs;
  const ps = gs.players[activator];
  const liste = kandidaten(engine, activator);
  if (liste.length === 0) return false;

  const gewaehlt = await promptCtx.promptCardGallery(liste, {
    title: CARD_NAME,
    description: 'Choose a Creature from your discard pile to summon with one of your Heroes as an additional Action.',
    cancellable: true,
  });
  if (!gewaehlt?.cardName) return false;   // abgebrochen — Summon bleibt frei
  const name = gewaehlt.cardName;
  if (!liste.some(k => k.name === name)) return false;

  // Zone (= Held + Platz) — nach der Wahl neu bestimmen, das Brett kann sich bewegt haben.
  const zonen = zonenFuer(engine, activator, name);
  if (zonen.length === 0) return false;
  let ziel = zonen[0];
  if (zonen.length > 1) {
    const wahl = await promptCtx.promptZonePick(zonen, {
      title: CARD_NAME,
      description: `Choose which Hero summons ${name}, and where.`,
      cancellable: true,
    });
    if (!wahl) return false;
    ziel = zonen.find(z => z.heroIdx === wahl.heroIdx && z.slotIdx === (wahl.slotIdx ?? wahl.zoneSlot)
        && (z.owner ?? activator) === (wahl.owner ?? activator))
      || zonen.find(z => z.heroIdx === wahl.heroIdx && z.slotIdx === (wahl.slotIdx ?? wahl.zoneSlot));
    if (!ziel) return false;
  }
  const seite = ziel.owner ?? activator;   // Kontrolle statt Seite (Styx 28.9.)

  // Einmal pro Zug und Spieler — erst HIER stempeln (abbrechbare Fragen liegen davor);
  // scheitert die Beschwoerung (Kostenwahl der Kreatur abgebrochen), wird freigegeben.
  if (!gs.hoptUsed) gs.hoptUsed = {};
  gs.hoptUsed[summonKey(activator, inst)] = gs.turn;

  const res = await engine.mitAktionspreis(seite, ziel.heroIdx, () => engine.summonFromDiscard(activator, activator, name, ziel.heroIdx, ziel.slotIdx, {
    source: CARD_NAME,
    hookExtras: { _isNormalSummon: false, _alsZusatzaktion: true },
    ...(seite !== activator ? { heldSeite: seite } : {}),
  }));
  if (!res?.inst) {
    if (await engine.meldeNegierteBeschwoerung(activator, ziel.heroIdx, name, seite)) return true;   // negiert: benutzt
    delete gs.hoptUsed[summonKey(activator, inst)];
    return false;
  }
  // „as an additional Action" — als ausgefuehrte Aktion des Helden melden.
  await engine.meldeBeschwoerungAlsAktion(activator, ziel.heroIdx, name, res.inst, seite);
  engine.log('pyramid_summon', { player: ps.username, creature: name, heroIdx: ziel.heroIdx, slot: ziel.slotIdx });
  engine.sync();
  return true;
}

// ── Kartenmodul ────────────────────────────────────────────────────

module.exports = {
  // 'hand' fuer das Selbst-Platzieren, 'area' damit die Aktivierung liegt.
  activeIn: ['hand', 'area'],
  areaEffect: true,
  areaEffectOwnHopt: true,                 // Engine stempelt nichts: Summon einmal je Zug, Pay Up jederzeit
  areaEffectPhases: PAY_UP_PHASES,         // Pay Up in allen Phasen des eigenen Zuges (Summon prueft die Main Phases selbst)

  /** Abzeichen am Area-Feld: der gezahlte Preis (fuer beide Seiten sichtbar). */
  areaBadge(engine, inst) {
    return `🪙${gezahlt(inst)}`;
  },

  /**
   * Preis VOR dem Reaktionsfenster (nicht erstattet, wenn die Karte negiert wird).
   * Die Optionsliste ist der Lernkanal der CPU (FORM 3 „ordinal", wie Festive Werz):
   * aufsteigend, jede Zeile beginnt mit der Zahl — „Pay 0 Gold" ausdruecklich mit Ziffer.
   */
  async payActivationCost(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;
    const ps = engine.gs.players[pi];
    const budget = engine.goldBudget(pi);   // samt Kredit (Kent) und Goldsperre
    const gold = Number.isFinite(budget) ? budget : Math.max(0, ps?.gold || 0);
    let betrag = 0;
    if (gold > 0) {
      const optionen = [];
      for (let n = 0; n <= gold; n++) {
        optionen.push({ id: String(n), label: `Pay ${n} Gold` });
      }
      const wahl = await engine.promptGeneric(pi, {
        type: 'optionPicker',
        renderAs: 'slider',
        sliderMin: 0,
        sliderMax: gold,
        sliderStep: 1,
        sliderDefault: 0,
        sliderUnit: ' Gold',
        title: CARD_NAME,
        showCard: CARD_NAME,
        description: 'How much Gold do you pay? Your opponent can pay the same amount at any time during their turn to send this Area to the discard pile.',
        confirmLabel: '🪙 Pay!',
        options: optionen,
        cancellable: true,
      });
      if (!wahl || wahl.cancelled || wahl.optionId == null) return false;   // Abbruch: Karte bleibt auf der Hand
      betrag = Math.floor(Number(wahl.optionId));
      if (!Number.isInteger(betrag) || betrag < 0 || betrag > gold) return false;
      if (betrag > 0) {
        const ok = await engine.actionSpendGold(pi, betrag);
        if (!ok) return false;
      }
    }
    if (ctx.card) {
      if (!ctx.card.counters) ctx.card.counters = {};
      ctx.card.counters[PAID] = betrag;
      ctx.card._pyramidKostenBezahlt = true;
    }
  },

  hooks: {
    onPlay: async (ctx) => {
      // Selbst-Platzierung — nur fuer DIESE Instanz, die gerade aus der Hand gespielt wird.
      if (ctx.cardZone !== 'hand') return;
      if (ctx.playedCard?.id !== ctx.card.id) return;
      // „bring into play" (Planet in a Bottle, Aquanian Orkallion, Dante, Reality Crack, Spirit of the Barbarian Sword …) zahlt nichts vorab: gefragt wird trotzdem IMMER
      // (Spielgestalter 24.12.2026) — jetzt, von dem, der sie ins Spiel bringt; die Area kommt auf jeden Fall, also ohne Abbruch (0 Gold ist erlaubt).
      if (!ctx.card._pyramidKostenBezahlt) await ctx._engine.zahleAktivierungskosten(ctx.card, { pflicht: true });
      delete ctx.card._pyramidKostenBezahlt;
      await ctx._engine.placeArea(ctx.cardOwner, ctx.card);
    },
  },

  canActivateAreaEffect(ctx) {
    const engine = ctx._engine;
    const activator = ctx._activator ?? engine.gs.activePlayer;
    if (activator == null || activator < 0) return false;
    const inst = ctx.card;
    if (activator === inst?.owner) return summonMoeglich(engine, activator, inst);
    return summonMoeglich(engine, activator, inst) || payUpMoeglich(engine, activator, inst);
  },

  async onAreaEffect(ctx) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const activator = ctx._activator ?? gs.activePlayer;
    if (activator == null || activator < 0) return false;
    const inst = ctx.card;
    if (!inst || inst.zone !== 'area') return false;

    // Eigener Kontext: Fragen gehen an den AKTIVIERENDEN (der Gegner darf die Area des anderen nutzen).
    const pseudoInst = {
      id: 'pyramid-of-schemers-pseudo', name: CARD_NAME, owner: activator, controller: activator,
      zone: 'area', heroIdx: -1, zoneSlot: -1, counters: {}, faceDown: false,
    };
    const promptCtx = engine._createContext(pseudoInst, {});

    const summonOk = summonMoeglich(engine, activator, inst);
    // Der Besitzer bekommt NUR den Summon — keine Auswahl.
    if (activator === inst.owner) {
      if (!summonOk) return false;
      return summonAusfuehren(engine, activator, promptCtx, inst);
    }

    const payOk = payUpMoeglich(engine, activator, inst);
    const optionen = [];
    if (summonOk) {
      optionen.push({ id: 'summon', label: '✨ Summon', description: 'Choose a Creature from your discard pile and summon it with one of your Heroes as an additional Action (once per turn).' });
    }
    if (payOk) {
      const b = gezahlt(inst);
      optionen.push({ id: 'pay', label: `🪙 Pay Up — ${b} Gold`, description: `Pay ${b} Gold to send ${CARD_NAME} to the discard pile.` });
    }
    if (optionen.length === 0) return false;

    const wahl = await engine.promptGeneric(activator, {
      type: 'optionPicker',
      title: CARD_NAME,
      showCard: CARD_NAME,
      message: `${CARD_NAME} — what do you want to do?`,
      options: optionen,
      cancellable: true,
    });
    if (!wahl || wahl.cancelled || !wahl.optionId) return false;
    if (wahl.optionId === 'summon' && summonOk) return summonAusfuehren(engine, activator, promptCtx, inst);
    if (wahl.optionId === 'pay' && payOk) return payUp(engine, activator, inst);
    return false;
  },

  /**
   * CPU: als Gegner Summon bevorzugen (gratis Wert); „Pay Up" nur, wenn es wenig kostet und
   * der Besitzer ohnehin Kreaturen in der Ablage hat — sonst nichts. Der Betrag beim Ausspielen
   * laeuft ueber den ordinalen Lernkanal (kein cpuResponse, siehe Festive Werz).
   */
  cpuResponse(engine, kind, payload) {
    if (kind !== 'generic' || payload?.type !== 'optionPicker' || payload?.title !== CARD_NAME) return undefined;
    if (payload.renderAs === 'slider') return undefined;   // Preis: Lernkanal
    const ids = (payload.options || []).map(o => o.id);
    if (ids.includes('summon')) return { optionId: 'summon' };
    if (ids.includes('pay')) {
      const cpu = engine._cpuPlayerIdx;
      const gold = engine.gs.players[cpu]?.gold || 0;
      const inst = engine.cardInstances.find(c => c.name === CARD_NAME && c.zone === 'area' && c.owner !== cpu);
      const b = gezahlt(inst);
      const besitzerHatFutter = inst && (engine.gs.players[inst.owner]?.discardPile || []).some(n => engine._getCardDB()[n]?.cardType === 'Creature');
      if (besitzerHatFutter && b <= 10 && gold - b >= 10) return { optionId: 'pay' };
    }
    return undefined;
  },

  cpuMeta: {
    // Der Wert liegt in kuenftigen Aktivierungen, nicht im Moment des Ausspielens (wie Cottage, Elixir of Immortality).
    alwaysCommit: true,
  },
};
