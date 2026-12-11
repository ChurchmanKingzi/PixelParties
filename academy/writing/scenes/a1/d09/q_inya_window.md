---
id: q_inya_window
title: Under the Bunk – Unter dem Fenster
day: 9-63
time: 
block: Knobeln
strand: side
duty: skippable
thread: quest-inya
covers: [q_inya_window]
status: neu
---

# Under the Bunk – Unter dem Fenster

## Kurzfassung
Spot „Under bungalow three's window“ (ab vier Spuren oder zwei Tage nach dem Start, nur wenn Inya auf der Reihe ist): Rowan setzt die Spuren zusammen und sagt eine Vermutung an. Katze oder Nerven kosten je zehn Minuten; „a rabbit“ führt in q_inya_crate.

## Festgelegt
- Angezeigt wird nichts; die Spuren stehen nur im Text. Falsche Vermutungen kosten nie die Quest.
- Weg „guess“: Inya ertappt Rowan vom Fenster aus („Four minutes under my window. I timed it.“); die Minuten zählen die Fehlversuche mit (`vars.q_inya_wg`: 4, 14, 24).

## Ton
Rowans Gedanken, knapp; kleine Komik mit der Commons-Katze.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~116 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_inya_window` — 71-q-inya.js:229 · ~116 Wörter

**Auslöser:**
- (keiner im Code gefunden: Aufruf aus einer Hülle oder einem System)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl
  - „A cat. Half the row feeds the Commons cat.“ (nur wenn !(s.flags || {})[k]) → +q_inya_g_cat; set q_inya_wg
  - „Nothing. She's just nervous about the Ladder.“ (nur wenn !(s.flags || {})[k]) → +q_inya_g_nerves; set q_inya_wg
  - „Something small, and hurt. She's nursing it. A rabbit.“
  - „Leave it. It's her window.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- set q_inya_wg
- set q_inya_how

**Figuren (Anzahl Redezeilen):** —

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
