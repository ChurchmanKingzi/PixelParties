---
id: rafa
kind: freetime
---

# Rafael "Rafa" Okonjo — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_rafa_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
TODO: wie die Figur in der Freetime klingt und worüber sie je Phase redet (Woche 1 nach Stufen, Woche 2, 3, 4); was sie Rowan je Affection-Stufe anbietet.

## Lücken und Ideen
TODO: konkrete fehlende Zellen der Abdeckung unten (Phase × Stufe × Wissen) mit je einer Gesprächsidee.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.rafa.schedule`): weekday: Morning commons_kitchen, Midday classroom, Afternoon cafeteria, Evening commons_kitchen, Night rare_room · weekend: Morning fish_market, Midday commons_kitchen, Afternoon night_market, Evening bonfire_pit, Night rare_room

**Plätze im Spiel** (`STORY.talkAt`, 8): `commons_kitchen` (g3_pp), `commons_kitchen` (g3_e1), `quad` (g3_cf), `bonfire_pit` (g3_bf), `night_market` (g3_nm), `beach_cove` (g3_bd), `commons_kitchen` (g3_kit), `w_market` (_mk_512)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js rafa --day N`.

### Gesprächsstufen (`talk_rafa_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 16 | 4 | 1 | **0** | 13 Fakten |
| evening1 | 1 | `Grund` | 14 | 5 | 0 | **0** | 4 Fakten |
| day2 | 2 | `Grund` `fish_market` `harbor` `rare_lobby` | 34 | 11 | 1 | **0** | 3 Fakten |
| classes | 3, 5 | `Grund` | 10 | 3 | 0 | **0** | 3 Fakten |
| club_fair | 3–4 | `Grund` | 10 | 4 | 0 | **0** | 3 Fakten |
| bonfire | 5–6 | `Grund` | 14 | 7 | 0 | **0** | 7 Fakten |
| town | 6–7 | `Grund` | 14 | 5 | 0 | **0** | 5 Fakten |
| beach | 7 | `Grund` | 14 | 9 | 0 | **0** | 4 Fakten |
| week2 | ab 8 | `Grund` | 13 | 5 | 0 | **0** | 5 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | **fehlt** | | | | | |
| ambient | — | `Grund` | 5 | 0 | 0 | **0** | 2 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g3.js:1649` (8 Zeilen):

- [immer] ), t: (s) => { const e = NEXTE(s, … ); return … + CAP(e.what) + … + e.when + … + e.where +
- [immer] \"Supper's at Mama's from six till half seven. She's doing beans. She's always doing beans. That's not a complaint; that's a religion.\"
- [immer] \"Cas is out at the lighthouse, calling the lamp. Take him a roll if you're going that way. He forgets. He's describing the sea, and the sea doesn't feed you.\"
- [immer] \"Fish market in Port Mulligan opens at six. By seven the good boats are gone. By eight it's just the gulls and the man who talks about his knee.\"
- [immer] \"Friday. Fire on the Commons beach tonight. I've got the grill if Mama says yes, and Mama says yes if I've washed up. So: I've washed up.\"
- [immer] \"The board's got me low and comfortable. Everybody who challenges me down there wants a game, not a place. Those are the good ones. They stay for a plate afte…
- [immer] \"You eaten?\" He looks at you properly. \"You have. Good. I can tell. You've got the face of a man who's had beans.\"
- [immer] \"Something's on the stove somewhere. There's always something on a stove somewhere. That's how you know you're home.\"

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

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("rafa", n)` bzw. `BOND(s, "rafa")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

Fehlende Stufen: tod (es gilt dann die jüngste frühere Stufe).

### Wissenstore, die die Freetime schon nutzt

- `knows:rafa_x_kitchen_holiday` „Working in a kitchen feels like a holiday to him.“ in `talk_rafa_post_placement`
- `knows:rafa_x_forgets_to_eat` „He forgets to eat while he feeds everybody else, and nobody asks him whether he…“ in `talk_rafa_day2`
<!-- GEN:END -->
