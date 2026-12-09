---
id: umb_lamp
title: Die Linse im Leuchtturm
day: 8-26
time: "16:00"
block: Bewegung II „Rope“
strand: main
duty: optional
thread: umbra
covers: [umb_lamp]
status: ok
---

# Die Linse im Leuchtturm

## Kurzfassung
Rowan meldet sich mit dem gelben Zettel bei Silas Grieve am Leuchtturm und poliert eine Stunde lang allein die große Linse – die Rückseite gewissenhaft oder nicht, und danach ehrlich oder gelogen. Im Häuschen findet er ein abgegriffenes Logbuch mit dem Eintrag über einen Mann von der Nordküste und das Foto eines Jungen am Ruder. Silas zahlt zwölf Münzen und lädt ihn ein, an einem Nachmittag die Schlösser auf dem Kamm zu ölen.

## Festgelegt
- Silas Grieve: "Grieve. Grounds, and the light." → `met_silas` (Mr. Grieve), `silas_4`. Er schließt mit einem Schlüssel vom Gürtelring auf, drückt Rowan Paraffin und Lappen in die Arme und lässt ihn allein ("Rag, not your sleeve. … Every prism. The back as well as the front. I'll be at the kettle.").
- Rückseite sorgfältig → `umb_lamp_honest`, Regenbogen über die Galerie; Silas: "Aye. I saw the rainbow. That'll hold." +1. Rückseite geschlampt: zugeben → er macht sie nach dem Tee, +1; „All of it.“ → `umb_lied_silas`, −1 (Silas merkt es).
- Tee, in dem der Löffel steht. Regal mit sechzig Jahren Logbüchern; das abgegriffenste: "Took off one man, N shore, eleven weeks ashore by his count. Would not let go of a sack of notebooks. Did not charge him." Darüber ein Foto: ein dreizehnjähriger Junge an den Riemen, im Heck ein sehr magerer Mann in einer Decke, dunkles Haar, buschige Augenbrauen. → `silas_x_log_north_shore` (vor 45 Jahren).
- Fragen vor dem Anfassen: "Asking's half of it." +1. „Is that you?“ → "Thirteen. … Long time." „Who was he?“ → "A man I took off the north shore. He's done well since." Exakt zurückstellen: Silas nickt einmal.
- Lohn: zwölf Münzen, abgezählt; Unterschrift "S. GRIEVE". Einladung: "There's locks up on the ridge want oiling. The men on the scaffold knock off at three; I go up after … Come an afternoon. Before five. Not after." → `umb_lamp_done`, `vars.umb_lamp_day`.
- Nicht ausgesprochen: Der Mann im Boot ist der junge Chuck (Kanon: Silas holte ihn mit 13 von den Felsen, vor etwa 45 Jahren, Silas ist 58). Rowan erfährt es nicht.

## Ton
Langsame, ehrliche Arbeitsszene; Silas wortkarg und genau, prüft durch Nicht-Prüfen. Das Logbuch ist ein stiller Fund, kein Rätselbrett.

## Offene Fäden
- Die Schlösser auf dem Kamm (`umb_locks`).
- Der Mann im Logbuch (Chuck; Mysterium „Chucks verlorene Jahre“, später). „eleven weeks ashore by his count“ ist **Chucks Deckgeschichte** (die öffentliche Legende „eleven weeks alone“), nicht Silas' Zahl; in Wahrheit war er Jahre drüben. Die Zeit läuft auf beiden Seiten gleich; eine Zeitdiskrepanz gab es nur in einer alten Kanonversion (entschieden, Spielgestalter 9.12.2026).
- `umb_lied_silas` merkt sich Silas (Folgen in `umb_door`).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~692 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_lamp` — 57-arc1-rope.js:497 · ~692 Wörter

**Auslöser:**
- (keiner im Code gefunden: Aufruf aus einer Hülle oder einem System)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_silas` ← `or_hall` (Tag 2, „Orientation in der Kowalczyk Lecture Hall“); Freetime silas [wenn nicht !!s.flags[k]]; System 96-jobs.js

**Entscheidungen des Spielers:**
- Auswahl
  - „Do the back as carefully as the front.“ → +umb_lamp_honest
  - „Do the front properly. The back can wait.“
- Auswahl [wenn nicht !!(s.flags || {})[k]]
  - „"The front. I skimped on the back."“ → Affection silas +1 (Owned up and did the back)
  - „"All of it."“ → +umb_lied_silas; Affection silas -1 (Said it was all done)
- Auswahl
  - „Ask before you touch it.“ → Affection silas +1 (Asked first)
  - „Take it down.“
- Auswahl
  - „"Is that you, at the oars?"“
  - „"Who was he? The man in the blanket."“
  - „Put the log back exactly where it was.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- lernt silas kennen (Mr. Grieve)
- Rowan erfährt silas_4 („He hires Commons students for honest work and pays in cash the same day.“)
- Affection silas +1 (Did the job without being checked) — wenn !!(s.flags || {})[k]
- Rowan erfährt silas_x_log_north_shore („His oldest worn logbook records taking one man off the north shore forty-five years ago, …“)
- +umb_lamp_done
- Notiz silas: „Paid twelve coins for polishing the lighthouse lens, same day, counted out. Goes up the r…“

**Figuren (Anzahl Redezeilen):** silas (12)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_lied_silas` → `umb_boat` (Tag 15–26, „UMBRA II und Gull Rock“), Logik in 59-arc1-door.js
- `umb_lamp_done` → Logik in 57-arc1-rope.js, Logik in 96-jobs.js
<!-- GEN:END -->
