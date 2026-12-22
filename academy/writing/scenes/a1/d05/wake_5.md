---
id: wake_5
title: Aufwachen, Tag 5 (Freitag)
day: 5
time: "07:00"
block: Morgen
strand: frame
duty: mandatory
thread: Werktag
covers: [wake_5]
status: ok
---

# Aufwachen, Tag 5 (Freitag)

## Kurzfassung
Rowan wacht auf; Gedanke zum Bonfire Mixer und den zwei Stunden davor. Nathan ruft das Lagerfeuer aus und fragt (je nach Route anders) nach einem Date. Wahl: „Sleep face“, „Ask me at lunch“ (+1 Nathan), „Mixers are for people with better shoes“. Baylee bringt zwei Becher.

## Festgelegt
- Nathans Zeile zum Feuer: Holz um sechs, Feuer Viertel vor sieben, jedes Haus kommt.
- Mit Route (`STORY.romance.route`) deutet Nathan an, dass Rowan jemanden hat; ohne fragt er.
- Baylee lässt Kaffee stehen (`baylee_x_leaves_coffee`).

## Ton
Leicht, Vorfreude und Nerven.

## Offene Fäden
- Frühstück folgt in `bf_5`; das Date (52b-mixer-dance.js) beginnt erst nach dem Unterricht ab 14:00.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~324 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `wake_5` — 46d-wake.js:151 · ~324 Wörter

**Auslöser:**
- aufgerufen von `wake_up` in `weekday_frame` (täglich, „Rahmen des Werktags (Verteiler)“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl [wenn !EARLY(s)]
  - „"The face is just sleep."“
  - „"Ask me at lunch."“ → Affection nathan +1 (Teased him with a deal)
  - „"Mixers are for people with better shoes."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +wd5_woke
- Rowan erfährt baylee_x_leaves_coffee („Some mornings he leaves a mug of coffee on Rowan's trunk, never by accident.“) — wenn !EARLY(s)

**Figuren (Anzahl Redezeilen):** nathan (6)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
