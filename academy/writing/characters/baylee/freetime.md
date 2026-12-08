---
id: baylee
kind: freetime
---

# Baylee Halvorsen — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_baylee_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
TODO: wie die Figur in der Freetime klingt und worüber sie je Phase redet (Woche 1 nach Stufen, Woche 2, 3, 4); was sie Rowan je Affection-Stufe anbietet.

## Lücken und Ideen
TODO: konkrete fehlende Zellen der Abdeckung unten (Phase × Stufe × Wissen) mit je einer Gesprächsidee.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.baylee.schedule`): weekday: Morning lecture_hall, Midday classroom, Afternoon greenhouse, Evening commons_kitchen, Night commons_room · weekend: Morning commons_beach, Midday orchard, Afternoon job_board, Evening bonfire_pit, Night commons_room

**Plätze im Spiel** (`STORY.talkAt`, 9): `commons_beach` (g2_baylee_eve), `quad` (g2_baylee_fair), `bonfire_pit` (g2_baylee_bonf), `harbor` (g2_baylee_town), `beach_cove` (g2_baylee_beach), `commons_beach` (g2_baylee_steps), `commons_beach` (g2_baylee_shutters), `commons_kitchen` (g2_baylee_kitchen), `commons_beach` (g2_baylee_porch)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js baylee --day N`.

### Gesprächsstufen (`talk_baylee_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 20 | 6 | 3 | **0** | 6 Fakten |
| evening1 | 1 | `Grund` | 11 | 6 | 1 | **0** | 4 Fakten |
| day2 | 2 | `Grund` `greenhouse` `quad` `cafeteria` `gym` `commons_kitchen` `commons_room` | 50 | 23 | 0 | **0** | 4 Fakten |
| classes | 3, 5 | `Grund` | 14 | 5 | 0 | **0** | 1 Fakten |
| club_fair | 3–4 | `Grund` | 15 | 7 | 1 | **0** | 5 Fakten |
| bonfire | 5–6 | `Grund` | 17 | 8 | 0 | **0** | 2 Fakten |
| town | 6–7 | `Grund` | 13 | 6 | 0 | **0** | 2 Fakten |
| beach | 7 | `Grund` | 10 | 4 | 0 | **0** | 4 Fakten |
| week2 | ab 8 | `Grund` | 14 | 6 | 0 | **0** | 3 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | `Grund` | 12 | 4 | 0 | **0** | 1 Fakten |
| ambient | — | `Grund` | 4 | 0 | 0 | **0** | 3 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g2.js:585` (8 Zeilen):

- [UPK()] "…." A long pause. "Thought you'd want to know."
- [(s) => s.minutes >= 480 && s.minutes < 840] "Greenhouse, mornings. Seedlings want pricking out." A pause. "Trixie talks to 'em. I don't. They grow either way."
- [AFTN] "Hot." A long look at the sky. "Rain'd be nice." Another look. "Won't, though. Sky's wrong for it."
- [immer] "Ladder's like a hill." A pause. "Walk up slow. Don't look back much."
- [(s) => s.minutes >= 660 && s.minutes < 840] "Nathan's up the Terraces, probably." A pause. "Can hear him from the greenhouse, some days."
- [(s) => s.minutes >= 1020 && s.minutes < 1140] "Supper's at six. Mama does thirds if you finish seconds." A pause. "I finish seconds."
- [KN("baylee_4")] baylee_4 … "Saw a Trex on the Terraces." He seems quietly pleased. "Arms still wrong. Always wrong."
- [(s) => s.minutes >= 1260] "Night." A pause. "Sleep. Board'll still be there."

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

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("baylee", n)` bzw. `BOND(s, "baylee")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

### Wissenstore, die die Freetime schon nutzt

- `knows:baylee_1` „He gets up at half past four every morning because he never learned how not to.“ in `talk_baylee_post_placement`
- `knows:baylee_3` „He found the game at nineteen, from a starter deck left on a feed-store counter.“ in `talk_baylee_post_placement`
- `knows:baylee_x_dairy_farm` „He comes from a dairy farm with some corn, 'north of everything'.“ in `talk_baylee_post_placement`
- `knows:baylee_5` „He cannot swim and has never seen the ocean before the ferry.“ in `talk_baylee_evening1`, `talk_baylee_club_fair`
<!-- GEN:END -->
