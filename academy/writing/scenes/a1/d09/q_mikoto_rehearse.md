---
id: q_mikoto_rehearse
title: Name a Set IV – Proben in 2B
day: 9-78
time: "16:00"
block: frei
strand: side
duty: optional
thread: quest-mikoto
covers: [q_mikoto_rehearse, q_mikoto_h_noor, q_mikoto_h_hana, q_mikoto_h_camille]
status: neu
---

# Name a Set IV – Proben in 2B

## Kurzfassung
Im leeren Seminarraum 2B probt Mikoto drei Sätze und einen Namen, mit Rowan in der zweiten Reihe. Er lacht jedes Mal an einer anderen Stelle: im ersten Satz, auf „ten“, vor dem Namen. Rowan kann helfen, mit dem, was er sich besorgt hat: die Regeln der Lage (Noor oder Ms. Kirishima), Atmen auf vier (Camille), das Stift-Klopfen (nur mit dem Wissen um die Gesichtsblindheit), oder den falschen Satz „Calm down.“

## Festgelegt
- Probe einmal am Tag in Stufe 2 bis zum Vortag, 30 Minuten (`vars.q_mikoto_reh`, `q_mikoto_reh_day`).
- Hilfen holen (Gesprächsoptionen in Stufe 2): Noor schreibt die Ordnung des Termins nummeriert und unterschrieben auf und gibt sie Rowan, nicht Mikoto (`q_mikoto_rules_noor`, `noor_x_pitch_order`); oder Ms. Kirishima sagt sie Rowan (sie sitzt mit dabei, nimmt die Fragen zuerst, „And nobody is tired.“; `q_mikoto_rules_hana`, `hana_x_pitch_order`). Camille: vier ein, vier halten, vier aus, beim ersten Mal laut mitzählen (`q_mikoto_breath`, `camille_x_count_four`).
- In der Probe einmal anwendbar: Regeln (`q_mikoto_h_rules`, +1), Atmen (`q_mikoto_h_breath`, +1), Stift „Second row. I'll be the one tapping the pen.“ (`q_mikoto_pen`, `mikoto_x_pen_signal`, +2).
- „Calm down“ (`q_mikoto_said_calm`): er kichert bis zu Tränen; sitzen bleiben +1 (`q_mikoto_calm_stayed`, Kanon `mikoto_e1`), gehen −2 (`q_mikoto_calm_left`).

## Ton
Komisch und zärtlich; das Lachen als Wetter, das man aushält. Die Hilfen sind klein und praktisch.

## Offene Fäden
- Was davon im Vortrag wirkt (q_mikoto_pitch).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (4, zusammen ~858 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_mikoto_rehearse` — 71-q-mikoto.js:385 · ~610 Wörter
- `q_mikoto_h_noor` — 71-q-mikoto.js:353 · ~102 Wörter
- `q_mikoto_h_hana` — 71-q-mikoto.js:364 · ~69 Wörter
- `q_mikoto_h_camille` — 71-q-mikoto.js:373 · ~77 Wörter

**Auslöser:**
- aufgerufen von `talkw_mikoto_post_placement` in Freetime mikoto
- aufgerufen von `talkw_mikoto_evening1` in Freetime mikoto
- aufgerufen von `talkw_mikoto_day2` in Freetime mikoto
- aufgerufen von `talkw_mikoto_day2@design_lab` in Freetime mikoto
- aufgerufen von `talkw_mikoto_day2@main_gate` in Freetime mikoto
- aufgerufen von `talkw_mikoto_day2@rare_lobby` in Freetime mikoto
- aufgerufen von `talkw_mikoto_classes` in Freetime mikoto
- aufgerufen von `talkw_mikoto_club_fair` in Freetime mikoto
- aufgerufen von `talkw_mikoto_bonfire` in Freetime mikoto
- aufgerufen von `talkw_mikoto_town` in Freetime mikoto
- aufgerufen von `talkw_mikoto_beach` in Freetime mikoto
- aufgerufen von `talkw_mikoto_week2` in Freetime mikoto
- aufgerufen von `talkw_eve_mikoto_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_mikoto_evening1` in Freetime eve
- aufgerufen von `talkw_eve_mikoto_day2` in Freetime eve
- aufgerufen von `talkw_eve_mikoto_classes` in Freetime eve
- aufgerufen von `talkw_eve_mikoto_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_mikoto_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_mikoto_town` in Freetime eve
- aufgerufen von `talkw_eve_mikoto_beach` in Freetime eve
- aufgerufen von `talkw_eve_mikoto_week2` in Freetime eve
- aufgerufen von `talkw_noor_post_placement` in Freetime noor
- aufgerufen von `talkw_noor_evening1` in Freetime noor
- aufgerufen von `talkw_noor_day2` in Freetime noor
- aufgerufen von `talkw_noor_day2@rare_lobby` in Freetime noor
- … und 31 weitere

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `q_mikoto_secret_kept` ← `q_mikoto_column` (Tag 9–78, „Name a Set III – Alle spielen sie schon“) [Option „"I won't. And I'll say my name when I walk up."“]; `q_mikoto_column` (Tag 9–78, „Name a Set III – Alle spielen sie schon“) [Option „"Not even Trixie knows?"“ › Option „"Not even her."“]

**Entscheidungen des Spielers:**
- `q_mikoto_rehearse` Auswahl [Option „"Mikoto. Calm down."“]
  - „Stay in your chair until it's over.“ → +q_mikoto_calm_stayed; Affection mikoto +1 (Stayed until it was over)
  - „"I'll give you a minute."“ → +q_mikoto_calm_left; Affection mikoto -2 (Left when I couldn't stop)
- `q_mikoto_rehearse` Auswahl
  - „"Here's how it'll go. Exactly."“ (nur wenn f.every(g => g(s))) → +q_mikoto_h_rules; Affection mikoto +1 (Told him how it would go)
  - „Count four with him, out loud.“ (nur wenn f.every(g => g(s))) → +q_mikoto_h_breath; Affection mikoto +1 (Counted four with me)
  - „"Second row. I'll be the one tapping the pen."“ (nur wenn f.every(g => g(s))) → +q_mikoto_pen; Rowan erfährt mikoto_x_pen_signal („Rowan's signal for him in a full room: second row, tapping a pen. He doesn't have to find…“); Affection mikoto +2 (Gave me something to listen for)
  - „"Mikoto. Calm down."“ → +q_mikoto_said_calm
  - „"Again. From the top."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- set q_mikoto_reh (`q_mikoto_rehearse`)
- set q_mikoto_reh_day (`q_mikoto_rehearse`)
- +q_mikoto_rules (`q_mikoto_h_noor`)
- +q_mikoto_rules_noor (`q_mikoto_h_noor`)
- Affection noor +1 (Asked her to write down the order of the pitch) (`q_mikoto_h_noor`)
- Rowan erfährt noor_x_pitch_order („For Mikoto's pitch she wrote down the order of the meeting in full sentences, numbered an…“) (`q_mikoto_h_noor`)
- +q_mikoto_rules (`q_mikoto_h_hana`)
- +q_mikoto_rules_hana (`q_mikoto_h_hana`)
- Affection hana +1 (Asked how the pitch would run, for Mikoto) (`q_mikoto_h_hana`)
- Rowan erfährt hana_x_pitch_order („She is sitting in on Mikoto's pitch and told Rowan, for him, exactly how it will run: whe…“) (`q_mikoto_h_hana`)
- +q_mikoto_breath (`q_mikoto_h_camille`)
- Affection camille +1 (Asked for Mikoto's breathing) (`q_mikoto_h_camille`)
- Rowan erfährt camille_x_count_four („Her breathing drill for panic: four in, hold for four, four out. People forget it exactly…“) (`q_mikoto_h_camille`)

**Figuren (Anzahl Redezeilen):** mikoto (13), noor (3), hana (3), camille (3)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_mikoto_h_rules` → `q_mikoto_pitch` (Tag 18–79, „Name a Set V – All on One Table“)
- `q_mikoto_h_breath` → `q_mikoto_pitch` (Tag 18–79, „Name a Set V – All on One Table“)
- `q_mikoto_pen` → `q_mikoto_pitch` (Tag 18–79, „Name a Set V – All on One Table“)
- `q_mikoto_rules` → Logik in 71-q-mikoto.js
- `q_mikoto_breath` → Logik in 71-q-mikoto.js
<!-- GEN:END -->
