---
id: ff_toasts
title: Freyas Toasts
day: 12
time: "22:00"
block: First Friday
strand: spine
duty: skippable
thread: first-friday
covers: [ff_toasts]
status: ok
---

# Freyas Toasts

## Kurzfassung
Um zehn steigt Freya auf den größten Treibholzstamm und bringt drei Toasts aus, jeder größer als der vorige; Rowan trinkt mit, kippt heimlich in den Sand oder wechselt zu Wasser. Dann das Lied vom Fischer und der Ziege, neunzehn Strophen, und um halb elf geht Hedda ins Bett.

## Festgelegt
- Auf jedem Pfad: Freya ist „magnificent“ (`freya_1`), Mittelpunkt der Cove. Toasts: „To the row! Eight bungalows, all of them leaking, and the best beds in the world!“ – „To the north! Where the sun goes away for months and we make our own!“ (die halbe Cove brüllt „THE NORTH!“) – „To everyone whose name I have now definitely learned!“ (vier falsch, Cas korrigiert). Rowan weiß `freya_habit`. Setzt `ff_toast_done`.
- Pro Toast (ohne `ff_water`): trinken (`ff_drinks` +1), Becher heben und in den Sand kippen (Hedda nickt kaum merklich) oder „I'm done. Water.“ → `ff_water`, Freya +1, „To the man who knows his number!“ (`freya_like_2`).
- Danach das Lied vom Fischer und der Ziege, alle neunzehn Strophen; mitsingen → Freya +1; Belehren → `ff_lecture` (nur ohne `ff_lectured`); zuhören.
- 22:30: Hedda geht ins Bett („the gulls do not care what day it is“); einige gehen paarweise heim. Ab drei Gläsern (`ff_drinks` ≥ 3) bewegt sich für Rowan der Sand.
- Die Commons-Reihe hat acht Bungalows.

## Ton
Ausgelassen, großspurig, laut; Freya trägt alles, Rowan entscheidet leise über sein Glas.

## Offene Fäden
- Das Ziegenlied als Running Gag (taucht im Heimweg wieder auf).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~444 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ff_toasts` — 55-first-friday.js:695 · ~444 Wörter

**Auslöser:**
- Ereignis `ff_toasts` → `ff_toasts`, Tag 12 21:55–22:45

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `ff_lectured` ← `ff_lecture` (Tag 12, „Freya eine Predigt halten“)
- `ff_water` ← `ff_arrive` (Tag 12, „Ankunft am Treibholzfeuer“) [wenn nicht s.minutes >= 1335 › wenn nicht s.minutes >= 1275 && s.minu…]

**Entscheidungen des Spielers:**
- Auswahl [wenn !ff_water]
  - „Drink.“ → $ff_drinks += 1
  - „Raise the cup and don't drink.“
  - „"I'm done. Water."“ → +ff_water; Affection freya +1 (Said when he was done); Rowan erfährt freya_like_2 („People who can keep up, and people who say when they cannot“)
- Auswahl [wenn !ff_water]
  - „Drink.“ → $ff_drinks += 1
  - „Raise the cup and don't drink.“
  - „"I'm done. Water."“ → +ff_water; Affection freya +1 (Said when he was done); Rowan erfährt freya_like_2 („People who can keep up, and people who say when they cannot“)
- Auswahl [wenn !ff_water]
  - „Drink.“ → $ff_drinks += 1
  - „Raise the cup and don't drink.“
  - „"I'm done. Water."“ → +ff_water; Affection freya +1 (Said when he was done); Rowan erfährt freya_like_2 („People who can keep up, and people who say when they cannot“)
- Auswahl [wenn !ff_lectured]
  - „Sing along.“ → Affection freya +1 (Sang the goat song with her)
  - „"Freya, don't you think you've had enough?"“
  - „Just listen.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +ff_toast_done
- Rowan erfährt freya_1 („She seems aloof and mysterious on first meeting, for about as long as it takes to hand he…“)
- Rowan erfährt freya_habit („proposing a toast to something absurd“)

**Figuren (Anzahl Redezeilen):** freya (6)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `ff_water` → Logik in 55-first-friday.js
<!-- GEN:END -->
