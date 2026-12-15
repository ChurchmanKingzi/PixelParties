---
id: q_teobalt_call
title: The Thing That Can't Be Scheduled VI – Der Anruf
day: 30-44
time: "19:00"
block: Abend / Student Council Chamber; Mittwoch / Fährsteg
strand: side
duty: skippable
thread: quest-teobalt
covers: [q_teobalt_fetch, q_teobalt_call, q_teobalt_dawn, q_teobalt_freddie]
status: neu
---

# The Thing That Can't Be Scheduled VI – Der Anruf

## Kurzfassung
Dienstagabend holt Freddie Rowan (ohne Freddie: Jun-ho): Teobalt hatte einen Anruf und sitzt im Ratssaal. Die Mutter hatte einen Schub, der Vater schafft die vier Jüngeren nicht; die Fähre geht morgen um zwölf, zurück Freitag. Vor ihm ein Plan auf vierzehn Leute, der beim Schreiben zusammenbricht (erfundenes Campingwochenende, keiner öffnet, dreimal dieselbe Person). Octavia will „the essentials“ an den Rat, also an niemanden. Rowan bietet an. Volles Vertrauen: Teobalt schiebt den Ordner wortlos über den Tisch, „I'm not going to call to check. I'd like you to know that's deliberate.“ Halbes: die Hälfte an Rowan, den Rest an Anni Brandt, Hedda Njord und Jun-ho; er ruft Mittwoch und Donnerstag um fünf am Postschalter an. Am Mittwochnachmittag sagt Freddie leise, ohne Großbuchstaben: „He picked you. He's never picked anyone.“

## Festgelegt
- Anruftag: Dienstag 30 oder 44, der erste mindestens fünf Tage nach Beginn von Stufe 3 (`q_teobalt_call`); keiner möglich → zwölf Tage später still beendet. Ab Montag der Anrufwoche Stufe 5. Ereignis `ev_q_teobalt_call` ab 19:00 (Tag 44 ab 19:45, nach Nathans Kuchen) bis 23:30.
- Volles Vertrauen = alle drei Termine 2, Fehler gemeldet, teal erklärt; sonst halb (`q_teobalt_trust`). `STORY.rota.hand`, Gegenstand „Teobalt's Folder“, `q_teobalt_d1` = Mittwoch, Stufe 6.
- Verpasst: Mittwochmorgen am Steg (halb, Freddie dabei; `q_teobalt_late`), nach 11:45 gibt Mama den Ordner. Teobalt ist Mittwoch 12:00 bis Freitag 20:15 von der Karte, seine fremden Ereignisse ruhen.
- Fakten: `teobalt_x_q_called_home`, `teobalt_7`, `freddie_x_q_he_picked_you`; Teobalt weiß `rowan_x_q_took_list`.

## Ton
Teobalt sehr gleichmäßig, wütend nur auf den Vater, der zwei Tage nichts gesagt hat. Octavia freundlich auf ihre Art. Freddie zum ersten Mal leise.

## Offene Fäden
- Die drei Tage (`q_teobalt_days`).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (4, zusammen ~946 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_teobalt_fetch` — 71-q-teobalt.js:471 · ~102 Wörter
- `q_teobalt_call` — 71-q-teobalt.js:485 · ~472 Wörter
- `q_teobalt_dawn` — 71-q-teobalt.js:529 · ~299 Wörter
- `q_teobalt_freddie` — 71-q-teobalt.js:564 · ~73 Wörter

**Auslöser:**
- Ereignis `ev_q_teobalt_call` → `q_teobalt_fetch`
- Ereignis `ev_q_teobalt_dawn` → `q_teobalt_dawn` 07:00–20:00
- Ereignis `ev_q_teobalt_freddie` → `q_teobalt_freddie` 13:00–21:00

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- `q_teobalt_call` Auswahl
  - „"Give it to me. All of it."“
  - „"I'll do it. Whatever's on there."“
- `q_teobalt_dawn` Auswahl [wenn nicht s.minutes >= MIN(11, 45)]
  - „"I'll have it."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- set q_teobalt_trust — wenn nicht R(s, 1) === 2 && R(s, 2) === 2 && R(s, 3) === 2 && F("q_teobalt_told")(s) && F("q_teobalt_teal")(s) (`q_teobalt_call`)
- rota_hand half — wenn nicht R(s, 1) === 2 && R(s, 2) === 2 && R(s, 3) === 2 && F("q_teobalt_told")(s) && F("q_teobalt_teal")(s) (`q_teobalt_call`)
- set q_teobalt_trust — wenn R(s, 1) === 2 && R(s, 2) === 2 && R(s, 3) === 2 && F("q_teobalt_told")(s) && F("q_teobalt_teal")(s) (`q_teobalt_call`)
- rota_hand full — wenn R(s, 1) === 2 && R(s, 2) === 2 && R(s, 3) === 2 && F("q_teobalt_told")(s) && F("q_teobalt_teal")(s) (`q_teobalt_call`)
- +q_teobalt_called (`q_teobalt_call`)
- set q_teobalt_d1 (`q_teobalt_call`)
- rota_d1  (`q_teobalt_call`)
- Rowan erfährt teobalt_x_q_called_home („His mother had a relapse and his father could not manage the four younger children alone;…“), teobalt_7 („He has never asked anyone for help with anything of his own.“) (`q_teobalt_call`)
- teobalt erfährt von Rowan rowan_x_q_took_list („He took over Teobalt's list for the three days Teobalt was at home.“) (`q_teobalt_call`)
- Notiz teobalt: „His mother has had a relapse. He went home on the Wednesday ferry for three days and left…“ (`q_teobalt_call`)
- Affection teobalt +4 (Took his list) (`q_teobalt_call`)
- set q_teobalt_trust — wenn nicht s.minutes >= MIN(11, 45) (`q_teobalt_dawn`)
- rota_hand half — wenn nicht s.minutes >= MIN(11, 45) (`q_teobalt_dawn`)
- +q_teobalt_called — wenn nicht s.minutes >= MIN(11, 45) (`q_teobalt_dawn`)
- +q_teobalt_late — wenn nicht s.minutes >= MIN(11, 45) (`q_teobalt_dawn`)
- set q_teobalt_d1 — wenn nicht s.minutes >= MIN(11, 45) (`q_teobalt_dawn`)
- rota_d1  — wenn nicht s.minutes >= MIN(11, 45) (`q_teobalt_dawn`)
- Rowan erfährt teobalt_x_q_called_home („His mother had a relapse and his father could not manage the four younger children alone;…“) — wenn nicht s.minutes >= MIN(11, 45) (`q_teobalt_dawn`)
- Affection teobalt +2 (Took half his list) — wenn nicht s.minutes >= MIN(11, 45) (`q_teobalt_dawn`)
- +q_teobalt_fred — wenn nicht s.minutes >= MIN(11, 45) › wenn !(s.flags || {})[id + "_hollowed"] && NOT_HOST(id)(s) (`q_teobalt_dawn`)
- Rowan erfährt freddie_x_q_he_picked_you („She walked Teobalt to the ferry when he went home, and told Rowan quietly afterwards that…“) — wenn nicht s.minutes >= MIN(11, 45) › wenn !(s.flags || {})[id + "_hollowed"] && NOT_HOST(id)(s) (`q_teobalt_dawn`)
- set q_teobalt_trust — wenn s.minutes >= MIN(11, 45) (`q_teobalt_dawn`)
- rota_hand half — wenn s.minutes >= MIN(11, 45) (`q_teobalt_dawn`)
- +q_teobalt_called — wenn s.minutes >= MIN(11, 45) (`q_teobalt_dawn`)
- +q_teobalt_late — wenn s.minutes >= MIN(11, 45) (`q_teobalt_dawn`)
- set q_teobalt_d1 — wenn s.minutes >= MIN(11, 45) (`q_teobalt_dawn`)
- rota_d1  — wenn s.minutes >= MIN(11, 45) (`q_teobalt_dawn`)
- Rowan erfährt teobalt_x_q_called_home („His mother had a relapse and his father could not manage the four younger children alone;…“) — wenn s.minutes >= MIN(11, 45) (`q_teobalt_dawn`)
- +q_teobalt_fred (`q_teobalt_freddie`)
- Rowan erfährt freddie_x_q_he_picked_you („She walked Teobalt to the ferry when he went home, and told Rowan quietly afterwards that…“) (`q_teobalt_freddie`)

**Figuren (Anzahl Redezeilen):** teobalt (11), freddie (4), junho (1), octavia (1), odalys (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_teobalt_called` → Logik in 71-q-teobalt.js
- `q_teobalt_fred` → Logik in 71-q-teobalt.js
<!-- GEN:END -->
