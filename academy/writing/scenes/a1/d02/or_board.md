---
id: or_board
title: Die Ladder-Tafel klappert zum ersten Mal
day: 2
time: "07:30"
block: Ladder-Tafel
strand: spine
duty: mandatory
thread: ladder
covers: [or_board]
status: ok
---

# Die Ladder-Tafel klappert zum ersten Mal

## Kurzfassung
Rowan kommt mit den Commons auf den vollen Quad, wo die Fallblatt-Tafel unter dem Uhrturm um 07:45 alle 144 Namen durchklappert. Ganz oben steht MANN, L. mit einer leeren Zeile darunter, ganz unten die 38 First-Years ab 107, Georgie zuerst. Rowan sieht seine eigene Zeile und liest danach Nathans Zeile, die von Magnus, Lilias Zeile oder seine Nachbarschaft.

## Festgelegt
**Auf jedem Pfad:**
- Die Tafel: schwarze Fallblatt-Tafel am Fuß des Uhrturms mit 144 Zeilen, die um 07:45 anläuft. Der Quad ist voll von Zuschauern in jedem Anziehzustand (Hausschuhe, Zahnbürsten, eine rote Jacke über dem Pyjama).
- Unter der Tafel steht Zeynep mit Registerbuch und Stempel an einer Rolle. Daneben wartet Magnus mit Tablet auf die erste Klappe („Seven forty. I said I'd be here at seven forty.“). Seine Zeilen hört Rowan nur, wenn er ihn kennt.
- Zeile 1 lautet MANN, L.; darunter bleibt eine Zeile leer, „a gap exactly one name high“ (`lilia_x_board_gap`). Bei den 106 Upper-Years haben zwei über Nacht die Plätze getauscht, und eine Zeile endet mit einer roten Klappe.
- Die First-Years stehen auf 107–144 in Placement-Reihenfolge:
  - 107 SANTA, G.: Der Quad dreht sich nach Georgie um, sie versteckt sich hinter Jessica. Rowan, Jessica, Magnus und Zeynep bezeugen `georgie_x_stared_at` und `georgie_x_hides_behind_jessica`.
  - 144 SOLBERG, M.: Marit kreischt vor Freude am Brunnen.
  - Feste Plätze: Georgie 107, Branden 111, Gideon 115, Jessica 117, Magnus 121, Anni 129, Ashton 133, Marit 144. Nathan steht auf 110, wenn er Rowan im Placement schlug, sonst auf 120 (bzw. 122, wenn Rowan selbst 120 ist).
- Rowans Zeile richtet sich nach seiner Placement-Bilanz: WWW 108 (3–0, „The second flap is yours“), WWL 112, WLW 116, LWW 120, WLL 126, LWL 130, LLW 134, LLL 143. Seine Nachbarn darüber und darunter werden genannt.
- Kennt Rowan Magnus, sagt dieser, die Glocke gehe immer zwei Minuten vor (`silas_x_bell_fast`).
- Zeynep schreibt etwas ins Register, ohne auf die Tafel zu sehen, als hätte sie es vorher gewusst.
- Flag `or_board_seen`. Die alte Follower-Reihe endet hier.

**Wahl** (ohne Flags):
- Nathans Zeile lesen (nur wenn Nathan bekannt): Nathan +1 und Notiz „Couldn't look at the ladder board himself on the first morning; you read his line for him.“ Er umarmt Rowan und einen zufällig daneben stehenden Second-Year.
- Magnus' Zeile lesen (121 PROSPERO, M.): Magnus erinnert an die Reichweite von ±20 (`magnus_x_board_clatter`).
- Zeile eins betrachten: Auf einer so exakten Maschine wirkt die Lücke gewollt.
- Die eigene Umgebung lesen: ±20 Zeilen sind alle, die Rowan heute herausfordern darf.

**Nur in alten Ständen** (Ankunft nach 07:50): Rowan hört nur das Nachklappern. Nathan erzählt von Georgie, die sich „behind a posh girl“ versteckt habe (`georgie_x_hides_behind_jessica`).

## Ton
Ein gespannter, lauter Morgen, und das Klappern ist das Ereignis: kurz und fast feierlich. Nathan (Augen zu) und Magnus (zählt alles) sind die Gegenpole.

## Offene Fäden
- Die Lücke unter Lilia Mann. Lilia tritt nicht auf.
- Magnus' Rivalität (Zeile 121, ±20) führt weiter zu `or_magnus`.
- Georgie belegt Platz eins der First-Years und will nicht angeschaut werden.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~699 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `or_board` — 50-orientation.js:277 · ~699 Wörter

**Auslöser:**
- Ereignis `or_board` → `or_board`, Tag 2 07:30–08:05
- aufgerufen von `day2_breakfast` in `day2_morning` (Tag 2, „Aufwachen und Pflichtfrühstück bei Mama“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl [wenn nicht s.minutes >= HM("07:50")]
  - „Find Nathan's line for him.“ (nur wenn !!s.flags["met_" + id]) → Affection nathan +1 (Read the board for him); Notiz nathan: „Couldn't look at the ladder board himself on the first morning; you read his line for him.“
  - „Look for Magnus's line.“ (nur wenn !!s.flags["met_" + id]) → Rowan erfährt magnus_x_board_clatter („He wants to be the reason the ladder board on the Quad clatters.“)
  - „Look at line one for a while.“
  - „Read the rows around your own.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +or_board_seen
- Rowan erfährt nathan_x_cant_look („He cannot bear to look at his own ladder position and sends Rowan to look for him.“) — wenn nicht s.minutes >= HM("07:50")
- Rowan erfährt silas_x_bell_fast („He sets the campus bell, which has run two minutes fast for thirty years; nobody has aske…“) — wenn nicht s.minutes >= HM("07:50") › wenn !!s.flags["met_" + id]
- Rowan erfährt lilia_x_board_gap („On the ladder board her name stands alone at number one, with a gap one row deep under it…“) — wenn nicht s.minutes >= HM("07:50")
- rowan, jessica, magnus, zeynep bezeugen georgie_x_stared_at („She hates being stared at; when the board clattered her name first on…“), georgie_x_hides_behind_jessica („When the board clattered her name first, Georgie stepped behind Jessi…“) — wenn nicht s.minutes >= HM("07:50")
- Rowan erfährt lilia_x_board_gap („On the ladder board her name stands alone at number one, with a gap one row deep under it…“) — wenn s.minutes >= HM("07:50")
- Rowan erfährt georgie_x_hides_behind_jessica („When the board clattered her name first, Georgie stepped behind Jessica; Jessica was hono…“) — wenn s.minutes >= HM("07:50") › wenn !!s.flags["met_" + id]

**Figuren (Anzahl Redezeilen):** magnus (5), nathan (4)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `or_board_seen` → `or_season` (Tag 2, „Santángel eröffnet Season 1“)
<!-- GEN:END -->
