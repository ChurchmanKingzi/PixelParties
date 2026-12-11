---
id: chal_freddie
title: Duell mit Freddie im Flachwasser
day: 1
time: "11:00"
block: Insel (Commons)
strand: character
duty: optional
covers: [chal_freddie]
status: ok
---

# Duell mit Freddie im Flachwasser

## Kurzfassung
Rowan fordert Freddie, die hinter der Bungalow-Reihe im Flachwasser taucht, vor den Placements zu einem Spiel heraus. Sie spielt sofort, im nassen Sand, um einen Tischpreis; wer verliert, soll halten, was sie als Nächstes vom Grund heraufholt.

## Festgelegt
- Angeboten aus `isle_freddie` (Strand hinter der Reihe), nur an Tag 1 vor 13:30, wenn Rowan Freddie kennt (`met_freddie`) und nicht schon abgesagt hat. Ab 13:00 lehnt sie ab („Isn't it nearly half one? They're calling all of us at once!“).
- Freddie ist praktisch immer im Meer (`freddie_x_always_in_sea`); Sunny steht als Rettungsschwimmerin am Strand und behält beide im Blick. Freddies Deckbox war schon einmal im Meer.
- Mit `flag_freddie_game` (schon auf der Fähre gegen sie gespielt) ist es „Round two“: sie denkt unter Wasser am besten (`freddie_x_thinks_underwater`).
- Vor dem Duell legt der Tischpreis-Mechanismus Preis und Einsatz fest (Rowan kann sich noch zurückziehen; dann `chal_freddie_no`).
- Sieg: „Stay there. You won, so you don't have to hold it.“ (Freddie +1, Notiz: verlor vor den Placements gegen Rowan). Niederlage: Rowan muss die Hand aufhalten, wenn sie auftaucht (Freddie +2). Danach `chal_freddie_done`; ein zweites Spiel heute lehnt sie ab („Tomorrow!“) und setzt `chal_freddie_no`.
- „Loser holds the next thing I bring up“: verliert Rowan, taucht sie eine lange Minute und legt ihm eine Seegurke in die Hand („squirts politely“); gewinnt er, hält sie zwei Seesterne selbst (O-036).

## Ton
Sonnig und albern: Freddie ist nass, begeistert und schnell, das Spiel ist ein Vergnügen ohne Gewicht. Sunny als stille Aufsicht im Hintergrund.

## Offene Fäden
- Das Versprechen „Loser holds the next thing I bring up“ wird in der Szene selbst nicht eingelöst; spätere Freddie-Szenen können daran anknüpfen.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~289 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `chal_freddie` — 46-isle-challenge.js:352 · ~289 Wörter

**Auslöser:**
- aufgerufen von `isle_freddie` in `isle_freddie` (Tag 1, „Freddie und der Einsiedlerkrebs“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `flag_freddie_game` ← `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“)

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt freddie_x_always_in_sea („She is practically never out of the sea.“) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780
- Rowan erfährt freddie_x_thinks_underwater („She says she thinks best underwater.“) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn flag_freddie_game
- Affection freddie +1 (Played on the wet sand) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v…
- Notiz freddie: „Lost a game to you on the island, before the placements.“ — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v…
- Affection freddie +2 (Agreed to hold it) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v…
- Notiz freddie: „Beat you in a game on the island, before the placements.“ — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v…
- +chal_freddie_done — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v…
- +chal_freddie_no — wenn !!s.flags[P + "_done"]

**Figuren (Anzahl Redezeilen):** freddie (10)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
