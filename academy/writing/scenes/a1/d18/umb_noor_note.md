---
id: umb_noor_note
title: "Charter Reading Group: Artikel 4, Anmerkung 2"
day: 18
time: "19:00"
block: Bewegung III „Inside“
strand: main
duty: optional
thread: umbra
covers: [umb_noor_note]
status: ok
---

# Charter Reading Group: Artikel 4, Anmerkung 2

## Kurzfassung
Donnerstagabend in der Bibliothek: Noor und Jun-ho bilden mit Rowan die Charter Reading Group. Bevor sie Artikel eins lesen, zeigt Noor in einer alten Ausgabe der „Notes to the Charter“ eine Anmerkung aus dem dritten Jahr der Akademie: Umbra House ist ein Ort, den kein Student betreten und zu dem kein Student „gerufen“ werden darf. Rowan rechnet nach, fragt warum, oder beginnt mit dem Lesen.

## Festgelegt
- Tag 18 (Do), 19:00–20:30, Bibliothek, Tisch unter dem Westfenster; Karte "CHARTER READING GROUP" ("It is nine articles. You have signed it. Have you read it?").
- Noor Al-Sayed (Rare Hall, blaues Hijab, Regelbuch kantengenau) stellt sich vor, falls nötig (`met_noor`); Jun-ho mit Karteikarten ("Patch one: …", "An observation: …").
- Die neue Ausgabe der Notes hat hinten eine Karte, Umbra House ist ohne Datum durchgestrichen (jede andere Änderung hat ein Datum). Kennt Rowan das schon vom Brunnen (`noor_x_undated_line` aus `or_umbra`), erzählt Noor es nicht neu („You were at the fountain, I think …“). Vier ältere Drucke; im ältesten fehlt der Strich, aber: "Article Four, Note 2. Amended in the Academy's third year: 'Umbra House is a place no student may enter, and to which no student may be called.'"
- Einziges namentlich genanntes Gebäude in den Notes. „Called“ heißt in der Charta: herausgefordert. Noor deutet es als Regel gegen Mutproben: "An empty house on a hill is a dare with a roof on." Nicht geändert, obwohl jetzt Gerüst steht ("I asked at the desk."). → `noor_x_article4_note` (Jun-ho Zeuge).
- „The third year. That's nine years ago.“ → "We are the twelfth intake. Yes." `umb_noor_year`, noor +1. „Why would anybody call a student up there?“ → "I do not know. … I dislike not knowing." „Shall we start on Article One?“ → `umb_noor_read`, noor +1.
- Kanon: Die Akademie ist im zwölften Jahr; ihr drittes Jahr war vor neun Jahren (passt zu Jahrbuch Band drei). `charter_studied` wird NICHT gesetzt (K6). Die Charta bleibt eine Schultradition.
- Danach liest die Gruppe Artikel eins und zwei; um 20:30 gehen die Lampen aus.

## Ton
Freundliche Streber-Komik mit Regelfreude; Noor trägt mit Präzision und kleiner echter Freude.

## Offene Fäden
- Noor weiß von der Anmerkung; die Reading Group kann weiterlaufen.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~564 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_noor_note` — 58-arc1-inside.js:641 · ~564 Wörter

**Auslöser:**
- Ereignis `umb_noor_note` → `umb_noor_note`, Tag 18 19:00–20:30

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_noor` ← `placement_r2` (Tag 1, „Placement Runde 2“) [wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › w…]; `meet_noor` (Tag 1, „Noor und Artikel sieben“) [wenn nicht met_noor]; `meet_noor` (Tag 1, „Noor und Artikel sieben“) [wenn nicht isle_noor_done › wenn nicht met_noor]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go to the …]; +11
- `umb_noor_metbefore` ← (Motor/Hülle oder nie gesetzt)
- weiß `noor_x_undated_line` („She noticed that Umbra House is struck through on the map in the Char…“) ← `or_umbra` (Tag 2, „Der Blick auf Umbra House am Ende der Quad-Runde“) [wenn !!V(s, "ort_rh_wait")]

**Entscheidungen des Spielers:**
- Auswahl
  - „"The third year. That's nine years ago."“ → +umb_noor_year; Affection noor +1 (Did the arithmetic)
  - „"Why would anybody call a student up there?"“
  - „"Shall we start on Article One?"“ → +umb_noor_read; Affection noor +1 (Came for the reading)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_noor_note
- lernt noor kennen (Noor Al-Sayed)
- Rowan erfährt noor_x_article4_note („She found that in its third year the Academy added Umbra House to the Charter notes as a …“)
- junho bezeugen noor_x_article4_note („She found that in its third year the Academy added Umbra House to the…“)

**Figuren (Anzahl Redezeilen):** noor (12), junho (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_noor_note` → Logik in 58-arc1-inside.js
<!-- GEN:END -->
