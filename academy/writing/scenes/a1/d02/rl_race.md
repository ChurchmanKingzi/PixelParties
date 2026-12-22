---
id: rl_race
title: Rallye-Station Harbor Race bei Kapitän Abel
day: 2
time: 
block: Rallye
strand: spine
duty: optional
thread: rally
covers: [rl_race]
status: ok
---

# Rallye-Station Harbor Race bei Kapitän Abel

## Kurzfassung
Am Ende des Stegs wartet Kapitän Abel Stroud, der Fährkapitän der Second Chance, mit Stoppuhr und leichten Rennbooten. Rowan muss ihn bis zum Ende seines fünften Zuges schlagen, dann gibt es die blaue Murmel.

## Festgelegt
- Abel (`met_abel`): „Thirty-eight off my boat on Sunday“ (siehe Offene Fäden).
- Regeln: Sieg bis Ende des fünften eigenen Zuges. Seine Boote haben keine Rüstung und rammen zurück. Wer spät gewinnt, hat das Rennen verloren und bekommt +15 Minuten.
- Bei Sieg: blaue Murmel („Blue, like the bay“) und eine Karte aus der Rennkasse.

## Ton
Heitere Stadt-Komödie mit vielen kurzen Gastauftritten. Victoria (wörtlich, ernst, „with purpose“) und Ashton (Charme, Selbstironie, „old thing“) kommentieren jede Station als Doppelpack.

## Offene Fäden
- Abel nennt „Sunday“ als Ankunftstag. Das passt nicht zu Tag 1 (Montag) und den Fähren am Mittwoch und Samstag.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~701 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `rl_race` — 97e-rally-harbor.js:97 · ~701 Wörter

**Auslöser:**
- Platz `harbor` (abel) → `rl_race`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_abel` ← `ferry_abel` (Tag 1, „Kapitän Stroud zählt achtunddreißig“) [wenn nicht met_abel]; `q_sunny_abel` (Tag 14–73, „Forty Seconds II – Abels Beiboot“) [wenn !f(s)]; `q_tobias_ferry` (Tag 12–66, „Keeley II – Fähre und Fischmarkt“) [wenn !f(s)]

**Entscheidungen des Spielers:**
- „Captain Stroud fans three cards out like a winning hand of cribbage.“ [wenn nicht RL.has(s, "race") › wenn nicht !RL.open(s, "race") › Option „"Start the clock.…]
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
- „The stopwatch hangs from his finger, swinging.“ [wenn nicht RL.has(s, "race") › wenn nicht !RL.open(s, "race")]
  - „"Start the clock."“
  - „"How does the race work again?"“
  - „"Not yet. I'll be back."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- lernt abel kennen (Captain Abel Stroud) — wenn nicht RL.has(s, "race") › wenn nicht !RL.open(s, "race") › wenn nicht sst(s, "race").seen › wenn !FL(s).…

**Figuren (Anzahl Redezeilen):** abel (20), victoria (4), ashton (3)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
