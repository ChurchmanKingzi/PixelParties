'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Hole in the Sky"  (v1346, neuer Text)
//  Spell — Destruction Magic Lv2, Normal
//
//  "All Creatures both players control take 999 damage. While both
//   players control at least 1 Creature, this Spell can be used as an
//   additional Action."
//
//  ① SCHADEN: ein Flaechenschlag ueber `ctx.aoeHit` (side 'both', nur
//     Creatures, `destruction_spell`). Damit gilt alles, was der
//     Flaechenweg mitbringt: EIN Kreaturen-Batch (Deepsea Idol reagiert),
//     Surprise- und Post-Target-Fenster, Idas Einzelziel-Regel,
//     Erst-Runden-Immunitaet, `hitsMultipleTargets` per Autoerkennung.
//
//  ② ZUSATZAKTION: `inherentAction` als Funktion — der Satz regelt NUR
//     die Aktions-Oekonomie, nicht die Spielbarkeit (CARD_API
//     „Conditional inherent additional Actions"). Ohne die Bedingung
//     kostet die Karte schlicht die Aktion. „Control" = Controller,
//     offen in einer Support Zone, Kartentyp Creature (Tokens zaehlen
//     nicht, verdeckte Surprise-Creatures auch nicht).
//     Wie MOE Bomb (gleicher Effekt) bleibt die Karte auch ohne
//     Kreaturen auf dem Brett spielbar.
//
//  ③ BILDER (Kartenbild als Vorlage, Al 24.9.): tiefroter Himmel mit
//     einem pixeligen Rissnetz, in der Mitte ein gluehendes Loch.
//     • Kulisse `hole_in_the_sky` (Lage 'overAreas', CSS in style.css):
//       der Himmel faerbt sich blutrot, die Risse reissen von der Mitte
//       aus auf, das Loch glueht.
//     • Welle `hole_in_the_sky_pull` (ueber den Karten): das Loch oeffnet
//       sich, ALLE Zielkreaturen werden gleichzeitig hineingesogen — die
//       KARTEN SELBST verlassen ihre Zonen, drehen sich, kreisen auf einer
//       Spirale ums Loch und schrumpfen (v1347, `einsaugen: true`). Um
//       1900 ms schnappt es zu, genau dann faellt der Schaden.
//     • Danach (Engine, v1347): Tote fliegen VOM LOCH zu ihrem Stapel,
//       Ueberlebende zurueck in ihre Zone — beide wachsen dabei wieder auf
//       ihre Groesse.
//     • Negiert (`spellVisual`): nur ein kleiner Riss `sky_crack` auf den
//       Zielen — ein Himmel, der aufreisst und nichts tut, waere falsch.
//     Beide Lagen laufen ueber `waveAnimation` (+ `backdrop`), also erst
//     nach allen Abwehr-Fenstern.
// ═══════════════════════════════════════════
const { hasCardType } = require('./_hooks');
const { opponentOfGs } = require('./_opp');

const CARD_NAME = 'Hole in the Sky';
const SCHADEN = 999;

/** Anzahl offener Creatures, die `p` kontrolliert. */
function kreaturenVon(engine, p) {
  const db = engine._getCardDB();
  let n = 0;
  for (const inst of (engine.cardInstances || [])) {
    if (inst.zone !== 'support' || inst.faceDown) continue;
    if ((inst.controller ?? inst.owner) !== p) continue;
    const cd = engine.getEffectiveCardData?.(inst) || db[inst.name];
    if (cd && hasCardType(cd, 'Creature')) n++;
  }
  return n;
}

module.exports = {
  // ★ Als Ruling (Al 26.10., Flame Avalanche: „Wenn du andere Schadenskarten unspielbar machst, müssen das Vial und Rockfall auch sein!"): die Karte richtet NUR Schaden an Zielen an (alle Kreaturen beider Seiten) —
  // unter der Schadenssperre (`ps.damageLocked`) unspielbar (Karte bleibt auf der Hand, keine Aktion/Kosten; Sperr-Stutzen `engine._cardBlockedBySearchLock`).
  blockedByDamageLock: true,
  requiresTargetKind: 'creatureOnBoard',   // ohne eine betreffbare Creature wirkungslos → unspielbar
  // Negierter Guss: ein kleiner Riss auf jedem Ziel statt des ganzen Himmels.
  spellVisual: {
    impact: { type: 'sky_crack' }, impactMs: 420,
  },

  /** „While both players control at least 1 Creature …" */
  inherentAction(gs, pi, _heroIdx, engine) {
    if (!engine) return false;
    return kreaturenVon(engine, pi) > 0 && kreaturenVon(engine, opponentOfGs(gs, pi)) > 0;
  },

  /**
   * CPU (W82b, Al 27.10.2026 — ersetzt die Schwelle von W80a): „Wert aller zu tötenden Gegner-Creatures höher als Wert der verbrauchten Ressourcen inklusive eigener Creatures,
   * aber NUR die zählen, die nicht geschützt sind." Gespielt wird genau dann, wenn
   *   Σ Wert der gegnerischen Kreaturen, die durch die 999 Schaden TATSAECHLICH sterben UND NICHT geschuetzt sind
   *   > Σ Wert der verbrauchten Ressourcen (diese Karte als Handkarte, die Hauptaktion — nicht wenn sie als Zusatzaktion laeuft) + Σ Wert der EIGENEN Kreaturen, die sterben UND NICHT geschuetzt sind.
   * Geschuetzt = `engine.kreaturGeschuetztVor` (Erstrunden-Schutz, Unaffected-/Schadensimmunitaet, Damage Immune, Anti Magic …, bereite Reaktionen des Gegners wie Cool Rescuer Monia mit zwei
   * Handkarten). Alle Posten in Punkten der Brettbewertung (`_kreaturen-bilanz.js` `flaechenEntscheidung`/`ressourcenWert`). Die Karte trifft nur Kreaturen: keine Heldenwirkung.
   */
  cpuPlayVeto(engine, pi, heroIdx, opts) {
    try {
      const KB = require('./_kreaturen-bilanz');
      const r = KB.flaechenEntscheidung(engine, pi, {
        kartenName: CARD_NAME, quelle: { name: CARD_NAME, owner: pi, controller: pi, heroIdx: Number.isInteger(heroIdx) ? heroIdx : -1 },
        additional: KB.alsZusatzaktion(engine, module.exports, pi, heroIdx, opts),
        art: 'damage', amount: SCHADEN, damageType: 'destruction_spell',
      });
      return !r.spielen;
    } catch {
      return false;   // die Heuristik darf nie einen legalen Play verhindern
    }
  },

  hooks: {
    onPlay: async (ctx) => {
      await ctx.aoeHit({
        damage: SCHADEN,
        damageType: 'destruction_spell',
        side: 'both',
        types: ['creature'],
        animationType: null,      // die Welle IST das Bild
        hitDelay: 0,
        animDelay: 0,
        waveAnimation: {
          type: 'hole_in_the_sky_pull', duration: 2400, delay: 1900,
          einsaugen: true,   // v1347: die Karten selbst kreisen ins Loch
          backdrop: { type: 'hole_in_the_sky', duration: 4600, lead: 750 },
        },
      });
      ctx._engine.sync();
    },
  },
};
