---
id: leona
kind: freetime
---

# Leona Helical — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_leona_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
TODO: wie die Figur in der Freetime klingt und worüber sie je Phase redet (Woche 1 nach Stufen, Woche 2, 3, 4); was sie Rowan je Affection-Stufe anbietet.

## Lücken und Ideen
TODO: konkrete fehlende Zellen der Abdeckung unten (Phase × Stufe × Wissen) mit je einer Gesprächsidee.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.leona.schedule`): weekday: Morning design_lab, Midday classroom, Afternoon library, Evening card_archive, Night commons_room · weekend: Morning library, Midday main_street, Afternoon card_archive, Evening commons_kitchen, Night commons_room

**Plätze im Spiel** (`STORY.talkAt`, 3): `library` (g1_9), `commons_beach` (g1_18), `quad` (g1_40)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js leona --day N`.

### Gesprächsstufen (`talk_leona_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 27 | 11 | 1 | **0** | 12 Fakten |
| evening1 | 1 | `Grund` | 11 | 4 | 1 | **0** | 4 Fakten |
| day2 | 2 | `Grund` `cafe` `cafeteria` `gym` `lighthouse` `library` | 55 | 20 | 1 | **0** | 3 Fakten |
| classes | 3, 5 | `Grund` | 14 | 4 | 1 | **0** | 3 Fakten |
| club_fair | 3–4 | `Grund` | 13 | 4 | 0 | **0** | 3 Fakten |
| bonfire | 5–6 | `Grund` | 13 | 4 | 0 | **0** | 3 Fakten |
| town | 6–7 | `Grund` | 14 | 6 | 1 | **0** | 3 Fakten |
| beach | 7 | `Grund` | 13 | 4 | 0 | **0** | 4 Fakten |
| week2 | ab 8 | `Grund` | 16 | 5 | 0 | **0** | 3 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | `Grund` | 17 | 4 | 0 | **0** | 2 Fakten |
| ambient | — | `Grund` | 6 | 0 | 0 | **0** | 3 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g1.js:4763` (8 Zeilen):

- [UPK()] + CAP(UP(s).t) + … Mild. \"I thought you'd want to know. People usually do, afterwards.\"
- [(s) => s.minutes >= 480 && s.minutes < 840] \"I'm usually at the café in Port Mulligan in the mornings. The window table. You can see who gets off every cart.\"
- [(s) => s.minutes >= 840 && s.minutes < 1080] \"Afternoons I'm at the lighthouse on Mulligan Point. The keeper's log hangs on a hook by the door. Nobody minds if you read it.\"
- [(s) => s.minutes >= 1080 && s.minutes < 1320] \"Evenings I'm in the Library, in the local history corner. It's very quiet. Nobody looks there.\"
- [immer] \"The middle of the ladder is a good place to watch the rest of it from.\" A pause. \"Nobody watches back.\"
- [LE_NOVELS] \"Knox's second rule: no supernatural agencies.\" Mild. \"This island tests it daily.\"
- [immer] \"Somebody left a deck on a table in the Library today. I didn't touch it.\" A pause. \"I noted the time.\"
- [AFTN] \"It's warm.\" Mild. \"I don't mind. I'm told I don't mind most things.\"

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

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("leona", n)` bzw. `BOND(s, "leona")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

### Wissenstore, die die Freetime schon nutzt

- `knows:leona_13` „She is devoted to classic detective novels (Agatha Christie, S. S. van Dine, Do…“ in `talk_leona_post_placement`, `talk_leona_town`
- `knows:leona_x_seat_by_door` „She always takes the seat by the door, the best one for watching who comes in l…“ in `talk_leona_evening1`
- `knows:camille_x_barley_sugar` „She keeps a jar of barley sugar on the infirmary desk and offers it to anyone w…“ in `talk_leona_day2@gym`
- `knows:leona_4` „She shares a surname with the professor of Hologram Engineering, and both of th…“ in `talk_leona_classes`
<!-- GEN:END -->
