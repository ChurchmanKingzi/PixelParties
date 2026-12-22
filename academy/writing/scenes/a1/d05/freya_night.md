---
id: freya_night
title: Erste Nacht bei Freya und Nathans Verhör
day: 5-26
time: "22:00"
block: Nacht
strand: side
duty: optional
thread: freya-nights
covers: [freya_night, freya_morning, freya_nathan]
status: ok
---

# Erste Nacht bei Freya und Nathans Verhör

## Kurzfassung
Freya führt Rowan zur Tür von Bungalow 2 und verlangt dort ein lautes Ja; er kann noch abbrechen. Sagt er Ja, folgen Abblende und Morgen danach mit Kaffee aus ihrem Flask, während Hedda draußen Möwen zählt und ihn erwischt; danach verhört Nathan ihn in Bungalow 7 (Baylee schnürt Stiefel), und Rowan gibt es zu, schweigt oder lässt es offen und bittet ihn, es für sich zu behalten.

## Festgelegt
- Auslöser: Ja in Besuch 3, Nachfragen/Selbstfragen in `freya_again` oder `bf_freya_door` nach dem Mixer. Frühestens Tag 5 (Besuch 1 Tag 2, Tag 3 Truth or Dare, Besuch 2 Tag 4).
- Tür: "Once more, out loud. I do not do maybe, and I do not do nods in the dark." Ja → `freya_slept`, vars.freya_nights +1. "Not tonight" → Wangenkuss "like somebody stamping a ticket", `freya_not_yet`, Freya +1, setzt vars.freya_reask_last.
- Nichts Explizites: Tür, Lachen, Licht aus; Sprung auf den nächsten Tag 06:00 (kein `sleep`).
- **Morgen (`freya_morning_done`):** Freya im Hemd mit Krawatte, Zopf neu, Stahlflask mit Kaffee "that could take the varnish off the bunk". Hedda zählt draußen Möwen. Wege: bleiben → Hedda kommt herein ("Thirty-eight gulls … That is ALL I am writing down"), Freya +2, "the best part"; reden → "It was good. That is the whole report", "I like you. I do not want a sweetheart", ggf. "a long way north of glass" (+1); heimlich durch die Hinterstufen → Hedda steht unten ("— thirty-nine"). Auf allen Wegen weiß Hedda es (`rowan_x_slept_with_freya`), und Freya bietet Stufe und Bett als "standing offer" an.
- **Nathans Verhör (einmalig, `freya_nathan_done`):** Nathan hat Rowans Bett um zwei und um vier geprüft (Baylee wurde für vier geweckt). "Out" → Nathan deduziert aus Mottenstaub am Ärmel Bungalow 2, Rowan bestätigt oder Baylee wertet das Nicht-Bestätigen als Ja; "With Freya" direkt (Nathan +1); in beiden Fällen `freya_nathan_told`, Nathan und Baylee wissen es. "I'd rather not say" → Nathans Mitbewohner-Regeln (Regel 4: Nicht-Sagen ist erlaubt; Regel 5: zweimal blinzeln); Baylee weiß es danach sicher, Nathan offiziell nicht ("I'm deducing NOTHING").
- Bei `freya_nathan_told`: "Is she your GIRLFRIEND?" → "casual" (Baylee: "Like a cat that visits") oder "No more questions".
- Nathan fragt zuerst, ob er schweigen darf (Regel seiner Mutter; mit `nathan_tell_beat` && `nathan_read_list` Rückbezug auf den Fähren-Klatsch "Wildcard"). Beide Antworten setzen `freya_nathan_secret` (Nathan +2 bzw. +1); er lässt ab jetzt das Verandalicht "for moths" an. Baylee besitzt keine Uhr und reicht kalten Kaffee (+1).

## Ton
An der Tür und morgens zart, diskret und kühl-gelassen, Freya ganz unaufgeregt; in Bungalow 7 dann Zimmerkomödie mit lautem Nathan und einsilbigem Baylee. Nie explizit.

## Offene Fäden
- Nathan hält das Geheimnis, spielt aber darauf an (Motten, Husten, Licht, zweites Frühstück) bis `freya_open`.
- `freya_nathan_secret` wird in `freya_public` und `freya_open` gelesen; Hedda weiß es von nun an.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (3, zusammen ~1570 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `freya_night` — 41-freya-evenings.js:607 · ~182 Wörter
- `freya_morning` — 41-freya-evenings.js:645 · ~537 Wörter
- `freya_nathan` — 41-freya-evenings.js:725 · ~851 Wörter

**Auslöser:**
- aufgerufen von `freya_visit3` in `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“)
- aufgerufen von `freya_again` in `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“)
- aufgerufen von `bf_freya_door` in `bf_freya_door` (Tag 5, „Mit Freya die Reihe hinauf“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- $freya_night_day ← (Motor/Hülle oder nie gesetzt)
- $freya_reask_last ← (Motor/Hülle oder nie gesetzt)
- $freya_visits ← `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) [über freya_evening › wenn nicht !met_freya › wenn nicht s.minutes < 1…]
- `nathan_inked` ← `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) [wenn !ship_knows_wildcard&&!nathan_inked&&!nathan_list_beat › Option …]
- `nathan_read_list` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]
- `nathan_tell_beat` ← `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) [wenn nicht !ship_knows_wildcard&&!nathan_inked&&!nathan_list_beat › w…]

**Entscheidungen des Spielers:**
- `freya_night` Auswahl
  - „"Yes."“ → +freya_slept; $freya_nights += 1
  - „"…Actually — not tonight. Sorry."“ → Notiz freya: „Takes "not tonight" at the door without a flicker of sulk.“; Affection freya +1 (Stopped at the door); +freya_not_yet
- `freya_morning` Auswahl [Option „"Should we talk about last night?"“]
  - „"That suits me."“
  - „"I don't know yet if it suits me. But I heard you."“ → Notiz freya: „Does not want to be handled as if she might break: "a long way north of glass".“; Rowan erfährt freya_dislike_3 („Being handled as fragile“); Affection freya +1 (Didn't pretend)
- `freya_morning` Auswahl
  - „Take the coffee and stay.“ → Rowan erfährt freya_like_6 („Company in the morning with no talk about last night“); Notiz freya: „Calls coffee in the quiet morning "the best part", and asked him not to tell anybody.“; Affection freya +2 (Stayed for coffee); hedda erfährt von Rowan rowan_x_…
  - „"Should we talk about last night?"“ → Rowan erfährt freya_like_6 („Company in the morning with no talk about last night“); Notiz freya: „Says she likes him and does not want a sweetheart, and that neither is a promise.“; Rowan erfährt freya_x_no_love_story („She says plainly she does not want a l…
  - „Find your shoes, and slip out before Hedda finishes.“ → hedda erfährt von Rowan rowan_x_slept_with_freya („He sometimes spends the night with Freya in Bungalow 2; both say it is casual.“)
- `freya_nathan` Auswahl [über freya_morning › wenn !freya_nathan_done › Option „"Out."“]
  - „"Yes. Freya."“ → +freya_nathan_told; nathan, baylee bezeugen rowan_x_slept_with_freya („He sometimes spends the night with Freya in Bungalow 2; both say it i…“)
  - „"I'm not going to confirm that."“ → Notiz baylee: „Where he is from, refusing to confirm something counts as a yes.“; Rowan erfährt baylee_x_farm_sayings („He has a farm saying for everything, and it is usually right ('like a cat that visits').“); nathan, baylee bezeugen rowan_x_slept_with_frey…
- `freya_nathan` Auswahl [über freya_morning › wenn !freya_nathan_done › Option „"I'd rather not say, Nathan."“]
  - „Blink twice.“ → Affection nathan +1 (Blinked twice)
  - „Roll your eyes, and blink twice anyway.“ → Affection nathan +1 (Blinked twice)
- `freya_nathan` Auswahl [über freya_morning › wenn !freya_nathan_done]
  - „"Out."“
  - „"With Freya."“ → nathan, baylee bezeugen rowan_x_slept_with_freya („He sometimes spends the night with Freya in Bungalow 2; both say it i…“); Affection nathan +1 (Told me straight); +freya_nathan_told
  - „"I'd rather not say, Nathan."“ → Notiz nathan: „Keeps a secret if you ask him first. Has started writing roommate rules (rule four: not s…“; Rowan erfährt nathan_x_roommate_rules („He is writing roommate rules for Bungalow 7 (rule four: not saying is allowed).“); baylee erfährt von Rowan row…
- `freya_nathan` Auswahl [über freya_morning › wenn !freya_nathan_done › wenn freya_nathan_told]
  - „"It's not like that. It's casual. We both like it that way."“ → Notiz baylee: „Compares a casual thing to a cat that visits: you do not own it, it just comes by.“; Notiz baylee: „Has a farm saying for everything, and the saying is usually right.“; Rowan erfährt baylee_x_farm_sayings („He has a farm saying for everything, …
  - „"No more questions. Seriously."“
- `freya_nathan` Auswahl [über freya_morning › wenn !freya_nathan_done]
  - „"That's the right order. Thanks, Nathan."“ → Notiz nathan: „Has never kept a real secret before; he once told somebody about their own surprise party.“; Rowan erfährt nathan_x_bad_with_secrets („He had never kept a real secret; he once told somebody about their own surprise party.“); Affection nathan +2…
  - „"You'll last until lunch."“ → Notiz baylee: „Does not own a clock.“; Rowan erfährt baylee_x_no_clock („He does not own a clock.“); Affection nathan +1 (Believed in me, sort of); +freya_nathan_secret

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Notiz freya: „Wants a yes out loud at the door, every time: no maybes, no nods in the dark.“ (`freya_night`)
- Rowan erfährt freya_x_asks_first („She asks before she kisses anyone, wants a yes out loud at the door, and takes any no at …“) (`freya_night`)
- Notiz freya: „Keeps black coffee in a steel flask, and pours it without asking.“ (`freya_morning`)
- Notiz hedda: „Counts the gulls every morning at half past five.“ (`freya_morning`)
- Rowan erfährt hedda_5 („She counts the birds on the island every morning and keeps the figures in a notebook.“) (`freya_morning`)
- +freya_morning_done (`freya_morning`)
- Notiz freya: „After a night together she wants coffee and quiet in the morning, and no talk about it. C…“ (`freya_morning`)
- Notiz freya: „Her bunk is a standing offer: any night he wants it, and no hard feelings on the nights h…“ (`freya_morning`)
- +freya_nathan_done — über freya_morning › wenn !freya_nathan_done (`freya_nathan`)
- Notiz nathan: „Notices an empty bunk, and checked it twice in the night (at two and at four).“ — über freya_morning › wenn !freya_nathan_done (`freya_nathan`)
- Rowan erfährt nathan_x_checked_bunk („He noticed Rowan's empty bunk and checked it twice in the night, at two and at four.“) — über freya_morning › wenn !freya_nathan_done (`freya_nathan`)
- Rowan erfährt freya_x_book_on_face („She lies on the porch bench with a paperback over her face, sometimes even after dark, in…“) — über freya_morning › wenn !freya_nathan_done › wenn freya_nathan_told (`freya_nathan`)
- Notiz nathan: „His mom taught him to ask before telling somebody's secret, not after.“ — über freya_morning › wenn !freya_nathan_done (`freya_nathan`)
- Rowan erfährt nathan_x_asks_before_telling („His mom taught him to ask before telling somebody's secret, not after.“) — über freya_morning › wenn !freya_nathan_done (`freya_nathan`)
- Notiz baylee: „Hands over his coffee without asking any questions.“ — über freya_morning › wenn !freya_nathan_done (`freya_nathan`)
- Notiz nathan: „Has started leaving the porch light of bungalow 7 on, "for moths".“ — über freya_morning › wenn !freya_nathan_done (`freya_nathan`)
- Rowan erfährt nathan_x_porch_light („He has started leaving Bungalow 7's porch light on, 'for moths'.“) — über freya_morning › wenn !freya_nathan_done (`freya_nathan`)
- Notiz nathan: „Keeps a secret if you ask him first.“ — über freya_morning › wenn !freya_nathan_done (`freya_nathan`)
- Affection baylee +1 (Cold coffee, no questions) — über freya_morning › wenn !freya_nathan_done (`freya_nathan`)

**Figuren (Anzahl Redezeilen):** nathan (26), freya (17), baylee (11), hedda (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `freya_x_asks_first` („She asks before she kisses anyone, wants a yes out loud at the door, …“) → `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“)
- `freya_slept` → `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), `freya_step_back` (Tag 4–26, „Freya tritt zurück“), `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“), `ff_pit` (Tag 12, „Am kleinen Feuer der Commons“), `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“), +6
- $freya_nights → Freetime freya
- `freya_not_yet` → `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“), Logik in 41-freya-evenings.js
- weiß `hedda_5` („She counts the birds on the island every morning and keeps the figure…“) → Freetime hedda
- weiß `freya_x_no_love_story` („She says plainly she does not want a love story: a good night and cof…“) → `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“)
- `freya_nathan_done` → `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“)
- `freya_nathan_secret` → `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“), `freya_public` (Tag 7–26, „Freya flirtet beim Abendessen vor allen“), `freya_open` (Tag 8–26, „Das offene Geheimnis am Commons-Tisch“)
<!-- GEN:END -->
