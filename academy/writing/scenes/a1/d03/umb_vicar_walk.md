---
id: umb_vicar_walk
title: Der Morgenrundgang der Kanzlerin
day: 3-26
time: "07:00"
block: Bewegung I „Closed“
strand: main
duty: optional
thread: umbra
covers: [umb_vicar_walk]
status: ok
---

# Der Morgenrundgang der Kanzlerin

## Kurzfassung
Werktags um sieben auf dem Quad: Die Kanzlerin geht mit schwarzem Notizbuch die Kolonnade ab und notiert jeden Riss. Am Nordende dreht sie Umbra House auf dem Kamm (Gerüst, Radio, erster Hammer) genau so weit die Schulter zu wie man einem Bekannten ausweicht. Rowan grüßt, fragt nach Umbra House oder schaut nur.

## Festgelegt
- Die Kanzlerin läuft werktags (ab Tag 3) 07:00–07:40 ihren Rundgang über den Quad, notiert Risse, tote Lampen, lose Bänke; Umbra House sieht sie nie an (`vicar_7`). Die Baustelle ist schon um sieben laut (Radio, Hammer).
- Gruß: "Mr. Vance. You're up. Good."
- Frage (nur mit `or_umbra_seen` oder Wissen `tavita_x_umbra`/`vicar_x_umbra_closed`): "Works. The works are the Founder's business. The position is: it is closed to students. That is the whole of the position." → `umb_vw_asked`, `vicar_dislike_3`, Zuneigung vicar −1.
- Setzt immer `umb_vw1` und `vars.umb_vw_day`.
- Die Formel „That is the (whole of the) position“ ist ihr Refrain (auch in `umb_vicar_walk2`, `umb_hearing`). Die Arbeiten erklärt sie zur Sache des Gründers, nicht zu ihrer.

## Ton
Stiller Morgen, präzise Komik der Pedanterie; die Kanzlerin trägt die Szene mit Haltung und einem einzigen verräterischen Schulterdrehen.

## Offene Fäden
- Warum sie Umbra House nicht ansieht (später: sie sagt den Namen Hale nie, `umb_hearing`).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~290 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_vicar_walk` — 56-arc1-closed.js:210 · ~290 Wörter

**Auslöser:**
- Ereignis `umb_vicar_walk` → `umb_vicar_walk` 07:00–07:40

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_vicar` ← `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- weiß `tavita_x_umbra` („On the orientation tour he pointed out Umbra House on the north ridge…“) ← `or_tour_stations` (Tag 2, „Die Commons-Tour mit Tavita von Brunnen bis Tor“)
- weiß `vicar_x_umbra_closed` („She told the first-years that Umbra House on the north ridge is close…“) ← `or_hall` (Tag 2, „Orientation in der Kowalczyk Lecture Hall“)

**Entscheidungen des Spielers:**
- Auswahl
  - „"Good morning, Chancellor."“
  - „"What are they doing to Umbra House?"“ (nur wenn !!(s.flags || {}).or_umbra_seen || KNOWS(s, "tavita_x_umbra") || KNOWS(s, "vicar_x_umbra_closed")) → +umb_vw_asked; Rowan erfährt vicar_dislike_3 („Any mention of Umbra House by a student“); Affection vicar -1 (Asked about Umbra House)
  - „Say nothing. Just watch her go.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_vw1
- Rowan erfährt vicar_7 („There is one building on campus she never looks at when she passes it.“)
- Notiz vicar: „Walks the Quad at seven with a notebook, writing down every cracked flagstone. Never look…“ — wenn !!(s.flags || {})["met_" + id]

**Figuren (Anzahl Redezeilen):** vicar (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_vw1` → Logik in 56-arc1-closed.js
<!-- GEN:END -->
