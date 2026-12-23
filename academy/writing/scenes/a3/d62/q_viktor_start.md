---
id: q_viktor_start
title: A Face from Life I – Das leere Oval
day: 62-84
time: "16:30"
block: Spätnachmittag / Design Lab
strand: side
duty: skippable
thread: quest-viktor
covers: [q_viktor_start, q_viktor_idle]
status: neu
---

# A Face from Life I – Das leere Oval

## Kurzfassung
Spätnachmittag auf dem Campus: Im Design Lab brennt nur eine Lampe. Viktor sitzt vor seinem fertigen Hintergrund (der Klippenpfad, metergenau) mit dem leeren Oval in der Mitte und benutzt den Bleistift nicht. Felix' Zettel an der Mappe nennt die letzte Frist: ein Gesicht nach dem Leben, Donnerstag vor den Prüfungen, fünf Uhr, Kritikwand. Viktor bittet nicht; er sagt „You'd have to sit still. And I'd have to look at you.“ Rowan sitzt ihm Modell und darf einen eigenen Ort vorschlagen.

## Festgelegt
- Start der Quest „A Face from Life“ (70-quests.js): 50 Zuneigung, Tag 62–84, nicht 66/74/75/79, 16:30–18:30, Rowan an einem Ort auf dem Campus (OPEN O-330). Die Szene spielt im Design Lab und endet dort.
- Felix' Zettel (orange Stift): „One face. FROM LIFE: not a photograph, not from memory. On the critique wall by five o'clock on the Thursday before finals.“ Hat Rowan Tavita von Umbra House erzählt (`umb_told_tavita`), spricht Viktor es einmal aus, bevor er fragt. Frist ist Tag 95, 17 Uhr. Wissen `viktor_9`, `viktor_13`, auf Nachfrage `viktor_5` (GD140 ist einer seiner zwei schwachen Kurse; ein F wäre sein zweites → Probezeit, Liste der Kanzlerin; OPEN O-331).
- Rowans eigener Ort (Fährsteg, Stufen von Bungalow 7, Duel Terraces) gilt für alle Sitzungen und wird Viktors Boden; sonst werktags der Klippenpfad (15:00), am Wochenende der Wasserfall (10:00).
- Das Lab ist fast leer (Wren sitzt dort immer); Viktor hat sein Blatt von der Kritikwand vor sich.
- Am Starttag bleibt Viktor bis 19:30 unter der Lampe (q_viktor_idle, nennt den nächsten Termin).
- „Don't tell Ed.“ (Ed kommt trotzdem, q_viktor_ed.)

## Ton
Still, dunkel, eine Lampe. Viktor spricht in Metern und Pausen; „Mm.“ einmal. Kein Wort über den Vater.

## Offene Fäden
- Sitzungen (q_viktor_sit), Foto (q_viktor_photo), Abgabe (q_viktor_hand), Frist (q_viktor_oval).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~639 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_viktor_start` — 71-q-viktor.js:172 · ~625 Wörter
- `q_viktor_idle` — 71-q-viktor.js:239 · ~14 Wörter

**Auslöser:**
- Ereignis `ev_q_viktor_start` → `q_viktor_start` 16:30–18:30

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `umb_told_tavita` ← `umb_star_fig` (Tag 24, „Sternennacht an der alten Sternwarte“) [über umb_star_fig › wenn nicht !!(s.flags || {})[k] › wenn nicht !!(s…]
- `viktor_cut_off` ← `umb_star_fig` (Tag 24, „Sternennacht an der alten Sternwarte“) [über umb_star_fig › wenn nicht !!(s.flags || {})[k] › wenn nicht !!(s…]

**Entscheidungen des Spielers:**
- `q_viktor_start` Auswahl
  - „"That's the cliff path."“
  - „"What goes in the oval?"“
  - „Pull up the next stool and wait.“ → Affection viktor +1 (Sat and waited)
- `q_viktor_start` Auswahl
  - „Read the note.“
  - „"What does the note say?"“
- `q_viktor_start` Auswahl
  - „"What happens if the oval's still empty by finals?"“ → Rowan erfährt viktor_5 („He is failing two courses and does not appear to mind.“)
  - „"Why can't you draw faces?"“
- `q_viktor_start` Auswahl
  - „"I can sit still."“ → Affection viktor +1 (Said yes)
  - „"I've been looked at before. Mostly across a table."“
- `q_viktor_start` Auswahl [Option „"Could we do it somewhere else? Somewhere that's mine?"“]
  - „"The ferry dock. Where I came in."“ → set q_viktor_own; Affection viktor +2 (Brought him a ground of my own)
  - „"The steps of Bungalow 7."“ → set q_viktor_own; Affection viktor +2 (Brought him a ground of my own)
  - „"The Duel Terraces. That's where I play."“ → set q_viktor_own; Affection viktor +2 (Brought him a ground of my own)
- `q_viktor_start` Auswahl
  - „"Could we do it somewhere else? Somewhere that's mine?"“ → set q_viktor_next
  - „"I'll be there."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- set q_viktor_d0 (`q_viktor_start`)
- +q_viktor_note (`q_viktor_start`)
- Rowan erfährt viktor_9 („He is studying to be an illustrator, and the one class he never misses is Felix Okoro's V…“), viktor_13 („He cannot draw a face. Every GD140 piece he hands in is a perfect background, surveyed to…“) (`q_viktor_start`)
- set q_viktor_next (`q_viktor_start`)
- Notiz viktor: „Can't draw faces: hands in a finished background and an empty oval. Felix gave him a last…“ (`q_viktor_start`)

**Figuren (Anzahl Redezeilen):** viktor (27)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_viktor_note` → `q_viktor_sit` (Tag 63–94, „A Face from Life II – Sitzungen“)
<!-- GEN:END -->
