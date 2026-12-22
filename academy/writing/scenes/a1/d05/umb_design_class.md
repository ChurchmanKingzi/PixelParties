---
id: umb_design_class
title: Card Design mit Mr. Kaboom
day: 5
time: "09:00"
block: Bewegung I „Closed“
strand: main
duty: skippable
thread: umbra
covers: [umb_design_class]
status: ok
---

# Card Design mit Mr. Kaboom

## Kurzfassung
Chuck Kaboom kommt zehn Minuten zu spät rückwärts herein, hat seine Notizen verloren und unterrichtet die ganze Stunde von einer Papierserviette – die beste Stunde der Woche. Rowan entwirft eine kleine, ehrliche Common, ein unbezahlbares Monster oder sieht den anderen zu. Am Ende kann er (wenn er Umbra House kennt) zurückbleiben und nach dem Haus fragen.

## Festgelegt
- Design Lab: lange Zeichentische unter Glasdach, Leuchtkasten an jedem Platz, ein Schlafsack in der Ecke, über den niemand spricht. 38 Erstsemester.
- Chuck: alter Mann mit Seemannsbräune, Feldjacke falsch geknöpft, Kiste leerer Kartenrahmen, Tasse. "I had notes. … I've left them on a boat, or a bench, or a beautiful woman I won't name." Unterricht von der Serviette.
- Kernsatz: "A card isn't a picture of a thing. It's a promise somebody made about a thing. Design is deciding which promises you can keep."
- Entwürfe: Trixie ein Käfer mit Kosten eins und kleinem Schwert, Livvie auf der Rückseite eines Kassenbons, Freddie ein Krebs im fremden Haus ("Ah, a squatter!" – Freddie fühlt sich endlich verstanden), Jun-ho (Rare Hall) lässt seine Karte vor allen in vier Strichen umzeichnen und sagt steif, sie sei besser.
- Rowans Wahl: kleine Common ("That one keeps its promise."), Kosten zehn ("A promise nobody will ever be in a position to collect on. Very honest."), oder nur zusehen.
- Chuck erzählt von Tarleinn an einem Wasserfall „on this very island“, so laut, dass sie mit Handzeichen stritten; Viktor zeichnet ohne aufzusehen die Fälle in die Ecke seines Rahmens, 300 Meter von dort, wo Chuck sie hinverlegt. (Chucks Geschichten sind laut Kanon wahr; hier bleiben sie Komik, nichts wird erklärt.)
- Hausaufgabe: "look at a card you love and ask it why. Not me. The card." Ende 10:31.
- Setzt `umb_design_attended` (nach 09:10 zusätzlich `umb_design_late`). Option „Hang back and ask Mr. Kaboom about Umbra House“ nur mit Kenntnis des Hauses und ohne `umb_chuck_asked` → `umb_chuck_roof`.

## Ton
Warme, chaotische Komödie; Chuck trägt mit großer Geste und echtem Können. Viktors stille Zeichnung ist der einzige Querschläger.

## Offene Fäden
- Chucks „Bad roof“ (`umb_chuck_roof`).
- Viktor kennt die Fälle genau (Tagebuch-Treffpunkt am Felssims, `umb_journal`).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~555 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_design_class` — 56-arc1-closed.js:516 · ~555 Wörter

**Auslöser:**
- Ereignis `umb_design_in` → `umb_design_class`, Tag 5 08:40–10:00
- aufgerufen von `wd_a_5` in `weekday_frame` (täglich, „Rahmen des Werktags (Verteiler)“)
- aufgerufen von `umb_design_bell` in `umb_design_bell` (Tag 5, „Glocke zu Card Design“)
- aufgerufen von `umb_design_late` in `umb_design_late` (Tag 5, „Zu spät zu Card Design“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `umb_chuck_asked` ← `umb_chuck_roof` (Tag 5–22, „Good house. Bad roof.“)
- `umb_design_late` ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- Auswahl
  - „Draw a common that does one small thing very well.“
  - „Draw something enormous and wildly expensive.“
  - „Watch everybody else instead.“
- Auswahl
  - „Hang back and ask Mr. Kaboom about Umbra House.“ (nur wenn f.every(g => g(s)))
  - „Go with the others.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_design_attended

**Figuren (Anzahl Redezeilen):** chuck (5)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_design_attended` → `lunch_5` (Tag 5, „Mittagessen in der Mess (Freitag)“), `lunch_5_tables` (Tag 5, „Die Mittagstische am Freitag“), `umb_chuck_roof` (Tag 5–22, „Good house. Bad roof.“)
<!-- GEN:END -->
