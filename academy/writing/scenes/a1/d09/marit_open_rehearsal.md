---
id: marit_open_rehearsal
title: Offene Probe der Drama Society
day: 9-13
time: "15:00"
block: 
strand: side
duty: optional
thread: marit
covers: [marit_open_rehearsal]
status: neu
---

# Offene Probe der Drama Society

## Kurzfassung
Die erste Probe von „The Second Storm Cloud“ ohne Romance-Route (Bibel marit_e1). Hat Rowan die Rolle angenommen, spielt er den Stranger; sonst sitzt er in der letzten Reihe und springt einmal für den Auftritt ein.

## Festgelegt
- Nur ohne Route Marit, Tage 9–13; Flag `marit_open_reh_done`, Variable `marit_open_skip`.
- Zwei Vorratszeilen in POOL.marit danach; nach der Premiere (Tag 21) zwei weitere für alle ohne Marit-Route.

## Ton
Theatralisch, großzügig, laut; Marit als Regisseurin.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~647 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `marit_open_rehearsal` — 42c-marit-play.js:359 · ~647 Wörter

**Auslöser:**
- Ereignis `pp_marit_open_reh` → `marit_open_rehearsal` 15:00–17:30, wiederholbar

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_cas` ← `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [wenn nicht met_cas]; `meet_cas` (Tag 1, „Cas kommentiert das Heck“) [wenn nicht isle_cas_done]; `marit_rehearsal` (Tag 14–18, „Probe: The Second Storm Cloud“) [wenn !(s.flags || {})[k]]; `marit_matinee` (Tag 21, „Die Matinee“) [wenn !(s.flags || {})[k]]; +5

**Entscheidungen des Spielers:**
- Auswahl
  - „"Lead the way."“
  - „"Not today, Marit."“
- Auswahl [wenn !!(s.flags || {})[k]]
  - „Brood. Chin down, collar up.“ → Affection marit +1 (Played the Stranger at the first rehearsal)
  - „Just walk on, as yourself.“ → Affection marit +1 (Played the Stranger at the first rehearsal)
- Auswahl [wenn !f(s)]
  - „Go up and do the entrance.“ → Affection marit +1 (Stood in for the Stranger)
  - „"I'm the audience. I'm staying put."“
- Auswahl
  - „Help her stack the chairs.“ → Affection marit +1 (Stayed to stack the chairs)
  - „"Same time next week?"“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- lernt cas kennen (Caspian "Cas" Abernathy) — wenn !(s.flags || {})[k]
- Rowan erfährt marit_x_storm_cloud_play („Her own play, the first of her drama society, is 'The Second Storm Cloud', a doomed roman…“)
- +marit_open_reh_done
- Notiz marit: „Ran the first rehearsal of The Second Storm Cloud in the Little Theater, with Rowan as th…“ — wenn !!(s.flags || {})[k]
- Notiz marit: „Ran the first rehearsal of The Second Storm Cloud in the Little Theater. Rowan sat in the…“ — wenn !f(s)

**Figuren (Anzahl Redezeilen):** marit (14), cas (1), sammy (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `marit_open_reh_done` → Logik in 93-talk-g3.js
<!-- GEN:END -->
