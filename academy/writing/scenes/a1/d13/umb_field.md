---
id: umb_field
title: "Field Section I: das Ruinenfeld"
day: 13
time: "11:00"
block: Bewegung II „Rope“
strand: main
duty: optional
thread: umbra
covers: [umb_field]
status: ok
---

# Field Section I: das Ruinenfeld

## Kurzfassung
Samstag, Tag 13: Professor Ashdown führt fünf Studenten (Felix, Noor, Pippa, Rowan, Viktor) über die Hängebrücke zum Ruinenfeld der „tile-makers“. Rowan sieht das Reisenden-Mosaik, Ashdowns Narbe und die Allee aus Baumstümpfen, die „to a rock face“ führt. In der Mittagspause bleibt er bei Viktor, bei Pippa und Noor, geht zum abgedeckten Graben oder steckt einen Fliesensplitter ein; beim Abreiben kann er Ashdown nach Hale fragen; am Tor kann er ihr eine echte Frage über die Ränder stellen.

## Festgelegt
Auf jedem Pfad (wenn die Szene läuft):
- Appell 11:00 am Haupttor; Liste "FIELD SECTION I · LEADER: PROF. IMOGEN ASHDOWN" → `ashdown_first_name`, `met_ashdown`. Ohne Anmeldung (`talk_ashdown_field`): "Not on my list. … Boots, water, hat? Then you are now."
- Teilnehmer: Mr. Okoro (Felix, Zweitsemester, Farbe am Kinn), Miss Al-Sayed (Noor), Miss Lund (Pippa), Mr. Vance, Mr. Hale – fünf. Regel: "We look, we draw, we take nothing and we move nothing. And we stay on the path." (`ashdown_dislike_5`). Viktor kommt zuletzt; sie hakt ihn ab, ohne aufzusehen (`ashdown_8`); `met_viktor`. Im Handgelenk-Fall sieht sie einmal auf den Verband.
- Tavita hakt die Gruppe an der Pförtnerloge ab, nur nach seiner Begegnung mit Rowan auf dem Quad (`umb_gorge`): Hat Rowan ihm die Brücke gesagt (`umb_tavita_wrote`): "Daylight. Good. You're on my list as a daylight man now."; hat er gelogen (`umb_lied_tavita`): "Trail again, bro. … The sea's the other way."
- Brücke bei Tag über den Split; Ashdown schickt alle einzeln und zählend hinüber und geht als Letzte. Mit `umb_rope_held`: in der Mitte eine neue, hellere Planke mit Palstek-Knoten.
- Ruinenfeld nördlich des Split: Hochebene, Gras, schwarze Steine, Pflaster aus kleinen quadratischen Fliesen; Schnurraster; ein Graben bleibt unter grüner Plane. "A pre-contact culture. We don't know what they called themselves; I call them the tile-makers." Abreibungen zählen zur Note.
- Erstes Mosaik: ein Reisender mit breitem Hut und Stab auf einer Straße aus Quadraten – fast der Hero vorne in Rowans Deck. Ashdown: "The Founder borrowed from the island's art. Everybody here does." (`ashdown_1`). Pippa fotografiert erst nach dem Hinsehen (`met_pippa`, `ashdown_like_2`, Foto `umb_field_traveler`).
- Ashdowns blasse Narbe quer über dem linken Handrücken.
- Viktor: "Where does the avenue go?" – Ashdown sofort: "To a rock face." (`ashdown_x_rock_face`); danach sieht sie ihm lange nach.
- Zurück 16:30: "Five of five, Mr. Hale included." Setzt `umb_field_done`, `field_section_1_done`; Vertrauensprüfung.

Je nach Wahl:
- Mittag bei Viktor → "Rock faces don't have avenues." `viktor_x_avenue`, +1 (mit Verband hält Rowan ihm das Skizzenbuch fest). Bei Pippa und Noor → `met_noor`, Foto `umb_field_wall`, pippa +1. Zum Graben → "Things that aren't finished stay covered. It's a rule of mine." Splitter einstecken → "Put it back, Mr. Vance. … Exactly where it was." ashdown −2, `umb_field_took`.
- Brücke: nach unten sehen → Viktor: "Look at my boots. Not the river." +1.
- Hale-Frage (wenn Rowan den Namen aus Jahrbuch oder Tagebuch kennt): Bleistift fällt ins Gras, "That's outside the syllabus." → `umb_ashdown_hale` (löst `umb_ashdown_after` aus), ashdown −2, `ashdown_2`; Viktor mit Vertrauen nur ein Blick, sonst "Not your question to ask." −2 und Fehltritt.
- Am Tor (ohne Splitter, ohne Hale-Frage): Frage nach den gleich breiten Rändern → "Because the frame was the rule. … They loved their game more than their gods, Mr. Vance. You can see it in every border. Nobody publishes that. … It isn't on the reading list." → `umb_ashdown_e1`, `ashdown_x_loved_their_game`, +2.

Nicht aufgeklärt: wohin die Allee führt (der Pfad hinter dem Fels erst in `umb_ruins_night`), was unter der Plane liegt, woher die Narbe stammt. Die Mosaike bleiben „old ruins“; kein Tor, keine andere Welt.

## Ton
Sonniger Ausflug mit Schulkomik (Felix und die Farbe, Pippas Kamera), unter dem Ashdowns Ausweichen und Viktors stilles Messen liegen. Ashdown trägt: streng, kundig, für einen Satz unvorsichtig warm.

## Offene Fäden
- Die Allee „to a rock face“ (`umb_ruins_night`).
- Die abgedeckte Grabung und Ashdowns Narbe (später).
- `umb_ashdown_hale` → `umb_ashdown_after`.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~1579 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_field` — 57-arc1-rope.js:1035 · ~1579 Wörter

**Auslöser:**
- Ereignis `umb_field` → `umb_field`, Tag 13 10:30–11:10

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `talk_ashdown_field` ← Freetime ashdown [wenn nicht !!s.flags[k] › wenn nicht () => { try { return typeof CMAP…]
- `umb_lied_tavita` ← `umb_gorge` (Tag 8, „Nacht an der Hängebrücke“) [wenn nicht !!(ort_free_used || umb_tavita_free || nm_gate_warned) › O…]
- `umb_rope_held` ← `umb_gorge` (Tag 8, „Nacht an der Hängebrücke“)
- `umb_tavita_wrote` ← `umb_gorge` (Tag 8, „Nacht an der Hängebrücke“) [wenn nicht !!(ort_free_used || umb_tavita_free || nm_gate_warned) › O…]
- `umb_viktor_wrist` ← `umb_wrist` (Tag 9–14, „Viktor ist aus dem Bett gefallen“)
- `umb_yearbook_seen` ← `umb_yearbook` (Tag 4–26, „Jahrbuch Band drei und der Courier“)
- `viktor_journal_seen` ← `umb_journal` (Tag 10–26, „Das Tagebuch am Wasserfall“)
- `viktor_trust` ← (Motor/Hülle oder nie gesetzt)
- weiß `viktor_x_imogen_line` („The last line of his father's journal names 'Imogen', Professor Ashdo…“) ← `umb_journal` (Tag 10–26, „Das Tagebuch am Wasserfall“) [Option „"Imogen. That's Professor Ashdown's first name."“ › wenn { if…]

**Entscheidungen des Spielers:**
- Auswahl
  - „Cross steadily, eyes on the far post.“
  - „Look down. Everybody says not to.“ → Affection viktor +1 (Walked over on my boots)
- Auswahl
  - „Stay with Viktor at the head of the avenue.“ → Rowan erfährt viktor_x_avenue („On the ruins field he said of the avenue of stumps: 'Rock faces don't have avenues.'“); Affection viktor +1 (Stood with me at the avenue)
  - „Sit with Pippa and Noor on the wall.“ → lernt noor kennen (Noor); Pippa-Foto „Rowan and Noor on the old wall at the ruins field, eating s…“; Affection pippa +1 (Posed without fuss)
  - „Wander over to the covered trench.“
  - „Pocket a loose tile chip from the grass.“ → Affection ashdown -2 (Pocketed a tile from the site); Rowan erfährt ashdown_like_4 („Respect for sites: nothing taken, nothing moved“), ashdown_dislike_1 („Souvenir-hunters“); +umb_field_took
- Auswahl
  - „"Professor — did you know a Professor Hale?"“ (nur wenn !!(umb_yearbook_seen || viktor_journal_seen)) → Rowan erfährt ashdown_2 („She says 'that's outside the syllabus' more than any other sentence.“), ashdown_dislike_2 („The name Hale said casually“); +umb_ashdown_hale; Affection ashdown -2 (Said the name Hale at the site)
  - „Keep working. Get the whole traveler on paper.“
- Auswahl
  - „Wait until the others have gone, then ask her something real about the tiles.“ (nur wenn f.every(g => g(s))) → Rowan erfährt ashdown_x_loved_their_game („Of the tile-makers she said, privately: 'They loved their game more than their gods. Nobo…“), ashdown_like_3 („Questions asked in private rather than in class“); Affection ashdown +2 (Asked a real question, in privat…
  - „"Thank you for today, Professor."“
  - „Head back with the others.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_field_done
- +field_section_1_done
- lernt ashdown kennen (Prof. Ashdown)
- +ashdown_first_name
- Rowan erfährt ashdown_dislike_5 („Students past the fence“)
- Rowan erfährt ashdown_8 („She avoids one first-year in particular and watches him when he is not looking.“)
- lernt viktor kennen (Viktor Hale)
- Rowan erfährt ashdown_1 („She teaches the history of the game and leads the only permitted field trips to the surfa…“)
- lernt pippa kennen (Pippa)
- Rowan erfährt ashdown_like_2 („Students who look at a mosaic before photographing it“)
- Pippa-Foto „The traveler mosaic at the ruins field, after looking at it…“
- Notiz ashdown: „Has a pale scar across the back of her left hand.“
- Rowan erfährt ashdown_x_rock_face („Asked on the field section where the avenue of stumps leads, she said 'To a rock face' an…“)
- umb_trust 

**Figuren (Anzahl Redezeilen):** ashdown (13), viktor (4), pippa (2), tavita (2), noor (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_field_done` → Logik in 57-arc1-rope.js
- `ashdown_first_name` → Logik in 57-arc1-rope.js, Logik in 58-arc1-inside.js
- `umb_ashdown_hale` → `umb_ashdown_after` (Tag 17–19, „Was in Konservierung liegt“), Logik in 58-arc1-inside.js
<!-- GEN:END -->
