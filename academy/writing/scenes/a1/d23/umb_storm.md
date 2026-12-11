---
id: umb_storm
title: Die Bö und das nasse Tagebuch
day: 23
time: "18:45"
block: Bewegung III „Inside“
strand: main
duty: skippable
thread: umbra
covers: [umb_storm]
status: ok
---

# Die Bö und das nasse Tagebuch

## Kurzfassung
Der angekündigte Squall fegt über die Commons; Mamas Küche wird zum Rettungsboot. Rowan sucht den Hammer für Baylee, schöpft mit Inya oder kommentiert mit Nathan. Kennt er das Tagebuch, kommt Viktor durchnässt herein, das Buch unter dem Arm: Im Hinterzimmer trocknen sie Seite für Seite, und Viktor liest Zeilen seines Vaters in einer fremden, älteren Stimme.

## Festgelegt
Auf jedem Pfad (wenn die Szene läuft):
- Tag 23 (Di), Kalender „Squall Warning“, 18:45–21:00 in den Commons. Bungalow 1 (Mamas Küche) wird zum Rettungsboot; das Dach über der Speisekammer tropft. Mama: "Pots under the drips! Not the GOOD pots!" Inya und Livvie schöpfen mit Töpfen, Baylee hält einen losgerissenen Laden mit bloßen Händen, Nathan kommentiert ("the farm boy is UNDEFEATED"). Baylee: "Nathan. Hammer."
- Hammer → baylee +1 ("Good hammer."); Schöpfen → inya +1; Kommentieren → nathan +1 ("Al-Sayed would call that a legal play!"). Gegen neun zieht die Bö ab, Kakao für alle.

Mit `viktor_journal_seen` und ohne `viktor_cut_off` (`umb_storm_viktor`):
- 19:20 kommt Viktor durchnässt herein, einen Arm fest vor der Brust, das Gesicht sorgfältig leer. Mama schickt beide ins Hinterzimmer ("Back room, mijo. Nobody's in there but the onions.") und reicht Küchenpapier herein, ohne hinzusehen.
- Eine Ecke des Tagebuchs hat Regen getrunken. Sie legen Küchenpapier zwischen jede Seite. Viktor liest Zeilen laut, etwa: "'Wednesday. Rain all day. The tiles in trench four laid by a careful hand, and one lazy one in the corner. I like the lazy one.'" Seine Stimme wird dabei die eines anderen, älteren Mannes → `viktor_x_reads_aloud`.
- „You sound different when you read him.“ → "I learned to talk from a book. When you've only got the one voice to copy, you copy it." +2. „What about your mother?“ → "She signed. She was told to. … She sends socks. Good socks." `viktor_x_mother_socks`, +1. Kakao bringen, schweigen → +1.
- Schuld aus `umb_journal` (`umb_owes_secret`, noch nicht bezahlt): zitternde Hände ("Good. Mine shake at doors."), Best_Tarleinn ("I've lost to you. Twice. In the spring."), die Tante mit dem Licht über dem Waschsalon ("She doesn't forget. Good."), je +2 und `umb_secret_paid`; oder weiter schuldig ("I'll keep the tab open.").
- Ende: "It held. His ink always held. … Thank you. … Don't tell Ed I ran." Mama hat nichts gesehen (absichtlich).

## Ton
Gemeinschaftliches Chaos voller Wärme, dann ein stilles Kammerspiel zwischen Zwiebeln und Mehlsäcken; Mama Odalys als diskrete Schutzmacht.

## Offene Fäden
- Viktors Satz "Mine shake at doors." (die Tür von Zimmer 9).
- Viktor verlor online zweimal gegen Best_Tarleinn (wenn erzählt).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~1002 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_storm` — 58-arc1-inside.js:870 · ~1002 Wörter

**Auslöser:**
- Ereignis `umb_storm` → `umb_storm`, Tag 23 18:45–21:00

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `umb_owes_secret` ← `umb_journal` (Tag 10–26, „Das Tagebuch am Wasserfall“) [Option „"I don't have one worth trading."“]
- hat gehört `viktor:rowan_1` ← (Motor/Hülle oder nie gesetzt)
- hat gehört `viktor:rowan_x_hands_shake` ← (Motor/Hülle oder nie gesetzt)
- hat gehört `viktor:rowan_x_online_handle` ← (Motor/Hülle oder nie gesetzt)
- weiß `rowan_1` („Raised by his aunt Dee above her laundromat in a rainy northern port …“) ← (Motor/Hülle oder nie gesetzt)
- weiß `rowan_x_hands_shake` („His hands shake at a physical table until the first card goes down.“) ← (Motor/Hülle oder nie gesetzt)
- weiß `rowan_x_online_handle` („Online he plays as Best_Tarleinn and sits in the top ten of the ladde…“) ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- Auswahl
  - „Find the hammer.“ → Affection baylee +1 (Found the hammer)
  - „Take a saucepan and bail.“ → Affection inya +1 (Bailed without being asked)
  - „Help Nathan narrate.“ → Affection nathan +1 (Co-commentated the storm)
- Auswahl [wenn nicht !STORM_V(s)]
  - „"You sound different when you read him."“ → Affection viktor +2 (Noticed, and asked gently)
  - „"What about your mother?"“ → Rowan erfährt viktor_x_mother_socks („His mother signed the Academy's settlement because she was told to; she sends him socks. …“); Affection viktor +1 (Asked about his mother)
  - „Make the cocoa. Don't talk.“ → Affection viktor +1 (Brought cocoa and didn't talk)
- Auswahl [wenn nicht !STORM_V(s) › wenn f.every(g => g(s))]
  - „"My hands shake at a real table. Every time, until the first card's down."“ (nur wenn !HEARD(s, "viktor", "rowan_x_hands_shake")) → viktor erfährt von Rowan rowan_x_hands_shake („His hands shake at a physical table until the first card goes down.“); +umb_secret_paid; Affection viktor +2 (Traded a secret)
  - „"Online I'm Best_Tarleinn. Top ten."“ (nur wenn !HEARD(s, "viktor", "rowan_x_online_handle")) → viktor erfährt von Rowan rowan_x_online_handle („Online he plays as Best_Tarleinn and sits in the top ten of the ladder.“); +umb_secret_paid; Affection viktor +2 (Traded a secret)
  - „"My aunt leaves the light on over her laundromat until I'm home. She says she forgets."“ (nur wenn !HEARD(s, "viktor", "rowan_1")) → viktor erfährt von Rowan rowan_1 („Raised by his aunt Dee above her laundromat in a rainy northern port town.“); +umb_secret_paid; Affection viktor +2 (Traded a secret)
  - „"Still nothing worth trading."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_storm_done
- +umb_storm_viktor — wenn nicht !STORM_V(s)
- Rowan erfährt viktor_x_reads_aloud („He reads his father's handwriting aloud, and his accent changes when he does: 'I learned …“) — wenn nicht !STORM_V(s)

**Figuren (Anzahl Redezeilen):** viktor (13), baylee (2), odalys (2), nathan (1), inya (0)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
