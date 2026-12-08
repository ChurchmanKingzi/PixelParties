---
id: freya_public
title: TODO
day: 3
time: "18:00"
block: 
strand: side
duty: optional
covers: [freya_public]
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

**Code-Szenen** (1, zusammen ~280 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `freya_public` — 41-freya-evenings.js:1012 · ~280 Wörter

**Auslöser:**
- aufgerufen von `commons_supper` in `commons_supper` (Tag 2)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `freya_nathan_secret` ← `freya_night` (Tag 4) [Option „"That's the right order. Thanks, Nathan."“]; `freya_night` (Tag 4) [Option „"You'll last until lunch."“]
- `freya_open_secret` ← `freya_open` (Tag 4)

**Entscheidungen des Spielers:**
- Auswahl
  - „"They're only wrists. You should see me pass the salt."“ → Affection freya +1 (Bit back in public)
  - „"Mama, this stew's excellent. What's in it?"“ → Notiz hedda: „Will always, at once, demand to know what is in Mama's stew.“; Rowan erfährt hedda_2 („She eats nothing from an animal and regards people who do as morally lost, at least until…“)
  - „Lean across, and ask her quietly to keep it for the porch.“ → Notiz freya: „When he asked her quietly to keep the flirting for the porch, she did, at once.“; Affection freya +1 (Asked her quietly); +freya_porch_only

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +freya_public_done
- 5 Anwesende bezeugen freya_x_flirting_rowan („She flirts openly with Rowan on her step in the evenings, in front of…“)
- Notiz nathan: „Keeps the Freya secret, but keeps alluding to it: moths, coughs, the porch light, second …“ — wenn freya_nathan_secret && !freya_open_secret

**Figuren (Anzahl Redezeilen):** freya (4), hedda (3), nathan (2), odalys (1), trixie (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `freya_public_done` → `commons_supper` (Tag 2)
- `freya_open_pub` → `freya_open` (Tag 4)
- `freya_porch_only` → Logik in 41-freya-evenings.js
<!-- GEN:END -->
