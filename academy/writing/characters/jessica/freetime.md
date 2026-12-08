---
id: jessica
kind: freetime
---

# Jessica Montclair — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_jessica_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
TODO: wie die Figur in der Freetime klingt und worüber sie je Phase redet (Woche 1 nach Stufen, Woche 2, 3, 4); was sie Rowan je Affection-Stufe anbietet.

## Lücken und Ideen
TODO: konkrete fehlende Zellen der Abdeckung unten (Phase × Stufe × Wissen) mit je einer Gesprächsidee.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.jessica.schedule`): weekday: Morning broadcast_studio, Midday classroom, Afternoon spectral_terrace, Evening cafe, Night spectral_suite · weekend: Morning spectral_suite, Midday boutique, Afternoon spa, Evening spectral_terrace, Night spectral_suite

**Plätze im Spiel** (`STORY.talkAt`, 6): `spectral_terrace` (g4_8), `spectral_lobby` (g4_9), `quad` (g4_10), `bonfire_pit` (g4_11), `night_market` (g4_12), `main_street` (g4_13)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js jessica --day N`.

### Gesprächsstufen (`talk_jessica_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | **fehlt** | | | | | |
| evening1 | 1 | `Grund` | 28 | 6 | 1 | **0** | 6 Fakten |
| day2 | 2 | `Grund` `spectral_lobby` `boutique` `cafeteria` | 70 | 12 | 0 | **0** | 4 Fakten |
| classes | 3, 5 | `Grund` | 18 | 3 | 0 | **0** | 3 Fakten |
| club_fair | 3–4 | `Grund` | 16 | 3 | 0 | **0** | 2 Fakten |
| bonfire | 5–6 | `Grund` | 19 | 3 | 0 | **0** | 2 Fakten |
| town | 6–7 | `Grund` | 20 | 3 | 0 | **0** | 4 Fakten |
| beach | 7 | `Grund` | 18 | 3 | 0 | **0** | — |
| week2 | ab 8 | `Grund` | 21 | 5 | 0 | **0** | 5 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | `Grund` | 19 | 0 | 0 | **0** | 2 Fakten |
| ambient | — | `Grund` | 5 | 0 | 0 | **0** | 1 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g4.js:528` (6 Zeilen):

- [immer] ` + CAP(e.txt) + `, ` + e.when + `, Mr. Vance: ` + e.det + `. … I like to know things before they happen. It saves arriving surprised.
- [immer] ), JE((s) => ` … + WHERE(s, "georgie") +
- [immer] "Ranked play is very like a dinner party, Mr. Vance. Everybody wishes to be seated slightly higher than they deserve, and nobody may say so."
- [immer] "The Tower talks of nothing but the Battle Team, and nobody in the Tower is on it." A delicate shrug. "Weekdays at three in the Great Arena, I'm told. … . The …
- [immer] ), JE((s) => ` … + WHERE(s, "ashton") +
- [immer] "It is going to be a beautiful evening. I have decided so, and I am rarely contradicted by evenings."

`93-talk-g4.js:81` (1 Zeilen):

- [immer] "Mr. Vance. You were read out on the Quad, and one does listen. Jessica Montclair. Spectral Tower, Auxiliary track."

### Abdeckung (Ziel: für jede Phase × Stufe eigene Zeilen)

| Phase | Stranger | Friendly | Friend | Trusted |
|---|---|---|---|---|
| post_placement | — | — (gleich) | — (gleich) | — (gleich) |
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

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("jessica", n)` bzw. `BOND(s, "jessica")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

Fehlende Stufen: post_placement (es gilt dann die jüngste frühere Stufe).

### Wissenstore, die die Freetime schon nutzt

- `knows:jessica_like_1` „Being formally invited: a time, a place, a plan“ in `talk_jessica_evening1`
<!-- GEN:END -->
