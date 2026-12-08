---
id: rl_customs
title: Rallye-Station Zollpapiere bei Kerensa
day: 2
time: 
block: Rallye
strand: spine
duty: optional
thread: rally
covers: [rl_customs]
status: ok
---

# Rallye-Station Zollpapiere bei Kerensa

## Kurzfassung
Im Zollhaus muss Rowan für Kerensa Voss bei zwei Frachtkisten jeweils die eine falsche Zeile in Manifest oder Ladeliste finden. Wer eine wahre Zeile anstreicht, bekommt eine neue Kiste. Beide Kisten richtig ergeben die Perlmurmel.

## Festgelegt
- Kerensa (`met_kerensa`): „I do not play games in office hours.“ Ihr Zettel und die Wand stimmen immer.
- Ein Fehlgriff kostet +15 Minuten, und neue Papiere kommen. Der Platz bleibt erhalten.
- Bei Erfolg: Perlmurmel, „Nine grams. Pearl. Declared as: earned.“, und eine Karte aus der UNCLAIMED-Schublade.
- Das Zollhaus schließt um 18 Uhr.

## Ton
Heitere Stadt-Komödie mit vielen kurzen Gastauftritten. Victoria (wörtlich, ernst, „with purpose“) und Ashton (Charme, Selbstironie, „old thing“) kommentieren jede Station als Doppelpack.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~593 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `rl_customs` — 97g-rally-customs.js:154 · ~593 Wörter

**Auslöser:**
- Platz `w_customs` (kerensa) → `rl_customs`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_kerensa` ← System 96-shipyard.js [wenn nicht !!(s.flags || {})[k]]

**Entscheidungen des Spielers:**
- Auswahl
  - „Take the papers.“
  - „"We'll come back."“
- Auswahl [Option „Take the papers.“ › wenn f(SS(s), s)]
  - „Take the second crate's papers.“
  - „"In a minute."“
- Auswahl [Option „Take the papers.“ › wenn f(SS(s), s)]
  - „Take the next crate.“
  - „"We'll come back."“
- „Three cards in brown paper, each with a weighed tag. Pick one for your rally box.“ [Option „Take the papers.“ › wenn (st(s).offer || []).length > 0]
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- keine

**Figuren (Anzahl Redezeilen):** kerensa (20), victoria (4), ashton (3)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
