---
id: umb_inquest
title: Die Leichenschau am Tischende
day: 3-19
time: "19:30"
block: Bewegung II „Rope“
strand: main
duty: optional
thread: umbra
covers: [umb_inquest]
status: ok
---

# Die Leichenschau am Tischende

## Kurzfassung
Nach dem Abendessen sitzen Viktor und Leona am Ende von Mamas langer Tafel, ein Salzstreuer zwischen ihnen wie eine Schachuhr: Er erzählt alte ungelöste Fälle, flach wie ein Wetterbericht, sie zerlegt sie nach Knox' Regeln. Rowan kann den Fall Umbra House öffentlich auf den Tisch legen (Leona ertappt Viktor dabei, einen Fall falsch zu erzählen), ihn Viktor später unter vier Augen sagen, einen anderen Fall bringen oder zuhören.

## Festgelegt
- Termin: Mo/Mi/Fr, Tag 3–19 außer 5, 8, 10, 18 (also Tag 3, 12, 15, 17, 19), 19:30–21:00 in Mamas Küche. Die Reihe nennt es bald „the inquest“.
- Erster Besuch: Pennick Strand (eine Fußspur hinaus, keine zurück) und Knox' zehnte Regel (Zwillinge) → `met_leona`, `met_viktor` (Viktor Hale), `leona_x_viktor_cases`. Später: Dunmarrick lock '52 (Geisterkahn, warmer Kessel; Knox' zweite Regel: nichts Übernatürliches) oder Wexley harbor clocks '79.
- Umbra-Fall öffentlich (wenn Rowan das Haus gesehen hat): Rowan nennt gerades Dach/lotrechte Wände/Gerüst zum Streichen, Baylees "damage sags" und/oder das zerschnittene Jahrbuch. Leona: "A building closed for damage that shows none, and opened again with a paintbrush. … Knox would call that a clue the reader was meant to see." Viktor erzählt schnell "The Harrowdale schoolhouse. Seventy-one" (Schaden wartet manchmal); Leona: "That isn't how the Harrowdale case goes. You told it right last week." (vor Tag 8: "the first time") Viktor wäscht seine Tasse ab und geht. → `umb_inquest_public`, `leona_x_noticed_viktor_lie`, leona +1, viktor −1 (mit Vertrauen) bzw. −2 und Fehltritt (ohne). Leona weiß nun von Rowans Zaunbefund.
- Unter vier Augen (mit `umb_rope_held`): auf den Stufen von Bungalow 5 → "I've seen it. … Not at the table. Good." +1, `umb_inquest_private`, Vertrauensprüfung.
- Anderer Fall (`umb_inquest_other`): Leonas elf Notausgänge (nur wenn bekannt; "You remembered.") oder die Turmuhr, die jeden Sonntag zurückgestellt wird ("That's maintenance." – "It's a case if somebody wanted it fast."). Zuhören → leona +1.
- Leona ist laut Kanon Feldagentin; hier nur Krimi-Liebhaberin, nichts andeuten.

## Ton
Ruhige Tischkomödie zweier Exzentriker; Leonas milde Präzision gegen Viktors Wetterbericht-Stimme. Der öffentliche Umbra-Fall kippt sie in eine stille Peinlichkeit.

## Offene Fäden
- Leona hat Viktor bei einer Lüge ertappt (`leona_x_noticed_viktor_lie`) – sie wird es nicht vergessen.
- Viktor will Leona nicht im Fall haben ("She'd make it a case.").

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~768 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_inquest` — 57-arc1-rope.js:962 · ~768 Wörter

**Auslöser:**
- Platz `commons_kitchen` (leona) → `umb_inquest`
- Platz `commons_kitchen` (viktor) → `umb_inquest`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `umb_fence_leona` ← `umb_fence` (Tag 4–26, „Am Zaun von Umbra House“) [wenn nicht !!(s.flags || {})[k] › wenn (s.vars || {}).umb_with === id]; `umb_fence` (Tag 4–26, „Am Zaun von Umbra House“) [wenn !!(s.flags || {})[k] › wenn (s.vars || {}).umb_with === id]
- `umb_fence_seen` ← `umb_fence` (Tag 4–26, „Am Zaun von Umbra House“) [wenn nicht !!(s.flags || {})[k]]
- `umb_rope_held` ← `umb_gorge` (Tag 8, „Nacht an der Hängebrücke“)
- `umb_yearbook_seen` ← `umb_yearbook` (Tag 4–26, „Jahrbuch Band drei und der Courier“)
- `viktor_trust` ← (Motor/Hülle oder nie gesetzt)
- weiß `baylee_x_roof_straight` („He looked at Umbra House from the Quad and said the roof was straight…“) ← `or_umbra` (Tag 2, „Der Blick auf Umbra House am Ende der Quad-Runde“)
- weiß `leona_x_fire_exits` („On the orientation tour she counted eleven fire exits in the Lecture …“) ← `or_tour_stations` (Tag 2, „Die Commons-Tour mit Tavita von Brunnen bis Tor“)

**Entscheidungen des Spielers:**
- Auswahl [wenn nicht V(s, "umb_inq_day") === s.day]
  - „Put the Umbra House case on the table.“ (nur wenn f.every(g => g(s))) → Rowan erfährt leona_x_noticed_viktor_lie („At the inquest table she caught Viktor telling the Harrowdale case wrong, on purpose, the…“); Affection leona +1 (Brought a real case); +umb_inquest_public; Notiz leona: „At the inquest table she caught Viktor tellin…
  - „Bring another case.“
  - „Keep the Umbra House thing for Viktor. Later, on his porch.“ (nur wenn f.every(g => g(s))) → Affection viktor +1 (Told me privately, not at the table); +umb_inquest_private; umb_trust
  - „Just listen.“ → Affection leona +1 (Listened properly)
- Auswahl [wenn nicht V(s, "umb_inq_day") === s.day › Option „Bring another case.“]
  - „"Eleven fire exits in the Lecture Hall building. The plan by the door says nine."“ (nur wenn KNOWS(s, "leona_x_fire_exits")) → Affection leona +1 (Remembered my eleven exits); Affection viktor +1 (Brought a real one); +umb_inquest_other
  - „"The clock tower runs fast all week. Somebody sets it back every Sunday morning."“ → Affection leona +1 (Brought a small real puzzle); Affection viktor +1 (Brought a real one); +umb_inquest_other
  - „"Actually, I'll listen this time."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- lernt leona kennen (Leona) — wenn nicht V(s, "umb_inq_day") === s.day › wenn nicht V(s, "umb_inq_n") > 1
- lernt viktor kennen (Viktor Hale) — wenn nicht V(s, "umb_inq_day") === s.day › wenn nicht V(s, "umb_inq_n") > 1
- Rowan erfährt leona_x_viktor_cases („Viktor tells her real cases; she tells him which of Knox's rules each one breaks, and the…“) — wenn nicht V(s, "umb_inq_day") === s.day › wenn nicht V(s, "umb_inq_n") > 1

**Figuren (Anzahl Redezeilen):** leona (11), viktor (8)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
