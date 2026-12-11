---
id: q_inya_rules
title: Under the Bunk – Sechs Regeln
day: 9-63
time: 
block: Abend
strand: side
duty: skippable
thread: quest-inya
covers: [q_inya_rules]
status: neu
---

# Under the Bunk – Sechs Regeln

## Kurzfassung
Sechs Regeln im Steuerrecht-Ton: Dämmerung und Morgen, achtzig Prozent Heu, eine Handvoll Grünzeug (Löwenzahn, Spitzwegerich, kein Salat: „Lettuce is water with ambitions.“), Wasser im Unterteller, Ruhe und nie hochheben, das Radio bleibt an. Inya macht den Morgen, Rowan die Dämmerung.

## Festgelegt
- Stufe 3 beginnt (`vars.q_inya_c0`), Zähler zurückgesetzt. Fakten `inya_x_rabbit_rules`, `inya_4` (sie schläft nie ohne Geräusch).
- Kräuterstellen auf der Wiese hinter der Reihe (STORY.hutch) sind ab jetzt sichtbar.

## Ton
Aufzählung, trocken, ein Hauch Wärme bei „Dusk is when you're here.“

## Offene Fäden
- Die Fütterungen (q_inya_dusk).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~123 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_inya_rules` — 71-q-inya.js:340 · ~123 Wörter

**Auslöser:**
- aufgerufen von `q_inya_crate` in `q_inya_crate` (Tag 9–63, „Under the Bunk II – Die Kiste (kein Tam-Tam)“)
- aufgerufen von `q_inya_back` in `q_inya_amends` (Tag 10–63, „Under the Bunk – Schweigend wiedergutmachen“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt inya_x_rabbit_rules („She has six rules for the rabbit under her bunk: dawn and dusk feeding, mostly hay, a han…“), inya_4 („She cannot sleep without noise and leaves a tiny radio on low all night.“)
- set q_inya_c0
- set q_inya_good
- set q_inya_vis
- set q_inya_miss
- set q_inya_newmiss
- set q_inya_chk
- hutch_forage true
- Notiz inya: „Is keeping a hurt wild rabbit in an apple crate under her bunk. She does the dawn feeding…“

**Figuren (Anzahl Redezeilen):** inya (7)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
