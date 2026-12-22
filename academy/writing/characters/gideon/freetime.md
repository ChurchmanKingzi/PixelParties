---
id: gideon
kind: freetime
---

# Gideon Pryce — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_gideon_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
**Klang in der Freetime:** Gideon ist nie zufällig irgendwo. Er hat sich einen Platz ausgesucht, von dem er die Tür sieht, und hat Rowan meist zuerst gesehen. Jedes Gespräch hat einen verdeckten Tausch: Er gibt eine Beobachtung über andere und nimmt eine Antwort mit. Wärme zeigt er nur über Gegenleistung: Er zahlt, er warnt, er korrigiert Rowans Spiel. Kurze Stufen, ein Notizbuch, das zugeht, bevor Rowan die Seite sieht. „How resourceful.“ höchstens in jeder dritten Stufe. Die Wahl (Woche 2) und die Inya-Meldung (Tag 14) sind die beiden Ereignisse, die seine Wochen 3/4 färben. Beides bleibt für Rowan unsichtbar bis auf Nebenwirkungen.

**Affection:** Friend ist in Akt 1 nur mit `gideon_invited` (+3) und gutem Fährenausgang erreichbar; Trusted gehört zu `gideon_e2` (Akt 2). Woche 1 braucht Friendly-Zusätze, Friend erst ab Woche 2.

**Plan** (S/F/Fr/T; Optionen ab F):

- **post_placement**
  - S: 2–1, das Ei (vorhanden).
  - F: nur mit gutem Fährenausgang; er nennt Rowans Placement-Zug, den er gesehen hat. — "Round two, you took the slower line and it was correct. I'd like to know when you decided." Option: "When you started watching." → AFF +1 (`gideon_e1`: Gegenfrage statt Antwort), LEARN `gideon_x_watching_rowan`.
- **evening1**
  - S: Terrasse, „Residents and their guests“ (vorhanden).
  - F: Er erlaubt Rowan, sich dazuzusetzen, ohne dass es eine Einladung ist. — "You may sit. I'm not inviting you. I'm informing you that the chair is free." Option: "Then I'm informing you I'm sitting." → AFF +1, LEARN `gideon_x_never_invited`, nur wenn noch nicht bekannt.
  - Fr: am ersten Abend nicht erreichbar, außer mit `gideon_invited` (+3) und gewonnenem Fährentisch. Dann ein Satz: "You asked me to the cove. I've been trying all evening to work out what you wanted for it."
- **day2**
  - S: Rang 115, Ortsfassungen (vorhanden).
  - F: In der Card-Shop-Fassung: Er dreht eine Pryce-&-Hallam-Hülle in der Hand und legt sie zurück. — "Licensed. One of the better firms. Was." He corrects it at once. "Is." Option: "Was?" → AFF −1 (`gideon_dislike_1`), NOTE „he corrected himself“. Kein LEARN `gideon_secret`.
  - Fr: in Woche 1 kaum erreichbar; Grund: zu wenig Gelegenheiten für +. Falls doch: Er reicht Rowan eine Packung Hüllen. "White matte. Every mark shows. I find that's a kindness, in the end."
- **classes**
  - S: Sammy, „hearse“ (vorhanden).
  - F: Er fragt Rowan nach den Commons-Erstjahren, beiläufig. — "Your bungalow neighbor. Does he sleep, or does he go out? I only ask because I take an interest." Option: "Ask him yourself." → AFF +1 (`gideon_like_1`, respektiert die Abfuhr). Option: Antworten → AFF ±0, Flag-Vorschlag `rowan_told_gideon` (Leser: Woche 3, Gideon weiß etwas über einen Commons-Bewohner, das Rowan ihm gesagt hat).
- **club_fair**
  - S: Rep-Nominierung (vorhanden).
  - F: Er bittet Rowan nicht um die Stimme, sondern rechnet sie ihm vor. — "Thirty-eight voters. I have you down as a 'perhaps'. I'd like to know whether to change that, or whether you'd prefer I didn't ask." Option: "You'll have my vote." → Flag-Vorschlag `gideon_vote_promised` (Leser: Wahl in Woche 2), AFF +1. Option: "I don't vote for people I don't know." → LEARN `gideon_x_knows_nobody`, wenn Fr, sonst AFF ±0.
  - Fr: Er sagt, warum er kandidiert. "A representative sees every file the council sees. I'd like to see them. That's the whole of my platform; please don't repeat it."
- **bonfire**
  - S: Inya auf der Planke (vorhanden).
  - F: Am Rand des Lichts; er spricht über Fionas Geschichte, ohne Fiona zu nennen. — "Competent. The pause before the ending was too long. Someone should tell the cove's witch she's not paid by the minute." (Belegt den verborgenen Schwarm, ohne ihn auszusprechen.)
  - Fr: Wenn Rowan ihn am Lichtrand angesprochen hat (`bf_watched_gideon`, bisher ungelesen): "You saw me stay. I'd prefer you hadn't. I'd prefer more that you don't ask why."
- **town**
  - S: Sanctioned, Kleingedrucktes (vorhanden).
  - F: Er kauft Earl Grey und bezahlt passend. — "I like exact change. One knows where one stands." Option: Ihm die Münzen vorstrecken, die ihm fehlen → AFF −1 (`gideon_dislike_6`, Mitleid). Option: Nichts sagen → AFF +1.
- **beach** (Tag 7)
  - S: Brief an den Vater, „He is well.“ (vorhanden).
  - F: Er schreibt im Schatten, Handschuhe an, im Sand. — "I don't swim on Sundays. Or other days. It's not a principle. It's a preference that's grown up." Option: "What do you write him about?" → LEARN `gideon_7`, AFF +1.
  - Fr: Er liest einen Satz aus dem Antwortbrief vor und faltet ihn zu schnell. "'Mind you don't overspend.' From a man who once bought a yacht to settle an argument."
- **tod** (Abend danach)
  - S/F: Fiona „to the far wall“ (vorhanden). Keine Friendly-Fassung nötig: Er redet über ToD nicht, nur über andere.
- **Woche 2 (Tag 8–14)**
  - S: drei Kopien, „the person who holds the file …“ (vorhanden).
  - F: Wahltag, Ergebnis (`gideon_3`, fehlt im Code). — Nach der Wahl, makellos: "Mr. Fullington won by eleven. He'll be very good at it. He has a rota." Option: "I'm sorry." → AFF −1 (Mitleid). Option: "Eleven's not many." → AFF +1, Antwort: "It's exactly eleven."
  - Fr: dieselbe Lage, ehrlicher. — "I'd counted on nine. I was wrong by two people, and I'd like very much to know which two."
  - Wenn `gideon_owed_answer`: Er löst die Schuld von sich aus ein. — "I owe you an honest answer. Ask now. I'd rather pay on a day that's already gone badly."
- **Woche 3 (Tag 15–21)** — Entwicklung: Nach Tag 14 (Inya-Meldung) ist er einen Ton zu leise und schläft wenig. Er wird freundlicher zu Rowan, ohne zu wissen, warum. Für Rowan ist das ein Rätsel, kein Hinweis auf Marrow.
  - S: "Vance." Nur das; er schreibt weiter, und das Notizbuch geht diesmal nicht zu.
  - F: Er spielt Rowan ohne Einsatz, zum ersten Mal. — "No stake. No audience. I've been told that's what people do. I'm trying it." Option: "How does it feel?" → AFF +1, LEARN `gideon_x_never_for_nothing`.
  - Fr: Er fragt nach Inya, als wüsste er nichts. — "Miss Bell. You played her on the ferry. Does she strike you as someone who'd say who she is, if asked?" Option: "Leave her be, Gideon." → AFF ±0, Flag-Vorschlag `rowan_warned_gideon_inya` (Leser: Akt 2, `gideon_e2`). Kein Name, keine Aufklärung in Akt 1.
- **Woche 4 (Tag 22–26)** — Entwicklung: Er lässt einmal eine Tür offen: die Geige, die Handschuhe, Ashton.
  - S: kühl. — "You've climbed. I'd noted it before you did."
  - F: Er zeigt Rowan von der Terrasse aus „seine Leute“. — "Six I can name from here. You make seven. I'm not sure when that happened."
  - Fr: Er zieht zum Mischen die Handschuhe aus und lässt sie aus. — "Don't look at my hands, Vance. Look at the cards. That's what they're for." Option: Nicht hinsehen → AFF +1, LEARN neu (Vorschlag) `gideon_x_sweats`. Option: "Your hands are shaking." → AFF −2 („pitied him“).
  - T: Akt 2.

## Lücken und Ideen
- [ ] **Wahlausgang `gideon_3` fehlt im Code:** Der Pool kündigt die Wahl für Woche 2 an, ein Ergebnis gibt es nicht. Vorschlag: Tag 12 Wahl, ab Tag 13 Gesprächsfassungen wie oben. Teobalt braucht eine Gegenzeile.
- [ ] **`gideon_owed_answer` ohne Leser:** Einlösung in Woche 2 (s. o.), Antwortmöglichkeiten: warum die Handschuhe (lügt: „manners“), warum er Inya abwies (wahr: „She was better than the table.“), warum Rowan (wahr: „You were the one written in by hand.“).
- [ ] **`gideon_invited` verpufft nach isle:** In Woche 2 sollte er die Cove-Einladung annehmen oder sauber absagen. — "You invited me to the cove. I've decided to come on Thursday. Don't tell anyone it was a decision."
- [ ] **Anrede uneinheitlich:** Talks schreiben „Mr. Vance“, Meet und Bibel „Vance“. Angleichen auf „Vance“; „Mr. Vance“ nur in kalten Fassungen.
- [ ] **Keine Affection-Abfragen:** Friendly-Zusätze für Woche 1, Friend ab Woche 2.
- [ ] **Ashton fehlt in Gideons Freetime:** Ein Pool-Satz über Ashton als einzigen Freund.
- [ ] **`ferry_table_*` wird nach Tag 1 nicht mehr gelesen:** Woche-2-Zeile je Ausgang (gewonnen: "You still hold the only win against me on water."; Rowan verloren: "You carried my cases off that ferry. I'd like a game on land where nobody has to.").
- [ ] **Magnus als Nachbar:** Gideon redet nie über die Nachbarsuite; ein Pool-Satz über das Modell.

**Neue Vorratszeilen:**
- `{ when: (s) => s.day >= 8, t: "\"Beaumont-Lyle played me again. He lost in nine and thanked me for it. I don't know what to do with a man who thanks me.\"" }`
- `{ when: (s) => s.day >= 13, t: "\"Mr. Fullington has already put up a rota for the council noticeboard. I'd have done the same. That's what I find hardest.\"" }`
- `{ when: BONDV("gideon", 1), t: "He nods you to the chair that sees the door. He takes the other one, without comment." }`
- `{ when: (s) => KNOWS(s, "gideon_x_georgie_egg"), t: "\"Miss Santa's egg is still in its sleeve. I took it out last night. I put it back. Don't make anything of that.\"" }`
- `{ when: (s) => s.day >= 15, t: "\"I've slept badly. The Tower settles at night; I'd never noticed it before.\" He doesn't look as if he means the Tower." }`
- `{ when: (s) => s.day >= 22 && BONDV("gideon", 2), t: "\"There's a violin in the fourth case. I'm telling you so that someone knows. That's all. Don't ask me to play it.\"" }`

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.gideon.schedule`): weekday: Morning lecture_hall, Midday classroom, Afternoon council_room, Evening spectral_lobby, Night spectral_suite · weekend: Morning spectral_terrace, Midday harbor, Afternoon cafe, Evening spectral_lobby, Night spectral_suite

**Plätze im Spiel** (`STORY.talkAt`, 9): `quad` (g4_24), `spectral_terrace` (g4_25), `quad` (g4_26), `library` (q_gideon_draft), `spectral_lobby` (q_gideon_phone), `spectral_terrace` (q_gideon_end), `rare_lobby` (q_livvie_prize), `bonfire_pit` (sd2_ev), `quad` (sd3_fh)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js gideon --day N`.

### Gesprächsstufen (`talk_gideon_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 15 | 4 | 0 | **0** | 8 Fakten |
| evening1 | 1 | `Grund` | 12 | 4 | 0 | **0** | 4 Fakten |
| day2 | 2 | `Grund` `duel_terraces` `card_shop` `spectral_terrace` | 99 | 24 | 0 | **0** | 3 Fakten |
| classes | 3, 5 | `Grund` | 22 | 5 | 0 | **0** | 3 Fakten |
| club_fair | 3–4 | `Grund` | 23 | 6 | 0 | **0** | 5 Fakten |
| bonfire | 5–6 | `Grund` | 26 | 9 | 0 | **0** | 6 Fakten |
| town | 6–7 | `Grund` `card_shop` | 57 | 15 | 0 | **0** | 8 Fakten |
| beach | 7 | `Grund` | 29 | 8 | 0 | **0** | 4 Fakten |
| week2 | ab 8 | `Grund` | 27 | 8 | 1 | **0** | 7 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | `Grund` | 1 | 0 | 0 | **0** | — |
| ambient | — | `Grund` | 5 | 0 | 0 | **0** | 4 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g4.js:1562` (10 Zeilen):

- [immer] ` + CAP(e.txt) + `, ` + e.when + `. ` + CAP(e.det) + `. … I mention it because the cove is usually late.
- [immer] gideon_x_runs_for_rep … "The ballot for first-year representative is in the second week. Thirty-eight voters; eleven certainties." A thin smile. "You are not o…
- [immer] gideon_x_runs_for_rep … "The ballot box is in the council chamber until four, Mr. Vance. One cross, in the box, not near the box." A pause. "Miss Sterling's ph…
- [immer] "Mr. Fullington has a box file now, and the key to an empty cupboard." The thin smile. "I am told it is the best-organized empty cupboard on the island." … gid…
- [immer] gideon_owed_asked … "You owe me an honest answer, Mr. Vance. From the isle." He takes out the small black notebook and opens it at a page already written on. "…
- [immer] gideon_owed_paid_seen … "The page with your answer on it is the only one I have not had to correct, Mr. Vance." He touches the notebook in his pocket. "I menti…
- [immer] "Results stamp at the registrar's table, or they never happened. I have watched four first-years forget, and lose a win to vanity."
- [immer] "The Battle Team trains on weekdays at three, in the Great Arena. The stands are open." He folds his gloves. "One learns a great deal from watching whom the co…
- [immer] ), GI((s) => ` … + WHERE(s, "magnus") +
- [immer] "The terrace lamps come on at six. I count the people who look up when they do." A pause. "It is never more than three."

`93-talk-g4.js:85` (2 Zeilen):

- [immer] "Mr. Vance." White gloves, folded. "Gideon Pryce. Spectral Tower. We were on the same ferry. I remember everyone on it."
- [immer] gideon_4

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

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("gideon", n)` bzw. `BOND(s, "gideon")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

### Wissenstore, die die Freetime schon nutzt

- `knows:gideon_6` „His family's firm makes licensed Pixel Parties sleeves and deck boxes; half the…“ in `talk_gideon_week2`
<!-- GEN:END -->
