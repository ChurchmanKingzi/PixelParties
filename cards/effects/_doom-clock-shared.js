// ═══════════════════════════════════════════
//  SHARED: "Doom Clock" archetype
//
//  Gemeinsame Mechanik aller Doom-Clock-Karten:
//  Doom Counter auf einer oder ZWEI Doom Clocks.
//
//  Als Rulings (5.8.)
//  ──────────────────
//  • Es koennen ZWEI Doom Clocks gleichzeitig liegen
//    (Doom Prophecy kann sie in die GEGNERISCHE
//    Area-Zone legen).
//  • Am Rundenende legt der Zugspieler je einen
//    Counter auf JEDE offene Doom Clock.
//  • Jede Uhr zaehlt EINZELN. Zwei Uhren auf je 15
//    sind zusammen 30 Counter — das Spiel endet
//    trotzdem nicht. Erst der 20. Counter AUF EINER
//    UHR laesst den Spieler verlieren, der ihn legt.
//  • Effekte, die "a Doom Clock" ohne Spezifikation
//    sagen, lassen den Spieler WAEHLEN (Picker) oder
//    loesen automatisch fuer beide aus. Welche
//    Variante gilt, entscheidet die jeweilige Karte:
//      – Ferocious Jaguar Warrior -> Picker
//      – Archer of Teocuilatl     -> beide
//  • Die Besiegungs-Ausloesung ("first 4 times every
//    turn") zaehlt PRO ZUG INSGESAMT, ueber beide
//    Spieler, und ist je Ereignis EINE Ausloesung —
//    also ein Counter. Liegen zwei Uhren, bekommt
//    JEDE so viele Counter.
// ═══════════════════════════════════════════

const CLOCK_NAME = 'Doom Clock';
const DOOM_LIMIT = 20;
const DEFEAT_TRIGGERS_PER_TURN = 4;

/** Alle Doom Clocks auf dem Brett (beide Seiten). */
function getDoomClocks(engine) {
  return engine.cardInstances.filter(inst =>
    inst.zone === 'area' && inst.name === CLOCK_NAME,
  );
}

/** Zaehlerstand einer Uhr. */
function counterCount(inst) {
  return inst?.counters?.doom || 0;
}

/**
 * Stand in den SPIELZUSTAND spiegeln, damit der Client ihn anzeigen
 * kann. `gs.areaZones` ist nur eine Namensliste — die Zaehler leben auf
 * der Karten-INSTANZ, und die wird nicht mitgeschickt. Ohne diesen
 * Spiegel blieb die Uhr im Brett stumm (Als Befund 5.8.: "Doom Clock
 * zeigt noch keine Counter an").
 */
/** `ohne`: eine Uhr, die das Feld gerade verlässt. */
function syncDisplay(engine, ohne = null) {
  const stand = {};
  for (const c of getDoomClocks(engine)) {
    if (c === ohne) continue;
    stand[c.owner] = (stand[c.owner] || 0) + counterCount(c);
  }
  engine.gs.doomCounters = stand;
}

/** Uhren, von denen sich mindestens ein Counter nehmen laesst. */
function clocksWithCounters(engine) {
  return getDoomClocks(engine).filter(c => counterCount(c) > 0);
}

/**
 * Einen Doom Counter auf EINE Uhr legen.
 *
 * @param {object} engine
 * @param {object} clock  Area-Instanz der Uhr
 * @param {number} byPi   Wer legt ihn? Entscheidet ueber die Niederlage
 * @param {object} [opts] { sourceName }
 * @returns {Promise<boolean>} true, wenn dadurch das Spiel endete
 */
async function placeCounter(engine, clock, byPi, opts = {}) {
  if (!clock) return false;
  if (!clock.counters) clock.counters = {};
  clock.counters.doom = counterCount(clock) + 1;
  syncDisplay(engine);

  engine.log('doom_counter_placed', {
    player: engine.gs.players[byPi]?.username,
    count: clock.counters.doom,
    limit: DOOM_LIMIT,
    source: opts.sourceName || undefined,
    clockOwner: engine.gs.players[clock.owner]?.username,
  });
  // ★ v1421 (Als Vorgabe 25.9.): Totenschaedel + „+1" ueber der Uhr in
  // der Area-Zone, dazu ein Uhrzeiger-Tick (SFX `doom_tick`, ueber
  // ZONE_ANIM_SFX an den Animationstyp gebunden).
  engine._broadcastEvent('play_zone_animation', {
    type: 'doom_counter', owner: clock.owner, zoneType: 'area', heroIdx: -1, zoneSlot: -1,
    count: clock.counters.doom, duration: 1500,
  });
  engine.sync();

  // Der 20. Counter AUF DIESER UHR beendet das Spiel — SOFORT, noch bevor Zuhoerer laufen („The player that places the 20th Doom Counter … loses
  // the game"). Frueher liefen die Zuhoerer zuerst: ein Archer-Pfeil auf den 20. Counter konnte ein Ziel besiegen, der Gegner legte verschachtelt den
  // 21. Counter, dessen Pruefung zuerst griff — der Gegner verlor statt des Legers; nach dem 20. fragte der Archer zudem noch einen Pfeil ab.
  if (clock.counters.doom >= DOOM_LIMIT && !engine.istKroneNegiert(clock)) {   // negiert (Crown of The Emperor): der Counter liegt, aber niemand verliert
    // ★ Welle 9 (Al, 15.10.2026, A01-pollution-38): „Generell gewinnt zuerst ‚alle Gegner getötet', ehe man durch Doom Clock
    // verliert." Sind im selben Ereignis (z. B. die Besiegung, die selbst den 20. Counter legen lässt) die letzten Helden aller Gegner gefallen,
    // entscheidet das Heldensterben: erst die Auswertung „alle Helden besiegt" (nachholen, falls ausstehend), danach — nur wenn das
    // Spiel noch läuft — die Niederlage durch die Uhr. Ein bereits entschiedenes Spiel (gs.result / _endGameLaeuft) bleibt unberührt.
    try { await engine.checkAllHeroesDead(); } catch (err) { console.error('[Doom Clock] checkAllHeroesDead:', err.message); }
    if (engine.gs.result || engine.gs._endGameLaeuft) return true;
    const winnerIdx = engine.opponentOf(byPi);   // Gegner-Index nie hart verdrahten (CARD_API, N-Spieler) — wie Carris/Quetzahuitl
    engine.log('doom_clock_loss', {
      loser: engine.gs.players[byPi]?.username,
      winner: engine.gs.players[winnerIdx]?.username,
    });
    if (engine._fastMode || engine._inMctsSim) {
      engine.gs.result = { winnerIdx, reason: 'doom_clock' };
    } else if (engine.onGameOver) {
      engine.onGameOver(engine.room, winnerIdx, 'doom_clock');
    }
    return true;
  }

  // Zuhoerer (Archer of Teocuilatl, Swift Eagle Warrior) NACH dem Setzen, damit sie den neuen Stand sehen — nur, solange das Spiel noch laeuft.
  if (engine.gs.result || engine.gs._endGameLaeuft) return true;
  await engine.runHooks('onDoomCounterPlaced', {
    clock, byPi, count: clock.counters.doom, sourceName: opts.sourceName || null,
  });
  return false;
}

/**
 * Counter von einer Uhr entfernen.
 * @returns {number} tatsaechlich entfernte Anzahl
 */
function removeCounters(engine, clock, amount) {
  if (!clock) return 0;
  const vorhanden = counterCount(clock);
  const weg = Math.max(0, Math.min(amount, vorhanden));
  if (weg === 0) return 0;
  clock.counters.doom = vorhanden - weg;
  syncDisplay(engine);
  engine.log('doom_counter_removed', {
    amount: weg, remaining: clock.counters.doom,
    clockOwner: engine.gs.players[clock.owner]?.username,
  });
  engine.sync();
  return weg;
}

/**
 * Uhr auswaehlen lassen, wenn mehrere in Frage kommen.
 * Bei genau einer wird sie ohne Rueckfrage genommen, bei keiner `null`.
 *
 * @param {Array} kandidaten Uhren, die in Frage kommen
 */
async function pickClock(engine, pi, kandidaten, opts = {}) {
  if (!kandidaten || kandidaten.length === 0) return null;
  if (kandidaten.length === 1) return kandidaten[0];

  // VERTRAG: optionPicker nimmt `{ id, label, description, color }`
  // und liefert `{ optionId }` zurueck — NICHT `{ value }`. Mit dem
  // falschen Feld kam `undefined` heraus und pflanzte sich als NaN
  // durch die Zaehler fort (Als Befund 5.8.: "NAN Schaden").
  const optionen = kandidaten.map((c, i) => ({
    id: String(i),
    label: `${CLOCK_NAME} (${engine.gs.players[c.owner]?.username})`,
    description: `${counterCount(c)} Doom Counters`,
    color: '#e04040',
  }));
  const wahl = await engine.promptGeneric(pi, {
    type: 'optionPicker',
    title: opts.title || CLOCK_NAME,
    message: opts.message || 'Which Doom Clock?',
    options: optionen,
    cancellable: !!opts.cancellable,
  });
  if (wahl?.optionId == null) return null;
  const idx = Number(wahl.optionId);
  return Number.isInteger(idx) ? (kandidaten[idx] ?? null) : null;
}

module.exports = {
  syncDisplay,
  CLOCK_NAME,
  DOOM_LIMIT,
  DEFEAT_TRIGGERS_PER_TURN,
  getDoomClocks,
  clocksWithCounters,
  counterCount,
  placeCounter,
  removeCounters,
  pickClock,
};
