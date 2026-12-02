// ═══════════════════════════════════════════
//  CARD EFFECT: "Rubin, the Dragoneer Champion"
//  Hero — 400 HP / 80 ATK (Destruction Magic + Resistance)
//
//  "Once per turn, during either player's turn, when you summon a
//   Creature by sacrificing one or more other Creatures, you may
//   immediately perform a Destruction Spell from your hand with this
//   Hero as an additional Action."
//
//  ── Auslöser ────────────────────────────────────────────────────
//  Der Vertrag `_tributePaid` (Engine, 8.8.) beantwortet „wurde für
//  diese Beschwörung geopfert?" an genau EINER Stelle:
//   • Kosten-Tribute (`sacrificeSpec`, Suspicious-Monster-/Teocuilatl-
//     Muster) erkennt `_runBeforeSummon` daran, dass während der
//     Kostenzahlung ON_CREATURE_SACRIFICED gefeuert hat.
//   • Karten, die ERST opfern und DANN separat beschwören
//     (Calamitusk, Garius), melden es ausdrücklich über
//     `hookExtras._tributePaid`.
//
//  ALS RULING 8.8.: **Dark Deepsea God zählt NICHT** — er bounct seine
//  „Opfer" zurück auf die Hand, statt sie abzuwerfen. Das ergibt sich
//  hier von selbst und ohne Namensprüfung: DDG feuert
//  ON_CREATURE_SACRIFICED gar nicht, also bleibt `_tributePaid` aus.
//
//  „one or more OTHER Creatures": der Tribut ist per Konstruktion nie
//  die beschworene Karte selbst — er wird bezahlt, BEVOR sie das Feld
//  betritt.
//
//  ── Der Zauber ──────────────────────────────────────────────────
//  ALS RULING 8.8.: alle Anforderungen gelten ganz normal — Level,
//  Schule, Wisdom-Kosten, Karten-eigene Spielbedingungen, Helden-
//  Beschränkungen. EINZIGE Ausnahme: es kostet keine Aktion. Deshalb
//  wird hier NICHT der rohe Sub-Cast von Timeless King Zi benutzt (der
//  umgeht die Levelprüfung, weil SEIN Text „regardless of its level"
//  sagt), sondern der reguläre Weg von `learning.js` — mit
//  Reaktionsfenster, Wisdom-Zahlung und Helden-Bindung, aber ohne
//  jede Aktions-Buchhaltung.
//
//  ── „during either player's turn" ───────────────────────────────
//  ALS RULING 8.8.: ausdrücklich so gewollt, als künftiger Designraum.
//  Eine Opfer-Beschwörung im GEGNERZUG ist derzeit noch gar nicht
//  möglich — der Auslöser ist trotzdem seitenunabhängig gebaut, damit
//  er greift, sobald es sie gibt. `once per turn` hängt am Zugzähler,
//  der pro Halbzug hochzählt: einmal im eigenen, einmal im gegnerischen
//  Zug.
// ═══════════════════════════════════════════

const { heldenSperreFrei, heldenSperreSetzen, heldenSperreFreigeben } = require('./_hero-hopt-shared');   // v1275: Heldensperre pro Spieler (Ruling 22.9.)
const { hasCardType } = require('./_hooks');
const { loadCardEffect } = require('./_loader');

const CARD_NAME = 'Rubin, the Dragoneer Champion';

/** Ist die Karte ein Spell mit Destruction Magic? (Attacks zählen nicht.) */
function isDestructionSpell(cd) {
  if (!cd || cd.cardType !== 'Spell') return false;
  return cd.spellSchool1 === 'Destruction Magic' || cd.spellSchool2 === 'Destruction Magic';
}

/**
 * Handindizes, die Rubin JETZT wirklich wirken dürfte. Bewusst dieselbe
 * Prüfkette wie `learning.js` — das ist die kanonische Antwort auf
 * „darf dieser Held diesen Zauber aus der Hand spielen?".
 */
function eligibleHandIndices(engine, pi, heroIdx, feld = pi, vorrat = false) {
  const gs = engine.gs;
  const ps = gs.players[pi];
  if (!ps) return [];
  // ★ 12.11. (Vorgabe: Effekte, die Karten aus der Hand BENUTZEN, greifen auch auf Crestinas Extra-Hand zu): `vorrat` = dieselbe Pruefung fuer Crestinas Vorrat; der Zauber liegt dann nicht in der Hand, der Wisdom-Pool ist die volle Hand.
  if (vorrat && !engine.isCreationZoneUsable(pi)) return [];
  const liste = vorrat ? (ps.creationZone || []) : (ps.hand || []);
  const cardDB = engine._getCardDB();
  // Als Vorgabe 29.9.: `feld` = Brettseite eines geliehenen Rubin — Stufe,
  // Wisdom und Heldensperren am Helden, Hand beim Kontrolleur `pi`.
  const hero = gs.players[feld]?.heroes?.[heroIdx];
  const heroScript = hero?.name ? loadCardEffect(hero.name) : null;
  // Der gewählte Zauber verlässt die Hand, BEVOR seine Wisdom-Kosten
  // bezahlt werden — er kann seinen eigenen Abwurf also nicht finanzieren.
  const wisdomPool = Math.max(0, (ps.hand || []).length - (vorrat ? 0 : 1));

  const cache = new Map();
  const out = [];
  for (let i = 0; i < liste.length; i++) {
    const name = liste[i];
    let ok = cache.get(name);
    if (ok === undefined) {
      ok = false;
      const cd = cardDB[name];
      if (isDestructionSpell(cd)) {
        const script = loadCardEffect(name);
        ok = true;
        if (script?.isReaction || script?.isSurprise || script?.neverPlayable) ok = false;
        if (ok && engine.areaKarteGesperrt(cd, pi, { kapazitaet: true })) ok = false;   // Als Ruling (Al 27.10.): Reality Crack („cannot play another Area") / Shipwrecked — eine Area ist als Zusatzaktion nicht waehlbar; Als Fix (Al 27.10.): auch ohne Platz in der Area Zone (Limit 1, Spatial Crevice 3 VERSCHIEDENE) bzw. als Dublette nicht
        if (ok && !engine.heroMeetsLevelReq(feld, heroIdx, cd, feld !== pi ? { levelSourcePi: pi } : {})) ok = false;
        if (ok) {
          const wisdomCost = engine.getWisdomDiscardCost(feld, heroIdx, cd);
          if (wisdomCost > 0 && wisdomPool < wisdomCost) ok = false;
        }
        if (ok && heroScript?.canPlayCard
            && !engine.isHeroPassiveDormant(feld, heroIdx)   // W8: Heldenbeschränkung ruht bei Frost/Betäubung/Negation
            && !heroScript.canPlayCard(gs, feld, heroIdx, cd, engine)) ok = false;
        if (ok && typeof script?.spellPlayCondition === 'function') {
          try { if (!script.spellPlayCondition(gs, pi)) ok = false; }
          catch (err) {
            console.error(`[${CARD_NAME}] spellPlayCondition ${name}:`, err.message);
            ok = false;
          }
        }
      }
      cache.set(name, ok);
    }
    if (ok) out.push(i);
  }
  return out;
}

/**
 * Den gewählten Zauber wirken — Vorlage `castLearningSpell` aus
 * learning.js, ohne jede Aktions-Buchhaltung (Rubins Zusatz-Aktion
 * verbraucht keine Aktion, also wird auch keine gezählt).
 */
async function performSpell(engine, pi, heroIdx, cardName, feld = pi, ausVorrat = false) {
  const gs = engine.gs;
  const ps = gs.players[pi];
  const cardDB = engine._getCardDB();
  const cd = cardDB[cardName];
  if (!cd) return false;

  const hero = gs.players[feld]?.heroes?.[heroIdx];   // Als Vorgabe 29.9.: Brettseite
  if (!hero?.name || hero.hp <= 0) return false;

  // ★ 12.11. (Vorgabe: Effekte, die Karten aus der Hand BENUTZEN, greifen auch auf Crestinas Extra-Hand zu): liegt der Zauber in Crestinas Vorrat, wird er fuer die Dauer dieses Gusses STILL ans Ende der Hand gelegt — Kette, onPlay, Ablage und Wisdom laufen danach wie fuer eine Handkarte. Bricht der Guss ab und die Karte bleibt „auf der Hand“, geht sie zurueck in den Vorrat.
  let vorratHandel = null;
  if (ausVorrat) {
    vorratHandel = engine.vorratStillInDieHand(pi, cardName);
    if (!vorratHandel) return false;
  }
  const zurueckInDenVorrat = () => { if (vorratHandel) vorratHandel.zurueck(); };

  const findInHand = () => (ps.hand || []).indexOf(cardName);
  if (findInHand() < 0) { zurueckInDenVorrat(); return false; }

  // Die getrackte Handinstanz an Rubin binden — Zauber, die
  // `ctx.cardHeroIdx` lesen (Burning Finger & Co.), fizzeln sonst still.
  let handInst = null;
  for (let i = engine.cardInstances.length - 1; i >= 0; i--) {
    const c = engine.cardInstances[i];
    if (c.zone === 'hand' && c.owner === pi && c.name === cardName) { handInst = c; break; }
  }
  // Als Fix (Al 27.10.): fehlt die getrackte Hand-Instanz, ein Ersatz anlegen (sonst `_onlyCard: null` → onPlay JEDER Hand-Karte feuert ungefiltert, s. learning.js).
  if (!handInst) handInst = engine._trackCard(cardName, pi, 'hand', heroIdx, -1);
  if (handInst) handInst.heroIdx = heroIdx;
  // Als Vorgabe 29.9.: geliehener Wirker — Instanz traegt die Brettseite
  // (wie `doPlaySpell` mit `charmedOwner`).
  if (handInst) { if (feld !== pi) handInst.heroOwner = feld; else delete handInst.heroOwner; }

  const wisdomCost = engine.getWisdomDiscardCost(feld, heroIdx, cd);
  const payWisdom = async () => {
    if (wisdomCost <= 0) return;
    await engine.actionPromptForceDiscard(pi, wisdomCost, {
      title: 'Wisdom Cost', source: 'Wisdom', selfInflicted: true,
    });
  };

  engine.log('rubin_perform', { player: ps.username, hero: hero.name, spell: cardName });

  // Reaktionsfenster, solange der Zauber noch in der Hand liegt
  // (Anti Magic Shield, The Master's Plan, …) — wie beim normalen Cast.
  const chainResult = await engine.executeCardWithChain({
    cardName, owner: pi, heroIdx, cardType: cd.cardType, goldCost: 0,
    casterOwner: feld,   // Als Vorgabe 29.9.: Wirker-Seite fuer die Handlungspruefung
  });

  // ★ v1328: gefizzelt (Wirker waehrend der Kette handlungsunfaehig) —
  // derselbe Ausgang wie eine Negation; die Logzeile schreibt die Engine.
  if (chainResult.negated || chainResult.fizzled) {
    const i = findInHand();
    if (i >= 0) engine.takeFromPileSync(ps, 'hand', i);
    engine.legeInStapel(engine.handKartenBesitzerPs(ps, cardName), 'discard', cardName);   // W3/W5a: Stapel des permanenten Besitzers
    if (handInst) engine._untrackCard(handInst.id);
    // v1323: negierte Aktivierung → keine Wisdom-Kosten.
    if (chainResult.negated) engine.log('rubin_spell_negated', { player: ps.username, spell: cardName });
    engine.sync();
    return true;
  }

  gs._immediateActionContext = true;
  gs._spellResolutionDepth = (gs._spellResolutionDepth || 0) + 1;
  const _cancelVorher = gs._spellCancelled;
  gs._spellCancelled = false;   // W13 (Q129): eigener Abbruchmerker für diesen Zusatz-Guss
  // ★ v1476: eigenes Schadensprotokoll fuer den Nachguss (wie v1469 in
  // `_castSpellImmediately`) — sonst saehe `afterSpellResolved` auch die
  // Ziele des aeusseren Zaubers (Bartas' „exactly 1 target“) und umgekehrt.
  const _aeussererLog = gs._spellDamageLog;
  gs._spellDamageLog = [];
  // Als Vorgabe 29.9.: Wirker-Seite fuer Stufenabfragen (wie doPlaySpell).
  const _wirkerVorher = gs._wirkerSeite;
  gs._wirkerSeite = { pi, heroIdx, heroOwner: feld };

  try {
    // v1323: waehrend des Zusatz-Gusses zaehlt diese Karte nicht zur Hand
    // (`handSizeWithoutResolving` — Supply Chain & Co.).
    await require('./_hand-resolve').mitZusatzAufloesung(gs.players[pi], cardName, () => engine.runHooks('onPlay', {
      _onlyCard: handInst, playedCard: handInst,
      cardName, zone: 'hand', heroIdx,
      _skipReactionCheck: true,
    }));

    if (!gs._spellNegatedByEffect && !gs._spellCancelled) {   // W13 (Q129): ein abgebrochener Guss löst nichts aus
      const uniqueTargets = [];
      const seenIds = new Set();
      for (const t of (gs._spellDamageLog || [])) {
        if (t && !seenIds.has(t.id)) { seenIds.add(t.id); uniqueTargets.push(t); }
      }
      await engine.runHooks('afterSpellResolved', {
        spellName: cardName, spellCardData: cd,
        heroIdx, casterIdx: pi, heroOwner: feld, damageTargets: uniqueTargets,
        isSecondCast: false, _skipReactionCheck: true,
      });
    }
  } catch (err) {
    console.error(`[${CARD_NAME}] Zauber-Auflösung fehlgeschlagen:`, err?.message || err);
  } finally {
    if (_wirkerVorher === undefined) delete gs._wirkerSeite; else gs._wirkerSeite = _wirkerVorher;
    gs._spellResolutionDepth = Math.max(0, (gs._spellResolutionDepth || 1) - 1);
    delete gs._immediateActionContext;
    // v1476: aeusseres Protokoll zurueck (auch bei Fehler/Abbruch).
    if (_aeussererLog === undefined) delete gs._spellDamageLog;
    else gs._spellDamageLog = _aeussererLog;
  }

  // Areas / Attachments legen sich selbst aufs Brett — dann bleibt die
  // Instanz dort und darf nicht zusätzlich abgelegt werden.
  const placedOnBoard = !!gs._spellPlacedOnBoard;
  delete gs._spellPlacedOnBoard;

  // ★ Welle 13 (Al, Q129 – allgemeine Regel für „automatische" Zusatzaktionen): Abbruch in der Zielwahl des Zaubers → die Karte wird gar nicht erst
  // konsumiert (bleibt auf der Hand), der Einmal-pro-Zug-Stempel wird frei, keine Wisdom-Kosten.
  const abgebrochen = !!gs._spellCancelled && !gs._spellNegatedByEffect;
  gs._spellCancelled = _cancelVorher;
  if (abgebrochen && !placedOnBoard) {
    heldenSperreFreigeben(gs, 'rubin-dragoneer', pi);
    engine.log('rubin_perform_cancelled', { player: ps.username, spell: cardName });
    zurueckInDenVorrat();
    engine.sync();
    return true;
  }

  const i = findInHand();
  if (i >= 0) engine.takeFromPileSync(ps, 'hand', i);
  if (!placedOnBoard) {
    engine.legeInStapel(engine.handKartenBesitzerPs(ps, cardName), 'discard', cardName);   // W3/W5a: Stapel des permanenten Besitzers
    if (handInst) engine._untrackCard(handInst.id);
  }
  await payWisdom();
  engine.sync();
  return true;
}

module.exports = {
  activeIn: ['hero'],

  hooks: {
    /**
     * Auslöser: eine Kreatur betritt die Support Zone dieses Spielers,
     * und für ihre Beschwörung wurde geopfert (`_tributePaid`).
     */
    onCardEnterZone: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      // Reihenfolge der Wachen: erst die BILLIGEN und stillen (jede Karte,
      // die irgendwo hin wandert, laeuft hier durch — auch in den
      // Ablagestapel), dann erst die interessanten. Sonst steht die
      // Diagnose voller `zone=discard`-Zeilen.
      if (ctx.toZone !== 'support') return;
      if (ctx._isMove) return;
      const inst = ctx.enteringCard;
      if (!inst) return;
      const summoner = inst.controller ?? inst.owner;
      const pi = ctx.cardOwner;                 // Rubins Besitzer
      if (summoner !== pi) return;              // „when YOU summon"

      const cardDB = engine._getCardDB();
      const cd = engine.getEffectiveCardData(inst) || cardDB[inst.name];
      if (!cd || !hasCardType(cd, 'Creature')) return;

      if (!ctx._tributePaid) return;

      const hero = ctx.attachedHero;
      const heroIdx = ctx.cardHeroIdx;
      if (!hero?.name || hero.hp <= 0) return;
      // Spielgestalter-Entscheidung 17.11.2026 (G-01): "as an additional Action" ist eine Aktion — unter der Aktionssperre (Overflowing Chalice, Kents Negativ-Gold-Sperre: `areActionsBlocked`) nicht wirkbar.
      if (engine.areActionsBlocked(pi)) return;
      // Als Vorgabe 29.9.: ein uebernommener Rubin wirkt auf seiner
      // Brettseite (`feld`), Hand/Sperre/Prompt beim Kontrolleur `pi`.
      const feld = ctx.cardHeroOwner ?? pi;

      // Once per turn — Rundenstempel auf der Instanz statt eines
      // onTurnStart-Zählers: der würde bei eingefrorenem/gestuntem
      // Helden übersprungen (Als Regel 4.8.). Der Zugzähler läuft je
      // Halbzug hoch, „einmal je Zug" gilt damit in beiden Zügen.
      const counters = ctx.card?.counters || (ctx.card ? (ctx.card.counters = {}) : null);
      if (!counters) return;
      if (!heldenSperreFrei(gs, 'rubin-dragoneer', pi)) return;   // v1275: pro Spieler (Ruling 22.9.)

      const eligible = eligibleHandIndices(engine, pi, heroIdx, feld);
      const eligibleVorrat = eligibleHandIndices(engine, pi, heroIdx, feld, true);
      if (eligible.length === 0 && eligibleVorrat.length === 0) return;

      const pick = await engine.promptGeneric(pi, {
        type: 'pickHandCard',
        title: CARD_NAME,
        description: `Choose a Destruction Spell from your hand to perform with ${hero.name} as an additional Action.`,
        eligibleIndices: eligible,
        creationEligibleIndices: eligibleVorrat,
        cancellable: true,
      });
      // Abgelehnt verbraucht die Nutzung NICHT — „you may … perform"
      // begrenzt die Ausführungen, nicht die Angebote (Muster Ralzish).
      if (!pick || pick.cancelled || pick.handIndex == null) return;

      const ausVorrat = !!pick.fromCreation;
      const pickedName = pick.cardName || (ausVorrat ? gs.players[pi]?.creationZone?.[pick.handIndex] : gs.players[pi]?.hand?.[pick.handIndex]);
      if (!pickedName) return;

      // Gegenprüfung am LEBENDEN Zustand: die Abfrage ist asynchron, die
      // Hand kann sich zwischenzeitlich geändert haben.
      const live = eligibleHandIndices(engine, pi, heroIdx, feld, ausVorrat);
      if (!live.some(i => (ausVorrat ? gs.players[pi].creationZone : gs.players[pi].hand)[i] === pickedName)) return;

      heldenSperreSetzen(gs, 'rubin-dragoneer', pi);
      await performSpell(engine, pi, heroIdx, pickedName, feld, ausVorrat);
    },
  },
};
