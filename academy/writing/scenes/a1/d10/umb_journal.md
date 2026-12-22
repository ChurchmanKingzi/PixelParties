---
id: umb_journal
title: Das Tagebuch am Wasserfall
day: 10-26
time: "17:30"
block: Bewegung II „Rope“
strand: main
duty: optional
thread: umbra
covers: [umb_journal]
status: ok
---

# Das Tagebuch am Wasserfall

## Kurzfassung
In der Dämmerung auf dem Felssims über Tarleinn's Falls kocht Viktor Kaffee und erzählt eine Sache gegen eine: Jacke und Kompass waren seines Vaters, das Feldtagebuch „A. HALE“ kam vor drei Jahren ohne Brief, zwölf Blätter fehlen, die letzte Zeile spricht von „the crossing“ und „Imogen“. Er nennt den Vater, Professor Aleksander Hale, und den Brief über den Höhleneinsturz. Rowan bringt eigene Funde mit (Courier, Fährschein, Jahrbuch) und tauscht ein eigenes Geheimnis – oder bleibt es schuldig.

## Festgelegt
Auf jedem Pfad (wenn die Szene läuft):
- Ort: Felssims über dem Wasserfall, Campingkocher, faustgroßer Kessel; Dämmerung 17:30–20:30 ab `vars.umb_journal_day`. Eingangssatz je nach Weg: "You held the rope. You didn't ask." / "You held the lamp. You didn't ask." / "You kept quiet when it counted." – "So I'll tell you one thing. And you'll tell me one."
- Feldjacke und Messingkompass waren seines Vaters; kamen vor drei Jahren in einem Paket, ohne Brief, ohne Absender (`viktor_6`, `viktor_x_parcel`).
- Feldtagebuch in Ölzeug, "A. HALE" geprägt, voller Fliesenskizzen; hinten zwölf Blätter sauber an der Falz entfernt (nicht gerissen). Letzte Zeile: "Tomorrow, the crossing. Imogen will keep the time and hold the line. If I am right, they are not pictures." (`viktor_7`, `viktor_x_journal_twelve_pages`).
- "Aleksander Hale. Professor of archaeology. Housemaster of a house on this island." Brief der Akademie: Höhleneinsturz bei einer genehmigten Vermessung in den Lavaröhren, er und acht seiner Schüler, Donnerstag, 13. Oktober, vor neun Jahren. "I was twelve. No bodies. My mother signed something." (`viktor_x_father_aleksander`, `viktor_x_cave_collapse_letter`, `viktor_8`).
- Flinch-Liste: Er kam unter eigenem Namen, "to see who'd flinch": die Kanzlerin (beim Vorlesen einer Liste), die Lore-Professorin, der Hüter (Silas) – "He didn't flinch at the name. He looked at my walk." (`viktor_x_flinch_list`).
- Setzt `viktor_journal_seen`. Versprechen: "Don't show anyone. Don't tell anyone. … Not Ed. Ed would go up there with a torch and a song. Not Leona. She'd make it a case." → `umb_journal_promise` (beide Antworten; „Leona could help“ → "Not yet. If ever, I'll ask her.").

Je nach Wahl:
- „Imogen. That's Professor Ashdown's first name.“ (nur wenn Rowan den Vornamen kennt) → "His graduate student. She kept the time. She held the line. Whatever either of those means." `viktor_x_imogen_line`, +1. Sonst bleibt „Imogen“ für Rowan ein Name.
- „What does 'not pictures' mean?“ → "He thought the mosaics were writing. A script. … Not pictures. Words." `viktor_x_script_theory`.
- „I'm sorry.“ → +1.
- Funde: Courier → Viktor schreibt "NO COLLAPSE" innen auf den Deckel, +3, `umb_viktor_has_courier`; Fährschein → "Saturday the fifteenth. … Two days.", +2, `umb_viktor_has_stub`; Jahrbuch-Abschrift → "I found it the first night." (mit `umb_yearbook_exact`: "A finger's width out. I checked." +1), `umb_viktor_has_yearbook`.
- Tausch (je +2, TELL an Viktor): Wildcard ("Last in sees the room best."), zitternde Hände ("They didn't on the rope."), Online-Name Best_Tarleinn ("Then you're named after the falls. Or they're named after you."), Angst vor dem Waschsalon ("Neither of us is home yet."). Nichts → "Then you owe me one." `umb_owes_secret` (einlösbar in `umb_storm`).

Nicht aufgeklärt: was „the crossing“ war, wer das Paket schickte, wer die zwölf Blätter entnahm, was Imogen „hielt“. Kein Tor, keine andere Welt; „not pictures“ bleibt eine Archäologentheorie.

## Ton
Ernst und still, getragen von Viktor; Rauschen des Wassers statt Pathos. Rowan bekommt Vertrauen als Tausch, nicht als Geständnis.

## Offene Fäden
- Ashdown = Imogen, die „die Zeit hielt“ (`umb_ashdown_after`, `umb_field`; Wahrheit laut Bibel später).
- Das Tagebuch selbst (`umb_storm`), der Traum (`umb_ruins_night`), der Spülküchen-Gang (`umb_sc_ask`).
- `umb_owes_secret`; `umb_journal_promise` (Rowan darf Ed und Leona nichts erzählen).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~978 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_journal` — 57-arc1-rope.js:846 · ~978 Wörter

**Auslöser:**
- Ereignis `umb_journal` → `umb_journal` 17:30–20:30
- Platz `waterfall` (viktor) → `umb_journal`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `umb_courier_index` ← `umb_yearbook` (Tag 4–26, „Jahrbuch Band drei und der Courier“) [über umb_yearbook › Option „Find the Courier for the same year.“]
- `umb_ferry_stub` ← `umb_pawn` (Tag 6–26, „Das Pfandhaus und der Fährschein“) [Option „"Whose was it?"“ › wenn !(s.flags || {})[k] › Option „"They?"“]
- `umb_rope_held` ← `umb_gorge` (Tag 8, „Nacht an der Hängebrücke“)
- `umb_ruins_night` ← `umb_ruins_night` (Tag 15–17, „Nacht im Ruinenfeld“)
- `umb_yearbook_copied` ← `umb_yearbook` (Tag 4–26, „Jahrbuch Band drei und der Courier“) [Option „Copy the scrap of caption into your notebook.“]
- `umb_yearbook_exact` ← `umb_yearbook` (Tag 4–26, „Jahrbuch Band drei und der Courier“) [Option „Put it back exactly: a finger's width out of line.“]
- hat gehört `viktor:rowan_fear` ← (Motor/Hülle oder nie gesetzt)
- hat gehört `viktor:rowan_x_hands_shake` ← (Motor/Hülle oder nie gesetzt)
- hat gehört `viktor:rowan_x_online_handle` ← (Motor/Hülle oder nie gesetzt)
- hat gehört `viktor:rowan_x_wildcard` ← (Motor/Hülle oder nie gesetzt)
- weiß `rowan_fear` („Being sent home to the laundromat having proved he only ever belonged…“) ← (Motor/Hülle oder nie gesetzt)
- weiß `rowan_x_hands_shake` („His hands shake at a physical table until the first card goes down.“) ← (Motor/Hülle oder nie gesetzt)
- weiß `rowan_x_online_handle` („Online he plays as Best_Tarleinn and sits in the top ten of the ladde…“) ← (Motor/Hülle oder nie gesetzt)
- weiß `rowan_x_wildcard` („He got in as the Wildcard: the last seat of the year, admitted at the…“) ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- Auswahl
  - „"Imogen. That's Professor Ashdown's first name."“ (nur wenn { if ((s.flags || {}).ashdown_first_name) return true; const r = (s.know && s.know.r) || {}; return r.ashdown_1 != null…) → Affection viktor +1 (Knew whose name it was); Rowan erfährt viktor_x_imogen_line („The last line of his father's journal names 'Imogen', Professor Ashdown's first name: 'Im…“)
  - „"What does 'not pictures' mean?"“ → Rowan erfährt viktor_x_script_theory („He thinks his father believed the mosaics were a script: 'Not pictures. Words.'“)
  - „"I'm sorry."“ → Affection viktor +1 (Said sorry and meant it)
- Auswahl [wenn (umb_courier_index && !umb_viktor_has_courier) || (umb_ferry_stub && !umb_viktor_has…]
  - „"The school paper had the survey. It never had a collapse."“ (nur wenn f.every(g => g(s))) → Affection viktor +3 (Brought me a word I didn't have); +umb_viktor_has_courier
  - „"There's a ferry ticket in the pawnshop. Saturday the fifteenth of October. Nine years back."“ (nur wenn f.every(g => g(s))) → Affection viktor +2 (Brought me a date); +umb_viktor_has_stub
  - „"I copied the caption from the yearbook. Volume three."“ (nur wenn f.every(g => g(s))) → +umb_viktor_has_yearbook
  - „That's all I've got.“
- Auswahl
  - „"I'm the Wildcard. Last seat of the year."“ (nur wenn !HEARD(s, "viktor", "rowan_x_wildcard")) → viktor erfährt von Rowan rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour.“); Affection viktor +2 (Traded a secret)
  - „"My hands shake at a real table. Every time."“ (nur wenn !HEARD(s, "viktor", "rowan_x_hands_shake")) → viktor erfährt von Rowan rowan_x_hands_shake („His hands shake at a physical table until the first card goes down.“); Affection viktor +2 (Traded a secret)
  - „"Online I'm Best_Tarleinn. Top ten."“ (nur wenn !HEARD(s, "viktor", "rowan_x_online_handle")) → viktor erfährt von Rowan rowan_x_online_handle („Online he plays as Best_Tarleinn and sits in the top ten of the ladder.“); Affection viktor +2 (Traded a secret)
  - „"I'm scared they'll send me home to the laundromat. That I only ever belonged on a phone."“ (nur wenn !HEARD(s, "viktor", "rowan_fear")) → viktor erfährt von Rowan rowan_fear („Being sent home to the laundromat having proved he only ever belonged on a phone.“); Affection viktor +2 (Traded a secret)
  - „"I don't have one worth trading."“ → +umb_owes_secret
- Auswahl
  - „"I won't."“ → +umb_journal_promise
  - „"Leona could help, though."“ → +umb_journal_promise

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +viktor_journal_seen
- Rowan erfährt viktor_6 („The field jacket and the compass belonged to someone else, and he checks the compass when…“), viktor_x_parcel („His father's field jacket, compass and journal reached him three years ago in a parcel wi…“)
- Rowan erfährt viktor_7 („He carries an old leather notebook he reads far more often than he writes in.“), viktor_x_journal_twelve_pages („He carries his father's field journal in oilcloth inside his jacket; its last twelve page…“)
- Rowan erfährt viktor_x_father_aleksander („His father was Professor Aleksander Hale, archaeologist and housemaster of Umbra House.“), viktor_x_cave_collapse_letter („The Academy wrote that his father died in a cave collapse on an authorized survey on Thur…“), viktor_8 („He came to the island to find out what happened to someone, and the card game is his cove…“)
- Rowan erfährt viktor_x_flinch_list („He enrolled under his own name to see who would flinch at it: the Chancellor, Professor A…“)
- Notiz viktor: „His father was Professor Aleksander Hale, housemaster of Umbra House; the Academy wrote i…“

**Figuren (Anzahl Redezeilen):** viktor (28)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `viktor_journal_seen` → `umb_pawn` (Tag 6–26, „Das Pfandhaus und der Fährschein“), `umb_field` (Tag 13, „Field Section I: das Ruinenfeld“), `umb_ruins_night` (Tag 15–17, „Nacht im Ruinenfeld“), `umb_ghost_watch` (Tag 22, „Geisterwache auf dem Quad“), `umb_door` (Tag 25, „Die Tür von Zimmer 9“), Logik in 55d-week2-events.js, +4
- weiß `viktor_x_imogen_line` („The last line of his father's journal names 'Imogen', Professor Ashdo…“) → `umb_field` (Tag 13, „Field Section I: das Ruinenfeld“)
- `umb_viktor_has_courier` → Logik in 57-arc1-rope.js
- `umb_viktor_has_stub` → Logik in 57-arc1-rope.js
- `umb_viktor_has_yearbook` → Logik in 57-arc1-rope.js
- `umb_owes_secret` → `umb_storm` (Tag 23, „Die Bö und das nasse Tagebuch“)
<!-- GEN:END -->
