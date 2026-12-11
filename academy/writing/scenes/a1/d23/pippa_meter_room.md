---
id: pippa_meter_room
title: Der alte Zählerraum
day: 23-25
time: "14:00"
block: 
strand: side
duty: optional
thread: romance
covers: [pippa_meter_room]
status: neu
---

# Der alte Zählerraum

## Kurzfassung
Pippa hat beobachtet, wie Mr. Grieve (Silas) montags hinter der Mess in den Heizraum geht. Mit Rowan findet sie durch die Tunnel den alten Zählerraum und richtet ihn als eigene Dunkelkammer ein. Silas erwischt die beiden an der Tür und duldet die Kammer zu seinen Bedingungen: „not the same as allowed“.

## Festgelegt
- Tag 23–25 (Di–Do), 14:00–16:15, Campus; Pippa-Route oder Bindung ≥ 2, nach `pippa_darkroom`. „Not today“ verschiebt, ein festes Nein beendet (`pippa_meter_no`).
- Entscheidungen: Weg (warmes Rohr / Pfeil KITCHEN, falsche Luke in die Mess-Küche, +15 Min. / Pippa führt), Licht (`vars.pmr_light`), Mithilfe beim Einrichten, Dunkeltest (Lichtleck am Lüftungsgitter, `vars.pmr_leak`), Silas an der Tür (fragen +1 `silas_like_3` / still / „We got lost“ −1; `vars.pmr_silas`).
- Flag `pippa_own_darkroom` (gelesen in Pippas Vorrat, 93-talk-g3.js); Fakten `pippa_x_meter_room`, `silas_x_darkroom_terms`. Zugang über den Heizraum hinter der Mess (neu festgelegt). Georgie kommt nicht mit (vierzehn).
- Am Ende Kuss (Route) oder „It suits you“; Pippas Karte an der Tür. Die Klubkammer haben die Zweitjahre bis Ende des Terms.

## Ton
Abenteuerlich, staubig, still-glücklich; nichts Unheimliches in den Tunneln (Akt 1).

## Offene Fäden
- Die Durchsuchung um Tag 70 (Bibel) sollte die Karte an der Tür und `pippa_own_darkroom` aufgreifen.
- `pippa_meter_no` wird noch von keiner Zeile gelesen.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~2043 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `pippa_meter_room` — 55i-inya-pippa.js:312 · ~2043 Wörter

**Auslöser:**
- Ereignis `pp_pippa_meter_room` → `pippa_meter_room` 14:00–16:15, wiederholbar

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl
  - „"Show me the hole."“
  - „"The tunnels are off limits, Pippa."“
  - „"Not today."“
- Auswahl [wenn V(s)[k] === v]
  - „"Fine. Show me the hole."“
  - „"No. I'm not going down there."“
- Auswahl
  - „Follow the warm pipe. The boiler line would be the warm one.“ → Affection pippa +1 (Read the pipes)
  - „Follow the arrow that says KITCHEN.“
  - „Let Pippa lead. It's her map.“
- Auswahl
  - „Find the switch for the branch lights.“
  - „Use Pippa's flashlight.“
  - „Go by feel, one hand on the warm pipe.“
- Auswahl
  - „Rig the drying line.“ → Affection pippa +1 (Strung my line)
  - „Put in the red bulb.“ → Affection pippa +1 (Gave the room its light)
  - „"What did the meters used to measure?"“
- „Where?“
  - „The keyhole.“
  - „The gap under the door.“
  - „The old vent, up by the ceiling.“ → Affection pippa +1 (Found the leak first)
- Auswahl
  - „Open the door. Ask him if she can keep the room.“ → Rowan erfährt silas_like_3 („Being asked rather than told“); Affection silas +1 (Asked me, not told me)
  - „Keep still in the dark. Say nothing.“
  - „"Just us, Mr. Grieve! We got lost!"“ → Affection silas -1 (Told me a story)
- Auswahl [wenn !!(STORY.romance && STORY.romance.route(s) === id)]
  - „Kiss her. Ask first.“ → Affection pippa +1 (Kissed me in my own darkroom)
  - „Pick up the empty bags. Let her have the last look.“ → Affection pippa +1 (Let me have the last look)
- Auswahl [wenn !f(s)]
  - „"It suits you."“ → Affection pippa +1 (Said the room suits me)
  - „"I won't tell anyone."“
- Auswahl
  - „"Go on."“ → Pippa-Foto „Rowan coming up out of the boiler room behind the Mess, a c…“
  - „"Not with the cobweb."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt pippa_7 („She dates her negatives and never deletes a frame, even the bad ones.“)
- rowan bezeugen silas_x_darkroom_terms („He lets Pippa keep a darkroom in the old meter room under the campus …“)
- Pippa-Foto „Mr. Grieve from behind, going off down a maintenance tunnel…“
- Rowan erfährt pippa_6 („She has three younger brothers at home in Ambermouth and misses being needed.“)
- Rowan erfährt pippa_x_meter_room („Her own darkroom is the disused meter room off the old boiler line of the maintenance tun…“)
- Notiz pippa: „Set up her own darkroom in the old meter room under the campus, through the boiler room b…“
- Notiz silas: „Found Pippa and Rowan in the old meter room under the campus. Lets her keep it as a darkr…“
- +pippa_own_darkroom

**Figuren (Anzahl Redezeilen):** pippa (36), silas (11)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `silas_like_3` („Being asked rather than told“) → Freetime silas
- `pippa_own_darkroom` → Logik in 55i-inya-pippa.js, Logik in 93-talk-g3.js
- `pippa_meter_no` → Logik in 55i-inya-pippa.js
<!-- GEN:END -->
