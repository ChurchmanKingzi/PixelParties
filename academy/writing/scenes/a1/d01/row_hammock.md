---
id: row_hammock
title: Zwanzig Minuten in der Hängematte
day: 1
time: 
block: Insel (Commons)
strand: character
duty: optional
covers: [row_hammock]
status: ok
---

# Zwanzig Minuten in der Hängematte

## Kurzfassung
Rowan legt sich in die Hängematte zwischen Palme und Wegweiser und genießt, dass hier niemand weiß, wer er ist. Beim Aufstehen fällt eine Karte aus dem Netz.

## Festgelegt
- Aktion „Lie in a hammock“ auf `commons_beach`, Tag 1, einmalig (`rowan_hammock`), 20 Minuten.
- Rowans Online-Name ist „Best_Tarleinn“; die Spieler, die ihn kennen, sind oben im Tower oder in der Rare Hall und haben noch kein Gesicht dazu.
- Irgendwo läuft ein Bolero im Radio.
- Fund (einmalig, `found_hammock_card`): eine ungesleevte, leicht gebogene Karte „Cute Cheese“ ohne Namen.

## Ton
Träge, sonnig, erleichtert; die Anonymität als Geschenk.

## Offene Fäden
- Wem die „Cute Cheese“ gehörte, bleibt offen.
- Die Anonymität ist zeitlich begrenzt (beim Abendessen kann Rowan seinen Online-Namen selbst nennen).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~148 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `row_hammock` — 14-14-day1-commons.js:44 · ~148 Wörter

**Auslöser:**
- Platz `commons_beach` → `row_hammock`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +found_hammock_card — wenn nicht !(!found_hammock_card)
- +rowan_hammock

**Figuren (Anzahl Redezeilen):** —

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `rowan_hammock` → Logik in 00-world.js
<!-- GEN:END -->
