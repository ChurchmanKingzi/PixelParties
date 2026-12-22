---
id: q_maisie_night
title: Ordinary Light III – Die Probenacht
day: 29-65
time: "21:45"
block: Nacht / Broadcast Studio
strand: side
duty: skippable
thread: quest-maisie
covers: [q_maisie_night, q_maisie_alone_mood, q_maisie_gani_mood]
status: neu
---

# Ordinary Light III – Die Probenacht

## Kurzfassung
Am Vorabend der Sendung holt Maisie Rowan ins dunkle Studio. Der Plow steht auf und macht zwei Schritte, dann fliegt die Sicherung. Maisie will sie „for one minute“ mit Kupferdraht überbrücken und Projektor vier dazunehmen. Sagt Rowan nein und warum (Kabeltrommel, Vorhänge, mit `maisie_7` die Schutzvorrichtung ihres Vaters), legt sie den Draht hin und baut einen Strombegrenzer: halbe Helligkeit, den ganzen Weg. Sagt er nur „Don't.“ („Don't's not a reason, love.“) oder hält er die Lampe, tut sie es: die Brücke glüht, Projektor vier raucht, Ganis Ersatz-Headset schmilzt am Haken. Niemand wird verletzt; Maisie sitzt lange am Boden („I took the guard off.“) und baut den Begrenzer doch.

## Festgelegt
- `vars.q_maisie_night` = why / dont / held / alone. why: Zuneigung +3 (+1 für den Grund des Vaters), `q_maisie_limiter`. dont: Maisie −1, Gani −1. held: Gani −2. Durchgebrannt: Projektor vier verrußt (`STORY.studiotable.soot`, Sprite), Fakten `maisie_x_q_burned`, `maisie_fear`.
- Verpasst Rowan die Nacht, tut Maisie es allein (alone) und erzählt es am nächsten Tag (`q_maisie_alone_mood`): „I'd have liked somebody to tell me no, love. With a reason.“ Gani erzählt nach jedem Brand von seinem Headset (`q_maisie_gani_mood`, `gani_x_q_headset`).
- Maisie holt Rowan überall auf dem Campus ab, wo er nachts sein kann (auch vor der verschlossenen Studiotür: draußen auf `campus_east` bleibt der letzte Freiluft-Ort stehen), nicht nur an den Show-Orten (`NIGHT_LOCS`; Gegenlesen 15.12.2026, O-264); seit dem Spieltest 15.12.2026 auch am Bandstand der South Walk, auf Klippenweg, Spectral Terrace, am Bootshaus und Anleger, im Spa, Musikraum, Archiv und Krankensaal. In einem Raum steckt sie den Kopf zur Tür herein, draußen kommt sie im Dunkeln im Trab. Aus der Stadt muss Rowan bis 23:15 selbst auf den Campus kommen (sonst „alone“).
- Kein Teil macht Licht fest. Danach Stufe 3; Rowan geht gegen Mitternacht zurück zu den Commons.

## Ton
Dunkel, Arbeitslicht, Taschenlampe zwischen den Zähnen. Maisie entzückt („TWO STEPS“), dann sehr leise. Kein Alarm, kein Feuer; nur Geruch und das Ticken von etwas, das abkühlt.

## Offene Fäden
- Probe am Abend des Industry Talk (Tag 64): O-253.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (3, zusammen ~1147 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_maisie_night` — 71-q-maisie.js:291 · ~1002 Wörter
- `q_maisie_alone_mood` — 71-q-maisie.js:552 · ~81 Wörter
- `q_maisie_gani_mood` — 71-q-maisie.js:563 · ~64 Wörter

**Auslöser:**
- Ereignis `ev_q_maisie_night` → `q_maisie_night` 21:45–23:15
- aufgerufen von `talkw_maisie_post_placement` in Freetime maisie
- aufgerufen von `talkw_maisie_evening1` in Freetime maisie
- aufgerufen von `talkw_maisie_day2` in Freetime maisie
- aufgerufen von `talkw_maisie_day2@chuck_workshop` in Freetime maisie
- aufgerufen von `talkw_maisie_day2@quad` in Freetime maisie
- aufgerufen von `talkw_maisie_day2@gym` in Freetime maisie
- aufgerufen von `talkw_maisie_day2@harbor` in Freetime maisie
- aufgerufen von `talkw_maisie_day2@commons_beach` in Freetime maisie
- aufgerufen von `talkw_maisie_classes` in Freetime maisie
- aufgerufen von `talkw_maisie_club_fair` in Freetime maisie
- aufgerufen von `talkw_maisie_bonfire` in Freetime maisie
- aufgerufen von `talkw_maisie_town` in Freetime maisie
- aufgerufen von `talkw_maisie_beach` in Freetime maisie
- aufgerufen von `talkw_maisie_week2` in Freetime maisie
- aufgerufen von `talkw_maisie_tod` in Freetime maisie
- aufgerufen von `talkw_eve_maisie_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_maisie_evening1` in Freetime eve
- aufgerufen von `talkw_eve_maisie_day2` in Freetime eve
- aufgerufen von `talkw_eve_maisie_classes` in Freetime eve
- aufgerufen von `talkw_eve_maisie_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_maisie_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_maisie_town` in Freetime eve
- aufgerufen von `talkw_eve_maisie_beach` in Freetime eve
- aufgerufen von `talkw_eve_maisie_week2` in Freetime eve
- … und 14 weitere

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- weiß `maisie_7` („Her father lost two fingers to a press when she was nine, and she has…“) ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „Toward Maisie.“ › wenn !tod_asked_maisie && !tod_dared_maisie…]

**Entscheidungen des Spielers:**
- `q_maisie_night` Auswahl [Option „"No. And here's why."“]
  - „"That cable drum's still coiled up. Coiled cable cooks."“ → set q_maisie_why
  - „"Look at this room. It's all curtains and carpet."“ → set q_maisie_why
  - „"Your dad's press had a guard on it. For a reason."“ (nur wenn KNOWS(s, k)) → set q_maisie_why; Affection maisie +1 (Said the true reason)
- `q_maisie_night` Auswahl
  - „"No. And here's why."“
  - „"Don't."“ → set q_maisie_night
  - „Lift the work light so she can see.“ → set q_maisie_night

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- mtable_soot  — wenn nicht !NIGHT(s) (`q_maisie_night`)
- Affection maisie -1 (Said don't and nothing else) — wenn nicht !NIGHT(s) › wenn NIGHT(s) === "dont" (`q_maisie_night`)
- Affection gani -1 (Was there when projector four burned) — wenn nicht !NIGHT(s) › wenn NIGHT(s) === "dont" (`q_maisie_night`)
- Affection gani -2 (Held the lamp while she bridged the fuse) — wenn nicht !NIGHT(s) › wenn NIGHT(s) === "held" (`q_maisie_night`)
- Rowan erfährt maisie_x_q_burned („The night before the live show she bridged a blown fuse on the studio table. Projector fo…“), maisie_x_q_limiter („She built a limiter into the studio table, a brass box marked DO NOT BRIDGE: the hologram…“), maisie_fear („Being the one who takes the guard off: hurting somebody with a thing she made.“) — wenn nicht !NIGHT(s) (`q_maisie_night`)
- maisie erfährt von Rowan rowan_x_q_maisie_dont („The night before the show he only said "Don't" when Maisie bridged the fuse. She did it a…“) — wenn nicht !NIGHT(s) › wenn NIGHT(s) === "dont" (`q_maisie_night`)
- maisie erfährt von Rowan rowan_x_q_maisie_lamp („The night before the show he held the work light while Maisie bridged the fuse, and proje…“) — wenn nicht !NIGHT(s) › wenn NIGHT(s) === "held" (`q_maisie_night`)
- gani erfährt von Rowan rowan_x_q_maisie_night („He was in the Broadcast Studio the night projector four burned out.“) — wenn nicht !NIGHT(s) (`q_maisie_night`)
- Notiz maisie: „Bridged the fuse the night before the show. Projector four smoked, Gani's headset melted.…“ — wenn nicht !NIGHT(s) (`q_maisie_night`)
- Notiz gani: „Heard about the night projector four burned. You were there.“ — wenn nicht !NIGHT(s) (`q_maisie_night`)
- set q_maisie_night — wenn !NIGHT(s) (`q_maisie_night`)
- +q_maisie_limiter — wenn !NIGHT(s) (`q_maisie_night`)
- Affection maisie +3 (Told me no, and why) — wenn !NIGHT(s) (`q_maisie_night`)
- Rowan erfährt maisie_x_q_limiter („She built a limiter into the studio table, a brass box marked DO NOT BRIDGE: the hologram…“), maisie_like_7 („Being told honestly when an idea is dangerous — with reasons“) — wenn !NIGHT(s) (`q_maisie_night`)
- maisie erfährt von Rowan rowan_x_q_maisie_why („The night before the show he told Maisie no when she wanted to bridge the fuse, and said …“) — wenn !NIGHT(s) (`q_maisie_night`)
- Notiz maisie: „Wanted to bridge the fuse the night before the show. You said no and said why. She built …“ — wenn !NIGHT(s) (`q_maisie_night`)
- +q_maisie_alone_told (`q_maisie_alone_mood`)
- Rowan erfährt maisie_x_q_burned („The night before the live show she bridged a blown fuse on the studio table. Projector fo…“), maisie_x_q_limiter („She built a limiter into the studio table, a brass box marked DO NOT BRIDGE: the hologram…“) (`q_maisie_alone_mood`)
- +q_maisie_gani_told (`q_maisie_gani_mood`)
- Rowan erfährt gani_x_q_headset („Projector four burned out the night before Maisie's show, and his spare headset melted in…“) (`q_maisie_gani_mood`)

**Figuren (Anzahl Redezeilen):** maisie (17), gani (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_maisie_alone_told` → `q_maisie_show` (Tag 30–66, „Ordinary Light IV – The Top Deck, live“)
<!-- GEN:END -->
