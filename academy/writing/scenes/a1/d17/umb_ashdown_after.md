---
id: umb_ashdown_after
title: Was in Konservierung liegt
day: 17-19
time: "10:30"
block: Bewegung III „Inside“
strand: main
duty: skippable
thread: umbra
covers: [umb_ashdown_after]
status: ok
---

# Was in Konservierung liegt

## Kurzfassung
Weil Rowan nach Hales Bericht gefragt (Tariq hat es gemeldet) oder sie auf dem Feld nach Hale gefragt hat, hält Ashdown ihn an – nach Lore auf dem Quad an Tag 17 oder in ihrer Sprechstunde. Sie sagt den ehrlichsten Satz ihrer Woche: manches liege in Konservierung, weil es zerbrechlich sei, manches, weil die Menschen es sind. Rowan fragt sanft nach, lässt es, oder nennt Viktors Namen.

## Festgelegt
- Auslöser `umb_tariq_told` oder `umb_ashdown_hale`. Tag 17 10:30–11:30 auf dem Quad vor der Lecture Hall (sie trägt einen Holzkasten Dias), sonst Tag 17–19 Sprechstunde Faculty Wing 14–17 ("Shut the door. … No. Leave it open. Sit."). Einmal (`umb_ashdown_after`).
- Narbe am linken Handrücken sichtbar (`ashdown_4`).
- Je nach Auslöser: "Mr. Tariq is very conscientious. He tells me when anyone asks for anything from that shelf." bzw. "You asked me a question at the field section. In front of half the section."
- Kern: "Some things are in conservation because they are fragile. Some because the people are. … That is not a threat. It's the most honest sentence I've said this week."
- „Was he your friend?“ (nur mit Tagebuch und Kenntnis des Vornamens Imogen) → ihre linke Hand schließt sich über der Narbe; "That's outside the syllabus." … "He was my teacher." → `ashdown_x_hale_teacher`, +1.
- „I'll leave it.“ → "Thank you." +1. „What people?“ → "I said a sentence. I didn't say a footnote."
- „Viktor Hale is in your class.“ → "Yes. … Mr. Hale is in my class." ashdown −1, `umb_named_viktor_ashdown`. Auf dem Quad hört Ed alles mit und erzählt es Viktor → viktor −2 (mit Vertrauen) bzw. −1; in der Sprechstunde erfährt Viktor nichts.
- Abschied: "Two pencils next Wednesday, Mr. Vance." bzw. "Office hours are for the reading list. Bring me a question from it next time."
- Ashdown weiß nun, dass Rowan Hale nachspürt. Ihre Rolle (Zeitnehmerin an der Schwelle) wird nicht erzählt.

## Ton
Leise, kontrollierte Trauer hinter Strenge; Ashdown trägt, sieht Rowan kaum an. Kein Drama, nur ein Satz zu viel.

## Offene Fäden
- Hale war Ashdowns Lehrer; was sie „hielt“ und woher die Narbe stammt, bleibt für spätere Akte.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~458 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_ashdown_after` — 58-arc1-inside.js:276 · ~458 Wörter

**Auslöser:**
- Ereignis `umb_ashdown_after` → `umb_ashdown_after`, Tag 17 10:30–11:30
- Ereignis `umb_ashdown_after_office` → `umb_ashdown_after` 14:00–17:00

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `umb_ashdown_hale` ← `umb_field` (Tag 13, „Field Section I: das Ruinenfeld“) [Option „"Professor — did you know a Professor Hale?"“ › wenn !!(umb_y…]
- `umb_tariq_told` ← `umb_conservation` (Tag 4–26, „Im Katalog steht HALE, A.“) [über umb_conservation › wenn PLACE("tariq", s) === "card_archive"]

**Entscheidungen des Spielers:**
- Auswahl
  - „"Was he your friend?"“ (nur wenn f.every(g => g(s))) → Rowan erfährt ashdown_x_hale_teacher („Asked about Professor Hale, she said only: 'He was my teacher.'“); Affection ashdown +1 (Asked gently)
  - „"I'll leave it."“ → Affection ashdown +1 (Let it lie)
  - „"What people?"“
  - „"Viktor Hale is in your class."“ → Affection ashdown -1 (Said that name to her); +umb_named_viktor_ashdown

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_ashdown_after
- Rowan erfährt ashdown_4 („She has a scar across her left hand and changes the subject when asked.“)

**Figuren (Anzahl Redezeilen):** ashdown (13), viktor (0)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_ashdown_after` → Logik in 58-arc1-inside.js
<!-- GEN:END -->
