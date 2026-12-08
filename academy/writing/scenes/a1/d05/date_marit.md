---
id: date_marit
title: TODO
day: 5
time: "14:30"
block: 
strand: side
duty: mandatory
covers: [date_marit, date_dance_marit, date_after_marit]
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

**Code-Szenen** (3, zusammen ~798 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `date_marit` — 52b-mixer-dance.js:126 · ~360 Wörter
- `date_dance_marit` — 52b-mixer-dance.js:309 · ~237 Wörter
- `date_after_marit` — 52b-mixer-dance.js:460 · ~201 Wörter

**Auslöser:**
- Ereignis `date_marit` → `date_marit`, Tag 5 14:30–17:30
- aufgerufen von `bf_dance` in `bf_dance` (Tag 5)
- aufgerufen von `date_after` in `date_after` (Tag 5)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- `date_marit` Auswahl
  - „"And it was GOOD."“ → $marit_line = 1
  - „"We brought marshmallows."“ → $marit_line = 2
  - „Say nothing. Just bow.“ → $marit_line = 3
- `date_marit` Auswahl
  - „"What are you like when nobody's watching?"“ → Notiz marit: „Admitted, in her ordinary voice, that when nobody is watching she is quieter, and talks t…“; Affection marit +2 (Asked gently, and waited)
  - „Help her stack the chairs.“ → Affection marit +1 (Stayed to stack chairs)
  - „"Again. From the top."“ → Affection marit +1 (Played along, fully)
- `date_dance_marit` Auswahl
  - „Keep dancing, in the quiet.“ → +date_marit_quiet; Affection marit +3 (Kept dancing in the quiet)
  - „Hum the tune until the music comes back.“ → Affection marit +2 (Filled the quiet with me)
  - „Shout for Ed to keep playing.“
- `date_after_marit` Auswahl
  - „Kiss her again, without a script.“ → +date_kiss_marit; Notiz marit: „Staged a kiss at the embers after the mixer; the second one, unstaged, she forgot to narr…“; Affection marit +3 (The second kiss)
  - „Take her hand, and let it be quiet.“ → Affection marit +2 (Sat in the quiet with me)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +date_marit_met (`date_marit`)
- Rowan erfährt rowan_x_mixer_date („He went to the Bonfire Mixer with a date who had asked him herself.“) (`date_marit`)
- Notiz marit: „Rehearsed her mixer entrance with Rowan in the empty Little Theater: top of the dune, qua…“ (`date_marit`)
- Notiz marit: „Froze for a second when the music stopped during her first dance at the mixer: the quiet …“ (`date_dance_marit`)

**Figuren (Anzahl Redezeilen):** marit (20), cas (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `date_marit_met` → `date_marit_dune` (Tag 5)
<!-- GEN:END -->
