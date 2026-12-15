---
id: q_noor_deliver
title: The Ruling V – Am Amboss
day: 27-56
time: "10:00"
block: Wochenende / Schmiede bzw. Mühle und Schmiede
strand: side
duty: skippable
thread: quest-noor
covers: [q_noor_deliver]
status: neu
---

# The Ruling V – Am Amboss

## Kurzfassung
Weg Vigo: In der Schmiede liest Vigo das Urteil mit Brille, legt die Zange darauf. „I know. I've known for twelve years.“ – „Then you have known longer than anyone.“ Noors einziges „To be precise —“: „He was right, and not for the reason he gave. And you were right, Mr. Stahl, about everything except the one thing that mattered.“ Vigo nennt Seite vierzig des Regelbuchs, seine rechte Hand zittert; „Sunday. Maeve's. If he comes down, I sit with him. If he does not come down, I go up.“ Draußen dankt Noor: „I would have done it alone. I would have done it correctly. I did not want to.“ Weg Ansel: Erst an der Mühle; Ansel öffnet nach zwölf Jahren den Umschlag mit Noors Urteil in der anderen Hand, das Komitee schreibt dasselbe, er lacht: „Right and wrong at once. That's judging.“ Dann zu Fuß hinunter zu Vigo.

## Festgelegt
- Noor steht zum Termin per `STORY.stageAt` in der Schmiede (old_lanes__16, 7/7) bzw. in der Mühle (fields__0, 8/6) oder an der Mühlentür (fields 53/21); Klick auf Noor spielt die Szene.
- Stufe 5, `q_noor_delivered`, `q_noor_end_day` = nächster Sonntag (nicht 63, sonst kein Ende-Abend); Noor nennt ihn („Tomorrow“, „Sunday“).
- Weg Ansel: `q_noor_letter_open`; Ende der Szene an der Ash and Ante/Old Lanes (`goto w_well_court`).
- Fakten: `vigo_x_q_known`, `vigo_secret`, `ansel_x_q_letter_open`, `ansel_secret`; Noor erfährt `rowan_x_q_came_along`.

## Ton
Vigo kaum Worte, Werkstattgeräusche; Ansel rostiges Lachen. Noor bleibt genau.

## Offene Fäden
- Der Ende-Sonntag in der Ash and Ante (`q_noor_end`).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~1199 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_noor_deliver` — 71-q-noor.js:506 · ~1199 Wörter

**Auslöser:**
- (keiner im Code gefunden: Aufruf aus einer Hülle oder einem System)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt vigo_x_q_known („Hearing Noor's ruling at the anvil, he said he had known for twelve years. Page forty of …“), vigo_secret („The ruling Ansel called against him in the island final was right. Vigo found it in the r…“) — wenn nicht ROUTE(s) === "ansel"
- Notiz vigo: „Read Noor's ruling on the island final at the anvil: "I know. I've known for twelve years…“ — wenn nicht ROUTE(s) === "ansel"
- Affection noor +3 (Went with me to the smithy) — wenn nicht ROUTE(s) === "ansel"
- Affection vigo +2 (Brought the ruling to the forge) — wenn nicht ROUTE(s) === "ansel"
- noor erfährt von Rowan rowan_x_q_came_along („He went with Noor when she read her ruling on the island final to the men it was about.“) — wenn nicht ROUTE(s) === "ansel"
- +q_noor_letter_open — wenn ROUTE(s) === "ansel"
- Rowan erfährt ansel_x_q_letter_open („He opened the committee's letter after twelve years, with Noor's ruling in his other hand…“), ansel_secret („After the final he wrote to the rules committee on the mainland to ask whether his ruling…“) — wenn ROUTE(s) === "ansel"
- Affection ansel +3 (Brought the ruling up the hill first) — wenn ROUTE(s) === "ansel"
- Notiz ansel: „Opened the committee's letter after twelve years, with Noor's ruling in his other hand. T…“ — wenn ROUTE(s) === "ansel"
- set q_noor_from_mill — wenn ROUTE(s) === "ansel"
- Rowan erfährt vigo_x_q_known („Hearing Noor's ruling at the anvil, he said he had known for twelve years. Page forty of …“), vigo_secret („The ruling Ansel called against him in the island final was right. Vigo found it in the r…“) — wenn ROUTE(s) === "ansel"
- Notiz vigo: „Read Noor's ruling on the island final at the anvil: "I know. I've known for twelve years…“ — wenn ROUTE(s) === "ansel"
- Affection noor +2 (Took it to the man who asked, then down the hill) — wenn ROUTE(s) === "ansel"
- Affection vigo +1 (Brought the ruling down the hill) — wenn ROUTE(s) === "ansel"
- noor erfährt von Rowan rowan_x_q_came_along („He went with Noor when she read her ruling on the island final to the men it was about.“) — wenn ROUTE(s) === "ansel"
- set q_noor_delivered
- set q_noor_end_day
- Notiz noor: „Read her ruling to Vigo herself, with you beside her.“

**Figuren (Anzahl Redezeilen):** noor (16), vigo (8), ansel (3)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_noor_letter_open` → Logik in 71-q-noor.js, Logik in 96-food.js
<!-- GEN:END -->
