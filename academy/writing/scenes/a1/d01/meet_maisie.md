---
id: meet_maisie
title: Maisie repariert die Schottlampe
day: 1
time: "08:00"
block: Fähre (Deck)
strand: character
duty: optional
covers: [ferry_maisie, chat_maisie_ferry, chal_maisie]
status: ok
---

# Maisie repariert die Schottlampe

## Kurzfassung
Auf dem windgeschützten Backbord-Laufgang steht ein Mädchen in öligem Overall auf einem umgedrehten Eimer, den Arm bis zum Ellbogen in einer tickenden Schottlampe. Rowan fragt, hält den Lampenkäfig oder bekommt einfach Schrauben in die Hand gedrückt, und Maisie Voltage bringt die Lampe zum Schweigen. Im Gespräch erzählt sie vom Schrottplatz ihres Vaters, ihrem Traum vom Hologramm zum Händeschütteln und warum sie fremde Dinge nicht ungefragt repariert; auf der Insel kann Rowan sie vor den Placements an ihrer Werkbank herausfordern.

## Festgelegt
- Maisie Voltage (`met_maisie`, `maisie_ferry_met`): Tischtechnikerin (`maisie_x_table_tech`) im schwarzen Blazer (Auxiliary) über dem Overall, Schweißerbrille im kupferbraunen Haar, Sommersprossen; spricht nordenglisch („love“, „me dad“, „owt“) – sie ist die Figur mit britischem Akzent. „Voltage“ ist ihr echter Nachname (`maisie_x_real_surname`, falls Rowan fragt).
- Sie repariert, was in ihrer Nähe tickt (`maisie_2`), redet mit Maschinen (`maisie_x_talks_to_machines`) und drückt Leuten Kleinteile in die Hand („Hold that a sec“, `maisie_habit`). Die Lampe war „not broken, it's confused“.
- Sie weiß, dass Rowan keinen Blazer hat. Sagt Rowan, er habe nie an einem echten Tisch gespielt, weiß sie es (`rowan_x_first_table`) und will ihm den Lüfter seines Tisches zeigen. Ihr Deck: Roboter auf Kredit (`maisie_4`).
- Gespräch (`chat_maisie_ferry`): Brille seit sie elf ist (`maisie_x_goggles`); Schrottplatz des Vaters im Norden, erster Projektor aus Autoscheinwerfer und Keksdose, elf Sekunden Hund an der Lieferwagenwand (`maisie_5`; der Vater sah lange zu, `maisie_x_dad_watched`). Ihr Ziel: ein Hologramm, dem man die Hand geben kann (`maisie_want`, `maisie_3`, `maisie_x_holo_flat`, `maisie_ferry_holo`). Den Zug an der Tür von Fionas Sturmlaterne würde sie gern mit einem Stück Pappe beheben, aber „you don't mend folk's things unasked“ (`maisie_x_asks_first`).
- Nathan will, dass sie das Schiff schneller macht; Baylee lobt den Eimer (falls sie Rowan folgen).
- Herausforderung (`chal_maisie`, Werkbank auf der Veranda von Bungalow 4, vor den Placements): Erst soll Rowan zwei Minuten eine Lötstelle ruhig halten; sie erfährt dabei vom Zittern seiner Hände (`rowan_x_hands_shake`). Ihr Deck „knows where the screws are“ (`maisie_1`).

## Ton
Fröhlich, handfest, mit nordenglischem Witz; Maisie trägt die Szene mit Schraubenzieher und Neugier. Unter dem Geplauder liegt eine Träumerin, die bei ihrem Hologramm-Wunsch kurz ganz still wird.

## Offene Fäden
- Das Hologramm zum Händeschütteln; Rowan ist ggf. „down for the first handshake“.
- Den Lüfter an Rowans Tisch will sie ihm noch zeigen.
- Ob sie Fiona die Laterne richten darf.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (3, zusammen ~1786 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ferry_maisie` — 38-rows.js:3 · ~785 Wörter
- `chat_maisie_ferry` — 38-rows.js:120 · ~793 Wörter
- `chal_maisie` — 46-isle-challenge.js:91 · ~208 Wörter

**Auslöser:**
- Platz `ferry_deck` (maisie) → `ferry_maisie`
- aufgerufen von `chat_row_b4` in `row_b4` (Tag 1, „Die Veranda von Bungalow 4“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `follow_baylee` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `follow_nathan` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `met_maisie` ← `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › w…]; `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [wenn !row_b4_seen]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); +5
- `fiona_ferry_candle` ← `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) [wenn nicht met_fiona › Option „Crouch and cup your hands round the la…]
- `met_fiona` ← `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › w…]; `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) [wenn nicht met_fiona]; `row_b4` (Tag 1, „Die Veranda von Bungalow 4“) [wenn !row_b4_seen › wenn !met_fiona]; +6

**Entscheidungen des Spielers:**
- `ferry_maisie` Auswahl [wenn nicht met_maisie]
  - „"Are you allowed to take the ship apart?"“ → Affection maisie +1 (Fair question, fairly asked)
  - „"What's wrong with it?"“ → Rowan erfährt maisie_like_4 („Questions about how it works“); Affection maisie +2 (Asked what was wrong)
  - „Hold the lamp cage steady for her.“ → Rowan erfährt maisie_like_2 („An extra pair of hands that does what it is told“); Affection maisie +2 (Held the cage)
- `ferry_maisie` Auswahl [wenn nicht met_maisie]
  - „"Rowan Vance. They're still finding me one."“
  - „"Voltage? Is that your real name?"“ → Rowan erfährt maisie_x_real_surname („Voltage really is on her birth certificate: her dad says it's destiny, her mother says it…“)
  - „"Rowan Vance. Table tech — you mend the holo-tables?"“ → Rowan erfährt maisie_dislike_6 („Secrecy about how things work“); Affection maisie +1 (Knew what table tech is)
- `ferry_maisie` Auswahl [wenn nicht met_maisie]
  - „"Online, mostly. I've never sat at a real table."“ → maisie erfährt von Rowan rowan_x_first_table („He had never played on a physical table in front of people before the placements.“); Affection maisie +2 (Told her straight)
  - „"Whatever wins. What about you?"“ → Rowan erfährt maisie_4 („Her deck is a row of machines that borrow against the future and has to win before the de…“); Affection maisie +1 (Asked about the bill)
- `ferry_maisie` Auswahl [wenn met_maisie]
  - „"What have you found now?"“ (nur wenn !chat_maisie_ferry_done)
  - „"Is the lamp still behaving?"“ (nur wenn chat_maisie_ferry_done) → Rowan erfährt maisie_x_talks_to_machines („She talks to machines like animals: pats a mended lamp and says good morning to it so it …“)
  - „Leave her to the davit.“
- `chat_maisie_ferry` Auswahl [über ferry_maisie › wenn nicht met_maisie › wenn !(chat_maisie_ferry_1 && chat_maisie_fer…]
  - „"What does an eleven-year-old weld?"“
  - „"Where does an eleven-year-old get welding goggles?"“
- `chat_maisie_ferry` Auswahl [über ferry_maisie › wenn nicht met_maisie › wenn !(chat_maisie_ferry_1 && chat_maisie_fer…]
  - „"Did it work?"“
  - „"What did your dad say?"“ → Rowan erfährt maisie_x_dad_watched („When she built her first projector, her dad docked her pocket money, then stood watching …“)
- `chat_maisie_ferry` Auswahl [über ferry_maisie › wenn nicht met_maisie › wenn !(chat_maisie_ferry_1 && chat_maisie_fer…]
  - „"Solid light? Is that even possible?"“ → Rowan erfährt maisie_dislike_2 („Being told to stop without being told why“)
  - „"Why hands?"“
  - „"The dog. You want to pat the dog off the side of the van."“ (nur wenn chat_maisie_ferry_1) → Affection maisie +1 (Remembered the dog)
- `chat_maisie_ferry` Auswahl [über ferry_maisie › wenn nicht met_maisie › wenn !(chat_maisie_ferry_1 && chat_maisie_fer…]
  - „"It's not daft. The way you say it, it's a when."“
  - „"It's a bit daft. I'd still queue to see it."“
- `chat_maisie_ferry` Auswahl [über ferry_maisie › wenn nicht met_maisie › wenn !(chat_maisie_ferry_1 && chat_maisie_fer…]
  - „"You could offer."“
  - „"Maybe she likes striking the matches."“
- `chat_maisie_ferry` Auswahl [über ferry_maisie › wenn nicht met_maisie › wenn !(chat_maisie_ferry_1 && chat_maisie_fer…]
  - „"Those are welding goggles. Did you bring them just for the ferry?"“ (nur wenn !chat_maisie_ferry_1) → Rowan erfährt maisie_x_goggles („She has had her welding goggles since she was eleven; she took them off a shed hook and w…“); Rowan erfährt maisie_5 („She grew up in a scrapyard up north and built her first projector from a car headlamp at …“); Affection mai…
  - „"Table tech. What do you actually want to do with it?"“ (nur wenn !chat_maisie_ferry_2) → Rowan erfährt maisie_x_holo_flat („She thinks every hologram she has seen, the island's included, is flat and flickering: 'a…“); Rowan erfährt maisie_want („To shake hands with a hologram she built.“), maisie_3 („She wants to make a hologram solid enough to t…
  - „"Do you mend everything you walk past?"“ (nur wenn !chat_maisie_ferry_3) → Rowan erfährt maisie_2 („She fixes anything that is put down near her, including things that were not broken.“); Rowan erfährt maisie_x_asks_first („She tries not to mend other people's things unasked, ever since next door's doorbell came…“); Notiz maisie: „M…
  - „"I'll leave you to it. Mind the bucket."“
- `chal_maisie` Auswahl [wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780]
  - „Hold it still.“ (nur wenn { const k = w && w.stake; if (!k) return true; if (k.coins && (s.coins || 0) < k.coins) return false; if (k.card && !OW…) → Affection maisie +1 (Held the joint); maisie erfährt von Rowan rowan_x_hands_shake („His hands shake at a physical table until the first card goes down.“)
  - „"I'd better not. My hands aren't that steady."“ → maisie erfährt von Rowan rowan_x_hands_shake („His hands shake at a physical table until the first card goes down.“)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt maisie_2 („She fixes anything that is put down near her, including things that were not broken.“) — wenn nicht met_maisie (`ferry_maisie`)
- Rowan erfährt maisie_habit („asking 'hold that a sec' and handing over whatever she is carrying“) — wenn nicht met_maisie (`ferry_maisie`)
- Rowan erfährt maisie_x_table_tech („She is a table tech on the Auxiliary track and wears the black jacket open over her overa…“) — wenn nicht met_maisie (`ferry_maisie`)
- maisie erfährt von Rowan rowan_x_no_jacket („He arrived without a red jacket; his was issued on the island.“) — wenn nicht met_maisie (`ferry_maisie`)
- lernt maisie kennen (Maisie Voltage) — wenn nicht met_maisie (`ferry_maisie`)
- +maisie_ferry_met — wenn nicht met_maisie (`ferry_maisie`)
- Rowan erfährt maisie_x_talks_to_machines („She talks to machines like animals: pats a mended lamp and says good morning to it so it …“) — wenn nicht met_maisie (`ferry_maisie`)
- nathan erfährt von Rowan maisie_2 („She fixes anything that is put down near her, including things that were not broken.“) — wenn nicht met_maisie › wenn follow_nathan (`ferry_maisie`)
- baylee erfährt von Rowan maisie_2 („She fixes anything that is put down near her, including things that were not broken.“) — wenn nicht met_maisie › wenn follow_baylee (`ferry_maisie`)
- $ferry_talked += 1 — wenn nicht met_maisie (`ferry_maisie`)
- +chat_maisie_ferry_done — über ferry_maisie › wenn nicht met_maisie › wenn nicht !(chat_maisie_ferry_1 && chat_maisie_ferry_2 && chat_m… (`chat_maisie_ferry`)
- Rowan erfährt maisie_habit („asking 'hold that a sec' and handing over whatever she is carrying“) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 (`chal_maisie`)
- Rowan erfährt maisie_1 („She has a workbench of projector parts on her bungalow porch, running off an extension co…“) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_maisie`)
- Affection maisie +1 (Knew his own machine) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_maisie`)
- Notiz maisie: „Lost a game to you on the island, before the placements.“ — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_maisie`)
- Affection maisie +1 (Played on the bench) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_maisie`)
- Notiz maisie: „Beat you in a game on the island, before the placements.“ — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_maisie`)
- +chal_maisie_done — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_maisie`)
- +chal_maisie_no — wenn !!s.flags[P + "_done"] (`chal_maisie`)
- Rowan erfährt maisie_x_northern_talk („She talks broad northern: 'love', 'owt', 'summat', 'me dad'.“) — wenn nicht !!s.flags[P + "_done"] › wenn s.minutes > 780 (`chal_maisie`)

**Figuren (Anzahl Redezeilen):** maisie (61), baylee (2), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `maisie_ferry_met` → `row_b4` (Tag 1, „Die Veranda von Bungalow 4“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), Logik in 42-truth-or-dare.js
- weiß `maisie_x_talks_to_machines` („She talks to machines like animals: pats a mended lamp and says good …“) → Freetime teobalt
- $ferry_talked → `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- weiß `maisie_3` („She wants to make a hologram solid enough to touch, and talks about i…“) → Freetime maisie
- `maisie_ferry_holo` → `row_b4` (Tag 1, „Die Veranda von Bungalow 4“), Freetime maisie
- weiß `maisie_1` („She has a workbench of projector parts on her bungalow porch, running…“) → `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“)
<!-- GEN:END -->
