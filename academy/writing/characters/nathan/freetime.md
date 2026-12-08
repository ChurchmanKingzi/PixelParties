---
id: nathan
kind: freetime
---

# Nathan Whisper — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_nathan_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
TODO: wie die Figur in der Freetime klingt und worüber sie je Phase redet (Woche 1 nach Stufen, Woche 2, 3, 4); was sie Rowan je Affection-Stufe anbietet.

## Lücken und Ideen
TODO: konkrete fehlende Zellen der Abdeckung unten (Phase × Stufe × Wissen) mit je einer Gesprächsidee.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.nathan.schedule`): weekday: Morning lecture_hall, Midday classroom, Afternoon cafeteria, Evening bonfire_pit, Night commons_room · weekend: Morning commons_room, Midday arcade, Afternoon trial_dome, Evening bonfire_pit, Night commons_room

**Plätze im Spiel** (`STORY.talkAt`, 11): `commons_beach` (g2_nathan_eve), `quad` (g2_nathan_fair), `bonfire_pit` (g2_nathan_bonf), `main_street` (g2_nathan_town), `night_market` (g2_nathan_market), `beach_cove` (g2_nathan_beach), `quad` (g2_nathan_board), `duel_terraces` (g2_nathan_terr), `commons_beach` (g2_nathan_row), `commons_kitchen` (g2_nathan_kitchen), `bonfire_pit` (g2_nathan_pit)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js nathan --day N`.

### Gesprächsstufen (`talk_nathan_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 24 | 6 | 1 | **0** | 7 Fakten |
| evening1 | 1 | `Grund` | 20 | 8 | 1 | **0** | 3 Fakten |
| day2 | 2 | `Grund` `commons_room` `cafeteria` `gym` `commons_beach` `commons_kitchen` `bonfire_pit` | 58 | 24 | 1 | **0** | 2 Fakten |
| classes | 3, 5 | `Grund` | 14 | 5 | 0 | **0** | 2 Fakten |
| club_fair | 3–4 | `Grund` | 14 | 5 | 0 | **0** | 3 Fakten |
| bonfire | 5–6 | `Grund` | 14 | 5 | 0 | **0** | 3 Fakten |
| town | 6–7 | `Grund` | 12 | 4 | 1 | **0** | 1 Fakten |
| beach | 7 | `Grund` | 17 | 5 | 0 | **0** | 3 Fakten |
| week2 | ab 8 | `Grund` | 14 | 4 | 0 | **0** | 2 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | `Grund` | 12 | 3 | 0 | **0** | 3 Fakten |
| ambient | — | `Grund` | 4 | 0 | 0 | **0** | 3 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | 1 Vorrat-Zeilen | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | 1 Vorrat-Zeilen | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g2.js:132` (10 Zeilen):

- [UPK()] "ROWAN! …! I'm telling EVERYONE! I've told four people already and one of them was a gull!"
- [(s) => MORN(s) && KNOWS(s, "baylee_1")] baylee_1 … "Baylee's been up since half four. He fixed something. He won't say what." Suspicious. "I think it was me."
- [LADDER] "You're at …! Ranked counts! Every game! I played four yesterday and lost three, but the fourth was AMAZING!"
- [immer] "Still no sighting of Lilia Mann. Her chair's still empty. The plot THICKENS, Rowan. It's practically soup."
- [(s) => s.minutes >= 1050 && s.minutes < 1170] "Supper! Mama's doing the thing with the beans! You know the thing! Nobody knows the thing! It's a SECRET thing!"
- [(s) => s.minutes >= 600 && s.minutes < 840] "I'm going up to the Terraces after this! Come and watch me lose! No — WIN! Come and watch me win! Same thing, different face!"
- [AFTN] "It's SO HOT. Baylee says it's 'fine'. Baylee says everything's fine. He'd say a volcano was fine. He'd fix the volcano."
- [(s) => s.minutes >= 1260] "Bed! Not yet! In a minute! Tell me one thing first! Anything! I'll tell the spoon!"
- [(s) => s.day >= 3 && s.day <= 21] "Tomi says a whole class VANISHED up at Umbra House." Hushed, which for Nathan is a normal voice. "He charged me for the second half. I didn't buy it. I'm SCAR…
- [(s) => s.day === 23 && !s.flags["umb_ghost_seen"] && !s.flags["umb_ghost_was_us"]] umb_ghost_seen … umb_ghost_was_us … "You MISSED it! Ghost watch, last night, on the Quad! A light in Umbra House, window to window! Tavita came with a flask an…

### Abdeckung (Ziel: für jede Phase × Stufe eigene Zeilen)

| Phase | Stranger | Friendly | Friend | Trusted |
|---|---|---|---|---|
| post_placement | Grundfassung | Grundfassung (gleich) | Grundfassung (gleich) | Grundfassung (gleich) |
| evening1 | Grundfassung | Grundfassung (gleich) | Grundfassung (gleich) | Grundfassung (gleich) |
| day2 | Grundfassung | Grundfassung (gleich) | Grundfassung (gleich) | Grundfassung (gleich) |
| classes | Grundfassung | Grundfassung (gleich) | Grundfassung (gleich) | Grundfassung (gleich) |
| club_fair | Grundfassung | Grundfassung (gleich) | Grundfassung (gleich) | Grundfassung (gleich) |
| bonfire | Grundfassung | Grundfassung (gleich) | Grundfassung (gleich) | Grundfassung (gleich) |
| town | Grundfassung | Grundfassung (gleich) | Grundfassung (gleich) | Grundfassung (gleich) |
| beach | Grundfassung | Grundfassung (gleich) | Grundfassung (gleich) | Grundfassung (gleich) |
| tod | Grundfassung | Grundfassung (gleich) | Grundfassung (gleich) | Grundfassung (gleich) |
| Woche 2 (Tag 8–14) | week2 + Vorrat | week2 + Vorrat | week2 + Vorrat | week2 + Vorrat |
| Woche 3 (Tag 15–21) | — | — | — | — |
| Woche 4 bis Aktende (Tag 22–26) | 1 Tageszeilen | 1 Tageszeilen | 1 Tageszeilen | 1 Tageszeilen |

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("nathan", n)` bzw. `BOND(s, "nathan")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

### Wissenstore, die die Freetime schon nutzt

- `knows:nathan_3` „He is one of four brothers from Brinehaven, a harbor town, and grew up shouting…“ in `talk_nathan_post_placement`
- `knows:nathan_6` „He believes in aliens, bigfoot and a secret fourth major, and has a notebook of…“ in `talk_nathan_evening1`, `talk_nathan_day2`, `talk_nathan_town`
<!-- GEN:END -->
