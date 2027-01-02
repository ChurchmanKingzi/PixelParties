// ═══════════════════════════════════════════
//  CARD EFFECT: "Rubin, the Dragoneer Champion"
//  Hero — 400 HP / 80 ATK (Destruction Magic + Resistance)
//
//  "Once per turn, during either player's turn, when you summon a
//   Creature by sacrificing one or more other Creatures, you may
//   immediately perform a Destruction Magic Spell from your hand with
//   this Hero as an additional Action. If you do, you cannot perform
//   other Destruction Magic Spells this turn."
//
//  ── Die Sperre (Spielgestalter 15.12.2026) ──────────────────────
//  „If you do, you cannot perform other Destruction Magic Spells this
//  turn": Hat Rubin gewirkt, setzt er den Zugstempel
//  `ps._destructionSpellLockTurn` (`engine.destructionSpellSperreSetzen`)
//  — jeder weitere Destruction Magic Spell dieses Spielers ist bis zum
//  Zugende unspielbar (Karte grau, kein Verbrauch; Tore in
//  `validateActionPlay`, `effektGussKartenSperre`, `getBlockedSpells`,
//  `heroKannZaubern`). Der Stempel kommt NACH dem Guss: der Rubin-Zauber
//  selbst ist nicht „other". Bricht der Spieler in der Zielwahl ab
//  (kein Guss), gibt es keine Sperre („if you do").
//  ★ RÜCKWIRKEND wie die Schadenssperre von Flame Avalanche: wurde in
//  diesem Zug schon ein Destruction Magic Spell gewirkt (Spell-Karte,
//  Sofort-Guss oder ein Effekt, der als solcher zählt;
//  `engine.destructionSpellSchonGewirkt`, Log-Auswertung wie Fire
//  Bolts), bleibt Rubins Effekt für den Zug aus — er wird nicht einmal
//  angeboten und die Einmal-pro-Zug-Nutzung bleibt unverbraucht.
//  Ein gerade AUFLÖSENDER Zauber (in-flight) zählt nicht als früher.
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
//  Beschränkungen. EINZIGE Ausnahme: es kostet keine Aktion. Seit dem
//  14.12.2026 laufen Auswahl und Guss über die gemeinsamen Wege der
//  Engine (`kannSofortWirken` für die Spielvoraussetzungen inkl. Einmal
//  pro Spiel/Divine Gift, `_castSpellImmediately` für Kette, Auflösung,
//  Einmal-Stempel, Zählung und Wisdom) — siehe `performSpell`.
//
//  Auslöser-Fix 14.12.2026: Der Tribut-Stempel war ein EINZELNER Merker,
//  den jede Beschwörung einlöste. Starb das Opfer und setzte sich dabei
//  Green Dragoneer aus der Hand aufs Feld, fraß dessen Beschwörung den
//  Stempel der Opfer-Beschwörung (Black-Thorn Dragon) — Rubin schwieg.
//  Die Engine führt die Stempel jetzt je Beschwörung
//  (`takeTributeSummonExtras`).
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
 * Handindizes, die Rubin JETZT wirklich wirken dürfte.
 *
 * ★ Fix 14.12.2026 (Spielgestalter: „Rubin kann ein zweites Divine Gift
 * wirken"): bis hierhin prüfte Rubin eine eigene, unvollständige Liste
 * (Stufe, Wisdom, Heldenbeschränkung, `spellPlayCondition`) — Einmal pro
 * Spiel (Divine Gift), Namenssperren (Divine Gift of Creation), Eraser
 * Beam, Thalia, Friendship, Nulled/Silenced, Duignos Zusatzaktions-Sperre
 * u. a. fehlten. Jetzt fragt er die EINE Stelle der Engine
 * (`kannSofortWirken`: alle Tore von `validateActionPlay` außer Hand,
 * Stufe und Wisdom); Stufe und Wisdom prüft er wie bisher selbst, weil
 * sein Text keine Ausnahme davon macht.
 */
function eligibleHandIndices(engine, pi, heroIdx, feld = pi, vorrat = false) {
  const gs = engine.gs;
  const ps = gs.players[pi];
  if (!ps) return [];
  // ★ 12.11. (Vorgabe: Effekte, die Karten aus der Hand BENUTZEN, greifen auch auf Crestinas Extra-Hand zu): `vorrat` = dieselbe Pruefung fuer Crestinas Vorrat; der Zauber liegt dann nicht in der Hand, der Wisdom-Pool ist die volle Hand.
  if (vorrat && !engine.isCreationZoneUsable(pi)) return [];
  const liste = vorrat ? (ps.creationZone || []) : (ps.hand || []);
  const cardDB = engine._getCardDB();
  // Der gewählte Zauber verlässt die Hand, BEVOR seine Wisdom-Kosten
  // bezahlt werden — er kann seinen eigenen Abwurf also nicht finanzieren.
  const wisdomPool = Math.max(0, (ps.hand || []).length - (vorrat ? 0 : 1));

  const cache = new Map();
  const out = [];
  for (let i = 0; i < liste.length; i++) {
    const name = liste[i];
    const ort = engine.kopieOrt(i, vorrat), schluessel = `${name}|${engine.effectiveCardLevel(cardDB[name], pi, { ...ort, heroIdx })}`;   // je Kopie: Rocky Slime … senken genau eine
    let ok = cache.get(schluessel);
    if (ok === undefined) {
      ok = false;
      const cd = cardDB[name];
      if (isDestructionSpell(cd)) {
        const script = loadCardEffect(name);
        ok = true;
        if (script?.isReaction || script?.isSurprise || script?.neverPlayable) ok = false;
        if (ok && (cd.subtype || '').toLowerCase().split('/').some(t => t.trim() === 'surprise')) ok = false;
        if (ok && engine.areaKarteGesperrt(cd, pi, { kapazitaet: true })) ok = false;   // Als Ruling (Al 27.10.): Reality Crack („cannot play another Area") / Shipwrecked — eine Area ist als Zusatzaktion nicht waehlbar; Als Fix (Al 27.10.): auch ohne Platz in der Area Zone (Limit 1, Spatial Crevice 3 VERSCHIEDENE) bzw. als Dublette nicht
        // Als Vorgabe 29.9.: `feld` = Brettseite eines geliehenen Rubin — Stufe,
        // Wisdom und Heldensperren am Helden, Hand beim Kontrolleur `pi`.
        if (ok && !engine.heroMeetsLevelReq(feld, heroIdx, cd, { ...ort, ...(feld !== pi ? { levelSourcePi: pi } : {}) })) ok = false;
        if (ok) {
          const wisdomCost = engine.getWisdomDiscardCost(feld, heroIdx, cd, ort.handIdx, feld !== pi ? pi : undefined, ort);
          if (wisdomCost > 0 && wisdomPool < wisdomCost && !engine.discardCostWaived(pi)) ok = false;
        }
        // Alle übrigen Spielvoraussetzungen (s. o.) — „as an additional Action", „during either player's turn".
        if (ok && !engine.kannSofortWirken(pi, heroIdx, name, feld, { alsZusatzaktion: true, zugUnabhaengig: true, ausHand: true })) ok = false;
      }
      cache.set(schluessel, ok);
    }
    if (ok) out.push(i);
  }
  return out;
}

/**
 * Den gewählten Zauber wirken.
 *
 * ★ Fix 14.12.2026: über den gemeinsamen Zusatzaktions-Guss der Engine
 * (`_castSpellImmediately`, derselbe Weg wie Coffee, Junshi, Yukana …)
 * statt eines eigenen Nachbaus. Der eigene Weg vergaß die Einmal-Limits
 * (Divine Gift blieb „unbenutzt", ein zweites ließ sich spielen), Thalia,
 * die Spell-Zählung (`spellsPlayedThisTurn`), die Aktionsmeldung „as an
 * additional Action", Aktivierungskosten (Eraser Beam) und Atta. Mit
 * `pruefen` prüft die Engine im Moment des Wirkens noch einmal alle Tore
 * (`kannSofortWirken`, zugunabhängig) — scheitert eines, fizzelt der Guss.
 * Die Kosten: keine Aktion, Wisdom ganz normal (nach der Auflösung).
 */
async function performSpell(engine, pi, heroIdx, cardName, feld = pi, ausVorrat = false, handIdx = -1) {
  const gs = engine.gs;
  const ps = gs.players[pi];
  if (!engine._getCardDB()[cardName]) return false;

  const hero = gs.players[feld]?.heroes?.[heroIdx];   // Als Vorgabe 29.9.: Brettseite
  if (!hero?.name || hero.hp <= 0) return false;

  // ★ 12.11. (Vorgabe: Effekte, die Karten aus der Hand BENUTZEN, greifen auch auf Crestinas Extra-Hand zu): liegt der Zauber in Crestinas Vorrat, wird er fuer die Dauer dieses Gusses STILL ans Ende der Hand gelegt — Kette, onPlay, Ablage und Wisdom laufen danach wie fuer eine Handkarte. Bricht der Guss ab und die Karte bleibt „auf der Hand“, geht sie zurueck in den Vorrat.
  let vorratHandel = null;
  if (ausVorrat) {
    vorratHandel = engine.vorratStillInDieHand(pi, cardName);
    if (!vorratHandel) return false;
  }
  const zurueckInDenVorrat = () => { if (vorratHandel) vorratHandel.zurueck(); };

  const poolIndex = ausVorrat ? (ps.hand || []).lastIndexOf(cardName) : ps.hand?.[handIdx] === cardName ? handIdx : (ps.hand || []).indexOf(cardName);   // die angeklickte Kopie (ihre Stufe zählt für Wisdom)
  if (poolIndex < 0) { zurueckInDenVorrat(); return false; }

  engine.log('rubin_perform', { player: ps.username, hero: hero.name, spell: cardName });

  const res = await engine._castSpellImmediately(pi, heroIdx, cardName, {
    fromZone: 'hand', pool: ps.hand, poolIndex, by: CARD_NAME,
    alsZusatzaktion: true,
    pruefen: true, pruefenZusatz: true, pruefenZugUnabhaengig: true,
    ...(feld !== pi ? { heroOwner: feld } : {}),   // Als Vorgabe 29.9.: geliehener Wirker
  });

  // ★ Welle 13 (Al, Q129 – allgemeine Regel für „automatische" Zusatzaktionen): Abbruch in der Zielwahl des Zaubers (oder Fizzle der Prüfung) → die Karte wird gar nicht erst
  // konsumiert (bleibt auf der Hand), der Einmal-pro-Zug-Stempel wird frei, keine Wisdom-Kosten.
  if (!res || res.cancelled) {
    heldenSperreFreigeben(gs, 'rubin-dragoneer', pi);
    engine.log('rubin_perform_cancelled', { player: ps.username, spell: cardName });
    zurueckInDenVorrat();
    engine.sync();
    return false;
  }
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
      // 15.12.2026: die Sperre „cannot perform other Destruction Magic Spells this turn" gilt rückwirkend — wurde schon einer gewirkt (oder ist die Sperre gesetzt), bleibt Rubin aus.
      if (gs.players[pi]?._destructionSpellLockTurn === gs.turn || engine.destructionSpellSchonGewirkt(pi)) return;

      const eligible = eligibleHandIndices(engine, pi, heroIdx, feld);
      const eligibleVorrat = eligibleHandIndices(engine, pi, heroIdx, feld, true);
      if (eligible.length === 0 && eligibleVorrat.length === 0) return;

      const pick = await engine.promptGeneric(pi, {
        type: 'pickHandCard',
        title: CARD_NAME,
        description: `Choose a Destruction Magic Spell from your hand to perform with ${hero.name} as an additional Action.`,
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
      const gewirkt = await performSpell(engine, pi, heroIdx, pickedName, feld, ausVorrat, pick.handIndex);
      // „If you do, you cannot perform other Destruction Magic Spells this turn." — nur wenn der Zauber wirklich gewirkt wurde.
      if (gewirkt) engine.destructionSpellSperreSetzen(pi, CARD_NAME);
    },
  },
};
