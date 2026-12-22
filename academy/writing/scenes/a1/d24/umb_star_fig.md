---
id: umb_star_fig
title: Sternennacht an der alten Sternwarte
day: 24
time: "22:00"
block: Bewegung IV „The Door“
strand: main
duty: optional
thread: umbra
covers: [umb_stargazing, umb_star_fig]
status: ok
---

# Sternennacht an der alten Sternwarte

## Kurzfassung
Mittwochnacht öffnet der Astronomieklub die Kuppel. Pippa belichtet eine Platte vierzig Minuten über dem Nordkamm, Georgie zählt Sterne, Noor korrigiert, Dmitri führt das Beobachtungslog, Viktor steht an der Nordreling. Um 22:40 geht im Endfenster von Umbra House unter der Traufe ein ruhiges Licht an und bleibt. Mit Viktors Vertrauen entscheidet sich hier, ob Rowan morgen mitgeht („I'm coming.“), Viktor an Mr. Grieve verweist, ihn bittet, es zu lassen – oder Tavita Bescheid gibt.

## Festgelegt
Auf jedem Pfad (wenn die Szene läuft):
- Tag 24 (Mi), Old Observatory, Türen 22:00, Ende 23:20 (Kalender „Stargazing Night“). Einstieg über die Stelle „Stargazing Night“ oder eine der Figuren (Pippa, Noor, Georgie, Dmitri; Viktor ab 22:00 auf dem Laufgang). Kommt Rowan nach 22:38, `umb_star_late`.
- Kupfergrüne kleine Kuppel, Messing-Refraktor, Kakao aus der Flasche. Pippa (gelbe Fliege) mit Stativ: "Star trails. Forty minutes, one plate, over the north ridge. If anyone breathes on the lens I will end them." (`pippa_x_long_exposure`). Georgie mit Plüschdrache zählt, Noor: "That one is a planet. … You may keep it. It's a very good planet." Dmitri auf einer Kiste mit dem Log des Klubs (sechzig Jahre, Uhrzeiten, keine Namen).
- 22:40: Im Endfenster von Umbra House, hoch unter der Traufe, geht ein kleines, ruhiges, gelbes Licht an; es wandert nicht, es flackert nicht, "It sits." Rowan verknüpft je nach Vorwissen (Vorhang vom Zaun, Flur mit Tür 9, das wandernde Licht vom Montag) → `rowan_x_saw_room9_light`. Dmitri: "Twenty-two forty. A window." (`dmitri_x_star_log`).
- 23:20 erlischt es auf einen Schlag, "the way a hand turns down a wick"; Pippas Verschluss klickt: "Forty minutes. Nobody breathed." Foto `umb_star_trails`; `umb_lamp_seen`, `umb_star_done`.
- Kanon: Das Licht ist Mr. Grieve in Zimmer 9 (aufgedeckt in `umb_door` bzw. `umb_viktor_sunday`); hier weiß es niemand.

Vorher je nach Wahl (eine Station): Okular mit Noor und Georgie (Noor: "the light you are seeing left before the Academy was built. … It is not in the Charter. I checked."; Georgies grüner Satellit) `umb_star_eye_noor`; Dmitris Log ("Everybody writes the time. Nobody writes their name. I approve of them.") `umb_star_eye_dmitri`; neben Pippa nichts anfassen ("Grandad said the trick isn't the camera. It's not touching it.") `umb_star_eye_pippa`; an die Reling zu Viktor ("North ridge. Three hundred and ten meters. … Past here, it's keep-off.") `umb_star_eye_viktor`.

Mit `viktor_trust` (ohne `viktor_cut_off`):
- Viktor packt die Reling: "That's not me. … I'm here." (`viktor_x_not_him`). Rowan denkt an den blanken Schlüssel 9 bzw. die geölten Scharniere (wenn bekannt).
- Viktor zum Fenster: "Tomorrow night, then." „I'm coming.“ → war Rowan drin (`umbra_entered`): "The row's quiet by ten. We go after. Half past ten. Behind here. … Bring nothing that rattles." `umb_door_pact`, +1. Sonst lehnt Viktor ab ("You've kept watch at a shutter. … Not your first time." bzw. "You've never been inside. The first time isn't going to be this."), `umb_door_declined`: "I'll tell you what's behind it. If anything is."
- „Ask Mr. Grieve. In daylight.“ → "He'd say no. He'd say it in daylight." `umb_suggested_silas`.
- „Tell Tavita.“ → "Then don't come." Zurücknehmen (−1) oder wirklich zu Tavita gehen (hat Rowan ihn nach der Hängebrücke belogen, `umb_lied_tavita`, zuerst: "Straight, this time."): "Thank you for telling me, bro. … It's Mr. Grieve's lock. I'll tell Mr. Grieve. Go to bed." → `umb_told_tavita`, `viktor_cut_off` (Viktor sieht Rowan nicht mehr an, für den Rest des Arcs), tavita +1. Rowan liegt wach: "It was the right thing, and he isn't ever going to forgive me for it."
- „Leave it, Viktor.“ → "Nine years I've left it." `umb_said_leave`. Schweigend daneben stehen → +1.
- Abschied: mit Pakt "Half past ten."; abgelehnt "I'll tell you. Sunday, maybe. Whenever."

Ohne Vertrauen: Viktor erstarrt nur. „You all right?“ → "Mm."; Pippa auf das Licht hinweisen ("That'll be a dot on the plate. Everything else up there moves, and that doesn't.", `pippa_x_star_plate`; Viktor sieht Rowan an "like somebody writing down a time"); nur zusehen. Mit `viktor_cut_off`: Viktor spricht nicht mit ihm.

Der Komet darf als Szenerie am Himmel stehen; niemand verbindet ihn mit etwas (hier nicht erwähnt).

## Ton
Schöne, stille Nacht mit leiser Komik (Georgie, Noor, Pippa), in die ein einziges ruhiges Licht fällt; Spannung aus Stillstand, nicht aus Spuk. Viktor trägt den Schluss mit wenigen Worten.

## Offene Fäden
- `umb_door_pact` → `umb_door` (Tag 25, 22:30).
- `umb_told_tavita`/`viktor_cut_off`: Bruch mit Viktor (Akt 2 muss ihn kennen).
- `umb_door_declined`, `umb_suggested_silas`, `umb_said_leave`: Viktor geht allein (`umb_viktor_sunday`).
- Pippas Platte (`umb_plate`).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~2144 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_stargazing` — 59-arc1-door.js:98 · ~2124 Wörter
- `umb_star_fig` — 59-arc1-door.js:269 · ~20 Wörter

**Auslöser:**
- Platz `old_observatory` (pippa) → `umb_star_fig`
- Platz `old_observatory` (noor) → `umb_star_fig`
- Platz `old_observatory` (georgie) → `umb_star_fig`
- Platz `old_observatory` (dmitri) → `umb_star_fig`
- Platz `old_observatory` (viktor) → `umb_star_fig`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `umb_fence_seen` ← `umb_fence` (Tag 4–26, „Am Zaun von Umbra House“) [wenn nicht !!(s.flags || {})[k]]
- `umb_ghost_seen` ← `umb_ghost_watch` (Tag 22, „Geisterwache auf dem Quad“)
- `umb_ghost_was_us` ← `umb_ghost_inside` (Tag 22, „Wache unter dem Baum, während der Quad zusieht“)
- `umb_hinges_oiled` ← `umb_scullery` (Tag 18–21, „Durch die Spülküche ins Haus“) [Option „"I'm coming in."“ › Option „"Lift it off its hinges."“ › wenn…]
- `umb_lamp_seen` ← (Motor/Hülle oder nie gesetzt)
- `umb_lied_tavita` ← `umb_gorge` (Tag 8, „Nacht an der Hängebrücke“) [wenn nicht !!(ort_free_used || umb_tavita_free || nm_gate_warned) › O…]
- `umb_lookout` ← `umb_scullery` (Tag 18–21, „Durch die Spülküche ins Haus“) [Option „"I'll keep watch."“]
- `umb_saw_room9_door` ← `umb_scullery` (Tag 18–21, „Durch die Spülküche ins Haus“) [Option „"I'm coming in."“]
- `umb_star_done` ← (Motor/Hülle oder nie gesetzt)
- `umb_star_heard` ← `umb_star_tip` (Tag 24, „Dmitris Tipp: klare Nacht“)
- `umb_star_late` ← (Motor/Hülle oder nie gesetzt)
- `umbra_entered` ← `umb_scullery` (Tag 18–21, „Durch die Spülküche ins Haus“) [Option „"I'm coming in."“]
- `viktor_trust` ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- `umb_stargazing` Auswahl [über umb_star_fig › wenn nicht !!(s.flags || {})[k] › wenn !(s.flags || {})[k]]
  - „Take your turn at the eyepiece with Noor and Georgie.“ → +umb_star_eye_noor; Affection noor +1 (Shared the eyepiece); Affection georgie +1 (Watched her satellite all the way across)
  - „Sit on the step by Dmitri and the observing log.“ → +umb_star_eye_dmitri; Affection dmitri +1 (Sat with him over the log); Rowan erfährt dmitri_9 („He keeps a small notebook of what happens on the row after midnight — only times, no name…“)
  - „Keep Pippa company by the tripod, at a respectful distance.“ → +umb_star_eye_pippa; Affection pippa +1 (Kept still beside her camera)
  - „Go round the catwalk and stand at the rail by Viktor.“ → +umb_star_eye_viktor
- `umb_stargazing` Auswahl [über umb_star_fig › wenn nicht !!(s.flags || {})[k] › wenn nicht !!(s.flags || {})[k] › w…]
  - „"Forget I said it."“ → Affection viktor -1 (Said 'tell Tavita')
  - „Go down and tell Tavita.“ → Affection tavita +1 (Told him straight); +umb_told_tavita; +viktor_cut_off; Notiz viktor: „You told Tavita about Umbra House. He hasn't looked at you since.“
- `umb_stargazing` Auswahl [über umb_star_fig › wenn nicht !!(s.flags || {})[k] › wenn nicht !!(s.flags || {})[k] › w…]
  - „"I'm coming."“
  - „"Ask Mr. Grieve. In daylight."“ → +umb_suggested_silas
  - „"Tell Tavita."“
  - „"Leave it, Viktor."“ → +umb_said_leave
  - „Say nothing. Stand next to him until it goes out.“ → Affection viktor +1 (Stood with him and didn't talk)
- `umb_stargazing` Auswahl [über umb_star_fig › wenn nicht !!(s.flags || {})[k] › wenn nicht !!(s.flags || {})[k] › w…]
  - „"You all right?"“
  - „Tell Pippa there's a light in her picture.“ → Rowan erfährt pippa_x_star_plate („Her forty-minute star-trail plate over the north ridge shows a steady light in Umbra Hous…“)
  - „Just watch the window.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt pippa_x_long_exposure („In the dark she takes four-second exposures by the light of a screen, breathing out and c…“) — über umb_star_fig › wenn nicht !!(s.flags || {})[k] (`umb_stargazing`)
- Rowan erfährt rowan_x_saw_room9_light („At the stargazing night he saw a steady lamp come on in Umbra House's end window, high up…“) — über umb_star_fig › wenn nicht !!(s.flags || {})[k] (`umb_stargazing`)
- Rowan erfährt viktor_x_not_him („On the observatory catwalk, when a lamp came on in Umbra House, he gripped the rail and s…“) — über umb_star_fig › wenn nicht !!(s.flags || {})[k] › wenn !!viktor_trust && !viktor_cut_off (`umb_stargazing`)
- Rowan erfährt dmitri_x_star_log („On the stargazing night he wrote down 22:40 for a window lit on the north ridge, and 23:2…“) — über umb_star_fig › wenn nicht !!(s.flags || {})[k] (`umb_stargazing`)
- Pippa-Foto „Star trails over the north ridge, with one hard point of la…“ — über umb_star_fig › wenn nicht !!(s.flags || {})[k] (`umb_stargazing`)

**Figuren (Anzahl Redezeilen):** viktor (15), pippa (6), dmitri (5), georgie (2), noor (2), tavita (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_door_pact` → `umb_door` (Tag 25, „Die Tür von Zimmer 9“)
- `umb_door_declined` → Logik in 59-arc1-door.js
- `umb_suggested_silas` → `umb_door` (Tag 25, „Die Tür von Zimmer 9“)
- `umb_told_tavita` → `umb_viktor_sunday` (Tag 26, „The keeper was in there“), `q_viktor_start` (Tag 62–84, „A Face from Life I – Das leere Oval“), Logik in 59-arc1-door.js
- `viktor_cut_off` → `umb_ed_two_ask` (Tag 16–18, „Expedition Number Two“), `umb_boat` (Tag 15–26, „UMBRA II und Gull Rock“), `q_viktor_start` (Tag 62–84, „A Face from Life I – Das leere Oval“), Logik in 55d-week2-events.js, Logik in 57-arc1-rope.js, Logik in 58-arc1-inside.js, +2
- `umb_said_leave` → `umb_door` (Tag 25, „Die Tür von Zimmer 9“)
<!-- GEN:END -->
