---
id: cas
kind: freetime
---

# Caspian "Cas" Abernathy — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_cas_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
TODO: wie die Figur in der Freetime klingt und worüber sie je Phase redet (Woche 1 nach Stufen, Woche 2, 3, 4); was sie Rowan je Affection-Stufe anbietet.

## Lücken und Ideen
TODO: konkrete fehlende Zellen der Abdeckung unten (Phase × Stufe × Wissen) mit je einer Gesprächsidee.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.cas.schedule`): weekday: Morning broadcast_studio, Midday classroom, Afternoon broadcast_studio, Evening rare_common_room, Night rare_room · weekend: Morning harbor, Midday broadcast_studio, Afternoon ferry_dock, Evening rare_common_room, Night rare_room

**Plätze im Spiel** (`STORY.talkAt`, 6): `ferry_dock` (g3_pp), `lighthouse` (g3_e1), `quad` (g3_cf), `bonfire_pit` (g3_bf), `night_market` (g3_nm), `beach_cove` (g3_bd)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js cas --day N`.

### Gesprächsstufen (`talk_cas_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 26 | 7 | 2 | **0** | 16 Fakten |
| evening1 | 1 | `Grund` | 16 | 7 | 1 | **0** | 11 Fakten |
| day2 | 2 | `Grund` `boathouse` `lighthouse` `rare_lobby` | 38 | 13 | 0 | **0** | 6 Fakten |
| classes | 3, 5 | `Grund` | 11 | 3 | 0 | **0** | 5 Fakten |
| club_fair | 3–4 | `Grund` | 11 | 4 | 0 | **0** | 7 Fakten |
| bonfire | 5–6 | `Grund` | 13 | 6 | 0 | **0** | 7 Fakten |
| town | 6–7 | `Grund` | 13 | 5 | 0 | **0** | 5 Fakten |
| beach | 7 | `Grund` | 9 | 3 | 0 | **0** | 5 Fakten |
| week2 | ab 8 | `Grund` | 17 | 8 | 0 | **0** | 6 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | **fehlt** | | | | | |
| ambient | — | `Grund` | 7 | 0 | 1 | **0** | 3 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g3.js:1359` (8 Zeilen):

- [immer] ), t: (s) => { const e = NEXTE(s, … ); return … Coming up, folks: … + e.when + … + e.where +
- [immer] \"Rafa's down in Mama's kitchen till six. If you walk past, he'll feed you. That's not a warning. It's a forecast.\"
- [immer] \"The Top Deck's live tonight, folks, seven o'clock, from the studio. Ladder predictions, ones to watch, a rules quiz. Bex reads the bottom of the board too. N…
- [immer] \"Ferry day! The Second Chance comes in mid-morning and goes out at midday. Post, parcels, everybody's shopping from the mainland. I'll be on the pier. Somebod…
- [immer] \"And at Mulligan Point the lamp's on, folks. One long, two short, every eleven seconds. Reliable as a referee. More reliable than most.\"
- [immer] \"The board's top line hasn't moved all season, folks. Mann, first, two years running. She's off the island again this weekend, playing for money. The box woul…
- [immer] \"And from the bottom of the ladder, a brave move by the Wildcard, … holding his line against all comers. … climbing a rung at a time. … The box is keeping an …
- [immer] \"Back to you in the studio, folks.\" Off air, quietly: \"Hi. It's nice to see you.\"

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

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("cas", n)` bzw. `BOND(s, "cas")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

Fehlende Stufen: tod (es gilt dann die jüngste frühere Stufe).

### Wissenstore, die die Freetime schon nutzt

- `knows:cas_x_dream_final` „He dreams of calling a final in the Great Arena with Lilia Mann at the table.“ in `amb_cas`, `talk_cas_evening1`
- `knows:cas_x_boats` „He loves boats.“ in `talk_cas_post_placement`
- `knows:cas_x_dreads_quiet_duel` „He had to play his placement duel without the microphone and dreaded the quiet.“ in `talk_cas_post_placement`
<!-- GEN:END -->
