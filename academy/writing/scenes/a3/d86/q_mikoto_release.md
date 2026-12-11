---
id: q_mikoto_release
title: "Name a Set VI – Set name: M. Yamaguchi"
day: 86-210
time: "09:00"
block: frei
strand: side
duty: skippable
thread: quest-mikoto
covers: [q_mikoto_release, q_mikoto_e_trixie, q_mikoto_e_nathan, q_mikoto_e_magnus, q_mikoto_e_eberhart, q_mikoto_e_mikoto]
status: neu
---

# Name a Set VI – Set name: M. Yamaguchi

## Kurzfassung
Am ersten Besuch in der Sleeve & Binder ab Tag 86 (das Set erscheint am Montag, Tag 85, aber der Laden ist montags zu; nur, wenn die Quest durch ist): Dex schreibt den Namen an die Tafel, Junho erkennt seine eigene Karte im Set, Livvie verkauft Einzelkarten im neuen Rahmen, und auf der Rückseite jedes Packs steht klein „Set name: M. Yamaguchi“. Mikoto hält ein Pack mit beiden Händen und schenkt Rowan das zweite. Danach sprechen Trixie, Nathan, Magnus und Eberhart Rowan darauf an; ab der Mittwochsfähre zeigt Mikoto Isoldes Postkarte.

## Festgelegt
- Tafel: „ALL ON ONE TABLE. OUT TODAY.“ (an Tag 86, dem ersten Öffnungstag nach dem Release) bzw. „IN STOCK.“ Dex: „Forty-five a pack. Same as always.“ (PACK_PRICE 45) Junho: „That's mine. I've played that since September.“ (`junho_x_since_september`). Livvie (nicht, wenn gefallen): Einzelkarten zwei, drei für fünf.
- Rowan bekommt ein Pack (Gegenstand „Community Pack“, angezeigt als „All on One Table“). Fakt `mikoto_x_set_back`. Ohne Quest erscheint das Pack ohne dieses Ereignis und heißt „Community Pack“.
- Echos (Gesprächsoptionen, je einmal): Trixie hat dem Set einen Namen zurückgegeben („Big Table“); Nathan hat es seiner Mama erzählt und versteht jetzt, dass seine Choirs aus der Community kommen; Magnus: Verkaufszahl, „The sheet was wrong.“; Eberhart, ein Satz: „Yamaguchi has named a set, and it is the correct name.“
- Isolde (nur mit `met_isolde`, ab Tag 87): Postkarte aus North Crown, ein Wort: „Acceptable.“ (`isolde_x_postcard_mikoto`).
- Nie „new cards“: Das Set ehrt Karten, die längst gespielt werden.

## Ton
Laden-Alltag mit einem stillen Mittelpunkt. Stolz ohne große Worte.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (6, zusammen ~536 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_mikoto_release` — 71-q-mikoto.js:569 · ~274 Wörter
- `q_mikoto_e_trixie` — 71-q-mikoto.js:602 · ~54 Wörter
- `q_mikoto_e_nathan` — 71-q-mikoto.js:608 · ~58 Wörter
- `q_mikoto_e_magnus` — 71-q-mikoto.js:614 · ~47 Wörter
- `q_mikoto_e_eberhart` — 71-q-mikoto.js:620 · ~11 Wörter
- `q_mikoto_e_mikoto` — 71-q-mikoto.js:625 · ~92 Wörter

**Auslöser:**
- Ereignis `ev_q_mikoto_release` → `q_mikoto_release` 09:00–19:30
- aufgerufen von `talkw_trixie_post_placement` in Freetime trixie
- aufgerufen von `talkw_trixie_evening1` in Freetime trixie
- aufgerufen von `talkw_trixie_day2` in Freetime trixie
- aufgerufen von `talkw_trixie_day2@infirmary` in Freetime trixie
- aufgerufen von `talkw_trixie_day2@cafeteria` in Freetime trixie
- aufgerufen von `talkw_trixie_day2@gym` in Freetime trixie
- aufgerufen von `talkw_trixie_day2@greenhouse` in Freetime trixie
- aufgerufen von `talkw_trixie_day2@commons_beach` in Freetime trixie
- aufgerufen von `talkw_trixie_classes` in Freetime trixie
- aufgerufen von `talkw_trixie_club_fair` in Freetime trixie
- aufgerufen von `talkw_trixie_bonfire` in Freetime trixie
- aufgerufen von `talkw_trixie_town` in Freetime trixie
- aufgerufen von `talkw_trixie_beach` in Freetime trixie
- aufgerufen von `talkw_trixie_week2` in Freetime trixie
- aufgerufen von `talkw_trixie_tod` in Freetime trixie
- aufgerufen von `talkw_eve_trixie_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_trixie_evening1` in Freetime eve
- aufgerufen von `talkw_eve_trixie_day2` in Freetime eve
- aufgerufen von `talkw_eve_trixie_classes` in Freetime eve
- aufgerufen von `talkw_eve_trixie_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_trixie_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_trixie_town` in Freetime eve
- aufgerufen von `talkw_eve_trixie_beach` in Freetime eve
- aufgerufen von `talkw_eve_trixie_week2` in Freetime eve
- … und 89 weitere

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `mikoto_rowrow` ← `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht met_mikoto › Option „"Sure. Row-Row is fine."“]; `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht met_mikoto › Option „"What happens if I say no?"“]; `q_mikoto_pitch` (Tag 18–79, „Name a Set V – All on One Table“) [wenn !(s.flags || {})[k] › Option „"Row-Row. Write it."“]; Freetime mikoto [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" …]

**Entscheidungen des Spielers:**
- `q_mikoto_release` Auswahl
  - „"Are you going to open it?"“
  - „Stand next to him and say nothing.“ → Affection mikoto +1 (Stood with me at the shelf)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt mikoto_x_set_back („On the back of every pack of the community set, under the bar code, very small: Set name:…“), junho_x_since_september („On release day he found his own Inconspicuous Lawn Gnome in the community set: 'That's mi…“) (`q_mikoto_release`)
- Notiz mikoto: „On release day in the Sleeve & Binder he stood at the shelf holding a pack in both hands.…“ (`q_mikoto_release`)
- +q_mikoto_echo_trixie (`q_mikoto_e_trixie`)
- +q_mikoto_echo_nathan (`q_mikoto_e_nathan`)
- +q_mikoto_echo_magnus (`q_mikoto_e_magnus`)
- +q_mikoto_echo_eberhart (`q_mikoto_e_eberhart`)
- +q_mikoto_postcard (`q_mikoto_e_mikoto`)
- Rowan erfährt isolde_x_postcard_mikoto („After the community set came out she sent Mikoto a postcard from North Crown with one wor…“) (`q_mikoto_e_mikoto`)

**Figuren (Anzahl Redezeilen):** mikoto (6), trixie (3), magnus (3), nathan (2), dex (1), junho (1), livvie (1), eberhart (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_mikoto_postcard` → Logik in 71-q-mikoto.js
<!-- GEN:END -->
