---
id: mf_toaster_bench
title: Maisie baut den Dunkel-Toaster
day: 9-14
time: "21:00"
block: 
strand: side
duty: optional
covers: [mf_toaster_bench]
status: neu
---

# Maisie baut den Dunkel-Toaster

## Kurzfassung
Abends auf der Veranda von Bungalow 4 baut Maisie den Toaster, den sie Fiona am Truth-or-Dare-Feuer versprochen hat: einer, der nur im Dunkeln toastet. Fiona „spezifiziert“. Rowan findet die beiden zusammen.

## Festgelegt
- Zweier-Begegnung über die LATER-Reihen in `90-people.js`, Tage 9–14, 21:00, nur nach `tod_attended`; Flag `mf_toaster_bench`, Tag in `vars.mf_toaster_day`, Fakt `maisie_x_dark_toaster`.
- Rowans Wahl bringt kleine Zuneigung (±1) bei Maisie bzw. Fiona.
- Löst Maisies Versprechen aus `tod_night` ein (früher O-064).
- Auf Fionas Route (`romance_route` = fiona) zusätzlich: Der Toaster bekommt zwei Schlitze („It means I like toast, Maisie.“).

## Ton
Warme Bastelkomik in zwei Stimmen: Maisie ländlich-britisch, Fiona gotisch-förmlich.

## Offene Fäden
- Übergabe in `mf_toaster_gift`.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~392 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `mf_toaster_bench` — 43c-freetime-duos.js:28 · ~392 Wörter

**Auslöser:**
- Platz `commons_beach` (maisie) → `mf_toaster_bench`
- Platz `commons_beach` (fiona) → `mf_toaster_bench`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl
  - „Hold the headlamp while she tests it.“ → Affection maisie +1 (Tested the sensor for me)
  - „"Why does it matter if somebody's watching?"“ → Affection fiona +1 (Asked the client, not the builder)
  - „"Wouldn't it be easier to just buy her one?"“ → Affection maisie -1 (Said I should just buy one)
  - „Leave them to their project.“ → +mf_toaster_bench

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt maisie_like_3 („Scrap, salvage, a good skip“)
- Notiz maisie: „Is building Fiona's dark toaster at her porch bench at night, out of one she found in a s…“
- Notiz fiona: „Has given Maisie three rules for her toaster: it does not toast while watched, it rings o…“
- +mf_toaster_bench

**Figuren (Anzahl Redezeilen):** maisie (7), fiona (6)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `mf_toaster_bench` → `mf_toaster_gift` (Tag 15–22, „Die Übergabe des Toasters“), Logik in 90-people.js
<!-- GEN:END -->
