---
id: freya
kind: freetime
---

# Freya Nordlicht — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_freya_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
TODO: wie die Figur in der Freetime klingt und worüber sie je Phase redet (Woche 1 nach Stufen, Woche 2, 3, 4); was sie Rowan je Affection-Stufe anbietet.

## Lücken und Ideen
TODO: konkrete fehlende Zellen der Abdeckung unten (Phase × Stufe × Wissen) mit je einer Gesprächsidee.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.freya.schedule`): weekday: Morning lecture_hall, Midday classroom, Afternoon pool, Evening bonfire_pit, Night commons_beach · weekend: Morning commons_room, Midday beach_cove, Afternoon bar, Evening bonfire_pit, Night commons_beach

**Plätze im Spiel** (`STORY.talkAt`, 8): `commons_shore` (g1_1), `commons_beach` (g1_10), `quad` (g1_19), `commons_shore` (g1_27), `commons_beach` (g1_28), `quad` (g1_42), `harbor` (g1_50), `beach_cove` (g1_62)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js freya --day N`.

### Gesprächsstufen (`talk_freya_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 24 | 7 | 1 | **0** | 9 Fakten |
| evening1 | 1 | `Grund` | 15 | 6 | 0 | **0** | 4 Fakten |
| day2 | 2 | `Grund` `cafeteria` `gym` `spa` | 38 | 14 | 0 | **0** | 4 Fakten |
| classes | 3, 5 | `Grund` | 18 | 8 | 0 | **0** | 3 Fakten |
| club_fair | 3–4 | `Grund` | 15 | 4 | 1 | **0** | 4 Fakten |
| bonfire | 5–6 | `Grund` | 15 | 5 | 0 | **0** | 5 Fakten |
| town | 6–7 | `Grund` | 23 | 9 | 0 | **0** | 2 Fakten |
| beach | 7 | `Grund` | 15 | 4 | 0 | **0** | 4 Fakten |
| week2 | ab 8 | `Grund` | 19 | 5 | 0 | **0** | 6 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | `Grund` | 15 | 3 | 0 | **0** | 4 Fakten |
| ambient | — | `Grund` | 3 | 0 | 0 | **0** | 2 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g1.js:262` (8 Zeilen):

- [UPK()] + CAP(UP(s).t) + … A level look. \"I am telling you so you can't say nobody did.\"
- [MORN] \"Morning, Vance. The sea is cold for another half hour. After that it's soup.\"
- [AFTN] \"Hot again. I have stopped mentioning it.\" A pause. \"That was me mentioning it.\"
- [(s) => EVEN(s) && s.minutes < 1260] \"Supper at six, and Mama counts the plates. Don't be the empty one.\"
- [(s) => s.minutes >= 1260] \"Late. Go to bed or come and sit. Not both.\"
- [LADDER] \"Number … . Twenty places either way, Vance. Pick somebody slow and play him before lunch.\"
- [(s) => WEEKDAY(s) && s.minutes >= 840 && s.minutes < 1080] \"The Battle Team trains in the Great Arena after three. I looked through the door. Nobody in there smiles until six.\"
- [(s) => !!s.flags["met_hedda"] && s.minutes >= 1110 && s.minutes < 1320] met_hedda … \"Hedda is usually in the laundry at this hour, arguing with the machines. The machines are losing.\"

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

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("freya", n)` bzw. `BOND(s, "freya")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

### Wissenstore, die die Freetime schon nutzt

- `knows:freya_5` „She grew up in Frostmark, a mining town on an island in the far north, where th…“ in `talk_freya_post_placement`, `talk_freya_club_fair`
<!-- GEN:END -->
