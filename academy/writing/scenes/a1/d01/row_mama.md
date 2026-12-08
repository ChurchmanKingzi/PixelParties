---
id: row_mama
title: Gespräch mit Mama Odalys am Herd
day: 1
time: "11:30"
block: Commons
strand: character
duty: optional
covers: [row_mama]
status: ok
---

# Gespräch mit Mama Odalys am Herd

## Kurzfassung
Nach dem Mittagessen steht Odalys an einem Topf, „that could comfortably contain a person“. Rowan fragt nach ihrer Geschichte, bietet Hilfe beim Abwasch an oder lässt sich erklären, wer auf der Reihe wohnt.

## Festgelegt
- Erreichbar über `isle_odalys` (einmal nach dem Mittagessen, `isle_odalys_asked`; ohne Mittagessen auch nach 14:00).
- Frage nach ihr (Odalys +2): zwölf Jahre an diesem Herd („The left burner and I are not on speaking terms.“), davor die Küchen an der Küstenstraße, davor „the old country, but I do not talk about that before supper“.
- Hilfe angeboten (Odalys +3, 20 Minuten): Rowan wäscht und schält; sie sagt ihm, er halte das Messer „like you are angry at the onion“, und zeigt ihm, wie es besser geht. Odalys weiß nun, dass Rowan nicht kochen kann, aber hilft.
- Frage nach der Reihe: „Eighteen. Six bungalows' worth. Every one of them mine.“ Über Nathan: „He is the most noise. It is different.“

## Ton
Gemütlich und anekdotisch; Odalys' Zuneigung zeigt sich im Kommandieren.

## Offene Fäden
- „The old country“: Odalys' Herkunft, erzählt nur „after supper“.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~176 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `row_mama` — 14-14-day1-commons.js:105 · ~176 Wörter

**Auslöser:**
- aufgerufen von `isle_odalys` in `meet_odalys` (Tag 1, „Mama Odalys in ihrer Küche (Tag 1)“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl
  - „"How long have you been running this kitchen, Mrs Fuentes?"“
  - „"Can I help? I'm no cook, but I can wash anything you hand me."“
  - „"Who is on the row? I'd like to know whose bungalow is whose."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt odalys_5 („She has been warden for all twelve years and remembers every student who came through.“)
- Rowan erfährt odalys_x_coast_kitchens („Before the island she cooked in the coast-road kitchens.“), odalys_x_old_country („She comes from "the old country", and does not talk about it before supper.“)
- $aff_odalys += 2
- odalys erfährt von Rowan rowan_x_kitchen_help („On his first day he offered to help in Mama Odalys's kitchen without being asked.“)
- Rowan erfährt odalys_like_1 („Help in the kitchen, offered not assigned“)
- odalys erfährt von Rowan rowan_x_no_cook („He is no cook: he holds a knife as if he were angry at the onion.“)
- $aff_odalys += 3
- Rowan erfährt odalys_x_loud_one („She says Nathan is not the most trouble on the row, only the most noise.“), odalys_5 („She has been warden for all twelve years and remembers every student who came through.“)

**Figuren (Anzahl Redezeilen):** odalys (4)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
