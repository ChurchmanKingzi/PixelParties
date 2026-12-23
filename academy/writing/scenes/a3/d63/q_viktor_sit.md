---
id: q_viktor_sit
title: A Face from Life II – Sitzungen
day: 63-94
time: "15:00"
block: Nachmittag (werktags) / Vormittag (Wochenende) / Klippenpfad, Wasserfall oder Rowans Ort
strand: side
duty: skippable
thread: quest-viktor
covers: [q_viktor_sit, q_viktor_ed, q_viktor_monkey, q_viktor_eloise, q_viktor_felix, q_viktor_felix_ask, q_viktor_leona, q_viktor_father]
status: neu
---

# A Face from Life II – Sitzungen

## Kurzfassung
Jeden zweiten Tag sitzt Rowan Viktor Modell, werktags um drei, am Wochenende um zehn, an Viktors oder Rowans Ort. Rowan wählt, worüber geredet wird (Tante Dee, das Licht im Waschsalon, das erste Deck, still sitzen, einen von Viktors Fällen zu Ende gedacht); die Zeichnung wächst sichtbar in vier Stufen. Regen draußen verlegt die Sitzung ins Design Lab, wo es keinen Horizont gibt und Viktor Rowan ansehen muss. Helfer kommen einmal: Eloise malt Farbstreifen, Felix bringt Viktor zum Reden, Leona bringt einen Fall, über den Viktor lacht. Ed wettet um den ersten Platz vor der Staffelei.

## Festgelegt
- Punkte und Stufen in `71-q-viktor-likeness.js` (STORY.likeness, Schwellen 4/8/12): Thema je +2 (je einmal), Fall zurückgeben +2 (einmal, braucht `viktor_case_*`), still sitzen +1, Grundwert +1, Labor +1, Felix danach +1 je Sitzung; „Was suchst du hier?“ beendet die Sitzung früh (−1, Zuneigung −1), Drängen −1. Stufe 2 Höhenlinien (`viktor_x_q_contours`), Stufe 3 Augen, Stufe 4 fertig → Abgabe am nächsten möglichen Tag.
- Sitzungstage bis 94, nicht 66, 89–91, 93; verpasste Sitzungen rücken auf den nächsten möglichen Tag (OPEN O-333). In der ersten Sitzung danach sagt Viktor einmal, ohne Vorwurf, wo er gewartet hat: „Yesterday. I was on the jetty.“ (sonst der Wochentag; Ort je Boden: cliff path, falls, jetty, „your steps“, Terraces) und „The ground held still. It always does.“ (Spielgestalter 18.12.2026, O-338; Vars `q_viktor_mday`, `q_viktor_mwhere`, `q_viktor_miss_said`). Regen, Schnee, Gewitter und Hagel streichen jede Sitzung im Freien (auch Stufen von Bungalow 7 und Terrassen: Viktor sitzt dort im Freien); Ausweichen ins Labor, nicht an Tag 74, 75, 79, 82. Eds Plane hilft nur bei Regen, nicht bei Gewitter oder Hagel.
- Ed (ab der zweiten Sitzung, ohne Helfer, nicht während seiner eigenen Quest-Krise): Duell mit seinem Deck. Ed gewinnt → Viktor zeichnet ihn zuerst (Affe mit Cowboyhut, `ed_x_q_monkey`), Rowans nächste Sitzung rückt einen Tag. Rowan gewinnt → Ed trägt Staffelei und Kocher und hält einmal bei Regen die Plane (`ed_x_q_carried`).
- Bühnenplätze (Kartenrunde 8 geprüft): Klippenpfad am Treppenkopf unter dem Spectral-Point-Schild, Wasserfall am Sandrand des Beckens, Fährsteg halb den Steg hinunter, Stufen von Bungalow 7 auf dem Steg davor, Terrassen am Treppenkopf zwischen zwei Tischen.
- Eloise (+2, Farbe in der Zeichnung, „Nobody's lines are where their color is“; nicht an Tag 84 Geburtstag und 87 Ausstellung, dann zur Sitzung danach), Felix (+1, `viktor_4`, `felix_x_q_drawing_talk`; Rowan fragt ihn im Design Lab, `q_viktor_felix_ask`, dabei ggf. erstes Kennenlernen mit Händedruck), Leona (+2, Zeugin auf dem Markt, `leona_x_q_witness`, Viktors erstes Lachen `viktor_x_q_laughed`).
- Der Vatersatz (einmal, nur Trusted UND `viktor_journal_seen`, ab Stufe 2, ab der dritten Sitzung, ohne Helfer): „I drew my father once. After. Got the nose wrong. Didn't do faces after that.“ Rowan antwortet nur mit Stillsitzen oder „Mm.“ (`viktor_x_q_father_nose`).

## Ton
Ruhig, im Freien, viel Wind. Viktor redet in Geländebegriffen und schaut, wenn Rowan von Dee erzählt, zum ersten Mal nicht zum Horizont. Ed laut, Eloise langsam, Felix warm, Leona trocken.

## Offene Fäden
- Abgabe bei Felix (q_viktor_hand), Foto als Abkürzung (q_viktor_photo), leeres Oval (q_viktor_oval).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (8, zusammen ~2591 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_viktor_sit` — 71-q-viktor.js:267 · ~1422 Wörter
- `q_viktor_ed` — 71-q-viktor.js:455 · ~290 Wörter
- `q_viktor_monkey` — 71-q-viktor.js:504 · ~59 Wörter
- `q_viktor_eloise` — 71-q-viktor.js:520 · ~178 Wörter
- `q_viktor_felix` — 71-q-viktor.js:536 · ~251 Wörter
- `q_viktor_felix_ask` — 71-q-viktor.js:869 · ~62 Wörter
- `q_viktor_leona` — 71-q-viktor.js:558 · ~227 Wörter
- `q_viktor_father` — 71-q-viktor.js:579 · ~102 Wörter

**Auslöser:**
- aufgerufen von `talkw_felix_day2` in Freetime felix
- aufgerufen von `talkw_felix_day2@rare_common_room` in Freetime felix
- aufgerufen von `talkw_felix_classes` in Freetime felix
- aufgerufen von `talkw_felix_club_fair` in Freetime felix
- aufgerufen von `talkw_felix_bonfire` in Freetime felix
- aufgerufen von `talkw_felix_town` in Freetime felix
- aufgerufen von `talkw_felix_beach` in Freetime felix
- aufgerufen von `talkw_felix_week2` in Freetime felix
- aufgerufen von `talkw_felix_tod` in Freetime felix
- aufgerufen von `talkw_eve_felix_day2` in Freetime eve
- aufgerufen von `talkw_eve_felix_classes` in Freetime eve
- aufgerufen von `talkw_eve_felix_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_felix_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_felix_town` in Freetime eve
- aufgerufen von `talkw_eve_felix_beach` in Freetime eve
- aufgerufen von `talkw_eve_felix_week2` in Freetime eve

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- Affection viktor Stufe>=3 ← (Motor/Hülle oder nie gesetzt)
- `q_viktor_lab1` ← (Motor/Hülle oder nie gesetzt)
- `q_viktor_note` ← `q_viktor_start` (Tag 62–84, „A Face from Life I – Das leere Oval“)

**Entscheidungen des Spielers:**
- `q_viktor_sit` „What do you talk about?“ [wenn nicht V(s, "q_viktor_sday") === s.day › wenn nicht { const w = WX(s), k = HERE(s); r…]
  - „Tell him about Aunt Dee.“ (nur wenn !(s.flags || {})[k]) → viktor erfährt von Rowan rowan_1 („Raised by his aunt Dee above her laundromat in a rainy northern port town.“), rowan_x_aunt_dee („He was raised by his Aunt Dee above her laundromat.“); +q_viktor_t_dee; likeness_add 2
  - „Tell him about the laundromat.“ (nur wenn !(s.flags || {})[k]) → viktor erfährt von Rowan rowan_x_laundromat_light („His aunt leaves the laundromat light on when he is out.“); +q_viktor_t_laund; likeness_add 2
  - „Tell him about your first deck.“ (nur wenn !(s.flags || {})[k]) → viktor erfährt von Rowan rowan_2 („Learned the game on a cracked phone between folding shifts.“); +q_viktor_t_deck; likeness_add 2
  - „Sit still and let him look.“ → likeness_add 1
  - „"I worked out the Saltwren girl."“ (nur wenn CASE_K(s) === k) → +q_viktor_case; likeness_add 2; Affection viktor +1 (Finished one of his cases)
  - „"I worked out Pennick Strand."“ (nur wenn CASE_K(s) === k) → +q_viktor_case; likeness_add 2; Affection viktor +1 (Finished one of his cases)
  - „"I worked out Brackwater Sound."“ (nur wenn CASE_K(s) === k) → +q_viktor_case; likeness_add 2; Affection viktor +1 (Finished one of his cases)
  - „"I worked out the Ashbeck footbridge."“ (nur wenn CASE_K(s) === k) → +q_viktor_case; likeness_add 2; Affection viktor +1 (Finished one of his cases)
  - „"What are you actually looking for out here? Everyone can see you're looking for something."“ → likeness_add -1; Affection viktor -1 (Asked what he's looking for); set q_viktor_mode
  - „"Can't you just draw what's in front of you?"“ → likeness_add -1; Affection viktor -1 (Pushed him); set q_viktor_mode
- `q_viktor_sit` Auswahl [wenn nicht V(s, "q_viktor_sday") === s.day › wenn { const w = WX(s), k = HERE(s); return …]
  - „"The Design Lab, then. It's dry."“ (nur wenn !LAB_BUSY.has(s.day))
  - „"The Design Lab? It's dry."“ (nur wenn LAB_BUSY.has(s.day)) → set q_viktor_next
  - „"Another day, then."“ → set q_viktor_next
- `q_viktor_ed` Auswahl [über q_viktor_sit › wenn nicht V(s, "q_viktor_sday") === s.day › wenn nicht { const w = W…]
  - „"And if I win?"“
  - „"Not today, Ed."“
- `q_viktor_ed` Auswahl [über q_viktor_sit › wenn nicht V(s, "q_viktor_sday") === s.day › wenn nicht { const w = W…]
  - „"Deal."“
  - „"Not today, Ed."“
- `q_viktor_father` Auswahl [über q_viktor_sit › wenn nicht V(s, "q_viktor_sday") === s.day › wenn nicht { const w = W…]
  - „Sit still.“
  - „"Mm."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- set q_viktor_swhere — wenn nicht V(s, "q_viktor_sday") === s.day (`q_viktor_sit`)
- set q_viktor_sday — wenn nicht V(s, "q_viktor_sday") === s.day › wenn nicht { const w = WX(s), k = HERE(s); return !SHELTER[k] &&… (`q_viktor_sit`)
- set q_viktor_st0 — wenn nicht V(s, "q_viktor_sday") === s.day › wenn nicht { const w = WX(s), k = HERE(s); return !SHELTER[k] &&… (`q_viktor_sit`)
- set q_viktor_hnow — wenn nicht V(s, "q_viktor_sday") === s.day › wenn nicht { const w = WX(s), k = HERE(s); return !SHELTER[k] &&… (`q_viktor_sit`)
- set q_viktor_n — wenn nicht V(s, "q_viktor_sday") === s.day › wenn nicht { const w = WX(s), k = HERE(s); return !SHELTER[k] &&… (`q_viktor_sit`)
- likeness_ground  — wenn nicht V(s, "q_viktor_sday") === s.day › wenn nicht { const w = WX(s), k = HERE(s); return !SHELTER[k] &&… (`q_viktor_sit`)
- set q_viktor_miss_said — wenn nicht V(s, "q_viktor_sday") === s.day › wenn nicht { const w = WX(s), k = HERE(s); return !SHELTER[k] &&… (`q_viktor_sit`)
- +q_viktor_ed_carry — wenn nicht V(s, "q_viktor_sday") === s.day › wenn nicht { const w = WX(s), k = HERE(s); return !SHELTER[k] &&… (`q_viktor_sit`)
- likeness_add 1 — wenn nicht V(s, "q_viktor_sday") === s.day › wenn nicht { const w = WX(s), k = HERE(s); return !SHELTER[k] &&… (`q_viktor_sit`)
- likeness_seen  — wenn nicht V(s, "q_viktor_sday") === s.day › wenn nicht { const w = WX(s), k = HERE(s); return !SHELTER[k] &&… (`q_viktor_sit`)
- Rowan erfährt viktor_x_q_contours („He found the only way he could draw a face: as a survey, with contour lines closing in on…“) — wenn nicht V(s, "q_viktor_sday") === s.day › wenn nicht { const w = WX(s), k = HERE(s); return !SHELTER[k] &&… (`q_viktor_sit`)
- set q_viktor_hand — wenn nicht V(s, "q_viktor_sday") === s.day › wenn nicht { const w = WX(s), k = HERE(s); return !SHELTER[k] &&… (`q_viktor_sit`)
- set q_viktor_next — wenn nicht V(s, "q_viktor_sday") === s.day › wenn nicht { const w = WX(s), k = HERE(s); return !SHELTER[k] &&… (`q_viktor_sit`)
- +q_viktor_tarp — wenn nicht V(s, "q_viktor_sday") === s.day › wenn { const w = WX(s), k = HERE(s); return !SHELTER[k] && !!WET… (`q_viktor_sit`)
- set q_viktor_tarpday — wenn nicht V(s, "q_viktor_sday") === s.day › wenn { const w = WX(s), k = HERE(s); return !SHELTER[k] && !!WET… (`q_viktor_sit`)
- Affection ed +1 (Held the tarp) — wenn nicht V(s, "q_viktor_sday") === s.day › wenn { const w = WX(s), k = HERE(s); return !SHELTER[k] && !!WET… (`q_viktor_sit`)
- set q_viktor_edday — über q_viktor_sit › wenn nicht V(s, "q_viktor_sday") === s.day › wenn nicht { const w = WX(s), k = HERE(s); r… (`q_viktor_ed`)
- set q_viktor_ed — über q_viktor_sit › wenn nicht V(s, "q_viktor_sday") === s.day › wenn nicht { const w = WX(s), k = HERE(s); r… (`q_viktor_ed`)
- Affection ed +2 (Best bet he ever lost) — über q_viktor_sit › wenn nicht V(s, "q_viktor_sday") === s.day › wenn nicht { const w = WX(s), k = HERE(s); r… (`q_viktor_ed`)
- Rowan erfährt ed_x_q_carried („He lost a bet with you and, as agreed, carried Viktor's easel and stove to every sitting:…“) — über q_viktor_sit › wenn nicht V(s, "q_viktor_sday") === s.day › wenn nicht { const w = WX(s), k = HERE(s); r… (`q_viktor_ed`)
- likeness_monkey  — über q_viktor_sit › wenn nicht V(s, "q_viktor_sday") === s.day › wenn nicht { const w = WX(s), k = HERE(s); r… (`q_viktor_monkey`)
- set q_viktor_edday — über q_viktor_sit › wenn nicht V(s, "q_viktor_sday") === s.day › wenn nicht { const w = WX(s), k = HERE(s); r… (`q_viktor_monkey`)
- Rowan erfährt ed_x_q_monkey („He won a bet with you to be drawn first, and Viktor drew him as a monkey in a cowboy hat.…“) — über q_viktor_sit › wenn nicht V(s, "q_viktor_sday") === s.day › wenn nicht { const w = WX(s), k = HERE(s); r… (`q_viktor_monkey`)
- likeness_color  — über q_viktor_sit › wenn nicht V(s, "q_viktor_sday") === s.day › wenn nicht { const w = WX(s), k = HERE(s); r… (`q_viktor_eloise`)
- likeness_add 2 — über q_viktor_sit › wenn nicht V(s, "q_viktor_sday") === s.day › wenn nicht { const w = WX(s), k = HERE(s); r… (`q_viktor_eloise`)
- Rowan erfährt eloise_x_q_stripes („She told Viktor that nobody's lines are where their color is: under your eye, she says, y…“) — über q_viktor_sit › wenn nicht V(s, "q_viktor_sday") === s.day › wenn nicht { const w = WX(s), k = HERE(s); r… (`q_viktor_eloise`)
- Affection eloise +1 (Asked her to sit with us) — über q_viktor_sit › wenn nicht V(s, "q_viktor_sday") === s.day › wenn nicht { const w = WX(s), k = HERE(s); r… (`q_viktor_eloise`)
- set q_viktor_help — über q_viktor_sit › wenn nicht V(s, "q_viktor_sday") === s.day › wenn nicht { const w = WX(s), k = HERE(s); r… (`q_viktor_eloise`)
- +q_viktor_h_eloise — über q_viktor_sit › wenn nicht V(s, "q_viktor_sday") === s.day › wenn nicht { const w = WX(s), k = HERE(s); r… (`q_viktor_eloise`)
- lernt felix kennen (Felix Okoro) — über q_viktor_sit › wenn nicht V(s, "q_viktor_sday") === s.day › wenn nicht { const w = WX(s), k = HERE(s); r… (`q_viktor_felix`)
- Rowan erfährt viktor_4 („He has worked on survey crews on a northern ice sheet and in a southern desert and can sl…“) — über q_viktor_sit › wenn nicht V(s, "q_viktor_sday") === s.day › wenn nicht { const w = WX(s), k = HERE(s); r… (`q_viktor_felix`)
- likeness_add 1 — über q_viktor_sit › wenn nicht V(s, "q_viktor_sday") === s.day › wenn nicht { const w = WX(s), k = HERE(s); r… (`q_viktor_felix`)
- +q_viktor_talks — über q_viktor_sit › wenn nicht V(s, "q_viktor_sday") === s.day › wenn nicht { const w = WX(s), k = HERE(s); r… (`q_viktor_felix`)
- set q_viktor_tday — über q_viktor_sit › wenn nicht V(s, "q_viktor_sday") === s.day › wenn nicht { const w = WX(s), k = HERE(s); r… (`q_viktor_felix`)
- Rowan erfährt felix_x_q_drawing_talk („He told Viktor that people will tell you anything if you are drawing while they talk, so …“) — über q_viktor_sit › wenn nicht V(s, "q_viktor_sday") === s.day › wenn nicht { const w = WX(s), k = HERE(s); r… (`q_viktor_felix`)
- Affection felix +1 (Asked him to come and watch) — über q_viktor_sit › wenn nicht V(s, "q_viktor_sday") === s.day › wenn nicht { const w = WX(s), k = HERE(s); r… (`q_viktor_felix`)
- set q_viktor_help — über q_viktor_sit › wenn nicht V(s, "q_viktor_sday") === s.day › wenn nicht { const w = WX(s), k = HERE(s); r… (`q_viktor_felix`)
- +q_viktor_h_felix — über q_viktor_sit › wenn nicht V(s, "q_viktor_sday") === s.day › wenn nicht { const w = WX(s), k = HERE(s); r… (`q_viktor_felix`)
- lernt felix kennen (Felix Okoro) — wenn !f(s) (`q_viktor_felix_ask`)
- set q_viktor_help (`q_viktor_felix_ask`)
- likeness_add 2 — über q_viktor_sit › wenn nicht V(s, "q_viktor_sday") === s.day › wenn nicht { const w = WX(s), k = HERE(s); r… (`q_viktor_leona`)
- Rowan erfährt leona_x_q_witness („She knows a case from an old book of trials: a witness who could not describe a man's fac…“), viktor_x_q_laughed („He laughed out loud while drawing you, at Leona's witness who could walk a man's route to…“) — über q_viktor_sit › wenn nicht V(s, "q_viktor_sday") === s.day › wenn nicht { const w = WX(s), k = HERE(s); r… (`q_viktor_leona`)
- Affection leona +1 (Asked her for a case) — über q_viktor_sit › wenn nicht V(s, "q_viktor_sday") === s.day › wenn nicht { const w = WX(s), k = HERE(s); r… (`q_viktor_leona`)
- set q_viktor_help — über q_viktor_sit › wenn nicht V(s, "q_viktor_sday") === s.day › wenn nicht { const w = WX(s), k = HERE(s); r… (`q_viktor_leona`)
- +q_viktor_h_leona — über q_viktor_sit › wenn nicht V(s, "q_viktor_sday") === s.day › wenn nicht { const w = WX(s), k = HERE(s); r… (`q_viktor_leona`)
- +q_viktor_father — über q_viktor_sit › wenn nicht V(s, "q_viktor_sday") === s.day › wenn nicht { const w = WX(s), k = HERE(s); r… (`q_viktor_father`)
- Rowan erfährt viktor_x_q_father_nose („He drew his father once, afterwards, and got the nose wrong. He did not draw faces after …“) — über q_viktor_sit › wenn nicht V(s, "q_viktor_sday") === s.day › wenn nicht { const w = WX(s), k = HERE(s); r… (`q_viktor_father`)

**Figuren (Anzahl Redezeilen):** viktor (50), ed (12), felix (7), leona (5), eloise (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_viktor_case` → Logik in 71-q-viktor.js
- `q_viktor_tarp` → Logik in 71-q-viktor.js
- `q_viktor_talks` → Logik in 71-q-viktor.js
- `q_viktor_father` → Logik in 71-q-viktor.js
<!-- GEN:END -->
