---
id: q_nathan_fallen
title: The Evidence – Fassung Brant fällt
day: 26-60
time: "07:30"
block: frei
strand: side
duty: branch
thread: quest-nathan
covers: [q_nathan_fallen, q_nathan_ward, q_nathan_closed_sad]
status: neu
---

# The Evidence – Fassung Brant fällt

## Kurzfassung
Fällt Brant im Akt 2, während Nathans Quest noch läuft und die Karten nicht zurück sind, hat jemand den Fall über Nacht zu Ende ermittelt: Auf Brants Tisch lagen die Karten, gestapelt und nach Besitzer beschriftet. Die Karten gehen über Tavita zurück, nach Nathans Heft. Nathan geht nach Ward B, um Brant die Namen vorzulesen, und hört nach der zweiten Zeile auf. „CASE CLOSED“ – „NOBODY WON“.

## Festgelegt
- Auslöser: Bibel-Flag `brant_hollowed` (Akt 2), solange die Quest läuft und `STORY.casebook.isReturned` falsch ist; in den Commons 07:30–22:00. Heute setzt es keine Szene (Akt 2 nicht gebaut).
- Nathan: „Somebody did my homework and then he got SICK.“ Niemand, auch Rowan nicht, verbindet es mit dem Wirt (Rowans Gedanke bleibt beim Fall: „Somebody just finished it.“).
- Tavita verteilt die Karten am Küchentisch der Row nach Nathans geordneter Seite. Zwei aus Brants Anhang wollten „his collection“ in der Sleeve & Binder verkaufen; Nathan legte das Heft auf Dex' Theke, Dex warf sie hinaus (nur berichtet, die beiden sprechen nicht).
- Ward B mit Rowan (`q_nathan_ward_with`) oder Nathan allein: Brant reagiert nicht auf seinen Namen; Nathan stoppt nach „Tomi. Binder pages. Fri —“. Fakt `nathan_x_nobody_won`; Rowan steht trotzdem hinten im Heft. `QUEST.finish` (kein Fehlschlag).

## Ton
Leer und leise, ohne Grusel und ohne Hinweis auf den Visitor. Nathan ist zum dritten Mal überhaupt still.

## Offene Fäden
- Die nächste Seite im Heft ist die über die Komas (`nathan_e3`); deren Szene gehört dem Akt 2 (OPEN O-137).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (3, zusammen ~472 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_nathan_fallen` — 71-q-nathan.js:789 · ~287 Wörter
- `q_nathan_ward` — 71-q-nathan.js:817 · ~117 Wörter
- `q_nathan_closed_sad` — 71-q-nathan.js:830 · ~68 Wörter

**Auslöser:**
- Ereignis `ev_q_nathan_fallen` → `q_nathan_fallen` 07:30–22:00

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- `q_nathan_fallen` Auswahl
  - „"Do you want to go and see him? I'll come."“ → +q_nathan_ward_with
  - „"You don't owe him anything, Nathan."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +q_nathan_fallen (`q_nathan_fallen`)

**Figuren (Anzahl Redezeilen):** nathan (13)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_nathan_fallen` → Logik in 71-q-nathan.js
<!-- GEN:END -->
