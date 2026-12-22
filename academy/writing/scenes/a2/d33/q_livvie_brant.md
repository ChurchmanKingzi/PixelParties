---
id: q_livvie_brant
title: Two Columns II – Brants Rolle
day: 33-54
time: "15:00"
block: Nachmittag / Duel Terraces
strand: side
duty: skippable
thread: quest-livvie
covers: [q_livvie_brant, q_livvie_prize, q_livvie_lost_mood, q_livvie_brant_mood, q_livvie_quiet_mood]
status: neu
---

# Two Columns II – Brants Rolle

## Kurzfassung
An Livvies Unranked-Tischen auf den Terraces wirft Brant Kessler eine Rolle Coins auf ihr Scoresheet: „Eight hundred. You call my games my way till end of term. And you say thank you. Out loud.“ Livvie schiebt sie genau so weit zurück, wie sie gekommen ist: „No.“ Rowan hält sich heraus oder fordert Brant laut nach der Charter; Lucas Brennan ist Zeuge. Livvie: „Prize money's not a gift. It's a result.“ Gewinnt Rowan, zählt am Abend um neun Gideon Pryce die 800 am Tor der Rare Hall ab und schreibt einen dritten Schuldschein auf Brants Namen (`q_livvie_prize`): „Mr. Kessler sends his regrets. He sends them through me.“ Verliert Rowan, nimmt Brant seinen Einsatz; Livvie sagt erst am nächsten Tag etwas (`q_livvie_lost_mood`): „You lost a card for me. That's going in the other column as well.“ Verpasst Rowan den Auftritt, erzählt Livvie ihn am nächsten Tag (`q_livvie_brant_mood`).

## Festgelegt
- Nur an den ersten zwei Werktagen ab Questtag 3 (bis Questtag 6; nicht gesperrt, nicht auf der Krankenstation), Lucas als Floor Judge, 15:00–17:40 während Livvies Dienst; entfällt bei `brant_hollowed` oder wenn Brant Wirt ist.
- Einsatz: Brants 800 gegen Rowans wertvollste übrige Karte (nie aus seinen Decks), ohne Karte hundert Coins. Duell `q_livvie_charter` gegen die Quest-Fassung `academy_brant_charter` (Brants „Pyre“ mit Chaorc-Kern, für die Charter verstärkt: Brants Gold geht in Artifacts — Pocket Catapult, Shield of Death, Shield of Life, Lifeforce Howitzer —, dazu Pyraga, Cavalry, Skeleton Mage; ohne Potions; O-246 entschieden „wie empfohlen“: Rowans Startdeck gewinnt CPU gegen CPU etwa 60 %, gemessen 75 von 120 am 18.12.2026; das Bibel-„Pyre“ bleibt unverändert), `mustWin: false`.
- Brant erinnert sich an den Charter-Weg aus Nathans Quest (`q_nathan_won`/`q_nathan_lost`, Rowan am Tisch oder auf Nathans Bank).
- Gewinn: Rowan bekommt 800 Coins und entscheidet im Gespräch mit Livvie, ob er sie ihr gibt („It's both, a gift and a result. Thank you.“). Flags `q_livvie_won`, `q_livvie_prize`, `gideon_brant_iou3`; ohne Gideon bringt Lucas das Geld.
- Verlust: `q_livvie_lost`, die Karte oder die Coins sind weg; Eintrag in der Spalte der Freundlichkeiten.
- „Stay out of it.“ (O-250): Var `q_livvie_stayed_day`; wer Livvie am selben Tag anspricht, bekommt einmal statt der gewöhnlichen Schicht-Begrüßung die stille Stimmung `q_livvie_quiet_mood` („Don't. … I'd sooner talk about something with a number in it.“ — „Every number is right, and none of them is eight hundred.“; Var `q_livvie_quiet_seen`).

## Ton
Brant laut, für drei Tische, lacht einen Takt zu früh. Livvie ein Wort, dann die Pfeife. Gideon höflich, ohne Eile, er verzählt sich nicht.

## Offene Fäden
- Gideons dritter Schuldschein auf Brant wird in Gideons Quest noch nicht gelesen (O-242).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (5, zusammen ~918 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_livvie_brant` — 71-q-livvie.js:247 · ~540 Wörter
- `q_livvie_prize` — 71-q-livvie.js:304 · ~244 Wörter
- `q_livvie_lost_mood` — 71-q-livvie.js:419 · ~45 Wörter
- `q_livvie_brant_mood` — 71-q-livvie.js:429 · ~46 Wörter
- `q_livvie_quiet_mood` — 71-q-livvie.js:439 · ~43 Wörter

**Auslöser:**
- Ereignis `ev_q_livvie_brant` → `q_livvie_brant` 15:00–17:40
- Ereignis `ev_q_livvie_prize` → `q_livvie_prize` 20:45–22:00
- aufgerufen von `talkw_gideon_post_placement` in Freetime gideon
- aufgerufen von `talkw_gideon_evening1` in Freetime gideon
- aufgerufen von `talkw_gideon_day2` in Freetime gideon
- aufgerufen von `talkw_gideon_day2@duel_terraces` in Freetime gideon
- aufgerufen von `talkw_gideon_day2@card_shop` in Freetime gideon
- aufgerufen von `talkw_gideon_day2@spectral_terrace` in Freetime gideon
- aufgerufen von `talkw_gideon_classes` in Freetime gideon
- aufgerufen von `talkw_gideon_club_fair` in Freetime gideon
- aufgerufen von `talkw_gideon_bonfire` in Freetime gideon
- aufgerufen von `talkw_gideon_town` in Freetime gideon
- aufgerufen von `talkw_gideon_town@card_shop` in Freetime gideon
- aufgerufen von `talkw_gideon_beach` in Freetime gideon
- aufgerufen von `talkw_gideon_week2` in Freetime gideon
- aufgerufen von `talkw_gideon_tod` in Freetime gideon
- aufgerufen von `talkw_lucas_post_placement` in Freetime lucas
- aufgerufen von `talkw_lucas_day2` in Freetime lucas
- aufgerufen von `talkw_lucas_classes` in Freetime lucas
- aufgerufen von `talkw_lucas_club_fair` in Freetime lucas
- aufgerufen von `talkw_lucas_bonfire` in Freetime lucas
- aufgerufen von `talkw_lucas_town` in Freetime lucas
- aufgerufen von `talkw_lucas_week2` in Freetime lucas
- aufgerufen von `talkw_lucas_tod` in Freetime lucas
- aufgerufen von `talkw_eve_lucas_post_placement` in Freetime eve
- … und 50 weitere

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- `q_livvie_brant` Auswahl
  - „Stay out of it.“ → set q_livvie_stayed_day; Notiz livvie: „Pushed Brant's roll of eight hundred back across the table in front of everyone: "No." No…“
  - „"Brant Kessler. I challenge you under the Charter."“ (nur wenn !!BEST(s) || (s.coins || 0) >= 100)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- lernt brant kennen (Brant Kessler) (`q_livvie_brant`)
- +q_livvie_brant_done (`q_livvie_brant`)
- set q_livvie_brant_day (`q_livvie_brant`)
- lernt lucas kennen (Lucas Brennan) (`q_livvie_brant`)
- +q_livvie_won — Sieg (`q_livvie_brant`)
- set q_livvie_payday — Sieg (`q_livvie_brant`)
- Affection livvie +2 (Played him for it) — Sieg (`q_livvie_brant`)
- Notiz livvie: „Watched you win the Charter Duel against Brant for his eight hundred. "Prize money's not …“ — Sieg (`q_livvie_brant`)
- +q_livvie_lost — Niederlage (`q_livvie_brant`)
- q_livvie_ante  — Niederlage (`q_livvie_brant`)
- Affection livvie +1 (Played him for it anyway) — Niederlage (`q_livvie_brant`)
- Notiz livvie: „Watched you lose a Charter Duel to Brant on her account. Said nothing at the table.“ — Niederlage (`q_livvie_brant`)
- +gideon_brant_iou3 — wenn nicht !f(s) (`q_livvie_prize`)
- Rowan erfährt gideon_x_q_brant_iou („He paid Brant Kessler's lost Charter stake of eight hundred coins at the Rare Hall gate a…“) — wenn nicht !f(s) (`q_livvie_prize`)
- Notiz gideon: „Counted Brant's eight hundred into your hands at the Rare Hall gate and wrote a third IOU…“ — wenn nicht !f(s) (`q_livvie_prize`)
- +q_livvie_prize (`q_livvie_prize`)
- lcol_kind (s) => { try { return PNAME(s); } catch (e) { return "Rowan"; } } (`q_livvie_lost_mood`)
- +q_livvie_lost_said (`q_livvie_lost_mood`)
- +q_livvie_brant_heard (`q_livvie_brant_mood`)
- set q_livvie_quiet_seen (`q_livvie_quiet_mood`)

**Figuren (Anzahl Redezeilen):** brant (15), livvie (6), lucas (2), gideon (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_livvie_brant_done` → Logik in 71-q-livvie.js
- `q_livvie_won` → Logik in 71-q-livvie.js
- `q_livvie_prize` → Logik in 71-q-livvie.js
- `q_livvie_brant_heard` → Logik in 71-q-livvie.js
<!-- GEN:END -->
