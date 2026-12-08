---
id: rl_kids
title: Rallye-Station Skill Test bei Leo und Luz
day: 2
time: 
block: Rallye
strand: spine
duty: optional
thread: rally
covers: [rl_kids]
status: ok
---

# Rallye-Station Skill Test bei Leo und Luz

## Kurzfassung
Auf der Hafenmauer haben die Zwillinge Leo und Luz Ruiz aus einer Fischkiste einen Spieltisch gebaut. Rowan spielt Skill Test gegen das Kind, das den Münzwurf gewinnt; wer gewinnt, bleibt sitzen. Ein Sieg bringt die rosa Murmel.

## Festgelegt
- Leo und Luz (`met_leo`, `met_luz`) sind laut Erzähler „nine-year-olds“. Luz ist vier Minuten älter. „Mom asked the mayor“, und ihr Club ist der von Ms. Ames.
- Skill Test: achtzehn Handkarten, Brett bauen, Unerwünschtes in den Recycler, dann kämpfen. Versuche sind unbegrenzt, jeder Fehlversuch kostet +15 Minuten.
- Bei Sieg: rosa Murmel aus dem Marmeladenglas und eine Karte aus den Bindern der Zwillinge.
- „Bedtime's a scam.“

## Ton
Heitere Stadt-Komödie mit vielen kurzen Gastauftritten. Victoria (wörtlich, ernst, „with purpose“) und Ashton (Charme, Selbstironie, „old thing“) kommentieren jede Station als Doppelpack.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~915 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `rl_kids` — 97d-rally-kids.js:57 · ~915 Wörter

**Auslöser:**
- Platz `harbor` (leo) → `rl_kids`
- Platz `harbor` (luz) → `rl_kids`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl [wenn nicht RL.has(s, ID) › wenn nicht !RL.open(s, ID)]
  - „Sit down at the crate.“
  - „Not yet.“
- „(The card game isn't connected here.)“ [wenn nicht RL.has(s, ID) › wenn nicht !RL.open(s, ID) › wenn LAST(s) === "" || LAST(s) ==…]
  - „Count the round as won.“
  - „Count it as lost.“
- Auswahl [wenn nicht RL.has(s, ID) › wenn nicht !RL.open(s, ID) › wenn nicht LAST(s) === "win" › we…]
  - „Again.“
  - „Leave it for now. There are other stations.“
- „The twins insist on a prize from their binders, too. Nothing shiny, Luz says firmly. Pick one for your rally box.“ [wenn nicht RL.has(s, ID) › wenn nicht !RL.open(s, ID) › wenn (st(s).offer || []).length >…]
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- lernt leo kennen (Leo Ruiz) — wenn nicht RL.has(s, ID) › wenn nicht !RL.open(s, ID) › wenn !K(s).met › wenn !MET_(s, "leo")
- lernt luz kennen (Luz Ruiz) — wenn nicht RL.has(s, ID) › wenn nicht !RL.open(s, ID) › wenn !K(s).met › wenn !MET_(s, "luz")

**Figuren (Anzahl Redezeilen):** luz (26), leo (15), ashton (4), victoria (4)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
