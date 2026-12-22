---
id: q_teobalt_return
title: The Thing That Can't Be Scheduled X – Setz dich. Iss.
day: 33-49
time: "20:15"
block: Freitagabend / wo Rowan ist, dann Mamas Küche
strand: side
duty: skippable
thread: quest-teobalt
covers: [q_teobalt_return, q_teobalt_after]
status: neu
---

# The Thing That Can't Be Scheduled X – Setz dich. Iss.

## Kurzfassung
Freitagabend bringt Kapitän Stroud Teobalt mit einer Extrafahrt zurück (freitags fährt sonst keine Fähre), die Tasche noch auf der Schulter, grau im Gesicht, und will sofort den Ordner. Rowan sagt ihm, er soll sich setzen und essen; er hört, dass es ernst gemeint ist. Mamas Küche, zwei Schüsseln. Dann der Ordner: die Haken, und hinten auf der Seite „things I could not fix“ in Rowans Schrift, was liegen blieb, darunter das Rohr. Ging etwas schief, findet er erst den formalen Grund, warum es nicht Rowans Schuld war („The list was over-full. By design.“), und merkt, dass das seine eigene Ausrede ist: „It counts. You wrote it down.“ Die Mutter: „She's stable. It's managed.“, und auf Nachfrage mehr. Dann reißt er den unteren Streifen der Woche ab und schreibt in teal: VANCE: OFF DUTY, PERMANENTLY. „You're still on call. That's a different color.“

## Festgelegt
- Ereignis `ev_q_teobalt_return` Freitag ab 20:15 (Kapitän Strouds Extrafahrt nur für ihn, „one head short since Wednesday“; angekündigt in `q_teobalt_call`/`q_teobalt_dawn`/`q_teobalt_ring2`), sonst die zwei Tage danach 07:30–22:00; nur auf dem Campus samt Commons (`ON_CAMPUS`, Gebiete wie `STORY.weekday.CAMPUS`). Ist Rowan in der Stadt (Friday Night Draft) oder draußen, wartet er, bis Rowan zurück ist. Freitag vor 21:00 kommt er „up from the dock“ (vorher das Horn der Second Chance), ab 21:00 „has been looking for you since“. Weg in Mamas Küche mit `travel: 10`; danach steht Teobalt dort am Tisch bis 23:00 (Bühnenplatz, Var `q_teobalt_rday`).
- Freitag wird abgerechnet; Rückseite `STORY.rota.back` (verpasste und liegen gelassene Zeilen, eigene Notizen). Ohne Einträge: „There's always something.“ — „There was a pipe.“
- MS und der Schub mit fünfzehn hier auf Nachfrage, falls nicht schon in Aufbau 3 (`teobalt_x_mother_ms`, `teobalt_x_relapse_fifteen`).
- Andenken „Teobalt's Duty Roster“ (Nachname über `LNAME`), Ordner zurück, `STORY.rota.offDuty` (Schlusszeile auf dem Aushang), `QUEST.finish` (Skill „On the List“). Verpasst: zwei Tage später still fertig, Andenken über „About the folder…“ (`q_teobalt_after`).
- Fakten: `teobalt_x_q_didnt_ring`, `teobalt_x_q_off_duty`; Teobalt weiß `rowan_x_q_off_duty`.

## Ton
Müde, warm, Mama bestimmt. Teobalt zählt keine Minuten. Kein großes Wort; das Andenken ist ein Papierstreifen.

## Offene Fäden
- Keine innerhalb der Quest. Danach: Rowan bleibt „on call“ (teal).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~874 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_teobalt_return` — 71-q-teobalt.js:978 · ~778 Wörter
- `q_teobalt_after` — 71-q-teobalt.js:1047 · ~96 Wörter

**Auslöser:**
- Ereignis `ev_q_teobalt_return` → `q_teobalt_return`
- aufgerufen von `talkw_teobalt_post_placement` in Freetime teobalt
- aufgerufen von `talkw_teobalt_evening1` in Freetime teobalt
- aufgerufen von `talkw_teobalt_day2` in Freetime teobalt
- aufgerufen von `talkw_teobalt_day2@rare_lobby` in Freetime teobalt
- aufgerufen von `talkw_teobalt_classes` in Freetime teobalt
- aufgerufen von `talkw_teobalt_club_fair` in Freetime teobalt
- aufgerufen von `talkw_teobalt_bonfire` in Freetime teobalt
- aufgerufen von `talkw_teobalt_town` in Freetime teobalt
- aufgerufen von `talkw_teobalt_beach` in Freetime teobalt
- aufgerufen von `talkw_teobalt_week2` in Freetime teobalt
- aufgerufen von `talkw_eve_teobalt_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_teobalt_evening1` in Freetime eve
- aufgerufen von `talkw_eve_teobalt_day2` in Freetime eve
- aufgerufen von `talkw_eve_teobalt_classes` in Freetime eve
- aufgerufen von `talkw_eve_teobalt_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_teobalt_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_teobalt_town` in Freetime eve
- aufgerufen von `talkw_eve_teobalt_beach` in Freetime eve
- aufgerufen von `talkw_eve_teobalt_week2` in Freetime eve

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `q_teobalt_ms` ← `q_teobalt_teal` (Tag 22–43, „The Thing That Can't Be Scheduled IV – Wer teal ist“) [wenn nicht AFFN(s, ID) < 76]

**Entscheidungen des Spielers:**
- `q_teobalt_return` Auswahl
  - „"Sit down. Eat first."“
  - „"After you've eaten. Mama's."“
- `q_teobalt_return` Auswahl
  - „"And you?"“
  - „"Tell me properly."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- q_teobalt_settle3  (`q_teobalt_return`)
- +q_teobalt_excuse — wenn RO.back(s).length > 0 (`q_teobalt_return`)
- Rowan erfährt teobalt_x_mother_ms („His mother has multiple sclerosis; he has managed the family calendar around it since he …“), teobalt_x_relapse_fifteen („When he was fifteen his mother had a relapse on a morning when he had everything under co…“) — wenn nicht !!(s.flags || {})[k] (`q_teobalt_return`)
- Rowan erfährt teobalt_x_q_didnt_ring („Captain Stroud made an extra crossing on a Friday evening just to bring him back; he stoo…“) (`q_teobalt_return`)
- rota_off  (`q_teobalt_return`)
- +q_teobalt_returned (`q_teobalt_return`)
- set q_teobalt_rday (`q_teobalt_return`)
- teobalt erfährt von Rowan rowan_x_q_off_duty („Teobalt has written him off duty, permanently, on a strip of the rota; he is still on cal…“) (`q_teobalt_return`)
- Rowan erfährt teobalt_x_q_off_duty („When he came back he read Rowan's back page in his folder and gave Rowan a strip of his r…“) (`q_teobalt_return`)
- Notiz teobalt: „Came back on Friday evening; Captain Stroud made an extra crossing just for him. His moth…“ — wenn !!(s.flags || {})[k] (`q_teobalt_return`)
- Notiz teobalt: „Came back on Friday evening; Captain Stroud made an extra crossing just for him. His moth…“ — wenn !f(s) (`q_teobalt_return`)
- Affection teobalt +5 (Ran his list for three days) (`q_teobalt_return`)
- rota_off  (`q_teobalt_after`)
- +q_teobalt_after (`q_teobalt_after`)
- Rowan erfährt teobalt_x_q_off_duty („When he came back he read Rowan's back page in his folder and gave Rowan a strip of his r…“) (`q_teobalt_after`)

**Figuren (Anzahl Redezeilen):** teobalt (20), odalys (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_teobalt_returned` → Logik in 71-q-teobalt.js
- `q_teobalt_after` → Logik in 71-q-teobalt.js
<!-- GEN:END -->
