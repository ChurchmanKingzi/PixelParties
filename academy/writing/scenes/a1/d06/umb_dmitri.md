---
id: umb_dmitri
title: Dmitris Nachtlog
day: 6-26
time: "22:30"
block: Arc 1 Nebenszenen
strand: main
duty: optional
thread: umbra
covers: [umb_dmitri]
status: ok
---

# Dmitris Nachtlog

## Kurzfassung
Nachts ist auf der Reihe nur die Veranda von Bungalow 6 hell: Dmitri sitzt unter einer Decke mit Thermoskanne und Notizbuch und hebt eine zweite Tasse ein Stück an. Er schreibt auf, was die Reihe nach Lichtaus tut – nur Uhrzeiten, keine Namen – und liest Rowan je Nacht ein, zwei neue Einträge vor.

## Festgelegt
- Stelle „The lit porch of bungalow 6“, Tag 6–26, 22:30–23:29, einmal je Nacht; Dmitri +1 in den ersten drei Nächten. Tee schwarz, süß, fast fest.
- Prinzip: "Only the times. No names. A name is gossip. A time is a fact." (`dmitri_9`). „Five“ und „seven“ sind Bungalows; Rowan ist "a very boring seven". → `dmitri_x_log_five`.
- Log-Einträge (je einmal, ab Tag, mit Bedingung): ab 9 ohne Seil: "Twenty-one oh four: five, rope, out. … Oh-four-twelve: five, back. Dust on him like flour." / mit Seil: "five and seven, rope, out … After midnight: seven, back, alone … Oh-four-twelve: five, back." · ab 11 immer: "Oh-one-fifty-five: a lantern on the jungle trail. Going slowly. Coming back at dawn. It does this some nights." · ab 16 mit `umb_ruins_night`: "five and seven, back together. Woodsmoke on both of them." · ab 19 mit `umbra_entered`: "five and seven, back from the north. Quiet as cats." · ab 25 mit `umb_lamp_seen`: "twenty-two forty, a window on the ridge. Twenty-three twenty, the window out. … The same as Pippa's plate." · Tag 26 ohne Türnacht: "Oh-oh-forty-seven: five, back by the front path. With the keeper. The keeper had his lantern." / mit Türnacht: "five and seven, back by the front path. … I wrote it down twice, to be sure."
- Dmitri weiß also (ohne Namen) von allen Nachtgängen; er tratscht nicht.

## Ton
Ruhige Nachtkomik, Dmitri als freundlicher Chronist; Fakten statt Gerüchte.

## Offene Fäden
- Die Laterne auf dem Jungle Trail, die manche Nächte bis zum Morgengrauen unterwegs ist (Eintrag ab Tag 11) – unerklärt.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~239 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_dmitri` — 59-arc1-door.js:597 · ~239 Wörter

**Auslöser:**
- (keiner im Code gefunden: Aufruf aus einer Hülle oder einem System)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl [wenn nicht DM_DUE(s).length === 0]
  - „"Who's five?"“
  - „"Do you write me down too?"“
  - „Drink the tea and say nothing.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt dmitri_9 („He keeps a small notebook of what happens on the row after midnight — only times, no name…“)
- Rowan erfährt dmitri_x_log_five („His night log shows bungalow five going out with rope and coming back near dawn, more tha…“) — wenn nicht DM_DUE(s).length === 0
- Affection dmitri +1 (Took the second cup) — wenn s.vars.umb_dmitri_n <= 3

**Figuren (Anzahl Redezeilen):** dmitri (4)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
