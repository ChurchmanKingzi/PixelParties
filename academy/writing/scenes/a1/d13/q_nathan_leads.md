---
id: q_nathan_leads
title: The Evidence II – Wer was verloren hat
day: 13-25
time: "08:00"
block: frei
strand: side
duty: optional
thread: quest-nathan
covers: [q_nathan_l_trixie, q_nathan_l_ed, q_nathan_l_sammy, q_nathan_l_hedda, q_nathan_l_tomi, q_nathan_l_dex, q_nathan_l_mama, q_nathan_l_gideon]
status: neu
---

# The Evidence II – Wer was verloren hat

## Kurzfassung
Solange der Fall offen ist, kann Rowan acht Leute fragen, jeweils als Gesprächsoption bei der Figur, wo immer sie gerade steht. Wer leise und mit Respekt fragt, bekommt die ganze Geschichte; wer drängt, nur einen Teil. Die Spuren widersprechen sich teilweise (Trixies „Leihgabe“ gegen Dex' Verkaufsversuch, Sammys „Dunkelheit“ ohne Tag und Ort, Eds zurückgekehrte Karte), erst zusammen ergeben sie das Muster: Terraces, mittags, Goldkette, „a loan“.

## Festgelegt
- **Trixie** (`moth`): Ihr Foil „Motharch Squire“ heißt Sir Dusty, ging an einem Mittwoch mittags auf den Terraces „on loan“ an einen Jungen mit Goldkette. Sie hat Nathan nichts gesagt, weil er schreien würde. Fakt `trixie_x_moth_loan`.
- **Ed** (`ed`): hat seine beste Karte gegen eine „goldene“ Kette getauscht (Messing, grüner Hals). Vier Tage später lag die Karte in einer Hülle auf seinem Kissen; niemand bekennt sich (Kanon `tobias_6`, Rowan lernt ihn hier, ohne Tobias zu verdächtigen). Fakt `ed_x_chain_trade`.
- **Sammy** (`sammy`): sagt „taken by the dark“. Erkennt Rowan es als Satz und fragt nach der Wahrheit, sagt er in seiner eigenen Stimme: Brant hat ihn in der zweiten Woche auf den Terraces um seine Rare „getauscht“ (drei Commons, Hand auf der Schulter), und er hat „thank you“ gesagt (Bibel AGENDA Tag 8/12) → Zeile berichtigt (`fix`), +2. Er bittet, dass Nathan es nirgends vorliest. Nur „the dark“ (ohne Tag und Ort) ist eine schwache Zeile. „Okay, Samuel“ kostet −2. Fakt `sammy_x_traded_out`.
- **Hedda** (`hedda`): Petition „End the Terraces Tax“ mit Daten; zwei Unterschriften (ihre und Trixies Biene). Unterschreibt Rowan (`q_nathan_hedda_signed`, +2), sind es drei. Fakt `hedda_x_terraces_petition`.
- **Tomi** (`tomi`): zeigt die abgerissenen Seiten (eine je Freitag seit Schulbeginn) nur gegen Bezahlung: Nathans Schuld (Option „Nathan's tab“, 9 Smug Coins; „It was six, and then he bet on himself again“; `q_nathan_tomi_paid`) oder den Tipp, dass Heddas Petition jetzt drei Unterschriften hat. „I'm not saying a name. I'm saying a chain.“ Er verrät, dass „die Kette“ oben im Tower Schulden hat (`q_nathan_gid_lead`). Steht Sammys Zeile noch als „the dark“ im Heft, berichtigt er sie: Er hat den Tausch zwei Tische weiter gesehen und nichts gesagt (Kanon: seine Wunde; `q_nathan_tomi_saw`). Fakt `tomi_x_binder_gaps`.
- **Dex** (`dex`): sagt nur mit ehrlichem Grund etwas. Mit dem Grund „die Erstsemester bekommen ihre Karten zurück“: Ein Junge mit Goldkette wollte ihm Sir Dusty mit TRIXIE auf der Hülle verkaufen; Dex kauft keine Karten mit fremdem Namen und führt keine Konten („somebody up in the Tower does“, `q_nathan_gid_lead`). Kommt Rowan als Käufer, schließt sich die Spur (`q_nathan_dex_shut`). Fakt `dex_x_refused_moth`.
- **Mama Odalys** (`q_nathan_mama`): kein Beweis, nur „He was a scared boy once. Mind how you go.“ Sie stellt Brant manche Sonntage einen Teller hin. Nur mit diesem Satz gibt es am Ende die leise Rückgabe. Fakt `odalys_x_brant_scared`.
- **Gideon** (`gideon`, erst nach Tomis oder Dex' Hinweis und ab Tag 15): hält zwei Schuldscheine von Brant, „useful to be owed“, wofür bleibt verborgen. Rowan kann Diskretion versprechen (`q_nathan_gid_promise`, +1). Fakt `gideon_x_brant_iou`.
- Jede Spur kostet ausdrücklich zehn bis fünfzehn Minuten; zusammen mit den Wegen zu den Figuren passt nicht alles in die Tage bis Freitag.

## Ton
Klein und menschlich: Jeder hat einen eigenen Grund, sich zu schämen oder zu schweigen. Rowan ist der, dem man es erzählt.

## Offene Fäden
- Was in die Zeilen kommt, ordnen Rowan und Nathan in q_nathan_order.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (8, zusammen ~1253 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_nathan_l_trixie` — 71-q-nathan.js:177 · ~189 Wörter
- `q_nathan_l_ed` — 71-q-nathan.js:199 · ~144 Wörter
- `q_nathan_l_sammy` — 71-q-nathan.js:219 · ~152 Wörter
- `q_nathan_l_hedda` — 71-q-nathan.js:241 · ~186 Wörter
- `q_nathan_l_tomi` — 71-q-nathan.js:263 · ~243 Wörter
- `q_nathan_l_dex` — 71-q-nathan.js:295 · ~163 Wörter
- `q_nathan_l_mama` — 71-q-nathan.js:317 · ~73 Wörter
- `q_nathan_l_gideon` — 71-q-nathan.js:329 · ~103 Wörter

**Auslöser:**
- aufgerufen von `talkw_trixie_post_placement` in Freetime trixie
- aufgerufen von `talkw_trixie_evening1` in Freetime trixie
- aufgerufen von `talkw_trixie_day2` in Freetime trixie
- aufgerufen von `talkw_trixie_day2@infirmary` in Freetime trixie
- aufgerufen von `talkw_trixie_day2@cafeteria` in Freetime trixie
- aufgerufen von `talkw_trixie_day2@gym` in Freetime trixie
- aufgerufen von `talkw_trixie_day2@greenhouse` in Freetime trixie
- aufgerufen von `talkw_trixie_day2@commons_beach` in Freetime trixie
- aufgerufen von `talkw_trixie_classes` in Freetime trixie
- aufgerufen von `talkw_trixie_club_fair` in Freetime trixie
- aufgerufen von `talkw_trixie_bonfire` in Freetime trixie
- aufgerufen von `talkw_trixie_town` in Freetime trixie
- aufgerufen von `talkw_trixie_beach` in Freetime trixie
- aufgerufen von `talkw_trixie_week2` in Freetime trixie
- aufgerufen von `talkw_trixie_tod` in Freetime trixie
- aufgerufen von `talkw_eve_trixie_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_trixie_evening1` in Freetime eve
- aufgerufen von `talkw_eve_trixie_day2` in Freetime eve
- aufgerufen von `talkw_eve_trixie_classes` in Freetime eve
- aufgerufen von `talkw_eve_trixie_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_trixie_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_trixie_town` in Freetime eve
- aufgerufen von `talkw_eve_trixie_beach` in Freetime eve
- aufgerufen von `talkw_eve_trixie_week2` in Freetime eve
- aufgerufen von `talkw_ed_post_placement` in Freetime ed
- … und 148 weitere

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- `q_nathan_l_trixie` Auswahl
  - „"You don't have to tell me. I'd just like to know he's all right. Your Moth."“ → casebook moth; Affection trixie +1 (Asked after Sir Dusty); Notiz trixie: „Her best card, a foil Motharch Squire she calls Sir Dusty, went 'on loan' to a boy with a…“
  - „"Brant took your card, didn't he?"“ → casebook moth
  - „"Never mind. Another time."“
- `q_nathan_l_ed` Auswahl
  - „"Nathan says you went red. Is it dangerous?"“ → casebook ed; Rowan erfährt ed_x_chain_trade („He traded his best card to Brant for a 'real gold' chain that turned out to be brass and …“), tobias_6 („Things that went missing from the bully of Rare Hall have a way of turning up back on the…“); Affection ed +…
  - „"Did Brant con you?"“ → casebook ed; Rowan erfährt ed_x_chain_trade („He traded his best card to Brant for a 'real gold' chain that turned out to be brass and …“)
  - „"Forget it, Ed."“
- `q_nathan_l_sammy` Auswahl
  - „"That's a good line. What happened, though? Really."“ → casebook sammy; casebook sammy; Rowan erfährt sammy_x_traded_out („Brant 'traded' him out of his best card on the Terraces in the second week: three commons…“); Affection sammy +2 (Asked for the real voice); Notiz sammy: „Brant 'traded' him out of his best ca…
  - „"The dark. Right. When was this?"“ → casebook sammy
  - „"Okay, Samuel."“ → Affection sammy -2 (Called me Samuel)
- `q_nathan_l_hedda` Auswahl
  - „Sign it, properly.“ → +q_nathan_hedda_signed; casebook hedda; Affection hedda +2 (Signed the petition and meant it)
  - „"Can I just copy the dates?"“ → casebook hedda
  - „"Petitions don't get cards back, Hedda."“ → Affection hedda -1 (Said petitions don't work)
- `q_nathan_l_tomi` Auswahl
  - „"I'll pay off Nathan's tab." (9 Smug Coins)“ (nur wenn (s.coins || 0) >= n) → +q_nathan_tomi_paid; +q_nathan_tomi_open
  - „"Here's one for free: Hedda's petition has three signatures now."“ (nur wenn !!(s.flags || {})[k]) → +q_nathan_tomi_open
  - „"Friend price?"“
  - „"Another time."“
- `q_nathan_l_dex` Auswahl
  - „"Commons first-years are losing their cards. I'm trying to get them back to them."“ → casebook dex; +q_nathan_gid_lead; Rowan erfährt dex_x_refused_moth („A kid with a gold chain tried to sell him a foil Motharch Squire with TRIXIE and a bee on…“); Affection dex +1 (Asked for the kids, not for the cards); Notiz dex: „Refused to buy a foil Moth…
  - „"I'm buying. Anybody been selling Rares cheap lately?"“ → +q_nathan_dex_shut; Affection dex -1 (Came in like a speculator)
  - „"Just browsing."“
- `q_nathan_l_gideon` Auswahl
  - „"It stays out of Nathan's notebook. You have my word."“ → +q_nathan_gid_promise; Affection gideon +1 (Offered discretion)
  - „"Useful for what?"“
  - „Thank him and leave it there.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt trixie_x_moth_loan („Her best card, a foil Motharch Squire she calls Sir Dusty, went 'on loan' to a boy with a…“) (`q_nathan_l_trixie`)
- Rowan erfährt hedda_x_terraces_petition („Her petition 'End the Terraces Tax' is a page of dates and names of every card-taking she…“) (`q_nathan_l_hedda`)
- casebook tomi (`q_nathan_l_tomi`)
- +q_nathan_gid_lead (`q_nathan_l_tomi`)
- Rowan erfährt tomi_x_binder_gaps („Brant takes one page out of his trade binder every Friday at lunch on the Terraces, alway…“) (`q_nathan_l_tomi`)
- Notiz tomi: „Brant takes one page from his trade binder every Friday at lunch. Tomi won't say the name…“ (`q_nathan_l_tomi`)
- +q_nathan_tomi_saw — wenn f.every(g => g(s)) (`q_nathan_l_tomi`)
- casebook sammy — wenn !!(s.flags || {})[k] (`q_nathan_l_tomi`)
- Affection tomi +1 (Paid Nathan's tab) — wenn !!(s.flags || {})[k] (`q_nathan_l_tomi`)
- +q_nathan_dex_once (`q_nathan_l_dex`)
- +q_nathan_mama (`q_nathan_l_mama`)
- Rowan erfährt odalys_x_brant_scared („She won't say a word against Brant Kessler in her kitchen, only: 'He was a scared boy onc…“) (`q_nathan_l_mama`)
- Notiz odalys: „About Brant Kessler she said only: 'He was a scared boy once. Mind how you go.' She sets …“ (`q_nathan_l_mama`)
- casebook gideon (`q_nathan_l_gideon`)
- Rowan erfährt gideon_x_brant_iou („He holds two of Brant Kessler's IOUs: 'I find it useful to be owed.' What for, he does no…“) (`q_nathan_l_gideon`)
- Notiz gideon: „Holds two of Brant Kessler's IOUs. Wouldn't say what for.“ (`q_nathan_l_gideon`)

**Figuren (Anzahl Redezeilen):** tomi (10), dex (8), trixie (6), sammy (6), ed (5), hedda (5), gideon (4), odalys (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `tobias_6` („Things that went missing from the bully of Rare Hall have a way of tu…“) → `q_tobias_e2` (Tag 9–39, „Keeley 0 – The whole rule (tobias_e2)“)
- `q_nathan_hedda_signed` → `q_nathan_order` (Tag 13–25, „The Evidence III – Das Heft lesbar machen“), `q_nathan_ways` (Tag 13–25, „The Evidence IV – Tavita, Bex oder die Charter“)
- `q_nathan_dex_shut` → Logik in 71-q-nathan.js
- `q_nathan_mama` → `q_nathan_start` (Tag 13–25, „The Evidence I – Eine Seite mit einem Wort“), `q_nathan_return` (Tag 13–25, „The Evidence V – Case closed“), Logik in 71-q-nathan.js
- `q_nathan_gid_promise` → `q_nathan_order` (Tag 13–25, „The Evidence III – Das Heft lesbar machen“)
<!-- GEN:END -->
