// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN, LEARN, TELL, WITNESS, FEEL, KNOWS, HEARD, OPINION, BOND, BONDV, ROWAN_BED, ROWAN_BED_SPOT } = helpers;
// BEX' ANIME-REFERENZEN MIT REAKTION DER ANWESENDEN (Spielgestalter: „Bestimme für jeden Klassenkameraden, welche der Anime er kennt,
// sodass sie dynamisch auf Bex' Referenzen reagieren können, wenn sie anwesend sind.“)
// Daten: Bibel cast.ANIME (Katalog: Schlüssel → Name, Kurzname, Jahr, Beschreibung) und cast.CAST.<id>.anime / animeNote (wer kennt was);
// tools/knowledge.py schreibt daraus STORY.anime = { cat: { key: [name, short] }, knows: { id: [keys] } } in 07-knowledge.js.
// Vorratsliste für künftige Szenen: Bibel cast.CAST.bex.animeLines ({ key, situation, line }). KEIN Yu-Gi-Oh (gibt es in-universe nicht).
//
//   ...STORY.bexRef(key, line, opt)    Schritte: Bex sagt `line` (Text oder (s) => Text) mit einer Anspielung auf Serie `key`; danach
//                                      reagiert GENAU EINE anwesende Figur, die die Serie kennt (fängt sie auf, stöhnt, korrigiert ein
//                                      Detail, ist begeistert), oft mit einem Nachsatz von Bex; kennt sie niemand, zuckt Bex die Achseln
//                                      („Chat would've gotten that.“ in Varianten). Kennt Rowan die Serie und reagiert sonst niemand, bietet
//                                      die Auswahl „Catch the reference.“ (Bex freut sich; Zuneigung höchstens einmal je Serie, dreimal insgesamt).
//   opt.who    Anwesende: Liste von Ids oder (s) => Liste. Standard: wer gerade am selben Ort steht wie Bex (STORY.talkHelp.place,
//              sonst s.location) und wer Rowan folgt (follow_<id>). In Erzählszenen mit fester Besetzung die Liste angeben.
//   opt.when   Bedingung für alle Schritte (z. B. Wetter); opt.rowan = false ohne Rowans Auswahl; opt.shrug = false ohne Achselzucken;
//              opt.follow = false ohne Bex' Nachsatz; opt.learn = [Schlüssel] zusätzlich nach Bex' Zeile.
//   line = null: nur die Reaktion (Bex' Zeile steht schon davor).
// Zufall: deterministisch aus dem Spielstand-Samen (s.vars.wx_seed wie weather.js), Tag, Uhrzeit und einem Zähler (s.vars.bxr_n);
// keine Zeile doppelt, solange andere übrig sind (s.vars.bxr_u: je Figur die benutzten Vorlagen; _f/_s/_r/_c für Bex und Rowan).
// Wissen: bex_x_anime_refs nach Bex' Zeile, <id>_x_anime nach einer Reaktion, bex_x_chat_gets_it beim Achselzucken,
// bex_like_9 und TELL(bex, rowan_x_anime) beim Auffangen durch Rowan (Fakten in data/knowledge/k61.json und k62.json).
// Haltung: wer auffängt, korrigiert oder sich begeistert, steigt einmalig bei Bex (FEEL bex → id +1, „Caught one of her references“).
(function () {
  const A = STORY.anime || { cat: {}, knows: {} };
  const KNOWS_A = (id, key) => !!(A.knows[id] && A.knows[id].indexOf(key) >= 0);
  const SHORT = (key) => (A.cat[key] && (A.cat[key][1] || A.cat[key][0])) || key;
  const FULLN = (key) => (A.cat[key] && A.cat[key][0]) || key;

  // Reaktionsvorlagen je Figur: [Art, Text, nur für diese Serien?]. Art: catch (fängt auf, spinnt weiter), groan („not this again“),
  // correct (korrigiert ein Detail), fan (begeistert, jemanden gefunden zu haben). %S = Kurzname der Serie. Stimme nach Bibel (voice).
  // Wer keine Serie kennt (Priya, Ophelia, Zeynep), reagiert nie. Ohne eigene Vorlagen gilt GEN (generische Rückfalllinie).
  const R = {
    inya: [
      ["catch", `"%S." Flat, instant. "Convention hotels. Nothing else on. I know all of them."`],
      ["correct", `"That's not quite how it goes." Short sentences, stacking up. "Wrong episode. Wrong order. Still a good line."`],
      ["fan", `"You watch %S too?" A four-second sulk at being beaten to it. "I was going to say that."`],
      ["catch", `"Pattern blue." Deadpan. "Sorry. Habit. Anything with a siren and I say it."`, ["evangelion"]],
      ["catch", `"Nanachi's the best one." Flat, like tax law. "Nanachi has rabbit ears. That's not why." A pause. "It's a bit why."`, ["made_in_abyss"]]],
    lilia: [
      ["catch", `"Yakitate." Lilia, without looking up. "The apprentices had it on at four. The bread in it is wrong." A pause. "The kneading is right."`, ["yakitate"]],
      ["correct", `"%S." One precise question: "Which episode? The bakery boys argued about that one for a month."`]],
    willas: [
      ["catch", `"%S! Me and my dad watched that on the depot telly!" Loud; then, too late, quieter: "…Don't put that on air."`],
      ["groan", `"Oh, give over, Calloway. Not this again." Ninety seconds later, gruffly: "…It's a good one, mind."`],
      ["catch", `"Don't. Don't start on that one." His jaw works. "I didn't cry. Lilia says I cried. I had grit in my eye."`, ["aot"]],
      ["catch", `"Over nine thousand!" At full volume, before he can stop himself. Then, red to the ears: "…What? Everybody knows that one."`, ["dbz"]]],
    ashton: [
      ["catch", `"Ah, %S." A lazy, delighted drawl. "My sister made me watch every episode, by letter. I have notes. She has more."`],
      ["correct", `"Minor quibble, darling." Ashton examines a cuff. "Clemmie would point out it's the second season. Clemmie is always right."`],
      ["catch", `"I've been told the rose is 'very Tuxedo Mask'." Ashton, unbothered. "I've chosen to take it as a compliment. Clemmie hasn't."`, ["sailor_moon"]],
      ["fan", `"Bex. Darling. You've just described my entire life." A hand to his chest. "The host club. The roses. I'm a genre."`, ["ouran"]]],
    baylee: [
      ["catch", `Baylee thinks about it for a while. "…The farm one." A slow nod. "Got the cows right."`, ["silver_spoon"]],
      ["catch", `"Mm." Baylee, slowly. "Seen that." Nothing else, but he looks pleased.`]],
    jessica: [
      ["catch", `"Ah, %S." Jessica inclines her head. "A charming animated feature. My governess thought so too."`],
      ["correct", `"I believe," Jessica says gently, "it was the other city." A small smile. "It's a lovely line regardless."`],
      ["catch", `"Anya." Jessica, very quietly, and very nearly smiling: "'Heh.'" She composes herself at once.`, ["spy_family"]]],
    georgie: [
      ["catch", `"…I know that one." Very quietly. "I watch it with my dad. Same episode, him on the ship. Then his telegram says one line about it."`],
      ["fan", `"There's a dragon in it." Georgie, suddenly certain. "A red one. They cook it." A pause. "…Sorry. I like that one."`, ["dungeon_meshi"]],
      ["catch", `"Sai plays the old opening." Clipped and exact, the table voice. "Hikaru doesn't understand it until the second year." Then, small again: "…Sorry."`, ["hikaru_no_go"]],
      ["catch", `"Frieren keeps the useless spells." Georgie, very softly. "I keep all the cards people give me. It's the same."`, ["frieren"]]],
    livvie: [
      ["catch", `"%S." Livvie, eyes down. "My brother's favorite. He drew me the whole cast on the back of a receipt."`],
      ["catch", `"Ten billion percent." Flat; a small sideways look. "Danny says it at dinner. I've started saying it at work."`, ["dr_stone"]],
      ["groan", `"I know that one, and I'm not going to say so." A small sideways look. "…It's on a lunch box Danny wants."`]],
    marit: [
      ["fan", `"*%S!*" Marit, to the back row. "In the name of the MOON—" Ordinary: "Sorry. Two months of winter. I know all the transformations."`, ["sailor_moon"]],
      ["catch", `"The *Moomins!*" Marit clasps her hands. "My whole childhood! Every winter!" Ordinary: "The Groke still frightens me. Don't tell anyone."`, ["moomin"]],
      ["catch", `"%S! A *classic!*" Marit, delighted. Ordinary: "Well. One of the two I know. I'll take it."`]],
    nathan: [
      ["fan", `"%S! YES! FINALLY somebody on this island with TASTE!" Louder: "I've got FOUR BROTHERS, I've seen EVERYTHING!"`],
      ["correct", `"No, no, NO, that's not even the right arc!" Nathan, delighted to be furious. "Get it RIGHT, Calloway!"`],
      ["catch", `"Dandadan is REAL." Nathan, very loud. "Aliens AND ghosts. It's in my notebook. Page nine."`, ["dandadan"]],
      ["catch", `"Migi!" Nathan, delighted. "If MY hand started talking, I'd let it do my exams."`, ["parasyte"]]],
    rana: [
      ["groan", `"Not this again." Rana, flat. Then, despite herself: "…It's a good one. Shut up."`],
      ["catch", `"The shogi one." Rana, very short. "Saw it once." A beat. "Twice. Don't."`, ["march_lion"]],
      ["correct", `"That's not what the rule says." Rana, sharp. "In the notebook. The rule's different. Get it right."`, ["death_note"]]],
    teobalt: [
      ["catch", `"Ah. %S." Teobalt, briskly. "Season one, episode one, according to my siblings' rota. I was not consulted."`],
      ["correct", `"Point of order." Teobalt raises a pen. "That is the second season. I have the rota at home."`],
      ["catch", `"The Digital World." Teobalt, gravely. "My sister made a list of who would get which partner. I organized the tent."`, ["digimon_adventure"]]],
    viktor: [
      ["catch", `"%S." Viktor, from somewhere behind. "Episode nine. That's where the first body is." He goes back to his map.`],
      ["correct", `"It wasn't June," Viktor says, flat as a weather report. "The festival's on a different date every loop." A pause. "Close, though."`, ["higurashi"]],
      ["catch", `"Johan." Viktor, quietly. "Never raises his voice. That's how you know." He does not elaborate.`, ["monster"]]],
    noor: [
      ["correct", `"The notebook's rules are badly drafted," Noor says quietly. "Rule thirteen contradicts rule four. I have written to nobody about it."`, ["death_note"]],
      ["catch", `"Equivalent exchange." Noor, exact. "A sound principle. Badly enforced, in my experience."`, ["fma"]],
      ["catch", `"%S." Noor nods, once. "I object to its procedure. I enjoyed it."`]],
    pippa: [
      ["catch", `"%S!" Pippa lights up. "Three little brothers. I know every word. The light in the finale's gorgeous, by the way."`],
      ["catch", `"The view from the top!" Pippa, instantly. "My brothers shout it at the dinner table. Every. Night."`, ["haikyuu"]],
      ["groan", `"Oh no." Pippa, laughing. "Not that one. My brothers did that one for a whole year."`]],
    sunny: [
      ["catch", `"Free!? Oh, I LOVE that one." Sunny, grinning. "Their backstroke turns are terrible. I watched every episode."`, ["free"]],
      ["correct", `"Wrong technique, though." Sunny, cheerfully direct. "Nobody spikes like that. Shoulder'd go in a week. Ask me how I know."`, ["haikyuu"]],
      ["catch", `"%S!" Sunny, delighted. "Sports anime is the only anime. Fight me. Race me, actually."`]],
    tomi: [
      ["catch", `"Kaiji." Tomi, pleased. "Best business course ever filmed. Never sign a debt on a boat." Softly: "Zawa, zawa."`, ["kaiji"]],
      ["catch", `"%S, sure." Tomi, already pricing it. "I've got the box set. Fair price. Receipt."`],
      ["correct", `"That's not the odds, though." Tomi, quick. "The game in that one's rigged. That's the whole point. Read the table."`, ["kakegurui", "kaiji"]]],
    gideon: [
      ["catch", `"%S." Gideon, softly. "A tale of somebody who thought three moves ahead. I'm told I'd find it instructive." He has plainly seen it.`],
      ["correct", `"Lelouch never said it like that," Gideon murmurs. "He said it as if he meant it. That was rather the point."`, ["code_geass"]],
      ["catch", `"I'd have been L," Gideon says, very politely. "Light was careless with his potato chips."`, ["death_note"]]],
    brant: [
      ["catch", `"%S, yeah." Brant grins, a beat early. "My brother had all of it. Hard stuff."`],
      ["groan", `"Here she goes." Brant, laughing too early. "Nerd hour on the Top Deck."`]],
    dom: [
      ["correct", `"The position on the board in that episode is illegal," Dom says. "Black has moved twice in a row." He adjusts his glasses.`, ["hikaru_no_go", "march_lion"]],
      ["catch", `"%S." Dom, exact. "I have a list of the errors in it. Eleven. It remains a good series."`]],
    saoirse: [
      ["catch", `"Ah, %S." Saoirse, lazily. "Fell asleep to that one on the boathouse floor. Twice. Grand stuff."`],
      ["catch", `"See you, space cowboy," Saoirse drawls, to nobody, and smiles at the sea.`, ["bebop"]]],
    kenji: [
      ["catch", `"%S." Kenji, half listening. "Counter TV. Three in the morning. Season two's better." He is already back on his phone.`],
      ["correct", `"Ninety percent right." Kenji, absently. "Wrong arc. The exam comes before Greed Island. I've seen it about forty times."`, ["hxh"]],
      ["catch", `"El Psy Kongroo," Kenji mutters, not looking up. "Sorry. Reflex. That one ran at the counter all summer."`, ["steins_gate"]]],
    octavia: [
      ["correct", `"The council in that one would not survive an audit," Octavia says. "I watched it for research." A faint, annoyed pause. "I enjoyed it."`, ["kaguya"]],
      ["groan", `"Ms. Calloway." Octavia, cool. "Must you." It is not a question, and she plainly knew the reference.`]],
    wren: [
      ["catch", `"%S…" Wren, half to herself. "The art direction on that. The way they draw the corners of rooms." She drifts off mid-thought.`],
      ["fan", `"Oh. Oh, Eizouken." Wren, suddenly intense. "Mizusaki draws movement like it weighs something. Have you seen how she draws wind?"`, ["eizouken"]]],
    felix: [
      ["catch", `"%S," Felix says, slow and warm. "The backgrounds in that. I've paused it on every frame."`],
      ["fan", `"Satoshi Kon," Felix says, pleased. "Somebody else on this island watches Satoshi Kon." He looks at Bex a beat longer. "I'll draw you that."`, ["perfect_blue", "paranoia_agent"]],
      ["catch", `"Rose-colored campus life," Felix murmurs. "Yuasa draws a whole year in the time it takes to say it."`, ["tatami_galaxy"]]],
    sammy: [
      ["catch", `"%S." Sammy, low and slow, as if he had prepared it. Then, ordinary: "Oh. Sorry. I actually just really like that one."`],
      ["catch", `Sammy lifts a hand over one eye, very slowly. "Lelouch vi Britannia commands—" He stops. "That was too much. I know."`, ["code_geass"]],
      ["catch", `"Bankai," Sammy breathes, ominous. Ordinary: "I practiced saying it in the mirror. Under the cloth."`, ["bleach"]]],
    leona: [
      ["catch", `"Knox's rules," Leona says mildly. "Rule two: all supernatural agencies are ruled out. Umineko argues with that for eight arcs." A pause. "It loses, and it wins."`, ["umineko"]],
      ["correct", `"Rule five isn't a rule," Leona says, flat and exact. "It's a prejudice. Knox left it in anyway. Umineko leaves it out." She agrees with herself, quietly.`, ["umineko"]],
      ["catch", `"'I'm curious,'" Leona says, mild as milk. "That's what Chitanda says. It's a fair mystery. Every clue is shown."`, ["hyouka"]],
      ["catch", `"%S." Leona, mildly. "It's fair. You can solve it before they do. I did."`]],
    victoria: [
      ["catch", `"%S," Victoria says. "The dresses are very beautiful. The plot is eventful."`],
      ["catch", `"Oscar's uniform has eleven buttons," Victoria observes. "In episode twelve they are drawn differently. I noticed."`, ["rose_versailles"]]],
    eberhart: [
      ["catch", `Eberhart, from the edge of things: "Saber's code." A pause. "It is the only sensible thing in that story."`, ["fate_zero"]],
      ["correct", `"Lancer did not deserve it," Eberhart says, level. "That is a matter of honor, not of opinion."`, ["fate_zero"]]],
    magnus: [
      ["catch", `"%S. Watched it at two-times speed." Magnus, checking his tablet. "Eight point one out of ten. Ranked."`],
      ["catch", `"Kaito Kid." Magnus, a little tight. "The phantom thief. A stage magician. My father hated how they drew the card tricks."`, ["detective_conan"]],
      ["correct", `"Wrong," Magnus says. "Fourth season, not third. I'm ninety-nine point six percent certain."`]],
    maisie: [
      ["catch", `"Ten billion percent!" Maisie, without looking up from whatever she's fixing. "Senku'd have this wired by teatime."`, ["dr_stone"]],
      ["correct", `"That arm'd never work, mind." Maisie, cheerful. "Automail with no proper cooling? He'd cook his own shoulder."`, ["fma", "fmab"]],
      ["catch", `"%S!" Maisie grins. "Love that one. Somebody builds summat out of scrap and the whole world changes. Me in a nutshell."`]],
    mikoto: [
      ["fan", `Mikoto giggles, helplessly, then claps a hand over his mouth. "Sorry! Sorry. %S. I love %S. I'm so sorry."`],
      ["fan", `"Rider's army!" Mikoto, before he can stop himself. "I painted Iskandar on one of my skeletons!" Then, very small: "…Sorry."`, ["fate_zero", "fate_ubw", "carnival_phantasm"]],
      ["catch", `"She'd hide in the mango box," Mikoto whispers, giggling. "I would too. I'd bring snacks."`, ["bocchi"]],
      ["correct", `"Um. It's—" A nervous giggle. "Sorry. It's After Story, not the first season. In the first season you only cry a little."`, ["clannad"]]],
    fiona: [
      ["catch", `"%S," Fiona intones, slow as a candle. "The deaths are very well done. Mother would approve of the lilies."`],
      ["correct", `"No one would bleed like that," Fiona says, deeply. "Not for that long. The family trade has notes."`, ["higurashi", "umineko"]],
      ["catch", `"Nipah," Fiona says, an octave too high. She clears her throat. "…I didn't say that."`, ["higurashi"]]],
    freya: [
      ["catch", `"The one with the bears," Freya says, faintly amused. "And the rifles. Finally, an honest anime."`, ["golden_kamuy"]],
      ["catch", `"The Moomins." Freya, deadpan. "Give me three drinks and I'll do the Groke for you."`, ["moomin"]]],
    hedda: [
      ["catch", `"Princess Mononoke is a DOCUMENTARY," Hedda announces. "The forest WILL fight back. Sign the petition."`, ["princess_mononoke"]],
      ["groan", `"Do NOT." Hedda, at volume. "That show is a crime against monsters. They have families. Probably."`, ["dungeon_meshi"]],
      ["catch", `"The Ohmu were RIGHT," Hedda says fiercely. "The insects were right the whole time. Nobody ever listens to Nausicaä."`, ["nausicaa"]]],
    tobias: [
      ["catch", `"Joe." Tobias, quietly. "Ends on a white ash. Ain't nothing else I've ever called beautiful." He says nothing else.`, ["ashita_no_joe"]],
      ["catch", `"Dempsey Roll," Tobias says, dry. "Looks dead good. Gets you knocked out in real life." A pause. "Still."`, ["hajime_no_ippo"]]],
    ed: [
      ["catch", `"Love and peace!" Ed, grinning, two fingers up. "Vash the Stampede, ma'am. Role model."`, ["trigun"]],
      ["fan", `"%S! Oh, I LOVE that one!" Ed leans right in. "Is there a map? There's always a map."`],
      ["catch", `"The Abyss!" Ed, delighted. "Every layer down's fine. It's the coming back up that gets you. Sounds great."`, ["made_in_abyss"]]],
    eloise: [
      ["catch", `"%S…" Eloise, drifting. "The sky in that one. A blue like the inside of a shell." She forgets what she was saying.`],
      ["catch", `"Calcifer," Eloise says, delighted. "A little orange that's mostly yellow. I painted him once. Twice."`, ["howl"]]],
    trixie: [
      ["catch", `"The Ohmu!" Trixie bounces. "Giant insects who were right all along! I told the bees. They agreed."`, ["nausicaa"]],
      ["correct", `"Butterfree's not really a butterfly, though," Trixie says, very seriously. "Wrong wings. I've got a page on it."`, ["pokemon"]],
      ["catch", `"%S!" Trixie, sunny. "Are there insects in it? There should be insects in it."`]],
    dmitri: [
      ["catch", `"%S," Dmitri says, slowly, as if paying for each word. "I watched it at three in the morning. Subtitles in a third language."`],
      ["catch", `"Nobody's awake," Dmitri murmurs. "That's the whole show. A vampire, a city, the night." Almost a smile. "Very good."`, ["call_of_the_night"]]],
    rafa: [
      ["fan", `"Senshi!" Rafa, glowing. "The walking-mushroom skewers? I made them. Ordinary mushrooms. Still nearly walked off the plate."`, ["dungeon_meshi"]],
      ["catch", `"%S. Mm." Rafa, warmly. "The food in that one's drawn better than the people. Respect."`],
      ["correct", `"That's not how you'd cook it, though," Rafa says gently. "Too hot, too fast. Slime wants a slow pan."`, ["dungeon_meshi"]]],
    cas: [
      ["catch", `"And Abernathy recognizes the reference!" Cas, in full broadcast voice. "%S! The crowd goes wild! The crowd is one person!"`],
      ["correct", `"Point of commentary," Cas says, smooth as oil. "The commentators in that one are criminally underused."`, ["haikyuu", "chihayafuru", "captain_tsubasa"]]],
    junho: [
      ["correct", `"%S." Jun-ho, earnestly. "Excellent series. Small note: episode seven's pacing could be tightened by about forty seconds."`],
      ["catch", `"Shirobako." Jun-ho nods. "Accurate about schedules. I've annotated it. Would you like the annotations?"`, ["shirobako"]]],
    anni: [
      ["correct", `"Detective Conan," Anni says crisply. "The evidence in that case would be inadmissible. Chain of custody, paragraph four."`, ["detective_conan"]],
      ["catch", `"Bond," Anni says, and very nearly softens. "The dog. He's the only one in that household who follows the rules."`, ["spy_family"]]],
    lucas: [
      ["catch", `"Ah, %S," Lucas says gently. "Seven brothers and sisters. I could name you every one in order, if you had an hour."`],
      ["correct", `"I think it was the other one," Lucas says, as if apologizing for the weather. "But it's a lovely thought either way."`]],
    tariq: [
      ["catch", `"%S." Tariq, amused. "Shelved under fiction, cross-referenced under 'things Bex says'."`],
      ["correct", `"Close," Tariq says, enjoying himself. "Wrong volume. You'd have to put that back on the right shelf, Calloway."`],
      ["catch", `"The Classic Literature Club," Tariq says, delighted. "Finally. A realistic portrait of an archive. Nothing happens, beautifully."`, ["hyouka"]]],
    sebastian: [
      ["catch", `"%S," Sebastian says warmly. "A fine series. I agree with you entirely." He has somehow also refused something.`],
      ["catch", `"'There are few wars between good and evil,'" Sebastian murmurs pleasantly. "Yang Wenli. Not this term, Ms. Calloway."`, ["logh"]]],
    imara: [
      ["catch", `"Spice and Wolf." Imara, writing. "I checked the currency trades. They hold." A pause. "The wolf was the best accountant in it."`, ["spice_and_wolf"]],
      ["groan", `"Ms. Calloway." Imara does not look up. "That's twelve references this week. I'm keeping a column."`]],
    tavita: [
      ["catch", `"%S," Tavita rumbles gently. "My cousins and I watch that every holiday. They cry. I don't." A pause. "Much."`],
      ["catch", `"All Out," Tavita says, and smiles slowly. "The rugby one. Nobody ever knows the rugby one."`, ["all_out"]]],
    pilar: [
      ["groan", `"Oh, here we go." Pilar, clipboard up. "Every segment, Bex. Every single segment."`],
      ["correct", `"That's not how it goes and you know it," Pilar says, sparkling. "I watched it with you. You cried at the wrong bit."`],
      ["catch", `"Oshi no Ko." Pilar, briskly. "Required viewing for anyone who's ever stood on a stage. Even you."`, ["oshi_no_ko"]]],
    thandi: [
      ["catch", `"Detective Conan," Thandi says. A dry pause. "Three hundred episodes. I've never once guessed the culprit."`, ["detective_conan"]],
      ["correct", `"It was the butler," Thandi says, deadpan. A beat. "It's never the butler. I always say the butler."`]],
    keoni: [
      ["catch", `"Ponyo," Keoni says, easy. "The flood one. Good fish." He goes back to the hinge he was fixing.`, ["ponyo"]],
      ["catch", `"%S, yeah," Keoni drawls. "On the row's DVD player. It skips in episode four. Every time."`]],
    shirin: [
      ["catch", `"Slam Dunk!" Shirin, instantly. "Sakuragi! I shout his name at my own missed shots." She laughs. "Constantly."`, ["slam_dunk"]],
      ["catch", `"%S!" Shirin, quick. "Okay, three questions: did you like it, why, and which bit made you cry? I'll go first."`]],
    baraka: [
      ["catch", `"Bebop," Baraka says, slow and approving. "A western in space. I recommend it to patients with sprained ankles."`, ["bebop"]],
      ["catch", `"Cells at Work," Baraka says. "I tell people it's what's going on inside them while they sit on my desk." He offers nothing else.`, ["cells_at_work"]],
      ["catch", `"%S," Baraka says, slow. "A western. Even when it isn't, it is."`]],
    cati: [
      ["catch", `"Kiki!" Cati, laughing. "A girl with a satchel and too many parcels. Career guidance, that."`, ["kiki"]],
      ["catch", `"Tsubasa!" Cati, delighted. "The pitch is three miles long and the ball's his friend. Best thing ever made."`, ["captain_tsubasa"]],
      ["catch", `"%S?" Cati, already laughing. "Who told you I watched that? Was it the postcards?"`]],
    gani: [
      ["catch", `"Voltes Five," Gani says, and does the fist. "Let's volt in!" A little yelp of embarrassment. "Uncles. It's genetic."`, ["voltes_v"]],
      ["catch", `"Shirobako," Gani says. "The only true story about making a show. Somebody's always one episode from disaster."`, ["shirobako"]],
      ["catch", `"%S," Gani says, counting something under his breath. "Good cues. Good lighting."`]],
    branden: [
      ["fan", `"%S! I KNOW THAT ONE!" Branden, at full volume. "I know ALL of it. Technically."`],
      ["catch", `"SURPASS YOUR LIMITS!" Branden, louder than anybody. "RIGHT HERE! RIGHT NOW!"`, ["black_clover"]],
      ["catch", `"Ten billion percent!" Branden, delighted. "That's SCIENCE. You can't tell me off for science."`, ["dr_stone"]]]
  };
  const GEN = [["catch", `"%S." A nod of recognition. "Good one."`], ["groan", `"Not this again." There is a grin under it, though.`]];
  // Bex' Nachsatz nach einer Reaktion (je Art; zu ihrer Lieblingsserie eigene Zeilen)
  const F = {
    catch: [`"Somebody in this room was raised RIGHT."`, `"THANK you. See, Chat? In the wild. They exist."`, `"Oh, I'm booking you. Segment. Ten minutes, no prep."`,
      `"Okay, now I like you more." She points with her pen. "That's not a promise. That's a ratings note."`],
    fan: [`"A fellow sufferer!" Delighted. "We're having coffee. Don't argue."`, `"FINALLY. Chat, we've got one in the wild."`],
    groan: [`"Groaning means you got it." Unbothered. "Got it counts."`, `"'Not this again' means you've heard it from me before. That's called a brand."`,
      `"Booed by a live audience." She beams. "Chat's going to love this."`],
    correct: [`"…Fine. Corrected on my own reference, live." She sighs happily. "Chat's clipping that."`, `"Okay, nerd." Warmly. "You're right, and I hate it."`,
      `"Correction noted." She taps a cat ear. "Retraction at eleven."`],
    fate_zero: [`"FINALLY." Bex looks ready to cry. "Fate/Zero. Sit down. I have opinions about every Servant and I'm starting with Kiritsugu."`,
      `"Somebody on this island has seen my favorite show of all time." Quietly, which is rare for her. "…Okay. I'm keeping you."`]
  };
  // Achselzucken: niemand Anwesendes kennt die Serie
  const SHRUG = [`"Chat would've gotten that."`, `"Nothing? Okay." She pops her gum, entirely unbothered. "Chat would've gotten that."`,
    `"Tough crowd." Not remotely bothered. "My regulars would be screaming."`, `"Blank faces. Love it." A shrug. "That one was for the regulars."`,
    `"No? Fine." She taps a cat ear. "Somewhere, four hundred people just laughed."`, `"I'm saving that one for the stream." Cheerfully. "Chat gets me."`,
    `"Wasted on present company." She does not sound sorry at all. "Chat would've clipped it already."`, `"Not a flicker." She shrugs. "Fine. Somebody, somewhere, got that."`];
  // Rowan fängt sie auf (nur wenn er die Serie kennt, Bibel cast.CAST.rowan.anime)
  const ROW = [`"That's %S."`, `"…%S, right?"`, `"Okay, I got that one. %S."`];
  const ROWB = [`"STORM." She points at you with both hands. "You WATCH things. Chat, the Wildcard watches things."`,
    `"Wait. You got that?" A slow, enormous grin. "Storm. We're going to be friends whether you like it or not."`,
    `"Look at you." She mimes a gold star on your forehead. "%S. I'm writing that down."`];

  const H = (n) => { n = Math.imul(n ^ (n >>> 16), 0x45d9f3b); n = Math.imul(n ^ (n >>> 16), 0x45d9f3b); return (n ^ (n >>> 16)) >>> 0; };
  const rnd = (s, salt) => { const v = s.vars || {}; return H((((v.wx_seed || 1) * 977) ^ (s.day * 1440 + s.minutes)) + H(((v.bxr_n || 0) + 1) * 7919 + salt)); };
  const fmt = (t, key) => t.replace(/%S/g, SHORT(key));
  // Index aus n Möglichkeiten, ohne schon benutzte (Merker s.vars.bxr_u[slot]); sind alle benutzt, beginnt die Runde von vorn
  function fresh(s, slot, ids, r) {
    const U = (s.vars.bxr_u = s.vars.bxr_u || {}), used = (U[slot] = U[slot] || []);
    let pool = ids.filter((i) => used.indexOf(i) < 0);
    if (!pool.length) { U[slot] = used.filter((i) => ids.indexOf(i) < 0); pool = ids.slice(); }
    const i = pool[r % pool.length]; U[slot].push(i); return i;
  }
  const tplOf = (id) => R[id] || GEN;
  const fits = (t, key) => !t[2] || t[2].indexOf(key) >= 0;
  // Wer ist da? Standard: am selben Ort wie Bex (sonst wie Rowan) und Rowans Begleiter
  function present(s, who) {
    if (typeof who === 'function') { try { return who(s) || []; } catch (e) { return []; } }
    if (Array.isArray(who)) return who;
    const out = [], TH = STORY.talkHelp, f = s.flags || {};
    let here = null; try { here = TH && TH.place ? TH.place('bex', s) : null; } catch (e) {}
    here = here || s.location;
    for (const id of Object.keys(A.knows)) {
      if (id === 'bex' || id === 'rowan') continue;
      if (f['follow_' + id]) { out.push(id); continue; }
      try { if (here && TH && TH.place && TH.place(id, s) === here) out.push(id); } catch (e) {}
    }
    return out;
  }
  // Auswahl: genau eine anwesende Figur, die die Serie kennt (Vorlagen eigens für diese Serie zählen dreifach)
  function pick(s, key, who, opt) {
    s.vars = s.vars || {}; const v = s.vars; v.bxr_n = (v.bxr_n || 0) + 1;
    v.bxr_who = ''; v.bxr_t = -1; v.bxr_f = -1; v.bxr_s = -1; v.bxr_ro = 0; v.bxr_k = key;
    const cand = present(s, who).filter((id) => id !== 'bex' && id !== 'rowan' && KNOWS_A(id, key));
    if (cand.length) {
      const U = v.bxr_u || {}, w = cand.map((id) => tplOf(id).some((t, i) => t[2] && t[2].indexOf(key) >= 0 && (U[id] || []).indexOf(i) < 0) ? 3 : 1);
      let r = rnd(s, 11) % w.reduce((a, b) => a + b, 0), id = cand[0];
      for (let i = 0; i < cand.length; i++) { if (r < w[i]) { id = cand[i]; break; } r -= w[i]; }
      const T = tplOf(id), ok = T.map((t, i) => i).filter((i) => fits(T[i], key)), spec = ok.filter((i) => T[i][2]);
      const sf = spec.filter((i) => ((U[id] || []).indexOf(i) < 0));
      const t = (sf.length && rnd(s, 23) % 4 !== 0) ? fresh(s, id, sf, rnd(s, 29)) : fresh(s, id, ok, rnd(s, 31));
      v.bxr_who = id; v.bxr_t = t;
      const kind = T[t][0], FL = (key === 'fate_zero' && kind !== 'groan') ? 'fate_zero' : kind;
      if (opt.follow !== false && (FL === 'fate_zero' || rnd(s, 37) % 10 < 6)) { v.bxr_fl = FL; v.bxr_f = fresh(s, '_f' + FL, F[FL].map((x, i) => i), rnd(s, 41)); }
      return;
    }
    if (opt.rowan !== false && KNOWS_A('rowan', key)) { v.bxr_ro = 1; return; }
    if (opt.shrug !== false) v.bxr_s = fresh(s, '_s', SHRUG.map((x, i) => i), rnd(s, 43));
  }
  const and = (c, f) => c ? (s) => { try { return !!c(s) && f(s); } catch (e) { return false; } } : f;
  const alias = (id) => (typeof DATA !== 'undefined' && DATA && DATA.alias && DATA.alias[id]) || undefined;

  function bexRef(key, line, opt) {
    opt = opt || {};
    if (!A.cat[key] && typeof console !== 'undefined') console.warn('[Anime] unbekannte Serie: ' + key);
    const c = opt.when, W = (f) => and(c, f), out = [];
    const st = (o) => { if (c && !o.when) o.when = c; out.push(o); return o; };
    if (line != null) st({ say: 'bex', text: line });
    st(Object.assign({}, LEARN('bex_x_anime_refs', ...(opt.learn || [])), c ? { when: c } : {}));
    st({ run: (s) => pick(s, key, opt.who, opt) });
    // mögliche Reagierende: wer die Serie kennt (bei fester Besetzung nur die Genannten)
    const pool = Object.keys(A.knows).filter((id) => id !== 'bex' && id !== 'rowan' && KNOWS_A(id, key) && (!Array.isArray(opt.who) || opt.who.indexOf(id) >= 0));
    for (const id of pool) {
      const me = (s) => !!s.vars && s.vars.bxr_who === id && s.vars.bxr_k === key;
      out.push({ when: W(me), say: id, alias: alias(id), text: (s) => { const T = tplOf(id), t = T[s.vars.bxr_t] || T[0]; return fmt(t[1], key); } });
      out.push(Object.assign({}, LEARN(`${id}_x_anime`), { when: W(me) }));
      out.push(Object.assign({}, FEEL('bex', id, 1, 'Caught one of her references'),
        { when: W((s) => me(s) && ['catch', 'fan', 'correct'].indexOf((tplOf(id)[s.vars.bxr_t] || [])[0]) >= 0) }));
    }
    if (pool.length && opt.follow !== false) st({ when: W((s) => !!s.vars && !!s.vars.bxr_who && s.vars.bxr_f >= 0 && s.vars.bxr_k === key), say: 'bex',
      text: (s) => fmt((F[s.vars.bxr_fl] || F.catch)[s.vars.bxr_f] || F.catch[0], key) });
    // Rowan kennt die Serie und sonst niemand Anwesendes: Auswahl
    if (opt.rowan !== false && KNOWS_A('rowan', key)) {
      const ok = (s) => !!s.vars && s.vars.bxr_ro === 1 && s.vars.bxr_k === key;
      const affOk = (s) => !s.flags['bxr_caught_' + key] && ((s.vars && s.vars.bxr_aff) || 0) < 3;
      st({ when: W(ok), choice: [
        { text: "Catch the reference.", hint: "Anime", steps: [
          { run: (s) => { s.vars.bxr_rl = fresh(s, '_r', ROW.map((x, i) => i), rnd(s, 53)); s.vars.bxr_rb = fresh(s, '_c', ROWB.map((x, i) => i), rnd(s, 59)); } },
          { say: 'rowan', text: (s) => fmt(ROW[s.vars.bxr_rl] || ROW[0], key) },
          { say: 'bex', text: (s) => fmt(ROWB[s.vars.bxr_rb] || ROWB[0], key) },
          LEARN('bex_like_9'), TELL('bex', 'rowan_x_anime'),
          Object.assign({}, AFF('bex', 1, 'Caught one of my references'), { when: affOk }),
          { when: affOk, run: (s) => { s.flags['bxr_caught_' + key] = true; s.vars.bxr_aff = (s.vars.bxr_aff || 0) + 1; } }] },
        { text: "Let it go.", steps: [
          { run: (s) => { s.vars.bxr_s = fresh(s, '_s', SHRUG.map((x, i) => i), rnd(s, 61)); } },
          { say: 'bex', text: (s) => SHRUG[s.vars.bxr_s] || SHRUG[0] }, LEARN('bex_x_chat_gets_it')] }] });
    }
    if (opt.shrug !== false) {
      const sh = (s) => !!s.vars && !s.vars.bxr_who && !s.vars.bxr_ro && s.vars.bxr_s >= 0 && s.vars.bxr_k === key;
      st({ when: W(sh), say: 'bex', text: (s) => SHRUG[s.vars.bxr_s] || SHRUG[0] });
      out.push(Object.assign({}, LEARN('bex_x_chat_gets_it'), { when: W(sh) }));
    }
    return out;
  }
  STORY.bexRef = bexRef;
  // für Tests und künftige Szenen: wer ist da, wer kennt was
  STORY.bexRefInfo = { present, knows: KNOWS_A, name: FULLN, short: SHORT, reactions: R, shrugs: SHRUG };
})();
