---
id: cupwk_row
title: Die Reihe am Sonntag
day: 21-22
time: "09:00"
block: 
strand: side
duty: optional
thread: cup
covers: [cupwk_row]
status: neu
---

# Die Reihe am Sonntag

## Kurzfassung
Am Sonntag nach dem Cup liegt Gebäck „FOR MISS KABOOM“ auf Inyas Stufe; Hedda und Tobias fühlen sich belogen, Nathan zählt ihre Ranked-Niederlagen. Rowan bezieht Stellung, und Rana verrät, wo Inya steckt: in der Bucht.

## Festgelegt
- Tag 21 vormittags in den Commons, sonst Tag 22 nachmittags; einmal.
- `vars.cupwk_row`: defend/ask/agree/where; Fakt `inya_x_cove_week`.
- Nathan zählt, was die Tafel zeigt (`INYA_LOSSES`: Inyas verlorene Ranked-Spiele ab Tag 21 vor heute; an Cup-Tagen wird nicht gestempelt): an Tag 21 „hasn't been up the Terraces ONCE“, an Tag 22 meist eins von gestern (Inyas Tief im Ladder-Lauf, `55j-cup-week.js`).

## Ton
Schief, gekränkt, ein bisschen komisch; die Reihe sortiert sich neu.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~355 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `cupwk_row` — 55j-cup-week.js:352 · ~355 Wörter

**Auslöser:**
- Ereignis `cupwk_row` → `cupwk_row`, Tag 21 08:30–12:00
- Ereignis `cupwk_row2` → `cupwk_row`, Tag 22 16:00–18:15

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `inya_e2_done` ← `cupwk_cove` (Tag 19–24, „Inya in der Bucht“) [wenn nicht V(s)[k] === v › wenn nicht s.day > 22]

**Entscheidungen des Spielers:**
- Auswahl
  - „"She never lied. She just didn't put it on her jacket."“ → Affection tobias +1 (Said it straight); Affection hedda +1 (Gave me a distinction I couldn't argue with)
  - „"Would you have sat next to her on day one, if you'd known?"“ → Affection tobias +1 (Asked the right question)
  - „"She could have said something."“
  - „"Where is she?"“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt inya_x_bowed_to („After the roster people started bowing to her: pastries 'for Miss Kaboom' left on the ste…“)
- hedda, tobias, nathan, rowan bezeugen hedda_x_felt_lied_to („After the roster she felt lied to: Inya had said 'Inya Bell, bungalow…“), tobias_x_felt_lied_to („He took the roster personally: 'Name's on every box of them cards. Mi…“)
- Rowan erfährt inya_x_cove_week („In the week after the Cup roster she hid at Driftwood Cove in the evenings with the littl…“) — wenn nicht !f(s) › wenn !(s.flags || {})[k]

**Figuren (Anzahl Redezeilen):** hedda (5), nathan (4), rana (4), tobias (4)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
