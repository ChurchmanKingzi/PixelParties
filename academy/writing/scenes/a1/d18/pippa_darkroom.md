---
id: pippa_darkroom
title: Die Dunkelkammer
day: 18
time: "15:30"
block: 
strand: side
duty: optional
thread: romance
covers: [pippa_darkroom]
status: neu
---

# Die Dunkelkammer

## Kurzfassung
Donnerstag, Pippas zwei Stunden in der Dunkelkammer des Fotoklubs (Schrank hinter der Pinnwand der Student Lounge). Georgie ist „die Uhr“ und sagt Belichtung, Entwickler, Stopp und Fixierer in ihrer Spieltisch-Sprache an; Pippa prüft vorher, ob sie gegessen hat. Um halb fünf geht Georgie und sagt Rowan an der Tür, was Pippa über ihn sagt. Danach sind die beiden allein im Rotlicht.

## Festgelegt
- Tag 18, 15:30–17:00, auf dem Campus, einmal; nur mit Pippa-Route oder `talk_pippa_darkroom` (damit ist dieser Haken eingelöst).
- Erster Abzug: Pippa am Strand (`pippa_gh_by_rowan`) oder Georgie am Strandtisch.
- Danach die Bilder der Movie Night: `mn_pippa_shot_by_rowan` (Pippa im Leinwandlicht; „You're first. That's the rule.“) bzw. `mn_pippa_shot_rowan` (Rowans Gesicht; sie behält einen Abzug).
- War das Foto versprochen (`pippa_photo_promised`), löst Pippa es hier ein: `pippa_photo_given`, Pippa +1 (PROMISES in profile-ui).
- Auf der Route: Kuss im Rotlicht (Pippa +2) oder Hand halten (+1). Flag `pippa_darkroom_done`; Fakt `pippa_x_darkroom_georgie`.
- Ort: Das ist die Dunkelkammer des Fotoklubs. Pippas eigene, improvisierte Dunkelkammer im alten Zählerraum der maintenance_tunnels (Bibel, Akt 2: Durchsuchung um Tag 70) richtet sie sich später ein, wenn sie die Tunnel kennt, weil die Klubkammer von Zweitjährigen ausgebucht ist.
- Opferbindung (Bibel plot.HOSTS.pippa.victims): Georgie steht sichtbar neben Pippa; Akt 1 ohne Vorzeichen.

## Ton
Warm, still, Rotlicht; Georgie trägt die erste Hälfte mit ihrer Schiedsrichter-Sprache, Pippa die zweite.

## Offene Fäden
- Wann Pippa die Dunkelkammer im alten Zählerraum einrichtet, ist noch ohne Szene.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~1413 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `pippa_darkroom` — 55g-victims-weave2.js:84 · ~1413 Wörter

**Auslöser:**
- Ereignis `pp_pippa_darkroom` → `pippa_darkroom`, Tag 18 15:30–17:00

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `mn_pippa_shot_by_rowan` ← `mn_pippa` (Tag 11, „Neben Pippa im Kino“) [Option „"Only if I get to take one of you."“ › wenn AF(s, "pippa") >=…]
- `mn_pippa_shot_rowan` ← `mn_pippa` (Tag 11, „Neben Pippa im Kino“) [Option „"Go on."“]
- `pippa_photo_promised` ← `pippa_lenscap` (Tag 1, „Pippa bekommt ihren Objektivdeckel zurück“) [Option „Give Pippa the lens cap you found.“]
- weiß `georgie_6` („Her father is a long-haul ferry engineer on the northern routes; she …“) ← `q_georgie_out` (Tag 10–89, „Ember's Wing III – Grün“); Freetime georgie [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.…]

**Entscheidungen des Spielers:**
- Auswahl
  - „"Show me."“
  - „"Not today, Pippa. Sorry."“ → Notiz pippa: „Asked Rowan along to her two hours in the photo club's darkroom on a Thursday. He couldn'…“; +pippa_darkroom_done
- Auswahl
  - „Tell her it's a good picture, and say exactly why.“ → Rowan erfährt pippa_like_6 („Honest reactions to her photos, even critical“); Affection pippa +1 (Honest about a print)
  - „"Can I do the next one?"“ → Rowan erfährt georgie_x_table („At a table her shyness vanishes; she plays in short, exact game language.“); Affection pippa +1 (Wanted to make a print himself); Affection georgie +1 (Counted with me)
  - „"Georgie, how does she know which ones are good?"“ → Rowan erfährt georgie_like_5 („Being asked to explain a line of play“); Affection georgie +1 (Asked me, not her)
- Auswahl [wenn !f(s)]
  - „"Thanks for showing me, Pippa."“ → Affection pippa +1 (Came into the cupboard)
  - „"You should have one of you on that line."“ → Rowan erfährt pippa_3 („She never appears in her own photographs.“)
- Auswahl [wenn !!(STORY.romance && STORY.romance.route(s) === id)]
  - „Kiss her. Ask first.“ → Affection pippa +2 (Kissed me in the darkroom)
  - „Take her hand. Stay where you are.“ → Affection pippa +1 (Held my hand in the red)
  - „"Show me how the enlarger works."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- lernt georgie kennen (Georgie Santa) — wenn !(s.flags || {})["met_" + id]
- Rowan erfährt pippa_2 („She has appointed herself Georgie Santa's big sister and checks she has eaten.“)
- rowan bezeugen pippa_x_darkroom_georgie („On Thursday afternoons Georgie keeps the clock for her in the photo c…“)
- +pippa_photo_given — wenn !!(s.flags || {})[k]
- Affection pippa +1 (Kept my promise, finally) — wenn !!(s.flags || {})[k]
- Notiz pippa: „Showed Rowan the photo club's darkroom on a Thursday, with Georgie on the stool as the cl…“
- Notiz georgie: „Kept the darkroom clock for Pippa on a Thursday afternoon while Rowan watched the prints …“
- +pippa_darkroom_done

**Figuren (Anzahl Redezeilen):** pippa (29), georgie (17)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `pippa_darkroom_done` → Logik in 55g-victims-weave2.js, Logik in 55i-inya-pippa.js
- weiß `pippa_2` („She has appointed herself Georgie Santa's big sister and checks she h…“) → `meet_pippa` (Tag 1, „Pippa – Filmrollen, große Schwester, Springbrunnen“)
<!-- GEN:END -->
