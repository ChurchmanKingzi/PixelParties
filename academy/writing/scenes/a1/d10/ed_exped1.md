---
id: ed_exped1
title: Eds erste Blowhole-Expedition
day: 10
time: "15:00"
block: 
strand: side
duty: mandatory
thread: ed
covers: [ed_exped1]
status: neu
---

# Eds erste Blowhole-Expedition

## Kurzfassung
An den Tide Pools wagt Ed seine erste Expedition zum Blowhole. Rowan hält seinen Gürtel, zählt die Wellen, lässt ihn gehen (Ed schürft sich das Knie, Viktor zieht ihn raus) oder hält ihn ab.

## Festgelegt
- Tag 10; Flags `ed_exp1_safe`/`belt`/`count`/`graze`/`kept`, Variable `ed_exp1_whoom`.
- Hat `umb_invite` das Blowhole schon erzählt, läuft ein kurzer Nachklang; während `umb_invite` ansteht, wartet die Szene.
- Nur Schürfwunden (Verletzungsregel).

## Ton
Abenteuerlust mit leichtem Nervenkitzel; Ed übermütig, Viktor trocken.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~735 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ed_exped1` — 55d-week2-events.js:105 · ~735 Wörter

**Auslöser:**
- Ereignis `ed_exped1` → `ed_exped1`, Tag 10 15:00–16:30

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `talk_ed_expedition_yes` ← Freetime ed [wenn nicht !!s.flags[k] › Option „"I'll come."“ › wenn !f(s)]

**Entscheidungen des Spielers:**
- Auswahl
  - „Brace yourself and hold his belt.“ → +ed_exp1_safe; +ed_exp1_belt; Affection ed +2 (Held my belt at the blowhole)
  - „Count the waves out loud for him.“ → +ed_exp1_safe; +ed_exp1_count; Affection ed +2 (Counted the waves for me)
  - „"Go on then, Ed. We'll watch from up here."“ → +ed_exp1_graze; Affection ed -1 (Laughed at me from the dry rocks)
  - „"Ed. Not this one. Look from up here."“ → +ed_exp1_kept

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt ed_x_blowhole_expedition („His Expedition Number One goes to the blowhole past the tide pools on the second Wednesda…“) — wenn nicht V(s, "ed_exp1_whoom") === s.day
- Rowan erfährt ed_x_blowhole_expedition („His Expedition Number One goes to the blowhole past the tide pools on the second Wednesda…“) — wenn V(s, "ed_exp1_whoom") === s.day
- Notiz ed: „Expedition Number One: the blowhole at the tide pools, Wednesday of the second week.“

**Figuren (Anzahl Redezeilen):** ed (8), tomi (2), viktor (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `ed_exp1_safe` → Freetime viktor, Logik in 93-talk-g2.js
- `ed_exp1_graze` → Freetime viktor, Logik in 93-talk-g2.js
<!-- GEN:END -->
