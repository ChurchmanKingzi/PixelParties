---
id: q_inya_dusk
title: Under the Bunk III – Die Fütterungen in der Dämmerung
day: 10-70
time: "18:30"
block: Dämmerung
strand: side
duty: optional
thread: quest-inya
covers: [q_inya_dusk1, q_inya_dusk2, q_inya_dusk3, q_inya_dusk4, q_inya_dusk5, q_inya_dusk6, q_inya_greens_1, q_inya_greens_2, q_inya_greens_3, q_inya_greens_4, q_inya_vdusk, q_inya_vdusk1, q_inya_vdusk2, q_inya_vdusk3, q_inya_vdusk4, q_inya_vdusk5, q_inya_vdusk6, q_inya_dusk]
status: neu
---

# Under the Bunk III – Die Fütterungen in der Dämmerung

## Kurzfassung
Jeden Abend zwischen 18:30 und 20:30, wenn Rowan in den Commons ist, füttern er und Inya in Bungalow 3: Heu, Grünzeug, Wasser, dann still dasitzen. Jeder Besuch hat seinen eigenen Text (die Brotkruste, „What's eighty percent?“, Nathans halbe Karotte, Livvie platzt herein und „puts it down as no“, das Radio und die Hotelzimmer, die neun Kaninchen daheim, am sechsten Abend der Rücken an ihrem Bett). Verpasste Abende erzählt Inya beim nächsten Mal knapp („I'm not cross. I'm counting.“).

## Festgelegt
- Verheilt ist das Bein nach vier guten Fütterungen (ab der zweiten nur mit Hatties Heu); jede verpasste Dämmerung (fix() beim Aufwachen) kostet einen Tag; nicht gezählt werden Sperrtage, Tag 23 (Sturm über der Reihe, `umb_storm`) und Abende, an denen Inya laut Tagesplan nicht frei ist (Bucht-Woche nach der Cup-Liste). Läuft die Quest in diese Woche, sagt Inya bei der ersten Fütterung danach „He doesn't bow. That's why he's my favorite.“ (`q_inya_name_line`). Inyas Heu bis dahin hat sie unten aus einem Schober in Mulligan Fields gezogen, ohne zu fragen („Tomorrow you're asking her.“). Ohne Nathan (gefallen) ist die halbe Karotte einfach vom Mittag übrig. Gegen Hängen: spätestens nach sechs Besuchen oder neun Tagen ist das Bein fällig (`vars.q_inya_due`).
- Mitgebrachte Kräuter (STORY.hutch.use) bringen +1 und eine eigene Zeile (q_inya_greens_1–4); Inya benennt, was es ist (Löwenzahn oder Spitzwegerich, `STORY.hutch.kind`; die Wiese wechselt täglich).
- Ist das Bein fällig, sagt Inya es am letzten Abend an („Tomorrow the splint comes off … Dusk. Be here.“, oder der Wochentag, wenn sie morgen keine Zeit hat); der Kalender trägt dann „The splint“ (18:30), und „How's he doing?“ antwortet „Done healing.“ mit demselben Tag. Der Kalender „Dusk feeding“ überspringt Abende, an denen Inya laut Tagesplan anderswo ist (Bucht-Woche).
- Visitor: der Dank fürs Grünzeug wechselt reihum (vier Zeilen).
- Livvie ahnt seit dem dritten Abend etwas und hält dicht.
- Visitor (q_inya_vdusk1–6): dieselbe Pflege ohne Kanten, „Rowan“, je Abend genau eine Eigenheit (tief über der Kiste, Radio auf Rauschen, wartet, bis Rowan spricht, lehnt sich an ihn).

## Ton
Ruhig, wiederholend wie ein Ritual; Inyas Trockenheit wird von Abend zu Abend weicher, ohne dass sie es zugibt.

## Offene Fäden
- Mamas Bettwäsche-Runde (q_inya_rounds), das Bein (q_inya_leg).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (18, zusammen ~1815 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_inya_dusk1` — 71-q-inya.js:449 · ~212 Wörter
- `q_inya_dusk2` — 71-q-inya.js:469 · ~226 Wörter
- `q_inya_dusk3` — 71-q-inya.js:490 · ~282 Wörter
- `q_inya_dusk4` — 71-q-inya.js:514 · ~187 Wörter
- `q_inya_dusk5` — 71-q-inya.js:530 · ~206 Wörter
- `q_inya_dusk6` — 71-q-inya.js:548 · ~147 Wörter
- `q_inya_greens_1` — 71-q-inya.js · ~45 Wörter
- `q_inya_greens_2` — 71-q-inya.js · ~26 Wörter
- `q_inya_greens_3` — 71-q-inya.js · ~19 Wörter
- `q_inya_greens_4` — 71-q-inya.js · ~33 Wörter
- `q_inya_vdusk` — 71-q-inya.js:584 · ~11 Wörter
- `q_inya_vdusk1` — 71-q-inya.js · ~55 Wörter
- `q_inya_vdusk2` — 71-q-inya.js · ~52 Wörter
- `q_inya_vdusk3` — 71-q-inya.js · ~59 Wörter
- `q_inya_vdusk4` — 71-q-inya.js · ~35 Wörter
- `q_inya_vdusk5` — 71-q-inya.js · ~41 Wörter
- `q_inya_vdusk6` — 71-q-inya.js · ~44 Wörter
- `q_inya_dusk` — 71-q-inya.js:600 · ~135 Wörter

**Auslöser:**
- Ereignis `ev_q_inya_dusk` → `q_inya_dusk` 18:30–20:30, wiederholbar

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `q_inya_hay` ← `q_inya_hay` (Tag 10–63, „Under the Bunk – Heu von Hattie“)
- weiß `inya_x_colonel` („She keeps nine rabbits at home; the biggest is Colonel, a fifteen-pou…“) ← `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [wenn !(chat_inya_1 && chat_inya_2 && chat_inya_3 && chat_inya_x && (d…]; `date_inya` (Tag 5, „Das Date mit Inya“) [Option „"What are your rabbits called?"“ › wenn !KNOWS(s, "inya_x_col…]; Freetime inya [wenn nicht !!s.flags[SEEN(id, e)] › Option „"Rabbits really turn nine…]; Freetime inya [wenn nicht !!s.flags[SEEN(id, e)] › Option „"Which one's your favorit…]
- `inya_name_out` ← `cup_roster` (Tag 19, „KABOOM, Inya“); `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“) [wenn !(s.flags || {})[k]]; `cup_watch` (Tag 19, „Cup von außen“) [wenn !(s.flags || {})[k]]
- `q_inya_rounds_done` ← `q_inya_rounds` (Tag 10–70, „Under the Bunk – Mamas Bettwäsche-Runde“)

**Entscheidungen des Spielers:**
- `q_inya_dusk1` Auswahl [über q_inya_dusk › wenn !HOSTED(s) && Math.min(VIS(s), 6) === k]
  - „Lay the hay in the corner, the way she showed you.“
  - „Offer him the crust from breakfast in your pocket.“
  - „Put your greens on top of the hay.“ (nur wenn HU.herbs(s) > 0) → hutch_use 1; Affection inya +1 (Brought greens from the meadow)
- `q_inya_dusk2` Auswahl [über q_inya_dusk › wenn !HOSTED(s) && Math.min(VIS(s), 6) === k]
  - „"Hay."“ → Affection inya +2 (Asked about the rabbit, and remembered)
  - „"Greens?"“
  - „"Love?"“
- `q_inya_dusk3` Auswahl [über q_inya_dusk › wenn !HOSTED(s) && Math.min(VIS(s), 6) === k]
  - „Offer the rabbit the carrot.“
  - „Leave the carrot where it is and hold the crate.“
  - „Put your greens on top of the hay.“ (nur wenn HU.herbs(s) > 0) → hutch_use 1; Affection inya +1 (Brought greens from the meadow)
- `q_inya_dusk4` Auswahl [über q_inya_dusk › wenn !HOSTED(s) && Math.min(VIS(s), 6) === k]
  - „"Does the radio ever go off?"“ → Affection inya +1 (Asked about the radio and listened)
  - „Say nothing. Watch him.“
- `q_inya_dusk5` Auswahl [über q_inya_dusk › wenn !HOSTED(s) && Math.min(VIS(s), 6) === k]
  - „"Tell me about the nine at home."“ → Rowan erfährt inya_x_colonel („She keeps nine rabbits at home; the biggest is Colonel, a fifteen-pound Giant who sits on…“); Affection inya +1 (Asked about the rabbits at home)
  - „Hand her the tape without being asked.“
- `q_inya_vdusk` Auswahl [über q_inya_dusk › wenn Q.hosted(s, ID) && !(s.flags || {}).memories_back_inya › wenn HU.…]
  - „Put your greens on top of the hay.“ → hutch_use 1; Affection inya +1 (Brought greens from the meadow)
  - „Keep them for tomorrow.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- set q_inya_good — über q_inya_dusk › wenn !HOSTED(s) && Math.min(VIS(s), 6) === k (`q_inya_dusk1`)
- set q_inya_newmiss — über q_inya_dusk › wenn !HOSTED(s) && Math.min(VIS(s), 6) === k (`q_inya_dusk2`)
- set q_inya_good — über q_inya_dusk › wenn !HOSTED(s) && Math.min(VIS(s), 6) === k (`q_inya_dusk2`)
- set q_inya_newmiss — über q_inya_dusk › wenn !HOSTED(s) && Math.min(VIS(s), 6) === k (`q_inya_dusk3`)
- set q_inya_good — über q_inya_dusk › wenn !HOSTED(s) && Math.min(VIS(s), 6) === k (`q_inya_dusk3`)
- set q_inya_newmiss — über q_inya_dusk › wenn !HOSTED(s) && Math.min(VIS(s), 6) === k (`q_inya_dusk4`)
- set q_inya_good — über q_inya_dusk › wenn !HOSTED(s) && Math.min(VIS(s), 6) === k (`q_inya_dusk4`)
- set q_inya_newmiss — über q_inya_dusk › wenn !HOSTED(s) && Math.min(VIS(s), 6) === k (`q_inya_dusk5`)
- set q_inya_good — über q_inya_dusk › wenn !HOSTED(s) && Math.min(VIS(s), 6) === k (`q_inya_dusk5`)
- set q_inya_newmiss — über q_inya_dusk › wenn !HOSTED(s) && Math.min(VIS(s), 6) === k (`q_inya_dusk6`)
- set q_inya_good — über q_inya_dusk › wenn !HOSTED(s) && Math.min(VIS(s), 6) === k (`q_inya_dusk6`)
- hutch_use 1 — über q_inya_dusk › wenn !HOSTED(s) && Math.min(VIS(s), 6) === k › über q_inya_dusk2 › wenn HU.herbs(s) > 0 (`q_inya_greens_1`)
- Affection inya +1 (Brought greens from the meadow) — über q_inya_dusk › wenn !HOSTED(s) && Math.min(VIS(s), 6) === k › über q_inya_dusk2 › wenn HU.herbs(s) > 0 (`q_inya_greens_1`)
- hutch_use 1 — über q_inya_dusk › wenn !HOSTED(s) && Math.min(VIS(s), 6) === k › über q_inya_dusk4 › wenn HU.herbs(s) > 0 (`q_inya_greens_2`)
- Affection inya +1 (Brought greens from the meadow) — über q_inya_dusk › wenn !HOSTED(s) && Math.min(VIS(s), 6) === k › über q_inya_dusk4 › wenn HU.herbs(s) > 0 (`q_inya_greens_2`)
- hutch_use 1 — über q_inya_dusk › wenn !HOSTED(s) && Math.min(VIS(s), 6) === k › über q_inya_dusk5 › wenn HU.herbs(s) > 0 (`q_inya_greens_3`)
- Affection inya +1 (Brought greens from the meadow) — über q_inya_dusk › wenn !HOSTED(s) && Math.min(VIS(s), 6) === k › über q_inya_dusk5 › wenn HU.herbs(s) > 0 (`q_inya_greens_3`)
- hutch_use 1 — über q_inya_dusk › wenn !HOSTED(s) && Math.min(VIS(s), 6) === k › über q_inya_dusk6 › wenn HU.herbs(s) > 0 (`q_inya_greens_4`)
- Affection inya +1 (Brought greens from the meadow) — über q_inya_dusk › wenn !HOSTED(s) && Math.min(VIS(s), 6) === k › über q_inya_dusk6 › wenn HU.herbs(s) > 0 (`q_inya_greens_4`)
- set q_inya_newmiss — über q_inya_dusk › wenn Q.hosted(s, ID) && !(s.flags || {}).memories_back_inya (`q_inya_vdusk`)
- set q_inya_good — über q_inya_dusk › wenn Q.hosted(s, ID) && !(s.flags || {}).memories_back_inya (`q_inya_vdusk`)
- set q_inya_vis (`q_inya_dusk`)
- set q_inya_dusk_last (`q_inya_dusk`)
- +q_inya_name_line — wenn !HOSTED(s) && F("inya_name_out")(s) && s.day <= 26 (`q_inya_dusk`)
- +q_inya_sheets_alone — wenn { const d = V(s, "q_inya_sheets_day"); return !!d && d <= s.day && !(s.flags || {})["q_inya_sheets_done_… (`q_inya_dusk`)
- +q_inya_sheets_told — wenn { const d = V(s, "q_inya_sheets_day"); return !!d && d <= s.day && !(s.flags || {})["q_inya_sheets_done_… (`q_inya_dusk`)

**Figuren (Anzahl Redezeilen):** inya (50), livvie (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `inya_x_colonel` („She keeps nine rabbits at home; the biggest is Colonel, a fifteen-pou…“) → `date_inya` (Tag 5, „Das Date mit Inya“), Freetime inya
- `q_inya_sheets_told` → Logik in 71-q-inya.js
<!-- GEN:END -->
