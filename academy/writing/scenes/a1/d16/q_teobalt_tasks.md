---
id: q_teobalt_tasks
title: The Thing That Can't Be Scheduled II – Teal bekommt Termine
day: 16-33
time: "07:50"
block: Morgen / Monia Hall; Nachmittag / Mamas Küche; Rare-Hall-Theke und Ratsbüro
strand: side
duty: skippable
thread: quest-teobalt
covers: [q_teobalt_t1, q_teobalt_t2, q_teobalt_t3_get, q_teobalt_t3_give, q_teobalt_log2, q_teobalt_checked]
status: neu
---

# The Thing That Can't Be Scheduled II – Teal bekommt Termine

## Kurzfassung
Drei kleine Termine mit Uhrzeit, je eine kurze Szene: zwanzig Stühle um 07:50 in Monia Hall (pünktlich bis 07:55; später hat ein Erstsemester schon angefangen), der Boiler der Commons vor fünf (ganze Zeile oder nur die Zahl), die Hausprotokolle aus Teobalts Fach an der Rare-Hall-Theke bis fünf ins Ratsbüro (dort sagt er, dass am nächsten Morgen die neue Woche hängt). Beim nächsten Blick ins Boilerbuch steht unter Rowans Zeile eine zweite, zwanzig Minuten später, derselbe Wert, T. F. Angesprochen: „I check everyone. I check myself. It isn't personal. It's … it's how I sleep.“

## Festgelegt
- Verdeckter Zähler `q_teobalt_r1..r3`: 2 pünktlich und vollständig, 1 zu spät oder halb, 0 verpasst (earlyWake), -1 von Teobalt übernommen. Nach jedem nicht vollen Termin trägt er den nächsten auf dem Aushang selbst ein (Strich statt Name), ohne ein Wort. Alle drei ohne Erfolg: still beendet (`q_teobalt_lapsed`).
- Klickstellen nur am Termintag: Stuhllager Monia Hall 07:30–08:55, Boiler 14:00–19:00 (voll nur vor 17:00), Fach 08:00–17:00 (`q_teobalt_t3_got`), Protokollbuch bis 20:00 (nach 17:00 zu spät). Kalendereinträge „Rota: …“.
- Boilerbuch (`STORY.rota.write`): Teobalts Prüfzeile wird geschrieben, sobald Rowan sie sehen kann (`ev_q_teobalt_log2`, frühestens eine Stunde nach dem eigenen Eintrag, in Mamas Küche); Option „You checked my boiler reading.“ → `q_teobalt_checked`.
- Fakten: `teobalt_x_q_checks`, `teobalt_x_q_how_i_sleep`.

## Ton
Kleine Alltagsbilder, trocken; Rowan lernt Teobalts Ordnung beim Tun (die Bodenritze als Linie). Teobalt verlegen und ehrlich, keine Rede.

## Offene Fäden
- Die neue Woche mit dem Fehler (`q_teobalt_error`).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (6, zusammen ~589 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_teobalt_t1` — 71-q-teobalt.js:236 · ~147 Wörter
- `q_teobalt_t2` — 71-q-teobalt.js:252 · ~67 Wörter
- `q_teobalt_t3_get` — 71-q-teobalt.js:271 · ~60 Wörter
- `q_teobalt_t3_give` — 71-q-teobalt.js:280 · ~123 Wörter
- `q_teobalt_log2` — 71-q-teobalt.js:297 · ~62 Wörter
- `q_teobalt_checked` — 71-q-teobalt.js:308 · ~130 Wörter

**Auslöser:**
- Ereignis `ev_q_teobalt_log2` → `q_teobalt_log2`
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
- `q_teobalt_t2` Auswahl
  - „Fill in the whole line.“ → rota_log ; set q_teobalt_r2
  - „Just write the number down.“ → rota_log ; set q_teobalt_r2; rota_tick t2 half
- `q_teobalt_checked` Auswahl
  - „"Then check. I'll keep getting it right."“ → Affection teobalt +1 (Didn't mind being checked)
  - „"You could just trust me."“
  - „"How do you sleep when there's nothing to check?"“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- set q_teobalt_r1 — wenn nicht s.minutes <= MIN(7, 55) (`q_teobalt_t1`)
- rota_tick t1 half — wenn nicht s.minutes <= MIN(7, 55) (`q_teobalt_t1`)
- set q_teobalt_r1 — wenn s.minutes <= MIN(7, 55) (`q_teobalt_t1`)
- rota_tick t1 done — wenn s.minutes <= MIN(7, 55) (`q_teobalt_t1`)
- set q_teobalt_logmin (`q_teobalt_t2`)
- set q_teobalt_logday (`q_teobalt_t2`)
- +q_teobalt_t3_got (`q_teobalt_t3_get`)
- set q_teobalt_r3 — wenn nicht s.minutes >= MIN(17) (`q_teobalt_t3_give`)
- rota_tick t3 done — wenn nicht s.minutes >= MIN(17) (`q_teobalt_t3_give`)
- set q_teobalt_r3 — wenn s.minutes >= MIN(17) (`q_teobalt_t3_give`)
- rota_tick t3 half — wenn s.minutes >= MIN(17) (`q_teobalt_t3_give`)
- rota_log  (`q_teobalt_log2`)
- +q_teobalt_log_seen (`q_teobalt_log2`)
- Rowan erfährt teobalt_x_q_checks („He checks other people's work: twenty minutes after Rowan read the Commons boiler, he rea…“) (`q_teobalt_log2`)
- +q_teobalt_checked (`q_teobalt_checked`)
- Rowan erfährt teobalt_x_q_how_i_sleep („He checks everyone and himself, and says it isn't personal: it's how he sleeps.“) (`q_teobalt_checked`)

**Figuren (Anzahl Redezeilen):** teobalt (7)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_teobalt_log_seen` → `q_teobalt_days` (Tag 31–47, „The Thing That Can't Be Scheduled VII – Die Liste“), Logik in 71-q-teobalt.js
- `q_teobalt_checked` → Logik in 71-q-teobalt.js
<!-- GEN:END -->
