---
id: tod_invite
title: TODO
day: 3
time: "07:00"
block: 
strand: side
duty: optional
covers: [tod_invite]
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

**Code-Szenen** (1, zusammen ~1066 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `tod_invite` — 42-truth-or-dare.js:150 · ~1066 Wörter

**Auslöser:**
- aufgerufen von `tod_invite_hook` in `tod_invite_hook` (Tag 3)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `fiona_funeral_home` ← `row_b4` (Tag 1) [Option „"That is a very good pin, Fiona. Where did it come from?"“ › …]; `meet_fiona` (Tag 1) [Option „"That pin on your collar. Is it a coffin?"“ › wenn !chat_fion…]
- `met_branden` ← `meet_branden` (Tag 1); `ferry_arrival` (Tag 1); `pl_r1_opponents` (Tag 1); `pl_r3_opponents` (Tag 1); +1
- `met_fiona` ← `row_b4` (Tag 1); `placement_r2` (Tag 1); `supper_call` (Tag 1); `meet_fiona` (Tag 1); +4
- `met_georgie` ← `ferry_arrival` (Tag 1); `meet_georgie` (Tag 1); `ferry_pippa_georgie` (Tag 1); `pl_r3_opponents` (Tag 1); +2

**Entscheidungen des Spielers:**
- Auswahl
  - „"'The darkest secrets of everyone on this island.' That's ambitious."“ → rowan, baylee, branden bezeugen fiona_x_porch_flowers („Somebody keeps leaving unsigned flowers from the Tower planters on he…“); Notiz fiona: „Somebody has been leaving unsigned flowers from the Tower planters on bungalow four's por…“
  - „"'Anything you could not bear to be asked'?"“
  - „"Truth or Dare. Isn't that for sleepovers?"“
- Auswahl
  - „"I'll be there."“ → +tod_accepted
  - „"I'll come and watch. I'm not promising to play."“ → +tod_accepted; +tod_maybe

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +tod_fiona_new — wenn !met_fiona
- +tod_branden_new — wenn !met_branden
- +tod_invited
- Rowan erfährt fiona_x_dorm („She lives in Bungalow 4 in the Commons, with Maisie and Leona.“) — wenn tod_fiona_new
- lernt fiona kennen (Fiona Blackwood)
- Rowan erfährt fiona_1 („She dresses in black lace, speaks in a deliberately deep voice and does her best to be ee…“)
- fiona erfährt von Rowan rowan_x_bungalow7 („He lives in Bungalow 7 in the Commons with Nathan and Baylee.“)
- Rowan erfährt fiona_x_mother_stationery („Her mother sends her the funeral home's black-edged stationery by the ream.“) — wenn fiona_funeral_home
- Notiz fiona: „Her invitations are written on her mother's funeral-home stationery, which her mother sen…“ — wenn fiona_funeral_home
- lernt branden kennen (Branden Sunflower)
- rowan, baylee bezeugen branden_x_ten („He is ten years old.“)
- rowan, fiona, baylee bezeugen branden_dislike_5 („Being left out because he is small“)
- rowan, baylee, branden bezeugen georgie_x_fiona_letter („Fiona told her by wax-sealed letter, very nicely, that she could not …“)
- rowan, branden bezeugen baylee_1 („He gets up at half past four every morning because he never learned h…“)
- lernt baylee kennen (Baylee Halvorsen)
- rowan, branden, fiona bezeugen baylee_x_slow_player („He plays cards slowly and says so himself: 'Slow.'“)
- rowan, fiona, branden bezeugen baylee_2 („He fixes things around the Commons without being asked and gets embar…“)
- Haltung fiona→baylee +1 (Agreed to mind Branden for her evening)

**Figuren (Anzahl Redezeilen):** fiona (22), branden (9), baylee (6)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `tod_invited` → `sleep` (Tag 1), `tod_invite_hook` (Tag 3), `tod_night_hook` (täglich), Logik in 45-days.js, Logik in 93-talk-g4.js
<!-- GEN:END -->
