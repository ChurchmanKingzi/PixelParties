---
id: ff_swim
title: TODO
day: 12
time: "21:15"
block: 
strand: spine
duty: mandatory
covers: [ff_swim]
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

**Code-Szenen** (1, zusammen ~649 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ff_swim` — 55-first-friday.js:573 · ~649 Wörter

**Auslöser:**
- Ereignis `ff_swim` → `ff_swim`, Tag 12 21:15–21:50

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- „Whose voice is that?“ [Option „Go in.“]
  - „[[freya|The girl from bungalow 2]]?“
  - „[[saoirse|The girl from the boathouse]]?“ (nur wenn !!s.flags["met_" + id])
  - „[[sunny|The lifeguard]]?“
  - „Say nothing. Just float.“
- Auswahl
  - „Go in.“ → +ff_swam
  - „Stay dry by the fire.“
- Auswahl
  - „"What do you hear?"“
  - „Say nothing. Float beside her a while.“ → Affection freya +1 (Shared the quiet in the water)
- Auswahl
  - „Lie back beside her and let the sea hold you up.“ → Affection saoirse +1 (Came out on the water with her); Rowan erfährt saoirse_like_1 („Coming out on the water with her“)
  - „"Race you to the rocks."“
- Auswahl
  - „"I'll stay inside your count."“ → Affection sunny +1 (Stayed where she could see him); Rowan erfährt sunny_like_1 („Directness — say it or do it“)
  - „Swim out past the rocks, toward the point.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +ff_swim_done
- Affection freya +1 (Knew her voice in the dark) — wenn !!ff_swim_guess_right
- Rowan erfährt freya_like_3 („Cold water, hot saunas, the hot springs at night“)
- Affection saoirse +1 (Knew her voice in the dark) — wenn !!ff_swim_guess_right
- Rowan erfährt saoirse_5 („She grew up in Spindrift Bay, a surf village on a wild western coast, and learned the gam…“)
- Affection sunny +1 (Knew her voice in the dark) — wenn !!ff_swim_guess_right
- Rowan erfährt sunny_x_counts_heads („At a night swim she stands in the shallows and counts heads out loud, off duty or not.“), sunny_x_never_looks_away („She will not look away from anybody in the water, not for a game, not for anything.“)
- +ff_reckless
- Affection sunny -2 (Swam out past the rocks in the dark)
- Rowan erfährt sunny_dislike_4 („Recklessness around water“)
- sunny, saoirse, hedda bezeugen rowan_x_ff_swam_out („At Freya's night swim he swam out past the rocks in the dark, and Sun…“)
- Haltung hedda→rowan -1 (Swam out past the rocks after drinking)
- Rowan erfährt hedda_x_counts_twice („She counts everything twice.“)
- Rowan erfährt cas_x_towel_commentary („At Freya's beach party he commentated the night swim from a towel he never left.“)

**Figuren (Anzahl Redezeilen):** sunny (5), freya (3), saoirse (3), cas (1), hedda (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
