---
id: q_tobias_start
title: Keeley I – Ein Brief mit zwei Poststempeln
day: 10-60
time: "14:00"
block: Werktagnachmittag / Haupttor vor dem Campus Store
strand: side
duty: skippable
thread: quest-tobias
covers: [q_tobias_start, q_tobias_cufflinks]
status: neu
---

# Keeley I – Ein Brief mit zwei Poststempeln

## Kurzfassung
Cati bringt Tobias einen weitergeleiteten Brief. Keeley schreibt von allem und fragt um nichts; zwischen den Zeilen eine Klassenfahrt nach Harlow für 45 Bucks, „not bothered anyway“. Tobias denkt an Ashtons Manschettenknöpfe. Rowan sagt „It has to be clean.“, bietet Geld an (abgelehnt, als Darlehen zehn) oder schweigt; dann liegen die Knöpfe am nächsten Tag wieder auf Ashtons Kissen. Tobias nennt den Namen seiner Schwester und plant ehrliche Schichten.

## Festgelegt
- Start (70-quests.js): Zuneigung 50, `tobias_e2_done`, Werktag ab Tag 10, 14:00–16:45 auf der Karte am Haupttor, nicht an Sperrtagen (18, 19, 20, 23, 26, 27, 29, 33, 40, 47–49, 52, 54, 60, 61, 66).
- Termine aus dem Starttag d0 (`PLAN_DAYS`, O-303): erste Schicht am ersten freien Wochenende bis 14 Tage danach: Samstag A (Fähre, Ox) und Sonntag B = A+1 (Netze); ist nur der Sonntag frei, die Sonntagsfassung (`q_tobias_sun`, A = B: Netze, dann Flicken auf dem Netzgrün). Stand Mittwoch SW (Ersatz Freitag SF), Post Montag P acht Tage nach den Netzen (gesperrt: Dienstag; Ersatz der Tag danach). Start nur, wenn der ganze Plan aufgeht; damit jeder Werktag ab 10 außer den Sperrtagen. Tobias nennt Tage ab sieben Tagen Abstand „Wednesday week“, ab vierzehn „Tuesday fortnight“. Schweigen-Weg: Läge die erste Schicht schon am Tag nach dem Start (Freitag), rückt der Plan aufs nächste freie Wochenende danach (`REPLAN_SILENT`); die Manschettenknöpfe kommen in jeder Stufe, solange Rowan sie nicht gehört hat.
- Ziel 100 SC = 50 Bucks am Schalter (Catis Kurs 2:1); 40 hat er diesen Monat schon geschickt, die Post nimmt höchstens hundert Bucks im Monat (plot.CANON.money). Darlehen 10 SC (`q_tobias_loan`), zurück bei der Post oder, wenn sie ohne Rowan lief, beim nächsten Ansprechen (`q_tobias_owed`, `q_tobias_loan_back`).
- Keeleys Name (`tobias_x_q_keeley`), Klassenfahrt nach Harlow im Mai; Schweigen-Weg: `tobias_x_q_cufflinks` („I never. Couldn't. Her name's on everything I nick, ain't it.“). Nie das Wort „Liste“.

## Ton
Tobias liest zweimal und sagt wenig. Cati laut und warm, dann weg. Keine Rührung ausbuchstabiert.

## Offene Fäden
- Die Termine `q_tobias_A`, `q_tobias_B`, `q_tobias_sun`, `q_tobias_SW`, `q_tobias_P`.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~1044 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_tobias_start` — 71-q-tobias.js:290 · ~735 Wörter
- `q_tobias_cufflinks` — 71-q-tobias.js:342 · ~309 Wörter

**Auslöser:**
- Ereignis `ev_q_tobias_start` → `q_tobias_start` 14:00–16:45
- Ereignis `ev_q_tobias_cufflinks` → `q_tobias_cufflinks` 07:00–22:00
- aufgerufen von `talkw_tobias_post_placement` in Freetime tobias
- aufgerufen von `talkw_tobias_evening1` in Freetime tobias
- aufgerufen von `talkw_tobias_day2` in Freetime tobias
- aufgerufen von `talkw_tobias_day2@quad` in Freetime tobias
- aufgerufen von `talkw_tobias_day2@cafeteria` in Freetime tobias
- aufgerufen von `talkw_tobias_day2@gym` in Freetime tobias
- aufgerufen von `talkw_tobias_day2@boathouse` in Freetime tobias
- aufgerufen von `talkw_tobias_day2@harbor` in Freetime tobias
- aufgerufen von `talkw_tobias_day2@commons_beach` in Freetime tobias
- aufgerufen von `talkw_tobias_classes` in Freetime tobias
- aufgerufen von `talkw_tobias_club_fair` in Freetime tobias
- aufgerufen von `talkw_tobias_bonfire` in Freetime tobias
- aufgerufen von `talkw_tobias_town` in Freetime tobias
- aufgerufen von `talkw_tobias_beach` in Freetime tobias
- aufgerufen von `talkw_tobias_week2` in Freetime tobias
- aufgerufen von `talkw_tobias_tod` in Freetime tobias
- aufgerufen von `talkw_eve_tobias_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_tobias_evening1` in Freetime eve
- aufgerufen von `talkw_eve_tobias_day2` in Freetime eve
- aufgerufen von `talkw_eve_tobias_classes` in Freetime eve
- aufgerufen von `talkw_eve_tobias_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_tobias_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_tobias_town` in Freetime eve
- … und 3 weitere

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- `q_tobias_start` Auswahl [Option „"I've got some coins. Let me help."“]
  - „"A loan, then. Ten. You pay me back."“ (nur wenn (s.coins || 0) >= n) → set q_tobias_loan; Affection tobias +1 (A loan without a speech)
  - „"Fair enough."“
- `q_tobias_start` Auswahl
  - „"It has to be clean."“ → set q_tobias_way; Rowan erfährt tobias_x_q_clean („Money for Keeley has to be clean, so that she can ask where it came from; for her he work…“); Affection tobias +2 (Said it has to be clean)
  - „"I've got some coins. Let me help."“ → set q_tobias_way; Rowan erfährt tobias_x_q_clean („Money for Keeley has to be clean, so that she can ask where it came from; for her he work…“)
  - „Say nothing.“ → set q_tobias_way
- `q_tobias_start` Auswahl
  - „"Seven, Saturday. I'll be there."“ (nur wenn !f(s)) → Affection tobias +1 (Said he'd come)
  - „"Eight, Sunday. I'll be there."“ (nur wenn !!D(s, "sun")) → Affection tobias +1 (Said he'd come)
  - „"You'll have it in time for the post."“
  - „Nod.“
- `q_tobias_cufflinks` Auswahl [wenn nicht STG(s) > 0]
  - „"Seven, Saturday. I'll be there."“ (nur wenn !f(s)) → Affection tobias +1 (Said he'd come)
  - „"Eight, Sunday. I'll be there."“ (nur wenn !!D(s, "sun")) → Affection tobias +1 (Said he'd come)
  - „"You'll have it in time for the post."“
  - „Nod.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt tobias_x_q_keeley („His sister is called Keeley. She writes every other Sunday about everything except what s…“), tobias_8 („He sends money every month to a younger sister who is still in the system.“), tobias_x_sister_sixteen („His sister is sixteen, still in Saltgate, and sharper than he is.“) (`q_tobias_start`)
- Affection tobias +2 (Told you her name) (`q_tobias_start`)
- Notiz tobias: „His sister is called Keeley. Sixteen, writes every other Sunday, never bothered about any…“ (`q_tobias_start`)
- +q_tobias_plan_told (`q_tobias_start`)
- Rowan erfährt tobias_x_q_keeley („His sister is called Keeley. She writes every other Sunday about everything except what s…“), tobias_x_q_cufflinks („He went up for the cufflinks off the terrace wall for Keeley's school trip and put them b…“), tobias_8 („He sends money every month to a younger sister who is still in the system.“), tobias_x_sister_sixteen („His sister is sixteen, still in Saltgate, and sharper than he is.“) (`q_tobias_cufflinks`)
- Affection tobias +2 (Heard about the cufflinks) (`q_tobias_cufflinks`)
- Notiz tobias: „His sister is called Keeley. He went up for Ashton's cufflinks for her school trip and pu…“ (`q_tobias_cufflinks`)
- +q_tobias_cuff (`q_tobias_cufflinks`)
- +q_tobias_plan_told — wenn nicht STG(s) > 0 (`q_tobias_cufflinks`)
- +q_tobias_missed1_told — wenn STG(s) > 0 (`q_tobias_cufflinks`)

**Figuren (Anzahl Redezeilen):** tobias (28), cati (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_tobias_cuff` → Logik in 71-q-tobias.js
- `q_tobias_missed1_told` → `q_tobias_ferry` (Tag 12–66, „Keeley II – Fähre und Fischmarkt“)
<!-- GEN:END -->
