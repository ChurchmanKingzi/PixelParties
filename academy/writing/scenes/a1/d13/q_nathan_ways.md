---
id: q_nathan_ways
title: The Evidence IV – Tavita, Bex oder die Charter
day: 13-25
time: "12:00"
block: frei
strand: side
duty: branch
thread: quest-nathan
covers: [q_nathan_tavita, q_nathan_bex, q_nathan_air, q_nathan_air_heard, q_nathan_challenge, q_nathan_charter, q_nathan_stall]
status: neu
---

# The Evidence IV – Tavita, Bex oder die Charter

## Kurzfassung
Je nach Wahl bringt Rowan Tavita das geordnete Heft (leise, ordentlich, enttäuschend für Nathan), bucht bei Bex einen Sendeplatz, auf dem Nathan live liest, oder stellt Brant mittags auf den Terraces nach der Charter. Im dritten Weg spielt Rowan selbst um alle Karten im Heft oder sieht von der Bank zu, wie Nathan spielt.

## Festgelegt
- **Tavita** (Option bei Tavita): liest auch die Pfeile; streicht nichts, sagt aber, was schwach ist (Sammys „the dark“: kein Tag, kein Ort, „I can't take the dark into a room“; Nathans eigene Partie). Gideon im Heft: Tavita fragt ihn höflich; Gideon −1, mit gebrochenem Versprechen −3. Brant bekommt die eine Verwarnung; Rückgabe zwei Tage später nach dem Abendessen auf der Row (`vars.q_nathan_ret_day`, Kalender „The Row“). Stufe 3.
- **Bex** (Option bei Bex): streicht, was sie nicht vertreten kann (schwache Zeilen, Gideons Namen: „I don't read a name out for owning paper“). Sie outet niemanden; Brants Namen braucht sie nicht. Sendung am nächsten Dienstag oder Freitag um sieben (`vars.q_nathan_air_day`, Kalender). `q_nathan_air`: Nathan sieht Bex' Gesicht zum ersten Mal, liest ohne Stocken; „BREAKING: the Terraces tax“. Bex: „Come back. I mean it, I don't say that.“ Fakt `nathan_x_on_air`. Rückgabe am Abend danach auf der Row. Stufe 4. Verpasst Rowan den Sendeabend, war Nathan allein auf Sendung und erzählt es am nächsten Morgen oder Abend in den Commons (`q_nathan_air_heard`, „You MISSED it!“; ebenfalls `nathan_x_on_air`).
- **Charter**: Nathan: „Give them BACK.“ Brant: „You want them back, win them back.“ Die Herausforderung muss laut, mit Namen, vor Zeugen und mit Einsatz gesprochen werden; Brant nennt den Tag: den nächsten Werktag, 13 Uhr, Terraces (`vars.q_nathan_duel_day`, Kalender); nie die Cup-Tage 19/20 (Freshman Cup, `55h-freshman-cup.js`), an denen auch keine Herausforderung kommt. Rowan kann die Herausforderung noch abbrechen („Not today“); dann kommt die Szene frühestens am nächsten Werktag mittags wieder (`vars.q_nathan_chal_skip`).
  - Rowan spielt: Einsatz ist seine seltenste übrige Karte, nie eine aus einem seiner Decks (`vars.q_nathan_ante_card/rar`, wie beim Tausch `STORY.trade.spare`; ohne solche Karte fünfzehn Smug Coins) gegen alle Karten im Heft. Warum dieses Duell: Brant gibt nur zurück, was man ihm abgewinnt, und die Charter macht den Einsatz bindend. Sieg → Rückgabe sofort. Niederlage → Rowan zahlt, der Beweis bleibt wahr, Nathan bringt das Heft am selben Abend selbst zu Tavita (Weg `tavita`). Brant spielt die Quest-Fassung `academy_brant_charter` (wie in Livvies Charter-Duell; O-367: gegen das Bibel-„Pyre“ gewann Rowans Startdeck CPU gegen CPU 36 von 40, gegen die Charter-Fassung 75 von 120, etwa 60 %); das Bibel-„Pyre“ bleibt unverändert.
  - Nathan spielt, Rowan auf der Bank: Ergebnis nach Rowans Rat am Vortag: „Don't talk your hand through“ (`q_nathan_coached`, Kanon `nathan_x_narrates_hand`) → Nathan spielt schweigend und gewinnt; sonst erklärt er im vierten Zug seine Hand und verliert seine drei Rares. Danach wie oben.
  - Sammys unberichtigte Zeile: Brant fragt nach Tag und Ort („Which day was that, Whisper? Where?“); sie wird gestrichen.
- Zeynep (ohne `met_zeynep`: „the ladder registrar“) bringt das Stempelbuch der Ladder herunter, weil ein Charter-Ergebnis irgendwo amtlich stehen muss.
- **Keine Sackgasse** (`q_nathan_stall`): Tut Rowan drei Tage nach der Wahl des Wegs nichts (Heft nicht bei Tavita, Bex nicht gefragt, Brant nicht herausgefordert; beim Charter-Weg zusätzlich mindestens zwei Werktags-Mittage ohne Cup verstrichen) oder kommt er einen Tag nach dem Charter-Termin noch nicht, bringt Nathan das Heft selbst zu Tavita und erzählt es abends in den Commons (eigene Zeile je nachdem, ob Rowan oder Nathan spielen sollte); danach wie der Tavita-Weg (Rückgabe zwei Tage später). Nathan −1 („Left me to do it alone“), Rowan kann es mit „You did it on your own“ (+1) auffangen. Flag `q_nathan_stalled`.

## Ton
Drei Temperaturen: Tavita ruhig und groß, Bex schnell und großzügig (sie schaltet das zweite Mikrofon zu Nathan und sagt nichts), die Terraces laut und voll.

## Offene Fäden
- Rückgabe und Abschluss (q_nathan_return).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (7, zusammen ~1988 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_nathan_tavita` — 71-q-nathan.js:548 · ~198 Wörter
- `q_nathan_bex` — 71-q-nathan.js:566 · ~176 Wörter
- `q_nathan_air` — 71-q-nathan.js:581 · ~400 Wörter
- `q_nathan_air_heard` — 71-q-nathan.js:900 · ~133 Wörter
- `q_nathan_challenge` — 71-q-nathan.js:610 · ~358 Wörter
- `q_nathan_charter` — 71-q-nathan.js:656 · ~453 Wörter
- `q_nathan_stall` — 71-q-nathan.js:869 · ~270 Wörter

**Auslöser:**
- aufgerufen von `talkw_tavita_evening1` in Freetime tavita
- aufgerufen von `talkw_tavita_day2` in Freetime tavita
- aufgerufen von `talkw_tavita_day2@quad` in Freetime tavita
- aufgerufen von `talkw_tavita_classes` in Freetime tavita
- aufgerufen von `talkw_tavita_club_fair` in Freetime tavita
- aufgerufen von `talkw_tavita_bonfire` in Freetime tavita
- aufgerufen von `talkw_tavita_town` in Freetime tavita
- aufgerufen von `talkw_tavita_beach` in Freetime tavita
- aufgerufen von `talkw_tavita_week2` in Freetime tavita
- aufgerufen von `talkw_tavita_tod` in Freetime tavita
- aufgerufen von `talkw_bex_post_placement` in Freetime bex
- aufgerufen von `talkw_bex_evening1` in Freetime bex
- aufgerufen von `talkw_bex_day2` in Freetime bex
- aufgerufen von `talkw_bex_classes` in Freetime bex
- aufgerufen von `talkw_bex_club_fair` in Freetime bex
- aufgerufen von `talkw_bex_bonfire` in Freetime bex
- aufgerufen von `talkw_bex_town` in Freetime bex
- aufgerufen von `talkw_bex_beach` in Freetime bex
- aufgerufen von `talkw_bex_week2` in Freetime bex
- aufgerufen von `talkw_bex_tod` in Freetime bex
- aufgerufen von `talkw_eve_bex_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_bex_evening1` in Freetime eve
- aufgerufen von `talkw_eve_bex_day2` in Freetime eve
- aufgerufen von `talkw_eve_bex_classes` in Freetime eve
- aufgerufen von `talkw_eve_bex_club_fair` in Freetime eve
- … und 9 weitere

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `q_nathan_gid_broke` ← `q_nathan_order` (Tag 13–25, „The Evidence III – Das Heft lesbar machen“) [wenn CB.has(s, k) › Option „"Put him in. It's true."“ › wenn !!(s.fla…]
- `q_nathan_hedda_signed` ← `q_nathan_leads` (Tag 13–25, „The Evidence II – Wer was verloren hat“) [Option „Sign it, properly.“]
- `q_nathan_nathan_plays` ← `q_nathan_order` (Tag 13–25, „The Evidence III – Das Heft lesbar machen“) [Option „"Brant himself. Under the Charter."“ › Option „"Your case. Yo…]
- weiß `nathan_x_narrates_hand` („Under pressure at a table he explains his own hand out loud, card by …“) ← `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“); `cup_watch` (Tag 19, „Cup von außen“)

**Entscheidungen des Spielers:**
- `q_nathan_air_heard` Auswahl
  - „"I'm sorry I wasn't there."“
  - „"Tell me all of it."“ → Affection nathan +1 (Wanted to hear all of it)
- `q_nathan_challenge` Auswahl [wenn nicht !!(s.flags || {})[k]]
  - „"Brant Kessler. I challenge you under the Charter."“
  - „Not today. Get Nathan off the Terraces.“ → set q_nathan_chal_skip
- `q_nathan_challenge` Auswahl [wenn !!(s.flags || {})[k]]
  - „"Don't talk your hand through. Not one card. Make him guess."“ → +q_nathan_coached; Affection nathan +1 (Told me the real thing)
  - „"Be loud. Rattle him."“
  - „"You'll be fine."“
- `q_nathan_stall` Auswahl
  - „"Sorry. I should have been there."“
  - „"You did it on your own. That's good, Nathan."“ → Affection nathan +1 (Said I did it right on my own)
  - „Say nothing.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Affection gideon -3 (Gave my name to the proctor after promising discretion) — wenn f.every(g => g(s)) (`q_nathan_tavita`)
- Affection gideon -1 (My name in a first-year's notebook) — wenn f.every(g => g(s)) (`q_nathan_tavita`)
- +q_nathan_tavita_given (`q_nathan_tavita`)
- set q_nathan_ret_day (`q_nathan_tavita`)
- Affection tavita +2 (Brought me something true, written down) (`q_nathan_tavita`)
- Notiz tavita: „Took Nathan's reordered notebook to deal with Brant Kessler the quiet way: one warning, a…“ (`q_nathan_tavita`)
- +q_nathan_bex_booked (`q_nathan_bex`)
- set q_nathan_air_day (`q_nathan_bex`)
- Affection bex +1 (Brought me a sourced story) (`q_nathan_bex`)
- Notiz bex: „Booked Nathan onto The Top Deck to read his notebook live about the 'Terraces tax'. Struc…“ (`q_nathan_bex`)
- +q_nathan_aired (`q_nathan_air`)
- set q_nathan_ret_day (`q_nathan_air`)
- Rowan erfährt nathan_x_on_air („He read his case live on The Top Deck from the reordered notebook without stumbling. It w…“) (`q_nathan_air`)
- bex bezeugen nathan_x_case_cards („In his third week or later he opened a case in the evidence notebook,…“) (`q_nathan_air`)
- Affection nathan +2 (Got me on The Top Deck) (`q_nathan_air`)
- Affection bex +1 (Brought me a voice) (`q_nathan_air`)
- Notiz nathan: „Read his case live on The Top Deck from the reordered notebook, without stumbling. Bex to…“ (`q_nathan_air`)
- +q_nathan_aired (`q_nathan_air_heard`)
- set q_nathan_ret_day (`q_nathan_air_heard`)
- Rowan erfährt nathan_x_on_air („He read his case live on The Top Deck from the reordered notebook without stumbling. It w…“) (`q_nathan_air_heard`)
- bex bezeugen nathan_x_case_cards („In his third week or later he opened a case in the evidence notebook,…“) (`q_nathan_air_heard`)
- Notiz nathan: „Read his case live on The Top Deck from the reordered notebook, on his own. Bex told him …“ (`q_nathan_air_heard`)
- lernt brant kennen (Brant Kessler) (`q_nathan_challenge`)
- +q_nathan_challenged (`q_nathan_challenge`)
- set q_nathan_duel_day (`q_nathan_challenge`)
- lernt brant kennen (Brant Kessler) (`q_nathan_charter`)
- casebook sammy — wenn nicht !!(s.flags || {})[k] › wenn CB.weak(s).indexOf("sammy") >= 0 (`q_nathan_charter`)
- +q_nathan_won — wenn nicht !!(s.flags || {})[k] › Sieg (`q_nathan_charter`)
- Affection nathan +3 (Won them back) — wenn nicht !!(s.flags || {})[k] › Sieg (`q_nathan_charter`)
- +q_nathan_lost — wenn nicht !!(s.flags || {})[k] › Niederlage (`q_nathan_charter`)
- q_nathan_ante  — wenn nicht !!(s.flags || {})[k] › Niederlage (`q_nathan_charter`)
- Affection nathan +2 (Played for us anyway) — wenn nicht !!(s.flags || {})[k] › Niederlage (`q_nathan_charter`)
- +q_nathan_lost — wenn !!(s.flags || {})[k] › wenn nicht !!(s.flags || {})[k] (`q_nathan_charter`)
- Affection nathan +1 (Sat on the bench for me) — wenn !!(s.flags || {})[k] › wenn nicht !!(s.flags || {})[k] (`q_nathan_charter`)
- +q_nathan_won — wenn !!(s.flags || {})[k] › wenn !!(s.flags || {})[k] (`q_nathan_charter`)
- Affection nathan +3 (Taught me silence and watched me win) — wenn !!(s.flags || {})[k] › wenn !!(s.flags || {})[k] (`q_nathan_charter`)
- set q_nathan_route (`q_nathan_charter`)
- +q_nathan_tavita_given (`q_nathan_charter`)
- set q_nathan_ret_day (`q_nathan_charter`)
- Notiz nathan: „Lost the Charter Duel against Brant, and took the notebook to Tavita himself the same nig…“ (`q_nathan_charter`)
- +q_nathan_stalled (`q_nathan_stall`)
- Affection nathan -1 (Left me to do it alone) (`q_nathan_stall`)
- set q_nathan_route (`q_nathan_stall`)
- +q_nathan_tavita_given (`q_nathan_stall`)
- set q_nathan_ret_day (`q_nathan_stall`)
- Notiz nathan: „Took the notebook to Tavita himself when Rowan didn't come through. Tavita read all of it…“ (`q_nathan_stall`)

**Figuren (Anzahl Redezeilen):** nathan (39), bex (14), brant (12), tavita (6), gideon (0)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_nathan_tavita_given` → `q_nathan_start` (Tag 13–25, „The Evidence I – Eine Seite mit einem Wort“), Logik in 71-q-nathan.js
- `q_nathan_bex_booked` → `q_nathan_start` (Tag 13–25, „The Evidence I – Eine Seite mit einem Wort“), Logik in 71-q-nathan.js
- `q_nathan_aired` → `q_nathan_start` (Tag 13–25, „The Evidence I – Eine Seite mit einem Wort“), Logik in 71-q-nathan.js
- `q_nathan_challenged` → `q_nathan_start` (Tag 13–25, „The Evidence I – Eine Seite mit einem Wort“), Logik in 71-q-nathan.js
- `q_nathan_won` → `q_nathan_return` (Tag 13–25, „The Evidence V – Case closed“), Logik in 71-q-livvie.js, Logik in 71-q-nathan.js
- `q_nathan_lost` → Logik in 71-q-livvie.js, Logik in 71-q-nathan.js
<!-- GEN:END -->
