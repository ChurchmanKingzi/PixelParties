---
id: mn_marit
title: TODO
day: 11
time: "19:00"
block: 
strand: spine
duty: optional
covers: [mn_p_marit, mn_dark_marit, mn_walk_marit]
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

**Code-Szenen** (3, zusammen ~802 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `mn_p_marit` — 54-movie-night.js:201 · ~198 Wörter
- `mn_dark_marit` — 54-movie-night.js:550 · ~449 Wörter
- `mn_walk_marit` — 54-movie-night.js:857 · ~155 Wörter

**Auslöser:**
- Platz `student_lounge` (marit) → `mn_p_marit`
- aufgerufen von `mn_film` in `mn_film` (Tag 11)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `tod_kissed_marit` ← `tod_night` (Tag 3) [Option „"Dare."“ › Option „Ask Marit, across the fire, if she'll let …]
- `tod_named_marit` ← `tod_night` (Tag 3) [Option „"Truth."“ › Option „"Marit."“ › wenn TOD_AFF(s, id) >= 20]
- weiß `marit_x_shared_quiet` („She can bear quiet if somebody shares it without filling it: "Quiet's…“) ← Freetime marit [Option „Lie down on the next towel and say nothing for a while.“]; Freetime marit [Option „"Are you all right? It got quiet at the end."“]
- `marit_cast_rowan` ← `meet_marit` (Tag 1) [Option „"This drama society you founded this morning. Who's in it?"“ …]

**Entscheidungen des Spielers:**
- `mn_p_marit` Auswahl [Option „Sit at the front with Marit.“ › wenn !SEAT(s)]
  - „Settle in and wait for the lights.“
  - „Stretch your legs till the lights go down.“
- `mn_p_marit` Auswahl
  - „Sit at the front with Marit.“ (nur wenn !SEAT(s)) → $mn_seat = "marit"
  - „"Whose is the other cushion?"“ (nur wenn !mn_marit_cushion_asked) → +mn_marit_cushion_asked; Rowan erfährt marit_x_saved_cushion („At movie night she keeps the cushion beside her empty, 'saved', and will not say for whom.“); Notiz marit: „Keeps the cushion beside her at movie night empty: 'Saved.' She won't say for whom.“
  - „Settle in and wait for the lights.“ (nur wenn !!SEAT(s))
  - „"See you after."“ (nur wenn !!SEAT(s))
  - „Look around a bit first.“ (nur wenn !SEAT(s))
- `mn_p_marit` Auswahl
  - „Settle in and wait for the lights.“ (nur wenn !!SEAT(s))
  - „Stretch your legs a minute.“
- `mn_dark_marit` Auswahl
  - „Whisper commentary with her, very low.“ → Affection marit +1 (Whispered along with her in the dark); Rowan erfährt marit_x_real_voice („Under the big stage voice she has a quick, wry ordinary one, which she rarely lets out.“); +mn_marit_quiet
  - „Sit still beside her. Don't fill it.“ → Rowan erfährt marit_x_shared_quiet („She can bear quiet if somebody shares it without filling it: "Quiet's easier with people …“), marit_x_real_voice („Under the big stage voice she has a quick, wry ordinary one, which she rarely lets out.“); Affection marit …
  - „"You're a lot, you know that?"“ → Affection marit -2 (Told her she was too much); Rowan erfährt marit_dislike_1 („'Calm down' and 'you're too much'“); marit erfährt von Rowan rowan_x_marit_too_much („He told Marit in the dark at movie night that she was a lot.“); +mn_marit_toomuch
- `mn_dark_marit` Auswahl
  - „"Who's the cushion for?"“ (nur wenn !mn_marit_cushion_asked) → +mn_marit_cushion_asked; Rowan erfährt marit_x_saved_cushion („At movie night she keeps the cushion beside her empty, 'saved', and will not say for whom.“); Notiz marit: „Keeps the cushion beside her at movie night empty: 'Saved.' She won't say for whom.“; Ro…
  - „Leave the cushion alone.“
- `mn_dark_marit` Auswahl
  - „Let her.“ → Affection marit +1 (Let her lean on him in the dark); +mn_marit_shoulder
  - „Shift a little, gently.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +mn_marit_seen (`mn_p_marit`)
- lernt marit kennen (Marit Solberg) (`mn_p_marit`)
- Rowan erfährt marit_x_theater_kid („She is on the commentary track and calls herself a 'theater kid extraordinaire'.“) (`mn_p_marit`)
- Rowan erfährt marit_x_cant_stand_quiet („She narrates everything because she cannot stand the quiet.“) (`mn_dark_marit`)
- Rowan erfährt marit_x_shared_quiet („She can bear quiet if somebody shares it without filling it: "Quiet's easier with people …“), marit_x_real_voice („Under the big stage voice she has a quick, wry ordinary one, which she rarely lets out.“) (`mn_dark_marit`)
- Affection marit +2 (Shared the quiet with her) (`mn_dark_marit`)
- +mn_marit_quiet (`mn_dark_marit`)

**Figuren (Anzahl Redezeilen):** marit (18)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
