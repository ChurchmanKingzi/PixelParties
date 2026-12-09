---
id: deck_collars
title: Kragen zählen auf dem Vordeck
day: 1
time: 
block: Fähre (Deck)
strand: spine
duty: optional
covers: [deck_collars]
status: ok
---

# Kragen zählen auf dem Vordeck

## Kurzfassung
Rowan lehnt an einem Poller und zählt Jacken und Kragen der Erstsemester; das Ergebnis ist genau die Rangordnung des Jahrgangs, mit ihm als Achtunddreißigstem ohne Kragen.

## Festgelegt
- Jacken: rot (Competitive Play) die größte Gruppe, „perhaps fifteen“; fast ebenso viele gold (Game Design, tragen Skizzenbücher), ebenso viele schwarz (Auxiliary, Klemmbretter).
- Kragen an Bord: 8 weiß-gold (Spectral), 12 blau (Rare), 17 grau (Commons) = 37; Rowan ist der 38., ohne Kragen. Spectral stehen etwas abseits, Commons halten ihre Taschen mit beiden Armen.
- Setzt `counted_collars`.
- Mit Nathan (`follow_nathan`): „Gray is the BEST color … It goes with EVERYTHING.“ Mit Baylee zusätzlich: Die Spectral haben einen Turm; Nathan hat gehört, er habe einen Brunnen.

## Ton
Beobachtend, leicht soziologisch-ironisch („Rank, printed on every shoulder“); Nathan und Baylee als kurzes Komik-Echo.

## Offene Fäden
- Rowans Frage, wie lange es dauert, bis man aufhört, Rang am Kragen abzulesen.
- Der Spectral-Turm mit Brunnen (Gerücht).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~161 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `deck_collars` — 10-10-ferry-deck.js:407 · ~161 Wörter

**Auslöser:**
- Platz `ferry_deck` → `deck_collars`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `follow_baylee` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `follow_nathan` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +counted_collars
- Rowan erfährt nathan_x_loves_gray („He has decided gray is the best color because it goes with everything.“) — wenn nicht !(follow_nathan)

**Figuren (Anzahl Redezeilen):** nathan (2), baylee (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
