---
id: nm_missed
title: TODO
day: 6
time: "21:31"
block: 
strand: spine
duty: mandatory
covers: [nm_missed]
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

**Code-Szenen** (1, zusammen ~361 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `nm_missed` — 53-night-market.js:213 · ~361 Wörter

**Auslöser:**
- Ereignis `nm_missed` → `nm_missed`, Tag 6 21:31

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_tavita` ← `or_hall` (Tag 2); System 50l-ladder.js [wenn !(s.flags || {})["met_" + r]]; `or_tour_stations` (Tag 2); Freetime tavita
- `nm_cart_home` ← `nm_last_cart` (Tag 6) [Option „Get on the last cart.“]

**Entscheidungen des Spielers:**
- Auswahl
  - „Walk the harbor road.“
  - „Take the shore path. It looks shorter.“ → +nm_shore_path
- Auswahl
  - „"Thanks. It won't happen again."“ → Affection tavita +1 (Took the warning as a warning)
  - „"Could you make an exception and not count this one?"“ → Rowan erfährt tavita_dislike_5 („Being asked to 'make an exception, just this once'“); Affection tavita -1 (Asked for an exception)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +nm_missed_done
- Rowan erfährt tavita_x_have_you_eaten („He asks everybody 'Have you eaten?' as a greeting, and means it.“)
- Rowan erfährt tavita_like_4 („Anyone who walks a first-year home“) — wenn !!(s.flags || {})[k]
- lernt tavita kennen (Tavita Leota)
- Rowan erfährt tavita_habit („'First one's free' — a warning in place of a slip“), tavita_2 („He gives everybody one warning before a slip, and remembers who has had theirs.“)
- tavita erfährt von Rowan rowan_x_missed_cart („He missed the last cart back from Port Mulligan on the first town Saturday and walked the…“)
- +nm_gate_warned
- Rowan erfährt rowan_x_missed_cart („He missed the last cart back from Port Mulligan on the first town Saturday and walked the…“)
- Notiz tavita: „Let you in at the small door after you missed the last cart from the Night Market and wal…“

**Figuren (Anzahl Redezeilen):** tavita (6)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `nm_missed_done` → `nm_figures` (Tag 6)
<!-- GEN:END -->
