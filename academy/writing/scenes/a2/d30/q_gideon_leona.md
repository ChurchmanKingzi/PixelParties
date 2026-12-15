---
id: q_gideon_leona
title: The File IV – Idle Interest
day: 30-100
time: "18:00"
block: Abend / Library, Lesesaal
strand: side
duty: skippable
thread: quest-gideon
covers: [q_gideon_leona]
status: neu
---

# The File IV – Idle Interest

## Kurzfassung
An einem späteren Abend sitzt Leona am Ecktisch des Lesesaals an der Archivtür. Tomi hat ihr verkauft, dass Gideon über Rowan gekauft hat. „You and Mr. Pryce were in here till ten, writing about you. Idle interest.“ Rowan schweigt, deutet an oder nennt Gideon.

## Festgelegt
- Einmal, nach dem ersten Entwurf, an einem Abend ohne Entwurf an diesem Tag, wenn Leona laut Tagesplan in der Library ist (18:00–21:20), nicht nach dem Bruch.
- Schweigen: „You keep other people's secrets. That's rarer than you'd think.“ (Flag `q_gideon_leona_kept`, Leona +1, sie weiß `rowan_x_q_discreet`). Andeuten: „Someone's collecting files on first-years.“ — „I'll look where you aren't pointing.“ (Flag `leona_files_lead`, +1; für `marrow_e3`). Nennen: „Thank you, Rowan.“ Sie schreibt nichts auf und sieht zum Tisch unter der grünen Lampe (Flag `leona_knows_gideon`, +2; Gideon merkt es beim nächsten Treffen).
- Fakt `leona_x_q_reading_room`, Notiz zu Leona.

## Ton
Leona beiläufig und präzise; die Frage ist keine. Ihre Uhr zeigt nach innen.

## Offene Fäden
- `leona_e2`, `marrow_e3` (noch nicht gebaut) lesen die Flags.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~203 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_gideon_leona` — 71-q-gideon.js:377 · ~203 Wörter

**Auslöser:**
- Ereignis `ev_q_gideon_leona` → `q_gideon_leona` 18:00–21:20

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl
  - „Say nothing. Smile, and keep walking.“ → +q_gideon_leona_kept; Affection leona +1 (Kept someone else's secret); Rowan erfährt leona_x_q_reading_room („She noticed Rowan and Gideon writing in the Library reading room in the evenings and aske…“); leona erfährt von Rowan rowan_x_q_discreet („Asked by L…
  - „"Someone's collecting files on first-years."“ → +leona_files_lead; Affection leona +1 (Told me about the files); Rowan erfährt leona_x_q_reading_room („She noticed Rowan and Gideon writing in the Library reading room in the evenings and aske…“)
  - „"Gideon's being made to write one. About me."“ → +leona_knows_gideon; Affection leona +2 (Told me about Gideon); Rowan erfährt leona_x_q_reading_room („She noticed Rowan and Gideon writing in the Library reading room in the evenings and aske…“)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +q_gideon_leona_done
- Notiz leona: „Noticed you and Gideon writing in the reading room in the evenings. 'Idle interest.'“

**Figuren (Anzahl Redezeilen):** leona (6)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `leona_knows_gideon` → Logik in 71-q-gideon.js
- `q_gideon_leona_done` → Logik in 71-q-gideon.js
<!-- GEN:END -->
