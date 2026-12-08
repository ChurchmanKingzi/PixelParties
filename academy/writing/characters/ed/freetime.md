---
id: ed
kind: freetime
---

# Ed Venture — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_ed_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
TODO: wie die Figur in der Freetime klingt und worüber sie je Phase redet (Woche 1 nach Stufen, Woche 2, 3, 4); was sie Rowan je Affection-Stufe anbietet.

## Lücken und Ideen
TODO: konkrete fehlende Zellen der Abdeckung unten (Phase × Stufe × Wissen) mit je einer Gesprächsidee.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.ed.schedule`): weekday: Morning lecture_hall, Midday classroom, Afternoon jungle_trail, Evening commons_kitchen, Night commons_room · weekend: Morning waterfall, Midday cliff_path, Afternoon tide_pools, Evening bonfire_pit, Night commons_room

**Plätze im Spiel** (`STORY.talkAt`, 8): `beach_cove` (g2_ed_post), `commons_beach` (g2_ed_eve), `quad` (g2_ed_fair), `bonfire_pit` (g2_ed_bonf), `main_street` (g2_ed_town), `night_market` (g2_ed_market), `beach_cove` (g2_ed_beach), `beach_cove` (g2_ed_rocks)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js ed --day N`.

### Gesprächsstufen (`talk_ed_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 18 | 6 | 1 | **0** | 12 Fakten |
| evening1 | 1 | `Grund` | 12 | 6 | 0 | **0** | 6 Fakten |
| day2 | 2 | `Grund` `commons_beach` `cafeteria` `gym` `beach_cove` `main_street` | 49 | 20 | 1 | **0** | 2 Fakten |
| classes | 3, 5 | `Grund` | 14 | 5 | 0 | **0** | 2 Fakten |
| club_fair | 3–4 | `Grund` | 11 | 3 | 0 | **0** | 4 Fakten |
| bonfire | 5–6 | `Grund` | 18 | 9 | 0 | **0** | 2 Fakten |
| town | 6–7 | `Grund` | 14 | 6 | 0 | **0** | 3 Fakten |
| beach | 7 | `Grund` | 14 | 4 | 0 | **0** | 2 Fakten |
| week2 | ab 8 | `Grund` | 18 | 8 | 0 | **0** | 3 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | `Grund` | 12 | 3 | 0 | **0** | 1 Fakten |
| ambient | — | `Grund` | 6 | 0 | 0 | **0** | 4 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g2.js:1024` (9 Zeilen):

- [UPK()] "Did you hear? …! Is it dangerous? It's probably not dangerous. I'm going anyway!"
- [(s) => s.minutes >= 420 && s.minutes < 660] "Morning! I'm on our steps till eleven, working on my list. It's got nineteen things on it now! Four are ticked!"
- [(s) => s.minutes >= 720 && s.minutes < 840] "I'm going to the arcade in town at lunch. There's a claw machine I think is rigged. I'm going to find out HOW rigged."
- [AFTN] "It's so hot the rocks past the cove are too hot to climb! I checked! Twice! Once with my hand and once with my whole self!"
- [immer] "I played a second-year with spiders on the Terraces! I lost! It was GREAT! He had a spider that ate my monkey!"
- [(s) => !!s.flags["met_viktor"] && s.minutes >= 420 && s.minutes < 840] met_viktor … "Viktor's usually up at the lighthouse in the mornings. He says he's mapping. I think he's just looking at the sea really hard."
- [(s) => s.day === 3 && s.minutes >= 630 && !!s.flags["met_viktor"] && !(s.scenesDone || {}…] met_viktor … umb_rollcall … "Lore was WEIRD. Professor Ashdown read the roll and said Viktor's name like it was HOT. Like a pan handle!" He thinks. "He sat at …
- [ED_EXP] "Expedition Number One! Tide pools, three o'clock …, low water! Bring nothing you mind losing! That's the whole rule!"
- [(s) => s.minutes >= 1080] "Main Street after supper! There's a man who sells rope by the yard and he lets you try the knots!"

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
| Woche 4 bis Aktende (Tag 22–26) | — | — | — | — |

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("ed", n)` bzw. `BOND(s, "ed")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

### Wissenstore, die die Freetime schon nutzt

- `knows:ed_dislike_5` „Anyone touching the hat“ in `talk_ed_post_placement`
- `knows:ed_x_arena_ledge` „On the orientation tour he climbed onto the ledge under the Great Arena banners…“ in `talk_ed_day2@cafeteria`
<!-- GEN:END -->
