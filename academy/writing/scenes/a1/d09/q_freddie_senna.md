---
id: q_freddie_senna
title: Every Creature in the Sea – Senna an der Mole
day: 9-70
time: "07:00"
block: Morgen / The Breakwater
strand: side
duty: optional
thread: quest-freddie
covers: [q_freddie_senna]
status: neu
---

# Every Creature in the Sea – Senna an der Mole

## Kurzfassung
Senna Marchetti steht während der Quest morgens an den Stufen am Molenkopf, Bademantel, Messing-Stoppuhr. Beim ersten Mal stellt sie sich vor. Für Seite 1 erzählt sie vom „white wheel on the sand“, für Seite 3 vom Gras hinter der Lücke im Riff, das sich jeden Morgen duckt.

## Festgelegt
- Senna spricht hier zum ersten Mal (Bibel `cast.CAST.senna`; OPEN O-209). Bühnenplatz Mole (breakwater 45/29) 07:00–08:15 bei laufender Quest Stufe 1–3, nicht im Sturm. `met_senna`, Fakt `senna_1`.
- Seite 1 (`senna1`, `senna_x_q_wheel`): Auf einer Sonntagsrunde mit den Academy-Schwimmern vom Commons-Strand aus, auf die rote Boje zu, den Leuchtturm „right on top of it“, schwamm sie über ein weißes Rad mit Speichen und Spitzenrand. Sie vergaß, die Zugzahl aufzuschreiben, zum einzigen Mal.
- Seite 3 (`senna3`, `senna_x_q_grass`): Hinter der Boje gibt es im Riff genau eine Lücke; dahinter steht auf dem Sand etwas Dünnes wie Haar und ist jedes Mal weg, bevor sie nah ist. „Nobody believes in mornings anymore.“ Sie verweist auf Maud („The bird woman out on Sandpiper Spit counts every one of them. Ask her when.“), sonst fände man deren Spur nur zufällig (Spiel-QA 14.12.2026).
- Beim Wiedersehen (schon `met_senna`) eine Erzählzeile vor der Wahl, damit das Gespräch nicht mit einer nackten Auswahl beginnt.
- Sonst Smalltalk je Tag (drei Fassungen). Senna nennt Freddie „the girl in the gold jacket“.
- Sennas Aushang d_senna (Tag 29, `96-jobs_d.js`) hat seit O-213 eine Fassung für Bekannte (`met_senna`): am ersten Morgen „Academy. You. Good. … I said you could hold the watch.“
- Hat Rowan Sennas Stoppuhr-Job (`d_senna`) oder ihn heute schon gemacht, steht Senna morgens nicht auf den Molenstufen (sie schwimmt zur Boje; `JOB_SWIM`, O-349).

## Ton
Knapp, sportlich, mit Italienisch nur im Rhythmus; die Stoppuhr höchstens einmal je Szene.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~456 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_freddie_senna` — 71-q-freddie.js:232 · ~456 Wörter

**Auslöser:**
- (keiner im Code gefunden: Aufruf aus einer Hülle oder einem System)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl [wenn f.every(g => g(s))]
  - „"Have you ever seen anything on the bottom out here? Rings, or lace?"“
  - „"Freddie Camara's looking for a mermaid's doily. Have you seen one?"“
- Auswahl [wenn nicht f.every(g => g(s)) › wenn f.every(g => g(s))]
  - „"Freddie says you told her about grass that ducks."“
  - „"Tell me about the grass under the buoy."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- lernt senna kennen (Senna Marchetti) — wenn !(s.flags || {})[k]
- Rowan erfährt senna_1 („She swims from the breakwater to the red buoy and back every day, in every weather.“) — wenn !(s.flags || {})[k]
- seabook senna1 — wenn f.every(g => g(s))
- Rowan erfährt senna_x_q_wheel („Once, on a Sunday swim from the Commons beach toward the red buoy with the lighthouse rig…“) — wenn f.every(g => g(s))
- Notiz senna: „Once swam over a white wheel on the sand on the line from the Commons beach to the red bu…“ — wenn f.every(g => g(s))
- seabook senna3 — wenn nicht f.every(g => g(s)) › wenn f.every(g => g(s))
- Rowan erfährt senna_x_q_grass („Every morning she swims through the only gap in the reef behind the red buoy, and every m…“) — wenn nicht f.every(g => g(s)) › wenn f.every(g => g(s))

**Figuren (Anzahl Redezeilen):** senna (13)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
