---
id: umb_boat
title: TODO
day: 15
time: "08:00"
block: 
strand: main
duty: optional
covers: [umb_boat, umb_islet]
status: neu
---

# TODO Titel

## Kurzfassung
TODO: ein bis drei Sätze – was passiert, aus Rowans Sicht.

## Festgelegt
- TODO: was ab hier als Kanon gilt (Fakten, Folgen der Entscheidungen, wer was weiß).

## Ton
TODO: Stimmung, Tempo, Humorlage, wer die Szene trägt.

## Offene Fäden
- TODO (oder „keine“)

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~827 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_boat` — 59-arc1-door.js:625 · ~331 Wörter
- `umb_islet` — 59-arc1-door.js:665 · ~496 Wörter

**Auslöser:**
- (keiner im Code gefunden: Aufruf aus einer Hülle oder einem System)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `viktor_cut_off` ← `umb_star_fig` (Tag 24) [Option „"Tell Tavita."“ › Option „Go down and tell Tavita.“]; `umb_hearing` (Tag 9) [Option „"Viktor Hale."“ › wenn { const w = (s.vars || {}).umb_caught_…]
- `viktor_trust` ← (Motor/Hülle oder nie gesetzt)
- `islet_seen` ← (Motor/Hülle oder nie gesetzt)
- `umb_yearbook_seen` ← `umb_yearbook` (Tag 4)

**Entscheidungen des Spielers:**
- `umb_boat` Auswahl
  - „"Umbra had a boat?"“ → Rowan erfährt saoirse_x_umbra_dinghy („Her dinghy's half-painted-over name is UMBRA II; she bought it off the keeper for a crate…“)
  - „Leave Viktor to it.“ (nur wenn s.minutes >= HM(18) && s.minutes < HM(20) && !viktor_cut_off) → Rowan erfährt saoirse_x_umbra_dinghy („Her dinghy's half-painted-over name is UMBRA II; she bought it off the keeper for a crate…“)
  - „Run a hand along the sanded side.“ → Rowan erfährt saoirse_x_umbra_dinghy („Her dinghy's half-painted-over name is UMBRA II; she bought it off the keeper for a crate…“)
- `umb_boat` Auswahl [wenn f.every(g => g(s))]
  - „Ask Saoirse to take you out to Gull Rock.“
  - „Just look at the boat.“
- `umb_islet` Auswahl [wenn f.every(g => g(s))]
  - „"Can Viktor come? He'd want to see the boat go."“ → +umb_islet_asked_v; +umb_islet_viktor
  - „"Just us."“ → +umb_islet_asked_v
- `umb_islet` Auswahl [wenn !(s.flags || {})[k]]
  - „"Who's D.O.?"“
  - „Count the strokes again.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_boat_seen (`umb_boat`)
- +umb_boat_viktor — wenn s.minutes >= HM(18) && s.minutes < HM(20) && !viktor_cut_off (`umb_boat`)
- +umb_islet_initials (`umb_islet`)
- Rowan erfährt rowan_x_gull_rock_initials („In the ruined hut on Gull Rock he found nine pairs of initials scratched low by the bunk,…“) (`umb_islet`)
- Rowan erfährt viktor_x_counted_initials („On Gull Rock he counted the initials by the bunk without touching them and stopped at A.H…“) — wenn !!(s.flags || {})[k] (`umb_islet`)
- Affection saoirse +1 (Came out to Gull Rock) (`umb_islet`)

**Figuren (Anzahl Redezeilen):** saoirse (5), viktor (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
