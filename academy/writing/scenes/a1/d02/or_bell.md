---
id: or_bell
title: Die Glocke ruft zur Orientation
day: 2
time: "08:50"
block: Orientation
strand: spine
duty: branch
thread: orientation
covers: [or_bell]
status: ok
---

# Die Glocke ruft zur Orientation

## Kurzfassung
Um 08:50 läutet die Uhrturmglocke (zwei Minuten zu früh), und die First-Years gehen ohne Befehl zur Lecture Hall. Ist Rowan auf dem Quad oder den Terraces, geht er mit Nathan und Baylee hinauf oder eine Minute allein hinterher. Ist er anderswo, holt Nathan ihn ab.

## Festgelegt
- Die Szene läuft nur, wenn Rowan um 08:50 noch nicht im Saal sitzt. Wer früher hineingeht, erlebt direkt `or_hall`. Die Orientation ist Pflicht, Schwänzen gibt es nicht mehr (Spielgestalter 7.12.2026).
- So gehen die Häuser hinauf: die Commons „in a loose gray clump“, Rare Hall „in a neat blue file“, der Tower „in ones and twos“. Kragenfarben: grau = Commons, blau = Rare Hall, weiß(-gold) = Spectral Tower.
- Mit der Gruppe: Flags `or_go` und `or_walked_up`, Ankunft 08:56. Allein: Ankunft 08:58.
- Kennt Rowan Baylee, geht dieser wortlos an seiner anderen Seite und passt seinen Schritt an.
- Ist Rowan nicht auf dem Quad, holt Nathan ihn („Mama said nobody gets lost, so I'm getting you!“):
  - mit ihm gehen → `or_walked_up`, Ankunft 08:58;
  - hinterhergehen → `or_after_nathan`, Ankunft 08:59 („I'll save you TWO seats, in case you're big!“).

## Ton
Kurz und gemeinschaftlich: Nathans Begeisterung, Baylees stilles Mitgehen.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~252 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `or_bell` — 50-orientation.js:529 · ~252 Wörter

**Auslöser:**
- Ereignis `or_bell` → `or_bell`, Tag 2 08:50–09:00

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl [wenn nicht ON_QUAD(s) || ON_TERR(s) › wenn !!s.flags["met_" + id]]
  - „Go up with him.“ → +or_walked_up
  - „"Go on ahead. I'll be right behind you."“ → +or_after_nathan
- Auswahl [wenn ON_QUAD(s) || ON_TERR(s)]
  - „Walk up with them.“ → +or_go; +or_walked_up
  - „"Go on. I'll be right behind you."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- keine

**Figuren (Anzahl Redezeilen):** nathan (4)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
