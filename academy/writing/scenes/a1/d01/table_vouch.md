---
id: table_vouch
title: Rowan bürgt für Inya
day: 1
time: 
block: Fähre (Lounge)
strand: spine
duty: skippable
thread: ferry-table
covers: [table_vouch]
status: ok
---

# Rowan bürgt für Inya

## Kurzfassung
Rowan tritt an Gideons Tisch und will für „Inya Bell“ sprechen. Hat er an Bord schon einen Spectral-Erstsemester geschlagen, akzeptiert Gideon die Bürgschaft und lässt Inya spielen; sonst wird er höflich abgewiesen.

## Festgelegt
- Nur solange der Tisch offen ist (`table_resolved` fehlt); setzt `vouch_tried`. Aufruf aus den Gesprächen mit Gideon, Inya oder aus `inya_finds_rowan`.
- Gideons Prinzip: „A voucher is only as good as the vouchee's wins.“
- Hat Rowan Magnus, Georgie oder Ashton geschlagen (`beat_magnus`/`beat_georgie`/`beat_ashton`):
  - „I've beaten people of standing aboard this ship …“ → Gideon und Inya wissen von Rowans Fährsiegen (`rowan_x_ferry_wins`); Gideon hat gehört, dass „Prospero's tablet“ (Magnus) etwas Ungewöhnliches verzeichnet hat (Rowan weiß, dass Gideon viel über andere fragt und alles behält, `gideon_4`). Gideon: „Miss Bell. Sit.“ → `inya_qualified`, weiter in `table_inya_vs_gideon`; Gideon +1, Inya +3.
  - „Never mind my standing …“ → Gideon: „Three nobodies, by her own account.“ Inya nimmt ihm das übel (Haltung inya→gideon −1); Inya +1.
- Ohne solchen Sieg:
  - Ehrliches „I haven't played anybody yet“ → „An honest man. How rare. And how entirely without effect.“ Gideon fordert: „Beat somebody of standing aboard this ship, Vance, and I shall listen“; Gideon +1, Inya +1.
  - „She's earned a game by standing there“ → „It says who stays. I have always found it a very fair plate.“ Keine Wirkung.
- Gideon spricht Rowan mit „Vance“ an (kennt den Namen von der Liste).

## Ton
Höfliches Duell der Worte; Gideon seidig-abweisend, Rowan ehrlich oder forsch. Kurz, ohne Spiel.

## Offene Fäden
- Gideons Bedingung: Rowan muss erst jemanden „of standing“ schlagen (Magnus, Georgie, Ashton), dann wirkt seine Bürgschaft.
- Inyas Groll über „three nobodies“ (Option 2).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~225 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `table_vouch` — 11-11-ferry-lounge.js:202 · ~225 Wörter

**Auslöser:**
- aufgerufen von `ferry_gideon` in `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“)
- aufgerufen von `ferry_inya` in `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“)
- aufgerufen von `inya_finds_rowan` in `inya_finds_rowan` (Tag 1, „Inya holt sich ihren Gegner“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `beat_ashton` ← `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [Option „"Would you fancy a casual game, Ashton? No stake, just someth…]
- `beat_georgie` ← `georgie_game` (Tag 1, „Fährspiel gegen Georgie“) [Option „Play her.“ › Sieg]
- `beat_magnus` ← `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) [Option „"All right. Let's play."“ › wenn !flag_magnus_played › Sieg]
- `table_resolved` ← `table_settle` (Tag 1, „Der Behelfstisch an der Kombüse“) [wenn !(table_resolved) › wenn !(!noor_ruled)]; `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved) › Sieg › Option „Turn to Inya and tell her tha…]; `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved) › Sieg › Option „Say nothing and let the room …]; `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [wenn !(table_resolved) › Sieg]; +3

**Entscheidungen des Spielers:**
- Auswahl [wenn !(table_resolved) › wenn nicht !(((beat_magnus||beat_georgie)||beat_ashton))]
  - „"I've beaten people of standing aboard this ship this morning, and I'd say she plays at least as well. Take my word for…“
  - „"Never mind my standing. She's waited since breakfast and she's beaten three people. That should be enough for anyone."“
- Auswahl [wenn !(table_resolved) › wenn !(((beat_magnus||beat_georgie)||beat_ashton))]
  - „"I haven't played anybody yet, if I'm honest. But I'd put my word behind her anyway. She seems to me very good."“
  - „"She's earned a game by standing there. Isn't that enough for a table that says winner stays?"“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +vouch_tried — wenn !(table_resolved)

**Figuren (Anzahl Redezeilen):** gideon (7)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `vouch_tried` → `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“)
<!-- GEN:END -->
