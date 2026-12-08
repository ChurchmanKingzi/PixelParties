---
id: first_night
title: Die erste Nacht in Bungalow 7
day: 1
time: 
block: Abend
strand: spine
duty: mandatory
covers: [first_night]
status: ok
---

# Die erste Nacht in Bungalow 7

## Kurzfassung
Zurück in Bungalow 7 fragt Nathan im Dunkeln, ob Rowan heute Angst hatte. Je nach Antwort gesteht Nathan, dass er immer Angst hat, oder erzählt von seinen drei Brüdern, und Baylee von seinen Kühen. Dann schnarcht Nathan, und Rowan liegt lächelnd wach.

## Festgelegt
- Startet, sobald Rowan nach dem Abendessen Bungalow 7 betritt, spätestens um 23:00 (`supper_done`, nicht `day1_complete`). Danach direkt `sleep`.
- Drei Betten: Nathan „at the other end of the room“, Baylee in der Mitte; Baylees Stillwerden bedeutet, dass er zuhört (`baylee_x_still_listening`). Der Deckenventilator tickt bei jeder vierten Umdrehung.
- Nathans Frage hängt davon ab, ob er Rowans Gegner in Runde 3 war.
- Ehrlich (`told_roommates_nerves`, Nathan +3, Baylee +2): „My hands shook the whole time.“ Nathan und Baylee haben es nicht gesehen; Nathan: „I'm scared all the time. Of everything. I just do it louder.“
- Locker: „I'd have thrown up.“ (Nathan +1).
- Zurückfragen (Nathan +2, Baylee +2): Nathan hat drei Brüder („you have to SHOUT to get the potatoes“), niemand hier kommt aus seiner Gegend; Baylee: „I've got a lot of cows.“
- Nathan wiederholt den Plan: 07:45 die Tafel, 09:00 Orientation; Baylee weckt ihn. Nathan schnarcht (`nathan_x_snores`). Setzt `day1_complete`, 60 Minuten.

## Ton
Leise, zärtlich, komisch; die erste echte Nähe unter den Mitbewohnern. Musik „emotional“.

## Offene Fäden
- Nathans Heimweh.
- Baylees Kühe.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~461 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `first_night` — 14-14-day1-commons.js:1428 · ~461 Wörter

**Auslöser:**
- Ereignis `pp_first_night` → `first_night`, Tag 1
- Ereignis `pp_first_night_late` → `first_night`, Tag 1 23:00

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `supper_done` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“)
- $placement_r3 ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- Auswahl
  - „"They did, honestly. My hands shook the whole time."“
  - „"It was fine, really. I've done harder things."“
  - „"Were you, Nathan? Scared, I mean?"“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt baylee_x_still_listening („When he goes completely still, he is listening.“)
- nathan, baylee bezeugen rowan_x_hands_shake („His hands shake at a physical table until the first card goes down.“)
- rowan, baylee bezeugen nathan_x_always_scared („He says he is scared all the time, of everything, and just does it lo…“)
- Haltung baylee→nathan +1 (Nathan admitted in the dark that he is scared all the time)
- $aff_nathan += 3
- $aff_baylee += 2
- +told_roommates_nerves
- $aff_nathan += 1
- rowan, baylee bezeugen nathan_x_far_from_home („He admits he is a bit scared: nobody here is from anywhere near where…“), nathan_3 („He is one of four brothers from Brinehaven, a harbor town, and grew u…“)
- rowan, nathan bezeugen baylee_x_cows („He has cows back home, a lot of them.“)
- $aff_nathan += 2
- Rowan erfährt nathan_x_snores („He snores like a chainsaw, "a friendly chainsaw", as his mom puts it, and warns everyone …“)
- +day1_complete

**Figuren (Anzahl Redezeilen):** nathan (13), baylee (6)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- $aff_nathan → `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- $aff_baylee → `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- `day1_complete` → `sleep` (täglich, „Schlafen und Aufwachen“)
<!-- GEN:END -->
