---
id: q_gideon_start
title: The File I – Zwei Frühstücke
day: 28-56
time: "07:00"
block: Morgen / Bungalow 7
strand: side
duty: skippable
thread: quest-gideon
covers: [q_gideon_start]
status: neu
---

# The File I – Zwei Frühstücke

## Kurzfassung
Morgens in Bungalow 7 sitzt Nathan mit Toast auf der oberen Koje („first breakfast“) und platzt heraus: „Glove guy asked me if you snore! And if you get letters! I said yes to both, was that wrong?“ Gideon hat ihn am Vortag an den Duel Terraces sehr höflich ausgefragt, auch, wie die Briefe riechen (nach Seife). Am Ende, halb so laut: „That's not a normal thing to ask. Is it.“

## Festgelegt
- Start der Quest „The File“ (70-quests.js): 50 Zuneigung zu Gideon, Tag 28–56 (Stellen bis Tag 60, letzter Fälligkeitssonntag 63), nicht an den Sperrtagen 12, 19, 20, 23, 26, 27, 47; Ereignis 07:00–08:40 im Zimmer, wenn Nathan laut Tagesplan dort ist. Ist Nathan ausgehöhlt, sagt es Baylee auf der Veranda (Commons, 07:00–08:40, wenn er dort sitzt): „Asked if you get letters. Said I didn't know. I know.“ Ist keiner von beiden da, startet die Quest nicht. `QUEST.begin`, Stufe 1, Var `q_gideon_d0` = Starttag.
- Erste Spur: Flag `q_gideon_nathan`, Fakt `gideon_x_q_asked_nathan`, Notiz zu Gideon. Nathan isst zwei Frühstücke (eins auf der Koje, eins bei Mama).
- Gideon ist in Inya-Läufen Opfer (der Rahmen sperrt den Start ab Tag 26 bis `memories_back_gideon`); er ist nie Wirt.

## Ton
Nathan laut, krümelnd, mit plötzlich halber Lautstärke am Ende; Baylee in Pausen. Rowan denkt nur eine Zeile.

## Offene Fäden
- Spuren bei Anni und Tomi, das Stellen auf der Terrasse (`q_gideon_confront`).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~288 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_gideon_start` — 71-q-gideon.js:154 · ~288 Wörter

**Auslöser:**
- Ereignis `ev_q_gideon_start` → `q_gideon_start` 07:00–08:40

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl [wenn nicht !f(s)]
  - „"Gideon asked you that? When?"“
  - „"Did he say why?"“
  - „"Yes to both is fine."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- set q_gideon_d0
- Rowan erfährt gideon_x_q_asked_nathan („In Rowan's second month he asked Nathan, very politely and at the Duel Terraces, whether …“) — wenn nicht !f(s)
- Notiz gideon: „Asked Nathan whether you snore and whether you get letters, and what the letters smell li…“ — wenn nicht !f(s)
- +q_gideon_nathan — wenn nicht !f(s)
- Rowan erfährt gideon_x_q_asked_nathan („In Rowan's second month he asked Nathan, very politely and at the Duel Terraces, whether …“) — wenn !f(s)
- Notiz gideon: „Asked Baylee whether you get letters. Baylee said he didn't know.“ — wenn !f(s)
- +q_gideon_nathan — wenn !f(s)

**Figuren (Anzahl Redezeilen):** nathan (6), baylee (3)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_gideon_nathan` → Logik in 71-q-gideon.js
<!-- GEN:END -->
