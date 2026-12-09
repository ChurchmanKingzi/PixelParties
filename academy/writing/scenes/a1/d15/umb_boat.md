---
id: umb_boat
title: UMBRA II und Gull Rock
day: 15-26
time: "08:00"
block: Arc 1 Nebenszenen
strand: main
duty: optional
thread: umbra
covers: [umb_boat, umb_islet]
status: ok
---

# UMBRA II und Gull Rock

## Kurzfassung
Im Bootshaus steht ein halb abgeschliffenes Dinghy, unter der neuen Farbe der alte Name UMBRA II. Saoirse liegt darin und hat es dem Hüter für eine Kiste Bier abgekauft; abends flickt Viktor dort Netze und berührt die Buchstaben. Ab Tag 20 rudert Saoirse Rowan (mit Vertrauen auch Viktor) nach Gull Rock, oder, wenn Mr. Grieve es ihm in `umb_locks` angeboten hat, an einem Sonntag der Keeper selbst in seinem Ruderboot: In einer dachlosen Hütte stehen neun Initialenpaare an der Wand, oben A.H., dazu zwei Striche.

## Festgelegt
UMBRA II (ab Tag 15, Bootshaus 08–20 Uhr, Stelle „The dinghy on its trolley“; `umb_boat_seen`):
- Dinghy auf dem Trolley, eine Seite frisch geschliffen; unter weißer Farbe schwarz "UMBRA II". Saoirse (barfuß, salzsteife Kupferlocken; wenn sie dort ist): "She's mine, before you ask. Bought her off the keeper for a crate of beer." → `saoirse_x_umbra_dinghy` (sie weiß nicht, was der Name bedeutet: "Everything here had a boat once.").
- Viktor flickt 18–20 Uhr dort Netze (ohne `viktor_cut_off`); er legt zwei Finger auf U und M, `umb_boat_viktor`. Ihn in Ruhe lassen → mit Vertrauen "Thanks." +1.

Gull Rock (`umb_islet`; ab Tag 20, Wiederbesuch des Bootshauses, Insel noch nicht gesehen). Wer rudert, entschieden nach Bibel `q_islet` („Saoirse's dinghy … or Silas rowing for a favor“), `vars.islet_rower`:
- Mr. Grieve (`umb_silas_rows` aus `umb_locks`, nicht belogen): sonntags 10:30–14:00 (nach dem Aufziehen der Uhr) an der Slipanlage, eigenes geteertes Ruderboot. "Is there still room in the boat?" → "Sea's flat. … Sit in the middle, lad." Er rudert schweigend ("I'll not talk on the way."), kein Viktor. An der Hütte steht er in der Tür und sieht einen Atemzug zu lang auf A.H.; „Who's D.O.?“ → "Folk who sat out a blow here, once. … Not my business to say which." Danach "Seals were out." Silas +1.
- Saoirse rudert (vor 15 Uhr, wenn sie am Bootshaus ist) (bzw. Viktor, wenn er mit darf: mit `viktor_trust` fragt Rowan "Can Viktor come?" → Viktor rudert "as if he had been born doing it", `umb_islet_viktor`).
- Eine Viertelmeile klares Wasser; Fels mit Salzgras, ein windschiefer Baum, Muschelstrand, Robben. Steinhütte ohne Dach, Bettgestell ohne Bett. Tief an der Wand beim Bett: neun Initialenpaare in neun Händen, als Block "the way a team signs something before a match"; lesbar D.O. und oben, größer, A.H.; daneben zwei Striche wie gezählte Tage. → `islet_seen`, `umb_islet_initials`, `rowan_x_gull_rock_initials`.
- Mit Viktor: "Two days' wait. … Nine of them. … He signed first. He would." (`viktor_x_counted_initials`); er sitzt danach lange bei den Robben. Rowan (mit Jahrbuch): "the eight from the yearbook, and the man at the top of the staff page. Two strokes, for two days of weather."
- Ohne Viktor: „Who's D.O.?“ → Saoirse: "Some lot who got stuck out here waiting on weather." Saoirse +1; drei Stunden.
- Kanon-Folgerung (nicht ausgesprochen): Die neun warteten vor der „crossing“ zwei Tage wetterbedingt auf Gull Rock (vgl. Courier „survey party delayed by weather“). Wer D.O. ist, bleibt offen.
- Silas weiß, wessen Initialen es sind (Bibel: er ruderte die Gruppe damals zurück), sagt es in Akt 1 aber nicht.

## Ton
Sonnig, salzig, der sicherste Ort der Karte; der Fund an der Wand wird leise und ohne Musik erzählt.

## Offene Fäden
- D.O. (einer der acht Schüler; Name offen).
- Silas verkaufte das Umbra-Boot; sein Schweigen an der Hütte wartet auf Akt 2 (Bibel `silas.events`: „tells what he rowed out to Gull Rock“).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~1040 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_boat` — 59-arc1-door.js:644 · ~387 Wörter
- `umb_islet` — 59-arc1-door.js:690 · ~653 Wörter

**Auslöser:**
- (keiner im Code gefunden: Aufruf aus einer Hülle oder einem System)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `islet_seen` ← (Motor/Hülle oder nie gesetzt)
- `umb_lied_silas` ← `umb_lamp` (Tag 8–26, „Die Linse im Leuchtturm“) [wenn nicht !!(s.flags || {})[k] › Option „"All of it."“]; `umb_locks` (Tag 9–26, „Die Schlösser auf dem Kamm“) [wenn !!(s.flags || {})[k] › Option „"Not me."“]; `umb_locks` (Tag 9–26, „Die Schlösser auf dem Kamm“) [wenn !!(s.flags || {})[k] › Option „"No."“]; `umb_door` (Tag 25, „Die Tür von Zimmer 9“) [Option „"We were only looking around."“]
- `umb_silas_rows` ← `umb_locks` (Tag 9–26, „Die Schlösser auf dem Kamm“) [wenn f.every(g => g(s))]
- `viktor_cut_off` ← `umb_star_fig` (Tag 24, „Sternennacht an der alten Sternwarte“) [über umb_star_fig › wenn nicht !!(s.flags || {})[k] › wenn nicht !!(s…]
- `viktor_trust` ← (Motor/Hülle oder nie gesetzt)
- `umb_yearbook_seen` ← `umb_yearbook` (Tag 4–26, „Jahrbuch Band drei und der Courier“)

**Entscheidungen des Spielers:**
- `umb_boat` Auswahl [wenn nicht !!(s.flags || {})[k]]
  - „"Umbra had a boat?"“ → Rowan erfährt saoirse_x_umbra_dinghy („Her dinghy's half-painted-over name is UMBRA II; she bought it off the keeper for a crate…“)
  - „Leave Viktor to it.“ (nur wenn s.minutes >= HM(18) && s.minutes < HM(20) && !viktor_cut_off) → Rowan erfährt saoirse_x_umbra_dinghy („Her dinghy's half-painted-over name is UMBRA II; she bought it off the keeper for a crate…“)
  - „Run a hand along the sanded side.“ → Rowan erfährt saoirse_x_umbra_dinghy („Her dinghy's half-painted-over name is UMBRA II; she bought it off the keeper for a crate…“)
- `umb_boat` Auswahl [wenn !!(s.flags || {})[k] › wenn f.some(g => g(s))]
  - „Ask Saoirse to take you out to Gull Rock.“ (nur wenn SAO_HERE(s) && s.day >= 20 && !islet_seen && s.minutes < HM(15))
  - „"Is there still room in the boat?"“ (nur wenn s.day >= 20 && DOW(s) === 6 && s.minutes >= HM(10, 30) && s.minutes < HM(14) && !!umb_silas_rows && !umb_lied_silas && …)
  - „Just look at the boat.“
- `umb_islet` Auswahl [über umb_boat › wenn !!(s.flags || {})[k] › wenn f.some(g => g(s)) › Option „Ask Saoirse …]
  - „"Can Viktor come? He'd want to see the boat go."“ → +umb_islet_asked_v; +umb_islet_viktor
  - „"Just us."“ → +umb_islet_asked_v
- `umb_islet` Auswahl [über umb_boat › wenn !!(s.flags || {})[k] › wenn f.some(g => g(s)) › Option „Ask Saoirse …]
  - „"Who's D.O.?"“ (nur wenn !f(s))
  - „"Who's D.O.?"“ (nur wenn ((s.vars || {}).islet_rower) === "silas")
  - „Count the strokes again.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_boat_seen — wenn nicht !!(s.flags || {})[k] (`umb_boat`)
- +umb_boat_viktor — wenn nicht !!(s.flags || {})[k] › wenn s.minutes >= HM(18) && s.minutes < HM(20) && !viktor_cut_off (`umb_boat`)

**Figuren (Anzahl Redezeilen):** saoirse (5), silas (4), viktor (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
