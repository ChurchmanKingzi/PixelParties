// ═══════════════════════════════════════════
//  CARD EFFECT: „Future Tech Mecha Pilot Heinz"
//  Ascended Hero — 600 HP, 200 ATK, Future Tech, PP MBS1
//
//  AUFSTIEG: „You must play this Hero from your hand on top of a 'Visionary Genius Heinz' you control by deleting
//   three different Equipment Artifacts from its Support Zones."
//   Die Namensbindung („on top of a 'Visionary Genius Heinz'") steckt in der Formlinie (`getAscendedFormsFor`); hier steht der Preis:
//   • Bedingung (live, `ascensionConditionLive`): die Basis ist ein „Visionary Genius Heinz", und an ihm liegen mindestens 3 VERSCHIEDENE Ausrüstungen
//     (Namen) in den Support Zonen. Geprüft VOR dem Hand-Splice — ein abgelehnter Aufstieg frisst die Karte nicht.
//   • Preis, Teil 1 (`chooseAscensionCost`): alle 3 Ausrüstungen in EINER abbrechbaren Wahl, die Namen müssen verschieden sein (sonst wird neu gefragt). Läuft vor Reaktionsfenster
//     und Flug — der Gegner sieht bis zur Bestätigung nichts (`geheimeWahl`).
//   • Preis, Teil 2 (`payAscensionCost`): die drei Ausrüstungen werden GLEICHZEITIG GELÖSCHT (Deleted Pile, nicht Ablage), mit sichtbarem Flug.
//   Fällt die Bedingung durch einen Erlass weg (Divine Awakening, ??? the Throne Robber) und es gibt keine 3 verschiedenen Ausrüstungen, ist der Preis leer; gibt es sie, wird gezahlt.
//
//  ASCENSION BONUS (`onAscensionBonus`): „Add an Equipment Artifact from your deck or discard pile to your hand" — eine Galerie mit Herkunftsabzeichen (DECK / DISCARD),
//   nicht abbrechbar; aus dem Deck wird danach gemischt. Such-/Stapelsperren (Knight of Kings, Such-Sperre) schließen die jeweilige Quelle aus.
//
//  HP: „current and max HP are increased by 100 for every different Artifact equipped to it" — LAUFENDER Zuschlag. Die Karte merkt sich den schon gebuchten Betrag
//   (`hero._heinzHp`) und gleicht nach jedem Wechsel der Support Zones (`onCardEnterZone` / `onCardLeaveZone`, Umhängen über `equipZustandHooks`) und beim Aufstieg
//   (`onAscendSetup`) die Differenz zu 100 × (verschiedene Ausrüstungs-Namen) aus — über die Engine-Tore `increaseMaxHp` (aktuelle HP steigen mit) und
//   `decreaseMaxHp(… alsoReduceCurrent)` (aktuelle HP sinken um denselben Betrag, nie unter 1, wie Toughness). „Artifact equipped" = Ausrüstung (Subtype Equipment) in den
//   Support Zones dieses Helden; Artifact-Creatures zählen nicht. Verschieden = Kartenname.
//
//  EFFEKT 2: „The once per turn effects of Artifacts equipped to this Hero trigger a second time." — gemeint sind die per Klick aktivierten Ausrüstungs-Effekte (`equipEffect`,
//   z. B. Future Tech Potion Launcher, Pocket Catapult). Die Engine ruft NACH dem ersten Lauf (`doActivateEquipEffect`, server.js) `zweiterEquipLauf` dieses Skripts:
//   • nur wenn der erste Lauf stattgefunden hat (Abbruch des Spielers = keine Verdopplung), der Held lebt und nicht negiert ist und die Ausrüstung noch am Brett liegt;
//   • der zweite Lauf ist derselbe Effekt noch einmal — ohne zweite Einmal-pro-Zug-Sperre, ohne Aktion, ohne Kosten (`ctx.zweitesMal === true`);
//   • er bleibt abbrechbar wie jeder Zielwahl-Effekt (ein Abbruch kostet nichts, der erste Lauf bleibt verbraucht).
//   Passive „once per turn"-Effekte ohne Klick (Hooks) und Heldeneffekte der Ausrüstung verdoppelt die Karte nicht. Ebenso wenig HART einmal pro Zug begrenzte Effekte
//   (Skript-Schalter `hartEinmalProZug: true`, Future Tech Fists): „You can only activate the effect … once per turn" lässt keinen zweiten Lauf zu.
//
//  ANIMATION (`public/app-fx-101.jsx`): `play_heinz_overdrive` `{ to, ms }` — Übertaktung der Ausrüstung vor dem zweiten Lauf (der Server wartet `ANIM_MS`);
//   `play_heinz_boost` `{ owner, heroIdx, delta }` — Aufwertung (Pfeile steigen) bzw. Abwertung (Pfeile sinken) an der Heldenzone, der Server wartet nicht.
//   Server-Konstante `ANIM_MS` muss `OVERDRIVE_MS` in app-fx-101.jsx entsprechen (Test).
// ═══════════════════════════════════════════

const { targetsFor } = require('./_ability-cost-shared');
const { equipZustandHooks, hasCardType, ZONES } = require('./_hooks');

const CARD_NAME = 'Future Tech Mecha Pilot Heinz';
const { hatEffekt } = require('./_gained-effects-shared');   // eigener Name ODER gewonnener Effekt (Night, Pseudonia …)
const BASIS_NAME = 'Visionary Genius Heinz';
const ANZAHL = 3;
const HP_JE_ARTEFAKT = 100;
/** Dauer der Übertaktungs-Animation vor dem zweiten Lauf (muss `OVERDRIVE_MS` in app-fx-101.jsx entsprechen). */
const ANIM_MS = 650;

// ─────────────────────────── Ausrüstungen am Helden ───────────────────────────

/** Zahlbare Ausrüstungen („Equipment Artifacts from its Support Zones"): Ziele wie bei Fern/Weapon Storm (unbewegliche und als Ability zählende fallen heraus). */
function zahlbar(engine, seite, heroIdx) {
  return targetsFor(engine, seite, heroIdx, ['equip']).filter(t => t.cardInstance?.zone === ZONES.SUPPORT);
}

/** Wie die Ausrüstung gerade HEISST: eine Future Tech Copy Device, die eine Gun ist, ist keine weitere „verschiedene" Karte neben einer Gun (wie Riffels `hasEquipped`). */
const nameVon = (inst, sonst) => inst?.counters?._effectOverride || inst?.name || sonst;
const verschiedeneNamen = (ziele) => new Set(ziele.map(t => nameVon(t.cardInstance, t.cardName)));

/** Namen aller am Helden ausgerüsteten Ausrüstungen (für die HP): jede Instanz in den Support Zones, Subtype Equipment, ohne die Karte `ausser`. */
function ausgeruesteteNamen(engine, seite, heroIdx, ausser) {
  const db = engine._getCardDB();
  const namen = new Set();
  for (const c of engine.cardInstances || []) {
    if (c.zone !== ZONES.SUPPORT || c.faceDown || c.heroIdx !== heroIdx || c.id === ausser) continue;
    if (engine.physicalSide(c) !== seite) continue;
    if (engine.countsAsAbilityInZone && engine.countsAsAbilityInZone(c.name, c)) continue;
    const cd = engine.getEffectiveCardData(c) || db[c.name];
    if (!cd || !hasCardType(cd, 'Artifact') || String(cd.subtype || '').toLowerCase() !== 'equipment') continue;
    namen.add(nameVon(c));
  }
  return namen;
}

// ─────────────────────────── HP-Zuschlag ───────────────────────────

/**
 * Gleicht den laufenden HP-Zuschlag an: Soll = 100 × verschiedene Ausrüstungen, Ist = `hero._heinzHp` (schon gebucht).
 * `ausser`: Id einer Karte, die gerade abgeht (der Leave-Hook feuert, bevor sie die Zone ganz verlassen hat).
 */
function hpAbgleich(engine, seite, heroIdx, ausser) {
  const gs = engine.gs;
  const hero = gs.players[seite]?.heroes?.[heroIdx];
  if (!hatEffekt(hero, CARD_NAME)) return 0;
  let namen = [...ausgeruesteteNamen(engine, seite, heroIdx, ausser)];
  if (engine.isHeroPassiveDormant(seite, heroIdx)) namen = namen.filter(n => (hero._heinzNamen || []).includes(n));   // negiert/Frozen/Stunned: Erhaltenes bleibt (Spielgestalter 23.12.2026), Neues kommt erst danach
  hero._heinzNamen = namen;
  const soll = HP_JE_ARTEFAKT * namen.length;
  const ist = hero._heinzHp || 0;
  const diff = soll - ist;
  if (diff === 0 || (hero.hp <= 0 && diff > 0)) return 0;   // besiegt: fällt die Ausrüstung mit ihm, sinkt nur noch das Maximum (Elixir of Immortality heilt die Hälfte DAVON)
  let gebucht = 0;
  if (ausser === 'wiederbelebt' && diff < 0) {
    // Die Ausrüstungen fielen mit dem Helden: nur das Maximum sinkt, die HP der Wiederbelebung werden darauf begrenzt.
    gebucht = -(engine.decreaseMaxHp(hero, -diff, { source: CARD_NAME, sourceOwner: seite }) || 0);
    hero._heinzHp = ist + gebucht;
  } else if (diff > 0) {
    gebucht = engine.increaseMaxHp(hero, diff, { source: CARD_NAME, sourceOwner: seite }) || 0;
    hero._heinzHp = ist + gebucht;
  } else {
    gebucht = -(engine.decreaseMaxHp(hero, -diff, { alsoReduceCurrent: true, source: CARD_NAME, sourceOwner: seite }) || 0);
    hero._heinzHp = ist + gebucht;
  }
  if (gebucht !== 0) {
    engine.log('heinz_hp', { hero: CARD_NAME, delta: gebucht, bonus: hero._heinzHp, maxHp: hero.maxHp });
    if (!engine._inMctsSim && !engine._fastMode) engine._broadcastEvent('play_heinz_boost', { owner: seite, heroIdx, delta: gebucht });
  }
  return gebucht;
}

// ─────────────────────────── Ascension Bonus: Equipment aus Deck oder Ablage ───────────────────────────

function bonusKandidaten(engine, pi) {
  const ps = engine.gs.players[pi];
  if (!ps) return [];
  const db = engine._getCardDB();
  const deckFrei = !engine._isSearchBlocked(pi, {}, 'deck') && engine.pileOutAllowed(pi, 'deck', { sourceOwner: pi });
  const ablageFrei = !engine._isSearchBlocked(pi, {}, 'discard') && engine.pileOutAllowed(pi, 'discard', { sourceOwner: pi })
    && !engine.isDiscardOutHardLocked(pi);
  const gesehen = new Set();
  const out = [];
  const ok = (n) => { const cd = db[n]; return cd && hasCardType(cd, 'Artifact') && String(cd.subtype || '').toLowerCase() === 'equipment'; };
  for (const n of (deckFrei ? (ps.mainDeck || []) : [])) {
    if (gesehen.has(n) || !ok(n)) continue;
    gesehen.add(n); out.push({ name: n, source: 'deck' });
  }
  for (const n of (ablageFrei ? (ps.discardPile || []) : [])) {
    if (gesehen.has(n) || !ok(n)) continue;
    gesehen.add(n); out.push({ name: n, source: 'discard' });
  }
  out.sort((a, b) => a.name.localeCompare(b.name));
  return out;
}

/** Mummy Token ersetzt seinen Effekt, Piggyfied Hero negiert ihn — beides ohne Status. */
function effektErsetzt(engine, hero) {
  const seite = engine._findHeroOwner(hero), hi = seite >= 0 ? engine.gs.players[seite].heroes.indexOf(hero) : -1;
  return hi >= 0 && (engine._isHeroMummified(seite, hi) || engine._isHeroPiggyfied(seite, hi));
}

module.exports = {
  activeIn: ['hero'],
  bypassStatusFilterHooks: ['onCardLeaveZone', 'onEquipLost'],   // abgelegte Artifacts nehmen ihren Zuschlag auch dann mit
  passivRuht: (engine, inst) => hpAbgleich(engine, engine.physicalSide(inst), inst.heroIdx, null),

  // ── AUFSTIEG ─────────────────────────────────────────────────────
  ascensionConditionLive: true,
  ascensionCondition(gs, pi, heroIdx, engine, hs) {
    const seite = hs ?? pi;
    if (gs.players[seite]?.heroes?.[heroIdx]?.name !== BASIS_NAME) return false;
    return verschiedeneNamen(zahlbar(engine, seite, heroIdx)).size >= ANZAHL;
  },

  /**
   * Preis, Teil 1 — die Wahl: drei Ausrüstungen mit verschiedenen Namen, abbrechbar. Rückgabe: die gewählten Instanzen — `[]` (kein Preis, Bedingung erlassen) —
   * oder null (Abbruch: Karte bleibt auf der Hand, nichts ist geschehen).
   */
  async chooseAscensionCost(engine, pi, heroIdx, hs) {
    const seite = hs ?? pi;
    const ziele = zahlbar(engine, seite, heroIdx);
    if (verschiedeneNamen(ziele).size < ANZAHL) return [];   // Bedingung erlassen (Divine Awakening …): nichts zu zahlen
    for (let versuch = 0; versuch < 3; versuch++) {
      const gewaehlt = await engine.promptEffectTarget(pi, ziele, {
        title: CARD_NAME,
        description: versuch === 0
          ? `Choose ${ANZAHL} different Equipment Artifacts equipped to Visionary Genius Heinz to delete.`
          : `The ${ANZAHL} Equipment Artifacts must have DIFFERENT names — choose again.`,
        confirmLabel: '🗑️ Delete',
        confirmClass: 'btn-danger',
        cancellable: true,
        cancelLabel: '✕ Cancel',
        maxTotal: ANZAHL,
        minRequired: ANZAHL, genauNoetig: true,
        exclusiveTypes: false,
        redSelect: true,
        previewCardName: CARD_NAME,
        geheimeWahl: true,
        source: CARD_NAME,
        _heinzKosten: true,
      });
      if (!Array.isArray(gewaehlt) || gewaehlt.length < ANZAHL) return null;
      const treffer = gewaehlt.map(id => ziele.find(t => t.id === id)).filter(Boolean);
      if (treffer.length !== ANZAHL) return null;
      if (verschiedeneNamen(treffer).size === ANZAHL) return treffer.map(t => t.cardInstance).filter(Boolean);
    }
    return null;
  },

  /** Preis, Teil 2: die gewählten Ausrüstungen werden GLEICHZEITIG gelöscht (Flug in den Deleted Pile, dann Zonenwechsel). */
  async payAscensionCost(engine, pi, heroIdx, hs, gewaehlt) {
    const insts = (Array.isArray(gewaehlt) ? gewaehlt : []).filter(i => i && i.zone === ZONES.SUPPORT);   // eine Reaktion kann eine Ausrüstung inzwischen weggenommen haben
    await Promise.all(insts.map(async (inst) => {
      const seite = inst.owner;
      const ziel = inst.originalOwner ?? seite;
      engine._broadcastEvent('play_pile_transfer', {
        owner: seite, cardName: inst.name, from: 'support', to: 'deleted',
        fromHeroIdx: inst.heroIdx, fromSlotIdx: inst.zoneSlot,
        ...(ziel !== seite ? { fromOwner: seite, toOwner: ziel } : {}),
      });
      await engine.actionMoveCard(inst, 'deleted', -1, -1, {
        ignoreGateShield: true, _ignoreCharmSchutz: true,
        source: CARD_NAME, sourceName: CARD_NAME, sourceOwner: pi,
      });
    }));
    engine.sync();
    await engine._delay(350);
  },

  // Puzzle-Aufbau (server.js, Vertrag `puzzleAufbau`): die Ausrüstungen liegen schon da, kein Eintritts-Hook feuert — der Zuschlag wird zu Puzzle-Beginn auf den Bestand gebucht.
  puzzleAufbau(engine, seite, heroIdx) {
    hpAbgleich(engine, seite, heroIdx, null);   // gleicht auf den Bestand ab (Zähler `_heinzHp` startet bei 0; mehrfacher Aufruf ist harmlos)
  },

  // Beim Aufstieg: Zuschlag neu anlegen (Zähler zurück, dann auf den Bestand gleichen).
  onAscendSetup(gs, hs, heroIdx, engine) {
    const hero = gs.players[hs]?.heroes?.[heroIdx];
    if (!hero) return;
    hero._heinzHp = 0;
    hpAbgleich(engine, hs, heroIdx, null);
  },

  // Ascension Bonus: „Add an Equipment Artifact from your deck or discard pile to your hand".
  async onAscensionBonus(engine, pi, heroIdx /*, hs */) {
    const ps = engine.gs.players[pi];
    if (!ps) return;
    if (await engine.aufstiegsBonusHandGesperrt(pi, CARD_NAME, 'heinz_bonus_handlocked')) return;   // Handsperre (Kazena …): sichtbar fizzeln (Spielgestalter 22.12.2026)
    const kandidaten = bonusKandidaten(engine, pi);
    if (kandidaten.length === 0) {
      engine.log('heinz_bonus_empty', { player: ps.username });
      return;
    }
    const auswahl = await engine.promptGeneric(pi, {
      type: 'cardGallery', cards: kandidaten,
      searchToHand: true, searchPile: kandidaten.some(k => k.source === 'deck') ? 'deck' : 'discard',
      title: CARD_NAME,
      source: CARD_NAME,
      description: 'Ascension Bonus — add an Equipment Artifact from your deck or discard pile to your hand.',
      cancellable: false,
    });
    const name = auswahl?.cardName || kandidaten[0].name;
    const eintrag = kandidaten.find(k => k.name === name && (!auswahl?.source || k.source === auswahl.source)) || kandidaten.find(k => k.name === name) || kandidaten[0];
    await engine.addFromPileToHand(pi, eintrag.source, eintrag.name, { source: CARD_NAME, reveal: true, ...(eintrag.source === 'deck' ? { shuffle: true } : {}) });
    engine.log('heinz_bonus', { player: ps.username, card: eintrag.name, from: eintrag.source });
    engine.sync();
  },

  // ── EFFEKT 2: Ausrüstungs-Effekte ein zweites Mal ───────────────────
  /**
   * Von `doActivateEquipEffect` (server.js) NACH einem vollzogenen ersten Lauf gerufen. `p`: { engine, pi, hero, heroIdx, brett, inst, script }.
   * Gibt true zurück, wenn der zweite Lauf gestartet wurde.
   */
  async zweiterEquipLauf(p) {
    const { engine, pi, hero, heroIdx, brett, inst, script } = p;
    if (!engine || !hatEffekt(hero, CARD_NAME) || hero.hp <= 0 || hero.statuses?.negated || effektErsetzt(engine, hero)) return false;
    if (!inst || inst.zone !== ZONES.SUPPORT || typeof script?.onEquipEffect !== 'function') return false;
    if (engine.countsAsAbilityInZone(inst.name, inst)) return false;   // Cloak of Edge zählt auf dem Brett NUR als Ability (Spielgestalter 22.12.2026): kein Zuschlag, kein zweiter Lauf
    if (inst.counters?._effectLockedTurn === engine.gs.turn) return false;   // hart gesperrt (Grimoire): auch ein zweites Mal geht nicht
    // Hart einmal pro Zug („You can only activate the effect of … once per turn", Future Tech Fists: Skript-Schalter `hartEinmalProZug`): der erste Lauf hat die einzige
    // Aktivierung des Zuges verbraucht — der zweite wird gar nicht erst angeboten (Spielgestalter 22.12.2026; vorher lief er an und fizzelte nach der Zielwahl).
    if (script.hartEinmalProZug) return false;
    await module.exports.zeigeZweitenLauf(engine, inst);
    if (inst.zone !== ZONES.SUPPORT) return false;                            // die Ausrüstung ging beim Warten verloren
    const ctx = engine._createContext(inst, {});
    ctx.zweitesMal = true;
    engine.log('heinz_second_trigger', { hero: CARD_NAME, equip: inst.name });
    await engine._alsAkteur(ctx, () => script.onEquipEffect(ctx));
    return true;
  },

  /** Verdoppelt Heinz diese Ausrüstung gerade? (`_zweitlauf-shared.js`: von selbst auslösende Ausrüstungs-Effekte) */
  verdoppeltAusruestung(engine, inst) {
    const hero = engine.gs.players[engine.physicalSide(inst)]?.heroes?.[inst.heroIdx];
    if (!hatEffekt(hero, CARD_NAME) || hero.hp <= 0 || hero.statuses?.negated || effektErsetzt(engine, hero)) return false;
    const cd = engine._getCardDB()[inst.name];
    return !!cd && hasCardType(cd, 'Artifact') && String(cd.subtype || '').toLowerCase() === 'equipment' && !engine.countsAsAbilityInZone(inst.name, inst);
  },

  /** Auftritt und Übertaktungs-Bild vor dem zweiten Lauf. */
  async zeigeZweitenLauf(engine, inst) {
    await engine.showTriggeredEffect(CARD_NAME, { source: `heinz2:${inst.id}` });
    if (engine._inMctsSim || engine._fastMode) return;
    engine._broadcastEvent('play_heinz_overdrive', {
      to: { owner: engine.physicalSide(inst), heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot }, ms: ANIM_MS,
    });
    await engine._delay(ANIM_MS);
  },

  // ── LAUFENDER HP-ZUSCHLAG ───────────────────────────────────────────
  hooks: equipZustandHooks({
    // Effekt gewonnen (Pseudonia, Shapeshifter …): schon angelegte Ausrüstungen zählen sofort.
    // „This Hero's …": der Zuschlag gehört Heinz, nicht der Form darunter — beim Abstieg (Audience with a hostile King, Throne Robber) geht er mit ihm.
    onIdentityLost: (ctx) => {
      const hero = ctx._engine.gs.players[ctx.cardHeroOwner ?? ctx.cardOwner]?.heroes?.[ctx.cardHeroIdx];
      if (hero?._heinzHp > 0) ctx._engine.decreaseMaxHp(hero, hero._heinzHp, { alsoReduceCurrent: true, source: CARD_NAME });
      if (hero) { delete hero._heinzHp; delete hero._heinzNamen; }
    },
    onIdentityGained: (ctx) => { hpAbgleich(ctx._engine, ctx.cardHeroOwner ?? ctx.cardOwner, ctx.cardHeroIdx, null); },
    onCardEnterZone: (ctx) => {
      if (ctx.toZone !== ZONES.SUPPORT) return;
      hpAbgleich(ctx._engine, ctx.cardHeroOwner ?? ctx.cardOwner, ctx.cardHeroIdx, null);
    },
    onCardLeaveZone: (ctx) => {
      if (ctx.fromZone !== ZONES.SUPPORT) return;
      hpAbgleich(ctx._engine, ctx.cardHeroOwner ?? ctx.cardOwner, ctx.cardHeroIdx, ctx.leavingCard?.id);
    },
    // Wechsel, die er verpasst hat (gefallen, negiert), holt er nach: bei der Wiederbelebung, am Ende der Negation und je Phasenbeginn (leises Abklingen).
    onHeroRevive: (ctx) => {
      const seite = ctx.cardHeroOwner ?? ctx.cardOwner;
      if (ctx.hero !== ctx._engine.gs.players[seite]?.heroes?.[ctx.cardHeroIdx]) return;
      hpAbgleich(ctx._engine, seite, ctx.cardHeroIdx, 'wiederbelebt');
    },
    onStatusRemoved: (ctx) => { hpAbgleich(ctx._engine, ctx.cardHeroOwner ?? ctx.cardOwner, ctx.cardHeroIdx, null); },
    onPhaseStart: (ctx) => { hpAbgleich(ctx._engine, ctx.cardHeroOwner ?? ctx.cardOwner, ctx.cardHeroIdx, null); },
  }),

  // ── CPU ──
  cpuResponse(engine, kind, payload) {
    // Aufstiegs-Preis: die ersten drei zahlbaren Ausrüstungen mit verschiedenen Namen.
    if (kind === 'effectTarget' && payload?.config?._heinzKosten) {
      const gesehen = new Set();
      const ids = [];
      for (const t of (payload.validTargets || [])) {
        const name = nameVon(t.cardInstance, t.cardName);
        if (t.ineligible || gesehen.has(name)) continue;
        gesehen.add(name); ids.push(t.id);
        if (ids.length === ANZAHL) break;
      }
      return ids;
    }
    // Ascension Bonus: die teuerste Ausrüstung, bevorzugt aus dem Deck (die Ablage kostet nichts, aber das Deck liefert den größeren Pool).
    if (kind === 'generic' && payload?.type === 'cardGallery' && payload?.title === CARD_NAME) {
      const db = engine._getCardDB();
      const best = [...(payload.cards || [])].sort((a, b) => (db[b.name]?.cost || 0) - (db[a.name]?.cost || 0))[0];
      return best ? { cardName: best.name, source: best.source } : null;
    }
    return undefined;
  },
};
