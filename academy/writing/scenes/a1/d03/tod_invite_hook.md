---
id: tod_invite_hook
title: Einladung zu Truth or Dare (Auslöser)
day: 3
time: "07:00"
block: Morgen
strand: side
duty: branch
thread: romance
covers: [tod_invite_hook]
status: ok
---

# Einladung zu Truth or Dare (Auslöser)

## Kurzfassung
Technischer Auslöser: Tritt Rowan an Tag 3 zwischen 07:00 und 08:25 vor Bungalow 7 auf die Reihe (oder spricht er nachmittags Baylee, Fiona oder Branden dort an), setzt die Szene den ToD-Tag und spielt `tod_invite`.

## Festgelegt
- Setzt `tod_day` = 3; ruft `tod_invite`. Einmalig (`tod_invited`).
- Alternative, wenn Rowan bis 18:00 nicht eingeladen wurde: `tod_invite_found` (Fiona findet ihn, wo er ist).
- Truth or Dare liegt bewusst an Tag 3, vor dem Bonfire Mixer an Tag 5, damit Rowan mögliche Love Interests vorher kennenlernt (Spielgestalter 6.12.2026).

## Ton
Keine eigene Erzählung (reiner Verteiler).

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~0 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `tod_invite_hook` — 45-days.js:195 · ~0 Wörter

**Auslöser:**
- Ereignis `pp_tod_invite` → `tod_invite_hook`, Tag 3 07:00–08:25
- Platz `commons_beach` (baylee) → `tod_invite_hook`
- Platz `commons_beach` (fiona) → `tod_invite_hook`
- Platz `commons_beach` (branden) → `tod_invite_hook`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `tod_invited` ← `tod_invite` (Tag 3, „Fionas Einladung zu Truth or Dare“); `tod_invite_found` (Tag 3, „Fiona findet Rowan doch noch“)
- $tod_day ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- keine

**Figuren (Anzahl Redezeilen):** —

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
