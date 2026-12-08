---
id: eberhart
kind: freetime
---

# Eberhart von Düsterwald — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_eberhart_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
TODO: wie die Figur in der Freetime klingt und worüber sie je Phase redet (Woche 1 nach Stufen, Woche 2, 3, 4); was sie Rowan je Affection-Stufe anbietet.

## Lücken und Ideen
TODO: konkrete fehlende Zellen der Abdeckung unten (Phase × Stufe × Wissen) mit je einer Gesprächsidee.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.eberhart.schedule`): weekday: Morning gym, Midday lecture_hall, Afternoon duel_terraces, Evening rare_common_room, Night rare_room · weekend: Morning gym, Midday cliff_path, Afternoon trial_dome, Evening rare_common_room, Night rare_room

**Plätze im Spiel** (`STORY.talkAt`, 5): `gym` (g3_pp), `main_gate` (g3_e1), `quad` (g3_brd), `quad` (g3_cf), `gym` (g3_dawn)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js eberhart --day N`.

### Gesprächsstufen (`talk_eberhart_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 36 | 9 | 1 | **0** | 13 Fakten |
| evening1 | 1 | `Grund` | 14 | 5 | 0 | **0** | 9 Fakten |
| day2 | 2 | `Grund` `gym` `main_gate` `rare_lobby` | 52 | 21 | 1 | **0** | 4 Fakten |
| classes | 3, 5 | `Grund` | 17 | 10 | 1 | **0** | 5 Fakten |
| club_fair | 3–4 | `Grund` | 11 | 4 | 0 | **0** | 6 Fakten |
| bonfire | 5–6 | `Grund` | 14 | 7 | 0 | **0** | 6 Fakten |
| town | 6–7 | `Grund` | 10 | 4 | 0 | **0** | 3 Fakten |
| beach | 7 | `Grund` | 8 | 3 | 1 | **0** | 3 Fakten |
| week2 | ab 8 | `Grund` | 10 | 3 | 0 | **0** | 5 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | **fehlt** | | | | | |
| ambient | — | `Grund` | 5 | 0 | 0 | **0** | 2 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g3.js:170` (8 Zeilen):

- [immer] eberhart … eberhart … + CAP(e.what) + … + e.when + … + e.where + … He says it like a weather report. \"I mention it. What you do with it is yours.\"
- [immer] \"Good morning. I have been up since five. That is not a reproach, Vance. It is only the time.\"
- [immer] \"Coach Delgado has the Battle Team in the Great Arena until six. The door is shut. If one stands correctly, one can hear the cards through it.\"
- [immer] \"Mann is off the island again. At weekends she plays for money.\" A small pause. \"Her name stays at the top of the board without her. That is also a kind of …
- [immer] \"The gate shuts at ten. I will check it. You need not; I mention it so that you know somebody does.\"
- [immer] \"Yamaguchi's skeletons get up again every time. I have stopped finding it unfair. I have not stopped finding it slow.\"
- [immer] \"Ten riffles, a cut, ten riffles.\" He does not look up from the deck. \"Ten minutes. You may stand there. Not talking is permitted.\"
- [immer] \"Vance.\" The short bow. \"Nothing to report. That is a good report.\"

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
| tod | — | — (gleich) | — (gleich) | — (gleich) |
| Woche 2 (Tag 8–14) | week2 + Vorrat | week2 + Vorrat | week2 + Vorrat | week2 + Vorrat |
| Woche 3 (Tag 15–21) | — | — | — | — |
| Woche 4 bis Aktende (Tag 22–26) | — | — | — | — |

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("eberhart", n)` bzw. `BOND(s, "eberhart")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

Fehlende Stufen: tod (es gilt dann die jüngste frühere Stufe).

### Wissenstore, die die Freetime schon nutzt

- `knows:eberhart_x_chairs_low` „He thinks the chairs in the domes are too low, and told the floor judge so.“ in `talk_eberhart_post_placement`
- `knows:eberhart_x_scouts_first` „Before he challenges anyone, he watches their games and writes down what he see…“ in `talk_eberhart_day2`
- `knows:eberhart_x_bad_at_lore` „He is bad at Lore & History: he told Prof. Ashdown that the story on a card is …“ in `talk_eberhart_classes`
- `knows:eberhart_x_dry_humor` „He makes very dry jokes, and it takes a moment to notice them.“ in `talk_eberhart_beach`
<!-- GEN:END -->
