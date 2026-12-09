---
id: fd_eve_nathan
title: Nathan am Vorabend des Drafts
day: 25
time: "19:00"
block: Friday Night Draft
strand: spine
duty: skippable
thread: friday-draft
covers: [fd_eve_nathan]
status: ok
---

# Nathan am Vorabend des Drafts

## Kurzfassung
Am Donnerstagabend sitzt Nathan in Bungalow 7 mit allen seinen Karten im Fächer auf dem Bett und erinnert Rowan an den Draft morgen. Er fragt, etwas zu spät für beiläufig, ob Rowan die 150 SC hat, und reagiert auf Ja, Vielleicht, Zu-knapp oder „I'll find it somehow“.

## Festgelegt
- Auslöser: Tag 25, 19:00–23:29, in Bungalow 7 (commons_room), einmal (`fd_eve`). Nathan ist Rowans Mitbewohner.
- Nathan hat seinen Brüdern erzählt, dass Rowan mitkommt, „and they didn't believe me“.
- Mit ≥ 150 SC: „I've got it.“ → gemeinsamer Weg um 18:30 verabredet („I'll be the loud one, you be the one who knows what the cards do“); „Maybe“ → „Be a monk. A monk with a hundred and fifty coins.“
- Unter 150 SC: „I'm short.“ → „Then come watch from the rail, it's free.“; „I'll find it somehow.“ → Nieren-Witz, „Sell Tomi something.“
- Schluss: Nathan erzählt seinen Karten leise von morgen, „the way other people talk to dogs“. Keine Flags außer `fd_eve`.
- „I'll find it somehow.“ setzt `fd_eve_find` (gelesen in `fd_sign`; O-029).

## Ton
Überschäumend, liebevoll-komisch; Nathan trägt die Szene, Rowan antwortet knapp.

## Offene Fäden
- Der Draft am Tag 26 (`fd_sign`).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~209 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `fd_eve_nathan` — 55b-friday-draft.js:90 · ~209 Wörter

**Auslöser:**
- Ereignis `fd_eve` → `fd_eve_nathan`, Tag 25 19:00–23:29

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl [wenn (s.coins || 0) >= 150]
  - „"I've got it."“
  - „"Maybe. Depends what I buy tomorrow."“
- Auswahl [wenn !RICH(s)]
  - „"I'm short."“
  - „"I'll find it somehow."“ → +fd_eve_find

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +fd_eve

**Figuren (Anzahl Redezeilen):** nathan (7)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `fd_eve_find` → `fd_sign` (Tag 26, „Anmeldung an den hinteren Tischen“)
<!-- GEN:END -->
