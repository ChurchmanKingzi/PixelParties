---
id: umb_star_fig
title: TODO
day: 24
time: "22:40"
block: 
strand: main
duty: optional
covers: [umb_stargazing, umb_star_fig]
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

**Code-Szenen** (2, zusammen ~2121 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_stargazing` — 59-arc1-door.js:96 · ~2101 Wörter
- `umb_star_fig` — 59-arc1-door.js:264 · ~20 Wörter

**Auslöser:**
- Platz `old_observatory` (pippa) → `umb_star_fig`
- Platz `old_observatory` (noor) → `umb_star_fig`
- Platz `old_observatory` (georgie) → `umb_star_fig`
- Platz `old_observatory` (dmitri) → `umb_star_fig`
- Platz `old_observatory` (viktor) → `umb_star_fig`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `umb_fence_seen` ← `umb_fence` (Tag 4)
- `umb_ghost_seen` ← `umb_ghost_watch` (Tag 22)
- `umb_ghost_was_us` ← `umb_ghost_inside` (Tag 22)
- `umb_hinges_oiled` ← `umb_scullery` (Tag 18) [Option „"Lift it off its hinges."“ › wenn !(s.flags || {})[k]]
- `umb_lamp_seen` ← (Motor/Hülle oder nie gesetzt)
- `umb_lookout` ← `umb_scullery` (Tag 18) [Option „"I'll keep watch."“]
- `umb_saw_room9_door` ← `umb_scullery` (Tag 18)
- `umb_star_done` ← (Motor/Hülle oder nie gesetzt)
- `umb_star_heard` ← `umb_star_tip` (Tag 24)
- `umb_star_late` ← (Motor/Hülle oder nie gesetzt)
- `umbra_entered` ← `umb_scullery` (Tag 18)
- `viktor_cut_off` ← `umb_hearing` (Tag 9) [Option „"Viktor Hale."“ › wenn { const w = (s.vars || {}).umb_caught_…]
- `viktor_trust` ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- `umb_stargazing` Auswahl [wenn !(s.flags || {})[k]]
  - „Take your turn at the eyepiece with Noor and Georgie.“ → +umb_star_eye_noor; Affection noor +1 (Shared the eyepiece); Affection georgie +1 (Watched her satellite all the way across)
  - „Sit on the step by Dmitri and the observing log.“ → +umb_star_eye_dmitri; Affection dmitri +1 (Sat with him over the log); Rowan erfährt dmitri_9 („He keeps a small notebook of what happens on the row after midnight — only times, no name…“)
  - „Keep Pippa company by the tripod, at a respectful distance.“ → +umb_star_eye_pippa; Affection pippa +1 (Kept still beside her camera)
  - „Go round the catwalk and stand at the rail by Viktor.“ → +umb_star_eye_viktor
- `umb_stargazing` Auswahl [Option „"Tell Tavita."“]
  - „"Forget I said it."“ → Affection viktor -1 (Said 'tell Tavita')
  - „Go down and tell Tavita.“ → Affection tavita +1 (Told him straight); +umb_told_tavita; +viktor_cut_off; Notiz viktor: „You told Tavita about Umbra House. He hasn't looked at you since.“
- `umb_stargazing` Auswahl
  - „"Tomorrow night. I'm coming."“
  - „"Ask Mr. Grieve. In daylight."“ → +umb_suggested_silas
  - „"Tell Tavita."“
  - „"Leave it, Viktor."“ → +umb_said_leave
  - „Say nothing. Stand next to him until it goes out.“ → Affection viktor +1 (Stood with him and didn't talk)
- `umb_stargazing` Auswahl
  - „"You all right?"“
  - „Tell Pippa there's a light in her picture.“ → Rowan erfährt pippa_x_star_plate („Her forty-minute star-trail plate over the north ridge shows a steady light in Umbra Hous…“)
  - „Just watch the window.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt pippa_x_long_exposure („In the dark she takes four-second exposures by the light of a screen, breathing out and c…“) (`umb_stargazing`)
- Rowan erfährt rowan_x_saw_room9_light („At the stargazing night he saw a steady lamp come on in Umbra House's end window, high up…“) (`umb_stargazing`)
- Rowan erfährt viktor_x_not_him („On the observatory catwalk, when a lamp came on in Umbra House, he gripped the rail and s…“) — wenn !!viktor_trust && !viktor_cut_off (`umb_stargazing`)
- Rowan erfährt dmitri_x_star_log („On the stargazing night he wrote down 22:40 for a window lit on the north ridge, and 23:2…“) (`umb_stargazing`)
- Pippa-Foto „Star trails over the north ridge, with a short unbroken lin…“ (`umb_stargazing`)

**Figuren (Anzahl Redezeilen):** viktor (14), pippa (6), dmitri (3), georgie (2), noor (2), tavita (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_door_pact` → `umb_door` (Tag 25)
- `umb_door_declined` → Logik in 59-arc1-door.js
- `umb_suggested_silas` → `umb_door` (Tag 25)
- `umb_told_tavita` → `umb_viktor_sunday` (Tag 26), Logik in 59-arc1-door.js
- `viktor_cut_off` → `umb_ed_two_ask` (Tag 15–23), `umb_boat` (Tag 15), Logik in 57-arc1-rope.js, Logik in 58-arc1-inside.js, Logik in 59-arc1-door.js
- `umb_said_leave` → `umb_door` (Tag 25)
<!-- GEN:END -->
