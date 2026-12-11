---
id: q_nathan_start
title: The Evidence I – Eine Seite mit einem Wort
day: 13-25
time: "21:00"
block: Abend
strand: side
duty: skippable
thread: quest-nathan
covers: [q_nathan_start, q_nathan_check]
status: neu
---

# The Evidence I – Eine Seite mit einem Wort

## Kurzfassung
Abends in Bungalow 7 oder auf seiner Veranda schlägt Nathan eine neue Seite auf: „CRADS“ (gemeint: CARDS). Bei den Commons-Erstsemestern verschwinden Karten, er weiß, dass es Brant Kessler ist, und will es endlich aufgeschrieben haben statt nur gewusst. Er nennt, wen er schon vergeblich gefragt hat, und bittet Rowan zu fragen, weil ihm die Leute etwas erzählen; er selbst merkt sich alles. Später erinnert „How's the case?“ an offene Spuren und an den Freitag.

## Festgelegt
- Start der Quest (Rahmen 70-quests.js): 50 Zuneigung, Tag 13–25, 21:00–23:00 in Bungalow 7 oder auf der Row, solange Nathan zu Hause wach ist. `QUEST.begin`, Stufe 1.
- Frist: Brant holt jeden Freitag mittags eine Seite aus Tomis Binder. Der Fall läuft bis zum nächsten Freitag mit mindestens zwei Tagen Luft (`vars.q_nathan_due`); danach fehlt eine Seite mehr (`q_nathan_page_lost`), die Quest geht weiter.
- Nathans Ausgangslage, ab hier Kanon: Trixies bester Moth ist weg, Tomis Binder verliert jede Woche eine Seite, er selbst hat in Woche zwei zwei Rares verloren. Trixie ist vor ihm „in einen Busch“ geflohen, Ed wurde rot, Sammy hat ihm „ein Gedicht“ aufgesagt, Hedda hat eine Petition, Dex sagt „depends who's asking“.
- Rowan weiß danach `nathan_x_case_cards` und `brant_1`. Die Szene sagt nichts über Nathans Schreibweise; Rowan kommentiert „CRADS“ nicht (`nathan_8` bleibt dem leisen Satz beim Ordnen vorbehalten).
- „Then we write it down“ (+2): Nathan schreibt WE oben auf die Seite.
- `q_nathan_check` (Gesprächsoption bei Nathan, solange die Quest läuft): Zahl der Spuren, eine offene Spur in Nathans Worten, Tage bis Freitag; ab zwei Spuren das Angebot, jetzt zu ordnen. Ab Stufe 2 erinnert er an den gewählten Weg (Tavitas Runden, Bex' Sendetage, Terraces mittags, Kalender).

## Ton
Leise für Nathan, was immer noch laut ist. Ernst unter der Lautstärke; die Aliens sind der letzte Witz, bevor es ernst wird.

## Offene Fäden
- Die Spuren (Karte q_nathan_leads) und das Ordnen (q_nathan_order).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~963 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_nathan_start` — 71-q-nathan.js:129 · ~634 Wörter
- `q_nathan_check` — 71-q-nathan.js:356 · ~329 Wörter

**Auslöser:**
- Ereignis `ev_q_nathan_start` → `q_nathan_start` 21:00–23:00
- Ereignis `ev_q_nathan_start_porch` → `q_nathan_start` 21:00–23:00
- aufgerufen von `talkw_nathan_post_placement` in Freetime nathan
- aufgerufen von `talkw_nathan_evening1` in Freetime nathan
- aufgerufen von `talkw_nathan_day2` in Freetime nathan
- aufgerufen von `talkw_nathan_day2@commons_room` in Freetime nathan
- aufgerufen von `talkw_nathan_day2@cafeteria` in Freetime nathan
- aufgerufen von `talkw_nathan_day2@gym` in Freetime nathan
- aufgerufen von `talkw_nathan_day2@commons_beach` in Freetime nathan
- aufgerufen von `talkw_nathan_day2@commons_kitchen` in Freetime nathan
- aufgerufen von `talkw_nathan_day2@bonfire_pit` in Freetime nathan
- aufgerufen von `talkw_nathan_classes` in Freetime nathan
- aufgerufen von `talkw_nathan_club_fair` in Freetime nathan
- aufgerufen von `talkw_nathan_bonfire` in Freetime nathan
- aufgerufen von `talkw_nathan_town` in Freetime nathan
- aufgerufen von `talkw_nathan_beach` in Freetime nathan
- aufgerufen von `talkw_nathan_week2` in Freetime nathan
- aufgerufen von `talkw_nathan_tod` in Freetime nathan
- aufgerufen von `talkw_eve_nathan_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_nathan_evening1` in Freetime eve
- aufgerufen von `talkw_eve_nathan_day2` in Freetime eve
- aufgerufen von `talkw_eve_nathan_classes` in Freetime eve
- aufgerufen von `talkw_eve_nathan_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_nathan_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_nathan_town` in Freetime eve
- … und 3 weitere

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- weiß `nathan_6` („He believes in aliens, bigfoot and a secret fourth major, and has a n…“) ← `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) [Option „"That notebook. Evidence of what?"“ › wenn !chat_nathan_3]; Freetime nathan [wenn s.minutes >= 600 && ODD(s)]; Freetime nathan [wenn nicht !!s.flags[k] › wenn !!s.flags[k] › Option „"What's in the …]; Freetime nathan [wenn nicht !!s.flags[k] › wenn nicht f.every(g => g(s)) › Option „"Sh…]; +2
- `q_nathan_aired` ← `q_nathan_ways` (Tag 13–25, „The Evidence IV – Tavita, Bex oder die Charter“)
- `q_nathan_bex_booked` ← `q_nathan_ways` (Tag 13–25, „The Evidence IV – Tavita, Bex oder die Charter“)
- `q_nathan_challenged` ← `q_nathan_ways` (Tag 13–25, „The Evidence IV – Tavita, Bex oder die Charter“)
- `q_nathan_mama` ← `q_nathan_leads` (Tag 13–25, „The Evidence II – Wer was verloren hat“)
- `q_nathan_tavita_given` ← `q_nathan_ways` (Tag 13–25, „The Evidence IV – Tavita, Bex oder die Charter“)

**Entscheidungen des Spielers:**
- `q_nathan_start` Auswahl
  - „"Go on. I'm listening."“ → Affection nathan +1 (Listened to the notebook)
  - „"Is this the fourth major again?"“ (nur wenn KNOWS(s, "nathan_6"))
  - „Wait for him to get there on his own.“
- `q_nathan_start` Auswahl
  - „"Then we write it down. All of it."“ → Affection nathan +2 (Said 'we' about the case)
  - „"Why not just tell Tavita?"“
  - „"Nathan, nobody's going to read that."“ → Affection nathan -1 (Said nobody would read it)
- `q_nathan_check` Auswahl [wenn RUN(s) && n.indexOf(STG(s)) >= 0]
  - „"Let's sit down and put it in order."“
  - „"Not yet. A bit more first."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- set q_nathan_due (`q_nathan_start`)
- casebook rares (`q_nathan_start`)
- Rowan erfährt nathan_x_case_cards („In his third week or later he opened a case in the evidence notebook, one word on a new p…“), brant_1 („He takes cards from Commons first-years and calls it a loan.“) (`q_nathan_start`)
- Notiz nathan: „Opened a case in his notebook: cards vanishing from Commons first-years. He's sure it's B…“ (`q_nathan_start`)

**Figuren (Anzahl Redezeilen):** nathan (45)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
