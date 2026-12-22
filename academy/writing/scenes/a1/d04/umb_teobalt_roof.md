---
id: umb_teobalt_roof
title: Level, level, level
day: 4-7
time: "14:00"
block: Bewegung I „Closed“
strand: main
duty: optional
thread: umbra
covers: [umb_teobalt_roof]
status: ok
---

# Level, level, level

## Kurzfassung
Teobalt peilt den Dachfirst von Umbra House mit dem Bleistift auf Armlänge, dreimal, und findet ihn waagerecht. Kennt Rowan seine Theorie noch nicht, erklärt er sie: Die Häuser sind nach der Seltenheitstabelle benannt, und das oberste wurde geschlossen.

## Festgelegt
- Teobalt hat das Dach dreimal vermessen (gegen den Bleistift, den Horizont, den Kamin): "Level, level, level." → `teobalt_x_measured_umbra`.
- Ohne Vorwissen: "Commons. Rare Hall. Spectral Tower. Somebody named the houses up the rarity table. And then closed the top one, and told everybody the roof was falling in. And now they're mending a roof that's level." → `teobalt_x_rarity_houses`.
- Mit Vorwissen: "Top of the rarity table, a straight roof, a notice saying it isn't, and a crew from the mainland mending it anyway. … It's going on the list." → `teobalt_x_unexplained_list` (Teobalt führt eine Liste unerklärter Dinge). Notiz in Teobalts Akte.

## Ton
Klein, präzise, komisch durch Ernst; die Rarity-Theorie ist Teobalts Schulterschluss mit dem Rätsel.

## Offene Fäden
- Teobalts Liste (`umb_teobalt_list`: keine Akte für Umbra House).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~150 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_teobalt_roof` — 56-arc1-closed.js:362 · ~150 Wörter

**Auslöser:**
- aufgerufen von `umb_fence` in `umb_fence` (Tag 4–26, „Am Zaun von Umbra House“)
- aufgerufen von `umb_fence_teobalt` in `umb_fence_teobalt` (Tag 4–7, „Teobalt am Tor von Umbra House“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- weiß `teobalt_x_rarity_houses` („He noticed that the houses are named up the rarity table, Commons, Ra…“) ← `or_umbra` (Tag 2, „Der Blick auf Umbra House am Ende der Quad-Runde“) [wenn !!V(s, "ort_rh_wait")]

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt teobalt_x_measured_umbra („He measured Umbra House's roofline with a pencil at arm's length, three ways: level.“)
- Rowan erfährt teobalt_x_rarity_houses („He noticed that the houses are named up the rarity table, Commons, Rare, Spectral, Umbra,…“) — wenn !f(s)
- Rowan erfährt teobalt_x_unexplained_list („He keeps a list of everything nobody at the Academy has explained yet; at the top, that n…“)
- Notiz teobalt: „Measured Umbra House's roofline three ways with a pencil at arm's length: level, level, l…“ — wenn !!(s.flags || {})["met_" + id]

**Figuren (Anzahl Redezeilen):** teobalt (3)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `teobalt_x_measured_umbra` („He measured Umbra House's roofline with a pencil at arm's length, thr…“) → `umb_fence_teobalt` (Tag 4–7, „Teobalt am Tor von Umbra House“)
- weiß `teobalt_x_unexplained_list` („He keeps a list of everything nobody at the Academy has explained yet…“) → Freetime teobalt
<!-- GEN:END -->
