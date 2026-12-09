---
id: marit_matinee
title: Die Matinee
day: 21
time: "11:15"
block: 
strand: side
duty: mandatory
thread: romance
covers: [marit_matinee]
status: neu
---

# Die Matinee

## Kurzfassung
Sonntagsvorstellung von „The Second Storm Cloud“ vor sieben Zuschauern. Marit überspielt Rowans zitternde Hände; er kann ihr die Jacke geben, sie gewinnen lassen oder die Kutsche absichtlich verpassen.

## Festgelegt
- Nur bei Route Marit; Ereignis `pp_marit_matinee`, Tag 21, 11:15–12:00; Flag `marit_matinee_done`.
- Kuss nur nach Frage, sonst Verbeugung; die zweite Verbeugung lässt sie ihm allein.
- Ms. Laurent gibt eine Notiz; Schluss mit „Full house“.
- Auszahlung des Marit-Bogens in Akt 1.

## Ton
Lampenfieber, Wärme, ein leiser Moment hinter dem Vorhang.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~1720 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `marit_matinee` — 42c-marit-play.js:190 · ~1720 Wörter

**Auslöser:**
- Ereignis `pp_marit_matinee` → `marit_matinee`, Tag 21 11:15–12:00

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `date_kiss_marit` ← `date_marit` (Tag 5, „Das Date mit Marit“) [Option „Kiss her again, without a script.“]
- `marit_reh_done` ← `marit_rehearsal` (Tag 14–18, „Probe: The Second Storm Cloud“)
- `met_cas` ← `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [wenn nicht met_cas]; `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [wenn nicht isle_cas_done]; `marit_rehearsal` (Tag 14–18, „Probe: The Second Storm Cloud“) [wenn !(s.flags || {})[k]]; `marit_open_rehearsal` (Tag 9–13, „Offene Probe der Drama Society“) [wenn !(s.flags || {})[k]]; +5

**Entscheidungen des Spielers:**
- Auswahl
  - „"Lead the way."“
  - „"My hands are shaking already."“ → marit erfährt von Rowan rowan_x_hands_shake („His hands shake at a physical table until the first card goes down.“); +marit_knows_stagefright; Affection marit +1 (Told me about his hands)
- Auswahl
  - „Say nothing. Brood at her.“ → Affection marit +1 (Held the pause with me)
  - „Take off your jacket and put it round her shoulders.“ → Affection marit +2 (Gave me his coat on stage)
- Auswahl
  - „Play it as written.“
  - „Play the wrong card on purpose, so she wins.“ → Affection marit +2 (Let me win in my own play)
- Auswahl [Option „Say the Stranger's line, and go.“ › wenn !f(s)]
  - „"I'll be back when the road opens."“ → $marit_storm_line = 1
  - „"I only came in out of the rain."“ → $marit_storm_line = 2
  - „"Keep the light on."“ → $marit_storm_line = 3
- Auswahl
  - „Say the Stranger's line, and go.“
  - „Improvise: "…I think I've missed the coach."“ → Affection marit +2 (Rewrote my ending)
- Auswahl [wenn V(s).marit_storm_kiss === 1]
  - „A stage kiss, thumbs and all, as rehearsed.“
  - „Lean in, and whisper: "Not a stage one?"“ → Affection marit +3 (Asked first, on stage)
- Auswahl [wenn !V(s).marit_storm_kiss]
  - „Bow to her.“
  - „Lean in, and whisper: "May I kiss you?"“ → Affection marit +3 (Asked first, on stage)
- Auswahl
  - „Sit with her, and let it be quiet.“ → Affection marit +2 (Sat with me in the empty house)
  - „"Same time next week?"“ → Affection marit +1 (Asked for a season)
  - „Help her strike the set.“ → Affection marit +1 (Stayed for the after part)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt marit_x_storm_cloud_play („Her own play, the first of her drama society, is 'The Second Storm Cloud', a doomed roman…“) — wenn !f(s)
- lernt cas kennen (Caspian "Cas" Abernathy) — wenn !(s.flags || {})[k]
- Rowan erfährt marit_like_8 („Applause“)
- Rowan und 8 Anwesende bezeugen marit_x_matinee („She put on 'The Second Storm Cloud' as a Sunday matinee in the Little…“)
- 8 Anwesende bezeugen rowan_x_stranger_matinee („He played the Brooding Stranger in Marit's Sunday matinee of 'The Sec…“)
- +marit_matinee_done
- Notiz marit: „Played The Second Storm Cloud with Rowan as a Sunday matinee in the Little Theater, for s…“

**Figuren (Anzahl Redezeilen):** marit (28), cas (5), nathan (2), vivienne (2), sammy (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `marit_knows_stagefright` → `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), Freetime marit, Logik in 42c-marit-play.js
- `marit_matinee_done` → Logik in 42c-marit-play.js, Logik in 93-talk-g3.js
<!-- GEN:END -->
