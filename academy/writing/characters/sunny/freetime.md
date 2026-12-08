---
id: sunny
kind: freetime
---

# Sunniva "Sunny" Aldane — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_sunny_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
TODO: wie die Figur in der Freetime klingt und worüber sie je Phase redet (Woche 1 nach Stufen, Woche 2, 3, 4); was sie Rowan je Affection-Stufe anbietet.

## Lücken und Ideen
TODO: konkrete fehlende Zellen der Abdeckung unten (Phase × Stufe × Wissen) mit je einer Gesprächsidee.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.sunny.schedule`): weekday: Morning pool, Midday classroom, Afternoon pool, Evening gym, Night rare_room · weekend: Morning beach_cove, Midday boathouse, Afternoon pool, Evening hot_springs, Night rare_room

**Plätze im Spiel** (`STORY.talkAt`, 6): `commons_shore` (g3_pp), `commons_shore` (g3_e1), `quad` (g3_cf), `bonfire_pit` (g3_bf), `night_market` (g3_nm), `beach_cove` (g3_bd)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js sunny --day N`.

### Gesprächsstufen (`talk_sunny_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 20 | 5 | 1 | **0** | 15 Fakten |
| evening1 | 1 | `Grund` | 19 | 8 | 1 | **0** | 8 Fakten |
| day2 | 2 | `Grund` `rare_lobby` | 21 | 10 | 0 | **0** | 5 Fakten |
| classes | 3, 5 | `Grund` | 14 | 4 | 0 | **0** | 4 Fakten |
| club_fair | 3–4 | `Grund` | 9 | 3 | 1 | **0** | 8 Fakten |
| bonfire | 5–6 | `Grund` | 9 | 2 | 0 | **0** | 4 Fakten |
| town | 6–7 | `Grund` | 18 | 6 | 0 | **0** | 4 Fakten |
| beach | 7 | `Grund` | 9 | 3 | 0 | **0** | 4 Fakten |
| week2 | ab 8 | `Grund` | 13 | 5 | 0 | **0** | 4 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | **fehlt** | | | | | |
| ambient | — | `Grund` | 4 | 0 | 0 | **0** | 2 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g3.js:2753` (8 Zeilen):

- [immer] ), t: (s) => { const e = NEXTE(s, … ); return … Heads up: … + e.when + … + e.where +
- [immer] \"Two k done before breakfast! Pool was empty. Just me and the line on the bottom. Best conversation I've had all day.\"
- [immer] \"Swim squad this afternoon, Wednesday, at the pool! Bring a towel and no dramas. I've got a whistle and I'm not afraid to use it.\"
- [immer] \"Noor's in the library till six. If you need a ruling, that's where it lives. Knock on the table, not the book. She hates it when you knock on the book.\"
- [immer] \"Coach Delgado's got the Battle Team in the Great Arena till six. Door's shut. I stood outside once and listened. It sounds like a very polite war.\"
- [immer] \"Six o'clock, five lengths of your cove! Two hundred meters point to point. Come and count. If you lose count, I'm adding two.\"
- [immer] \"Saw your line on the board. … Up there with the quick ones. Don't get comfy; comfy's slow. … Plenty of board above you. That's not bad news. That's a lane.
- [immer] \"Hey, Wildcard!\" A wet high five, whether you wanted one or not. \"Nothing to report. Water's good. That's the report.\"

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
| tod | — | — (gleich) | — (gleich) | — (gleich) |
| Woche 2 (Tag 8–14) | week2 + Vorrat | week2 + Vorrat | week2 + Vorrat | week2 + Vorrat |
| Woche 3 (Tag 15–21) | — | — | — | — |
| Woche 4 bis Aktende (Tag 22–26) | — | — | — | — |

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("sunny", n)` bzw. `BOND(s, "sunny")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

Fehlende Stufen: tod (es gilt dann die jüngste frühere Stufe).

### Wissenstore, die die Freetime schon nutzt

- `knows:sunny_x_prefers_sea` „She would rather swim in the sea than in Rare Hall's fifty-meter pool, because …“ in `talk_sunny_post_placement`, `talk_sunny_evening1`
- `knows:baylee_5` „He cannot swim and has never seen the ocean before the ferry.“ in `talk_sunny_club_fair`
<!-- GEN:END -->
