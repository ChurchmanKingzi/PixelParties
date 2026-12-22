---
id: bf_figures
title: Kurze Worte am Feuer
day: 5
time: "18:00"
block: Bonfire Mixer
strand: spine
duty: optional
thread: bonfire
covers: [bf_fig_baylee, bf_fig_nathan, bf_fig_rafa, bf_fig_teobalt, bf_fig_odalys, bf_fig_eberhart, bf_fig_gideon]
status: ok
---

# Kurze Worte am Feuer

## Kurzfassung
Sieben anklickbare Figuren an der Bonfire Pit mit je einer Zeile, für die Zeiten, in denen die Gesprächsdateien sie nicht schon hinstellen. Rowan spricht sie im Vorbeigehen an.

## Festgelegt
- Nur Tag 5 an der Bonfire Pit, je mit eigenem Fenster:
  - Baylee 18:00–19:00: „Wood. More coming.“
  - Nathan 18:00–19:00: drei Scheite getragen, „I'm in credit! Do you think she does credit?“
  - Rafa 18:00–19:00: stellt sich ggf. vor („Rare Hall, but don't tell Mama, she thinks I'm hers“, setzt `met_rafa`); Kochbananen, Mais, Fisch vom Morgenboot, „Fire doesn't hurry.“
  - Teobalt 18:00–19:00: stellt sich ggf. vor (`met_teobalt`); Programm: Holz um sechs, Feuer um Viertel vor sieben, Duelle um Viertel nach acht, Muschel um neun, Glut gegen zehn; „I only put it on paper, so it would happen.“
  - Odalys 21:30–22:30: „Sit. Eat. Listen. In that order.“, ab 22:10 „Go to bed before it is the worst part, mijo.“
  - Eberhart 21:00–21:11, nur mit `talk_eberhart_nine`: „It is very bad singing. I am enjoying it.“
  - Gideon 20:45–21:55 am Rand des Lichts: „I was just leaving.“ (bewegt sich nicht). Nach `bf_dance` bewegen sich seine behandschuhten Finger wie auf Geigensaiten, während Jessica spielt, und halten an, als Rowan es sieht (Andeutung `gideon_9`, ohne Faktenvergabe).
- Zeit je 1–2 Minuten, keine Flags außer `met_*`.

## Ton
Einzeiler, Charakterpinselstriche; Humor für die Zwischenzeiten, nur Gideon mit einem leisen Geheimnis.

## Offene Fäden
- Gideons Geige (`gideon_9`) bleibt angedeutet.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (7, zusammen ~222 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `bf_fig_baylee` — 52-bonfire.js:608 · ~14 Wörter
- `bf_fig_nathan` — 52-bonfire.js:610 · ~16 Wörter
- `bf_fig_rafa` — 52-bonfire.js:612 · ~35 Wörter
- `bf_fig_teobalt` — 52-bonfire.js:616 · ~60 Wörter
- `bf_fig_odalys` — 52-bonfire.js:621 · ~20 Wörter
- `bf_fig_eberhart` — 52-bonfire.js:623 · ~17 Wörter
- `bf_fig_gideon` — 52-bonfire.js:625 · ~60 Wörter

**Auslöser:**
- Platz `bonfire_pit` (baylee) → `bf_fig_baylee`
- Platz `bonfire_pit` (nathan) → `bf_fig_nathan`
- Platz `bonfire_pit` (rafa) → `bf_fig_rafa`
- Platz `bonfire_pit` (teobalt) → `bf_fig_teobalt`
- Platz `bonfire_pit` (odalys) → `bf_fig_odalys`
- Platz `bonfire_pit` (eberhart) → `bf_fig_eberhart`
- Platz `bonfire_pit` (gideon) → `bf_fig_gideon`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_rafa` ← `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) [wenn nicht met_rafa]; `meet_rafa` (Tag 1, „Rafas Ingwer an der Kombüsentür“) [wenn nicht isle_rafa_done › wenn !met_rafa]; Freetime rafa [wenn !s.flags["met_" + id]]; Freetime rafa [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wen…]; +2
- `met_teobalt` ← `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) [wenn nicht met_teobalt]; `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) [wenn nicht isle_teobalt_done]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go to the …]; `tf_notice` (Tag 2–3, „Teobalts Bungalow-Liste und die goldene Spalte“) [wenn !met_teobalt]; +6
- `talk_eberhart_nine` ← Freetime eberhart [wenn nicht F("talk_" + id + "_" + ep + "_seen")(s) && MT(id)(s) › wen…]
- `met_gideon` ← `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn lounge_seen › wenn nicht gideon_talked › wenn nicht met_gideon]; `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved)]; `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [wenn !(table_resolved)]; `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves › Option „"Hold on. I'm not anybody's hu…]; +22

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- lernt rafa kennen (Rafa) (`bf_fig_rafa`)
- lernt teobalt kennen (Teobalt Fullington) (`bf_fig_teobalt`)

**Figuren (Anzahl Redezeilen):** rafa (2), teobalt (2), odalys (2), gideon (2), baylee (1), nathan (1), eberhart (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
