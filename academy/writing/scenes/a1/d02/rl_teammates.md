---
id: rl_teammates
title: Begegnungen mit den anderen Rallye-Teams
day: 2
time: 
block: Rallye
strand: spine
duty: optional
thread: rally
covers: [rl_tm_inya, rl_tm_gideon, rl_tm_magnus, rl_tm_georgie, rl_tm_jessica, rl_tm_branden, rl_tm_fiona, rl_tm_tobias, rl_tm_sammy]
status: ok
---

# Begegnungen mit den anderen Rallye-Teams

## Kurzfassung
Unterwegs trifft Rowan die anderen Teams. Fünf Rivalen ziehen mit der Uhr durch die Stadt und haben eigene Szenen mit Sticheleien, Tipps zu Stationen und Kommentaren zur Auktion: Gulls, Eels, Marlins, Crabs und Oysters. Vier weitere Teams stehen fest und haben je eine kurze Szene.

## Festgelegt
- **Gulls (`rl_tm_inya`):**
  - Inya: „Herrings. … Rude.“ Sie bezieht sich auf das Fährduell: `rowan_beat_inya` → „Then we're even for the ferry“, `rowan_lost_to_inya` → „Then it's two“.
  - Eberhart verbeugt sich, Anni rügt Ashton nach „Section four of the harbor bylaws“.
- **Eels (`rl_tm_gideon`):**
  - Gideon: „The Wildcard and his Herrings. How resourceful.“ Zu Ashton: „You play better than you let people see.“
  - Livvie schätzt das Rallye-Deck auf vier SC beim Pfandleiher.
  - Noor zitiert „Regulation seven“ und überlässt Rowan einen Token aus dem Rinnstein (`rl_noor_tok`).
- **Marlins (`rl_tm_magnus`):**
  - Magnus' Modell sagt „Herrings sixth“ voraus.
  - Ashton lädt Sunny für Samstag zum Abendessen ein, und sie sagt zu („You're buying“, `ashton_x_asked_sunny`). Victoria: „Mr. Beaumont-Lyle has gone pink.“
  - Baylee gibt Rowan einen Token (`rl_bay_tok`).
- **Crabs (`rl_tm_georgie`):** Marit erzählt die Lage laut nach, Freya sagt „Good jaw, Vance. Shame about the deck.“, und Georgie stellt ihren Plüschdrachen Ember vor.
- **Oysters (`rl_tm_jessica`):**
  - Jessica und Ashton begegnen sich steif-höflich.
  - Nathan: „Oysters make PEARLS! What do Herrings make?“
  - Pippa entschuldigt sich bei Victoria: „Your card said four o'clock … I didn't know about Herrings.“
- Je nach Stand der Rallye geben die Rivalen Stationstipps; ab der dritten Murmel kommentieren sie die Auktion.
- **Feste Teams:**
  - Sprats: Branden sagt, die Kinder an der Hafenmauer seien neun; Trixie: „They're ten.“
  - Squids: Fiona, Ed und Teobalt.
  - Groupers: Tobias und Hedda, Rafa hat eine Bäckerei gefunden.
  - Anchovies: Sammy und Leona. Leona: „Somebody always gets one small thing wrong.“
- Flags `rl_tm_<team>` für das erste Treffen.

## Ton
Heitere Stadt-Komödie mit vielen kurzen Gastauftritten. Victoria (wörtlich, ernst, „with purpose“) und Ashton (Charme, Selbstironie, „old thing“) kommentieren jede Station als Doppelpack.

## Offene Fäden
- Ashtons Abendessen mit Sunny am Samstag.
- Gideons Notizbuch über Rowan und Ashton.
- Inyas offene Rechnung vom Fährduell.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (9, zusammen ~2238 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `rl_tm_inya` — 97t-rally-teams.js:483 · ~374 Wörter
- `rl_tm_gideon` — 97t-rally-teams.js:516 · ~578 Wörter
- `rl_tm_magnus` — 97t-rally-teams.js:557 · ~462 Wörter
- `rl_tm_georgie` — 97t-rally-teams.js:596 · ~352 Wörter
- `rl_tm_jessica` — 97t-rally-teams.js:624 · ~304 Wörter
- `rl_tm_branden` — 97t-rally-teams.js · ~49 Wörter
- `rl_tm_fiona` — 97t-rally-teams.js · ~41 Wörter
- `rl_tm_tobias` — 97t-rally-teams.js · ~20 Wörter
- `rl_tm_sammy` — 97t-rally-teams.js · ~58 Wörter

**Auslöser:**
- Platz `card_shop` (inya) → `rl_tm_inya`
- Platz `card_shop` (eberhart) → `rl_tm_inya`
- Platz `card_shop` (anni) → `rl_tm_inya`
- Platz `fish_market` (inya) → `rl_tm_inya`
- Platz `fish_market` (eberhart) → `rl_tm_inya`
- Platz `fish_market` (anni) → `rl_tm_inya`
- Platz `harbor` (inya) → `rl_tm_inya`
- Platz `harbor` (eberhart) → `rl_tm_inya`
- Platz `harbor` (anni) → `rl_tm_inya`
- Platz `w_well_court` (inya) → `rl_tm_inya`
- Platz `w_well_court` (eberhart) → `rl_tm_inya`
- Platz `w_well_court` (anni) → `rl_tm_inya`
- Platz `card_shop` (gideon) → `rl_tm_gideon`
- Platz `card_shop` (livvie) → `rl_tm_gideon`
- Platz `card_shop` (noor) → `rl_tm_gideon`
- Platz `fish_market` (gideon) → `rl_tm_gideon`
- Platz `fish_market` (livvie) → `rl_tm_gideon`
- Platz `fish_market` (noor) → `rl_tm_gideon`
- Platz `w_market` (gideon) → `rl_tm_gideon`
- Platz `w_market` (livvie) → `rl_tm_gideon`
- Platz `w_market` (noor) → `rl_tm_gideon`
- Platz `w_well_court` (gideon) → `rl_tm_gideon`
- Platz `w_well_court` (livvie) → `rl_tm_gideon`
- Platz `w_well_court` (noor) → `rl_tm_gideon`
- Platz `arcade` (magnus) → `rl_tm_magnus`
- … und 47 weitere

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `rowan_beat_inya` ← `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved) › Sieg]
- `rowan_lost_to_inya` ← `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved) › Niederlage]
- `or_magnus_ranked` ← `or_magnus` (Tag 2, „Magnus fordert das erste Ranked-Duell“) [wenn nicht !f(s) › wenn nicht !INRANGE(s) › wenn nicht !s.flags[k] › …]

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- lernt eberhart kennen (Eberhart von Düsterwald) — wenn FIRST("inya")(s) && !MT(s, "eberhart") (`rl_tm_inya`)
- lernt anni kennen (Anneliese "Anni" Brandt) — wenn FIRST("inya")(s) && !MT(s, "anni") (`rl_tm_inya`)
- +rl_tm_inya (`rl_tm_inya`)
- lernt gideon kennen (Gideon Pryce) — wenn FIRST("gideon")(s) && !MT(s, "gideon") (`rl_tm_gideon`)
- lernt livvie kennen (Olivia "Livvie" Thana) — wenn FIRST("gideon")(s) && !MT(s, "livvie") (`rl_tm_gideon`)
- lernt noor kennen (Noor Al-Sayed) — wenn FIRST("gideon")(s) && !MT(s, "noor") (`rl_tm_gideon`)
- $rl_noor_tok = 1 — wenn !(s.vars || {}).rl_noor_tok (`rl_tm_gideon`)
- +rl_tm_gideon (`rl_tm_gideon`)
- lernt magnus kennen (Magnus Prospero) — wenn FIRST("magnus")(s) && !MT(s, "magnus") (`rl_tm_magnus`)
- lernt sunny kennen (Sunniva "Sunny" Aldane) — wenn FIRST("magnus")(s) && !MT(s, "sunny") (`rl_tm_magnus`)
- Rowan erfährt ashton_x_asked_sunny („On day 2 he asked Sunny, the Rare Hall lifeguard who laughed at his rose, to dinner.“) — wenn !T_(k)(s) (`rl_tm_magnus`)
- $rl_bay_tok = 1 — wenn !(s.vars || {}).rl_bay_tok (`rl_tm_magnus`)
- +rl_tm_magnus (`rl_tm_magnus`)
- lernt marit kennen (Marit Solberg) — wenn FIRST("georgie")(s) && !MT(s, "marit") (`rl_tm_georgie`)
- lernt freya kennen (Freya Nordlicht) — wenn FIRST("georgie")(s) && !MT(s, "freya") (`rl_tm_georgie`)
- lernt georgie kennen (Georgie Santa) — wenn FIRST("georgie")(s) && !MT(s, "georgie") (`rl_tm_georgie`)
- +rl_tm_georgie (`rl_tm_georgie`)
- +rl_tm_jessica (`rl_tm_jessica`)

**Figuren (Anzahl Redezeilen):** magnus (12), inya (11), livvie (8), ashton (6), gideon (6), noor (6), freya (5), jessica (5), baylee (4), sunny (4), victoria (4), georgie (4), anni (3), marit (3), nathan (3), branden (3), eberhart (2), pippa (2), trixie (1), fiona (1), teobalt (1), hedda (1), tobias (1), leona (1), sammy (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `ashton_x_asked_sunny` („On day 2 he asked Sunny, the Rare Hall lifeguard who laughed at his r…“) → Freetime noor
<!-- GEN:END -->
