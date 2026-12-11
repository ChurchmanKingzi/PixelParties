---
id: q_baylee_read
title: Before the Storm VI – Gigantisaur Chimera, Satz für Satz
day: 12-77
time: "19:00"
block: Abend / Veranda von Bungalow 7
strand: side
duty: skippable
thread: quest-baylee
covers: [q_baylee_read]
status: neu
---

# Before the Storm VI – Gigantisaur Chimera, Satz für Satz

## Kurzfassung
Abends auf der Veranda von sieben hält Baylee eine Gigantisaur Chimera unter die Lampe: „Long one.“ Er rückt auf der Stufe, die Karte zwischen beiden. Rowan liest den Text Satz für Satz vor, ohne zu drängen; Baylee zählt die drei verschiedenen Gigantisaurs an den Fingern ab und rechnet den Schaden selbst aus. Dann liest er die Karte allein von vorn, jedes Wort.

## Festgelegt
- Ereignis abends 19:00–21:30 (Baylees Schlafenszeit) an den Commons (nicht in der Küche), Tag T+1 bis T+8; Baylee erinnert („Porch. After supper.“). In der Zeit steht er als Figur auf der Veranda (Bühnenplatz, Tagesplan weicht); ein Klick auf ihn startet die Szene. Keine Szene bis T+8: still abgeschlossen (`q_baylee_read_lapsed`, OPEN O-173).
- Hat Baylee Rowan auf der Fähre eine Chimera geschenkt (`baylee_gave_chimera`), ist das der Zwilling.
- Baylee sagt höchstens elf Wörter („Long one.“, „One at a time.“, „Three hundred.“, „Good card.“, ggf. „No.“); das Vorlesen ist Rowans.
- Fakt `baylee_x_chimera_read`, +3 Baylee, Notiz. `QUEST.finish("baylee")`: Skill „Plant Your Feet“ (die erste Creature jeder Partie +100 HP).

## Ton
Geduld als Freundschaft. Langsam, leise, ohne Witz auf Baylees Kosten; die Pausen sind der Inhalt.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~362 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_baylee_read` — 71-q-baylee.js:676 · ~362 Wörter

**Auslöser:**
- Ereignis `ev_q_baylee_read` → `q_baylee_read` 19:00–21:30, wiederholbar

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `baylee_gave_chimera` ← `meet_baylee` (Tag 1, „Baylee – Gespräche an der Reling und im Bungalow“) [über ferry_baylee › wenn flag_baylee_chat › Option „"Do you fancy tha…]

**Entscheidungen des Spielers:**
- Auswahl
  - „Sit down beside him.“
  - „"Want me to just tell you what it does?"“
- Auswahl
  - „"At least."“
  - „Wait.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt baylee_x_chimera_read („On the porch of seven Rowan read the whole of Gigantisaur Chimera with him, one sentence …“)
- Affection baylee +3 (Read the whole Chimera with me, slow)
- Notiz baylee: „Read the whole of Gigantisaur Chimera with him on the porch, one sentence at a time. He r…“

**Figuren (Anzahl Redezeilen):** baylee (5)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
