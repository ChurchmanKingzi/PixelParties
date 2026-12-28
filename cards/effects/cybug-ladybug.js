// ═══════════════════════════════════════════
//  CARD EFFECT: "Cybug LADYBUG"
//  Creature (Summoning Magic Lv1, Surprise) — 10 HP
//
//  "Activate this Surprise when your opponent activates the active
//   effect of an Ability by deleting 1 "Magic Amethyst" from your
//   hand or deck. Negate that Ability. Then, choose any Ability on
//   the board and send the top copy of it to the discard pile and
//   place this Creature into one of the user's free Support Zones.
//   When this Creature is defeated, add a "Magic Amethyst" from your
//   discard pile to your hand."
//
//  Mechanics
//  ─────────
//   • Auslöser: `surpriseAbilityActivationTrigger`, das NEUE Fenster
//     in `_checkSurpriseOnAbilityActivation`. Es feuert in beiden
//     Aktivierungspfaden (`doPlayAbility` mit Aktionskosten,
//     `doActivateFreeAbility` frei) NACH dem Reaktionsfenster und VOR
//     `onActivate` — dieselbe Reihenfolge, die der Helden-Effekt seit
//     jeher hat. NICHT zu verwechseln mit `surpriseAbilityTrigger`,
//     das auf das ANLEGEN einer Ability feuert (Noble Mummy Guards).
//   • Blessing of the Sun (Hand-Reaktion des Ability-Besitzers) hebt die Negation auf — `{ negateEffect: false }`; der Abwurf lief durch dasselbe Tor.
//   • Negation: `{ negateEffect: true }` an den Aufrufer. Der
//     behandelt es genau wie eine Negation aus der Kette — Ability
//     gefeuert und gekontert, HOPT verbraucht, Aktion weg. Ragnarock
//     erreicht dasselbe als Reaction über `negateChainLink`.
//   • Kosten: 1 "Magic Amethyst" aus Hand (bevorzugt) oder Deck. Das
//     Trigger-Gate fragt gar nicht erst, wenn keine Kopie da ist.
//   • Abwurf: „any Ability on the board" heißt BEIDE Seiten — die
//     Ziele kommen aus `engine.getAbilityTargets` je Spieler, dem
//     vorgeschriebenen zentralen Sammler (deckt Cloak of Edge in
//     Support-Zonen mit ab). Abgeworfen wird über die Engine-
//     Primitive `discardAbilityTopCopy`.
//   • Die abgewürgte Ability ist ein GÜLTIGES Abwurfziel — der Text
//     nennt keine Einschränkung, und „choose ANY Ability" ist die
//     weite Lesart. Sie ist nur nicht mehr die zwangsläufige, wie
//     noch bei Ragnarock.
//   • Placement: Standard-Creature-Surprise — `_activateSurprise`
//     setzt die Kreatur nach `onSurpriseActivate` in die erste freie
//     Support Zone des Trägers.
//   • On-Death: 1 Magic Amethyst aus dem Ablagestapel zurück auf die
//     Hand, über `instId` auf GENAU DIESE Kopie gefiltert, damit
//     mehrere Cybugs einander nicht auslösen.
// ═══════════════════════════════════════════

const { cybugKosten, recoverCybugFuel, hasCybugFuel } = require('./_cybug-shared');

const CARD_NAME = 'Cybug LADYBUG';
const FUEL_CARD = 'Magic Amethyst';

/**
 * Alle Abilities auf dem Brett, beide Seiten. Eigene Funktion, damit
 * das Gate und der Picker GARANTIERT dieselbe Liste sehen — laufen die
 * beiden auseinander, wird der Surprise aktiviert, die Kosten sind
 * bezahlt und der Picker kommt leer hoch.
 */
function alleAbilities(engine) {
  const out = [];
  for (let p = 0; p < engine.playerCount(); p++) {
    for (const eintrag of (engine.getAbilityTargets?.(p) || [])) out.push(eintrag);
  }
  return out;
}

/** Greift der Effekt in dieser Lage noch? Vor dem Bezahlen und noch einmal beim Auflösen gefragt. */
function wirkbar(ctx, sourceInfo) {
  if (sourceInfo?.telekinesis) return alleAbilities(ctx._engine).length > 0;   // ohne Auslöser (Telekinesis …): nur der Abwurf
  return sourceInfo?.activatorIdx != null && sourceInfo.activatorIdx !== ctx.cardOwner;
}

module.exports = {
  // Aktivierungskosten: vor dem Reaktionsfenster bezahlt, bei Negation nicht erstattet (Spielgestalter 22.12.2026).
  paySurpriseCost: cybugKosten(FUEL_CARD, wirkbar),

  isSurprise: true,
  activeIn: ['surprise', 'support'],

  // Entscheidung 136 (Spielgestalter 25.12.2026): auch ohne Auslöser aktivierbar (Telekinesis, Sabrina, Baby/Cute Spider) — negiert wird nichts, der Abwurf trifft eine beliebige
  // Ability; die Löschkosten sind immer zu bezahlen.
  canTelekinesisActivate: (engine, pi) => hasCybugFuel(engine, pi, FUEL_CARD) && alleAbilities(engine).length > 0,

  /**
   * Trigger: der GEGNER aktiviert den aktiven Effekt einer Ability und
   * die Kosten sind bezahlbar.
   *
   * Bewusst NICHT gefordert: dass es ein Abwurfziel gibt. Die Negation
   * allein ist den Surprise wert, und die aktivierte Ability liegt in
   * dem Moment ohnehin auf dem Brett — die Liste ist also nie leer,
   * solange die Ability aus einer Zone kam. Der Abwurf ist unten
   * trotzdem gegen eine leere Liste abgesichert.
   */
  surpriseAbilityActivationTrigger(gs, ownerIdx, heroIdx, info, engine) {
    if (!info || info.activatorIdx == null) return false;
    if (info.activatorIdx === ownerIdx) return false;
    return hasCybugFuel(engine, ownerIdx, FUEL_CARD);
  },

  /**
   * Kosten sind bezahlt (`paySurpriseCost`): Ability negieren → eine Ability-Kopie abwerfen.
   * Die Rückgabe `{ negateEffect: true }` bricht die Aktivierung beim
   * Aufrufer ab.
   */
  async onSurpriseActivate(ctx, sourceInfo) {
    const engine = ctx._engine;
    const gs = engine.gs;
    const pi = ctx.cardOwner;
    const ps = gs.players[pi];
    if (!ps) return null;
    if (!wirkbar(ctx, sourceInfo)) return null;

    // Blessing of the Sun: die aktivierte Ability gehört dem Gegner und wird von DIESER Karte betroffen — er darf die Wirkung auf seine Abilities negieren.
    // Gilt dann für den ganzen Effekt: keine Negation der Aktivierung, und auch der Abwurf unten ändert keine Ability des Gegners (Gate in `abilityEntfernungVerhindert`).
    const frei = !!sourceInfo.telekinesis;   // kein echter Auslöser: nichts zu negieren
    const gesegnet = !frei && await engine.blessingAbilitySchutz(sourceInfo.activatorIdx, { source: CARD_NAME, sourceOwner: pi }, { abilityName: sourceInfo.cardName, owner: sourceInfo.heroOwner ?? sourceInfo.activatorIdx, heroIdx: sourceInfo.heroIdx, zoneSlot: sourceInfo.zoneIdx, zoneType: 'ability' });

    if (!frei) engine.log(gesegnet ? 'cybug_ladybug_blessed' : 'cybug_ladybug_negate', {
      player: ps.username,
      ability: sourceInfo.cardName,
      from: gs.players[sourceInfo.activatorIdx]?.username,
    });

    // ── Abwurf: eine Ability-Kopie irgendwo auf dem Brett ──
    const ziele = alleAbilities(engine);
    if (ziele.length > 0) {
      const gewaehlt = await engine.promptEffectTarget(pi, ziele, {
        title: CARD_NAME,
        source: CARD_NAME,
        description: 'Choose any Ability on the board — its top copy is sent to the discard pile.',
        confirmLabel: '🐞 Discard!',
        confirmClass: 'btn-danger',
        minRequired: 1,
        maxTotal: 1,
        alwaysConfirmable: false,
        cancellable: false,   // pflichtwahl: die Ability ist schon negiert, die Surprise bezahlt
      });
      const id = Array.isArray(gewaehlt) ? gewaehlt[0] : gewaehlt;
      // Nach der Abfrage neu einsammeln: zwischen Anzeige und Antwort
      // kann sich das Brett bewegt haben, und `discardAbilityTopCopy`
      // arbeitet auf Slot-Indizes.
      const eintrag = id ? alleAbilities(engine).find(z => z.id === id) : null;
      if (eintrag) {
        // Spielgestalter-Entscheidung 16.11.2026: „choose any Ability on the board“ — die Karte WÄHLT eine Ability (zielt auf die Ability, nicht auf den Helden) → Resistance blockt NICHT
        // (kein `effectOnHero`; frühere Regel W13/Q144 ersetzt). Leafagami Snake schützt weiter (`discardAbilityTopCopy`).
        const abgeworfen = await engine.discardAbilityTopCopy(eintrag, { source: CARD_NAME, sourceOwner: pi });
        if (abgeworfen) {
          engine.log('cybug_ladybug_discard', {
            player: ps.username,
            ability: eintrag.cardName,
            owner: gs.players[eintrag.owner]?.username,
          });
        }
      }
    }

    engine.sync();
    return frei ? null : { negateEffect: !gesegnet };
  },

  /**
   * CPU: der Surprise ist immer gut — negieren kostet nur eine Karte,
   * die als Treibstoff ohnehin nur dafür da ist. Ziel des Abwurfs:
   * die höchststufige Ability des Gegners; bei Gleichstand die des
   * Aktivierers, damit der Konter dort sitzt, wo er weh tut.
   */
  cpuResponse(engine, kind, payload) {
    if (kind !== 'effectTarget') return undefined;
    const cfg = payload?.config;
    if (!cfg || (cfg.source || cfg.title) !== CARD_NAME) return undefined;
    const pi = payload.playerIdx;
    const ziele = payload.validTargets || [];
    if (ziele.length === 0) return undefined;
    const fremd = ziele.filter(z => z.owner !== pi);
    const pool = fremd.length > 0 ? fremd : ziele;
    const best = require('./_ertragsbuch').bestesZiel(engine, pi, pool)?.t || pool[0];   // Ertragsbuch: von welcher Ability hat der Gegner am meisten?
    return [best.id];
  },

  hooks: {
    onCreatureDeath: async (ctx) => {
      const death = ctx.creature;
      if (!death || !ctx.card) return;
      if (death.instId !== ctx.card.id) return;
      // Kontrolle statt Seite (Styx 28.9.): „your discard pile" = Kontrolleur beim Tod.
      await recoverCybugFuel(ctx._engine, death.controller ?? death.owner, FUEL_CARD, CARD_NAME);
    },
  },
};
