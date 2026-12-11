---
id: q_mikoto_column
title: Name a Set III – Alle spielen sie schon
day: 9-78
time: "11:00"
block: frei
strand: side
duty: skippable
thread: quest-mikoto
covers: [q_mikoto_column, q_mikoto_why]
status: neu
---

# Name a Set III – Alle spielen sie schon

## Kurzfassung
Mikoto vergleicht die Kartenspalte mit der vierten Spalte: Jede genannte Karte steckt im Set, niemand wusste es, und auch sein eigener Skeleton Necromancer ist darin. Er weiß jetzt den Namen und sagt ihn nicht, weil er ihn sonst zweimal sagen müsste. Er bittet Rowan, ihm in 2B beim Proben zuzuhören. Dazu, solange die Quest läuft und Rowan Friend ist: „Why the nicknames? Really?“ – Mikoto erzählt von seiner Gesichtsblindheit.

## Festgelegt
- Auslöser: zehnte Zeile beim Bringen, „enough“ ab fünf Zeilen, oder von selbst ab Tag Start+6, wo Mikoto laut Tagesplan der Karte gerade steht (STORY.talkHelp.place; werktags Design Lab 11–14, Tor 14–18, Quad 18–21). Offene Antworten werden dabei eingetragen; hat er weniger als drei, hat er selbst gefragt, die zwei, bei denen er sich traut: Bee-chan und Ebi, sonst Nate-kun (Gefallene und der Wirt nicht; „I laughed at both of them. They stayed.“).
- Fakt `mikoto_x_everyone_plays_it`. Mit `mikoto_gave_dog` fragt er, ob der Loyal Bone Dog „has been good“ (er ist auch im Set).
- Stufe 2; Proben über „Want to run it? I'll listen.“ (q_mikoto_rehearse).
- q_mikoto_why (Bibel `mikoto_e2`, hier im Rahmen der Quest gebaut, OPEN O-144): Rowan erfährt `mikoto_x_faceblind`. Versprechen „I won't. And I'll say my name when I walk up.“ (+3) oder „Not even her.“ (+2) setzt `q_mikoto_secret_kept`; nur damit gibt es in der Probe das Stift-Signal.

## Ton
Ein leiser Fund. Mikoto staunt mehr, als er sich fürchtet; das Geheimnis kommt ohne Kichern.

## Offene Fäden
- Proben (q_mikoto_rehearse) und Vortrag (q_mikoto_pitch).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~491 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_mikoto_column` — 71-q-mikoto.js:294 · ~309 Wörter
- `q_mikoto_why` — 71-q-mikoto.js:330 · ~182 Wörter

**Auslöser:**
- Ereignis `ev_q_mikoto_column` → `q_mikoto_column` 11:00–21:00, wiederholbar
- aufgerufen von `q_mikoto_bring` in `q_mikoto_asks` (Tag 8–78, „Name a Set II – Zehn Antworten“)
- aufgerufen von `q_mikoto_check` in `q_mikoto_asks` (Tag 8–78, „Name a Set II – Zehn Antworten“)
- aufgerufen von `talkw_mikoto_post_placement` in Freetime mikoto
- aufgerufen von `talkw_mikoto_evening1` in Freetime mikoto
- aufgerufen von `talkw_mikoto_day2` in Freetime mikoto
- aufgerufen von `talkw_mikoto_day2@design_lab` in Freetime mikoto
- aufgerufen von `talkw_mikoto_day2@main_gate` in Freetime mikoto
- aufgerufen von `talkw_mikoto_day2@rare_lobby` in Freetime mikoto
- aufgerufen von `talkw_mikoto_classes` in Freetime mikoto
- aufgerufen von `talkw_mikoto_club_fair` in Freetime mikoto
- aufgerufen von `talkw_mikoto_bonfire` in Freetime mikoto
- aufgerufen von `talkw_mikoto_town` in Freetime mikoto
- aufgerufen von `talkw_mikoto_beach` in Freetime mikoto
- aufgerufen von `talkw_mikoto_week2` in Freetime mikoto
- aufgerufen von `talkw_eve_mikoto_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_mikoto_evening1` in Freetime eve
- aufgerufen von `talkw_eve_mikoto_day2` in Freetime eve
- aufgerufen von `talkw_eve_mikoto_classes` in Freetime eve
- aufgerufen von `talkw_eve_mikoto_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_mikoto_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_mikoto_town` in Freetime eve
- aufgerufen von `talkw_eve_mikoto_beach` in Freetime eve
- aufgerufen von `talkw_eve_mikoto_week2` in Freetime eve

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `mikoto_gave_dog` ← `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [über ferry_mikoto › wenn met_mikoto › Option „"Sure, let's play. I'd …]
- `mikoto_rowrow` ← `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht met_mikoto › Option „"Sure. Row-Row is fine."“]; `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht met_mikoto › Option „"What happens if I say no?"“]; `q_mikoto_pitch` (Tag 18–79, „Name a Set V – All on One Table“) [wenn !(s.flags || {})[k] › Option „"Row-Row. Write it."“]; Freetime mikoto [wenn nicht !!(s.flags || {})[k] › wenn nicht !(s.flags || {})["met_" …]

**Entscheidungen des Spielers:**
- `q_mikoto_column` Auswahl
  - „"So you know what it's called."“
  - „"Which one are you going to pick?"“
- `q_mikoto_column` Auswahl
  - „"Whenever you want. Just ask."“ → Affection mikoto +1 (Said he'd listen whenever)
  - „"Second row. I'll be there."“ → Affection mikoto +1 (Said which seat)
- `q_mikoto_why` Auswahl [Option „"Not even Trixie knows?"“]
  - „"Not even her."“ → +q_mikoto_secret_kept; Affection mikoto +2 (Promised not to tell, not even Trixie)
  - „"She'd be kind about it."“
- `q_mikoto_why` Auswahl
  - „"I won't. And I'll say my name when I walk up."“ → +q_mikoto_secret_kept; Affection mikoto +3 (Kept the face thing to myself)
  - „"Not even Trixie knows?"“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- setname_bring  (`q_mikoto_column`)
- setname_self_pick  — wenn SN.count(s) < 3 (`q_mikoto_column`)
- Rowan erfährt mikoto_x_everyone_plays_it („From the answers Rowan brought him he worked out that nearly everyone already plays cards…“) (`q_mikoto_column`)
- Notiz mikoto: „Worked out from the answers Rowan brought that nearly everyone already plays cards from t…“ (`q_mikoto_column`)
- Rowan erfährt mikoto_x_faceblind („He is mildly face-blind: he knows people by their voices, the way they walk and their sho…“) (`q_mikoto_why`)
- Notiz mikoto: „Told Rowan why the nicknames: he doesn't see faces properly, and a name he made is the pe…“ (`q_mikoto_why`)

**Figuren (Anzahl Redezeilen):** mikoto (23)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_mikoto_secret_kept` → `q_mikoto_rehearse` (Tag 9–78, „Name a Set IV – Proben in 2B“)
<!-- GEN:END -->
