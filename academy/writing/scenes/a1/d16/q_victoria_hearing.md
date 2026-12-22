---
id: q_victoria_hearing
title: The Whole Truth – Die Anhörung und die Bank
day: 16-97
time: "15:30"
block: Nachmittag / Büro der Kanzlerin, Quad
strand: side
duty: skippable
thread: quest-victoria
covers: [q_victoria_hearing, q_victoria_after, q_victoria_after_kept, q_victoria_after_missed]
status: neu
---

# The Whole Truth – Die Anhörung und die Bank

## Kurzfassung
Pippa holt Rowan. Mit Antrag liest Ms. Kirishima die Fragen der Reihe nach, Victoria beantwortet jede ganz, Rowan sitzt neben ihr und spricht nicht. Dann ihr ungefragter Satz an Ophelia: „I do not need anyone to stand in front of me. I should like you beside me.“ Ohne Antrag wird der Raum zu laut und Victoria geht. Danach auf der Bank: Ophelia setzt sich daneben oder an das andere Ende; Victoria schenkt Rowan ihr Band.

## Festgelegt
- Enden: A (Zusammenhang vor der Liste, Bex hat abgeschwächt, mehr als die Hälfte zurück: Verwarnung und Stunden im Studio, Ophelia sitzt daneben); B (Liste ohne Zusammenhang: Probezeit, keine offiziellen Spiele); B2 (Zusammenhang, Klage stand: Verwarnung, Probezeit, darf spielen); C (kein Antrag oder Ophelias Verzicht: Probezeit, keine Spiele). Kein Ausschluss.
- Fiel die Schlüsselfrage ohne Rowans Frage danach, wird Mr. Abernathy gerügt (`q_victoria_cas_warned`).
- Jedes Ende: „Victoria's Ribbon“ in der Farbe des Wochentags der Anhörung, Skill „All the Pretty Things“ (QUEST.finish). A/B/B2: Victoria bittet Ophelia, Samstag um elf mit zu Maison Topdeck zu kommen.
- Pippa holt Rowan 15:30–16:00 nur auf dem Campus; die Szene wechselt den Ort (`goto` Büro der Kanzlerin, Ortsanzeige dort, danach `goto` Quad), die Anhörung beginnt um 16:00.
- Verpasst: Pippa saß daneben, Ergebnis gleich, Nachgespräch beim nächsten Ansprechen. Versprechen an Ophelia: Victoria: „You decided for me. You were kind. You decided for me.“
- Flag `ophelia_probation` außer bei A.
- Bex und Ophelia stehen in der Anhörung kurz auf der Bühne (bei ihrer Erzählzeile und bei Victorias Satz an Ophelia).
- Am Tag H sitzt Victoria bis 15:15 auf ihrer Bank (bzw. im Krankensaal), danach an der Tür der Kanzlerin.
- Band an einem späteren Tag (Nachgespräch kept/missed): Victoria nimmt es gefaltet aus der Tasche, das heutige Band bleibt im Haar.

## Ton
Feierlich still, eine Stimme zur Zeit; die Bank danach fast ohne Worte.

## Offene Fäden
- Ende B2 (OPEN O-317); Probezeit wird nirgends gelesen (OPEN O-323).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (4, zusammen ~2463 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_victoria_hearing` — 71-q-victoria.js:850 · ~1433 Wörter
- `q_victoria_after` — 71-q-victoria.js:924 · ~699 Wörter
- `q_victoria_after_kept` — 71-q-victoria.js:982 · ~144 Wörter
- `q_victoria_after_missed` — 71-q-victoria.js:996 · ~187 Wörter

**Auslöser:**
- Ereignis `ev_q_victoria_hearing` → `q_victoria_hearing` 15:30–16:00
- aufgerufen von `talkw_victoria_post_placement` in Freetime victoria
- aufgerufen von `talkw_victoria_evening1` in Freetime victoria
- aufgerufen von `talkw_victoria_day2` in Freetime victoria
- aufgerufen von `talkw_victoria_day2@cafeteria` in Freetime victoria
- aufgerufen von `talkw_victoria_day2@boutique` in Freetime victoria
- aufgerufen von `talkw_victoria_classes` in Freetime victoria
- aufgerufen von `talkw_victoria_club_fair` in Freetime victoria
- aufgerufen von `talkw_victoria_bonfire` in Freetime victoria
- aufgerufen von `talkw_victoria_town` in Freetime victoria
- aufgerufen von `talkw_victoria_beach` in Freetime victoria
- aufgerufen von `talkw_victoria_week2` in Freetime victoria
- aufgerufen von `talkw_eve_victoria_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_victoria_evening1` in Freetime eve
- aufgerufen von `talkw_eve_victoria_day2` in Freetime eve
- aufgerufen von `talkw_eve_victoria_classes` in Freetime eve
- aufgerufen von `talkw_eve_victoria_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_victoria_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_victoria_town` in Freetime eve
- aufgerufen von `talkw_eve_victoria_beach` in Freetime eve
- aufgerufen von `talkw_eve_victoria_week2` in Freetime eve

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `ophelia_probation` ← (Motor/Hülle oder nie gesetzt)
- `q_victoria_cas_warned` ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- lernt vivienne kennen (Ms. Vivienne Laurent) (`q_victoria_hearing`)
- lernt hana kennen (Ms. Hana Kirishima) (`q_victoria_hearing`)
- lernt bex kennen (Bex Calloway) (`q_victoria_hearing`)
- Rowan erfährt victoria_x_q_sentence („To her sister, at the hearing: 'I saw the clip. I did not mind. I do not need anyone to s…“) — wenn !!VS(s, "motion") (`q_victoria_hearing`)
- set q_victoria_hearing (`q_victoria_hearing`)
- Rowan erfährt ophelia_x_q_asked („After the hearing Victoria asked her to come to Maison Topdeck and help choose a new ribb…“) — wenn e.indexOf(VS(s, "ending")) >= 0 (`q_victoria_after`)
- Affection ophelia +2 (Sat her beside me) — wenn e.indexOf(VS(s, "ending")) >= 0 (`q_victoria_after`)
- Rowan erfährt ophelia_x_q_beside („After the hearing she sat down on Victoria's bench: not behind it, not at the far end, be…“) — wenn e.indexOf(VS(s, "ending")) >= 0 (`q_victoria_after`)
- Affection ophelia +1 (Stayed with my sister) — wenn e.indexOf(VS(s, "ending")) >= 0 (`q_victoria_after`)
- Affection victoria +3 (Sat beside me) — wenn !f(s) (`q_victoria_after`)
- Affection victoria +1 (Came anyway) — wenn e.indexOf(VS(s, "ending")) >= 0 (`q_victoria_after`)
- +q_victoria_ribbon (`q_victoria_after`)
- +q_victoria_after (`q_victoria_after`)
- +q_victoria_ribbon (`q_victoria_after_kept`)
- +q_victoria_after (`q_victoria_after_kept`)
- +q_victoria_decided (`q_victoria_after_kept`)
- Rowan erfährt victoria_x_q_decided („When Rowan agreed with Ophelia to keep her out of the hearing: 'You decided for me. You w…“) (`q_victoria_after_kept`)
- +q_victoria_ribbon (`q_victoria_after_missed`)
- +q_victoria_after (`q_victoria_after_missed`)

**Figuren (Anzahl Redezeilen):** victoria (29), hana (23), vicar (11), ophelia (7), vivienne (2), bex (1), pippa (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
