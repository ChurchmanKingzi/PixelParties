---
id: umb_lore10_bell
title: "Lore, zweite Woche: Rowan deckt Viktor"
day: 10
time: "08:40"
block: Bewegung II „Rope“
strand: main
duty: skippable
thread: umbra
covers: [umb_lore10_bell, umb_cover]
status: ok
---

# Lore, zweite Woche: Rowan deckt Viktor

## Kurzfassung
Tag 10, zweite Lore-Stunde. Auf der Leseliste steht „compiled by Imogen Ashdown“. Beim Namensaufruf bleibt Viktors Platz leer: Rowan deckt ihn (halb wahr: Ruinenfeld; oder wahr: Krankenstation wegen des Handgelenks) oder schweigt, und Ed verplappert sich vor dem ganzen Saal.

## Festgelegt
- Glocke 08:40 (`umb_lore10_bell`): hingehen → `umb_cover`; schwänzen ("One week without dead kings."). Alternativ über die Stelle „Lore & History (9:00)“ vor der Lecture Hall (08:30–09:15).
- Handout "READING FOR WEEK TWO … compiled by Imogen Ashdown" → `ashdown_first_name` auf jedem Pfad der Stunde. `met_ashdown`, falls noch nicht.
- Ashdown: "We have eleven centuries to cover and I have promised to stop at half past ten." … "Mr. Hale?" – Stille.
- Mit `umb_rope_held`: "He's walking the ruins field for your class, Professor." (halb wahr) → "Is he." Sie hakt etwas ab → `umb_covered_viktor`.
- Im Handgelenk-Fall: "Infirmary, Professor. His wrist." (wahr) → "Then he's excused." → `umb_covered_viktor`, `umb_covered_wrist`.
- Bei Deckung: Rowan lernt `rowan_x_covered_viktor`, das auch Ashdown, Ed und Viktor wissen; Ed bewundert ihn stumm (WOW/COWBOY) und erzählt es Viktor "Twice. Once in order." → viktor +2, Vertrauensprüfung (Deckung + eine Unternehmung genügt).
- Schweigen: Ed platzt heraus ("He's ASLEEP! He was out till fou—" bzw. "He's at the INFIRMARY! He fell out of b— he fell."); Ashdown: "Thank you, Mr. Venture." mit einem Strich, der kein Haken ist. Ed danach unter dem Hut: "Why did I say sleeping?"
- Vortrag wiederholt: "The surface mosaics are decorative. Probably." Zweimal spricht sie von den Fliesenmachern, als hätte sie sie gemocht.

## Ton
Schulkomödie mit kleinem moralischem Gewicht; Ed trägt den Lacher, Ashdown die Ironie ("Is he.").

## Offene Fäden
- Ashdown weiß, dass Rowan Viktor gedeckt hat (später zu beachten).
- Einladung zum Tagebuch, wenn das Vertrauen steht (`umb_invite`).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~499 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_lore10_bell` — 57-arc1-rope.js:608 · ~49 Wörter
- `umb_cover` — 57-arc1-rope.js:620 · ~450 Wörter

**Auslöser:**
- Ereignis `umb_lore10_bell` → `umb_lore10_bell`, Tag 10 08:40–09:05

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_ashdown` ← `or_hall` (Tag 2, „Orientation in der Kowalczyk Lecture Hall“) [wenn nicht !!s.flags[k]]; `umb_field` (Tag 13, „Field Section I: das Ruinenfeld“); Freetime ashdown [wenn !s.flags["met_" + id]]; Freetime ashdown [wenn nicht !!s.flags[k]]
- `umb_rope_held` ← `umb_gorge` (Tag 8, „Nacht an der Hängebrücke“)
- `umb_viktor_wrist` ← `umb_wrist` (Tag 9–14, „Viktor ist aus dem Bett gefallen“)
- `viktor_trust` ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- `umb_lore10_bell` Auswahl
  - „Go up to the Lecture Hall.“
  - „Skip it this week.“
- `umb_cover` Auswahl
  - „"He's walking the ruins field for your class, Professor."“ (nur wenn !!(s.flags || {})[k]) → +umb_covered_viktor
  - „"Infirmary, Professor. His wrist."“ (nur wenn !!umb_viktor_wrist || (s.day >= 9 && !umb_rope_held)) → +umb_covered_viktor; +umb_covered_wrist
  - „Say nothing.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +ashdown_first_name (`umb_cover`)
- lernt ashdown kennen (Prof. Ashdown) (`umb_cover`)
- Rowan erfährt rowan_x_covered_viktor („He covered for Viktor at the Lore roll call.“) (`umb_cover`)
- ashdown erfährt von Rowan rowan_x_covered_viktor („He covered for Viktor at the Lore roll call.“) (`umb_cover`)
- ed erfährt von Rowan rowan_x_covered_viktor („He covered for Viktor at the Lore roll call.“) (`umb_cover`)
- viktor erfährt von Rowan rowan_x_covered_viktor („He covered for Viktor at the Lore roll call.“) (`umb_cover`)
- Affection viktor +2 (Covered for me with her) — wenn !!(s.flags || {})[k] (`umb_cover`)
- umb_trust  (`umb_cover`)

**Figuren (Anzahl Redezeilen):** ashdown (6), ed (2), viktor (0)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `ashdown_first_name` → Logik in 57-arc1-rope.js, Logik in 58-arc1-inside.js
- `umb_covered_viktor` → `umb_invite` (Tag 10–26, „Thursday. Dusk. The falls.“), Logik in 57-arc1-rope.js, Logik in 58-arc1-inside.js
<!-- GEN:END -->
