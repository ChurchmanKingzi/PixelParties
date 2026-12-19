---
id: q_victoria_rules
title: The Whole Truth – Artikel vier
day: 10-90
time: "14:00"
block: Nachmittag / Faculty Wing, Quad
strand: side
duty: skippable
thread: quest-victoria
covers: [q_victoria_rules, q_victoria_motion, q_victoria_lodge]
status: neu
---

# The Whole Truth – Artikel vier

## Kurzfassung
Ms. Kirishima kennt die Anhörungsordnung auswendig: Nach Artikel vier werden die Fragen schriftlich vorab gestellt und einzeln beantwortet, eine Stimme zur Zeit, ein Begleiter neben der Zeugin, der zwei eigene Fragen einreichen darf. Den Antrag muss Victoria selbst stellen; Rowan schreibt ihn mit ihr oder für sie. Später reicht Rowan bei Ms. Kirishima seine zwei Fragen ein (Pixel-Oberfläche).

## Festgelegt
- Kirishima ist Protokollführerin des Ausschusses (liest die Fragen vor), werktags 14–17 im Faculty Wing (`STORY.stageAt`).
- Antrag bis M 17:00: `q_victoria_motion` = hers (Victoria schreibt, +2) oder rowan (Rowan schreibt, sie unterschreibt, −1). Ohne Antrag läuft die Anhörung gewöhnlich (zu laut → Ende C).
- Victoria bringt den Antrag selbst um 16:50 zu Ms. Kirishima: am selben Tag, wenn es ein Werktag vor 16:50 ist, sonst am nächsten Werktag (`q_victoria_motion_d`). Die Fragen des Ausschusses kommen am Werktag danach um 14:00 zu Victoria.
- Eigene Fragen (`STORY.hearing`): bis H−1 17:00, höchstens zwei, Platz in der Liste frei; was zuletzt eingereicht wurde, gilt.
- Kirishima: „Procedure is the only thing that never once lied to me.“ (drei Jahre Schiedsrichterin, nachdem sie wegen des Handgelenks nicht mehr spielen konnte; Bibel).

## Ton
Knapp, trocken, Ms. Kirishima in vollen Sätzen. Victoria liest das Formular zweimal, das zweite Mal mit dem Finger unter der Zeile.

## Offene Fäden
- Artikel vier ist eine neue Regel (OPEN O-315).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (3, zusammen ~721 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_victoria_rules` — 71-q-victoria.js:268 · ~318 Wörter
- `q_victoria_motion` — 71-q-victoria.js:292 · ~326 Wörter
- `q_victoria_lodge` — 71-q-victoria.js:804 · ~77 Wörter

**Auslöser:**
- aufgerufen von `talkw_hana_day2` in Freetime hana
- aufgerufen von `talkw_hana_classes` in Freetime hana
- aufgerufen von `talkw_hana_club_fair` in Freetime hana
- aufgerufen von `talkw_hana_town` in Freetime hana
- aufgerufen von `talkw_hana_week2` in Freetime hana
- aufgerufen von `talkw_hana_tod` in Freetime hana
- aufgerufen von `q_victoria_menu` in `q_victoria_start` (Tag 10–84, „The Whole Truth – Die Vorladung“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- `q_victoria_rules` Auswahl
  - „"How did you know?"“
  - „Nod.“
- `q_victoria_rules` Auswahl
  - „"Why do you know all this?"“ → Affection hana +1 (Asked why procedure)
  - „"Thank you, Ms. Kirishima."“
- `q_victoria_motion` Auswahl
  - „"Let's write it together. You say it, I'll help with the wording."“ → set q_victoria_motion; Affection victoria +2 (Let me write it myself)
  - „"I'll write it for you. You just sign."“ → set q_victoria_motion; Affection victoria -1 (Wrote it for me)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- lernt hana kennen (Ms. Hana Kirishima) (`q_victoria_rules`)
- +q_victoria_rules (`q_victoria_rules`)
- +q_victoria_oph_cold (`q_victoria_rules`)
- Rowan erfährt hana_x_q_article_four („She knows the Hearing Order by heart, Article four included: questions in writing, one vo…“) (`q_victoria_rules`)
- set q_victoria_motion_d (`q_victoria_motion`)
- +q_victoria_oph_cold (`q_victoria_motion`)
- Rowan erfährt victoria_x_q_motion („She lodged a motion of her own for written questions at Ophelia's hearing: she cannot fol…“) (`q_victoria_motion`)
- lernt hana kennen (Ms. Hana Kirishima) (`q_victoria_lodge`)
- vhearing_record  (`q_victoria_lodge`)

**Figuren (Anzahl Redezeilen):** hana (16), victoria (5)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_victoria_rules` → Logik in 71-q-victoria.js
- `q_victoria_oph_cold` → `q_victoria_dont` (Tag 11–90, „The Whole Truth – „Don’t.““), Logik in 71-q-victoria.js
<!-- GEN:END -->
