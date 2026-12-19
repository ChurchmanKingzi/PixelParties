---
id: q_freddie_halvard
title: Every Creature in the Sea – Halvard am Fernrohr
day: 9-70
time: "07:00"
block: Vormittag / Lookout Terrace
strand: side
duty: optional
thread: quest-freddie
covers: [q_freddie_halvard]
status: neu
---

# Every Creature in the Sea – Halvard am Fernrohr

## Kurzfassung
Halvard Riis zählt Schiffe am Münzfernrohr der Lookout Terrace. Für Seite 1 findet er den Eintrag der Gwennol, erklärt Deckpeilungen und gibt Rowan eine Abschrift seiner Listen; nach zwei leeren Tauchgängen erklärt er, dass eine Linie durch beide Marken und quer über die Karte geht. Für Seite 2 zeigt er die Randnotizen „red in the water“, für Seite 3 die Schattenlänge je Stunde.

## Festgelegt
- Halvard spricht hier zum ersten Mal (Bibel `cast.CAST.halvard`; OPEN O-209): ohne Zusammenziehungen, „Stroke.“; das Fernrohr hat 41 seiner Münzen. Bühnenplatz cliff_walk 20/10, 07:00–12:00 bei laufender Quest Stufe 1–3, nicht im Nebel. `met_halvard`, Fakt `halvard_1`.
- Gwennol (Krabbenboot): „White rings on the bottom, size of a cartwheel. Academy clock in line with the bandstand.“ Peilung: zwei Marken in Linie = eine Linie; zwei Linien = Ort; drei = sicher. Hespers Karte ist „the only honest chart of this coast“. Gegenstand „Halvard's Ship List“ (Abschrift). Fakt `halvard_x_q_transit`.
- Nach zwei leeren Tauchgängen (`q_freddie_miss1` ≥ 2): „Where three cross. Not near. On.“ (Notiz `halv_cross`).
- War Rowan auf Seite 1 nicht bei ihm (Seite 1 über Odhran und Senna gelöst), schreibt er die Abschrift auf Seite 2 (`q_freddie_hal_gave2`), sonst hinge das Rätsel fest. Die erste Frage nach den Ringen beruft sich nur dann auf Hob, wenn Rowan Hob gehört hat.
- Seite 2: Kalloway klopfte um drei Uhr nachts bei ihm; Halvard schläft schlecht und schreibt seit dreißig Jahren vom Fenster auf den Terraces Wetter und „anything that is not weather“ in die Ränder (`halvard_x_q_red`).
- Beim Wiedersehen (schon `met_halvard`) eine Erzählzeile vor der Wahl („He finishes a stroke before he looks up.“).
- Seite 3: Schatten liegen vormittags westlich; neun Uhr drei Längen, zehn zwei, elf eine, mittags keine (`halvard_x_q_sun`).
- Sein Aushang d_ships (Tag 57, `96-jobs_d.js`) hat seit O-213 eine Fassung für Bekannte (`met_halvard`): durch den Briefschlitz „Rowan from the Academy. Freddie Camara's questions. … You asked better ones than most pilots. You keep a better tally, too.“
- Solange Halvards Zählbuch-Job (`d_ships`) auf Stufe 0 steht, ist er beim Zahnarzt und nicht an der Lookout Terrace (`JOB_DENTIST`, O-349).

## Ton
Trocken, genau, widerwillig komisch; er zeigt mehr, als er erklärt.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~924 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_freddie_halvard` — 71-q-freddie.js:287 · ~924 Wörter

**Auslöser:**
- (keiner im Code gefunden: Aufruf aus einer Hülle oder einem System)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl [wenn f.every(g => g(s))]
  - „"Hob says you write down everything that floats. Have you ever written down white rings on the sea floor?"“ (nur wenn !!(BOOK && BOOK.has(s, k)))
  - „"Do you ever write down anything that isn't a ship? White rings on the sea floor, say?"“ (nur wenn !f(s))
  - „"Do your lists have anything about a 'mermaid's doily'?"“
- Auswahl [wenn f.every(g => g(s))]
  - „"In line with? What does that mean?"“
  - „"So how do you find where on the line?"“
- Auswahl [wenn nicht f.every(g => g(s)) › wenn nicht f.every(g => g(s)) › wenn f.every(g => g(s))]
  - „"Bess Kalloway says her father saw a ghost in a red scarf, in the water, at night."“
  - „"Have you ever seen anything red in the water? At night?"“
- Auswahl [wenn nicht f.every(g => g(s)) › wenn nicht f.every(g => g(s)) › wenn nicht f.every(g => g…]
  - „"How long is a shadow on the water in the morning?"“
  - „"Which way does a swimmer's shadow fall, out by the buoy, in the morning?"“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- lernt halvard kennen (Halvard Riis) — wenn !(s.flags || {})[k]
- Rowan erfährt halvard_1 („He has kept a tally of every ship to pass the island for thirty years.“) — wenn !(s.flags || {})[k]
- seabook halv1 — wenn f.every(g => g(s))
- seabook halv_transit — wenn f.every(g => g(s))
- set q_freddie_hal — wenn f.every(g => g(s))
- Rowan erfährt halvard_x_q_transit („A retired harbor pilot, he teaches transits: two marks in line give a line, two lines cro…“) — wenn f.every(g => g(s))
- Notiz halvard: „Retired harbor pilot who keeps a tally of every ship. Lent you a fair copy of his lists; …“ — wenn f.every(g => g(s))
- seabook halv_cross — wenn nicht f.every(g => g(s)) › wenn f.every(g => g(s))
- set q_freddie_hal_gave2 — wenn nicht f.every(g => g(s)) › wenn nicht f.every(g => g(s)) › wenn f.every(g => g(s))
- seabook halv_red — wenn nicht f.every(g => g(s)) › wenn nicht f.every(g => g(s)) › wenn f.every(g => g(s))
- set q_freddie_hal — wenn nicht f.every(g => g(s)) › wenn nicht f.every(g => g(s)) › wenn f.every(g => g(s))
- Rowan erfährt halvard_x_q_red („He sleeps badly and has watched the breakwater, the Point and the harbor from his window …“) — wenn nicht f.every(g => g(s)) › wenn nicht f.every(g => g(s)) › wenn f.every(g => g(s))
- seabook halv_sun — wenn nicht f.every(g => g(s)) › wenn nicht f.every(g => g(s)) › wenn nicht f.every(g => g(s)) › wenn f.every(…
- set q_freddie_hal — wenn nicht f.every(g => g(s)) › wenn nicht f.every(g => g(s)) › wenn nicht f.every(g => g(s)) › wenn f.every(…
- Rowan erfährt halvard_x_q_sun („His rule for shadows: away from the sun, so west in the forenoon; three lengths at nine, …“) — wenn nicht f.every(g => g(s)) › wenn nicht f.every(g => g(s)) › wenn nicht f.every(g => g(s)) › wenn f.every(…

**Figuren (Anzahl Redezeilen):** halvard (22)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
