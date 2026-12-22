---
id: wake_3
title: Aufwachen, Tag 3 (Mittwoch)
day: 3
time: "07:00"
block: Morgen
strand: frame
duty: mandatory
thread: Werktag
covers: [wake_3]
status: ok
---

# Aufwachen, Tag 3 (Mittwoch)

## Kurzfassung
Rowan wacht im Bungalow 7 auf: innerer Gedanke zum ersten richtigen Unterrichtstag, Nathan (längst angezogen, zwei Bleistifte hinter den Ohren) mit Wahl, Baylee in der Tür („Porch chair’s broke“), der Flyer der Club Fair unter der Tür. Dann Mamas Glocke und der Weg in die Küche.

## Festgelegt
- Der Flyer der Club Fair (Quad, 14:30–16:30, Vorführungen auf den Brunnenstufen 15:30) liegt an Tag 3 unter der Tür; Nathan hat ihn zweimal eingekreist.
- Wahl bei Nathan (Kaffee/Falsches Zimmer/Decke über den Kopf); „Falsches Zimmer“ gibt +1 Nathan („Wrong room together“).
- Baylee-Zeile nur, solange Rowan noch nicht zu Truth or Dare eingeladen ist (`tod_invited` fehlt); Wissen `baylee_2`.
- Post, Wetter und die Folge der ersten Spuknacht (`haunt_morning`) laufen am Ende der Szene mit.
- Früh geweckt (Uhr vor 07:00): Szene ohne Nathan/Baylee, Rowan bleibt im Zimmer (`endAt` „@stay“); sonst endet sie in der Küche von Bungalow 1, Uhr ≥ 07:09.

## Ton
Trocken-warm, kleiner Monolog; Nathan überdreht, der Rest ruhig. Kein Vorzeichen (Akt 1).

## Offene Fäden
- Frühstück folgt in `bf_3` (46e-breakfast.js).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~313 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `wake_3` — 46d-wake.js:85 · ~313 Wörter

**Auslöser:**
- aufgerufen von `wake_up` in `weekday_frame` (täglich, „Rahmen des Werktags (Verteiler)“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `tod_invited` ← `tod_invite` (Tag 3, „Fionas Einladung zu Truth or Dare“); `tod_invite_found` (Tag 3, „Fiona findet Rowan doch noch“)

**Entscheidungen des Spielers:**
- Auswahl [wenn !EARLY(s)]
  - „"Is there coffee in this plan?"“
  - „"What if I walk into the wrong room?"“ → Affection nathan +1 (Wrong room together)
  - „Pull the blanket back over your head.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +wd3_woke
- Rowan erfährt baylee_2 („He fixes things around the Commons without being asked and gets embarrassed if thanked.“) — wenn !tod_invited && !EARLY(s)

**Figuren (Anzahl Redezeilen):** nathan (4), baylee (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
