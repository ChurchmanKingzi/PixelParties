---
id: q_victoria_start
title: The Whole Truth – Die Vorladung
day: 10-84
time: "14:15"
block: Nachmittag / Quad (campus_core)
strand: side
duty: skippable
thread: quest-victoria
covers: [q_victoria_start, q_victoria_menu]
status: neu
---

# The Whole Truth – Die Vorladung

## Kurzfassung
Victoria kommt über den Quad und sagt die Vorladung ihrer Schwester Wort für Wort auf: Ophelia hat in der Nacht nach dem Clip alle 61 Folgen von „The Top Deck“ gelöscht, Anhörung im Büro der Kanzlerin, Ausschluss angedroht. Victoria will aussagen: „She has looked after me for eight years. It is my turn.“ Sie bittet Rowan herauszufinden, wie eine Anhörung geht.

## Festgelegt
- Start: Werktag Mo–Do, Tag 10–84, 14:15–16:45, Rowan auf dem Quad; nicht an Sperrtagen (Cup, Sturm, Tür-Nacht, Versammlung, Tryouts, Brants Fall, Zwischenprüfungen, Night of Masks, Tafel), nicht nach einer Story-Nacht (15/17/22/25), nicht Tag 18.
- Termine (PLAN_DAYS): Anhörung H (Di–Fr, d0+6…d0+13, Tag davor Werktag) 16:00; Antragsfrist M (letzter Werktag ≤ H−2) 17:00; eigene Fragen bis H−1 17:00; Frager N1–N3 an Werktagen vor H−1.
- Lage: Am Abend vor d0 um 21:08 lief im Gemeinschaftsraum der alte Clip (letzter Frühling, Tag der offenen Tür, 30 Sekunden Victorias Kommentar zum Moonlight Butterfly), neu hochgeladen auf fremdem Konto; erst einer, dann vier machten ihre Stimme nach. Ophelia lieh sich um 22:40 Cas' Studioschlüssel („parasol“; ohne Cas: Victorias Schlüssel vom Haken), ging um 23:52 hinunter, war um 0:26 zurück.
- Zeiten des Tages d0: Bex verkündet die Löschung um 07:04 in der Mess (auf einem Stuhl stehend; sie sendet nicht morgens). Victoria liest die Vorladung in der Mittagspause um 12:10 (sie hat bis 14:00 Unterricht), Ophelia kommt um 12:15 ihre Bücher holen: „Leave it. It's mine to carry.“ und geht elf Minuten zu früh zum Unterricht (12:30).
- Ohne Mr. Abernathy (`cas_hollowed`): Victoria sah nur ihren eigenen Schlüssel zum Kommentarpult am Morgen verkehrt herum am Haken hängen. Sonst nennt sie ihn hier schon (`q_victoria_k_cas`: Gesprächsoption bei Cas offen). Kennt Rowan `ophelia_x_kessler_list`, weiß er schon von einer Liste (Rowans Fragen R_LIST/R_KNEW frei).
- Victoria sitzt bis zur Anhörung werktags 14–17 auf ihrer Bank am Quad (am Tag H nur bis 15:15).
- Die Vorladung nennt die Löschnacht mit Wochentag und Schultag („on the night of Sunday, the thirty-fifth day of term“, ausgeschrieben).
- „Ophelia should hear it from you.“: Victoria sagt es ihr an der dritten Säule (vor 14:04 warten beide bis 14:04, die Uhr springt mit) bzw. im Krankensaal; Ophelia geht danach zurück an ihren Platz.
- Archiv (`STORY.archive.wipe`) und Fragenliste (`STORY.hearing.start`) beginnen hier.

## Ton
Ruhig, exakt, Zahlen statt Gefühle. Victoria ohne Zusammenziehungen; Rowan spürt, wie viel es sie kostet, zu bitten.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~783 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_victoria_start` — 71-q-victoria.js:219 · ~772 Wörter
- `q_victoria_menu` — 71-q-victoria.js:1061 · ~11 Wörter

**Auslöser:**
- Ereignis `ev_q_victoria_start` → `q_victoria_start` 14:15–16:45
- aufgerufen von `talkw_victoria_post_placement` in Freetime victoria
- aufgerufen von `talkw_victoria_evening1` in Freetime victoria
- aufgerufen von `talkw_victoria_day2` in Freetime victoria
- aufgerufen von `talkw_victoria_day2@cafeteria` in Freetime victoria
- aufgerufen von `talkw_victoria_day2@boutique` in Freetime victoria
- aufgerufen von `talkw_victoria_classes` in Freetime victoria
- aufgerufen von `talkw_victoria_club_fair` in Freetime victoria
- aufgerufen von `talkw_victoria_bonfire` in Freetime victoria
- aufgerufen von `talkw_victoria_town` in Freetime victoria
- aufgerufen von `talkw_victoria_beach` in Freetime victoria
- aufgerufen von `talkw_victoria_week2` in Freetime victoria
- aufgerufen von `talkw_eve_victoria_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_victoria_evening1` in Freetime eve
- aufgerufen von `talkw_eve_victoria_day2` in Freetime eve
- aufgerufen von `talkw_eve_victoria_classes` in Freetime eve
- aufgerufen von `talkw_eve_victoria_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_victoria_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_victoria_town` in Freetime eve
- aufgerufen von `talkw_eve_victoria_beach` in Freetime eve
- aufgerufen von `talkw_eve_victoria_week2` in Freetime eve

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `q_victoria_k_cas` ← (Motor/Hülle oder nie gesetzt)
- weiß `ophelia_x_kessler_list` („She keeps a dated list on Brant Kessler: three entries, the first for…“) ← `q_victoria_list` (Tag 11–90, „The Whole Truth – Die Fragen und die Probe“) [wenn !!c(s) && (typeof w === "function" ? !!w(s) : cmpCond(s, w))]; Freetime ophelia [wenn nicht !s.flags["met_" + id] › wenn nicht !!s.flags[seen]]

**Entscheidungen des Spielers:**
- `q_victoria_start` Auswahl
  - „"Ophelia wiped Bex's archive?"“
  - „Wait for the rest.“
- `q_victoria_start` Auswahl
  - „"Have you talked to her?"“ → Rowan erfährt ophelia_x_q_carry („When anyone asks her why she did something for Victoria, she says: 'Leave it. It's mine t…“)
  - „"What do you want to do?"“ → Affection victoria +2 (Asked what I wanted)
  - „"Does Ophelia know you saw it?"“
- `q_victoria_start` Auswahl
  - „"I'll find out how it works."“ → Affection victoria +1 (Said he would find out)
  - „"Ophelia won't want you there."“
  - „"Are you sure? It'll be loud in there."“
- `q_victoria_menu` Auswahl
  - „"There's a way for you to give evidence."“ (nur wenn RUN(s) && RULES(s) && !MOTION(s) && VS(s, "side") !== "ophelia" && (s.day < D(s, "M") || (s.day === D(s, "M") && s.minu…)
  - „"Who was holding the telephone?"“ (nur wenn PRE_H(s) && NFq("c_phone")(s))
  - „"What are the panel's questions?"“ (nur wenn PRE_H(s) && LIST_OUT(s) && NFq("list_heard")(s))
  - „"Let's practice. I'll ask, you answer."“ (nur wenn PRE_H(s) && LIST_OUT(s) && Fq("list_heard")(s))
  - „"Bex wants an interview with you."“ (nur wenn PRE_H(s) && !!VS(s, "deal") && NFq("deal_on")(s))
  - „"Ophelia should hear it from you."“ (nur wenn PRE_H(s) && VS(s, "side") !== "ophelia" && NFq("told")(s) && NFq("oph_asked")(s) && UP("ophelia")(s) && (HIDDEN(s) ? MA…)
  - „"I have to tell you something about Ophelia."“ (nur wenn PRE_H(s) && VS(s, "side") === "ophelia" && NFq("broke")(s))
  - „"What will you do if people ask you about it?"“ (nur wenn PRE_H(s) && !D(s, "hidden"))
  - „"Could you leave the list out?"“ (nur wenn PRE_H(s) && KNOWS_LIST(s) && NFq("omit")(s))
  - „"That's all for now."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- varchive_wipe  (`q_victoria_start`)
- Rowan erfährt victoria_x_q_summons („She read the summons for her sister's hearing because it lay face up, and can say it back…“), victoria_x_q_my_turn („About Ophelia's hearing: 'She has looked after me for eight years. It is my turn.'“), ophelia_x_q_deleted („After an old clip of Victoria was played in the Rare Hall common room, she let herself in…“) (`q_victoria_start`)
- Notiz victoria: „Her sister Ophelia deleted Bex's whole stream archive after somebody played an old clip o…“ (`q_victoria_start`)

**Figuren (Anzahl Redezeilen):** victoria (19)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
