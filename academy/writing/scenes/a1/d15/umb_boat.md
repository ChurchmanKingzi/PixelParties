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
Im Bootshaus steht ein halb abgeschliffenes Dinghy, unter der neuen Farbe der alte Name UMBRA II. Saoirse liegt darin und hat es dem Hüter für eine Kiste Bier abgekauft; abends flickt Viktor dort Netze und berührt die Buchstaben. Ab Tag 20 rudert Saoirse Rowan (mit Vertrauen auch Viktor) nach Gull Rock: In einer dachlosen Hütte stehen neun Initialenpaare an der Wand, oben A.H., dazu zwei Striche.

## Festgelegt
UMBRA II (ab Tag 15, Bootshaus 08–20 Uhr, Stelle „The dinghy on its trolley“; `umb_boat_seen`):
- Dinghy auf dem Trolley, eine Seite frisch geschliffen; unter weißer Farbe schwarz "UMBRA II". Saoirse (barfuß, salzsteife Kupferlocken; wenn sie dort ist): "She's mine, before you ask. Bought her off the keeper for a crate of beer." → `saoirse_x_umbra_dinghy` (sie weiß nicht, was der Name bedeutet: "Everything here had a boat once.").
- Viktor flickt 18–20 Uhr dort Netze (ohne `viktor_cut_off`); er legt zwei Finger auf U und M, `umb_boat_viktor`. Ihn in Ruhe lassen → mit Vertrauen "Thanks." +1.

Gull Rock (`umb_islet`; ab Tag 20, Wiederbesuch des Bootshauses vor 15 Uhr, Saoirse da, Insel noch nicht gesehen):
- Saoirse rudert (bzw. Viktor, wenn er mit darf: mit `viktor_trust` fragt Rowan "Can Viktor come?" → Viktor rudert "as if he had been born doing it", `umb_islet_viktor`).
- Eine Viertelmeile klares Wasser; Fels mit Salzgras, ein windschiefer Baum, Muschelstrand, Robben. Steinhütte ohne Dach, Bettgestell ohne Bett. Tief an der Wand beim Bett: neun Initialenpaare in neun Händen, als Block "the way a team signs something before a match"; lesbar D.O. und oben, größer, A.H.; daneben zwei Striche wie gezählte Tage. → `islet_seen`, `umb_islet_initials`, `rowan_x_gull_rock_initials`.
- Mit Viktor: "Two days' wait. … Nine of them. … He signed first. He would." (`viktor_x_counted_initials`); er sitzt danach lange bei den Robben. Rowan (mit Jahrbuch): "the eight from the yearbook, and the man at the top of the staff page. Two strokes, for two days of weather."
- Ohne Viktor: „Who's D.O.?“ → Saoirse: "Some lot who got stuck out here waiting on weather." Saoirse +1; drei Stunden.
- Kanon-Folgerung (nicht ausgesprochen): Die neun warteten vor der „crossing“ zwei Tage wetterbedingt auf Gull Rock (vgl. Courier „survey party delayed by weather“). Wer D.O. ist, bleibt offen.
- Silas' eigenes Gull-Rock-Angebot (`umb_silas_rows` aus `umb_locks`) wird hier nicht genutzt.

## Ton
Sonnig, salzig, der sicherste Ort der Karte; der Fund an der Wand wird leise und ohne Musik erzählt.

## Offene Fäden
- D.O. (einer der acht Schüler; Name offen).
- Silas verkaufte das Umbra-Boot; `umb_silas_rows` unbenutzt.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~827 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_boat` — 59-arc1-door.js:627 · ~331 Wörter
- `umb_islet` — 59-arc1-door.js:667 · ~496 Wörter

**Auslöser:**
- (keiner im Code gefunden: Aufruf aus einer Hülle oder einem System)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `viktor_cut_off` ← `umb_star_fig` (Tag 24, „Sternennacht an der alten Sternwarte“) [wenn nicht !!(s.flags || {})[k] › wenn nicht !TRUST(s) && !viktor_cut…]
- `viktor_trust` ← (Motor/Hülle oder nie gesetzt)
- `islet_seen` ← (Motor/Hülle oder nie gesetzt)
- `umb_yearbook_seen` ← `umb_yearbook` (Tag 4–26, „Jahrbuch Band drei und der Courier“)

**Entscheidungen des Spielers:**
- `umb_boat` Auswahl [wenn nicht !!(s.flags || {})[k]]
  - „"Umbra had a boat?"“ → Rowan erfährt saoirse_x_umbra_dinghy („Her dinghy's half-painted-over name is UMBRA II; she bought it off the keeper for a crate…“)
  - „Leave Viktor to it.“ (nur wenn s.minutes >= HM(18) && s.minutes < HM(20) && !viktor_cut_off) → Rowan erfährt saoirse_x_umbra_dinghy („Her dinghy's half-painted-over name is UMBRA II; she bought it off the keeper for a crate…“)
  - „Run a hand along the sanded side.“ → Rowan erfährt saoirse_x_umbra_dinghy („Her dinghy's half-painted-over name is UMBRA II; she bought it off the keeper for a crate…“)
- `umb_boat` Auswahl [wenn !!(s.flags || {})[k] › wenn f.every(g => g(s))]
  - „Ask Saoirse to take you out to Gull Rock.“
  - „Just look at the boat.“
- `umb_islet` Auswahl [wenn f.every(g => g(s))]
  - „"Can Viktor come? He'd want to see the boat go."“ → +umb_islet_asked_v; +umb_islet_viktor
  - „"Just us."“ → +umb_islet_asked_v
- `umb_islet` Auswahl [wenn !(s.flags || {})[k]]
  - „"Who's D.O.?"“
  - „Count the strokes again.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_boat_seen — wenn nicht !!(s.flags || {})[k] (`umb_boat`)
- +umb_boat_viktor — wenn nicht !!(s.flags || {})[k] › wenn s.minutes >= HM(18) && s.minutes < HM(20) && !viktor_cut_off (`umb_boat`)
- +umb_islet_initials (`umb_islet`)
- Rowan erfährt rowan_x_gull_rock_initials („In the ruined hut on Gull Rock he found nine pairs of initials scratched low by the bunk,…“) (`umb_islet`)
- Rowan erfährt viktor_x_counted_initials („On Gull Rock he counted the initials by the bunk without touching them and stopped at A.H…“) — wenn !!(s.flags || {})[k] (`umb_islet`)
- Affection saoirse +1 (Came out to Gull Rock) (`umb_islet`)

**Figuren (Anzahl Redezeilen):** saoirse (5), viktor (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
