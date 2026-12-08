---
id: umb_pawn
title: Das Pfandhaus und der Fährschein
day: 6-26
time: "10:00"
block: Bewegung I „Closed“
strand: main
duty: optional
thread: umbra
covers: [umb_pawn]
status: ok
---

# Das Pfandhaus und der Fährschein

## Kurzfassung
Im Pfandhaus in der Stadt hebt die Zugluft das Tuch über einer Vitrine: eine uralte 'Treasure Chest' und daneben ein Fährschein „SAT 15 OCT“, neun Jahre alt. Der namenlose Pfandleiher will 2500 oder ein Spiel; fragt Rowan, wem es gehörte, erzählt er von vier Schülern aus dem Haus am Hügel, die in Eile das Samstagsschiff nahmen.

## Festgelegt
- Pfandhaus (Di–Sa 10–17, ab Tag 6): drei Stufen hinunter, Gitarren, Sextanten, Taucherhelm, Kartenschalen. Der Pfandleiher hat Lupe im Auge, keinen Namen und keine Grafik (Bibel).
- Unter dem Tuch: 'Treasure Chest' im spröden Toploader, älteste Druckrunde (ein gewöhnliches Sammlerstück, kein Zauber), und ein Fährschein: "SECOND CHANCE · ACADEMY PIER — MAINLAND · SAT 15 OCT", neun Jahre alt.
- "Twenty-five hundred. Or we can play for it." Ein Duell um die Karte gibt es in Akt 1 NICHT. Tomi (wenn da) rät ab.
- „Whose was it?“ → "A student. Nine years back. Needed the fare in a hurry. Half that house did, that week." → „They?“ → "The house on the hill. The ones that were left. Four of 'em on the Saturday boat, and they didn't look back. One had something to sell." → `umb_ferry_stub`, `pawnbroker_x_four_on_the_boat`.
- Kanon-Klarstellung: „the ones that were left“ sind Umbra-Schüler, die NICHT bei der Expedition waren und das Haus nach der Schließung verließen. Es ist niemand von der Expedition zurückgekehrt (CANON; die alte Fassung „vier kamen zurück“ gilt nicht mehr).
- Samstag, 15. Oktober = zwei Tage nach Donnerstag, dem 13. Oktober (Datum aus Viktors Brief); Rowans Gedanke verknüpft das nur, wenn er Jahrbuch bzw. Tagebuch kennt.

## Ton
Staubige Ladenatmosphäre, wortkarg; der Pfandleiher ist ein Spieler ohne Eile. Ein kalter Fund in einem Nebensatz.

## Offene Fäden
- Wer den Schein verpfändet hat (einer der vier; offen).
- Tauschgut für `umb_journal` („Two days.“).
- Die Karte und das angebotene Spiel (nicht in Akt 1).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~432 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_pawn` — 56-arc1-closed.js:682 · ~432 Wörter

**Auslöser:**
- (keiner im Code gefunden: Aufruf aus einer Hülle oder einem System)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `umb_yearbook_seen` ← `umb_yearbook` (Tag 4–26, „Jahrbuch Band drei und der Courier“)
- `viktor_journal_seen` ← `umb_journal` (Tag 10–26, „Das Tagebuch am Wasserfall“)

**Entscheidungen des Spielers:**
- Auswahl [Option „"Whose was it?"“ › wenn !(s.flags || {})[k]]
  - „"They?"“ → +umb_ferry_stub; Rowan erfährt pawnbroker_x_four_on_the_boat („Nine years ago, two days after the date in Viktor's letter, the Umbra students who were l…“)
  - „Leave it there.“
- Auswahl
  - „"Whose was it?"“ (nur wenn !(s.flags || {})[k])
  - „Look through the card trays.“
  - „Leave.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_pawn_seen — wenn nicht !!(s.flags || {})[k]

**Figuren (Anzahl Redezeilen):** tomi (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_ferry_stub` → `umb_journal` (Tag 10–26, „Das Tagebuch am Wasserfall“), Logik in 57-arc1-rope.js
<!-- GEN:END -->
