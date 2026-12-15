---
id: q_georgie_ask
title: Ember's Wing II – Die Tür
day: 8-75
time: 
block: jederzeit / wo Georgie ist
strand: side
duty: skippable
thread: quest-georgie
covers: [q_georgie_ask, q_georgie_mood]
status: neu
---

# Ember's Wing II – Die Tür

## Kurzfassung
Rowan setzt drei Spuren zusammen: Jessica hat durch die Wand Weinen gehört, auf einem von Pippas Abzügen hängt Embers Flügel schief, und Georgie versteckt Ember auch am nächsten Tag unter der Jacke. Er fragt Georgie, ob es Embers Flügel ist. Dann kommt die Tür: „Would you like help?“ und warten, bis sie selbst ja sagt; oder „Give her here“, und sie gehorcht sofort und nimmt Ember wieder zurück; oder wegsehen.

## Festgelegt
- `q_georgie_mood` (talkMood, nur Stufe 1; drei Fassungen reihum nach Tag und Zahl der Gespräche): Georgie grüßt leiser, die Hand auf der Jacke. An einem späteren Tag als dem Start: Ember wieder nicht zu sehen, „She's still resting.“ (Flag `q_georgie_seen2`, zählt als Spur).
- Spur Jessica (Gesprächsoption, `q_georgie_jess`): gemeinsame Wand der Suiten, vor zwei Nächten geweint; „One does not knock on a child's door at midnight. One leaves the corridor light on.“ Sie macht Georgie morgens die Haare; Ember seit drei Tagen (am Starttag; danach zählt sie weiter: „For a week now“) falsch herum unter dem Arm; vermutet das Telegramm des Vaters; schickt Rowan zu Pippa. Fakt `jessica_x_q_heard`.
- Spur Pippa (Gesprächsoption ab Tag 12, `q_georgie_pip`; ihre ersten Abzüge gibt es erst nach dem Dunkelkammer-Donnerstag Tag 11): Abzüge vom Donnerstag, Regel „erst dem Abgebildeten zeigen“; Georgie sah ein Bild lange an und sagte „Keep it.“ Darauf hängt Embers linker Flügel an der Wurzel umgeklappt. Pippa: „I look at the light. I didn't look at the dragon.“ Schickt Rowan zu Jessica. Fakt `pippa_x_q_print`.
- Option „About Ember…“ (`q_georgie_ask`): ohne Spur (oder nur mit Georgies eigener zweiter Spur) nur „She's resting“ bzw. „She's still resting“ und ein Gedanke. Mit Jessicas Spur: „your dad's telegram?“ (falsch: es kam, er fragte nach Ember, sie hat den Teil nicht beantwortet) und „Jessica heard you crying“ (Fehlgriff −1, „I'll be quieter.“). „Is it Ember's wing?“ nur mit Pippas Abzug oder zwei Spuren.
- Die Tür: „Would you like help?“ → Warten, „…Yes. Please.“ (+3, Fakten `georgie_x_q_said_yes`, `georgie_like_4`, `georgie_x_q_ember_torn`). „Give her here“ → sie reicht Ember sofort hin wie eine Hausaufgabe und nimmt sie zurück, „No. Sorry.“ (−1 einmal, `georgie_dislike_6`); beim zweiten Mal hält sie Ember gleich fest. „She'll be fine“ → „Yes.“, Jacke zu. Falsche Türen beenden nichts; die Option kommt mit neuem Einstieg wieder (`q_georgie_revealed`).
- Der Riss: linker Flügel am Ansatz, drei Finger breit, Füllung sichtbar. Ember hing an Georgies Tasche an diesem Flügel; die schwere, selbstschließende Turmtür („for fire“) war schneller.
- Georgie plant selbst: Faden muss grün sein; Thandis Kasten hat Schwarz und Weiß (hat Rowan ihr das Sewing Kit geschenkt: „It has red.“); Maison Topdeck mit einer Wand voller Garn; in die Stadt nur mit jemandem über achtzehn in Thandis Buch. Termin: nächster Di, Mi oder Fr ohne Sperre (donnerstags ist Georgie Pippas „Uhr“, samstags hat Thandi Chor), 14:00 in der Turm-Lobby (Kalender); liegen Sperrtage dazwischen: „Not before. The days before are full; I looked.“ Georgie fragt Thandi am Abend an ihrem Pult (nachmittags ist Thandi im Design Lab; die Erinnerungsoption sagt bis dahin „I'm asking Thandi tonight.“) und bleibt dabei auf der Terrasse (kein „geht hinein“, weil ihr Tagesplan sie dort stehen lässt). Stufe 2.

## Ton
Georgie präzise und höflich, auch wenn es weh tut; das Warten ist die eigentliche Handlung. Jessica kühl-förmlich und zugewandt, Pippa plappernd, bis der Witz zu spät kommt.

## Offene Fäden
- Ausflug in die Stadt (`q_georgie_out`).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~935 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_georgie_ask` — 71-q-georgie.js:263 · ~793 Wörter
- `q_georgie_mood` — 71-q-georgie.js:189 · ~142 Wörter

**Auslöser:**
- aufgerufen von `talkw_georgie_evening1` in Freetime georgie
- aufgerufen von `talkw_georgie_day2` in Freetime georgie
- aufgerufen von `talkw_georgie_day2@spectral_lobby` in Freetime georgie
- aufgerufen von `talkw_georgie_day2@library` in Freetime georgie
- aufgerufen von `talkw_georgie_day2@spectral_terrace` in Freetime georgie
- aufgerufen von `talkw_georgie_classes` in Freetime georgie
- aufgerufen von `talkw_georgie_club_fair` in Freetime georgie
- aufgerufen von `talkw_georgie_bonfire` in Freetime georgie
- aufgerufen von `talkw_georgie_town` in Freetime georgie
- aufgerufen von `talkw_georgie_beach` in Freetime georgie
- aufgerufen von `talkw_georgie_week2` in Freetime georgie
- aufgerufen von `talkw_georgie_tod` in Freetime georgie
- aufgerufen von `talkw_eve_georgie_evening1` in Freetime eve
- aufgerufen von `talkw_eve_georgie_day2` in Freetime eve
- aufgerufen von `talkw_eve_georgie_classes` in Freetime eve
- aufgerufen von `talkw_eve_georgie_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_georgie_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_georgie_town` in Freetime eve
- aufgerufen von `talkw_eve_georgie_beach` in Freetime eve
- aufgerufen von `talkw_eve_georgie_week2` in Freetime eve

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `q_georgie_jess` ← (Motor/Hülle oder nie gesetzt)
- `q_georgie_pip` ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- `q_georgie_ask` Auswahl [wenn nicht !!(s.flags || {})[k] › wenn nicht CLUES(s) === 0 || (!KNOWS_WING(s) && NF("q_g…]
  - „"Is it your dad's telegram? Did it not come?"“ (nur wenn f.every(g => g(s))) → +q_georgie_tele
  - „"Jessica heard you crying, the other night."“ (nur wenn f.every(g => g(s))) → +q_georgie_cried; Affection georgie -1 (Told me Jessica heard me crying)
  - „"Is it Ember's wing?"“ (nur wenn F("q_georgie_pip")(s) || CLUES(s) >= 2) → +q_georgie_revealed
  - „"Never mind. Just checking on you."“
- `q_georgie_ask` Auswahl [wenn nicht !!(s.flags || {})[k] › wenn nicht CLUES(s) === 0 || (!KNOWS_WING(s) && NF("q_g…]
  - „"Would you like help?"“ → +q_georgie_yes; Affection georgie +3 (Asked if I wanted help, and waited); Rowan erfährt georgie_x_q_said_yes („When Rowan asked whether she would like help with Ember, and then waited instead of reach…“), georgie_like_4 („People who are polite to Ember“); se…
  - „"Give her here. I'll fix her."“
  - „"Ah, she'll be fine. Plushes are tough."“ → +q_georgie_away

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +q_georgie_none_seen — wenn nicht !!(s.flags || {})[k] (`q_georgie_ask`)
- +q_georgie_again_seen — wenn !!(s.flags || {})[k] (`q_georgie_ask`)
- set q_georgie_mc — wenn nicht s.day > (V(s, "q_georgie_d0") || s.day) && NF("q_georgie_seen2")(s) (`q_georgie_mood`)
- +q_georgie_seen2 — wenn s.day > (V(s, "q_georgie_d0") || s.day) && NF("q_georgie_seen2")(s) (`q_georgie_mood`)

**Figuren (Anzahl Redezeilen):** georgie (21)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_georgie_tele` → Logik in 71-q-georgie.js
- `q_georgie_cried` → Logik in 71-q-georgie.js
- `q_georgie_revealed` → Logik in 71-q-georgie.js
- `q_georgie_yes` → Logik in 71-q-georgie.js
- `q_georgie_grab` → Logik in 71-q-georgie.js
- `q_georgie_away` → Logik in 71-q-georgie.js
- `q_georgie_again_seen` → Logik in 71-q-georgie.js
- `q_georgie_seen2` → Logik in 71-q-georgie.js
<!-- GEN:END -->
