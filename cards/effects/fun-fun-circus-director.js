// ═══════════════════════════════════════════
//  CARD EFFECT: "Fun-Fun Circus Director"
//  Creature (Magic Arts / Summoning Magic Lv2, Normal, 90 HP) — PP MBS
//
//  „For every 15 Applause Counters on the board, your Resource Phase
//   repeats an additional time. Whenever another "Fun-Fun Circus"
//   Creature is defeated, you may discard 1 card to move all its
//   Applause Counters to this Creature, then discard a second card to
//   add it back to your hand instead of sending it to the discard pile."
//
//  ── AUSLEGUNG ───────────────────────────────────────────────────────
//  • ① Resource Phase: `extraResourcePhases` = ⌊Brett-Summe / 15⌋, LIVE zu
//    Phasenbeginn (Engine: `_extraResourcePhases`, `case RESOURCE`). Jede
//    Wiederholung ist die volle Phase (Ziehen 1, 4 Gold, Phasenende-
//    Boni); mehrere Directors addieren sich. Nur die EIGENE Phase; eine
//    negierte Director zaehlt nicht (`isCardEffectActive`).
//  • ② „another 'Fun-Fun Circus' Creature": JEDE, auch eine des Gegners
//    (Spielgestalter 22.12.2026) — sie kommt auf die Hand des Director-
//    Spielers und gehört weiter ihrem wahren Besitzer. Haben beide Spieler
//    einen Director, wird der Kontrolleur der besiegten Creature zuerst
//    gefragt; nimmt er sie auf die Hand, wird der andere gar nicht gefragt
//    (Spielgestalter 31.12.2026).
//  • Zweistufig, jede Stufe optional und nacheinander — jede Stufe wirft ihre
//    Karte SOFORT ab (Als Vorgabe 29.9.), ohne 500-ms-Glow davor:
//      1. Abwurf 1 Karte → ALLE Applause Counter der sterbenden Creature
//         wandern auf den Director (zaehlt fuer den Elephant in der Hand
//         wie Platzieren, Als Ruling 29.9.). Auch bei 0 Countern erlaubt (Tor zu Stufe 2).
//      2. Zweiter Abwurf → die Creature kommt statt in die Ablage auf die
//         Hand (Todes-Anspruch `_deathClaim`, kein Zwischenstopp in der
//         Ablage; die Zaehler sind durch Stufe 1 schon beim Director).
//    Abbruch in Stufe 2 laesst Stufe 1 gelten.
//  • Der Abwurf ist eine KOSTE (Lernkanal `costFor`).
// ═══════════════════════════════════════════

const { boardTotal, istCircus, moveApplause, zaehler } = require('./_applause-shared');
const { anyName } = require('./_alias-name');

const CARD_NAME = 'Fun-Fun Circus Director';

/**
 * Abwurf-Kosten-Prompt: NUR die Wahl (nichts wird abgeworfen). `ausser` =
 * Handindex, der nicht mehr waehlbar ist (die schon fuer Stufe 1 gewaehlte
 * Karte). Rueckgabe `{ cardName, handIndex }` oder `null` (Abbruch/keine Karte).
 */
async function abwurfWaehlen(engine, pi, beschreibung, ausser = -1) {
  const ps = engine.gs.players[pi];
  const idxs = (ps?.hand || []).map((_, i) => i).filter(i => i !== ausser);
  if (idxs.length === 0) return null;
  const antwort = await engine.promptGeneric(pi, {
    type: 'forceDiscardCancellable',
    costFor: CARD_NAME,
    costKind: 'protect',
    title: CARD_NAME,
    description: beschreibung,
    instruction: 'Click a card in your hand to discard it.',
    eligibleIndices: idxs,
    cancellable: true,
  });
  if (!antwort || antwort.cancelled || antwort.cardName == null) return null;
  return { cardName: antwort.cardName, handIndex: antwort.handIndex };
}

/** Wirft die gewaehlte Karte ab (`opts`: `_noGlow`/`_noPace` fuer die zweite). */
async function abwerfen(engine, pi, wahl, opts = {}) {
  // ★ W74c: Boris darf diese Abwurf-KOSTEN ignorieren (je Stufe ein eigener Abwurf; sein „einmal pro Zug" gilt ohnehin nur für eine) — die Karte bleibt, die Stufe gilt als bezahlt.
  if (await engine.borisVerzicht(pi, 1, { source: CARD_NAME })) return true;
  return !!(await engine.actionDiscardHandCard(pi, wahl.cardName, wahl.handIndex, { source: CARD_NAME, ...opts }));
}

/**
 * Die ganze Reaktion EINES Directors (`pi` = sein Kontrolleur) auf den Tod von `tot`.
 * @returns {Promise<boolean>} true = aktiviert (Stufe 1 bezahlt)
 */
async function reagieren(engine, director, pi, tot, toteInst) {
  const n = zaehler(toteInst);

  // ── Stufe 1: Abwurf → Counter auf den Director ────────────────
  // Als Vorgabe 29.9.: die gewaehlte Karte wird SOFORT abgeworfen, bevor
  // die zweite Stufe beginnt. Damit es trotzdem zuegig bleibt: kein
  // 500-ms-Glow vor dem Abwurf (`_noGlow`) — der Auftritt des Directors
  // folgt direkt hinter dem Abwurf, und die zweite Frage kommt gleich danach.
  const wahl1 = await abwurfWaehlen(engine, pi,
    `${tot.name} was defeated. Discard 1 card to move its ${n} Applause Counter${n === 1 ? '' : 's'} to ${CARD_NAME}?`);
  if (!wahl1) return false;
  if (toteInst._deathClaim) return false;   // waehrend der Abfrage weggeschnappt
  if (!(await abwerfen(engine, pi, wahl1, { _noGlow: true }))) return false;
  await engine.showTriggeredEffect(CARD_NAME, { playerIdx: pi, source: `director:${tot.instId}` });
  const bewegt = moveApplause(engine, toteInst, director);
  engine.log('director_move_applause', {
    player: engine.gs.players[pi]?.username, from: tot.name, moved: bewegt,
  });

  // ── Stufe 2: zweiter Abwurf → zurueck auf die Hand ────────────
  if (toteInst._deathClaim || engine.kehrtNachTodZurueck(toteInst) || !engine.todesanspruchAufHand(pi, toteInst)) return true;   // kehrt sie ohnehin aufs Brett zurück, geht sie nicht auf die Hand
  const wahl2 = await abwurfWaehlen(engine, pi,
    `Discard a second card to add ${tot.name} back to your hand instead of sending it to the discard pile?`);
  if (!wahl2 || toteInst._deathClaim) return true;
  if (!(await abwerfen(engine, pi, wahl2, { _noGlow: true }))) return true;
  toteInst._deathClaim = { to: 'hand', name: tot.name, owner: pi, by: CARD_NAME };
  engine.log('director_to_hand', { player: engine.gs.players[pi]?.username, creature: tot.name });
  return true;
}

module.exports = {
  activeIn: ['support'],

  // ① Zusaetzliche Resource Phasen — Engine liest das je Spielerzug.
  extraResourcePhases(engine) {
    return Math.floor(boardTotal(engine) / 15);
  },

  // CPU: kostenlose Aufwertung — Abwurf-Prompts vom Lernkanal, sonst ja.
  cpuResponse(engine, kind, promptData) {
    if (kind === 'generic' && promptData?.type === 'confirm') return { confirmed: true };
    return undefined;
  },

  hooks: {
    onCreatureDeathClaim: async (ctx) => {
      const engine = ctx._engine;
      const director = ctx.card;
      if (!director || director.zone !== 'support' || engine.istTodgeweiht(director)) return;   // fällt er im selben Schlag, reagiert er nicht (Entscheidung 62), gleich in welcher Zone er liegt
      const tot = ctx.creature;
      if (!tot || tot.instId === director.id) return;
      if (tot._directorGefragt) return;                         // ein anderer Director hat die Runde schon gemacht
      if (!anyName(tot, (n) => istCircus(engine, n))) return;   // Todesdatensatz trägt `zusatzName`
      const toteInst = engine.cardInstances.find(c => c.id === tot.instId);
      if (!toteInst || toteInst._deathClaim) return;           // Anspruch schon vergeben
      tot._directorGefragt = true;

      // Alle Directors in EINER Runde: zuerst fragt der Spieler, der die besiegte Creature kontrollierte. Nimmt er sie auf die Hand, bekommt der andere keine Gelegenheit
      // mehr (Spielgestalter 31.12.2026); lehnt er ab oder nimmt nur die Counter, darf der andere noch.
      const seite = (c) => (c.id === director.id ? ctx.cardController : null) ?? c.controller ?? c.owner;
      const directors = engine.cardInstances.filter(c => c.id === director.id
        || (c.name === CARD_NAME && c.zone === 'support' && !c.faceDown && c.id !== tot.instId && !engine.istTodgeweiht(c) && engine.isCardEffectActive(c)));
      const zuerst = tot.controller ?? tot.owner;
      const reihe = [...new Set(directors.map(seite))].sort((a, b) => (b === zuerst) - (a === zuerst));
      for (const pi of reihe) {
        for (const d of directors) {
          if (seite(d) !== pi || d.zone !== 'support' || toteInst._deathClaim) continue;
          await reagieren(engine, d, pi, tot, toteInst);
        }
        if (toteInst._deathClaim) return;
      }
    },
  },
};
