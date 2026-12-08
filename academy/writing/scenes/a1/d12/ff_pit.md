---
id: ff_pit
title: TODO
day: 12
time: "19:30"
block: 
strand: spine
duty: optional
covers: [ff_pit_freya, ff_pit_hedda, ff_pit_trixie]
status: neu
---

# TODO Titel

## Kurzfassung
TODO: ein bis drei Sätze – was passiert, aus Rowans Sicht.

## Festgelegt
- TODO: was ab hier als Kanon gilt (Fakten, Folgen der Entscheidungen, wer was weiß).

## Ton
TODO: Stimmung, Tempo, Humorlage, wer die Szene trägt.

## Offene Fäden
- TODO (oder „keine“)

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (3, zusammen ~672 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ff_pit_freya` — 55-first-friday.js:152 · ~374 Wörter
- `ff_pit_hedda` — 55-first-friday.js:180 · ~143 Wörter
- `ff_pit_trixie` — 55-first-friday.js:208 · ~155 Wörter

**Auslöser:**
- Platz `bonfire_pit` (freya) → `ff_pit_freya`
- Platz `bonfire_pit` (hedda) → `ff_pit_hedda`
- Platz `bonfire_pit` (trixie) → `ff_pit_trixie`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `ff_cup` ← `ff_cup` (Tag 12)
- `freya_declined` ← `freya_evening` (Tag 2) [Option „"I don't think I want that. But I like this. The step. The ta…]; `bf_dance` (Tag 5) [Option „"I don't think I want that. But I liked the dance."“]
- `freya_friends` ← `freya_evening` (Tag 2)
- `freya_kissed` ← `freya_evening` (Tag 2) [Option „"Yes."“]
- `freya_slept` ← `freya_night` (Tag 4) [Option „"Yes."“]
- weiß `freya_7` („She has one rule she has never broken, and will tell you what it is i…“) ← Freetime freya [Option „"Any rules for week two?"“]

**Entscheidungen des Spielers:**
- `ff_pit_freya` Auswahl
  - „"You said to ask about your rule. Before a party."“ (nur wenn KNOWS(s, "freya_7") && !RULE(s) && SOBER(s)) → Rowan erfährt freya_x_the_rule („Her one rule, never broken: never the first time when she is drunk, and never with anyone…“); freya erfährt von Rowan rowan_x_asked_the_rule („He asked Freya about her rule while she was sober, before her First Friday.“); Affe…
  - „"Why a cup?"“ → Rowan erfährt freya_x_northern_home („She comes from somewhere far north where snow always wins in the end.“)
  - „"See you over the headland."“
- `ff_pit_hedda` Auswahl
  - „"Want me to count with you?"“ → Affection hedda +1 (Offered to count the swimmers); +ff_counted
  - „"It's a party, Hedda."“ → Rowan erfährt hedda_dislike_2 („'It's just how things are'“)
  - „Leave her to her count.“
- `ff_pit_trixie` Auswahl
  - „Carry two of the lanterns.“ → Affection trixie +1 (Carried the lanterns); Rowan erfährt trixie_x_moth_nights („She holds moth nights: a sheet, a lamp behind it, and a census of whatever comes.“)
  - „"How are you, Trixie?"“ → Affection trixie +1 (Asked how she was); Rowan erfährt trixie_like_3 („Honest answers to 'how are you?'“)
  - „"See you over there."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +ff_pit_seen_freya (`ff_pit_freya`)
- +ff_pit_seen_hedda (`ff_pit_hedda`)
- Rowan erfährt hedda_x_counts_twice („She counts everything twice.“), hedda_x_counts_cups („At Freya's First Friday she counted the cups and every swimmer out and back, twice, and w…“) (`ff_pit_hedda`)
- Rowan erfährt hedda_5 („She counts the birds on the island every morning and keeps the figures in a notebook.“) (`ff_pit_hedda`)
- +ff_pit_seen_trixie (`ff_pit_trixie`)
- Rowan erfährt trixie_x_minds_freya („She leaves a glass of water by Freya's bunk.“) (`ff_pit_trixie`)

**Figuren (Anzahl Redezeilen):** freya (10), hedda (4), trixie (4)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `freya_x_the_rule` („Her one rule, never broken: never the first time when she is drunk, a…“) → `ff_late` (Tag 12)
- weiß `hedda_5` („She counts the birds on the island every morning and keeps the figure…“) → Freetime hedda
<!-- GEN:END -->
