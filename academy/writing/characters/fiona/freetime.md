---
id: fiona
kind: freetime
---

# Fiona Blackwood — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_fiona_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
TODO: wie die Figur in der Freetime klingt und worüber sie je Phase redet (Woche 1 nach Stufen, Woche 2, 3, 4); was sie Rowan je Affection-Stufe anbietet.

## Lücken und Ideen
TODO: konkrete fehlende Zellen der Abdeckung unten (Phase × Stufe × Wissen) mit je einer Gesprächsidee.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.fiona.schedule`): weekday: Morning lecture_hall, Midday classroom, Afternoon duel_terraces, Evening commons_kitchen, Night commons_beach · weekend: Morning commons_room, Midday boutique, Afternoon old_observatory, Evening bonfire_pit, Night commons_beach

**Plätze im Spiel** (`STORY.talkAt`, 7): `bonfire_pit` (g1_8), `commons_beach` (g1_17), `commons_beach` (g1_31), `quad` (g1_39), `bonfire_pit` (g1_49), `main_street` (g1_57), `beach_cove` (g1_65)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js fiona --day N`.

### Gesprächsstufen (`talk_fiona_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 23 | 6 | 1 | **0** | 14 Fakten |
| evening1 | 1 | `Grund` | 11 | 4 | 1 | **0** | 5 Fakten |
| day2 | 2 | `Grund` `cafeteria` `gym` `library` `commons_beach` | 43 | 17 | 0 | **0** | 3 Fakten |
| classes | 3, 5 | `Grund` | 14 | 5 | 0 | **0** | 2 Fakten |
| club_fair | 3–4 | `Grund` | 13 | 4 | 0 | **0** | 6 Fakten |
| bonfire | 5–6 | `Grund` | 16 | 4 | 0 | **0** | 3 Fakten |
| town | 6–7 | `Grund` | 11 | 3 | 0 | **0** | 1 Fakten |
| beach | 7 | `Grund` | 13 | 6 | 1 | **0** | 2 Fakten |
| week2 | ab 8 | `Grund` | 16 | 4 | 0 | **0** | 5 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | `Grund` | 20 | 8 | 0 | **0** | 1 Fakten |
| ambient | — | `Grund` | 3 | 0 | 0 | **0** | 2 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g1.js:4230` (8 Zeilen):

- [UPK()] + CAP(UP(s).t) + … A pause, placed with care. \"I mention it so that nobody can say they were not warned.\"
- [(s) => s.minutes >= 1080 && s.minutes < 1260] \"I am usually in the Library after six, in the corner by the old atlases. It is the only dark corner on this island.\"
- [AFTN] \"The sun again.\" Low and slow. \"It is very persistent. I admire that in a thing, if not in a sun.\"
- [(s) => s.minutes >= 1260] \"The candle is lit and the row is quiet. This is the best hour, Rowan Vance. Do not spend it on me.\"
- [immer] \"The ladder is only a list of names in order.\" A slow tilt of the head. \"Every churchyard has one.\"
- [immer] \"I lost a game today to a deck that does nothing but return things to the hand.\" A pause. \"It felt like being tidied away.\"
- [MET_("sammy")] \"Mr. Counts is usually ten steps behind me. If you are looking for him, turn round.\"
- [MORN] \"Good morning.\" As if confirming a rumor. \"I am told they happen every day here.\"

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

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("fiona", n)` bzw. `BOND(s, "fiona")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

### Wissenstore, die die Freetime schon nutzt

- `knows:fiona_x_shortbread` „She brought shortbread, earplugs and a spare candle to share with roommates she…“ in `talk_fiona_post_placement`
- `knows:fiona_x_says_grace` „She says grace at Mama's table, because somebody has to thank the beans.“ in `talk_fiona_evening1`
- `knows:fiona_6` „When she laughs properly her voice goes up an octave, and she clears her throat…“ in `talk_fiona_beach`
<!-- GEN:END -->
