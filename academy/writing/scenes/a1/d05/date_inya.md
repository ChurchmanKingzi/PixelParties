---
id: date_inya
title: TODO
day: 5
time: "10:00"
block: 
strand: side
duty: mandatory
covers: [date_inya, date_dance_inya, date_after_inya]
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

**Code-Szenen** (3, zusammen ~1054 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `date_inya` — 52b-mixer-dance.js:56 · ~614 Wörter
- `date_dance_inya` — 52b-mixer-dance.js:261 · ~175 Wörter
- `date_after_inya` — 52b-mixer-dance.js:374 · ~265 Wörter

**Auslöser:**
- Ereignis `date_inya` → `date_inya`, Tag 5 10:00–15:00
- aufgerufen von `bf_dance` in `bf_dance` (Tag 5)
- aufgerufen von `date_after` in `date_after` (Tag 5)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `inya_cocoa_owed` ← `tod_night` (Tag 3) [Option „"Dare."“ › Option „"Go and put your hand in the sea. Out past…]; `tod_night` (Tag 3) [Option „"Dare."“ › Option „"Pass. You win. I'll buy the cocoa."“]; `tod_night` (Tag 3) [Option „"Dare."“ › wenn !tod_inya_over && (tod_kissed_inya || tod_nam…]; `tod_night` (Tag 3) [Option „"Dare."“ › wenn !tod_inya_over && !tod_kissed_inya && !tod_na…]

**Entscheidungen des Spielers:**
- `date_inya` Auswahl
  - „"What's number one?"“
  - „"Do I get a say in the list?"“ → Affection inya +1 (Teased me back)
- `date_inya` Auswahl
  - „Play properly, and lose by a mile.“ → Affection inya +1 (Lost honestly)
  - „Challenge her: one round, head to head.“ → Affection inya +2 (Didn't go easy)
  - „Challenge her, and let her win the last chorus.“ → Notiz inya: „Can tell at once when somebody lets her win, and hates it.“; Rowan erfährt inya_dislike_1 („Being let win, or 'going easy'“); Affection inya -1 (Let me win)
- `date_inya` Auswahl
  - „"What are your rabbits called?"“ → Notiz inya: „Has three rabbits at home: Biscuit, Mortimer and Admiral Fluff, who outranks the others.“; Affection inya +2 (Asked their names)
  - „"Do you ever not compete?"“
- `date_dance_inya` Auswahl
  - „Spin her.“ → Rowan erfährt inya_habit („a one-word verdict ('Rude.') on a point she has just conceded“); Affection inya +1 (Spun me)
  - „Let her lead, and keep up.“
- `date_after_inya` Auswahl
  - „"Six is good."“ → Affection inya +1 (Teased me back)
  - „"He beat you honestly. Rematch him."“ → Rowan erfährt inya_like_1 („Being beaten honestly, and rematched immediately“); Affection inya +2 (Talked rematch, not comfort)
  - „Sit down beside her and say nothing.“ → Affection inya +1 (Sat with me)
- `date_after_inya` Auswahl
  - „Kiss her, mid-argument.“ → +date_kiss_inya; Notiz inya: „Kissed Rowan back mid-argument on the plank after the mixer, then demanded another 'so sh…“; Affection inya +2 (Didn't wait for the point to end)
  - „Let her win the argument.“
  - „Keep arguing until she falls asleep on your shoulder.“ → Affection inya +1 (Let me fall asleep there)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +date_inya_met (`date_inya`)
- Rowan erfährt rowan_x_mixer_date („He went to the Bonfire Mixer with a date who had asked him herself.“) (`date_inya`)
- −inya_cocoa_owed — wenn !!(s.flags || {})[k] (`date_inya`)
- Notiz inya: „Tuned her deck with Rowan on her bungalow steps before the mixer: a card stays only if he…“ (`date_inya`)
- Notiz inya: „Spent the Friday before the mixer working through her ranked list with Rowan: the dance m…“ (`date_inya`)
- Notiz inya: „Turned dancing at the mixer into a game with points: seven, 'a good score'.“ (`date_dance_inya`)
- Notiz inya: „After the mixer: 'That was a good date. I'm writing that down too.'“ (`date_after_inya`)

**Figuren (Anzahl Redezeilen):** inya (29)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
