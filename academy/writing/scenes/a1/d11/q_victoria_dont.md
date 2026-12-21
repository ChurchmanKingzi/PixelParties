---
id: q_victoria_dont
title: The Whole Truth – „Don’t.“
day: 11-90
time: "18:00"
block: Abend / Campus; Nachmittag / Quad
strand: side
duty: skippable
thread: quest-victoria
covers: [q_victoria_dont, q_victoria_tell, q_victoria_confess, q_victoria_oph_cold]
status: neu
---

# The Whole Truth – „Don’t.“

## Kurzfassung
Ophelia fängt Rowan abends ab: „Don't.“ Victoria würde vor dem Ausschuss alles sagen, auch was Ophelias ist. Rowan verspricht, sie herauszuhalten (Ophelia verzichtet auf Zeugen), oder weigert sich. Victoria kann es Ophelia selbst sagen (Ophelia hinter dem dritten Pfeiler: „Don't.“ – „I am going to.“). Wer versprochen hat, kann es Victoria gestehen.

## Festgelegt
- Abendereignis 18:00–21:30 an freien Abenden ab d0+1 bis H−1 auf dem Campus, nur draußen (sie fällt neben Rowan in Schritt). Der Vorabend der Anhörung zählt mit (O-327, Spielgestalter „wie empfohlen“: ein zweiter Abend), damit bei Starttagen wie 24 oder 45 nicht nur der Interview-Abend bleibt; jeder Starttag hat jetzt mindestens zwei Abende, mindestens einer davon nicht der Interview-Abend. Var `q_victoria_dont_d` = Tag des „Don't.“
- Sitzt Victoria im Ruheraum der Krankenstation (`q_victoria_hidden`), sagt sie es Ophelia dort (Ophelia wartet vor der Tür).
- `q_victoria_side` = ophelia (Versprechen: Ende C „kept“, Ophelia +2) oder victoria.
- Gestehen (`broke`): Victoria geht doch, Ophelia −3.
- „Ophelia should hear it from you.“ bei Victoria auf der Bank bis H−1; kam das „Don't.“ erst am Vorabend, auch noch am Anhörungstag bis 15:15 (Text dann „Today I am going to give evidence.“).
- Sagt Victoria es Ophelia nicht selbst, fragt Ophelia am Morgen der Anhörung (vorher: am Morgen vor H−1) und erfährt alles samt Rowans Hilfe; hat Rowan geholfen (Regeln oder Antrag), ist sie einmal kühl zu ihm: ohne vorheriges „Don't.“ „You could have told me yourself, Vance. I'd have said don't.“, nach abgelehntem „Don't.“ „I said don't, Vance. You did it anyway. Fine. But one of you could have told me before I had to ask.“ Kam das „Don't.“ erst am Vorabend, fragt sie nicht mehr (sie hört es in der Anhörung).
- Ophelias Satz: „Leave it. It's mine to carry.“
- `q_victoria_tell` ohne Antrag: Läuft die Antragsfrist noch, „Rowan is finding out how.“; ist sie verstrichen (auch am Anhörungstag), sagt Victoria, dass die Anhörung auf die gewöhnliche Art läuft (`MOTION_LATE`, O-350).

## Ton
Ophelia knapp, mit Zusammenziehungen, „Meaning what.“; Victoria eben und unbeirrbar.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (4, zusammen ~974 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_victoria_dont` — 71-q-victoria.js:521 · ~279 Wörter
- `q_victoria_tell` — 71-q-victoria.js:480 · ~528 Wörter
- `q_victoria_confess` — 71-q-victoria.js:468 · ~96 Wörter
- `q_victoria_oph_cold` — 71-q-victoria.js:1011 · ~71 Wörter

**Auslöser:**
- Ereignis `ev_q_victoria_dont` → `q_victoria_dont` 18:00–21:30, wiederholbar
- aufgerufen von `q_victoria_menu` in `q_victoria_start` (Tag 10–84, „The Whole Truth – Die Vorladung“)
- aufgerufen von `talkw_ophelia_post_placement` in Freetime ophelia
- aufgerufen von `talkw_ophelia_day2` in Freetime ophelia
- aufgerufen von `talkw_ophelia_day2@duel_terraces` in Freetime ophelia
- aufgerufen von `talkw_ophelia_day2@cafeteria` in Freetime ophelia
- aufgerufen von `talkw_ophelia_classes` in Freetime ophelia
- aufgerufen von `talkw_ophelia_club_fair` in Freetime ophelia
- aufgerufen von `talkw_ophelia_bonfire` in Freetime ophelia
- aufgerufen von `talkw_ophelia_town` in Freetime ophelia
- aufgerufen von `talkw_ophelia_beach` in Freetime ophelia
- aufgerufen von `talkw_ophelia_week2` in Freetime ophelia
- aufgerufen von `talkw_ophelia_tod` in Freetime ophelia
- aufgerufen von `talkw_eve_ophelia_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_ophelia_day2` in Freetime eve
- aufgerufen von `talkw_eve_ophelia_classes` in Freetime eve
- aufgerufen von `talkw_eve_ophelia_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_ophelia_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_ophelia_town` in Freetime eve
- aufgerufen von `talkw_eve_ophelia_beach` in Freetime eve
- aufgerufen von `talkw_eve_ophelia_week2` in Freetime eve

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `q_victoria_oph_cold` ← `q_victoria_rules` (Tag 10–90, „The Whole Truth – Artikel vier“)

**Entscheidungen des Spielers:**
- `q_victoria_dont` Auswahl
  - „"Don't what?"“
  - „Wait.“
- `q_victoria_dont` Auswahl
  - „"Why won't you just tell them why you did it?"“ → Rowan erfährt ophelia_x_q_carry („When anyone asks her why she did something for Victoria, she says: 'Leave it. It's mine t…“)
  - „Say nothing yet.“
- `q_victoria_dont` Auswahl
  - „"All right. I'll keep her out of it."“ → set q_victoria_side; Affection ophelia +2 (Kept her out of it)
  - „"It's her decision. Not mine. Not yours."“ → set q_victoria_side; Affection ophelia -1 (Wouldn't keep her out); Affection victoria +1 (Left it to me)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +q_victoria_dont (`q_victoria_dont`)
- set q_victoria_dont_d (`q_victoria_dont`)
- Rowan erfährt ophelia_x_q_dont („She did not want Victoria anywhere near her hearing: 'They'll ask her what I've done befo…“) (`q_victoria_dont`)
- set q_victoria_side (`q_victoria_tell`)
- +q_victoria_told (`q_victoria_tell`)
- +q_victoria_dont (`q_victoria_tell`)
- Affection victoria +2 (Let me tell her myself) (`q_victoria_tell`)
- Affection ophelia -1 (Helped her anyway) (`q_victoria_tell`)
- Rowan erfährt ophelia_x_q_dont („She did not want Victoria anywhere near her hearing: 'They'll ask her what I've done befo…“) (`q_victoria_tell`)
- +q_victoria_broke (`q_victoria_confess`)
- set q_victoria_side (`q_victoria_confess`)
- +q_victoria_told (`q_victoria_confess`)
- Affection ophelia -3 (Broke his word to me) (`q_victoria_confess`)
- +q_victoria_oph_cold_told (`q_victoria_oph_cold`)

**Figuren (Anzahl Redezeilen):** ophelia (17), victoria (13)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_victoria_dont` → Logik in 71-q-victoria.js
- `q_victoria_told` → Logik in 71-q-victoria.js
<!-- GEN:END -->
