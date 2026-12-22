---
id: q_livvie_end
title: Two Columns VI – Der Fährmorgen
day: 34-62
time: "07:00"
block: Morgen / Hafen, Postschalter
strand: side
duty: skippable
thread: quest-livvie
covers: [q_livvie_end, q_livvie_after]
status: neu
---

# Two Columns VI – Der Fährmorgen

## Kurzfassung
Der Postschalter am Hafen öffnet an Fährmorgen um sieben. Livvie steht schon mit ihrer Liste da. Das Geld geht in Stücken hinaus: Postanweisungen unter jedem Namen auf ihrer Liste, Bucks, die schon Bucks waren, was über Gideon kam, zuletzt Rowans eigener Monat und, wenn es nicht reicht, das Büro der Akademie gegen die Gebühr fürs nächste Jahr. Livvie sagt, was die Spalte für nächstes Jahr gekostet hat, und zeigt beide Spalten. Dann schreibt sie ihrer Mutter, im Stehen, den ersten wahren Brief: „Mom. It's hard here. It's harder than I've been saying. I'm not on my own.“ — „That's the first true one. The rest are true as well. They're just less.“ Auf die Rückseite eines Kassenbons zeichnet sie Rowan eine Karte: „It's waiting for its friend. Don't read anything into that.“ Verpasst Rowan den Morgen, fragt er sie später „Did the boat go all right?“ (`q_livvie_after`).

## Festgelegt
- Kein Fehlschlag: Das Geld geht immer pünktlich hinaus. `STORY.columns.settle` rechnet ab; was fehlt, kommt aus der Spalte für nächstes Jahr (`taken`), übrig Verdientes geht zurück (`back`), übriges Geschenktes geht im nächsten Monat zu Mom.
- Gegenstand „Livvie's Receipt“; Fakten `livvie_9`, `livvie_x_q_true_line`; Livvie weiß `rowan_x_q_livvie_columns` (verpasster Morgen: `rowan_x_q_livvie_columns_late`). In `q_livvie_after` erzählt die Szene in der Vergangenheit: Livvie zeigt ihre Abschrift des Briefs, der am Schalter geschrieben wurde, und zeichnet auf den Beleg, der schon da ist. `QUEST.finish` (Skill „Earned“). Fragt Rowan sieben Tage nicht nach, endet die Quest still (`q_livvie_owed`).
- Hat Rowan selbst beigetragen, schreibt Carol ihm zwei Fähren später, mit Dannys Zeichnung („POSTAGE 1 BUCK. DANNY.“). Wurde Rowans Monat gebraucht und hat er Dee schon Geld geschickt, merkt Dees nächster Brief den leeren Monat.
- Reihenfolge der Abrechnung (O-251, Spielgestalter 18.12.2026 „wie empfohlen“: Livvie will Gideon nichts schulden): zuerst die Namen am Schalter, Gideon nur für den Rest, den kein Name mehr tragen kann (dann vor dem Büro); die Fährcrew tauscht auch bei offenem Gideon. Am Ende sagt Livvie je nach Lage „Every name on the list went first. Mr. Pryce got what wouldn't fit under them, and not a coin more.“ (Gideon gebraucht) oder „Mr. Pryce got nothing. The names carried it. … I owe him nothing. That's the best line on the sheet.“ (angeboten, nicht gebraucht); „The names stayed on the list. There was nothing left to send under them.“ nur noch, wenn schon Bucks alles getragen haben.
- Seit dem Ende hängen Livvies Postkarten am Ständer im Campus Store, wenn Cati sie bestellt hat (Sprite).

## Ton
Leise, früh, Hafenkälte. Livvie liest erst sich selbst den Satz vor, dann Rowan. Keine Umarmung, kein Dank in großen Worten.

## Offene Fäden
- `livvie_owes_gideon` und „Nine Thousand“ (O-236, O-242).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~1148 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_livvie_end` — 71-q-livvie.js:598 · ~583 Wörter
- `q_livvie_after` — 71-q-livvie.js:599 · ~565 Wörter

**Auslöser:**
- Ereignis `ev_q_livvie_end` → `q_livvie_end` 07:00–09:20
- aufgerufen von `talkw_livvie_post_placement` in Freetime livvie
- aufgerufen von `talkw_livvie_evening1` in Freetime livvie
- aufgerufen von `talkw_livvie_day2` in Freetime livvie
- aufgerufen von `talkw_livvie_day2@job_board` in Freetime livvie
- aufgerufen von `talkw_livvie_day2@cafeteria` in Freetime livvie
- aufgerufen von `talkw_livvie_day2@gym` in Freetime livvie
- aufgerufen von `talkw_livvie_day2@commons_beach` in Freetime livvie
- aufgerufen von `talkw_livvie_day2@commons_kitchen` in Freetime livvie
- aufgerufen von `talkw_livvie_classes` in Freetime livvie
- aufgerufen von `talkw_livvie_club_fair` in Freetime livvie
- aufgerufen von `talkw_livvie_bonfire` in Freetime livvie
- aufgerufen von `talkw_livvie_town` in Freetime livvie
- aufgerufen von `talkw_livvie_beach` in Freetime livvie
- aufgerufen von `talkw_livvie_week2` in Freetime livvie
- aufgerufen von `talkw_livvie_tod` in Freetime livvie
- aufgerufen von `talkw_lw_terr` in Freetime lw
- aufgerufen von `talkw_lw_shift_ferry` in Freetime lw
- aufgerufen von `talkw_lw_shift_nets` in Freetime lw
- aufgerufen von `talkw_lw_shift_grounds` in Freetime lw
- aufgerufen von `talkw_lw_shift_card_shop` in Freetime lw
- aufgerufen von `talkw_lw_shift_pawn_sort` in Freetime lw
- aufgerufen von `talkw_lw_shift_spa` in Freetime lw
- aufgerufen von `talkw_lw_shift_playtest` in Freetime lw
- aufgerufen von `talkw_lw_shift_stream_crew` in Freetime lw
- … und 11 weitere

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `livvie_owes_gideon` ← (Motor/Hülle oder nie gesetzt)
- `q_livvie_home_sent` ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- livvie_owes_gideon  (`q_livvie_end`)
- +q_livvie_true (`q_livvie_end`)
- Affection livvie +3 (Ten days) (`q_livvie_end`)
- Rowan erfährt livvie_9 („She has never been further from home than this and has not told her mom how hard it is.“), livvie_x_q_true_line („On the morning the money went home she wrote her mom the first true letter: "It's hard he…“) (`q_livvie_end`)
- livvie erfährt von Rowan rowan_x_q_livvie_columns („He was at the harbor counter the morning Livvie sent eight hundred Bucks home, and she ga…“) (`q_livvie_end`)
- Notiz livvie: „Sent eight hundred Bucks home on the boat, under every name on her list. Wrote her mom th…“ — wenn !!RES(s).out.slots (`q_livvie_end`)
- Notiz livvie: „Sent eight hundred Bucks home on the boat. Wrote her mom the first true letter: "It's har…“ — wenn !RES(s).out.slots (`q_livvie_end`)
- +q_livvie_ended (`q_livvie_end`)
- livvie_owes_gideon  (`q_livvie_after`)
- +q_livvie_true (`q_livvie_after`)
- Affection livvie +3 (Ten days) (`q_livvie_after`)
- Rowan erfährt livvie_9 („She has never been further from home than this and has not told her mom how hard it is.“), livvie_x_q_true_line („On the morning the money went home she wrote her mom the first true letter: "It's hard he…“) (`q_livvie_after`)
- livvie erfährt von Rowan rowan_x_q_livvie_columns_late („He missed the boat the morning Livvie sent eight hundred Bucks home, and asked her after;…“) (`q_livvie_after`)
- Notiz livvie: „Sent eight hundred Bucks home on the boat, under every name on her list. Wrote her mom th…“ — wenn !!RES(s).out.slots (`q_livvie_after`)
- Notiz livvie: „Sent eight hundred Bucks home on the boat. Wrote her mom the first true letter: "It's har…“ — wenn !RES(s).out.slots (`q_livvie_after`)
- +q_livvie_ended (`q_livvie_after`)

**Figuren (Anzahl Redezeilen):** livvie (26)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_livvie_true` → Logik in 71-q-livvie.js
- `q_livvie_ended` → Logik in 71-q-livvie.js
<!-- GEN:END -->
