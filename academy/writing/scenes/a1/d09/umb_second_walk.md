---
id: umb_second_walk
title: Riffgang unter dem Cliff Path
day: 9-14
time: "19:30"
block: Bewegung II „Rope“
strand: main
duty: skippable
thread: umbra
covers: [umb_second_walk]
status: ok
---

# Riffgang unter dem Cliff Path

## Kurzfassung
Nach dem Abendessen kommt Viktor mit Stiefeln und abgeblendeter Lampe, ohne Seil, auf den Steg und nickt nach Westen. Geht Rowan mit, wandern sie bei Ebbe im Dunkeln über das Riff (der Mond geht an diesen Abenden erst später auf) unter dem Cliff Path; Viktor zeigt, dass die offizielle Karte das Riff hundert Meter falsch hat. Schweigen oder nach seiner Karte fragen bringt Vertrauen; „Who are you looking for?“ beendet den Gang früh.

## Festgelegt
- Nur mit `umb_rope_held` und `umb_wants_more`, ohne `viktor_trust`, Tag 9–14 außer 13, abends 19:30–21:00 in den Commons, höchstens einmal je Abend, nicht nach zweimal Hinterhergehen, nur an Abenden ohne Regen in den nächsten drei Stunden.
- „Not tonight.“ → Viktor geht allein (Angebot an einem späteren Abend erneut).
- Weg: unter Spectral Tower auf den Cliff Path, über Eisensprossen hinab aufs Riff. Viktor hält die amtliche Karte an die Lampe: etwa hundert Meter Abweichung. "They drew it from the boat. You can't draw a reef from a boat." → `viktor_x_reef_map`. Fall-Erzählung "The Sealstone Steps, fifty-nine" (vier Schwestern, der vierte Korb kam voll zurück).
- Schweigend mitgehen → +2, `umb_second_walk`. „Show me where your map has it right.“ → seine handgezeichnete Karte, "Nobody's asked to see it." +2, `umb_second_walk`. „Who are you looking for, Viktor?“ → "Tide's turning." −1, Fehltritt (`vars.umb_trust_extra` +2), `umb_walk_early`; früher Rückweg, Viktor biegt zum Zeltplatz ab; Hinterhergehen → "Don't." `umb_followed` +1, −2.
- Vollständiger Gang zählt als zweite Unternehmung; Vertrauensprüfung. Steht `viktor_trust`: "Twice now. … <Tag>. Dusk. The falls. The ledge over the water." → `umb_journal_invite`, `vars.umb_journal_day` (nächster Tag; im Handgelenk-Fall frühestens Tag 20; nie Tag 13 oder 20).
- Zurück 23:40 ("twenty to twelve"), direkt Schlaf.

## Ton
Stille Nachtwanderung, fast meditativ; das Glück liegt im Nicht-Reden. Viktor trägt durch Gesten.

## Offene Fäden
- Einladung zum Tagebuch (`umb_journal`).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~577 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_second_walk` — 57-arc1-rope.js:767 · ~577 Wörter

**Auslöser:**
- Ereignis `umb_second_walk` → `umb_second_walk` 19:30–21:00, wiederholbar

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `viktor_trust` ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- Auswahl
  - „Go with him.“
  - „Not tonight.“
- Auswahl
  - „Walk on beside him. Say nothing.“ → Affection viktor +2 (Walked the reef without talking); +umb_second_walk
  - „"Show me where your map has it right."“ → Affection viktor +2 (Asked to see the route); +umb_second_walk
  - „"Who are you looking for, Viktor?"“ → Affection viktor -1 (Asked who I'm looking for); umb_misstep ; +umb_walk_early
- Auswahl [wenn !!(s.flags || {})[k]]
  - „Go home.“
  - „Follow him, at a distance.“ → Affection viktor -2 (Followed me)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt viktor_x_reef_map („On a night reef walk below the cliff path he showed that the official map has the reef ab…“)
- umb_trust  — wenn nicht !!(s.flags || {})[k]
- +umb_journal_invite — wenn nicht !!(s.flags || {})[k] › wenn !!(s.flags || {})[k]
- Notiz viktor: „Asked Rowan to the ledge over Tarleinn's Falls at dusk, after the reef walk.“ — wenn nicht !!(s.flags || {})[k] › wenn !!(s.flags || {})[k]
- umb_return 1420 — wenn nicht !!(s.flags || {})[k]

**Figuren (Anzahl Redezeilen):** viktor (9)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_second_walk` → Logik in 57-arc1-rope.js
- `umb_walk_early` → Logik in 57-arc1-rope.js
- `umb_journal_invite` → Logik in 55d-week2-events.js, Logik in 57-arc1-rope.js
<!-- GEN:END -->
