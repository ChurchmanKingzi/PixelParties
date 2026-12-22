---
id: gideon
kind: profile
---

# Gideon Pryce — Profil

> Grundlage: Bibel `cast.CAST.gideon` in `academy/pa-data.json` (look, voice, lines, traits, secret, likes/dislikes, gifts, events, bonds). Diese Datei **vertieft** die Bibel und wiederholt sie nicht; bei Widerspruch gilt die Bibel (Kanon: `plot.CANON`). Ab dem GEN-Block steht, was der Code über die Figur festlegt.

## Kern
Gideon ist neunzehn, trägt weiße Handschuhe und den Namen einer Firma, die es nur noch auf dem Papier gibt. Pryce & Hallam ist hohl und hängt an einem Schuldschein von Lucian Marrows Fonds. Seit er mit sechzehn neben seinem weinenden Vater im Auto saß, gilt für ihn ein Satz: Sei der, der die Akte hält. Er beobachtet, fragt beiläufig, was nie beiläufig ist, notiert alles zweimal, einmal wahr und einmal so, wie er es weitergibt. Der Hochmut ist Tarnung, aufgetragen mit der Kelle, von einem Jungen, der Angst hat, dass jemand merkt, dass das Geld weg ist. Antrieb: nie wieder so dazusitzen wie sein Vater.

## Stimme
- **Leise, knapp, höflich bis zur Beleidigung.** Er senkt die Stimme, wo andere laut werden. Kurze, fertige Sätze, oft mit einer Ein-Wort-Pointe: „There are no casual questions. Only questions asked casually.“
- **Fragen statt Aussagen.** Er beantwortet eine Frage gern mit einer genaueren Frage und merkt sich die Antwort. Beleg: „Where did you say he goes at night? I only ask because I take an interest.“ (Bibel)
- **Komplimente, die Spuren hinterlassen.** Lob ist bei ihm immer eine Bewertung: „You've beaten somebody worth beating. That makes you eligible.“
- **Tick sparsam:** „How resourceful.“ höchstens einmal je Szene, meist gar nicht. Wenn er es ernst meint, sagt er es nicht.
- **Körpersprache statt Gefühl:** Handschuhe Finger für Finger zurechtzupfen (`gideon_x_gloves_nervous`), Deck auf dem Filz ausrichten, um ein Thema zu schließen (`gideon_x_squares_deck`).
- **Anrede mit Titel** (Spielgestalter 9.12.2026): Gideon redet Rowan mit „Mr. Vance“ an und alle anderen ebenso mit Titel und Nachnamen („Miss Bell“, „Mr. Crowe“, „Miss Blackwood“, „Professor Hale“; Personal „Mr. Tavita“). Die Höflichkeit ist der Abstand. Nie bloß „Vance“, nie „Rowan“ in Akt 1. Spöttisch darf er einen Spitznamen mit Titel verbinden („Mr. Wildcard“), höchstens einmal je Szene.
- **NIE:** laut werden; schwören oder fluchen; „sorry“ (das ist Georgies Wort und er hasst es); über den Zustand der Firma reden („How is the business?“ ist die eine Frage, die er nicht beantwortet); Gefühle beim Namen nennen; über Fiona reden, außer spöttisch.

## Dialogproben
- *Begrüßung Stranger:* "Vance. You're standing where the light's best for reading my cards. Move a foot to the left, would you. Thank you."
- *Begrüßung Friendly:* "Vance." He closes the notebook before you can see the page. "You're late for nothing. That's a good habit. Most people are early for nothing."
- *Begrüßung Friend:* "Sit. No, the other chair; this one sees the door." A pause. "I'd prefer you saw it."
- *Begrüßung Trusted (Akt 2+):* "I wrote one copy of today. Just the one. I thought you should know that."
- *Ärger:* "You've told someone something about me. I can see it on them. Don't do it again; I'm a very poor enemy to have and a worse one to be."
- *Verlegenheit:* He adjusts the left glove, then the right, then the left again. "The weather. It's very humid in the Tower."
- *Freude, verborgen:* "You beat me." He squares the deck twice. "Properly. I'll want to go over turn six. Not now. Later. Tonight."
- *Über sein Deck:* "Guardians don't attack. They wait for somebody to be impolite. It's astonishing how quickly that happens."
- *Über Rowans Spiel:* "You never look at the board when you've decided. You look at me. It's the only thing you give away, and I'm keeping it."
- *Über Georgie:* "She said sorry. After beating me. I'd have preferred she gloated; I'd know what to do with that."
- *Wenn Rowan von der Firma weiß (`gideon_secret`, nur ab Friend und nur über `gideon_e2`):* "So. You know. I'd like to know what you'd like for it. No? Then I don't understand you at all, and I'll need some time."
- *Wenn Rowan von den Handschuhen weiß (`gideon_x_sweats`, Vorschlag):* "Manners. I've always said manners. You'll keep saying it too."

## Geheimnisse
- **Die Firma und Marrow** (`gideon_secret`): Pryce & Hallam ist hohl, verschuldet bei Marrows Fonds. Weiß in Akt 1 niemand. Darf in Akt 1 nur als Schatten erscheinen: das Kleingedruckte auf den Hüllen (town), „He is well.“ über den Vater (beach), die Geldbündel vom Festland, die hinter dem Bogen nichts wert sind. Aufdeckung erst über `gideon_e2` (Akt 2, ~Tag 62) oder später.
- **Spitzel** (`gideon_secret`): Prepaid-Telefon, „sir“, Ziele: Viktors Karten, Inyas Donnerstage, Chucks Seekiste, das Archiv, Santángels Labor. Am Tag 14 meldet er Marrow Inyas Identität und deutet sie ihr gegenüber an. In Akt 1 höchstens Anni's Beobachtung „hours not in any timetable“ und die zwei Abschriften (`gideon_8`, ohne Erklärung). Kein Telefon auf der Bühne vor Akt 2.
- **Die Handschuhe:** Seine Hände schwitzen. Er sagt „manners“ (`gideon_x_gloves_reason`). Neu (Vorschlag) `gideon_x_sweats`: erfahrbar ab Friend, nur durch Beobachtung (er zieht sie zum Mischen aus und wischt die Handflächen an der Hose ab, wenn er glaubt, keiner schaut).
- **Die Geige** (`gideon_9`, Hintergrund jetzt in der Bibel `secret`): ungeöffnet im schmalsten der vier Koffer. Gespielt von fünf bis fünfzehn, ernsthaft; der Vater bezahlte ein Konservatoriums-Vorspiel im Frühjahr, als die Firma zu fallen begann. Nach dem Auto und „the fund“ hörte er auf: das Einzige, was sich nicht in eine Akte oder Rechnung verwandeln ließ. Howard fragt am Telefon, ob er „keeping up the fiddle“ ist; Gideon sagt ja, seine einzige Lüge dem Vater gegenüber. Spielt jemand, halten die Handschuhfinger den Takt an einer Naht. Ab Friend als Frage erlaubt, Antwort erst Trusted.
- **Fiona:** verborgener Schwarm (`05-helpers.js`; Bibel `crush: "fiona"` mit `crushNote`). Er zeigt sich nur darin, dass er sie nie ansieht und ihre Bewunderer verhöhnt (Sammy, „the cove's witch“). Nie aussprechen; höchstens Rowan bemerkt es (bonfire: `gideon_x_edge_of_light`; tod: „to the far wall“).
- **Grenze:** Act 1 kein Wort zum Visitor (Kanon v2: Gideon wird in Akt 2 später möglicherweise selbst Wirt).

## Wünsche und Ängste
- **Will:** die Akte halten, damit niemand ihm antun kann, was seinem Vater angetan wurde; einen garantierten Profivertrag (Marrows Köder); die Wahl zum First-Year Rep (verliert sie um elf Stimmen, `gideon_3`).
- **Will, ohne es zu wissen:** dass jemand anständig zu ihm ist, ohne etwas zu wollen (Ashton, `gideon_like_5`).
- **Fürchtet:** als Schuldnersohn und Spitzel entlarvt zu werden; bemitleidet zu werden; Orte, in die er nicht hineinsehen kann (die Cove).

## Stärken und Schwächen
- **Stärken:** Beobachtung (liest am Weggang, was jemand spielt), Gedächtnis, Selbstbeherrschung, Geduld am Tisch; zahlt Schulden pünktlich und persönlich, auch in der Cove; gratuliert makellos, wenn er verliert.
- **Schwächen:** Er kann Freundlichkeit nicht lesen und hält sie für Taktik. Er verachtet die Commons-Leute dafür, dass sie so prekär sind wie er. Er genießt das Rechthaben zu sehr. Das Spielen ohne Einsatz oder Publikum fällt ihm schwer (`gideon_x_never_for_nothing`).
- **Im Spiel:** Guardians of the Treasure Cave (Guardian Beasts). Er greift nie zuerst an, bestraft jeden, der es tut, und lebt für den Moment, kurz bevor der andere versteht.

## Haltung zu Rowan nach Stufe
- **Stranger (≤25):** Rowan ist ein Name, den das Büro von Hand eingetragen hat. Gideon liest seine Ergebnisse vor den eigenen. Er fragt, notiert, bietet nichts an. Optionen: auf seine Frage mit einer Gegenfrage antworten (`gideon_e1`, +1).
- **Friendly (≤50):** Rowan ist eine interessante Akte. Angebote: Einschätzungen anderer Spieler („He plays as he eats“), Tisch auf der Terrasse. Themen: Ladder, die Wahl, die Häuser. Optionen: ihm etwas freiwillig erzählen (`gideon_like_2`, +1); ihn nach seinem Vater fragen (−1, `gideon_dislike_1`, wenn es um die Firma geht).
- **Friend (≤75):** Rowan ist die Person, über die er nichts aufschreibt, und das beunruhigt ihn. Angebote: ein ehrliches Urteil über Rowans Spiel; eine Warnung über jemanden, ohne Quelle. Themen: Geige, Handschuhe, Ashton, warum er niemanden kennt. Optionen: ihn nicht bemitleiden, wenn er verliert; nicht über seine Schulter lesen.
- **Trusted (≤100, Akt 2/3):** `gideon_e2`/`gideon_e3`. In Akt 1 nicht erreichbar.

## Wissenstore
- `gideon_x_knows_nobody` (sieht den Campus, kennt niemanden): **weiß er es** → Gideon zeigt ihm von der Terrasse aus, wo er „seine“ Leute zählt, und zählt Rowan mit. **Nicht** → „I have an excellent view. It's wasted on most people.“
- `gideon_x_georgie_egg` (Georgies Ei, nicht spielbar): **weiß er es** → er gibt zu, das Ei einmal fast gespielt zu haben, und es nicht getan zu haben. **Nicht** → er erwähnt Georgie nur als „Miss Santa“ und schließt das Thema mit dem Deck.
- `gideon_x_runs_for_rep` / `gideon_3` (Wahl, elf Stimmen): **weiß er es** → nach der Wahl ein einziger ehrlicher Satz („Eleven. I had it at nine. I was out by two, which is the part I mind.“ (`rep_result`)). **Nicht** → makellose Gratulation an Teobalt, sonst nichts.
- `gideon_7` (Vater, steifer Stolz): **weiß er es** → „He is well.“ wird zu „He writes back on Tuesdays. Briefly.“ **Nicht** → nur „He is well.“
- `gideon_secret`: **weiß er es** (Akt 2) → er versucht, Rowan zu kaufen, und versteht nicht, warum es nicht geht (`gideon_e2`). **Nicht** → Akt 1 immer.

## Kontinuität
- **Quest „The Evidence“ (Nathan):** Hält zwei Schuldscheine von Brant („useful to be owed“, `gideon_x_brant_iou`); wofür, bleibt verborgen. Rowan kann ihm Diskretion versprochen (`q_nathan_gid_promise`) und das Versprechen gebrochen haben (`q_nathan_gid_broke`: Tavita fragt ihn danach, −3).
- **Schon erzählt, nicht wiederholen:**
  - `meet_gideon` / Fähre: der Tisch mit dem Messingrand, Inya abgewiesen; „There are no casual questions…“; nie Händeschütteln vor einer Partie; Tischregel; die Cove; Handschuhe = Manieren; aus einem Buch gelernt, dann vom Verlieren; „the moment just before“; Einladung in die Cove („People do not invite me to things.“); Geldbündel vom Festland.
  - `isle_gideon`: liest Rowans Zeile vor der eigenen; „nobody in it whom I know“.
  - `talk_gideon_post_placement`: 2–1 (Livvie Thana, Georgie Santa, Mikoto Yamaguchi); das Ei in eigener Hülle, „I find that I can't“.
  - `talk_gideon_day2`: Rang 115; weiße matte Hüllen „every mark shows“; „Each house plays exactly as it eats“.
  - `talk_gideon_classes`: Sammy „hearse“.
  - `talk_gideon_club_fair`: Rep-Nominierung, „boy from Rare Hall with a clipboard“.
  - `talk_gideon_bonfire` / `bf_*`: Inya auf der Planke geschlagen; Rand des Lichts bei Fionas Geistergeschichte.
  - `talk_gideon_town@card_shop` (Tag 6, 14–18 Uhr): Sanctioned (Viertelfinale 14, Halbfinale 15, Magnus verliert das Finale, vorbei ab 17 Uhr), Pryce & Hallam im Kleingedruckten. Die Grundfassung `talk_gideon_town` spielt auf den Terrassen und der Tower-Terrasse: Vorschau vor 14 Uhr, danach Rückblick, „One learns more from a stool than from a chair.“, „I congratulated the old man.“
  - `sd_gideon_2_ev`: sitzt am Commons-Feuer, weil Livvie und Noor ihn zwei zu eins überstimmt haben (nicht aus eigenem Antrieb); am Strandtag darum „By night, from the edge of the light.“
  - `talk_gideon_beach`: schreibt sonntags dem Vater, „He is well.“
  - `talk_gideon_week2`: drei Kopien des Zettels; „the person who holds the file is never the one in it“.
  - `sf_defend` (Tag 12): verhöhnt „the cove's witch“.
- **Feste Details:** Spectral Tower, Suite 5; vier Koffer, der schmalste mit der Geige; Rang 115 (Tag 2); Deck Ma/Hou/Hu Guardians; weiße Baumwollhandschuhe; schwarzes Notizbuch in der Innentasche; Wahl: 38 Stimmen, verloren um elf an Teobalt (Rare Hall).
- **Flags, auf die künftiger Text reagieren MUSS:** `ferry_table_won`/`_lost`/`inya_won`/`inya_lost`/`settled` (Fährentisch); `gideon_invited` (Rowan lud ihn in die Cove ein, +3; bisher nur in isle gelesen, sollte in Woche 2 nachklingen).
- **Flags ohne Leser (Haken):**
  - `gideon_owed_answer` (Rowan gewann eine ehrliche Antwort): die stärkste offene Schuld. Gideon zahlt Schulden persönlich und sollte sie in Woche 2/3 von sich aus einlösen.
  - `gideon_scouts_rowan`, `gideon_rule_stated`, `bf_watched_gideon`, `chal_gideon_no`, `rl_tm_gideon`, `wager_isle_gideon_*`.
- **Wahl (Kalender `rep_ballot`, `55d-week2-events.js`):** Stimmabgabe Do Tag 11, 11–16 Uhr im Council Chamber (`rep_ballot`, vars.rep_vote); Aushang Fr Tag 12 um acht am Quad: FULLINGTON 24 · PRYCE 13 · SPOILED 1 (`rep_result`, `gideon_3`). Gideon gratuliert: „The council has gained a clipboard and lost nothing.“ week2 und Smalltalk haben ab Tag 12 eigene Fassungen („The concession went very well …“).
- **Table Practicum, Tag 3 (`cp150_d3`, Spielgestalter 18.12.2026):** Rowan spielt in der ersten Stunde eine ganze Partie gegen ihn, ohne Einsatz (Delgados Regel; „A game for nothing. Coach Delgado's rule, not mine. I shall try to bear it.“). Hat Rowan ihn auf der Fähre geschlagen und gewinnt wieder: „Twice, then. I had hoped the first one was the sea air.“ Delgado misst seine Züge: elf Sekunden, jeder.
- **Schuld von der Insel (`gideon_owed_answer`):** im Smalltalk ab Tag 3 eingelöst: „On the row, in the Commons: whom would you trust with a key?“ – Baylee / „Nobody, yet. Including you.“ (`gideon_owed_paid`) / verweigert (Schuld bleibt). Danach einmal: „The page with your answer on it is the only one I have not had to correct.“
- **Quest „The File“ (71-q-gideon.js, Szenen `q_gideon_*`, Start Tag 28–56, Sonntag spätestens 63; Module `STORY.gfile`, `STORY.terracebook`):** Er fragte Nathan an den Terrassen, ob Rowan schnarcht und Briefe bekommt (`gideon_x_q_asked_nathan`), kaufte bei Tomi Rowans Post und ging zweimal nach neun zu den Commons (Annis Buch). Vor Zeugen leugnet er makellos; unter vier Augen am Ende der Balustrade: „There is a man I owe.“ (nie ein Name; vor Tag 61 Anruf sonntags um sieben, ab Tag 61 Übergabe von Hand, `gideon_x_q_man_owed`), die vier Wege (`gideon_x_q_four_ways`), zwei gleiche Notizbücher mit verschiedenen rechten Seiten (`gideon_x_q_two_notebooks`). Er trug Rowan als ersten Gast überhaupt ins Terrassenbuch ein (`gideon_x_q_first_signed`; vorher stand sein Name nie in der Gästespalte, `gideon_x_q_never_signed`). Abends im Lesesaal der Library an der Akte; Rowan setzte ihn selbst unter Friends („You'd put me in it.“, `gideon_x_q_put_me_in`). Ende: linker Handschuh aus, Handfläche an der Hose abgewischt (`gideon_x_sweats`), erster Händedruck: „For once, both copies are the same.“; Rowan hat seinen linken Handschuh (`gideon_x_q_glove`, Gegenstand „Gideon's Left Glove“). Hat Rowan Leona seinen Namen gesagt, merkte er es ihr an, nahm die Akte zurück, schickte den besten bisherigen Entwurf und gab den Handschuh wortlos (`q_gideon_cold`, `gideon_x_q_noticed`). Ohne jeden Entwurf (oder wenn die Quest vor dem Geständnis liegen blieb) schickte er seine eigene, wahre Akte (`q_gideon_lapsed`) und ließ Rowan durch Nathan (sonst Baylee) ausrichten: „it went out on Sunday“ (`q_gideon_sunday`). Entwürfe im Lesesaal ab 18:00 (O-233). Was hinausging, steht in `STORY.gfile.result/quote/lever/exposed` für `marrow_e1/e2`, `gideon_e2`.
- **Quest „Two Columns“ (Livvie):** Bietet an, Livvies Coins 1:1 und ohne Grenze in seine Festlandscheine („wallpaper“) zu tauschen, gegen „a small favor. Later.“ (`gideon_x_q_livvie_offer`; brauchte die Rechnung seinen Tausch am Fährtag wirklich: `livvie_owes_gideon`). Gewinnt Rowan das Charter-Duell gegen Brant, zählt Gideon abends um neun am Tor der Rare Hall die 800 ab („Mr. Kessler sends his regrets. He sends them through me. He has nothing else to send.“) und schreibt einen dritten Schuldschein auf Brant (`gideon_brant_iou3`, `gideon_x_q_brant_iou`).

## Beziehungen
- **Ashton:** Der Einzige, der nett zu ihm ist, ohne etwas zu wollen. Gideon kann das nicht einordnen und lässt ihn darum in Ruhe gewinnen, nie verlieren.
- **Georgie:** Ihr „sorry“ nach dem Sieg hat ihn mehr getroffen als der Sieg. Er bewahrt ihr Ei auf und spielt es nicht.
- **Magnus:** Nachbarsuite. Zwei Zahlenmenschen, die einander nicht trauen. Gideon hält Magnus' Modell für „a file without names in it“.
- **Inya:** Er hat sie auf der Fähre abgewiesen und am Bonfire geschlagen. Er weiß, wer sie ist (ab Tag 14 gemeldet), und kann es nicht lassen, es anzudeuten.
- **Anni:** Sie führt Buch über seine Stunden; er weiß es und findet es „the only competent surveillance on this island“.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

**Stammdaten (Bibel):** 19 J. · **männlich (he/him)** · CP · spectral S5 · Deck „Guardians of the Treasure Cave (Guardian Beasts)“ · nicht romanceable

### Auftritte in erzählten Szenen (45)

- Tag 1 10:25 · `ferry_arrival` (spine/mandatory, 14 Zeilen) — Das Horn der Fähre (immer 10:25) ruft alle an die Reling; Rowan sieht die Insel zum ersten Mal aus der Nähe. In der Viertelstunde bis zum Anlegen kann er bis z…
- Tag 1 10:40 · `ferry_docks` (spine/mandatory, 8 Zeilen) — Kapitän Stroud zählt alle von Bord, Rowan betritt den Steg und lernt Cati von der Post kennen. Auf dem Quad begrüßt Kanzlerin Vicar den Jahrgang, Octavia Sterl…
- Tag 1 14:40 · `pl_r2_opponents` (spine/optional, 7 Zeilen) — Nach Runde 2 sitzt Rana auf der Bank in Dome 1 und kaut an den Nägeln, weil ihre Hand gegen Inya erstarrt ist. Rowan trifft Rox, Livvie, Tomi und viele andere;…
- Tag 1 · `lounge_watch` (spine/optional, 3 Zeilen) — Solange der Tisch noch offen ist und Rowan Gideons Muster noch nicht aus Tomis Notizbuch kennt, sieht er zu, wie Gideon einen Deckmatrosen in fünf Zügen auskon…
- Tag 1 · `table_vouch` (spine/skippable, 7 Zeilen) — Rowan tritt an Gideons Tisch und will für „Inya Bell“ sprechen. Hat er an Bord schon einen Spectral-Erstsemester geschlagen, akzeptiert Gideon die Bürgschaft u…
- Tag 1 · `table_settle` (spine/branch, 3 Zeilen) — Mit Noors Charta-Auslegung im Rücken baut Rowan aus zwei Bänken, einer Reisetasche und einer Jacke einen zweiten Tisch an der Kombüse und fordert Gideon öffent…
- Tag 1 · `meet_gideon` (character/optional, 154 Zeilen) — Rowan setzt sich auf den Hocker gegenüber Gideon, der ihm Fragen stellt, bevor Rowan welche stellen kann (Regenjacke, Cove), seine Tischregel erklärt und ihn b…
- Tag 1 · `table_rowan_vs_inya` (spine/branch, 8 Zeilen) — Gideon räumt den Tisch „for the demonstration“, und Rowan spielt vor dem halben Schiff gegen Inya – mit zitternden Händen, was sie sofort sieht. Gewinnt Rowan,…
- Tag 1 · `table_challenge_gideon` (spine/branch, 10 Zeilen) — Rowan setzt sich selbst Gideon gegenüber, um das Gepäck: vier Koffer gegen einen Duffel. Gewinnt er, räumt er Gideons ganze Wächterbestien-Reihe auf einmal ab …
- Tag 1 · `table_inya_vs_gideon` (spine/branch, 3 Zeilen) — Inya hat sich ihren Platz verdient (durch einen Sieg über Rowan oder durch seine Fürsprache) und spielt Gideon um die vier Koffer, Rowan zwei Bänke entfernt. K…
- Tag 1 · `lounge_first` (spine/optional, 18 Zeilen) — Rowan steigt zum ersten Mal in die Lounge hinab und gerät mitten in den Streit am einzigen echten Kartentisch: Gideon verweigert der grauen Kragenträgerin Inya…
- Tag 2 11:00 · `or_tour_stations` (spine/mandatory, 3 Zeilen) — Am Brunnen teilen sich die drei Häuser auf; die Commons bekommen Tavita Leota, der jeden Namen aufruft („Seventeen of eighteen“, Hale fehlt). Die Quad-Runde en…
- Tag 2 15:00 · `bt_practice` (spine/skippable, 4 Zeilen) — In der Great Arena stellt Gani über die Lautsprecher das Battle Team vor, jedes Mitglied mit Deck und Hologramm. Lilia Mann ist nur ein leerer Scheinwerfer mit…
- Tag 2 19:20 · `rl_finale` (spine/mandatory, 5 Zeilen) — Mit der fünften Murmel laufen die Herrings auf dem Market Square ein, und Petra stempelt die Zeit. Im Gauntlet verliert Ashton gegen Georgie, Victoria schlägt …
- Tag 2 · `rl_teammates` (spine/optional, 6 Zeilen) — Unterwegs trifft Rowan die anderen Teams. Fünf Rivalen ziehen mit der Uhr durch die Stadt und haben eigene Szenen mit Sticheleien, Tipps zu Stationen und Komme…
- Tag 3 12:30 · `cp150_d3` (spine/mandatory, 10 Zeilen) — Erste Table-Practicum-Stunde in den Trial Domes. Coach Delgado setzt alle an die Tische („Sit.“), sagt, was die Stunde ist, und kündigt die anderen Formate des…
- Tag 9–10 12:00 · `rep_leaflets` (side/optional, 4 Zeilen) — Mittags am Uhrturm verteilt Teobalt seine Wahl-Flugblätter (FULLINGTON · 1. THE COMMONS BOILER …) und bietet Rowan Flugblatt und Helferliste an. Hilft Rowan ei…
- Tag 12 07:45 · `sf_defend` (side/optional, 7 Zeilen) — Vor dem Ladder Board auf dem Quad spottet Gideon Pryce über „the cove's witch“ und ihren „apprentice“. Je nachdem, ob Rowan einschreitet, Sammy Raum lässt oder…
- Tag 12 08:00 · `rep_result` (side/mandatory, 6 Zeilen) — Auf dem Quad wird das Ergebnis ausgehängt: Teobalt gewinnt 24 zu 13 (elf Stimmen Vorsprung, Bibel gideon_3). Gideon gratuliert; kennt Rowan Gideons Kandidatur,…
- Tag 13–25 08:00 · `q_nathan_leads` (side/optional, 4 Zeilen) — Solange der Fall offen ist, kann Rowan acht Leute fragen, jeweils als Gesprächsoption bei der Figur, wo immer sie gerade steht. Wer leise und mit Respekt fragt…
- Tag 15–17 16:00 · `inya_gid_terraces` (side/optional, 8 Zeilen) — Inya holt Rowan zu einem Übungsspiel auf die Duel Terraces. Gideon kommt vorbei und sagt höflich Dinge, die stimmen und sie treffen: der Pfad hinter dem Leucht…
- Tag 18 16:00 · `inya_gid_bday` (side/optional, 4 Zeilen) — Auf Inyas Route flieht Inya vor ihrem Geburtstag über den Quad. Gideon gratuliert ihr laut: „Registrars keep such interesting files.“ Rowan kann sagen, der Geb…
- Tag 19 09:00 · `cup_r1` (main/optional, 3 Zeilen) — Einchecken bei Lucas und Anni am Richtertisch, Pilars Armbinden und Tomis Wettbuch (eine Wette, 5/10/20 SC; Georgie hat keine Linie). Dann Spielerbesprechung u…
- Tag 19 11:50 · `cup_r2` (main/optional, 4 Zeilen) — Runde 2 nach Bilanz. Gideon spielt Ed an Tisch eins herablassend weg; danach Baylees neun Wörter am Geländer, die Scouts oder Gideons Tisch. Mittagessen mit Ta…
- Tag 19 13:20 · `cup_r3` (main/optional, 3 Zeilen) — Rowans dritte Runde, dann die Szene des Tages an einem anderen Tisch: Rana, die das Jahr wiederholt, hat gegen Freya Matchball, und ihre Hände stocken. Ein Bli…
- Tag 19 14:10 · `cup_r4` (main/optional, 3 Zeilen) — Letzte Runde, die Bubble: Kann Rowan noch in die Top 8, ist das sein Spiel. Um drei liest Zeynep die Ergebnisse von unten nach oben vor; die Setzkarte.
- Tag 20 15:30 · `cup_f8_b` (main/optional, 3 Zeilen) — Halbfinale (1–1, das Duell entscheidet). In der Pause der leere Stuhl mit „L. MANN“; Inya setzt sich nach ihrem Halbfinale neben Rowan, wenn er sie an der Tür …
- Tag 20 16:40 · `cup_f8_c` (main/optional, 3 Zeilen) — Finale: Spiel 1 in Zug sechs verloren, weil Rowan den Counter hielt; Spiel 2 gewonnen; das Duell ist Spiel 3. Preisverleihung um 17:30. Gideon zerbricht im Gan…
- Tag 23–25 12:00 · `inya_gid_lunch` (side/optional, 5 Zeilen) — Mittag in der Mensa. Gideon setzt sich dazu und spricht über Inyas Hand am Bleistift und eine Organisatorin auf dem Festland mit denselben Händen. Wer ihn dana…
- Tag 28–60 18:00 · `q_gideon_confront` (side/skippable, 29 Zeilen) — Rowan setzt die Spuren zusammen und stellt Gideon abends auf der Spectral-Terrasse. Die Terrasse ist abends nie leer. Vor Zeugen leugnet Gideon makellos und la…
- Tag 29–62 18:00 · `q_gideon_draft` (side/skippable, 12 Zeilen) — Rowan fragt Leute, was sie einem Fremden über ihn erzählen würden; jede Antwort wird eine Karteikarte. Abends sitzt Gideon im Lesesaal der Library unter der gr…
- Tag 31–63 19:20 · `q_gideon_end` (side/skippable, 17 Zeilen) — Sonntagabend nach dem Anruf (ab Tag 61: nach der Übergabe im sechsten Stock; Sonntag 63 erst nach dem Empfang auf der Terrasse, ab 21:20) kommt Gideon auf die …
- Kurzauftritte (1–2 Zeilen): `table_default`, `pl_r1_watch`, `pl_r3_watch`, `or_lunch_tables`, `bt_fetch`, `or_tour_rare_tower_talks`, `bf_figures`, `bf_duels`, `q_nathan_ways`, `cup_practice`, `cup_roster`, `cup_watch`, `q_livvie_brant`

### Kennenlernen (`met_gideon`)

- Kein sicheres Kennenlernen (keine Pflichtszene ohne Bedingung). Jede Szene muss `met_gideon` prüfen, bevor sie die Figur vorstellt oder voraussetzt.
- Möglich auch in: `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“), `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“), `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“), `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“), `sf_defend` (Tag 12, „Sammy verteidigt Fiona am Ladder Board“), `cp150_d3` (Tag 3, „Table Practicum, erste Stunde (Coach Delgado)“), `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“), `inya_gid_terraces` (Tag 15–17, „Gideon misst“), `inya_gid_bday` (Tag 18, „Inyas Geburtstag“), `inya_gid_lunch` (Tag 23–25, „Gideon über Hände“), `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“), `cup_r2` (Tag 19, „Cup, Runde 2 und Mittag“), `cup_r3` (Tag 19, „Cup, Runde 3 und Rana“), `cup_r4` (Tag 19, „Cup, die Bubble und der Cut“), `cup_watch` (Tag 19, „Cup von außen“), `cup_f8_b` (Tag 20, „Halbfinale“), `cup_f8_c` (Tag 20, „Finale und Preis“), Freetime gideon, `rl_finale` (Tag 2, „Gauntlet und Siegerehrung der Town Rally“), `rl_teammates` (Tag 2, „Begegnungen mit den anderen Rallye-Teams“)

### Was Rowan über Gideon Pryce erfahren kann (82 Fakten)

Legende: **sicher** = in einer Pflichtszene ohne Bedingung; *möglich* = nur auf manchen Pfaden (dann im Text mit `KNOWS(s, "<schlüssel>")` prüfen); **offen** = noch nirgends erzählt (Stoff für neue Szenen). „tief“ = Geheimnis/innerer Kern, nicht beiläufig preisgeben.

- `gideon_habit` [habit] a silken 'How resourceful.' — *möglich*: `lounge_watch` (Tag 1, „Gideon gegen den Deckmatrosen“) [wenn !(table_resolved) › wenn !(saw_counter) › Option „"Very. You build well."“]; `table_settle` (Tag 1, „Der Behelfstisch an der Kombüse“) [wenn !(table_resolved) › wenn !(!noor_ruled)]; `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“); `sf_defend` (Tag 12, „Sammy verteidigt Fiona am Ladder Board“); `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [über isle_gideon › wenn nicht isle_gideon_done › wenn CHAL_PRE(s) && !!s.flags[…]; +1
- `gideon_x_anime` [hobby] He has seen the clever anime, where somebody wins by thinking three moves ahead, and would prefer nobody knew. — **offen**
- `gideon_x_beaten_by_georgie` [relation] Losing to Georgie Santa, who apologized, stung him more than an ordinary loss. — *möglich*: `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“)
- `gideon_x_brant_iou` [relation] He holds two of Brant Kessler's IOUs: 'I find it useful to be owed.' What for, he does not say. — *möglich*: `q_nathan_leads` (Tag 13–25, „The Evidence II – Wer was verloren hat“)
- `gideon_x_broke_pen` [habit, tief] After he lost on the Freshman Cup stage he was word-perfect on camera, then broke a pen in his fist in the empty corridor under the stands and folded the inked glove inside out. — *möglich*: `cup_f8_c` (Tag 20, „Finale und Preis“) [Option „Follow him into the corridor.“ › wenn CHAMP(s) !== "gideon"]
- `gideon_x_by_appointment` [habit] At Practice Night he played only by appointment, and his appointment was Georgie; he wrote in his black notebook after every game she won. — *möglich*: `cup_practice` (Tag 16, „Practice Night“) [Option „Ask Gideon for a game.“ › wenn f.every(g => g(s))]; `cup_practice` (Tag 16, „Practice Night“) [Option „Watch Gideon's appointment.“ › wenn !!(s.flags || {})["met_" + id]]
- `gideon_x_dorm` [history] He lives in the Spectral Tower. — **sicher**: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); *möglich*: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) [über dock_consequences › wenn nicht !(ferry_table_lost)]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn !s.flags["met_" + id]]; Freetime gideon [wenn nicht !s.flags["met_" + id] › wenn nicht at(id, s) === k › wenn nicht at(i…]
- `gideon_x_first_aboard` [history] He was first up the ferry gangway, forty minutes early, and held the lounge card table all morning. — *möglich*: `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn lounge_seen › wenn nicht gideon_first_done › wenn nicht table_resolved › O…]; `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn !((chat_gideon_1 || !FMET("gideon")(s)) && chat_gideon_2 && chat_gideon_3 …]
- `gideon_x_georgie_egg` [relation] He keeps Georgie's egg in a sleeve of its own and finds he cannot play it. — *möglich*: Freetime gideon [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `gideon_x_gloves_nervous` [tic] When he is nervous he adjusts his gloves finger by finger. — *möglich*: `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn nicht isle_gideon_done › Option „"Are you nervous?"“]
- `gideon_x_keeps_keys` [habit] He keeps keys whose locks he has never seen, until he knows what they open. — **offen**
- `gideon_x_knows_nobody` [history, tief] From his suite he can see the whole campus, and nobody in it he knows. — *möglich*: `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn nicht isle_gideon_done › Option „"And the view from suite five?"“ › wenn g…]
- `gideon_x_learned_from_book` [history] He learned the game from a book, and then from losing to people who had not read it. — *möglich*: `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn !((chat_gideon_1 || !FMET("gideon")(s)) && chat_gideon_2 && chat_gideon_3 …]
- `gideon_x_measures_inya` [relation] Whenever he passes Miss Bell he stops long enough to say something courteous about her that she never told him (the island paths, a date on her file, her hands), and watches her bristle. — *möglich*: `inya_gid_terraces` (Tag 15–17, „Gideon misst“); `inya_gid_bday` (Tag 18, „Inyas Geburtstag“); `inya_gid_lunch` (Tag 23–25, „Gideon über Hände“)
- `gideon_x_never_invited` [history] People seldom invite him to anything; they inform him of it. — *möglich*: `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn !((chat_gideon_1 || !FMET("gideon")(s)) && chat_gideon_2 && chat_gideon_3 …]
- `gideon_x_no_handshake` [habit] He never shakes hands before a game. — *möglich*: `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn lounge_seen › wenn nicht gideon_talked › wenn nicht met_gideon]; `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn nicht isle_gideon_done › wenn !met_gideon]; `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“) [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]; `cup_r2` (Tag 19, „Cup, Runde 2 und Mittag“) [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]; `cup_r3` (Tag 19, „Cup, Runde 3 und Rana“) [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]; +1
- `gideon_x_q_never_signed` [habit] In the Spectral terrace book his name never appears in the guest column. Residents sign their guests in; he has never had one. — *möglich*: System 71-q-gideon-book.js [wenn !Object.keys(peek(s)).some(k => (peek(s)[k] || {}).by === "G. Pryce")]
- `gideon_x_q_put_me_in` [about_rowan, tief] Rowan put Gideon himself under Friends in the file: true, written down in the terrace book, and the one person the man can't get any more out of. — *möglich*: `q_gideon_draft` (Tag 29–62, „The File III – Der Lesesaal“) [wenn nicht F("leona_knows_gideon")(s) && NF("q_gideon_noticed")(s) › wenn nicht…]
- `gideon_x_q_two_notebooks` [habit, tief] He carries two identical black notebooks. The left-hand pages are the same in both; the right-hand pages are not. — *möglich*: `q_gideon_confront` (Tag 28–60, „The File II – Die vierte Möglichkeit“)
- `gideon_x_reads_faces` [habit] He reads faces while he waits and can tell what people play from the way they leave a room. — *möglich*: `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn !((chat_gideon_1 || !FMET("gideon")(s)) && chat_gideon_2 && chat_gideon_3 …]; `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn nicht isle_gideon_done]
- `gideon_x_reads_results` [habit] He reads everybody's results on the board, and read Rowan's line before his own. — *möglich*: `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“)
- `gideon_x_replays_games` [habit] He goes over every game afterwards, move by move. — *möglich*: `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn lounge_seen › wenn nicht !table_resolved || gideon_after_said › wenn ferry…]
- `gideon_x_runs_for_rep` [plan] He is standing for first-year representative on the Student Council; the ballot is in the second week, against a Rare Hall boy with a clipboard. — *möglich*: Freetime gideon [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `gideon_x_squares_deck` [tic] He squares his deck against the felt, once or twice, to close a subject. — *möglich*: `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn lounge_seen › wenn nicht gideon_first_done]; `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [wenn lounge_seen › wenn met_inya › wenn nicht table_resolved › Option „"Why doe…]; `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [wenn !(table_resolved) › wenn nicht s.minutes >= 610]; `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves]
- `gideon_x_suite_five` [history] He lives in suite five of the Spectral Tower. — *möglich*: `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn lounge_seen › wenn nicht gideon_first_done › Option „"The Commons. That's …]; `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn lounge_seen › wenn nicht gideon_first_done › Option „"You say 'cove' the w…]; `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn lounge_seen › wenn nicht gideon_first_done › Option „"And you're for the t…]
- `gideon_x_sweats` [body, tief] His palms sweat. He wipes the left one on his trousers before he shakes a hand; it is one of the things the gloves are for. — *möglich*: `q_gideon_end` (Tag 31–63, „The File V – Beide Abschriften“) [wenn nicht GF.count(s) === 0 › wenn nicht COLD(s) || NOTICE(s)]
- `gideon_x_watches_first` [habit] He watches newcomers play each other before he decides whom to challenge. — *möglich*: Freetime gideon [wenn nicht !s.flags["met_" + id] › wenn at(id, s) === k]
- `gideon_x_watches_rooms` [habit] He watches who arrives with whom, who carries whose bag and what people do with their hands, and files it. — *möglich*: `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn !((chat_gideon_1 || !FMET("gideon")(s)) && chat_gideon_2 && chat_gideon_3 …]; `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn nicht isle_gideon_done]
- `gideon_x_watching_rowan` [relation] He has taken a particular interest in Rowan, the one name the office wrote in by hand, and reads his results before his own. — *möglich*: `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn lounge_seen › wenn nicht gideon_first_done › wenn nicht table_resolved › O…]; `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves › Option „"What is this really about? You don't ca…]; `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn nicht isle_gideon_done]
- `gideon_1` [trait] He wears white gloves at all times except when shuffling. — **sicher**: `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“); *möglich*: `table_settle` (Tag 1, „Der Behelfstisch an der Kombüse“) [wenn !(table_resolved) › wenn !(!noor_ruled)]; `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn lounge_seen › wenn nicht gideon_talked]; `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn !((chat_gideon_1 || !FMET("gideon")(s)) && chat_gideon_2 && chat_gideon_3 …]; `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [wenn !(table_resolved) › Sieg]; +6
- `gideon_2` [trait] He refers to the Commons as 'the cove' and never sets foot in it of his own accord; a debt of honor is the one thing that will take him there. — *möglich*: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) [wenn nicht !(ferry_table_won)]; `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn lounge_seen › wenn nicht gideon_first_done]; `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn !((chat_gideon_1 || !FMET("gideon")(s)) && chat_gideon_2 && chat_gideon_3 …]; Freetime gideon [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `gideon_3` [trait] He lost the first-year representative election by eleven votes and congratulated the winner flawlessly. — **sicher**: `rep_result` (Tag 12, „Teobalt gewinnt die Wahl“); *möglich*: Freetime gideon [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"] === i › wenn nicht …]; Freetime gideon [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `gideon_4` [trait] He asks a great many questions about other students and remembers every answer. — *möglich*: `table_vouch` (Tag 1, „Rowan bürgt für Inya“) [wenn !(table_resolved) › wenn nicht !(((beat_magnus||beat_georgie)||beat_ashton…]; `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) [wenn nicht !(ferry_table_won)]; `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn lounge_seen › wenn nicht gideon_first_done › Option „"Is that a casual que…]; `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn !((chat_gideon_1 || !FMET("gideon")(s)) && chat_gideon_2 && chat_gideon_3 …]; `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves › Option „"All right. If she's willing, I'll play …]; +6
- `gideon_5` [trait] His deck is a row of guardians that punish whoever attacks first; he never attacks first. — *möglich*: `lounge_watch` (Tag 1, „Gideon gegen den Deckmatrosen“) [wenn !(table_resolved) › wenn !(saw_counter)]; `lounge_binder` (Tag 1, „Tomis Tauschordner und das Notizbuch“); `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn lounge_seen › wenn nicht !table_resolved || gideon_after_said › wenn ferry…]; `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [wenn lounge_seen › wenn !inya_after_said › wenn nicht ferry_inya_won › wenn nic…]; `meet_tomi` (Tag 1, „Tomi und sein Buch“) [Option „"You write down every game at that table. What have you got on him?"“ ›…]; +5
- `gideon_6` [trait] His family's firm makes licensed Pixel Parties sleeves and deck boxes; half the school is using his surname without knowing it. — *möglich*: Freetime gideon [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `gideon_7` [trait] He speaks about his father with a stiff, careful pride, as if describing someone who has been ill. — *möglich*: Freetime gideon [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `gideon_8` [trait] He keeps a small black notebook in his inside pocket and writes in it after conversations. — *möglich*: `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn isle_gideon_done]; `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [über isle_gideon › wenn nicht isle_gideon_done › wenn CHAL_PRE(s) && !!s.flags[…]; `cup_practice` (Tag 16, „Practice Night“) [Option „Watch Gideon's appointment.“ › wenn !!(s.flags || {})["met_" + id]]; Freetime gideon [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `gideon_9` [trait] The narrowest of his four cases holds a violin he has not once opened on the island. — **offen**
- `gideon_x_enjoys_being_right` [trait] He enjoys being right; it happens often enough to count as a hobby. — *möglich*: Freetime gideon [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `gideon_x_never_for_nothing` [trait] He does not play for nothing; a game needs a stake or an audience. — *möglich*: `table_settle` (Tag 1, „Der Behelfstisch an der Kombüse“) [wenn !(table_resolved) › wenn !(!noor_ruled)]; `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [über isle_gideon › wenn nicht isle_gideon_done › wenn CHAL_PRE(s) && !!s.flags[…]
- `gideon_x_pays_debts` [trait] He pays his wagers in person, even when the creditor lives in the Commons. — *möglich*: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) [wenn nicht !(ferry_table_won)]
- `gideon_x_pays_stakes` [trait] He pays his own stakes in person and without fuss. — *möglich*: `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn nicht isle_gideon_done › wenn ferry_table_won]
- `gideon_x_beat_inya_plank` [event] At the Bonfire Mixer he stepped out of the dark when Inya asked whether anybody dared, ended her six-game run on the firelight plank with his gloves on, and said he was just leaving. — *möglich*: `bf_duels` (Tag 5, „Duelle im Feuerschein“) [Option „Put ten Smug Coins on Inya to hold the plank until the shell.“ › wenn (…]; `bf_duels` (Tag 5, „Duelle im Feuerschein“) [Option „Just watch the big plank.“]; `bf_duels` (Tag 5, „Duelle im Feuerschein“) [wenn !!bf_duel_nathan || !!bf_duel_sunny]; Freetime inya [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]; Freetime rana [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn nicht !!s.fl…]; +1
- `gideon_x_edge_of_light` [event] During Fiona's ghost story at the Bonfire Mixer he stood at the very edge of the light, pretending to be leaving, and did not leave until it was over. — *möglich*: `bf_ghost` (Tag 5, „Fionas Geistergeschichte“) [Option „Watch the boy at the edge of the light instead.“]
- `gideon_x_mainland_money` [event] He tried to tip a deckhand with a thick fold of mainland notes and was told they are worthless past the arch. — **sicher**: `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `gideon_x_placement` [event] He went 2–1 in the placements. — *möglich*: `pl_board` (Tag 1, „Die Ergebnistafel am Weg“) [wenn PL_PH(s) === p]; `pl_r3_watch` (Tag 1, „Pause 3: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]; Freetime gideon [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `gideon_x_placement_r1` [event] He beat Livvie in his first placement game. — *möglich*: `pl_r1_watch` (Tag 1, „Pause 1: Zuschauen an den Tischen“) [wenn nicht !!s.flags[id]]
- `gideon_x_placement_r2` [event] He lost to Georgie in his second placement game. — *möglich*: `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“)
- `gideon_x_q_asked_nathan` [event] In Rowan's second month he asked Nathan, very politely and at the Duel Terraces, whether Rowan snores and whether he gets letters, and what the letters smell like. Then he wrote it down. — *möglich*: `q_gideon_start` (Tag 28–56, „The File I – Zwei Frühstücke“) [wenn nicht !f(s)]; `q_gideon_start` (Tag 28–56, „The File I – Zwei Frühstücke“) [wenn !f(s)]
- `gideon_x_q_brant_iou` [event] He paid Brant Kessler's lost Charter stake of eight hundred coins at the Rare Hall gate and wrote a third IOU in Brant's name. — *möglich*: `q_livvie_brant` (Tag 33–54, „Two Columns II – Brants Rolle“) [wenn nicht !f(s)]
- `gideon_x_q_clean` [event] He and Rowan built a file about Rowan in the Library reading room that was entirely true and useless to the man it was for. He copied it into both notebooks; for once the right-hand pages matched. — *möglich*: `q_gideon_draft` (Tag 29–62, „The File III – Der Lesesaal“) [wenn nicht F("leona_knows_gideon")(s) && NF("q_gideon_noticed")(s) › wenn nicht…]
- `gideon_x_q_first_signed` [event] He had never signed anyone into the Spectral terrace book until he signed in Rowan, the night he told him about the file. — *möglich*: `q_gideon_confront` (Tag 28–60, „The File II – Die vierte Möglichkeit“)
- `gideon_x_q_glove` [event] He gave Rowan his left glove, the week the file went out. — *möglich*: `q_gideon_end` (Tag 31–63, „The File V – Beide Abschriften“) [wenn nicht GF.count(s) === 0 › wenn nicht COLD(s) || NOTICE(s)]; `q_gideon_end` (Tag 31–63, „The File V – Beide Abschriften“) [wenn nicht GF.count(s) === 0 › wenn COLD(s) || NOTICE(s)]
- `gideon_x_q_livvie_offer` [event] He offered to change Livvie's coins into his mainland notes one for one, with no limit, for a small favor later. — **offen**
- `gideon_x_q_noticed` [event] He saw on Leona that Rowan had told her something about him, took the file back and sent the best draft they had without him. — *möglich*: `q_gideon_draft` (Tag 29–62, „The File III – Der Lesesaal“) [wenn F("leona_knows_gideon")(s) && NF("q_gideon_noticed")(s)]
- `gideon_x_refuses_inya` [event] On the ferry he held the lounge table from before dawn, won three in a row and would not play Inya. — **sicher**: `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“)
- `gideon_x_gloves_reason` [opinion] He says the gloves are manners: clean hands for touching things that belong to other people. — *möglich*: `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn !((chat_gideon_1 || !FMET("gideon")(s)) && chat_gideon_2 && chat_gideon_3 …]
- `gideon_x_knows_evaluator` [opinion] In the Tower everybody is being evaluated by somebody; he simply prefers to know by whom. — *möglich*: Freetime gideon [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `gideon_x_mocks_fiona` [opinion] He sneers at Fiona as 'the cove's witch' and at Sammy as her apprentice. — *möglich*: `sf_defend` (Tag 12, „Sammy verteidigt Fiona am Ladder Board“)
- `gideon_x_no_clubs` [opinion] He has no use for clubs: 'a list of people who want to be seen wanting the same thing. Useful, as lists go.' — *möglich*: Freetime gideon [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `gideon_x_q_four_ways` [opinion, tief] He thinks there are four ways to answer the man he owes: send nothing, send lies, send the truth, or send a file that is entirely true and entirely useless. Only the fourth needs the person it is about. — *möglich*: `q_gideon_confront` (Tag 28–60, „The File II – Die vierte Möglichkeit“)
- `gideon_x_table_rule` [opinion] At a table he holds, he only plays people who have beaten somebody worth beating, and he turned Inya away for her gray collar. — *möglich*: `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn lounge_seen › wenn nicht gideon_first_done › wenn nicht table_resolved]; `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved) › Sieg]; `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves]; `inya_finds_rowan` (Tag 1, „Inya holt sich ihren Gegner“) [wenn !lounge_seen]
- `gideon_x_tables_positions` [opinion] He thinks a table nobody sits at is furniture, and a table somebody holds is a position. — *möglich*: `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn !((chat_gideon_1 || !FMET("gideon")(s)) && chat_gideon_2 && chat_gideon_3 …]
- `gideon_want` [want, tief] To be the one who holds the file, so that nobody can ever do to him what was done to his father. — *möglich*: Freetime gideon [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `gideon_fear` [fear, tief] Being found out as a debtor's son and a spy — and, worse, as someone nobody would miss. — **offen**
- `gideon_like_1` [like] Being underestimated and then acknowledged — **offen**
- `gideon_like_2` [like] Information offered freely — **offen**
- `gideon_like_3` [like] Good manners, pressed clothes — *möglich*: `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn lounge_seen › wenn nicht gideon_first_done › Option „"And you're for the t…]; Freetime gideon [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `gideon_like_4` [like] Being beaten by better play (he respects it and hates that he does) — *möglich*: Freetime gideon [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `gideon_like_5` [like] Being treated decently when he has given no reason — **offen**
- `gideon_like_6` [like] Discretion — *möglich*: Freetime gideon [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `gideon_x_enjoys_moment` [like] What he enjoys in a game is the moment just before his opponent understands what has already happened. — *möglich*: `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn !((chat_gideon_1 || !FMET("gideon")(s)) && chat_gideon_2 && chat_gideon_3 …]
- `gideon_dislike_1` [dislike] Being asked how the family business is doing — *möglich*: Freetime gideon [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `gideon_dislike_2` [dislike] Sloppiness — *möglich*: Freetime gideon [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `gideon_dislike_3` [dislike] Georgie's 'sorry' — *möglich*: Freetime gideon [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `gideon_dislike_4` [dislike] Anyone reading over his shoulder — *möglich*: `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [Option „Lean over for a look at the top card.“ › wenn !saw_beasts]; Freetime gideon [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `gideon_dislike_5` [dislike] Loud loyalty — *möglich*: Freetime gideon [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `gideon_dislike_6` [dislike] Being pitied — *möglich*: Freetime gideon [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
- `gideon_x_blind_spots` [dislike] He dislikes any place he cannot see into, like the Commons, which is hidden from the Tower. — *möglich*: `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn !((chat_gideon_1 || !FMET("gideon")(s)) && chat_gideon_2 && chat_gideon_3 …]
- `gideon_secret` [secret, tief] Gideon is not what he dresses as. Pryce & Hallam, his family's firm, has made licensed Pixel Parties accessories — sleeves, playmats, deck boxes — for twenty years, and it is hollow: the company is in debt to an investment fund controlled by Lucian Marrow, who holds his father's note and could call it tomorrow. Gideon was sixteen when he sat in a car beside his father, Howard, a proud man, and watched him cry after a meeting with 'the fund'. He learned the lesson whole: loyalty is for people who cannot afford anything else; be the one holding the file. Marrow keeps him, in his own phrase, 'on a leash of debt' and has promised a guaranteed pro contract at the end of it. The job: be eyes and ears. He reports by a prepaid phone, calling Marrow 'sir' — Viktor Hale's maps (kept in the left pannier), Inya's Thursday visits to her grandfather's workshop, Chuck's sea-chest, the count of first prints in the Archive case, and what Professor Santángel's lab is really doing (Marrow does not trust Santángel either). He worked out who 'Inya Bell' is by himself and told Marrow on Day 14, and could not resist hinting at it to her face days before the roster was printed. The elitism is camouflage laid on with a trowel by a boy terrified of anyone learning that the money is gone; the gloves are because his hands sweat. Contradiction: he despises the Commons kids for being exactly as precarious as he is. He likes Ashton more than he intends to — Ashton is kind to him without wanting anything, which Gideon cannot parse — and he is unsettled by Georgie, who beat him in the placements and said 'sorry'. Private habit: he writes his reports twice, once true and once as sent. The violin (gideon_9): he played from five to fifteen, seriously, and his father paid for a conservatory audition in the spring the firm began to fail; after the car and 'the fund' he stopped, because it was the one thing he did that could not be turned into a file or an invoice. The case goes everywhere with him and has not been opened on the island. Howard still asks on the telephone whether he is 'keeping up the fiddle', and Gideon says yes; it is the only lie he tells his father. When anyone plays, his gloved fingers keep time on a seam.
Canon v2: he still spies for Marrow (on Inya, Viktor, Chuck, the Umbra recruitment). He is clever enough to notice '{H}' early and afraid of it in a way he cannot explain. If {H}'s shape is publicly exposed, Marrow coaches him to offer the Visitor a game for 'a share of whatever you are'; it names 'a place to stay', he loses, and from then on the Visitor wears Gideon. He is suppressed, not dead, and can be restored. If not, his arc is the choice between Marrow and the first people who were ever decent to him. — **offen**
- `gideon_x_q_man_owed` [secret, tief] There is a man his family owes a great deal of money. Gideon sends him a paper on every first-year worth noticing: what they need, what they fear, whom they love. On Sundays at seven. — *möglich*: `q_gideon_confront` (Tag 28–60, „The File II – Die vierte Möglichkeit“)
- `gideon_deck` [deck] Plays Guardians of the Treasure Cave (Guardian Beasts). — *möglich*: `lounge_watch` (Tag 1, „Gideon gegen den Deckmatrosen“) [wenn !(table_resolved) › wenn !(saw_counter)]; `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“) [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]; `cup_r2` (Tag 19, „Cup, Runde 2 und Mittag“) [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]; `cup_r3` (Tag 19, „Cup, Runde 3 und Rana“) [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]; `cup_r4` (Tag 19, „Cup, die Bubble und der Cut“) [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]; +2

### Was Gideon Pryce über Rowan erfahren kann

- `rowan_x_wildcard` He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn lounge_seen › wenn nicht gideon_first_done › Option „"They never…]; `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves]
- `rowan_x_no_jacket` He arrived without a red jacket; his was issued on the island. — `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn lounge_seen › wenn nicht gideon_first_done › Option „"They never…]; `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves]
- `rowan_x_scouted_gideon` He watched Gideon's counter-game closely at the ferry table. — `lounge_watch` (Tag 1, „Gideon gegen den Deckmatrosen“) [wenn !(table_resolved) › wenn !(saw_counter)]
- `rowan_x_ferry_wins` He beat at least one ranked Spectral first-year on the ferry before it docked. — `table_vouch` (Tag 1, „Rowan bürgt für Inya“) [wenn !(table_resolved) › wenn nicht !(((beat_magnus||beat_georgie)||b…]
- `rowan_x_built_table` He built a makeshift second table in the ferry lounge so that Gideon would finally play Inya. — `table_settle` (Tag 1, „Der Behelfstisch an der Kombüse“) [wenn !(table_resolved) › wenn !(!noor_ruled)]
- `rowan_x_carried_gideon_cases` He lost to Gideon at the ferry table and carried his four cases up to the Spectral Tower in front of the whol… — `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) [über dock_consequences › wenn nicht !(ferry_table_lost)]
- `rowan_x_bungalow7` He lives in Bungalow 7 in the Commons with Nathan and Baylee. — **sicher** `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `rowan_x_faces_door` He tends to stop where he can see the door. — `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn lounge_seen › wenn nicht gideon_first_done › wenn nicht table_re…]
- `rowan_x_commons` He is housed in the Commons, the gray-collar dorm on the beach. — `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn lounge_seen › wenn nicht gideon_first_done]
- `rowan_x_first_table` He had never played on a physical table in front of people before the placements. — `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn !((chat_gideon_1 || !FMET("gideon")(s)) && chat_gideon_2 && chat…]
- `rowan_2` Learned the game on a cracked phone between folding shifts. — `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn !((chat_gideon_1 || !FMET("gideon")(s)) && chat_gideon_2 && chat…]
- `rowan_x_quiet_face` His face is quiet and very hard to read. — `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn !((chat_gideon_1 || !FMET("gideon")(s)) && chat_gideon_2 && chat…]
- `rowan_x_reads_decks` Given a deck's name, he recites its whole plan and its weak point under his breath, as if reading it off a bo… — `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“)
- `rowan_x_hands_shake` His hands shake at a physical table until the first card goes down. — `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved)]
- `rowan_deck` Plays Gather That Storm!. — `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved)]; `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [wenn !(table_resolved)]; `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“) [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] ==…]; `cup_r2` (Tag 19, „Cup, Runde 2 und Mittag“) [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] ==…]; +4
- `rowan_x_ferry_table` How his game at the ferry lounge table went (against Inya or Gideon, won or lost). — `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved) › Sieg]; `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved) › Niederlage]; `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [wenn !(table_resolved) › Sieg]; `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [wenn !(table_resolved) › Niederlage]
- `rowan_x_tipped_inya` He told Inya how to beat Gideon at the ferry table: make him attack first. — `table_inya_vs_gideon` (Tag 1, „Inya gegen Gideon“) [wenn !(table_resolved) › wenn nicht !(inya_has_tip)]
- `rowan_x_placement_r1` How his first placement game, against Rana Marika, went. — `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“)
- `rowan_x_placement_r2` How his second placement game went. — `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“)
- `rowan_x_dozed_orientation` He nodded off at Orientation and stood up last when Coach Delgado had the hall stand, so the whole hall had t… — `or_hall` (Tag 2, „Orientation in der Monia Hall“) [wenn !!s.flags[k]]
- `rowan_x_cup_top8` Rowan made the Freshman Cup's top eight and played on the arena stage. — `cup_r4` (Tag 19, „Cup, die Bubble und der Cut“) [wenn SEED(s) > 0]
- `rowan_x_cup_final` Rowan reached the final of the Freshman Cup. — `cup_f8_b` (Tag 20, „Halbfinale“) [wenn nicht !f(s) › wenn DU(s, "cup_sf")]
- `rowan_x_cup_won` Rowan won the Freshman Cup; his name is to be painted on the arena wall. — `cup_f8_c` (Tag 20, „Finale und Preis“) [wenn CHAMP(s) === "rowan"]
- `rowan_x_q_asked_alone` He asked Gideon for a word away from the others, at the far end of the Spectral terrace balustrade, before he… — `q_gideon_confront` (Tag 28–60, „The File II – Die vierte Möglichkeit“)
- `rowan_x_q_shook_hand` He shook Gideon's bare hand on the Spectral terrace the Sunday the file went out. — `q_gideon_end` (Tag 31–63, „The File V – Beide Abschriften“) [wenn nicht GF.count(s) === 0 › wenn nicht COLD(s) || NOTICE(s)]
- `rowan_x_placement_record` How Rowan did in the placements (his record and provisional rank). — Freetime gideon [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.…]
- `rowan_x_reached_notebook` He reached for Gideon's black notebook on the Tower terrace, uninvited. — Freetime gideon [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.…]
- `rowan_x_asked_pryce_business` He asked Gideon how the family sleeve business was doing. — Freetime gideon [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.…]

### Affection zu Rowan

- Start: **3** (Bibel `system.START_AFFINITY`). Stufen: Stranger ≤25, Friendly ≤50, Friend ≤75, Trusted ≤100. Im Code: `AFFV("gideon", n)` prüft den Zuwachs ab Start (n = Zielwert − 3).
- Sicher erreicht (Pflichtszenen ohne Bedingung): +0 → mindestens 3.
- Quellen (97):
  - +1 `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) „Answered plainly“ [wenn lounge_seen › wenn nicht gideon_first_done › Option „"They never sent one.…]
  - +2 `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) „Heard the real question“ [wenn lounge_seen › wenn nicht gideon_first_done › Option „"Is that a casual que…]
  - +1 `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) „Saw the arrangement“ [wenn lounge_seen › wenn nicht gideon_first_done › wenn nicht table_resolved › O…]
  - +1 `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) „Asked what he had filed“ [wenn lounge_seen › wenn nicht gideon_first_done › wenn nicht table_resolved › O…]
  - +1 `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) „Did not flinch“ [wenn lounge_seen › wenn nicht gideon_first_done › Option „"You say 'cove' the w…]
  - +1 `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) „Noticed the collar“ [wenn lounge_seen › wenn nicht gideon_first_done › Option „"And you're for the t…]
  - +1 `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) „Said it without pity“ [wenn !((chat_gideon_1 || !FMET("gideon")(s)) && chat_gideon_2 && chat_gideon_3 …]
  - +2 `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) „Asked the second question“ [wenn !((chat_gideon_1 || !FMET("gideon")(s)) && chat_gideon_2 && chat_gideon_3 …]
  - +1 `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) „Watched his hands“ [wenn !((chat_gideon_1 || !FMET("gideon")(s)) && chat_gideon_2 && chat_gideon_3 …]
  - +1 `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) „Nearly made him smile“ [wenn !((chat_gideon_1 || !FMET("gideon")(s)) && chat_gideon_2 && chat_gideon_3 …]
  - +2 `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) „Was honest with him“ [wenn !((chat_gideon_1 || !FMET("gideon")(s)) && chat_gideon_2 && chat_gideon_3 …]
  - +1 `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) „Gave him a true answer“ [wenn !((chat_gideon_1 || !FMET("gideon")(s)) && chat_gideon_2 && chat_gideon_3 …]
  - +2 `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) „Did not let it go“ [wenn !((chat_gideon_1 || !FMET("gideon")(s)) && chat_gideon_2 && chat_gideon_3 …]
  - +1 `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) „Kept the screen on“ [wenn !((chat_gideon_1 || !FMET("gideon")(s)) && chat_gideon_2 && chat_gideon_3 …]
  - -1 `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) „Apologized for his feelings“ [wenn !((chat_gideon_1 || !FMET("gideon")(s)) && chat_gideon_2 && chat_gideon_3 …]
  - +1 `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) „Gave him nothing“ [wenn !((chat_gideon_1 || !FMET("gideon")(s)) && chat_gideon_2 && chat_gideon_3 …]
  - +1 `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) „Held his gaze“ [wenn !((chat_gideon_1 || !FMET("gideon")(s)) && chat_gideon_2 && chat_gideon_3 …]
  - +1 `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) „Read him correctly“ [wenn !((chat_gideon_1 || !FMET("gideon")(s)) && chat_gideon_2 && chat_gideon_3 …]
  - +3 `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) „Invited him anyway“ [wenn !((chat_gideon_1 || !FMET("gideon")(s)) && chat_gideon_2 && chat_gideon_3 …]
  - +2 `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) „Read his deck“ [Option „"I watched your game with the deckhand. Guardian Beasts, one beside the…]
  - +1 `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) „Asked him straight“ [wenn nicht isle_gideon_done › Option „"You looked for my name before your own?"“]
  - +2 `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) „Asked, without mocking“ [wenn nicht isle_gideon_done › Option „"Are you nervous?"“]
  - +1 `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) „Paid his stake“ [über isle_gideon › wenn nicht isle_gideon_done › wenn CHAL_PRE(s) && !!s.flags[…]
  - +1 `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) „Paid his stake“ [über isle_gideon › wenn nicht isle_gideon_done › wenn CHAL_PRE(s) && !!s.flags[…]
  - -1 `or_tour_stations` (Tag 2, „Die Commons-Tour mit Tavita von Brunnen bis Tor“) „Answered for her“ [Option „"Best view of the stage is from the top. Ask anyone who's paid for a ti…]
  - -1 `or_lunch_tables` (Tag 2, „Die fünf Mittagstische“) „Sat at the Tower end“
  - +1 `cp150_d3` (Tag 3, „Table Practicum, erste Stunde (Coach Delgado)“) „A proper game“ [Sieg]
  - +1 `cp150_d3` (Tag 3, „Table Practicum, erste Stunde (Coach Delgado)“) „A proper game“ [Niederlage]
  - +1 `rep_result` (Tag 12, „Teobalt gewinnt die Wahl“) „Noticed that I meant it“ [wenn KNOWS(s, "gideon_x_runs_for_rep") › Option „"You shook his hand like you m…]
  - -1 `rep_result` (Tag 12, „Teobalt gewinnt die Wahl“) „Rubbed it in“ [wenn KNOWS(s, "gideon_x_runs_for_rep") › Option „"Eleven's a lot. Maybe they ju…]
  - +1 `q_nathan_leads` (Tag 13–25, „The Evidence II – Wer was verloren hat“) „Offered discretion“ [Option „"It stays out of Nathan's notebook. You have my word."“]
  - -3 `q_nathan_ways` (Tag 13–25, „The Evidence IV – Tavita, Bex oder die Charter“) „Gave my name to the proctor after promising discretion“ [wenn f.every(g => g(s))]
  - -1 `q_nathan_ways` (Tag 13–25, „The Evidence IV – Tavita, Bex oder die Charter“) „My name in a first-year's notebook“ [wenn f.every(g => g(s))]
  - +1 `inya_gid_terraces` (Tag 15–17, „Gideon misst“) „Answered my question with a question“ [Option „"Which gardener?"“]
  - +1 `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]
  - +1 `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]
  - +1 `cup_r2` (Tag 19, „Cup, Runde 2 und Mittag“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]
  - +1 `cup_r2` (Tag 19, „Cup, Runde 2 und Mittag“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]
  - +1 `cup_r3` (Tag 19, „Cup, Runde 3 und Rana“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]
  - +1 `cup_r3` (Tag 19, „Cup, Runde 3 und Rana“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]
  - +1 `cup_r4` (Tag 19, „Cup, die Bubble und der Cut“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]
  - +1 `cup_r4` (Tag 19, „Cup, die Bubble und der Cut“) „A proper Cup game“ [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] === id › wen…]
  - +1 `cup_f8_b` (Tag 20, „Halbfinale“) „A real match on the stage“ [wenn nicht !f(s) › wenn nicht !f(s) › Sieg]
  - +1 `cup_f8_b` (Tag 20, „Halbfinale“) „A real match on the stage“ [wenn nicht !f(s) › wenn nicht !f(s) › Niederlage]
  - +1 `cup_f8_c` (Tag 20, „Finale und Preis“) „A real match on the stage“ [wenn nicht !f(s) › wenn nicht !f(s) › Sieg]
  - +1 `cup_f8_c` (Tag 20, „Finale und Preis“) „A real match on the stage“ [wenn nicht !f(s) › wenn nicht !f(s) › Niederlage]
  - +2 `q_gideon_confront` (Tag 28–60, „The File II – Die vierte Möglichkeit“) „Asked me alone, and listened“
  - +1 `q_gideon_draft` (Tag 29–62, „The File III – Der Lesesaal“) „Put me in my own file“ [wenn nicht F("leona_knows_gideon")(s) && NF("q_gideon_noticed")(s) › wenn nicht…]
  - +2 `q_gideon_draft` (Tag 29–62, „The File III – Der Lesesaal“) „Built a useless file with me“ [wenn nicht F("leona_knows_gideon")(s) && NF("q_gideon_noticed")(s) › wenn nicht…]
  - -3 `q_gideon_draft` (Tag 29–62, „The File III – Der Lesesaal“) „Told someone about me“ [wenn F("leona_knows_gideon")(s) && NF("q_gideon_noticed")(s)]
  - +3 `q_gideon_end` (Tag 31–63, „The File V – Beide Abschriften“) „Shook my hand“ [wenn nicht GF.count(s) === 0 › wenn nicht COLD(s) || NOTICE(s) › wenn RES(s).cl…]
  - +1 `q_gideon_end` (Tag 31–63, „The File V – Beide Abschriften“) „Shook my hand“ [wenn nicht GF.count(s) === 0 › wenn nicht COLD(s) || NOTICE(s) › wenn !RES(s).c…]
  - -2 `q_gideon_end` (Tag 31–63, „The File V – Beide Abschriften“) „Gave you the glove and nothing else“ [wenn nicht GF.count(s) === 0 › wenn COLD(s) || NOTICE(s)]
  - -2 `q_gideon_end` (Tag 31–63, „The File V – Beide Abschriften“) „Left me to send the truth“ [wenn GF.count(s) === 0]
  - +3 `q_gideon_end` (Tag 31–63, „The File V – Beide Abschriften“) „Shook my hand“ [wenn nicht GF.count(s) === 0 › wenn nicht COLD(s) || NOTICE(s) › wenn RES(s).cl…]
  - +1 `q_gideon_end` (Tag 31–63, „The File V – Beide Abschriften“) „Shook my hand“ [wenn nicht GF.count(s) === 0 › wenn nicht COLD(s) || NOTICE(s) › wenn !RES(s).c…]
  - -2 `q_gideon_end` (Tag 31–63, „The File V – Beide Abschriften“) „Gave you the glove and nothing else“ [wenn nicht GF.count(s) === 0 › wenn COLD(s) || NOTICE(s)]
  - -2 `q_gideon_end` (Tag 31–63, „The File V – Beide Abschriften“) „Left me to send the truth“ [wenn GF.count(s) === 0]
  - +1 System 50l-ladder.js „You were a good sport after a ranked game“ [wenn nicht V(s).dp_back === 1 › wenn V(s).lr_post === k && s.location === "duel…]
  - -1 System 50l-ladder.js „You gloated after a ranked game“ [wenn nicht V(s).dp_back === 1 › wenn V(s).lr_post === k && s.location === "duel…]
  - +1 System 50l-ladder.js „You took a ranked loss like a rival“ [wenn nicht V(s).dp_back === 1 › wenn V(s).lr_post === k && s.location === "duel…]
  - -1 System 50l-ladder.js „Turned down their ranked challenge“ [Option „"Not today."“]
  - -1 Freetime gideon „Was careless about it“ [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
  - -2 Freetime gideon „Reached for my notebook“ [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
  - +1 Freetime gideon „Didn't ask about my record“ [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
  - -1 Freetime gideon „Mocked how I pay attention“ [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
  - +1 Freetime gideon „Paid the debt honestly“ [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"] === i › wenn nicht …]
  - -1 Freetime gideon „Recommended fun to me“ [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
  - +1 Freetime gideon „Watched without commenting“ [wenn nicht !!s.flags[seen] && !!s.flags["met_" + id] › wenn nicht !s.flags["met…]
  - +1 Freetime gideon „Paid the debt honestly“ [wenn !!s.flags[k] › wenn nicht !!s.vars && s.vars[v + "_i"] === i › wenn nicht …]
  - … und 27 weitere

### Grundhaltungen (Wissenskatalog `relBase`)

- inya>gideon -2 ab Tag 14 „distrusts“: He is polite to her in a way that feels like being measured.
- ashton>gideon +2 ab Tag 3 „friends“: The nearest thing he has to a male friend in the Tower; assumes they are the same kind of rich.
- georgie>gideon -2 ab Tag 1 „distrusts“: He is polite and it feels like being laughed at. She beat him in the placements and said sorry.
- teobalt>gideon -1 ab Tag 10 „rivals“: The one opponent whose courtesy he does not trust.
- pippa>gideon -2 ab Tag 20 „distrusts“: He never appears relaxed in a single frame — and there is one photo of him she has not shown anyone.
- gideon>inya -1 ab Tag 14 „rivals“: He worked out who 'Inya Bell' really is by the second week, reported it, and could not resist hinting at it to her face.
- gideon>ashton +2 ab Tag 3 „friends“: Kind to him without wanting anything, which Gideon cannot work out. Useful cover, and more than that.
- gideon>georgie -1 ab Tag 1 „rivals“: A child beat him and apologized. He has not got over either half.
- gideon>teobalt -1 ab Tag 10 „rivals“: Lost the first-year rep election to him by eleven votes and shook his hand flawlessly.
- gideon>pippa -2 ab Tag 20 „distrusts“: She points that camera at everything. He would like to know what is on it.
- gideon>marrow +1 ab Tag 0 „owes“: Marrow pays his fees and his tailor. Gideon reports to him weekly.
- gideon>santangel -2 ab Tag 8 „distrusts“: Watches the professor's lab on Marrow's behalf; Marrow does not trust Santángel either.
- gideon>brant -2 ab Tag 15 „distrusts“: Holds two of Brant's IOUs and uses him for errands; thinks him a blunt instrument.
- gideon>magnus +2 ab Tag 2 „friends“: Useful, tireless and incapable of discretion. Gideon lets him talk and takes notes.
- gideon>tobias -3 ab Tag 6 „enemies“: A thug in a hood who has been seen on the Spectral stairs. Gideon has reported it and been ignored.
- gideon>anni -2 ab Tag 5 „distrusts“: A floor monitor with a red pen and a notebook of who is in the corridor at night. Inconvenient.
- gideon>tariq -2 ab Tag 20 „distrusts“: A work-study archivist who writes down who asks for what. An obstacle — and, if needed, a scapegoat with gloves of his own.
- brant>gideon +1 ab Tag 15 „owes“: Owes Gideon money and a favor, and does not know who Gideon answers to.
- santangel>gideon +2 ab Tag 8 „protégé“: Thinks Pryce is simply a keen student who asks good questions about old cards.
- marrow>gideon +2 ab Tag 0 „protégé“: His eyes and ears on campus: a debtor's son who understands who holds the file.
- magnus>gideon +2 ab Tag 2 „friends“: The suite next door: someone else who thinks the Commons qualifier was a mistake.
- fiona>gideon -2 ab Tag 10 „distrusts“: The boy in white gloves is rude to everyone near her and has never spoken to her directly. She finds it tiresome.
- tobias>gideon -3 ab Tag 6 „enemies“: White gloves. Says 'the cove'. Top of the list.
- anni>gideon -2 ab Tag 5 „distrusts“: The suite two doors down keeps hours that are not in any timetable. It is in the book.
- tariq>gideon -2 ab Tag 20 „distrusts“: White gloves that are not archive issue, and too many questions about the case count and the admissions register.
- thandi>gideon -2 ab Tag 6 „distrusts“: Polite, gloved, and far too interested in who signs for whom.

Änderungen in Szenen:
- Haltung inya→gideon -1 (He dismissed her three wins as three nobodies.) — `table_vouch` (Tag 1, „Rowan bürgt für Inya“) [wenn !(table_resolved) › wenn nicht !(((beat_magnus||beat_g…]
- Haltung gideon→noor -1 (She ruled against him in front of the whole lounge.) — `table_settle` (Tag 1, „Der Behelfstisch an der Kombüse“) [wenn !(table_resolved) › wenn !(!noor_ruled)]
- Haltung inya→gideon +1 (He finally played her and agreed to a rematch.) — `table_settle` (Tag 1, „Der Behelfstisch an der Kombüse“) [wenn !(table_resolved) › wenn !(!noor_ruled)]
- Haltung gideon→inya +1 (She waited him out for six turns at the table.) — `table_settle` (Tag 1, „Der Behelfstisch an der Kombüse“) [wenn !(table_resolved) › wenn !(!noor_ruled)]
- Haltung gideon→nathan -1 (Nathan barged in as an uninvited second carrier, shouting.) — `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) [über dock_consequences › wenn nicht !(ferry_table_lost) › O…]
- Haltung gideon→baylee -1 (Baylee faced him down over the carrying terms.) — `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“) [über dock_consequences › wenn nicht !(ferry_table_lost) › O…]
- Haltung gideon→nathan -1 (Called him the glove guy within earshot) — `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn lounge_seen › wenn nicht gideon_first_done › wenn foll…]
- Haltung inya→gideon -2 (Kept the table closed to her after her loss, in front of th…) — `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved) › Sieg]
- Haltung gideon→inya +1 (Out-waited him at his own table) — `table_inya_vs_gideon` (Tag 1, „Inya gegen Gideon“) [wenn !(table_resolved) › wenn nicht !(inya_has_tip)]
- Haltung inya→gideon -1 (Beat her at his table and sent her up the hill with his cas…) — `table_inya_vs_gideon` (Tag 1, „Inya gegen Gideon“) [wenn !(table_resolved) › wenn !(inya_has_tip)]
- Haltung inya→gideon -2 (Refused her a game for her gray collar in front of the salo…) — `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves]
- Haltung tomi→gideon -1 (Turned a gray collar away from a public table) — `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves]
- Haltung anni→gideon -1 (Declined a challenger on the color of her collar) — `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves]
- Haltung inya→gideon -1 (Shut the table without ever giving her a game) — `table_default` (Tag 1, „Gideon schließt den Tisch“) [wenn !(table_resolved) › wenn nicht !(s.location==="ferry_l…]
- Haltung gideon→inya +1 (Carried all four cases herself and refused the porter) — `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn nicht isle_gideon_done › wenn ferry_inya_lost]
- Haltung sammy→gideon -2 (Mocked Fiona as the cove witch) — `sf_defend` (Tag 12, „Sammy verteidigt Fiona am Ladder Board“)
- Haltung fiona→gideon -1 (Called her a witch and Sammy her apprentice) — `sf_defend` (Tag 12, „Sammy verteidigt Fiona am Ladder Board“)
- Haltung gideon→rowan -1 (Saw me at the cove) — `bf_ghost` (Tag 5, „Fionas Geistergeschichte“) [Option „Watch the boy at the edge of the light instead.“]
- Haltung gideon→rowan -1 (Spoke for Miss Bell at the Terraces) — `inya_gid_terraces` (Tag 15–17, „Gideon misst“) [Option „"She's busy, Gideon. So am I."“]
- Haltung inya→gideon -1 (Measured me at the Terraces in front of Vance) — `inya_gid_terraces` (Tag 15–17, „Gideon misst“)
- Haltung gideon→rowan -1 (Told me what to read) — `inya_gid_bday` (Tag 18, „Inyas Geburtstag“) [Option „"Read something else, Pryce."“]
- Haltung inya→gideon -1 (Read my birthday off a file and said so) — `inya_gid_bday` (Tag 18, „Inyas Geburtstag“)
- Haltung gideon→rowan -1 (Moved me out of the light) — `inya_gid_lunch` (Tag 23–25, „Gideon über Hände“) [Option „"You're in her light, Gideon."“]
- Haltung inya→gideon -1 (Talked about hands and organizers at my table) — `inya_gid_lunch` (Tag 23–25, „Gideon über Hände“)

### Flags rund um Gideon Pryce (gesetzt → gelesen)

- `bet_gideon` ← `meet_tomi` (Tag 1, „Tomi und sein Buch“) → `table_payout` (Tag 1, „Tomi zahlt die Wetten aus“), `meet_tomi` (Tag 1, „Tomi und sein Buch“)
- `bf_watched_gideon` ← `bf_ghost` (Tag 5, „Fionas Geistergeschichte“) → nirgends gelesen
- `chal_gideon_no` ← `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) → nirgends gelesen
- `deck_skipped_gideon` ← `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) → `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“)
- `georgie_egg_gideon` ← Freetime georgie → Logik in 93-talk-g4.js
- `gideon_after_said` ← `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) → `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“)
- `gideon_brant_iou3` ← `q_livvie_brant` (Tag 33–54, „Two Columns II – Brants Rolle“) → nirgends gelesen
- `gideon_challenge_said` ← `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“), `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“), `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) → `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“)
- `gideon_curious_aloud` ← `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) → `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“), `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“)
- `gideon_has_georgie_egg` ← `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) → Freetime gideon, Logik in 93-talk-g4.js
- `gideon_invited` ← `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) → `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“)
- `gideon_knows_online` ← `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) → `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“)
- `gideon_owed_answer` ← `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) → Logik in 93-talk-g4.js
- `gideon_owed_asked` ← Freetime gideon → Logik in 93-talk-g4.js
- `gideon_owed_paid` ← Freetime gideon → Logik in 93-talk-g4.js
- `gideon_rule_stated` ← `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) → `lounge_watch` (Tag 1, „Gideon gegen den Deckmatrosen“)
- `gideon_said_cove` ← `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) → `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“)
- `gideon_scouts_rowan` ← `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“), `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) → nirgends gelesen
- `gideon_talked` ← `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) → `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“)
- `leona_knows_gideon` ← `q_gideon_leona` (Tag 30–62, „The File IV – Idle Interest“) → Logik in 71-q-gideon.js
- `q_gideon_admit` ← `q_gideon_confront` (Tag 28–60, „The File II – Die vierte Möglichkeit“) → Freetime magnus, Logik in 71-q-gideon.js
- `q_gideon_clean` ← `q_gideon_draft` (Tag 29–62, „The File III – Der Lesesaal“) → nirgends gelesen
- `q_gideon_cold` ← `q_gideon_draft` (Tag 29–62, „The File III – Der Lesesaal“), `q_gideon_end` (Tag 31–63, „The File V – Beide Abschriften“) → Logik in 71-q-gideon.js
- `q_gideon_denied` ← `q_gideon_confront` (Tag 28–60, „The File II – Die vierte Möglichkeit“) → Logik in 71-q-gideon.js
- `q_gideon_ended` ← `q_gideon_end` (Tag 31–63, „The File V – Beide Abschriften“) → Logik in 71-q-gideon.js
- `q_gideon_lapsed` ← `q_gideon_end` (Tag 31–63, „The File V – Beide Abschriften“) → Logik in 71-q-gideon.js
- `q_gideon_leona_kept` ← `q_gideon_leona` (Tag 30–62, „The File IV – Idle Interest“) → nirgends gelesen
- `q_gideon_nathan` ← `q_gideon_start` (Tag 28–56, „The File I – Zwei Frühstücke“) → Logik in 71-q-gideon.js
- `q_gideon_noticed` ← `q_gideon_draft` (Tag 29–62, „The File III – Der Lesesaal“), `q_gideon_end` (Tag 31–63, „The File V – Beide Abschriften“) → Logik in 71-q-gideon.js
- `q_gideon_pryce_said` ← `q_gideon_draft` (Tag 29–62, „The File III – Der Lesesaal“) → nirgends gelesen
- `q_gideon_sunday_said` ← `q_gideon_end` (Tag 31–63, „The File V – Beide Abschriften“) → Logik in 71-q-gideon.js
- `rl_tm_gideon` ← `rl_teammates` (Tag 2, „Begegnungen mit den anderen Rallye-Teams“) → nirgends gelesen
- `wager_isle_gideon_lost` ← `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) → nirgends gelesen
- `wager_isle_gideon_won` ← `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) → nirgends gelesen

Freetime-Details: `freetime.md` (nur für Freetime-Arbeit).
<!-- GEN:END -->
