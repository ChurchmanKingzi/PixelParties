---
id: anni
kind: freetime
---

# Anneliese "Anni" Brandt — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_anni_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
TODO: wie die Figur in der Freetime klingt und worüber sie je Phase redet (Woche 1 nach Stufen, Woche 2, 3, 4); was sie Rowan je Affection-Stufe anbietet.

## Lücken und Ideen
TODO: konkrete fehlende Zellen der Abdeckung unten (Phase × Stufe × Wissen) mit je einer Gesprächsidee.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.anni.schedule`): weekday: Morning classroom, Midday classroom, Afternoon library, Evening spectral_lobby, Night spectral_suite · weekend: Morning spectral_suite, Midday library, Afternoon card_shop, Evening spectral_lobby, Night spectral_suite

**Plätze im Spiel** (`STORY.talkAt`, 5): `library` (g4_14), `spectral_lobby` (g4_15), `library` (g4_16), `quad` (g4_17), `night_market` (g4_18)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js anni --day N`.

### Gesprächsstufen (`talk_anni_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 21 | 4 | 0 | **0** | 4 Fakten |
| evening1 | 1 | `Grund` | 13 | 6 | 0 | **0** | 3 Fakten |
| day2 | 2 | `Grund` `spectral_lobby` `library` `spa` | 70 | 16 | 0 | **0** | 2 Fakten |
| classes | 3, 5 | `Grund` | 16 | 3 | 0 | **0** | 1 Fakten |
| club_fair | 3–4 | `Grund` | 17 | 5 | 0 | **0** | 5 Fakten |
| bonfire | 5–6 | `Grund` | 16 | 3 | 0 | **0** | 3 Fakten |
| town | 6–7 | `Grund` | 18 | 3 | 0 | **0** | 3 Fakten |
| beach | 7 | `Grund` | 16 | 2 | 0 | **0** | 3 Fakten |
| week2 | ab 8 | `Grund` | 17 | 3 | 0 | **0** | 3 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | `Grund` | 2 | 0 | 0 | **0** | 1 Fakten |
| ambient | — | `Grund` | 6 | 0 | 0 | **0** | 1 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g4.js:854` (7 Zeilen):

- [immer] ` + CAP(e.txt) + `, ` + e.when + `. ` + CAP(e.det) + `. … I am telling you so that somebody in the Commons has it correctly.
- [immer] "The Judge Circle meets on Mondays at seven, Seminar Room 2B. Bring a ruling you got wrong." A pause. "Everyone has one. The ones who say they have not usually…
- [immer] "Lights-out on the first-year floor is half past ten. It has been observed twice this week. I am treating that as a trend."
- [immer] "Twenty places either way. I have drawn both lines in my book." The pen clicks. "I have not yet stepped over either of them. Nobody has asked me to."
- [immer] "Four places up on the printed sheet. I have underlined it once." A pause. "Twice would be vanity."
- [immer] ), AN((s) => ` … + WHERE(s, "georgie") +
- [immer] "The Battle Team practices in the Great Arena on weekdays, from three until six. The stands are open." Precisely. "Spectators may not use flash. It is on the n…

`93-talk-g4.js:82` (1 Zeilen):

- [immer] "Mr. Vance. I heard the roll." A very small, very correct nod. "Brandt, Anneliese. Auxiliary, judging track, Spectral Tower. Anni, if it must be shortened."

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

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("anni", n)` bzw. `BOND(s, "anni")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

### Wissenstore, die die Freetime schon nutzt

- keine
<!-- GEN:END -->
