---
id: or_meet
title: Tavita zählt an den Arena-Stufen
day: 2
time: "12:05"
block: Campus-Tour
strand: spine
duty: mandatory
thread: orientation
covers: [or_meet]
status: ok
---

# Tavita zählt an den Arena-Stufen

## Kurzfassung
Um fünf nach zwölf sammeln sich die Commons an den Stufen der Great Arena. Tavita zählt durch, danach beginnt die zweite Etappe.

## Festgelegt
- Pünktlich: „...sixteen, seventeen, eighteen. Good. On.“ (achtzehn, sobald Viktor dabei ist, sonst siebzehn).
- Mehr als drei Minuten zu spät ohne Ruf: „Late's late. You're here. Count it.“ und Tavita −1. Knapp nach dem Ruf: „Just. On.“
- Setzt `ort_late`, `ort_fresh`, die Etappe beginnt mit der Arena.

## Ton
Trocken-freundlich.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~125 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `or_meet` — 51-orientation-tours.js:486 · ~125 Wörter

**Auslöser:**
- aufgerufen von `or_tav_brk` in `or_tav_brk` (Tag 2, „Tavita wartet am Arena-Treffpunkt“)
- aufgerufen von `or_call` in `or_call` (Tag 2, „Ruf zum Treffpunkt nach der Pause“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Affection tavita -1 (Late back from the break) — wenn V(s, "ort_late") > 3 && !V(s, "ort_just")

**Figuren (Anzahl Redezeilen):** tavita (6)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
