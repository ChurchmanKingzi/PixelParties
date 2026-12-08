---
id: pl_hana
title: TODO
day: 1
time: "13:56"
block: 
strand: spine
duty: optional
covers: [pl_hana, pl_watch_georgie]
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

**Code-Szenen** (2, zusammen ~433 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `pl_hana` — 47-placement-afternoon.js:500 · ~433 Wörter
- `pl_watch_georgie` — 47-placement-afternoon.js:700 · ~0 Wörter

**Auslöser:**
- Platz `trial_dome` (hana) → `pl_hana`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- `pl_hana` Auswahl
  - „Sit at the side and watch.“ (nur wenn { const r = PH("p1")(s) ? 1 : PH("p2")(s) ? 2 : PH("p3")(s) ? 3 : 0; return r && !PL_OVER(s, "georgie", r); })
  - „Wait for a gap between turns.“ (nur wenn !pl_hana_brace) → Rowan erfährt hana_3 („She wears a brace on her right wrist and shuffles left-handed.“); hana erfährt von Rowan rowan_x_first_table („He had never played on a physical table in front of people before the placements.“); Rowan erfährt hana_x_nerves_never_stop (…
  - „"Why does everybody wait for the slowest table?"“ (nur wenn pl_hana_brace && !pl_hana_slow) → hana erfährt von Rowan rowan_x_fast_deck („His deck is very fast; he finishes games long before most tables.“); Rowan erfährt hana_x_use_the_pause („She thinks the pause a fast deck buys is for watching other games, not for worrying.“); +pl_hana_slow
  - „"Is my table ready?"“ (nur wenn !PH("p3")(s))
  - „Leave quietly.“
- `pl_hana` Auswahl
  - „Help her stack them.“ (nur wenn !pl_hana_chairs) → Rowan erfährt hana_x_counts_other_language („She counts under her breath in a language that is not English, then again in English.“); Rowan erfährt hana_like_7 („Small unshowy kindnesses (tea, chairs stacked)“); Affection hana +3 (Stayed to stack the chairs);…
  - „"'A measurement, not a verdict.' Did you mean that?"“ → Rowan erfährt hana_x_means_everything („She never says anything she does not mean; it saves time.“)
  - „"Good evening, Ms. Kirishima."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt hana_3 („She wears a brace on her right wrist and shuffles left-handed.“) (`pl_hana`)

**Figuren (Anzahl Redezeilen):** hana (13)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
