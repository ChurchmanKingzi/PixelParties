---
id: umb_vicar_walk2
title: Der Rundgang, ein zweites Mal
day: 4-26
time: "07:00"
block: Bewegung I „Closed“
strand: main
duty: optional
thread: umbra
covers: [umb_vicar_walk2]
status: ok
---

# Der Rundgang, ein zweites Mal

## Kurzfassung
An einem späteren Werktag dieselbe Runde, dasselbe Schulterdrehen am Nordende, „as if it were a step in a drill“. Rowan grüßt (sie lobt beinahe), fragt (erneut) nach Umbra House oder sieht nur zu.

## Festgelegt
- Läuft frühestens am Tag nach `umb_vicar_walk`, einmal; setzt `umb_vw2`.
- Gruß: "Mr. Vance. Twice in a week. … Keep it up." (höchstens sechs Tage nach dem ersten Rundgang, `umb_vw_day`; später "Mr. Vance. Again.").
- Hat Rowan schon gefragt (`umb_vw_asked`): "Positions do not move, Mr. Vance. That is what makes them positions. … You asked me that already. I remember who asks me things." → vicar −1.
- Hat er noch nicht gefragt (aber kennt das Haus): dieselbe Antwort wie beim ersten Mal, `umb_vw_asked`, `vicar_dislike_3`, vicar −1.
- Die Kanzlerin merkt sich, wer sie nach Umbra House fragt.

## Ton
Wiederholung als Pointe; kurz, kühl, ein Hauch Anerkennung für Frühaufsteher.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~165 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_vicar_walk2` — 56-arc1-closed.js:237 · ~165 Wörter

**Auslöser:**
- Ereignis `umb_vicar_walk2` → `umb_vicar_walk2` 07:00–07:40

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl
  - „"Good morning, Chancellor."“
  - „"Has the position on Umbra House moved at all?"“ (nur wenn !!(s.flags || {})[k]) → Affection vicar -1 (Asked about Umbra House twice)
  - „"What are they doing to Umbra House?"“ (nur wenn f.every(g => g(s))) → +umb_vw_asked; Rowan erfährt vicar_dislike_3 („Any mention of Umbra House by a student“); Affection vicar -1 (Asked about Umbra House)
  - „Watch her pass the north end.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_vw2

**Figuren (Anzahl Redezeilen):** vicar (5)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_vw2` → Logik in 56-arc1-closed.js
<!-- GEN:END -->
