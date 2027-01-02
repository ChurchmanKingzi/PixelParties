// ═══════════════════════════════════════════
//  CARD EFFECT: "Monster in a Bottle"
//  Potion — Choose a level 3 or lower Creature from your hand or discard pile and immediately summon it as an additional Action.
//
//  Eine ganz normale Beschwörung (Stufe, Schule, handlungsfähiger Hero, eigene Bedingungen und Kosten der Creature), nur als ZUSATZAKTION: gesperrt, solange keine
//  Aktion oder Zusatzaktion möglich ist (Overflowing Chalice, Duigno, Mission), und als Aktion gemeldet (Flashbang, Bleed …). Wirker ist jeder Hero, den der Spieler
//  KONTROLLIERT (übernommene ja, abgegebene nein). Zonen, Kosten, Ketten-Fenster (Off Duty) und Hooks laufen über `summonFromPile`.
//  Die Potion wird danach wie üblich gelöscht.
// ═══════════════════════════════════════════

const { isSummonablePileCreature } = require('./_hooks');
const { ablageAusgangGesperrt } = require('./_pfad-shared');
const { eligibleSummonZones, kopieFuerHeld } = require('./_summon-eligibility');
const { loadCardEffect } = require('./_loader');

const CARD_NAME = 'Monster in a Bottle';
const MAX_LEVEL = 3;

/** Alle Plätze, auf die `pi` diese Creature aus `source` jetzt als Zusatzaktion beschwören kann (geteilte Alice-Zonen zuerst). */
function zonenFuer(engine, pi, name, source) {
  return eligibleSummonZones(engine, pi, name, { nachKontrolle: true, ...(source === 'discard' ? { levelOpts: { pileSide: 'discard' } } : {}) })
    .filter(z => engine.isCreatureSummonable(name, z.owner ?? pi, z.heroIdx, { beschwoerer: pi })
      && engine.beschwoerpreisZahlbar(z.owner ?? pi, z.heroIdx, source === 'hand' ? name : null, { durch: CARD_NAME }));   // Santa Klaus: die Potion selbst ist keine Reserve
}

/** Wählbare Creatures aus Hand und Ablage, je Name und Quelle ein Eintrag. */
function kandidaten(engine, pi) {
  const gs = engine.gs;
  const ps = gs.players[pi];
  if (!ps) return [];
  const db = engine._getCardDB();
  const gesperrt = gs.summonBlocked || [];
  const out = [];
  const sammle = (liste, source) => {
    for (const name of new Set(liste)) {
      const cd = db[name];
      if (!cd || !isSummonablePileCreature(cd) || gesperrt.includes(name)) continue;
      if (engine.effectiveCardLevel(cd, pi, source === 'discard' ? { pileSide: 'discard' } : {}) > MAX_LEVEL) continue;
      if (loadCardEffect(name)?.summonOnlyViaOwnEffect) continue;   // „cannot be summoned, except with its own effect“ (Elven Rider)
      if (source === 'discard' && !engine.darfAusAblageAufsFeld(name)) continue;   // v1389
      if (zonenFuer(engine, pi, name, source).length > 0) out.push({ name, source });
    }
  };
  sammle(engine.handUndVorratPlaetze(pi).map(k => k.name), 'hand');   // auch Crestinas Vorrat; ohne Karten unter der Hand-Spielsperre
  // Spielgestalter-Entscheidung 18.11.2026 (ein gesperrter Weg ist nicht wählbar, `_pfad-shared.js`): unter der Stab-Sperre und Knight of Kings [B] bleibt nur die Hand.
  if (!ablageAusgangGesperrt(engine, pi)) sammle(ps.discardPile || [], 'discard');
  return out;
}

module.exports = {
  // v834: NUR Beschwoerung (aus Hand ODER Ablage): unter `ps.summonLocked` nicht aktivierbar.
  blockedBySummonLock: true,
  // v826: NICHT "nur Stapel-Bewegung" (auch aus der HAND spielbar); die Auto-Erkennung
  // des Loaders wuerde sonst unter Knight of Kings [B] die ganze Karte sperren.
  blockedByPileLock: false,
  isPotion: true,
  // W64b: kein `deferBroadcast` mehr — der Auftritt kommt zentral, nach Kreatur, Zone und Kosten (`summonFromPile`).

  canActivate(gs, pi, engine) {
    if (!engine || gs.players[pi]?.summonLocked) return false;
    return kandidaten(engine, pi).length > 0;
  },

  resolve: async (engine, pi) => {
    const ps = engine.gs.players[pi];
    if (!ps || ps.summonLocked) return { cancelled: true };

    const gescheitert = new Map();   // dreimal gescheiterte Wahl fällt heraus (sonst wählt die CPU sie endlos)
    while (true) {
      // je Runde neu: eine abgebrochene Kosten- oder Zonenwahl führt zurück zur Kreaturenwahl
      const karten = kandidaten(engine, pi).filter(k => (gescheitert.get(`${k.source}:${k.name}`) || 0) < 3);
      if (karten.length === 0) return { cancelled: true };
      const wahl = await engine.promptGeneric(pi, {
        type: 'cardGallery',
        cards: karten,
        title: CARD_NAME,
        description: 'Choose a Lv 3 or lower Creature to summon.',
        cancellable: true,
      });
      if (!wahl || wahl.cancelled) return { cancelled: true };
      // ★ v1364 (Als Befund): die Quelle kommt aus der WAHL — dieselbe Creature kann in Hand UND Ablage liegen.
      const gewaehlt = karten.find(k => k.name === wahl.cardName && k.source === wahl.source) || karten.find(k => k.name === wahl.cardName);
      if (!gewaehlt) return { cancelled: true };
      const { name, source } = gewaehlt;

      const zonen = zonenFuer(engine, pi, name, source);
      const antwort = await engine.promptGeneric(pi, {
        type: 'zonePick',
        zones: zonen,
        title: CARD_NAME,
        _cpuKreatur: name,   // CPU-Platzierungsregel (`zonenNachPlatzRegel` in _cpu.js)
        description: `Summon ${name} into a Support Zone.`,
        cancellable: true,
      });
      if (!antwort || antwort.cancelled) continue;
      const ziel = zonen.find(z => z.heroIdx === antwort.heroIdx && z.slotIdx === antwort.slotIdx && (z.owner ?? pi) === (antwort.owner ?? pi))
        || zonen.find(z => z.heroIdx === antwort.heroIdx && z.slotIdx === antwort.slotIdx);
      if (!ziel) continue;

      const feld = ziel.owner ?? pi;
      const kopie = source === 'hand' ? kopieFuerHeld(engine, pi, name, ziel) : -1;   // je Handkopie eigene Stufe (Rocky Slime)
      const negiertVorher = engine._negierteBeschwoerungen || 0;
      const opts = {
        source: CARD_NAME, alsZusatzaktion: true, hookExtras: { _isNormalSummon: false },
        ...(kopie >= 0 ? { handIdx: kopie } : {}),
        ...(feld !== pi ? { heldSeite: feld } : {}),
      };
      const inst = source === 'hand' && !ps.hand.includes(name)
        ? await engine.summonFromCreation(pi, name, ziel.heroIdx, ziel.slotIdx, opts)
        : await engine.summonFromPile(pi, source, name, ziel.heroIdx, ziel.slotIdx, opts);
      if (inst) {
        if (inst.zone === 'support') engine._broadcastEvent('play_zone_animation', { type: 'deep_sea_bubbles', owner: engine.physicalSide(inst), heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot });
        engine.sync();
        return;
      }
      if ((engine._negierteBeschwoerungen || 0) !== negiertVorher) return;   // negiert (Off Duty …): die Karte ist gespielt, die Creature liegt schon an ihrem Ziel
      // sonst: Kosten abgebrochen, nichts verändert → neue Wahl
      gescheitert.set(`${source}:${name}`, (gescheitert.get(`${source}:${name}`) || 0) + 1);
    }
  },
};
