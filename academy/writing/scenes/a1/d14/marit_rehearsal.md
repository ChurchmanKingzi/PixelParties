---
id: marit_rehearsal
title: "Probe: The Second Storm Cloud"
day: 14-18
time: "15:00"
block: 
strand: side
duty: optional
thread: romance
covers: [marit_rehearsal]
status: neu
---

# Probe: The Second Storm Cloud

## Kurzfassung
Marit holt Rowan zur Probe ins Little Theater: Er ist der Brooding Stranger in ihrem Stück „The Second Storm Cloud“. Cas spielt den Herold, Sammy „berät“, Rowan probt Auftritt, Stellung („closer“) und seine eine Zeile.

## Festgelegt
- Nur bei Route Marit; Ereignis `pp_marit_reh`, Tag 14–18, 15:00–17:30, verschiebbar (`marit_reh_skip`); Flag `marit_reh_done`.
- Das Stück: Romanze aus dem hohen Norden; das Dorf nennt den Fremden „the second storm cloud“. Abschied mit der letzten Kutsche vor dem Schnee, kein Meer, keine Boote (Jonas bleibt unberührt).
- Marit inszeniert ein Kartenduell auf der Bühne; ihre Zeile hängt von Rowans Ladder-Rang ab (gut = Zeile ≤ 118).
- Rowans Zeile → `marit_storm_line`; Kuss oder Verbeugung → `marit_storm_kiss`. Danach Stühle stapeln und eine echte Frage in der leisen Stimme.

## Ton
Theatralisch, komisch und echt flirty; Marit als großzügige Regisseurin.

## Offene Fäden
- Aufführung in `marit_matinee` (Tag 21).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~1522 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `marit_rehearsal` — 42c-marit-play.js:55 · ~1522 Wörter

**Auslöser:**
- Ereignis `pp_marit_reh` → `marit_rehearsal` 15:00–17:30, wiederholbar

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `date_marit_met` ← `date_marit` (Tag 5, „Das Date mit Marit“)
- `met_cas` ← `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [wenn nicht met_cas]; `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [wenn nicht isle_cas_done]; `marit_matinee` (Tag 21, „Die Matinee“) [wenn !(s.flags || {})[k]]; `marit_open_rehearsal` (Tag 9–13, „Offene Probe der Drama Society“) [wenn !(s.flags || {})[k]]; +5

**Entscheidungen des Spielers:**
- Auswahl
  - „"Lead the way, director."“ → Affection marit +1 (Called me director)
  - „"What does a brooding stranger actually do?"“
  - „"Not today, Marit. Another afternoon?"“ → Notiz marit: „Came to fetch Rowan for a rehearsal of her play, The Second Storm Cloud. He asked for ano…“
- Auswahl
  - „Brood. Chin down, collar up, a long look at the village.“ → Rowan erfährt marit_like_1 („Playing along with a bit, fully“); Affection marit +1 (Played along, fully)
  - „Just walk on, as yourself.“ → Affection marit +1 (Didn't act)
  - „"Sammy. How do I brood?"“ → Haltung sammy→rowan +1 (Asked him how to brood)
- Auswahl
  - „Take the last step yourself.“ → Affection marit +2 (Took the last step)
  - „"Is the back row allowed to have notes?"“ → Affection marit +1 (Flirted back)
- Auswahl
  - „"Stack them so she wins. It's her play."“ → Affection marit +2 (Offered me the win)
  - „Shuffle the stacked deck, very carefully.“
- Auswahl
  - „"I'll be back when the road opens."“ → $marit_storm_line = 1
  - „"I only came in out of the rain."“ → $marit_storm_line = 2
  - „"Keep the light on."“ → $marit_storm_line = 3
- Auswahl
  - „"A kiss is all right."“ → $marit_storm_kiss = 1; Affection marit +1 (Said yes to the kiss)
  - „"Let's do the bow."“ → $marit_storm_kiss = 2; Affection marit +1 (Said what he wanted)
- Auswahl
  - „"Why does it have to be doomed?"“ → Rowan erfährt marit_7 („Winter darkness back home lasts two months, and she taught herself to be loud to get thro…“); Notiz marit: „Where she is from, everything good happens in the last week before the dark: 'You learn t…“; Affection marit +2 (Asked a real q…
  - „Help her stack the chairs, and say nothing.“ → Affection marit +2 (Stacked the chairs in the quiet)
  - „"You're a good director. The quiet bits too."“ → Affection marit +1 (Praised the quiet bits)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt marit_x_storm_cloud_play („Her own play, the first of her drama society, is 'The Second Storm Cloud', a doomed roman…“), marit_2 („She has already founded a drama society and cast people who did not audition.“)
- Rowan erfährt marit_like_5 („Turning up to her rehearsals“)
- lernt cas kennen (Caspian "Cas" Abernathy) — wenn !(s.flags || {})[k]
- Rowan erfährt marit_like_2 („Being given a good line (and credit)“)
- +marit_reh_done
- Notiz marit: „Rehearsed The Second Storm Cloud with Rowan in the Little Theater: he is the Brooding Str…“

**Figuren (Anzahl Redezeilen):** marit (40), sammy (3), cas (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `marit_reh_done` → `marit_matinee` (Tag 21, „Die Matinee“), Logik in 42c-marit-play.js, Logik in 93-talk-g3.js
<!-- GEN:END -->
