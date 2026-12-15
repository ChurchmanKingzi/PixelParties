---
id: q_livvie_tin
title: Two Columns III – Mamas Dose
day: 25-61
time: "18:00"
block: Abend / Mama's Kitchen
strand: side
duty: skippable
thread: quest-livvie
covers: [q_livvie_tin, q_livvie_tin_mood]
status: neu
---

# Two Columns III – Mamas Dose

## Kurzfassung
Rowan hat Mama Odalys gefragt. Beim Abendessen stellt sie eine alte Keksdose mit Schlitz im Deckel auf den langen Tisch und geht zurück an den Herd, ohne Rede. Die Dose geht herum, keiner sagt, wofür; Rowan kann zwanzig Coins einwerfen. Am Ende des Tisches bleibt sie vor Livvie stehen; sie schreibt jeden Namen auf. Freunde ab Friend bieten beim Salzreichen ihren Namen am Hafenschalter an. „Thank you.“ An den ganzen Tisch, einmal. Mama: „Now you have nothing to count. Eat.“ Verpasst Rowan das Essen, sagt Livvie es ihm am nächsten Tag (`q_livvie_tin_mood`).

## Festgelegt
- Frühestens am Abend nach der Bitte, 18:00–19:45, nicht an Abenden mit eigenem Programm in den Commons (Tage 26, 36, 42, 44, 54, 55) und nicht an Livvies Tagen auf der Krankenstation.
- Mama gibt fünfzig; wer aus den Commons Rowan oder Livvie kennt und nicht ausgehöhlt ist, gibt nach Zuneigung (Livvies Zimmergenossinnen Rana und Inya immer). Alles ist Geschenk („für Mom“). Mamas Blechdose steht seitdem mit Livvies Zettel auf dem Küchentresen (Sprite, immer da).

## Ton
Laut und voll, dann still um die Dose. Niemand klatscht; Nathan will und Baylee legt ihm die Hand auf den Arm (nur wenn beide da sind und gegeben haben; sonst nennt die Erzählung beim Essen „somebody“ statt Nathan).

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~288 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_livvie_tin` — 71-q-livvie.js:345 · ~254 Wörter
- `q_livvie_tin_mood` — 71-q-livvie.js:430 · ~34 Wörter

**Auslöser:**
- Ereignis `ev_q_livvie_tin` → `q_livvie_tin` 18:00–19:45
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
- `q_livvie_tin_done` ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- `q_livvie_tin` Auswahl
  - „Put in twenty coins as it passes.“ (nur wenn (s.coins || 0) >= 20) → lcol_gift 20; +q_livvie_gave
  - „Pass it on. You've done your part.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- q_livvie_tin  (`q_livvie_tin`)
- +q_livvie_tin_seen (`q_livvie_tin`)
- Affection livvie +2 (Mama's tin) (`q_livvie_tin`)
- Affection odalys +1 (Asked me for the tin) (`q_livvie_tin`)
- Rowan erfährt livvie_x_q_tin („Mama passed a biscuit tin round the dinner table for her mom's rent, without a speech. Li…“) (`q_livvie_tin`)
- Notiz livvie: „Took Mama's tin in front of the whole table, because nobody made a show of it, and wrote …“ (`q_livvie_tin`)
- +q_livvie_tin_seen (`q_livvie_tin_mood`)

**Figuren (Anzahl Redezeilen):** livvie (2), odalys (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_livvie_gave` → Logik in 71-q-livvie.js
<!-- GEN:END -->
