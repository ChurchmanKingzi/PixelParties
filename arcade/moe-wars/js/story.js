// MOE WARS: Figuren und Dialoge, eine Szene = eine Liste von Zeilen. Szenen-Schlüssel: siehe ablauf.js; der Vorspann steht in vorspann.js. Sprache:
// Englisch (wie das Spiel). ♥ wird als kleines rosa Herz gezeichnet.
// `wut: true` an einer Zeile: Die Figur ist außer sich, Fenster und Bild beben. SPRUECHE fallen mitten im Kampf in einem kleinen Fenster (level.js, `sagt`).
// Monia: „cool“. Kurze, trockene Sätze, nie laut, nie aufgeregt, fast nie ein Ausrufezeichen. Bringt sich völlig unnötig in Gefahr, mischt sich in Streit ein,
// der sie nichts angeht, und verliert am Ende mit Absicht, weil „immer gewinnen unfair wäre“. Hat keine Flügel, nur ein Jetpack. Monami himmelt sie an, das
// treibt Molinda zur Weißglut.
// Magenta: extrem schüchtern, stammelt (Silben mit Bindestrich), bringt keinen ganzen Satz heraus, entschuldigt sich für alles, stichelt NIE. Eine Fußmatte, der
// die Fans nur aus Versehen zulaufen, weil sie dabei so niedlich aussieht. Molinda schüchtert sie seit jeher ein und kann sie nicht leiden, weil sie ihr nebenbei
// ständig Fans abzwackt. Mary hat ihr Mut gemacht, das reizt Molinda erst recht: Magenta sagt zum ersten Mal „N-no“.
// Megu: eine Diva durch und durch. Hält sich für den größten Star des Himmels und will mit Mary GLEICHBERECHTIGT herrschen (Mary weiß davon nichts). Sie arbeitet
// nicht für Mary, sie „tut ihr einen kleinen Gefallen unter Freundinnen“ und wird fuchsig, wenn jemand das anders sieht. Große Gesten, Bühnensprache, „darling“.
// STAND: Stufe 1 bis 6 sind nach den Vorgaben des Spielgestalters geschrieben (31.12.2026). Alles ab Mary (Stufe 7) ist noch PLATZHALTER.
// STIMMEN: Molinda: maßlos arrogant, dabei übertrieben gekünstelt süß; Kosenamen für alle (sweetie-pie, pumpkin, snookums …), spricht von sich als der
// Schönsten, verpackt jede Gemeinheit in Zuckerguss, oft ein ♥ am Satzende. Melissa: Emporkömmling, neu im Himmel, patzig und gehässig, kein bisschen süß.
// Monami: Molindas „Assistentin“, nicht die Hellste, grenzenlos naiv und begeistert, hat sich ihr ganz selbstverständlich untergeordnet („Miss Molinda“),
// nimmt alles wörtlich, merkt nie, wenn sie jemanden kränkt, und verplappert sich. Molinda behandelt sie gnädig von oben herab.
// Mini: redet sehr schnell (`tempo`) und sehr viel, endlose Sätze, zickig, rechthaberisch, zählt alles nach; kreischt, wenn es schiefgeht. Sie und Molinda haben
// eine lange Vorgeschichte: Mini begehrt ständig auf und ist nicht wegzukriegen. Sie ist die EINZIGE, die Molinda hemmungslos beleidigt, ganz ohne Zuckerguss und
// Kosenamen. Hinter ihrer Bombensperre steckt in Wahrheit Mary.
const karte = (n) => `/data/card-art/native/${n}.png`;
export const FIGUREN = {
  molinda: { name: 'Molinda', bild: karte('Cute_Angel_Molinda'), farbe: '#fe6794', seite: 'l', stimme: 2.1 },
  melissa: { name: 'Melissa', bild: karte('Cute_Meanie_Melissa'), farbe: '#f03232', seite: 'r', stimme: 1.5 },
  monami: { name: 'Monami', bild: karte('Cute_Ditz_Monami'), farbe: '#ffdd00', seite: 'r', stimme: 1.9 },
  mini: { name: 'Mini', bild: karte('Cute_Annoyance_Mini'), farbe: '#e5edfa', seite: 'r', stimme: 2.4, tempo: 72 },
  magenta: { name: 'Magenta', bild: karte('Cute_Nerd_Magenta'), farbe: '#b278ed', seite: 'r', stimme: 1.85, tempo: 26 },
  monia: { name: 'Monia', bild: karte('Cool_Rescuer_Monia'), mitte: [48, 46], farbe: '#4580f6', seite: 'r', stimme: 1.2 },
  megu: { name: 'Megu', bild: karte('Cute_Starlet_Megu'), farbe: '#20ac37', seite: 'r', stimme: 2.2 },
  mary: { name: 'Mary', bild: karte('Cute_Princess_Mary'), farbe: '#ff8b1a', seite: 'r', stimme: 1.7 },
};
const z = (wer, text, wut) => ({ wer, text, ...(wut && { wut }) });
/** Zeile an eine bestimmte Figur: Der Sprecher dreht sich zu ihr (sonst zu dem, der vor ihm dran war). */
const an = (ziel, zeile) => ({ ...zeile, an: ziel });
export const SZENEN = {
  vor_melissa: [
    z('melissa', 'Ugh. Who let the pigeon in? This is MY sky now. Buzz off!'),
    z('molinda', 'Oh, sweetie-pie! ♥ You must be new! That is the cutest little misunderstanding I have heard in centuries! ♥'),
    z('melissa', 'New? I have been here for a week, and I already have Fans. LOADS of Fans! By tonight, nobody will even remember your name.'),
    z('molinda', 'Awww! It can count! ♥ Then let little old me teach you the one and only rule of the Cute Heaven, honeybun:'),
    z('molinda', 'There is exactly ONE Cutest Being in the Sky. And she is about to make you cry, snookums! ♥'),
    z('melissa', 'Sweet is boring. MEAN is the new cute! Get her!')],
  nach_melissa: [
    z('melissa', 'No! No, no, NO! My Fans! Where are you all going?! And why ... why are my wings SMOKING?!'),
    z('molinda', 'Because the Cute Heaven only holds up the cute, pumpkin! ♥ Ta-ta! Do send a postcard from the ground! ♥')],
  sturz_melissa: [
    z('molinda', 'Oopsie-daisy! ♥ And she was almost a solid six out of ten!'),
    z('molinda', 'Now then, my precious Fans: who is the cutest of them ALL? ♥ ... Correct! ♥♥')],
  // Stufe 2: Molinda kommt heim und wird von ihren eigenen Fans beschossen; sie hält es für einen Putsch ihrer Assistentin.
  heimkehr: [
    z('molinda', 'Home sweet home! ♥ Oh, how my precious little sky must have wept without me!'),
    z('molinda', 'And look, a welcoming committee! ♥ Come here, my darlings! You may adore me now!')],
  verrat: [
    z('molinda', 'EXCUSE me?! My own Fans? Shooting at MOI?!')],
  putsch: [
    z('molinda', 'I run ONE teensy-weensy little errand, and ... wait. Whom did I leave in charge?'),
    z('molinda', '... MONAMI!!', true),
    z('molinda', 'That feather-brained little traitor is staging a COUP! In MY heaven! Oh, buttercup, you are going to be SO sorry! ♥')],
  vor_monami: [
    z('monami', 'Miss Molinda! You are BACK! Yaaay! Birds, look! She is back, she is back, she is BACK!'),
    z('molinda', 'Oh, save the act, you treacherous little pigeon! ♥ How DARE you steal my Fans?!'),
    z('monami', 'Steal? No, no! I was holding the fort, just like you said! We do not have a fort, though. So I held a cloud.'),
    z('molinda', 'I told you not to do anything STUPID, and you stage a COUP?!'),
    z('monami', 'A soup? I did not make any soup! But, Miss Molinda, there is this new ...'),
    z('molinda', 'SILENCE! You shall be punished, sweetie-pie. Thoroughly. And adorably. ♥'),
    z('monami', 'Ooh, a game! Okay! Birds, we are playing with Miss Molinda!')],
  nach_monami: [
    z('monami', 'Hihi! You win! You always win! ... Can I tell you about the princess now?'),
    z('molinda', '... What princess?'),
    z('monami', 'The new one! Cute Princess Mary! She is SO pretty! Way, WAY cuter than that Melissa! She has a crown and everything!'),
    z('monami', 'And she got all of your old rivals together! "To topple the tyrant and free the heavens!" ... I think that is how it went.'),
    z('monami', 'I asked who the tyrant is, but everybody just laughed. Do you know her, Miss Molinda?'),
    z('monami', 'Then almost all of your Fans went with her. And mine, too! I only have my birds left. That is why everybody is shooting at you!'),
    z('molinda', 'A princess. In MY sky. With MY Fans.'),
    z('molinda', 'That FAKE, frilly, bargain-bin PRINCESS!! I will rip her out ROOT AND BRANCH! There will not be a single speck of GLITTER left of her!!', true),
    z('molinda', '... Ahem. ♥'),
    z('monami', 'And what should I do now, Miss Molinda?'),
    z('molinda', 'You? You are coming with me, obviously. And for once in your fluffy little life, make yourself USEFUL! ♥'),
    z('monami', 'Yaaay! Useful! I have never been that before!')],
  // Stufe 3: Mini kesselt Molinda ein, kassiert eine MOE Bomb und flieht ans Ende der Etappe; dort sind die Bomben gesperrt.
  ueberfall: [
    z('mini', 'HA! Gotcha, gotcha, GOTCHA! Surrounded! By CATS! MY cats! On every single side, I counted, there is no way out, not up, not down, not even diagonally, so do not even TRY!'),
    z('molinda', 'Oh, for the love of me. YOU again, you yapping little hairball?'),
    z('mini', 'Do NOT call me a hairball! I told you I would be back! I told you last week, and the week before that, and the week before THAT, and did you listen? No! You never listen! And now I have WON!'),
    z('monami', 'Hi, Mini! Did you get taller?'),
    z('mini', 'NO! I mean YES! Shut UP, Monami! I am finally, officially, totally the winner, and I want that in WRITING! A-ha-ha-ha-HA!'),
    z('molinda', 'Are you quite done, you flea-ridden little gremlin? Good. Catch.')],
  kreischen: [z('mini', 'EEEEEEEEEEK!! That is CHEATING! That is SO cheating! I was not READY! That does not count, that does NOT COUNT!!', true)],
  hinterher: [
    z('molinda', 'Every. Single. Time. You can swat her as often as you like, and she still keeps buzzing back.'),
    z('molinda', 'After her! ♥')],
  vor_mini: [
    z('mini', 'Okay! Stop! Here! This is EXACTLY where I wanted you! All of this was planned! The running was planned, the SCREAMING was planned, and this time EVERYTHING is going to be different!'),
    z('molinda', 'You said that the last forty times, you insufferable little wart.'),
    z('mini', 'Forty-ONE! And this time it is TRUE! Because I have important friends now! Friends with a CROWN! And do you know what I got from her? Do you? DO you?'),
    z('molinda', 'A personality?'),
    z('mini', 'THIS!!', true)],
  sperre: [
    z('molinda', 'What the ...?! My BOMBS!'),
    z('mini', 'A-HA-HA-HA! Your lazy little tricks do not work HERE anymore! No more kaboom! Kaboom is CANCELED! Now you have to fight like everybody else, and I looked it up, and you are BAD at it!'),
    an('molinda', z('monami', 'Miss Molinda, your little hearts all have red kisses on them! Is that good?')),
    an('mini', z('molinda', 'You could not cancel a PICNIC, you talentless little pest. Who really did this?')),
    z('mini', 'ME! It was totally ME! And now: CATS! ALL of you! At ONCE!!')],
  nach_mini: [
    z('mini', 'No! No, no, no, NO! I had MORE cats! I counted them! TWICE! You are doing it WRONG! You are supposed to LOSE, that was the whole PLAN!'),
    z('molinda', 'Look at you. You did not lift ONE finger. You cannot fight even the tiniest little bit, so you shove your Fans in front of you.'),
    z('molinda', 'Who, by the way, must have the most HORRENDOUS taste in all of creation. Cheering for THAT? Get your eyes checked, kitties.'),
    z('mini', 'MY FANS HAVE EXCELLENT TASTE!! And you are MEAN, and you are OLD, and I am telling MARY!! EEEEEEEEEK!!', true)],
  mini_fort: [z('molinda', 'Running off to hide behind your precious Mary, are you?! Not THIS time, you shrieking little pimple!'), z('molinda', 'Monami, after her! We are following that screech straight to the so-called princess! ♥')],
  // Stufe 5: Magenta wird beim Lesen ertappt, umschwärmt von Fans, die sie nie wollte.
  ertappt: [z('molinda', 'MAGENTA!!', true)],
  gestammel: [
    z('magenta', 'Eep! M-M-Molinda! I ... um ... h-hi ... s-sorry ...'),
    z('molinda', 'Those are MY Fans fluttering around you, sweetie. ♥ Again.'),
    z('magenta', 'I ... I d-did not ... they j-just ... I only s-sneezed, and then they all ... s-sorry ...'),
    z('molinda', 'She SNEEZED. I spend HOURS on my hair, and she SNEEZES!', true),
    z('monami', 'It was a REALLY cute sneeze, Miss Molinda!'),
    an('magenta', z('molinda', 'Not helping, Monami. Now, Magenta, be a good little doormat, say sorry, and give them back. Like always. ♥')),
    z('magenta', 'Y-yes, of c-course, I ... n-no. I m-mean ... M-Mary said that I ... that I c-can say n-no ... s-sometimes ...'),
    z('molinda', '... What did you just say to me?'),
    z('magenta', 'N-nothing! B-but also ... n-no! ... S-SORRY!')],
  hat_nein: [
    z('molinda', 'She said NO. To ME. Magenta does not say no! She apologizes to DOORS!'),
    z('molinda', 'That so-called princess has put IDEAS into her head! After that doormat! ♥')],
  vor_magenta: [
    z('magenta', 'O-okay. Um. M-Mary wrote it d-down for me. "M-Molinda, you are a t-ty ... a t-tyr ..." I c-can not say that. That is s-so mean ...'),
    z('molinda', 'You need a CARD to insult me?'),
    z('magenta', 'Sh-she said that I am ... b-brave. N-nobody ever ... s-so I ... I have to t-try ...'),
    z('molinda', 'Brave? YOU? Darling, you once fainted because a BUNNY said hello.'),
    z('magenta', 'It w-was a very s-sudden hello ...'),
    z('monami', 'Awwwww!'),
    an('monami', z('molinda', 'Do NOT "aww" her, Monami! That is exactly how she GETS them!')),
    an('molinda', z('magenta', 'I ... I am n-not going to m-move ... p-please do not be m-mad ... h-here I g-go ... s-sorry ... s-sorry ... s-sorry ...'))],
  nach_magenta: [
    z('magenta', 'I ... I l-lost ... of c-course ... s-sorry for the t-trouble ...'),
    z('molinda', 'There, there. ♥ Now hand over my Fans, and we shall forget that you ever used that ugly little word.'),
    z('magenta', '... N-no.'),
    z('molinda', 'EXCUSE ME?!', true),
    z('magenta', 'M-Mary has to kn-know that you are c-coming! I p-promised! S-so ... n-no! ... S-SORRY! B-BYE!')],
  magenta_fort: [
    z('molinda', 'TWICE! She said it TWICE!'),
    z('monami', 'She was so BRAVE, Miss Molinda!'),
    z('molinda', 'When I am done with that princess, nobody will EVER say no to me again! ♥')],
  // Monia mischt sich ein: Der Streit geht sie nichts an, genau darum ist sie da.
  monia_kommt: [
    z('monia', 'Hey. Two against one. Not cool.'),
    z('molinda', 'Excuse me? And WHO are you supposed to be, sweetie?'),
    z('monia', 'Monia. Just passing by. Saw a chase. So now it is my business.'),
    z('molinda', 'It is absolutely NOT your business!'),
    z('monia', 'Yeah. People keep telling me that.'),
    z('molinda', "What, you think cool is the new cute or something? Look at you - you don't even HAVE wings!"),
    z('monia', 'Nope. Just a jetpack. One of the screws is loose. Could blow up any second.'),
    z('monami', 'Is that not super dangerous?'),
    z('monia', 'Yeah.'),
    an('molinda', z('monia', 'Anyway. Hold on to something.'))],
  monia_fort: [
    z('monia', 'That should be far enough. Had my eyes closed the whole way.'),
    z('monia', 'Stay cool.')],
  weit_weg: [
    z('molinda', 'My HAIR! That wingless brute touched my HAIR! ... And where in all of my heaven ARE we?'),
    z('monami', 'Found you, Miss Molinda! And look, somebody lost a book! It says "Property of Magenta"!'),
    z('molinda', 'Magenta? That stuttering little doormat? Since when does SHE dare to be in on anything? Follow those books! ♥')],
  vor_monia: [
    z('monia', 'You are still following those books, huh.'),
    z('molinda', 'Out of my way, you flying toaster! This has NOTHING to do with you! ♥'),
    z('monia', 'I know. That is why I am here.'),
    z('molinda', 'Whose side are you even ON?!'),
    z('monia', 'Whoever is losing. Right now, that is the nerd. Also, my jetpack is on fire.'),
    z('monami', 'Miss Molinda, she is SO cool!'),
    an('monami', z('molinda', 'She is FLAMMABLE, Monami!')),
    an('molinda', z('monia', 'There is a safe way to do this. Let us not.'))],
  // Sie hört bei einem Rest ihrer Lebenspunkte von selbst auf (`gibtAuf` in bosse.js).
  nach_monia: [
    z('monia', 'Okay. That is enough.'),
    z('molinda', 'ENOUGH?! You are LOSING, sweetie! ♥'),
    z('monia', 'I was about to win. But I always win. Gets unfair after a while. So you can have this one.'),
    z('molinda', 'That is NOT how this works! I beat you! ME! Fair and square! SAY it!', true),
    z('monia', 'Sure.'),
    z('monia', 'Watch this. Engine off.')],
  sturz_monia: [
    z('molinda', 'She ... turned it OFF? On PURPOSE?'),
    z('monami', 'And she did not even look down! That was the COOLEST thing I have ever ...'),
    z('molinda', 'Finish that sentence and you are WALKING home, buttercup. ♥')],
  // Stufe 6: Megu eröffnet ihre Show und erklärt dabei die Scheinwerfer.
  vor_megu: [
    z('megu', 'Good evening, Cute Heaven! Yes, yes, it is really ME! Please, hold your applause! ... I said HOLD it, not STOP it!'),
    z('molinda', 'Megu. I should have known by the smell of hairspray. ♥'),
    z('megu', 'That is STARDUST, darling. You would not know.'),
    z('monami', 'Miss Molinda, it is MEGU! The real Megu! Can I ask her for an autograph?'),
    an('monami', z('molinda', 'You may ask her for DIRECTIONS, Monami. To Mary.')),
    an('molinda', z('megu', 'All in good time! Our shy little bookworm needs a head start, so tonight, I shall be keeping you ... entertained.')),
    z('molinda', 'So the great star is running errands for Mary now? How precious! ♥ Does she pay by the hour?'),
    z('megu', 'I do not work FOR anybody! I am doing her a tiny favor! Among FRIENDS!', true),
    z('megu', 'When the heavens are hers, we shall rule them TOGETHER. Side by side. As equals. With my name on top, naturally.'),
    z('molinda', 'And does SHE know that, sweetie-pie? ♥'),
    z('megu', '... The contract is being finalized.'),
    z('megu', 'House rules: Stay in the SPOTLIGHT! Whoever lurks in the dark at MY show does not deserve to be loved! Five, six, seven, EIGHT!')],
  finale_megu: [
    z('megu', 'And now, ladies and gentlecats, the moment you have all been waiting for: my GRAND FINALE!'),
    z('molinda', 'Finally! I was about to ask for my money back. ♥'),
    z('megu', 'You got in for FREE!'),
    z('molinda', 'And I STILL feel robbed, darling.'),
    z('megu', 'Jealousy gives you wrinkles, sweetheart. There is only room for ONE brightest star in the sky!'),
    z('molinda', 'Only one? I thought it was you and your princess. Side by side. ♥'),
    z('megu', '... One and a HALF! Maestro! SPOTLIGHTS! From the TOP!', true)],
  nach_megu: [
    z('megu', 'My solo! You do not interrupt a SOLO! Do you have any idea who I AM?!', true),
    z('molinda', 'The opening act? ♥'),
    z('megu', 'I LET you win! My voice needs its rest! And the bookworm has reached Mary by now, so my little favor is DONE. I was magnificent. Thank you, thank you, no autographs!'),
    z('monami', 'Aww. Not even one?'),
    an('monami', z('megu', '... Fine. ONE.')),
    an('monami', z('molinda', 'MONAMI!')),
    an('molinda', z('megu', 'See you at my coronation, darlings! ... OUR coronation! I said OUR!'))],
  himmel_pink: [
    z('monami', 'Um, Miss Molinda? Was the sky always pink?'),
    z('molinda', 'No, Monami. No, it was NOT. Pink is MY color!')],
  vor_mary: [z('mary', 'You came all this way to my sky. How sweet. Now kneel.')],
  hilfe_mary: [z('mini', 'Hands off our princess!'), z('magenta', 'Y-yes! W-what M-Mini said! ... S-sorry!')],
  hilfe_megu: [z('megu', 'Did somebody say ENCORE?'), an('mary', z('megu', 'Do not get the wrong idea, Mary. This is a favor. Among friends.'))],
  nach_mary: [z('mary', 'So this is what it feels like... to be out-cuted.'), z('molinda', 'Welcome to second place, princess! ♥ It is ever so cozy down there! ♥')],
};
/** Zwischenrufe während der Etappen, ohne das Spiel anzuhalten. */
export const SPRUECHE = {
  autogramme: z('molinda', 'Traitors! Every single one of you! I gave you AUTOGRAPHS!'),
  visitenkarte: z('molinda', 'Cute Birds? Ha! Her calling card! I KNEW it! ♥'),
  fluchtweg: z('mini', 'Stop FOLLOWING me! I was here first! This is MY escape route, get your OWN!'),
  staubfluse: z('molinda', 'Run, you shrill little dust bunny! RUN!'),
  rueckwaerts: z('mini', 'I am not running away, I am advancing BACKWARD! That is a real thing! Look it UP!'),
  freihaendig: z('monia', 'Look. No hands.'),
  augenzu: z('monia', 'This one with my eyes closed.'),
  einmischen: z('molinda', 'Would you PLEASE mind your own business?!'),
  umweg: z('monia', 'There was a way around. Looked too safe.'),
  schraube: z('monia', 'Lost another screw. Cool.'),
  hunde: z('magenta', 'I am s-so sorry about the d-dogs ... they are n-nice, r-really ...'),
  vonallein: z('magenta', 'I d-did not t-tell them to do this! They j-just ... um ... d-do ...'),
  niedlich: z('molinda', 'Stop being ADORABLE at me!'),
  heimgehen: z('magenta', 'Y-you could also m-maybe ... g-go home? ... N-no? O-okay ...'),
  laecheln: z('megu', 'No, no, NO! You have to SMILE while you dodge!'),
  fuermich: z('megu', 'This next one is dedicated to somebody very special: ME!'),
  hund: z('molinda', 'I have heard better singing from a DOG!'),
  mezzo: z('megu', 'That dog was a trained MEZZO-SOPRANO!'),
  applaus: z('megu', 'I can HEAR you not applauding!'),
  vogelflut: z('molinda', 'Really, Monami? ONLY birds? How very you, sweetie! ♥'),
};
