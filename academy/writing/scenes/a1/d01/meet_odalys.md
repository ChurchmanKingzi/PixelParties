---
id: meet_odalys
title: Mama Odalys in ihrer Küche (Tag 1)
day: 1
time: "11:00"
block: Insel (Commons)
strand: character
duty: optional
covers: [isle_odalys, chal_odalys]
status: ok
---

# Mama Odalys in ihrer Küche (Tag 1)

## Kurzfassung
Spricht Rowan an Tag 1 Mama Odalys in der Küche (Bungalow 1) an, schickt der Knoten ihn vor 14:00 und ohne Mittagessen zum Mittagessen (`row_lunch`), beim ersten Mal danach ins Gespräch (`row_mama`). Später steht sie beschäftigt am Herd: Rowan kann schälen, sie fragen, ob sie Karten spielt, oder versprechen, um sechs da zu sein.

## Festgelegt
- `isle_odalys` ist an Tag 1 der einzige Zugang zu `row_lunch` und `row_mama` (die Küchen-Aktionen „lunch“/„mama“ werden entfernt, sobald die Figur existiert). Reihenfolge: ohne `had_lunch` und vor 14:00 → Mittagessen; sonst einmal `row_mama` (`isle_odalys_asked`); danach die „beschäftigt“-Fassung.
- Beschäftigt: „Six o'clock, mijo. Not before. If you are hungry now there is bread under the cloth, and if you are only lonely, sit down and peel.“ Sie summt dem Radio eine halbe Taktlänge hinterher.
- Schälen (`isle_odalys_peeled`, einmalig +1): sie schiebt Rowan wortlos die Schüssel näher.
- Kartenfrage (`chal_odalys`, nur Tag 1 vor 13:30): sie spielt keine Karten, sondern Domino, „and I win, and nobody asks me how“ (`odalys_x_dominoes`); Karten „after supper, and not on my table“. Setzt `chal_odalys_no`, sie lehnt jedes Duell ab.
- „Six o'clock. I'll be there.“ – „I know you will. I have counted you.“

## Ton
Mütterlich, resolut, liebevoll-befehlend; Küchengeräusche, Boleros im Radio. Odalys trägt die Szene, Rowan ist der dankbare Junge am Tisch.

## Offene Fäden
- Odalys spielt Domino und gewinnt immer: ein mögliches späteres Spiel nach dem Abendessen.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~154 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `isle_odalys` — 40-island.js:27 · ~88 Wörter
- `chal_odalys` — 46-isle-challenge.js:384 · ~66 Wörter

**Auslöser:**
- (keiner im Code gefunden: Aufruf aus einer Hülle oder einem System)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `had_lunch` ← `row_lunch` (Tag 1, „Mittagessen bei Mama Odalys“)

**Entscheidungen des Spielers:**
- `isle_odalys` Auswahl [wenn nicht !had_lunch && s.minutes < 840 › wenn isle_odalys_asked]
  - „Sit down and peel.“ → Rowan erfährt odalys_4 („She sings while she cooks and expects harmony from whoever is peeling.“); +isle_odalys_peeled
  - „Ask whether she plays cards.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „"Six o'clock. I'll be there."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +isle_odalys_asked — wenn nicht !had_lunch && s.minutes < 840 › wenn nicht isle_odalys_asked (`isle_odalys`)
- Rowan erfährt odalys_3 („The wooden spoon is for stirring, pointing and, in theory, discipline.“) — wenn nicht !had_lunch && s.minutes < 840 › wenn isle_odalys_asked (`isle_odalys`)
- Rowan erfährt odalys_habit („'mijo' or 'mija' for whoever is in front of her“), odalys_2 („She knows who has not eaten, who has not slept and who has been crying.“) — wenn nicht !had_lunch && s.minutes < 840 › wenn isle_odalys_asked (`isle_odalys`)
- Rowan erfährt odalys_x_dominoes („She plays dominoes, not cards, and wins, and nobody asks how.“) — wenn nicht !!s.flags[P + "_done"] (`chal_odalys`)
- Notiz odalys: „Plays dominoes, not cards, and wins.“ — wenn nicht !!s.flags[P + "_done"] (`chal_odalys`)
- +chal_odalys_no — wenn nicht !!s.flags[P + "_done"] (`chal_odalys`)
- +chal_odalys_no — wenn !!s.flags[P + "_done"] (`chal_odalys`)

**Figuren (Anzahl Redezeilen):** odalys (6)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
