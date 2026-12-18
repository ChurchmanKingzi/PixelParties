'use strict';
// ═══════════════════════════════════════════
//  GETEILTER BAUSTEIN: das LOCH des von Rick „eingebuddelten" Helden (Rick, the Trigger Happy Undertaker)
//
//  Solange ein von Rick geopferter Held WEGEN Ricks Vormerkung tot ist (`rick._rickRevive` nennt ihn, er liegt), trägt er `hero._rickGrab = true` — reine Anzeige-Marke: der Client zeigt an
//  seiner Stelle ein Loch statt der Funken der gefallenen Helden (`PpRickLoch`, app-fx-37.jsx). Bei jedem `sync()` nachgezogen (wie `_undead-life-shared`): lebt der Held wieder (Rick-
//  Wiederbelebung oder anderer Weg) oder gilt keine Vormerkung mehr (Rick besiegt → der Held wird nicht wiederbelebt), verschwindet das Loch von selbst.
//  Gesetzt wird die Marke vom Skript VOR dem Opfer (damit der Client nie die Funken sieht; die Vormerkung folgt gleich danach), `abgleichen` räumt sie ab, wenn sie keinen Grund mehr hat. Der Held lebt zu diesem Zeitpunkt noch — `_rickGrabTot` merkt, ob er schon einmal gefallen war.
// ═══════════════════════════════════════════

function abgleichen(engine) {
  const gs = engine.gs;
  if (!gs?.players) return;
  // Alle Vormerkungen aller Helden: "seite:idx" → ja
  const vorgemerkt = new Set();
  for (const ps of gs.players) for (const h of (ps?.heroes || [])) {
    if (Array.isArray(h?._rickRevive)) for (const e of h._rickRevive) vorgemerkt.add(`${e.seite}:${e.idx}`);
  }
  gs.players.forEach((ps, pi) => (ps?.heroes || []).forEach((h, hi) => {
    if (!h || !h._rickGrab) return;
    if (!vorgemerkt.has(`${pi}:${hi}`)) { delete h._rickGrab; delete h._rickGrabTot; return; }   // keine Vormerkung mehr (Rick besiegt, abgearbeitet): kein Loch  // engine-direkt-ok: reine Anzeige-Marke
    if (h.hp <= 0) h._rickGrabTot = true;                                                          // engine-direkt-ok: reine Anzeige-Marke — war schon einmal tot
    else if (h._rickGrabTot) { delete h._rickGrab; delete h._rickGrabTot; }                        // war tot, lebt wieder (anderer Weg): kein Loch  // engine-direkt-ok: reine Anzeige-Marke
  }));
}

module.exports = { abgleichen };
