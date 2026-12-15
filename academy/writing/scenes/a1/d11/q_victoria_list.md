---
id: q_victoria_list
title: The Whole Truth – Die Fragen und die Probe
day: 11-90
time: "14:00"
block: Nachmittag / Quad
strand: side
duty: skippable
thread: quest-victoria
covers: [q_victoria_list, q_victoria_rehearse, q_victoria_omit, q_victoria_cas]
status: neu
---

# The Whole Truth – Die Fragen und die Probe

## Kurzfassung
Victoria sagt die Fragen des Ausschusses der Reihe nach auf. In der Probe antwortet sie genau so, wie sie am Tag antworten wird: Auf „Has your sister done anything like this before?“ kommt die ganze Liste heraus: ein grünes Notizbuch, elf Einträge in sechs Jahren, acht aus Wellbourne, drei auf der Insel, alle drei Brant. Wer sie bittet, etwas wegzulassen, hört: „You are asking me to be less than true. I cannot be less.“ Mr. Abernathy fürchtet, als der Junge mit dem Schlüssel genannt zu werden; Rowan kennt seinen Namen schon aus dem Start (Gesprächsoption bei Cas offen).

## Festgelegt
- Fragen: V_NIGHT (Kanzlerin), V_LIST (Kanzlerin, nur wenn Victoria es einem Frager erzählt hat), L_KEY und L_CLIP (Laurent), B_BEFORE (Bex; fällt weg, wenn Bex sie streicht).
- Die Probe der Listenfrage zeigt die Liste (`unlock list`, Wissen `ophelia_x_q_list_eleven`); die Probe der Schlüsselfrage nennt Cas (Flag `q_victoria_k_cas` → Gesprächsoption bei Cas, `unlock key`).
- Victorias Antworten sind in Probe und Anhörung dieselben Zeilen (ANS in 71-q-victoria.js; Zeilen mit „§“ sind Erzählung).
- Die Liste (O-319): Brants drei Einträge stammen alle von vor Woche 2 (Tag der offenen Tür: Stimme nachgemacht; dritter Tag, Quad: Schirm verschoben; sechster Tag, Mess: Stimme nachgemacht), passend zu Ophelias „three entries on him“ in Woche 2 (`talk_ophelia_week2`). Victoria sah das Heft zuletzt am sechsten Tag und sagt das auch; ob der Clip-Abend dazugekommen ist, weiß sie nicht.
- Victoria weiß nicht, was in Mr. Abernathys Kopf war; sie sagt nur, was gesagt wurde, und dass er sonst immer eine zweite Frage stellt.
- Weglassen-Bitte: einmal, −2, `q_victoria_omit`; Victoria ändert nichts.
- Ohne Cas (gefallen): Der Schlüssel war Victorias eigener vom Kommentarpult, am Haken an ihrer Tür.

## Ton
Probe als Schleife, ruhig und wiederholend; der Schrecken liegt nur in Rowans Gedanken.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (4, zusammen ~675 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_victoria_list` — 71-q-victoria.js:359 · ~129 Wörter
- `q_victoria_rehearse` — 71-q-victoria.js:391 · ~357 Wörter
- `q_victoria_omit` — 71-q-victoria.js:450 · ~61 Wörter
- `q_victoria_cas` — 71-q-victoria.js:641 · ~128 Wörter

**Auslöser:**
- aufgerufen von `q_victoria_menu` in `q_victoria_start` (Tag 10–84, „The Whole Truth – Die Vorladung“)
- aufgerufen von `talkw_cas_post_placement` in Freetime cas
- aufgerufen von `talkw_cas_evening1` in Freetime cas
- aufgerufen von `talkw_cas_day2` in Freetime cas
- aufgerufen von `talkw_cas_day2@boathouse` in Freetime cas
- aufgerufen von `talkw_cas_day2@lighthouse` in Freetime cas
- aufgerufen von `talkw_cas_day2@rare_lobby` in Freetime cas
- aufgerufen von `talkw_cas_classes` in Freetime cas
- aufgerufen von `talkw_cas_club_fair` in Freetime cas
- aufgerufen von `talkw_cas_bonfire` in Freetime cas
- aufgerufen von `talkw_cas_town` in Freetime cas
- aufgerufen von `talkw_cas_beach` in Freetime cas
- aufgerufen von `talkw_cas_week2` in Freetime cas
- aufgerufen von `talkw_eve_cas_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_cas_evening1` in Freetime eve
- aufgerufen von `talkw_eve_cas_day2` in Freetime eve
- aufgerufen von `talkw_eve_cas_classes` in Freetime eve
- aufgerufen von `talkw_eve_cas_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_cas_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_cas_town` in Freetime eve
- aufgerufen von `talkw_eve_cas_beach` in Freetime eve
- aufgerufen von `talkw_eve_cas_week2` in Freetime eve

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `q_victoria_k_cas` ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- `q_victoria_rehearse` Auswahl [wenn !!q(s) && !VS(s, "rstop")]
  - „"Next one."“ (nur wenn !!HR.panel(s)[i + 1])
  - „"That's enough for today."“ (nur wenn !!HR.panel(s)[i + 1]) → set q_victoria_rstop
  - „"That was the last one."“ (nur wenn !HR.panel(s)[i + 1])
- `q_victoria_rehearse` Auswahl [wenn !!q(s) && !VS(s, "rstop")]
  - „"Next one."“ (nur wenn !!HR.panel(s)[i + 1])
  - „"That's enough for today."“ (nur wenn !!HR.panel(s)[i + 1]) → set q_victoria_rstop
  - „"That was the last one."“ (nur wenn !HR.panel(s)[i + 1])
- `q_victoria_rehearse` Auswahl [wenn !!q(s) && !VS(s, "rstop")]
  - „"Next one."“ (nur wenn !!HR.panel(s)[i + 1])
  - „"That's enough for today."“ (nur wenn !!HR.panel(s)[i + 1]) → set q_victoria_rstop
  - „"That was the last one."“ (nur wenn !HR.panel(s)[i + 1])
- `q_victoria_rehearse` Auswahl [wenn !!q(s) && !VS(s, "rstop")]
  - „"Next one."“ (nur wenn !!HR.panel(s)[i + 1])
  - „"That's enough for today."“ (nur wenn !!HR.panel(s)[i + 1]) → set q_victoria_rstop
  - „"That was the last one."“ (nur wenn !HR.panel(s)[i + 1])
- `q_victoria_rehearse` Auswahl [wenn !!q(s) && !VS(s, "rstop")]
  - „"Next one."“ (nur wenn !!HR.panel(s)[i + 1])
  - „"That's enough for today."“ (nur wenn !!HR.panel(s)[i + 1]) → set q_victoria_rstop
  - „"That was the last one."“ (nur wenn !HR.panel(s)[i + 1])
- `q_victoria_cas` Auswahl
  - „"It might. Somebody will ask how she got in."“
  - „"Not if I can help it."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +q_victoria_list_heard (`q_victoria_list`)
- set q_victoria_rstop (`q_victoria_rehearse`)
- Rowan erfährt ophelia_x_kessler_list („She keeps a dated list on Brant Kessler: three entries, the first for mimicking someone.“), ophelia_x_q_list_eleven („Her list is a green notebook in the second drawer of her desk: eleven entries in six year…“) — wenn !!c(s) && (typeof w === "function" ? !!w(s) : cmpCond(s, w)) (`q_victoria_rehearse`)
- Affection victoria +1 (Practiced with me) — wenn !(s.flags || {})[k] (`q_victoria_rehearse`)
- +q_victoria_rehearsed (`q_victoria_rehearse`)
- +q_victoria_omit (`q_victoria_omit`)
- Affection victoria -2 (Asked me to leave things out) (`q_victoria_omit`)
- +q_victoria_cas_talk (`q_victoria_cas`)
- Rowan erfährt cas_x_q_key („He lent Ophelia his studio key the night the archive was wiped. She said it was for Victo…“) (`q_victoria_cas`)

**Figuren (Anzahl Redezeilen):** victoria (28), cas (4)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `ophelia_x_kessler_list` („She keeps a dated list on Brant Kessler: three entries, the first for…“) → `q_victoria_start` (Tag 10–84, „The Whole Truth – Die Vorladung“)
- `q_victoria_omit` → Logik in 71-q-victoria.js
<!-- GEN:END -->
