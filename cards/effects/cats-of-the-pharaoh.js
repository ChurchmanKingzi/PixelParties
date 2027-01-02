// ═══════════════════════════════════════════
//  CARD EFFECT: „Cats of the Pharaoh"
//  Creature (Normal, Summoning Magic Lv1, 10 HP)
//
//  "At the start of your turn, if you control no Creatures, you may
//   summon this Creature from your discard pile as an additional
//   Action, but if you do, you cannot search or add cards to your hand
//   for the rest of the turn afterwards (but you can still draw)."
//
//  ── DIE NEUE SPERRE ───────────────────────────────────────────────
//  „you cannot search or add cards to your hand … (but you can still
//   draw)" war die einzige Kombination, die es noch nicht gab:
//
//    `handLocked`   — sperrt ALLES: Draws UND Suchen/Adds
//    `drawLocked`   — sperrt NUR Draws (Sacred Jewel)
//    `searchLocked` — sperrt NUR Suchen und Adds  ← NEU (v1068)
//
//  Der Riegel sitzt in `_engine.js#_isSearchBlocked` und deckt alle
//  fuenf Tore ab, an denen eine Karte auf die Hand gelangt. Die Karte
//  selbst setzt nur das Flag.
//
//  ★ DER ABLAGESTAPEL BLEIBT OFFEN. `searchLocked` sperrt Deck-Suche
//  und Adds; erst die staerkere Stufe `searchLockedIncludesDiscard`
//  nimmt auch den Ablagestapel dazu — die braucht „Siege" (Al 14.9.).
//  Cats setzt deshalb bewusst nur die erste Stufe.
//
//  ── „AT THE START OF YOUR TURN" AUS DER ABLAGE ────────────────────
//  Die Karte lauscht also aus dem ABLAGESTAPEL heraus (`activeIn`
//  enthaelt 'discard') — sonst feuert der Hook dort gar nicht.
//
//  ── „IF YOU CONTROL NO CREATURES" ─────────────────────────────────
//  Gezaehlt wird ueber `controller`, nicht `owner`: eine per
//  Cross-Side-Platzierung in der Gegnerspalte liegende eigene Kreatur
//  zaehlt mit, eine uebernommene fremde ebenfalls. Verdeckte
//  Surprises sind keine Kreaturen im Spiel und zaehlen nicht.
//
//  ── „AS AN ADDITIONAL ACTION" ─────────────────────────────────────
//  Die Beschwoerung laeuft ausserhalb der Action Phase (Rundenbeginn)
//  und kostet daher keine regulaere Aktion, IST aber eine Zusatzaktion
//  des beschwoerenden Heroes (`alsZusatzaktion`). `_isNormalSummon:
//  false` haelt sie aus der Normalbeschwoerungs-Grenze heraus.
// ═══════════════════════════════════════════

const { canHeroSummon } = require('./_summon-eligibility');
const { hasCardType, kreaturZonenZahl } = require('./_hooks');

const CARD_NAME = 'Cats of the Pharaoh';

/** Kontrolliert `pi` gerade irgendeine Kreatur auf dem Brett? */
function kontrolliertKreaturen(engine, pi) {
  const cardDB = engine._getCardDB();
  for (const inst of engine.creaturesMitHeld()) {
    if (inst.zone !== 'support') continue;
    if (inst.faceDown) continue;                       // verdeckte Surprise
    if ((inst.controller ?? inst.owner) !== pi) continue;
    const cd = engine.getEffectiveCardData(inst) || cardDB[inst.name];
    if (!cd) continue;
    if (!hasCardType(cd, 'Creature')) continue;   // W16d (C01-17): Kreatur-Tokens und Artifact Creatures sind Creatures (CARD_API: Dominance-Ruling)
    return true;
  }
  return false;
}

/** Freie Support-Zonen, in die `pi` beschwoeren darf. */
function freieZonen(engine, pi) {
  const out = [];
  // Kontrolle statt Seite (Styx 28.9.): alle Helden, die `pi` kontrolliert
  // — auch uebernommene der Gegenspalte (Zone traegt dann `owner`).
  for (const { physOwner, heroIdx: hi, hero } of engine.heroesControlledBy(pi)) {
    if (!hero?.name || hero.hp <= 0) continue;
    // Das Surprise-Gate kennt nur die eigene Spalte; die geteilte Beschwörungsprüfung (Stufe, Handlungsunfähigkeit, Aktionssperren) gilt überall.
    if (physOwner === pi && !engine._canHeroActivateSurprise(pi, hi, CARD_NAME)) continue;
    if (!canHeroSummon(engine, pi, hi, engine._getCardDB()[CARD_NAME], { alsAktion: true, physOwner, quelle: 'discard' })) continue;
    const sz = engine.gs.players[physOwner]?.supportZones?.[hi] || [];
    for (let zi = 0; zi < kreaturZonenZahl(sz); zi++) {
      if ((sz[zi] || []).length === 0) {
        out.push({
          ...(physOwner !== pi ? { owner: physOwner } : {}),
          heroIdx: hi, slotIdx: zi, label: `${hero.name} — Support ${zi + 1}`,
        });
      }
    }
  }
  return out;
}

module.exports = {
  cpuMeta: {
    /** Wirkt aus der Ablage heraus: die erste Kopie will dort liegen. */
    abwurfGewollt: (engine, pi) => !(engine.gs.players[pi].discardPile || []).includes(CARD_NAME) && !kontrolliertKreaturen(engine, pi),
  },
  // ★ 'discard' ist Pflicht — ohne sie feuert `onTurnStart` aus dem
  // Ablagestapel heraus gar nicht.
  // COST-DISCARD-CHANNEL: n/a — die Karte wirft nichts als Kosten ab; der
  // Waechter schlaegt auf das Wort „discard pile" (Herkunft der
  // Beschwoerung) an, nicht auf einen Abwurf (v1147).
  activeIn: ['hand', 'support', 'discard'],

  hooks: {
    onTurnStart: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const inst = ctx.card;
      if (!inst || inst.zone !== 'discard') return;

      const pi = inst.owner;
      if (gs.activePlayer !== pi) return;              // „your turn"
      const ps = gs.players[pi];
      if (!ps) return;
      if (!(ps.discardPile || []).includes(CARD_NAME)) return;
      if (require('./_pfad-shared').ablageAusgangGesperrt(engine, pi)) return;   // Knight of Kings [B] & Co.: sie käme nicht aus der Ablage

      // „if you control no Creatures"
      if (kontrolliertKreaturen(engine, pi)) return;

      const zonen = freieZonen(engine, pi);
      if (zonen.length === 0) return;                  // nirgends Platz

      const ja = await engine.promptGeneric(pi, {
        type: 'confirm',
        title: CARD_NAME,
        showCard: CARD_NAME,
        message: `Summon ${CARD_NAME} from your discard pile? You will not be able to search or add cards to your hand for the rest of this turn (drawing still works).`,
        confirmLabel: '🐈 Summon!',
        cancelLabel: 'No',
        cancellable: true,
      });
      if (!ja) return;

      // Nach dem Prompt neu pruefen — waehrend der Spieler ueberlegt,
      // kann sich das Brett geaendert haben (Kettenreaktionen).
      if (!(ps.discardPile || []).includes(CARD_NAME)) return;
      if (kontrolliertKreaturen(engine, pi)) return;
      const zonenJetzt = freieZonen(engine, pi);
      if (zonenJetzt.length === 0) return;

      let ziel = zonenJetzt[0];
      if (zonenJetzt.length > 1) {
        const wahl = await engine.promptGeneric(pi, {
          type: 'zonePick',
          title: CARD_NAME,
          description: `Summon ${CARD_NAME} into which Support Zone?`,
          zones: zonenJetzt,
          cancellable: true,
        });
        if (!wahl || wahl.cancelled) return;
        // Antwort ohne `owner` = eigene Seite; sonst die einzige passende.
        ziel = zonenJetzt.find(z => (z.owner ?? pi) === (wahl.owner ?? pi)
            && z.heroIdx === wahl.heroIdx && z.slotIdx === wahl.slotIdx)
          || zonenJetzt.find(z => z.heroIdx === wahl.heroIdx && z.slotIdx === wahl.slotIdx);
        if (!ziel) return;
      }
      const seite = ziel.owner ?? pi;   // Kontrolle statt Seite (Styx 28.9.)

      // Stapel-Schicht (v820): die Karte ueber `takeFromPile` entnehmen,
      // nie per splice.
      // v1389: über die EINE Ablage-Stelle (summonFromDiscard); lehnt ein
      // Gatter ab, liegt die Karte danach wieder in der Ablage.
      const negiertVorher = engine._negierteBeschwoerungen || 0;
      const res = await engine.summonFromDiscard(pi, pi, CARD_NAME, ziel.heroIdx, ziel.slotIdx, {
        source: CARD_NAME, flug: false,
        summonOpts: { alsZusatzaktion: true },   // „as an additional Action": der Hero beschwört sie (Pharaoh, Saint Nicolas, Mission …)
        hookExtras: { _isNormalSummon: false },
        ...(seite !== pi ? { heldSeite: seite } : {}),
      });
      // Negiert (Off Duty) ist beschworen (RULINGS_trials Nr. 5): der Preis gilt auch dann.
      const negiert = !res && (engine._negierteBeschwoerungen || 0) !== negiertVorher;
      if (!res && !negiert) return;

      // ★ „but if you do" — der Preis faellt NUR nach einer ausgefuehrten
      // Beschwoerung an. Deshalb steht er hier unten und nicht oben
      // neben der Zusage.
      ps.searchLocked = true;
      if (negiert) { engine.sync(); return; }
      // Der Ablagestapel bleibt ausdruecklich offen (siehe Kopf).
      engine.log('cats_of_the_pharaoh', {
        player: ps.username, heroIdx: ziel.heroIdx, slotIdx: ziel.slotIdx,
      });
      engine._broadcastEvent('summon_effect', {
        owner: seite, heroIdx: ziel.heroIdx, zoneSlot: ziel.slotIdx,
      });
      engine.sync();
    },
  },

  /**
   * CPU: die Beschwoerung ist gratis und bringt ein Brett-Ziel; der
   * Preis trifft nur Such-Effekte. Ja, ausser die CPU haette in dieser
   * Runde ohnehin nichts auf dem Brett zu gewinnen — das entscheidet
   * sie nicht hier, sondern ueber die normale Bewertung der
   * Zonen-Wahl. Ohne diesen Eintrag lehnt der generische Responder
   * abbrechbare Prompts pauschal ab (Barker-Bugklasse).
   */
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'generic') return undefined;
    if (promptData?.title !== CARD_NAME) return undefined;
    if (promptData.type === 'confirm') return { confirmed: true };
    if (promptData.type === 'zonePick') {
      const z = (promptData.zones || [])[0];
      return z ? { owner: z.owner, heroIdx: z.heroIdx, slotIdx: z.slotIdx } : undefined;   // Styx 28.9.
    }
    return undefined;
  },
};
