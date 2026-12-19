---
id: q_maisie_solder
title: Ordinary Light II – Die zehn Tage
day: 21-66
time: 
block: frei / Campus, Stadt, Leuchtturm
strand: side
duty: skippable
thread: quest-maisie
covers: [q_maisie_solder]
status: neu
---

# Ordinary Light II – Die zehn Tage

## Kurzfassung
Zwischen Idee und Sendung sammelt Rowan, was Maisie fehlt, und es gibt mehr Wege als Zeit. Teile: der Motor aus Merricks altem Kinoprojektor (rote Bude, Markttage), das gute Lötzinn unter dem Glas im Campus Store (`q_maisie_solder`, oder eine Solder Reel/Solder Wire aus den Taschen), Dex' drei tote Scanner („Depends who's asking.“) und das Ersatzprisma aus Silas' Kiste im Leuchtturm, nur höflich erbeten. Bewegung: Wren zeichnet acht Zwischenbilder (und legt ein neuntes verdeckt dazu), Jun-ho prüft den Takt (Pixel-Rätsel `STORY.frames`). Strom: Keoni verweist auf die Anlage unter den Domes, Helical gibt sie frei: „Make it move. That's plenty for one year.“ Tomi weiß, was noch fehlt, und will die Hälfte von Bex' Honorar.

## Festgelegt
- Teile über `STORY.studiotable.take` (motor, solder, scanners, prism); jedes Teil einmal. Merrick: 30 SC, oder 20 SC, wenn Bex seinen Namen auf Sendung sagt (`q_maisie_merrick_air`). Lötzinn 6 SC am Tresen (Stelle nur während der zehn Tage). Dex gibt die Scanner nur auf Maisies Namen. Silas: höflich → Prisma (im Leuchtturm sofort, sonst „Come up after four“), grob → „I'll not.“ und an dem Tag nichts mehr.
- Wren fragt nach Bildzahl (acht) und Gefühl (`vars.q_maisie_feel`), fertig zwei Tage später, spätestens am Sendetag (`q_maisie_frames`; wer spät fragt, bekommt „Quickly, which I hate.“), das Gefühl prägt den Lauf in der Sendung. Holt Rowan die Blätter nie ab, bringt Wren sie am Sendetag selbst zu Maisie (O-268, `q_maisie_wren_self`; siehe q_maisie_show). Jun-ho prüft erst mit den Blättern; gelöst (`q_maisie_junho`) läuft der Plow in der Sendung flüssig, nur mit Wren ruckelt er, ohne Wren ist er hölzern.
- Helical öffnet die Anlage nach Keonis Hinweis oder wenn Rowan von Maisies Blick durch das Gitter weiß (`maisie_x_plant_grate`, `maisie_6`); bei festem Licht wechselt er das Thema (`q_maisie_plant`).
- Sichtbar in der Welt (rückwirkend bzw. solange das Teil da ist): Studiotisch (48 × 30 Kartenpixel, Glas in Aufsicht mit Karoraster, Projektorkasten darunter; Zustand 2: Scrap Plow rechts auf dem Glas mit Schaufel und erhobenem Arm, Begrenzer links am Rand; der Stern der Klickstelle sitzt links von der Mitte über leerem Glas, O-267), Projektor vier, Merricks Kinoprojektor auf einer Kiste am Markt (etwas abseits von Merricks Platz, damit er den Klick nicht abfängt), Projektor vier in derselben Dreibein-Form wie die drei anderen der Reihe, Dex' Scanner im Sleeve & Binder, Silas' Prismenkiste im Leuchtturm. Begrenzer und Werkbank nur im Text.
- Maisies Option „How's the table coming?“ nennt den Stand; Tomis Option nennt die fehlenden Teile als Hinweise; Gani weist auf Merrick.

## Ton
Jede Figur in ihrer eigenen Stimme: Merrick Marktschreier mit plötzlichem Flüstern, Dex knapp, Silas wortkarg in Inselmundart, Wren summt und fragt nach Gefühl statt Aussehen, Jun-ho „Observation: … Suggestion: …“, Keoni „Can fix“, Helical höflich-ausweichend, Tomi „Wildcard“.

## Offene Fäden
- Preise bei Merrick (O-254), Lötzinn nur am Tresen (O-255), Tomis Hälfte (O-258).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~50 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_maisie_solder` — 71-q-maisie.js:266 · ~50 Wörter

**Auslöser:**
- (keiner im Code gefunden: Aufruf aus einer Hülle oder einem System)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl
  - „Buy it for Maisie.“ (nur wenn (s.coins || 0) >= 6) → mtable_take solder; Affection maisie +1 (Brought the good solder)
  - „Leave it.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- keine

**Figuren (Anzahl Redezeilen):** maisie (0)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
