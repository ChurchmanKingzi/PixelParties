---
id: q_teobalt_folder
title: The Thing That Can't Be Scheduled V – Der Ordner
day: 23-42
time: beim Ansprechen
block: wo Teobalt gerade ist
strand: side
duty: skippable
thread: quest-teobalt
covers: [q_teobalt_folder]
status: neu
---

# The Thing That Can't Be Scheduled V – Der Ordner

## Kurzfassung
Teobalt zeigt Rowan einen grauen Ringordner, IN CASE auf dem Rücken: Schlüssel, Zuständigkeiten, Telefonnummern, die Reihenfolge der Dinge, das Budget. „In case I'm hit by a bus. Statistically unlikely. I've done the figures.“ Er muss ihn irgendwem zeigen, und Rowan ist teal. Ganz hinten ein gefaltetes Blatt, THINGS I COULD NOT FIX; er blättert es schnell um: „It's longer than it looks.“

## Festgelegt
- talkMood in Stufe 4 ab `q_teobalt_s4`, nur vor der Anrufwoche (Regel: nicht in derselben Woche wie der Anruf); sonst übersprungen (sechs Tage).
- Seiten wählbar: Schlüssel (Haupthahn, `q_teobalt_cover_read`), Reihenfolge, Budget (`STORY.rota.readFigures`, `q_teobalt_budget`: ohne das kann Rowan im Rat die Zahlen nicht vortragen, außer er liest sie später im Ordner).
- Stufe 5. Fakten: `teobalt_8`, `teobalt_x_q_in_case`.

## Ton
Sachlich wie eine Feuerübung; das Umblättern am Ende ist der einzige Ausrutscher.

## Offene Fäden
- Der Anruf (`q_teobalt_call`).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~327 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_teobalt_folder` — 71-q-teobalt.js:453 · ~327 Wörter

**Auslöser:**
- aufgerufen von `talkw_teobalt_post_placement` in Freetime teobalt
- aufgerufen von `talkw_teobalt_evening1` in Freetime teobalt
- aufgerufen von `talkw_teobalt_day2` in Freetime teobalt
- aufgerufen von `talkw_teobalt_day2@rare_lobby` in Freetime teobalt
- aufgerufen von `talkw_teobalt_classes` in Freetime teobalt
- aufgerufen von `talkw_teobalt_club_fair` in Freetime teobalt
- aufgerufen von `talkw_teobalt_bonfire` in Freetime teobalt
- aufgerufen von `talkw_teobalt_town` in Freetime teobalt
- aufgerufen von `talkw_teobalt_beach` in Freetime teobalt
- aufgerufen von `talkw_teobalt_week2` in Freetime teobalt
- aufgerufen von `talkw_eve_teobalt_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_teobalt_evening1` in Freetime eve
- aufgerufen von `talkw_eve_teobalt_day2` in Freetime eve
- aufgerufen von `talkw_eve_teobalt_classes` in Freetime eve
- aufgerufen von `talkw_eve_teobalt_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_teobalt_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_teobalt_town` in Freetime eve
- aufgerufen von `talkw_eve_teobalt_beach` in Freetime eve
- aufgerufen von `talkw_eve_teobalt_week2` in Freetime eve

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl
  - „Look at the keys.“ (nur wenn !(s.flags || {})[k]) → +q_teobalt_cover_read; +q_teobalt_f_keys
  - „Look at the order of things.“ (nur wenn !(s.flags || {})[k]) → +q_teobalt_f_order
  - „Look at the budget section.“ (nur wenn !(s.flags || {})[k]) → rota_figures ; +q_teobalt_budget
  - „"What's the last page?"“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- keine

**Figuren (Anzahl Redezeilen):** teobalt (6)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_teobalt_budget` → `q_teobalt_pipe` (Tag 32–46, „The Thing That Can't Be Scheduled VIII – Das Rohr“)
- `q_teobalt_folder` → Logik in 71-q-teobalt.js
<!-- GEN:END -->
