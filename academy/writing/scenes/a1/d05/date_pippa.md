---
id: date_pippa
title: TODO
day: 5
time: "16:15"
block: 
strand: side
duty: mandatory
covers: [date_pippa, date_dance_pippa, date_after_pippa]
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

**Code-Szenen** (3, zusammen ~735 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `date_pippa` — 52b-mixer-dance.js:192 · ~337 Wörter
- `date_dance_pippa` — 52b-mixer-dance.js:284 · ~169 Wörter
- `date_after_pippa` — 52b-mixer-dance.js:421 · ~229 Wörter

**Auslöser:**
- Ereignis `date_pippa` → `date_pippa`, Tag 5 16:15–17:45
- aufgerufen von `bf_dance` in `bf_dance` (Tag 5)
- aufgerufen von `date_after` in `date_after` (Tag 5)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `bf_attended` ← `bf_wall` (Tag 5) [Option „Go down after all.“]

**Entscheidungen des Spielers:**
- `date_pippa` Auswahl
  - „Hold out your hand for the camera. "Your turn."“ → +date_pippa_photo; Notiz pippa: „Let Rowan take her camera at golden hour and photograph her, laughing with her hands over…“; Rowan erfährt pippa_like_2 („Someone taking her camera and photographing her“); Affection pippa +3 (Took the camera and took me)
  - „"Show me what you've got so far."“ → Rowan erfährt pippa_like_6 („Honest reactions to her photos, even critical“); Affection pippa +1 (Honest about my pictures)
  - „Stay where you are, and let her work.“
- `date_dance_pippa` Auswahl
  - „Take the camera off her, hand it to Nathan, and ask her to dance.“ → Rowan erfährt pippa_like_1 („Being asked to be IN the picture“); Affection pippa +2 (Put me in the picture)
  - „Ask her to dance, camera and all.“ → Affection pippa +1 (Asked me to dance)
- `date_after_pippa` Auswahl
  - „"I'm here with you. Not with anybody near you."“ → Rowan erfährt pippa_fear („Being foreground for exactly as long as she is handy.“); Affection pippa +3 (Said it plainly, twice)
  - „"Victoria who?"“ → Affection pippa +2 (Made it a joke on him, not me)
- `date_after_pippa` Auswahl
  - „Kiss her.“ → +date_kiss_pippa; Notiz pippa: „Kissed Rowan on the dune after the mixer, with the camera lens-down in the sand.“; Affection pippa +1 (Kissed me, the camera off)
  - „Take her hand, and walk her home.“ → Affection pippa +1 (Held my hand)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +date_pippa_met (`date_pippa`)
- Rowan erfährt rowan_x_mixer_date („He went to the Bonfire Mixer with a date who had asked him herself.“) (`date_pippa`)
- Notiz pippa: „Took Rowan to the tide pools at golden hour before the mixer, and carried the light aroun…“ (`date_pippa`)
- Notiz pippa: „Danced in the middle of the mixer for once, instead of photographing it from the edge: 'T…“ (`date_dance_pippa`)

**Figuren (Anzahl Redezeilen):** pippa (15), nathan (1), victoria (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `date_pippa_met` → `bf_crowd` (Tag 5)
<!-- GEN:END -->
