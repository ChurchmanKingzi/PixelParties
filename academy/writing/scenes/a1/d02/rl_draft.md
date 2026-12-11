---
id: rl_draft
title: Rallye-Station Draft im Sleeve & Binder
day: 2
time: 
block: Rallye
strand: spine
duty: optional
thread: rally
covers: [rl_draft]
status: ok
---

# Rallye-Station Draft im Sleeve & Binder

## Kurzfassung
In Dex' Kartenladen draftet Rowan mit Victoria, Ashton und Mika drei Packs. Er baut ein Deck daraus und spielt genau eine Partie gegen Mika. Ein Sieg bringt die violette Murmel und alle gedrafteten Karten für die eigene Sammlung. Eine Niederlage schließt die Station für das Team.

## Festgelegt
- Dex, Ladeninhaber (`met_dex`), und Mika Tanabe, sonst Judge (`met_mika`): „One. Not best of three.“
- Regeln: ein Pod zu viert, drei Packs à 16 Karten, sechzig Karten bauen; Abilities sind frei.
- Sieg: violette Murmel. Die gedrafteten Karten wandern in Rowans Sammlung, nicht ins Rallye-Deck („Binder, not rally deck“). Dazu eine Karte für die Rallye-Box.
- Niederlage: Die Station ist gesperrt, und es gibt +15 Minuten.
- Ein unfertiges Sitting wird neu ausgeteilt und zählt nicht.

## Ton
Heitere Stadt-Komödie mit vielen kurzen Gastauftritten. Victoria (wörtlich, ernst, „with purpose“) und Ashton (Charme, Selbstironie, „old thing“) kommentieren jede Station als Doppelpack.

## Offene Fäden
- Dex' Freitags-Draft im Sleeve & Binder.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~921 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `rl_draft` — 97a-rally-shop.js:279 · ~921 Wörter

**Auslöser:**
- Platz `card_shop` (dex) → `rl_draft`
- Platz `card_shop` (mika) → `rl_draft`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- „One attempt only. Lose against Mika and this station is gone for your team.“ [wenn nicht RL.has(s, "draft") › wenn nicht RL.failed(s, "draft") › wenn nicht !DRAFT_ON(s…]
  - „Sit down. One sitting, one game.“
  - „Not yet.“
- „Dex fans three cards across the counter. One goes into your rally box.“ [wenn nicht RL.has(s, "draft") › wenn nicht RL.failed(s, "draft") › wenn nicht !DRAFT_ON(s…]
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])
  - „Take a card“ (nur wenn !!(st(s).offer || [])[i])

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- lernt dex kennen (Dex) — wenn nicht RL.has(s, "draft") › wenn nicht RL.failed(s, "draft") › wenn nicht !DRAFT_ON(s) › wenn nicht ["dra…
- lernt mika kennen (Mika Tanabe) — wenn nicht RL.has(s, "draft") › wenn nicht RL.failed(s, "draft") › wenn nicht !DRAFT_ON(s) › wenn nicht ["dra…

**Figuren (Anzahl Redezeilen):** dex (21), mika (9), ashton (4), victoria (4)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
