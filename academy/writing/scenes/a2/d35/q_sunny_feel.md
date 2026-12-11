---
id: q_sunny_feel
title: Forty Seconds V – Nur um es zu fühlen
day: 35-90
time: "05:30"
block: Morgen
strand: side
duty: skippable
thread: quest-sunny
covers: [q_sunny_feel]
status: neu
---

# Forty Seconds V – Nur um es zu fühlen

## Kurzfassung
Nach der Rückkehr der echten Sunny (Visitor-Lauf, Sunny war Wirt) fragt Rowan, ob sie sich an die Überquerung erinnert. „Like something I dreamed.“ Am nächsten Morgen schwimmt sie sie noch einmal, ohne Zwischenzeiten, „just to feel it“: 23:51, und kalt den ganzen Weg.

## Festgelegt
- Option „Do you remember the crossing?“ bei Sunny, wenn `memories_back_sunny` und `q_sunny_v_race`; Termin am nächsten Morgen (Kalender), Ereignis 05:30, `q_sunny_felt`, Sunny +2.
- Die echte Sunny friert immer; die Erinnerung an die Visitor-Überquerung hat keine Kälte.
- Verpasst Rowan den verabredeten Morgen, kann er wieder fragen; sie verabredet den nächsten („I sat on that slip for an hour last time“).

## Ton
Leise, morgendlich, ein Nachklang. Kein Rennen.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~148 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_sunny_feel` — 71-q-sunny.js:841 · ~148 Wörter

**Auslöser:**
- Ereignis `ev_q_sunny_feel` → `q_sunny_feel` 05:30–06:30

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl
  - „Tell her the number on the watch.“
  - „"Does it matter?"“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +q_sunny_felt
- Affection sunny +2 (Rowed me across again)
- Notiz sunny: „Swam the crossing again, just to feel it, with you in the boat. Twenty-three fifty-one, a…“

**Figuren (Anzahl Redezeilen):** sunny (5)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_sunny_felt` → Logik in 71-q-sunny.js
<!-- GEN:END -->
