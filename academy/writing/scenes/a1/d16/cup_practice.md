---
id: cup_practice
title: Practice Night
day: 16
time: "19:00"
block: 
strand: side
duty: optional
thread: cup
covers: [cup_practice, cup_cap_pays]
status: neu
---

# Practice Night

## Kurzfassung
Nach der Anmeldung testet die ganze Klasse auf den Terraces: Rowan spielt ein echtes Testduell gegen Inya, Baylee, Noor, Sunny oder Ashton und schaut danach jemandem zu (Gideon gegen Georgie, Ashtons Galerie). Nathan nennt Rana fröhlich „Cup veteran“, sie geht allein auf die oberste Terrasse; Rowan kann ihr folgen (Haltespiel: fünf Züge überstehen) oder sich am Tisch etwas beibringen lassen. Tomis Wettbuch und seine geerbte Linie, wer die Kapitänin als Erster aus der Nähe sieht.

## Festgelegt
- Tag 16, 19:00–21:15, direkt nach `cup_signup`; Zeynep erinnert nur noch an „Thursday at six“.
- Duelle `cup_test` (ohne Einsatz) und `cup_test_rana` (fünf Züge); Gideon spielt nur „by appointment“.
- Tomis Buch: dieselben Linien und Quoten wie am Cup-Morgen (`STORY.cup.ODDS`), höchstens 20 SC; wer hier wettet, wettet Freitag nicht noch einmal. Georgie hat keine Linie (unter 16).
- Kapitäns-Linie (`vars.cup_cap_bet`, 5 SC zu 10:1); `cup_cap_pays` zahlt nach `lilia_recruited` aus.
- `vars.cp_rana`, `vars.cp_teach` (Inya: Züge zählen statt Leben; Baylee: Hände flach) werden am Cup-Tag gelesen.

## Ton
Lampen, Kartenklackern, Vorfreude; Ranas Einsamkeit als Gegenton.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~1718 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `cup_practice` — 55j-cup-week.js:206 · ~1613 Wörter
- `cup_cap_pays` — 55j-cup-week.js:337 · ~105 Wörter

**Auslöser:**
- Ereignis `cup_practice` → `cup_practice`, Tag 16 18:25–20:50
- Ereignis `cup_cap_pays` → `cup_cap_pays` 12:30–21:00

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `cup_declined` ← `cup_signup` (Tag 16–18, „Anmeldung zum Freshman Cup“) [Option „"What does the winner get?"“ › Option „"Not this year."“]; `cup_signup` (Tag 16–18, „Anmeldung zum Freshman Cup“) [Option „"Not this year."“]; `cup_signup` (Tag 16–18, „Anmeldung zum Freshman Cup“) [Option „"I'm sitting this one out."“]
- weiß `fiona_4` („Her deck throws its own demons away and brings them back, and it is f…“) ← `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › w…]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht !!s.flags[id] › wenn X2(s) === "fiona" && R2W(s)]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht !!s.flags[id] › wenn X2(s) === "fiona" && !R2W(s)]; `cup_f8_a` (Tag 20, „Tunnel und Viertelfinale“) [wenn nicht !f(s) › wenn nicht !f(s)]; +1

**Entscheidungen des Spielers:**
- `cup_practice` Auswahl
  - „Stay for Practice Night.“
  - „Head off. You've seen enough decks for one week.“
- `cup_practice` Auswahl
  - „Find Inya.“ (nur wenn f.every(g => g(s))) → kennt Deck von inya; Affection inya +1 (Tested with me at Practice Night)
  - „Sit down across from Baylee.“ (nur wenn f.every(g => g(s))) → kennt Deck von baylee; Affection baylee +1 (Tested with me at Practice Night)
  - „Ask Noor for a game.“ (nur wenn f.every(g => g(s))) → kennt Deck von noor; Affection noor +1 (Tested with me at Practice Night)
  - „Wave Sunny over.“ (nur wenn f.every(g => g(s))) → kennt Deck von sunny; Affection sunny +1 (Tested with me at Practice Night)
  - „Take the empty chair at Ashton's table.“ (nur wenn f.every(g => g(s))) → kennt Deck von ashton; Affection ashton +1 (Tested with me at Practice Night)
  - „Ask Gideon for a game.“ (nur wenn f.every(g => g(s))) → Rowan erfährt gideon_x_by_appointment („At Practice Night he played only by appointment, and his appointment was Georgie; he wrot…“)
  - „Don't play. Walk the tables and watch.“
- `cup_practice` Auswahl
  - „Watch Gideon's appointment.“ (nur wenn !!(s.flags || {})["met_" + id]) → kennt Deck von gideon; kennt Deck von georgie; Rowan erfährt gideon_8 („He keeps a small black notebook in his inside pocket and writes in it after conversations.“), gideon_x_by_appointment („At Practice Night he played only by appointment, and his appointmen…
  - „Watch Ashton's table and its gallery.“ (nur wenn f.every(g => g(s))) → kennt Deck von ashton
  - „Lean on the rail and look at the sea for a minute.“
- `cup_practice` Auswahl
  - „"Nathan. Not that. Never that."“ → Affection nathan +1 (Told me straight, without making me feel stupid)
  - „Let it go. He'll work it out.“
- `cup_practice` Auswahl
  - „"Me. Top eight."“ (nur wenn !!(s.flags || {})[k])
  - „"Me. The whole Cup."“ (nur wenn !!(s.flags || {})[k])
  - „"Fiona Blackwood, top eight."“ (nur wenn KNOWS(s, "fiona_4"))
  - „"Pryce, for the Cup."“ (nur wenn !!(s.flags || {})["met_" + id])
  - „"Inya, for the Cup."“ (nur wenn !!(s.flags || {})["met_" + id])
  - „"What's Georgie's price?"“ → Rowan erfährt tomi_x_no_minors („His book has no line on anyone under sixteen: 'Under sixteen. No line.' The Charter says …“); Affection tomi +1 (Asked, and took the answer)
  - „"Not tonight, Tomi."“
- `cup_practice` Auswahl [wenn !!V(s).cup_bet]
  - „Five Smug Coins.“ (nur wenn (s.coins || 0) >= n)
  - „Ten Smug Coins.“ (nur wenn (s.coins || 0) >= n)
  - „Twenty Smug Coins.“ (nur wenn (s.coins || 0) >= n)
  - „"On second thought, no."“
- `cup_practice` Auswahl
  - „"Five on me."“ (nur wenn (s.coins || 0) >= n)
  - „"Five on Nathan."“ (nur wenn (s.coins || 0) >= n)
  - „"Not on that."“
- `cup_practice` Auswahl
  - „Go up to the top terrace.“ (nur wenn !!(s.flags || {})["met_" + id])
  - „Stay at your table.“ (nur wenn f.some(g => g(s)))
  - „Call it a night.“
- `cup_practice` Auswahl
  - „"I didn't come to say anything. Play the other side?"“
  - „Sit at the end of the bench. Say nothing.“ → kennt Deck von rana; Affection rana +1 (Sat there and didn't mention it)
  - „"Don't listen to Nathan. You'll smash it this time."“ → Affection rana -1 (Brought up the Cup anyway)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt rana_x_second_cup_snap („At Practice Night Nathan cheerfully called the Freshman Cup her second. She said 'Say it …“) (`cup_practice`)
- Rowan erfährt tomi_x_honest_book („He keeps his book honest: written down, both sides, paid at the dock.“) — wenn !!V(s).cup_stake (`cup_practice`)
- Rowan erfährt tomi_x_captain_line („He keeps a standing line he inherited from older students, written on the back of his bin…“) (`cup_practice`)
- Rowan erfährt rana_x_finishes_alone („When nothing counts her hand never stops: at Practice Night, on the top terrace, she clos…“) — wenn V(s)[k] === v (`cup_practice`)
- kennt Deck von rana (`cup_practice`)
- Affection rana +1 (Played the other side and didn't talk) (`cup_practice`)
- Rowan erfährt tomi_x_honest_book („He keeps his book honest: written down, both sides, paid at the dock.“) (`cup_cap_pays`)

**Figuren (Anzahl Redezeilen):** tomi (14), rana (9), inya (5), nathan (5), zeynep (5), baylee (4), ashton (3), noor (3), sunny (3), gideon (1), georgie (0)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `rana_x_finishes_alone` („When nothing counts her hand never stops: at Practice Night, on the t…“) → `cup_r3` (Tag 19, „Cup, Runde 3 und Rana“), `cup_watch` (Tag 19, „Cup von außen“)
- weiß `baylee_x_hands_flat` („His one piece of table advice, at Practice Night: 'Hands. Flat. Betwe…“) → `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“)
- weiß `inya_x_count_turns` („Her table advice: count turns, not life points. 'Life's a story. Coun…“) → `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“)
<!-- GEN:END -->
