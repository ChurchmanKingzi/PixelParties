---
id: q_dmitri_half
title: The Card at Three O'Clock III – Halber Mond
day: 56-100
time: "02:45"
block: Nacht / Veranda von Bungalow 6
strand: side
duty: skippable
thread: quest-dmitri
covers: [q_dmitri_half]
status: neu
---

# The Card at Three O'Clock III – Halber Mond

## Kurzfassung
Der halbe Mond ist nach Mitternacht hinter der Landzunge (Westen) untergegangen; Dmitri hat ihm nachgesehen. Fassung 2 („ONCE PER GAME, AT THREE O'CLOCK: DEFEAT ONE THING THAT IS TIRED.“): Rowan spielt Dmitris Deck mit zwei Midnight Assault gegen sein Deck ohne. Ist es zu langsam? Danach dreht Dmitri die Karte um: um drei schlägt niemand zu, um drei wartet man, und mit Glück schläft man ein.

## Festgelegt
- Nachtrahmen wie in q_dmitri_dark (wach oder geklopft, sonst verpasst).
- Duell mit `deckOverride` (Sleepless, zwei Midnight Assault statt zwei Heavy Hit) gegen Dmitris normales Sleepless, `goal: { winBy: 12 }` („A clock has twelve hours on it“, OPEN O-188). Ausgang in `q_dmitri_r2`: geschlossen (won/met) → „It does the thing“; `late` → zu langsam; `lost` → „Mine won. Mine does not even have the card in it.“
- Fassung 3: „AT THREE O'CLOCK THE WATCHER SLEEPS.“ und darunter eine leere Zeile („something should happen when it wakes“). Wissen `dmitri_x_watcher_sleeps`. „So make it about that.“ +1; +2 fürs Kommen.
- Zum ersten Mal geht die Lampe nebenan aus, bevor es hell wird. Am Tag danach müde.
- Kulisse (OPEN O-190): Um drei ist der Halbmond untergegangen (`STORY.moon.up`: Aufgang ~12:00, Untergang ~24:00 im ersten Viertel); `commons_beach` zeigt darum die mondlose Nachtfassung `commons_beach_night_nomoon`, von selbst über `bgFile`.

## Ton
Die Wende der Quest, leiser als jede Pointe. Dmitri zählt die dunklen Bungalows, und die Einsicht über drei Uhr ist zugleich eine über ihn; niemand spricht das aus.

## Offene Fäden
- Vollmond und die leere Zeile (q_dmitri_full).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~738 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_dmitri_half` — 71-q-dmitri.js:338 · ~738 Wörter

**Auslöser:**
- aufgerufen von `q_dmitri_night` in `q_dmitri_dark` (Tag 49–88, „The Card at Three O'Clock II – Kein Mond“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl
  - „"Your deck doesn't do anything for four turns."“
  - „"What if I'm bad with it?"“
  - „Cut the deck.“
- Auswahl
  - „"So make it about that."“ → Affection dmitri +1 (Said to write the real three o'clock)
  - „"Are you lucky? Ever?"“
  - „Say nothing.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- set q_dmitri_r2
- time_set 
- Rowan erfährt dmitri_x_watcher_sleeps („After the half-moon night he turned his three o'clock card round: 'At three o'clock the w…“)
- set q_dmitri_try
- Notiz dmitri: „Under half a moon you played his three o'clock card yourself. Now he has turned it round:…“
- Affection dmitri +2 (Came out at three again)
- set q_dmitri_tday

**Figuren (Anzahl Redezeilen):** dmitri (15)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
