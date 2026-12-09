---
id: ff_swim
title: Nachtschwimmen im Leuchten
day: 12
time: "21:15"
block: First Friday
strand: spine
duty: skippable
thread: first-friday
covers: [ff_swim]
status: ok
---

# Nachtschwimmen im Leuchten

## Kurzfassung
Um Viertel nach neun rennen alle ins schwarze, grün leuchtende Wasser. Geht Rowan hinein, hört er eine Stimme im Dunkeln (Freya, Saoirse oder Sunny) und rät, wem sie gehört; daraus wird ein kurzes, leises Gespräch im Wasser – oder ein leichtsinniger Schwimmzug zu den Felsen, den Sunny scharf abbricht. Wer trocken bleibt, sitzt bei Hedda, Cas und Trixie.

## Festgelegt
- Auf jedem Pfad: Schuhe auf dem Sand, Becher in einer Reihe „like a congregation“; Sunny steht knietief und zählt laut, Saoirse treibt weit draußen auf dem Rücken, Cas bleibt auf seinem Handtuch. Setzt `ff_swim_done`. Keine Körperbeschreibungen.
- Hineingehen (`ff_swam`): Nur Umrisse in grünem Feuer; die Stimme `ff_voice` ist Freya, wenn Rowan mit ihr geschlafen/sie geküsst hat oder sie mindestens zweimal abends besucht hat; sonst Saoirse (falls bekannt), sonst Sunny. Richtig geraten → `ff_swim_guess_right` und +1 bei der Person; falsch: „Wrong … But close enough to count.“
- Freya im Wasser: „In the cold I can hear myself think. … Then I go back to the fire, so I don't have to.“ (`freya_like_3`); „What do you hear?“ – „Snow.“; schweigend neben ihr treiben → +1.
- Saoirse: lernte auf einem Rettungsstations-Tisch in Spindrift Bay spielen; beim Glockenläuten blieb das Spiel liegen, niemand rührte die Karten an (`saoirse_5`); „Out here's the only place I ever tell anybody that.“ Rücken an Rücken treiben → +1, `saoirse_like_1`.
- Sunny: „I count. At the pool, in the sea, in the bath.“ (`sunny_x_counts_heads`, `sunny_x_never_looks_away`); „I'll stay inside your count.“ → +1, `sunny_like_1`.
- Leichtsinn (Wettschwimmen mit Saoirse oder allein Richtung Spitze) → `ff_reckless`: Sunny holt ihn zurück, „Not in the dark. Not after drink. Not near me.“ Sunny −2, `sunny_dislike_4`; Sunny, Saoirse und Hedda sind Zeugen (`rowan_x_ff_swam_out`); Heddas Haltung zu Rowan −1.
- Trocken bleiben: Hedda „Sixteen in. … Thank you for being one fewer.“ (Kopfzahl an der Cove: 20 mit Rowan, Heddas 19 Becher und das Glas); Cas kommentiert vom Handtuch (`cas_x_towel_commentary`).

## Ton
Magisch, kalt, still im Wasser gegen das Johlen am Strand; drei kleine Geständnisse im Dunkeln, ein scharfer Ernstmoment bei Sunny.

## Offene Fäden
- Saoirses Herkunft (Spindrift Bay, Rettungsstation) ist angestoßen.
- Mit `ff_reckless` ist Sunny Rowan gegenüber misstrauisch am Wasser.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~649 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ff_swim` — 55-first-friday.js:587 · ~649 Wörter

**Auslöser:**
- Ereignis `ff_swim` → `ff_swim`, Tag 12 21:15–21:50

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- „Whose voice is that?“ [Option „Go in.“]
  - „[[freya|The girl from bungalow 2]]?“
  - „[[saoirse|The girl from the boathouse]]?“ (nur wenn !!s.flags["met_" + id])
  - „[[sunny|The lifeguard]]?“
  - „Say nothing. Just float.“
- Auswahl
  - „Go in.“ → +ff_swam
  - „Stay dry by the fire.“
- Auswahl [wenn s.vars.ff_voice === "freya"]
  - „"What do you hear?"“
  - „Say nothing. Float beside her a while.“ → Affection freya +1 (Shared the quiet in the water)
- Auswahl [wenn nicht s.vars.ff_voice === "freya" › wenn s.vars.ff_voice === "saoirse"]
  - „Lie back beside her and let the sea hold you up.“ → Affection saoirse +1 (Came out on the water with her); Rowan erfährt saoirse_like_1 („Coming out on the water with her“)
  - „"Race you to the rocks."“
- Auswahl [wenn nicht s.vars.ff_voice === "freya" › wenn nicht s.vars.ff_voice === "saoirse"]
  - „"I'll stay inside your count."“ → Affection sunny +1 (Stayed where she could see him); Rowan erfährt sunny_like_1 („Directness — say it or do it“)
  - „Swim out past the rocks, toward the point.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +ff_swim_done
- Affection freya +1 (Knew her voice in the dark) — wenn s.vars.ff_voice === "freya" › wenn !!ff_swim_guess_right
- Rowan erfährt freya_like_3 („Cold water, hot saunas, the hot springs at night“) — wenn s.vars.ff_voice === "freya"
- Affection saoirse +1 (Knew her voice in the dark) — wenn nicht s.vars.ff_voice === "freya" › wenn s.vars.ff_voice === "saoirse" › wenn !!ff_swim_guess_right
- Rowan erfährt saoirse_5 („She grew up in Spindrift Bay, a surf village on a wild western coast, and learned the gam…“) — wenn nicht s.vars.ff_voice === "freya" › wenn s.vars.ff_voice === "saoirse"
- Affection sunny +1 (Knew her voice in the dark) — wenn nicht s.vars.ff_voice === "freya" › wenn nicht s.vars.ff_voice === "saoirse" › wenn !!ff_swim_guess_right
- Rowan erfährt sunny_x_counts_heads („At a night swim she stands in the shallows and counts heads out loud, off duty or not.“), sunny_x_never_looks_away („She will not look away from anybody in the water, not for a game, not for anything.“) — wenn nicht s.vars.ff_voice === "freya" › wenn nicht s.vars.ff_voice === "saoirse"
- +ff_reckless — wenn nicht s.vars.ff_voice === "freya"
- Affection sunny -2 (Swam out past the rocks in the dark) — wenn nicht s.vars.ff_voice === "freya"
- Rowan erfährt sunny_dislike_4 („Recklessness around water“) — wenn nicht s.vars.ff_voice === "freya"
- sunny, saoirse, hedda bezeugen rowan_x_ff_swam_out („At Freya's night swim he swam out past the rocks in the dark, and Sun…“) — wenn nicht s.vars.ff_voice === "freya"
- Haltung hedda→rowan -1 (Swam out past the rocks after drinking) — wenn nicht s.vars.ff_voice === "freya"

**Figuren (Anzahl Redezeilen):** sunny (5), freya (3), saoirse (3), cas (1), hedda (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `ff_swam` → Logik in 42c-sunny-route.js
<!-- GEN:END -->
