---
id: q_teobalt_teal
title: The Thing That Can't Be Scheduled IV – Wer teal ist
day: 22-43
time: "ab 18:00"
block: Abend / Rare Hall, Aufenthaltsraum
strand: side
duty: skippable
thread: quest-teobalt
covers: [q_teobalt_teal]
status: neu
---

# The Thing That Can't Be Scheduled IV – Wer teal ist

## Kurzfassung
Abends im Rare-Aufenthaltsraum fragt Rowan, warum ausgerechnet teal. Die Farben sind seine Geschwister (privater Witz, ein Temperament je Kind, seit er zehn war); Orange ist Luc, „Luc has a history“. Teal nicht: Teal war seine Schwester, die zweite der sechs, ein Jahr jünger, mit sieben an einer Hirnhautentzündung gestorben, „ill on a Tuesday and gone on the Thursday“. Sie stand immer schon mit Schuhen an der Tür. Darum Sorgen und Leute, die kommen: dieselbe Farbe. „Nobody ever notices the teal.“ Dann die Mutter: „She has a condition. It's managed.“ Ab Trusted mehr: MS, der Mittwoch mit fünfzehn, an dem er alles im Griff hatte.

## Festgelegt
- Option „Why teal?“ in Stufe 3 bei Teobalt; nur abends (ab 18:00) in Rare Hall wird daraus die Szene, sonst „Ask me in the evening. In Rare Hall.“
- Teals Tod: Hirnhautentzündung mit sieben, Teobalt acht (Festlegung beim Bau, OPEN O-282). Die übrigen Geschwisterfarben bleiben offen.
- MS und Schub nur ab 76 Zuneigung (Profil: frühestens Trusted), Flag `q_teobalt_ms`; sonst bei der Rückkehr.
- Flag `q_teobalt_teal` (zählt für volles Vertrauen), Stufe 4, `q_teobalt_s4` = nächster Tag. Ohne Frage nach sieben Tagen weiter (oder in der Anrufwoche).
- Fakten: `teobalt_x_q_teal_sister`, `teobalt_x_orange_luc`, ggf. `teobalt_x_mother_ms`, `teobalt_x_relapse_fifteen`; Teobalt weiß `rowan_x_q_knows_teal`.

## Ton
Leise, genau, Lineal und Stift als Halt. Er schreibt nichts auf, wenn es ankommt. Keine Tränen beschrieben.

## Offene Fäden
- Der Ordner (`q_teobalt_folder`).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~481 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_teobalt_teal` — 71-q-teobalt.js:408 · ~481 Wörter

**Auslöser:**
- aufgerufen von `talkw_teobalt_post_placement` in Freetime teobalt
- aufgerufen von `talkw_teobalt_evening1` in Freetime teobalt
- aufgerufen von `talkw_teobalt_day2` in Freetime teobalt
- aufgerufen von `talkw_teobalt_day2@rare_lobby` in Freetime teobalt
- aufgerufen von `talkw_teobalt_classes` in Freetime teobalt
- aufgerufen von `talkw_teobalt_club_fair` in Freetime teobalt
- aufgerufen von `talkw_teobalt_bonfire` in Freetime teobalt
- aufgerufen von `talkw_teobalt_town` in Freetime teobalt
- aufgerufen von `talkw_teobalt_beach` in Freetime teobalt
- aufgerufen von `talkw_teobalt_week2` in Freetime teobalt
- aufgerufen von `talkw_eve_teobalt_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_teobalt_evening1` in Freetime eve
- aufgerufen von `talkw_eve_teobalt_day2` in Freetime eve
- aufgerufen von `talkw_eve_teobalt_classes` in Freetime eve
- aufgerufen von `talkw_eve_teobalt_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_teobalt_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_teobalt_town` in Freetime eve
- aufgerufen von `talkw_eve_teobalt_beach` in Freetime eve
- aufgerufen von `talkw_eve_teobalt_week2` in Freetime eve

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl
  - „"I noticed."“
  - „Don't say anything. Sit with him.“
- Auswahl
  - „"And your parents?"“
  - „"Thank you for telling me."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt teobalt_x_q_teal_sister („Teal was his sister, the second of the six children and a year younger than him. She died…“), teobalt_x_orange_luc („The colors of his rota are his brothers and sisters; orange is his brother Luc, who has a…“)
- teobalt erfährt von Rowan rowan_x_q_knows_teal („He knows why Teobalt colors him teal.“)
- Rowan erfährt teobalt_x_mother_ms („His mother has multiple sclerosis; he has managed the family calendar around it since he …“), teobalt_x_relapse_fifteen („When he was fifteen his mother had a relapse on a morning when he had everything under co…“) — wenn nicht AFFN(s, ID) < 76
- +q_teobalt_ms — wenn nicht AFFN(s, ID) < 76
- +q_teobalt_teal
- Affection teobalt +3 (Asked why teal)
- Notiz teobalt: „Teal was his sister: the second of six, a year younger. She died at seven. He uses her co…“
- set q_teobalt_s4

**Figuren (Anzahl Redezeilen):** teobalt (9)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_teobalt_ms` → `q_teobalt_return` (Tag 33–49, „The Thing That Can't Be Scheduled X – Setz dich. Iss.“)
- `q_teobalt_teal` → Logik in 71-q-teobalt.js
<!-- GEN:END -->
