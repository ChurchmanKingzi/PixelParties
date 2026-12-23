---
id: lounge_galley
title: An der Kombüsenluke
day: 1
time: 
block: Fähre (Lounge)
strand: spine
duty: optional
covers: [lounge_galley]
status: ok
---

# An der Kombüsenluke

## Kurzfassung
An der Kombüsenluke der Lounge kann Rowan Kaffee oder eine Zimtschnecke kaufen oder widerstehen; Nathan hätte gern eine, besitzt aber nur einen Knopf.

## Festgelegt
- Preise an Bord: Kaffee 2 Smug Coins, Zimtschnecke 3 Smug Coins (handgeschriebenes Schild „COFFEE 2 · CINNAMON ROLL 3“). Betrieben von einer fröhlichen Frau mit Schürze (namenlos).
- Kauft Rowan Kaffee (`had_coffee`, −2; „the best thing that has happened to you since last night's cocoa“ – Rowan hat nicht gefrühstückt) oder eine Schnecke (`had_roll`, −3); sonst nichts.
- Mit Nathan: „I have… a button.“ – Rowan erfährt, dass Nathan nie Münzen dabeihat und stattdessen Knöpfe anbietet (`nathan_x_no_coins`) und gern Essen teilt (`nathan_like_2`); Baylee: „No.“

## Ton
Kleine Alltagsszene, warm und komisch; das Essen als Trost nach der Nacht.

## Offene Fäden
- Nathans Knopf statt Münzen als Running Gag. (Spannung: Laut Prolog bekommt jeder Student 140 Smug Coins; Nathan ist trotzdem pleite.)
- Code-Detail: „Eight Smug Coins' worth of will power“ beim Verzicht passt nicht zu den Preisen 2 + 3.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~117 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `lounge_galley` — 11-11-ferry-lounge.js:102 · ~117 Wörter

**Auslöser:**
- Platz `ferry_lounge` → `lounge_galley`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `follow_baylee` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `follow_nathan` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]

**Entscheidungen des Spielers:**
- Auswahl
  - „Buy a coffee. (2 Smug Coins)“ (nur wenn ((s.coins||0)>=2))
  - „Buy a cinnamon roll. (3 Smug Coins)“ (nur wenn ((s.coins||0)>=3))
  - „Leave it.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt nathan_like_2 („Food, any food, shared“), nathan_x_no_coins („He never seems to have coins on him and offers a button instead.“) — wenn nicht !(follow_nathan)

**Figuren (Anzahl Redezeilen):** baylee (1), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `had_coffee` → Logik in 36-stern-b.js
- `had_roll` → Logik in 36-stern-b.js
<!-- GEN:END -->
