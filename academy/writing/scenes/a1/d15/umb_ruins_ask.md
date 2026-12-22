---
id: umb_ruins_ask
title: Eine Lampe halten im Ruinenfeld
day: 15-17
time: "17:30"
block: Bewegung III „Inside“
strand: main
duty: skippable
thread: umbra
covers: [umb_ruins_ask]
status: ok
---

# Eine Lampe halten im Ruinenfeld

## Kurzfassung
Am Abend von Tag 15 (sonst Tag 17) sitzt Viktor mit Seil und Planrolle auf den Stufen von Bungalow 5: „Tonight. The ruins field. I need somebody to hold a lamp who won't talk to it.“ Rowan sagt zu, fragt erst, was man nachts sieht, oder lehnt ab.

## Festgelegt
- Nur mit `viktor_trust`, `umb_rope_held` oder `umb_covered_viktor`, ohne `viktor_cut_off`, Tag 15 oder 17 (auf dem Handgelenk-Pfad, ohne `umb_rope_held`, nur Tag 17), 17:30–21:30 in den Commons; einmal (`umb_ruins_asked`; wer an Tag 15 ablehnt, wird an Tag 17 nicht erneut gefragt).
- Im Handgelenk-Fall: "One hand for the pencil. One for the paper. None left for the light."
- „What can you see at night that you can't see by day?“ → "Shadows. … Lamp on the ground, from the side, and every tile stands up out of the grass. In daylight they lie down flat and pretend to be gravel." (`umb_ruins_q`).
- Zusage → "Ten. Behind five. … Boots. A sweater; it's cold up there by three. Nothing that rattles. Don't tell Ed." `umb_ruins_yes`, `vars.umb_ruins_day`; die Nacht wird dabei klar gebucht (`STORY.weather.book`), außer eine Quest hat das Wetter schon gebucht. Absage → `umb_ruins_no`, ohne Kränkung.

## Ton
Knapp, sachlich, Viktors Wetterbericht-Ton.

## Offene Fäden
- `umb_ruins_night`

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~210 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_ruins_ask` — 58-arc1-inside.js:84 · ~210 Wörter

**Auslöser:**
- Ereignis `umb_ruins_ask` → `umb_ruins_ask` 17:30–21:30

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `umb_rope_held` ← `umb_gorge` (Tag 8, „Nacht an der Hängebrücke“)

**Entscheidungen des Spielers:**
- Auswahl
  - „"I'll hold the lamp."“ → +umb_ruins_yes
  - „"What can you see at night that you can't see by day?"“ (nur wenn !(s.flags || {})[k]) → +umb_ruins_q
  - „"Not tonight."“ → +umb_ruins_no

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_ruins_asked

**Figuren (Anzahl Redezeilen):** viktor (5)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_ruins_asked` → Logik in 58-arc1-inside.js
- `umb_ruins_yes` → Logik in 58-arc1-inside.js
<!-- GEN:END -->
