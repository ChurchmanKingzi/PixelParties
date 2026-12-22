<script>/* 42-truth-or-dare.js */
// ════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// GESCHLOSSENES MODUL „Truth or Dare“ (Fionas Abend, Tag 3). Story-Autoren müssen diese Datei NICHT lesen. Schnittstelle (nur lesen):
//   STORY.tod.day() fester Abend · invited(s) · attended(s) · skipped(s) · tonight(s) heute ist der Abend und Rowan ist eingeladen ·
//   route(s) Ergebnis der Routenwahl (vars.tod_route, auch STORY.romance in 42b-romance-route.js).
//   Einhängung: 45-days.js (Einladung, Pflicht-Nacht, Schlaf an Tag 3). Ältere Dateien lesen tod_*-Flags direkt; neue nehmen STORY.tod.
// ════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// FIONAS TRUTH-OR-DARE-NACHT — fester Abend: Tag 3 (STORY.days.TOD_DAY in 45-days.js), vor dem Bonfire Mixer an Tag 5,
//   damit Rowan die Love Interests vorher kennenlernt und an Tag 4/5 jemanden als „Date“ zum Mixer fragen kann.
// PFLICHT und ROUTENWAHL (Spielgestalter): Der Abend ist Pflicht (keine Absage in tod_invite, kein Auslassen in tod_night;
//   Ersatz-Einladung tod_invite_found ab 18:00, Nacht ab 21:45 von überall, sleep döst an Tag 3 bis 21:45, siehe 45-days.js).
//   Freyas Truth („who have you thought about kissing“) bzw. Dare („kiss somebody“) entscheidet die Romance-Route für Akt 1:
//   Zur Wahl stehen dort nur Figuren mit angezeigter Zuneigung ≥ 20 (TOD_OK). Romanceable sind vorerst NUR Fiona, Pippa,
//   Marit und Inya; dazu Freya (casual, keine Route) und Ashton (nicht romanceable, keine Route). Hedda, Maisie, Leona und
//   Jessica sitzen im Kreis, stehen aber (noch) nicht zur Wahl; sie können später romanceable werden.
//   Am Ende von tod_night ruft ein run-Schritt STORY.romance.decide (42b-romance-route.js): Kandidat → s.vars.tod_route, sonst
//   romance_none. Die Einladung zum Mixer (Annehmen = committed, Ablehnen = keine Romance in Akt 1) steht in 42b.
//
// SO IST ES EINGEHÄNGT:
//   · tod_invite: Tag 3, morgens 07:00–08:25 (Ereignis pp_tod_invite, sobald Rowan auf der Bungalow-Reihe ist; dazu die
//     Figuren) oder, falls verpasst, nachmittags 16:45–18:00 (nur Figuren; vorher ist Fiona bei sf_shadow auf dem Quad).
//     Baylee sitzt auf der Treppe von Bungalow 7, Fiona (mit Branden im Schlepptau) steht davor; alle drei sind anklickbare
//     Figuren (90-people.js) → tod_invite_hook (45-days.js), das s.vars.tod_day = 3 setzt und tod_invite spielt (Text morgens
//     bzw. nachmittags). Einmalig (!tod_invited). Wer bis 18:00 nicht eingeladen ist, den findet Fiona (tod_invite_found,
//     Ereignis pp_tod_invite_late 18:00–21:44, 45-days.js).
//   · tod_night: am selben Abend ab 21:45 bis 23:59 von überall. Als Ereignis (45-days.js, pp_tod_night; außerhalb der Commons
//     holt tod_night_hook Rowan zuerst zurück); außerdem steht Fiona in dem Fenster als Figur an der Bonfire Pit (commons 46/33).
//     Beide rufen tod_night_hook (45-days.js): tod_night, danach
//     schläft Rowan (sleep). Bedingung tod_invited && !tod_attended && !tod_skipped.
//     In der Szene ergänzt: goto commons_beach (vom Bungalow los),
//     goto bonfire_pit (am Feuer), goto commons_room (Heimweg bzw. „go to bed“, dort zusätzlich { scene: "sleep" }).
//     Endet die Nacht nach Mitternacht, zählt sleep keinen Tag weiter (Aufwachen 07:00 desselben Kalendertags).
//
// URSPRÜNGLICHER VORSCHLAG:
// Szenen:
//   tod_invite  Fiona verteilt am Nachmittag schwarz geränderte Einladungen auf der Bungalow-Reihe und bringt Rowan seine
//               an die Stufen von Bungalow 7. Branden (ca. zehn) will auch eine und wird von Fiona fest, aber freundlich
//               abgewiesen; Georgie hat ihre Absage schon als Brief bekommen. Fiona bittet Baylee, den Abend über mit Branden
//               Karten zu spielen und ihn bis neun Uhr in den Tower zurückzubringen. Rowan sagt zu, sagt „vielleicht“ oder
//               sagt ehrlich ab (eine ehrliche Absage bringt Fiona +1).
//   tod_night   Der Abend an der Bonfire Pit am Ostende der Bucht (Beginn 21:45, Ende gegen 00:30). Unterwegs geht Baylee mit
//               Branden und einem Kartenstapel zum Tower hinauf (Brandens letzter Protest scheitert). Dann: Fionas Regeln
//               (Kamera und Megafon in den Samtkasten), Vorstellungsrunde (setzt met_* für alle im Kreis), Aufwärmrunde,
//               die Flasche wählt Rowan (Truth / Dare / Pass, jeweils mehrere Antworten), Rowans erster Zug (tod_turn),
//               Zwischenspiel, Maisie fragt Rowan (Truth/Dare), Rowans zweiter Zug (tod_turn, kann ihn weiterreichen), die Flasche zeigt auf Fiona: ihr
//               „darkest secret“ (die Kerze im Fenster, Heimweh), Mitternacht (die erwartete Unanständigkeit bleibt aus),
//               leiser Ausklang, Heimweg zu Bungalow 7.
//   tod_turn    Rowans Zug (zweimal aus tod_night gerufen): Rowan dreht und „schubst“ die Flasche zu einer Person; DIE
//               PERSON wählt Truth oder Dare (Regel drei, wie im echten Spiel), Rowan stellt dann die Frage bzw. die Aufgabe
//               aus den zugeschnittenen Varianten. Wer schon dran war, wird beim zweiten Zug nicht angeboten.
//               Die Wahl (s.vars.tod_pick: 1 Truth, 2 Dare, 3 „you pick“ = Rowan wählt) kommt aus TOD_PICK unten und hängt
//               von Charakter und Stand ab, damit über mehrere Durchläufe beide Hälften erreichbar sind: Sammy Dare ab
//               sf_stage 2 oder im zweiten Zug · Freya Dare, im zweiten Zug Truth, „you pick“ bei freya_slept/freya_kissed ·
//               Hedda Truth nur mit hedda_signed · Maisie „you pick“ mit maisie_ferry_met, sonst Truth/Dare nach Zug ·
//               Leona Truth nur bei aff_leona ≥ 6 und wenn Rowan heute noch niemanden ausgefragt hat (tod_pried_*) ·
//               Inya Dare (sie passt nie), „you pick“ bei aff_inya ≥ 6, im zweiten Zug Truth ·
//               Tobias Truth bei aff_tobias ≥ 5 oder tobias_said_saltgate · Ashton Truth mit ashton_advised oder im zweiten
//               Zug · Jessica Dare bei aff_jessica ≥ 5 oder jessica_sat · Pippa Dare nach tod_named/kissed_pippa, „you pick“
//               bei aff_pippa ≥ 8, sonst Truth · Marit Dare, „you pick“ bei aff_marit ≥ 6, Truth nach der stillen Minute.
// Regel drei (seit der Überarbeitung): Wen die Flasche trifft, der wählt Truth oder Dare; wer gedreht hat, fragt bzw. stellt
//   die Aufgabe; wer gefragt wurde, dreht als Nächstes. Trifft sie Rowan (Freya in der Aufwärmrunde, Maisie vor Rowans
//   zweitem Zug), wählt der Spieler. Im Finale wählt Fiona selbst Truth; Freya (die Drehende) gibt ihre Frage ab, Rowan
//   bestimmt, wer fragt.
//
// Der Kreis (alle erwachsen): Fiona (Gastgeberin), Sammy, Freya, Hedda, Maisie, Leona, Tobias, Ashton, Jessica, Pippa, Inya,
//   Marit (romanceable, prominent): großer Auftritt am Ende der Vorstellungsrunde (zu spät, „fashionably delayed“), erklärt
//   Ashton zu ihrem „nemesis“ (REL ashton–marit), kommentiert das Spiel (Fiona erträgt es mit Würde), eigene Option in
//   Rowans Truth und Dare, Zwischenspiel „eine Minute still“ (Ashtons Dare; tod_marit_hushed), Stille nach Fionas Geheimnis
//   (Rowan lässt sie die Stille aushalten oder sie freundlich füllen), eigener Block in tod_turn. Ihr Bruder wird NICHT
//   erwähnt; die Stille ist nur ein Streifen. Liest met_marit, marit_cast_rowan, flag_marit_game, marit_knows_stagefright.
// Inya (romanceable, Bungalow 3): sehr kompetitiv, gibt nie nach und passt nie („Rule two's a door. I don't have to walk
//   through it.“). Vorstellungsrunde nach Maisie und Leona; eigene Option in Freyas Truth (tod_named_inya) und Dare (Rowan fragt
//   sie; sie sagt ausdrücklich ja: tod_kissed_inya); Zwischenspiel nach Marits stiller Minute: Marit fordert sie heraus
//   (Hasenrassen als Pferderennen), Inya schubst die Flasche zu Rowan. Truth: „wen am wenigsten im Finale?“ (tod_inya_final).
//   Dare: Kräftemessen „dare me back, wer zuerst passt, zahlt Kakao“ (tod_inya_chicken): Rowans Dares (Haare, dunkles Meer —
//   ihre Angst vor tiefem Wasser: zurücknehmen, mitgehen = tod_inya_sea, zusehen), ihr Dare zurück (nach named/kissed: noch
//   einmal küssen / „morgen“ = tod_inya_tomorrow / passen; sonst: die schlimmste Niederlage erzählen). Ergebnis tod_inya_draw
//   (beide zahlen) oder inya_cocoa_owed (Rowan zahlt; Vorlauf zu inya_e1 „Loser buys cocoa“). Eigener Block in tod_turn
//   (tod_inya_threw, tod_pried_inya). Ihr Nachname, ihr Großvater und ihre Mutter als Veranstalterin bleiben Andeutung.
// Georgie und Branden nehmen ausdrücklich nicht teil und kommen in nichts Anzüglichem vor (Branden nur in tod_invite und
// ganz am Anfang von tod_night, bevor das Spiel beginnt; Georgie nur als Erwähnung ihres Absagebriefs).
//
// Einhängen (Vorschlag):
//   (überholt: jetzt fest Tag 3, siehe oben) tod_invite: späte erste Woche, Nachmittag, Bungalow-Reihe / Veranda von Bungalow 7,
//               einmalig, Bedingung !tod_invited. Kostet 12 Minuten.
//   tod_night:  derselbe Abend, ab 21:45, Ort Commons-Strand (Bonfire Pit), Bedingung tod_invited && !tod_attended &&
//               !tod_skipped. Hat Rowan abgesagt (tod_declined), fragt die Szene zuerst, ob er doch hingeht; wenn nicht:
//               tod_skipped. Läuft sonst bis etwa 00:30 (die Szene setzt die Zeit selbst mit { time }).
//   Wer den Abend verpasst, verpasst ihn; es gibt keine Wiederholung.
//
// Flags, die gesetzt werden:
//   tod_invited, tod_accepted, tod_maybe, tod_attended (tod_declined / tod_skipped gibt es seit der Pflicht nicht mehr)
//   tod_rowan_truth / tod_rowan_dare / tod_rowan_passed   (wie Rowan seinen eigenen Zug genommen hat)
//   tod_marit_known, tod_marit_hushed, tod_marit_turn_warm (Marit-Truth mit Nähe), tod_named_marit, tod_kissed_marit
//   tod_named_<id> (Truth: an wen er beim Küssen gedacht hat), tod_kissed_<id> (Dare: wen er geküsst hat; auch _bottle)
//   tod_asked_<id> / tod_dared_<id>   für jede Person, die Rowan gefragt / herausgefordert hat
//   tod_pried_<id>                    zu weit gebohrt (Leona, Jessica, Hedda, Tobias, Freya, Sammy, Ashton, Inya)
//   tod_inya_final, tod_inya_chicken, tod_inya_sea, tod_inya_kiss2, tod_inya_tomorrow, tod_inya_draw, tod_inya_threw,
//   tod_inya_over (Kräftemessen beendet), inya_cocoa_owed (Rowan schuldet Inya einen Kakao)
//   tod_ashton_betrayed               Rowan hat Ashtons „eleven words“ vor allen ausgeplaudert
//   tod_pippa_photo                   Rowan hat Pippa mit ihrer eigenen Kamera fotografiert (PHOTO-Eintrag)
//   tod_pippa_golden_hour             Rowan hat Pippa für ein Foto zur goldenen Stunde verabredet (für ihren Strang)
//   tod_asked_blackport               Rowan hat Fiona im Finale Ashtons Frage gestellt („Princess, or Empty Vessel?“,
//                                     ihre Namensvetterin-Karten aus Blackport; Rückgriff, wenn fiona_blackport
//                                     von der Fähre gesetzt ist). Ashton wirft die Frage in der Vorstellungsrunde auf allen
//                                     Wegen auf; Fionas Geheimnis greift sie auf (alle wollen das „Vessel“, niemand die
//                                     Prinzessin — außer der Mutter mit der Kerze). Boris wird kurz erwähnt (Eberhart, ohne Namen).
//   tod_fiona_secret                  Fionas Geheimnis (Kerze im Fenster, Heimweh) gehört; tod_sammy_asked_fiona, wenn
//                                     Rowan Sammy die Frage überlassen hat
//   Variable tod_turns (Zähler der Züge).
// Abgefragt werden (fremde Flags): met_* (Rowan kennt an Tag 3 noch nicht alle; jede Vorstellung funktioniert für beide
//   Fälle, Beschreibungen „auf den ersten Blick“ und Aliasse nur, wenn unbekannt), fiona_blackport, fiona_ferry_candle,
//   fiona_funeral_home, fiona_knows_laundromat, fiona_slip, row_b4_seen, hedda_signed, maisie_ferry_met, leona_ferry_met,
//   ashton_advised, jessica_ex_known, ashton_says_ended, die NOTE zu Ashtons „eleven words“ (s.notes.ashton),
//   pippa_owes_portrait (Pippas Porträt-Versprechen: Rowan darf ein Bild von ihr machen), met_georgie.
//   Sammy-Strang (43-sammy-fiona.js): s.vars.sf_stage (ab 2 ist Sammy Fionas „apprentice“ und sitzt neben ihr) und der
//   Ausgang der Club Fair am selben Nachmittag (sf_shadow_went / sf_shadow_teased / sf_shadow_told: Fiona greift ihn in der
//   Vorstellungsrunde auf). freya_said_wicked (Fähre: „Find me tonight … wicked by ten“) für Freyas Gruß ohne Abendbesuch.
//   Freya-Strang (41-freya-evenings.js): freya_slept, freya_open_secret, freya_kissed, freya_declined, freya_friends,
//   freya_water, s.vars.freya_visits. Daraus genau eine Stufe (Helfer TOD_F* unten): geschlafen und allgemein bekannt
//   (der Kreis neckt, Freya völlig unbeeindruckt) · geschlafen und geheim (Freya spielt dicht an der Kante, sagt es nie;
//   Rowan kann cool bleiben oder rot werden; Hedda weiß mehr, als sie sagt) · geküsst · abgelehnt (gnädig, freundschaftlich,
//   Kuss-Dare nur auf die Wange) · abends besucht · kaum bekannt. Alles nicht explizit.
//   SEIT TOD_DAY = 3 (Spielgestalter 9.12.2026, OPEN O-003): Bis Tag 3 ist höchstens Freya-Besuch 1 möglich (Tag 2, 22:00;
//   an Tag 3 sitzt Freya ab 21:30 am Feuer), und der setzt nur freya_v1/freya_water/freya_lamp_off. freya_kissed (Besuch 2),
//   freya_declined/freya_friends (Besuch 3 bzw. Mixer Tag 5), freya_slept (frühestens Tag 5) und freya_open_secret (ab Tag 8)
//   gibt es hier also nie; ebenso sf_stage ≥ 2 (sf_lesson erst Tag 6–8). Erreichbar sind nur „abends besucht“ und „kaum
//   bekannt“. Die übrigen Zweige bleiben als Reserve stehen, falls der Tag wandert, und sind im Code mit
//   „// unerreichbar seit TOD_DAY = 3 (Reserve, falls der Tag wandert)“ markiert.
// Hinweis für den Sammy-Strang: Sammy sagt hier (wenn Rowan fragt), dass er am liebsten Fiona wäre — Bewunderung, keine
//   Liebeserklärung; REL("sammy","fiona"). Fionas Geheimnis zerstört die Fassade nicht (nur ein Wort in der echten Stimme).
(function(world,scene){
// Schnittstelle des Moduls (Kopf der Datei)
const TODDAY = ()=>(STORY.days && STORY.days.TOD_DAY) || 3;
STORY.tod = { day: TODDAY, invited: (s)=>!!s.flags["tod_invited"], attended: (s)=>!!s.flags["tod_attended"], skipped: (s)=>!!s.flags["tod_skipped"],
  tonight: (s)=>!!s.flags["tod_invited"] && s.day === TODDAY(), route: (s)=>(s.vars || {})["tod_route"] || null };
// Freyas Strang (41-freya-evenings.js): wie gut kennt Rowan sie? Genau eine der Stufen trifft zu.
// TOD_FS/FO/FH/FN/FK: unerreichbar seit TOD_DAY = 3 (Reserve, falls der Tag wandert); erreichbar sind nur TOD_FV und TOD_F0.
const TOD_FS = (s)=>!!s.flags["freya_slept"];                                   // mindestens eine Nacht
const TOD_FO = (s)=>TOD_FS(s) && !!s.flags["freya_open_secret"];                  // … und alle wissen es
const TOD_FH = (s)=>TOD_FS(s) && !s.flags["freya_open_secret"];                   // … und es ist noch geheim
const TOD_FN = (s)=>!TOD_FS(s) && (!!s.flags["freya_declined"] || !!s.flags["freya_friends"]); // er hat abgelehnt
const TOD_FK = (s)=>!TOD_FS(s) && !TOD_FN(s) && !!s.flags["freya_kissed"];        // geküsst, mehr nicht
const TOD_FV = (s)=>!TOD_FS(s) && !TOD_FN(s) && !TOD_FK(s) && (s.vars["freya_visits"]||0) > 0; // abends besucht
const TODW = (cond, step)=>Object.assign({}, step, { when: cond });                 // Schritt nur unter Bedingung
const TOD_TURN = (s)=>s.vars["tod_turns"]||0, TOD_A = (s, id)=>s.vars["aff_" + id]||0;
const TOD_PRIED = (s)=>Object.keys(s.flags).some((k)=>k.indexOf("tod_pried_") === 0 && s.flags[k]);
// Wer von der Flasche getroffen wird, wählt selbst: 1 = Truth, 2 = Dare, 3 = „you pick“ (Rowan wählt).
const TOD_PICK = {
  // sf_stage ≥ 2 bei Sammy und Freyas „you pick“ (TOD_FS/TOD_FK): unerreichbar seit TOD_DAY = 3 (Reserve, falls der Tag wandert)
  sammy:   (s)=>((s.vars["sf_stage"]||0) >= 2 || TOD_TURN(s) >= 2) ? 2 : 1,                  // mutiger mit Fionas Lektionen
  freya:   (s)=>(TOD_FS(s) || TOD_FK(s)) ? 3 : (TOD_TURN(s) >= 2 ? 1 : 2),                    // Dare, außer sie „teilt ein“
  hedda:   (s)=>s.flags["hedda_signed"] ? 1 : 2,                                              // Truth nur für Unterzeichner
  maisie:  (s)=>s.flags["maisie_ferry_met"] ? 3 : (TOD_TURN(s) >= 2 ? 2 : 1),
  leona:   (s)=>(TOD_A(s, "leona") >= 6 && !TOD_PRIED(s)) ? 1 : 2,                            // Truth nur bei Vertrauen
  tobias:  (s)=>(TOD_A(s, "tobias") >= 5 || !!s.flags["tobias_said_saltgate"]) ? 1 : 2,
  ashton:  (s)=>(s.flags["ashton_advised"] || TOD_TURN(s) >= 2) ? 1 : 2,
  jessica: (s)=>(TOD_A(s, "jessica") >= 5 || !!s.flags["jessica_sat"]) ? 2 : 1,               // Dare = will überrascht werden
  marit:   (s)=>s.flags["tod_marit_hushed"] ? 1 : (TOD_A(s, "marit") >= 6 ? 3 : 2),             // nach der stillen Minute: Truth
  pippa:   (s)=>(s.flags["tod_named_pippa"] || s.flags["tod_kissed_pippa"]) ? 2 : (TOD_A(s, "pippa") >= 8 ? 3 : 1),
  inya:    (s)=>TOD_TURN(s) >= 2 ? 1 : (TOD_A(s, "inya") >= 6 ? 3 : 2)                            // immer Dare; nach Marits Dare: Truth
};
const TOD_F0 = (s)=>!TOD_FS(s) && !TOD_FN(s) && !TOD_FK(s) && !TOD_FV(s);       // kennt sie höchstens vom Tag
// Angezeigte Zuneigung wie im Profil (Startwert aus DATA.startAff + s.vars.aff_<id>, 0–100). In Freyas Truth und Dare steht
//   eine Figur nur zur Wahl, wenn sie mindestens 20 hat (Spielgestalter: dann hat Rowan sie bis Tag 3 schon bespielt).
const TOD_AFF = (s, id)=>{ const sa = (typeof DATA !== "undefined" && DATA.startAff) || {};
  const b = sa[id] != null ? sa[id] : (sa["default"] != null ? sa["default"] : 8);
  return Math.max(0, Math.min(100, b + ((s.vars && s.vars["aff_" + id]) || 0))); };
const TOD_OK = (id)=>(s)=>TOD_AFF(s, id) >= 20;

scene("tod_invite", {
  background: "commons_beach",   // Veranda von Bungalow 7
  steps: [
    { when: (s)=>!s.flags["met_branden"], flag: "tod_branden_new" },
    { flag: "tod_invited" },
    { show: "baylee" },
    { when: (s)=>s.minutes < 720, text: "Early morning. The porch of bungalow 7 is still cool from the night, the row smells of toast from somewhere, and Baylee is on the top step, mending the leg of a chair with a penknife and enormous patience." },
    { when: (s)=>s.minutes >= 720, text: "Late afternoon. The porch of bungalow 7 is in shade, and Baylee is on the top step, mending the leg of a chair with a penknife and enormous patience." },
    { show: "fiona" },
    { text: "Up the row, under a black parasol, Fiona is working her way along the porches with what is left of the stack of black-edged envelopes she had at breakfast, a good deal thinner now. She does not stop at every door: some she passes without a glance, and at others she stops and leaves one, as if she were delivering bad news in installments to people she has picked out by hand." },
    { when: (s)=>!!s.flags["tod_branden_new"], show: "branden" },
    { when: (s)=>!!s.flags["tod_branden_new"], text: "Four paces behind her comes a boy of about ten with flame-orange hair and his hands clasped behind his back, in the manner of somebody who believes he is invisible." },
    { when: (s)=>!s.flags["tod_branden_new"], show: "branden" },
    { when: (s)=>!s.flags["tod_branden_new"], text: "Four paces behind her comes Branden, hands clasped behind his back, in the manner of somebody who believes he is invisible. His hair, which is not, gives him away from forty yards." },
    { text: "She stops at the foot of your steps. Four paces back, so does he." },
    { say: "fiona", text: "\"Rowan Vance.\" Low, slow, as if reading it off a stone. \"I have something for you. Do not open it in direct sunlight. It would be wrong.\" A short pause. \"I have not sent these to everybody. You are in a small company, chosen with care.\"" },
    MET("fiona", "Fiona Blackwood"),
    LEARN("fiona_1"),
    TELL("fiona", "rowan_x_bungalow7"),
    { text: "The envelope is sealed with black wax. The card inside is edged in black and written in a beautiful sloping hand." },
    { when: (s)=>!!s.flags["fiona_funeral_home"], say: "fiona", text: "\"The stationery is from the business. My mother sends it by the ream. She says one never knows.\"" },
    TODW((s)=>!!s.flags["fiona_funeral_home"], LEARN("fiona_x_mother_stationery")),
    TODW((s)=>!!s.flags["fiona_funeral_home"], NOTE("fiona", "Her invitations are written on her mother's funeral-home stationery, which her mother sends by the ream.")),
    { text: "*Miss F. Blackwood requests the pleasure of your company at the Bonfire Pit, ten o'clock tonight, for Truth or Dare, at which the darkest secrets of everyone on this island will be uncovered.*" },
    { text: "Underneath, smaller: *Candor required. Refusals honored. Adults only. Bring something to sit on. Leave at home anything you could not bear to be asked.*" },
    { choice: [
      { text: "\"'The darkest secrets of everyone on this island.' That's ambitious.\"", steps: [
        { say: "rowan", text: "\"'The darkest secrets of everyone on this island.' That's ambitious.\"" },
        { say: "fiona", text: "\"I have been here three days, and people have been telling me nothing at a remarkable rate. I intend to collect.\"" },
        { say: "fiona", text: "\"Somebody has been leaving flowers on our porch, for example. Tower flowers; there is still soil on the stems. Nobody has signed a single one. I find that I should like to know.\"" },
        WITNESS(["rowan", "baylee", "branden"], "fiona_x_porch_flowers"),
        NOTE("fiona", "Somebody has been leaving unsigned flowers from the Tower planters on bungalow four's porch, and Fiona means to find out who.")
      ] },
      { text: "\"'Anything you could not bear to be asked'?\"", steps: [
        { say: "rowan", text: "\"'Anything you could not bear to be asked'?\"" },
        { say: "fiona", text: "\"A courtesy. I have read about these games. In every account, by midnight somebody's secrets are on the fire, and somebody is kissing a person they should not.\"" },
        { say: "fiona", text: "\"If there is a door you would like kept shut tonight, leave the key at home. Refusals are honored, but it is kinder not to need one.\"" },
        { text: "She says it so gravely that you cannot tell whether she is looking forward to it or preparing to take notes." }
      ] },
      { text: "\"Truth or Dare. Isn't that for sleepovers?\"", steps: [
        { say: "rowan", text: "\"Truth or Dare. Isn't that for sleepovers?\"" },
        { say: "fiona", text: "\"At a sleepover it is played by twelve-year-olds in sleeping bags, with a flashlight.\"" },
        { say: "fiona", text: "\"Tonight it will be played by adults, beside a fire, with a bottle. I expect the difference to become apparent at about midnight.\"" }
      ] }
    ] },
    { when: (s)=>!!s.flags["tod_branden_new"], say: "branden", alias: "Flame-haired kid", text: "\"I want one.\" The invisible boy has become visible at once, at your elbow. \"The whole Tower's been whispering about it since last night, and Georgie asked for one, and I'm not LESS than Georgie. I can keep secrets. I've got LOADS. I've got one about a bucket.\"" },
    { when: (s)=>!s.flags["tod_branden_new"], say: "branden", text: "\"I want one.\" Branden has become visible at once, at your elbow. \"The whole Tower's been whispering about it since last night, and Georgie asked for one, and I'm not LESS than Georgie. I can keep secrets. I've got LOADS. I've got one about a bucket.\"" },
    { say: "fiona", text: "\"Word has been out since yesterday evening, which is what comes of consulting three people discreetly.\" A sigh, the size of a small candle. \"I asked each of them to say nothing. That is how I know it has reached the Tower.\"" },
    { say: "fiona", text: "\"Mr. Sunflower. You are ten.\"" },
    MET("branden", "Branden Sunflower"),
    { say: "branden", text: "\"Ten and three QUARTERS.\"" },
    WITNESS(["rowan", "baylee"], "branden_x_ten"),
    { say: "fiona", text: "\"Then come back in seven years and one quarter, and I shall have kept your place.\" She does not lower the parasol. \"This is a game for grown-ups, and by midnight it will be an unsuitable one.\"" },
    { say: "fiona", text: "\"That is not a judgment on you. It is a judgment on us.\"" },
    { say: "branden", text: "\"That's what they ALWAYS say.\"" },
    WITNESS(["rowan", "fiona", "baylee"], "branden_dislike_5"),
    { text: "A pause. Something in her face comes down a step, to where he is." },
    { say: "fiona", text: "\"…Yes. It is. They said it to me, too, and they were right, and I hated every one of them for it. You may hate me. I shan't mind.\"" },
    { when: (s)=>!!s.flags["met_georgie"], say: "fiona", text: "\"Georgie asked as well, very properly, through a friend of hers. She has had a letter. It is the best letter I have written this week, and it says no.\"" },
    { when: (s)=>!s.flags["met_georgie"], say: "fiona", text: "\"The only other person on this island under eighteen asked as well, very properly, through a friend. She has had a letter. It is the best letter I have written this week, and it says no.\"" },
    { say: "branden", text: "\"*Georgie* asked? And she's not going either?\" He thinks about this with his whole face. \"…Okay. That's slightly better.\"" },
    WITNESS(["rowan", "baylee", "branden"], "georgie_x_fiona_letter"),
    { say: "fiona", text: "\"Mr. Halvorsen.\" She turns, very slowly, to the step. \"I understand that you rise at half past four and are therefore of no use to anyone after ten.\"" },
    WITNESS(["rowan", "branden"], "baylee_1"),
    MET("baylee", "Baylee Halvorsen"),
    { say: "fiona", text: "\"Would you be willing to spend the early part of this evening at cards with Mr. Sunflower, and see him back up to the Tower by nine?\"" },
    { text: "Baylee puts down the penknife. He considers the chair, the boy, and the sky, in that order, for several seconds." },
    { say: "baylee", text: "\"Yup.\"" },
    { say: "branden", text: "\"That's a *babysitter*.\"" },
    { say: "baylee", text: "\"Card player.\"" },
    { say: "branden", text: "\"…Are you any good?\"" },
    { say: "baylee", text: "\"Slow.\"" },
    WITNESS(["rowan", "branden", "fiona"], "baylee_x_slow_player"),
    { say: "branden", text: "\"Slow's *beatable*!\"" },
    { text: "He is up the steps and sitting on the mended chair before anybody has said it is mended. It holds. Baylee looks quietly pleased about that, and about nothing else." },
    WITNESS(["rowan", "fiona", "branden"], "baylee_2"),
    { say: "fiona", text: "\"Thank you, Mr. Halvorsen. I shall owe you a candle.\"" },
    FEEL("fiona", "baylee", 1, "Agreed to mind Branden for her evening"),
    { say: "baylee", text: "\"Don't need one. Asleep by then.\"" },
    { say: "fiona", text: "\"Well, Rowan Vance?\" Back to you. \"You need not answer now. But I should like to know how many cushions to bring.\"" },
    { choice: [
      { text: "\"I'll be there.\"", steps: [
        { say: "rowan", text: "\"I'll be there.\"" },
        { say: "fiona", text: "\"Good.\" A small inclination of the head, which from her is a great deal. \"Bring something to sit on. The logs have opinions.\"" },
        { flag: "tod_accepted" }
      ] },
      { text: "\"I'll come and watch. I'm not promising to play.\"", steps: [
        { say: "rowan", text: "\"I'll come and watch. I'm not promising to play.\"" },
        { say: "fiona", text: "\"Watching is permitted. In my experience it is also how most people begin.\"" },
        { flag: "tod_accepted" },
        { flag: "tod_maybe" }
      ] }
    ] },
    { text: "She moves on up the row with the parasol and the envelopes. Behind you Branden is already dealing, very fast, and explaining the rules to Baylee, who knows them." },
    { when: (s)=>s.minutes < 720, say: "baylee", text: "\"One hand. Then lectures.\"" },
    { when: (s)=>s.minutes < 720, say: "branden", text: "\"*Two* hands.\"" },
    { time: 12 }
  ]
});

// Ersatz-Einladung (Pflicht): Fiona findet Rowan, wo er gerade ist (Tag 3 ab 18:00, oder wenn er sich vorher schlafen legt).
scene("tod_invite_found", {
  steps: [
    { flag: "tod_invited" },
    { flag: "tod_accepted" },
    { show: "fiona" },
    { text: "Fiona is standing in front of you under her black parasol, holding out a black-edged envelope, with the air of somebody who has been looking for you for some time and has not enjoyed it." },
    { say: "fiona", text: "\"Rowan Vance. I have been delivering these all day, to the few I chose, and you were not on your porch. Twice.\"" },
    MET("fiona", "Fiona Blackwood"),
    LEARN("fiona_1"),
    { text: "*Miss F. Blackwood requests the pleasure of your company at the Bonfire Pit, ten o'clock tonight, for Truth or Dare, at which the darkest secrets of everyone on this island will be uncovered.*" },
    { text: "Underneath, smaller: *Candor required. Refusals honored. Adults only. Bring something to sit on.*" },
    { say: "fiona", text: "\"You need not answer. I have counted you in. Most people are glad of it afterwards, and the rest are at least interesting.\"" },
    { choice: [
      { text: "\"I'll be there.\"", steps: [ { say: "rowan", text: "\"I'll be there.\"" }, { say: "fiona", text: "\"Good. The logs have opinions. Bring something to sit on.\"" } ] },
      { text: "\"I'll come and watch.\"", steps: [ { say: "rowan", text: "\"I'll come and watch.\"" }, { flag: "tod_maybe" }, { say: "fiona", text: "\"Watching is permitted. In my experience it is how most people begin.\"" } ] }
    ] },
    { text: "She inclines her head, turns, and goes, the parasol bobbing away like a small black moon." },
    { time: 5 }
  ]
});

scene("tod_night", {
  background: "commons_beach",   // beginnt an der Bungalow-Reihe (Ereignis nur in den Commons; vom Bonfire aus geht es über die Reihe)
  steps: [
    // Pflicht (Spielgestalter): keine Absage, kein Auslassen. Hier entscheidet sich die Romance-Route für Akt 1 (42b-romance-route.js).
    { label: "walk" },
    { goto: "commons_beach", travel: 0 },
    { show: ["baylee", "branden"] },
    { text: "A quarter to ten. The sand is still warm. As you come off the porch, two people are coming along the row the other way: one very large, one very small, wrapped in a blanket like a cape." },
    { say: "branden", text: "\"I won FOUR. He's SLOW. I'm only going up to the Tower because I *want* to.\"" },
    { text: "Branden's eyes go past you, down the beach, to the orange glow at the far end of the cove." },
    { say: "branden", text: "\"What's that? Is that a fire? Who's at the fire?\"" },
    LEARN("branden_like_1"),
    { say: "baylee", text: "\"Grown-ups.\"" },
    { say: "branden", text: "\"I'm practically —\"" },
    { say: "baylee", text: "\"Nope.\"" },
    { text: "One large hand settles, very gently, on top of the blanket, and the whole procession turns up the path toward the Tower as if it had always meant to. Baylee lifts the deck of cards to you in passing." },
    { say: "baylee", text: "\"Have a good one.\"" },
    { say: "branden", text: "\"I'm going to tell everyone you CHEAT.\" A pause, fading up the path. \"…He doesn't. He's just slow. It's *really* annoying.\"" },
    FEEL("branden", "baylee", 1, "Spent the evening at cards with him"),
    NOTE("baylee", "Kept Branden busy at cards on the night of Fiona's Truth or Dare, and walked him back up to the Tower."),
    NOTE("branden", "Was not allowed at Fiona's Truth or Dare night. Played cards with Baylee instead, and says he won four."),
    { goto: "bonfire_pit", travel: 4 },
    { text: "The Bonfire Pit is a ring of driftwood logs round a hollow in the sand, at the very end of the cove where the rocks begin. The fire in the middle is just getting its courage up." },
    { text: "Somebody has set jam jars in the sand all round the ring, each with a candle in it, so that the circle has a second, smaller circle of light inside the first." },
    { show: "fiona" },
    { text: "Fiona stands at the head of it in black lace and a velvet choker, holding a small box lined with black velvet. It looks exactly like what it is: a coffin for objects." },
    { say: "fiona", text: "\"Rowan Vance. You came.\" She says it as if it had been in some doubt, and the doubt had been interesting." },
    { when: (s)=>!!s.flags["met_pippa"], show: ["leona", "pippa"] },
    { when: (s)=>!!s.flags["met_pippa"], text: "There is room on a log between Pippa, who shuffles up to make it bigger, and Leona, who had already left it." },
    { when: (s)=>!s.flags["met_pippa"], show: ["leona", "pippa"] },
    { when: (s)=>!s.flags["met_pippa"], text: "There is room on a log between a girl with a camera, who shuffles up to make it bigger, and Leona, who had already left it." },
    { say: "leona", text: "\"I kept you the end.\" Mild. \"People generally have to look for me. I thought I'd save you the trouble.\"" },
    LEARN("leona_x_overlooked"),
    { flag: "tod_attended" },
    { when: (s)=>!!s.flags["met_pippa"], flag: "tod_pippa_known" },
    { when: (s)=>!!s.flags["met_marit"], flag: "tod_marit_known" },
    { when: (s)=>!!s.flags["met_jessica"], flag: "tod_jessica_known" },
    { say: "fiona", text: "\"Now that we are all here. The rules. There are four, and I shall say them once.\"" },
    { say: "fiona", text: "\"One. What is said at this fire stays at this fire. Anybody who repeats it will discover that I know where they sleep, and that I am a very light sleeper.\"" },
    { say: "fiona", text: "\"Two. Anyone may refuse anything — a truth, a dare, the whole evening — and nobody will ask why. A refusal is not a forfeit. It is a door, and I have left them all open.\"" },
    { say: "fiona", text: "\"Three. The one the bottle chooses, chooses in turn: truth, or dare. The one who spun must then ask the question or set the task, and live with it.\"" },
    { say: "fiona", text: "\"The spinner may nudge the bottle, as fate does. Fate is not above it.\"" },
    { say: "fiona", text: "\"Four.\" She holds out the velvet box. \"Miss Lund.\"" },
    { say: "pippa", alias: "Girl with a camera", text: "\"Oh, come *on*.\" But she lays the camera in the box like a sleeping animal. \"It's got film in. Be nice to it.\"" },
    { say: "fiona", text: "\"And Miss Njord.\"" },
    { show: "hedda" },
    { text: "Hedda clutches the megaphone to her chest like a cat that is about to be taken to the vet." },
    { say: "hedda", text: "\"If you think I'm putting a megaphone in a COFFIN —\"" },
    { say: "fiona", text: "\"I do.\"" },
    { text: "The megaphone goes into the coffin." },
    { say: "hedda", text: "\"Under protest.\"" },
    LEARN("hedda_1"),
    { say: "fiona", text: "\"Noted. Your protest may lie in state beside it.\"" },
    { when: (s)=>!!s.flags["hedda_signed"], say: "hedda", text: "\"Vance. You signed.\" A finger, across the fire. \"You're on the good page. Don't spoil it tonight.\"" },
    { say: "fiona", text: "\"And now we shall be introduced, for the record. The dark makes strangers of everyone, even of people one has had breakfast with.\" She turns, slowly, to her right." },
    // unerreichbar seit TOD_DAY = 3 (Reserve, falls der Tag wandert)
    { when: (s)=>(s.vars["sf_stage"]||0) >= 2, say: "fiona", text: "\"Mr. Counts, my apprentice, whom I did not appoint. He has brought his own candle, in a jam jar.\" A pause. \"In the same jam jar as mine. From the same kitchen.\"" },
    { when: (s)=>(s.vars["sf_stage"]||0) < 2, say: "fiona", text: "\"Mr. Counts, who sits exactly as near to me as he dares. He has brought his own candle, in a jam jar.\" A pause. \"In the same jam jar as mine. From the same kitchen.\"" },
    { say: "sammy", text: "\"It's a coincidence.\" Low, slow, ominous; then, an octave up and much too fast: \"It's — they had a lot of jars.\"" },
    WITNESS(["rowan", "fiona", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "inya"], "sammy_x_two_voices"),
    NOTE("sammy", "Copies Fiona down to the jam jar she keeps her candle in."),
    WITNESS(["rowan", "fiona", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "inya"], "sammy_x_fiona_jar"),
    MET("sammy", "Sammy Counts"),
    // Nachmittag auf der Club Fair (sf_shadow, 43-sammy-fiona.js): Fiona greift auf, wie es dort ausgegangen ist
    { when: (s)=>!!s.flags["sf_shadow_went"], say: "fiona", text: "\"This afternoon, at the theater stall, Mr. Counts informed me that the weather was ominous.\" A pause. \"It was not. I have been thinking about it ever since.\"" },
    { when: (s)=>!!s.flags["sf_shadow_went"], say: "sammy", text: "\"It may yet turn.\" Low and grave. Above the cove there is not one cloud, and every star is out." },
    { when: (s)=>!!s.flags["sf_shadow_teased"], say: "fiona", text: "\"He followed me round the Club Fair this afternoon from behind a bunting pole. It was a very good pole. It hardly moved at all.\"" },
    { when: (s)=>!!s.flags["sf_shadow_teased"], say: "sammy", text: "\"It was a *tactical* pole.\" Low and grave, and red to the ear cuff." },
    { when: (s)=>!!s.flags["sf_shadow_told"], say: "fiona", text: "\"He paused very creditably at the Club Fair this afternoon. I should like that to be on the record.\"" },
    { when: (s)=>!!s.flags["sf_shadow_told"], text: "Somewhere inside the long black coat a notebook is very nearly taken out, and then, with great self-control, is not." },
    TODW((s)=>!!(s.flags["sf_shadow_went"] || s.flags["sf_shadow_teased"] || s.flags["sf_shadow_told"]), WITNESS(["rowan", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "inya"], "sammy_x_imitates_fiona")),
    { say: "fiona", text: "\"Mr. Crowe, who has sat down with his back to the only rock, and has so far counted the ways out.\"" },
    MET("tobias", "Tobias Crowe"),
    { say: "tobias", text: "\"Three.\" From the rock, without taking his hands out of his pockets. \"Four if you swim.\"" },
    NOTE("tobias", "Sits with his back to a wall, and counts the ways out of a place."),
    WITNESS(["rowan", "fiona", "sammy", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "inya"], "tobias_x_counts_exits"),
    { say: "fiona", text: "\"Miss Nordlicht, who has brought the bottle, and also everything that used to be in it. Miss Njord, of the protest.\"" },
    MET("freya", "Freya Nordlicht"),
    MET("hedda", "Hedda Njord"),
    { say: "freya", text: "\"It died well.\" The flask goes up an inch. \"It was eighty proof and it went quietly.\"" },
    // unerreichbar seit TOD_DAY = 3 (Reserve, falls der Tag wandert)
    { when: TOD_FO, say: "freya", text: "\"Rowan!\" Cheerfully, to the whole beach. \"I *thought* I recognized you. It's the clothes.\"" },
    TODW(TOD_FO, WITNESS(["fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "inya"], "rowan_x_slept_with_freya")),
    { when: TOD_FO, say: "maisie", text: "\"Not at the *bonfire*, Freya.\"" },
    { when: TOD_FO, say: "hedda", text: "\"I share a WALL with this.\"" },
    { when: TOD_FH, text: "Freya's eyes find you across the fire and rest there a fraction longer than they need to. She says nothing at all, which from Freya is practically a speech." },
    { when: TOD_FH, text: "Hedda looks at Freya, then at you, then very hard at the sea, and says nothing in the loudest way you have ever heard." },
    TODW(TOD_FH, TELL("hedda", "rowan_x_slept_with_freya")),
    TODW(TOD_FH, NOTE("hedda", "Seems to know more about Freya and Rowan than she says.")),
    { when: TOD_FK, say: "freya", text: "\"Rowan! My porch's best customer.\" A wink you could see from the Tower. \"He brings nothing and stays late. I recommend him.\"" },
    TODW(TOD_FK, WITNESS(["fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "inya"], "rowan_x_freya_porch")),
    { when: TOD_FV, say: "freya", text: "\"Rowan! Out after dark, and on a beach. I'm so proud.\"" },
    { when: (s)=>TOD_F0(s) && !!s.flags["freya_said_wicked"], say: "freya", text: "\"Rowan! Ten o'clock, near enough, and here you are.\" The flask goes up an inch. \"I said *find me tonight*. I never said which night.\"" },
    // unerreichbar seit TOD_DAY = 3 (Reserve, falls der Tag wandert)
    { when: TOD_FN, say: "freya", text: "\"Rowan! My friend.\" Warmly, and with no edge in it anywhere. \"The only man on the row who has said no to me so nicely that I'm keeping him anyway.\"" },
    TODW(TOD_FN, WITNESS(["fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "inya"], "rowan_x_declined_freya")),
    { say: "fiona", text: "\"Of my own bungalow: Maisie, who sets fire to my curtains, and Leona, who prefers her first name, and has it.\"" },
    WITNESS(["rowan", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "inya"], "fiona_x_dorm"),
    WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "maisie", "jessica", "ashton", "pippa", "inya"], "leona_x_first_name"),
    MET("maisie", "Maisie Voltage"),
    MET("leona", "Leona"),
    { say: "maisie", text: "\"Only the once!\" A beat. \"Twice. Twice, but the second time were an improvement.\"" },
    WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "leona", "jessica", "ashton", "pippa", "inya"], "maisie_x_burned_curtains"),
    NOTE("maisie", "Has set fire to Fiona's curtains twice."),
    REL("maisie", "fiona"),
    { when: (s)=>!!s.flags["maisie_ferry_met"], say: "maisie", text: "\"And there's lamp lad! Sit tight, love, I'm on cordial. I'll mend you later.\"" },
    { say: "fiona", text: "\"From bungalow three, Miss Bell, who has asked me twice what one wins at Truth or Dare, and did not care for the answer either time.\"" },
    { show: "inya" },
    { text: "Inya sits cross-legged on the end of a log, sleeves past her knuckles, deck box in her lap, as though somebody might call a match at any moment." },
    WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit"], "inya_x_dorm"),
    MET("inya", "Inya Bell"),
    { say: "inya", text: "\"Nothing. You win nothing.\" Flatly, as if quoting a rulebook she disapproves of. \"So I'm keeping score myself. Anybody who passes loses the round. I'm not passing. Not once. All night.\"" },
    { say: "fiona", text: "\"Rule two, Miss Bell. Refusals are honored.\"" },
    { say: "inya", text: "\"I know. Rule two's a door.\" She tucks her feet in tighter. \"I don't have to walk through it.\"" },
    WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit"], "inya_x_never_backs_down"),
    NOTE("inya", "Announced at Fiona's fire that she would not pass on anything all night: 'Rule two's a door. I don't have to walk through it.'"),
    { when: (s)=>!!s.flags["rowan_beat_inya"], say: "inya", text: "\"Vance.\" A nod across the fire, exactly the size of a rematch. \"You're still on my list. A bottle doesn't get you off it.\"" },
    { when: (s)=>!s.flags["rowan_beat_inya"], say: "inya", text: "\"Vance.\" A nod across the fire. \"Good. I wanted somebody here who doesn't go easy.\"" },
    { say: "fiona", text: "\"From the Tower, Miss Montclair, who answered her invitation in writing, by return, on better paper than mine.\"" },
    WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "ashton", "pippa", "inya"], "jessica_like_1"),
    MET("jessica", "Jessica Montclair"),
    { show: "jessica" },
    { text: "Jessica has brought a folding chair, a shawl and a jet brooch. She inclines her head to the circle as though it were a dinner table she had been looking forward to." },
    { say: "jessica", text: "\"I wore Agathe, in honor of the hostess.\" A touch at the brooch. \"She has been to four funerals and enjoyed every one of them.\"" },
    WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "ashton", "pippa", "inya"], "jessica_6", "jessica_x_brooch_agathe"),
    NOTE("jessica", "Her jet brooch is called Agathe, and 'has been to four funerals and enjoyed every one of them'."),
    { when: (s)=>!!s.flags["tod_jessica_known"], say: "jessica", text: "\"And I have left the caskets in the Tower, all three of them, Mr. Vance, before you ask. It is the first evening I have been anywhere without them. I feel quite undressed.\"" },
    TODW((s)=>!!s.flags["tod_jessica_known"], WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "ashton", "pippa", "inya"], "jessica_1")),
    TODW((s)=>!!s.flags["tod_jessica_known"], NOTE("jessica", "Left her caskets in the Tower for Fiona's bonfire: the first evening she had gone anywhere without them.")),
    { say: "fiona", text: "\"And Mr. Beaumont-Lyle, who was not invited, and has brought me a rose to make up for it.\"" },
    MET("ashton", "Ashton Beaumont-Lyle"),
    { say: "ashton", text: "\"For the hostess.\" With a bow that would not be out of place in a ballroom, and is very much out of place on a beach. \"With my condolences to every man who arrived before me.\"" },
    WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "pippa", "inya"], "ashton_1"),
    { say: "fiona", text: "\"A dead one would have shown more thought.\"" },
    WITNESS(["rowan", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "inya"], "fiona_like_8"),
    { say: "ashton", text: "\"Give it until morning.\"" },
    { when: (s)=>!!s.flags["ashton_advised"], say: "ashton", text: "\"You told me to keep one, Vance. I did, for two whole days. Then I met a hostess. Nobody is made of stone.\"" },
    TODW((s)=>!!s.flags["ashton_advised"], NOTE("ashton", "Kept a rose for two days on Rowan's advice, then gave it to Fiona.")),
    { say: "ashton", text: "\"And, naturally, the question everybody at this fire is dying to ask. Which are you tonight, Miss Blackwood: the Princess of Blackport, or the Empty Vessel?\"" },
    { say: "fiona", text: "\"Questions come after the rules, Mr. Beaumont-Lyle. You may hold that one. It will keep. It has kept since I was fourteen.\"" },
    WITNESS(["rowan", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "inya"], "fiona_x_blackport_cards"),
    { when: (s)=>!s.flags["fiona_blackport"], think: "Fiona, the Princess of Blackport, and her Ascended form, the Empty Vessel of a Forgotten Sorceress. Everybody who plays knows both cards, and most of them prefer the second." },
    { when: (s)=>!!s.flags["fiona_blackport"], think: "The Princess of Blackport and the Empty Vessel. She told me on the ferry which one she chose to be, and when. Ashton is going to get the short version, if he's lucky." },
    { text: "The rose goes into the velvet box with the camera and the megaphone, where it lies in state." },
    { say: "fiona", text: "\"Miss Lund, of the confiscated camera.\"" },
    MET("pippa", "Pippa Lund"),
    { when: (s)=>!s.flags["tod_pippa_known"], say: "pippa", text: "\"Pippa.\" To you, in a whisper, bumping your shoulder. \"She does surnames. I think it's her way of liking people.\"" },
    { when: (s)=>!!s.flags["tod_pippa_known"], say: "pippa", text: "\"She does surnames.\" To you, in a whisper, bumping your shoulder. \"I think it's her way of liking people.\"" },
    LEARN("fiona_x_surnames"),
    { when: (s)=>!!s.flags["pippa_owes_portrait"], say: "pippa", text: "\"There's a second roll in my pocket, by the way. One that doesn't matter.\" Even quieter. \"In case anybody owes anybody a go.\"" },
    { say: "fiona", text: "\"And Miss Solberg, of Rare Hall, who is eleven minutes late, and whose entrance I have saved for the end of the roll, where it can do least harm.\"" },
    WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "inya"], "marit_x_dorm"),
    { text: "On cue — exactly on cue, as if she had been waiting behind the rocks for it, which she had — a lantern rises out of the dark at the water's edge." },
    LEARN("marit_x_staged_entrance"),
    { when: (s)=>!s.flags["tod_marit_known"], show: "marit" },
    { when: (s)=>!s.flags["tod_marit_known"], text: "Under it comes a girl with flame-orange hair standing up at the crown like a fire catching, little enamel flames pinned in it, gold eyes and a black jacket with its blue collar turned up to the ears." },
    { when: (s)=>!!s.flags["tod_marit_known"], show: "marit" },
    { when: (s)=>!!s.flags["tod_marit_known"], text: "Under it comes Marit, flame clips and all, collar up, the red lining of her jacket flashing on the turn." },
    LEARN("marit_4"),
    { say: "marit", alias: "Girl with a lantern", text: "\"NOT late! *FASHIONABLY DELAYED!* Marit Solberg! Commentary track! Theater kid **EXTRAORDINAIRE!** And *never*, ever late for a *fire!*\"" },
    MET("marit", "Marit Solberg"),
    { say: "fiona", text: "\"Miss Solberg.\" With great dignity. \"Sit down before you are a fire risk.\"" },
    { say: "marit", text: "\"She SAVED me an ENTRANCE!\" To the whole cove. Then, quick and ordinary, out of the side of her mouth: \"That was really kind, actually.\"" },
    FEEL("marit", "fiona", 1, "Saved her an entrance"),
    { text: "She sits down between Jessica and the place Ashton has been sitting all evening, and looks at him as though he had been put there to provoke her." },
    { say: "ashton", text: "\"Solberg.\"" },
    { say: "marit", text: "\"Beaumont-LYLE. My **NEMESIS.**\"" },
    { say: "ashton", text: "\"Since when, may one ask?\"" },
    { say: "marit", text: "\"Since *now!* I have decided! It is a better part than 'man with roses'. You should *thank* me.\"" },
    WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "inya"], "marit_x_ashton_nemesis"),
    NOTE("marit", "Has declared Ashton her nemesis, apparently on the spot."),
    REL("ashton", "marit"),
    { when: (s)=>!!s.flags["marit_cast_rowan"], say: "marit", text: "\"And my **BROODING STRANGER!** In *attendance!* The society is *thriving!*\"" },
    { when: (s)=>!!s.flags["flag_marit_game"] && !s.flags["marit_cast_rowan"], say: "marit", text: "\"And the **STORM-BRINGER!** The man who beat — or *nearly* beat — or was *beaten by* — the Phoenix! Details!\"" },
    { when: (s)=>!!s.flags["marit_knows_stagefright"], text: "Across the fire she catches your eye and taps the log beside her, once: the safest place on any island, if your hands go. Then she is announcing again." },
    // unerreichbar seit TOD_DAY = 3 (Reserve, falls der Tag wandert)
    { when: TOD_FO, say: "marit", text: "\"And I KNEW about those two!\" A finger at you, at Freya. \"I *said* so! To Pippa! On the *landing!* Nobody listens to the *chorus!*\"" },
    { when: TOD_FO, text: "It is a magnificent piece of outrage. For about half a second, under it, she looks as though something has actually been taken away from her." },
    TODW(TOD_FO, LEARN("marit_x_sweet_on_rowan")),
    { when: (s)=>!!s.flags["fiona_ferry_candle"], say: "fiona", text: "\"And Rowan Vance, who once kept a candle alight for me in a high wind, and has not told me a single secret since.\"" },
    TODW((s)=>!!s.flags["fiona_ferry_candle"], WITNESS(["fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "rowan_x_fiona_candle")),
    { when: (s)=>!s.flags["fiona_ferry_candle"] && !!s.flags["fiona_funeral_home"], say: "fiona", text: "\"And Rowan Vance, who asked about my mother's trade without flinching, and has not told me a single secret since.\"" },
    TODW((s)=>!s.flags["fiona_ferry_candle"] && !!s.flags["fiona_funeral_home"], WITNESS(["rowan", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "fiona_5")),
    { when: (s)=>!s.flags["fiona_ferry_candle"] && !s.flags["fiona_funeral_home"], say: "fiona", text: "\"And Rowan Vance, who has not yet told me a single secret, which makes him the most dangerous person here.\"" },
    { say: "fiona", text: "\"I am told that these games become indecent at midnight. We have two hours. Let us see whether that is true.\"" },
    { say: "freya", text: "\"To indecency!\" The flask goes up. \"Everybody — no, Hedda, cordial counts. Drink.\"" },
    WITNESS(["rowan", "fiona", "sammy", "tobias", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "freya_habit"),
    WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "hedda_x_cordial"),
    { time: 15 },
    { text: "Fiona lays the bottle in the sand, an empty one with a label in another alphabet, and turns it with one black fingernail. It goes round, slows, and stops at Freya." },
    { say: "fiona", text: "\"Miss Nordlicht.\"" },
    { say: "freya", text: "\"Dare. Obviously.\"" },
    { say: "fiona", text: "\"Then kiss the most frightened person in this circle.\" Not a flicker." },
    { text: "Freya looks round the ring with great care, the way somebody chooses a fish at a market. Then she leans across the sand and kisses Sammy on the forehead, like a blessing." },
    { text: "Sammy stops working." },
    { say: "marit", text: "\"AND SHE GOES FOR THE **FOREHEAD!** A *blessing!* The crowd is on its *FEET!*\"" },
    { say: "fiona", text: "\"The crowd is on a log, Miss Solberg.\"" },
    { say: "marit", text: "\"*Metaphorically*, Fiona.\"" },
    { say: "sammy", text: "\"Thank you,\" he says, in the ordinary voice: quite high, quite sweet. He hears it, and winces. Then, low and grave: \"I mean. Thank you.\"" },
    FEEL("sammy", "freya", 1, "Kissed his forehead like a blessing"),
    { say: "tobias", text: "\"He's fine.\" From the rock. \"Ain't hurt. Leave him to cool.\"" },
    NOTE("tobias", "Looks out for Sammy, quietly."),
    WITNESS(["rowan", "fiona", "sammy", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "tobias_2"),
    REL("sammy", "tobias"),
    { say: "freya", text: "\"My turn.\" Freya flicks the bottle, hard. It spins a long time, as if it had somewhere to be, and stops pointing straight at you." },
    { say: "marit", text: "\"The bottle has **CHOSEN!** Into the hot seat, ladies and gentlemen!\"" },
    { say: "freya", text: "\"Rowan.\" She looks delighted, and not entirely sober, and not in the least sorry about either. \"Truth or dare? And think about it. I have a very good one of each.\"" },
    { choice: [
      { text: "\"Truth.\"", steps: [
        { say: "rowan", text: "\"Truth.\"" },
        { flag: "tod_rowan_truth" },
        { when: (s)=>!TOD_FO(s), say: "freya", text: "\"Good. Who in this circle have you thought about kissing? Since the ferry. Honestly.\"" },
        // unerreichbar seit TOD_DAY = 3 (Reserve, falls der Tag wandert)
        { when: TOD_FH, text: "She asks it with a perfectly innocent face. It is the least innocent thing on the beach." },
        { when: TOD_FO, say: "freya", text: "\"Good. Everybody here already knows who you've been kissing, so I shan't waste a truth on that.\"" },
        { when: TOD_FO, say: "maisie", text: "\"We REALLY know.\"" },
        { when: TOD_FO, say: "freya", text: "\"So: who else in this circle have you thought about kissing? Honestly. I don't mind in the least. I'd like to know who else has taste.\"" },
        { text: "Twelve faces turn to you in the firelight. Pippa's turns the fastest, and then turns away again." },
        { choice: [
          { text: "\"You.\"", when: TOD_OK("freya"), steps: [
            { say: "rowan", text: "\"You.\"" },
            { flag: "tod_named_freya" },
            WITNESS(["fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "rowan_x_tod_thought_freya"),
            // unerreichbar seit TOD_DAY = 3 (Reserve, falls der Tag wandert)
            { when: TOD_FO, say: "freya", text: "\"That's cheating.\" She is laughing. \"I said *else*.\"" },
            { when: TOD_FO, say: "ashton", text: "\"It isn't even news. I want my truth back.\"" },
            { when: TOD_FO, say: "freya", text: "\"It's sweet, though. I'll allow it.\" The flask goes up to you." },
            { when: TOD_FH, say: "freya", text: "\"Only *thought* about?\" Lightly, mild as milk, to the fire in general." },
            { when: TOD_FH, text: "Across the circle Hedda chokes on her cordial and has to be thumped by Maisie." },
            { when: TOD_FH, choice: [
              { text: "\"Thought about. Mostly.\"", hint: "Cool", steps: [
                { say: "rowan", text: "\"Thought about. Mostly.\"" },
                { say: "freya", text: "\"Mostly.\" She rolls the word round like a sip of something good. \"Correct answer. Next.\"" },
                AFF("freya", 1, "Kept it, and kept cool")
              ] },
              { text: "Go red, and say nothing at all.", steps: [
                { text: "You go red. You can feel it arrive, like weather. You say nothing whatsoever." },
                { say: "freya", text: "\"Look at that.\" Enormously pleased, and not a syllable more. \"Correct answer. Next.\"" },
                AFF("freya", 1, "Went red for me")
              ] }
            ] },
            // unerreichbar seit TOD_DAY = 3 (Reserve, falls der Tag wandert)
            { when: TOD_FH, say: "hedda", text: "\"I need more cordial.\" To nobody. \"I need a great deal more cordial.\"" },
            { when: TOD_FK, say: "freya", text: "\"Thought about, and done. I'd remember.\" To the circle, who make a long noise. \"Correct answer.\"" },
            { when: TOD_FN, say: "freya", text: "\"Hm.\" Warmly. \"Thought about, and then said no to, nicely. That is still a compliment. I'll take it home.\"" },
            { when: (s)=>TOD_F0(s) || TOD_FV(s), say: "freya", text: "\"Correct answer!\" She toasts you, immensely pleased. \"Mutual, as it happens. It is information, Rowan, not a bill.\"" },
            { when: (s)=>TOD_F0(s) || TOD_FV(s), say: "hedda", text: "\"She says that to EVERYONE.\"" },
            { when: (s)=>TOD_F0(s) || TOD_FV(s), say: "freya", text: "\"Only when it is true, Hedda. It is mostly true.\"" },
            TODW((s)=>TOD_F0(s) || TOD_FV(s), WITNESS(["rowan", "fiona", "sammy", "tobias", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "freya_4")),
            TODW((s)=>TOD_FK(s) || TOD_F0(s) || TOD_FV(s), AFF("freya", 2, "Said it to my face")),
            // unerreichbar seit TOD_DAY = 3 (Reserve, falls der Tag wandert)
            TODW((s)=>TOD_FO(s) || TOD_FN(s), AFF("freya", 1, "Said it to my face"))
          ] },
          { text: "\"Pippa.\"", when: TOD_OK("pippa"), steps: [
            { say: "rowan", text: "\"Pippa.\"" },
            { text: "Next to you Pippa makes a small noise, like a shutter. Her hand goes to where the camera should be. It is in a coffin." },
            { say: "pippa", text: "\"I haven't got anything to hide *behind*.\" She covers her face with both hands instead, and speaks through the fingers." },
            WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "marit", "inya"], "pippa_x_hides_behind_camera"),
            { when: (s)=>!!s.flags["pg_met"], say: "pippa", text: "\"…Since the ferry?\"" },
            { when: (s)=>!!s.flags["pg_met"], say: "rowan", text: "\"Since the ferry.\"" },
            { when: (s)=>!s.flags["pg_met"] && !!s.flags["isle_pippa_done"], say: "pippa", text: "\"…Since the fountain?\"" },
            { when: (s)=>!s.flags["pg_met"] && !!s.flags["isle_pippa_done"], say: "rowan", text: "\"Since the fountain.\"" },
            { when: (s)=>!s.flags["pg_met"] && !s.flags["isle_pippa_done"], say: "pippa", text: "\"…Since *when*?\"" },
            { when: (s)=>!s.flags["pg_met"] && !s.flags["isle_pippa_done"], say: "rowan", text: "\"A while.\"" },
            // unerreichbar seit TOD_DAY = 3 (Reserve, falls der Tag wandert)
            { when: TOD_FO, say: "pippa", text: "\"Even with —\" A glance across the fire at Freya, and away again." },
            { when: TOD_FO, say: "freya", text: "\"Don't mind me.\" Entirely sincere. \"I never mind. It is my best quality.\"" },
            TODW(TOD_FO, WITNESS(["rowan", "fiona", "sammy", "tobias", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "freya_dislike_2")),
            { say: "pippa", text: "\"Okay. Okay. Cool. I'm going to sit here and be completely normal now.\" She is the color of the fire." },
            WITNESS(["fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "rowan_x_tod_thought_pippa"),
            WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "marit", "inya"], "pippa_x_likes_rowan"),
            NOTE("pippa", "Went the color of the fire when Rowan said he had thought about kissing her."),
            // unerreichbar seit TOD_DAY = 3 (Reserve, falls der Tag wandert)
            { when: TOD_FH, text: "Freya looks thoroughly delighted, as if a horse she likes has won a race she did not bet on." },
            AFF("pippa", 3, "Said my name first"),
            { flag: "tod_named_pippa" }
          ] },
          { text: "\"Fiona.\"", when: TOD_OK("fiona"), steps: [
            { say: "rowan", text: "\"Fiona.\"" },
            { text: "The circle goes very quiet. Sammy looks at you as though you had just walked into the sea fully dressed, on purpose, and he could not decide whether to be appalled or to follow." },
            { say: "fiona", text: "\"How very brave.\" Low and slow. \"Most people only wonder whether I am cold to the touch.\"" },
            { say: "fiona", text: "\"I am not, for the record. That is all the record will be getting.\"" },
            NOTE("fiona", "Is not cold to the touch, for the record."),
            AFF("fiona", 1, "Said it, didn't stare"),
            { flag: "tod_named_fiona" },
            WITNESS(["fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "rowan_x_tod_thought_fiona")
          ] },
          { text: "\"Ashton. Somebody ought to.\"", hint: "Dry", when: TOD_OK("ashton"), steps: [
            { say: "rowan", text: "\"Ashton. Somebody ought to.\"" },
            { say: "ashton", text: "\"Vance!\" Enchanted. \"At last, a man of taste. I have been saying so for years and nobody has ever taken me up on it.\"" },
            { say: "freya", text: "\"Ashton. You have gone pink.\"" },
            { say: "ashton", text: "\"It is the fire. I am very near the fire.\" He is not. He is the furthest from it of anyone." },
            NOTE("ashton", "Goes pink when somebody picks him, and blames the fire."),
            WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "pippa", "marit", "inya"], "ashton_x_goes_pink"),
            AFF("ashton", 2, "Picked me, apparently"),
            { flag: "tod_named_ashton" },
            WITNESS(["fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "rowan_x_tod_thought_ashton")
          ] },
          { text: "\"Marit.\"", when: TOD_OK("marit"), steps: [
            { say: "rowan", text: "\"Marit.\"" },
            { when: (s)=>!TOD_FO(s), say: "marit", text: "\"**ME?**\" Both hands to her collar. \"The *stranger* — the *brooding* — in front of the *entire* —\"" },
            // unerreichbar seit TOD_DAY = 3 (Reserve, falls der Tag wandert)
            { when: TOD_FO, say: "marit", text: "\"**ME?** You are spoken *FOR!* Publicly! In front of the whole *COVE!*\"" },
            { when: TOD_FO, say: "freya", text: "\"He is not spoken for, Marit. He is spoken *about*. Carry on.\"" },
            { text: "And then the voice simply runs out, and what is left is quick and quiet and ordinary." },
            { say: "marit", text: "\"…Wait. Really?\"" },
            { say: "rowan", text: "\"Really.\"" },
            { say: "marit", text: "\"Oh.\" A long pause, for her. \"Somebody else talk. Now. Please. Anybody. Ashton, say something *awful*.\"" },
            { say: "ashton", text: "\"I'm afraid I'm speechless, Solberg. You've upstaged me with your face.\"" },
            NOTE("marit", "Went quiet, in her ordinary voice, when Rowan said he had thought about kissing her."),
            WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "inya"], "marit_8"),
            AFF("marit", 3, "Got past the act"),
            { flag: "tod_named_marit" },
            WITNESS(["fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "rowan_x_tod_thought_marit")
          ] },

          { text: "\"Inya.\"", when: TOD_OK("inya"), steps: [
            { say: "rowan", text: "\"Inya.\"" },
            { show: "inya" },
            { text: "Inya's head comes up like a rabbit's at a sound in the grass. Her eyes narrow, amber and calculating, looking for the trick." },
            { say: "inya", text: "\"That's a bluff.\" A pause. \"It's a truth round. You can't bluff in a truth round. That's the whole —\"" },
            { text: "She stops. Then she goes red, from the collar of the hoodie upwards, all at once, like a card being turned face up." },
            { say: "inya", text: "\"Rude.\"" },
            { say: "freya", text: "\"Oh, I *like* that. That's a yes face.\"" },
            { say: "inya", text: "\"It's a calculating face. I'm calculating.\" The hood goes up. From inside it: \"Next. Somebody spin. I'm not passing. I'm just — next.\"" },
            WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit"], "inya_x_suspects_niceness"),
            WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit"], "inya_habit"),
            NOTE("inya", "Went red to the hood when Rowan said he had thought about kissing her, called it 'Rude.', and claimed she was calculating."),
            AFF("inya", 2, "Said my name to my face"),
            { flag: "tod_named_inya" },
            WITNESS(["fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "rowan_x_tod_thought_inya")
           ] },
          { text: "\"Nobody. I've mostly thought about sleep.\"", hint: "Dry", steps: [
            { say: "rowan", text: "\"Nobody. I've mostly thought about sleep.\"" },
            { say: "freya", text: "\"A lie.\" Comfortably. \"A polite one. I'll allow it, because you said it so tiredly.\"" },
            { say: "jessica", text: "\"It was beautifully delivered.\" From the folding chair. \"Four out of ten for content.\"" }
          ] },
          { text: "\"Pass.\"", steps: [
            { say: "rowan", text: "\"Pass.\"" },
            { say: "fiona", text: "\"Rule two.\" At once, before anybody can boo." },
            { say: "freya", text: "\"A pass is also an answer.\" She does not seem to mind at all. \"I'll take it home and look at it in the morning.\"" }
          ] }
        ] }
      ] },
      { text: "\"Dare.\"", steps: [
        { say: "rowan", text: "\"Dare.\"" },
        { flag: "tod_rowan_dare" },
        { say: "freya", text: "\"Good! Kiss somebody in this circle. Your choice. Anywhere you would kiss them in front of your grandmother.\"" },
        { say: "freya", text: "\"Unless your grandmother was like mine. Then anywhere at all.\"" },
        WITNESS(["rowan", "fiona", "sammy", "tobias", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "freya_x_grandmother"),
        { choice: [
          { text: "\"You, then.\"", when: TOD_OK("freya"), steps: [
            { say: "rowan", text: "\"You, then.\"" },
            { flag: "tod_kissed_freya" },
            WITNESS(["fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "rowan_x_tod_kiss_freya"),
            // unerreichbar seit TOD_DAY = 3 (Reserve, falls der Tag wandert)
            { when: TOD_FN, say: "freya", text: "\"On a dare?\" She smiles, and turns her face so that it is her cheek you find. \"Then here, friend. You said your no very nicely. I'd like to keep it.\"" },
            { when: TOD_FN, text: "You kiss her cheek. The circle makes a disappointed noise. Freya pats your knee as though you had passed an exam she set." },
            TODW(TOD_FN, AFF("freya", 2, "Kept our friendship")),
            { when: TOD_FO, say: "ashton", text: "\"Old news!\"" },
            { when: TOD_FO, text: "She kisses you anyway, brief and warm and entirely unbothered, to a groan from the whole circle and a single slow handclap from Tobias." },
            { when: TOD_FO, say: "freya", text: "\"Hm. As advertised.\" She sits back on her elbow. \"I'd know.\"" },
            TODW(TOD_FO, AFF("freya", 1, "Didn't dither")),
            { when: TOD_FH, text: "It is brief — and then it is not quite brief, and it is Freya who ends it, with great composure, as if closing a book at a good page." },
            { when: TOD_FH, say: "freya", text: "\"Hm. As advertised.\" Nothing in her face at all. \"Or so I'm told.\"" },
            { when: TOD_FH, text: "Hedda examines the stars with tremendous, scientific interest." },
            TODW(TOD_FH, AFF("freya", 2, "Didn't dither")),
            { when: TOD_FK, text: "She is already leaning in. The second time is easier than the first: brief and warm and tasting faintly of something distilled a very long way north. The circle whoops." },
            { when: TOD_FK, say: "freya", text: "\"Hm.\" Considering. \"Yes. The first one wasn't a fluke.\"" },
            TODW(TOD_FK, WITNESS(["fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "rowan_x_kissed_freya")),
            TODW(TOD_FK, AFF("freya", 2, "Didn't dither")),
            { when: (s)=>TOD_F0(s) || TOD_FV(s), text: "She is already leaning in. It is brief and warm and tastes faintly of something distilled a very long way north. The circle whoops. Hedda says \"HYGIENE\" without the megaphone and is ignored." },
            { when: (s)=>TOD_F0(s) || TOD_FV(s), say: "freya", text: "\"Hm.\" She sits back on her elbow, considering. \"Yes. As advertised.\"" },
            TODW((s)=>TOD_F0(s) || TOD_FV(s), AFF("freya", 2, "Didn't dither"))
          ] },
          { text: "Kiss Pippa on the cheek.", when: TOD_OK("pippa"), steps: [
            { text: "You lean over and kiss Pippa on the cheek. She goes completely still, like somebody who has been told not to move for a long exposure." },
            { say: "pippa", text: "\"Oh.\" A very small voice. \"Okay. That's — yes. Hi.\"" },
            { say: "maisie", text: "\"Look at her! She's gone like a toaster!\"" },
            NOTE("pippa", "Went completely still when Rowan kissed her cheek on a dare."),
            WITNESS(["fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "rowan_x_tod_kiss_pippa"),
            WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "marit", "inya"], "pippa_x_likes_rowan"),
            AFF("pippa", 2, "Kissed me, not the room"),
            { flag: "tod_kissed_pippa" }
          ] },
          { text: "Ask Marit, across the fire, if she'll let you.", when: TOD_OK("marit"), steps: [
            { say: "rowan", text: "\"Marit?\"" },
            { say: "marit", text: "\"A *stage* kiss or a — no. Don't answer that. Come *here*.\"" },
            { text: "She meets you halfway across the circle with tremendous ceremony, turns her cheek to the firelight as though for the back row, and closes her eyes." },
            { text: "You kiss her cheek. She stays exactly where she is for a moment longer than the scene requires." },
            { say: "marit", text: "\"Oh.\" The ordinary voice, quite surprised. \"That was nice. That wasn't — that was just nice.\" Then, to the circle, at full volume: \"**CURTAIN!**\"" },
            NOTE("marit", "Let Rowan kiss her cheek on a dare, and forgot to perform it for a moment."),
            WITNESS(["fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "rowan_x_tod_kiss_marit"),
            WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "inya"], "marit_8"),
            AFF("marit", 2, "Kissed me, not the scene"),
            { flag: "tod_kissed_marit" }
          ] },

          { text: "Ask Inya, across the fire, if she wants to.", when: TOD_OK("inya"), steps: [
            { say: "rowan", text: "\"Inya?\"" },
            { show: "inya" },
            { say: "inya", text: "\"Is that a question or a dare?\" Sharp. \"Because the dare's yours, not mine. I'm not a thing on somebody's dare.\"" },
            { say: "rowan", text: "\"It's a question. You can say no.\"" },
            { text: "Rule two hangs in the air between you. Everybody at the fire can see her look at it, and decide not to walk through." },
            { say: "inya", text: "\"Don't give me a way out. I hate a way out.\" She is already up on her knees in the sand. \"Yes. I want to. There. Now it's not a dare, it's a decision.\"" },
            { text: "She crosses the circle on her knees and stops an inch from your face, eyes narrowed, as if you might still be bluffing." },
            { say: "inya", text: "\"Not the cheek. Cheek's a pass.\"" },
            { text: "It is a very short kiss and slightly crooked, and she does it the way she cuts a deck: fast, as though somebody were timing her. Then she sits back on her heels." },
            { say: "inya", text: "\"That counts.\" Bright red, chin up. \"I'm writing it down.\"" },
            { say: "marit", text: "\"AND THE CHALLENGER takes the **ROUND!**\"" },
            { text: "Inya goes back to her log, takes out a battered notebook, opens it at the front, and writes something down. She does not show anybody what." },
            LEARN("inya_x_be_asked"),
            NOTE("inya", "Kissed Rowan on Freya's dare after saying plainly that she wanted to: 'Now it's not a dare, it's a decision.' Then wrote something in her notebook."),
            WITNESS(["fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "rowan_x_tod_kiss_inya"),
            AFF("inya", 2, "Asked me first"),
            { flag: "tod_kissed_inya" }
          ] },
          { text: "Cross the circle and kiss the back of Fiona's hand.", when: TOD_OK("fiona"), steps: [
            { text: "You get up, cross the ring between the jam jars, and kiss the back of Fiona's hand, the way people do in the sort of book she reads." },
            { say: "fiona", text: "\"…Correctly done.\" Very low. \"Somebody taught you manners, Rowan Vance, and then left you alone with them.\"" },
            NOTE("fiona", "Approves of a kiss on the hand, 'correctly done'."),
            WITNESS(["fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "rowan_x_tod_kiss_fiona_hand"),
            WITNESS(["rowan", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "fiona_x_old_manners"),
            { text: "Across the fire Sammy is watching with the expression of a man memorizing a step he means to practice later in front of a mirror." },
            AFF("fiona", 2, "Kissed my hand properly"),
            { flag: "tod_kissed_fiona" }
          ] },
          { text: "Pick up the bottle and kiss that.", hint: "Loophole", steps: [
            { text: "You pick up the bottle and kiss it on the neck. It chose you. It seems only fair." },
            { say: "fiona", text: "\"A loophole.\" With deep approval. \"I respect a loophole. My mother would have offered you a job.\"" },
            NOTE("fiona", "Respects a loophole, and says her mother would have offered Rowan a job."),
            WITNESS(["fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "rowan_x_tod_kiss_bottle"),
            WITNESS(["rowan", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "fiona_x_loves_loophole"),
            { say: "freya", text: "\"Coward.\" Fondly. \"A clever coward. Drink.\"" },
            AFF("fiona", 1, "Found the loophole"),
            { flag: "tod_kissed_bottle" }
          ] },
          { text: "\"No. Not on a dare.\"", hint: "Honest", steps: [
            { say: "rowan", text: "\"No. Not on a dare.\"" },
            { say: "freya", text: "\"No?\" She tilts her head, and for a moment a level, sober Freya is looking out of her. \"Good. That is also information.\"" },
            LEARN("freya_like_1"),
            { say: "fiona", text: "\"Rule two. And well said.\"" },
            AFF("freya", 1, "Said no plainly")
          ] }
        ] }
      ] },
      { text: "\"Pass. I'll watch a while.\"", steps: [
        { say: "rowan", text: "\"Pass. I'll watch a while.\"" },
        { flag: "tod_rowan_passed" },
        { say: "fiona", text: "\"Rule two.\" Before anybody can boo. \"You may still spin, Rowan Vance. Spinning is not participation. It is merely physics.\"" },
        { say: "freya", text: "\"Boring.\" Without the least malice. \"Spin, then. Somebody here deserves you.\"" }
      ] }
    ] },
    { time: 8 },
    { text: "The one who was asked spins next. The bottle comes to you, and, by rule three, so does a little say in where it stops." },
    { scene: "tod_turn" },
    { text: "The bottle goes round. Somebody throws more driftwood on, and the fire, which had been sulking, decides to be a bonfire again." },
    { say: "freya", text: "\"Tobias.\" The bottle points at the rock. \"Truth or dare?\"" },
    { say: "tobias", text: "\"Truth.\" As if it cost him nothing." },
    { say: "freya", text: "\"Then: who has been leaving flowers on bungalow four?\"" },
    WITNESS(["rowan", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "fiona_x_porch_flowers"),
    { text: "Tobias looks at the fire for a moment, then at his boots." },
    { say: "tobias", text: "\"Pass.\"" },
    { say: "freya", text: "\"A pass! From *him*!\"" },
    { text: "Fiona says nothing at all. She looks at the rock a moment longer than the fire needs, and then away." },
    WITNESS(["rowan", "fiona"], "tobias_x_knows_flowers"),
    NOTE("tobias", "Refused to say who has been leaving flowers on bungalow four's porch, which means he knows."),
    { when: (s)=>!s.flags["tod_freya_swam"], text: "Tobias spins and gets Freya, which the whole circle agrees is fate showing off. She picks dare, as she always does, and when he cannot think of one she dares herself, out loud: to run into the sea and back, and then to sit next to him dripping. That is not how the rules work, and nobody minds." },
    { when: (s)=>!!s.flags["tod_freya_swam"], text: "Tobias spins and gets Freya, which the whole circle agrees is fate showing off. She is only just dry. She picks dare, as she always does, and when he cannot think of one she dares herself: the sea, again, because the first time she was thinking about the rocks, and then to sit next to him dripping." },
    WITNESS(["rowan", "fiona", "sammy", "tobias", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "freya_x_always_dare"),
    { say: "tobias", text: "\"Can't.\" Perfectly calm. \"Working.\"" },
    { say: "freya", text: "\"You said that LAST time! Working at what?\"" },
    { say: "tobias", text: "\"…Sitting.\"" },
    REL("freya", "tobias"),
    { when: (s)=>!s.flags["tod_freya_swam"], text: "She runs into the black water anyway, shrieking once, comes back streaming, and sits down beside him so close that his sleeve gets the worst of it. Tobias does not move. He looks at the wet sleeve as if he were filing it for later." },
    { when: (s)=>!!s.flags["tod_freya_swam"], text: "Ashton moves his shoes. It is quicker this time, straight in and straight out, and there is no shriek; she says it only works once a night. Then she sits down beside Tobias so close that his sleeve gets the worst of it. He looks at the wet sleeve as if he were filing it for later." },
    // unerreichbar seit TOD_DAY = 3 (Reserve, falls der Tag wandert)
    { when: TOD_FS, text: "Wringing out her braid, Freya glances at you, purely to see whether you are looking. You are, or you look as if you aren't, and she seems to approve of either." },
    { text: "Later the bottle gives Ashton Sammy, who picks dare in his lowest voice, and Ashton dares him to walk round the circle \"as if you own it, old thing\". Sammy does, coat swirling, and it is honestly rather good — right up until a log takes his ankle." },
    LEARN("sammy_1"),
    { text: "Tobias catches him by the collar without looking up, and sets him back on his feet." },
    FEEL("sammy", "tobias", 1, "Caught him when he tripped"),
    { say: "sammy", text: "\"As planned.\" Low and grave, and very red." },
    { say: "ashton", text: "\"Seven out of ten. The fall was a bold artistic choice.\"" },
    { text: "Sammy, back on his log, spins. The bottle chooses Ashton, who chooses truth and is asked by Sammy, very gravely, how many roses he has left. \"One,\" says Ashton. \"For emergencies.\"" },
    { text: "Then Ashton spins, gives the bottle a nudge that fate would not have dared, and stops it, with great precision, at Marit." },
    { say: "marit", text: "\"**DARE!** Obviously! Have you *met* me?\"" },
    { say: "ashton", text: "\"Then I dare you, Solberg, to be quiet. One whole minute. Not a word.\"" },
    { show: "leona" },
    { text: "The circle makes a sound of pure delight. Marit opens her mouth, and shuts it. Leona, without being asked, turns her watch to the firelight." },
    { text: "Marit does not say a word. She mimes instead: the sea, a storm, a ship going down, a heroine clinging to the mast, a very small seagull. The circle howls. Fiona, against her will, applauds." },
    { text: "Somewhere around forty seconds the mime runs out of ship. For the last part of the minute she just sits, hands clamped together in her lap, looking at the fire as if it might go out." },
    { say: "leona", text: "\"That's a minute.\"" },
    { say: "marit", text: "\"That was the **LONGEST MINUTE** in the **HISTORY OF THE THEATER!**\" Then, low, to Ashton only, and not at all in character: \"Don't do that to me again.\"" },
    WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "inya"], "marit_x_tod_silence"),
    WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "inya"], "marit_x_silence_costs"),
    FEEL("marit", "ashton", -1, "Dared her into a minute of silence"),
    { text: "Ashton, for once, has no line ready. He looks, oddly, as if he is sorry." },
    { flag: "tod_marit_hushed" },
    NOTE("marit", "Kept quiet for a whole minute on Ashton's dare, by miming; the last of it plainly cost her."),
    NOTE("sammy", "Took a dare from Ashton to walk the circle as if he owned it, and fell over a log."),
    // Inya: Marit dreht und fordert sie heraus (Hasenrassen als Pferderennen); Inya dreht und schubst die Flasche zu Rowan.
    // Dare wird ein Kräftemessen („dare me back, whoever passes first buys cocoa“): Ergebnis tod_inya_draw oder inya_cocoa_owed.
    { show: "inya" },
    { text: "Marit, released, seizes the bottle as though it owes her a minute, and spins it with both hands. It goes round with a great deal of drama and stops at the smallest person in the circle." },
    { say: "marit", text: "\"*Bell!* Truth or dare? And choose *well*, because I have been storing up words for a whole minute, and they are all DARES.\"" },
    { say: "inya", text: "\"Dare.\" Before Marit has quite finished. \"Obviously dare.\"" },
    { say: "marit", text: "\"Then stand on that log and name every breed of rabbit you know — as a *horse-race commentator!* Full volume! Photo finish!\"" },
    { text: "A murmur of pure joy goes round the ring. It is the sort of dare that is meant to be refused." },
    { text: "Inya climbs onto the log. She pushes her sleeves up. She looks out over the circle the way a jockey looks down a track." },
    { say: "inya", text: "\"AND THEY'RE OFF! Netherland Dwarf takes an early lead, Holland Lop on the rail, Mini Rex boxed in — FLEMISH GIANT coming up on the outside, nobody's surprised, he's the size of a dog —\"" },
    { text: "She does not stop. Lionhead. Harlequin. English Angora, \"who frankly has no business in a race with that much hair\". Somewhere around the twentieth breed Freya is crying with laughter, and Hedda is clapping on the beat." },
    { say: "inya", text: "\"— and it's AMERICAN FUZZY LOP by a whisker! By an EAR! Thirty-one!\" She steps down, breathing hard, and points at Marit. \"There are fifty-two. I stopped at thirty-one because the dare said *know*, not *recite*, and I wanted to get to the finish.\"" },
    { say: "marit", text: "\"That was *magnificent*. I am going to have to steal the delivery.\"" },
    { say: "inya", text: "\"Then I win.\" She sits down cross-legged, entirely satisfied." },
    WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit"], "inya_2"),
    NOTE("inya", "Named thirty-one rabbit breeds from a log at Fiona's fire, as a horse-race commentator, on Marit's dare. She says there are fifty-two."),
    FEEL("marit", "inya", 1, "Took her dare at full volume"),
    { text: "Then she picks up the bottle and spins it, and you see it happen: a tiny correction with one fingertip, the precise flick of somebody who has cut a great many decks. It stops pointing straight at you." },
    { say: "fiona", text: "\"Fate has been nudged, Miss Bell.\"" },
    { say: "inya", text: "\"Fate was slow.\" Then, to you, quick and bright: \"Vance. Truth or dare?\"" },
    { choice: [
      { text: "\"Truth.\"", steps: [
        { say: "rowan", text: "\"Truth.\"" },
        { say: "inya", text: "\"Who at this fire would you least want to meet in a final? Not who's best. Who you'd least want across the table.\"" },
        { choice: [
          { text: "\"You.\"", steps: [
            { say: "rowan", text: "\"You.\"" },
            { say: "inya", text: "\"Why.\" Not a question; a request for the line on the score sheet." },
            { say: "rowan", text: "\"Because you'd never let up. Not once. I'd have to be perfect for an hour.\"" },
            { text: "She looks at you for a long second, checking the answer for a bluff, and finds none." },
            { say: "inya", text: "\"…Good.\" Quietly, and very pleased. \"Keep getting better, then. I want it to mean something when I beat you.\"" },
            LEARN("inya_x_beat_rowan_meaning"),
            NOTE("inya", "At Fiona's fire Rowan said she was the one he would least want to meet in a final, because she would never let up. She liked that very much."),
            AFF("inya", 3, "Least wants me across the table"),
            { flag: "tod_inya_final" }
          ] },
          { text: "\"Tobias. I'd never know what he was holding.\"", steps: [
            { say: "rowan", text: "\"Tobias. I'd never know what he was holding.\"" },
            { say: "tobias", text: "\"Correct.\" From the rock." },
            { say: "inya", text: "\"Wrong.\" Instantly. \"You'd know he was *thinking*. That's half of it. Wrong answer. I'm marking it down.\"" },
            { text: "She does, in the notebook. Then she looks at the rock for a while, recalculating, and adds a second line underneath." },
            AFF("inya", 1, "Answered properly, even if wrong")
          ] },
          { text: "\"Nobody. I'd take any of you.\"", hint: "Cocky", steps: [
            { say: "rowan", text: "\"Nobody. I'd take any of you.\"" },
            { text: "The circle makes the long noise circles make. Ashton applauds. Hedda says \"ARROGANCE\" without the megaphone." },
            { say: "inya", text: "\"*Good.*\" She looks genuinely delighted. \"Then you'll be easy to find. I'm going to beat everyone in the year, in order. You just moved up.\"" },
            LEARN("inya_x_beat_everyone"),
            AFF("inya", 2, "Wasn't scared of any of us")
          ] }
        ] }
      ] },
      { text: "\"Dare.\"", steps: [
        { say: "rowan", text: "\"Dare.\"" },
        { flag: "tod_inya_chicken" },
        { say: "inya", text: "\"Good.\" She has plainly had this one ready since about ten o'clock. \"I dare you to dare me. Anything you like. Then I dare you back, and we keep going until somebody passes.\"" },
        { say: "inya", text: "\"Whoever passes first buys the other one cocoa. And has to say something nice about their play. Out loud. In front of people.\"" },
        { say: "fiona", text: "\"A duel by dare.\" With deep approval. \"There is a precedent in my family. It ended in a marriage and two funerals, in that order.\"" },
        { say: "freya", text: "\"*Yes.*\" She sits up for the first time all night." },
        { text: "Every face in the ring turns from one of you to the other, as if at a tennis match played with lit matches." },
        { choice: [
          { text: "\"Let Freya do your hair. However she likes.\"", hint: "Mild", steps: [
            { say: "rowan", text: "\"Let Freya do your hair. However she likes.\"" },
            { say: "inya", text: "\"That's not a dare. That's a *haircut*.\" But she is already turning her back to Freya." },
            { text: "Before Freya can touch it she takes the bunny hairclip out herself and closes her fist round it, tight, where nobody can get at it. Nobody mentions it. You get the feeling it is better that way." },
            { text: "Freya, delighted, braids the two mint tails into one enormous crown with a sprig of beach grass in it. Inya sits through all of it like a cat at the vet, with her eyes on you, plotting." },
            { say: "freya", text: "\"There. A *queen*.\"" },
            { say: "inya", text: "\"Done. My go.\"" },
            AFF("inya", 1, "A fair opening move")
          ] },
          { text: "\"Go and put your hand in the sea. Out past the rocks, where it's dark.\"", hint: "Hard", steps: [
            { say: "rowan", text: "\"Go and put your hand in the sea. Out past the rocks, where it's dark.\"" },
            { text: "It is meant as a cold, silly dare. Then you see her face, and know that you have found something by accident." },
            { text: "For a second all the color goes out of her. Both hands close round the deck box in her lap, hard." },
            LEARN("inya_x_grips_deckbox"),
            { say: "inya", text: "\"Fine.\" Too quick, too bright. \"Fine. Easy. It's water.\"" },
            { say: "fiona", text: "\"Miss Bell. Rule two.\" Quietly, and not for the circle." },
            { say: "inya", text: "\"I heard it.\" She is already on her feet, sleeves pulled down over her hands. \"I'm not using it.\"" },
            { text: "She sets off down the beach toward the black water past the rocks. Every step is a little smaller than the one before." },
            { choice: [
              { text: "\"Inya. Stop. I pass — on my own dare. I'll buy the cocoa.\"", hint: "Call it off", steps: [
                { say: "rowan", text: "\"Inya. Stop. I pass — on my own dare. I'll buy the cocoa.\"" },
                { text: "She stops. She stands with her back to the fire for a long moment. When she turns round her face is fierce, and not entirely dry." },
                { say: "inya", text: "\"You're letting me win.\"" },
                { say: "rowan", text: "\"I'm losing on purpose. It goes in my notebook, not yours.\"" },
                { say: "inya", text: "\"I'd have done it.\"" },
                { say: "rowan", text: "\"I know. That's why I'm passing.\"" },
                { say: "inya", text: "\"If you let me win, I'll know. And I'll never speak to you again.\" She comes back up the sand and sits down very close to the fire. \"…And I'll still take the win. Cocoa. Large.\"" },
                LEARN("inya_dislike_1"),
                NOTE("inya", "Went white at a dare to touch the dark sea and walked toward it anyway. Rowan called it off by passing on his own dare; she took the win, and the cocoa."),
                AFF("inya", 1, "Lost on purpose, and said so"),
                { flag: "inya_cocoa_owed" },
                { flag: "tod_inya_over" }
              ] },
              { text: "Get up and walk down to the water with her.", hint: "Go with her", steps: [
                { text: "You get up and go after her. She hears you coming and does not look round." },
                { say: "inya", text: "\"It's my dare.\"" },
                { say: "rowan", text: "\"It's my dare. I'll put my hand in too. Nobody said alone.\"" },
                { text: "Out past the rocks the firelight gives up. The sea comes in black and goes out black, and the sand underfoot turns hard and wet. She stops. You stop beside her." },
                { text: "Without looking at you, she takes a fistful of your sleeve and holds on to it." },
                { say: "inya", text: "\"Deep water.\" Very low, under the waves. \"Since I was little. Don't tell the pool lot. Don't tell anyone.\"" },
                { say: "rowan", text: "\"Rule one.\"" },
                { text: "You crouch together. She puts her hand flat in the sea up to the wrist, counts to three out loud as though it were a match clock, and takes it out again." },
                { say: "inya", text: "\"Done. Counts.\" She has not let go of your sleeve. Now she does, deliberately, one finger at a time." },
                LEARN("inya_5"),
                NOTE("inya", "Is afraid of deep water. Put her hand in the dark sea on Rowan's dare anyway, holding on to his sleeve, and asked him not to tell."),
                AFF("inya", 3, "Came into the dark water with me"),
                { flag: "tod_inya_sea" }
              ] },
              { text: "Stay by the fire, and let her do it.", steps: [
                { text: "You stay where you are. So does everybody. The fire seems very loud." },
                { text: "Down at the dark end of the beach the small figure wades in to the ankles, then to the knees, and stands there one full second with the black water round her. Then she comes back up the sand fast, soaked to the thighs." },
                { say: "inya", text: "\"Done.\" Her teeth are chattering. \"Your go.\"" },
                { say: "maisie", text: "\"Get by the fire, love, you've gone blue.\"" },
                NOTE("inya", "Waded into the dark sea to her knees on Rowan's dare, came back white and soaked, and said only 'Done.'"),
                AFF("inya", 1, "Gave me a real dare")
              ] }
            ] }
          ] },
          { text: "\"Pass. You win. I'll buy the cocoa.\"", steps: [
            { say: "rowan", text: "\"Pass. You win. I'll buy the cocoa.\"" },
            { say: "inya", text: "\"You can't pass on the FIRST go!\" Genuinely outraged. \"That's not me winning. That's me being *handed* it.\"" },
            { say: "fiona", text: "\"Rule two, Miss Bell. A pass is a pass.\"" },
            { say: "inya", text: "\"Rude.\" She glares at you over her knees. \"Fine. Cocoa. But it doesn't count. I'm not writing it down.\"" },
            LEARN("inya_dislike_1"),
            AFF("inya", -1, "Handed me a win"),
            { flag: "inya_cocoa_owed" },
            { flag: "tod_inya_over" }
          ] }
        ] },
        // Inyas Antwort-Dare (nur, wenn noch niemand gepasst hat)
        { when: (s)=>!s.flags["tod_inya_over"], text: "And now it is her turn. She takes her time over it, the way she would over a lethal line." },
        { when: (s)=>!s.flags["tod_inya_over"] && !!s.flags["tod_kissed_inya"], say: "inya", text: "\"I dare you to do it again.\" Her chin is up and her ears are scarlet. \"Not on Freya's dare. Not on mine, either. On yours.\"" },
        { when: (s)=>!s.flags["tod_inya_over"] && !s.flags["tod_kissed_inya"] && !!s.flags["tod_named_inya"], say: "inya", text: "\"You said you'd thought about it.\" Her chin is up and her ears are scarlet. \"I dare you to stop thinking.\"" },
        { when: (s)=>!s.flags["tod_inya_over"] && (!!s.flags["tod_kissed_inya"] || !!s.flags["tod_named_inya"]), choice: [
          { text: "Kiss her.", steps: [
            { when: (s)=>!s.flags["tod_kissed_inya"], text: "Halfway across the sand you meet her coming the other way, because of course she does not wait. It is a little crooked, and longer than either of you had planned, and somewhere in the middle of it she laughs against your mouth, as though she has just won something." },
            { when: (s)=>!!s.flags["tod_kissed_inya"], text: "Halfway across the sand you meet her coming the other way, because of course she does not wait. It is longer than the first one, and less crooked, and somewhere in the middle of it she laughs against your mouth, as though she has just won something." },
            { say: "freya", text: "\"*Draw!*\" Delighted. \"That's a draw! Nobody passed!\"" },
            { say: "inya", text: "\"Draws are stupid.\" Breathless, not moving away quite yet. \"…Fine. Two cocoas.\"" },
            Object.assign(NOTE("inya", "Dared Rowan, in their duel by dare, to kiss her again on his own account. He did; she called it a draw."), { when: (s)=>!!s.flags["tod_kissed_inya"] }),
            Object.assign(NOTE("inya", "Dared Rowan, in their duel by dare, to stop thinking about it and kiss her. He did; she called it a draw."), { when: (s)=>!s.flags["tod_kissed_inya"] }),
            WITNESS(["fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "rowan_x_tod_kiss_inya"),
            AFF("inya", 3, "Didn't pass"),
            { flag: "tod_kissed_inya" },
            { flag: "tod_inya_kiss2" },
            { flag: "tod_inya_draw" }
          ] },
          { text: "\"Tomorrow. Not with eleven people watching.\"", steps: [
            { say: "rowan", text: "\"Tomorrow. Not with eleven people watching.\"" },
            { text: "She thinks about it, as if checking it against the rules." },
            { say: "inya", text: "\"That's not a pass.\" Slowly. \"That's a postponement.\" She takes out the notebook. \"I'm writing it down. Tomorrow. You don't get to forget.\"" },
            { say: "fiona", text: "\"I rule it a draw. You will each buy the other cocoa, which is the only arithmetic I know that comes out even.\"" },
            AFF("inya", 2, "Wants it without an audience"),
            { flag: "tod_inya_tomorrow" },
            { flag: "tod_inya_draw" }
          ] },
          { text: "\"Pass.\"", steps: [
            { say: "rowan", text: "\"Pass.\"" },
            { text: "For half a second she looks as if somebody had moved her king. Then the chin goes up again." },
            { say: "inya", text: "\"Then I win. Cocoa. Large.\" Brisk. \"And you have to say something nice about my play. Out loud.\"" },
            { say: "rowan", text: "\"Your play's frightening.\"" },
            { say: "inya", text: "\"…That'll do.\"" },
            { flag: "inya_cocoa_owed" }
          ] }
        ] },
        { when: (s)=>!s.flags["tod_inya_over"] && !s.flags["tod_kissed_inya"] && !s.flags["tod_named_inya"], say: "inya", text: "\"I dare you to tell everybody the worst game you've ever lost. Move by move. And what you should have done.\"" },
        { when: (s)=>!s.flags["tod_inya_over"] && !s.flags["tod_kissed_inya"] && !s.flags["tod_named_inya"], choice: [
          { text: "Tell it. All of it.", steps: [
            { text: "So you tell it: the ranked game at three in the morning, the lethal you counted twice and still got wrong, the card you held back for a turn that never came. Inya listens with her chin on her knees, not moving at all." },
            { say: "inya", text: "\"You should have played the removal on turn six.\"" },
            { say: "rowan", text: "\"I know.\"" },
            { say: "inya", text: "\"Everyone knows on turn seven.\" She takes out a battered notebook, opens it at the back, and shows you a long column of lines in small, furious handwriting. \"I write mine down. Every one. With what I should've done. It's the only way they're worth anything.\"" },
            LEARN("inya_3"),
            { say: "fiona", text: "\"Nobody passed. I rule it a draw. You will each buy the other cocoa, which is the only arithmetic I know that comes out even.\"" },
            { say: "inya", text: "\"Draws are stupid.\" A pause. \"…Fine. Large.\"" },
            WITNESS(["fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "rowan_x_tod_worst_loss"),
            AFF("inya", 2, "Told me his worst loss straight"),
            { flag: "tod_inya_draw" }
          ] },
          { text: "\"Pass.\"", steps: [
            { say: "rowan", text: "\"Pass.\"" },
            { say: "inya", text: "\"Then I win. Cocoa. Large. And something nice about my play, out loud.\"" },
            { say: "rowan", text: "\"Your play's frightening.\"" },
            { say: "inya", text: "\"…That'll do.\" She looks, for a second, rather pleased with more than the cocoa." },
            { flag: "inya_cocoa_owed" }
          ] }
        ] }
      ] },
      { text: "\"Pass.\"", steps: [
        { say: "rowan", text: "\"Pass.\"" },
        { say: "fiona", text: "\"Rule two.\"" },
        { say: "inya", text: "\"Fine.\" She takes out a battered notebook and makes a small, satisfied mark in it. \"That's a round to me. My rules, not hers.\"" }
      ] }
    ] },
    { text: "By the rules it is your spin. You give fate no help at all, and the bottle wanders round to Maisie, who shouts \"Truth!\" before anybody can ask her anything." },
    { text: "Then, because she cannot wait to be asked, she tells the whole ring about the worst thing she ever built. Fiona allows it." },
    { say: "maisie", text: "\"A toaster as only toasted in the dark. Wired the light sensor in backwards, see. Lovely and brown both sides, so long as nobody looked.\"" },
    { say: "leona", text: "\"Did you fix it?\" Mild." },
    { say: "maisie", text: "\"Me dad wouldn't let me. He ate his toast in the shed for a month, with the door shut, so as not to hurt its feelings.\"" },
    { say: "fiona", text: "\"A toaster that works only in the dark.\" With real longing. \"I should like one very much.\"" },
    { say: "maisie", text: "\"Done, love. It'll catch fire, mind.\"" },
    { say: "fiona", text: "\"Then it will feel at home among my curtains.\"" },
    NOTE("maisie", "Once built a toaster that only toasted in the dark; at Fiona's fire she promised to build Fiona one."),
    NOTE("fiona", "Would very much like a toaster that only works in the dark. Maisie has promised her one, 'it'll catch fire, mind'."),

    { time: 25 },
    { text: "It is past eleven. The bottle, spun by Maisie with an engineer's flick, wobbles, thinks about it, and comes to rest pointing at you again." },
    { say: "fiona", text: "\"The bottle has formed an attachment to you, Rowan Vance. It happens. We once had a hearse that would only start for my aunt.\"" },
    WITNESS(["rowan", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "fiona_x_aunt_hearse", "fiona_5"),
    NOTE("fiona", "Her family once had a hearse that would only start for her aunt."),
    { say: "maisie", text: "\"Go on, then, love. Truth or dare?\"" },
    { choice: [
      { text: "\"Truth.\"", steps: [
        { say: "rowan", text: "\"Truth.\"" },
        { say: "maisie", text: "\"Worst thing you've ever broken. Go.\"" },
        { choice: [
          { text: "\"A dryer. At my aunt's laundromat. Then I fixed it, so it shouldn't count.\"", steps: [
            { say: "rowan", text: "\"A dryer. At my aunt's laundromat. Then I fixed it, so it shouldn't count.\"" },
            WITNESS(["fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "rowan_x_aunt_dee", "rowan_x_fixed_dryer"),
            { say: "maisie", text: "\"It counts DOUBLE.\" She is delighted. \"What was up with it?\"" },
            { say: "rowan", text: "\"The belt.\"" },
            { say: "maisie", text: "\"It's always the belt.\" With deep, professional satisfaction. \"Nobody ever checks the belt.\"" },
            AFF("maisie", 1, "Fixed his own dryer")
          ] },
          { text: "\"A mouse. I threw it at a wall after a bad ranked game.\"", hint: "Honest", steps: [
            { say: "rowan", text: "\"A mouse. I threw it at a wall after a bad ranked game.\"" },
            WITNESS(["fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "rowan_x_threw_mouse"),
            { say: "maisie", text: "\"A MOUSE? What did it ever do to you?\" Genuinely aggrieved on its behalf. \"Did you at least open it up after? See what you'd done?\"" },
            { say: "rowan", text: "\"…No.\"" },
            { say: "maisie", text: "\"Next time, love. Next time you open it up.\"" }
          ] },
          { text: "\"Pass.\"", steps: [
            { say: "rowan", text: "\"Pass.\"" },
            { say: "fiona", text: "\"Rule two.\"" },
            { say: "maisie", text: "\"Sound. I'd not tell me either.\"" }
          ] }
        ] }
      ] },
      { text: "\"Dare.\"", steps: [
        { say: "rowan", text: "\"Dare.\"" },
        { say: "maisie", text: "\"Stand that bottle up on its end. On the log. With everybody watching.\"" },
        { choice: [
          { text: "Try it.", steps: [
            { text: "You kneel at the log with the bottle. Twelve people are watching your hands, and your hands know it. The bottle wobbles and goes over. Somebody laughs, kindly." },
            WITNESS(["fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "rowan_x_hands_shake"),
            { when: (s)=>!!s.flags["marit_knows_stagefright"], say: "marit", text: "\"And over *HERE*, ladies and gentlemen — a **CRAB!** A *giant* one! Behind *Hedda!*\" Every head turns. There is no crab." },
            { text: "So you stop looking at the faces and look only at the bottle, the way you look at a screen at three in the morning. Your hands go still. The bottle stands." },
            { say: "maisie", text: "\"There!\" Quietly, for her. \"Steady as owt, once you stop watching us watching. Me dad's the same at a lathe.\"" },
            WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "maisie_x_dad_lathe"),
            LEARN("maisie_x_northern_talk"),
            NOTE("maisie", "Her dad works at a lathe; she says his hands go steady once he stops being watched."),
            AFF("maisie", 2, "Steadied for me")
          ] },
          { text: "\"No. Not with everyone watching.\"", steps: [
            { say: "rowan", text: "\"No. Not with everyone watching.\"" },
            { say: "fiona", text: "\"Rule two.\"" },
            { say: "maisie", text: "\"Fair. Hands are personal.\" She says it as if it were a well-known fact, and moves on." },
            WITNESS(["fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "rowan_x_hands_shake")
          ] }
        ] }
      ] }
    ] },
    { text: "And so, by the rules, it is your spin again." },
    { scene: "tod_turn" },
    { time: 15 },
    { text: "Some time after half past eleven Freya spins the bottle so hard that it leaves the sand. When it lands, it is pointing, with great precision, at the hostess." },
    { say: "fiona", text: "\"Ah.\"" },
    { say: "freya", text: "\"Well, hostess? Truth or dare?\"" },
    { say: "fiona", text: "\"Truth.\" At once. \"A hostess who takes a dare at her own fire has lost control of the evening.\"" },
    { say: "freya", text: "\"Then it's your darkest secret. You promised us everybody's, and you are part of everybody.\"" },
    { say: "freya", text: "\"And I give my question away. I know all my own secrets already. Rowan, you're the soberest; you say who asks it.\"" },
    { say: "fiona", text: "\"I did promise.\" She folds her hands in her lap. \"One question, then. From one person.\"" },
    { text: "Across the fire Sammy's hand has been half up, on and off, since ten o'clock. It is up now, very slightly, as though he could deny it if he had to." },
    { choice: [
      { text: "\"Sammy's had his hand up all night. Let him ask.\"", hint: "Kind", steps: [
        { say: "rowan", text: "\"Sammy's had his hand up all night. Let him ask.\"" },
        { text: "Sammy looks at you as if you had handed him a sword." },
        { say: "sammy", text: "\"Miss Blackwood.\" Low, slow, ominous. \"What lies beneath the —\" He stops. The fire cracks." },
        { say: "sammy", text: "\"Sorry. No. I'd planned a whole thing.\" The ordinary voice, quiet. \"What's your darkest secret? That's it. That's just the title. Sorry.\"" },
        { say: "fiona", text: "\"It is the correct question, Mr. Counts.\" And, after a moment, more gently: \"Sammy.\"" },
        FEEL("fiona", "sammy", 1, "Asked her the right question"),
        AFF("sammy", 2, "Gave me the question"),
        { flag: "tod_sammy_asked_fiona" }
      ] },
      { text: "\"Ashton's question, then. Princess, or Empty Vessel?\"", hint: "From the roll call", steps: [
        { say: "rowan", text: "\"Ashton's question, then. Princess, or Empty Vessel?\"" },
        { say: "ashton", text: "\"Vance! I could kiss you. I won't; it has been a long night for kissing.\"" },
        { when: (s)=>!!s.flags["fiona_blackport"], say: "fiona", text: "\"You have had this one already, Rowan Vance, on a boat, for nothing. Very well. For the circle.\"" },
        { say: "fiona", text: "\"When I was fourteen my school discovered that there was a card with my name on it. For a whole year I was 'Princess'. In corridors. In notes in my locker. One boy bowed.\"" },
        { say: "fiona", text: "\"So I chose. If they were going to call me a princess, I would at least be the possessed one.\"" },
        WITNESS(["rowan", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "fiona_x_princess_name"),
        NOTE("fiona", "At fourteen her school called her Princess, after the card; she chose to be the possessed one instead."),
        { say: "fiona", text: "\"People still build whole decks around the second one. Nobody has ever built anything around the first.\"" },
        { say: "ashton", text: "\"And Boris? Somebody must guard the Princess of Blackport.\"" },
        { say: "fiona", text: "\"Somebody in Rare Hall plays him, I am told. He has not yet reported for duty. I am not holding my breath; I have so little use for it.\"" },
        { say: "freya", text: "\"That's not a SECRET. That's a CARD.\"" },
        { say: "fiona", text: "\"Quite so, Miss Nordlicht. That was only the card. You were promised a secret, and you shall have one.\"" },
        { flag: "tod_asked_blackport" },
        AFF("fiona", 1, "Asked the right card")
      ] },
      { text: "\"Your darkest secret, then. You promised us everyone's.\"", steps: [
        { say: "rowan", text: "\"Your darkest secret, then. You promised us everyone's.\"" },
        { say: "fiona", text: "\"I did. I should have read my own small print.\"" }
      ] },
      { text: "\"The lantern on the ferry. Why bring a candle to sea at all?\"", when: (s)=>!s.flags["row_b4_seen"] && !!s.flags["fiona_ferry_candle"], hint: "From the ferry", steps: [
        { say: "rowan", text: "\"The lantern on the ferry. Why bring a candle to sea at all?\"" },
        { say: "fiona", text: "\"You have been paying attention.\" A long look. \"That is very nearly the same question. It may be the only one I would have answered.\"" },
        AFF("fiona", 1, "Asked about the candle")
      ] },
      { text: "\"The candle on your porch rail. Why does it never go out?\"", when: (s)=>!!s.flags["row_b4_seen"], hint: "From the candle", steps: [
        { say: "rowan", text: "\"The candle on your porch rail. Why does it never go out?\"" },
        { say: "fiona", text: "\"You have been paying attention.\" A long look. \"That is very nearly the same question. It may be the only one I would have answered.\"" },
        AFF("fiona", 1, "Asked about the candle")
      ] }
    ] },
    { text: "She is quiet for a while. She looks at the jam jars in the sand, one by one, as though counting heads." },
    { say: "fiona", text: "\"Very well.\"" },
    { say: "fiona", text: "\"In my family, when one of us is away from home, a candle is kept in the front window until they come back. My grandmother kept one for my mother. My mother has kept one for me since the morning I left.\"" },
    { say: "fiona", text: "\"It will be burning now. She will have changed it at six, and again at bedtime. She does not believe in it in the least. She does it anyway, because it is what is done.\"" },
    { say: "fiona", text: "\"So I keep one here. So that hers has something to answer.\"" },
    WITNESS(["rowan", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "fiona_x_window_candle"),
    { say: "fiona", text: "\"That is my darkest secret. I am homesick. I have been homesick since the ferry, and I am nineteen, and dressed like this, and it is mortifying.\"" },
    WITNESS(["rowan", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "fiona_x_homesick", "fiona_x_nineteen"),
    { when: (s)=>!s.flags["tod_asked_blackport"], say: "fiona", text: "\"Mr. Beaumont-Lyle asked earlier: Princess, or Empty Vessel. Everybody wants the vessel. The voice, the lace, the dread. Nobody has ever once asked after the princess.\"" },
    { when: (s)=>!!s.flags["tod_asked_blackport"], say: "fiona", text: "\"And the Vessel is the one everybody wants. The voice, the lace, the dread. Nobody has ever once asked after the princess.\"" },
    { say: "fiona", text: "\"Some nights I think I could let the act have all of me, and nobody would ask for the girl back.\" A pause. \"My mother would. That is what the candle is for.\"" },
    WITNESS(["rowan", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "fiona_fear"),
    NOTE("fiona", "Thinks everybody wants the eerie act, the 'Vessel', and nobody asks after the girl underneath; only her mother would."),
    { say: "fiona", text: "\"I miss my mom.\"" },
    { text: "The voice that says it is light and high and northern: a different girl entirely, and it is out before she can stop it." },
    WITNESS(["rowan", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "fiona_x_real_voice"),
    { text: "A long pause. She clears her throat. When she speaks again, the voice has been put back where she keeps it." },
    NOTE("fiona", "Her real voice is light and high; it slipped out when she said she missed her mom."),
    { say: "fiona", text: "\"…My mother.\"" },
    { text: "Nobody laughs. Not even Ashton, who looks as though he has been reminded of somebody." },
    { text: "And then nobody says anything at all. The fire ticks. The sea comes in and goes out. It is the longest silence of the night." },
    { text: "Across the circle Marit has taken a breath — you can see it, a whole act's worth — and her hands have come up off her knees, ready. She looks at Fiona. She looks, for some reason, at you." },
    { choice: [
      { text: "Catch her eye, and shake your head, very slightly.", steps: [
        { text: "You shake your head, an inch. Marit holds the breath. Then she lets it go, without a word in it, and puts her hands back on her knees, and sits in the quiet with everybody else." },
        { text: "It is clearly one of the hardest things she has done all week. She does it anyway." },
        { say: "marit", text: "\"…That was hard,\" she says afterwards, very low, to nobody, in the ordinary voice." },
        NOTE("marit", "Finds silence hard to sit in; she held one for Fiona anyway."),
        AFF("marit", 2, "Helped me hold the quiet")
      ] },
      { text: "Give her a small nod. Let her fill it.", steps: [
        { text: "You nod. Marit lets the breath out — gently, for her." },
        { say: "marit", text: "\"And the house,\" she says, not loudly at all, \"is silent. Which, in the theater, is the highest compliment there is.\"" },
        { say: "fiona", text: "\"Thank you, Miss Solberg.\" Very quietly." },
        FEEL("fiona", "marit", 1, "Filled the silence after her secret kindly"),
        NOTE("marit", "Filled the silence after Fiona's secret, kindly, and quietly."),
        AFF("marit", 1, "Let me say it kindly")
      ] }
    ] },
    { say: "maisie", text: "\"Oh, *love*.\"" },
    { text: "Leona, without a word, moves the nearest jam jar one inch closer to Fiona's feet. Freya raises the flask and, for once, proposes nothing." },
    FEEL("fiona", "leona", 1, "Moved a candle closer after her secret"),
    { when: (s)=>!!s.flags["tod_sammy_asked_fiona"], text: "Sammy, who asked, is looking at her as though she has just become more real, not less, and he would like very much to give her his coat." },
    { when: (s)=>!s.flags["tod_sammy_asked_fiona"], text: "Sammy is looking at her as though she has just become more real, not less, and he would like very much to give her his coat." },
    LEARN("sammy_x_admires_fiona"),
    FEEL("sammy", "fiona", 1, "Heard her secret and liked her the more for it"),
    { choice: [
      { text: "Push your own jam jar an inch toward hers, and say nothing.", steps: [
        { text: "You push your jam jar an inch across the sand, until its light touches hers. She looks at it. She does not look at you, which you suspect is the point." },
        { say: "fiona", text: "\"Thank you.\" Very quietly, in the low voice. \"That will do very well.\"" },
        AFF("fiona", 2, "Said nothing, kindly")
      ] },
      { text: "\"Thank you. That was the best one tonight.\"", steps: [
        { say: "rowan", text: "\"Thank you. That was the best one tonight.\"" },
        { say: "fiona", text: "\"It was the only one I had.\" A pause. \"I am glad it was not wasted on a stranger.\"" },
        AFF("fiona", 2, "Thanked me plainly")
      ] },
      { text: "\"My aunt leaves the laundromat light on when I'm out. Same thing, I think.\"", when: (s)=>!!s.flags["fiona_knows_laundromat"], hint: "From the ferry", steps: [
        { say: "rowan", text: "\"My aunt leaves the laundromat light on when I'm out. Same thing, I think.\"" },
        { flag: "tod_laundromat_light" },
        WITNESS(["fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "rowan_x_laundromat_light", "rowan_x_aunt_dee"),
        { say: "fiona", text: "\"The same thing exactly.\" She looks at you across the jam jars for a long moment. \"Then we are both of us kept lit for. Children of clean linen.\"" },
        AFF("fiona", 2, "Kept lit for, too")
      ] },
      { text: "\"So you do say 'Mom'.\"", when: (s)=>!!s.flags["fiona_slip"], hint: "Tease", steps: [
        { say: "rowan", text: "\"So you do say 'Mom'.\"" },
        { text: "Her face does not move at all. That is how you can tell." },
        { say: "fiona", text: "\"You did not hear that, Rowan Vance.\" Low and very even. \"Nobody here heard that. That is what rule one is for.\"" },
        AFF("fiona", -1, "Teased the voice")
      ] }
    ] },
    { flag: "tod_fiona_secret" },
    NOTE("fiona", "Keeps a candle lit because her mother keeps one in the window at home until she comes back. She is homesick."),
    { time: 15 },
    { text: "Somebody's phone lights up on the sand: midnight. Fiona looks round the circle." },
    { text: "Maisie is asleep on Leona's shoulder, and Leona is letting her. Freya is flat on her back, naming the stars wrongly and on purpose. Hedda and Ashton are arguing, very quietly, about kippers. Marit is reciting something to the sea, under her breath, for once." },
    { when: (s)=>!!s.flags["tod_jessica_sand"], text: "Jessica is still sitting in the sand in her silk, with her shoes beside her, and has not mentioned the folding chair once." },
    { text: "Inya has fallen asleep sitting bolt upright, cross-legged, hood up, with the deck box in her lap. Whatever it is that keeps her awake everywhere else, the sea seems to be dealing with it." },
    { say: "fiona", text: "\"It is midnight. In every account I have read, this is the hour at which the game becomes indecent.\"" },
    { text: "Maisie snores, once, delicately." },
    { say: "fiona", text: "\"I see.\" A long pause. \"Literature has lied to me again.\"" },
    NOTE("fiona", "Had read that Truth or Dare turns indecent at midnight. It did not."),
    { say: "freya", text: "\"Give us till one!\" From the sand, without sitting up." },
    { say: "fiona", text: "\"No. Bed. All of you. I have had a lovely time, and I shall deny it.\"" },
    { text: "Something escapes her on the word *deny*: half a laugh, a full octave up. She clears her throat at it, sternly, as one would at a dog." },
    WITNESS(["rowan", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "fiona_6"),
    { text: "She opens the velvet box. The megaphone goes back to Hedda, who tests it at once on Ashton. The camera goes back to Pippa, who holds it against her chest as if it had been away at sea." },
    { text: "The rose stays in the box." },
    { say: "fiona", text: "\"It may die in my care. It is the least I can do for it.\"" },
    { say: "pippa", text: "\"One frame?\" To Fiona, very politely. \"No faces. I promise. Rule one.\"" },
    WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "marit", "inya"], "pippa_x_asks_first"),
    { say: "fiona", text: "\"One. No faces.\"" },
    { text: "Pippa kneels in the sand and photographs the circle of feet round the embers: boots, sandals, a pair of very good shoes, a hem of black coat, a pair of welding boots, boots with flame-orange laces, two small white sneakers crossed at the ankle, and yours." },
    PHOTO("tod_feet", "Twelve pairs of feet round the embers of Fiona's bonfire, no faces", { who: ["fiona", "sammy", "freya", "hedda", "maisie", "leona", "tobias", "ashton", "jessica", "marit", "inya", "rowan"] }),
    { show: "dmitri" },
    { text: "Out of the dark at the edge of the light comes Dmitri, gray beanie, dented thermos, as if he had been sent for, and stands over Freya." },
    { say: "dmitri", text: "\"Bungalow two.\" Slow and dry. \"It is still where you left it. I have checked.\"" },
    WITNESS(["rowan", "fiona", "sammy", "tobias", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "freya_x_dorm", "freya_3"),
    // unerreichbar seit TOD_DAY = 3 (Reserve, falls der Tag wandert)
    { when: TOD_FO, say: "freya", text: "\"Bungalow two, Rowan,\" to the whole beach, without lowering her voice in the least. \"Still where you left it, too.\"" },
    { when: TOD_FO, say: "maisie", text: "\"GOODNIGHT, Freya.\"" },
    { when: TOD_FH, text: "Before she gets up she leans over to you, so close that her braid brushes your shoulder, and says something meant for you alone. It is not indecent. It is also not repeatable." },
    { when: TOD_FH, text: "Hedda, two feet away, has heard every word, and says goodnight to you with enormous, meaningful neutrality." },
    TODW(TOD_FH, TELL("hedda", "rowan_x_slept_with_freya")),
    { say: "freya", text: "\"My lighthouse!\" She lets herself be lifted, and goes up the beach with an arm round his neck, explaining the stars to him. He does not correct her once." },
    NOTE("dmitri", "Came out of the dark to walk Freya home from the bonfire, as if he had been sent for."),
    WITNESS(["rowan", "fiona", "sammy", "tobias", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "dmitri_6", "freya_x_dmitri_lighthouse"),
    REL("freya", "dmitri"),
    // unerreichbar seit TOD_DAY = 3 (Reserve, falls der Tag wandert)
    { when: TOD_FN, say: "freya", text: "\"Night, friend!\" Over Dmitri's shoulder. \"You were the best-behaved man at this fire, and I mean that kindly.\"" },
    { when: (s)=>!!s.flags["tod_named_pippa"] || !!s.flags["tod_kissed_pippa"] || !!s.flags["tod_pippa_photo"] || !!s.flags["tod_pippa_golden_hour"], say: "pippa", text: "\"Night, Rowan.\" She bumps your shoulder again on her way past, a fraction harder than is strictly needed. \"Don't — just. Night.\"" },
    { when: (s)=>!!s.flags["tod_pippa_golden_hour"], say: "pippa", text: "\"Six o'clock. Golden hour. I *will* know if you're late.\"" },
    { text: "Marit goes up the beach with Jessica and Pippa, toward the Tower path, lantern held high, narrating their exit for the benefit of the crabs." },
    { when: (s)=>!!s.flags["tod_named_marit"] || !!s.flags["tod_kissed_marit"] || !!s.flags["tod_marit_turn_warm"], say: "marit", text: "\"Goodnight, Rowan Vance!\" Over her shoulder, to the back row. Then, ordinary, nearly too quiet to carry: \"Same fire next week? I'll be on time. Probably.\"" },
    { when: (s)=>!s.flags["tod_named_marit"] && !s.flags["tod_kissed_marit"] && !s.flags["tod_marit_turn_warm"], say: "marit", text: "\"**EXEUNT**, pursued by a *Hedda!*\" And, to you, ordinary: \"Night, Rowan.\"" },
    { text: "Inya wakes at the word *bed*, insists she was not asleep, and sets off up the row toward bungalow three with her hood still up, walking very fast, as though bed were a race." },
    { when: (s)=>!!s.flags["inya_cocoa_owed"], say: "inya", text: "\"Cocoa. Large.\" Over her shoulder, without slowing down. \"I don't forget debts. Mine or yours.\"" },
    { when: (s)=>!!s.flags["tod_inya_draw"] && !s.flags["tod_inya_tomorrow"], say: "inya", text: "\"Two cocoas. Tomorrow. I'm buying mine first, so I win the buying.\"" },
    { when: (s)=>!!s.flags["tod_inya_tomorrow"], say: "inya", text: "\"Tomorrow.\" Over her shoulder, very fast. \"It's in the notebook. You don't get to forget.\"" },
    { when: (s)=>!!s.flags["tod_inya_sea"], text: "On her way past she takes hold of your sleeve, once, briefly, the way she held it at the water, and lets go." },
    { when: (s)=>!!s.flags["tod_kissed_inya"] && !s.flags["tod_inya_tomorrow"] && !s.flags["inya_cocoa_owed"] && !s.flags["tod_inya_draw"], say: "inya", text: "\"Still counts.\" Over her shoulder, ears scarlet. \"I checked.\"" },
    { text: "Fiona stays behind to put out the candles one at a time with two wet fingers. Sammy stays behind to help, at a respectful distance, and is allowed to." },
    FEEL("fiona", "sammy", 1, "Stayed behind to help with the candles"),
    { say: "fiona", text: "\"Goodnight, Rowan Vance.\" Without turning round. \"You may tell people it was dreadful.\"" },
    { time: 20 },
    { goto: "commons_room", travel: 0 },
    { text: "Bungalow 7 is dark. Baylee is asleep on his back, enormous and peaceful, and as you creep past he says, quite clearly, \"Good girl, Daisy. Steady.\"" },
    NOTE("baylee", "Talks in his sleep, to cows. One of them is called Daisy."),
    LEARN("baylee_8", "baylee_x_cow_daisy"),
    { text: "On your windowsill, weighted with a pebble, is a scrap of paper in very large capitals: REMATCH. I WAS TIRED. — B. SUNFLOWER (CHAMPION)." },
    LEARN("branden_like_5"),
    { think: "Twelve secrets round a fire, and the darkest one was a candle in a window." },
    { think: "A long way off, over the laundromat, Aunt Dee will have left the light on. She'll say she forgot." },
    // Romance-Route für Akt 1: wen Rowan in Freyas Truth genannt bzw. im Dare geküsst hat (42b-romance-route.js)
    { run: (s)=>{ if (STORY.romance) STORY.romance.decide(s); } }
  ]
});

scene("tod_turn", {
  steps: [
    { add: { tod_turns: 1 } },
    { text: "You set the bottle spinning. It goes round in the sand with a dry, gritty whisper, slows — and, as rule three allows, accepts a small nudge from fate." },
    { choice: [
      { text: "Toward Sammy.", when: (s)=>!s.flags["tod_asked_sammy"] && !s.flags["tod_dared_sammy"], steps: [
        { show: "sammy" },
        { text: "It stops at Sammy. He sits up so fast that the coat creaks." },
        { say: "rowan", text: "\"Sammy. Truth or dare?\"" },
        { run: (s)=>{ s.vars["tod_pick"] = TOD_PICK.sammy(s); } },
        { when: (s)=>s.vars["tod_pick"] === 1, say: "sammy", text: "\"Truth.\" Low and grave. \"I have nothing to hide.\" A beat. \"That came out wrong. Ask.\"" },
        { when: (s)=>s.vars["tod_pick"] === 2, say: "sammy", text: "\"Dare.\" Low and slow. \"I fear nothing.\" He glances at the sea, the fire and Tobias, in that order. \"Within reason.\"" },
        { when: (s)=>s.vars["tod_pick"] === 2, jump: "dare_sammy" },

            { flag: "tod_asked_sammy" },
            { choice: [
              { text: "\"Why the coat? The real reason.\"", steps: [
                { say: "rowan", text: "\"Why the coat? The real reason.\"" },
                { say: "sammy", text: "\"It lends a certain —\" He stops. He looks at the fire, which is very honest tonight." },
                { say: "sammy", text: "\"So somebody'd ask.\" The ordinary voice, quite quiet. \"That's it. That's the real reason. Where I'm from you had to count me twice to find me. Nobody has to count a coat like this twice.\"" },
                WITNESS(["rowan", "fiona", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "sammy_x_coat_reason"),
                NOTE("sammy", "Wears the coat so that somebody will ask about him; at home you had to count him twice to find him."),
                { choice: [
                  { text: "\"Somebody just asked.\"", steps: [
                    { say: "rowan", text: "\"Somebody just asked.\"" },
                    { say: "sammy", text: "\"…Oh.\" He turns this over with great care, as if it might be fragile. \"So they did.\"" },
                    AFF("sammy", 2, "Asked, and noticed")
                  ] },
                  { text: "\"It's a good coat.\"", steps: [
                    { say: "rowan", text: "\"It's a good coat.\"" },
                    { say: "sammy", text: "\"It's a *great* coat.\" Fiercely. Then, hearing himself, very small: \"Thank you.\"" },
                    LEARN("sammy_like_4"),
                    AFF("sammy", 1, "Liked the coat")
                  ] }
                ] }
              ] },
              { text: "\"Who in this circle would you most like to be?\"", steps: [
                { say: "rowan", text: "\"Who in this circle would you most like to be?\"" },
                { show: "fiona" },
                { text: "Sammy goes red from the collar to the ear cuff. He is not looking at Fiona so hard that it is practically audible." },
                { choice: [
                  { text: "Wait. Let him get there.", steps: [
                    { text: "You wait. The fire fills in. Nobody helps him, and for once that is the kind thing." },
                    { say: "sammy", text: "\"Fiona.\" Ordinary voice. Then, because he has said it now and may as well: \"Because she isn't pretending. Nobody makes her be like that. She just *is*.\"" },
                    WITNESS(["rowan", "fiona", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "sammy_x_admires_fiona"),
                    { text: "Fiona is quiet for a moment. Something passes over her face that might, in better light, have been embarrassment, or something kinder." },
                    { when: (s)=>(s.vars["sf_stage"]||0) < 2, say: "fiona", text: "\"Mr. Counts. I am fully occupied being myself; there is no vacancy.\" A pause. \"But thank you. That was kindly meant, and I heard it.\"" },
                    // unerreichbar seit TOD_DAY = 3 (Reserve, falls der Tag wandert)
                    { when: (s)=>(s.vars["sf_stage"]||0) >= 2, say: "fiona", text: "\"I know, Mr. Counts. You have been extremely thorough about it, and on my porch.\" A pause. \"I would rather you became yourself. But thank you. I heard it.\"" },
                    FEEL("fiona", "sammy", 1, "Said he admires her, kindly meant"),
                    { text: "Sammy looks as though he could die happily on this beach, and would like it in writing." },
                    AFF("sammy", 1, "Waited for me"),
                    REL("sammy", "fiona"),
                    NOTE("sammy", "Admires Fiona Blackwood: he thinks she is the real thing he is only pretending to be.")
                  ] },
                  { text: "\"You don't have to say it. We can all see who you're not looking at.\"", hint: "Tease", steps: [
                    { say: "rowan", text: "\"You don't have to say it. We can all see who you're not looking at.\"" },
                    { text: "Somebody laughs. Not unkindly; it doesn't matter. The brooding stare goes out like a pilot light." },
                    WITNESS(["rowan", "fiona", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "sammy_x_admires_fiona"),
                    { say: "sammy", text: "\"Pass.\" In the ordinary voice, very small." },
                    { say: "fiona", text: "\"Rule two.\" A little cooler than before, and not at Sammy." },
                    AFF("sammy", -2, "Said it for me"),
                    { flag: "tod_pried_sammy" }
                  ] }
                ] }
              ] }
            ] },
        { jump: "done_sammy" },
        { label: "dare_sammy" },

            { flag: "tod_dared_sammy" },
            { choice: [
              { text: "\"Say one thing to the circle in your ordinary voice. Not the low one.\"", steps: [
                { say: "rowan", text: "\"Say one thing to the circle in your ordinary voice. Not the low one.\"" },
                { say: "sammy", text: "\"My ordinary —\"" },
                { show: "tobias" },
                { text: "He looks round the ring of faces as if counting exits. Tobias, on the rock, holds up three fingers. Sammy takes a breath." },
                { say: "sammy", text: "\"Hi. I'm Sammy. I'm from a house with five kids in it, I'm the middle one, and I am really, *really* hot in this coat.\"" },
                WITNESS(["rowan", "fiona", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "sammy_6", "sammy_dislike_4"),
                NOTE("sammy", "Middle child of five, and really, really hot in that coat."),
                { show: ["freya", "maisie"] },
                { text: "A beat. Then the circle laughs — with him, all of it, and he can tell. Freya applauds over her head. Maisie shouts \"Take it OFF, then, love!\"" },
                { say: "sammy", text: "\"Never.\" Low and grave, and grinning all over his face." },
                { say: "fiona", text: "\"Thank you, Mr. Counts.\" Low, slow. \"That is the first entirely true sentence of the evening.\"" },
                FEEL("fiona", "sammy", 1, "Spoke to the circle in his own voice"),
                { text: "He looks at her like a man who has been handed a medal for something he did not know was a war." },
                AFF("sammy", 2, "Dared the real me"),
                AFF("fiona", 1, "A good dare")
              ] },
              { text: "\"Take the coat off. Five minutes.\"", steps: [
                { say: "rowan", text: "\"Take the coat off. Five minutes.\"" },
                { text: "Sammy goes very still. His hands find the lapels and hold on to them." },
                { say: "sammy", text: "\"I —\"" },
                { say: "tobias", text: "\"He's all right as he is, yeah?\" From the rock. He has not raised his voice. He does not need to." },
                WITNESS(["rowan", "fiona", "sammy", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "tobias_2"),
                FEEL("sammy", "tobias", 1, "Stood up for him about the coat"),
                NOTE("sammy", "Would not take the coat off, even for a dare; Tobias stepped in for him."),
                WITNESS(["rowan", "fiona", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "sammy_1"),
                { choice: [
                  { text: "\"Fair enough. Rule two.\"", steps: [
                    { say: "rowan", text: "\"Fair enough. Rule two.\"" },
                    { say: "sammy", text: "\"…Thanks.\" The ordinary voice. Then, recovering, low: \"It would have been a great deal of coat to remove.\"" },
                    { text: "Tobias nods at you, once, and goes back to watching the dark." },
                    AFF("sammy", 1, "Let me keep the coat"),
                    AFF("tobias", 1, "Let the kid be")
                  ] },
                  { text: "\"Come on, Sammy. It's twenty-five degrees.\"", steps: [
                    { say: "rowan", text: "\"Come on, Sammy. It's twenty-five degrees.\"" },
                    { say: "sammy", text: "\"Pass.\" Very small." },
                    { say: "tobias", text: "\"Leave it, Vance.\" Quiet and level. The calm is the warning." },
                    AFF("sammy", -2, "Pushed about the coat"),
                    AFF("tobias", -1, "Leaned on the kid"),
                    { flag: "tod_pried_sammy" }
                  ] }
                ] }
              ] }
            ] },
        { label: "done_sammy" }
      ] },
      { text: "Toward Freya.", when: (s)=>!s.flags["tod_asked_freya"] && !s.flags["tod_dared_freya"], steps: [
        { show: "freya" },
        { text: "It stops at Freya, who receives the news lying down." },
        { say: "freya", text: "\"Me! Finally. Go on. I've nothing to hide, and most of it I've told Hedda already.\"" },
        WITNESS(["rowan", "fiona", "sammy", "tobias", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "freya_x_confides_hedda"),
        { say: "rowan", text: "\"Freya. Truth or dare?\"" },
        { run: (s)=>{ s.vars["tod_pick"] = TOD_PICK.freya(s); } },
        { when: (s)=>s.vars["tod_pick"] === 1, say: "freya", text: "\"Truth.\" She sounds almost virtuous. \"I've done a dare already tonight. I'm pacing myself, like a responsible woman.\"" },
        { when: (s)=>s.vars["tod_pick"] === 2, say: "freya", text: "\"Dare. Always. Truth I tell for free; ask anyone.\"" },
        TODW((s)=>s.vars["tod_pick"] === 2, WITNESS(["rowan", "fiona", "sammy", "tobias", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "freya_x_always_dare")),
        // unerreichbar seit TOD_DAY = 3 (Reserve, falls der Tag wandert)
        { when: (s)=>s.vars["tod_pick"] === 3, say: "freya", text: "\"You pick.\" Lazily, from the sand. \"You know what I like.\"" },
        { when: (s)=>s.vars["tod_pick"] === 3, choice: [
          { text: "\"Truth.\"", steps: [ { say: "rowan", text: "\"Truth.\"" }, { set: { tod_pick: 1 } } ] },
          { text: "\"Dare.\"", steps: [ { say: "rowan", text: "\"Dare.\"" }, { set: { tod_pick: 2 } } ] }
        ] },
        { when: (s)=>s.vars["tod_pick"] === 2, jump: "dare_freya" },
            { flag: "tod_asked_freya" },
            { choice: [
              { text: "\"Best night of your life. Go.\"", steps: [
                { say: "rowan", text: "\"Best night of your life. Go.\"" },
                // unerreichbar seit TOD_DAY = 3 (Reserve, falls der Tag wandert)
                { when: TOD_FH, say: "freya", text: "\"Recently, or ever?\" Her eyes come to you across the fire and stay exactly one second too long." },
                { when: TOD_FH, say: "hedda", text: "\"EVER.\"" },
                { when: TOD_FH, say: "freya", text: "\"Ever, then.\" Sweetly. \"Hedda is in charge of my reputation tonight.\"" },
                { when: TOD_FO, say: "maisie", text: "\"Don't you DARE say this week.\"" },
                { when: TOD_FO, say: "freya", text: "\"I was going to say ever, Maisie. This week is a separate list.\"" },
                { say: "freya", text: "\"Easy!\" An arm goes round Hedda, who allows it. \"Thirty below. A sauna on the edge of a frozen lake, a hole cut in the ice, and a fisherman's son who said he could count to three.\"" },
                { say: "freya", text: "\"We went in on two. Then we went back into the sauna and did not count anything for some time.\" The flask goes up. \"He was a *very* good fisherman.\"" },
                WITNESS(["rowan", "fiona", "sammy", "tobias", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "freya_x_best_night", "freya_like_3"),
                NOTE("freya", "Her best night: thirty below, a sauna by a frozen lake, a hole in the ice, and a fisherman's son."),
                { say: "hedda", text: "\"FISHERMAN —\"" },
                { say: "freya", text: "\"Hedda. He was gentle with the fish.\"" },
                WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "hedda_dislike_6"),
                AFF("freya", 1, "Asked for the good one")
              ] },
              { text: "\"When were you last on your own? Properly on your own.\"", steps: [
                { say: "rowan", text: "\"When were you last on your own? Properly on your own.\"" },
                { text: "The flask stops halfway to her mouth. For a moment the loud Freya simply isn't there, and somebody much quieter is." },
                { say: "freya", text: "\"Yesterday. Three in the afternoon.\" Level and quiet. \"It lasted about ten minutes. Then I went and found Hedda.\"" },
                { say: "freya", text: "\"Next!\" And she is back, loud as ever, as if she had only stepped out for air." },
                WITNESS(["rowan", "fiona", "sammy", "tobias", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "freya_9"),
                { choice: [
                  { text: "Let it go.", steps: [
                    { text: "You let it go. She notices you letting it go, and lifts the flask to you by an inch." },
                    AFF("freya", 2, "Didn't make it a thing"),
                    NOTE("freya", "Does not like being alone in a quiet room, and arranges her days so that she never is.")
                  ] },
                  { text: "\"What happened at three?\"", steps: [
                    { say: "rowan", text: "\"What happened at three?\"" },
                    { say: "freya", text: "\"That is two questions, Rowan.\" Pleasant, and quite final. \"The game allows one. I'm surprised at you.\"" },
                    NOTE("freya", "Does not like being alone in a quiet room, and arranges her days so that she never is."),
                    AFF("freya", -1, "Asked a second time"),
                    { flag: "tod_pried_freya" }
                  ] }
                ] }
              ] }
            ] },
        { jump: "done_freya" },
        { label: "dare_freya" },
            { flag: "tod_dared_freya" },
            { choice: [
              { text: "\"Swim. Now. To the rocks and back.\"", steps: [
                { say: "rowan", text: "\"Swim. Now. To the rocks and back.\"" },
                { flag: "tod_freya_swam" },   // Tobias' Runde (tod_night) weiß dann, dass sie schon im Wasser war
                { say: "freya", text: "\"*Finally.* A dare for a grown woman.\"" },
                { show: "fiona" },
                { text: "She is out of her boots, jacket and tie before Fiona has finished saying \"the sea is very dark\", and runs into it in her shirt with a shriek of pure joy." },
                { show: "ashton" },
                { text: "She comes back four minutes later, streaming, and wrings out her braid over Ashton's shoes." },
                { say: "freya", text: "\"Too warm.\" Disgusted. \"Like a bath somebody else has used.\"" },
                WITNESS(["rowan", "fiona", "sammy", "tobias", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "freya_6"),
                AFF("freya", 2, "Dared me to swim")
              ] },
              { text: "\"Drink a pint of water. All of it.\"", hint: "Cheeky", steps: [
                { say: "rowan", text: "\"Drink a pint of water. All of it.\"" },
                { say: "freya", text: "\"That,\" says Freya, sitting up, \"is the cruellest dare of the night.\"" },
                { when: (s)=>!!s.flags["freya_water"], say: "freya", text: "\"On my own porch he asks for water for himself. Here he makes *me* drink it. In public.\"" },
                { show: "hedda" },
                { text: "Hedda has a bottle of water out of her bag before anybody can blink." },
                { say: "hedda", text: "\"I've had this ready since nine.\"" },
                NOTE("hedda", "Keeps a bottle of water ready for Freya on nights out."),
                WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "hedda_x_minds_freya"),
                REL("freya", "hedda"),
                { text: "Freya drinks the lot without stopping, glaring at you over it, and slams the empty down in the sand." },
                { say: "freya", text: "\"There. Now I have room.\"" },
                AFF("freya", 1, "Sneaky, and kind"),
                AFF("hedda", 1, "Got water into Freya")
              ] }
            ] },
        { label: "done_freya" }
      ] },
      { text: "Toward Hedda.", when: (s)=>!s.flags["tod_asked_hedda"] && !s.flags["tod_dared_hedda"], steps: [
        { show: "hedda" },
        { text: "It stops at Hedda, who sits up straight, chin out, ready for a fight." },
        { say: "hedda", text: "\"Go on, then. I've got nothing to be ashamed of. I've got a leaflet about it.\"" },
        { say: "rowan", text: "\"Hedda. Truth or dare?\"" },
        { run: (s)=>{ s.vars["tod_pick"] = TOD_PICK.hedda(s); } },
        { when: (s)=>s.vars["tod_pick"] === 1, say: "hedda", text: "\"Truth. You signed. You get a truth.\"" },
        { when: (s)=>s.vars["tod_pick"] === 2, say: "hedda", text: "\"Dare. You haven't signed. A question from you would be a trap with manners.\"" },
        WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "hedda_like_1"),
        { when: (s)=>s.vars["tod_pick"] === 2, jump: "dare_hedda" },
            { flag: "tod_asked_hedda" },
            { choice: [
              { text: "\"What's the last thing you ate that you'd picket?\"", steps: [
                { say: "rowan", text: "\"What's the last thing you ate that you'd picket?\"" },
                { say: "hedda", text: "\"NOTHING. I —\"" },
                { text: "She stops. The circle waits. The fire waits. Truth is truth, and she has never once told a lie to anybody's face." },
                LEARN("hedda_x_never_lies"),
                { say: "freya", text: "\"Hedda.\"" },
                { say: "hedda", text: "\"Flan.\" Furious, and very small. \"Mama's flan. Last night. At one in the morning. It's made of EGGS and MILK and I *know*.\"" },
                { say: "hedda", text: "\"…I had two.\"" },
                WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "hedda_9", "hedda_2"),
                { show: "maisie" },
                { text: "Freya howls. Maisie wants to know whether it was good. Hedda says it was the best thing she has ever eaten and that she hates it." },
                { choice: [
                  { text: "\"Rule one. It stays at the fire.\"", steps: [
                    { say: "rowan", text: "\"Rule one. It stays at the fire.\"" },
                    { say: "hedda", text: "\"…It had better.\" She glares at you. The glare has no heat in it at all. \"Thank you.\"" },
                    AFF("hedda", 2, "Kept the flan quiet"),
                    NOTE("hedda", "Eats Mama Odalys's flan in secret, late at night, and hates herself a little for it.")
                  ] },
                  { text: "\"So the leaflets are flexible.\"", hint: "Tease", steps: [
                    { say: "rowan", text: "\"So the leaflets are flexible.\"" },
                    { say: "hedda", text: "\"The leaflets are NOT flexible. *I* am weak. There is a DIFFERENCE.\"" },
                    { text: "She folds her arms and does not look at you again for a whole round." },
                    AFF("hedda", -2, "Made fun of the cause"),
                    NOTE("hedda", "Eats Mama Odalys's flan in secret, late at night, and hates herself a little for it.")
                  ] }
                ] }
              ] },
              { text: "\"When were you last home?\"", steps: [
                { say: "rowan", text: "\"When were you last home?\"" },
                { text: "The volume drops out of her all at once, like a tide going out past the rocks." },
                { say: "hedda", text: "\"Two years.\" Quiet, and suddenly rather young. \"My dad writes. I don't.\"" },
                WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "hedda_7", "hedda_x_dad_writes"),
                { say: "hedda", text: "\"…Next question. That's not one I'm doing tonight.\"" },
                NOTE("hedda", "Has not been home in two years. Her father writes to her; she does not write back, and would not talk about it."),
                { choice: [
                  { text: "Let it be.", steps: [
                    { show: "freya" },
                    { text: "You let it be. Freya's arm goes round her shoulders and stays there, and Hedda, for once, does not argue with it." },
                    FEEL("hedda", "freya", 1, "Held her when home came up"),
                    AFF("hedda", 1, "Let me stop there")
                  ] },
                  { text: "\"Why don't you write back?\"", steps: [
                    { say: "rowan", text: "\"Why don't you write back?\"" },
                    { say: "hedda", text: "\"Rule TWO.\" At megaphone volume, without the megaphone. Then, quieter and worse: \"You don't get that one. Nobody does.\"" },
                    AFF("hedda", -2, "Pushed about home"),
                    { flag: "tod_pried_hedda" }
                  ] }
                ] }
              ] }
            ] },
        { jump: "done_hedda" },
        { label: "dare_hedda" },
            { flag: "tod_dared_hedda" },
            { choice: [
              { text: "\"Get your megaphone back and use it for something nice.\"", steps: [
                { say: "rowan", text: "\"Get your megaphone back and use it for something nice.\"" },
                { say: "fiona", text: "\"For the purposes of the dare.\" The velvet box opens. \"It may rise.\"" },
                { text: "Hedda climbs onto a log, megaphone up, and takes the deep breath of somebody who has addressed a great many breakfasts." },
                { say: "hedda", text: "\"ATTENTION, EVERYBODY.\" A pause. Then, much quieter, still through the megaphone: \"…Look up.\"" },
                { text: "Everybody looks up. Above the cove the sky is thick with stars, right down to the sea, more of them than any of you had thought to count." },
                { say: "hedda", text: "\"There's no light on this beach but ours. You won't get that in a city. That's it. That's the announcement.\" She gets down, scarlet." },
                { text: "Fiona holds out the velvet box. The megaphone, after a short and dignified struggle, goes back into its coffin." },
                AFF("hedda", 2, "Let me shout something nice")
              ] },
              { text: "\"Kiss whoever here eats the most meat.\"", hint: "Wicked", steps: [
                { say: "rowan", text: "\"Kiss whoever here eats the most meat.\"" },
                { say: "hedda", text: "\"That is ABSOLUTELY —\"" },
                { say: "tobias", text: "\"Bacon.\" From the rock, unmoved. \"Every morning. Three rashers. Sausage when there's sausage. Never missed one.\"" },
                WITNESS(["rowan", "fiona", "sammy", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "tobias_x_bacon"),
                NOTE("tobias", "Eats bacon every morning, three rashers, and says so to Hedda's face."),
                { text: "Hedda marches across the circle and kisses Tobias on the cheek with the air of a ticket inspector stamping a ticket." },
                { say: "hedda", text: "\"THERE.\"" },
                { say: "tobias", text: "\"Cheers.\"" },
                { say: "hedda", text: "\"I am putting you BOTH on the list.\" She stalks back to her log. On the way, very briefly, she is almost smiling." }
              ] }
            ] },
        { label: "done_hedda" }
      ] },
      { text: "Toward Maisie.", when: (s)=>!s.flags["tod_asked_maisie"] && !s.flags["tod_dared_maisie"], steps: [
        { show: "maisie" },
        { text: "It stops at Maisie, who has spent the last ten minutes straightening a hairgrip into something useful and looks up as if she had been caught." },
        { say: "maisie", text: "\"Me? Go on, then. Be gentle, I've had a cordial.\"" },
        { say: "rowan", text: "\"Maisie. Truth or dare?\"" },
        { run: (s)=>{ s.vars["tod_pick"] = TOD_PICK.maisie(s); } },
        { when: (s)=>s.vars["tod_pick"] === 1, say: "maisie", text: "\"Truth. Me legs have gone to sleep. I'm not standing up for anybody.\"" },
        { when: (s)=>s.vars["tod_pick"] === 2, say: "maisie", text: "\"Dare! I've sat still for an hour. Give us summat to do with me hands.\"" },
        { when: (s)=>s.vars["tod_pick"] === 3, say: "maisie", text: "\"You pick, love. I'm on cordial. I'll only argue with meself.\"" },
        { when: (s)=>s.vars["tod_pick"] === 3, choice: [
          { text: "\"Truth.\"", steps: [ { say: "rowan", text: "\"Truth.\"" }, { set: { tod_pick: 1 } } ] },
          { text: "\"Dare.\"", steps: [ { say: "rowan", text: "\"Dare.\"" }, { set: { tod_pick: 2 } } ] }
        ] },
        { when: (s)=>s.vars["tod_pick"] === 2, jump: "dare_maisie" },
            { flag: "tod_asked_maisie" },
            { choice: [
              { text: "\"What's the worst thing you've ever set fire to?\"", steps: [
                { say: "rowan", text: "\"What's the worst thing you've ever set fire to?\"" },
                { say: "maisie", text: "\"On the island, or in general? On the island, Fiona's curtain.\"" },
                WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "maisie_x_burned_curtains"),
                { say: "fiona", text: "\"Twice.\"" },
                { say: "maisie", text: "\"In general, me Auntie Brenda's caravan awning. She's never let it go. So I named a prototype after her, and that caught fire an' all, so now it's a family tradition.\"" },
                WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "maisie_x_auntie_brenda"),
                NOTE("maisie", "Once set fire to her Auntie Brenda's caravan awning, and names her prototypes after her; one of those caught fire too."),
                { say: "fiona", text: "\"She has named the curtain sconce after me. It has not yet caught fire. I live in hope and some fear.\"" },
                AFF("maisie", 1, "Laughed with me")
              ] },
              { text: "\"What are you actually scared of?\"", steps: [
                { say: "rowan", text: "\"What are you actually scared of?\"" },
                { text: "The hairgrip stops. When she speaks it is slowly, the way she talks when an idea is arriving." },
                { say: "maisie", text: "\"Taking the guard off summat. And somebody's hand going in after.\"" },
                { say: "maisie", text: "\"Me dad's got eight fingers. He had ten when I were nine.\" A breath. \"…That's it. That's mine. Somebody else go.\"" },
                WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "maisie_fear", "maisie_7"),
                { choice: [
                  { text: "\"Thank you for telling us.\"", steps: [
                    { say: "rowan", text: "\"Thank you for telling us.\"" },
                    { say: "maisie", text: "\"Ta, love.\" She goes back to the hairgrip. Her hands are steady. \"Don't make it sad. He's dead cheerful about it. He waves with the other one.\"" },
                    AFF("maisie", 2, "Took it gently")
                  ] },
                  { text: "Pass her your cordial and say nothing.", steps: [
                    { text: "You hand her your cup. She drinks half of it, wipes her mouth on her sleeve, and hands it back." },
                    { say: "maisie", text: "\"Ta. There. Fixed.\"" },
                    AFF("maisie", 2, "Knew when to hush")
                  ] }
                ] },
                NOTE("maisie", "Her father lost two fingers to a machine when she was nine. What frightens her is a machine with its guard off.")
              ] }
            ] },
        { jump: "done_maisie" },
        { label: "dare_maisie" },
            { flag: "tod_dared_maisie" },
            { choice: [
              { text: "\"Do your best Fiona.\"", steps: [
                { say: "rowan", text: "\"Do your best Fiona.\"" },
                { show: "fiona" },
                { text: "Fiona's head turns, very slowly, like a door in a house nobody lives in." },
                { say: "maisie", text: "\"Oh no. No, no, no.\" Both hands up. \"Not doing that, love. She'd haunt me while she's still alive. Give us another.\"" },
                { say: "fiona", text: "\"Thank you, Maisie.\" And then, to you, a degree cooler: \"Nobody does my voice, Rowan Vance. It is the one thing I own outright.\"" },
                WITNESS(["rowan", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "fiona_dislike_7"),
                FEEL("fiona", "maisie", 1, "Refused to do her voice"),
                NOTE("fiona", "Will not have anybody do her voice. Maisie would not even try."),
                AFF("fiona", -1, "Wanted my voice done"),
                { choice: [
                  { text: "\"Then fix something here that nobody's asked you to.\"", steps: [
                    { say: "rowan", text: "\"Then fix something here that nobody's asked you to.\"" },
                    { scene: "tod_maisie_fix" }
                  ] },
                  { text: "\"Fair enough. Pass the bottle on.\"", steps: [
                    { say: "rowan", text: "\"Fair enough. Pass the bottle on.\"" },
                    { say: "maisie", text: "\"Sound.\" She spins it before you can change your mind." }
                  ] }
                ] }
              ] },
              { text: "\"Fix something here that nobody's asked you to fix.\"", steps: [
                { say: "rowan", text: "\"Fix something here that nobody's asked you to fix.\"" },
                { scene: "tod_maisie_fix" }
              ] }
            ] },
        { label: "done_maisie" }
      ] },
      { text: "Toward Leona.", when: (s)=>!s.flags["tod_asked_leona"] && !s.flags["tod_dared_leona"], steps: [
        { show: "leona" },
        { text: "It stops at Leona, on your other side. It takes the circle a moment to work out who the bottle means." },
        { say: "leona", text: "\"Oh.\" Mild. \"That has never happened before. It must be the angle.\"" },
        WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "maisie", "jessica", "ashton", "pippa", "marit", "inya"], "leona_x_overlooked"),
        { say: "rowan", text: "\"Leona. Truth or dare?\"" },
        { run: (s)=>{ s.vars["tod_pick"] = TOD_PICK.leona(s); } },
        { when: (s)=>s.vars["tod_pick"] === 1, say: "leona", text: "\"Truth.\" Mild. \"I don't, as a rule. I'll make an exception for you.\"" },
        { when: (s)=>s.vars["tod_pick"] === 2, say: "leona", text: "\"Dare.\" Mild. \"Tasks are safer than questions. A task ends.\"" },
        { when: (s)=>s.vars["tod_pick"] === 2, jump: "dare_leona" },
            { flag: "tod_asked_leona" },
            { choice: [
              { text: "\"What do you make of this lot? Honestly.\"", steps: [
                { say: "rowan", text: "\"What do you make of this lot? Honestly.\"" },
                { say: "leona", text: "\"Of the circle?\" She looks round it once, the way you might count lifeboats." },
                { say: "leona", text: "\"Tobias sat down last, with his back to the only rock, and has looked at every bag. Ashton has looked at Jessica eleven times and at the fire twice.\"" },
                { say: "leona", text: "\"Freya has had four drinks and says three. Sammy has moved twice, both times nearer the hostess. And Fiona is having a much better time than her face is.\"" },
                WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "maisie", "jessica", "ashton", "pippa", "marit", "inya"], "leona_x_observant"),
                WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "pippa", "marit", "inya"], "ashton_x_eyes_jessica"),
                WITNESS(["rowan", "fiona", "sammy", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "tobias_x_counts_exits"),
                { say: "ashton", text: "\"*Ten* times, surely.\"" },
                { say: "jessica", text: "\"Eleven.\" Serenely, from the folding chair." },
                { say: "fiona", text: "\"Leona.\"" },
                { say: "leona", text: "\"You asked what I thought.\" To you, entirely untroubled. \"People rarely do. They usually ask who I am, and lose interest halfway through the answer.\"" },
                WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "maisie", "jessica", "ashton", "pippa", "marit", "inya"], "leona_like_10"),
                NOTE("leona", "Watches how things and people are arranged; people forget she is there."),
                NOTE("ashton", "Looked at Jessica eleven times in an evening, by Leona's count."),
                REL("ashton", "jessica"),
                { show: "tobias" },
                { text: "On the rock, Tobias is looking at her for rather longer than he looks at most things, as though she were a lock he had not expected to find on this door." },
                FEEL("tobias", "leona", 1, "Saw how much she notices"),
                AFF("leona", 3, "Asked what I think")
              ] },
              { text: "\"How did you get in? Which qualifier?\"", steps: [
                { say: "rowan", text: "\"How did you get in? Which qualifier?\"" },
                { say: "leona", text: "\"The same way everyone did. There was a form.\"" },
                { say: "freya", text: "\"Boo! That's not a truth!\"" },
                { say: "leona", text: "\"It is true. It simply isn't interesting.\"" },
                NOTE("leona", "Will not say how she got onto the island: 'There was a form.'"),
                WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "maisie", "jessica", "ashton", "pippa", "marit", "inya"], "leona_1"),
                { choice: [
                  { text: "\"Fair. It counts.\"", steps: [
                    { say: "rowan", text: "\"Fair. It counts.\"" },
                    { say: "leona", text: "\"Thank you.\" Mild as milk. The subject closes, pleasantly, and you have the feeling you have just been done a courtesy." }
                  ] },
                  { text: "\"Come on. Everybody came through somewhere.\"", steps: [
                    { say: "rowan", text: "\"Come on. Everybody came through somewhere.\"" },
                    { text: "The mildness goes flat and exact, like a form being filled in." },
                    { say: "leona", text: "\"Rule two, Fiona.\"" },
                    { say: "fiona", text: "\"Rule two.\" Instantly, and with a look at you that could have kept milk." },
                    { say: "leona", text: "\"Then I refuse.\" Pleasant. The subject shuts like a drawer, and somewhere inside the drawer, you are fairly sure, you have just been filed." },
                    WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "maisie", "jessica", "ashton", "pippa", "marit", "inya"], "leona_dislike_1"),
                    AFF("leona", -3, "Pried about how I got in"),
                    AFF("fiona", -1, "Pried at my roommate"),
                    { flag: "tod_pried_leona" }
                  ] }
                ] }
              ] },
              { text: "\"Who here would make the best murderer? In a book.\"", steps: [
                { say: "rowan", text: "\"Who here would make the best murderer? In a book.\"" },
                { text: "The mildness warms by a single degree. It is, plainly, the first question all night that she has been hoping for." },
                { say: "leona", text: "\"Knox's first rule. The culprit is somebody introduced early, whose thoughts we have not been allowed to follow.\" She looks round the ring. \"That is everybody here.\"" },
                { say: "leona", text: "\"So it comes down to Christie. The least likely person.\" Mild. \"Hedda.\"" },
                { say: "hedda", text: "\"I don't even kill MOTHS. I put them out in a GLASS.\"" },
                { say: "leona", text: "\"Exactly. Nobody would ever check the glass.\"" },
                { text: "Hedda looks down at her cordial for a long and suspicious moment. Fiona, for reasons of her own, looks delighted." },
                WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "maisie", "jessica", "ashton", "pippa", "marit", "inya"], "leona_13"),
                NOTE("leona", "At Fiona's fire she named Hedda the best murderer in the circle, by Knox's first rule and Christie's least likely person."),
                AFF("leona", 2, "Asked about the books, sideways")
              ] }
            ] },
        { jump: "done_leona" },
        { label: "dare_leona" },
            { flag: "tod_dared_leona" },
            { choice: [
              { text: "\"Get everybody's attention, and hold it for one whole minute.\"", steps: [
                { say: "rowan", text: "\"Get everybody's attention, and hold it for one whole minute.\"" },
                { say: "leona", text: "\"That is a very cruel dare.\" Mild." },
                { text: "She stands up. It takes the circle a moment to notice that she has." },
                { say: "leona", text: "\"Excuse me.\" Nothing. She waits. Then, at exactly the same volume: \"Ashton, your cufflink is in the sand.\"" },
                { show: "ashton" },
                { text: "Ashton looks down. So does everybody else, and then at her." },
                { say: "leona", text: "\"It isn't. But you are all looking at me now.\"" },
                { text: "She turns the big steel watch to the firelight and watches it, in perfect silence, for a full minute. Nobody looks away. Nobody quite knows why." },
                { say: "leona", text: "\"That's a minute.\" She sits. \"That was very unpleasant. Thank you for asking me, and not somebody louder.\"" },
                AFF("leona", 2, "A dare I could win")
              ] },
              { text: "\"Pinch something off somebody without them noticing. Give it back after.\"", steps: [
                { say: "rowan", text: "\"Pinch something off somebody without them noticing. Give it back after.\"" },
                { say: "leona", text: "\"That's a very specific dare.\"" },
                { show: "ashton" },
                { text: "She agrees with it so pleasantly that the subject simply closes, and for the next few minutes she does nothing whatever but listen to Ashton." },
                { text: "Then she leans across and hands him a silver cufflink." },
                { say: "leona", text: "\"You dropped this.\"" },
                { say: "ashton", text: "\"Did I? Good heavens.\" He had not noticed. Nobody had." },
                NOTE("leona", "Lifted Ashton's cufflink on a dare without anybody noticing, and gave it back."),
                WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "maisie", "jessica", "ashton", "pippa", "marit", "inya"], "leona_x_light_fingers"),
                { show: "tobias" },
                { text: "Nobody, that is, except Tobias. On the rock he has watched her hands the whole time, and says nothing at all. She says nothing back. Something has been agreed." },
                FEEL("tobias", "leona", 1, "Watched her lift the cufflink, a fellow professional"),
                FEEL("leona", "tobias", 1, "Kept quiet about her sleight of hand"),
                NOTE("tobias", "Watched Leona's hands the whole time she was lifting the cufflink, and said nothing."),
                AFF("leona", 1, "A fair dare")
              ] }
            ] },
        { label: "done_leona" }
      ] },
      { text: "Toward Tobias.", when: (s)=>!s.flags["tod_asked_tobias"] && !s.flags["tod_dared_tobias"], steps: [
        { show: "tobias" },
        { text: "It stops at the rock. Tobias looks at the bottle as though pricing it." },
        { say: "tobias", text: "\"Go on, then, Vance.\"" },
        { say: "rowan", text: "\"Tobias. Truth or dare?\"" },
        { run: (s)=>{ s.vars["tod_pick"] = TOD_PICK.tobias(s); } },
        { when: (s)=>s.vars["tod_pick"] === 1, say: "tobias", text: "\"Truth. You ain't the law, Vance. Ask.\"" },
        { when: (s)=>s.vars["tod_pick"] === 2, say: "tobias", text: "\"Dare. Questions are for the law.\"" },
        { when: (s)=>s.vars["tod_pick"] === 2, jump: "dare_tobias" },
            { flag: "tod_asked_tobias" },
            { choice: [
              { text: "\"Have you ever stolen anything?\"", steps: [
                { say: "rowan", text: "\"Have you ever stolen anything?\"" },
                { say: "tobias", text: "\"Yes.\"" },
                { show: "ashton" },
                { text: "Just that. The circle goes quiet. Ashton's hand goes, entirely without his permission, to his cuffs." },
                { say: "tobias", text: "\"Never off anyone who'd miss it. That ain't a boast. That's the whole rule.\" He looks at the cuffs. \"Yours are safe, son. They're vulgar.\"" },
                WITNESS(["rowan", "fiona", "sammy", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "tobias_x_thief_rule"),
                { choice: [
                  { text: "\"Fair enough.\"", steps: [
                    { say: "rowan", text: "\"Fair enough.\"" },
                    { say: "tobias", text: "\"It is.\" A nod. You have the feeling that you have just been weighed, and come out at the right price." },
                    AFF("tobias", 2, "Took the answer, left it")
                  ] },
                  { text: "\"What was the last thing?\"", steps: [
                    { say: "rowan", text: "\"What was the last thing?\"" },
                    { say: "tobias", text: "\"One question, Vance.\" Not a flicker of heat in it. He has already turned his bottle cap over and started looking at somebody else." },
                    AFF("tobias", -2, "Fished for more"),
                    { flag: "tod_pried_tobias" }
                  ] }
                ] },
                NOTE("tobias", "Says he has stolen things, but never from anybody who would miss them. He calls that the whole rule.")
              ] },
              { text: "\"What's the most valuable thing you own?\"", steps: [
                { say: "rowan", text: "\"What's the most valuable thing you own?\"" },
                { say: "tobias", text: "\"Holdall, twelve quid. Boots, thirty, second-hand. Jacket's the school's.\" He prices it all without looking. Then he stops." },
                WITNESS(["rowan", "fiona", "sammy", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "tobias_habit"),
                { say: "tobias", text: "\"A photo. School photo of a kid. Ain't worth nothing to anyone else.\" A pause. \"That's it. That's the lot.\"" },
                WITNESS(["rowan", "fiona", "sammy", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "tobias_x_kid_photo"),
                NOTE("tobias", "Owns almost nothing; the most valuable thing he has is a school photograph of a kid. He did not say whose."),
                { choice: [
                  { text: "Don't ask whose.", steps: [
                    { text: "You don't ask. He sees you not asking, and something in his shoulders lets go by about an inch." },
                    AFF("tobias", 2, "Didn't ask whose")
                  ] },
                  { text: "\"Whose is it?\"", steps: [
                    { say: "rowan", text: "\"Whose is it?\"" },
                    { say: "tobias", text: "\"Pass.\" Perfectly pleasant. His hands go back into his pockets, and the subject goes with them." },
                    AFF("tobias", -1, "Asked whose"),
                    { flag: "tod_pried_tobias" }
                  ] }
                ] }
              ] },
              { text: "\"Second go, then. Who's leaving the flowers?\"", hint: "Pry", when: (s)=>TOD_TURN(s) >= 2, steps: [
                { say: "rowan", text: "\"Second go, then. Who's leaving the flowers?\"" },
                { say: "tobias", text: "\"Ain't my secret, Vance. Nobody likes a grass.\" Perfectly level. \"Pass.\"" },
                { text: "Across the fire Fiona does not look at the rock at all, which is louder than looking." },
                AFF("tobias", -1, "Asked again what I'd passed on"),
                { flag: "tod_pried_tobias" }
              ] }
            ] },
        { jump: "done_tobias" },
        { label: "dare_tobias" },
            { flag: "tod_dared_tobias" },
            { choice: [
              { text: "\"Say something nice to Ashton. And mean it.\"", steps: [
                { say: "rowan", text: "\"Say something nice to Ashton. And mean it.\"" },
                { show: "ashton" },
                { text: "Tobias regards Ashton the way he might read the hallmark on a spoon." },
                { say: "ashton", text: "\"Do your worst, old thing.\"" },
                { say: "tobias", text: "\"Them cufflinks of yours are worth more than my bungalow.\"" },
                { say: "ashton", text: "\"Why, thank you.\"" },
                { say: "tobias", text: "\"That ain't it.\" A pause. \"You tip the kitchen staff proper. Not for show. When nobody's looking. I've seen you, son.\"" },
                WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "pippa", "marit", "inya"], "ashton_x_tips_quietly"),
                NOTE("ashton", "Tips the kitchen staff properly when nobody is looking, according to Tobias."),
                { text: "Ashton opens his mouth for the next line, and there isn't one. For a second he looks about twelve." },
                { say: "ashton", text: "\"…Thank you.\" Plainly. Then, recovering: \"I shall deny it, of course.\"" },
                FEEL("ashton", "tobias", 1, "Said something true and kind about him"),
                AFF("tobias", 1, "Fair dare"),
                AFF("ashton", 1, "Got me a real one")
              ] },
              { text: "\"Arm-wrestle Freya.\"", steps: [
                { say: "rowan", text: "\"Arm-wrestle Freya.\"" },
                { say: "freya", text: "\"YES.\"" },
                { show: ["hedda", "maisie"] },
                { text: "They lie on their fronts on either side of a log, hands locked. It goes on for a long time. Maisie commentates. Hedda keeps time, loudly, without a megaphone, which turns out to make no difference." },
                { text: "Then Freya wins, and Tobias, who boxes, looks at his own hand as if it had been sold to him under false pretenses." },
                LEARN("tobias_like_5"),
                { say: "freya", text: "\"Ice fishing.\" Kindly. \"Forearms.\"" },
                WITNESS(["rowan", "fiona", "sammy", "tobias", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "freya_x_ice_fishing"),
                NOTE("freya", "Beat Tobias at arm-wrestling: 'Ice fishing. Forearms.'"),
                { say: "tobias", text: "\"…Fair.\"" },
                FEEL("tobias", "freya", 1, "Beat him fairly at arm-wrestling"),
                AFF("tobias", 1, "Good sport")
              ] }
            ] },
        { label: "done_tobias" }
      ] },
      { text: "Toward Ashton.", when: (s)=>!s.flags["tod_asked_ashton"] && !s.flags["tod_dared_ashton"], steps: [
        { show: "ashton" },
        { text: "It stops at Ashton, who straightens his cuffs as though for a photographer." },
        { say: "ashton", text: "\"Vance! Do your worst. I have been waiting all evening to be found interesting.\"" },
        { say: "rowan", text: "\"Ashton. Truth or dare?\"" },
        { run: (s)=>{ s.vars["tod_pick"] = TOD_PICK.ashton(s); } },
        { when: (s)=>s.vars["tod_pick"] === 1, say: "ashton", text: "\"Truth, I think. You have a way of asking that is very nearly kind, and I should like to see how near.\"" },
        { when: (s)=>s.vars["tod_pick"] === 2, say: "ashton", text: "\"Dare, naturally. A truth would require preparation.\"" },
        { when: (s)=>s.vars["tod_pick"] === 2, jump: "dare_ashton" },
            { flag: "tod_asked_ashton" },
            { choice: [
              { text: "\"Have you ever been turned down?\"", steps: [
                { say: "rowan", text: "\"Have you ever been turned down?\"" },
                { say: "ashton", text: "\"Turned down? My dear Vance, I —\"" },
                { say: "freya", text: "\"Tell him.\" From the sand." },
                { say: "ashton", text: "\"…Once.\" He sighs. \"By being said *yes* to.\"" },
                { say: "freya", text: "\"The other night. He offered me a rose. I offered him an evening, in plain words. He ran like a deer. In loafers.\"" },
                WITNESS(["rowan", "fiona", "sammy", "tobias", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "freya_4"),
                { say: "ashton", text: "\"I *withdrew*. In good order.\"" },
                { say: "freya", text: "\"You left the rose behind.\"" },
                { say: "ashton", text: "\"It was a strategic rose.\"" },
                NOTE("ashton", "Once fled from Freya when she answered his rose with a plain offer of an evening."),
                WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "pippa", "marit", "inya"], "ashton_x_fled_freya"),
                AFF("ashton", 1, "Laughed with me"),
                REL("ashton", "freya")
              ] },
              { text: "\"Who actually ended it — you or Jessica?\"", when: (s)=>!!s.flags["jessica_ex_known"] || !!s.flags["ashton_says_ended"], hint: "Pointed", steps: [
                { say: "rowan", text: "\"Who actually ended it — you or Jessica?\"" },
                { show: "jessica" },
                { text: "The circle goes very still. Jessica looks at the fire." },
                { say: "ashton", text: "\"I did.\" At once, smoothly, the way a man says his own name." },
                { show: "jessica" },
                { text: "A small silence. Then Jessica, from the folding chair, without the least change of expression:" },
                { say: "jessica", text: "\"He did.\"" },
                WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "ashton", "pippa", "marit", "inya"], "jessica_x_dated_ashton", "jessica_x_let_ashton_version"),
                { text: "Ashton looks at her as if she had handed him something, and he could not for the life of him think where to put it." },
                FEEL("ashton", "jessica", 1, "Let him keep his version in front of everyone"),
                NOTE("ashton", "Still says, in front of her, that he was the one who ended it with Jessica."),
                AFF("ashton", -1, "Asked in front of her"),
                { flag: "tod_pried_ashton" },
                NOTE("jessica", "Let Ashton keep his version of how it ended, in front of everybody.")
              ] },
              { text: "\"What do you do that would never make it into a speech?\"", steps: [
                { say: "rowan", text: "\"What do you do that would never make it into a speech?\"" },
                { say: "ashton", text: "\"Nothing, Vance. Everything I do is speech material. I have been told so by —\"" },
                { text: "He stops. He straightens one cuff, and then the other." },
                { say: "ashton", text: "\"Cartoons.\" Quite plainly. \"Japanese ones. My sister is eleven. Every letter she sends comes with a list, and I watch the lot and write back with notes.\"" },
                { say: "ashton", text: "\"The one with the masked prince fell apart in its second season. Clemmie disagrees. We are not discussing it until her next letter.\"" },
                { show: "sammy" },
                { say: "sammy", text: "\"The second season's *better*.\" Low and grave. Then, ordinary, appalled at himself: \"Sorry. It is, though.\"" },
                { say: "ashton", text: "\"…Counts.\" A long look across the fire, with no drawl in it at all. \"You and I are going to have words.\"" },
                LEARN("ashton_x_anime"),
                WITNESS(["fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "pippa", "marit", "inya"], "ashton_x_anime"),
                NOTE("ashton", "Watches every cartoon his eleven-year-old sister Clemmie puts on her list, and writes back with notes. Sammy thinks he is wrong about a second season."),
                FEEL("ashton", "sammy", 1, "Took his cartoons seriously enough to disagree"),
                AFF("ashton", 2, "Asked for the true thing, not the speech")
              ] }
            ] },
        { jump: "done_ashton" },
        { label: "dare_ashton" },
            { flag: "tod_dared_ashton" },
            { choice: [
              { text: "\"Say one thing to somebody here with no flattery in it at all.\"", steps: [
                { say: "rowan", text: "\"Say one thing to somebody here with no flattery in it at all.\"" },
                { say: "ashton", text: "\"No flattery. A dare devised by a sadist.\"" },
                { show: ["hedda", "jessica"] },
                { text: "His eyes go to Jessica — and away, very fast. They land, of all places, on Hedda." },
                LEARN("ashton_x_eyes_jessica"),
                { say: "ashton", text: "\"Miss Njord. Your forest deck is the best-built deck in the Commons, and you play it a turn too slowly, because you hate to attack.\"" },
                { say: "hedda", text: "\"That's —\" She draws breath for a speech, and lets it go. \"…Yes. That's true.\"" },
                WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "hedda_x_hates_attacking"),
                { say: "hedda", text: "\"Was that a compliment?\"" },
                { say: "ashton", text: "\"It was a fact. I'm told they're different. It is a very strange feeling.\"" },
                FEEL("hedda", "ashton", 1, "Told her a plain true thing about her play"),
                LEARN("ashton_4"),
                NOTE("hedda", "Plays her forest deck a turn too slowly because she hates to attack, by Ashton's reading; she agreed."),
                AFF("ashton", 2, "Made me speak plainly")
              ] },
              { text: "\"Say your eleven words. To her. Now.\"", when: (s)=>!!(s.notes && s.notes.ashton && s.notes.ashton.some((t)=>/eleven words/.test(t))), hint: "His secret", steps: [
                { say: "rowan", text: "\"Say your eleven words. To her. Now.\"" },
                { text: "All the color leaves Ashton's face at once. It is the first unarranged thing you have ever seen it do." },
                { say: "jessica", text: "\"Which eleven words?\"" },
                WITNESS(["fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "pippa", "marit", "inya"], "ashton_x_eleven_words"),
                { say: "ashton", text: "\"Pass.\" The drawl has gone completely. \"Rule two, Miss Blackwood.\"" },
                { say: "fiona", text: "\"Rule two.\"" },
                { text: "Jessica looks at Ashton for a long moment, and then at you, and the temperature round her drops by a careful degree." },
                AFF("ashton", -3, "Told her about my words"),
                AFF("jessica", -1, "Made a scene of him"),
                { flag: "tod_ashton_betrayed" }
              ] }
            ] },
        { label: "done_ashton" }
      ] },
      { text: "Toward Jessica.", when: (s)=>!s.flags["tod_asked_jessica"] && !s.flags["tod_dared_jessica"], steps: [
        { show: "jessica" },
        { text: "It stops, with great courtesy, at the foot of the folding chair." },
        { when: (s)=>!!s.flags["tod_jessica_known"], say: "jessica", text: "\"Mr. Vance.\" She sets her cup down. \"I had rather hoped it would be you who asked. You will at least do it in whole sentences.\"" },
        { when: (s)=>!s.flags["tod_jessica_known"], say: "jessica", text: "\"Mr. Vance.\" She sets her cup down. \"You look like a man who asks in whole sentences. Do prove me right.\"" },
        { say: "rowan", text: "\"Jessica. Truth or dare?\"" },
        { run: (s)=>{ s.vars["tod_pick"] = TOD_PICK.jessica(s); } },
        { when: (s)=>s.vars["tod_pick"] === 1, say: "jessica", text: "\"Truth. I prefer to know what I am agreeing to.\"" },
        { when: (s)=>s.vars["tod_pick"] === 2, say: "jessica", text: "\"Dare.\" She sounds faintly surprised at herself. \"Surprise me. I am told it is good for a person.\"" },
        TODW((s)=>s.vars["tod_pick"] === 2, WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "ashton", "pippa", "marit", "inya"], "jessica_9")),
        { when: (s)=>s.vars["tod_pick"] === 2, jump: "dare_jessica" },
            { flag: "tod_asked_jessica" },
            { choice: [
              { text: "\"What would you have done tonight if nobody had invited you?\"", steps: [
                { say: "rowan", text: "\"What would you have done tonight if nobody had invited you?\"" },
                { say: "jessica", text: "\"Read the financial pages. They come on the afternoon boat, a day late, and I read them anyway.\"" },
                WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "ashton", "pippa", "marit", "inya"], "jessica_4"),
                { say: "jessica", text: "\"And then I would have told a mirror that I preferred it.\" A small, dry smile. \"This was a great deal better. It came on a card, with a time and a place.\"" },
                { say: "fiona", text: "\"And a wax seal.\"" },
                { say: "jessica", text: "\"And a wax seal. I have kept it.\"" },
                WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "ashton", "pippa", "marit", "inya"], "jessica_like_1"),
                AFF("jessica", 2, "Asked the right thing"),
                NOTE("jessica", "Reads the financial pages every day, and loves being invited properly: a card, a time, a place.")
              ] },
              { text: "\"What's in the third casket?\"", when: (s)=>!!s.flags["tod_jessica_known"], steps: [
                { say: "rowan", text: "\"What's in the third casket?\"" },
                { text: "A very slight cooling, like the moment the sun goes behind a cloud and nobody else has noticed yet." },
                { say: "jessica", text: "\"Something of my grandmother's that is not jewelry. That is the whole of the truth the evening will be given.\"" },
                WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "ashton", "pippa", "marit", "inya"], "jessica_x_third_casket"),
                NOTE("jessica", "The third casket holds something of her grandmother's that is not jewelry; she would not say what."),
                { choice: [
                  { text: "\"Then that's enough.\"", steps: [
                    { say: "rowan", text: "\"Then that's enough.\"" },
                    { say: "jessica", text: "\"How lovely.\" She means, quite clearly, thank you." },
                    AFF("jessica", 1, "Stopped there")
                  ] },
                  { text: "\"What sort of something?\"", steps: [
                    { say: "rowan", text: "\"What sort of something?\"" },
                    { say: "jessica", text: "\"Rule two, I think, Miss Blackwood.\"" },
                    { say: "fiona", text: "\"Rule two.\"" },
                    { text: "Jessica smiles at you beautifully. It is the coldest thing on the beach." },
                    AFF("jessica", -2, "Pressed about the casket"),
                    { flag: "tod_pried_jessica" }
                  ] }
                ] }
              ] }
            ] },
        { jump: "done_jessica" },
        { label: "dare_jessica" },
            { flag: "tod_dared_jessica" },
            { choice: [
              { text: "\"Get out of the chair and sit in the sand. Properly. In that.\"", steps: [
                { say: "rowan", text: "\"Get out of the chair and sit in the sand. Properly. In that.\"" },
                { say: "jessica", text: "\"It's silk.\"" },
                { text: "She considers the silk, the sand and you, in that order. Then she takes off her shoes, gathers her skirt in one hand, and sits down in the sand with her feet tucked under her." },
                { say: "jessica", text: "\"Oh.\" Real surprise. \"It's warm.\"" },
                { say: "jessica", text: "\"How lovely.\" And this time, unmistakably, she means exactly that." },
                NOTE("jessica", "Sat in the sand in silk on a dare, and found it warm."),
                AFF("jessica", 2, "Surprised me"),
                { flag: "tod_jessica_sand" }
              ] },
              { text: "\"Tell Ashton how he kisses. Marks out of ten.\"", hint: "Wicked", when: (s)=>!!s.flags["jessica_ex_known"] || !!s.flags["ashton_says_ended"], steps: [
                { say: "rowan", text: "\"Tell Ashton how he kisses. Marks out of ten.\"" },
                { show: ["ashton", "freya", "maisie"] },
                { text: "Freya sits bolt upright. Maisie drops her hairgrip. Ashton closes his eyes like a man before a firing squad who has asked not to be blindfolded." },
                { say: "jessica", text: "\"Seven.\" Unhurried. \"He was very well rehearsed. One could hear the stage directions.\"" },
                WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "pippa", "marit", "inya"], "ashton_x_kiss_seven"),
                { say: "ashton", text: "\"Seven is a *triumph*. I had prepared myself for six.\"" },
                { say: "jessica", text: "\"It was a generous seven. I was fond of the theater.\"" },
                NOTE("jessica", "Gave Ashton's kissing seven out of ten: 'very well rehearsed'."),
                AFF("jessica", 1, "A wicked dare, well chosen")
              ] },
              { text: "\"Give the bottle a name. And a history.\"", steps: [
                { say: "rowan", text: "\"Give the bottle a name. And a history.\"" },
                { text: "Jessica regards the bottle in the sand for some time, as one might regard a guest who has arrived without a card." },
                { say: "jessica", text: "\"Bertrand.\" Unhurried. \"He came a very long way south, was emptied in excellent company, and has spent his retirement deciding who ought to kiss whom.\"" },
                { say: "freya", text: "\"He was emptied by *me*.\" Proudly, from the sand." },
                { say: "jessica", text: "\"As I said. Excellent company.\" A small pause. \"He is a terrible gossip, and he has never once been wrong.\"" },
                { when: (s)=>!!s.flags["tod_kissed_bottle"], say: "jessica", text: "\"And he has been kissed once already tonight, by a gentleman. It has quite gone to his head.\"" },
                { flag: "tod_bottle_named" },   // gelesen in lunch_4 (46g): Jessicas Satz über Bertrand
                { text: "Fiona tries the name over under her breath, gravely, and finds that it fits." },
                WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "ashton", "pippa", "marit", "inya"], "jessica_6"),
                NOTE("jessica", "Named the bottle at Fiona's fire Bertrand, on a dare, and gave him a history: 'a terrible gossip, and never once wrong'."),
                AFF("jessica", 2, "Asked me to name something")
              ] }
            ] },
        { label: "done_jessica" }
      ] },
      { text: "Toward Marit.", when: (s)=>!s.flags["tod_asked_marit"] && !s.flags["tod_dared_marit"], steps: [
        { show: "marit" },
        { text: "It stops at Marit, who receives it as though the house lights had just gone down." },
        { say: "marit", text: "\"*ME!* The bottle has impeccable taste!\"" },
        { say: "rowan", text: "\"Marit. Truth or dare?\"" },
        { run: (s)=>{ s.vars["tod_pick"] = TOD_PICK.marit(s); } },
        { when: (s)=>s.vars["tod_pick"] === 1, say: "marit", text: "\"Truth.\" A small, wry face. \"I have had quite enough dares for one night, thank you. Mostly the *quiet* kind.\"" },
        { when: (s)=>s.vars["tod_pick"] === 2, say: "marit", text: "\"**DARE!** Always! A truth is just a monologue with no *props!*\"" },
        { when: (s)=>s.vars["tod_pick"] === 3, say: "marit", text: "\"*You* pick! Surprise me! I *adore* a plot twist!\"" },
        { when: (s)=>s.vars["tod_pick"] === 3, choice: [
          { text: "\"Truth.\"", steps: [ { say: "rowan", text: "\"Truth.\"" }, { set: { tod_pick: 1 } } ] },
          { text: "\"Dare.\"", steps: [ { say: "rowan", text: "\"Dare.\"" }, { set: { tod_pick: 2 } } ] }
        ] },
        { when: (s)=>s.vars["tod_pick"] === 2, jump: "dare_marit" },
        { flag: "tod_asked_marit" },
        { choice: [
          { text: "\"What are you like when nobody's watching?\"", steps: [
            { say: "rowan", text: "\"What are you like when nobody's watching?\"" },
            { say: "marit", text: "\"*MAGNIFICENT!* Radiant! A one-woman —\"" },
            { text: "She stops. The fire, tonight, is not on her side." },
            { say: "marit", text: "\"Quiet.\" The ordinary voice. \"Very quiet, actually. I don't think anybody here would recognize me.\"" },
            WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "inya"], "marit_8"),
            NOTE("marit", "Says that when nobody is watching she is very quiet, and that nobody would recognize her."),
            { choice: [
              { text: "\"I'd like to meet her some time.\"", steps: [
                { say: "rowan", text: "\"I'd like to meet her some time.\"" },
                { say: "marit", text: "\"…She isn't very good company.\" Very low. Her hands have stopped moving entirely." },
                { say: "rowan", text: "\"I'll risk it.\"" },
                { say: "marit", text: "\"Oh.\" A pause. Then, recovering, at a volume intended for the gulls: \"**NEXT!** Somebody else! Quickly! I am *flustered!*\"" },
                LEARN("marit_like_4"),
                AFF("marit", 3, "Asked after the quiet me"),
                { flag: "tod_marit_turn_warm" }
              ] },
              { text: "\"I'd recognize you. You'd be the one narrating the silence.\"", hint: "Light", steps: [
                { say: "rowan", text: "\"I'd recognize you. You'd be the one narrating the silence.\"" },
                { say: "marit", text: "\"*Ha!*\" It is a real laugh, and a relieved one. \"You're not wrong. I'd do it in a *whisper*, though. I have *range*.\"" },
                AFF("marit", 1, "Let me off lightly")
              ] }
            ] }
          ] },
          { text: "\"Who in this circle would you cast as your leading man?\"", steps: [
            { say: "rowan", text: "\"Who in this circle would you cast as your leading man?\"" },
            { say: "marit", text: "\"The **LEADING MAN!**\" Her eyes go — just for a second — to Ashton. \"Not Beaumont-Lyle. He'd want top billing, and roses in the contract.\"" },
            { say: "ashton", text: "\"I'm wounded.\"" },
            { say: "marit", text: "\"You're the *villain*, Ashton. It's a better part. I've written you a death scene.\"" },
            WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "inya"], "marit_x_ashton_villain"),
            { when: (s)=>!!s.flags["marit_cast_rowan"], say: "marit", text: "\"The leading man is the **BROODING STRANGER**. Obviously. I cast him on the ferry, and I *never* recast.\"" },
            TODW((s)=>!!s.flags["marit_cast_rowan"], WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "inya"], "marit_2")),
            { when: (s)=>!s.flags["marit_cast_rowan"], say: "marit", text: "\"The leading man is —\" a finger swings round the circle like a spotlight, and stops at you. \"*Him.* The quiet one. Every show needs one.\"" },
            { say: "marit", text: "\"…That came out more honest than I meant,\" she adds, in the ordinary voice, to her own knees." },
            WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "inya"], "marit_x_casts_rowan_lead"),
            WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "inya"], "marit_x_sweet_on_rowan"),
            NOTE("marit", "Would cast Rowan as her leading man, and Ashton as the villain; she has written Ashton a death scene."),
            AFF("marit", 2, "Gave me the casting"),
            { flag: "tod_marit_turn_warm" }
          ] }
        ] },
        { jump: "done_marit" },
        { label: "dare_marit" },
        { flag: "tod_dared_marit" },
        { choice: [
          { text: "\"Commentate the next round. Properly. Every move.\"", steps: [
            { say: "rowan", text: "\"Commentate the next round. Properly. Every move.\"" },
            { say: "marit", text: "\"*Finally*, a man who understands *casting!*\"" },
            { text: "She does it beautifully: the spin, the wobble, Hedda's choice of truth \"from the *forest* end of the table\", Tobias's pass \"in the grand tradition of men on rocks\"." },
            { show: "fiona" },
            { text: "She gives everybody a voice, a nickname and a moment of glory. Nobody is the joke. Fiona tolerates the whole broadcast with immense dignity and the very faint beginnings of a smile." },
            WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "inya"], "marit_1"),
            { say: "fiona", text: "\"Thank you, Miss Solberg. That will do. That will more than do.\"" },
            FEEL("fiona", "marit", 1, "Commentated a round with nobody the joke"),
            NOTE("marit", "Commentated a whole round of Truth or Dare, with a voice for everyone, and made nobody the joke."),
            AFF("marit", 2, "Gave me the microphone")
          ] },
          { text: "\"Sit next to Ashton and be nice to him for a whole round.\"", hint: "Wicked", steps: [
            { say: "rowan", text: "\"Sit next to Ashton and be nice to him for a whole round.\"" },
            { say: "marit", text: "\"A **TRUCE?** With my *NEMESIS?*\" She is already moving. \"This is the cruellest thing anybody has ever done to me. I'm *thrilled*.\"" },
            { show: "ashton" },
            { text: "She sits down next to Ashton, very straight, and is nice to him with such ferocity that he leans away. Then, somewhere in the middle, she forgets to be fierce." },
            { say: "marit", text: "\"Your Pollution deck is clever.\" Quite ordinary. \"Everything a little poisoned so people show you who they are. I hate how clever it is.\"" },
            { say: "ashton", text: "\"…Thank you, Solberg.\" He looks at her as if she were a card he had not seen in any replay." },
            FEEL("ashton", "marit", 1, "Praised his deck and meant it"),
            FEEL("marit", "ashton", 1, "Found she admired his deck"),
            REL("ashton", "marit"),
            NOTE("marit", "Was nice to Ashton for a whole round on a dare, and, for a moment, meant it."),
            AFF("marit", 1, "A wicked dare, well chosen")
          ] }
        ] },
        { label: "done_marit" }
      ] },
      { text: "Toward Pippa.", when: (s)=>!s.flags["tod_asked_pippa"] && !s.flags["tod_dared_pippa"], steps: [
        { show: "pippa" },
        { text: "It stops at Pippa, right next to you. She looks at the bottle, and then at you, and then at the velvet box, as if the camera might be able to help." },
        { say: "pippa", text: "\"Oh no. Okay. Okay! Go.\"" },
        { say: "rowan", text: "\"Pippa. Truth or dare?\"" },
        { run: (s)=>{ s.vars["tod_pick"] = TOD_PICK.pippa(s); } },
        { when: (s)=>s.vars["tod_pick"] === 1, say: "pippa", text: "\"Truth. A dare would mean standing up, and everybody looking.\"" },
        { when: (s)=>s.vars["tod_pick"] === 2, say: "pippa", text: "\"Dare. I've already gone red tonight. I might as well get something for it.\"" },
        { when: (s)=>s.vars["tod_pick"] === 3, say: "pippa", text: "\"Um. You pick.\" Very fast. \"You pick, I'll only pick wrong.\"" },
        { when: (s)=>s.vars["tod_pick"] === 3, choice: [
          { text: "\"Truth.\"", steps: [ { say: "rowan", text: "\"Truth.\"" }, { set: { tod_pick: 1 } } ] },
          { text: "\"Dare.\"", steps: [ { say: "rowan", text: "\"Dare.\"" }, { set: { tod_pick: 2 } } ] }
        ] },
        { when: (s)=>s.vars["tod_pick"] === 2, jump: "dare_pippa" },
            { flag: "tod_asked_pippa" },
            { choice: [
              { text: "\"Are you ever in your own photographs?\"", steps: [
                { say: "rowan", text: "\"Are you ever in your own photographs?\"" },
                { say: "pippa", text: "\"Somebody has to be behind the camera!\" Bright and fast. Then the fire, and the rules, catch up with her." },
                { say: "pippa", text: "\"…And nobody's ever asked me to be in one. Not once. You'd think somebody would. Even by accident.\"" },
                WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "marit", "inya"], "pippa_3", "pippa_like_1"),
                NOTE("pippa", "Has never once been asked to be in a photograph."),
                { choice: [
                  { text: "\"I'm asking. Tomorrow, golden hour. You're in it.\"", steps: [
                    { say: "rowan", text: "\"I'm asking. Tomorrow, golden hour. You're in it.\"" },
                    { say: "pippa", text: "\"…Okay.\" Much smaller. Then, rallying: \"Golden hour's at six. Don't be late. I'll *know*.\"" },
                    AFF("pippa", 3, "Asked me to be in it"),
                    { flag: "tod_pippa_golden_hour" }
                  ] },
                  { text: "\"That's a waste. You'd photograph well.\"", steps: [
                    { say: "rowan", text: "\"That's a waste. You'd photograph well.\"" },
                    { say: "pippa", text: "\"I'd photograph *fine*. I'd photograph like a thumb.\" But she is pleased, and trying very hard not to be." },
                    AFF("pippa", 1, "Said I'd look good")
                  ] }
                ] }
              ] },
              { text: "\"Who's in the most photographs on that camera?\"", steps: [
                { say: "rowan", text: "\"Who's in the most photographs on that camera?\"" },
                { text: "Pippa goes scarlet in stages, like a slow exposure. Her hand goes for the camera; the camera is in a coffin." },
                { say: "pippa", text: "\"Pass. No. Ugh. I'm not using a rule, that's cowardly.\"" },
                { say: "pippa", text: "\"…You. All right? You. You've got a very photographable way of being tired.\"" },
                WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "marit", "inya"], "pippa_5"),
                WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "marit", "inya"], "pippa_x_likes_rowan"),
                NOTE("pippa", "Has more photographs of Rowan on her camera than of anybody else."),
                { say: "freya", text: "\"*Ohhh.*\"" },
                { choice: [
                  { text: "\"That's the nicest thing anyone's said about my face.\"", steps: [
                    { say: "rowan", text: "\"That's the nicest thing anyone's said about my face.\"" },
                    { say: "pippa", text: "\"Well, it's a nice face. Technically. Good bones, bad sleep.\" She hides in her knees. \"Somebody else go. Please.\"" },
                    AFF("pippa", 2, "Took it nicely")
                  ] },
                  { text: "\"Should I be worried?\"", hint: "Tease", steps: [
                    { say: "rowan", text: "\"Should I be worried?\"" },
                    { say: "pippa", text: "\"Yes. Very.\" Muffled. \"I've got eleven of your hands before you shuffle. I'm going to make a calendar.\"" },
                    AFF("pippa", 1, "Teased me back")
                  ] }
                ] }
              ] }
            ] },
        { jump: "done_pippa" },
        { label: "dare_pippa" },
            { flag: "tod_dared_pippa" },
            { choice: [
              { text: "\"Let me take your picture. With your camera.\"", steps: [
                { say: "rowan", text: "\"Let me take your picture. With your camera.\"" },
                { text: "Pippa looks at you as if you had spoken in another language and she had, after a moment, understood every word." },
                { when: (s)=>!!s.flags["pippa_owes_portrait"], say: "pippa", text: "\"You said on the island.\" Very quietly. \"I suppose this is the island.\"" },
                { say: "fiona", text: "\"For the purposes of the dare.\" The velvet box opens." },
                { say: "pippa", text: "\"Okay. Wind on here. Look through there. Don't — just wait until I stop doing a face. I'm doing a face.\"" },
                { show: "maisie" },
                { text: "She is. Then Maisie says something about Auntie Brenda, and the face goes, and Pippa laughs, firelit, looking straight into the lens, and you press the shutter." },
                { text: "The camera goes back in the box. Pippa sits with her hands over her mouth for some time." },
                { say: "pippa", text: "\"That's the first one of me on that roll.\" Quietly. \"You'll have to wait a week. Everybody does.\"" },
                WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "marit", "inya"], "pippa_like_2"),
                PHOTO("tod_pippa_by_rowan", "Pippa laughing by the bonfire, taken by Rowan with her own camera", { who: ["pippa"] }),
                AFF("pippa", 3, "Took my picture"),
                { flag: "tod_pippa_photo" }
              ] },
              { text: "\"Describe Fiona the way you'd describe a photograph.\"", steps: [
                { say: "rowan", text: "\"Describe Fiona the way you'd describe a photograph.\"" },
                { say: "pippa", text: "\"Oh, easy.\" She narrows her eyes at the hostess, all business. \"Best contrast on the island. Hard light from the left. All that black, so the face is the only bright thing in frame.\"" },
                { say: "pippa", text: "\"And she's lit from inside a bit. Like a lantern with the little door shut.\"" },
                NOTE("pippa", "Thinks Fiona is the best contrast on the island, 'lit from inside, like a lantern with the little door shut'."),
                { say: "fiona", text: "\"…I shall take that as a compliment, since it was so plainly meant as one.\"" },
                FEEL("fiona", "pippa", 1, "Described her kindly, as a photograph"),
                AFF("pippa", 1, "Asked me to look")
              ] }
            ] },
        { label: "done_pippa" }
      ] },

      { text: "Toward Inya.", when: (s)=>!s.flags["tod_asked_inya"] && !s.flags["tod_dared_inya"], steps: [
        { show: "inya" },
        { text: "It stops at Inya, who saw the nudge, narrows her eyes at your finger, and decides to allow it." },
        { say: "inya", text: "\"Saw that.\"" },
        { say: "rowan", text: "\"Inya. Truth or dare?\"" },
        { run: (s)=>{ s.vars["tod_pick"] = TOD_PICK.inya(s); } },
        { when: (s)=>s.vars["tod_pick"] === 1, say: "inya", text: "\"Truth.\" Arms folded. \"I've done a dare tonight already. Ask me something hard. I'll answer it.\"" },
        { when: (s)=>s.vars["tod_pick"] === 2, say: "inya", text: "\"Dare.\" Before you have quite finished the word *or*. \"Obviously dare.\"" },
        { when: (s)=>s.vars["tod_pick"] === 3, say: "inya", text: "\"You pick.\" A challenge, not a gift. \"Whichever you pick, I'll do it better than you think.\"" },
        { when: (s)=>s.vars["tod_pick"] === 3, choice: [
          { text: "\"Truth.\"", steps: [ { say: "rowan", text: "\"Truth.\"" }, { set: { tod_pick: 1 } } ] },
          { text: "\"Dare.\"", steps: [ { say: "rowan", text: "\"Dare.\"" }, { set: { tod_pick: 2 } } ] }
        ] },
        { when: (s)=>s.vars["tod_pick"] === 2, jump: "dare_inya" },
        { flag: "tod_asked_inya" },
        { choice: [
          { text: "\"What's the worst game you've ever lost?\"", steps: [
            { say: "rowan", text: "\"What's the worst game you've ever lost?\"" },
            { text: "She does not even have to think. She takes a battered notebook out of the hoodie pocket and opens it at the back, to a long column of lines in small, furious handwriting." },
            { say: "inya", text: "\"A regional final. I was fifteen. I had lethal on board, and I counted my own deck wrong by one card, and passed the turn.\" She taps a line. \"*Count twice. Then count again.* I've written it out eleven times.\"" },
            LEARN("inya_3"),
            WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit"], "inya_3"),
            { choice: [
              { text: "\"Do you write the wins down too?\"", steps: [
                { say: "rowan", text: "\"Do you write the wins down too?\"" },
                { say: "inya", text: "\"No. Wins don't teach you anything. They just feel nice.\"" },
                { text: "She closes the notebook. For a moment she looks at the fire as if it had said something she did not like." },
                { say: "inya", text: "\"…And you can't always tell if they were real.\" Quick, flat, and then, louder: \"Next. That was a truth. That was a whole truth.\"" },
                NOTE("inya", "Writes down every loss, with what she should have done, but never her wins: 'you can't always tell if they were real.'"),
                AFF("inya", 2, "Asked the question under the question")
              ] },
              { text: "\"Can I see the rest of the list?\"", steps: [
                { say: "rowan", text: "\"Can I see the rest of the list?\"" },
                { say: "inya", text: "\"No.\" The notebook snaps shut. \"Beat me first. Then you can be *on* it.\"" },
                AFF("inya", 1, "Wanted to see the list")
              ] }
            ] }
          ] },
          { text: "\"Where are you from? Actually from.\"", steps: [
            { say: "rowan", text: "\"Where are you from? Actually from.\"" },
            { say: "inya", text: "\"Here.\"" },
            { say: "rowan", text: "\"Before here.\"" },
            { say: "inya", text: "\"The ferry.\"" },
            { say: "freya", text: "\"Two dodges! She's dodging! *Third time*, Rowan!\"" },
            { say: "rowan", text: "\"Third time, then. Where?\"" },
            { text: "Inya pulls her sleeves down over her hands and looks at the jam jars." },
            { say: "inya", text: "\"Hotels.\" Flat. \"Hotels near tournaments. Conventions. A tutor and a suitcase. I've slept in more hotel rooms than you've played ranked games.\" A pause. \"The bungalow's the best room I've ever had. It's loud. I like loud.\"" },
            LEARN("inya_7"),
            WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit"], "inya_7", "inya_x_likes_loud"),
            { choice: [
              { text: "\"Whose tournaments?\"", hint: "Pry", steps: [
                { say: "rowan", text: "\"Whose tournaments?\"" },
                { text: "The circle goes quiet. Inya's hands find the deck box and close round it." },
                { say: "inya", text: "\"My mother's. She runs them.\" Very short. \"That's two truths. You only get one.\"" },
                { text: "The hood comes up. For the rest of the round she answers nobody, and looks at the sea as though it were a long way off and she meant to keep it there." },
                NOTE("inya", "Her mother runs tournaments. Inya said so only when pushed, and then shut the subject like a deck box."),
                AFF("inya", -2, "Pushed past the third answer"),
                { flag: "tod_pried_inya" }
              ] },
              { text: "\"Loud's good. I grew up over a laundromat. You get used to the dryers.\"", steps: [
                { say: "rowan", text: "\"Loud's good. I grew up over a laundromat. You get used to the dryers.\"" },
                { say: "inya", text: "\"*Dryers.*\" She considers it with real respect. \"That's a good noise. That's a noise that means somebody's there.\"" },
                WITNESS(["fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "rowan_x_aunt_dee"),
                AFF("inya", 2, "Stopped at the third answer")
              ] }
            ] }
          ] }
        ] },
        { jump: "done_inya" },
        { label: "dare_inya" },
        { flag: "tod_dared_inya" },
        { choice: [
          { text: "\"Play Sammy at rock-paper-scissors. And lose. On purpose.\"", hint: "Wicked", steps: [
            { say: "rowan", text: "\"Play Sammy at rock-paper-scissors. And lose. On purpose.\"" },
            { text: "Inya stares at you as if you had suggested she eat one of the rabbits." },
            { say: "inya", text: "\"That is the worst dare anybody has ever set anybody.\" She is already turning to face Sammy. \"Fine.\"" },
            { show: "sammy" },
            { text: "Sammy, alarmed to find himself in a contest, holds out a fist. They count. Inya waits — with visible agony, a fraction late, which is cheating, which she hates — until his hand opens into paper, and then makes a rock." },
            { say: "sammy", text: "\"I won?\" The high voice. Then, low and grave, with dawning wonder: \"I have *won*.\"" },
            { say: "inya", text: "\"Enjoy it. Nobody else is ever going to see that.\" She sulks for about four seconds, and laughs before the sulk is finished. \"Rematch. Tomorrow. For real. I'll destroy you.\"" },
            { say: "sammy", text: "\"…I accept.\" Faintly." },
            LEARN("inya_dislike_1"),
            NOTE("inya", "Lost to Sammy at rock-paper-scissors on purpose, on Rowan's dare, and hated every second of it. She has demanded a rematch."),
            FEEL("sammy", "inya", 1, "Let him have the only win he'll ever get off her"),
            AFF("inya", -1, "Made me lose on purpose"),
            { flag: "tod_inya_threw" }
          ] },
          { text: "\"Give everybody here a rabbit fact. Made to measure.\"", steps: [
            { say: "rowan", text: "\"Give everybody here a rabbit fact. Made to measure.\"" },
            { say: "inya", text: "\"*Finally.*\" She is on her feet at once, and goes round the circle like a judge." },
            { say: "inya", text: "\"Fiona. A rabbit can die of fright. Its heart just stops.\"" },
            { say: "fiona", text: "\"How very beautiful.\" With feeling." },
            { say: "inya", text: "\"Tobias. Rabbits have a blind spot right in front of their nose, but they can see almost all the way behind them.\"" },
            { say: "tobias", text: "\"…Sensible.\"" },
            { say: "inya", text: "\"Marit. Rabbits are silent nearly all their lives. When they do scream, everybody hears it.\"" },
            { say: "marit", text: "\"That is the most *hurtful* thing anyone has ever said to me.\" A pause. \"Accurate, though.\"" },
            { text: "She does all of them, Hedda and Jessica and Ashton and the rest, each one a little too true. Then she stops in front of you." },
            { say: "inya", text: "\"Rabbits binky when they're happy. Jump straight up and twist in the air.\" Narrowly. \"I've been watching. You haven't done that once.\"" },
            { say: "rowan", text: "\"Is that a dare?\"" },
            { say: "inya", text: "\"It's an *observation*.\" She sits down, pleased with herself, and a little pink." },
            WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "maisie", "leona", "jessica", "ashton", "pippa", "marit"], "inya_x_rabbits"),
            LEARN("inya_x_rabbits"),
            NOTE("inya", "Gave everybody at Fiona's fire a rabbit fact made to measure. Told Rowan that he never binkies."),
            AFF("inya", 2, "Asked for the rabbits")
          ] }
        ] },
        { label: "done_inya" }
       ] },
          { text: "Hand the bottle on without asking anyone.", steps: [
        { show: "pippa" },
        { text: "You stop the bottle with one finger and pass it to Pippa." },
        { say: "fiona", text: "\"Generous.\" A pause. \"Or cowardly. One cannot tell in this light. Both are permitted.\"" }
      ] }
    ] },
    { time: 8 }
  ]
});

scene("tod_maisie_fix", {
  steps: [
    { show: "maisie" },
    { text: "Maisie's eyes go straight to the velvet box." },
    { say: "maisie", text: "\"Can I have the megaphone? It squeals. It's squealed since the ferry. I've been *dying*.\"" },
    { say: "fiona", text: "\"For the purposes of the dare.\"" },
    { say: "maisie", text: "\"Hold that a sec.\" Her cordial lands in your hand. Hedda's megaphone is in her lap, and the straightened hairgrip goes into its battery hatch." },
    WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "maisie_habit"),
    { show: "hedda" },
    { text: "Two minutes later she hands it back to Hedda, who tests it, suspiciously, on the sea. \"TESTING.\" The squeal has gone. The sea does not reply." },
    { say: "hedda", text: "\"…What did you DO to it?\"" },
    { say: "maisie", text: "\"Told it off.\" Very pleased with herself. \"It wanted telling.\"" },
    WITNESS(["rowan", "fiona", "sammy", "tobias", "freya", "hedda", "leona", "jessica", "ashton", "pippa", "marit", "inya"], "maisie_2"),
    FEEL("hedda", "maisie", 1, "Mended her squealing megaphone"),
    NOTE("maisie", "Mended Hedda's squealing megaphone with a hairgrip in two minutes."),
    { text: "Fiona holds out the velvet box, and the megaphone, mended and protesting nothing, goes back into it." },
    AFF("maisie", 2, "Let me fix summat")
  ]
});

// ═══════════ Pippas Golden Hour (erledigt O-032) ═══════════
// Am Feuer sagt Rowan „Tomorrow, golden hour. You're in it.“ (tod_pippa_golden_hour). Am Tag danach (tod_day + 1) zwischen 17:40 und
// 18:30 holt Pippa ihn ab (nur auf dem Campus): Commons Beach, Rowan fotografiert SIE mit ihrer Kamera (setzt pippa_photographed wie
// die Fähre/Freetime). Flag pippa_gh_done, sobald er mitgeht. Abgesagt oder verpasst: kein Flag; Leser (talk_pippa_tod in
// 93-talk-g3.js, date_pippa in 52b-mixer-dance.js) rechnen „verpasst“ aus: tod_pippa_golden_hour, nicht pippa_gh_done, Zeit vorbei.
// „Another day“ setzt vars.pippa_gh_again/pippa_gh_put: Pippa kommt an einem der Tage 6–10 genau einmal wieder (ev_pippa_golden_hour2);
// sagt Rowan dann wieder ab, ist es vorbei (pippa_gh_off).
const GH_ON_CAMPUS = (s)=>{ try { const P = STORY.places; let m = P.mapOf(s.location);
  if (!m && typeof CMAP !== "undefined" && CMAP && CMAP.placeOf) m = CMAP.placeOf(s.location); return !m || P.regionOfMap(m) === "academy"; } catch (e) { return true; } };
// Erster Anlauf: -1 nach dem Korb beim Mittagessen, 1 nach dem Ja zum Mixer, 0 sonst
const GH_NEW = (n)=>(s)=>{ const v = s.vars || {}; if (v["pippa_gh_again"]) return false;
  return (s.flags["romance_declined_pippa"] ? -1 : v["mixer_date"] === "pippa" ? 1 : 0) === n; };
scene("pippa_golden_hour", {
  steps: [
    { show: "pippa" },
    { when: (s)=>!((s.vars && s.vars["pippa_gh_again"]) || 0), text: "Pippa arrives at a half-run with the camera round her neck, checking the sky over her shoulder as if it might leave without her." },
    // Mixer-Frage vom Mittag (42b-romance-route.js): Absage, Zusage oder gar nicht gefragt
    { when: GH_NEW(0), say: "pippa", text: "\"Six o'clock! Golden hour! You said I'm in it, and I've come to collect.\" Then, fast: \"If you've changed your mind, that's fine. Totally fine. I'll photograph a gull.\"" },
    { when: GH_NEW(-1), say: "pippa", text: "\"Six o'clock.\" Not very loudly. \"Golden hour. You said yes to this one last night, and lunch was a different question. So I thought, that still counts. If you want it to.\" She checks the sky. \"I photographed the gull already. It's done. There's no gull.\"" },
    { when: GH_NEW(1), say: "pippa", text: "\"Six o'clock! Golden hour! You said I'm in it, and I've come to collect.\" Then, fast: \"I know it's you and me tomorrow as well. This isn't tomorrow. This is the one from the fire. I'm not using them up, there's two.\"" },
    // Nachholtermin (O-073): nach „another day“ kommt sie an einem der Tage 6–10 noch genau einmal
    { when: (s)=>((s.vars && s.vars["pippa_gh_again"]) || 0) >= 1, text: "Pippa turns up at a half-run again, camera round her neck, and stops a careful three steps away, as if you might bolt." },
    { when: (s)=>((s.vars && s.vars["pippa_gh_again"]) || 0) >= 1, say: "pippa", text: "\"You said another day. This is another day. I checked the sky twice.\" A breath. \"Last time I'll ask. Promise. I'm not a gull.\"" },
    { choice: [
      { text: "\"Lead on.\"", steps: [ { say: "rowan", text: "\"Lead on.\"" } ] },
      { text: "\"Can we do it another day?\"", when: (s)=>!((s.vars && s.vars["pippa_gh_again"]) || 0), steps: [
        { say: "rowan", text: "\"Can we do it another day?\"" },
        { say: "pippa", text: "\"Oh. Yes. Course.\" She looks at the sky, not at you. \"The light comes every day. It's very reliable. More reliable than me.\"" },
        AFF("pippa", -1, "Put off golden hour"),
        NOTE("pippa", "Came to collect Rowan for golden hour, as he had promised at Truth or Dare. He asked for another day."),
        { run: (s)=>{ s.vars.pippa_gh_again = 1; s.vars.pippa_gh_put = s.day; } },
        { time: 3 },
        { end: true } ] },
      { text: "\"Not today either. Sorry.\"", when: (s)=>((s.vars && s.vars["pippa_gh_again"]) || 0) >= 1, steps: [
        { say: "rowan", text: "\"Not today either. Sorry.\"" },
        { say: "pippa", text: "\"No. Right. That's fine.\" She lifts the camera and photographs the sky instead, very quickly. \"There. Golden hour. Got it. Nobody in it.\"" },
        { flag: "pippa_gh_off" },
        AFF("pippa", -1, "Put off golden hour twice"),
        NOTE("pippa", "Came back for the golden-hour picture he had put off. He put it off again. She photographed the sky instead."),
        { time: 3 },
        { end: true } ] }
    ] },
    { flag: "pippa_gh_done" },
    { goto: "commons_beach", travel: 5 },
    { text: "The sun is low over the water and everything has gone the color of honey: the sand, the bungalow steps, the back of your hand. Pippa looks at it the way other people look at a friend getting off a boat." },
    // Georgie als Pippas feste Begleiterin (Spielgestalter 9.12.2026, Bibel HOSTS.pippa.victims): sie isst, wo Pippa es sehen kann
    { show: "georgie" },
    { text: "On the bottom step of the beach stairs sits [[georgie|a small girl with a plush dragon]], eating a sandwich in very small, very careful bites." },
    { say: "pippa", text: "\"Georgie's having her tea where I can see it. She skipped lunch for a library book.\" Lower: \"Don't mention it. She's mortified.\"" },
    { when: (s)=>!!s.flags["met_georgie"], say: "georgie", text: "\"It was a very good book.\" Very quietly, to the sandwich. Then, to you: \"Hello, Rowan.\"" },
    { when: (s)=>!s.flags["met_georgie"], say: "pippa", text: "\"Georgie, that's Rowan. Rowan, that's Georgie. She's fourteen and she's eating.\" To the step: \"Wave with the hand that hasn't got the sandwich.\"" },
    { when: (s)=>!s.flags["met_georgie"], text: "The small girl waves, very slightly, with the correct hand." },
    { when: (s)=>!s.flags["met_georgie"], ...MET("georgie", "Georgie Santa") },
    LEARN("pippa_2"),
    { say: "pippa", text: "\"Right. So. Where do you want me?\" She doesn't move. \"I don't know where people stand. I've only ever told them.\"" },
    { choice: [
      { text: "Hold out your hand for the camera.", steps: [
        { text: "You hold out your hand. She looks at it for a long second, then lifts the strap over her head and gives you the camera with both hands, like something that might spill." },
        { say: "pippa", text: "\"The winder's stiff. Don't drop it. Okay. Okay okay okay.\"" },
        { text: "She stands at the edge of the wet sand with the sun behind her and has no idea what to do with her arms. You wait until she laughs at herself, and take it then." },
        PHOTO("pippa_gh_by_rowan", "Pippa at the edge of the wet sand at golden hour, laughing at herself (taken by Rowan, with her camera)", { who: ["pippa"] }),
        { when: (s)=>!s.flags["pippa_photographed"] && !s.flags["tod_pippa_photo"], say: "pippa", text: "\"…That's me. On my own roll. In the good light.\" Very quietly: \"Thank you.\"" },
        { when: (s)=>!!s.flags["pippa_photographed"] || !!s.flags["tod_pippa_photo"], say: "pippa", text: "\"That's two of me on the roll now. *Two.* I'll have to start a pile.\" Very quietly: \"Thank you.\"" },
        { say: "georgie", text: "\"Pippa's in one.\" From the bottom step, to the plush dragon, as if it were the news." },
        { flag: "pippa_photographed" },
        AFF("pippa", 2, "Kept the golden-hour promise"),
        NOTE("pippa", "Stood in the golden hour on the Commons Beach and let Rowan take her picture with her own camera, as he had promised at Truth or Dare.") ] },
      { text: "\"Actually, let me be in one first. For balance.\"", steps: [
        { say: "rowan", text: "\"Actually, let me be in one first. For balance.\"" },
        { say: "pippa", text: "\"…Oh. Right. Yes. The usual way round.\" She lifts the camera. The shutter goes, and so, while she is winding on, does the light." },
        PHOTO("pippa_gh_rowan", "Rowan on the Commons Beach at golden hour, the bungalow steps behind him", { who: ["rowan"] }),
        { say: "pippa", text: "\"It's gone. It does that.\" Brightly, too brightly: \"Never mind. I'm better behind it anyway.\"" },
        AFF("pippa", -1, "Turned the camera back round"),
        NOTE("pippa", "Came to collect Rowan for golden hour; he had her take one of him first, and the light went before her turn.") ] }
    ] },
    { say: "pippa", text: "\"I'm developing this roll first. Before the gulls. The gulls can wait, they've had loads.\"" },
    { say: "pippa", text: "\"Georgie! Crusts?\" A small nod from the bottom step. \"All of them? Good. Up we go, it's supper in the Tower.\"" },
    { text: "She collects Georgie, the dragon and the sandwich paper on the way past and goes up the beach steps two at a time, holding the camera against her chest. Georgie waves back at you from the top step, very slightly." },
    { exit: "pippa" },
    { exit: "georgie" },
    { time: 30 }
  ]
});

STORY.world.events.push({ id: "ev_pippa_golden_hour", scene: "pippa_golden_hour", from: "17:40", to: "18:30",
  when: (s)=>!!s.flags["tod_pippa_golden_hour"] && !s.flags["pippa_gh_done"] && !((s.vars && s.vars["pippa_gh_again"]) || 0) && s.day === ((s.vars && s.vars["tod_day"]) || 3) + 1 && GH_ON_CAMPUS(s) });
// Nachholtermin nach „another day“ (O-073): einmal, Tag 6–10 (nicht am Mixer-Tag), frühestens am Tag nach der Absage
STORY.world.events.push({ id: "ev_pippa_golden_hour2", scene: "pippa_golden_hour", from: "17:40", to: "18:30",
  when: (s)=>!!s.flags["tod_pippa_golden_hour"] && !s.flags["pippa_gh_done"] && !s.flags["pippa_gh_off"] && ((s.vars && s.vars["pippa_gh_again"]) || 0) === 1
    && s.day >= 6 && s.day <= 10 && s.day > ((s.vars && s.vars["pippa_gh_put"]) || 0) && GH_ON_CAMPUS(s) });

})(defineWorld,defineScene);</script>
