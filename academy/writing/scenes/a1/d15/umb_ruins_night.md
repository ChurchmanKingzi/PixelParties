---
id: umb_ruins_night
title: Nacht im Ruinenfeld
day: 15-17
time: "22:00"
block: Bewegung III „Inside“
strand: main
duty: skippable
thread: umbra
covers: [umb_ruins_night]
status: ok
---

# Nacht im Ruinenfeld

## Kurzfassung
Um zehn brechen Viktor und Rowan mit einer Messinglaterne auf, über den Trail und die Brücke ins Ruinenfeld. Rowan hält die Lampe flach über ein großes Pflaster, Viktor paust die Fliesen ab bis halb vier. Danach geht Viktor die Allee hinauf, findet links vom Fels einen zugewachsenen Steinpfad nach Norden, geht zehn Schritte und kehrt um. Am Windbreak-Zeltplatz kocht er Kaffee und erzählt – je nachdem, ob Rowan das Tagebuch kennt – von seinem Traum.

## Festgelegt
Auf jedem Pfad (wenn die Szene läuft):
- 22:00 hinter Bungalow 5; aus Bungalow 5 ein Schnarchen „mit Hut“ (Ed). Messinglaterne mit Blende (offen, halb, Schlitz). Viktor steigt über das eine knarrende Verandabrett, ohne hinzusehen.
- Brücke: mit `umb_rope_held` sieht Rowan die neue Planke: "Put it in on Thursday. … The groundsman thinks the groundsman did it."
- Ruinenfeld unter Sternen: Lampe flach von der Seite, jede Fliese wirft einen kleinen Schatten; Pauspapier mit vier flachen Steinen beschwert, die er schon öfter benutzt hat. Fertig um 03:30: "Every summer the grass comes back over it. Somebody ought to have it on paper."
- Am Ende der Allee, links vom Fels, unter Farn: flache Steine Kante an Kante, ein Pfad nach Norden. Viktor geht zehn Schritte und genau zurück: "Not without a plan. Not without daylight." → `viktor_x_turned_back`. Kein Tor wird gefunden (F5).
- Windbreak-Zeltplatz (Senke mit Kiefern, Steinmauer, leere Zeltplattformen): Feuer, verbeulte Kanne, Kaffee aus dem Unterstand. "I don't sleep in five if I can help it. … Ed thinks it's the snoring. It isn't the snoring."
- Zum Schluss versteckt Viktor die Pausen hinter dem Holzstapel im Unterstand, "beside something wrapped in oilcloth that he doesn't explain". Rückweg über den Strandpfad, nicht über den Quad ("The big proctor walks the Quad with a lantern."). Zurück 05:40; `umb_ruins_night` (zählt als Unternehmung), Vertrauensprüfung, Müdigkeit am Morgen.

Je nach Wahl:
- Lampe halten und schweigen → `viktor_like_10`, +1. „Can I draw a corner?“ → "Better than Ed." `umb_ruins_drew`, +1. „What's it a picture of?“ → "Two people at a table. Squares between them. … Those are the crowd. Same as any card table on a Saturday. People haven't changed much."
- Am Pfad: „We could go a little further.“ → "The Ommery orchard, seventy-one" (der Mann im eigenen Brunnen) "We go back." `viktor_case_ommery`; „Where does it go?“ → "Up. … I'll know when I've drawn it. By daylight."; mit umdrehen → Rowan darf die Lampe tragen, +1.
- Ohne `viktor_journal_seen`: nur angedeutet: "Bad dreams. The same one. Only on this island. Another time." `umb_dream_hinted`; „Another time, then.“ +1 oder Kanne reichen +2; zusätzlich +1 („A second night out with him“).
- Mit `viktor_journal_seen`: "Every night on this island, the same dream. Never at home. Never on the boat. Only here. … My father's voice. Close. Not loud. Counting. … Last night it stopped. And it said, 'Vitya, you've got taller.' … I was twelve when he left. I woke up on the trail with my boots on." → `viktor_x_dream_counting`, `umb_dream_heard`. Antworten: "Dreams use the voices we have." (+1; Viktor: "It's a good sentence. I'll keep telling it."), "What was he counting?" → er zählte auf dem Feld jede Fliese laut, die Mutter wurde verrückt (`viktor_x_father_counted_tiles`, +1), Schlafwandeln ("I don't do my laces in my sleep at home."), Schweigen (+2). Rowans Schlussgedanke deckelt es: "Everybody dreams in a dead man's voice sometimes."

Grenzen: Der Traum ist ein Traum. Hale erscheint nirgends als lebendig; nichts deutet auf eine andere Welt oder ein Portal.

## Ton
Lange, ruhige Nacht mit Handwerk (Licht, Papier) und einer kleinen Mutprobe der Umkehr; am Feuer leise Nähe. Viktor trägt; Humor nur trocken ("Better than Ed.").

## Offene Fäden
- Der Pfad nach Norden hinter dem Fels (in Akt 1 nicht begangen).
- Das Ölzeug-Bündel im Unterstand am Windbreak (unerklärt).
- Viktors Traum vom zählenden Vater (bleibt abstreitbar; nicht auflösen).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~1332 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_ruins_night` — 58-arc1-inside.js:125 · ~1332 Wörter

**Auslöser:**
- Ereignis `umb_ruins_go` → `umb_ruins_night` 21:30–23:25

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `umb_rope_held` ← `umb_gorge` (Tag 8, „Nacht an der Hängebrücke“)
- `viktor_journal_seen` ← `umb_journal` (Tag 10–26, „Das Tagebuch am Wasserfall“)
- `viktor_trust` ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- Auswahl
  - „Hold the lamp steady and say nothing.“ → Rowan erfährt viktor_like_10 („Drawing beside someone who does not need to talk“); Affection viktor +1 (Held the light without talking)
  - „"Can I draw a corner?"“ → +umb_ruins_drew; Rowan erfährt viktor_like_10 („Drawing beside someone who does not need to talk“); Affection viktor +1 (Drew beside him)
  - „"What's it a picture of?"“
- Auswahl
  - „"We could go a little further."“ → +viktor_case_ommery
  - „"Where does it go?"“
  - „Turn round with him. Don't argue.“ → Affection viktor +1 (Turned back without arguing)
- Auswahl [wenn !(s.flags || {})[k]]
  - „"Another time, then."“ → Affection viktor +1 (Didn't push)
  - „Pass him the pot. Say nothing.“ → Affection viktor +2 (Said nothing when it mattered)
- Auswahl [wenn !!(s.flags || {})[k]]
  - „"Dreams use the voices we have."“ → Affection viktor +1 (Gave him a good sentence)
  - „"What was he counting?"“ → Rowan erfährt viktor_x_father_counted_tiles („His father counted tiles out loud in the field, every one; it drove his mother mad.“); Affection viktor +1 (Asked about his father kindly)
  - „"You walked in your sleep?"“
  - „Pass him the coffee. Say nothing.“ → Affection viktor +2 (Said nothing when it mattered)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_ruins_night
- Rowan erfährt viktor_like_3 („People who can keep quiet on a trail“)
- Rowan erfährt viktor_x_turned_back („At the ruins field one night he found an overgrown path running on north from the end of …“)
- +umb_dream_hinted — wenn !(s.flags || {})[k]
- Rowan erfährt viktor_x_dream_counting („On the island he dreams every night of his father's voice counting, never anywhere else; …“) — wenn !!(s.flags || {})[k]
- +umb_dream_heard — wenn !!(s.flags || {})[k]
- Affection viktor +1 (A second night out with him) — wenn !(s.flags || {})[k]
- umb_trust 

**Figuren (Anzahl Redezeilen):** viktor (22)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_ruins_night` → `umb_invite` (Tag 10–26, „Thursday. Dusk. The falls.“), `umb_journal` (Tag 10–26, „Das Tagebuch am Wasserfall“), `umb_hearing` (Tag 9–26, „Anhörung bei der Kanzlerin“), Logik in 57-arc1-rope.js, Logik in 58-arc1-inside.js, Logik in 59-arc1-door.js
<!-- GEN:END -->
