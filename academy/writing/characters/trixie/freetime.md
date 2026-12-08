---
id: trixie
kind: freetime
---

# Beatrix "Trixie" Hollis — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_trixie_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
TODO: wie die Figur in der Freetime klingt und worüber sie je Phase redet (Woche 1 nach Stufen, Woche 2, 3, 4); was sie Rowan je Affection-Stufe anbietet.

## Lücken und Ideen
TODO: konkrete fehlende Zellen der Abdeckung unten (Phase × Stufe × Wissen) mit je einer Gesprächsidee.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.trixie.schedule`): weekday: Morning design_lab, Midday classroom, Afternoon greenhouse, Evening commons_kitchen, Night commons_room · weekend: Morning orchard, Midday greenhouse, Afternoon commons_beach, Evening bonfire_pit, Night commons_room

**Plätze im Spiel** (`STORY.talkAt`, 8): `greenhouse` (g1_3), `commons_beach` (g1_12), `commons_beach` (g1_29), `quad` (g1_35), `bonfire_pit` (g1_44), `main_street` (g1_55), `night_market` (g1_60), `tide_pools` (g1_67)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js trixie --day N`.

### Gesprächsstufen (`talk_trixie_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 27 | 8 | 0 | **0** | 12 Fakten |
| evening1 | 1 | `Grund` | 11 | 4 | 0 | **0** | 4 Fakten |
| day2 | 2 | `Grund` `infirmary` `cafeteria` `gym` `greenhouse` `commons_beach` | 57 | 23 | 0 | **0** | 5 Fakten |
| classes | 3, 5 | `Grund` | 15 | 5 | 0 | **0** | 3 Fakten |
| club_fair | 3–4 | `Grund` | 17 | 7 | 0 | **0** | 6 Fakten |
| bonfire | 5–6 | `Grund` | 15 | 3 | 0 | **0** | 4 Fakten |
| town | 6–7 | `Grund` | 20 | 7 | 1 | **0** | 2 Fakten |
| beach | 7 | `Grund` | 15 | 6 | 0 | **0** | 1 Fakten |
| week2 | ab 8 | `Grund` | 19 | 5 | 0 | **0** | 3 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | `Grund` | 0 | 0 | 0 | **0** | — |
| ambient | — | `Grund` | 4 | 0 | 0 | **0** | 5 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g1.js:1456` (8 Zeilen):

- [UPK()] \"Ooh, and … ! I've written it on my hand.\" She shows you. It is written on a leaf. \"Same thing.\"
- [(s) => MORN(s) && KNOWS(s, "trixie_2")] trixie_2 … \"Good morning! The bee hotel's got a new guest. She checked in at six and she's ever so particular about the end room.\"
- [(s) => s.minutes >= 780 && s.minutes < 1140] \"I'm off to the greenhouse in a bit. Afternoons are when the hive's chattiest. You can come, if you're slow about it.\"
- [AFTN] \"It's so warm the beetles are out in the middle of the day. That's not usual. They look ever so surprised.\"
- [immer] \"Are you climbing the ladder? Dad says the trick is not looking down.\" A beat. \"I always look down. There's beetles down there.\"
- [(s) => !!s.flags["met_hedda"] && s.minutes >= 840 && s.minutes < 1080] met_hedda … \"Hedda's usually at the job board in the afternoons, pinning petitions over other petitions. She says that's a dialogue.\"
- [(s) => EVEN(s) && s.minutes < 1140] \"Supper's at six! I help Mama with the plates if I'm early. She lets me as long as I don't bring anything alive.\"
- [immer] \"Somebody on the Terraces was playing spiders today. I said hello to every one of them.\" A pause. \"He didn't like that. They did.\"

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

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("trixie", n)` bzw. `BOND(s, "trixie")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

### Wissenstore, die die Freetime schon nutzt

- `knows:trixie_5` „Her family have kept bees on the edge of a high moor back home for four generat…“ in `talk_trixie_town`
<!-- GEN:END -->
