---
id: as_season
title: Ashton und Sammy über die zweite Staffel
day: 9-14
time: "18:00"
block: 
strand: side
duty: optional
covers: [as_season]
status: neu
---

# Ashton und Sammy über die zweite Staffel

## Kurzfassung
Im Little Theater streiten Ashton und Sammy über die zweite Staffel ihrer Serie, wie in Truth or Dare angedroht. Rowan kann Partei ergreifen, ein Unentschieden ausrufen oder gehen; am Ende gibt Ashton Sammy den ersten Rat als Mentor.

## Festgelegt
- Zweier-Begegnung, Tage 9–14, 18:00–21:00, einmalig, nur wenn Rowan `ashton_x_anime` kennt (nur aus dem Wortwechsel in Truth or Dare); Flag `as_season_done`, Fakt `sammy_x_second_season`.
- Unentschieden → beide +1; Partei → +1/−1.
- Ende: Ashtons „Tomorrow at six“ an Sammy (Beginn des Mentorings).
- Setzt `vars.as_season_day`; am Folgetag 18:00–19:30 Sammys Auftritt durch die Tür (`as_entrance`, 43c-freetime-duos.js, O-068).

## Ton
Komischer Fan-Streit in beiden Stimmen; kippt am Ende in etwas Ernsthaftes zwischen den beiden.

## Offene Fäden
- Folge von „Tomorrow at six“ (O-068).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~495 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `as_season` — 43c-freetime-duos.js:121 · ~495 Wörter

**Auslöser:**
- Platz `theatre` (ashton) → `as_season`
- Platz `theatre` (sammy) → `as_season`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl
  - „"Season two. The mask has to come off sometime."“ → Affection sammy +1 (Took my side out loud); Affection ashton -1 (Sided with the crown)
  - „"Season one. You don't take a mask off in public."“ → Affection ashton +1 (Backed me against my own sister); Affection sammy -1 (Sided against me)
  - „"Season one for the mask. Season two for the ending. You're both right."“ → Affection ashton +1 (Ended it with no loser); Affection sammy +1 (Made it fair)
  - „Back slowly out of the theater.“ → Rowan erfährt sammy_x_second_season („He thinks the second season of the cartoon with the masked prince is the better one and a…“); +as_season_done

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt sammy_x_second_season („He thinks the second season of the cartoon with the masked prince is the better one and a…“)
- ashton, sammy bezeugen sammy_x_second_season („He thinks the second season of the cartoon with the masked prince is …“)
- weiß von Beziehung ashton–sammy
- +rel_ashton_sammy
- Haltung sammy→ashton +1 (Argued with me as if I counted)
- Notiz sammy: „Thinks the second season of the cartoon with the masked prince is the better one. Ashton'…“
- Notiz ashton: „Lost the argument about the second season to Sammy and his own sister, and has started te…“
- +as_season_done

**Figuren (Anzahl Redezeilen):** ashton (10), sammy (8)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
