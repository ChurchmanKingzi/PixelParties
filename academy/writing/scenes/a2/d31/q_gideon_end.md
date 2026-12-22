---
id: q_gideon_end
title: The File V – Beide Abschriften
day: 31-63
time: "19:20"
block: Sonntagabend / Spectral-Terrasse
strand: side
duty: skippable
thread: quest-gideon
covers: [q_gideon_end, q_gideon_after, q_gideon_phone, q_gideon_sunday]
status: neu
---

# The File V – Beide Abschriften

## Kurzfassung
Sonntagabend nach dem Anruf (ab Tag 61: nach der Übergabe im sechsten Stock; Sonntag 63 erst nach dem Empfang auf der Terrasse, ab 21:20) kommt Gideon auf die Terrasse. Er erzählt, was hinausging: sauber „He said: ‚Dull boy.‘“, sonst, was drin geblieben ist. Dann zieht er den linken Handschuh aus, wischt die feuchte Handfläche an der Hose ab und gibt Rowan zum ersten Mal die Hand: „For once, both copies are the same.“ Den Handschuh schenkt er ihm: „I'll know where it is.“

## Festgelegt
- Um 19:00 schickt Gideon die beste Fassung (wenigste Verstöße, bei Gleichstand die spätere; `STORY.gfile.send`), ohne jeden Entwurf seine eigene, wahre Akte (Waschsalon, Nathan, Schnarchen, Top ten, zitternde Hände). Gespeichert für spätere Szenen: `STORY.gfile.result/quote/lever/exposed`.
- Vor dem Anruf: Am Fälligkeitstag steht Gideon 18:45 bis 19:20 (Empfangsfall Tag 61–62: bis 19:00) nicht auf der Terrasse, sondern an der Glastür im Atrium des Towers (`q_gideon_phone`, Stage-Platz): vor 19:00 mit dem Telefon in der Hand („Seven o'clock is his. The terrace, afterwards.“), danach mit dem Telefon am Ohr und erhobenem Finger, ohne ein Wort; im Empfangsfall mit dem gefalteten Blatt vor dem Lift. Kein „sir“ (das bleibt `gideon_e2`).
- Ereignis an der Fälligkeit 19:20–22:45 auf der Terrasse (und Klick auf Gideon). Später (Option „How did Sunday go?“, `q_gideon_after`) dieselben Fassungen ohne Terrasse; fragt Rowan sieben Tage nicht, endet die Quest still als geschafft (Flag `q_gideon_owed`), Handschuh und Händedruck warten auf die Frage.
- Unsauber nennt Gideon bis zu zwei Folgen: Hebel (Miete der Tante, Geld nach Hause, ein Paket mit Telefon, „a man who helps with nerves“, ein Sponsor, die Nummer für die Sonntagsanrufe), bloßgestellte Figur, leere Überschrift, Ungeprüftes, Polsterung.
- Händedruck: Zuneigung +3 (sauber) oder +1, Fakten `gideon_x_sweats`, `gideon_x_q_glove`, er weiß `rowan_x_q_shook_hand`. Gegenstand „Gideon's Left Glove“ (curio). `QUEST.finish`: Skill „Adjourned“.
- Stilles Ende mit seiner eigenen Akte (O-234, Spielgestalter „wie empfohlen“): Stufe 1 verfallen oder zu spät (er schickt sie am nächsten Sonntag) oder Stufe 2 ohne Entwurf und Rowan am Sonntag nicht da. Am ersten Morgen in Bungalow 7 nach jenem Sonntag (07:00–08:40, Var `q_gideon_sun`, höchstens zehn Tage, nicht an Sperrtagen) richtet Nathan aus, was Gideon ihm an den Terraces aufgetragen hat: „Mr. Whisper, would you tell Mr. Vance it went out on Sunday.“ — „He'll know, or he won't. Either way, it's gone.“; ist Nathan ausgehöhlt, sagt es Baylee auf der Veranda („Said to tell you it went out Sunday. … Didn't say what.“). Rowans Gedanke je nachdem, ob er das Geständnis gehört hat (`q_gideon_admit`). Flag `q_gideon_sunday_said`, Notiz zu Gideon; entfällt, wenn Rowan vorher „How did Sunday go?“ gefragt hat.
- Kalt (Leona genannt): Handschuh wortlos, kein Händedruck, Zuneigung −2, `QUEST.finish` (Skill kommt trotzdem). Ohne jeden Entwurf: „I sent what I had. It was all true.“ −2, `QUEST.fail`, Flag `q_gideon_lapsed` (kein Handschuh, kein Skill).

## Ton
Still, trocken, beinahe zärtlich ohne ein weiches Wort. Die nasse Hand ist das Geständnis.

## Offene Fäden
- `marrow_e1` (harmloses Zitat), `marrow_e2` (Hebel), bloßgestellte Figur, `gideon_e2` (noch nicht gebaut).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (4, zusammen ~1249 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_gideon_end` — 71-q-gideon.js:499 · ~525 Wörter
- `q_gideon_after` — 71-q-gideon.js:500 · ~364 Wörter
- `q_gideon_phone` — 71-q-gideon.js:508 · ~137 Wörter
- `q_gideon_sunday` — 71-q-gideon.js:580 · ~223 Wörter

**Auslöser:**
- Ereignis `ev_q_gideon_end` → `q_gideon_end` 19:20–22:45
- aufgerufen von `talkw_gideon_post_placement` in Freetime gideon
- aufgerufen von `talkw_gideon_evening1` in Freetime gideon
- aufgerufen von `talkw_gideon_day2` in Freetime gideon
- aufgerufen von `talkw_gideon_day2@duel_terraces` in Freetime gideon
- aufgerufen von `talkw_gideon_day2@card_shop` in Freetime gideon
- aufgerufen von `talkw_gideon_day2@spectral_terrace` in Freetime gideon
- aufgerufen von `talkw_gideon_classes` in Freetime gideon
- aufgerufen von `talkw_gideon_club_fair` in Freetime gideon
- aufgerufen von `talkw_gideon_bonfire` in Freetime gideon
- aufgerufen von `talkw_gideon_town` in Freetime gideon
- aufgerufen von `talkw_gideon_town@card_shop` in Freetime gideon
- aufgerufen von `talkw_gideon_beach` in Freetime gideon
- aufgerufen von `talkw_gideon_week2` in Freetime gideon
- aufgerufen von `talkw_gideon_tod` in Freetime gideon
- aufgerufen von `talkw_eve_gideon_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_gideon_evening1` in Freetime eve
- aufgerufen von `talkw_eve_gideon_day2` in Freetime eve
- aufgerufen von `talkw_eve_gideon_classes` in Freetime eve
- aufgerufen von `talkw_eve_gideon_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_gideon_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_gideon_town` in Freetime eve
- aufgerufen von `talkw_eve_gideon_beach` in Freetime eve
- aufgerufen von `talkw_eve_gideon_week2` in Freetime eve
- Ereignis `ev_q_gideon_sunday` → `q_gideon_sunday` 07:00–08:40

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- `q_gideon_end` Auswahl [wenn nicht GF.count(s) === 0 › wenn nicht COLD(s) || NOTICE(s)]
  - „Shake his hand.“
  - „"Your hand's wet."“
- `q_gideon_after` Auswahl [wenn nicht GF.count(s) === 0 › wenn nicht COLD(s) || NOTICE(s)]
  - „Shake his hand.“
  - „"Your hand's wet."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Affection gideon +3 (Shook my hand) — wenn nicht GF.count(s) === 0 › wenn nicht COLD(s) || NOTICE(s) › wenn RES(s).clean (`q_gideon_end`)
- Affection gideon +1 (Shook my hand) — wenn nicht GF.count(s) === 0 › wenn nicht COLD(s) || NOTICE(s) › wenn !RES(s).clean (`q_gideon_end`)
- Rowan erfährt gideon_x_sweats („His palms sweat. He wipes the left one on his trousers before he shakes a hand; it is one…“), gideon_x_q_glove („He gave Rowan his left glove, the week the file went out.“) — wenn nicht GF.count(s) === 0 › wenn nicht COLD(s) || NOTICE(s) (`q_gideon_end`)
- gideon erfährt von Rowan rowan_x_q_shook_hand („He shook Gideon's bare hand on the Spectral terrace the Sunday the file went out.“) — wenn nicht GF.count(s) === 0 › wenn nicht COLD(s) || NOTICE(s) (`q_gideon_end`)
- Notiz gideon: „Took off his left glove after the Sunday call, wiped his palm and shook your hand for the…“ — wenn nicht GF.count(s) === 0 › wenn nicht COLD(s) || NOTICE(s) (`q_gideon_end`)
- +q_gideon_ended — wenn nicht GF.count(s) === 0 › wenn nicht COLD(s) || NOTICE(s) (`q_gideon_end`)
- +q_gideon_noticed — wenn nicht GF.count(s) === 0 › wenn COLD(s) || NOTICE(s) (`q_gideon_end`)
- +q_gideon_cold — wenn nicht GF.count(s) === 0 › wenn COLD(s) || NOTICE(s) (`q_gideon_end`)
- Affection gideon -2 (Gave you the glove and nothing else) — wenn nicht GF.count(s) === 0 › wenn COLD(s) || NOTICE(s) (`q_gideon_end`)
- Rowan erfährt gideon_x_q_glove („He gave Rowan his left glove, the week the file went out.“) — wenn nicht GF.count(s) === 0 › wenn COLD(s) || NOTICE(s) (`q_gideon_end`)
- Notiz gideon: „Sent the file on Sunday without you. Gave you his left glove without a word, and went ins…“ — wenn nicht GF.count(s) === 0 › wenn COLD(s) || NOTICE(s) (`q_gideon_end`)
- +q_gideon_ended — wenn nicht GF.count(s) === 0 › wenn COLD(s) || NOTICE(s) (`q_gideon_end`)
- Affection gideon -2 (Left me to send the truth) — wenn GF.count(s) === 0 (`q_gideon_end`)
- Notiz gideon: „Sent his own file on Sunday, because you never brought him a draft. "It was all true."“ — wenn GF.count(s) === 0 (`q_gideon_end`)
- +q_gideon_ended — wenn GF.count(s) === 0 (`q_gideon_end`)
- +q_gideon_lapsed — wenn GF.count(s) === 0 (`q_gideon_end`)
- Affection gideon +3 (Shook my hand) — wenn nicht GF.count(s) === 0 › wenn nicht COLD(s) || NOTICE(s) › wenn RES(s).clean (`q_gideon_after`)
- Affection gideon +1 (Shook my hand) — wenn nicht GF.count(s) === 0 › wenn nicht COLD(s) || NOTICE(s) › wenn !RES(s).clean (`q_gideon_after`)
- Rowan erfährt gideon_x_sweats („His palms sweat. He wipes the left one on his trousers before he shakes a hand; it is one…“), gideon_x_q_glove („He gave Rowan his left glove, the week the file went out.“) — wenn nicht GF.count(s) === 0 › wenn nicht COLD(s) || NOTICE(s) (`q_gideon_after`)
- gideon erfährt von Rowan rowan_x_q_shook_hand („He shook Gideon's bare hand on the Spectral terrace the Sunday the file went out.“) — wenn nicht GF.count(s) === 0 › wenn nicht COLD(s) || NOTICE(s) (`q_gideon_after`)
- Notiz gideon: „Took off his left glove after the Sunday call, wiped his palm and shook your hand for the…“ — wenn nicht GF.count(s) === 0 › wenn nicht COLD(s) || NOTICE(s) (`q_gideon_after`)
- +q_gideon_ended — wenn nicht GF.count(s) === 0 › wenn nicht COLD(s) || NOTICE(s) (`q_gideon_after`)
- +q_gideon_noticed — wenn nicht GF.count(s) === 0 › wenn COLD(s) || NOTICE(s) (`q_gideon_after`)
- +q_gideon_cold — wenn nicht GF.count(s) === 0 › wenn COLD(s) || NOTICE(s) (`q_gideon_after`)
- Affection gideon -2 (Gave you the glove and nothing else) — wenn nicht GF.count(s) === 0 › wenn COLD(s) || NOTICE(s) (`q_gideon_after`)
- Rowan erfährt gideon_x_q_glove („He gave Rowan his left glove, the week the file went out.“) — wenn nicht GF.count(s) === 0 › wenn COLD(s) || NOTICE(s) (`q_gideon_after`)
- Notiz gideon: „Sent the file on Sunday without you. Gave you his left glove without a word, and went ins…“ — wenn nicht GF.count(s) === 0 › wenn COLD(s) || NOTICE(s) (`q_gideon_after`)
- +q_gideon_ended — wenn nicht GF.count(s) === 0 › wenn COLD(s) || NOTICE(s) (`q_gideon_after`)
- Affection gideon -2 (Left me to send the truth) — wenn GF.count(s) === 0 (`q_gideon_after`)
- Notiz gideon: „Sent his own file on Sunday, because you never brought him a draft. "It was all true."“ — wenn GF.count(s) === 0 (`q_gideon_after`)
- +q_gideon_ended — wenn GF.count(s) === 0 (`q_gideon_after`)
- +q_gideon_lapsed — wenn GF.count(s) === 0 (`q_gideon_after`)
- +q_gideon_sunday_said (`q_gideon_sunday`)
- Notiz gideon: „Sent word through Nathan that "it went out on Sunday." He didn't say what, and Nathan did…“ — wenn nicht !f(s) (`q_gideon_sunday`)
- Notiz gideon: „Sent word through Baylee that "it went out Sunday." He didn't say what.“ — wenn !f(s) (`q_gideon_sunday`)

**Figuren (Anzahl Redezeilen):** gideon (17), baylee (3), nathan (3)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_gideon_ended` → Logik in 71-q-gideon.js
- `q_gideon_noticed` → Logik in 71-q-gideon.js
- `q_gideon_cold` → Logik in 71-q-gideon.js
- `q_gideon_lapsed` → Logik in 71-q-gideon.js
- `q_gideon_sunday_said` → Logik in 71-q-gideon.js
<!-- GEN:END -->
