---
id: umb_hearing
title: Anhörung bei der Kanzlerin
day: 9-26
time: "08:30"
block: Arc 1 Nebenszenen
strand: main
duty: skippable
thread: umbra
covers: [umb_hearing]
status: ok
---

# Anhörung bei der Kanzlerin

## Kurzfassung
Am Morgen nach einer Nacht, in der Rowan auf dem Nordkamm erwischt wurde, holt ihn ein Ratsläufer ins Büro der Kanzlerin. Sie liest aus dem Buch des Proctors vor und fragt, wer dabei war: „Nobody“, „Viktor Hale“ oder „I'd rather not say“. Den Namen Hale spricht sie das ganze Gespräch über nicht aus.

## Festgelegt
- Auslöser `umb_caught` (erster Morgen danach, 08:30–12:00). ACHTUNG: `umb_caught` wird im gesamten Code nirgends gesetzt – die Szene ist derzeit unerreichbar (ebenso `umb_hearing_after`).
- Büro: oben im Hauptgebäude, dunkles Holz, marineblaues Leder, Fenster zum Quad; auf dem Schreibtisch nur Löschblatt, Messing-Schiffsuhr und eine Karte in Kunstharz. Ihr Stuhl ist zum Quad gedreht, weg von den Nordfenstern (`vicar_7`). Rowans Stuhl ist niedriger.
- "Sit down, Mr. Vance. You are in trouble. That is commoner in this room than I would like. … The proctor's book says you were on the north ridge after dark. You told him so yourself, which I note. … Umbra House is under works and closed to students. That is the whole of the position." (`vicar_dislike_3`)
- „Nobody.“ → formelle Verwarnung `umb_warned`; war Viktor dabei (`vars.umb_caught_with` oder aus den Nachtgängen geschlossen), weiß sie, dass Rowan lügt (`umb_hearing_nobody`, vicar −1).
- „Viktor Hale.“ (nur wenn er dabei war) → ihr Stift stoppt, "Mr. —" bricht sie ab; "You may go." → `viktor_warned`, `viktor_cut_off`, `umb_hearing_named`.
- „I'd rather not say.“ → "Honesty about your silence is still honesty" → `umb_warned`.
- Ohne Namensnennung: "Keep off the ridge. There is scaffolding up; it is unsafe. That is the position." Rowan merkt auf der Treppe: Sie hat den Namen nie gesagt → `vicar_x_wont_say_hale`.

## Ton
Kühle Autorität, sehr kontrolliert; die Spannung liegt im unausgesprochenen Namen.

## Offene Fäden
- Der fehlende Auslöser `umb_caught` (naheliegend wäre Tavitas Bucheintrag aus `umb_gorge`, `umb_tavita_wrote`, oder `umb_told_tavita`).
- Eine zweite Verwarnung wäre "a different conversation, in a less comfortable chair".

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~396 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_hearing` — 59-arc1-door.js:712 · ~396 Wörter

**Auslöser:**
- Ereignis `umb_hearing` → `umb_hearing` 08:30–12:00, wiederholbar

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `umb_lookout` ← `umb_scullery` (Tag 18–21, „Durch die Spülküche ins Haus“) [Option „"I'll keep watch."“]
- `umb_rope_held` ← `umb_gorge` (Tag 8, „Nacht an der Hängebrücke“)
- `umb_ruins_night` ← `umb_ruins_night` (Tag 15–17, „Nacht im Ruinenfeld“)
- `umbra_entered` ← `umb_scullery` (Tag 18–21, „Durch die Spülküche ins Haus“)

**Entscheidungen des Spielers:**
- Auswahl
  - „"Nobody."“ → +umb_warned
  - „"Viktor Hale."“ (nur wenn { const w = (s.vars || {}).umb_caught_with; if (w) return w === "viktor"; return !!(umbra_entered || umb_lookout || umb…) → +viktor_warned; +viktor_cut_off; +umb_hearing_named; Notiz viktor: „You gave his name to the Chancellor. He knows.“
  - „"I'd rather not say."“ → +umb_warned

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_hearing_done
- Rowan erfährt vicar_7 („There is one building on campus she never looks at when she passes it.“)
- Rowan erfährt vicar_dislike_3 („Any mention of Umbra House by a student“)
- Rowan erfährt vicar_x_wont_say_hale („She will not say the name Hale aloud; at a hearing about the north ridge she began "Mr. —…“)
- Notiz vicar: „Will not say the name Hale aloud.“
- Notiz vicar: „Gave you a formal warning over the north ridge.“ — wenn !!(s.flags || {})[k]

**Figuren (Anzahl Redezeilen):** vicar (8)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_hearing_done` → Logik in 59-arc1-door.js
- `umb_hearing_nobody` → `umb_hearing_after` (Tag 9–26, „Abend nach der Anhörung“), Logik in 59-arc1-door.js
- `viktor_cut_off` → `umb_ed_two_ask` (Tag 16–18, „Expedition Number Two“), `umb_star_fig` (Tag 24, „Sternennacht an der alten Sternwarte“), `umb_boat` (Tag 15–26, „UMBRA II und Gull Rock“), Logik in 57-arc1-rope.js, Logik in 58-arc1-inside.js, Logik in 59-arc1-door.js
- `umb_hearing_named` → `umb_hearing_after` (Tag 9–26, „Abend nach der Anhörung“), Logik in 59-arc1-door.js
<!-- GEN:END -->
