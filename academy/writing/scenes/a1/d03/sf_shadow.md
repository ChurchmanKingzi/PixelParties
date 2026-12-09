---
id: sf_shadow
title: Sammy beschattet Fiona auf der Club Fair
day: 3
time: "14:30"
block: Nachmittag
strand: side
duty: skippable
thread: sammy-fiona
covers: [sf_shadow]
status: ok
---

# Sammy beschattet Fiona auf der Club Fair

## Kurzfassung
Auf der Club Fair schreitet Fiona durch die Stände, und Sammy folgt ihr zehn Schritte dahinter und ahmt jede Pause nach. Er versteckt sich neben Rowan hinter dem Astronomie-Tisch und gesteht, dass er lernen will, wie sie das macht. Rowan schickt ihn hin, neckt ihn oder spricht selbst mit Fiona.

## Festgelegt
- Tag 3, 14:30–16:30 auf dem Quad (Ersatz für eine Club Fair, die es als Ort noch nicht gibt; morgens Flugblatt unter der Tür). Ereignis beim Betreten des Quads und Figuren Sammy/Fiona; Bedingung `met_sammy`, `met_fiona`, `sf_stage` 0. Danach ist Fiona ab 16:45 für `tod_invite` an der Bungalow-Reihe.
- Marit steht am Stand des Theaterclubs auf einem Stuhl, ruft durch ein gerolltes Plakat: Fiona ist „the RAVEN“, Sammy ihr „SHADOW“ („ten paces, never nine“); Vorsprechen am Donnerstag, „Shadows especially welcome!“
- Sammy zählt beim Stehenbleiben lautlos bis drei; ein Junge mit Schachuhren läuft ihm in den Rücken („Nobody walks into her“). Er hat ein Notizbuch mit nummerierten Sätzen, das niemand lesen darf.
- Bewunderung, kein Schwarm: „She's the card.“ (bei „crush“), „Because she's *real*“ (bei „Why her?“), mit `fiona_slip` das Bild vom Efeu („I'm still at the stage where you can see the nails“).
- Ausgänge: `sf_shadow_went` – Sammy geht hin und sagt nur „…Ominous weather.“ (er hatte siebzehn Dinge notiert); Fiona hebt die Braue zu Rowan. `sf_shadow_teased` – Sammy folgt nun mit zwanzig Schritten hinter Dingen, Fiona weiß es ohne sich umzudrehen. `sf_shadow_told` – Fiona: Sie weiß es seit dem Brunnen, „a creditable pause“; niemand habe je gefragt, es zu lernen; „I shall attend to it myself.“ Sammy unterstreicht „creditable“ zweimal.
- Fiona weiß auf jedem Pfad, dass Sammy sie nachahmt (`sammy_x_imitates_fiona`). Setzt REL sammy–fiona, `sf_stage` = 1.

## Ton
Sanfte Slapstick-Komödie auf einem vollen Platz: Sammys zwei Stimmen, Marits Kommentar, Fionas Unbewegtheit. Unter dem Witz eine echte Sehnsucht, gesehen zu werden.

## Offene Fäden
- Marits Vorsprechen am „Thursday“ wird nicht aufgegriffen.
- Im selben Text trägt Marit „little enamel flames“, ihr Alias heißt aber „Girl with orange bows“.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~1376 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `sf_shadow` — 43-sammy-fiona.js:51 · ~1376 Wörter

**Auslöser:**
- Ereignis `pp_sf_shadow` → `sf_shadow`, Tag 3 14:30–16:30
- Platz `quad` (fiona) → `sf_shadow`
- Platz `quad` (sammy) → `sf_shadow`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `chat_sammy_orbit` ← `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) [über ferry_sammy › wenn nicht met_sammy › wenn !(chat_sammy_ferry_1 &…]
- `fiona_ferry_met` ← `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) [wenn nicht met_fiona]
- `fiona_slip` ← `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) [wenn nicht met_fiona]; `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [wenn !row_b4_seen › wenn !met_fiona]
- `met_fiona` ← `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › w…]; `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) [wenn nicht met_fiona]; `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [wenn !row_b4_seen › wenn !met_fiona]; +9
- `met_marit` ← `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [wenn nicht met_marit]; `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [wenn nicht isle_marit_done › wenn !met_marit]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); +6
- `met_sammy` ← `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › w…]; `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › w…]; `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_sammy` (Tag 1, „Sammy am Bug, festgehakt“) [wenn nicht met_sammy]; +12
- `row_b4_seen` ← `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [wenn !row_b4_seen]
- $sf_stage ← `sf_lesson` (Tag 6–8, „Fionas Lektionen auf der Veranda“); `sf_defend` (Tag 12, „Sammy verteidigt Fiona am Ladder Board“); `sf_friends` (Tag 16–18, „Ein schwarzer Schal für einen Winter, den es nicht gibt“)

**Entscheidungen des Spielers:**
- Auswahl
  - „"Is who looking?"“ → Rowan erfährt fiona_x_dorm („She lives in Bungalow 4 in the Commons, with Maisie and Leona.“)
  - „Look anyway.“
  - „"Sammy. Are you following Fiona?"“
- Auswahl
  - „"Sammy. Have you got a crush on her?"“ → Affection sammy +1 (Asked me straight); Notiz sammy: „Says he does not have a crush on Fiona: she is like a card he did not know he was allowed…“; Rowan erfährt sammy_x_admires_fiona („He admires Fiona's whole way of being and wants to know how she does it; h…
  - „"Why her?"“ → Notiz sammy: „Admires Fiona Blackwood: he thinks she is the real thing he is only pretending to be.“; Rowan erfährt sammy_x_admires_fiona („He admires Fiona's whole way of being and wants to know how she does it; he insists it is…“)
  - „"She's putting it on too, you know. Same as you."“ (nur wenn fiona_slip) → Notiz sammy: „Thinks that if Fiona's manner is an act, she has worn it so long it has grown on, like iv…“; Rowan erfährt sammy_x_admires_fiona („He admires Fiona's whole way of being and wants to know how she does it; he insists it is…“)
- Auswahl [Option „"Go over and say hello. In the other voice."“]
  - „"She looked at you, though. Properly. Nobody else got that today."“ → Affection sammy +2 (Sent me anyway)
  - „"It is quite ominous. There's a cloud over the volcano."“ → Affection sammy +1 (Let me be right)
- Auswahl
  - „"Go over and say hello. In the other voice."“ → fiona erfährt von Rowan sammy_x_imitates_fiona („He copies Fiona's walk, her pauses and her manner, and takes notes on them.“); Rowan erfährt sammy_4 („He keeps a small notebook of mysterious things to say, numbered.“); Notiz sammy: „Had seventeen things writ…
  - „"You've been doing her walk at the tomatoes for five minutes. The tomato girl thinks you're about to curse them."“ → Notiz fiona: „Seemed to know Sammy was following her round the Club Fair, without once turning round.“; fiona erfährt von Rowan sammy_x_imitates_fiona („He copies Fiona's walk, her pauses and her manner, and takes notes on them.“); +sf_shadow_teased
  - „"Stay here. I'll have a word with her."“ → fiona erfährt von Rowan sammy_x_imitates_fiona („He copies Fiona's walk, her pauses and her manner, and takes notes on them.“); Notiz fiona: „Knew Sammy had been following her since the fountain, and called his pause 'creditable'.“; Rowan erfährt sammy_x_dorm…

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt sammy_x_imitates_fiona („He copies Fiona's walk, her pauses and her manner, and takes notes on them.“)
- Rowan erfährt marit_4 („She wears the enamel flame clips in her hair every day and has seven identical sets.“)
- rowan, fiona, marit bezeugen sammy_x_imitates_fiona („He copies Fiona's walk, her pauses and her manner, and takes notes on…“)
- rowan, fiona, sammy bezeugen marit_x_theater_recruiter („She recruited for the theater club from a trunk at the Club Fair: ele…“)
- Notiz marit: „Ran the theater club's stall at the Club Fair, narrating Sammy shadowing Fiona through a …“
- Notiz marit: „Calls Fiona 'the Raven'.“
- rowan, fiona, sammy bezeugen marit_x_calls_fiona_raven („She calls Fiona 'the Raven'.“)
- Haltung sammy→marit -1 (Narrated his shadowing to the whole Quad)
- Rowan erfährt sammy_x_two_voices („He puts on a low, ominous voice; his real one is ordinary, sweet and northern, and jumps …“)
- Notiz sammy: „Has been practicing Fiona's walk and her way of stopping dead, so far without success.“
- Notiz sammy: „Keeps a small notebook of numbered lines to say, and does not let anyone read it.“
- Rowan erfährt sammy_4 („He keeps a small notebook of mysterious things to say, numbered.“)
- weiß von Beziehung sammy–fiona
- +rel_sammy_fiona
- Notiz sammy: „Admires Fiona and wants to learn her manner from her; when she looks at him he cannot get…“
- Rowan erfährt sammy_x_admires_fiona („He admires Fiona's whole way of being and wants to know how she does it; he insists it is…“)
- $sf_stage = 1

**Figuren (Anzahl Redezeilen):** sammy (26), fiona (5), marit (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `sammy_4` („He keeps a small notebook of mysterious things to say, numbered.“) → Freetime sammy
- `sf_shadow_went` → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), `sf_lesson` (Tag 6–8, „Fionas Lektionen auf der Veranda“)
- `sf_shadow_teased` → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- `sf_shadow_told` → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), `sf_lesson` (Tag 6–8, „Fionas Lektionen auf der Veranda“)
- $sf_stage → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), `sf_lesson` (Tag 6–8, „Fionas Lektionen auf der Veranda“), `sf_defend` (Tag 12, „Sammy verteidigt Fiona am Ladder Board“), `sf_friends` (Tag 16–18, „Ein schwarzer Schal für einen Winter, den es nicht gibt“)
<!-- GEN:END -->
