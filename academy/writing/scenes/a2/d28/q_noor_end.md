---
id: q_noor_end
title: The Ruling VI – Ein Haken für eine Tasse
day: 28-63
time: "19:00"
block: Abend / Ash and Ante (Swap Night)
strand: side
duty: skippable
thread: quest-noor
covers: [q_noor_end, q_noor_after]
status: neu
---

# The Ruling VI – Ein Haken für eine Tasse

## Kurzfassung
Am Sonntag nach der Übergabe sitzen Vigo und Ansel zum ersten Mal seit zwölf Jahren am selben Ende des Stammtischs und verlieren langsam dieselbe Partie. Ist die Mühle nicht repariert, steht das Lager in Öltuch zu Vigos Füßen; er trägt es am nächsten Morgen selbst hinauf. Im Vigo- oder Allein-Weg zeigt Ansel den geöffneten Brief („Your young judge came up the hill and read hers to me.“). Merrick erzählt das Finale zum ersten Mal richtig und sieht zu Noor: „Yes.“ Maeve hängt einen von Vigo geschmiedeten Haken mit einer kleinen Hammerklinge für Noors Teetasse auf: „Five nights at the table, or one ruling. House rule.“ Noor gibt Rowan die Abschrift des Urteils mit Rowan als Zeuge und nimmt ihre Akte zurück. Allein-Weg: „You let me be correct on my own. I am good at that. I did not want to be.“

## Festgelegt
- Noor am Fenster (stageAt), Beginn 19:00–22:00 (so kommt Rowan an Tag 35, 42 und 56 auch nach Ashtons Party, Fionas Geburtstag bzw. Marits Vorstellung noch hin; sie sitzt bis 22:30, die Szene kostet 30 Minuten), Ansel am Stammtisch (8/10) 18:45–22:00; Rückfall-Ereignis `ev_q_noor_end`. `QUEST.finish` (Skill „Called Turn“).
- Mühle: `q_noor_carry` → am Morgen danach `mill_fixed`, Job `mill_part` entfällt (`STORY.jobs.drop`, `up` am Job), ein „Mill Bearing“ in der Tasche nimmt Vigo schon am Abend an sich. Die Umschlag-Szene `ansel_letter` (96-food.js) erscheint danach nicht mehr; stattdessen `ansel_letter_open`.
- Gegenstand „Noor's Ruling“ (Andenken, Text mit `INIT`/`LNAME`); „Noor's Case Notes“ geht zurück.
- Verpasst oder kein Ende-Sonntag mehr: still fertig (`q_noor_missed_end`); `q_noor_after` bei Noor gibt die Abschrift nach.
- Fakten: `noor_x_q_hook`, `rowan_x_q_witness`, ggf. `noor_x_q_alone`.

## Ton
Die Kneipe wird stufenweise still; Merrick einmal leise; Maeve trocken; Noor wortkarg.

## Offene Fäden
- Keine. Danach sagt Ansel auf Nachfrage, Vigo komme mittwochs hinauf und sie spielten.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~880 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_noor_end` — 71-q-noor.js:551 · ~691 Wörter
- `q_noor_after` — 71-q-noor.js:613 · ~189 Wörter

**Auslöser:**
- Ereignis `ev_q_noor_end` → `q_noor_end` 19:00–22:00
- aufgerufen von `talkw_noor_post_placement` in Freetime noor
- aufgerufen von `talkw_noor_evening1` in Freetime noor
- aufgerufen von `talkw_noor_day2` in Freetime noor
- aufgerufen von `talkw_noor_day2@rare_lobby` in Freetime noor
- aufgerufen von `talkw_noor_classes` in Freetime noor
- aufgerufen von `talkw_noor_club_fair` in Freetime noor
- aufgerufen von `talkw_noor_bonfire` in Freetime noor
- aufgerufen von `talkw_noor_town` in Freetime noor
- aufgerufen von `talkw_noor_beach` in Freetime noor
- aufgerufen von `talkw_noor_week2` in Freetime noor
- aufgerufen von `talkw_eve_noor_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_noor_evening1` in Freetime eve
- aufgerufen von `talkw_eve_noor_day2` in Freetime eve
- aufgerufen von `talkw_eve_noor_classes` in Freetime eve
- aufgerufen von `talkw_eve_noor_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_noor_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_noor_town` in Freetime eve
- aufgerufen von `talkw_eve_noor_beach` in Freetime eve
- aufgerufen von `talkw_eve_noor_week2` in Freetime eve

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +q_noor_carry (`q_noor_end`)
- noor erfährt von Rowan rowan_x_q_witness („He is named as witness on Noor's ruling on the island final; she gave him the fair copy.“) — wenn nicht ROUTE(s) === "alone" (`q_noor_end`)
- Rowan erfährt rowan_x_q_witness („He is named as witness on Noor's ruling on the island final; she gave him the fair copy.“), noor_x_q_hook („Maeve hung a hook for Noor's teacup at the Ash and Ante, forged by Vigo: five nights at t…“) — wenn nicht ROUTE(s) === "alone" (`q_noor_end`)
- +q_noor_ended — wenn nicht ROUTE(s) === "alone" (`q_noor_end`)
- +q_noor_letter_open — wenn nicht ROUTE(s) === "alone" (`q_noor_end`)
- set q_noor_sit — wenn nicht ROUTE(s) === "alone" (`q_noor_end`)
- Notiz noor: „Has her own hook at the Ash and Ante now, for her teacup: one ruling instead of five nigh…“ — wenn nicht ROUTE(s) === "alone" (`q_noor_end`)
- Notiz merrick: „Told the island final right, for the first time, and looked at Noor to check.“ — wenn nicht ROUTE(s) === "alone" (`q_noor_end`)
- Notiz maeve: „Hung a hook for Noor: five nights at the table, or one ruling. House rule.“ — wenn nicht ROUTE(s) === "alone" (`q_noor_end`)
- Affection maeve +1 (Was there when the hook went up) — wenn nicht ROUTE(s) === "alone" (`q_noor_end`)
- Rowan erfährt noor_x_q_alone („After going to Vigo alone with her ruling she told Rowan: 'You let me be correct on my ow…“) — wenn ROUTE(s) === "alone" (`q_noor_end`)
- noor erfährt von Rowan rowan_x_q_witness („He is named as witness on Noor's ruling on the island final; she gave him the fair copy.“) (`q_noor_after`)
- Rowan erfährt rowan_x_q_witness („He is named as witness on Noor's ruling on the island final; she gave him the fair copy.“), noor_x_q_hook („Maeve hung a hook for Noor's teacup at the Ash and Ante, forged by Vigo: five nights at t…“) (`q_noor_after`)
- +q_noor_after_done (`q_noor_after`)

**Figuren (Anzahl Redezeilen):** noor (7), vigo (4), ansel (3), merrick (3), maeve (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_noor_carry` → Logik in 71-q-noor.js
- `q_noor_ended` → Logik in 71-q-noor.js
- `q_noor_letter_open` → Logik in 71-q-noor.js, Logik in 96-food.js
<!-- GEN:END -->
