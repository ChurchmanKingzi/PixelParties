---
id: q_ed_hunt
title: The Last Red Cross II – Drei Fragezeichen
day: 28-120
time: "13:00"
block: Nachmittag / Wreck on the Point, Black Flow, Singing Cave
strand: side
duty: skippable
thread: quest-ed
covers: [q_ed_guess, q_ed_rained_off, q_ed_at_bell, q_ed_at_warm, q_ed_at_organ, q_ed_find_bell, q_ed_find_warm, q_ed_find_organ]
status: neu
---

# The Last Red Cross II – Drei Fragezeichen

## Kurzfassung
Rowan holt Hinweise bei denen, von denen Ed die Kreuze hat (Hob, Tomi, Mr. Grieve), sagt Ed den Ort an und trifft ihn dort an einem Nachmittag. Mit Seil und Set suchen beide eine Seite ab; die versteckte Fundstelle findet Rowan selbst. Unter dem Heck der Margaret läutet die Glocke, wenn eine Dünung durch den Rumpf geht; unter dem Überhang der Black Flow ist der Fels warm wie die Flanke eines Pferdes; hinten in der Singing Cave spielt die Orgel zwei, drei Töne, und Ed sagt lange nichts. Nach dem dritten Haken fragt Rowan nach dem vierten Kreuz.

## Festgelegt
- Hinweise (Gesprächsoptionen, einmal, solange das Kreuz offen ist): Hob → `hob_x_margaret_bell` („That's the forty percent. Here's the sixty.“), Tomi → `tomi_x_warm_rock` (Viktor hat es ihm gezeigt; „he never looks UNDER anything“), Silas → `silas_x_cave_organ` („I've heard it four times in forty years“). Seil bei Hob (12 SC), Set bei Dr. Aydın (8 SC), Hinweis „Shop“ ohne Zeit (OPEN O-198).
- Ansagen bei Ed (Option „About the crosses with question marks…“): falscher Ort → Ed war dort („Been.“, eigene Zeile je Ort); richtiger Ort ohne Hinweis → „Somebody'd have to tell me where to LOOK.“; mit Hinweis → Ausflug ab morgen, jeden Nachmittag 13:00–17:30 (Bühnenplatz); die Zusage hat je Ausflug eine eigene Fassung (Spiel-QA 14.12.2026), fiele der erste Tag auf einen Sperrtag (Zwischenprüfungen, Tag 47), sagt Ed „Not on exam day, though.“ und kommt am Tag danach. Wetter (Gegenlesen 14.12.2026): Ed entscheidet um eins; regnet es dann, kommt er den ganzen Nachmittag nicht (vorher verschwand er bei jedem Schauer), sonst bleibt er auch im Schauer. Kommt Rowan an einem solchen Nachmittag an den Ort, denkt er einmal „No Ed. It was raining at one, and that was the deal.“ (q_ed_rained_off); „Where are we meeting?“ sagt dann „Not today, though. It was raining at one.“ (an den Stacks „Not with rain about.“) Drei Wracks (North Shore, Spit, Point), drei Wasser und ein Sonnenfels, drei singende Dinge und die Höhle.
- Ohne Seil oder Set schickt Ed Rowan heim („Your rule. I'm keeping it.“); vor 16:30 wartet er bis halb sechs, Rowan kann es noch am selben Nachmittag holen. Die Fundstellen erscheinen erst nach Eds „You take that side“ und nur, solange er wartet.
- Jeder Fund: Haken auf der Karte über der Koje (`STORY.dangermap.tick`), +2; der Kartentext nennt danach die noch offenen Fragezeichen. Wärme: Ed legt ein Ei hin, es gart nicht („Tomi owes me five“, steht auch auf der Karte).
- Nach dem dritten Haken: Ed nennt die Kletterstelle (Ring, Kamin, Sims mit Möwen, vierzig Fuß) und zum ersten Mal Cody, nur „my brother“ (`ed_x_q_brother`). Treffen übermorgen an den Stacks (Stufe 2).

## Ton
Expeditionen mit Ed, hell und komisch, und jedes Mal ein Moment, in dem er still wird: die Glocke, die Wärme, die Orgel. Die Orgel ist der leiseste Ed, den es bis dahin gab.

## Offene Fäden
- Die Gull Stacks (q_ed_edge).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (8, zusammen ~2199 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_ed_guess` — 71-q-ed.js:196 · ~487 Wörter
- `q_ed_rained_off` — 71-q-ed.js:584 · ~40 Wörter
- `q_ed_at_bell` — 71-q-ed.js:286 · ~162 Wörter
- `q_ed_at_warm` — 71-q-ed.js:301 · ~192 Wörter
- `q_ed_at_organ` — 71-q-ed.js:317 · ~188 Wörter
- `q_ed_find_bell` — 71-q-ed.js:361 · ~379 Wörter
- `q_ed_find_warm` — 71-q-ed.js:377 · ~353 Wörter
- `q_ed_find_organ` — 71-q-ed.js:391 · ~398 Wörter

**Auslöser:**
- aufgerufen von `talkw_ed_post_placement` in Freetime ed
- aufgerufen von `talkw_ed_evening1` in Freetime ed
- aufgerufen von `talkw_ed_day2` in Freetime ed
- aufgerufen von `talkw_ed_day2@commons_beach` in Freetime ed
- aufgerufen von `talkw_ed_day2@cafeteria` in Freetime ed
- aufgerufen von `talkw_ed_day2@gym` in Freetime ed
- aufgerufen von `talkw_ed_day2@beach_cove` in Freetime ed
- aufgerufen von `talkw_ed_day2@main_street` in Freetime ed
- aufgerufen von `talkw_ed_classes` in Freetime ed
- aufgerufen von `talkw_ed_club_fair` in Freetime ed
- aufgerufen von `talkw_ed_bonfire` in Freetime ed
- aufgerufen von `talkw_ed_town` in Freetime ed
- aufgerufen von `talkw_ed_beach` in Freetime ed
- aufgerufen von `talkw_ed_week2` in Freetime ed
- aufgerufen von `talkw_ed_tod` in Freetime ed
- aufgerufen von `talkw_eve_ed_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_ed_evening1` in Freetime eve
- aufgerufen von `talkw_eve_ed_day2` in Freetime eve
- aufgerufen von `talkw_eve_ed_classes` in Freetime eve
- aufgerufen von `talkw_eve_ed_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_ed_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_ed_town` in Freetime eve
- aufgerufen von `talkw_eve_ed_beach` in Freetime eve
- aufgerufen von `talkw_eve_ed_week2` in Freetime eve
- aufgerufen von `talkw_eve_ed_tod` in Freetime eve
- … und 1 weitere

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- weiß `hob_x_margaret_bell` („The trawler Margaret lies on Mulligan Point, hard against the causewa…“) ← (Motor/Hülle oder nie gesetzt)
- weiß `silas_x_cave_organ` („At the back of the Singing Cave the roof is split; when a westerly dr…“) ← (Motor/Hülle oder nie gesetzt)
- weiß `tomi_x_warm_rock` („The Black Flow has two warm places: the glowing crack behind the DANG…“) ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- `q_ed_guess` „Which cross?“
  - „The bell under the sea.“ (nur wenn !TICKED(k)(s))
  - „The thing that's still warm.“ (nur wenn !TICKED(k)(s))
  - „The organ.“ (nur wenn !TICKED(k)(s))
  - „Never mind.“
- `q_ed_guess` „Where is the bell?“
  - „The old trawler on the North Shore.“
  - „The wreck on the Spit.“
  - „Somewhere in the harbor.“
  - „The wreck on the Point, by the causeway.“
  - „Never mind.“
- `q_ed_guess` „Where is it still warm?“ [Option „The thing that's still warm.“ › wenn !TICKED(k)(s)]
  - „The hot springs.“
  - „The sulfur pools.“
  - „The black rocks at Driftwood Cove.“
  - „The Black Flow.“
  - „Never mind.“
- `q_ed_guess` „Where is the organ?“ [Option „The organ.“ › wenn !TICKED(k)(s)]
  - „The pines up by the Pine Lodge.“
  - „The rope bridge.“
  - „The radio tower.“
  - „The Singing Cave.“
  - „Never mind.“
- `q_ed_find_bell` Auswahl [wenn nicht COUNT3(s) < 3]
  - „"That's three. There's a fourth."“
  - „"The Gull Stacks."“
- `q_ed_find_bell` Auswahl [wenn nicht COUNT3(s) < 3]
  - „"Who's Cody?"“ → +q_ed_cody_asked
  - „Wait.“ → +q_ed_cody_asked
- `q_ed_find_warm` Auswahl [wenn nicht COUNT3(s) < 3]
  - „"That's three. There's a fourth."“
  - „"The Gull Stacks."“
- `q_ed_find_warm` Auswahl [wenn nicht COUNT3(s) < 3]
  - „"Who's Cody?"“ → +q_ed_cody_asked
  - „Wait.“ → +q_ed_cody_asked
- `q_ed_find_organ` Auswahl [wenn nicht COUNT3(s) < 3]
  - „"That's three. There's a fourth."“
  - „"The Gull Stacks."“
- `q_ed_find_organ` Auswahl [wenn nicht COUNT3(s) < 3]
  - „"Who's Cody?"“ → +q_ed_cody_asked
  - „Wait.“ → +q_ed_cody_asked

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- set q_ed_trip — wenn KNOWS(s, k) (`q_ed_guess`)
- set q_ed_tday — wenn KNOWS(s, k) (`q_ed_guess`)
- set q_ed_look — wenn KNOWS(s, k) (`q_ed_guess`)
- Affection ed +1 (Worked out where a cross was) (`q_ed_guess`)
- set q_ed_wxday (`q_ed_rained_off`)
- set q_ed_look — wenn nicht V(s, "q_ed_look") === k (`q_ed_at_bell`)
- set q_ed_look — wenn nicht V(s, "q_ed_look") === k (`q_ed_at_warm`)
- set q_ed_look — wenn nicht V(s, "q_ed_look") === k (`q_ed_at_organ`)
- dangermap_tick bell (`q_ed_find_bell`)
- set q_ed_trip (`q_ed_find_bell`)
- set q_ed_look (`q_ed_find_bell`)
- Affection ed +2 (Found the bell under the sea) (`q_ed_find_bell`)
- set q_ed_trip — wenn nicht COUNT3(s) < 3 (`q_ed_find_bell`)
- set q_ed_tday — wenn nicht COUNT3(s) < 3 (`q_ed_find_bell`)
- set q_ed_look — wenn nicht COUNT3(s) < 3 (`q_ed_find_bell`)
- Rowan erfährt ed_x_q_brother („He has an older brother called Cody, who 'would have gone down' the chimney at the Gull S…“) — wenn nicht COUNT3(s) < 3 (`q_ed_find_bell`)
- dangermap_tick warm (`q_ed_find_warm`)
- set q_ed_trip (`q_ed_find_warm`)
- set q_ed_look (`q_ed_find_warm`)
- Affection ed +2 (Found the rock that's still warm) (`q_ed_find_warm`)
- set q_ed_trip — wenn nicht COUNT3(s) < 3 (`q_ed_find_warm`)
- set q_ed_tday — wenn nicht COUNT3(s) < 3 (`q_ed_find_warm`)
- set q_ed_look — wenn nicht COUNT3(s) < 3 (`q_ed_find_warm`)
- Rowan erfährt ed_x_q_brother („He has an older brother called Cody, who 'would have gone down' the chimney at the Gull S…“) — wenn nicht COUNT3(s) < 3 (`q_ed_find_warm`)
- dangermap_tick organ (`q_ed_find_organ`)
- set q_ed_trip (`q_ed_find_organ`)
- set q_ed_look (`q_ed_find_organ`)
- Affection ed +2 (Heard the organ) (`q_ed_find_organ`)
- set q_ed_trip — wenn nicht COUNT3(s) < 3 (`q_ed_find_organ`)
- set q_ed_tday — wenn nicht COUNT3(s) < 3 (`q_ed_find_organ`)
- set q_ed_look — wenn nicht COUNT3(s) < 3 (`q_ed_find_organ`)
- Rowan erfährt ed_x_q_brother („He has an older brother called Cody, who 'would have gone down' the chimney at the Gull S…“) — wenn nicht COUNT3(s) < 3 (`q_ed_find_organ`)

**Figuren (Anzahl Redezeilen):** ed (79)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_ed_cody_asked` → Logik in 71-q-ed.js
<!-- GEN:END -->
