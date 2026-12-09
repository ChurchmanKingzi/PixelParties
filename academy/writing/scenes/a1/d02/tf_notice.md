---
id: tf_notice
title: Teobalts Bungalow-Liste und die goldene Spalte
day: 2-3
time: "19:00"
block: Abend
strand: side
duty: optional
thread: teobalt-freddie
covers: [tf_notice]
status: ok
---

# Teobalts Bungalow-Liste und die goldene Spalte

## Kurzfassung
Nach dem Abendessen kniet Teobalt an den Stelzen von Bungalow 4 und listet, was auf der Bungalow-Reihe nicht ganz regelkonform ist. Am rechten Rand seiner Liste läuft eine goldene Spalte nur über Freddies Abendschwimmen, und alle sehen, was das bedeutet, nur er nicht.

## Festgelegt
- Teobalt steht Tag 2–3, 19:00–21:00 als Figur im Sand hinter Bungalow 4 (`tf_stage` 0). Kennt Rowan ihn nicht, stellt er sich vor: „Teobalt Fullington, Rare Hall“; Rowan nennt Bungalow 7.
- Die Liste ist in vier Tinten geführt (teal, orange, violett, grau) unter AS FOUND · PERMITTED? · BY WHOM: Bungalow 2 hat elf ungestempelte Plakate (Hedda: „a stamp would be asking permission to be right“), Bungalow 4 Maisies Werkbank am orangefarbenen Verlängerungskabel (er musste einen Lötkolben halten), Bungalow 5 Tomis Binder mit Preisen auf der Stufe, Bungalow 3 ein Laken von den Dachsparren. Er meldet nichts: Die erste Liste der Commons soll von jemandem stammen, der den Ort mag.
- Goldene Spalte: Freddie schwimmt 19:02–19:11, „9 MIN 06 S“, grüne Brille, summt unter Wasser, lacht „VOLUME 4 (OF 4)“, eine Krabbe. Teal steht für Sorgen; Gold ist „not teal“, Teobalt weiß noch nicht, wofür Gold steht.
- Rowans Wahl: darauf hinweisen (`tf_pointed`, „The humming is context“), necken (`tf_teased`, „I wrote it down. It is very nearly the same thing.“) oder schweigend zurückgeben (`tf_silent`, Teobalt verfehlt beim Zurückstecken sein eigenes Ohr).
- Freddie ruft aus dem Wasser nach ihrer Zeit; Teobalt antwortet lauter als je zuvor. Ohne `met_freddie` lernt Rowan sie hier kennen: Freddie Camara, Spectral Tower, schwimmt vom Commons-Ende, heißt „Freddie“, nicht Winifred. Mit `freddie_jumped` hatte Teobalt ihr Pier-Schwimmen an Tag 1 auf 8:04 gestoppt.
- Baylee geht vorbei: an Tag 2 „Second night running.“, sonst „Third night running.“ (Notiz entsprechend „two“/„three nights running“). Er weiß von Teobalts Zuneigung (`teobalt_x_fond_of_freddie`).
- Setzt REL teobalt–freddie, `tf_stage` = 1, `vars.tf_day`.

## Ton
Leise Komödie über einen Mann, der Gefühle als Sicherheitsdaten führt. Teobalt trägt die Szene mit förmlichem Ernst; Freddie und Baylee setzen die Pointen von außen.

## Offene Fäden
- Wofür Gold steht (Auflösung in `tf_choice`).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~1060 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `tf_notice` — 44-teobalt-freddie.js:55 · ~1060 Wörter

**Auslöser:**
- Platz `commons_beach` (teobalt) → `tf_notice`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `chat_teobalt_x` ← `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) [wenn nicht (chat_teobalt_1 || ASHORE(s)) && chat_teobalt_2 && chat_te…]
- `freddie_jumped` ← `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to…]
- `isle_teobalt_done` ← `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) [wenn nicht isle_teobalt_done]
- `met_freddie` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) [wenn nicht met_freddie]; `isle_freddie` (Tag 1, „Freddie und der Einsiedlerkrebs“) [wenn nicht isle_freddie_done › wenn !met_freddie]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to…]; +5
- `met_teobalt` ← `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) [wenn nicht met_teobalt]; `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) [wenn nicht isle_teobalt_done]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go to the …]; `tf_coda` (Tag 10–26, „Bahnen in der Bucht“) [wenn nicht tf_together]; +6

**Entscheidungen des Spielers:**
- Auswahl
  - „"That's a lot of column for one swimmer."“ → +tf_pointed
  - „"Volume four out of four. Is that a lot?"“ → +tf_teased
  - „Say nothing, and hand the clipboard back.“ → +tf_silent

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt teobalt_x_clipboard („He carries a clipboard.“)
- teobalt erfährt von Rowan rowan_x_bungalow7 („He lives in Bungalow 7 in the Commons with Nathan and Baylee.“) — wenn nicht !met_teobalt › wenn !isle_teobalt_done
- teobalt erfährt von Rowan rowan_x_bungalow7 („He lives in Bungalow 7 in the Commons with Nathan and Baylee.“) — wenn !met_teobalt
- lernt teobalt kennen (Teobalt Fullington) — wenn !met_teobalt
- Notiz teobalt: „Lives in Rare Hall.“ — wenn !met_teobalt
- Rowan erfährt teobalt_x_dorm („He lives in Rare Hall.“) — wenn !met_teobalt
- Rowan erfährt teobalt_x_color_code („He color-codes his lists: teal for worries, orange for ordinary, violet for solved, gray …“)
- Rowan erfährt teobalt_x_bungalow_list („He means to list the Commons bungalows: everything that goes on down there, and how much …“), teobalt_x_bungalow_irregulars („His list of the Commons row is mostly things the rules do not know about: Hedda's posters…“)
- Notiz teobalt: „Is listing everything on the Commons row that the rules do not know about (posters, cords…“
- Notiz freddie: „Swims in the cove behind the bungalows after supper, about nine minutes at a time.“
- Rowan erfährt freddie_x_evening_swims („She swims in the cove behind the bungalows after supper, about nine minutes at a time.“)
- Notiz freddie: „According to Teobalt's notes, she hums underwater and laughs at the top of his scale.“
- Rowan erfährt freddie_x_hums_underwater („She hums underwater and laughs at the top of anybody's scale.“)
- Notiz freddie: „Lives in Spectral Tower, but swims from the Commons end of the cove.“ — wenn !met_freddie
- Rowan erfährt freddie_x_spectral („She lives in Spectral Tower, and doesn't want it held against her.“) — wenn !met_freddie
- Notiz freddie: „Goes by Freddie; she does not care for Winifred.“ — wenn !met_freddie
- Rowan erfährt freddie_x_winifred („Her full name is Winifred Camara, and she answers to anything but Winifred.“) — wenn !met_freddie
- lernt freddie kennen (Freddie Camara)
- Rowan erfährt sunny_1 („She is on a sports scholarship and lifeguards at the campus pool every afternoon.“) — wenn freddie_jumped
- Notiz teobalt: „Timed Freddie's swim to the pier on the first morning: eight minutes and four seconds.“ — wenn freddie_jumped
- baylee erfährt von Rowan teobalt_x_fond_of_freddie („He has fallen for Freddie, visibly to everyone before himself.“)
- Notiz baylee: „Has noticed Teobalt at bungalow 4 two nights running.“ — wenn s.day <= 2
- Notiz baylee: „Has noticed Teobalt at bungalow 4 three nights running.“ — wenn s.day > 2
- Rowan erfährt teobalt_x_fond_of_freddie („He has fallen for Freddie, visibly to everyone before himself.“)
- weiß von Beziehung teobalt–freddie
- +rel_teobalt_freddie
- Notiz teobalt: „Keeps a column in gold ink about Freddie's evening swims. He says it is for safety.“
- Rowan erfährt teobalt_x_gold_column („He keeps a column in gold ink about Freddie's swims, her times and her facts; he says it …“)
- $tf_stage = 1

**Figuren (Anzahl Redezeilen):** teobalt (23), freddie (4), baylee (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `tf_pointed` → `tf_advice` (Tag 4–5, „Plan für einen Zufall“)
- `tf_teased` → `tf_advice` (Tag 4–5, „Plan für einen Zufall“)
- `tf_silent` → `tf_advice` (Tag 4–5, „Plan für einen Zufall“)
<!-- GEN:END -->
