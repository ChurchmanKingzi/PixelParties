---
id: q_inya_hutch
title: Under the Bunk V – Commodore
day: 13-75
time: "18:00"
block: Abend
strand: side
duty: skippable
thread: quest-inya
covers: [q_inya_hutch]
status: neu
---

# Under the Bunk V – Commodore

## Kurzfassung
Am Abend danach hat der Auslauf hinter Mamas Küche ein neues Dach (Baylee: „Good roof.“), Nathan hat eine Namensliste (General Carrot – Inya: „Carrots are sugar.“ –, Lord Wobbles, Kevin), Livvie hängt eine Rota an den Pfosten (Rowans Initiale am Samstag), Rana hat dienstags. Niemand hebt ihn hoch; er kommt selbst heraus. Inya nennt ihn „Commodore. He hasn't earned Admiral yet.“ (auf Nachfrage Admiral Buttons, ihr erstes Kaninchen, und die Haarspange). Danach auf der Stufe: „I don't do thank-you notes. I do best of three.“, ein echtes drittes Duell nach eins zu eins, auf der Route ein schneller Kuss und „Rematch tomorrow.“ Immer: ein genähter Filzhase für Rowans Schlüssel.

## Festgelegt
- `QUEST.finish` (Skill „Hop Wide“, Andenken „Inya's bunny charm“ über den Rahmen). Der Stall steht ab jetzt auf der Commons-Karte (STORY.hutch "stall").
- Fakten `inya_x_commodore`, `livvie_x_rabbit_rota`, `nathan_x_rabbit_names`, `baylee_x_roofed_run`, bei Nachfrage `inya_6`.
- Visitor: kein Best-of-Three („Not till I'm top fifty, Rowan. Then it counts.“), sie setzt sich im Schneidersitz an seinen Arm; auf der Route ein langsamer Kuss ohne Spiel. Flag `q_inya_v_done`; nach memories_back_inya Option „Do you remember naming Commodore?“.
- Termin: der erste Abend nach dem Bein, an dem Inya laut Tagesplan Zeit hat (Kalender „The run“); spätestens drei Tage nach dem Bein abends auch ohne ihren Plan (`ev_q_inya_hutch2`), ab fünf Tagen auch tagsüber.
- Der Zweig „I won't play with you anymore“ ist nicht gebaut.

## Ton
Gemeinschaft ohne Rede; Inyas Dank als Duell.

## Offene Fäden
- Rematch bleibt offen (keine eigene Szene).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~601 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_inya_hutch` — 71-q-inya.js:763 · ~601 Wörter

**Auslöser:**
- Ereignis `ev_q_inya_hutch` → `q_inya_hutch` 18:00–21:30, wiederholbar
- Ereignis `ev_q_inya_hutch2` → `q_inya_hutch` 08:00–23:00, wiederholbar

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- weiß `inya_6` („Her first rabbit was called Admiral Buttons; the bunny hairclip was b…“) ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- Auswahl
  - „Crouch down by the wire and say nothing.“ → Affection inya +1 (Didn't make a fuss)
  - „"He looks like he owns the place."“
- Auswahl
  - „"Who's the Admiral?"“ (nur wenn !KNOWS(s, "inya_6") && !HOSTED(s)) → Rowan erfährt inya_6 („Her first rabbit was called Admiral Buttons; the bunny hairclip was bought the week he di…“); Affection inya +1 (Asked about the first rabbit)
  - „"Commodore it is."“
- Auswahl [wenn nicht Q.hosted(s, ID) && !(s.flags || {}).memories_back_inya]
  - „"Deal."“
  - „"Go easy on me."“ → Affection inya -1 (Asked me to go easy)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- hutch_put stall
- hutch_forage false
- Rowan erfährt inya_x_commodore („The rabbit from under her bunk lives in the old run behind Mama's kitchen now. She named …“), livvie_x_rabbit_rota („She drew up the feeding rota for the rabbit behind Mama's kitchen: one name a day, on squ…“)
- Rowan erfährt nathan_x_rabbit_names („He had a list of names ready for the rabbit behind Mama's kitchen. All of them were vetoe…“) — wenn !(s.flags || {})[id + "_hollowed"] && NOT_HOST(id)(s)
- Rowan erfährt baylee_x_roofed_run („He put a new roof on the old run behind Mama's kitchen in one afternoon, without being as…“) — wenn !(s.flags || {})[id + "_hollowed"] && NOT_HOST(id)(s)
- Affection inya +2 (Gave me a real game, no stakes) — wenn nicht Q.hosted(s, ID) && !(s.flags || {}).memories_back_inya
- +q_inya_v_done — wenn Q.hosted(s, ID) && !(s.flags || {}).memories_back_inya
- Notiz inya: „Named the wild rabbit Commodore (he hasn't earned Admiral yet); he lives in the old run b…“

**Figuren (Anzahl Redezeilen):** inya (15), nathan (3), baylee (1), livvie (1), rana (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_inya_v_done` → Logik in 71-q-inya.js
<!-- GEN:END -->
