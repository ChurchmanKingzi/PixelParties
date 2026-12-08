---
id: rana
kind: freetime
---

# Rana Marika — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_rana_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
TODO: wie die Figur in der Freetime klingt und worüber sie je Phase redet (Woche 1 nach Stufen, Woche 2, 3, 4); was sie Rowan je Affection-Stufe anbietet.

## Lücken und Ideen
TODO: konkrete fehlende Zellen der Abdeckung unten (Phase × Stufe × Wissen) mit je einer Gesprächsidee.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.rana.schedule`): weekday: Morning lecture_hall, Midday classroom, Afternoon duel_terraces, Evening commons_kitchen, Night commons_kitchen · weekend: Morning commons_beach, Midday card_shop, Afternoon trial_dome, Evening bonfire_pit, Night commons_kitchen

**Plätze im Spiel** (`STORY.talkAt`, 9): `duel_terraces` (g1_6), `commons_shore` (g1_15), `quad` (g1_21), `quad` (g1_24), `commons_kitchen` (g1_33), `quad` (g1_41), `bonfire_pit` (g1_47), `card_shop` (g1_54), `commons_shore` (g1_68)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js rana --day N`.

### Gesprächsstufen (`talk_rana_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 28 | 6 | 3 | **0** | 12 Fakten |
| evening1 | 1 | `Grund` | 16 | 8 | 0 | **0** | 3 Fakten |
| day2 | 2 | `Grund` `duel_terraces` `cafeteria` `gym` | 37 | 12 | 0 | **0** | 2 Fakten |
| classes | 3, 5 | `Grund` | 13 | 5 | 0 | **0** | 1 Fakten |
| club_fair | 3–4 | `Grund` | 14 | 4 | 0 | **0** | 5 Fakten |
| bonfire | 5–6 | `Grund` | 13 | 5 | 0 | **0** | 3 Fakten |
| town | 6–7 | `Grund` | 13 | 4 | 1 | **0** | 4 Fakten |
| beach | 7 | `Grund` | 17 | 6 | 0 | **0** | 3 Fakten |
| week2 | ab 8 | `Grund` | 18 | 6 | 0 | **0** | 4 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | `Grund` | 0 | 0 | 0 | **0** | — |
| ambient | — | `Grund` | 3 | 0 | 0 | **0** | 2 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g1.js:3220` (8 Zeilen):

- [UPK()] + CAP(UP(s).t) + … Flat. \"Don't make me say it twice.\"
- [(s) => s.minutes >= 420 && s.minutes < 660] \"Terraces before eleven. Nobody's up there. Best tables on the island are the ones nobody's sitting at.\"
- [immer] \"Twenty places up from you there's somebody coasting. Find him. Beat him. Don't tell me about it.\"
- [AFTN] \"Hot.\" A pause. \"That's all you get.\"
- [(s) => !!s.flags["met_inya"] && s.minutes >= 840 && s.minutes < 1080] met_inya … \"Bell's at the arcade, probably. Losing to a machine and calling it practice.\"
- [(s) => s.minutes >= 1290] \"Bungalow Three, the porch, after nine. One lamp, nobody talking. Bring a deck or don't come.\"
- [immer] \"Everybody on this island plays the same twelve cards in a different order and calls it a deck.\" A pause. \"Whatever.\"
- [(s) => WEEKDAY(s) && s.minutes >= 840 && s.minutes < 1080] \"Battle Team's in the Arena till six. Don't go and stand at the door. Everybody does. It's embarrassing.\"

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

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("rana", n)` bzw. `BOND(s, "rana")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

### Wissenstore, die die Freetime schon nutzt

- `knows:rana_4` „Her Cybug list is entirely her own build and nobody on the ladder runs it the s…“ in `talk_rana_post_placement`, `talk_rana_town`
- `knows:rana_x_hung_sheet` „She has hung a sheet round her bed in Bungalow 3 to shut her roommates out.“ in `talk_rana_post_placement`
- `knows:rana_x_placement` „In the placements she lost to Inya and beat Tomi; her record turned on her firs…“ in `talk_rana_post_placement`
<!-- GEN:END -->
