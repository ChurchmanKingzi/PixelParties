---
id: ashton
kind: freetime
---

# Ashton Beaumont-Lyle — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_ashton_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
TODO: wie die Figur in der Freetime klingt und worüber sie je Phase redet (Woche 1 nach Stufen, Woche 2, 3, 4); was sie Rowan je Affection-Stufe anbietet.

## Lücken und Ideen
TODO: konkrete fehlende Zellen der Abdeckung unten (Phase × Stufe × Wissen) mit je einer Gesprächsidee.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.ashton.schedule`): weekday: Morning lecture_hall, Midday classroom, Afternoon student_lounge, Evening spectral_terrace, Night spectral_suite · weekend: Morning spectral_terrace, Midday boutique, Afternoon cafe, Evening bar, Night spectral_suite

**Plätze im Spiel** (`STORY.talkAt`, 5): `spectral_terrace` (g4_19), `quad` (g4_20), `bonfire_pit` (g4_21), `main_street` (g4_22), `beach_cove` (g4_23)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js ashton --day N`.

### Gesprächsstufen (`talk_ashton_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | **fehlt** | | | | | |
| evening1 | 1 | `Grund` | 17 | 5 | 0 | **0** | 2 Fakten |
| day2 | 2 | `Grund` `theatre` | 40 | 8 | 0 | **0** | 2 Fakten |
| classes | 3, 5 | `Grund` | 21 | 3 | 0 | **0** | 4 Fakten |
| club_fair | 3–4 | `Grund` | 22 | 5 | 0 | **0** | 3 Fakten |
| bonfire | 5–6 | `Grund` | 20 | 3 | 0 | **0** | 3 Fakten |
| town | 6–7 | `Grund` | 24 | 4 | 0 | **0** | 6 Fakten |
| beach | 7 | `Grund` | 26 | 8 | 0 | **0** | 3 Fakten |
| week2 | ab 8 | `Grund` | 20 | 3 | 0 | **0** | 4 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | `Grund` | 21 | 0 | 0 | **0** | 2 Fakten |
| ambient | — | `Grund` | 4 | 0 | 0 | **0** | 1 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g4.js:1164` (8 Zeilen):

- [immer] ` + CAP(e.txt) + `, ` + e.when + `, Vance. ` + CAP(e.det) + `. … I intend to arrive exactly late enough to be noticed.
- [immer] ashton_x_clubs … "Rehearsals at the Little Theater, every afternoon from three. I'm the villain. They've asked me to stop enjoying the second act so visibly."
- [immer] ashton_x_asked_sunny … "The lifeguard and I are having dinner. Possibly. She hasn't said no, which in my experience is a yes that hasn't been told yet."
- [immer] ashton_x_sunny_ended … "Single, Vance, and devastatingly well dressed about it. Somebody has to set an example."
- [immer] "I challenged a third-year yesterday purely because of his tie. Lost. Kept my dignity." A sigh. "He kept the tie."
- [immer] "Everybody wants to be on the Battle Team. I'd look marvelous in the jacket." He considers the rose. "They train weekdays at three. … . Sadly the captain isn't…
- [immer] "The Battle Team's holding open tryouts after all, Vance. … . The team couldn't agree on whom to invite, so now the table decides who's worthy." He considers t…
- [immer] ), AS((s) => ` … + WHERE(s, "jessica") +

`93-talk-g4.js:83` (1 Zeilen):

- [immer] "Vance! The Wildcard. Ashton Beaumont-Lyle. You'll know the name. If you don't, nobody does."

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

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("ashton", n)` bzw. `BOND(s, "ashton")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

Fehlende Stufen: post_placement (es gilt dann die jüngste frühere Stufe).

### Wissenstore, die die Freetime schon nutzt

- keine
<!-- GEN:END -->
