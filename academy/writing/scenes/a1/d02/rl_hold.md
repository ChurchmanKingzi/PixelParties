---
id: rl_hold
title: Rallye-Station Stapellauf bei Dunstan
day: 2
time: 
block: Rallye
strand: spine
duty: optional
thread: rally
covers: [rl_hold]
status: ok
---

# Rallye-Station Stapellauf bei Dunstan

## Kurzfassung
Auf der Helling steht ein halbfertiger Rumpf. Der Schiffbauer Dunstan Keel spielt „die See“: Er beginnt und hat zwei Aktionen pro Phase. Steht Rowan zu Beginn seines fünften Zuges noch, gibt es die schwarze Murmel (obsidianfarben mit violetter Schliere).

## Festgelegt
- Dunstan (`met_dunstan`, `dunstan_1`, `dunstan_habit`): Er klopft zweimal auf Holz und lauscht. „Good wood takes time.“
- Ziel ist Überleben, nicht Gewinnen („Don't race. Bail.“). Wer früher untergeht, bekommt +15 Minuten.
- Mit Sunrise Soda (Hamishs Flaggengetränk) darf Rowan beginnen.
- Bei Erfolg: Ballast-Murmel und eine Karte. Der Rumpf hat „twelve years of waiting in her“.

## Ton
Heitere Stadt-Komödie mit vielen kurzen Gastauftritten. Victoria (wörtlich, ernst, „with purpose“) und Ashton (Charme, Selbstironie, „old thing“) kommentieren jede Station als Doppelpack.

## Offene Fäden
- Der halbfertige Rumpf auf der Helling („twelve years“).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~667 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `rl_hold` — 97e-rally-harbor.js:167 · ~667 Wörter

**Auslöser:**
- Platz `w_slip` (dunstan) → `rl_hold`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_dunstan` ← System 96-shipyard.js [wenn nicht !!(s.flags || {})[k]]

**Entscheidungen des Spielers:**
- „Dunstan lays three cards on the trestle, squared up like planks.“ [wenn nicht RL.has(s, "hold") › wenn nicht !RL.open(s, "hold") › Option „"Launch her."“ › …]
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
- „The tin box sits open on the trestle.“ [wenn nicht RL.has(s, "hold") › wenn nicht !RL.open(s, "hold")]
  - „"Launch her."“
  - „"What do I have to do again?"“
  - „"Not yet."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- lernt dunstan kennen (Dunstan Keel) — wenn nicht RL.has(s, "hold") › wenn nicht !RL.open(s, "hold") › wenn nicht sst(s, "hold").seen › wenn !FL(s).…
- Rowan erfährt dunstan_1 („He has been building the same hull on the slip for twelve years.“), dunstan_habit („knocking on a plank to hear what it says“) — wenn nicht RL.has(s, "hold") › wenn nicht !RL.open(s, "hold") › wenn nicht sst(s, "hold").seen › wenn !FL(s).…

**Figuren (Anzahl Redezeilen):** dunstan (20), ashton (3), victoria (3)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
