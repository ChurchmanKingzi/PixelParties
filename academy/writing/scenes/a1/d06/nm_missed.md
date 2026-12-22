---
id: nm_missed
title: Zu Fuß heim, Tavita am Pförtchen
day: 6
time: "21:31"
block: Night Market
strand: spine
duty: branch
thread: night-market
covers: [nm_missed]
status: ok
---

# Zu Fuß heim, Tavita am Pförtchen

## Kurzfassung
Rowan hat den letzten Karren verpasst und geht zu Fuß: die Hafenstraße oder den vermeintlich kürzeren Uferpfad (ein Schuh voll Meer). Das große Tor ist zu; Tavita lässt ihn mit der Laterne durch das kleine Tor, gibt keinen Zettel, verbraucht aber seine eine freie Warnung für den Heimweg allein im Dunkeln. Wer stattdessen Finnians Nachtkarren nimmt, behält die Warnung.

## Festgelegt
- Dritter Weg mit Island Pass und Fahrgeld: „Wave for Wilf's night cart“ (10 SC pro Kopf). Finnian Roe bringt Rowan ans Tor (`cart_finn_meet` beim ersten Mal, `cart_night_met`), Ankunft frühestens 22:04. Tavita öffnet das kleine Tor, freut sich über den Karren und zieht **keine** Warnung ab (`nm_gate_warned` und `rowan_x_missed_cart` bleiben aus).
- Nur auf dem Pfad ohne Karren (`nm_cart_home` fehlt, Rowan ab 21:31 in der Stadt). Setzt `nm_missed_done`, `nm_gate_warned`; Rowan weiß `rowan_x_missed_cart`, Tavita ebenso (TELL); Notiz bei Tavita. Ankunft frühestens 22:04, Tor zu, Türme dunkel.
- Hafenstraße: eine halbe Stunde, der Vulkan links, ein Lieferwagen hält nicht (35 Minuten). Uferpfad: Felsen, nasser Sand, eine Welle bis zu den Knien → `nm_shore_path`; Tavita: „The shore path. At night. On your own. … Don't.“
- Tavita (Head Proctor, Laternenabzeichen, Messing-Sturmlaterne) begrüßt mit „Have you eaten?“ (`tavita_x_have_you_eaten`). Unter dem Arm hat er Teobalts Abmeldebuch (Teobalt wartete nur bis zehn am Tor, `nm_fig_teobalt`): „Teobalt waited at the gate till ten. Then he gave me his book. … He counts. I'm the one who minds.“ Er hakt Rowan selbst ab. Keine Ausgangssperre (Spielgestalter 6.12.2026): „No slip for coming home late. You are grown.“ Aber: „that road alone at night? First one's free“ — und er merkt sich, wer seine schon hatte (`tavita_habit`, `tavita_2`). Kannte Rowan ihn noch nicht, stellt er sich vor: „Tavita. Head proctor. Big gate shuts at ten, the small door is mine.“ (`met_tavita`, Tavita Leota).
- „Thanks. It won't happen again.“ → Tavita +1, „Bed. Mama's kitchen is dark; she waited.“ (Rowan lernt `tavita_like_2`, „People who take a warning as a warning“). „Could you make an exception…?“ → „This is the exception. There is only ever one.“ Tavita −1, `tavita_dislike_5`.
- Rowans freie Warnung bei Tavita ist damit verbraucht (Faktentext `rowan_x_missed_cart`, nennt mit `nm_shore_path` den Uferpfad). Keine Suppe mehr an diesem Abend.

## Ton
Erst einsam und ein wenig unheimlich, dann ruhig-väterlich: Tavita trägt die Szene mit wenigen, sehr sanften Sätzen, „very gently, which is worse“.

## Offene Fäden
- Tavitas „First one's free … I remember who has had theirs“: Der zweite nächtliche Verstoß (`umb_gorge`, Tag 8) liest `nm_gate_warned` und führt zum Tee mit Mama (`umb_tea`).
- Tavita wartet danach noch am Tor (`nm_figures`, „Bed … You are on my list.“).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~604 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `nm_missed` — 53-night-market.js:239 · ~604 Wörter

**Auslöser:**
- Ereignis `nm_missed` → `nm_missed`, Tag 6 21:31

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `cart_night_met` ← System 96-travel.js
- `met_tavita` ← `or_hall` (Tag 2, „Orientation in der Monia Hall“); System 50l-ladder.js [wenn !(s.flags || {})["met_" + r]]; `or_tour_stations` (Tag 2, „Die Commons-Tour mit Tavita von Brunnen bis Tor“); Freetime tavita [wenn !s.flags["met_" + id]]
- `nm_cart_home` ← `nm_last_cart` (Tag 6, „Der letzte Karren um halb zehn“) [Option „Get on the last cart.“]
- `pass_got` ← System 96-travel.js [wenn nicht !open(s) › Option „"I heard you can get an Island Pass her…]

**Entscheidungen des Spielers:**
- Auswahl
  - „Walk the harbor road.“
  - „Take the shore path. It looks shorter.“ → +nm_shore_path
  - „Wave for Wilf's night cart. (10 Smug Coins)“ (nur wenn !!pass_got && (s.coins || 0) >= NIGHTFARE(s))
- Auswahl
  - „"Thanks. It won't happen again."“ → Affection tavita +1 (Took the warning as a warning); Rowan erfährt tavita_like_2 („People who take a warning as a warning“)
  - „"Could you make an exception and not count this one?"“ → Rowan erfährt tavita_dislike_5 („Being asked to 'make an exception, just this once'“); Affection tavita -1 (Asked for an exception)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +nm_missed_done
- Rowan erfährt tavita_x_have_you_eaten („He asks everybody 'Have you eaten?' as a greeting, and means it.“)
- lernt tavita kennen (Tavita Leota)
- Rowan erfährt tavita_habit („'First one's free' — a warning in place of a slip“), tavita_2 („He gives everybody one warning before a slip, and remembers who has had theirs.“)
- tavita erfährt von Rowan rowan_x_missed_cart („He missed the last cart back from Port Mulligan on the first town Saturday and walked the…“)
- +nm_gate_warned
- Rowan erfährt rowan_x_missed_cart („He missed the last cart back from Port Mulligan on the first town Saturday and walked the…“)
- Notiz tavita: „Let you in at the small door after you missed the last cart from the Night Market and wal…“

**Figuren (Anzahl Redezeilen):** tavita (10), finnian (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `nm_missed_done` → `nm_figures` (Tag 6, „Teobalt und Tavita am Tor“)
- `nm_gate_warned` → `umb_gorge` (Tag 8, „Nacht an der Hängebrücke“)
<!-- GEN:END -->
