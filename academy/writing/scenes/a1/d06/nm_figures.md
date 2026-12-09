---
id: nm_figures
title: Teobalt und Tavita am Tor
day: 6
time: "21:40"
block: Night Market
strand: character
duty: optional
thread: night-market
covers: [nm_fig_teobalt, nm_fig_tavita]
status: ok
---

# Teobalt und Tavita am Tor

## Kurzfassung
Nach dem Markt stehen zwei Figuren am Haupttor: Teobalt mit dem Ausgangsbuch (21:40–22:00), der die Rückkehrer zählt, und – nur nach dem Fußweg – Tavita mit der Laterne (22:00–22:40), der Rowan ins Bett schickt.

## Festgelegt
- Teobalt (`nm_fig_teobalt`): mit `nm_cart_home` „Forty-one out. Forty-one back, nearly. … I'll wait till ten. Somebody always runs.“; ohne (Rowan kam früh zu Fuß): „You came back on foot. … I'm only counting. Tavita's the one who minds.“; war Rowan gar nicht in der Stadt (weder `nm_town_day6` noch `nm_lanterns_done`): „Forty-one out. … You weren't one of them. Then you're already home, and I don't need to count you.“
- Tavita (`nm_fig_tavita`, nur mit `nm_missed_done`): „Bed. … Everyone on my list in their own bed by morning. You are on my list.“ → Rowan weiß `tavita_want`.
- 41 Leute fuhren am Abend hinunter (Tomi und Teobalt nennen dieselbe Zahl).

## Ton
Zwei kurze Torwächter-Zeilen, pedantisch (Teobalt) und ruhig-fürsorglich (Tavita).

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~81 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `nm_fig_teobalt` — 53-night-market.js:302 · ~56 Wörter
- `nm_fig_tavita` — 53-night-market.js:305 · ~25 Wörter

**Auslöser:**
- Platz `main_gate` (teobalt) → `nm_fig_teobalt`
- Platz `main_gate` (tavita) → `nm_fig_tavita`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `nm_cart_home` ← `nm_last_cart` (Tag 6, „Der letzte Karren um halb zehn“) [Option „Get on the last cart.“]
- `nm_lanterns_done` ← `nm_lanterns` (Tag 6, „Laternen auf dem alten Zollhof“)
- `nm_town_day6` ← `nm_cart_out` (Tag 6, „Der Karren nach Port Mulligan“); `nm_lanterns` (Tag 6, „Laternen auf dem alten Zollhof“); `nm_wander` (Tag 6, „Über den Markt schlendern“)
- `nm_missed_done` ← `nm_missed` (Tag 6, „Zu Fuß heim, Tavita am Pförtchen“)

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt tavita_want („Everyone on his list in their own bed by morning.“) (`nm_fig_tavita`)

**Figuren (Anzahl Redezeilen):** teobalt (3), tavita (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
