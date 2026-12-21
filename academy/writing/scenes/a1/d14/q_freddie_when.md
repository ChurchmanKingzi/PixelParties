---
id: q_freddie_when
title: Every Creature in the Sea VI – Wann duckt sich das Gras?
day: 14-80
block: jederzeit / bei Freddie
strand: side
duty: skippable
thread: quest-freddie
covers: [q_freddie_when]
status: neu
---

# Every Creature in the Sea VI – Wann duckt sich das Gras?

## Kurzfassung
Rowan sagt Freddie die Uhrzeit für das Gras an. Zwanzig vor sieben und nach dem Mittag widerlegt sie sofort; neun, zehn oder elf wird verabredet: ab dem nächsten erlaubten Tag ab dieser Stunde bis zwölf am Molenkopf.

## Festgelegt
- Spuren (je einmal): Senna (Lücke im Riff, jeden Morgen um sieben), Maud (Seeschwalben tauchen dort nur vormittags, nicht vor der Neun-Uhr-Glocke, nie nach Mittag; seit 34 Jahren in ihrer Zählung; `maud_x_q_terns`), Hob (nie den eigenen Schatten über das Wasser lassen, „thinks gull“), Halvard (Schattenlänge je Stunde).
- Option „About the grass that ducks…“ (Stufe 3, außer wenn Freddie gerade an der Boje wartet). Vars `q_freddie_eh` (9/10/11), `q_freddie_eday` (nächster Tag ohne Sperre), Kalendereintrag.
- Fällt der nächste Tag auf einen Sperrtag: „Not tomorrow, though. There's a thing on.“
- Ist schon verabredet, erinnert Freddie beim Fragen an die Stunde („We said nine. Do you want to change it?“); war Rowan seit dem verabredeten Tag nie an der Boje: „I've been on that step every morning from nine. The grass was there. You weren't.“ (ohne Groll). Neu verabreden setzt den Tag neu.

## Ton
Kurz, Freddie denkt laut („a very rude sort of grass“).

## Offene Fäden
- An der Boje (q_freddie_eels).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~211 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_freddie_when` — 71-q-freddie.js:630 · ~211 Wörter

**Auslöser:**
- aufgerufen von `talkw_freddie_post_placement` in Freetime freddie
- aufgerufen von `talkw_freddie_evening1` in Freetime freddie
- aufgerufen von `talkw_freddie_day2` in Freetime freddie
- aufgerufen von `talkw_freddie_day2@tide_pools` in Freetime freddie
- aufgerufen von `talkw_freddie_week2@campus_store` in Freetime freddie
- aufgerufen von `talkw_freddie_day2@spectral_terrace` in Freetime freddie
- aufgerufen von `talkw_freddie_classes` in Freetime freddie
- aufgerufen von `talkw_freddie_club_fair` in Freetime freddie
- aufgerufen von `talkw_freddie_bonfire` in Freetime freddie
- aufgerufen von `talkw_freddie_town` in Freetime freddie
- aufgerufen von `talkw_freddie_beach` in Freetime freddie
- aufgerufen von `talkw_freddie_week2` in Freetime freddie
- aufgerufen von `talkw_freddie_tod` in Freetime freddie
- aufgerufen von `talkw_eve_freddie_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_freddie_evening1` in Freetime eve
- aufgerufen von `talkw_eve_freddie_day2` in Freetime eve
- aufgerufen von `talkw_eve_freddie_classes` in Freetime eve
- aufgerufen von `talkw_eve_freddie_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_freddie_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_freddie_town` in Freetime eve
- aufgerufen von `talkw_eve_freddie_beach` in Freetime eve
- aufgerufen von `talkw_eve_freddie_week2` in Freetime eve
- aufgerufen von `talkw_eve_freddie_tod` in Freetime eve

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- „When should she swim out?“
  - „"Twenty to seven, with your swim."“
  - „"After lunch."“
  - „"Nine o'clock."“ → set q_freddie_eh; set q_freddie_eday; set q_freddie_etry
  - „"Ten o'clock."“ → set q_freddie_eh; set q_freddie_eday; set q_freddie_etry
  - „"Eleven o'clock."“ → set q_freddie_eh; set q_freddie_eday; set q_freddie_etry
  - „"Let me think about it."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- keine

**Figuren (Anzahl Redezeilen):** freddie (9)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
