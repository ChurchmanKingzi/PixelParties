'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Teal Fishing Rod"
//  Artifact — Normal, Cost 5
//
//  „Choose a level 0 Creature from your discard pile that was not sent there this turn and place it into
//   the free Support Zone of any Hero you control. You can only play 1 "Teal Fishing Rod" per turn."
//
//  ── AUSLEGUNG (Schwester von Lone Survivor) ───────────────────────
//  · „level 0": EFFEKTIVES Level in der Ablage genau 0 (`pileSide: 'discard'`); Creatures ohne Level
//    (null) zaehlen nicht. Eligibilitaet wie Lone Survivor (`isPileCreature`, `darfAusAblageAufsFeld`).
//  · „not sent there this turn": Welle 12 (Q105, Al): EXAKTE Instanzverfolgung — `engine.ablageAlteEintraege(pi)` (Zeitstempel je
//    Ablage-Eintrag): waehlbar ist nur ein Eintrag, der zu Zugbeginn schon in der Ablage lag und seither nicht herausgenommen und
//    neu hineingelegt wurde (auch nicht gleichnamig). (Vorher: Namensschnappschuss wie Thep.)
//  · „place": Platzieren ist keine Beschwoerung und kostet keine Aktion, zaehlt aber als Effekt-Beschwoerung
//    (On-Summon feuert); eine bestehende Beschwoerungssperre sperrt es (`blockedBySummonLock`).
//  · „free Support Zone of any Hero you control": lebender, kontrollierter Held (auch uebernommene), freie,
//    nicht versiegelte Zone, in der die Creature liegen darf. Nach der Wahl der Creature bei mehreren Plaetzen
//    „Which Support Zone?" (abbrechbar).
//  · „1 per turn": harte Sperre je Spieler und Zug (`gs.hoptUsed['teal-fishing-rod:<pi>']`), erst nach der
//    Bestaetigung der Wahl verbraucht — ein Abbruch verbrennt sie nicht.
// ═══════════════════════════════════════════
const { isSummonablePileCreature, kreaturZonenZahl } = require('./_hooks');
const { spaltenName } = require('./_zonen-ziele-shared');
const { ablageAusgangGesperrt } = require('./_pfad-shared');

const CARD_NAME = 'Teal Fishing Rod';
const HOPT = (pi) => `teal-fishing-rod:${pi}`;
const ANGEL_MS = 2600;   // Dauer der Angel-Animation (`fishing_catch`, muss zur Client-Animation passen)

/** Level-0-Creatures der Ablage, die nicht in diesem Zug hineinkamen; entdoppelt. */
function kandidaten(engine, pi) {
  const ps = engine.gs.players[pi];
  const db = engine._getCardDB();
  // Welle 12 (Q105, Al: „Es darf nur eine Instanz geangelt werden, die zu Rundenbeginn bereits im Discard lag."): EXAKT je Ablage-Eintrag
  // (`engine.ablageAlteEintraege`, Zeitstempel je Eintrag) statt Namensnäherung — eine in diesem Zug (erneut) abgelegte Karte, auch gleichnamig,
  // ist nicht wählbar.
  const alt = engine.ablageAlteEintraege(pi);
  const zaehler = new Map();
  for (const [i, n] of (ps?.discardPile || []).entries()) {
    if (!alt[i]) continue;                                        // in diesem Zug abgelegt → nicht waehlbar
    if (!engine.darfAusAblageAufsFeld(n)) continue;               // Gigantisaur, Ifrit …
    const cd = db[n];
    if (!cd || !isSummonablePileCreature(cd)) continue;
    if (cd.level == null) continue; // stufe-ok: Kreatur, kein Spell (Kreatur aus der Ablage)
    if (engine.effectiveCardLevel(cd, pi, { pileSide: 'discard' }) !== 0) continue;
    zaehler.set(n, (zaehler.get(n) || 0) + 1);
  }
  return [...zaehler.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([name, count]) => ({ name, source: 'discard', count }));
}

/** Freie Plaetze der Helden, die `pi` kontrolliert, auf denen diese Creature liegen darf — auch gefallener und gelöschter („place“ braucht keinen Hero, Nr. 117). */
function zonenFuer(engine, pi, cardName) {
  const out = [];
  for (const { physOwner, heroIdx: hi, hero: h } of engine.heroesControlledBy(pi, { auchGeloeschte: true })) {
    if (engine.isSupportZoneLocked(physOwner, hi, { source: CARD_NAME, cardName, via: 'place' })) continue;
    if (cardName && !engine.platzierbar(cardName, pi, { seite: physOwner, heroIdx: hi, quelle: 'discard' })) continue;
    for (let si = 0; si < kreaturZonenZahl(engine.gs.players[physOwner]?.supportZones?.[hi]); si++) {
      if (engine.supportSlotBelegt(physOwner, hi, si)) continue;
      out.push({ owner: physOwner, heroIdx: hi, slotIdx: si, label: `${spaltenName(h, hi)} — Slot ${si + 1}` });
    }
  }
  // W63a (Al, 22.10.2026): mit Alice-Teilung zaehlt auch die Zone einer GLEICHNAMIGEN Creature als „free" — geteilte Zone zuerst, dann die erste leere.
  return require('./_alice-shared').mitGeteilten(engine, pi, cardName, out, { source: CARD_NAME, livingHeroesOnly: false, auchGeloeschte: true },
    z => !engine.isSupportZoneLocked(z.owner, z.heroIdx, { source: CARD_NAME, cardName, via: 'place' })
      && (!cardName || engine.platzierbar(cardName, pi, { seite: z.owner, heroIdx: z.heroIdx, quelle: 'discard' })));
}

module.exports = {
  // Spielgestalter-Entscheidung 16.11.2026: wird die gespielte Karte in der Kette NEGIERT, läuft ihr `resolve` nie — das „1 pro Zug"-Limit ist trotzdem verbraucht (Engine: `_noteFizzledPlay`).
  onFizzledPlay: ({ engine, pi }) => { engine.claimHOPT('teal-fishing-rod', pi); },

  blockedByPileLock: true,
  blockedBySummonLock: true,

  canActivate(gs, pi, engine) {
    if (!engine) return false;
    if (gs.hoptUsed?.[HOPT(pi)] === gs.turn) return false;
    const ps = gs.players[pi];
    if (!ps || ps.summonLocked) return false;
    if (ablageAusgangGesperrt(engine, pi)) return false;   // Staff of Uncontrollable Destruction & Co.: keine Karte verlässt die Ablage
    return kandidaten(engine, pi).some(k => zonenFuer(engine, pi, k.name).length > 0);
  },

  resolve: async (engine, pi) => {
    const gs = engine.gs;
    const ps = gs.players[pi];
    if (!ps) return { cancelled: true };
    if (gs.hoptUsed?.[HOPT(pi)] === gs.turn) return { cancelled: true };
    const karten = kandidaten(engine, pi).filter(k => zonenFuer(engine, pi, k.name).length > 0);
    if (karten.length === 0) return { cancelled: true };

    // ① Creature waehlen — abbrechbar, dann ist nichts verbraucht.
    const wahl = await engine.promptGeneric(pi, {
      type: 'cardGallery', title: CARD_NAME, source: CARD_NAME,
      description: 'Choose a level 0 Creature from your discard pile (not sent there this turn) to place.',
      cards: karten, confirmLabel: '🎣 Reel it in!', cancellable: true,
    });
    if (!wahl || wahl.cancelled || !wahl.cardName) return { cancelled: true };
    const gewaehlt = wahl.cardName;
    if (!karten.some(k => k.name === gewaehlt)) return { cancelled: true };

    // ② Platz waehlen (bei nur einem ohne Rueckfrage).
    const zonen = zonenFuer(engine, pi, gewaehlt);
    if (zonen.length === 0) return { cancelled: true };
    let ziel = zonen[0];
    if (zonen.length > 1) {
      const z = await engine.promptGeneric(pi, {
        type: 'zonePick', title: CARD_NAME, source: CARD_NAME,
        description: `Place ${gewaehlt} into which Support Zone?`,
        zones: zonen, cancellable: true,
      });
      if (!z || z.cancelled) return { cancelled: true };
      const gleich = q => q.heroIdx === z.heroIdx && q.slotIdx === z.slotIdx;
      ziel = zonen.find(q => gleich(q) && q.owner === (z.owner ?? pi))
        || (z.owner == null ? zonen.find(gleich) : null) || null;
      if (!ziel) return { cancelled: true };
    }

    const hookExtras = await engine.platzKosten(gewaehlt, ziel.owner, ziel.heroIdx, ziel.slotIdx, pi, CARD_NAME, { quelle: 'discard' });   // Pflicht-Kosten der Creature gelten normal; Abbruch = Karte unverbraucht
    if (!hookExtras) return { cancelled: true };

    // Die Wahl steht → die Sperre „1 pro Zug" ist ab jetzt verbraucht.
    if (!gs.hoptUsed) gs.hoptUsed = {};
    gs.hoptUsed[HOPT(pi)] = gs.turn;

    // ③ Die Creature wird aus der Ablage „geangelt": Haken packt sie, sie pendelt an der Schnur und wird in die Zone
    // abgeseilt (`fishing_catch`, ~2,6 s). Der Standardflug entfaellt (`skipPileTransfer`); gelegt wird erst, wenn
    // die Animation die Zone erreicht hat.
    engine._broadcastEvent('fishing_catch', {
      owner: pi, cardName: gewaehlt, toOwner: ziel.owner, toHeroIdx: ziel.heroIdx, toSlotIdx: ziel.slotIdx, durationMs: ANGEL_MS,
    });
    await engine._delay(ANGEL_MS);
    // Platzieren ueber die Stapel-Schicht (Sperren, Lethe-Stempel, On-Summon-Hooks).
    const res = await engine.placeFromPile(pi, 'discard', gewaehlt, ziel.heroIdx, ziel.slotIdx, {
      source: CARD_NAME,
      heldSeite: ziel.owner,
      placeOpts: { skipPileTransfer: true, hookExtras },
    });
    if (!res) {
      engine.log('teal_fishing_rod_fizzle', { player: ps.username, card: gewaehlt });
      await engine.zeigeFizzle(CARD_NAME, { playerIdx: pi, grund: 'place_refused' });
      return true;   // gespielt, aber verpufft (Sperre zwischen Pruefung und Platz)
    }
    engine.log('teal_fishing_rod', {
      player: ps.username, card: CARD_NAME, target: gewaehlt,
      hero: gs.players[ziel.owner]?.heroes?.[ziel.heroIdx]?.name || null,
    });
    engine.sync();
    return true;
  },

  // CPU: die Creature mit den meisten HP.
  cpuResponse(engine, kind, p) {
    if (kind !== 'generic' || p?.title !== CARD_NAME || p?.type !== 'cardGallery') return undefined;
    const db = engine._getCardDB();
    let best = null, bestWert = -Infinity;
    for (const c of (p.cards || [])) {
      const wert = (db[c.name]?.hp || 0) + (db[c.name]?.atk || 0);
      if (wert > bestWert) { bestWert = wert; best = c; }
    }
    return best ? { cardName: best.name, source: best.source } : undefined;
  },
};
