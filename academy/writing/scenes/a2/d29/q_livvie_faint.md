---
id: q_livvie_faint
title: Two Columns V – Zwei Tage bei Camille
day: 29-57
time: "10:30"
block: Tag / Campus, Krankenstation
strand: side
duty: skippable
thread: quest-livvie
covers: [q_livvie_faint, q_livvie_ward]
status: neu
---

# Two Columns V – Zwei Tage bei Camille

## Kurzfassung
Hat bis Questtag 5 niemand für Livvies Essen gesorgt (Mama, Rafa oder zweimal Rowans „I made too much“), fällt sie am ersten passenden Morgen von Questtag 6 bis 8 (nie an gesperrten Tagen wie den Zwischenprüfungen, nie am Tag vor der Fähre) im Design Lab am Zeichentisch um. Rana sagt es Rowan („Camille says two days. Thana says one. Camille's winning.“), sonst Inya oder Nathan. Auf der Krankenstation zeichnet Livvie auf die Rückseite ihrer Fieberkurve; Camille: „When people tell me very fast, I take the toast round myself.“ Livvie: „Two days is two afternoons of tables.“

## Festgelegt
- Zwei verlorene Tage ohne Lohn (je 6 SC, Zeile „WARD“ in der rechten Spalte, `STORY.columns.miss`); Mamas Dose rückt dann nach hinten, nie auf einen Stationstag. Livvie liegt beide Tage den ganzen Tag auf der Station. Flag `livvie_fainted`, Fakt `livvie_x_q_fainted`.
- Eine Ohnmacht ist in Akt 1 und 2 erlaubt, nichts bleibt.
- Höchstens eine Ohnmacht je Lauf (O-239, Spielgestalter 18.12.2026 „wie empfohlen“): Die Quest-Ohnmacht setzt zusätzlich das eindeutige Flag `livvie_fainted_quest`. Die kanonische Ohnmacht von Tag 23 (`livvie_e2`, noch nicht gebaut) muss bei `livvie_fainted_quest` entfallen und setzt selbst `livvie_fainted_d23`. Liegt `livvie_fainted_d23` vor, erzählt die Quest sie als zweite: Rana „Thana fainted again … Same table as last time.“, Inya „… like before.“, Nathan „AGAIN!“, Rowan denkt „I knew it the first time, too.“, Camille „Twice this term. … The first time it was the heat, apparently.“

## Ton
Camille sagt es laut und bittet nicht. Livvie rechnet sogar im Bett.

## Offene Fäden
- Lohnmodell und Ohnmachtsfenster als Annahme: O-247.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~424 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_livvie_faint` — 71-q-livvie.js:479 · ~191 Wörter
- `q_livvie_ward` — 71-q-livvie.js:499 · ~233 Wörter

**Auslöser:**
- Ereignis `ev_q_livvie_faint` → `q_livvie_faint` 10:30–20:00

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- `q_livvie_ward` Auswahl [wenn nicht !!(s.flags || {})[k]]
  - „"Then I'll sit here and make it worth twelve coins."“
  - „"Eat the toast, Livvie."“
  - „Say nothing. Sit for a bit.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +q_livvie_faint_told (`q_livvie_faint`)
- Rowan erfährt livvie_x_q_fainted („In the week of her mom's rent she fainted at the drawing table in the Design Lab and spen…“) (`q_livvie_faint`)
- +q_livvie_ward_seen — wenn nicht !!(s.flags || {})[k] (`q_livvie_ward`)
- Affection livvie +2 (Came to the ward) — wenn nicht !!(s.flags || {})[k] (`q_livvie_ward`)
- Notiz livvie: „Fainted at the drawing table in the Design Lab and spent two days in the infirmary. "Two …“ — wenn nicht !!(s.flags || {})[k] (`q_livvie_ward`)

**Figuren (Anzahl Redezeilen):** inya (3), rana (3), camille (3), livvie (3), nathan (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_livvie_faint_told` → Logik in 71-q-livvie.js
<!-- GEN:END -->
