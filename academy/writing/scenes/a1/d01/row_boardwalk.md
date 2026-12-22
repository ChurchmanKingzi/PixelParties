---
id: row_boardwalk
title: Spaziergang über die Bungalow-Reihe
day: 1
time: "11:00"
block: Insel (Commons)
strand: character
duty: optional
covers: [row_boardwalk]
status: ok
---

# Spaziergang über die Bungalow-Reihe

## Kurzfassung
Rowan geht den geflickten Plattenweg der Commons einmal ganz ab und liest an den Veranden ab, wer wo wohnt. Unterwegs findet er drei Smug Coins im Sand.

## Festgelegt
- Aktion „Walk the boardwalk“ auf `commons_beach`, nur Tag 1 (wiederholbar; die Münzen nur einmal, `found_path_coins`, +3 Smug Coins). Setzt `walked_boardwalk`.
- Bungalow 2: Megafon, nasse Banner „WHAT IS IN THE SAUSAGE“, ein Brett mit Bohrlöchern und dem Schild „HOTEL (SOON)“ (Trixies Bienenhotel hängt erst am Abend, `talk_trixie_evening1`), leere Flaschen auf der Stufe (Hedda, Trixie, Freya).
- Bungalow 3: Hasen-Wimpel; durchs Fliegengitter eine Tabelle im Kleiderschrank (Livvie) und ein Bett hinter einem aufgehängten Laken (Rana).
- Bungalow 4: Werkbank mit unerlaubtem Lötkolben (Maisie), daneben kleiner schwarzer Schirm und eine nie angezündete Kerze (Fiona).
- Bungalow 5: Schild „TRADES — ASK TOMI“ und eine Inselkarte mit rot eingekreisten verbotenen Orten (Ed).
- Bungalow 6: Thermoskanne, Decke, langer schwarzer Mantel über abgelaufenen Wanderschuhen (Dmitri, Sammy).
- Bungalow 8: die Waschküche, „It smells of detergent, and of home.“ Rowan: „Eight little worlds in a row.“

## Ton
Ruhige Beobachtung, Detail für Detail wie an einer Küste; leiser Humor in den Gegenständen.

## Offene Fäden
- Eds Karte mit den verbotenen Orten.
- Das Laken um Ranas Bett.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~303 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `row_boardwalk` — 14-14-day1-commons.js:3 · ~303 Wörter

**Auslöser:**
- Platz `commons_beach` → `row_boardwalk`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt hedda_1 („She carries a megaphone and uses it at breakfast.“), hedda_3 („There are protest banners drying on the porch rail of her bungalow most days.“), freya_2 („Her empty bottles are lined up along the bungalow step like trophies.“)
- Rowan erfährt livvie_x_spreadsheet („She keeps a spreadsheet, on paper, pinned inside her wardrobe.“), rana_x_sheet_wall („She has walled off her bed in Bungalow 3 with a sheet hung from the rafters.“)
- Rowan erfährt maisie_1 („She has a workbench of projector parts on her bungalow porch, running off an extension co…“)
- Rowan erfährt tomi_1 („He runs the unofficial Commons trade binder and knows every price on the island.“), ed_x_forbidden_map („He has taped a map of the island to the bungalow railing with every forbidden place circl…“)
- Rowan erfährt dmitri_1 („He sits on his bungalow porch every night with a blanket and a thermos, and seems never t…“), sammy_1 („He wears a long black coat over his uniform in all weathers and has never been seen to ta…“)
- +found_path_coins — wenn nicht !(!found_path_coins)
- +walked_boardwalk

**Figuren (Anzahl Redezeilen):** —

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `maisie_1` („She has a workbench of projector parts on her bungalow porch, running…“) → `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“)
<!-- GEN:END -->
