---
id: lore1_frame
title: "Lore & History, Stunde 1 – Überblick: Spiel, Liga, Academy, Pixel Planet"
day: 3
time: "09:12"
block: Lore & History
strand: spine
duty: skippable
covers: [lore1_frame]
status: ok
---

# Lore & History, Stunde 1 – der Überblick

## Kurzfassung
Nach dem Namensaufruf erklärt Professor Ashdown, dass das Modul die Geschichte des Spiels auf drei Ebenen erzählt: das Spiel selbst, das organisierte Spiel (Turniere, Pro League, Academy) und die Spielwelt Pixel Planet. Ebene 3 steht laut ihr auf Wunsch von Mr. Kaboom im Lehrplan, sie trägt sie sachlich und ohne Begeisterung vor. Die Stunde ist nur ein grober Überblick: vier Episoden werden bewusst vage angeschnitten, Mitschüler kommentieren (Marit, Tobias, Freddie, Maisie). Rowan darf nach Ebene 2 eine Frage stellen oder schweigen. Ausblick am Ende: nächste Stunde beginnt das Eigentliche.

## Festgelegt
Auf jedem Pfad (auch zu spät, dann ohne Namensaufruf):
- Pünktlich sitzt Rowan neben Nathan bzw. mit `bf3_seat_rana` in der zweiten Reihe neben Rana (Fiona dann „across the aisle“ statt zwei Reihen davor); zu spät allein hinten.
- Drei Ebenen: (1) das Spiel, (2) das organisierte Spiel, (3) die Spielwelt. Ebene 3 „at the express request of Mr. Kaboom, who lives in that world almost as thoroughly as he lives in this one“; „The accuracy is mine. The enthusiasm is on loan.“
- Methode: „Flavor text is evidence … The Founder's tales are evidence too. Of what the Founder believes.“
- Ebene 1 (vage): junger Matrose, Schiffbruch an der Nordküste der Insel, lange allein, ein Notizbuch voller Zeichnungen (Legende, ausführlich erst in Woche 2). Kein Name, keine Wochenzahl. Die Mosaiken der Insel „sollen ihn inspiriert haben“: „The surface mosaics are decorative. Probably.“ Vor 30 Jahren der Druck des Notizbuchs: Kaboom Alpha, auf dieser Insel gedruckt, erste Iteration des Spiels. Danach Turniere in jedem Hafen.
- Ebene 2: erstes organisiertes Turnier vor 30 Jahren (dieses Frühjahr), erste Weltmeisterschaft, Kaboom Entertainment (organized-play division), Kaboom Pro League („Saturday evenings, streamed“; die Top Deck ist voll; kein Wort über Lilia); Academy gebaut vom Founder auf der Insel, auf der die Legende beginnt; Charter, Häuser, Ladder („a matter for Professor Santángel“). Warum hier: „outside the syllabus … for the quiet“ (nie das Portal, nie Umbra, nie Hale).
- Ebene 3 (Überblick): Pixel Planet ist quadratisch, „like one gigantic pixel“ (offizielle Lore); Mr. Kaboom wollte es als Geschichte der Welt gelehrt, „as if somebody might check“. Chuck, the Crazy Veteran: von der Marketingabteilung gedruckt, während er auf See war; seitdem prüft er jede Karte selbst. Keine „Fußnoten“: König-mit-Deck und Fischereikrieg waren Erfindungen eines früheren Agenten und sind gestrichen (Spielgestalter 14.12.2026).
- Die vier Episoden, wörtlich als Titel gelesen und jeweils nur mit einem vagen Satz kommentiert:
  1. „The Cuteness Wars high above the clouds“ (Marit: „that is my deck. That is my deck's autobiography!“; Hedda fragt „What did they eat? Up there, above the clouds?“ und bekommt von Ashdown die Antwort „Love and admiration“: Cute-Wesen leben von Bewunderung, sind deshalb so niedlich, und der „Krieg“ ist der ewige Popularitätswettkampf, wer am niedlichsten und damit am mächtigsten ist; Hedda: „Nobody has to die for it“; Marit: „that is a TUESDAY“; danach steht Ashdown bei Hedda auf der Liste vernünftiger Erwachsener)
  2. „The heist that confronted the greatest thieves in the world with a cruel mage's schemes and traps“ (Tobias: „Smash and grab. That's my deck, that is.“; Ashdown: „The plan did not last long.“; **Fiona** kennt die Geschichte des Heroes Fiona auswendig (Lilly, Sids Bande, der finstere Magier Arthor, „The White Eye“) und reagiert ganz still und ruhig-tief statt laut: „They went in for the White Eye. Sid's crew.“ / „I know this one. By heart.“; Ashdown überrascht, dass jemand den Stein kennt, und vertagt „the girl they sent in first“ auf später; Fiona schreibt den Rest der Stunde nichts; Rowan-Gedanke (mit/ohne `fiona_blackport`). Kein Wort von Gehirnwäsche, Ritual oder Vessel in Akt 1)
  3. „The awakening of something in the deepest parts of the oceans“ (Freddie: „SOMETHING?! … Is it bigger than a whale?“; Ashdown: „I find that restful.“)
  4. „The scientific genius that started the greatest Hero's journey of all“ (Maisie: „What did they build, love?“). Die Reise selbst ist die von **Monia**: „The coolest girl Pixel Planet ever saw“; „cool“ elfmal pro Seite. Rowan kennt den Namen von den Karten.
- Ausblick: „That is level three: a map with four marks on it … Next week we begin properly. Not with slides. With the people in them.“ Schluss: „The island keeps its own counsel. So should a good historian, until she has two sources.“
- Setzt `lore1_done`, je nach Wahl `lore1_why` / `lore1_checks` / `lore1_quiet`; Rowan erfährt `chuck_7`. Notiz an Ashdown je nach Wahl. Flag-Zweige aus dem Namensaufruf bleiben (`umb_rc_notes`: der eine Bleistift, TELL; `umb_rc_ashdown`: `ashdown_8`).
- Das Spiel ist höchstens 30 Jahre alt; Chucks Geburtsname (Bell) fällt nie (Inyas Tarnung). Der Saal heißt Monia Hall.

## Ton
Trocken-komisch und knapp: Ashdown trägt die Stunde, mit warmer Schärfe; bei Ebene 3 liest sie die Titel wie Garantiebedingungen vor, und die Mitschüler platzen in jede Episode hinein. Nichts Düsteres außer einem Blick zum Vulkan.

## Offene Fäden
- Die vier Episoden werden ab der nächsten Lore-Stunde (Tag 10) einzeln als Cutscenes aus Sicht der Heroes gespielt; Monias Geschichte schreibt der Spielgestalter selbst (`OPEN.md` O-193).
- Pro-League-Samstag mit Watchparty (Lilia nur auf dem Bildschirm) ist noch zu schreiben.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~2220 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `lore1_frame` — 56a-lore-class.js:40 · ~2220 Wörter

**Auslöser:**
- aufgerufen von `umb_rollcall` in `umb_rollcall` (Tag 3, „Namensaufruf bei Professor Ashdown“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `bf3_seat_rana` ← `bf_3` (Tag 3, „Frühstück, Mittwoch (Rally-Nachlese)“) [Option „Ask Rana where she's sitting.“]
- `fiona_blackport` ← `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) [über ferry_fiona › wenn nicht met_fiona › wenn !(chat_fiona_ferry_1 &…]
- `umb_lore_late` ← `umb_rollcall` (Tag 3, „Namensaufruf bei Professor Ashdown“) [wenn s.minutes > HM("09:03")]
- `umb_rc_ashdown` ← `umb_rollcall` (Tag 3, „Namensaufruf bei Professor Ashdown“) [wenn nicht s.minutes > HM("09:03") › Option „Watch Professor Ashdown.“]; `umb_rollcall` (Tag 3, „Namensaufruf bei Professor Ashdown“) [wenn s.minutes > HM("09:03") › Option „Watch Professor Ashdown.“]
- `umb_rc_notes` ← `umb_rollcall` (Tag 3, „Namensaufruf bei Professor Ashdown“) [wenn nicht s.minutes > HM("09:03") › Option „Get your pencil out. Tak…]; `umb_rollcall` (Tag 3, „Namensaufruf bei Professor Ashdown“) [wenn s.minutes > HM("09:03") › Option „Get your pencil out. Take note…]

**Entscheidungen des Spielers:**
- Auswahl
  - „Raise a hand. "Why here? Why an Academy on this island?"“ → +lore1_why; Notiz ashdown: „At the first Lore lecture, asked her why the Academy stands on this island. She said it w…“
  - „Raise a hand. "Does Mr. Kaboom check what you teach?"“ → +lore1_checks; Notiz ashdown: „At the first Lore lecture, asked whether Mr. Kaboom checks her syllabus. He reads it twic…“
  - „Keep your hand down and write.“ → +lore1_quiet

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +lore1_done
- ashdown erfährt von Rowan rowan_x_handwritten_notes („He takes lecture notes by hand instead of photographing the slides.“) — wenn !!(s.flags || {})[k]
- Rowan erfährt ashdown_8 („She avoids one first-year in particular and watches him when he is not looking.“) — wenn !!(s.flags || {})[k]
- Rowan erfährt chuck_7 („There is a Hero card called 'Chuck, the Crazy Veteran' and he is embarrassed by it: marke…“)
- Rowan erfährt fiona_x_hero_story („She knows the whole story of the Hero Fiona by heart, and went still and level when Profe…“)

**Figuren (Anzahl Redezeilen):** ashdown (36), fiona (2), hedda (2), marit (2), freddie (1), maisie (1), tobias (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `lore1_done` → Freetime hedda, Freetime trixie, Freetime fiona
<!-- GEN:END -->
