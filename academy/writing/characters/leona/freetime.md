---
id: leona
kind: freetime
---

# Leona Helical — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_leona_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
**Klang:** Leona ist mild, knapp und sachlich, sie fragt mehr, als sie erzählt. Jede Szene braucht höchstens einen Moment, in dem die Milde „flat and exact“ wird, und höchstens einmal den Tic (Sachfrage auf persönliche Frage). Krimi und Knox wärmen sie um einen Grad. Ihre Orte im Code: morgens Café Cantrip bzw. Bibliothek, nachmittags Leuchtturm auf Mulligan Point, abends die Ecke für Lokalgeschichte. Der Tagesplan der Bibel (design_lab, card_archive) ist im Code nicht umgesetzt (s. Bericht).

**Was sie je Stufe anbietet:**
- **Stranger:** Sachauskunft und Beobachtungen über andere.
- **Friendly:** kleine Besorgungen ohne Erklärung (Bibel e2), Knox-Gespräche, alte Drucke.
- **Friend:** einen freigehaltenen Platz, einen Blick auf ihre Arbeit, einen Satz über sich, der wie ein Formular klingt.
- **Trusted:** in Akt 1 nicht erreichbar (Spanne bis Tag 26 höchstens 66). Darum gibt es keine Trusted-Zellen; was dort stünde (Uhr, Arm unterhaken, Print Works), gehört nach Akt 2.

**Belohnungslogik:**
- **Plus:** Name merken und etwas wiederholen, das sie gesagt hat (`leona_like_1`); praktische Hilfe ohne Frage (`leona_like_3`); nach ihrer Meinung fragen statt nach ihr (`leona_like_10`).
- **Minus:** nach der Aufnahme fragen; mit dem Professor kommen; „rescuing“ (sie aus der Ecke holen wollen); ihre Sachen anfassen.

**Woche 3/4 zeigen Entwicklung:** Sie wird für Rowan ein wenig weniger unsichtbar und lässt es zu. Sie hält ihm Plätze frei, gründet mit ihm die Mystery Society und sagt am Ende einmal den Vatersatz. Das Geheimnis bleibt zu; die Bewegung liegt darin, dass sie sich merken lässt.

**PLAN**

Legende: **S** Stranger, **Fy** Friendly, **Fr** Friend. Trusted ist überall „—“ (in Akt 1 nicht erreichbar). Neue Schlüssel sind „neu (Vorschlag)“. Stufen per `BOND(s, "leona") >= n` staffeln.

- **post_placement (Tag 1):**
  - **S:** Placements als Protokoll. „I beat Dmitri. He was gracious about it, which made it worse for him.“
  - **Fy:** Wen sie beobachten würde. Option *"If you could only watch one table, whose?"* → „Sunny's. She plays with her eyes half shut and still sees the board.“ Ergebnis: `leona_like_10`, AFF +1 („Asked what I thought“).
  - **Fr:** — (Tag 1 höchstens 44).
- **evening1 (Tag 1):**
  - **S:** Uhr aufziehen. „Ten o'clock. It's the one appointment I keep with myself.“ (`leona_8` nur, wenn schon bekannt: `KNOWS`.)
  - **Fy:** Fenster am Fensterbett. Option *"Want the window shut? It's getting cold."* → „Leave it. I like to hear who's still out.“ Ergebnis: `leona_like_3`, AFF +1 („Practical, no questions“).
  - **Fr:** — (Tag 1 nicht erreichbar).
- **day2 (Tag 2):**
  - **S:** Tavitas Namensaufruf (nur vor 11 Uhr, `s.minutes < 660`). „He reads every name aloud. I want to see how many he gets right the first time.“
  - **Fy:** Option *"Save me the seat by the door at lunch?"* → „It's the best one. I'll save the second best.“ Ergebnis: neu (Vorschlag) `leona_x_second_best_seat`, AFF +1.
  - **Fr:** Er kommt, wo sie gesagt hat, dass sie sein würde. Option *"You said the Library at four. It's four."* → „So it is.“ A pause. „Thank you for writing it down. Or not needing to.“ Ergebnis: `leona_like_1`, AFF +2 („Remembered where I'd be“, Bibel e1).
- **classes (Tag 3, 5):**
  - **S:** Visual Language statt Templating (Templating ist schon erzählt). „The studio is all about where the eye goes. I'm more interested in where it doesn't.“
  - **Fy:** Option *"Would you look over one of my cards?"* → „The eye slides past your corner. Everybody's does. Felix says mine are perfectly clear and impossible to remember.“ A pause. „I thanked him.“ Ergebnis: `leona_11`, AFF +1.
  - **Fr:** Skizzenblock mit radierter Ecke. Option *Look at the sketch, not the corner.* → „You didn't ask.“ Mild. „That's noted.“ Ergebnis: neu (Vorschlag) `leona_x_rubbed_corner` („She rubs out the corner of her sketches where the credit line would go“), AFF +1. Keine Initialen in Akt 1.
- **club_fair (Tag 3–4):**
  - **S:** Satzungen gelesen (schon erzählt). Neu ist nur die Zahl, wer am Nachmittag noch an den Tischen steht. „Twelve stalls by four o'clock. The rest packed up early. That's the real list starting.“
  - **Fy:** Sie hat eine Satzung geschrieben, neun Regeln. Option *"Where do I sign?"* → „Under me. Second line.“ Ergebnis: neu (Vorschlag) `leona_x_second_member`, Flag `leona_society_signed`, AFF +2.
  - **Fr:** Option *"Want me to keep the charter at ours? Nobody reads anything in Bungalow 7."* → „That's why it would be safe.“ Ergebnis: `leona_like_3`, AFF +1.
- **bonfire (Tag 5–6):**
  - **S:** „Accounts, not events“ (schon erzählt). Variante für Wiederholung: Sie fragt nur nach der Uhrzeit, wann die Muschel herumging.
  - **Fy:** Option *Tell it in order, start to finish.* → „Thank you. That's the first account I've had with the times in it.“ Ergebnis: `leona_x_accounts`, AFF +1.
  - **Fr:** Sie fragt ein Detail, das nur ein Zeuge weiß. „Who left first?“ Option mit der richtigen Antwort → neu (Vorschlag) `leona_x_asks_witness` („She uses Rowan as her witness for evenings she skipped“), AFF +1.
- **town (Tag 6–7):**
  - **S:** Café-Fenster (schon erzählt). Neu: der Tee. „The smallest thing on the menu. They still put a biscuit on the saucer. I leave it for the next person.“
  - **Fy:** Option *Show her an old card from the pawn shop.* → „Fourth print run. You can tell by the copyright line. I grew up near the plant. Company housing.“ The mildness goes flat. „You learn to read the small print on everything.“ Ergebnis: `leona_7`, `leona_like_6`, AFF +1.
  - **Fr:** Option *Bring her a plain tea without asking how she takes it.* → „You noticed.“ A pause. „Most people bring sugar, to be kind.“ Ergebnis: `leona_like_9`, AFF +1.
- **beach (Tag 7):**
  - **S:** zwanzig Minuten, vor den Fotos gegangen (schon erzählt). Wiederholung nur mit neuem Detail: „Freya swam round the point twice. The second time nobody watched.“
  - **Fy:** Option *"If Pippa asks, I'll say you weren't there."* → „I wasn't, mostly.“ Mild. „Thank you.“ Ergebnis: `leona_x_avoids_photos`, AFF +1.
  - **Fr:** Rückweg über die Landzunge, schweigend. „That was a good walk. I mean that exactly.“ Keine Option nötig; AFF +1 („Walked back with me“).
- **tod (Abend bzw. Tag nach Truth or Dare, Tag 3–4):**
  - **S:** Marits 61 Sekunden (schon erzählt).
  - **Fy:** nur `KNOWS(s, "leona_x_light_fingers")`. „You saw the cufflink.“ Mild. „Then you saw me give it back.“ Option *"I won't mention it."* → „Ashton never asked. Nobody counts their cufflinks.“ Ergebnis: AFF +1 („Kept it to himself“, `leona_like_5`).
  - **Fr:** Sie gibt ihm eine Beobachtung über ihn selbst. „You looked at the way out twice when the bottle pointed at you.“ A pause. „I do that too. I count them.“ Ergebnis: `leona_x_counts_exits` (wenn neu), AFF +1.
- **Woche 2 (Tag 8–14):**
  - **S:** Weekly Sheet und Viktor (bestehende Stufe). Dazu „Idle interest“: „Which building keeps the old staff records, do you know?“
  - **Fy:** Bibel e2, die Besorgung. „Could you bring me a volume from the local-history shelf? Third from the left. You needn't read the spine.“ Option *"Sure. No questions."* → AFF +2, Flag `leona_errand_done` (Vorschlag), `leona_like_3`. Option *"What's in it?"* → „Idle interest.“ AFF −1. Liest `leona_book`/`leona_book_owed` (s. Lücken).
  - **Fr:** Duell, in dem sie mit seiner Karte gewinnt. Option *Laugh.* → „Good.“ Something happens at the corner of her mouth. „Most people sulk at their own card.“ Ergebnis: `leona_like_8`, AFF +2.
- **Woche 3 (Tag 15–21):**
  - **S:** Sie wird wieder vergessen, ohne Groll. „We've met. Bungalow four.“ Mild. „It's all right. It's restful.“
  - **Fy:** Tomi will Informationen über sie kaufen. „Tomi offered six coins for my birthday. I told him the truth. He didn't believe it, so it's still for sale.“ Option *"What did you tell him?"* → Tic: „Do you know yours, Rowan? The date, I mean.“ Ergebnis: AFF 0, neu (Vorschlag) `leona_x_tomi_birthday`.
  - **Fr:** Vatersatz, gegatet `s.day >= 15 && BOND(s, "leona") >= 2`. „I haven't spoken to my father in three years.“ Flat, exactly. Option *"All right."* (nichts weiter) → AFF +2 („Didn't ask the next question“), `leona_9`. Option *"Why not?"* → „I haven't spoken to my father in three years.“ The same words again. AFF 0. Die Wiederholung ist das Signal.
- **Woche 4 (Tag 22–26):**
  - **S:** „The keeper's log has reached nineteen sixty-five. All quiet.“ (Nur das Logbuch, kein Himmel, kein Vorzeichen.)
  - **Fy:** erste Sitzung der Society, wenn `leona_society_signed`. „Minutes of the first meeting. Members present: two. Business: rule nine.“ A pause. „We were very thorough.“ Ergebnis: AFF +1.
  - **Fr:** Bilanz von e1. „You've found me every time I said where I'd be.“ Mild, and not quite. „I've started saying it on purpose.“ Ergebnis: neu (Vorschlag) `leona_x_says_where`, AFF +2.

## Lücken und Ideen
- [ ] **Affection-Staffelung fehlt überall:** Für jede Stufe von post_placement bis week2 die Fy-/Fr-Zellen oben als `BOND(s, "leona") >= 1/2`-Zweige einbauen.
- [ ] **Woche 3 und 4 haben keine Zeilen:** Die Zellen oben als Zeilen mit `s.day >= 15` / `>= 22` in den Vorrat (`93-talk-g1.js:4763`) oder als eigene Zweige in `talk_leona_week2`.
- [ ] **`leona_book` (Rowan gewann die Schiffswette, sie empfahl „The Murder of Roger Ackroyd“):** Woche 2, Fy. „Have you started the Christie? Don't tell me where you are. I'll know by your face.“ Später, wenn gelesen: „Rule one. Christie keeps it and breaks your heart doing it.“
- [ ] **`leona_book_owed` (Rowan schuldet ihr einen Bericht):** Woche 2, beliebige Stufe. „You owe me an account. Where you guessed wrong, and when.“ Option, ehrlich zu antworten → AFF +1.
- [ ] **`leona_asked_form`:** Ab Fy einmal: „You asked about the form, on the ferry.“ Mild. „You were the only one who asked about the form and not about me.“
- [ ] **`chal_leona_no`:** Sie bietet das Duell nicht wieder an; Rowan bekommt in Woche 2 die Option *"Still want that game?"*.
- [ ] **`leona_rule_asked`:** In Woche 3 liefert sie unaufgefordert die nächste Regel nach (Regel 4: kein unbekanntes Gift), ohne Bezug auf die Insel.
- [ ] **`leona_3` (Koffer):** Ab Fy über Maisie oder Fiona erzählen, nicht über Leona.
- [ ] **`leona_dislike_2` (Witze über den Namen):** Option in classes (Fy): *"Helical. Like the stairs?"* → „Like the stairs.“ Agreement, end. AFF −1.
- [ ] **`leona_dislike_5` (Mitleid):** Option in Woche 3 (S/Fy): *"Must be hard, being this far behind on the ladder."* → AFF −1.

Vorratszeilen (Form wie `93-talk-g1.js:4763`):
- `{ when: (s) => s.day >= 15, t: "\"Third week. People have stopped looking for their classrooms.\" Mild. \"They've started looking at each other. It's much harder to watch.\"" }`
- `{ when: (s) => s.day >= 15 && BOND(s, "leona") >= 1, t: "\"I kept the second chair. Nobody asked for it.\" A pause. \"I'd have given it up if they had. Probably.\"" }`
- `{ when: (s) => s.day >= 22, t: "\"The keeper's log has reached nineteen sixty-five.\" Mild. \"All quiet. I'm beginning to admire him.\"" }`
- `{ when: (s) => s.day >= 22 && BOND(s, "leona") >= 2, t: "\"Library at seven.\" She says it as if to herself, then looks at you. \"In case anybody was keeping track.\"" }`
- `{ when: (s) => s.minutes >= 1260, t: "She is winding her watch. \"It's ten.\" A glance at it. \"Five to, really. I prefer the early version.\"" }`
- `{ when: (s) => KNOWS(s, "leona_13"), t: "\"Knox's sixth rule: no accident and no unaccountable intuition.\" Mild. \"I've never trusted a hunch. They don't keep minutes.\"" }`
- `{ when: (s) => s.day >= 8, t: "\"Somebody moved the history shelf around. Alphabetical by author now.\" A pause. \"It used to be by date. I preferred date.\"" }`

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.leona.schedule`): weekday: Morning cafe, Midday classroom, Afternoon lighthouse, Evening library, Night commons_room · weekend: Morning cafe, Midday main_street, Afternoon card_archive, Evening library, Night commons_room

**Plätze im Spiel** (`STORY.talkAt`, 5): `library` (g1_9), `commons_beach` (g1_18), `quad` (g1_40), `commons_kitchen` (sd2_ev), `commons_beach` (sd3_fh)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js leona --day N`.

### Gesprächsstufen (`talk_leona_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 27 | 11 | 1 | **0** | 12 Fakten |
| evening1 | 1 | `Grund` | 11 | 4 | 1 | **0** | 4 Fakten |
| day2 | 2 | `Grund` `cafe` `cafeteria` `gym` `lighthouse` `library` | 62 | 24 | 2 | **0** | 3 Fakten |
| classes | 3, 5 | `Grund` | 24 | 8 | 2 | **0** | 3 Fakten |
| club_fair | 3–4 | `Grund` | 20 | 8 | 1 | **0** | 3 Fakten |
| bonfire | 5–6 | `Grund` | 20 | 8 | 1 | **0** | 3 Fakten |
| town | 6–7 | `Grund` | 21 | 10 | 2 | **0** | 3 Fakten |
| beach | 7 | `Grund` | 20 | 8 | 1 | **0** | 4 Fakten |
| week2 | ab 8 | `Grund` | 26 | 11 | 1 | **0** | 3 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | `Grund` | 23 | 8 | 1 | **0** | 2 Fakten |
| ambient | — | `Grund` | 7 | 0 | 0 | **0** | 3 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g1.js:5142` (11 Zeilen):

- [(s) => !!s.flags["leona_e1_done"]] leona_e1_done … \"Rowan.\" She says it first this time, before you can. That seems to be the point.
- [UPK()] + CAP(UP(s).t) + … Mild. \"I thought you'd want to know. People usually do, afterwards.\"
- [(s) => WEEKDAY(s) && s.day >= 5 && s.minutes < 840] \"Fourth row, second from the wall. Professor Santángel has called on me once. He had to look at the sheet first.\" A pause. \"I found that very restful.\"
- [(s) => !(WEEKDAY(s) && s.day >= 3) && s.minutes >= 480 && s.minutes < 840 && s.location !…] \"I'm usually at the café in Port Mulligan in the mornings. The window table. You can see who gets off every cart.\"
- [(s) => WEEKDAY(s) && s.minutes >= 840 && s.minutes < 1080 && s.location !== "lighthouse"] lighthouse … \"Afternoons I'm at the lighthouse on Mulligan Point. The keeper's log hangs on a hook by the door. Nobody minds if you read it.\"
- [(s) => s.minutes >= 1080 && s.minutes < 1320 && s.location !== "library"] \"Evenings I'm in the Library, in the local history corner. It's very quiet. Nobody looks there.\"
- [(s) => s.minutes >= 1080 && s.location === "library"] \"Somebody has moved the 1961 harbor survey two books to the left.\" A pause. \"I've left it. I'd like to see whether it moves back.\"
- [immer] \"The middle of the ladder is a good place to watch the rest of it from.\" A pause. \"Nobody watches back.\"
- [LE_NOVELS] \"Knox's second rule: no supernatural agencies. This island tests it daily.\"
- [immer] \"Somebody left a deck on a table in the Library. I didn't touch it.\" A pause. \"I noted the time.\"
- [AFTN] \"It's warm. I don't mind. I'm told I don't mind most things.\"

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

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("leona", n)` bzw. `BOND(s, "leona")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

### Wissenstore, die die Freetime schon nutzt

- `knows:leona_13` „She is devoted to classic detective novels (Agatha Christie, S. S. van Dine, Do…“ in `talk_leona_post_placement`, `talk_leona_town`
- `knows:leona_x_seat_by_door` „She always takes the seat by the door, the best one for watching who comes in l…“ in `talk_leona_evening1`
- `knows:leona_x_counts_exits` „She counts the ways out of every place she stays, 'for not needing them'.“ in `talk_leona_day2`, `talk_leona_classes`, `talk_leona_club_fair`, `talk_leona_bonfire`, `talk_leona_town`, `talk_leona_beach`, `talk_leona_week2`, `talk_leona_tod`
- `knows:camille_x_barley_sugar` „She keeps a jar of barley sugar on the infirmary desk and offers it to anyone w…“ in `talk_leona_day2@gym`
- `knows:leona_4` „She shares a surname with the professor of Hologram Engineering, and both of th…“ in `talk_leona_classes`
<!-- GEN:END -->
