---
id: georgie
kind: freetime
---

# Georgie Santa — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_georgie_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
TODO: wie die Figur in der Freetime klingt und worüber sie je Phase redet (Woche 1 nach Stufen, Woche 2, 3, 4); was sie Rowan je Affection-Stufe anbietet.

## Lücken und Ideen
TODO: konkrete fehlende Zellen der Abdeckung unten (Phase × Stufe × Wissen) mit je einer Gesprächsidee.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.georgie.schedule`): weekday: Morning lecture_hall, Midday library, Afternoon trial_dome, Evening spectral_lobby, Night spectral_suite · weekend: Morning spectral_suite, Midday library, Afternoon card_shop, Evening spectral_lobby, Night spectral_suite

**Plätze im Spiel** (`STORY.talkAt`, 8): `spectral_terrace` (g4_0), `spectral_lobby` (g4_1), `quad` (g4_2), `library` (g4_3), `spectral_terrace` (g4_4), `quad` (g4_5), `cafe` (g4_6), `beach_cove` (g4_7)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js georgie --day N`.

### Gesprächsstufen (`talk_georgie_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | **fehlt** | | | | | |
| evening1 | 1 | `Grund` | 18 | 7 | 1 | **0** | 6 Fakten |
| day2 | 2 | `Grund` `spectral_lobby` `library` `spectral_terrace` | 78 | 14 | 0 | **0** | 2 Fakten |
| classes | 3, 5 | `Grund` | 20 | 3 | 0 | **0** | 2 Fakten |
| club_fair | 3–4 | `Grund` | 18 | 3 | 0 | **0** | 1 Fakten |
| bonfire | 5–6 | `Grund` | 18 | 3 | 0 | **0** | 1 Fakten |
| town | 6–7 | `Grund` | 24 | 7 | 0 | **0** | 6 Fakten |
| beach | 7 | `Grund` | 21 | 5 | 0 | **0** | 4 Fakten |
| week2 | ab 8 | `Grund` | 22 | 6 | 0 | 1 | 4 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | `Grund` | 1 | 0 | 0 | **0** | 1 Fakten |
| ambient | — | `Grund` | 4 | 0 | 0 | **0** | 3 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g4.js:217` (8 Zeilen):

- [immer] "There's … + e.when + … She checks a small square of paper. … + CAP(e.det) +
- [immer] ), GE((s) => ` … + WHERE(s, "jessica") + … A pause.
- [immer] "Branden says anyone can sit in the stands when the Battle Team trains. Weekdays, in the Great Arena." She thinks about it. " … . I might go. At the very top, …
- [immer] "It gets cold after six." She tucks Ember a little further under her arm. "He doesn't mind. He's a fire type."
- [immer] "People keep challenging me. Mostly upper-years." Very quietly. "They're very nice about it until the end."
- [immer] "Gideon says I'm climbing like damp." She considers it with great seriousness. "I don't think it's a compliment. I've decided it is one anyway."
- [immer] georgie_x_astronomy … "Astronomy Club is on clear Wednesday nights. Thandi has written it in the green book in pencil, in case of clouds."
- [immer] "I looked for your line on the board this morning." A small, guilty pause. "I always look for people I know first. It's easier than looking for mine."

`93-talk-g4.js:80` (1 Zeilen):

- [immer] "Oh — you're Rowan Vance. They read you out on the Quad." She goes pink to the ears. "I'm Georgie. Georgie Santa. This is Ember." A worn green plush dragon is …

### Abdeckung (Ziel: für jede Phase × Stufe eigene Zeilen)

| Phase | Stranger | Friendly | Friend | Trusted |
|---|---|---|---|---|
| post_placement | — | — | — | — |
| evening1 | Grundfassung | Grundfassung | Grundfassung | Grundfassung |
| day2 | Grundfassung | Grundfassung | Grundfassung | Grundfassung |
| classes | Grundfassung | Grundfassung | Grundfassung | Grundfassung |
| club_fair | Grundfassung | Grundfassung | Grundfassung | Grundfassung |
| bonfire | Grundfassung | Grundfassung | Grundfassung | Grundfassung |
| town | Grundfassung | Grundfassung | Grundfassung | Grundfassung |
| beach | Grundfassung | Grundfassung | Grundfassung | Grundfassung |
| tod | Grundfassung | Grundfassung | Grundfassung | Grundfassung |
| Woche 2 (Tag 8–14) | week2 + Vorrat | week2 + Vorrat | week2 + Vorrat | week2 + Vorrat |
| Woche 3 (Tag 15–21) | — | — | — | — |
| Woche 4 bis Aktende (Tag 22–26) | — | — | — | — |

Einige Zeilen prüfen Affection.

Fehlende Stufen: post_placement (es gilt dann die jüngste frühere Stufe).

### Wissenstore, die die Freetime schon nutzt

- `knows:georgie_4` „She does her ordinary school lessons by correspondence in the evenings and is b…“ in `talk_georgie_evening1`
<!-- GEN:END -->
