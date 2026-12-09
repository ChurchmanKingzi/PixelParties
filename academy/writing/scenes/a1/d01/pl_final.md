---
id: pl_final
title: Rangkarten
day: 1
time: "15:52"
block: Placement-Nachmittag
strand: spine
duty: mandatory
thread: placement
covers: [pl_final]
status: ok
---

# Rangkarten

## Kurzfassung
Als der letzte Tisch fertig ist, teilt Zeynep die Rangkarten aus. Rowan bekommt seinen vorläufigen Ladder-Rang und eine Belohnung nach Bilanz, hört von Lilia Mann und dem Ladder-Start morgen früh, und der Nachmittag endet.

## Festgelegt
- Läuft auf jedem Pfad. Ist Rowan nicht bei den Domes, holt Tomi ihn („You've got a NUMBER!“).
- Letztes Ergebnis: „Park, one. Fullington, nothing.“ (Jun-ho Park und Teobalt Fullington).
- Rang aus dem Siegpfad (`PL_RANKS`): Karte „PROVISIONAL — RANK n OF …“ (Rowan landet zwischen 108 und 143; die First-Years bilden den Block 107–144). Setzt `placement_wins`, `ladder`, `placement_done`, `pl_phase` = done. Hana: „Ranking is a measurement, not a verdict.“
- Belohnung: 3–0 zwei Booster und eine „Gathering Storm“ im Hartplastik („Not prize print.“; vier gingen 3–0, das Mädchen aus dem Tower (Georgie) hat den besten Tiebreak und hat sich bei allen dreien entschuldigt); 2–1 ein Booster; 1–2 15 Smug Coins („lunch money“); 0–3 eine Resuscitation Potion („The joke is the council's. The rare is yours.“; nur ein Name unter Rowans: Marit).
- Zeynep: „The board takes the first year tomorrow at quarter to eight“, Ranked Games, zwanzig Plätze nach oben und unten, gedruckte Liste jeden Montag. Platz 1: **Lilia Mann**, zwei Jahre in Folge, Battle-Team-Kapitänin, spielt am Wochenende gegen Profis.
- Rox macht einen kleinen Strich auf ihrem Klemmbrett. Rana hat ihr letztes Spiel gewonnen (1–2 bzw. 2–1). Hana faltet die Richterstühle allein, linkshändig.
- Abendessen um sechs bei Mama Odalys; bis dahin hat Rowan frei.

## Ton
Erleichterung und Ernüchterung zugleich („Congratulations, you exist. On paper.“). Das Ende wie nach einer Prüfung: alles auf einmal.

## Offene Fäden
- Ladder-Start Tag 2, 07:45.
- Lilia Mann als fernes Ziel.
- Rox' Notiz über Rowan.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~636 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `pl_final` — 47-placement-afternoon.js:2175 · ~636 Wörter

**Auslöser:**
- Ereignis `pl_final` → `pl_final`, Tag 1

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- $ladder ← (Motor/Hülle oder nie gesetzt)
- $pl_phase ← (Motor/Hülle oder nie gesetzt)
- $placement_wins ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt hana_x_measurement („She calls a ranking a measurement, not a verdict.“)
- zeynep, hana, rox bezeugen rowan_x_placement_record („How Rowan did in the placements (his record and provisional rank).“)
- Rowan erfährt georgie_x_placement („She went 3–0 in the placements.“) — wenn PW(s) === 3
- Rowan erfährt marit_x_placement („She went 0–3 in the placements.“) — wenn PW(s) === 0
- Notiz lilia: „Number one on the Academy ladder for two years running, and captain of the Battle Team. P…“
- Rowan erfährt lilia_x_number_one („She has been number one on the Academy ladder two years running.“), lilia_x_captain („She captains the Battle Team.“), lilia_x_pro_league („She plays in the Kaboom Pro League at weekends, as a student.“)
- Notiz zeynep: „The ladder's registrar: stamps every ranked result. Handed you your placement card.“
- Rowan erfährt zeynep_1 („She is the ladder registrar: every ranked result on the island is signed at her table and…“)
- +placement_done
- Rowan erfährt rana_x_placement („In the placements she lost to Inya and beat Tomi; her record turned on her first game, ag…“) — wenn s.duels["placement_rana"] === "won"
- Rowan erfährt rana_x_placement („In the placements she lost to Inya and beat Tomi; her record turned on her first game, ag…“) — wenn s.duels["placement_rana"] !== "won"
- Rowan erfährt hana_3 („She wears a brace on her right wrist and shuffles left-handed.“)

**Figuren (Anzahl Redezeilen):** zeynep (11), hana (1), tomi (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `georgie_x_placement` („She went 3–0 in the placements.“) → Freetime pippa
- weiß `lilia_x_number_one` („She has been number one on the Academy ladder two years running.“) → Freetime saoirse
- weiß `lilia_x_captain` („She captains the Battle Team.“) → Freetime willas
- `placement_done` → `placement_call` (Tag 1, „Aufruf und Runde 1 gegen Rana“), `meet_ed` (Tag 1, „Ed – an der Reling hängend, auf der Palme“), `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“), `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“), `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“), `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“), +17
- weiß `rana_x_placement` („In the placements she lost to Inya and beat Tomi; her record turned o…“) → Freetime rana
<!-- GEN:END -->
