---
id: marit
kind: freetime
---

# Marit Solberg — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_marit_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
TODO: wie die Figur in der Freetime klingt und worüber sie je Phase redet (Woche 1 nach Stufen, Woche 2, 3, 4); was sie Rowan je Affection-Stufe anbietet.

## Lücken und Ideen
TODO: konkrete fehlende Zellen der Abdeckung unten (Phase × Stufe × Wissen) mit je einer Gesprächsidee.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.marit.schedule`): weekday: Morning broadcast_studio, Midday classroom, Afternoon theatre, Evening rare_common_room, Night rare_room · weekend: Morning theatre, Midday main_street, Afternoon theatre, Evening bonfire_pit, Night rare_room

**Plätze im Spiel** (`STORY.talkAt`, 7): `main_gate` (g3_pp), `commons_shore` (g3_e1), `quad` (g3_brd), `quad` (g3_cf), `bonfire_pit` (g3_bf), `night_market` (g3_nm), `beach_cove` (g3_bd)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js marit --day N`.

### Gesprächsstufen (`talk_marit_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 23 | 5 | 0 | **0** | 14 Fakten |
| evening1 | 1 | `Grund` | 17 | 6 | 1 | **0** | 8 Fakten |
| day2 | 2 | `Grund` `main_gate` `cafeteria` `broadcast_studio` | 34 | 12 | 0 | **0** | 3 Fakten |
| classes | 3, 5 | `Grund` | 13 | 4 | 0 | **0** | 4 Fakten |
| club_fair | 3–4 | `Grund` | 11 | 4 | 0 | **0** | 4 Fakten |
| bonfire | 5–6 | `Grund` | 16 | 7 | 0 | **0** | 5 Fakten |
| town | 6–7 | `Grund` | 14 | 8 | 0 | **0** | 3 Fakten |
| beach | 7 | `Grund` | 9 | 3 | 0 | **0** | 4 Fakten |
| week2 | ab 8 | `Grund` | 13 | 3 | 0 | **0** | 3 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | `Grund` | 12 | 3 | 0 | **0** | 5 Fakten |
| ambient | — | `Grund` | 6 | 0 | 0 | **0** | 2 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g3.js:1921` (8 Zeilen):

- [immer] ), t: (s) => { const e = NEXTE(s, … ); return … **COMING SOON!** … + CAP(e.when) + … + CAP(e.where) + … Ordinary: \"I read the noticeboard so other people don'…
- [immer] \"The Top Deck's live tonight at seven! I'm *reacting* from the second row!\" Ordinary: \"If you come, sit where the camera can't see you. It finds me anyway. …
- [immer] \"Sunset at seven, *exactly*, like a shop closing!\" Ordinary: \"Watch it from your beach. Best seat on the island.\"
- [immer] \"Good *MORNING!*\" Ordinary: \"I warm up at the arch of the gate every morning. The arch is the only audience on the island that never misses a cue.\"
- [immer] \"Lilia Mann is off the island again! *Playing for MONEY!* Fourth year, number one, and I've never once seen her face.\" Ordinary: \"I've got a reaction ready …
- [immer] \"I check the sheet every Monday for two names: mine, and … marit_cast_rowan … my brooding stranger's … .\" Ordinary: \"You're doing fine. I'd tell you if you …
- [immer] \"Rehearsals at the Little Theater! Bring a *pulse!*\" Ordinary: \"The tea is terrible. Rafa says he'll fix it if somebody asks him properly. Nobody knows what…
- [immer] \"**ALAS!**\" Ordinary, immediately: \"Nothing's wrong. I just haven't said it for an hour and it builds up.\"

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

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("marit", n)` bzw. `BOND(s, "marit")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

### Wissenstore, die die Freetime schon nutzt

- `knows:marit_6` „She keeps a notebook of other people's best lines and credits them when she reu…“ in `talk_marit_evening1`
<!-- GEN:END -->
