---
id: q_livvie_start
title: Two Columns I – Der Brief am Postfenster
day: 24-52
time: "14:00"
block: Nachmittag / Campus Store
strand: side
duty: skippable
thread: quest-livvie
covers: [q_livvie_start, q_livvie_sheet]
status: neu
---

# Two Columns I – Der Brief am Postfenster

## Kurzfassung
Am Postfenster des Campus Store steht Livvie mit einem offenen Brief und geht nicht weiter. Ihre Mutter hat die Nachtschichten im Pflegeheim verloren, Danny lag zwei Nächte mit der Brust im Krankenhaus, der Vermieter will 800 Bucks bis zu einem festen Datum (Fährtag + 3, im Text als Datum genannt; OPEN O-244). Cati nennt die Fähre, die als letzte noch rechtzeitig ankommt. Livvie hat die Rechnung schon gemacht: „The column goes back to March. I've done the sum. I'll do it.“ Dann: „Have you got any work. Any at all. I'm not proud. I've not got room for proud.“ Cati sagt die Regel laut (zwei Coins je Buck, hundert Bucks je Kopf und Monat); Livvie: „The sum's fine. It's the door that's narrow.“ Später zeigt sie Rowan auf Nachfrage ihr Blatt (`q_livvie_sheet`): zwei Spalten mit Bleistiftlinie und unten die Spalte der Freundlichkeiten, als Pixel-Oberfläche.

## Festgelegt
- Start der Quest „Two Columns“ (70-quests.js) bei 50 Zuneigung zu Livvie, Tag 24–52 an einem Fährtag (Mi 14:00–17:00, Sa 09:30–17:00) im Campus Store, wenn Livvie dort am Postfenster steht. Nicht an Sperrtagen; der Fährtag des Endes ist die erste Fähre ab zehn Tagen später, höchstens Tag 62. `QUEST.begin`, Stufe 1, `STORY.columns.begin`.
- Fakten: `livvie_6` (Kilnworth, Mom Carol, Danny), `livvie_2` (ein Jahr Stipendium), `livvie_x_q_letter`; Livvie weiß `rowan_x_q_livvie_letter`.
- Das Blatt ist Livvies Papier in der Welt, kein Questlog: links HOME (was schon Bucks ist, Gideon, die Namen am Schalter, die Dose, was heute fehlen würde), rechts NEXT YEAR (März, jetzt, „IF TODAY“ rot durchgestrichen), unten jeder Name als Kästchen. Zeiger zeigt den Eintrag im Wortlaut, Klick hält ihn fest.
- Livvie nimmt Geld sofort an („Yes. Thank you.“), schreibt Geschenke in die Spalte der Freundlichkeiten, nie als Schuld.
- Gideons Tausch (O-251): Nimmt Livvie ihn an, dann nur für den Rest („For what won't fit under the names. Names first.“ bzw. nach Rowans Warnung „But the names go first, every one of them. He gets what's left.“); die Rechnung (`STORY.columns.plan`) schickt zuerst alles über die Namen, die Fährcrew tauscht auch bei offenem Gideon.
- Während der zehn Tage (Stufe 1) steckt Livvie Rowan keine kleinen Geschenke zu (O-249: Sperre `STORY.smallGift.pause` in 49c-small-gifts.js), und „How's next year coming?“ (talk_livvie_week2) antwortet in einer Quest-Fassung: vor der Fähre „Next year's lending to this year till the boat goes. Ask me after the boat.“, danach „Lighter than it was.“ bzw. „Not touched.“

## Ton
Livvie knapp und flach wie eine abgelesene Zahl, „Ta“, „I'd not“, „Mom“. Cati leise, sachlich, ohne Mitleid in der Stimme. Rowan denkt nur eine Zeile.

## Offene Fäden
- Die zehn Tage: Hinweise bei Tomi, Cati, Dex und Gideon; Mamas Dose (`q_livvie_tin`); Brant (`q_livvie_brant`); der Crystal Well (`q_livvie_well`); Essen (`q_livvie_faint`); Fährtag (`q_livvie_end`).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~674 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_livvie_start` — 71-q-livvie.js:187 · ~592 Wörter
- `q_livvie_sheet` — 71-q-livvie.js:234 · ~82 Wörter

**Auslöser:**
- Ereignis `ev_q_livvie_start` → `q_livvie_start` 09:30–17:00
- aufgerufen von `talkw_livvie_post_placement` in Freetime livvie
- aufgerufen von `talkw_livvie_evening1` in Freetime livvie
- aufgerufen von `talkw_livvie_day2` in Freetime livvie
- aufgerufen von `talkw_livvie_day2@job_board` in Freetime livvie
- aufgerufen von `talkw_livvie_day2@cafeteria` in Freetime livvie
- aufgerufen von `talkw_livvie_day2@gym` in Freetime livvie
- aufgerufen von `talkw_livvie_day2@commons_beach` in Freetime livvie
- aufgerufen von `talkw_livvie_day2@commons_kitchen` in Freetime livvie
- aufgerufen von `talkw_livvie_classes` in Freetime livvie
- aufgerufen von `talkw_livvie_club_fair` in Freetime livvie
- aufgerufen von `talkw_livvie_bonfire` in Freetime livvie
- aufgerufen von `talkw_livvie_town` in Freetime livvie
- aufgerufen von `talkw_livvie_beach` in Freetime livvie
- aufgerufen von `talkw_livvie_week2` in Freetime livvie
- aufgerufen von `talkw_livvie_tod` in Freetime livvie
- aufgerufen von `talkw_lw_terr` in Freetime lw
- aufgerufen von `talkw_lw_shift_ferry` in Freetime lw
- aufgerufen von `talkw_lw_shift_nets` in Freetime lw
- aufgerufen von `talkw_lw_shift_grounds` in Freetime lw
- aufgerufen von `talkw_lw_shift_card_shop` in Freetime lw
- aufgerufen von `talkw_lw_shift_pawn_sort` in Freetime lw
- aufgerufen von `talkw_lw_shift_spa` in Freetime lw
- aufgerufen von `talkw_lw_shift_playtest` in Freetime lw
- aufgerufen von `talkw_lw_shift_stream_crew` in Freetime lw
- … und 11 weitere

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- weiß `livvie_2` („She is here on a one-year scholarship and has to find next year's tui…“) ← `meet_livvie` (Tag 1, „Livvie zählt Zimtschnecken“) [wenn nicht chat_livvie_1 && chat_livvie_2 && chat_livvie_3 && chat_li…]; `meet_livvie` (Tag 1, „Livvie zählt Zimtschnecken“) [wenn nicht isle_livvie_done › Option „"What'll you do with the twenty…]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [Option „"Why pencil?"“]; Freetime livvie [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn ni…]

**Entscheidungen des Spielers:**
- `q_livvie_start` Auswahl
  - „"Livvie? What's happened?"“
  - „"Bad news from home?"“
  - „Wait until she turns round.“
- `q_livvie_start` Auswahl
  - „"I'll find you work."“
  - „"Let me help with the money."“
  - „"Is there anything else? Not money."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- set q_livvie_d0 (`q_livvie_start`)
- set q_livvie_ferry (`q_livvie_start`)
- set q_livvie_paid_to (`q_livvie_start`)
- lcol_begin  (`q_livvie_start`)
- Rowan erfährt livvie_6 („She has a little brother, Danny, who is nine and sends her drawings of her cards.“), livvie_2 („She is here on a one-year scholarship and has to find next year's tuition herself.“), livvie_x_q_letter („A letter from home in her first term: her mom lost the night shifts at the care home, Dan…“) (`q_livvie_start`)
- livvie erfährt von Rowan rowan_x_q_livvie_letter („He was at the Campus Store post window when Livvie read the letter about her mom's rent, …“) (`q_livvie_start`)
- Notiz livvie: „A letter from home: her mom lost her night shifts, Danny was in hospital, and the landlor…“ (`q_livvie_start`)
- Notiz cati: „Said the rule out loud for Livvie at the window: two coins a Buck going out, a hundred Bu…“ (`q_livvie_start`)
- +q_livvie_sheet_seen (`q_livvie_sheet`)
- Rowan erfährt livvie_x_q_kind_column („Along the bottom of her sheet she keeps a strip of names: everybody who gave her somethin…“) (`q_livvie_sheet`)

**Figuren (Anzahl Redezeilen):** livvie (16), cati (4)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `livvie_2` („She is here on a one-year scholarship and has to find next year's tui…“) → `meet_livvie` (Tag 1, „Livvie zählt Zimtschnecken“), Freetime livvie
<!-- GEN:END -->
