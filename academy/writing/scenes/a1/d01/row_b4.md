---
id: row_b4
title: Die Veranda von Bungalow 4
day: 1
time: "11:20"
block: Insel (Commons)
strand: character
duty: optional
covers: [row_b4, chat_row_b4, row_b4_candle]
status: ok
---

# Die Veranda von Bungalow 4

## Kurzfassung
Auf der Veranda von Bungalow 4 lötet Maisie an den Eingeweiden eines Projektors, Fiona sitzt mit Kerze und Sonnenschirm im tiefen Schatten, und Leona sitzt so unauffällig auf der Stufe, dass Rowan sie zuerst übersieht. Rowan kann Maisie nach dem Hologramm fragen, Fiona nach der Nadel oder ihrer Mutter, sich zu Leona setzen oder nur grüßen; danach bleibt er bei einer der drei oder fordert eine heraus.

## Festgelegt
- Maisie, Fiona und Leona wohnen in Bungalow 4 (`maisie_x_dorm`, `fiona_x_dorm`, `leona_x_dorm`); wer noch nicht bekannt ist, stellt sich hier vor (`met_maisie`, `met_fiona`, `met_leona`). Kannte Rowan nicht alle, nennt er Bungalow 7 (`row_b4_names`) – Maisie hat „den Lauten“ (Nathan) schon durch die geschlossene Tür gehört.
- Rowan trägt inzwischen seinen Blazer; Maisie (von der Fähre) kommentiert das.
- Trifft Rowan Fiona hier zum ersten Mal, rutscht ihr die helle Stimme bei „pleased to meet you“ heraus (`fiona_slip`, `fiona_x_real_voice`); die Kerze brennt auf der Reling ohne Laterne.
- Maisie: „Not one of us knew till the door.“ Hat Leona es Rowan auf der Fähre verraten (`leona_told_b4`), wechseln Rowan und Leona nur einen Blick – das Geheimnis bleibt ihres. Hat Rowan Freddie getroffen, hat sie die Muscheln auf Maisies Reling gelegt (`freddie_x_shells`).
- Einstieg: Maisies Hologramm zum Händeschütteln (`maisie_holo_island`, `maisie_want`), Fionas Sargnadel und das Bestattungsinstitut (`fiona_5`, `fiona_funeral_home`) bzw. ihre Postkarte an die Mutter („The pin has been admired“, `fiona_x_postcard_home`) oder ein stilles Sitzen bei Leona.
- Gespräch (`chat_row_b4`): Maisie driftet beim Erklären weg (`maisie_x_drifts_off`) und lobt Rowans ruhige Hände, wenn er ihr hilft („It's empty ones that shake“). Fiona liest uralte Regengedichte (`fiona_x_rain_poems`) und mag Rowans Antwort über Regen überm Waschsalon; ihre Kerze ist nie ausgegangen, sie versteckt ihre Witze (`fiona_x_hides_jokes`), Maisie findet sie „a right laugh“. Leona zählt die Ausgänge der Commons – ein Haupteingang, vier Wege hinaus (`leona_x_counts_exits`), die Hintertür der Wäscherei zum Strand klemmt; sie schläft am Fenster (`leona_x_window_bed`) und merkt sich, dass Rowan sich zu ihr gesetzt hat.
- Von hier starten die Herausforderungen an Maisie, Fiona und Leona (vor den Placements).

## Ton
Gemütlich-chaotische Werkstatt-Atmosphäre: Maisies Werkeln und Fluchen, Fionas Gothic-Deadpan, Leonas leise Präzision. Warm, mit vielen kleinen Rückgriffen auf die Fähre.

## Offene Fäden
- Fiona: „You may come back after dark“ (Gedicht nach Einbruch der Dunkelheit).
- Maisie: „Come and hold things whenever you like.“
- Leonas noch nicht gefundener Geheimgang der Commons.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (3, zusammen ~2239 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `row_b4` — 38-rows.js:1569 · ~1039 Wörter
- `chat_row_b4` — 38-rows.js:1706 · ~1058 Wörter
- `row_b4_candle` — 38-rows.js:1887 · ~142 Wörter

**Auslöser:**
- (keiner im Code gefunden: Aufruf aus einer Hülle oder einem System)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `fiona_ferry_candle` ← `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) [wenn nicht met_fiona › Option „Crouch and cup your hands round the la…]
- `fiona_ferry_met` ← `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) [wenn nicht met_fiona]
- `fiona_funeral_home` ← `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) [über ferry_fiona › wenn nicht met_fiona › wenn !(chat_fiona_ferry_1 &…]
- `leona_ferry_met` ← `meet_leona` (Tag 1, „Leona am Musterplan“) [wenn nicht met_leona]
- `leona_said_face` ← `meet_leona` (Tag 1, „Leona am Musterplan“) [wenn nicht met_leona › Option „"Sorry. I didn't see you there."“]
- `leona_told_b4` ← `meet_leona` (Tag 1, „Leona am Musterplan“) [über ferry_leona › wenn nicht met_leona › wenn !(chat_leona_ferry_1 &…]
- `maisie_ferry_holo` ← `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) [über ferry_maisie › wenn nicht met_maisie › wenn !(chat_maisie_ferry_…]
- `maisie_ferry_met` ← `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) [wenn nicht met_maisie]
- `met_fiona` ← `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › w…]; `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) [wenn nicht met_fiona]; `tod_invite` (Tag 3, „Fionas Einladung zu Truth or Dare“); +8
- `met_freddie` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) [wenn nicht met_freddie]; `isle_freddie` (Tag 1, „Freddie und der Einsiedlerkrebs“) [wenn nicht isle_freddie_done › wenn !met_freddie]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to…]; +10
- `met_leona` ← `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › w…]; `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_leona` (Tag 1, „Leona am Musterplan“) [wenn nicht met_leona]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); +9
- `met_maisie` ← `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › w…]; `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_maisie` (Tag 1, „Maisie repariert die Schottlampe“) [wenn nicht met_maisie]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); +5
- `fiona_knows_laundromat` ← `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) [über ferry_fiona › wenn nicht met_fiona › wenn !(chat_fiona_ferry_1 &…]
- `leona_said_knox` ← `meet_leona` (Tag 1, „Leona am Musterplan“) [über ferry_leona › wenn nicht met_leona › über chat_leona_ferry › wen…]; Freetime leona [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn ni…]

**Entscheidungen des Spielers:**
- `row_b4` Auswahl [wenn !row_b4_seen]
  - „"What are you building, Maisie? Is that a hologram projector?"“ (nur wenn !maisie_ferry_holo) → Rowan erfährt maisie_want („To shake hands with a hologram she built.“), maisie_x_holo_flat („She thinks every hologram she has seen, the island's included, is flat and flickering: 'a…“); fiona, leona bezeugen maisie_want („To shake hands with a hologram she …
  - „"Is that the one you mean to shake hands with, Maisie?"“ (nur wenn maisie_ferry_holo) → Rowan erfährt maisie_x_holo_flat („She thinks every hologram she has seen, the island's included, is flat and flickering: 'a…“); +maisie_holo_island; Affection maisie +3 (Remembered the handshake)
  - „"That is a very good pin, Fiona. Where did it come from?"“ (nur wenn !fiona_funeral_home) → Rowan erfährt fiona_x_coffin_pin („The small silver coffin pinned to her collar was a gift from her mother.“), fiona_5 („Her family are undertakers in Hollowcliff, and she talks about death the way a baker talk…“); maisie, leona bezeugen fiona_5 („Her family …
  - „"Have you written to your mother yet, Fiona? About the island?"“ (nur wenn fiona_funeral_home) → Rowan erfährt fiona_x_postcard_home („On her first day she sent her mother a postcard: 'Arrived. Sunny. Regrettable. The pin ha…“); Affection fiona +3 (Remembered her mother)
  - „Sit with Leona.“ → Affection leona +3 (Sat with her)
  - „Nod to all three, and keep it short.“
- `chat_row_b4` Auswahl [wenn !(chat_maisie_done && chat_fiona_done && chat_leona_done) || ["maisie", "fiona", "le…]
  - „"What's stopping it?"“ → Rowan erfährt maisie_x_drifts_off („When a problem grips her she goes quiet and drifts off mid-task; she asks people to tap t…“)
  - „"And if it never works?"“
- `chat_row_b4` Auswahl [wenn !(chat_maisie_done && chat_fiona_done && chat_leona_done) || ["maisie", "fiona", "le…]
  - „"They're not, usually."“ → maisie erfährt von Rowan rowan_x_hands_shake („His hands shake at a physical table until the first card goes down.“)
  - „Say nothing. Hand her the next lens.“
- `chat_row_b4` Auswahl [wenn !(chat_maisie_done && chat_fiona_done && chat_leona_done) || ["maisie", "fiona", "le…]
  - „"How does it work? The projector, I mean."“ (nur wenn !chat_maisie_1) → Rowan erfährt maisie_3 („She wants to make a hologram solid enough to touch, and talks about it as a matter of whe…“); Affection maisie +2 (Asked how it works); +chat_maisie_1
  - „"Can I hold something? I'm not much use, but I can hand you things."“ (nur wenn !chat_maisie_2) → Rowan erfährt maisie_like_2 („An extra pair of hands that does what it is told“); Affection maisie +3 (Lent a hand); +chat_maisie_2
  - „Back to the porch.“
- `chat_row_b4` Auswahl [wenn !(chat_maisie_done && chat_fiona_done && chat_leona_done) || ["maisie", "fiona", "le…]
  - „"Go on."“
  - „"After dark, maybe. It seems wrong in sunshine."“
- `chat_row_b4` Auswahl [wenn !(chat_maisie_done && chat_fiona_done && chat_leona_done) || ["maisie", "fiona", "le…]
  - „"That candle's lit in broad daylight. Does it ever go out?"“ (nur wenn !chat_fiona_1 && !fiona_ferry_met)
  - „"No lantern, and it's still alight. How long has it lasted?"“ (nur wenn !chat_fiona_1 && fiona_ferry_met)
  - „"What are you reading?"“ (nur wenn !chat_fiona_2) → Rowan erfährt fiona_x_rain_poems („She reads a book of very old, upsetting poems about rain, and keeps the worst one for its…“); Rowan erfährt fiona_like_4 („Rain, fog, candlelight, wool“); Affection fiona +3 (Answered honestly); +chat_fiona_2
  - „Back to the porch.“
- `chat_row_b4` Auswahl [wenn !(chat_maisie_done && chat_fiona_done && chat_leona_done) || ["maisie", "fiona", "le…]
  - „"Good for what?"“
  - „"Show me one."“
  - „"Doors and keys. That's how a country-house murder starts."“ → Rowan erfährt leona_13 („She is devoted to classic detective novels (Agatha Christie, S. S. van Dine, Dorothy L. S…“); Notiz leona: „Loves country-house mysteries and checks the house plans printed in the front of them.“
- `chat_row_b4` Auswahl [wenn !(chat_maisie_done && chat_fiona_done && chat_leona_done) || ["maisie", "fiona", "le…]
  - „"What else do you remember?"“ → Rowan erfährt leona_x_unnoticed („People overlook her and forget she is in the room, so they talk and act in front of her; …“)
  - „"The bed by the window. I'll remember that back."“
- `chat_row_b4` Auswahl [wenn !(chat_maisie_done && chat_fiona_done && chat_leona_done) || ["maisie", "fiona", "le…]
  - „"You can see the whole row from here. What are you looking at?"“ (nur wenn !chat_leona_1) → Rowan erfährt leona_like_4 („Knowing how a building or an office works“); Rowan erfährt leona_x_counts_exits („She counts the ways out of every place she stays, 'for not needing them'.“); +chat_leona_1
  - „"Have you been in the bungalow long? Which bed is yours?"“ (nur wenn !chat_leona_2) → Rowan erfährt leona_x_window_bed („Her bed in Bungalow 4 is the one by the window, and she is seldom in it.“); Rowan erfährt leona_like_1 („Being remembered — a name, a detail, where she said she would be“); Affection leona +2 (Thanked her for remembering); +…
  - „Back to the porch.“
- `chat_row_b4` Auswahl [wenn !(chat_maisie_done && chat_fiona_done && chat_leona_done) || ["maisie", "fiona", "le…]
  - „Challenge Maisie to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Challenge Fiona to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Challenge Leona to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Not just now.“
- `chat_row_b4` Auswahl [wenn !(chat_maisie_done && chat_fiona_done && chat_leona_done) || ["maisie", "fiona", "le…]
  - „Watch Maisie work.“ (nur wenn !chat_maisie_done)
  - „Sit beside Fiona's candle.“ (nur wenn !chat_fiona_done)
  - „Sit with Leona on the step.“ (nur wenn !chat_leona_done)
  - „Ask the porch for a game.“ (nur wenn ids.some(id => CHAL_OPEN(id)(s)))
  - „"I should get on. It was good to see you all."“
- `row_b4_candle` Auswahl [über chat_row_b4 › wenn !(chat_maisie_done && chat_fiona_done && chat_leona_done) || ["ma…]
  - „"Your secret's safe. It was a good one."“
  - „"I think Maisie may have worked it out."“ → Rowan erfährt maisie_like_8 („Her roommates“); maisie erfährt von Rowan fiona_x_hides_jokes („She makes deadpan jokes and asks people not to tell the others that she does.“)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +row_b4_seen — wenn !row_b4_seen (`row_b4`)
- +row_b4_names — wenn !row_b4_seen › wenn !met_maisie || !met_fiona || !met_leona (`row_b4`)
- Rowan erfährt maisie_1 („She has a workbench of projector parts on her bungalow porch, running off an extension co…“), maisie_x_dorm („She lives in Bungalow 4 in the Commons, with Fiona and Leona.“) — wenn !row_b4_seen (`row_b4`)
- Rowan erfährt maisie_x_table_tech („She is a table tech on the Auxiliary track and wears the black jacket open over her overa…“) — wenn !row_b4_seen › wenn !met_maisie (`row_b4`)
- lernt maisie kennen (Maisie Voltage) — wenn !row_b4_seen (`row_b4`)
- Rowan erfährt freddie_x_shells („She collects shells from the beach and lines them up, largest to smallest.“) — wenn !row_b4_seen › wenn met_freddie (`row_b4`)
- Rowan erfährt fiona_1 („She dresses in black lace, speaks in a deliberately deep voice and does her best to be ee…“) — wenn !row_b4_seen › wenn !met_fiona (`row_b4`)
- Rowan erfährt fiona_habit („a calm remark about mortality offered as small talk“) — wenn !row_b4_seen › wenn !met_fiona (`row_b4`)
- Rowan erfährt fiona_x_real_voice („Her real voice is light, quick and an octave higher; the low, slow one is put on, and she…“) — wenn !row_b4_seen › wenn !met_fiona (`row_b4`)
- lernt fiona kennen (Fiona Blackwood) — wenn !row_b4_seen › wenn !met_fiona (`row_b4`)
- +fiona_slip — wenn !row_b4_seen › wenn !met_fiona (`row_b4`)
- Rowan erfährt fiona_x_dorm („She lives in Bungalow 4 in the Commons, with Maisie and Leona.“) — wenn !row_b4_seen (`row_b4`)
- Rowan erfährt leona_x_unnoticed („People overlook her and forget she is in the room, so they talk and act in front of her; …“) — wenn !row_b4_seen › wenn nicht !met_leona (`row_b4`)
- Rowan erfährt leona_x_unnoticed („People overlook her and forget she is in the room, so they talk and act in front of her; …“) — wenn !row_b4_seen › wenn !met_leona (`row_b4`)
- lernt leona kennen (Leona) — wenn !row_b4_seen › wenn !met_leona (`row_b4`)
- Rowan erfährt leona_1 („Nobody remembers seeing her at any qualifier, and she changes the subject pleasantly when…“) — wenn !row_b4_seen › wenn !met_leona (`row_b4`)
- maisie erfährt von Rowan leona_1 („Nobody remembers seeing her at any qualifier, and she changes the subject pleasantly when…“) — wenn !row_b4_seen › wenn !met_leona (`row_b4`)
- Rowan erfährt leona_x_dorm („She lives in Bungalow 4 in the Commons, with Maisie and Fiona.“) — wenn !row_b4_seen (`row_b4`)
- maisie erfährt von Rowan leona_x_unnoticed („People overlook her and forget she is in the room, so they talk and act in front of her; …“) — wenn !row_b4_seen (`row_b4`)
- maisie, fiona, leona bezeugen rowan_x_bungalow7 („He lives in Bungalow 7 in the Commons with Nathan and Baylee.“) — wenn !row_b4_seen › wenn row_b4_names (`row_b4`)
- $ferry_talked += 1 — wenn !row_b4_seen (`row_b4`)
- +chat_row_b4_done — wenn nicht !(chat_maisie_done && chat_fiona_done && chat_leona_done) || ["maisie", "fiona", "leona"].some(id … (`chat_row_b4`)

**Figuren (Anzahl Redezeilen):** maisie (34), leona (26), fiona (25)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `row_b4_seen` → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), `sf_shadow` (Tag 3, „Sammy beschattet Fiona auf der Club Fair“)
- weiß `maisie_1` („She has a workbench of projector parts on her bungalow porch, running…“) → `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“)
- `fiona_slip` → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), `sf_shadow` (Tag 3, „Sammy beschattet Fiona auf der Club Fair“)
- weiß `leona_1` („Nobody remembers seeing her at any qualifier, and she changes the sub…“) → `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“)
- `fiona_funeral_home` → `tod_invite` (Tag 3, „Fionas Einladung zu Truth or Dare“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), `date_fiona` (Tag 5, „Das Date mit Fiona“)
- weiß `fiona_x_postcard_home` („On her first day she sent her mother a postcard: 'Arrived. Sunny. Reg…“) → Freetime fiona
- $ferry_talked → `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- `chat_row_b4_done` → Logik in 00-world.js
- weiß `maisie_3` („She wants to make a hologram solid enough to touch, and talks about i…“) → Freetime maisie
- weiß `leona_x_counts_exits` („She counts the ways out of every place she stays, 'for not needing th…“) → Freetime leona
- weiß `leona_13` („She is devoted to classic detective novels (Agatha Christie, S. S. va…“) → Freetime leona
<!-- GEN:END -->
