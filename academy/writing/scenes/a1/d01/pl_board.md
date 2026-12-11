---
id: pl_board
title: Die Ergebnistafel am Weg
day: 1
time: 
block: Placement-Nachmittag
strand: spine
duty: optional
thread: placement
covers: [pl_board]
status: ok
---

# Die Ergebnistafel am Weg

## Kurzfassung
Eine Kreidetafel unter einem kleinen Blechdach zeigt jedes gestempelte Ergebnis des Jahrgangs; Rowan liest ab, welche Tische noch spielen und gegen wen er als Nächstes antritt.

## Festgelegt
- Aktion „Results board“ in jeder Pause und nach den Placements bis 18:00.
- Zeigt nur Runden, die zur Uhrzeit gespielt sind, die offenen Tische und nach dem Aushang „ROUND TWO/THREE, DOME 2, FEATURE TABLE: VANCE v. …“.
- In Pause 2 oder später: „Bell beat Marika.“ (Inya schlägt Rana in Runde 2; daneben ein weggewischter Kreidestrich). Nach Runde 3 lernt Rowan die Bilanzen aller.
- Die Tafel führt jemand „with beautiful handwriting“.

## Ton
Informativ, mit kleinen Beobachtungen am Rand.

## Offene Fäden
- Wer die Tafel beschriftet, bleibt offen.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~286 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `pl_board` — 47-placement-afternoon.js:338 · ~286 Wörter

**Auslöser:**
- (keiner im Code gefunden: Aufruf aus einer Hülle oder einem System)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt rana_x_placement_r2 („She lost to Inya in her second placement game.“), inya_x_placement_r2 („She beat Rana in her second placement game.“) — wenn PL_PH(s) !== "p1" && !!PL_GAME(s, "rana", 2) && PL_GAME(s, "rana", 2).won === false
- Rowan erfährt nathan_x_placement („He beat Hedda and Pippa in the placements and finished 2–1 or 3–0, depending on his last …“), baylee_x_placement („He beat Trixie and Eloise in the placements and finished 2–1 or 3–0, depending on his las…“), ed_x_placement („He went 1–2 in the placements.“), inya_x_placement („She went 3–0 in the placements.“), rana_x_placement („In the placements she lost to Inya and beat Tomi; her record turned on her first game, ag…“), freya_x_placement („She won at least two of her three placement games.“), fiona_x_placement („She went 2–1 in the placements.“), tobias_x_placement („He went 2–1 in the placements.“), livvie_x_placement („She went 1–2 in the placements.“), hedda_x_placement („She won at most one of her three placement games.“), trixie_x_placement („She won at most one of her three placement games.“), leona_x_placement („In the placements she beat Dmitri and lost to Sunny; her last game decided between 2–1 an…“), dmitri_x_placement („In the placements he lost to Leona and beat Tomi; his last game decided between 1–2 and 2…“), maisie_x_placement („In the placements she lost to Branden and won her second game; her last game decided betw…“), viktor_x_placement („He won at most one of his three placement games.“), tomi_x_placement („He went 0–3 in the placements.“), sammy_x_placement („He won at most one of his three placement games.“), eberhart_x_placement („He went 3–0 in the placements.“), mikoto_x_placement („He went 1–2 in the placements.“), teobalt_x_placement („He went 2–1 in the placements.“), junho_x_placement („He went 2–1 in the placements.“), cas_x_placement („He went 2–1 in the placements.“), rafa_x_placement („He went 1–2 in the placements.“), marit_x_placement („She went 0–3 in the placements.“), eloise_x_placement („She went 1–2 in the placements.“), noor_x_placement („She went 2–1 in the placements.“), sunny_x_placement („She went 2–1 in the placements.“), pippa_x_placement („She went 1–2 in the placements.“), victoria_x_placement („She went 1–2 in the placements.“), georgie_x_placement („She went 3–0 in the placements.“), jessica_x_placement („She went 2–1 in the placements.“), anni_x_placement („She went 1–2 in the placements.“), ashton_x_placement („He went 1–2 in the placements.“), gideon_x_placement („He went 2–1 in the placements.“), magnus_x_placement („He went 2–1 in the placements.“), freddie_x_placement („She went 1–2 in the placements.“), branden_x_placement („He went 2–1 in the placements.“) — wenn PL_PH(s) === p

**Figuren (Anzahl Redezeilen):** —

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `inya_x_placement` („She went 3–0 in the placements.“) → Freetime inya
- weiß `rana_x_placement` („In the placements she lost to Inya and beat Tomi; her record turned o…“) → Freetime rana
- weiß `tomi_x_placement` („He went 0–3 in the placements.“) → Freetime tomi
- weiß `georgie_x_placement` („She went 3–0 in the placements.“) → Freetime pippa
<!-- GEN:END -->
