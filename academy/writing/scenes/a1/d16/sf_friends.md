---
id: sf_friends
title: Ein schwarzer Schal für einen Winter, den es nicht gibt
day: 16-18
time: "21:00"
block: Abend
strand: side
duty: optional
thread: sammy-fiona
covers: [sf_friends]
status: ok
---

# Ein schwarzer Schal für einen Winter, den es nicht gibt

## Kurzfassung
Spätabends auf den Stufen von Bungalow 4 strickt Fiona bei Kerzenlicht einen langen schwarzen Schal, und Sammy hält die Wolle. Die beiden vollenden einander die düsteren Sätze; jeder sagt Rowan leise, was der andere ihm bedeutet.

## Festgelegt
- Tag 16–18, 21:00–22:30 an den Stufen von Bungalow 4 (Figuren, `sf_stage` 3).
- Der Freshman Cup ist am Freitag („A day of reckoning.“ – „For most.“). Maisie hört aus dem Haus mit.
- Der Schal ist für Sammy, „for the winter“; Rowan: Hier gibt es keinen Winter. Fiona: „Then it will last for ever.“ Sammy prüft jetzt täglich die Temperatur und sagt sie Fiona.
- Die Lektionen sind abgeschlossen: Pause, Kerze, im Türrahmen stehen. Mit `sf_sammy_spoke` war „die Stimme“ die letzte Lektion, die Sammy sich am Ladder Board selbst beigebracht hat; mit `sf_defend_hushed` will er beim nächsten Mal Nummer 31 sagen, „Nobody's to stop me“ (ohne Groll).
- Fiona allein zu Rowan (Sammy holt Shortbread, „the tin, not the iron“): Sammy sagt ihr jeden Morgen beim Frühstück in der anderen Stimme guten Morgen und meint nichts damit. Genau darum hat sie das Meer auf der Überfahrt gebeten; „It came from the wrong bungalow.“ Sie sagt es ihm nicht, sie strickt es hinein. Hält Rowan schweigend die Wolle: mit `fiona_knows_laundromat` „Sheets. My aunt's laundromat.“
- Sammy: Zu Hause hat er einmal gezählt, wer aufsieht, wenn er reinkommt – meist niemand. Hier sind es zwei: Fiona und Tobias (der so tut, als sähe er zur Tür). Rowan lässt sich mitzählen oder nennt mit `met_dmitri` auch Dmitri, der das Verandalicht von Bungalow 6 die ganze Nacht anlässt (dann vier).
- Fiona-Route: zwei Stellen lesen, dass Rowan ihr Partner ist.
- Sammy und Fiona sind enge Freunde. Setzt `sf_stage` = 4 (Ende des Strangs).

## Ton
Warm, still, späte Stunde; trockener Galgenhumor als Zärtlichkeit („Like a headstone, but you can wear it.“). Beide tragen die Szene im Wechsel, Rowan hört zu.

## Offene Fäden
- Der Freshman Cup am Freitag (Tag 19).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~758 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `sf_friends` — 43-sammy-fiona.js:509 · ~758 Wörter

**Auslöser:**
- Platz `commons_beach` (fiona) → `sf_friends`
- Platz `commons_beach` (sammy) → `sf_friends`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `fiona_knows_laundromat` ← `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) [über ferry_fiona › wenn nicht met_fiona › wenn !(chat_fiona_ferry_1 &…]
- `met_dmitri` ← `placement_r3` (Tag 1, „Placement Runde 3“) [wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › w…]; `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_dmitri` (Tag 1, „Dmitri unter der gestreiften Decke“) [wenn nicht met_dmitri]; `row_b6` (Tag 1, „Die Veranda von Bungalow 6“) [wenn !row_b6_seen › wenn !met_dmitri]; +4
- `sf_defend_hushed` ← `sf_defend` (Tag 12, „Sammy verteidigt Fiona am Ladder Board“) [Option „"Leave it, Sammy. He wants a reaction."“]
- `sf_sammy_spoke` ← `sf_defend` (Tag 12, „Sammy verteidigt Fiona am Ladder Board“) [wenn nicht sf_defend_hushed]
- $sf_stage ← `sf_shadow` (Tag 3, „Sammy beschattet Fiona auf der Club Fair“); `sf_lesson` (Tag 6–8, „Fionas Lektionen auf der Veranda“); `sf_defend` (Tag 12, „Sammy verteidigt Fiona am Ladder Board“)

**Entscheidungen des Spielers:**
- Auswahl
  - „"What are you knitting?"“
  - „"It's twenty-eight degrees, Fiona."“ → Notiz sammy: „Checks the temperature every day now, and tells Fiona.“; Rowan erfährt sammy_x_checks_temperature („He checks the temperature every day now, and tells Fiona.“)
- Auswahl
  - „"Have you told him that?"“ → Notiz fiona: „Will not tell Sammy what his good mornings mean to her; she is knitting it into the scarf…“
  - „Say nothing, and hold the wool.“ → Affection fiona +1 (Held the wool, quietly)
- Auswahl
  - „"Count me."“ → Affection sammy +2 (Asked to be counted)
  - „"Count Dmitri as well. He's awake for every one of them."“ (nur wenn met_dmitri) → Notiz dmitri: „Leaves the porch light of bungalow 6 on all night, which Sammy has noticed.“; rowan, fiona bezeugen dmitri_x_porch_light („He leaves bungalow six's porch light on all night.“); Haltung sammy→dmitri +1 (Noticed Dmitri keeps the porch light on al…

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Notiz fiona: „Knits by candlelight on her porch steps, in black wool.“
- Rowan erfährt fiona_7 („She knits, extremely well, and everything she makes is black.“)
- Rowan erfährt fiona_x_scarf_for_sammy („She is knitting Sammy a black scarf for a winter the island will never have.“)
- Rowan erfährt sammy_x_close_fiona („He and Fiona have become close friends; they finish each other's gloomy sentences.“)
- Rowan erfährt fiona_x_sammy_good_morning („Sammy says good morning to her every day and means nothing by it, which is exactly what s…“)
- Rowan erfährt fiona_9 („She would like to meet one person who is neither frightened of the act nor in love with i…“)
- Notiz sammy: „At home he once counted how many people looked up when he came into a room; mostly it was…“
- rowan, fiona bezeugen sammy_x_counted_at_home („At home he once counted how many people looked up when he came into a…“)
- Notiz tobias: „Looks up when Sammy comes into a room, though he pretends to be looking at the door.“
- rowan, fiona bezeugen tobias_x_watches_for_sammy („He looks up when Sammy comes into a room, though he pretends to be lo…“)
- Notiz sammy: „Is close friends with Fiona now; she is knitting him a black scarf for a winter the islan…“
- Notiz fiona: „Sammy says good morning to her every day and means nothing by it, which is exactly what s…“
- $sf_stage = 4

**Figuren (Anzahl Redezeilen):** fiona (24), sammy (17), maisie (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- $sf_stage → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), `sf_shadow` (Tag 3, „Sammy beschattet Fiona auf der Club Fair“), `sf_lesson` (Tag 6–8, „Fionas Lektionen auf der Veranda“), `sf_defend` (Tag 12, „Sammy verteidigt Fiona am Ladder Board“)
<!-- GEN:END -->
