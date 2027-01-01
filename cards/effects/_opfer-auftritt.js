'use strict';
// ═════════════════════════════════════════════════════════════════
//  Opfer-Auftritt: Beschwörungen, für die Creatures geopfert wurden (Black-Thorn Dragon, Blue-Ice Dragon, Foresta, White Dragoneer …), kündigen sich mit einer Comic-Tafel an
//  (Spielgestalter 31.12.2026; Bild: public/app-fx-153.jsx, Vorlage: Folge 5 der Videoserie).
//
//  Welche Beschwörungen das sind, entscheidet KEINE Kartenliste, sondern der Vertrag `_tributePaid` (derselbe, auf den Rubin, the Dragoneer Champion hört): der Tribut-Stempel, den die
//  Engine beim echten Opfer während der Kostenzahlung setzt, bzw. `hookExtras._tributePaid` bei Karten, die erst opfern und dann beschwören. Neue Karten müssen dafür nichts tun.
//
//    `zeigen(engine, karte, spieler, hookExtras)`   nach der Kostenzahlung, VOR der Landung (`_runBeforeSummon`, `summonCreatureWithHooks`, `actionPlaceCreature`)
//        Karten, die sich selbst aufs Brett legen, rufen es direkt davor (Suspicious Monster, Teocuilatl-Tausch, Loyal Rottweiler; `{ _tributePaid: true, _opferNamen: [Name] }`)
//    `nachholen(engine, hook, ctx)`                 Netz für alle übrigen Wege: beim Betreten, falls noch nicht gezeigt
//
//  Ereignis `play_sacrifice_summon` { owner, cardName, opfer: [Namen] }. Je Beschwörung genau einmal; in Simulationen nie.
// ═════════════════════════════════════════════════════════════════
const DAUER_MS = 1300;      // so lange wartet die Landung; die Tafel geht dann gerade zu (1500 ms)
const GILT_MS = 15000;      // so lange zählt eine gezeigte Tafel für ihre Beschwörung (Reaktionsfenster zwischen Tafel und Betreten)

const still = (engine) => engine._aborted || engine._fastMode || engine._inMctsSim;

async function senden(engine, cardName, playerIdx, opfer) {
  engine._broadcastEvent('play_sacrifice_summon', { owner: playerIdx, cardName, opfer: (opfer || []).filter(Boolean) });
  await engine._delay(DAUER_MS);
}

async function zeigen(engine, cardName, playerIdx, hookExtras = null) {
  if (still(engine)) return;
  const turn = engine.gs?.turn;
  const stempel = (engine._pendingTributeSummons || []).find(s => s.turn === turn && s.cardName === cardName && s.playerIdx === playerIdx);
  if (!stempel && !(hookExtras && hookExtras._tributePaid)) return;
  const jetzt = Date.now();
  const liste = engine._opferTafeln = (engine._opferTafeln || []).filter(q => jetzt - q.t < GILT_MS);
  if (liste.some(q => q.cardName === cardName)) return;   // für diese Beschwörung schon gezeigt
  liste.push({ cardName, t: jetzt });
  await senden(engine, cardName, playerIdx, stempel?.opfer || hookExtras?._opferNamen);
}

async function nachholen(engine, hookName, hookCtx) {
  if (!hookCtx._tributePaid || still(engine)) return;
  const inst = hookName === 'onPlay' ? hookCtx.playedCard : hookCtx.enteringCard;
  if (!inst || inst.zone !== 'support') return;
  const fertig = engine._opferTafelFertig || (engine._opferTafelFertig = new (require('./_gedaechtnis').Merker)());
  if (fertig.has(inst)) return;
  fertig.add(inst);
  const jetzt = Date.now(), liste = engine._opferTafeln || [];
  const i = liste.findIndex(q => q.cardName === inst.name && jetzt - q.t < GILT_MS);
  if (i >= 0) { liste.splice(i, 1); return; }
  await senden(engine, inst.name, inst.controller ?? inst.owner, null);
}

module.exports = { zeigen, nachholen, DAUER_MS };
