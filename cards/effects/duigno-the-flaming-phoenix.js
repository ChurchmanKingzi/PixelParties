// ═══════════════════════════════════════════
//  CARD EFFECT: „Duigno, the Flaming Phoenix"
//  Creature (Summoning Magic Lv 2, 100 HP, PP CROSS)
//
//  „While you control this Creature, you may perform a second Action
//   during each of your Action Phases, but if you do, you cannot
//   perform any other additional Actions during your turn."
//
//  BAUART
//  ──────
//  • Die Zweitaktion kommt aus `_second-action-shared` — dasselbe
//    Gespann, das Soul Shard Ba und Giga Steroids benutzen. Es bringt
//    Anbieter-Registrierung, Helden-Abzeichen, den Riegel gegen das
//    vorzeitige Phasenende (`_preventPhaseAdvance`), das Verpuffen bei
//    fremd verbrauchter zweiter Aktion und das Aufraeumen am
//    Phasenende mit.
//
//  • ★ DAUERWIRKUNG, NICHT EINMALIG: „during EACH of your Action
//    Phases". Der Zuschlag wird deshalb an zwei Stellen gesetzt —
//    beim Beschwoeren (Duigno kommt selbst in der Action Phase aufs
//    Brett, der Zuschlag muss noch im selben Zug greifen) und zu Beginn
//    JEDER eigenen Action Phase. `secondActionGrant` ist idempotent,
//    ein doppelter Aufruf kostet nichts.
//
//  • `heroRestricted: false`: der Text bindet die zweite Aktion an
//    keinen Helden — sie darf mit jedem ausgefuehrt werden.
//
//  • ★ NUR DIE ZWEITE AKTION DER ACTION PHASE (Spielgestalter 14.12.2026,
//    ersetzt die Zug-Zaehlung vom 12.9.): „Die "second Action" gibt NUR
//    einen Bonus, wenn seit Beginn der Action Phase *erst* die "echte"
//    Main-Action […] genutzt wird - und dann sofort als nächstes *noch*
//    so eine "nicht anders bezahlte" Action ausgelöst wird. Diese
//    "zweite Main-Action" wird von Duigno, Zhigao und co abgedeckt."
//    Gezaehlt wird ab Beginn der Action Phase, freie und zusaetzliche
//    Aktionen eingeschlossen; Main-Phase-Aktionen zaehlen nicht mehr.
//    Dieselbe Regel wie fuer alle Zweitaktions-Karten:
//    `engine.zweiteAktionOffen` (Engine, `_isSecondActionGrantAvailable`),
//    Halten/Verpuffen im gemeinsamen `onAnyActionResolved`.
//
//  • ★ DER PREIS. „if you do, you cannot perform any OTHER additional
//    Actions during your turn" — sobald DUIGNOS Zuschlag eingeloest
//    ist, sind alle uebrigen Zusatzaktionen fuer den Rest des Zuges
//    zu. Dafuer gibt es jetzt den Engine-Vertrag
//    `additionalActionsLocked` (v965): ein Rundenstempel am Spieler,
//    gelesen an den beiden Stellen, durch die JEDE Suche nach einem
//    Zusatzaktions-Anbieter laeuft. Client-Ausgrauung und
//    Server-Pruefung teilen sich damit dieselbe Antwort.
//    Die Sperre gilt NUR in diese Richtung: wer zuerst eine andere
//    Zusatzaktion nimmt, darf Duignos zweite Aktion danach trotzdem
//    noch — der Text verbietet nur das Umgekehrte.
//    Die regulaere Zug-Aktion bleibt unberuehrt; gesperrt sind
//    ausschliesslich ZUSATZaktionen.
//
//  • ★ Als Ruling (Al 26.10.): Duigno × Mission of the Light Brigade.
//    Mission als erste Aktion + Duigno auf dem Brett = nur EINE
//    Zusatzaktion. Duigno blockiert fremde Zusatzaktionen, Mission
//    gewaehrt also keine, verbraucht nur die erste Aktion, und uebrig
//    bleibt Duignos eigene zweite Aktion. Die Sperre nach der ersten
//    Zusatzaktion (Missions zweite bleibt zu) ist GEWOLLT, kein Fehler.
// ═══════════════════════════════════════════

const { secondActionGrant, secondActionHooks, isSecondActionGrant } = require('./_second-action-shared');

const CARD_NAME = 'Duigno, the Flaming Phoenix';
const AKTIONSPHASE = 3;

/** Zuschlag setzen, wenn Duigno auf dem Brett liegt und der Zug meiner ist. */
async function zuschlagSetzen(ctx) {
  const engine = ctx._engine;
  const inst = ctx.card;
  if (!inst || inst.zone !== 'support') return;
  const pi = ctx.cardOwner;
  if (engine.gs.activePlayer !== pi) return;
  await secondActionGrant(ctx, {
    sourceLabel: CARD_NAME,
    heroRestricted: false,          // „a second Action", an keinen Helden gebunden
    animationType: 'flame_strike',
  });
}

module.exports = {
  // Jungle Moat (`_jungle-shared.js`): das `onPlay` dieser Creature stempelt nur eine DAUERWIRKUNG und ist kein Einsatz-Effekt — Moat verschiebt es nicht auf den Tod.
  moatIgnoriert: true,
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'flame_strike' }, impactMs: 260,
  },

  activeIn: ['support'],
  // Engine liest das fuer Zusatz-Casts, die WAEHREND der zweiten Aktion laufen (Chaos-Diamond).
  sperrtZusatzaktionenNachVerbrauch: true,

  hooks: {
    // Lebenszyklus des Zuschlags (Abzeichen, Phasenriegel, Verpuffen,
    // Aufraeumen) — die eigenen Hooks unten setzen darauf auf.
    ...secondActionHooks,

    // ── Duigno kommt aufs Brett ─────────────────────────────────────
    onPlay: async (ctx) => {
      if (ctx.playedCard?.id !== ctx.card?.id) return;
      await zuschlagSetzen(ctx);
    },

    // ── Zu Beginn jeder eigenen Action Phase neu ────────────────────
    onPhaseStart: async (ctx) => {
      if (ctx.phaseIndex !== AKTIONSPHASE) return;
      await zuschlagSetzen(ctx);
    },

    // ── Der Preis: Duignos Zuschlag ist eingeloest ──────────────────
    onAdditionalActionUsed: async (ctx) => {
      const engine = ctx._engine;
      const inst = ctx.card;
      // Erst das gemeinsame Aufraeumen (Abzeichen), dann der Preis.
      await secondActionHooks.onAdditionalActionUsed(ctx);
      if (!inst || inst.name !== CARD_NAME) return;
      if (!isSecondActionGrant(engine, inst)) return;
      // Noch offene Zuschlaege an DIESER Instanz? Dann war es nicht der
      // ihre, die gerade verbraucht wurde.
      const offen = Object.entries(inst.counters?.aaGrants || {})
        .some(([, n]) => n > 0);
      if (offen) return;

      const gs = engine.gs;
      const ps = gs.players[ctx.cardOwner];
      if (!ps) return;
      if (ps._additionalActionsLockedTurn === gs.turn) return;   // schon zu
      ps._additionalActionsLockedTurn = gs.turn;
      engine.log('duigno_lockout', {
        player: ps.username, hero: ps.heroes?.[inst.heroIdx]?.name,
      });
      engine.sync();
    },
  },
};
