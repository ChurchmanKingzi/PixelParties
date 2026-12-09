---
id: rl_nell
title: Rallye-Station Versteckspiel mit Nell
day: 2
time: 
block: Rallye
strand: spine
duty: optional
thread: rally
covers: [rl_nell, rl_nell_vigo, rl_nell_maeve, rl_nell_clem, rl_nell_look_0, rl_nell_look_1, rl_nell_look_2, rl_nell_look_3, rl_nell_look_4, rl_nell_look_5]
status: ok
---

# Rallye-Station Versteckspiel mit Nell

## Kurzfassung
Am Well Court hält die barfüßige Nell Fairweather die goldene Murmel. Sie versteckt sich an einem von sechs Orten und wechselt, wenn Rowan falsch sucht. Die Nachbarn liefern je einen Sinneshinweis: Vigo, was er hörte, Maeve, was sie roch, Clementine Arbuckle, was sie sah.

## Festgelegt
- Nell (`met_nell`): „I'm a station. Nobody asked me. I asked me.“ Dot sucht sie seit drei Jahren vergeblich.
- Die sechs Verstecke laut Victoria: Regentonne und Hufeisenbank an der Schmiede, Brotkisten und Hintertreppe an der Bäckerei, Kellerluke und Flaschenkisten am Ash and Ante.
- Die Nachbarn:
  - Vigo Stahl, Schmied (Geräusche);
  - Maeve Tolland, Wirtin des Ash and Ante (Gerüche; „I don't say things twice. I count them.“);
  - Clementine Arbuckle, Postmeisterin („I didn't see where. I saw what.“).
- Falsches Suchen (`rl_nell_look_*`) lässt Nell umziehen und kostet +15 Minuten.
- Bei Erfolg: goldene Murmel.

## Ton
Heitere Stadt-Komödie mit vielen kurzen Gastauftritten. Victoria (wörtlich, ernst, „with purpose“) und Ashton (Charme, Selbstironie, „old thing“) kommentieren jede Station als Doppelpack.

## Offene Fäden
- Nell und „Dot“: Wer Dot ist, bleibt offen.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (10, zusammen ~2083 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `rl_nell` — 97i-rally-nell.js:69 · ~320 Wörter
- `rl_nell_vigo` — 97i-rally-nell.js:101 · ~100 Wörter
- `rl_nell_maeve` — 97i-rally-nell.js:112 · ~103 Wörter
- `rl_nell_clem` — 97i-rally-nell.js:122 · ~82 Wörter
- `rl_nell_look_0` — 97i-rally-nell.js · ~252 Wörter
- `rl_nell_look_1` — 97i-rally-nell.js · ~247 Wörter
- `rl_nell_look_2` — 97i-rally-nell.js · ~247 Wörter
- `rl_nell_look_3` — 97i-rally-nell.js · ~238 Wörter
- `rl_nell_look_4` — 97i-rally-nell.js · ~246 Wörter
- `rl_nell_look_5` — 97i-rally-nell.js · ~248 Wörter

**Auslöser:**
- Platz `w_well_court` (nell) → `rl_nell`
- Platz `w_well_court` (vigo) → `rl_nell_vigo`
- Platz `w_well_court` (maeve) → `rl_nell_maeve`
- Platz `w_well_court` (clementine) → `rl_nell_clem`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- `rl_nell` Auswahl
  - „"Ready. Go and hide."“
  - „"Not yet."“
- `rl_nell_look_0` „Nell turns out a pocket: three cards, slightly warm. Pick one for your rally box.“ [wenn SS(s).spot === i › wenn (st(s).offer || []).length > 0]
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
- `rl_nell_look_1` „Nell turns out a pocket: three cards, slightly warm. Pick one for your rally box.“ [wenn SS(s).spot === i › wenn (st(s).offer || []).length > 0]
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
- `rl_nell_look_2` „Nell turns out a pocket: three cards, slightly warm. Pick one for your rally box.“ [wenn SS(s).spot === i › wenn (st(s).offer || []).length > 0]
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
- `rl_nell_look_3` „Nell turns out a pocket: three cards, slightly warm. Pick one for your rally box.“ [wenn SS(s).spot === i › wenn (st(s).offer || []).length > 0]
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
- `rl_nell_look_4` „Nell turns out a pocket: three cards, slightly warm. Pick one for your rally box.“ [wenn SS(s).spot === i › wenn (st(s).offer || []).length > 0]
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
- `rl_nell_look_5` „Nell turns out a pocket: three cards, slightly warm. Pick one for your rally box.“ [wenn SS(s).spot === i › wenn (st(s).offer || []).length > 0]
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- keine

**Figuren (Anzahl Redezeilen):** nell (42), victoria (22), ashton (14), vigo (4), maeve (3), clementine (3)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
