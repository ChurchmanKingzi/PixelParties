---
id: rl_start
title: Auslosung der Rallye-Teams auf dem Market Square
day: 2
time: "15:50"
block: Rallye
strand: spine
duty: mandatory
thread: rally
covers: [rl_start]
status: ok
---

# Auslosung der Rallye-Teams auf dem Market Square

## Kurzfassung
Um 15:50 holt Inya Rowan ab, von den Terraces, vom Campus oder aus der Stadt, denn sie will die Rallye gewinnen. Auf dem Market Square erklären Bürgermeister Pelletier und Stadtschreiberin Petra die Regeln, und das Los aus dem Hummerkorb macht Rowan zum Herring mit Victoria Capulet und Ashton Beaumont-Lyle. Inya landet bei den Gulls. Tomi verteilt die Rallye-Decks, Victoria bekommt den Laufzettel, und um 16:00 läutet die Glocke.

## Festgelegt
**Auf jedem Pfad:**
- Inya: „It's teams. Threes. … I'm not losing to a parade. Not on the first day.“ Wahl:
  - „Let's win it.“ → Inya +1.
  - „meant to be fun“ → „Winning is fun. Losing is just walking.“
  - „drawn by lot?“ → „Lots can be stood next to.“
  Danach gilt `rl_inya_pickup`. Sie bringen einen der Elektrowagen der Academy, in der Stadt geht es zu Fuß.
- Hat Rowan auf der Tour zugesagt „I'll find you after two, Inya.“ (`or_inya_after_two`, `or_s_terraces`) und heute nicht gegen sie gespielt (weder Ranked `lad_played_inya` noch Freizeitduell `dw_inya`), sagt sie beim Abholen (außerhalb der Terraces): "You said after two. It's ten to four (gone four). I kept the seat opposite till half past three." und schreibt etwas ins Notizbuch. Hat er gegen sie gespielt und holt sie ihn auf den Terraces ab: "You said after two, and you sat down. … Noted."
- Bürgermeister Augustin Pelletier (`met_augustin`): „Port Mulligan and the Academy: two hands, one deck!“ Die Regeln:
  - zehn Stationen, an jeder ein Bürger mit einer Murmel aus Lavaglas („from the crater, polished in the old print works“);
  - fünf beliebige Murmeln reichen, dann zurück auf den Platz;
  - alle spielen dasselbe schwache Town Rally Deck, nur Commons;
  - gewonnene Karten baut jedes Team selbst ein, und das Deck darf man danach behalten;
  - Rally Tokens aus Messing gibt es einmal bei Ox' Fischauktion um 18 Uhr auszugeben;
  - danach folgt der Gauntlet, und die Sieger bekommen Booster pro Person.
- Petra Nyqvist führt das Register: „Nobody argues with the register.“ Wertung:
  - zählt die Stadtuhr beim Einlauf mit fünf Murmeln;
  - jeder Fehlversuch an einer Station kostet +15 Minuten, ebenso jedes verlorene Gauntlet-Brett;
  - die Uhr steht still und springt pro Murmel um 40 Minuten vor.
- Die Teams, gelost und alle Kragen gemischt:

| Team | Mitglieder |
|---|---|
| Gulls | Inya, Eberhart, Anni |
| Eels | Gideon, Livvie, Noor |
| Marlins | Magnus, Baylee, Sunny |
| Crabs | Georgie, Freya, Marit |
| Oysters | Jessica, Nathan, Pippa |
| Herrings | Rowan, Victoria, Ashton |

  Dazu Sprats, Squids, Groupers, Anchovies, Lobsters und Urchins (Besetzung siehe `RL.TEAMS`). Das macht 36 Spieler.
- Tomi spielt nicht mit. Er führt die Tafel und das Wettbuch und setzt 11:1 auf die Herrings. Freddie fehlt, „because she's swimming round the island“.
- Ashton: „Herrings. … There's been a clerical error. I'm a Beaumont-Lyle.“ Er nennt Rowan „the Wildcard“ und hat seine Placement-Replays gesehen. Victoria: „A herring is silver. I do not mind silver.“ und „I should like to know the plan, please. With times.“
- Je nach Bekanntschaft gibt es `met_ashton`, `met_victoria` und `met_tomi`. Victoria und Ashton folgen Rowan (`follow_victoria`, `follow_ashton`). Flag `rl_started`, Phase „on“, Uhr 16:00.
- Das Rallye-Deck hat sechzig Karten und drei Heroes, alle Commons mit dem Anker von Port Mulligan.

## Ton
Volksfest auf dem Marktplatz: Der Bürgermeister ist jovial, Petra pedantisch, Inya kampflustig. Victoria und Ashton bilden vom ersten Satz an ein ungleiches Paar.

## Offene Fäden
- Inyas Rivalität: „Gauntlet. I'll see you there.“
- „Polished in the old print works“ passt zu Leonas Bemerkung über die alte Druckerei.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~1956 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `rl_start` — 97t-rally-teams.js:240 · ~1956 Wörter

**Auslöser:**
- Ereignis `rl_start` → `rl_start`, Tag 2 15:50–23:00

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `follow_ashton` ← (Motor/Hülle oder nie gesetzt)
- `follow_victoria` ← (Motor/Hülle oder nie gesetzt)
- `or_inya_after_two` ← `or_tour_stations` (Tag 2, „Die Commons-Tour mit Tavita von Brunnen bis Tor“) [Option „"I'll find you after two, Inya."“]
- `rl_started` ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- Auswahl
  - „"I'm in. Let's win it."“ → Affection inya +1 (Said we'd win it together)
  - „"It's a town rally, Inya. It's meant to be fun."“
  - „"Isn't it drawn by lot?"“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +rl_notice
- +rl_inya_pickup
- lernt augustin kennen (Augustin Pelletier)
- lernt ashton kennen (Ashton Beaumont-Lyle) — wenn KN(s, id) === n
- lernt victoria kennen (Victoria Capulet) — wenn KN(s, id) === n
- lernt tomi kennen (Tomás "Tomi" Reyes) — wenn !MT(s, id)

**Figuren (Anzahl Redezeilen):** inya (18), augustin (13), ashton (7), victoria (7), petra (3), tomi (3), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `rl_notice` → Logik in 97-rally.js
- `rl_inya_pickup` → Logik in 97t-rally-teams.js
<!-- GEN:END -->
