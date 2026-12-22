---
id: umb_door
title: Die Tür von Zimmer 9
day: 25
time: "22:30"
block: Bewegung IV „The Door“
strand: main
duty: skippable
thread: umbra
covers: [umb_door]
status: ok
---

# Die Tür von Zimmer 9

## Kurzfassung
Höhepunkt des Arcs. Donnerstagnacht gehen Viktor und Rowan mit Taschenlampe und Brechstange durch Zaun und Spülküche ins Haus und hinauf. Unter Tür 9 liegt ein Streifen Lampenlicht. Rowan legt Viktor die Hand auf die Schulter, sagt „Knock“ oder „Use the bar“ – dann dreht sich innen ein Schlüssel: Mr. Grieve sitzt auf einem Feldbett im Arbeitszimmer von Professor Hale. Er erkennt Viktor an seinem Gang, lässt sie von der Schwelle schauen (über dem Schreibtisch Viktors Kinderzeichnung) und bestellt beide für Sonntag zum Leuchtturm: „Ask me then. Ask me straight.“

## Festgelegt
Voraussetzung (JOIN): `viktor_trust`, `umbra_entered`, `umb_lamp_seen`, kein `umb_told_tavita`, kein `umb_door_declined`, kein `viktor_cut_off`; Tag 25, 22:00–22:45 Viktor hinter der Sternwarte. Ohne Rowan geht Viktor allein (`umb_viktor_sunday`).

Auf jedem Pfad (wenn die Szene läuft):
- Viktor auf dem alten Vermessungsstein. Mit `or_viktor_ridgepath` (Tour, Tag 2) denkt Rowan an Viktors Frage am Tor: "Our second day, at the gate, he asked Tavita about this path. Keep-off, Tavita said. Mm, said Viktor." Begrüßung je nach Vornacht: "You came. Good." (Pakt) / "You said daylight. … It isn't." / "You said leave it. … So did I. For nine years." / "You worked it out."
- Rucksack: Taschenlampe mit halb abgeklebtem Glas, Seil, kurze Eisenstange mit flachem Ende ("From the boathouse. If it's locked, it comes off.").
- Weg: Kamm, Zaunlücke (Gartendraht), Spülküche, Küche, Flur mit den Jacken, Treppe; oben alle Türen offen, unter der letzten ein ruhiger gelber Lichtstreifen. Viktor legt die flache Hand auf den abgegriffenen Fleck: "Somebody's done this for years."
- Silas schließt von innen auf, geht zurück und setzt sich, bevor die Tür ganz aufschwingt. Er sitzt auf einem gemachten Feldbett unter der Traufe, Sturmlaterne niedrig, die Mütze in beiden Händen. "Not my business. But it's my lock." → `silas_x_sits_in_room9`. Zu Viktor: "You've his walk. I knew it on the quay. … Your father's. He tipped his hat to this house every morning, going down to his work. Made the lads laugh. He did it anyway." → `silas_x_knew_hale` (Viktor Zeuge).
- Zimmer 9 (nur von der Tür gesehen): schmales Arbeitszimmer unter dem Dach, neun Jahre Staub; Regale mit Grabungsberichten und gebundenen Abreibungen; eine Wand voller Inselkarten mit Nadeln und Faden (zu weit weg zum Lesen); Feldschreibtisch unter dem Fenster mit Silas' Laterne und einer kalten Messing-Öllampe mit trockenem Docht, Pfeife, Becher mit Teerand. Über dem Schreibtisch eine Buntstiftzeichnung: Mann mit großem Hut und einer Schaufel größer als er, signiert VIKTOR. "I drew that. … I was ten. I sent it in a letter." Silas: "He pinned it the day it came. Showed it to the whole house. Said the hat was wrong. Said he'd buy one like it." → `viktor_x_drawing_room9`, `rowan_x_room9_threshold`. Viktor bleibt mit den Stiefelspitzen genau auf der Schwelle; niemand geht hinein, nichts wird mitgenommen ("Nothing goes out of this room.").
- Silas: "Sunday. After I've wound the clock. Come to the light, the both of you. … Ask me then. Ask me straight." → `umb_sunday` (Termin Tag 28, Leuchtturm, nach 09:30), `silas_x_sunday`. Er schließt Zimmer 9 mit dem blanken Schlüssel 9 vom alten Eisenring und führt beide durch die Vordertür hinaus: "You came in like thieves. You can go out like guests." Er geht selbst Richtung Trail davon. Mit `or_viktor_keeper` (Rowan erkannte an der Arena, dass Viktor ging, wenn der Keeper auf dem Quad war) sagt Viktor leise: "After the clock. He's on the Quad till then. … You had his mornings worked out at the Arena."
- Mit `viktor_journal_seen` hat Viktor Silas' Blick schon gedeutet: "I saw you look. Say whose." statt "Whose walk."; unten "I saw him know. On the quay. … I could have asked." Sonst unten an der Sternwarte: "He knew on the quay. … Everyone on this island knew but me." (`viktor_x_everyone_knew`). Rückkehr 00:47 (Tag 26), Dmitris Veranda ist noch hell; `umb_door_night`, `umb_door_done`.

Je nach Wahl:
- Vor der Tür: Hand auf die Schulter (+1); „Knock.“ → Viktor klopft zweimal höflich, `umb_knocked`, Silas: "You knocked. That counts."; „Use the bar.“ → Silas von drinnen: "Don't you mark that door." `umb_bar`, silas −1, dann "Put that down, lad. It's the boathouse's".
- Silas über Rowan: mit `umb_lied_silas` je nach Lüge (`umb_lied_silas_boy` / `umb_lied_silas_lock` / sonst Linse) "And you told me once you'd not been out with him." / "…the padlock wasn't you." / "…the lens was done, back and front." + "I remember what I'm told."; mit `umb_reached_ring` "you're the one reached for my ring at the light"; nach ehrlicher Arbeit "you polished my lens and didn't use your sleeve"; nach Fassung B "Monday last you had a lamp lit downstairs while half the Commons stood on the Quad with a frying pan. … I was on the stair. I counted them."
- An der Schwelle: schweigend daneben stehen (viktor +2, silas +1); „he has a right to be in here“ → "Aye. And I've a right to be asked." (`umb_spoke_for_viktor`; mit Lüge über den Jungen zusätzlich "By folk who don't say 'no' to me when they mean 'once'. … But he didn't lie to me. You did.", mit anderer Lüge "By folk who tell me straight. … He didn't lie to me. You did."); „We were only looking around.“ → Lüge, `umb_lied_silas`, `umb_door_lie`, silas −2 (Akt 2: kein Schlüssel 9 von Silas); „Give him the key.“ → "No." `umb_gave_key_demand`, −1; Jacke gestehen (nur mit `umb_took`: „I took a jacket down off its hook last time. … I put it back.“) → "I know. The dust on the shoulders was wrong. … That was well done, to say it." `umb_jacket_promised` (Name historisch: gestanden, nichts versprochen), silas +2. Im Flur hängt die Jacke, wie Rowan sie zurückgehängt hat.
- Ohne Jacken-Geständnis: "Nine years. You've had the key nine years." – "I have. I've kept it nine years for somebody to ask me for it. In daylight, with a reason. Not through the scullery."
- Mit `umb_suggested_silas`: "Your friend had the right of it."
- Unten: „Now you know he'll talk.“ ("Sunday.") / „Are you all right?“ ("No. Yes. Mm.") / bis Bungalow 5 begleiten (Viktor stellt Ed wie jede Nacht eine zweite Flasche Wasser ans Bett, "Thanks.").

Nicht aufgeklärt: was Silas am Sonntag sagen wird, warum er in Zimmer 9 sitzt (nur dass er es seit Jahren tut), was auf den Karten an der Wand steht. Kein Übernatürliches; das Licht war Mr. Grieve. Hale erscheint nicht als lebendig.

## Ton
Langsam aufgebaute Spannung, die in Menschlichkeit statt Schrecken auflöst; Silas trägt mit wenigen schweren Sätzen, Viktor mit dem, was er nicht sagt. Die Kinderzeichnung ist der emotionale Kern.

## Offene Fäden
- Sonntag (Tag 28), Leuchtturm nach dem Uhraufziehen: „Ask me straight“ – liegt in Akt 2, muss dort ausgespielt werden (Flags `umb_sunday`, `umb_door_lie`, `umb_lied_silas`, `umb_jacket_promised`, `umb_gave_key_demand`).
- Die Karten an der Wand und Hales Berichte in Zimmer 9.
- Viktors „Everyone on this island knew but me“.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~2044 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_door` — 59-arc1-door.js:341 · ~2044 Wörter

**Auslöser:**
- Platz `old_observatory` (viktor) → `umb_door`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `or_viktor_keeper` ← `or_tour_stations` (Tag 2, „Die Commons-Tour mit Tavita von Brunnen bis Tor“) [Option „"You went when you knew he'd be away."“]
- `or_viktor_ridgepath` ← `or_tour_stations` (Tag 2, „Die Commons-Tour mit Tavita von Brunnen bis Tor“)
- `umb_door_done` ← (Motor/Hülle oder nie gesetzt)
- `umb_door_night` ← (Motor/Hülle oder nie gesetzt)
- `umb_door_pact` ← `umb_star_fig` (Tag 24, „Sternennacht an der alten Sternwarte“) [über umb_star_fig › wenn nicht !!(s.flags || {})[k] › wenn nicht !!(s…]
- `umb_ghost_was_us` ← `umb_ghost_inside` (Tag 22, „Wache unter dem Baum, während der Quad zusieht“)
- `umb_lied_silas_boy` ← `umb_locks` (Tag 9–26, „Die Schlösser auf dem Kamm“) [wenn !!(s.flags || {})[k] › Option „"No."“]
- `umb_lied_silas_lock` ← `umb_locks` (Tag 9–26, „Die Schlösser auf dem Kamm“) [wenn !!(s.flags || {})[k] › Option „"Not me."“]
- `umb_reached_ring` ← `umb_locks` (Tag 9–26, „Die Schlösser auf dem Kamm“) [Option „Reach for the ring.“]
- `umb_said_leave` ← `umb_star_fig` (Tag 24, „Sternennacht an der alten Sternwarte“) [über umb_star_fig › wenn nicht !!(s.flags || {})[k] › wenn nicht !!(s…]
- `umb_suggested_silas` ← `umb_star_fig` (Tag 24, „Sternennacht an der alten Sternwarte“) [über umb_star_fig › wenn nicht !!(s.flags || {})[k] › wenn nicht !!(s…]
- `umb_took` ← `umb_scullery` (Tag 18–21, „Durch die Spülküche ins Haus“) [Option „"I'm coming in."“ › Option „The coat hooks in the hall.“ › we…]
- `viktor_journal_seen` ← `umb_journal` (Tag 10–26, „Das Tagebuch am Wasserfall“)

**Entscheidungen des Spielers:**
- Auswahl
  - „Put your hand on his shoulder.“ → Affection viktor +1 (Hand on the shoulder at the door)
  - „"Knock."“ → +umb_knocked
  - „"Use the bar. Now."“ → +umb_bar; Affection silas -1 (Put a bar to the door)
- Auswahl
  - „Say nothing. Stand beside him.“ → Affection viktor +2 (Stood beside him at the door); Affection silas +1 (Knows when to hold his tongue)
  - „"Mr. Grieve, he has a right to be in here."“ → +umb_spoke_for_viktor; Affection silas +1 (Spoke up for the boy); Affection viktor +1 (Spoke up for him)
  - „"We were only looking around."“ → +umb_lied_silas; +umb_door_lie; Affection silas -2 (Lied to him, at that door)
  - „"Give him the key."“ → +umb_gave_key_demand; Affection silas -1 (Told him to hand over the key)
  - „"I took a jacket off its hook last time. I put it back."“ (nur wenn !!(s.flags || {})[k]) → +umb_jacket_promised; Affection silas +2 (Owned up to the jacket)
- Auswahl
  - „"Now you know he'll talk."“ → Affection viktor +1 (Pointed him at Sunday)
  - „"Are you all right?"“ → Affection viktor +1 (Asked if he was all right)
  - „Walk him to the steps of five.“ → Affection viktor +1 (Walked him home)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt silas_x_sits_in_room9 („He sits in room 9 of Umbra House some nights, the lantern turned low and his cap in his h…“)
- Rowan erfährt silas_x_knew_hale („He knew Professor Hale: "He tipped his hat to this house every morning. Made the lads lau…“)
- viktor bezeugen silas_x_knew_hale („He knew Professor Hale: "He tipped his hat to this house every mornin…“), silas_x_sits_in_room9 („He sits in room 9 of Umbra House some nights, the lantern turned low …“)
- Rowan erfährt viktor_x_drawing_room9 („A crayon drawing he made at ten, a man with a shovel, signed VIKTOR, hangs over the desk …“)
- silas bezeugen viktor_x_drawing_room9 („A crayon drawing he made at ten, a man with a shovel, signed VIKTOR, …“)
- Rowan erfährt rowan_x_room9_threshold („He stood at the threshold of room 9 in Umbra House with Viktor while Mr. Grieve sat insid…“)
- +umb_sunday
- Rowan erfährt silas_x_sunday („He told Viktor to come to the lighthouse on Sunday, after he has wound the clock, and to …“)
- viktor bezeugen silas_x_sunday („He told Viktor to come to the lighthouse on Sunday, after he has woun…“)
- Notiz silas: „Sat in room 9 of Umbra House with the lamp low. Asked you and Viktor to the lighthouse on…“
- Notiz viktor: „A drawing he made at ten hangs over the desk in room 9.“
- Rowan erfährt viktor_x_everyone_knew („After room 9: "He knew on the quay. Everyone on this island knew but me."“) — wenn !(s.flags || {})[k]

**Figuren (Anzahl Redezeilen):** silas (27), viktor (18)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_knocked` → Logik in 59-arc1-door.js
- `umb_lied_silas` → `umb_boat` (Tag 15–26, „UMBRA II und Gull Rock“), Logik in 59-arc1-door.js
<!-- GEN:END -->
