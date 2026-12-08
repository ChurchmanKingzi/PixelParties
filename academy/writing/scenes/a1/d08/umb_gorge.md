---
id: umb_gorge
title: TODO
day: 8
time: "20:40"
block: 
strand: main
duty: mandatory
covers: [umb_gorge]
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

**Code-Szenen** (1, zusammen ~1380 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_gorge` — 57-arc1-rope.js:221 · ~1380 Wörter

**Auslöser:**
- Ereignis `umb_gorge` → `umb_gorge`, Tag 8 20:40–21:45

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `ort_free_used` ← (Motor/Hülle oder nie gesetzt)
- `viktor_trust` ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- Auswahl
  - „Run for the row.“ → +umb_gorge_late
  - „Let it go.“ → +umb_rope_stood_up
- Auswahl
  - „Brace and hold.“ → Affection viktor +2 (Held the rope)
  - „Shout his name.“ → Affection viktor +1 (Held on, loudly)
  - „Let a little slack out, carefully.“ → Affection viktor +1 (Held on); Affection viktor +3 (Knew what to do with a rope); Rowan erfährt viktor_like_4 („Practical competence: knots, first aid, reading weather“); +umb_slack_ok
- Auswahl
  - „"Why the ruins at night?"“ → +umb_asked_once
  - „"Same time next week?"“ → Affection viktor +1 (Wanted to come again); +umb_wants_more
  - „Raise a hand. Go.“
  - „Step onto the bridge after him.“ → Affection viktor -2 (Tried to follow me)
- Auswahl
  - „Cut across the Quad.“
  - „The long way round.“
- Auswahl
  - „"Walking."“ → +umb_tavita_free
  - „"Couldn't sleep. I went down to look at the sea."“ → +umb_lied_tavita; Affection tavita -2 (Lied to me)
  - „"Up the trail. The rope bridge."“ → +umb_tavita_wrote; Affection tavita +1 (Told me straight)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_gorge_done
- Affection viktor -1 (Twelve minutes late) — wenn !!umb_gorge_late
- +umb_rope_held
- Rowan erfährt viktor_x_rope_bridge_night („He crosses the rope bridge at night, alone past the halfway plank if need be, to reach th…“), rowan_x_held_rope („He held the rope for Viktor one night at the rope bridge over the Split and asked no ques…“)
- viktor erfährt von Rowan rowan_x_held_rope („He held the rope for Viktor one night at the rope bridge over the Split and asked no ques…“)
- umb_trust 
- +umb_tavita_tea
- Affection tavita -1 (Out late again)
- umb_return 40
- umb_tired 

**Figuren (Anzahl Redezeilen):** viktor (14), tavita (7)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_gorge_done` → Logik in 57-arc1-rope.js
- `umb_rope_stood_up` → `umb_wrist` (Tag 9)
- `umb_rope_held` → `sleep` (Tag 1), `umb_locks` (Tag 9), `umb_lore_hint` (Tag 10), `umb_lore10_bell` (Tag 10), `umb_invite` (Tag 7–20), `umb_journal` (Tag 11), +9
- `umb_wants_more` → Logik in 57-arc1-rope.js
<!-- GEN:END -->
