// ═══════════════════════════════════════════
//  CARD EFFECT: "Spirit of the Forbidden Grimoire"
//  Creature (Normal, Lv0, 100 HP, Summoning Magic)
//
//  „This Creature can only be summoned by a Hero equipped with
//   \"Forbidden Grimoire of a Forgotten Sorceress\". This Creature may
//   once per turn use the active effects of up to 2 Creatures on the
//   board with different names, except \"Spirit of the Forbidden
//   Grimoire\", whose combined levels do not exceed 4. Both effects are performed at the
//   same time. Effects used by this Creature cannot be used another
//   time for the rest of the turn in any way afterwards.\"
//   (Fassung Al 5.9.)
//
//  Ablauf (Als Vorgabe 5.9.)
//  ─────────────────────────
//  ERST werden BEIDE Kreaturen gewaehlt, DANN laufen ihre Effekte —
//  keine Zielwahl vor der zweiten Kreaturenwahl. Die zweite Liste ist
//  bereits auf das Restbudget gefiltert (4 minus Level der ersten), die
//  Summenregel ist also nie verletzbar.
//
//  ★ GRENZE, die ich nicht heimlich uebergehe: „performed at the same
//    time\" ist mit der heutigen Kreaturen-Schnittstelle nicht woertlich
//    machbar. `onCreatureEffect` waehlt seine Ziele SELBST und wirkt in
//    derselben Funktion — Zielwahl und Aufloesung lassen sich von
//    aussen nicht trennen. Umgesetzt ist deshalb die naechstliegende
//    Form: beide Effekte laufen unmittelbar nacheinander in EINEM
//    Block, ohne Fenster, Phase oder Gegnerzug dazwischen, und mit
//    erzwungener Aufloesung (kein Abbruch mittendrin). Fuer echte
//    Gleichzeitigkeit braeuchte es einen zweistufigen Vertrag
//    (`prepareCreatureEffect` → Ziele, dann `onCreatureEffect` mit
//    diesen Zielen) in JEDEM Kreaturenskript.
//
//  ★ W12 (Al, Q5): „Ja, dürfen sie." — das Grimoire (und Kohta) darf auch einen
//  Effekt nutzen, dessen EIGENES Limit erschöpft ist (3-Headed Giant bei 3/3,
//  Analyzer mit beiden Optionen benutzt …): `reactivateCreatureEffect(…, { borrowed: true })`
//  → `ctx._borrowedUse` in der Karte. Es bleiben: negiert, hart gesperrt
//  (`_effectLockedTurn`), echte Voraussetzungen (Ziel/Vorrat), Levelgrenze.
//
//  Sperre danach
//  ─────────────
//  „cannot be used another time for the rest of the turn IN ANY WAY\" —
//  zwei Marken: die normale Rundensperre (`creature-effect:<id>`, damit
//  der Client die Kreatur ausgraut) UND `counters._effectLockedTurn`
//  (v748), die auch geschenkte Wiederholungen bindet: Kohta kann einen
//  so verbrauchten Effekt nicht nachzuenden, und ein zweiter Grimoire
//  ihn nicht noch einmal leihen.
// ═══════════════════════════════════════════

const { hasCardType, hasNumericCreatureLevel, heldSeite, baseCardName, sameCardName } = require('./_hooks');
const { GRIMOIRE_NAME, hasGrimoire } = require('./_fiona-shared');

const CARD_NAME = 'Spirit of the Forbidden Grimoire';
const MAX_SUMME = 4;

// ── Effekte, die eine ACTION kosten (The Spawn Mother, Plant Golem …) ──
// Spielgestalter 31.12.2026: „Action muss bezahlt werden" — von einem eigenen Hero, wie bei einer geliehenen Creature (Lovely Teddy). In der Action Phase IST die Aktivierung
// des Spirits die Action (`creatureActionCostFuer`; dann muss mindestens ein solcher Effekt gewählt sein), in der Main Phase zahlt jeden davon eine Zusatzaktion.
const { PHASES } = require('./_hooks');
const inActionPhase = (engine) => engine.gs.currentPhase === PHASES.ACTION;
const kostetAktion = (engine, inst) => engine.kreaturKostetAktion(inst, require('./_loader').loadCardEffect(inst.counters?._effectOverride || inst.name));
/** Zusatzaktion, die einen solchen Effekt bezahlen könnte (`null` = keine). */
function aktionsGeber(engine, pi) {
  if (engine.areActionsBlocked(pi)) return null;
  const held = engine.anyPlayerActorHero(pi);
  return held == null ? null : engine.findAdditionalActionForCategory(pi, 'ability_activation', held, pi) || null;
}

/** Effektives Level einer Kreatur auf dem Brett. */
function levelVon(engine, inst) {
  return engine.kreaturLevelJetzt(inst);
}

/**
 * Alle Kreaturen auf dem Brett mit einem AKTIVEN Effekt — „on the
 * board\", also beide Seiten.
 *
 * Rueckgabe je Eintrag: `{ inst, ineligible, grund }`.
 *
 * NICHT in der Liste (gar nicht erst gezeigt): dieser Archetyp selbst,
 * alles ohne aktiven Effekt, verdeckte Karten. Die haben mit dem
 * Effekt nichts zu tun.
 *
 * MIT `ineligible` (gezeigt, aber ausgegraut — Als Vorgabe 5.9.):
 * Kreaturen, deren Effekt gerade nicht laufen KANN. Der Spieler soll
 * sehen, dass es sie gibt und dass sie eben nicht gehen — statt sich
 * zu fragen, wo Cosmic Skeleton hin ist. Gruende: negiert, in diesem
 * Zug schon verbraucht, eigene Bedingung nicht erfuellt (Cosmic
 * Skeleton: lebender Traegerheld und eine Schule ausser Summoning
 * Magic), oder allein schon ueber dem Levelbudget.
 *
 * Die dynamischen Schranken — gleicher Name, Restbudget nach der
 * ersten Wahl — regelt der Picker live (`uniqueBy`, `maxBudget`).
 */
function sammleKandidaten(engine, pi = null, hauptaktion = false) {
  const { loadCardEffect } = require('./_loader');
  const out = [];
  for (const inst of (engine.cardInstances || [])) {
    if (inst.zone !== 'support' || inst.faceDown) continue;
    if (inst.name === CARD_NAME) continue;                 // „except …\"
    const cd = engine.getEffectiveCardData(inst) || engine._getCardDB()[inst.name];
    if (!cd || !hasCardType(cd, 'Creature')) continue;
    const script = loadCardEffect(inst.counters?._effectOverride || inst.name);   // Biomancy Token & Co.
    if (!script?.onCreatureEffect) continue;               // kein aktiver Effekt

    let grund = null;
    if (engine.kreaturNegiert(inst)) grund = 'negated';
    else if (engine.isCreatureEffectSuppressed(inst)) grund = 'effects suppressed';   // Frozen, Stunned, …: `reactivateCreatureEffect` bräche ab
    else if (engine.isCreatureActiveEffectLocked(inst)) grund = 'active effects locked';   // W15a (Al, R6): Unwanted Audience sperrt auch die geliehene Aktivierung — ausgegraut statt wählbar-und-wirkungslos
    else if (inst.counters?._effectLockedTurn === engine.gs.turn) grund = 'used this turn';
    else if (!hasNumericCreatureLevel(cd)) grund = 'no level';   // Artifact Creatures haben kein Level (Als Ruling 9.10.)
    else if (levelVon(engine, inst) > MAX_SUMME) grund = `level ${levelVon(engine, inst)}`;
    else if (pi != null && !hauptaktion && kostetAktion(engine, inst) && !aktionsGeber(engine, pi)) grund = 'costs an Action';
    else if (typeof script.canActivateCreatureEffect === 'function') {
      // N3-04 (W24): die Voraussetzung gilt aus Sicht des NUTZERS (Gegnerkreatur: Effekt „als ob du sie kontrollierst").
      const undo = pi != null ? engine._leiheKontrolle(inst, pi) : null;
      try {
        if (!script.canActivateCreatureEffect(engine._createContext(inst, { _borrowedUse: true }))) {   // W12 (Q5): eigenes Limit steht nicht im Weg
          grund = 'requirements not met';
        }
      } catch { grund = 'requirements not met'; }
      finally { if (undo) undo(); }
    }
    out.push({ inst, ineligible: !!grund, grund });
  }
  return out;
}

/** Nur die tatsaechlich ausleihbaren. */
function ausleihbar(engine, pi = null, hauptaktion = false) {
  return sammleKandidaten(engine, pi, hauptaktion).filter(k => !k.ineligible).map(k => k.inst);
}

/**
 * EIN Picker fuer BEIDE Kreaturen (v750, Als Befund 5.9.).
 *
 * Frueher liefen zwei Picker nacheinander — das las sich wie zwei
 * getrennte Entscheidungen und machte den Abbruchknopf mehrdeutig.
 * Jetzt ist es ein echter Mehrfach-Picker:
 *   • bis zu 2 Ziele (`maxTotal`),
 *   • gleiche Namen prallen beim Klick ab (`uniqueBy: 'grundname'`),
 *   • die Levelsumme ebenso (`maxBudget` + `budgetCost` je Ziel),
 *   • „✓ Done" bestaetigt die Auswahl — auch mit nur EINER Kreatur,
 *   • Cancel/Escape bricht den ganzen Effekt ab.
 * Beide Regeln sind neu im Client und damit fuer jede kuenftige Karte
 * mit Summen- oder Namensschranke verfuegbar.
 */
async function waehleBeide(engine, pi, kandidaten, zusatz = '') {
  const ziele = kandidaten.map(({ inst, ineligible, grund }) => ({
    id: `equip-${inst.owner}-${inst.heroIdx}-${inst.zoneSlot}`,
    type: 'equip', owner: inst.owner, heroIdx: inst.heroIdx,
    slotIdx: inst.zoneSlot, cardName: inst.name, grundname: baseCardName(inst.name), cardInstance: inst,
    budgetCost: levelVon(engine, inst),
    // Gezeigt, aber nicht anklickbar — der Client graut `ineligible`
    // von selbst aus.
    ineligible: ineligible || undefined,
    ineligibleReason: grund || undefined,
  }));
  const wahl = await engine.promptEffectTarget(pi, ziele, {
    title: CARD_NAME,
    description: `Choose up to 2 Creatures with different names whose levels add up to at most ${MAX_SUMME}. Their effects resolve together.${zusatz}`,
    confirmLabel: '📖 Copy',
    confirmClass: 'btn-info',
    cancelLabel: 'Cancel',
    cancellable: true,
    previewCardName: CARD_NAME,
    maxTotal: 2, minRequired: 1,
    uniqueBy: 'grundname',
    maxBudget: MAX_SUMME,
  });
  if (!wahl || wahl.length === 0) return null;        // Cancel/Escape

  // Serverseitig nachrechnen — der Client ist nur die Bequemlichkeit.
  const gewaehlt = wahl
    .map(id => ziele.find(z => z.id === id && !z.ineligible)?.cardInstance)
    .filter(Boolean);
  const gefiltert = [];
  let summe = 0;
  for (const inst of gewaehlt) {
    if (gefiltert.some(x => sameCardName(x.name, inst.name))) continue;
    const lv = levelVon(engine, inst);
    if (summe + lv > MAX_SUMME) continue;
    gefiltert.push(inst);
    summe += lv;
  }
  return gefiltert.length > 0 ? gefiltert : null;
}

module.exports = {
  activeIn: ['support'],
  creatureEffect: true,
  // Als Ruling (Al 26.10., Blinded): der Effekt wählt Kreaturen aufs Brett (deren Effekte er nutzt) — ein geblendeter Träger/Wirtsheld kann ihn nicht aktivieren.
  requiresTarget: true,

  cpuMeta: { dealsDamage: true },

  /** „can only be summoned by a Hero equipped with …\" */
  canPlayWithHero(gs, pi, heroIdx, cardData, engine) {
    if (!engine) return true;
    return hasGrimoire(engine, heldSeite(gs, pi, heroIdx), heroIdx);   // N3-03 (W24): Brettseite des uebernommenen Helden
  },

  /** In der Action Phase kostet die Aktivierung die Action (sie bezahlt einen geliehenen Effekt mit Aktionskosten). Die CPU bleibt bei der Main Phase. */
  creatureActionCostFuer: (engine, inst) => inActionPhase(engine) && !engine.isCpuPlayer(inst?.controller ?? inst?.owner),

  canActivateCreatureEffect(ctx) {
    const engine = ctx._engine, haupt = inActionPhase(engine);
    return ausleihbar(engine, ctx.cardOwner, haupt).some(i => !haupt || kostetAktion(engine, i));
  },

  async onCreatureEffect(ctx) {
    const engine = ctx._engine;
    const pi = ctx.cardOwner;

    // ── Schritt 1: BEIDE Kreaturen in EINEM Picker waehlen, bevor
    //    irgendein Ziel gewaehlt wird. ─────────────────────────────
    const hauptaktion = inActionPhase(engine) && !ctx._isRetrigger;   // die Action des Zuges zahlt die Aktivierung selbst (Server)
    const kandidaten = sammleKandidaten(engine, pi, hauptaktion);
    if (!kandidaten.some(k => !k.ineligible)) return false;

    let geliehen = null, hinweis = '';
    const bezahlt = [];                             // verbrauchte Zusatzaktionen (je Effekt mit Aktionskosten; der erste läuft in der Action Phase über die Hauptaktion)
    for (let runde = 0; !geliehen; runde++) {
      const wahl = runde < 8 ? await waehleBeide(engine, pi, kandidaten, hinweis) : null;
      if (!wahl) return false;                      // Cancel — spurlos
      const teuer = wahl.filter(i => kostetAktion(engine, i));
      if (hauptaktion && teuer.length === 0) { hinweis = ' During your Action Phase, at least one of them must cost an Action.'; continue; }
      for (let n = hauptaktion ? 1 : 0; n < teuer.length; n++) {
        const geber = aktionsGeber(engine, pi), inst = geber && engine.consumeAdditionalAction(pi, geber);
        if (inst) { bezahlt.push({ inst, name: teuer[n].name }); continue; }
        for (const b of bezahlt.splice(0)) engine.restoreAdditionalAction(b.inst);
        hinweis = ' You cannot pay an Action for both of those effects.';
        break;
      }
      if (bezahlt.length >= teuer.length - (hauptaktion ? 1 : 0)) geliehen = wahl;
    }

    // ── Schritt 2: ZIELWAHL beider Effekte, noch ohne Wirkung ─────
    // Zweistufiger Vertrag (v749): Karten mit `prepareCreatureEffect`
    // waehlen hier bereits ihre Ziele. Damit ist „both effects are
    // performed at the same time" woertlich erfuellt — keine Wirkung
    // faellt, bevor nicht ALLE Ziele stehen.
    const plaene = new Map();
    for (const inst of geliehen) {
      if (inst.zone !== 'support') continue;
      const { ok, plan } = await engine.prepareCreatureEffectFor(inst, pi, { forceResolve: true });
      if (ok) plaene.set(inst.id, plan);
    }

    // ── Schritt 3: wirken, DANACH sperren ────────────────────────
    // Die Sperre greift „afterwards" — nach dem Gebrauch durch diese
    // Karte. Sie vor dem Lauf zu setzen war zu frueh: dann sahen
    // Beobachter, die WAEHREND des Blocks reagieren (Kohta nach einem
    // Kill des ersten Effekts), den Effekt bereits als verbraucht und
    // schwiegen (Als Befund 5.9.).
    for (const inst of geliehen) {
      if (inst.zone !== 'support') continue;        // zwischendurch gefallen
      await engine.reactivateCreatureEffect(inst, pi, {
        ignoreEffectLock: true,
        borrowed: true,   // W12 (Q5): auch ein Effekt mit erschoepftem EIGENEM Limit darf geliehen werden
        plan: plaene.has(inst.id) ? plaene.get(inst.id) : undefined,
      });
    }
    for (const inst of geliehen) {
      if (!inst.counters) inst.counters = {};
      inst.counters._effectLockedTurn = engine.gs.turn;   // engine-direkt-ok: Nutzungssperre aus der eigenen Regel („cannot be used another time"), Buchhaltung wie `hoptUsed`
      if (!engine.gs.hoptUsed) engine.gs.hoptUsed = {};
      engine.gs.hoptUsed[`creature-effect:${inst.id}`] = engine.gs.turn;
    }

    for (const b of bezahlt) await engine.meldeEffektAktion({ actionType: 'creature_effect', playerIdx: pi, heroIdx: -1, cardName: b.name, zusatz: true });

    engine.sync();
    return true;
  },
};
