---
id: ff_arrive
title: TODO
day: 12
time: "20:25"
block: 
strand: spine
duty: mandatory
covers: [ff_arrive]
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

**Code-Szenen** (1, zusammen ~597 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ff_arrive` — 55-first-friday.js:264 · ~597 Wörter

**Auslöser:**
- Ereignis `ff_enter` → `ff_arrive`, Tag 12 20:25–23:10
- aufgerufen von `ff_procession` in `ff_procession` (Tag 12)
- aufgerufen von `ff_t_freya` in `ff_talks` (Tag 12)
- aufgerufen von `ff_t_trixie` in `ff_talks` (Tag 12)
- aufgerufen von `ff_t_hedda` in `ff_talks` (Tag 12)
- aufgerufen von `ff_t_sunny` in `ff_talks` (Tag 12)
- aufgerufen von `ff_t_saoirse` in `ff_talks` (Tag 12)
- aufgerufen von `ff_t_cas` in `ff_talks` (Tag 12)
- aufgerufen von `ff_t_sammy` in `ff_talks` (Tag 12)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `ff_arrived` ← (Motor/Hülle oder nie gesetzt)
- `ff_attended` ← (Motor/Hülle oder nie gesetzt)
- `ff_cup` ← `ff_cup` (Tag 12)
- `freya_declined` ← `freya_evening` (Tag 2) [Option „"I don't think I want that. But I like this. The step. The ta…]; `bf_dance` (Tag 5) [Option „"I don't think I want that. But I liked the dance."“]
- `freya_friends` ← `freya_evening` (Tag 2)
- `freya_kissed` ← `freya_evening` (Tag 2) [Option „"Yes."“]
- `freya_open_secret` ← `freya_open` (Tag 4)
- weiß `freya_7` („She has one rule she has never broken, and will tell you what it is i…“) ← Freetime freya [Option „"Any rules for week two?"“]

**Entscheidungen des Spielers:**
- Auswahl
  - „Drink.“ → $ff_drinks += 1; Rowan erfährt freya_x_aniseed_spirit („She drinks a clear aniseed spirit from home that tastes, she says, of licorice and bad de…“)
  - „"Water for me, for now."“ → Rowan erfährt freya_like_2 („People who can keep up, and people who say when they cannot“); +ff_water
- Auswahl [wenn SOBER(s) && KNOWS(s, "freya_7") && !RULE(s)]
  - „"You said to ask about your rule. Before a party."“ (nur wenn KNOWS(s, "freya_7") && !RULE(s) && SOBER(s)) → Rowan erfährt freya_x_the_rule („Her one rule, never broken: never the first time when she is drunk, and never with anyone…“); freya erfährt von Rowan rowan_x_asked_the_rule („He asked Freya about her rule while she was sober, before her First Friday.“); Affe…
  - „Go and find the fire.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt freya_x_first_friday („Twelve days into term she threw her First Friday at Driftwood Cove: a driftwood fire, a n…“)
- Affection freya +1 (Brought a cup) — wenn !!ff_cup
- +ff_jar — wenn !ff_cup
- Rowan erfährt freya_x_sings_loud („She sings loudly and without shyness, including a very long song from home about a fisher…“) — wenn !ff_cup

**Figuren (Anzahl Redezeilen):** freya (13)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `ff_water` → `ff_toasts` (Tag 12), Logik in 55-first-friday.js
- weiß `freya_x_the_rule` („Her one rule, never broken: never the first time when she is drunk, a…“) → `ff_late` (Tag 12)
<!-- GEN:END -->
