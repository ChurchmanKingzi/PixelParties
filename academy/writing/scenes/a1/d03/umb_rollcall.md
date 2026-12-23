---
id: umb_rollcall
title: Namensaufruf bei Professor Ashdown
day: 3
time: "09:00"
block: Bewegung I „Closed“
strand: main
duty: skippable
thread: umbra
covers: [umb_rollcall]
status: ok
---

# Namensaufruf bei Professor Ashdown

## Kurzfassung
Erste Lore-Stunde: Professor Ashdown ruft die Namen auf Papier auf. Bei „Hale“ stockt ihr Bleistift einen Atemzug lang, „Hale, V.“, und aus der hintersten Ecke antwortet Viktor „Present“, ohne dass sie aufsieht. Rowan beobachtet sie, beobachtet Viktor oder schreibt mit; danach der Überblick „Spiel, Liga, Academy, Pixel Planet“ (`lore1_frame`) mit Flavor text als Beweismittel und einer Folie vom Ruinenfeld. Wer zu spät kommt, sitzt allein mit Viktor in der letzten Reihe.

## Festgelegt
Auf jedem Pfad, wenn die Szene läuft:
- Ashdown führt als Einzige ein Papierregister, jede Woche ("You'll find I'm the only one who does."); Feldweste, Bleistift im Haarknoten und ein zweiter hinterm Ohr. 38 Leute im Saal (Rowan schreibt als Einziger von Hand).
- Reihenfolge im Register (kanonisch): Abernathy (Cas, "Present and accounted for" in Sendestimme, dann leise "…here."), Al-Sayed (Noor, "Present" auf die halbe Sekunde), Bell, Blackwood, Fullington, Hale, Halvorsen (Baylee, antwortet eine Zeile zu spät und dann laut noch einmal), Helical …, Vance.
- Bei „Hale“ hält ihr Bleistift einen Fingerbreit über dem Papier an; „Hale, V.“; Viktor sitzt in der hintersten Ecke, sie sieht als Einzige bei ihm nicht auf und liest den nächsten Namen zu schnell. Nach der Stunde ist Viktors Platz leer, niemand hat ihn gehen sehen.
- Vortragszitate: "Flavor text is evidence. Weigh it like evidence. The Founder's tales are evidence too. Of what the Founder believes." · "The surface mosaics are decorative. Probably. That's the published view, and it's the one in the exam." · "The island keeps its own counsel. So should a good historian, until she has two sources." Folie: Mosaik vom Ruinenfeld, eine Figur mit breitem Hut und Stab. Trixies Käfer entkommt, Hedda fragt nach dem Fisch.
- Die Vorlesung ab 09:12 steht seit 14.12.2026 in `lore1_frame` (Karte `lore1_frame`: drei Ebenen, Pixel Planet, Monia); die hier genannten Vortragszitate und Folie kommen dort vor.
- Sitzplatz (pünktlich) nach der Wahl beim Frühstück (`bf_3`): Regelfall und `bf3_seat_nathan` neben Nathan und Baylee, eine Reihe vor der leeren Rückreihe (Nathan: "There's NOBODY in the back row. … That's suspicious."); `bf3_seat_rana` zweite Reihe links neben Rana, die wortlos ihre Tasche vom Stuhl nimmt.
- Setzt `umb_lore_attended`, `umb_rollcall_done`; Ende 10:31 am Quad.

Je nach Wahl:
- Ashdown beobachten → `umb_rc_ashdown`, Rowan lernt `ashdown_x_hale_pause` (pünktlich) bzw. `ashdown_8` (zu spät: sie sieht nur zur Rückreihe, wenn Viktor wegsieht).
- Viktor beobachten → `umb_rc_viktor`, `viktor_x_watches_ashdown` (er sieht sie an "the way you'd take a bearing on a landmark").
- Mitschreiben → `umb_rc_notes`, `rowan_x_handwritten_notes`; Ashdown bemerkt den einen Bleistift (TELL an Ashdown) und Rowan sieht `ashdown_8`.
- Zu spät (`umb_lore_late`, Bleistiftpunkt): Kennt Rowan Ed und Viktor, erzählt Ed auf den Stufen "She said Viktor's name like it was HOT" → `ashdown_x_hale_pause`.

Wissen: Viktor wird hier nicht vorgestellt (kein `met_viktor`). Warum Ashdown stockt, bleibt offen; niemand erklärt den Namen.

## Ton
Trocken-komische Unterrichtsszene, die Ashdown trägt (knapp, klug, warm wider Willen); die eine Pause beim Namen ist der einzige Schatten und wird nicht kommentiert.

## Offene Fäden
- Ashdowns Reaktion auf den Namen Hale (wieder in `umb_field`, `umb_ashdown_after`).
- Viktor beobachtet Ashdown; Auflösung über das Tagebuch („Imogen“, `umb_journal`).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~845 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_rollcall` — 56-arc1-closed.js:120 · ~845 Wörter

**Auslöser:**
- aufgerufen von `wd_a_3` in `weekday_frame` (täglich, „Rahmen des Werktags (Verteiler)“)
- aufgerufen von `umb_lore_bell` in `umb_lore_bell` (Tag 3, „Glocke zur ersten Lore-Stunde“)
- aufgerufen von `umb_lore_late` in `umb_lore_late` (Tag 3, „Zu spät zur ersten Lore-Stunde“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `bf3_seat_nathan` ← `bf_3` (Tag 3, „Frühstück, Mittwoch (Rally-Nachlese)“) [Option „"Back row. With you and Baylee."“]
- `bf3_seat_rana` ← `bf_3` (Tag 3, „Frühstück, Mittwoch (Rally-Nachlese)“) [Option „Ask Rana where she's sitting.“]
- `met_viktor` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) [wenn nicht met_viktor]; `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) [wenn nicht isle_viktor_done]; `umb_rope` (Tag 7–8, „Wer hält ein Seil?“) [wenn nicht !!(s.flags || {})[k] › wenn nicht V(s, "umb_rope_day") ===…]; +4

**Entscheidungen des Spielers:**
- Auswahl [wenn nicht s.minutes > HM("09:03")]
  - „Watch Professor Ashdown.“ → +umb_rc_ashdown; Rowan erfährt ashdown_x_hale_pause („At the first Lore roll call she stopped at the name Hale and read the next name too fast.“); Notiz ashdown: „At the first Lore roll call she stopped at the name Hale, didn't look up, and read the ne…“
  - „Watch the boy at the back.“ → +umb_rc_viktor; Rowan erfährt viktor_x_watches_ashdown („He came to the first Lore class only, sat at the back, and watched the professor, not the…“)
  - „Get your pencil out. Take notes.“ → +umb_rc_notes; Rowan erfährt rowan_x_handwritten_notes („He takes lecture notes by hand instead of photographing the slides.“)
- Auswahl [wenn s.minutes > HM("09:03")]
  - „Watch Professor Ashdown.“ → +umb_rc_ashdown; Rowan erfährt ashdown_8 („She avoids one first-year in particular and watches him when he is not looking.“)
  - „Watch the boy in the corner.“ → +umb_rc_viktor; Rowan erfährt viktor_x_watches_ashdown („He came to the first Lore class only, sat at the back, and watched the professor, not the…“)
  - „Get your pencil out. Take notes.“ → +umb_rc_notes; Rowan erfährt rowan_x_handwritten_notes („He takes lecture notes by hand instead of photographing the slides.“)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_lore_attended
- +umb_lore_late — wenn s.minutes > HM("09:03")
- Rowan erfährt ashdown_x_hale_pause („At the first Lore roll call she stopped at the name Hale and read the next name too fast.“) — wenn f.every(g => g(s))
- +umb_rollcall_done

**Figuren (Anzahl Redezeilen):** ashdown (4), viktor (2), baylee (1), ed (1), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_lore_attended` → `lunch_3` (Tag 3, „Mittagessen in der Mess (Mittwoch)“), `lunch_3_tables` (Tag 3, „Die vier Mittagstische am Mittwoch“)
- `umb_rc_ashdown` → `lunch_3` (Tag 3, „Mittagessen in der Mess (Mittwoch)“), `lore1_frame` (Tag 3, „Lore & History, Stunde 1 – Überblick: Spiel, Liga, Academy, Pixel Planet“)
- `umb_rc_viktor` → `lunch_3` (Tag 3, „Mittagessen in der Mess (Mittwoch)“)
- `umb_rc_notes` → `lunch_3` (Tag 3, „Mittagessen in der Mess (Mittwoch)“), `lore1_frame` (Tag 3, „Lore & History, Stunde 1 – Überblick: Spiel, Liga, Academy, Pixel Planet“), Freetime ashdown
- `umb_lore_late` → `umb_lore_late` (Tag 3, „Zu spät zur ersten Lore-Stunde“), `lore1_frame` (Tag 3, „Lore & History, Stunde 1 – Überblick: Spiel, Liga, Academy, Pixel Planet“), Logik in 56-arc1-closed.js, Logik in 56a-lore-class.js
- `umb_rollcall_done` → `umb_yearbook` (Tag 4–26, „Jahrbuch Band drei und der Courier“)
<!-- GEN:END -->
