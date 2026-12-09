---
id: pl_hana
title: Bei Ms. Kirishima im Dome
day: 1
time: 
block: Placement-Nachmittag
strand: spine
duty: optional
thread: placement
covers: [pl_hana, pl_watch_georgie]
status: ok
---

# Bei Ms. Kirishima im Dome

## Kurzfassung
In den Pausen richtet Ms. Kirishima in Dome 1, meist an Georgies Tisch. Rowan kann zusehen, auf eine Lücke zwischen den Zügen warten und mit ihr sprechen. Nach den Placements faltet sie in Dome 2 die Richterstühle, und Rowan kann helfen.

## Festgelegt
- „I am judging. If you wish to watch, sit at the side. If you wish to speak, wait.“
- Zusehen führt über `pl_watch_georgie` zu Georgies Spiel der Runde (gegen Magnus, Gideon, Branden; siehe Zuschau-Karten).
- Warten (`pl_hana_brace`, +1): Rowan sieht sie die schwarze Schiene am rechten Handgelenk drehen. „The first time is always like this. The tenth time is also like this.“ – „Your hands shake, Mr. Vance. It is not a rule violation. It is only information.“ Über Georgie: „She is fourteen. When she wins, she apologizes. Do not laugh at that, ever.“
- Danach (`pl_hana_slow`): „A fast deck does not buy a faster tournament. It buys a longer pause. … The better ones use it to watch.“
- Nach den Placements: Stühle stapeln (`pl_hana_chairs`, Hana +3): sie zählt in einer anderen Sprache als Englisch (`hana_x_counts_other_language`), „Nobody stays to stack the chairs.“ Oder Frage „A measurement, not a verdict“: „You may decide which one you were given.“

## Ton
Hana streng, genau, mit seltenen Rissen in der Fassade; ihre Freundlichkeit kommt als Regelauslegung.

## Offene Fäden
- Die Schiene am Handgelenk.
- Hanas Herkunftssprache.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~433 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `pl_hana` — 47-placement-afternoon.js:500 · ~433 Wörter
- `pl_watch_georgie` — 47-placement-afternoon.js:700 · ~0 Wörter

**Auslöser:**
- Platz `trial_dome` (hana) → `pl_hana`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- `pl_hana` Auswahl [wenn nicht PL_PH(s) === p]
  - „Sit at the side and watch.“ (nur wenn { const r = PH("p1")(s) ? 1 : PH("p2")(s) ? 2 : PH("p3")(s) ? 3 : 0; return r && !PL_OVER(s, "georgie", r); })
  - „Wait for a gap between turns.“ (nur wenn !pl_hana_brace) → Rowan erfährt hana_3 („She wears a brace on her right wrist and shuffles left-handed.“); hana erfährt von Rowan rowan_x_first_table („He had never played on a physical table in front of people before the placements.“); Rowan erfährt hana_x_nerves_never_stop (…
  - „"Why does everybody wait for the slowest table?"“ (nur wenn pl_hana_brace && !pl_hana_slow) → hana erfährt von Rowan rowan_x_fast_deck („His deck is very fast; he finishes games long before most tables.“); Rowan erfährt hana_x_use_the_pause („She thinks the pause a fast deck buys is for watching other games, not for worrying.“); +pl_hana_slow
  - „"Is my table ready?"“ (nur wenn !PH("p3")(s))
  - „Leave quietly.“
- `pl_hana` Auswahl [wenn PL_PH(s) === p]
  - „Help her stack them.“ (nur wenn !pl_hana_chairs) → Rowan erfährt hana_x_counts_other_language („She counts under her breath in a language that is not English, then again in English.“); Rowan erfährt hana_like_7 („Small unshowy kindnesses (tea, chairs stacked)“); Affection hana +3 (Stayed to stack the chairs);…
  - „"'A measurement, not a verdict.' Did you mean that?"“ → Rowan erfährt hana_x_means_everything („She never says anything she does not mean; it saves time.“)
  - „"Good evening, Ms. Kirishima."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt hana_3 („She wears a brace on her right wrist and shuffles left-handed.“) — wenn PL_PH(s) === p (`pl_hana`)

**Figuren (Anzahl Redezeilen):** hana (13)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `hana_x_use_the_pause` („She thinks the pause a fast deck buys is for watching other games, no…“) → `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“)
<!-- GEN:END -->
