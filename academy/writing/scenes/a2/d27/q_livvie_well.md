---
id: q_livvie_well
title: Two Columns IV – Der Crystal Well
day: 27-61
time: "07:00"
block: frei / bei Livvie
strand: side
duty: skippable
thread: quest-livvie
covers: [q_livvie_well, q_livvie_crew]
status: neu
---

# Two Columns IV – Der Crystal Well

## Kurzfassung
Ab Questtag 4 grüßt Livvie Rowan mit einer Karte in der Hülle: Sie verkauft den Crystal Well an Tomi für sechzig, er sagt selbst, er sei hundertzehn wert. Rowan lässt es geschehen, ringt Tomi den Buchpreis ab („Sixty was what was in my pocket. A hundred and ten is what's in my book.“), kauft die Karte selbst und gibt sie zurück (sie liegt danach oben im Deck) oder schickt sie über Dex' Käufer aufs Festland (50 Bucks direkt an die Mutter). Hat Rowan Livvie von der Fährcrew erzählt, steht sie an jedem Fährmorgen der zehn Tage an der Gangway und tauscht Coins gegen Scheine, drei für zwei (`q_livvie_crew`).

## Festgelegt
- Flags `livvie_sold_well`, `livvie_well_top`; Fakt `livvie_x_q_well`.
- Crew: höchstens 150 Bucks je Fähre, nur was in Livvies Dose liegt.

## Ton
Livvie sagt drei Zahlen wie drei Zeilen einer Spalte. Tomi ehrlich bis zur Unhöflichkeit.

## Offene Fäden
- Ob der Crystal Well in Livvies Duellen fehlt oder oben liegt, liest noch keine Szene (O-242).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~445 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_livvie_well` — 71-q-livvie.js:383 · ~320 Wörter
- `q_livvie_crew` — 71-q-livvie.js:521 · ~125 Wörter

**Auslöser:**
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
- aufgerufen von `talkw_lw_shift_bar` in Freetime lw
- … und 10 weitere

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `q_livvie_dex_hint` ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- `q_livvie_well` Auswahl
  - „"It's your card."“ → lcol_earn 60 ; +livvie_sold_well
  - „"Let's go and find Tomi. Sixty isn't the price."“ (nur wenn !(s.flags || {})[id + "_hollowed"] && NOT_HOST(id)(s)) → lcol_earn 110 ; +livvie_sold_well; Affection tomi +1 (Paid her the book price)
  - „"Sell it to me. A hundred and ten."“ (nur wenn (s.coins || 0) >= 110) → lcol_earn 110 ; lcol_kind (s) => { try { return PNAME(s); } catch (e) { return "Rowan"; } }; +livvie_well_top; +q_livvie_gave; Affection livvie +2 (Gave the Crystal Well back)
  - „"Dex has a buyer on the mainland. He pays in Bucks, straight to your mom."“ (nur wenn !!(s.flags || {})[k]) → lcol_cash dex; +livvie_sold_well

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +q_livvie_well_done (`q_livvie_well`)
- Rowan erfährt livvie_x_q_well („In the week of her mom's rent she put her best card, the Crystal Well, up for sale.“) (`q_livvie_well`)
- set q_livvie_crewseen — wenn nicht V(s, "q_livvie_crewseen") === s.day (`q_livvie_crew`)

**Figuren (Anzahl Redezeilen):** livvie (8), tomi (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `livvie_well_top` → Logik in 71-q-livvie.js
- `q_livvie_gave` → Logik in 71-q-livvie.js
- `q_livvie_well_done` → Logik in 71-q-livvie.js
<!-- GEN:END -->
