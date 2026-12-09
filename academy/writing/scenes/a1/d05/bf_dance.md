---
id: bf_dance
title: Bankett, Musik und Tanz am Feuer
day: 5
time: "20:05"
block: Bonfire Mixer
strand: spine
duty: skippable
thread: bonfire
covers: [bf_dance, bf_dance_freya]
status: ok
---

# Bankett, Musik und Tanz am Feuer

## Kurzfassung
Nach dem Singen tragen Rafa und Baylee ein Bankett auf ausgehängten Bungalowtüren heran, Ed spielt seine drei Akkorde, Jessica holt ihre Geige, Tobias erkennt Bach, und Noor erklärt das Tanzen zur Pflicht. Mit Date tanzt Rowan mit seiner Partnerin; ohne Route tanzt er mit bis zu zwei Leuten seiner Wahl – darunter Freya, die ihn nüchtern zu sich einlädt.

## Festgelegt
- Beat nach `bf_song` an der Bonfire Pit (etwa 20:05–20:15); setzt `bf_dance_done`, `bf_attended`. Die Duelle rücken dadurch auf etwa 20:45.
- Bankett: Jollof, Kochbananen, Fisch vom Morgenboot, Mais, Mamas Bohnen auf drei Bungalowtüren über Getränkekisten; Teobalt: „Those are the doors of five, six and eight.“ (B2, B3, B4 und B7 werden in derselben Nacht noch gebraucht; einen B9 gibt es nicht) Baylee hängt sie „Tomorrow“ zurück. Hedda nimmt einen zweiten Löffel des Jollof, das sie einmal „a crime“ nannte.
- Musik nur von Erstklässlern: Ed mit Gitarre „ACADEMY MUSIC ROOM, NO. 6“ (selbst im Buch eingetragen), „I know three chords!“. Jessica lässt Ashton den Geigenkasten mit blauem Band aus ihrem dritten Koffer holen. Tobias erkennt Bachs d-Moll-Gigue und wünscht sich Massenet („Radio. In the home. Only station without adverts.“); Jessica: „You choose the next one, Mr. Crowe.“ Mama Odalys singt einen Bolero (zwanzig Jahre an einem lauten Mittagstresen). Noor: „Point of order“ – ein Mixer schließt Tanzen ein; Cas: „Dancing is mandatory.“
- Auftritte auf jedem Pfad: Mama tanzt mit Baylee („Since now.“); Freddie holt Teobalt, er schreibt den Tanz erst auf die Rota (`bf_tf_dance`, „THERE he is!“); Ashton und Jessica walzern („One song.“ – es werden drei); Mikoto tanzt aus dem Buch, Trixie mit der Motte Florence, Livvie mit Pappteller; Dmitri „Three minutes forty“; Viktor und Eloise zeichnen auf der Düne; Tomi nimmt Wetten an; Sunny tanzt mit Nathan im Flachwasser; Victoria tanzt nicht; Maisie allein in Schweißerbrille; Rafa mit Grillzange, ohne Bandana. Ohne Inya-Route: Tanzduell Inya gegen Sunny im Wasser, Inya verliert („Rude.“). Ohne Fiona-Route: Sammy tanzt allein, Fiona korrigiert ihn im Vorbeigehen („Chin up, Sammy. Coat open.“).
- Mit Route (`romance_route`): Freya geht vorbei, „you dance like a wardrobe being moved … Wardrobes are very reliable“, fasst Rowan nicht an; dann folgt `date_dance_<id>` (siehe Date-Karten).
- Ohne Route: bis zu zwei Tänze (`bf_danced_<id>`, Zähler `vars.bf_dances`): Freya (→ `bf_dance_freya`), Sunny (Wettlauf zum Wasser, „You try things you're bad at“), Mama Odalys („All elbows. Like my boy was.“ – mehr sagt sie nicht), Trixie (für Florence langsam), sowie Inya, Marit, Pippa, Fiona, jeweils nur ohne `romance_declined_<id>`. „Sit this one out, and eat“ beendet das Tanzen.
- `bf_dance_freya`: Freya ist seit der zweiten Strophe auf Wasser; Hedda fühlt ihr immer wieder die Stirn. Ohne `met_freya` stellt sie sich vor (praktisch tot nach ToD). Sie führt, „I am very good, and you will be adequate“.
  - Bei `freya_declined`/`freya_friends`/`freya_no_kiss`: nur „Friend Rowan … like a wardrobe being moved, and I mean it fondly.“
  - Bei `freya_slept` (Zweig `again`): „My door is open tonight, as it always is.“ → „After the embers“ setzt `bf_freya_invite`.
  - Sonst die nüchterne Einladung, ihre Regel „I ask sober, and only people who are sober“ (kennt Rowan `freya_x_asks_first` schon aus ihren Abenden, fragt er nicht mehr „Why?“: „You know my rule“): zur Tür von Bungalow 2 nach der Glut, Hedda und Trixie machen bis zum Morgen die Motten; „no love story. A good night, and coffee in the morning … no is a perfectly good word.“ (mit `freya_x_no_love_story`: „The terms are the ones I gave you on the step“) Ja → `bf_freya_invite`, `freya_invited`; „Not tonight“ → `freya_invited`, `freya_v2`, `freya_not_yet` („It is not milk.“); Nein → `freya_invited`, `freya_v2`, `freya_declined` (+2 Zuneigung).

## Ton
Der warme Höhepunkt des Abends: viel Ensemble, viel Komik, ein überraschend stiller Musikmoment mit Tobias und Jessica. Freyas Angebot ist erwachsen, klar und ohne Druck.

## Offene Fäden
- Mamas „my boy“ wird nicht erklärt.
- Der `again`-Zweig (`freya_slept`) ist praktisch unerreichbar, weil die erste Nacht bei Freya frühestens nach dem Mixer möglich ist.
- Tobias' Radio „in the home“ (Heim) wird nicht vertieft.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~2236 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `bf_dance` — 52b-mixer-dance.js:583 · ~1783 Wörter
- `bf_dance_freya` — 52b-mixer-dance.js:735 · ~453 Wörter

**Auslöser:**
- Ereignis `bf_dance` → `bf_dance`, Tag 5 20:05–20:45

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `bf_attended` ← `bf_wall` (Tag 5, „Das Singen durch die Bretterwand“) [Option „Go down after all.“]
- `bf_dance_done` ← (Motor/Hülle oder nie gesetzt)
- `freya_declined` ← `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) [wenn nicht freya_no_kiss › Option „"I don't think I want that. But I …]
- `freya_friends` ← `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) [wenn freya_no_kiss]
- `freya_no_kiss` ← `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) [Option „"No. I don't think I want that."“]
- `freya_slept` ← `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“) [Option „"Yes."“]
- `met_freya` ← `placement_r2` (Tag 1, „Placement Runde 2“) [wenn $placement_r2 === id]; `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_freya` (Tag 1, „Freya unter dem Buch auf der Steuerbordbank“) [wenn nicht met_freya]; `row_b2` (Tag 1, „Die Veranda von Bungalow 2“) [wenn !row_b2_seen › wenn !b2_knew_freya && !supper_done]; +6
- weiß `freya_x_asks_first` („She asks before she kisses anyone, wants a yes out loud at the door, …“) ← `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“); `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“)
- weiß `freya_x_no_love_story` („She says plainly she does not want a love story: a good night and cof…“) ← `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“) [wenn nicht freya_no_kiss]; `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“) [Option „"Should we talk about last night?"“]

**Entscheidungen des Spielers:**
- `bf_dance` Auswahl
  - „Find Freya.“ (nur wenn !(s.flags || {})[k]) → +bf_danced_freya
  - „Ask Sunny.“ (nur wenn !(s.flags || {})[k]) → +bf_danced_sunny; Affection sunny +2 (Raced me, badly)
  - „Ask Mama Odalys.“ (nur wenn !(s.flags || {})[k]) → +bf_danced_odalys; Notiz odalys: „Danced one bolero with Rowan at the mixer, and said he was all elbows, like her boy was. …“; Affection odalys +2 (Danced with Mama)
  - „Ask Trixie.“ (nur wenn !(s.flags || {})[k]) → +bf_danced_trixie; Affection trixie +2 (Danced slow for Florence)
  - „Ask Inya.“ (nur wenn f.every(g => g(s))) → +bf_danced_inya; Affection inya +1 (Didn't go easy)
  - „Ask Marit.“ (nur wenn f.every(g => g(s))) → +bf_danced_marit; Affection marit +1 (Played my scene partner)
  - „Ask Pippa.“ (nur wenn f.every(g => g(s))) → +bf_danced_pippa; Affection pippa +1 (Asked me into the middle)
  - „Ask Fiona.“ (nur wenn f.every(g => g(s))) → +bf_danced_fiona; Affection fiona +1 (One turn, correctly done)
  - „Sit this one out, and eat.“ → $bf_dances = 9
- `bf_dance_freya` Auswahl [wenn nicht !!(freya_declined || freya_friends || freya_no_kiss) › wenn nicht !!(s.flags |…]
  - „"Yes. After the embers."“ → +bf_freya_invite; +freya_invited; Notiz freya: „At the mixer she switched to water so that she could ask him, sober, to her door after th…“
  - „"Not tonight. But I'm glad you asked."“ → +freya_invited; +freya_v2; +freya_not_yet; Notiz freya: „Says her offer keeps: "It is not milk."“; Affection freya +1 (Said not tonight, kindly)
  - „"I don't think I want that. But I liked the dance."“ → +freya_invited; +freya_v2; +freya_declined; Rowan erfährt freya_like_1 („Plain speaking about wanting“); Affection freya +2 (Gave her a real answer)
- `bf_dance_freya` Auswahl [wenn nicht !!(freya_declined || freya_friends || freya_no_kiss) › wenn !!(s.flags || {})[…]
  - „"After the embers, then."“ → +bf_freya_invite
  - „"Not tonight."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan und 30 Anwesende bezeugen rafa_x_banquet („At the Bonfire Mixer he and Baylee laid out a banquet on three borrow…“) (`bf_dance`)
- Rowan erfährt ed_9 („He signed Guitar No. 6 out of the music room for the Bonfire Mixer and knows three chords…“) (`bf_dance`)
- Rowan erfährt jessica_11 („She plays the violin to concert standard and brought it to the island in the third of her…“) (`bf_dance`)
- Rowan erfährt tobias_10 („Classical music is his guilty pleasure: he can name most pieces within a few bars, from t…“) (`bf_dance`)
- Rowan und 30 Anwesende bezeugen tobias_x_names_bach („At the Bonfire Mixer he named Jessica's Bach from his rock before he …“) (`bf_dance`)
- Rowan erfährt odalys_4 („She sings while she cooks and expects harmony from whoever is peeling.“) (`bf_dance`)
- Rowan und 30 Anwesende bezeugen teobalt_x_danced_freddie („At the Bonfire Mixer Freddie asked him to dance. He wrote it on the r…“) (`bf_dance`)
- +bf_tf_dance (`bf_dance`)
- Rowan und 30 Anwesende bezeugen inya_x_dance_off_sunny („At the Bonfire Mixer she challenged Sunny to a dance-off, lost by a m…“) — wenn !f(s) (`bf_dance`)
- Rowan und 30 Anwesende bezeugen ashton_x_waltz_jessica („At the Bonfire Mixer he and Jessica waltzed to Ed's three guitar chor…“) (`bf_dance`)
- $bf_dances += 1 (`bf_dance`)
- lernt freya kennen (Freya Nordlicht) — wenn !(s.flags || {})[k] (`bf_dance_freya`)
- Rowan erfährt freya_like_8 („Dancing“) (`bf_dance_freya`)
- Rowan erfährt freya_x_asks_first („She asks before she kisses anyone, wants a yes out loud at the door, and takes any no at …“) — wenn nicht !!(freya_declined || freya_friends || freya_no_kiss) › wenn nicht !!(s.flags || {})[k] (`bf_dance_freya`)
- Rowan erfährt freya_x_no_love_story („She says plainly she does not want a love story: a good night and coffee in the morning i…“) — wenn nicht !!(freya_declined || freya_friends || freya_no_kiss) › wenn nicht !!(s.flags || {})[k] (`bf_dance_freya`)
- rowan, freya bezeugen freya_x_mixer_invite („At the Bonfire Mixer she switched to water at the second song so that…“) — wenn nicht !!(freya_declined || freya_friends || freya_no_kiss) › wenn nicht !!(s.flags || {})[k] (`bf_dance_freya`)
- Affection freya +1 (Danced with me) — wenn !!(freya_declined || freya_friends || freya_no_kiss) (`bf_dance_freya`)

**Figuren (Anzahl Redezeilen):** freya (16), freddie (3), inya (3), jessica (3), odalys (3), sunny (3), tobias (3), baylee (2), fiona (2), rafa (2), teobalt (2), cas (1), dmitri (1), ed (1), marit (1), nathan (1), noor (1), pippa (1), tomi (1), trixie (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `ed_9` („He signed Guitar No. 6 out of the music room for the Bonfire Mixer an…“) → `music_room_visit` (Tag 2–26, „Der Musikraum“)
- `bf_freya_invite` → `bf_embers` (Tag 5, „Glut“)
- `freya_invited` → `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“), `bf_freya_door` (Tag 5, „Mit Freya die Reihe hinauf“)
- `freya_v2` → `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“), `bf_freya_door` (Tag 5, „Mit Freya die Reihe hinauf“)
- `freya_not_yet` → `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“), Logik in 41-freya-evenings.js
- `freya_declined` → `freya_evening` (Tag 2–26, „Freyas Abende auf der Veranda von Bungalow 2“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), `ff_pit` (Tag 12, „Am kleinen Feuer der Commons“), `ff_arrive` (Tag 12, „Ankunft am Treibholzfeuer“), `ff_late` (Tag 12, „Die späte Nacht und der Heimweg mit Freya“), Logik in 41-freya-evenings.js, +2
<!-- GEN:END -->
