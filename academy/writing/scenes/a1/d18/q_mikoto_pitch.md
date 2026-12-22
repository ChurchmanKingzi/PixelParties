---
id: q_mikoto_pitch
title: Name a Set V – All on One Table
day: 18-79
time: "10:30"
block: Vormittag
strand: side
duty: skippable
thread: quest-mikoto
covers: [q_mikoto_pitch, q_mikoto_list, q_mikoto_pitch_missed]
status: neu
---

# Name a Set V – All on One Table

## Kurzfassung
Halb elf im Design Lab: Chuck im Blumenhemd, Wren, Ms. Kirishima, nach Tag 61 Lucian Marrow vom Board. Mikoto sagt den ersten Satz, lacht, es wird still; Marrow steht auf und geht („Another meeting.“). Rowan bleibt sitzen (mit Stift: er klopft) oder steht auf und setzt sich wieder. Mikoto sagt den Rest und den Namen: „All on One Table.“ Chuck lacht mit ihm: „Good name. I'll tell everyone I thought of it.“ – „That's allowed.“ Danach, auf dem Gang, reißt Mikoto eine Seite aus seiner netten Liste für Rowan.

## Festgelegt
- Ereignis am Tag `vars.q_mikoto_pitch`, 09:30–11:15 im Design Lab; die Uhr springt auf 10:30 (die Erzählung nennt keine Uhrzeit, man kann bis 11:15 noch hinzukommen). Nie an Tag 19 (Freshman Cup) oder 47 (Zwischenprüfungen), siehe q_mikoto_start. Stufe 3, `STORY.setname.name()` setzt `vars.community_name` = „All on One Table“ (fest, nicht vom Verlauf abhängig). `QUEST.finish` gibt den Skill „Rehearsed“.
- Die drei Sätze: „It isn't new. That's the first thing. Everybody in this building has already played it…“ / „[N] people told me which card they love. Nearly every one of them was already holding it…“ / „So it shouldn't sound like a shop. It should sound like where you play it.“
- Marrow (nur nach Tag 61: er landet an Tag 61 erst 11:20; Rowan lernt ihn hier kennen, falls noch nicht): „Don't mind me. Go on, Mikoto.“, geht nach dem ersten Satz (`marrow_x_left_pitch`; Mikoto −1 zu Marrow). Wren: „Capitals on all four?“ Ms. Kirishima: „Four words. No colon. It will fit on the spine.“
- Sitzen bleiben +2 (`q_mikoto_stayed`); aufstehen −2 (`q_mikoto_rose`). Hilfen aus den Proben zeigen sich: Klopfen, Atmen, „Me, then Chuck, then questions.“
- Andenken (q_mikoto_list): THINGS THAT WENT RIGHT TODAY. Ohne Marrow nur „Nobody left.“ (auch wenn Rowan kurz aufgestanden ist: gegangen ist niemand); mit Marrow: „Nobody left.“ durchgestrichen, darunter „One person left. Rowan stayed.“ (aufgestanden: „Rowan came back.“). Spitzname oben: „Row-Row“ mit `mikoto_rowrow` (Anzeige leitet ihn aus Rowans Vornamen ab, sub() in _tail.html); sonst fragt er ein letztes Mal („I've had it ready a long time“): ja → `mikoto_rowrow`, „Just Rowan“ → `q_mikoto_just_rowan`. Nur mit `mikoto_sandwich` gibt er ein Käsebrötchen zurück (`q_mikoto_roll_paid`). Fakten `mikoto_x_set_named`, `chuck_x_thought_of_it`, `mikoto_x_list_for_rowan`.
- Verpasst (q_mikoto_pitch_missed, ab 11:15 bzw. Folgetage, an öffentlichen Orten, ab Tag+2 überall): Mikoto erzählt; Name trotzdem; −2; keine Liste; `QUEST.finish`. Hat er unter drei Zeilen, fragt er selbst nach (wie in q_mikoto_column).

## Ton
Die Stille nach dem Lachen ist das Zentrum. Chucks Ja ist warm und beiläufig; Marrow höflich und kalt. Am Ende leise, auf dem Boden des Gangs.

## Offene Fäden
- Release an Tag 85 (q_mikoto_release). Akt 3 ist offen: Ist Chuck an diesem Tag mit der Expedition unterwegs, muss der Vortrag umgebaut werden (OPEN O-146).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (3, zusammen ~1117 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_mikoto_pitch` — 71-q-mikoto.js:442 · ~541 Wörter
- `q_mikoto_list` — 71-q-mikoto.js:496 · ~393 Wörter
- `q_mikoto_pitch_missed` — 71-q-mikoto.js:540 · ~183 Wörter

**Auslöser:**
- Ereignis `ev_q_mikoto_pitch` → `q_mikoto_pitch` 09:30–11:15, wiederholbar
- Ereignis `ev_q_mikoto_missed` → `q_mikoto_pitch_missed` 08:00–21:00, wiederholbar

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `q_mikoto_h_breath` ← `q_mikoto_rehearse` (Tag 9–78, „Name a Set IV – Proben in 2B“) [Option „Count four with him, out loud.“ › wenn f.every(g => g(s))]
- `q_mikoto_h_rules` ← `q_mikoto_rehearse` (Tag 9–78, „Name a Set IV – Proben in 2B“) [Option „"Here's how it'll go. Exactly."“ › wenn f.every(g => g(s))]
- `q_mikoto_pen` ← `q_mikoto_rehearse` (Tag 9–78, „Name a Set IV – Proben in 2B“) [Option „"Second row. I'll be the one tapping the pen."“ › wenn f.ever…]
- `mikoto_sandwich` ← `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht met_mikoto › Option „Go below and find him another lunch. …]

**Entscheidungen des Spielers:**
- `q_mikoto_pitch` Auswahl
  - „Stay in your seat.“ → +q_mikoto_stayed; Affection mikoto +2 (Stayed in my seat)
  - „Get up and go after him.“ (nur wenn PITCH(s) > 61) → +q_mikoto_rose; Affection mikoto -2 (Got up from the second row)
  - „Get up. Give him some room.“ (nur wenn !f(s)) → +q_mikoto_rose; Affection mikoto -2 (Got up from the second row)
- `q_mikoto_list` Auswahl [wenn !(s.flags || {})[k]]
  - „"Row-Row. Write it."“ → +mikoto_rowrow; Affection mikoto +1 (Took the nickname)
  - „"Just Rowan. If that's all right."“ → +q_mikoto_just_rowan
- `q_mikoto_list` Auswahl
  - „"You said it. The whole thing."“
  - „Sit down on the floor next to him.“ → Affection mikoto +1 (Sat on the floor with me)
- `q_mikoto_pitch_missed` Auswahl
  - „"I'm sorry I wasn't there."“
  - „"That's a good name, Mikoto."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- setname_bring  (`q_mikoto_pitch`)
- setname_self_pick  — wenn SN.count(s) < 3 (`q_mikoto_pitch`)
- lernt marrow kennen (Lucian Marrow) — wenn f.every(g => g(s)) (`q_mikoto_pitch`)
- setname_name  (`q_mikoto_pitch`)
- Rowan erfährt mikoto_x_set_named („He named the community set in the Design Lab, in front of Chuck: All on One Table. He lau…“), chuck_x_thought_of_it („When Mikoto pitched the name of the community set, Chuck laughed with him, not at him, an…“) (`q_mikoto_pitch`)
- chuck, wren, hana, mikoto bezeugen mikoto_x_set_named („He named the community set in the Design Lab, in front of Chuck: All …“) (`q_mikoto_pitch`)
- Rowan erfährt marrow_x_left_pitch („He sat in on Mikoto's pitch for the board and left after the first sentence, politely: 'F…“) — wenn PITCH(s) > 61 (`q_mikoto_pitch`)
- chuck, wren, hana, mikoto bezeugen marrow_x_left_pitch („He sat in on Mikoto's pitch for the board and left after the first se…“) — wenn PITCH(s) > 61 (`q_mikoto_pitch`)
- Haltung mikoto→marrow -1 (Left after the first sentence of his pitch) — wenn PITCH(s) > 61 (`q_mikoto_pitch`)
- +q_mikoto_roll_paid — wenn !!(s.flags || {})[k] (`q_mikoto_list`)
- Rowan erfährt mikoto_x_list_for_rowan („After the pitch he tore a page from the nice end of his notebook, which he never does, an…“) (`q_mikoto_list`)
- Notiz mikoto: „Named the community set in the Design Lab: All on One Table. Chuck said yes ('I'll tell e…“ (`q_mikoto_list`)
- Notiz marrow: „Sat in on Mikoto's pitch for the board and left after the first sentence, politely: 'Forg…“ — wenn PITCH(s) > 61 (`q_mikoto_list`)
- setname_bring  (`q_mikoto_pitch_missed`)
- setname_self_pick  — wenn SN.count(s) < 3 (`q_mikoto_pitch_missed`)
- +q_mikoto_missed (`q_mikoto_pitch_missed`)
- setname_name  (`q_mikoto_pitch_missed`)
- Rowan erfährt mikoto_x_set_named („He named the community set in the Design Lab, in front of Chuck: All on One Table. He lau…“) (`q_mikoto_pitch_missed`)
- Affection mikoto -2 (Wasn't there for the pitch) (`q_mikoto_pitch_missed`)
- Notiz mikoto: „Named the community set All on One Table in the Design Lab, without Rowan there. Chuck sa…“ (`q_mikoto_pitch_missed`)

**Figuren (Anzahl Redezeilen):** mikoto (21), chuck (1), hana (1), marrow (1), wren (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_mikoto_stayed` → Logik in 71-q-mikoto.js
- `mikoto_rowrow` → `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“), `q_mikoto_start` (Tag 8–68, „Name a Set I – Chucks Zettel“), `q_mikoto_column` (Tag 9–78, „Name a Set III – Alle spielen sie schon“), `q_mikoto_release` (Tag 86–210, „Name a Set VI – Set name: M. Yamaguchi“), Freetime mikoto, Logik in 49-card-gifts.js, +5
<!-- GEN:END -->
