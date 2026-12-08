---
id: inya
kind: freetime
---

# Inya Kaboom (enrolled as Inya Bell) — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_inya_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
TODO: wie die Figur in der Freetime klingt und worüber sie je Phase redet (Woche 1 nach Stufen, Woche 2, 3, 4); was sie Rowan je Affection-Stufe anbietet.

## Lücken und Ideen
TODO: konkrete fehlende Zellen der Abdeckung unten (Phase × Stufe × Wissen) mit je einer Gesprächsidee.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.inya.schedule`): weekday: Morning lecture_hall, Midday classroom, Afternoon duel_terraces, Evening commons_kitchen, Night commons_room · weekend: Morning commons_beach, Midday card_shop, Afternoon greenhouse, Evening bonfire_pit, Night commons_room

**Plätze im Spiel** (`STORY.talkAt`, 10): `duel_terraces` (ort_inya_terraces), `commons_beach` (g1_4), `commons_shore` (g1_13), `quad` (g1_20), `quad` (g1_23), `quad` (g1_36), `bonfire_pit` (g1_45), `main_street` (g1_52), `night_market` (g1_58), `beach_cove` (g1_61)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js inya --day N`.

### Gesprächsstufen (`talk_inya_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 28 | 9 | 4 | **0** | 9 Fakten |
| evening1 | 1 | `Grund` | 16 | 5 | 2 | **0** | 5 Fakten |
| day2 | 2 | `Grund` `duel_terraces` `cafeteria` `arcade` `commons_beach` | 47 | 16 | 0 | **0** | 3 Fakten |
| classes | 3, 5 | `Grund` | 22 | 10 | 0 | **0** | 2 Fakten |
| club_fair | 3–4 | `Grund` | 14 | 7 | 0 | **0** | 4 Fakten |
| bonfire | 5–6 | `Grund` | 14 | 2 | 0 | **0** | 4 Fakten |
| town | 6–7 | `Grund` | 13 | 2 | 0 | **0** | 4 Fakten |
| beach | 7 | `Grund` | 17 | 11 | 0 | **0** | 2 Fakten |
| week2 | ab 8 | `Grund` | 18 | 3 | 1 | **0** | 2 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | `Grund` | 23 | 6 | 0 | **0** | 3 Fakten |
| ambient | — | `Grund` | 4 | 0 | 0 | **0** | 4 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g1.js:2057` (8 Zeilen):

- [UPK()] + CAP(UP(s).t) + … A short look. \"Be there. Don't be early. Early is showing off.\"
- [LADDER] \"You're at … . Challenge up, never down. Down is for people who want to feel nice about themselves.\"
- [(s) => s.minutes >= 840 && s.minutes < 1080] \"I'm usually at the arcade in town in the afternoons. There's a cabinet nobody's beaten.\" A beat. \"Yet.\"
- [(s) => s.minutes >= 1140] \"Steps of bungalow three after supper. Bring a deck if you want to lose properly.\"
- [immer] \"A rabbit's teeth never stop growing.\" In the flat voice other people keep for tax law. \"That isn't relevant. I just thought you should know.\"
- [AFTN] \"It's hot. Rabbits hate heat.\" A pause. \"I'm not a rabbit. I still hate it.\"
- [(s) => WEEKDAY(s) && s.minutes >= 840 && s.minutes < 1080] \"The Battle Team's in the Great Arena till six. Nobody gets in. I've looked through the door twice.\" A pause. \"Three times.\"
- [(s) => s.day >= 7 && !!s.flags["met_rana"]] met_rana … \"Rana re-sleeved her Cybugs black. Black on black. She thinks nobody notices.\" A short look. \"I noticed.\"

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

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("inya", n)` bzw. `BOND(s, "inya")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

### Wissenstore, die die Freetime schon nutzt

- `knows:inya_3` „She keeps a tally of every loss in the back of a notebook, with one line on wha…“ in `talk_inya_post_placement`, `talk_inya_week2`
- `knows:inya_x_likes_loud` „She likes loud: hearing the whole row from her bed is part of why the bungalow …“ in `talk_inya_post_placement`
- `knows:inya_x_placement` „She went 3–0 in the placements.“ in `talk_inya_post_placement`
- `knows:inya_x_rates_rana` „She thinks Rana is better than her gray collar.“ in `talk_inya_post_placement`
- `knows:inya_x_colonel` „She keeps nine rabbits at home; the biggest is Colonel, a fifteen-pound Giant w…“ in `talk_inya_evening1`
- `knows:inya_x_rabbit_neighbor` „While she is away a neighbor looks after her rabbits from a laminated two-page …“ in `talk_inya_evening1`
<!-- GEN:END -->
