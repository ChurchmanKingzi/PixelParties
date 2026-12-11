---
id: sleep
title: Schlafen und Aufwachen
day: rahmen
time: 
block: Nacht
strand: frame
duty: mandatory
covers: [sleep]
status: ok
---

# Schlafen und Aufwachen

## Kurzfassung
Die allgemeine Schlafszene: Rowan schläft in Bungalow 7 ein und wacht am nächsten Morgen auf, mit einer Nachtzeile, Tageshinweisen der Mitbewohner an bestimmten Tagen und sonst einem wechselnden Morgenbild.

## Festgelegt
- Erste Nacht (ohne `pp_day2_note`): „a chainsaw, friendly, goes on“; danach weiter zu `day2_morning`.
- Ab der zweiten Nacht läuft vor der Abblende `bedtime` (Heimweg, Mitbewohner, Rückblick). Der Aufwach-Tag wird beim Einschlafen festgehalten (`vars.sleep_wake`); in der Nacht von Tag 2 auf 3 läuft dazwischen die erste Spuknacht (`haunt_light`, Morgen `haunt_morning`, 60-hookup-haunting.js).
- Ab Tag 2 wechseln drei Nachtzeilen (Nathans Schnarchen, die Brandung unter den Stelzen, eine zuschlagende Tür). Nach 12:00 zählt der Tag weiter; Aufwachen 07:00 (06:30 bei Frühsport-Morgen von Teobalt/Freddie). Hat Rowan den Wecker gestellt (`fd_alarm`), wacht er um 05:30 auf. Andere Dateien können über `STORY.earlyWake` früher wecken (Sunny-Route: 05:45 am Morgen nach dem Nachtschwimmen, `sunny_dawn`); vor 06:30 entfallen die allgemeinen Morgenbilder (Sprung zur Marke `dawn`), Post und Wetter laufen weiter.
- Tag 3 ist Truth-or-Dare-Tag (`TOD_DAY` = 3): Vor 21:45 schläft Rowan nicht ein, sondern döst bis zum Abend (ohne Einladung zuerst `tod_invite_found`) und geht dann zu `tod_night_hook`.
- Morgenhinweise: Tag 3 Nathan „First bell's at twenty to nine“ und Flyer zur Club Fair (14:30–16:30, Vorführungen um 15:30); vor der ToD-Einladung repariert Baylee den Verandastuhl. Tag 5 Nathan: Lagerfeuer in der Commons-Bucht, Holz um sechs, Anzünden 18:45. Tag 6: Stadttag (Karren ab Haupttor stündlich 9–12, letzter zurück 21:30, Night Market um sechs). Tag 7 Baylee: „Beach. Two o'clock. Volleyball.“ Tag 12 Nathan: Die Tafel klappert um 07:45, er hat einen Zweitjahresschüler geschlagen.
- Sonst wechselnde Morgenbilder (Nathan singt draußen; Baylee lässt Kaffee auf Rowans Truhe stehen, „never an accident“; Nathan schläft wie ein Seestern). Danach Post (`STORY.post`) und Wetter.

## Ton
Ruhig, wiederkehrend, gemütlich; ein Ritual mit kleinen Variationen.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~379 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `sleep` — 45-days.js:88 · ~379 Wörter

**Auslöser:**
- Ereignis `pp_day1_bed` → `sleep`, Tag 1
- Ereignis `pp_late_sleep` → `sleep`, wiederholbar
- aufgerufen von `freya_visit1` in `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“)
- aufgerufen von `go_to_bed` in `go_to_bed` (täglich, „Ins Bett gehen“)
- aufgerufen von `tod_night_hook` in `tod_night_hook` (Tag 3, „Truth-or-Dare-Abend (Auslöser)“)
- aufgerufen von `date_after_fiona` in `date_fiona` (Tag 5, „Das Date mit Fiona“)
- aufgerufen von `ff_late` in `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“)
- aufgerufen von `ff_walk` in `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“)
- aufgerufen von `ff_door_fail` in `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“)
- aufgerufen von `umb_gorge` in `umb_gorge` (Tag 8, „Nacht an der Hängebrücke“)
- aufgerufen von `umb_second_walk` in `umb_second_walk` (Tag 9–14, „Riffgang unter dem Cliff Path“)
- aufgerufen von `umb_ruins_night` in `umb_ruins_night` (Tag 15–17, „Nacht im Ruinenfeld“)
- aufgerufen von `umb_scullery` in `umb_scullery` (Tag 18–21, „Durch die Spülküche ins Haus“)
- aufgerufen von `umb_ghost_inside` in `umb_ghost_inside` (Tag 22, „Wache unter dem Baum, während der Quad zusieht“)
- aufgerufen von `umb_door` in `umb_door` (Tag 25, „Die Tür von Zimmer 9“)
- aufgerufen von `q_baylee_wrap` in `q_baylee_calf` (Tag 11–69, „Before the Storm IV – Rund und langsam“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `baylee_dawn_done` ← `baylee_dawn` (Tag 9, „Baylee um halb fünf“)
- `day1_complete` ← `first_night` (Tag 1, „Die erste Nacht in Bungalow 7“)
- `pp_day2_note` ← `day2_morning` (Tag 2, „Aufwachen und Pflichtfrühstück bei Mama“)
- `tod_attended` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- `tod_invited` ← `tod_invite` (Tag 3, „Fionas Einladung zu Truth or Dare“); `tod_invite_found` (Tag 3, „Fiona findet Rowan doch noch“)
- `umb_rope_held` ← `umb_gorge` (Tag 8, „Nacht an der Hängebrücke“)
- `umb_viktor_wrist` ← `umb_wrist` (Tag 9–14, „Viktor ist aus dem Bett gefallen“)
- $sleep_wake ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt nathan_2 („He snores, leaves wet towels on other people's beds and eats in his.“) — wenn nicht s.day === TOD_DAY && !tod_attended && s.minutes >= 330 && s.minutes < 1305 › wenn pp_day2_note && …
- baylee_dawn_wake  — wenn nicht s.day === TOD_DAY && !tod_attended && s.minutes >= 330 && s.minutes < 1305
- umb_night  — wenn nicht s.day === TOD_DAY && !tod_attended && s.minutes >= 330 && s.minutes < 1305
- Rowan erfährt baylee_2 („He fixes things around the Commons without being asked and gets embarrassed if thanked.“) — wenn nicht s.day === TOD_DAY && !tod_attended && s.minutes >= 330 && s.minutes < 1305 › wenn nicht V(s, "q_ba…
- Rowan erfährt nathan_x_cant_look („He cannot bear to look at his own ladder position and sends Rowan to look for him.“) — wenn nicht s.day === TOD_DAY && !tod_attended && s.minutes >= 330 && s.minutes < 1305 › wenn nicht V(s, "q_ba…
- Rowan erfährt baylee_1 („He gets up at half past four every morning because he never learned how not to.“) — wenn nicht s.day === TOD_DAY && !tod_attended && s.minutes >= 330 && s.minutes < 1305 › wenn nicht V(s, "q_ba…
- Rowan erfährt baylee_x_leaves_coffee („Some mornings he leaves a mug of coffee on Rowan's trunk, never by accident.“) — wenn nicht s.day === TOD_DAY && !tod_attended && s.minutes >= 330 && s.minutes < 1305 › wenn nicht V(s, "q_ba…

**Figuren (Anzahl Redezeilen):** nathan (4), baylee (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `baylee_1` („He gets up at half past four every morning because he never learned h…“) → Freetime baylee
<!-- GEN:END -->
