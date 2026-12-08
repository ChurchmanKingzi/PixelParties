---
id: sf_defend
title: TODO
day: 12
time: "07:45"
block: 
strand: side
duty: optional
covers: [sf_defend]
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

**Code-Szenen** (1, zusammen ~912 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `sf_defend` — 43-sammy-fiona.js:367 · ~912 Wörter

**Auslöser:**
- aufgerufen von `sf_defend_hook` in `sf_defend_hook` (täglich)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_gideon` ← `lounge_first` (Tag 1); `meet_gideon` (Tag 1); `table_rowan_vs_inya` (Tag 1); `table_challenge_gideon` (Tag 1); +4
- `met_marit` ← `meet_marit` (Tag 1); `ferry_arrival` (Tag 1); `tod_night` (Tag 3); `or_lunch_tables` (Tag 2); +4
- $sf_stage ← `sf_shadow` (Tag 3); `sf_lesson` (Tag 6); `sf_friends` (Tag 16)

**Entscheidungen des Spielers:**
- Auswahl
  - „"Nobody asked you, Pryce."“ (nur wenn met_gideon) → +sf_defend_rowan
  - „"Nobody asked you."“ (nur wenn !met_gideon) → lernt gideon kennen (Gideon Pryce); +sf_defend_rowan
  - „Say nothing. Look at Sammy, and give him the room.“ → +sf_defend_room
  - „"Leave it, Sammy. He wants a reaction."“ → +sf_defend_hushed
- Auswahl
  - „"That's on me, Sammy. I told you to leave it."“ → Affection sammy +1 (Owned it)
  - „"He wasn't worth number thirty-one."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Notiz sammy: „Looks for everyone he knows on the ladder board before he looks for himself.“
- Rowan erfährt sammy_x_looks_for_others („On the ladder board he looks for everyone he knows before he looks for himself.“)
- Rowan erfährt gideon_1 („He wears white gloves at all times except when shuffling.“)
- Notiz gideon: „Called Fiona 'the cove's witch' and Sammy her apprentice, without once looking at her.“
- rowan, fiona, sammy, marit bezeugen gideon_x_mocks_fiona („He sneers at Fiona as 'the cove's witch' and at Sammy as her apprenti…“)
- Haltung sammy→gideon -2 (Mocked Fiona as the cove witch)
- Haltung fiona→gideon -1 (Called her a witch and Sammy her apprentice)
- rowan, gideon, marit bezeugen fiona_x_shortbread („She brought shortbread, earplugs and a spare candle to share with roo…“) — wenn sf_defend_room
- +sf_sammy_spoke
- rowan, fiona, gideon, marit bezeugen sammy_x_admires_fiona („He admires Fiona's whole way of being and wants to know how she does …“)
- Haltung sammy→fiona +1 (Defended his coat before the whole Quad)
- rowan, sammy, gideon, marit bezeugen fiona_habit („a calm remark about mortality offered as small talk“)
- Rowan erfährt gideon_habit („a silken 'How resourceful.'“)
- Rowan erfährt marit_4 („She wears the enamel flame clips in her hair every day and has seven identical sets.“)
- Notiz marit: „Wants Sammy, coat and all, as the Dark Stranger in one of her productions.“ — wenn sf_sammy_spoke
- rowan, sammy, fiona bezeugen marit_2 („She has already founded a drama society and cast people who did not a…“) — wenn sf_sammy_spoke
- Haltung sammy→marit +1 (Wanted him as her Dark Stranger) — wenn sf_sammy_spoke
- Notiz fiona: „Says people defend her from herself, but nobody had ever defended her from somebody else …“
- rowan, sammy bezeugen fiona_x_never_defended („People defend her from herself, but nobody had ever defended her from…“)
- Haltung fiona→sammy +2 (Defended her to Gideon in his own voice)
- Affection sammy +2 (Gave me the room) — wenn sf_defend_room
- Affection sammy +1 (Went first for me) — wenn sf_defend_rowan
- Affection fiona +1 (Spoke up) — wenn sf_defend_rowan
- Notiz sammy: „Stood up to Gideon Pryce for Fiona's sake at the ladder board, in his ordinary voice.“
- Notiz sammy: „Had line thirty-one from his notebook ready for Gideon, and did not say it.“
- Rowan erfährt sammy_4 („He keeps a small notebook of mysterious things to say, numbered.“)
- Haltung fiona→sammy +1 (Stood beside her when Gideon started)
- Notiz fiona: „Told Gideon Pryce that Sammy's coat is the bravest garment on the Quad: 'Some of us are s…“
- weiß von Beziehung sammy–fiona
- +rel_sammy_fiona
- $sf_stage = 3

**Figuren (Anzahl Redezeilen):** sammy (14), fiona (7), gideon (7), marit (3)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `sf_defend_hushed` → `sf_friends` (Tag 16)
- `sf_sammy_spoke` → `sf_friends` (Tag 16)
- weiß `sammy_4` („He keeps a small notebook of mysterious things to say, numbered.“) → Freetime sammy
- $sf_stage → `tod_night` (Tag 3), `sf_shadow` (Tag 3), `sf_lesson` (Tag 6), `sf_friends` (Tag 16)
<!-- GEN:END -->
